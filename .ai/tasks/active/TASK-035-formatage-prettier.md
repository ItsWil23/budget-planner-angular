## Tâche : appliquer Prettier au code et le vérifier en CI
Lot : transverse (outillage et qualité, hors lots produit)
Branche : `chore/prettier-format`
Plan : non requis

### Contexte
Prettier 3.9.6 est installé et configuré (`.prettierrc` : `printWidth` 100, guillemets simples, parser `angular` pour
le HTML), mais il n'est ni appliqué ni vérifié. Mesure PM du 2026-12-07 sur `chore/npm-gitattributes` (même `src/` que
`main`) avec `prettier --list-different` : **56 fichiers `.ts`, 17 `.html`, 12 `.scss`** dans `src/`, plus
`tsconfig.app.json` et `tsconfig.spec.json` à la racine. Les `.json` de `src/` et `public/`, et le workflow CI, sont
déjà conformes. Les fins de ligne LF sont imposées depuis TASK-036, ce qui correspond au réglage par défaut de
Prettier.

La documentation Markdown (`*.md`, `.ai/`) est **exclue** : elle est rédigée à la main avec une largeur de 120
caractères, et Prettier la réécrirait (53 fichiers) sans bénéfice.

### Ce qu'il faut faire
Trois commits, dans cet ordre, pour que le reformatage reste isolé et relisible :

1. **Configuration** — `chore: configure Prettier scripts and ignore file`
   - `.prettierignore` (nouveau) : `dist/`, `.angular/`, `coverage/`, `package-lock.json`, `*.md`, `.ai/`,
     `.tmp-*.log`.
   - `package.json`, scripts : `"format": "prettier --write ."` et `"format:check": "prettier --check ."`.
   - Ne pas modifier `.prettierrc`.
2. **Reformatage** — `style: format codebase with Prettier`
   - `npm run format`, **et rien d'autre** dans ce commit : aucune modification manuelle.
   - Après le reformatage : `npm run lint` doit toujours passer. Si une règle de lint entre en conflit avec le
     formatage, s'arrêter et le signaler au PM (pas d'ajout d'`eslint-config-prettier` sans accord).
3. **CI et documentation** — `ci: check formatting in the build-and-test job`
   - `.github/workflows/ci.yml` : étape `Format check` (`npm run format:check`) après `Lint`, avant les tests.
   - `AGENTS.md` § Commands : `npm run format` et `npm run format:check` ; une phrase : avant chaque commit, l'agent
     lance `npm run format` (la CI rejette tout fichier non formaté).
   - `.claude/commands/lancer-tache.md`, point 6 : ajouter `npm run format:check`.
   - `.ai/workflow.md` § 2 étape 5 et § 5 : ajouter `npm run format:check`.
   - `ARCHITECTURE.md`, tableau Tech stack : ligne « Formatage : Prettier (`npm run format`), vérifié en CI ».
   - `README.md` § Available scripts : les deux scripts.
   - `.vscode/extensions.json` : ajouter `esbenp.prettier-vscode` aux recommandations (pas de réglage imposé dans
     `.vscode/settings.json`).

**Autorisation explicite pour cette tâche** : modification de `AGENTS.md`, `ARCHITECTURE.md`, `.ai/workflow.md` et
`.claude/commands/lancer-tache.md` limitée aux lignes listées ; reformatage de tous les fichiers de `src/` et des deux
`tsconfig` par Prettier uniquement.

### Fichiers concernés
`.prettierignore` (nouveau), `package.json`, `.github/workflows/ci.yml`, `.vscode/extensions.json`, `AGENTS.md`,
`ARCHITECTURE.md`, `README.md`, `.ai/workflow.md`, `.claude/commands/lancer-tache.md`, environ 87 fichiers reformatés
(`src/`, `tsconfig.app.json`, `tsconfig.spec.json`).

### Critères d'acceptation
- `npm run format:check` passe ; `npm run lint`, `npx ng test --no-watch` (711 tests) et `npm run build` passent ;
  la CI `build-and-test`, avec l'étape de format, est verte sur la PR.
- Le commit de reformatage ne contient que des changements produits par Prettier, sur des fichiers non exclus.
- Aucun changement de comportement ni d'aspect : comparaison Playwright avant/après (captures prises **avant** le
  reformatage) de Budget Mensuel, Transactions (dont un dialogue ouvert) et Catégories, en thème clair et sombre, à
  375 et 1280 px. Tout écart visible est signalé avant la clôture (un changement d'espacement dans un template HTML
  serait un signe de problème).
- Aucun fichier `*.md` ni fichier de `.ai/` modifié par Prettier.
- `git diff --check` propre. Titre de PR en anglais au format Conventional Commits, description en anglais, avec le
  nombre de fichiers reformatés par type.
- Respect d'`AGENTS.md` § Exécution des commandes (une commande par appel, journaux plutôt que `| tail`, serveur
  arrêté après les captures).

### Hors périmètre pour cette tâche
- Formatage de la documentation Markdown.
- Hook Claude Code qui formate automatiquement après chaque modification, et `.git-blame-ignore-revs` : tâche
  `.claude/settings.json` (le hash du commit de reformatage ne sera connu qu'après la fusion en squash).
- Hooks Git avant commit (husky, lint-staged).
- Modification des options de `.prettierrc`.

### Références
Audit PM du 2026-11-30 ; mesure PM du 2026-12-07 ; `.prettierrc` ; `.editorconfig` ; `AGENTS.md` § Commands et
§ Exécution des commandes ; `.ai/workflow.md` § 2 et § 5.
