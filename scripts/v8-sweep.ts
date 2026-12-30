/**
 * Page sweep for converty v8: serves out/ under /converty and checks every calculator page at 375x812.
 * Run: npm run sweep -- --out <file.md> [--only <cat>[/<slug>]] [--locale fr] [--all-locales] [--check]
 *   [--tz <IANA>] browser time zone, default Europe/Zurich
 *   [--clock-days <n>] page clock n days after real time, default 0
 * Reproduce production: build in UTC (`TZ=UTC npm run build`), browse from another zone, days later.
 * The sweep warns when the browser zone equals the Node process zone (build and visit in the same zone hide bugs).
 */
import * as fs from "node:fs";
import * as http from "node:http";
import * as path from "node:path";
import { chromium, type Page } from "playwright";
import { classifyErrors, parseShown } from "./v8-sweep-parse";

const OUT_DIR = path.join(__dirname, "../out");
const APP = path.join(__dirname, "../src/app/[locale]");
const BASE = "/converty";
const LOCALES = ["en", "fr", "de", "it"];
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
const check = process.argv.includes("--check");
const only = arg("only");
const tz = arg("tz") ?? "Europe/Zurich";
const clockDays = Number(arg("clock-days") ?? 0);
const nodeTz = Intl.DateTimeFormat().resolvedOptions().timeZone;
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

const PICKED = "[data-sweep-input]";

/** Tags the best calculator input inside main and returns its label, or null. Priority: inputmode numeric/decimal, number, range, text. */
const pickInput = (page: Page) =>
  page.evaluate(() => {
    document.querySelectorAll("[data-sweep-input]").forEach((e) => {
      e.removeAttribute("data-sweep-input");
    });
    const ok = Array.from(document.querySelectorAll<HTMLInputElement>("main input")).filter(
      (e) =>
        e.offsetParent !== null &&
        !e.disabled &&
        !e.readOnly &&
        e.type !== "search" &&
        e.getAttribute("role") !== "combobox"
    );
    const tiers = [
      (e: HTMLInputElement) => ["decimal", "numeric"].includes(e.inputMode),
      (e: HTMLInputElement) => e.type === "number",
      (e: HTMLInputElement) => e.type === "range",
      (e: HTMLInputElement) => e.type === "text",
    ];
    for (const t of tiers) {
      const el = ok.find(t);
      if (el) {
        el.setAttribute("data-sweep-input", "");
        return el.id || el.name || el.getAttribute("aria-label") || el.type;
      }
    }
    return null;
  });

