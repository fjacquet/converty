# Converty v8 — Phase 2a : fondations calcul et affichage — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Poser l'instance mathjs, le formateur unique et les règles « compréhensible » dont dépendent les 167 migrations, et corriger les défauts déjà connus (« 1/8 L », accents, bandeau en anglais).

**Architecture:** `src/lib/math.ts` (calcul, importé par les convertisseurs seulement), `src/lib/format/` (affichage, sans dépendance React sauf le hook), convertisseurs purs sans locale. Les pages formatent via `useFormatNumber()`.

**Tech Stack:** mathjs 15.x, `Intl.NumberFormat`, next-intl 4, Vitest.

**Spec:** `docs/superpowers/specs/2026-12-19-v8-design.md` § 1, § 2, § 5.

**Prérequis :** phase 1 mergée (`docs/superpowers/plans/2026-12-19-v8-phase1-tools.md`).

## Global Constraints

- mathjs `^15.3.0`. Context7 `/josdejong/mathjs` avant chaque API utilisée.
- Les pages n'importent jamais `@/lib/math`.
- Cuisine : cup = 240 ml, tbsp = 15 ml, tsp = 5 ml, libellé « étiquetage US », source 21 CFR 101.9(b)(5)(viii) https://www.ecfr.gov/current/title-21/section-101.9. fl-oz et oz = unités natives mathjs (`floz`, `oz`).
- Données : kB = 1000, KiB = 1024 (unités natives mathjs `kB`, `KiB`).
- Arrondi d'affichage : `maximumSignificantDigits: 4, maximumFractionDigits: 2, roundingPriority: "morePrecision"`.
- Locale de nombre = `localeFormats[locale].numberLocale` (`src/i18n/config.ts`), devise = `localeFormats[locale].currency` (CHF).
- Unité lisible en plus quand |valeur| < 0,01 ou ≥ 10 000.
- Fraction uniquement pour cup/tbsp/tsp ; sous 1/16 → décimal.
- Tests de référence : source citée dans le nom ou un commentaire du test ; jamais d'attendu calculé par notre code.
- Gates avant commit : `npm run type-check`, `npm run lint` (pas d'avertissement nouveau), `npm run test:run`, `npm run build`.
- Branche `feat/v8-foundations` depuis `origin/main`, PR unique en fin de plan ou une par tâche, `--rebase`.
- Les attendus `Intl` ci-dessous viennent de Node 26 (ICU local). CI tourne sur Node 24 : si un attendu diffère en CI, s'arrêter et signaler, ne pas ajuster l'attendu à l'aveugle.

## Review Focus

1. Valeur négative (température, écart) : le formateur garde le signe et l'unité lisible ne s'applique pas aux unités à décalage (°C/°F) → test Task 3.
2. `NaN`, `Infinity`, `-0` envoyés au formateur : renvoient « — » (tiret cadratin), jamais « NaN » ni « -0 » → test Task 2.
3. Bruit flottant (`10.000000000000002` de `cl→ml`) : s'affiche « 10 » → test Task 2.
4. Changement de langue en cours de session : le hook reformate avec la nouvelle locale sans rechargement → test Task 5.
5. Recette avec unité libre non reconnue (« pincée ») : pas de fraction, pas d'erreur → test Task 4.

---

### Task 1: Instance mathjs

**Files:** Create `src/lib/math.ts` ; Modify `package.json` ; Test `src/__tests__/lib/math.test.ts`.

**Interfaces — Produces:**
- `export const math: MathJsInstance` — `create(all, { number: "number" })`, unités cuisine créées.
- `export const bigmath: MathJsInstance` — `create(all, { number: "BigNumber", precision: 64 })`.
- Unités créées sur `math` : `cupLabel` (`240 ml`), `tbspLabel` (`15 ml`), `tspLabel` (`5 ml`).

- [ ] **Step 1: Test**

```ts
it("cup/tbsp/tsp — 21 CFR 101.9(b)(5)(viii)", () => {
  expect(math.unit(1, "cupLabel").toNumber("ml")).toBe(240);
  expect(math.unit(1, "tbspLabel").toNumber("ml")).toBe(15);
  expect(math.unit(1, "tspLabel").toNumber("ml")).toBe(5);
});
it("1 ml = 0.001 l (SI)", () => expect(math.unit(1, "ml").toNumber("l")).toBeCloseTo(0.001, 12));
it("kB vs KiB (IEC 80000-13)", () => {
  expect(math.unit(1, "kB").toNumber("B")).toBe(1000);
  expect(math.unit(1, "KiB").toNumber("B")).toBe(1024);
});
it("BigNumber money arithmetic", () => expect(bigmath.evaluate("0.1 + 0.2").toString()).toBe("0.3"));
```

- [ ] **Step 2:** `npx vitest run src/__tests__/lib/math.test.ts` → FAIL (module absent).
- [ ] **Step 3:** `npm i mathjs@^15.3.0`, implémenter `src/lib/math.ts`.
- [ ] **Step 4:** Test → PASS. Commit `feat(math): shared mathjs instances with US labelling cooking units`.

### Task 2: Formateur de nombres

**Files:** Create `src/lib/format/number.ts` ; Test `src/__tests__/lib/format/number.test.ts`.

**Interfaces — Produces:**
- `export function formatValue(value: number, locale: string, opts?: { unit?: string; notation?: "standard" | "scientific" }): string`
- `export function formatMoney(value: number, locale: string, currency: string): string`

Règles : non fini ou `-0` → `"—"` ; |valeur| ≥ 1e12 → scientifique ; non nul ne s'affiche jamais `0` (si l'arrondi donne 0, passer en scientifique) ; `unit` ajoutée après une espace insécable `\u00a0`.

