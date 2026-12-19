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
  it: new Set(),
};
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

export type Issue = { key: string; word: string; suggestion: string };

export async function findIssues(messages: unknown, locale: Locale): Promise<Issue[]> {
  const spell = await loadSpell(locale);
  const issues: Issue[] = [];
  const walk = (node: unknown, path: string) => {
    if (typeof node === "string") {
      // Strip ICU placeholders / tags before tokenising.
      const text = node.replace(/\{[^}]*\}|<[^>]*>/g, " ");
      for (const word of new Set(text.match(/[\p{L}]{3,}/gu) ?? [])) {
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
  if (!(locale in DICT_DIR)) {
    console.error("usage: check-diacritics.ts <fr|de|it>");
    process.exit(2);
  }
  const messages = JSON.parse(
    readFileSync(join(process.cwd(), `src/messages/${locale}.json`), "utf8")
  );
  findIssues(messages, locale).then((issues) => {
    for (const i of issues) console.log(`${i.key} : ${i.word} → ${i.suggestion}`);
    process.exit(issues.length ? 1 : 0);
  });
}
