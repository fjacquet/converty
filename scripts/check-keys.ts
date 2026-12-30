import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";

const LOCALES = ["en", "fr", "de", "it"];
const DECL =
  /(?:const|let)\s+(\w+)\s*=\s*(?:await\s+)?(?:useTranslations|getTranslations)\(\s*(?:\{[^}]*namespace:\s*)?["']([^"']*)["']/g;

export function has(messages: unknown, path: string): boolean {
  let d: unknown = messages;
  for (const p of path.split(".")) {
    if (!d || typeof d !== "object" || !(p in d)) return false;
    d = (d as Record<string, unknown>)[p];
  }
  return true;
}

// Literal t("key") calls under a useTranslations/getTranslations namespace; template keys are only counted.
export function extractKeys(src: string): { keys: string[]; dynamic: number } {
  const keys: string[] = [];
  let dynamic = 0;
  for (const [, v, ns] of src.matchAll(DECL)) {
    const call = new RegExp(`\\b${v}(?:\\.rich|\\.raw|\\.markup)?\\(\\s*(["'\`])([^"'\`]*)\\1`, "g");
    for (const [, q, key] of src.matchAll(call)) {
      if (q === "`" && key.includes("${")) dynamic++;
      else keys.push(ns ? `${ns}.${key}` : key);
    }
  }
  return { keys, dynamic };
}

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((n) => {
    const p = join(dir, n);
    if (n === "__tests__") return [];
    if (statSync(p).isDirectory()) return walk(p);
    return /\.tsx?$/.test(n) ? [p] : [];
  });
}

if (require.main === module) {
  const root = process.cwd();
  const msgs = Object.fromEntries(
    LOCALES.map((l) => [l, JSON.parse(readFileSync(join(root, `src/messages/${l}.json`), "utf8"))])
  );
  let dynamic = 0;
  let missing = 0;
  for (const f of walk(join(root, "src")).sort()) {
    const r = extractKeys(readFileSync(f, "utf8"));
    dynamic += r.dynamic;
    for (const key of new Set(r.keys)) {
      const locs = LOCALES.filter((l) => !has(msgs[l], key));
      if (locs.length) {
        missing++;
        console.log(`${key} [${locs.join(",")}] ${f.replace(`${root}/`, "")}`);
      }
    }
  }
  console.log(`missing keys: ${missing} | dynamic keys skipped: ${dynamic}`);
  process.exit(missing ? 1 : 0);
}
