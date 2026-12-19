import { readFileSync } from "node:fs";
import { join } from "node:path";
import { loadModule } from "hunspell-asm";

const DICT_DIR = { fr: "dictionary-fr", de: "dictionary-de", it: "dictionary-it" } as const;
type Locale = keyof typeof DICT_DIR;

// dictionary-* are ESM with top-level await; the repo is CJS, so mount the hunspell files directly.
async function loadSpell(locale: Locale) {
  const factory = await loadModule();
  const dir = join(process.cwd(), "node_modules", DICT_DIR[locale]);
  const aff = factory.mountBuffer(readFileSync(join(dir, "index.aff")), `${locale}.aff`);
  const dic = factory.mountBuffer(readFileSync(join(dir, "index.dic")), `${locale}.dic`);
  const hs = factory.create(aff, dic);
  return { correct: (w: string) => hs.spell(w) };
}

// Accented variants per ASCII letter (ß only for "ss" handled separately: excluded by plan).
const VARIANTS: Record<string, string> = {
  a: "àâä",
  e: "éèêë",
  i: "îïì",
  o: "ôòö",
  u: "ùûü",
  c: "ç",
  A: "ÀÂÄ",
  E: "ÉÈÊË",
  I: "ÎÏ",
  O: "ÔÖ",
  U: "ÙÛÜ",
  C: "Ç",
};
// Reviewed false positives: loanwords/acronyms that must stay unaccented.
const IGNORE: Record<Locale, Set<string>> = {
  fr: new Set(["email", "emoji"]),
  de: new Set(["sae", "range"]),
  it: new Set(["abilita", "gratuita", "meta"]),
};
// Unaccented French forms the dictionary pass misses (more than MAX_POSITIONS candidate letters, or a multi-word phrase).
// Whole-word (unicode-aware: \b would match inside "mètres"), case-insensitive; only forms that are never correct French.
const FR_UNACCENTED: [RegExp, string][] = [
  [/(?<!\p{L})(?:mise a jour|a jour)(?!\p{L})/giu, "à jour"],
  [/(?<!\p{L})d[eé]bit estime(?!\p{L})/giu, "débit estimé"],
  [/(?<!\p{L})efficacite(?!\p{L})/giu, "efficacité"],
  [/(?<!\p{L})specifications?(?!\p{L})/giu, "spécification(s)"],
];
const MAX_POSITIONS = 6; // shortcut: longer words with more candidate letters are skipped, raise if misses appear

function variants(word: string): string[] {
  const pos = [...word].flatMap((ch, i) => (VARIANTS[ch] ? [i] : []));
  if (pos.length === 0 || pos.length > MAX_POSITIONS) return [];
  let out = [word];
  for (const i of pos) {
    out = out.flatMap((w) => [
      w,
      ...[...VARIANTS[w[i]]].map((v) => w.slice(0, i) + v + w.slice(i + 1)),
    ]);
  }
  return out.slice(1);
}

// Strict de: ae/oe/ue stand-ins whose umlaut form the dictionary knows (Groesse → Grösse).
const UMLAUT: [string, string][] = [
  ["ae", "ä"],
  ["oe", "ö"],
  ["ue", "ü"],
];
function umlautVariants(word: string): string[] {
  const spots = UMLAUT.flatMap(([a, u]) =>
    [...word.matchAll(new RegExp(a, "gi"))].map((m) => ({ i: m.index as number, u }))
  );
  if (spots.length === 0 || spots.length > 3) return [];
  let out = [word];
  for (const { i, u } of spots)
    out = out.flatMap((w) => [
      w,
      w.slice(0, i) + (w[i] === w[i].toUpperCase() ? u.toUpperCase() : u) + w.slice(i + 2),
    ]);
  return out.slice(1);
}

export type Issue = { key: string; word: string; suggestion: string };

export async function findIssues(
  messages: unknown,
  locale: Locale,
  strict = false
): Promise<Issue[]> {
  const spell = await loadSpell(locale);
  const issues: Issue[] = [];
  const walk = (node: unknown, path: string) => {
    if (typeof node === "string") {
      // Swiss spelling: ß is never used in de (always gated, not only strict).
      if (locale === "de" && node.includes("ß"))
        issues.push({
          key: path,
          word: node.match(/[\p{L}]*ß[\p{L}]*/u)?.[0] ?? "ß",
          suggestion: "ss",
        });
      if (locale === "fr")
        for (const [re, fix] of FR_UNACCENTED)
          for (const m of node.matchAll(re))
            issues.push({ key: path, word: m[0], suggestion: fix });
      // Strip ICU placeholders / tags before tokenising.
      const text = node.replace(/\{[^}]*\}|<[^>]*>/g, " ");
      for (const word of new Set(text.match(/[\p{L}]{3,}/gu) ?? [])) {
        if (strict && !/\P{ASCII}/u.test(word) && !IGNORE[locale].has(word.toLowerCase())) {
          const alt =
            locale === "de"
              ? umlautVariants(word)
              : locale === "it" && /ta$/i.test(word)
                ? [word.slice(0, -1) + "à"]
                : [];
          // dictionary-de is de-DE: it only knows ß, so also try Swiss ss → ß.
          const ok = (v: string) => spell.correct(v) || spell.correct(v.toLowerCase());
          const known = alt.filter((v) => ok(v) || (locale === "de" && ok(v.replace(/ss/g, "ß"))));
          if (known.length) {
            issues.push({ key: path, word, suggestion: known.join(" / ") });
            continue;
          }
        }
        if (
          /\P{ASCII}/u.test(word) ||
          IGNORE[locale].has(word.toLowerCase()) ||
          spell.correct(word) ||
          spell.correct(word.toLowerCase())
        )
          continue;
        const hits = variants(word).filter(
          (v) => spell.correct(v) || spell.correct(v.toLowerCase())
        );
        if (hits.length) issues.push({ key: path, word, suggestion: hits.join(" / ") });
      }
    } else if (node && typeof node === "object") {
      for (const [k, v] of Object.entries(node)) walk(v, path ? `${path}.${k}` : k);
    }
  };
  walk(messages, "");
  return issues;
}

if (require.main === module) {
  const locale = process.argv[2] as Locale;
  const strict = process.argv[3] === "--strict";
  if (!(locale in DICT_DIR)) {
    console.error("usage: check-diacritics.ts <fr|de|it> [--strict]");
    process.exit(2);
  }
  const messages = JSON.parse(
    readFileSync(join(process.cwd(), `src/messages/${locale}.json`), "utf8")
  );
  findIssues(messages, locale, strict).then((issues) => {
    for (const i of issues) console.log(`${i.key} : ${i.word} → ${i.suggestion}`);
    if (strict) {
      const by: Record<string, number> = {};
      for (const i of issues) by[i.key.split(".")[0]] = (by[i.key.split(".")[0]] ?? 0) + 1;
      console.log(
        `${locale} strict findings per subtree: ${JSON.stringify(by)} total ${issues.length}`
      );
    }
    process.exit(issues.length ? 1 : 0);
  });
}