- [ ] **Step 1: Test** (attendus = sortie Intl Node 26)

```ts
it.each([
  ["fr-CH", 1234.5, "1'234,5"], ["de-CH", 1234.5, "1'234.5"], ["it-CH", 1234.5, "1234.5"],
  ["fr-CH", 0.001, "0,001"], ["de-CH", 0.001234567, "0.001235"], ["de-CH", 12345678.91, "12'345'678.91"],
  ["de-CH", 10.000000000000002, "10"], ["de-CH", -3.5, "-3.5"],
])("formatValue %s %d", (l, v, s) => expect(formatValue(v, l)).toBe(s));
it("unit with nbsp", () => expect(formatValue(0.001, "fr-CH", { unit: "L" })).toBe("0,001\u00a0L"));
it.each([NaN, Infinity, -0])("non-displayable %d", (v) => expect(formatValue(v, "fr-CH")).toBe("—"));
it("tiny non-zero never 0", () => expect(formatValue(1e-9, "de-CH")).not.toMatch(/^0$/));
it("money", () => {
  expect(formatMoney(1234.5, "fr-CH", "CHF")).toBe("1'234.50\u00a0CHF");
  expect(formatMoney(1234.5, "de-CH", "CHF")).toBe("CHF\u00a01'234.50");
});
```

- [ ] **Step 2:** Run → FAIL.
- [ ] **Step 3:** Implémenter avec `Intl.NumberFormat` (Global Constraints). Ne pas modifier `src/lib/utils/format.ts` ici : ses appelants migreront en phase 3 et il sera supprimé quand il n'en aura plus.
- [ ] **Step 4:** Run → PASS. Commit `feat(format): locale-aware value and money formatter`.

### Task 3: Unité lisible

**Files:** Create `src/lib/format/readable-unit.ts` ; Test `src/__tests__/lib/format/readable-unit.test.ts`.

**Interfaces:**
- Consumes `math` (Task 1).
- Produces `export function toReadableUnit(value: number, unit: string, family: readonly string[]): { value: number; unit: string } | null` — `null` si 0,01 ≤ |valeur| < 10 000, si `unit` a un décalage (`degC`, `degF`) ou si aucune unité de `family` ne fait mieux. Sinon l'unité de `family` dont la valeur convertie tombe dans [1, 1000), à défaut la plus proche de cet intervalle.
- Produces `export const UNIT_FAMILIES: { volume: readonly ["ml","cl","dl","l"]; mass: readonly ["mg","g","kg","t"]; length: readonly ["mm","cm","m","km"]; data: readonly ["B","kB","MB","GB","TB"]; dataIec: readonly ["B","KiB","MiB","GiB","TiB"] }`.

- [ ] **Step 1: Test**

```ts
it("0.001 l → 1 ml", () => expect(toReadableUnit(0.001, "l", UNIT_FAMILIES.volume)).toEqual({ value: expect.closeTo(1, 9), unit: "ml" }));
it("0.00003 g → 0.03 mg", () => expect(toReadableUnit(0.00003, "g", UNIT_FAMILIES.mass)).toEqual({ value: expect.closeTo(0.03, 9), unit: "mg" }));
it("0.5 l → null", () => expect(toReadableUnit(0.5, "l", UNIT_FAMILIES.volume)).toBeNull());
it("25000 m → 25 km", () => expect(toReadableUnit(25000, "m", UNIT_FAMILIES.length)).toEqual({ value: expect.closeTo(25, 9), unit: "km" }));
it("-0.004 l keeps sign", () => expect(toReadableUnit(-0.004, "l", UNIT_FAMILIES.volume)).toEqual({ value: expect.closeTo(-4, 9), unit: "ml" }));
it("offset units excluded", () => expect(toReadableUnit(0.001, "degC", ["degC"])).toBeNull());
```

