## Tâche : aligner la documentation sur le workflow actuel
Lot : transverse (outillage et documentation, hors lots produit)
Branche : `chore/docs-alignement`

Statut : implémentée et validée par l'utilisateur et le PM le 2026-12-04 (PR vers `main` à fusionner)

### Suivi de livraison — 2026-12-04
- Commits : `05e3db6` (`docs: align documentation with current workflow (TASK-031)`), `6064e62` (`chore: stop syncing .ai/design and Playwright MCP logs`), `e20e9df` (`docs: apply PM review fixes (TASK-031)`). Le commit `6064e62` est annulé en partie par `e20e9df` : `.ai/design/` est de nouveau suivi, seul `/.playwright-mcp/` reste ignoré.
- Revue PM de la branche : 4 corrections appliquées dans `e20e9df` — retour de `.ai/design/` dans l'index et retrait de `/.ai/design/` du `.gitignore` ; ligne « 2026-10-19 » de `product-vision.md` § 13 remise à sa place chronologique ; puce GitHub Flow de `workflow.md` § 4 (`feat/…`, `fix/…` ou `chore/…`) ; première puce de `workflow.md` § 6 (`git revert` ou commit correctif sur une branche poussée, jamais de force push ; `git reset --hard` seulement pour des commits non poussés).
- Validations (relevées après `05e3db6`, avant les deux commits suivants qui ne touchent que `.gitignore`, `product-vision.md` et `workflow.md`) : `npx ng test --no-watch` — 707 tests sur 40 fichiers ; `npm run build` réussi ; `git diff --check` propre. Aucun fichier sous `src/` ou `public/`, aucune configuration, aucune dépendance ajoutée. Lint non configuré, non exécuté.
- Avertissements de build (dette consignée dans `ARCHITECTURE.md`) : bundle initial à 548,16 kB pour un budget de 500 kB ; dépassements SCSS sur `date-picker`, `transaction-list`, `recurring-rule-manager`, `category-card` et `budget-mensuel`.
- Vérification du chargement : faite par l'utilisateur avec `/context` — `CLAUDE.md` et `AGENTS.md` sont chargés.
- Écarts connus, non traités (hors liste de la spec) : la ligne « Ne modifie ni `.ai/*.md`… » de `.claude/commands/lancer-tache.md` reste en tension avec l'exception de `AGENTS.md` § Boundaries ; `.ai/archive/mentor-angular.agent.md` cite encore `.ai/refonte-angular.md` en texte (lignes 25 et 35, historique). `roadmap.md` non mis à jour : tâche hors lot.

### Contexte
L'audit du 2026-11-30 a relevé que plusieurs documents décrivent encore l'ancien outillage (PM sur GitHub Copilot, dev sur
Ollama, lint exigé alors qu'il n'existe pas) et que `CLAUDE.md` ne charge pas `AGENTS.md` : quand un `CLAUDE.md` existe,
Claude Code le lit **à la place** d'`AGENTS.md`, et un simple renvoi textuel ne charge pas les règles. Les décisions
ci-dessous ont été validées par l'utilisateur le 2026-12-02 et le 2026-12-04.

**Autorisation explicite pour cette tâche** : par exception à `AGENTS.md` § Boundaries, cette tâche modifie `AGENTS.md`,
`CLAUDE.md`, `ARCHITECTURE.md`, `DESIGN_SYSTEM.md` (une seule ligne, point 8) et des fichiers `.ai/*.md`. Aucun fichier
sous `src/`, aucune configuration (`package.json`, `angular.json`, `tsconfig*`) n'est touché.

### Ce qu'il faut faire

**1. `CLAUDE.md`** — remplacer tout le contenu par :
- une première ligne `@AGENTS.md` (import, hors bloc de code) ;
- une section `## Claude Code` contenant uniquement :
  - le rappel existant : toujours vérifier le `git diff` réel avant de considérer une tâche terminée (incident du
    2026-09-25) ;
  - l'emplacement des plans (voir point 2).
- supprimer la mention « Miroir de AGENTS.md » et la consigne « reporter les mêmes changements ici ».

**2. `AGENTS.md`**
- § General rules, i18n : remplacer « Même si la bibliothèque d'i18n n'est pas encore branchée… » par : tout texte visible
  passe par Transloco, clés ajoutées dans `public/i18n/fr.json` et `public/i18n/en.json`.
- § Commands : conserver `npm test` (mode interactif) et ajouter la commande de validation non interactive
  `npx ng test --no-watch`, utilisée en fin de tâche. Conserver la ligne « Pas de commande de lint à ce jour ».
- § Boundaries, première puce : ajouter l'exception « sauf, quand la spec ou l'humain le demande : création de la spec
  dans `.ai/tasks/active/`, archivage de la spec et de son plan dans `.ai/tasks/done/`, mise à jour du statut de la tâche
  dans `.ai/roadmap.md` ».
