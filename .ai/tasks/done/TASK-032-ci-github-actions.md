## Tâche : intégration continue (CI) sur GitHub Actions
Lot : transverse (outillage, hors lots produit)
Branche : `chore/ci-github-actions`
Statut : implémentée et validée le 2026-12-04 (PR #76, fusion par l'utilisateur à venir)

### Suivi de livraison — 2026-12-04
- Commit applicatif : `4bb20b7` (`chore: add GitHub Actions CI and PR title rule (TASK-032)`).
- PR #76 ; job `build-and-test` vert sur la PR (40 s). Node 24 (Angular 22 : `^22.22.3 || ^24.15.0 || ^26.0.0`,
  angular.dev/reference/versions) ; `actions/checkout@v7` et `actions/setup-node@v7`. Aucune dépendance npm ajoutée,
  aucun secret, `angular.json` inchangé.
- Validations locales : `npm run build` réussi (avertissements de budgets existants inchangés) ; `git diff --check`
  propre.
- Tests en échec en local sur le poste Windows : 40 fichiers sur 40, « Vitest failed to find the runner », y compris sur
  la branche sans les changements de cette tâche et après suppression de `node_modules` puis `npm ci`
  (`package-lock.json` inchangé). Cause en cours de diagnostic (pistes : `package.json` et `node_modules` parasites dans
  `C:\Users\WHo`, Node 24.18.0 sous Windows). Hors de cette tâche, qui ne touche ni code ni tests.
- Tests en CI : 707/707 sous Linux (Node 22 et Node 24, même lockfile, exécutés par le PM) ; la CI fait foi pour
  cette PR.
- À faire par l'utilisateur après la fusion : ruleset de `main` avec `build-and-test` comme status check obligatoire
  (voir « Après la fusion »).

### Contexte
Aucun contrôle automatique n'existe aujourd'hui : tests et build reposent sur l'exécution locale par l'IA dev. Cette
tâche ajoute une CI minimale qui lance les tests et le build sur chaque Pull Request et sur `main`, pour que le résultat
s'affiche sur la PR. Elle prépare la protection de `main` (ruleset avec « status check » obligatoire, configuré
ensuite par l'utilisateur) et les tâches suivantes (lint, Dependabot), dont les contrôles s'ajouteront à ce même
workflow. Décisions de l'audit PM du 2026-11-30, validées le 2026-12-02.

### Ce qu'il faut faire
1. Créer `.github/workflows/ci.yml` :
   - déclencheurs : `pull_request` vers `main` et `push` sur `main` ;
   - `permissions: contents: read` au niveau du workflow (rien de plus) ;
   - `concurrency` par branche avec annulation des exécutions précédentes en cours ;
   - un seul job nommé `build-and-test` (nom stable : il servira de « status check » obligatoire), sur
     `ubuntu-latest` ;
   - étapes : récupération du code, installation de Node avec le cache npm, `npm ci`, `npx ng test --no-watch`,
     `npm run build` ;
   - version de Node : une version LTS supportée par Angular 22 — **vérifier** la table de compatibilité officielle
     d'Angular (angular.dev, page « Version compatibility ») plutôt que de la supposer ; l'indiquer dans la PR avec la
     source ;
   - actions officielles uniquement (`actions/checkout`, `actions/setup-node`), dans leur dernière version majeure
     publiée, vérifiée sur leur page GitHub.
2. Documentation :
   - `.ai/workflow.md` § 5 : ajouter la case « CI verte sur la PR (`build-and-test`) » ;
   - `AGENTS.md` § Commands : une ligne indiquant que la CI exécute `npx ng test --no-watch` et `npm run build` sur
     chaque PR, et qu'une PR ne se présente pas comme prête si la CI est rouge ;
   - `README.md` § Available scripts : une phrase sur la CI ;
   - `ARCHITECTURE.md`, ligne Déploiement ou nouvelle ligne « CI » du tableau Tech stack : « GitHub Actions — tests et
     build sur chaque PR ».
3. Règle des titres de PR (décision du 2026-12-04) — la fusion en squash reprend le titre de la PR comme message du
   commit sur `main` ; sur 98 commits de `main`, environ 30 n'ont pas de préfixe Conventional Commits pour cette
   raison :
   - `AGENTS.md` § Boundaries (puce sur les commits) et `.ai/workflow.md` § 4 (puce Pull Request) : « Le titre de la
     PR suit le format Conventional Commits, en anglais (ex. `feat: add monthly budget table (TASK-011)`), car il
     devient le message du commit de fusion. La description de la PR est rédigée en anglais. »
   - `.claude/commands/lancer-tache.md`, point 4 : ajouter la même règle en une ligne.
   - Appliquer cette règle à la PR de la présente tâche.

### Fichiers concernés
`.github/workflows/ci.yml` (nouveau), `.ai/workflow.md`, `AGENTS.md`, `README.md`, `ARCHITECTURE.md`,
`.claude/commands/lancer-tache.md`.

**Autorisation explicite pour cette tâche** : modification de `AGENTS.md`, `ARCHITECTURE.md` et `.ai/workflow.md`
limitée aux lignes listées ci-dessus.

### Critères d'acceptation
- La PR de cette tâche déclenche le workflow, et le job `build-and-test` est vert sur la PR.
- Le workflow échoue réellement si un test échoue : vérifié une fois localement en lisant la configuration (étapes
  sans `continue-on-error`, pas de `|| true`), sans pousser de commit volontairement cassé.
- Les avertissements de budgets de build existants ne font pas échouer la CI (comportement actuel de `ng build`
  conservé, aucune modification de `angular.json`).
- Aucune dépendance npm ajoutée, aucun secret ni variable d'environnement utilisé.
- `git diff --check` propre ; `npx ng test --no-watch` et `npm run build` passent en local.
- La description de PR indique la version de Node retenue et sa source.

### Hors périmètre pour cette tâche
- Lint (`angular-eslint`), Prettier en vérification, Dependabot, `npm audit` en CI : tâches suivantes.
- Déploiement, environnements de prévisualisation, badges, matrices de versions de Node.
- Correction des budgets de build dépassés (lot 7).
- Configuration du ruleset GitHub : faite par l'utilisateur après la fusion (voir ci-dessous).

### Après la fusion (action utilisateur, hors IA dev)
GitHub → Settings → Rules → Rulesets → New branch ruleset : nom `main`, Enforcement Active, cible « Include default
branch » ; règles : Restrict deletions, Block force pushes, Require a pull request before merging (0 approbation),
Require linear history, Require status checks to pass avec `build-and-test`.

### Références
Audit PM du 2026-11-30 (§ 4, CI) ; `.ai/workflow.md` § 2 et § 5 ; `AGENTS.md` § Commands.
