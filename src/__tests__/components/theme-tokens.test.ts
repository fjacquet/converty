import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const root = process.cwd();
const css = readFileSync(join(root, "src/app/globals.css"), "utf8");

function block(start: RegExp): string {
  const m = start.exec(css);
  if (!m) throw new Error(`block not found: ${start}`);
  let depth = 0;
  for (let i = css.indexOf("{", m.index); i < css.length; i++) {
    if (css[i] === "{") depth++;
    if (css[i] === "}" && --depth === 0) return css.slice(m.index, i);
  }
  throw new Error("unbalanced block");
}

function tokens(b: string): Record<string, string> {
  const out: Record<string, string> = {};
  for (const m of b.matchAll(/--color-([\w-]+):\s*([^;]+);/g)) out[m[1]] = m[2].trim();
  return out;
}

function toRgb(value: string): [number, number, number] {
  const o = /^oklch\(\s*([\d.]+)\s+([\d.]+)\s+([\d.]+)\s*\)$/.exec(value);
  if (!o) throw new Error(`not oklch: ${value}`);
  const [L, C, h] = [Number(o[1]), Number(o[2]), (Number(o[3]) * Math.PI) / 180];
  const a = C * Math.cos(h);
  const b = C * Math.sin(h);
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ].map((v) => Math.min(1, Math.max(0, v))) as [number, number, number];
}

// toRgb already yields linear sRGB, which is what relative luminance needs.
function luminance(value: string): number {
  const [r, g, b] = toRgb(value);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

const light = tokens(block(/@theme\s*\{/));
const dark = { ...light, ...tokens(block(/\.dark\s*\{/)) };

const pairs: [string, string][] = [
  ["foreground", "background"],
  ["foreground", "card"],
  ["muted-foreground", "card"],
  ["muted-foreground", "background"],
  ["primary-foreground", "primary"],
  ["primary", "card"],
  ["header-foreground", "header"],
  ["header-field-foreground", "header-field"],
  ["destructive", "card"],
];

describe("theme tokens", () => {
  it.each([
    ["light", light],
    ["dark", dark],
  ] as const)("token pairs meet AA in %s theme", (_name, t) => {
    for (const [fg, bg] of pairs) {
      expect(contrast(t[fg], t[bg]), `${fg} on ${bg}`).toBeGreaterThanOrEqual(4.5);
    }
  });

  it("reduced-motion rule present", () => {
    const rule = block(/@media \(prefers-reduced-motion: reduce\)/);
    expect(rule).toMatch(/\*,\s*\*::before,\s*\*::after/);
    expect(rule).toMatch(/animation-duration:\s*0\.01ms !important/);
    expect(rule).toMatch(/animation-iteration-count:\s*1 !important/);
    expect(rule).toMatch(/transition-duration:\s*0\.01ms !important/);
  });

  it("i18n keys exist in every locale", () => {
    const keys = [
      "common.menu",
      "common.chart",
      "common.table",
      "common.swapUnits",
      "common.about",
      "common.theme",
      "common.validation.outOfRange",
    ];
    for (const locale of ["en", "fr", "de", "it"]) {
      const msgs = JSON.parse(readFileSync(join(root, `src/messages/${locale}.json`), "utf8"));
      for (const key of keys) {
        const v = key.split(".").reduce((o, k) => o?.[k], msgs);
        expect(typeof v === "string" && v.length > 0, `${locale}:${key}`).toBe(true);
      }
    }
  });
});
