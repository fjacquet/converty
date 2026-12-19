/**
 * Generates docs/v8-progress.md: one checklist row per calculator page directory (spec §5).
 * Run: npx tsx scripts/v8-progress.ts
 */
import * as fs from "node:fs";
import * as path from "node:path";

const COLS = ["Maths", "Réf.", "Format", "Clarté", "Mobile", "Visuel", "i18n"];
const APP = path.join(__dirname, "../src/app/[locale]");
const pages = fs
  .readdirSync(APP, { withFileTypes: true })
  .filter((d) => d.isDirectory())
  .flatMap((cat) =>
    fs
      .readdirSync(path.join(APP, cat.name), { withFileTypes: true })
      .filter((d) => d.isDirectory() && fs.existsSync(path.join(APP, cat.name, d.name, "page.tsx")))
      .map((d) => ({ category: cat.name, slug: d.name })),
  )
  .sort((a, b) => a.category.localeCompare(b.category) || a.slug.localeCompare(b.slug));
const rows = pages
  .map((c) => `| ${c.category} | ${c.slug} |${COLS.map(() => "   ").join("|")}|`);

const out = [
  "# v8 progress",
  "",
  "Généré par `npx tsx scripts/v8-progress.ts` (spec §5). Cocher avec `x`.",
  "",
  "Maths = mathjs, sans facteur maison · Réf. = 2–3 cas sourcés testés sur la valeur affichée · Format = formateur partagé, pas de `toFixed` · Clarté = unité, précision, interprétation, bornes · Mobile = résultat visible à 375 px · Visuel = adapté au résultat, avec équivalent texte · i18n = 4 locales accentuées",
  "",
  `| Catégorie | Slug |${COLS.map((c) => ` ${c} `).join("|")}|`,
  `|---|---|${COLS.map(() => ":-:").join("|")}|`,
  ...rows,
  "",
].join("\n");
fs.writeFileSync(path.join(__dirname, "../docs/v8-progress.md"), out);
console.log(`${rows.length} rows`);