- Ajouter une courte section `## Plans et plugins` :
  - un plan d'implémentation (Superpowers ou autre) est enregistré à côté de sa spec :
    `.ai/tasks/active/TASK-XXX-<nom>-plan.md`, puis archivé avec elle ; jamais dans `docs/` ;
  - quand une spec existe, Superpowers ne refait pas le brainstorming : il part de la spec pour écrire le plan puis
    l'exécuter.
- § Boundaries, puces Git : remplacer par le cycle décrit au point 3 (§ 2), en une ou deux puces cohérentes avec lui.

**3. `.ai/workflow.md`** — réécrire les sections suivantes, mettre à jour « Dernière mise à jour » :
- **§ 1 Rôles** (tableau) :
  - Toi : usage, rendu visuel, arbitrages produit, validation finale, fusion des PR.
  - PM (Claude Web, Opus, Projet « Budget Planner ») : vision, décisions produit, specs, cohérence des documents de
    référence, **revue technique de la branche** (lecture seule du dépôt). N'écrit pas de code, ne commite pas.
  - IA dev (Claude Code, Sonnet, VS Code) : implémentation et tests à partir d'une spec, corrections issues des revues,
    puis, après validation de l'utilisateur, commit final, archivage et PR.
- **§ 1 Plugins** : conserver Superpowers et Frontend Design avec leurs règles d'usage ; retirer toute mention de VS Code
  Agents / GitHub Copilot (tableau « Complexité / Agent et plugin » réduit à Claude Code) ; ajouter la règle
  « spec existante = pas de brainstorming Superpowers » et l'emplacement des plans.
- **§ 1 Historique** : supprimer le paragraphe Aider/Continue/Ollama (déjà tracé dans `product-vision.md` § 13). Retirer
  la phrase sur la revue GitHub Copilot.
