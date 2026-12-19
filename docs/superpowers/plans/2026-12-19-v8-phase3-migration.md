# Converty v8 — Phase 3 (migration of the 188 remaining calculators) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Every one of the 191 calculators passes the spec §5 checklist (juste, compréhensible, moderne et graphique), so `v8.0.0` can be released.

**Architecture:** Six foundation tasks first (sweep tool, one store pattern, `NumberField`, the two missing visuals, pilots ported to the single pattern, i18n gates). Then 27 migration tasks, each one category or a slice of one (6–12 pages), each reusing the pilots' pattern and shared components, each its own PR. Correctness is proven by the existing reference tests (`it.fails` flipped to `it`), the rest by the sweep tool and the task review.

**Tech Stack:** Next.js 16 static export, React 19, Tailwind 4, next-intl 4, Zustand 5, mathjs 15, recharts 3, Vitest 5 + jsdom, Biome 2.6, Playwright (new dev dependency, sweep only).

**Spec:** `docs/superpowers/specs/2026-12-19-v8-design.md` (§1 juste, §2 compréhensible, §3 visuel, §5 checklist). Phase-2b final review: `.superpowers/sdd/2026-12-19-v8-phase2b-ui/final-review.md` findings 5–10 (copied into Tasks 2–6 below).

## Global Constraints

- One PR per task, branch `feat/v8-p3-<task-slug>` from `origin/main`; `gh pr create --repo fjacquet/converty --base main`; merge `--rebase` by the orchestrator only.
- Spec §5 is the definition of done for a page: mathjs where it applies; 2–3 sourced reference cases on the **displayed** string; shared formatter, no display `toFixed`; unit + precision + interpretation + input bounds; result visible at 375 px while typing; visual from the §3.2 table with a text equivalent; labels accented in en/fr/de/it.
- Every `it.fails` in `src/__tests__/reference/<cat>/<slug>.test.ts` for a migrated page becomes a passing `it`. A case may stay `it.fails` only with a `// v8-defer:` comment naming why; the orchestrator rules on each.
- Formatter: `formatValue` / `formatMoney` / `formatCompact` from `src/lib/format/number.ts` via `useFormatNumber()`; Swiss `'` grouping; money = 2 decimals, CHF.
- Inputs: `NumberField` / `SliderField` (locale parsing `10'000`, `1,5`, `1.5`); empty, unparsable or out-of-range input shows an inline message and never computes on 0/NaN.
- Layout: `ConverterLayout` card holds the calculator directly — no inner `<Card>`; `ResultHero` is the first child and always rendered (« — » when there is no result); controls ≥ 44 px.
- State: `createCalculatorStore` (after Task 2) for every page that needs inputs; no module-scope monkey-patching of `setValue`; no plain `useState` for calculator inputs.
- i18n: page metadata in `converter.<slug>.*`; calculator UI labels in `calculator.<category>.<camelSlug>.*`; shared generic labels in `calculator.labels|results|errors.*`. de = Swiss spelling (ss, never ß). A task edits only its own subtrees.
- Visuals from `src/components/converter/`: `ResultHero`, `ArcGauge`, `TimeSeriesChart`, `EquivalentsGrid`, `BreakdownBar` and `ComparisonBars` (Task 4), `SegmentedControl` (≤ 4 options instead of a select), `SwapButton`. A page needing a new visual kind stops and reports; no per-page chart components.
- Home and search must not load mathjs or recharts.
- Never commit `src/lib/data/*.json`, `public/search/*`; revert them after a build. Never run `scripts/v8-progress.ts` (it wipes the ticks); only the orchestrator edits `docs/v8-progress.md` and `CHANGELOG.md`.
- Context7 before any new mathjs, Intl, recharts or next-intl API.

## Review Focus

1. **Shared link (`?z=`) on any page** → renders without React #418 and shows the shared values, not the defaults. (Task 1 sweep checks it; Task 2 owns the fix.)
2. **Swiss/decimal-comma input** (`10'000`, `1,5`) and **empty field** → parsed value or inline error, never a silent 0. (Task 3 test; each migration task tests one field per page.)
3. **Result visible at 375 px without scrolling, no horizontal overflow**, de labels included (longest). (Task 1 sweep, per task.)
4. **A value exactly on a scale boundary** (zones, tax brackets, thresholds) → the label matches the displayed number. (Each task with an interpretation adds one boundary test, BMI-style.)
5. **de/it labels with transliterated umlauts or missing accents** (`Groesse`, `Unita`) → flagged by the gate. (Task 6.)

