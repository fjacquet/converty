# Converty v8 — Phase 1 : outils à jour — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Amener toutes les dépendances et l'outillage de Converty aux dernières versions, retirer les deux bibliothèques abandonnées, sans changer un seul résultat affiché.

**Architecture:** Une branche + une PR par tâche, chacune depuis `origin/main` à jour, mergée avant la suivante. Aucune modification de calculateur sauf `crypto/hash.ts` et `crypto/wallet-validator.ts`.

**Tech Stack:** npm, Next 16, TypeScript, ESLint, Vitest, Biome (format seulement), GitHub Actions `fjacquet/ci@v1`.

**Spec:** `docs/superpowers/specs/2026-12-19-v8-design.md` § 4.

## Global Constraints

- Refresh du graphe entier (`npm update` + majeures), jamais un bump isolé.
- Une PR par majeure risquée (TypeScript 7, ESLint 10, Vitest 5).
- Majeure bloquée par la compatibilité amont → reportée, notée dans `CHANGELOG.md` sous « Reporté », ne bloque pas la suite.
- Gates à passer avant chaque commit : `npm run type-check`, `npm run lint`, `npm run test:run`, `npm run build`. `type-check` et `build` sont deux gates distincts.
- `lint` = ESLint (environ 811 avertissements préexistants sur `main`). Ne pas les corriger ; comparer à la baseline (Task 1) : aucun avertissement **nouveau**.
- Ne jamais `biome check --write` sur tout le dépôt ; Biome ne sert qu'au `format`. Schéma : `npx biome migrate --write` seulement.
- Context7 (ou CHANGELOG brut via `gh api repos/O/R/releases`) avant toute migration de majeure ; ne pas se fier à un résumé LLM.
- Re-scanner la sécurité **après** chaque refresh (`npm audit --omit=dev` + `npx osv-scanner --lockfile package-lock.json`).
- PR : `gh pr create --repo fjacquet/converty --base main`. Merge : `--rebase` (squash désactivé).
- Conventional commits : `chore(deps):`, `fix(deps):`, `refactor:`, `style:` séparé pour le bruit de formatage.

## Review Focus

1. Un hash MD5 d'une chaîne UTF-8 non ASCII (« é », emoji) doit être identique à celui de crypto-js avant suppression → test dans Task 7.
2. MD5 d'une chaîne vide et d'une chaîne > 64 octets (frontière de bloc) → vecteurs RFC 1321 dans Task 7.
3. Une adresse de portefeuille valide aujourd'hui doit rester valide après remplacement de la bibliothèque, pour chaque crypto proposée dans l'UI → test de non-régression Task 8.
4. Le build statique (`out/`) doit encore produire les 4 locales et le service worker → vérif `ls out/{en,fr,de,it}` + `out/sw.js` dans chaque tâche via `npm run build`.
5. ESLint 10 peut ignorer silencieusement des fichiers si la config plate change de résolution → comparer le **nombre de fichiers lintés** avant/après dans Task 4.

---

### Task 1: Baseline

**Files:** aucun fichier versionné. Sortie dans `$SCRATCH/v8-baseline/` (scratchpad de session).

- [ ] **Step 1:** `git fetch origin && git worktree add ../converty-p1 origin/main` puis `npm ci` dans ce worktree.
- [ ] **Step 2:** Enregistrer : `npx eslint . -f json > baseline-eslint.json` ; nombre d'avertissements et de fichiers lintés (`jq 'length'`, `jq '[.[].warningCount]|add'`).
- [ ] **Step 3:** `npm run test:run 2>&1 | tail -5 > baseline-tests.txt` ; `npm run type-check` (doit passer) ; `npm run build` (doit passer) ; `du -sh out` et taille gzip de `out/converty/_next/static/chunks` sur l'accueil (`ANALYZE=true npm run build`, noter le First Load JS de `/[locale]`).
- [ ] **Step 4:** Si une gate est rouge sur `main` non modifié : s'arrêter et le signaler (pas de correction dans cette phase).

### Task 2: Refresh des mineures + Biome 2.6

**Files:** Modify `package.json`, `package-lock.json`, `biome.json` (schéma seulement).

