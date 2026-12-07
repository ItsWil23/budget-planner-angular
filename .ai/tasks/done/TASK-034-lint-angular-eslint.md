## Tâche : configurer le lint (angular-eslint) et corriger les erreurs existantes
Lot : transverse (outillage et qualité, hors lots produit)
Branche : `chore/lint-angular-eslint`
Plan : requis — mode Plan, plan enregistré dans `.ai/tasks/active/TASK-034-lint-angular-eslint-plan.md`, commité,
poussé et transmis au PM **avant** toute correction de code
Statut : implémentée et validée le 2026-12-07 par l'utilisateur et le PM (fusion par l'utilisateur à venir)

### Suivi de livraison — 2026-12-07
- Commits : `0ca857b` (spec), `2843e78` (installation), `7f39e4b` (plan), `74d7f45` (`inject()`), `8d28c69`
  (accessibilité clavier), `cd1ac83` (autres erreurs), `52eed24` (étape lint en CI), `4e75c38` (documentation),
  `0989c5b` (mesures de vérification).
- Lint : 33 erreurs avant (0 avertissement, 5 corrigeables, conforme à la mesure PM), 0 après. Aucune dérogation : ni
  `eslint-disable`, ni configuration propre aux `*.spec.ts`.
- Dépendances de développement ajoutées : `angular-eslint` 22.8.0, `eslint` ^10.14.0, `@eslint/js` ^10.0.1,
  `typescript-eslint` ^8.74.0 (passé de 8.72.2, épinglé par le schematic : 7 alertes modérées, `minimatch`).
- `angular.json` : réglages du schematic conservés en plus de la cible `lint` (`cli.schematicCollections`, tableau
  `styles` sur une ligne), décision du PM.
- Lockfile écrit avec `npx npm@11.21.3` (npm 11.3.0 supprimait les champs `libc`), `packageManager` inchangé ; aucune
  version existante modifiée.
- Écarts avec la spec : 6 fichiers de test adaptés à `inject()` ; migration lancée sans son formatage Prettier
  (TASK-035) ; décisions A, Q1, Q2 et Q3 du PM (plan § 7).
- Validations locales (npm 11.3.0) : `npm ci` réussi, `npm audit` à 0, `npm run lint` sans erreur, 711/711 tests,
  `npm run build` réussi (avertissements de budgets existants), `git diff --check` propre. Parcours clavier et
  comparaison visuelle (plan § 8).
- Défauts reportés, non corrigés : Échap enregistre la saisie en édition en ligne d'une sous-catégorie (lot 4) ; à
  l'ouverture du menu latéral, le focus reste sur le bouton hamburger masqué (8 Maj+Tab jusqu'au bouton de fermeture).
- Hors lot : `roadmap.md` non modifié.

### Contexte
Le lint n'est pas configuré : `AGENTS.md`, `/lancer-tache` et `ARCHITECTURE.md` le signalent comme dette. Le PM a
mesuré sur `main` (`65b0c0f`) l'effet de `ng add angular-eslint` avec sa configuration par défaut : **33 erreurs,
0 avertissement**, dont 5 corrigeables automatiquement. Répartition :

| Règle | Nombre | Nature |
|---|---|---|
| `@angular-eslint/prefer-inject` | 9 | injection par constructeur ; migration officielle disponible |
| `@typescript-eslint/no-empty-function` | 5 | méthodes vides (simulations de `ResizeObserver`, `ControlValueAccessor`) |
| `@angular-eslint/template/click-events-have-key-events` | 4 | accessibilité : clic sans équivalent clavier |
| `@angular-eslint/template/interactive-supports-focus` | 3 | accessibilité : élément cliquable non focusable |
| `@typescript-eslint/no-unused-vars` | 3 | variables inutilisées |
| `@typescript-eslint/consistent-type-definitions` | 3 | `type` objet au lieu d'`interface` |
| `@angular-eslint/component-selector` | 2 | sélecteur sans préfixe `app` |
| `@angular-eslint/template/no-autofocus` | 1 | attribut `autofocus` |
| `@angular-eslint/template/elements-content` | 1 | `<button>` sans contenu accessible |
| `@angular-eslint/no-output-native` | 1 | `@Output` nommé comme un événement DOM |
| `@typescript-eslint/no-inferrable-types` | 1 | annotation de type inutile |

Le formatage Prettier (82 fichiers de `src/` non conformes) est **une tâche séparée** (TASK-035), pour que les
corrections de lint restent relisibles.

### Ce qu'il faut faire
1. **Installation** : `ng add angular-eslint` (schematic officiel). Il crée `eslint.config.js`, ajoute la cible `lint`
   dans `angular.json`, le script `"lint": "ng lint"` et les dépendances de développement (`angular-eslint`, `eslint`,
   `@eslint/js`, `typescript-eslint`). Conserver la configuration générée : `recommended` et `stylistic` de
   typescript-eslint, `tsRecommended`, `templateRecommended` et **`templateAccessibility`** d'angular-eslint, préfixe
   `app`.