- **§ 2 Cycle de vie** — nouveau déroulé :
  1. Choix de la tâche dans `roadmap.md`.
  2. Spec rédigée par le PM ; l'IA dev l'enregistre dans `.ai/tasks/active/` sur la branche.
  3. Branche `feat/…`, `fix/…` ou `chore/…` créée par l'utilisateur depuis `main` à jour.
  4. Implémentation et tests (`/lancer-tache`).
  5. Vérification locale : `npx ng test --no-watch`, `npm run build`, `git diff --check`.
  6. Commits de travail sur la branche et push, pour que le PM puisse relire la branche (décision du 2026-12-04) ;
     jamais de commit ni de push sur `main`.
  7. Revue usage par l'utilisateur (mobile et desktop, thème clair et sombre).
  8. Revue PM de la branche (diff contre `main`, critères d'acceptation, documents de référence) ; corrections par l'IA
     dev sur la même branche, puis nouvelle revue si nécessaire.
  9. Validation explicite de l'utilisateur.
  10. Clôture par l'IA dev : archivage de la spec (et du plan) dans `done/` avec le suivi de livraison, statut dans
      `roadmap.md`, commit, PR (via `gh` si installé, sinon l'utilisateur la crée).
  11. Squash & merge et suppression de la branche par l'utilisateur.
  12. Le PM met à jour `product-vision.md` si une décision a été prise en cours de route (l'IA dev l'applique sur demande).
- **§ 4 Git** : aligner l'étape « Autorisation, archivage et merge » sur le nouveau § 2.
- **§ 5 Portes de qualité** : retirer `npx ng lint`, la « réserve lint », Dependabot et la revue Copilot ; la liste
  devient : tests et build passants, `git diff --check` propre, thèmes clair et sombre, largeurs mobile et desktop,
  revue PM faite, règles d'`AGENTS.md` respectées. Conserver § Sécurité et dépendances (`/security-review`, plugin
  Claude Security, `npm audit` après tout ajout ou mise à jour de dépendance) sans la phrase Dependabot.

**4. `.claude/commands/lancer-tache.md`**
- Point 4 : remplacer « Ne commite pas et ne crée pas de branche… » par la règle du nouveau § 2 (pas de branche créée par
  l'agent ; commits et push sur la branche de travail seulement selon l'étape 6 ; jamais sur `main` ; clôture après
  validation explicite).
- Ajouter la règle d'emplacement du plan.
- Point 6 : inchangé.

**5. `ARCHITECTURE.md`**
- Tableau Tech stack, ligne i18n : « Transloco 8.4.0, runtime ; fichiers `public/i18n/fr.json` et `en.json` ».
- Schéma System overview : liste complète des services présents dans `src/app/services/` (`BudgetService`,
  `CategoryService`, `TransactionService`, `RecurringRuleService`, `MonthContextService`, `SettingsService`,
  `ThemeService`, `MoneyService`, `UserService`, `FeatureService`, `Background`, `TopbarActionService`) — vérifier les
  noms exacts des classes dans le code.
- Project structure : `components/layout/` contient `MainLayout`, `Sidebar`, `Topbar`, `BottomNav`.
- Ajouter une ligne « Dette connue » : budgets de build dépassés (bundle initial et plusieurs SCSS de composants), à
  traiter au lot 7.
- Mettre à jour « Dernière mise à jour ».

**6. `.ai/product-vision.md`**
- § 15 : retirer la question « Librairie i18n : Transloco ou ngx-translate ? ».
- § 13 : ajouter une ligne datée de la mise en place de Transloco (date du PR #14 dans `git log`) si elle n'y figure pas,
  et une ligne 2026-12-02 : « Organisation PM (Claude Web, Opus) / Dev (Claude Code, Sonnet) ; revue PM sur la branche ;
  clôture par l'IA dev après validation ».

**7. `.ai/roadmap.md`**
- En-tête : remplacer « assez petites pour un modèle local 7B » par « assez petites pour être relues en une revue : une
  tâche = un composant, un service ou une correction ciblée ».
- § 13 : remplacer « État des lieux au 2026-09-23 » par un état au 2026-12-04 en 4 lignes : lots 0, 1, 2 terminés ;
  lots 3 à 7 à faire ; outillage IA actuel (renvoi à `workflow.md` § 1).
- § 9 : mettre à jour le chemin du journal (point 8).

**8. Archivage et doublons**
- Déplacer `.ai/refonte-angular.md` vers `.ai/archive/refonte-angular.md` et ajouter en tête un bandeau « ARCHIVÉ le
  2026-12-04 — journal de la période mentor (juillet–septembre 2026), conservé pour l'historique ; les routes, la
  cartographie et la stratégie backend qu'il décrit ne sont plus à jour ».
- Mettre à jour les liens vers ce fichier : `DESIGN_SYSTEM.md` § 12, `.ai/roadmap.md` § 9,
  `.ai/archive/mentor-angular.agent.md` (lien relatif).
- Supprimer `.github/prompts/lancer-tache.prompt.md` (copie de la commande Claude Code, héritage Copilot) et le dossier
  `.github/prompts/` s'il devient vide.
- Déplacer les deux plans de `docs/superpowers/plans/` vers `.ai/tasks/done/` :
  - `2026-11-16-recurring-rule-versioning-sync.md` → `TASK-019-recurring-rule-versioning-sync-plan.md`
  - `2026-11-16-recurring-rule-management-dialog.md` → `TASK-020-recurring-rule-management-dialog-plan.md`
  - supprimer `docs/` s'il devient vide. Ne pas modifier le contenu des plans.

### Fichiers concernés
`CLAUDE.md`, `AGENTS.md`, `ARCHITECTURE.md`, `DESIGN_SYSTEM.md` (§ 12, un lien), `.ai/workflow.md`,
`.ai/product-vision.md`, `.ai/roadmap.md`, `.ai/refonte-angular.md` (déplacé), `.ai/archive/mentor-angular.agent.md`
(lien), `.claude/commands/lancer-tache.md`, `.github/prompts/lancer-tache.prompt.md` (supprimé),
`docs/superpowers/plans/*` (déplacés).

### Critères d'acceptation
- `CLAUDE.md` commence par `@AGENTS.md` ; dans une nouvelle session Claude Code, `/memory` (ou `/context`) liste
  `AGENTS.md` parmi les fichiers chargés. L'utilisateur fait cette vérification et la note dans la PR.
- Aucune occurrence de `Ollama`, `Copilot`, `7B`, `ng lint`, `Dependabot` dans `AGENTS.md`, `CLAUDE.md`,
  `ARCHITECTURE.md`, `.ai/workflow.md`, `.ai/roadmap.md` (en-tête et § 13), `.claude/commands/`. Les occurrences
  historiques dans `.ai/product-vision.md` § 13, `.ai/archive/` et `.ai/tasks/done/` sont conservées.
- `workflow.md`, `AGENTS.md` et `/lancer-tache` décrivent le même cycle (qui commite, quand, qui crée la PR) et la même
  commande de test ; aucune contradiction entre eux.
- Tous les liens Markdown modifiés pointent vers un fichier existant.
- `git diff --stat main` ne contient aucun fichier sous `src/`, `public/`, ni de configuration ; `npx ng test --no-watch`
  et `npm run build` passent toujours.
- `git diff --check` propre.

### Hors périmètre pour cette tâche
- Report dans `DESIGN_SYSTEM.md` des décisions UI restées dans les specs terminées (TASK-021 à TASK-029) : tâche séparée,
  dont le PM fournira la liste.
- CI GitHub Actions, `angular-eslint`, Dependabot, `.claude/settings.json`, commande `/cloturer-tache` : tâches
  séparées, dans cet ordre.
- Toute modification de `PRD.md`, du code, des tests ou des dépendances.
- Réécriture stylistique des documents au-delà des points listés.

### Références
Audit PM du 2026-11-30 ; décisions utilisateur du 2026-12-02 et du 2026-12-04 ; `.ai/workflow.md` § 2–5 ;
`AGENTS.md` § Boundaries ; documentation Claude Code « Memory » (AGENTS.md et imports `@`).