- [ ] **Step 1:** Branche `chore/v8-minor-refresh`. `npx npm-check-updates --target minor -u && npm install`. Puis `@biomejs/biome` → `~2.6` (dernière 2.6.x), `npx biome migrate --write`.
- [ ] **Step 2:** Gates (Global Constraints). Expected : tout vert, aucun avertissement ESLint nouveau vs baseline.
- [ ] **Step 3:** Re-scan sécurité. Expected : 0 vulnérabilité hors waivers `osv-scanner.toml`.
- [ ] **Step 4:** Commit `chore(deps): refresh minors, biome 2.6`, PR, merge.

### Task 3: Vitest 5 + jsdom 31

**Files:** Modify `package.json`, `package-lock.json`, `vitest.config.ts` si l'API change.

- [ ] **Step 1:** Lire le guide de migration Vitest 5 (Context7 `vitest`). Lister les options utilisées dans `vitest.config.ts` (`environment`, `globals`, `setupFiles`, `coverage.thresholds`) qui changent.
- [ ] **Step 2:** Branche `chore/v8-vitest5`. `vitest`, `@vitest/coverage-v8` → 5.x ; `jsdom` → 31.x ; `@vitejs/plugin-react`, `vite-tsconfig-paths` → dernières compatibles (vérifier `npm view vitest@5 peerDependencies`).
- [ ] **Step 3:** `npm run test:coverage`. Expected : même nombre de tests passés que la baseline, seuils 75 % tenus.
- [ ] **Step 4:** Gates, commit `chore(deps): vitest 5, jsdom 31`, PR, merge.

### Task 4: ESLint 10

**Files:** Modify `package.json`, `package-lock.json`, `eslint.config.mjs`.

- [ ] **Step 1:** Vérifier `npm view eslint-config-next@latest peerDependencies`, `eslint-plugin-react`, `eslint-plugin-react-hooks`, `typescript-eslint` : tous acceptent `eslint@10` ? Si l'un ne l'accepte pas → reporter (Global Constraints), passer à Task 5.
- [ ] **Step 2:** Branche `chore/v8-eslint10`. Bump `eslint`, `@eslint/js`, `globals`, `typescript-eslint`, plugins. Adapter `eslint.config.mjs` selon le guide ESLint 10 (Context7).
- [ ] **Step 3:** `npx eslint . -f json > after.json`. Expected : même **nombre de fichiers lintés** que la baseline ; avertissements : aucun identifiant de règle nouveau (`jq -r '.[].messages[].ruleId' | sort -u` puis `comm -13` contre la baseline). Les règles renommées par ESLint 10 sont acceptables si mappées 1:1 ; les lister dans le message de commit.
- [ ] **Step 4:** Gates, commit `chore(deps): eslint 10`, PR, merge.

### Task 5: lint-staged 17

- [ ] **Step 1:** Lire les releases 17.0 (`gh api repos/lint-staged/lint-staged/releases`). Branche `chore/v8-lint-staged17`, bump, adapter la config `lint-staged` de `package.json` si la syntaxe change.
- [ ] **Step 2:** Vérif : modifier un fichier `.ts` trivialement, `git add`, `npx lint-staged --dry-run` (ou le hook husky réel) → s'exécute sans erreur. Annuler la modif.
- [ ] **Step 3:** Commit `chore(deps): lint-staged 17`, PR, merge.

### Task 6: TypeScript 7 + target ES2024

**Files:** Modify `package.json`, `package-lock.json`, `tsconfig.json` (`"target": "ES2024"`).

- [ ] **Step 1:** Vérifier que Next 16.5 et `typescript-eslint` supportent TypeScript 7 (`npm view next@latest peerDependencies`, `npm view typescript-eslint@latest peerDependencies`, notes de version Next). Si non supporté → reporter TypeScript 7, faire seulement `target: ES2024` sur TypeScript 5.9.
- [ ] **Step 2:** Branche `chore/v8-typescript7`. Bump, `npm run type-check`. Corriger les erreurs de types minimalement, dans l'idiome du fichier.
- [ ] **Step 3:** Gates complètes (`build` inclus : il re-vérifie les types différemment). Commit `chore(deps): typescript 7, target ES2024`, PR, merge.

### Task 7: Retirer crypto-js (MD5 maison)

