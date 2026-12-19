/**
 * Page sweep for converty v8: serves out/ under /converty and checks every calculator page at 375x812.
 * Run: npm run sweep -- --out <file.md> [--only <cat>[/<slug>]] [--locale fr] [--all-locales]
 */
import * as fs from "node:fs";
import * as http from "node:http";
import * as path from "node:path";
import { chromium, type Page } from "playwright";

const OUT_DIR = path.join(__dirname, "../out");
const APP = path.join(__dirname, "../src/app/[locale]");
const BASE = "/converty";
const LOCALES = ["en", "fr", "de", "it"];
const HYDRATION = /errors\/(418|423|425)\b|error #(418|423|425)\b/;
const MIME: Record<string, string> = {
  ".html": "text/html",
  ".js": "text/javascript",
  ".css": "text/css",
  ".json": "application/json",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".woff2": "font/woff2",
  ".txt": "text/plain",
};

const arg = (name: string) => {
  const i = process.argv.indexOf(`--${name}`);
  return i >= 0 ? process.argv[i + 1] : undefined;
};
const outFile = arg("out");
const only = arg("only");
const locales = process.argv.includes("--all-locales") ? LOCALES : [arg("locale") ?? "fr"];

function discover() {
  return fs
    .readdirSync(APP, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .flatMap((cat) =>
      fs
        .readdirSync(path.join(APP, cat.name), { withFileTypes: true })
        .filter(
          (d) => d.isDirectory() && fs.existsSync(path.join(APP, cat.name, d.name, "page.tsx"))
        )
        .map((d) => `${cat.name}/${d.name}`)
    )
    .filter((p) => !only || p === only || p.startsWith(`${only}/`))
    .sort();
}

function serve(): Promise<http.Server> {
  const server = http.createServer((req, res) => {
    const url = decodeURIComponent((req.url ?? "/").split("?")[0]);
    let file = path.join(OUT_DIR, url.startsWith(BASE) ? url.slice(BASE.length) : "/__none__");
    if (!file.startsWith(OUT_DIR)) file = "";
    if (file && fs.existsSync(file) && fs.statSync(file).isDirectory())
      file = path.join(file, "index.html");
    if (!file || !fs.existsSync(file)) {
      res.writeHead(404).end("not found");
      return;
    }
    res.writeHead(200, { "content-type": MIME[path.extname(file)] ?? "application/octet-stream" });
    fs.createReadStream(file).pipe(res);
  });
  return new Promise((resolve) => server.listen(0, () => resolve(server)));
}

const INPUT_SEL =
  "input:not([disabled]):not([readonly]):is([type=text],[type=number],[type=range],[inputmode=numeric],[inputmode=decimal])";

/** Index (among visible matching inputs) of the first usable numeric input, or -1. */
const firstInput = (page: Page) =>
  page.evaluate((sel) => {
    const els = Array.from(document.querySelectorAll<HTMLInputElement>(sel)).filter(
      (e) => e.offsetParent !== null
    );
    return els.length ? Array.from(document.querySelectorAll(sel)).indexOf(els[0]) : -1;
  }, INPUT_SEL);

async function sweepPage(
  browser: Awaited<ReturnType<typeof chromium.launch>>,
  origin: string,
  locale: string,
  slug: string
) {
  const ctx = await browser.newContext({ viewport: { width: 375, height: 812 } });
  const page = await ctx.newPage();
  let errors: string[] = [];
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  page.on("pageerror", (e) => errors.push(e.message));
  const row = { errors: 0, hydration: 0, overflow: false, hero: false, share: "n/a" };
  const settle = async () => {
    await page.waitForLoadState("networkidle");
    await page.waitForTimeout(300);
  };
  const count = () => ({
    hydration: errors.filter((e) => HYDRATION.test(e)).length,
    other: errors.filter((e) => !HYDRATION.test(e)).length,
  });
  try {
    const url = `${origin}${BASE}/${locale}/${slug}/`;
    await page.goto(url);
    await settle();
    const c = count();
    row.errors = c.other;
    row.hydration = c.hydration;
    const m = await page.evaluate(() => {
      const h = document.querySelector("[data-result-hero]");
      return {
        overflow: document.documentElement.scrollWidth > 375,
        hero: !!h && h.getBoundingClientRect().top < 812,
      };
    });
    row.overflow = m.overflow;
    row.hero = m.hero;

    const idx = await firstInput(page);
    if (idx >= 0) {
      const input = page.locator(INPUT_SEL).nth(idx);
      const cur = Number(
        ((await input.inputValue()) || "").replace(/['\s]/g, "").replace(",", ".")
      );
      const next = Number.isFinite(cur) && cur !== 0 ? cur + 1 : 2;
      await input.evaluate((el: HTMLInputElement, v) => {
        Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")?.set?.call(el, v);
        el.dispatchEvent(new Event("input", { bubbles: true }));
        el.dispatchEvent(new Event("change", { bubbles: true }));
      }, String(next));
      await page
        .waitForFunction(() => location.search.includes("z="), null, { timeout: 3000 })
        .catch(() => {});
      if (page.url() === url) row.share = "no-url";
      else {
        errors = [];
        await page.goto(page.url());
        await settle();
        const i2 = await firstInput(page);
        const shown = i2 >= 0 ? await page.locator(INPUT_SEL).nth(i2).inputValue() : "";
        const shownNum = Number(shown.replace(/['\s]/g, "").replace(",", "."));
        const h = count().hydration;
        row.share = h ? `hydration x${h}` : shownNum === next ? "ok" : `stale (${shown})`;
      }
    }
  } catch (e) {
    row.errors += 1;
    row.share = `fail: ${(e as Error).message.split("\n")[0]}`;
  } finally {
    await ctx.close();
  }
  return row;
}

async function main() {
  if (
    !fs.existsSync(path.join(OUT_DIR, "index.html")) &&
    !fs.existsSync(path.join(OUT_DIR, "fr"))
  ) {
    throw new Error("out/ missing: run npm run build first");
  }
  const pages = discover().flatMap((p) => locales.map((l) => ({ l, p })));
  const server = await serve();
  const origin = `http://localhost:${(server.address() as { port: number }).port}`;
  const browser = await chromium.launch();
  const results = new Array(pages.length);
  let next = 0;
  await Promise.all(
    Array.from({ length: 4 }, async () => {
      while (next < pages.length) {
        const i = next++;
        results[i] = await sweepPage(browser, origin, pages[i].l, pages[i].p);
      }
    })
  );
  await browser.close();
  server.close();

  const multi = locales.length > 1;
  const name = (i: number) => `${multi ? `${pages[i].l}:` : ""}${pages[i].p}`;
  const rows = results.map(
    (r, i) =>
      `| ${name(i)} | ${r.errors} | ${r.hydration} | ${r.overflow ? "OVERFLOW" : "ok"} | ${r.hero ? "ok" : "no"} | ${r.share} |`
  );
  const n = (f: (r: (typeof results)[number]) => boolean) => results.filter(f).length;
  const md = [
    "# v8 sweep",
    "",
    `Viewport 375x812, locale(s): ${locales.join(", ")}. Généré par \`npm run sweep\`.`,
    "",
    "| Page | errors | hydration | overflow | hero | share |",
    "|---|--:|--:|:-:|:-:|:-:|",
    ...rows,
    "",
    "## Summary",
    "",
    `- pages: ${results.length}`,
    `- with console errors: ${n((r) => r.errors > 0)}`,
    `- with hydration errors (#418/#423/#425), initial load: ${n((r) => r.hydration > 0)}`,
    `- horizontal overflow: ${n((r) => r.overflow)}`,
    `- result hero missing or below the fold: ${n((r) => !r.hero)}`,
    `- shared link ok: ${n((r) => r.share === "ok")}`,
    `- shared link n/a (no numeric input): ${n((r) => r.share === "n/a")}`,
    `- shared link no-url (URL did not change): ${n((r) => r.share === "no-url")}`,
    `- shared link broken (hydration, stale or fail): ${n((r) => /^(hydration|stale|fail)/.test(r.share))}`,
    "",
  ].join("\n");
  if (outFile) fs.writeFileSync(outFile, md);
  else console.log(md);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