- [ ] **Step 2:** Run → FAIL. **Step 3:** Implémenter via `math.unit(value, unit).toNumber(candidate)`. **Step 4:** Run → PASS. Commit `feat(format): readable unit suggestion`.

### Task 4: Fraction de cuisine + correction « 1/8 L »

**Files:**
- Create `src/lib/format/cooking-fraction.ts`
- Modify `src/lib/converters/cooking/types.ts:24-63` (supprimer `COMMON_FRACTIONS` et `formatAsFraction`)
- Modify `src/lib/converters/cooking/cooking-units.ts:186-190`, `src/lib/converters/cooking/recipe-scaler.ts:193`
- Modify `src/app/[locale]/cooking/cooking-units/cooking-units-calculator.tsx:260-266`, `src/app/[locale]/cooking/recipe-scaler/recipe-scaler-calculator.tsx:~302`
- Test `src/__tests__/lib/format/cooking-fraction.test.ts`, `src/__tests__/lib/converters/cooking/cooking-units.test.ts`

**Interfaces — Produces:**
- `export function toCookingFraction(value: number, unit: string): string | null` — `null` si `unit` ∉ `["cup","tbsp","tsp"]` ou si 0 < |valeur| < 1/16 ; sinon entier + fraction la plus proche parmi 1/8, 1/4, 1/3, 3/8, 1/2, 5/8, 2/3, 3/4, 7/8 (via `math.fraction`), ex. `"2 1/2"`.
- `CookingUnitResult.convertedAmountFractional: string | null` et `RecipeScaleResult…scaledAmountFractional: string | null` (même nom, type élargi ; plus de suffixe d'unité dans la chaîne).

- [ ] **Step 1: Tests**

```ts
it.each([[0.25,"cup","1/4"],[2.5,"cup","2 1/2"],[0.333,"tbsp","1/3"],[1,"tsp","1"]])("%d %s → %s", (v,u,s) => expect(toCookingFraction(v,u)).toBe(s));
it.each([[0.001,"l"],[0.5,"kg"],[3,"pincée"],[0.03,"cup"]])("%d %s → null", (v,u) => expect(toCookingFraction(v,u)).toBeNull());
// cooking-units.test.ts — non-régression capture mobile du 2026-12-19
it("1 ml → l: 0.001, no fraction", () => {
  const r = convertCookingUnit({ amount: 1, fromUnit: "ml", toUnit: "l" /* + champs requis existants */ });
  expect(r.ok && r.value.convertedAmount).toBeCloseTo(0.001, 12);
  expect(r.ok && r.value.convertedAmountFractional).toBeNull();
});
```

- [ ] **Step 2:** Run → FAIL. **Step 3:** Implémenter ; dans les deux pages, afficher en grand `toCookingFraction` s'il n'est pas `null`, sinon `formatValue(convertedAmount, numberLocale, { unit })`, avec `toReadableUnit` en dessous si non `null`. Les facteurs `VOLUME_TO_ML` restent pour l'instant (migration mathjs complète de la catégorie en phase 3).
- [ ] **Step 4:** `npm run test:run` → PASS (adapter les attendus existants qui contenaient `"1/8 L"`-style uniquement si l'ancien attendu était faux ; le noter dans le commit). Commit `fix(cooking): never show fractions for metric units (1 ml → 0.001 L)`.

### Task 5: Hook `useFormatNumber`

**Files:** Create `src/lib/format/use-format-number.ts` ; Test `src/__tests__/lib/format/use-format-number.test.tsx` (`// @vitest-environment jsdom`).

**Interfaces:**
- Consumes `formatValue`, `formatMoney`, `toReadableUnit`, `localeFormats`, `useLocale` (next-intl).
- Produces `export function useFormatNumber(): { value(v: number, opts?: { unit?: string; notation?: "standard" | "scientific" }): string; money(v: number): string; readable(v: number, unit: string, family: readonly string[]): string | null }` — `readable` renvoie la chaîne formatée (« 1 ml ») ou `null`.

- [ ] **Step 1: Test** — rendre un composant sous `NextIntlClientProvider locale="fr"` puis `"de"` : `value(1234.5)` → `"1'234,5"` puis `"1'234.5"` ; `money(1234.5)` en fr → `"1'234.50\u00a0CHF"`.
- [ ] **Step 2:** FAIL → **Step 3:** implémenter (mémoïser par locale) → **Step 4:** PASS. Commit `feat(format): useFormatNumber hook`.

### Task 6: Accents et libellés (4 locales)

**Files:** Modify `src/messages/fr.json`, `de.json`, `it.json` ; Create `scripts/check-diacritics.ts` ; Modify `package.json` (`"i18n:diacritics"`).

**Interfaces — Produces:** `npx tsx scripts/check-diacritics.ts <locale>` → liste `clé : mot → suggestion`, code de sortie 1 s'il en reste.

- [ ] **Step 1:** Script : pour chaque mot ASCII des valeurs, s'il n'est pas dans le dictionnaire hunspell de la langue (`dictionary-fr`, `dictionary-de`, `dictionary-it`, devDependencies) mais qu'une variante accentuée l'est (même lettres, voyelles/`c`/`ss`↔`ß` exceptés), le signaler. Test : sur `{"a":"Resultat detaille"}` → 2 signalements (`Résultat`, `détaillé`) ; sur `{"a":"Résultat"}` → 0.
- [ ] **Step 2:** Lancer sur fr, de, it ; corriger chaque signalement à la main (pas de remplacement automatique : noms propres, sigles). Re-lancer → 0.
- [ ] **Step 3:** `npx @lingual/i18n-check` (déjà installé) → pas de clé manquante. Commit `fix(i18n): restore missing diacritics in fr/de/it`.

### Task 7: Bandeau d'installation traduit

**Files:** Modify `src/components/ui/install-prompt.tsx:~100-130`, `src/messages/{en,fr,de,it}.json` (clés `pwa.install.title`, `pwa.install.iosHint`).

- [ ] **Step 1:** Remplacer « Install Converty » et « Tap … then "Add to Home Screen" » par `useTranslations("pwa.install")` ; textes fr : « Installer Converty », « Touchez {icon} puis « Sur l'écran d'accueil » » (libellé iOS français officiel). de/it : libellés iOS officiels de chaque langue, à vérifier (Apple support) avant d'écrire.
- [ ] **Step 2:** Test de rendu (jsdom) en fr → contient « Installer Converty ». Gates. Commit `fix(pwa): translate install prompt`. (Position et fermeture du bandeau : phase 2b UI.)

### Task 8: Suivi et convention de tests de référence

**Files:** Create `docs/v8-progress.md`, `scripts/v8-progress.ts` ; Modify `docs/CALCULATOR_GUIDE.md` (section « Tests de référence v8 »).

- [ ] **Step 1:** `scripts/v8-progress.ts` lit le registre (`src/lib/registry/`) et génère `docs/v8-progress.md` : une ligne par calculateur (catégorie, slug) et les 7 colonnes de la liste de contrôle du spec § 5, vides. Vérif : 167 lignes (`grep -c '^| ' docs/v8-progress.md` − en-tête = 167). Si le registre n'en compte pas 167, s'arrêter et signaler l'écart.
- [ ] **Step 2:** Section guide : format d'un cas de référence (`it("<cas> — source: <URL ou référence>")`), interdiction d'un attendu calculé par notre code, test de la chaîne affichée via `formatValue`. Commit `docs: v8 progress tracker and reference-test convention`.

### Task 9: Contrôle du poids

- [ ] **Step 1:** `ANALYZE=true npm run build`. Expected : First Load JS de `/[locale]` (accueil) et de la recherche ≤ baseline phase 1 + 1 kB ; mathjs présent seulement dans les chunks de `cooking-units` et `recipe-scaler`.
- [ ] **Step 2:** Si mathjs apparaît dans un chunk partagé de l'accueil : s'arrêter, signaler la taille et le chemin d'import (pas d'import dynamique improvisé).
- [ ] **Step 3:** Noter les chiffres dans la description de la PR. PR `feat: v8 foundations (math, format, i18n fixes)`, merge `--rebase`.

---

## Suite (hors de ce plan)

- **Phase 2b — UI** : maquettes (3 calculateurs : conversion, échelle, série ; mobile + desktop) validées par Fred, puis plan dédié : thème OKLCH, en-tête, composants de résultat et d'entrée, bandeau.
- **Phase 3 — migration** : un plan par catégorie, écrit quand 2a et 2b sont mergées (les interfaces des composants seront connues).