**Files:**
- Create: `src/lib/converters/crypto/md5.ts`
- Modify: `src/lib/converters/crypto/hash.ts:1,41-70` (branche MD5)
- Modify: `package.json` (retirer `crypto-js`, `@types/crypto-js`)
- Test: `src/__tests__/lib/converters/crypto/md5.test.ts`

**Interfaces:** Produces `md5(input: string): string` — hex minuscule 32 caractères, entrée encodée UTF-8 via `TextEncoder`.

- [ ] **Step 1: Test** — vecteurs RFC 1321 A.5 (source en commentaire : https://www.rfc-editor.org/rfc/rfc1321#appendix-A.5) :

```ts
it.each([
  ["", "d41d8cd98f00b204e9800998ecf8427e"],
  ["a", "0cc175b9c0f1b6a831c399e269772661"],
  ["abc", "900150983cd24fb0d6963f7d28e17f72"],
  ["message digest", "f96b697d7cb7938d525a2f31aaf161d0"],
  ["abcdefghijklmnopqrstuvwxyz", "c3fcd3d76192e4007dfb496cca67e13b"],
  ["ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789", "d174ab98d277d9f5a5611c2c9f419d9f"],
  ["12345678901234567890123456789012345678901234567890123456789012345678901234567890", "57edf4a22be3c955ac49da2e2107b67a"],
])("md5(%j) — RFC 1321", (input, hex) => expect(md5(input)).toBe(hex));
```

  Plus un test UTF-8 : avant de supprimer crypto-js, calculer `CryptoJS.MD5("é🙂").toString()` et l'écrire en dur comme attendu de `md5("é🙂")`.
- [ ] **Step 2:** `npx vitest run src/__tests__/lib/converters/crypto/md5.test.ts` → FAIL (module absent).
- [ ] **Step 3:** Implémenter `md5` selon RFC 1321 § 3 (padding, 64 rounds, constantes `T[i] = floor(abs(sin(i+1)) * 2^32)`, little-endian). Remplacer l'appel crypto-js dans `hash.ts` ; mettre à jour le commentaire ligne 41.
- [ ] **Step 4:** Test → PASS ; tests existants de `hash` → PASS. `git grep crypto-js` → seulement CHANGELOG. Retirer les deux paquets, `npm install`.
- [ ] **Step 5:** Gates, commit `refactor(crypto): replace deprecated crypto-js with RFC 1321 md5`, PR, merge.

### Task 8: Remplacer wallet-address-validator

**Files:** Modify `src/lib/converters/crypto/wallet-validator.ts`, `package.json` ; Delete `src/types/wallet-address-validator.d.ts` ; Test : test existant du validateur.

- [ ] **Step 1:** Lister les cryptos et réseaux réellement passés à `WAValidator.validate` (UI + `wallet-validator.ts`). Construire un jeu de non-régression : pour chaque crypto, 2 adresses valides réelles (adresses publiques de documentation/exemples officiels, source en commentaire) et 2 invalides (checksum altéré d'un caractère). Écrire le test, l'exécuter contre l'implémentation actuelle → PASS.
- [ ] **Step 2:** Choisir le remplaçant : candidats `multicoin-address-validator` (fork maintenu) ou bibliothèques spécifiques. Critère : dernière publication < 12 mois, couvre toutes les cryptos de Step 1, licence MIT/Apache. Vérifier via `npm view <pkg> time.modified` et Context7. Si aucun ne couvre tout → s'arrêter et signaler (ne pas écrire de validateur de checksum maison sans accord).
- [ ] **Step 3:** Remplacer, retirer l'ancien paquet et le `.d.ts` si le nouveau a ses types. Test Step 1 → PASS sans modification des attendus.
- [ ] **Step 4:** Gates, commit `refactor(crypto): replace unmaintained wallet-address-validator`, PR, merge.

### Task 9: Clôture de phase

- [ ] **Step 1:** Sur `origin/main` à jour : `npx npm-check-updates --target latest` → seules les majeures reportées restent. Gates complètes. Re-scan sécurité.
- [ ] **Step 2:** `CHANGELOG.md` : section « Unreleased » avec les montées et les reports. Commit `docs: changelog for v8 phase 1`, PR, merge.
- [ ] **Step 3:** Supprimer le worktree `../converty-p1` (`git worktree remove`, sans `--force`).