2. **Plan** (avant toute correction) : lister les 33 erreurs (fichier, ligne, règle) et, pour chacune, la correction
   prévue. Le plan est revu par le PM ; aucune correction de code avant son accord.
3. **Corrections**, selon le plan validé :
   - `prefer-inject` : utiliser la migration officielle `ng generate @angular/core:inject`, puis relire le diff ;
   - accessibilité (`click-events-have-key-events`, `interactive-supports-focus`, `elements-content`,
     `no-autofocus`) : **corriger le balisage**, en priorité en utilisant le bon élément natif (`<button>` plutôt qu'un
     élément cliquable non interactif). Pour `autofocus`, si la mise au point automatique est voulue (édition en
     ligne, ouverture d'un dialogue), la remplacer par une mise au point programmée, et le dire dans le plan ;
   - `component-selector` et `no-output-native` : renommer, en mettant à jour tous les usages ;
   - `no-empty-function` : dans les fichiers `*.spec.ts`, une dérogation par configuration limitée à ces fichiers est
     acceptable ; ailleurs, implémentation explicite (ex. fonction no-op nommée) ou commentaire
     `eslint-disable-next-line` **avec sa raison** ;
   - les autres : correction directe.
4. **CI** : ajouter l'étape `npm run lint` dans le job `build-and-test` de `.github/workflows/ci.yml`, avant les
   tests.
5. **Documentation** :
   - `AGENTS.md` § Commands : ajouter `npm run lint` et retirer « Pas de commande de lint à ce jour » ;
   - `.claude/commands/lancer-tache.md` : retirer « Le lint n'est pas configuré… » et ajouter `npm run lint` aux
     vérifications de fin de tâche (point 6) ;
   - `.ai/workflow.md` § 2, étape 5, et § 5 : ajouter `npm run lint` ;
   - `.ai/workflow.md` § 3, format de spec : ajouter la ligne `Plan : <non requis | requis — …>` sous `Lot :`, avec
     une phrase d'explication (décision du 2026-12-04 : le PM indique dans chaque spec si un plan est attendu et s'il
     doit lui être transmis avant l'implémentation) ;
   - `ARCHITECTURE.md`, tableau Tech stack, ligne Lint : « angular-eslint (`npm run lint`), vérifié en CI ».
   - `README.md` § Available scripts : ajouter `npm run lint`.

### Fichiers concernés
`eslint.config.js` (nouveau), `angular.json`, `package.json`, `package-lock.json`, `.github/workflows/ci.yml`, les
fichiers de `src/` cités par le lint, `AGENTS.md`, `.claude/commands/lancer-tache.md`, `.ai/workflow.md`,
`ARCHITECTURE.md`, `README.md`.

**Autorisation explicite pour cette tâche** : nouvelles dépendances de développement installées par `ng add
angular-eslint` (à lister dans la PR) ; modification de `angular.json` limitée à la cible `lint` ; modification des
documents de référence limitée aux lignes listées ci-dessus.

### Critères d'acceptation
- `npm run lint` se termine sans erreur ni avertissement.
- Aucune règle n'est désactivée globalement. Les seules dérogations sont celles prévues au point 3, chacune
  justifiée (commentaire ou configuration limitée aux `*.spec.ts`), et listées dans la PR.
- Les éléments corrigés pour l'accessibilité sont utilisables au clavier (Tab, puis Entrée ou Espace) : vérifié par
  l'IA dev avec Playwright MCP et par l'utilisateur en revue d'usage.
- Aucun changement de comportement visible autre que l'accessibilité clavier ; aspect inchangé en thème clair et
  sombre, en mobile et desktop.
- `npx ng test --no-watch` et `npm run build` passent ; la CI `build-and-test`, avec l'étape lint, est verte sur la PR.
- `npm audit` reste à 0 vulnérabilité après l'ajout des dépendances.
- `git diff --check` propre ; titre de PR en anglais au format Conventional Commits, description en anglais.

### Hors périmètre pour cette tâche
- Formatage Prettier et vérification Prettier en CI (TASK-035).
- Règles de lint supplémentaires au-delà de la configuration générée (ex. règles strictes de typage, tri des imports).
- Hooks avant commit (husky, lint-staged) et hooks Claude Code.
- Toute autre refactorisation que celles imposées par les 33 erreurs.

### Références
Audit PM du 2026-11-30 ; mesure PM du 2026-12-04 sur `65b0c0f` ; `AGENTS.md` § Commands ; `.ai/workflow.md` § 2,
§ 3 et § 5 ; `DESIGN_SYSTEM.md` (accessibilité).