---

## Foundation (serial order: 1 → 2 → 3 ∥ 4 → 5 → 6)

### Task 1: Page sweep tool + baseline

**Files:** Create `scripts/v8-sweep.ts`, `docs/v8-sweep-baseline.md`; Modify `package.json` (devDependency `playwright`, script `"sweep": "tsx scripts/v8-sweep.ts"`).

**Produces:** `npm run sweep -- --out <file.md> [--only <cat>[/<slug>]] [--locale fr]` against a static server on `out/` (the script serves `out/` itself on a free port with basePath `/converty`).

- [ ] For each page directory (same discovery as `scripts/v8-progress.ts`) in locale fr (all four with `--all-locales`), at viewport 375×812, record:
  - console errors (separately: React #418/#423/#425 hydration codes),
  - `document.documentElement.scrollWidth > 375` (overflow),
  - result-in-viewport: the element `[data-result-hero]` exists and its top < 812 on load,
  - shared link: change the first enabled numeric input to a different valid value, wait for the URL to change, reload that URL, record hydration errors and whether the input shows the changed value.
- [ ] Add `data-result-hero` to the root element of `ResultHero` (one attribute, plus its test).
- [ ] Output one markdown table row per page (`cat/slug | errors | hydration | overflow | hero | share`), and a summary count.
- [ ] Run on a build of main, commit the result as `docs/v8-sweep-baseline.md`.
- [ ] Verify: run `--only health/bmi` twice; same output.

### Task 2: One store pattern in `createCalculatorStore` (review #6)

**Files:** Modify `src/stores/calculator-store.ts`, `src/lib/middleware/url-sync.ts` if needed; Test `src/__tests__/stores/calculator-store.test.ts`.

**Produces:**
- option `normalise?: (values: T) => T`, applied before validation in the factory, `setValue`, `setValues`, and to URL values;
- the store's initial `result`/`errors`/`calculationError` computed in the factory from the (normalised) initial values — no more `result: null` on first render;
- URL values are **not** read at module import; the store exposes `hydrateFromUrl(): void` and the factory returns a hook `useUrlHydration(store)` that calls it once in `useEffect`; server and first client render therefore use the same initial values (no #418).

- [ ] Tests: initial result present without any `setValue`; `normalise` maps an unknown option to the default before validation; module import with `?z=` in `window.location` does not change `values` until `hydrateFromUrl()`; after it, values = URL values and result recomputed; legacy `?key=value` still supported.
- [ ] Add `useUrlHydration` to every one of the ~90 pages using the store (mechanical; one import + one call next to the store hook).
- [ ] Gates: full vitest, type-check, biome; `npm run build`; `npm run sweep` and diff against the baseline: no page may gain an error; hydration errors on share links should drop.

### Task 3: `NumberField` (review #5)

**Files:** Create `src/components/converter/number-field.tsx`; Modify `slider-field.tsx` (use it for its text half), `src/app/[locale]/cooking/cooking-units/cooking-units-calculator.tsx` (replace the copied logic), `src/app/[locale]/finance/compound-interest/compound-interest-calculator.tsx` (replace local `MoneyField`); Test `src/__tests__/components/number-field.test.tsx`.

**Produces:** `NumberField({ label, value, onCommit, min?, max?, step?, unit?, inputMode?, error?, id? })` — text input, `parseLocaleNumber`, inline error for empty/unparsable/out-of-range, commits only valid numbers.

- [ ] Tests: `10'000` → 10000; `1,5` → 1.5; `` → error, no commit; `max+1` → range error, no commit; external value change resyncs the text.

### Task 4: `BreakdownBar` and `ComparisonBars`

**Files:** Create `src/components/converter/breakdown-bar.tsx`, `comparison-bars.tsx`; Tests alongside the other component tests. Run `dataviz` skill method; colours from the series tokens only.

**Produces:**
- `BreakdownBar({ parts: { label, value, tone? }[], format: (n) => string, total?: number })` — stacked horizontal bar + legend with values and percentages (text equivalent), the compound-interest split bar generalised; compound-interest switches to it.
- `ComparisonBars({ items: { label, value, highlight? }[], format, unitLabel? })` — horizontal bars sorted as given, value printed at each bar end, `<table>` equivalent visually hidden.
- [ ] Tests: legend and table text present; zero/negative values clamp to 0 width; highlight marks one item with text, not colour alone.

### Task 5: Pilots on the single pattern (review #7, #10)

**Files:** the three pilot calculators and their tests; `src/messages/{en,fr,de,it}.json` (key moves only).

- [ ] bmi: back on `createCalculatorStore` (+ `useUrlHydration`), shared links restored.
- [ ] compound-interest: drop module-scope patching and the render-time `fresh` result; `normalise` option instead.
- [ ] cooking-units: first result from the store, not `useEffect`.
- [ ] All three: no inner `<Card>`; `ResultHero` always rendered (« — »); UI labels moved to `calculator.<category>.<camelSlug>.*` per Global Constraints (update every `t()` call; old keys removed).
- [ ] Gates: full vitest, build, sweep on the three pages — 0 errors, hero in viewport, share link OK.

### Task 6: i18n gates

**Files:** Modify `scripts/check-diacritics.ts` and its test; `src/messages/de.json`, `src/messages/it.json`.

- [ ] de: flag `ae/oe/ue` stand-ins when the dictionary knows the umlaut form (`Groesse` → `Grösse`), and flag any `ß` (Swiss spelling rule).
- [ ] it: flag words ending `-ita`/`-ta` stand-ins when the dictionary knows the accented form (`Unita` → `Unità`).
- [ ] Replace every `ß` in de.json with `ss` (~77). Do **not** fix the other findings here — they belong to the migration task that owns the key; print the remaining count per top-level subtree into the PR body.

---

## Migration (waves of 3–4 tasks, after Task 6)

Every migration task follows the same steps; its brief lists the pages, their `it.fails` cases and the visual hint.

- [ ] **Step 1:** For each page, read the page, its calculator, its converter in `src/lib/converters/`, and its reference test.
- [ ] **Step 2:** Fix the converter so each `it.fails` passes; flip to `it`. Use mathjs (`src/lib/math.ts`) for units and arithmetic that has a mathjs form.
- [ ] **Step 3:** Rebuild the page on the single pattern (store + `useUrlHydration`, `ResultHero` first, shared inputs, `SegmentedControl` for ≤ 4 options, visual from §3.2, text equivalent), formatter everywhere, no display `toFixed`.
- [ ] **Step 4:** Add per page: one displayed-string test (rendered component or formatter output), one input-parsing test (`1,5` or `10'000` or empty), and a boundary test where an interpretation scale exists.
- [ ] **Step 5:** Labels: page keys moved to the convention; en/fr/de/it complete and accented; `npm run i18n:diacritics` clean for the task's subtrees.
- [ ] **Step 6:** Gates: focused tests, full vitest once, type-check, eslint on touched files, biome. Do not run the build (orchestrator builds and sweeps).
- [ ] **Step 7:** Report per page: visual chosen, fixed `it.fails`, anything deferred with reason, visible value changes vs v7 (for the CHANGELOG).

| # | Task slug | Pages | Known `it.fails` |
|---|---|---|---|
| M1 | small (automotive, physics, color, music) | fuel-efficiency, maintenance-intervals, tire-sizing, vehicle-financing, speed, rgb, bpm | 10 |
| M2 | chemistry | dilution, molarity, molecular-weight, periodic-table, ph-calculator, stoichiometry | 4 |
| M3 | cooking | food-cost, nutrition-calculator, recipe-scaler | 0 |
| M4 | crypto | exchange-rate, hash, mining, wallet-validator | 2 |
| M5 | data | bandwidth-delay-product, bandwidth, data-size, download-calculator, tcp-throughput | 7 |
| M6 | datetime | age, date, day-counter, day-of-week, duration-converter, hours, time-duration, time-zone, time | 21 |
| M7 | engineering | beam-deflection, column-buckling, engineering-unit-converter, moment-of-inertia, pipe-flow, stress-strain | 15 |
| M8 | finance-loans | auto-loan, credit-card, debt-payoff, down-payment, home-equity, loan, mortgage, personal-loan, student-loan | 5 |
| M9 | finance-savings | annuity-calculator, bond-calculator, inflation, ira-calculator, retirement-401k, retirement, roi, savings-goal | 5 |
| M10 | finance-retail | break-even, currency, discount, profit-margin, tip | 2 |
| M11 | realestate | mortgage-swiss, property-valuation, rental-yield | 1 |
| M12 | health-body | army-body-fat, body-fat, body-surface-area, body-type, corpulence, healthy-weight, ideal-weight, lean-body-mass | 5 |
| M13 | health-energy | bmr-calculator, calorie-calculator, calories-burned, carb-calculator, fat-intake, macro-calculator, protein-calculator, tdee-calculator, water-intake | 4 |
| M14 | health-medical | bac-calculator, due-date, gfr-calculator, one-rep-max, ovulation-calculator, pace-calculator, period-calculator, pregnancy-weight-gain, sleep-calculator, target-heart-rate | 12 |
| M15 | infra-licensing | cpu-comparison-calculator, hyperv-consolidation, hypervisor-comparison, vmware-licensing-calculator, windows-licensing | 14 |
| M16 | infra-capacity | k8s-capacity-calculator, server-refresh-calculator, server-virtualization-calculator, virtualization-cost, vm-storage-calculator | 1 |
| M17 | math-arith | average-calculator, basic-calculator, big-number, binary-calculator, exponent-calculator, factor-calculator, fraction-calculator, gcd-lcm-calculator, hex-calculator, logarithm-calculator | 3 |
| M18 | math-numbers | half-life-calculator, long-division, matrix-calculator, number-sequence, percent-error-calculator, percentage-calculator, prime-factorization-calculator, random-number-calculator, ratio-calculator, root-calculator, rounding-calculator, scientific-notation | 4 |
| M19 | math-geometry | area-calculator, circle-calculator, distance-calculator, pythagorean-calculator, quadratic-calculator, slope-calculator, surface-area-calculator, triangle-calculator, volume-calculator | 2 |
| M20 | math-stats | confidence-interval-calculator, p-value-calculator, permutation-combination-calculator, probability-calculator, sample-size-calculator, standard-deviation-calculator, statistics-calculator, z-score-calculator | 6 |
| M21 | network | bb-credit-calculator, cidr-range, ip-calculator, latency-converter, subnet-calculator, throughput-calculator | 10 |
| M22 | photo-optics | advanced-dof, circle-of-confusion, depth-of-field, diffraction, dof-table, focal-equivalent, hyperfocal, macro-diffraction, macro-dof | 10 |
| M23 | photo-image | aspect-fit, aspect-ratio, composition, dpi, image-filesize, megapixel-aspects, megapixels, portrait-distance | 3 |
| M24 | photo-exposure | golden-hour, light-ev, nd-filter, spot-stars, star-trails, sun-position, time-lapse | 3 |
| M25 | video | audio-filesize, common-bitrates, dcp-filesize, foot-lambert, frame-rate, screen-size, video-bitrate, video-file-size | 12 |
| M26 | web | csp, emoji-chars, html-chars, html-encoder, https-check, redirect-check, seo-performance, spf-check, url-encoder | 19 |

(26 tasks, 188 pages. `cooking-units`, `bmi`, `compound-interest` are done in Task 5.)

**Orchestrator per merged task:** build the branch, `npm run sweep -- --only <cat>`, compare with baseline (no new errors, hero in viewport, share OK, no overflow), spot-check 2 pages in Chromium (fr 375 light, de 1280 dark), tick `docs/v8-progress.md` boxes it verified, add the reported visible changes to `CHANGELOG.md` Unreleased.

## Release (after M26)

- [ ] Full sweep all locales: 0 console errors, 0 overflow, hero in viewport on 191 pages.
- [ ] `docs/v8-progress.md` fully ticked; `it.fails` count 0 or each `v8-defer` ruled.
- [ ] Final whole-phase review (most capable model).
- [ ] Release `v8.0.0`: read what the release workflow publishes before tagging; ask Fred before pushing the tag.