async function sweepPage(
  browser: Awaited<ReturnType<typeof chromium.launch>>,
  origin: string,
  locale: string,
  slug: string
) {
  const ctx = await browser.newContext({
    viewport: { width: 375, height: 812 },
    timezoneId: tz,
  });
  const page = await ctx.newPage();
  // install keeps wall time flowing from the shifted start, so timers and debounces still run
  if (clockDays) await page.clock.install({ time: Date.now() + clockDays * 86_400_000 });
  let errors: string[] = [];
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  page.on("pageerror", (e) => errors.push(e.message));
  const row = {
    errors: 0,
    hydration: 0,
    missing: 0,
    urlOnLoad: "",
    overflow: false,
    hero: false,
    share: "n/a",
    input: "-",
    status: 0,
  };
  const settle = async () => {
    await page.waitForLoadState("networkidle");
    await page.waitForTimeout(300);
  };
  const count = () => classifyErrors(errors);
  try {
    const url = `${origin}${BASE}/${locale}/${slug}/`;
    row.status = (await page.goto(url))?.status() ?? 0;
    await settle();
    const c = count();
    row.errors = c.other;
    row.hydration = c.hydration;
    row.missing = c.missingKeys;
    await page.waitForTimeout(900); // url-on-load: let the URL-sync debounce fire on the pristine page
    row.urlOnLoad = new URL(page.url()).search;
    const m = await page.evaluate(() => {
      const h = document.querySelector("[data-result-hero]");
      return {
        overflow: document.documentElement.scrollWidth > 375,
        hero: !!h && h.getBoundingClientRect().top < 812,
      };
    });
    row.overflow = m.overflow;
    row.hero = m.hero;

    const label = await pickInput(page);
    if (label) {
      row.input = label.replace(/\|/g, "/");
      const input = page.locator(PICKED);
      const cur = parseShown((await input.inputValue()) || "", locale);
      const next = cur !== null && cur !== 0 ? cur + 1 : 2;
      await input.evaluate((el: HTMLInputElement, v) => {
        Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")?.set?.call(el, v);
        el.dispatchEvent(new Event("input", { bubbles: true }));
        el.dispatchEvent(new Event("change", { bubbles: true }));
      }, String(next));
      await page
        .waitForFunction(() => /[?&](z|key)=/.test(location.href), null, { timeout: 2000 })
        .catch(() => {});
      if (!/[?&](z|key)=/.test(page.url())) row.share = "no-url";
      else {
        errors = [];
        await page.goto(page.url());
        await settle();
        await pickInput(page);
        const shown = (await page.locator(PICKED).count())
          ? await page.locator(PICKED).inputValue()
          : "";
        const h = count().hydration;
        row.share = h
          ? `hydration x${h}`
          : parseShown(shown, locale) === next
            ? "ok"
            : `stale (${shown})`;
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
  if (tz === nodeTz)
    console.error(
      `WARNING: browser TZ equals Node TZ (${tz}); build with TZ=UTC to reproduce production.`
    );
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

  const failed = (r: (typeof results)[number]) =>
    r.status !== 200 ||
    r.errors > 0 ||
    r.hydration > 0 ||
    r.missing > 0 ||
    r.urlOnLoad !== "" ||
    r.overflow ||
    !r.hero ||
    (r.share !== "ok" && r.share !== "n/a");
  const multi = locales.length > 1;
  const name = (i: number) => `${multi ? `${pages[i].l}:` : ""}${pages[i].p}`;
  const rows = results.map(
    (r, i) =>
      `| ${name(i)} | ${r.status !== 200 ? `HTTP ${r.status}` : r.errors} | ${r.hydration} | ${r.missing} | ${r.urlOnLoad ? `\`${r.urlOnLoad.replace(/\|/g, "/")}\`` : "ok"} | ${r.overflow ? "OVERFLOW" : "ok"} | ${r.hero ? "ok" : "no"} | ${r.share} | ${r.input} |`
  );
  const n = (f: (r: (typeof results)[number]) => boolean) => results.filter(f).length;
  const md = [
    "# v8 sweep",
    "",
    `Viewport 375x812, locale(s): ${locales.join(", ")}. Généré par \`npm run sweep\`.`,
    "",
    `Browser TZ: ${tz}; Node process TZ: ${nodeTz}; clock: +${clockDays} day(s). Build with \`TZ=UTC npm run build\`.`,
    ...(tz === nodeTz
      ? [`WARNING: browser and Node time zones are both ${tz}; this hides time-zone bugs.`]
      : []),
    "",
    "| Page | errors | hydration | missing keys | url on load | overflow | hero | share | input |",
    "|---|--:|--:|--:|:-:|:-:|:-:|:-:|---|",
    ...rows,
    "",
    "## Summary",
    "",
    `- pages: ${results.length}`,
    `- with console errors: ${n((r) => r.errors > 0)}`,
    `- with hydration errors (#418/#423/#425), initial load: ${n((r) => r.hydration > 0)}`,
    `- with missing i18n keys (MISSING_MESSAGE): ${n((r) => r.missing > 0)}`,
    `- URL not empty on pristine load: ${n((r) => r.urlOnLoad !== "")}`,
    `- horizontal overflow: ${n((r) => r.overflow)}`,
    `- result hero missing or below the fold: ${n((r) => !r.hero)}`,
    `- HTTP status not 200: ${n((r) => r.status !== 200)}`,
    `- FAIL (any of the above, no-url included): ${n(failed)}`,
    `- shared link ok: ${n((r) => r.share === "ok")}`,
    `- shared link n/a (no numeric input): ${n((r) => r.share === "n/a")}`,
    `- shared link no-url (URL did not change): ${n((r) => r.share === "no-url")}`,
    `- shared link broken (hydration, stale or fail): ${n((r) => /^(hydration|stale|fail)/.test(r.share))}`,
    "",
  ].join("\n");
  if (outFile) fs.writeFileSync(outFile, md);
  else console.log(md);
  if (check && results.some(failed)) process.exitCode = 1;
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
