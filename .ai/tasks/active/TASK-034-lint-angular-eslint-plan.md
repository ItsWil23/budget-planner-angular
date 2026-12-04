# TASK-034 : plan des corrections de lint (approuvé par le PM)

Spec : `TASK-034-lint-angular-eslint.md`. Décisions du PM intégrées (§ 7) avant la première correction.

## 1. État après installation (commit `chore: add angular-eslint`)

- `npm run lint` : **33 erreurs, 0 avertissement, 5 corrigeables**, répartition par règle identique à la mesure PM.
- Versions : `angular-eslint` 22.8.0, `eslint` ^10.14.0 (installé 10.16.0), `@eslint/js` ^10.0.1,
  `typescript-eslint` **^8.74.0**.
- `npm audit` : 0 vulnérabilité. `npm ci` (npm 11.3.0) : OK. Tests : 707/707. Build : OK, avec des avertissements de
  budget de taille (aucun fichier de `src/` modifié). `git diff --check` : OK.
- `eslint.config.js` : tel que généré.

Écarts décidés en cours de route (à reprendre dans la PR) :

1. `typescript-eslint` passé de 8.72.2 (épinglé par le schematic) à ^8.74.0 : 7 alertes modérées (`minimatch`).
2. `angular.json` : en plus de la cible `lint`, le schematic ajoute `cli.schematicCollections: ["angular-eslint"]` et
   remet le tableau `styles` sur une ligne. Les deux sont conservés (décision PM).
3. Lockfile écrit avec `npx npm@11.21.3` (comme TASK-033) : npm 11.3.0 supprimait les 45 champs `libc`. Par rapport
   à `main` : 98 entrées ajoutées, aucune version ni métadonnée existante modifiée.

## 2. Les 33 erreurs et leur correction

Chemins relatifs à `src/app/` (sauf `i18n.spec.ts`, situé dans `src/app/`).

### 2.1 Accessibilité (9)

| # | Fichier:ligne | Règle | Correction |
|---|---|---|---|
| 1 | `components/layout/main-layout/main-layout.html:2` | `click-events-have-key-events` | A |
| 2 | idem | `interactive-supports-focus` | A |
| 3 | `components/ui/modal/modal.html:1` | `click-events-have-key-events` | B |
| 4 | idem | `interactive-supports-focus` | B |
| 5 | `components/ui/modal/modal.html:2` | `click-events-have-key-events` | C |
| 6 | `components/ui/row-menu/row-menu.html:20` | `interactive-supports-focus` | D |
| 7 | `components/ui/select-field/select-field.html:32` | `click-events-have-key-events` | E |
| 8 | `components/ui/transaction-list/transaction-list.html:19` | `elements-content` | F |
| 9 | `components/ui/category-card/category-card.html:102` | `no-autofocus` | G |

- **A, voile du menu latéral** (768 à 1023 px) : `role="presentation"` sur le `div`, avec un commentaire (décision PM,
  pas de `<button>`). Le chemin clavier est le bouton de fermeture du menu (`sidebar.closeMenu`). Aucun changement de
  SCSS, aucun arrêt de tabulation ajouté.
- **B, voile du dialogue** : le voile contient le panneau, il ne peut pas être un `<button>`. Ajout de
  `role="presentation"` avec un commentaire : le clic hors panneau est un raccourci à la souris, dont les équivalents
  clavier existent déjà (Échap et bouton Fermer). Aucun changement visuel. Si `role="presentation"` ne suffisait pas
  aux deux règles (A ou B), arrêt et signalement, sans dérogation.
- **C, panneau du dialogue** : suppression de `(click)="$event.stopPropagation()"`, redondant car `onOverlayClick`
  vérifie déjà `target === currentTarget`. J'ai cherché les écouteurs `click` en amont : seul `row-menu` en a un, en
  phase de capture, donc non concerné. Le test « panel click » existant couvre le comportement.
- **D, menu de ligne** : ajout de `tabindex="-1"` sur le `div role="menu"` (motif ARIA du menu). Le focus reste géré
  sur les items ; le sélecteur de focus de `Modal` exclut déjà `tabindex="-1"`.
- **E, options de liste** : ajout sur le `<li role="option">` de `(keydown.enter)` et `(keydown.space)` vers une
  méthode qui fait `preventDefault`, `stopPropagation` (sinon Espace partirait dans la recherche par frappe) puis
  `choose(index)`. La gestion sur le `<ul>` reste pour le cas où il a lui-même le focus.
- **F, bouton de dépliage** (mobile) : il a déjà un nom accessible via `aria-labelledby`, que la règle ne reconnaît
  pas. Remplacement par `[attr.aria-label]="tx.label"` (même nom annoncé) ; le test qui lit `aria-labelledby`
  (`transaction-list.spec.ts`, vers la ligne 328) est adapté, et `labelId` est retiré s'il devient inutile.
- **G, édition en ligne d'une sous-catégorie** : la mise au point est voulue. Suppression de `autofocus` et focus
  programmé dans `startEditingSubcategory` avec `afterNextRender` (convention de `budget-mensuel.ts`). Le comportement
  mesuré avant et après est noté dans la PR (§ 8).

### 2.2 `prefer-inject` (9)

| # | Fichier:ligne | Dépendances |
|---|---|---|
| 10 | `components/ui/money-pipe/money-pipe.ts:12` | `MoneyService` |
| 11 | `services/background.ts:13` | `SettingsService` |
| 12-15 | `services/budget.ts:330-333` | `CategoryService`, `RecurringRuleService`, `TransactionService`, `MonthContextService` |
| 16 | `services/recurring-rule.ts:18` | `MonthContextService` |
| 17-18 | `services/transaction.ts:72-73` | `MoneyService`, `CategoryService` |

Correction : `npx ng generate @angular/core:inject --path src/app`, puis relecture du diff (périmètre limité à ces
5 classes, aucune reformulation parasite). La migration lance Prettier sur les fichiers qu'elle modifie : elle est
exécutée avec un `.prettierignore` temporaire (`src/**`, supprimé ensuite), le formatage relevant de TASK-035.

**Impact non prévu par la spec** : 6 fichiers de test instancient ces classes avec `new X(dépendances)` et ne
compileraient plus. Ils passent par `TestBed`, sans changer les assertions :

- `money-pipe.spec.ts:11` et `budget-mensuel.spec.ts:187` : `TestBed.runInInjectionContext(() => new MoneyPipe())` ;
- `budget.spec.ts:22-30`, `recurring-rule.spec.ts:12`, `transaction.spec.ts:17` : `TestBed.inject(...)` ;
- `background.spec.ts:8` : `SettingsService` fourni avec sa graine, puis `runInInjectionContext` après
  `resetTestingModule` (une instance neuve par graine).

### 2.3 Renommages (3)

| # | Fichier:ligne | Règle | Correction |
|---|---|---|---|
| 19 | `components/ui/modal/modal.spec.ts:9` | `component-selector` | `app-test-modal-host` |
| 20 | `components/ui/row-menu/row-menu.spec.ts:7` | `component-selector` | `app-test-row-menu-host` |
| 21 | `components/ui/transaction-form/transaction-form.ts:47` | `no-output-native` | `cancel` → `cancelled` |

Les sélecteurs de test ne sont utilisés que dans leur décorateur. `cancel` a deux usages :
`transaction-form.html:63` et `pages/transactions/transactions.html:60`.

### 2.4 `no-empty-function` (5)

| # | Fichier:ligne | Correction |
|---|---|---|
| 22-23 | `components/ui/date-picker/date-picker.ts:164-165` | `() => undefined`, comme `select-field.ts` |
| 24 | `components/ui/modal/modal.spec.ts:134` | `() => undefined` |
| 25-26 | `pages/budget-mensuel/budget-mensuel.spec.ts:492, 494` | `unobserve = (): void => undefined;` (idem `disconnect`) |

**Aucune dérogation** : ni configuration pour les `*.spec.ts`, ni `eslint-disable`.

### 2.5 Autres (7)

| # | Fichier:ligne | Règle | Correction |
|---|---|---|---|
| 27 | `components/ui/transaction-list/transaction-list.ts:21` | `no-inferrable-types` | retirer `: RegExp` |
| 28 | `i18n.spec.ts:15` | `consistent-type-definitions` | `interface Translations` |
| 29 | `services/money.ts:17` | `consistent-type-definitions` | `interface ExactDecimalFormatter` |
| 30 | `pages/budget-mensuel/budget-mensuel.spec.ts:561` | `consistent-type-definitions` | `interface Item` |
| 31 | `services/category.spec.ts:32` | `no-unused-vars` | retirer `initialName` |
| 32 | `services/category.spec.ts:39` | `no-unused-vars` | retirer `initialSubcategoriesCount` |
| 33 | `services/month-context.spec.ts:69` | `no-unused-vars` | `expect(attemptWrite).toBeTypeOf('function')` (la preuve `@ts-expect-error` reste, la fonction n'est toujours pas appelée) |

Les corrections sont faites à la main ou par la migration, sans `ng lint --fix`.

## 3. CI et documentation

- `.github/workflows/ci.yml` : étape `Lint` (`npm run lint`) dans `build-and-test`, après l'installation et avant les
  tests.
- `AGENTS.md` § Commands : ajouter `npm run lint`, retirer « Pas de commande de lint à ce jour », citer le lint dans
  la phrase sur la CI.
- `.claude/commands/lancer-tache.md` : retirer « Le lint n'est pas configuré… », ajouter `npm run lint` au point 6.
- `.ai/workflow.md` : § 2 étape 5, § 5, et § 3 (ligne `Plan :` sous `Lot :` avec sa phrase d'explication).
- `ARCHITECTURE.md` : ligne Lint du tableau Tech stack.
- `README.md` : ajouter `npm run lint` à « Available scripts » ; la phrase « No end-to-end test or lint script… » ne
  garde que la partie sur les tests de bout en bout.

## 4. Fichiers touchés au-delà de ceux cités par le lint

`category-card.ts` (G), `select-field.ts` (E), `transaction-form.html` et
`transactions.html` (renommage), les specs du § 2.2, et les specs complétées au § 6.

## 5. Découpage en commits

1. `refactor: use inject() instead of constructor injection` (avec les specs adaptées)
2. `fix: make clickable elements keyboard accessible` (A à G, avec les tests)
3. `refactor: resolve remaining lint errors` (n° 19 à 33) ; `npm run lint` passe à 0
4. `ci: run lint in the build-and-test job`
5. `docs: document the lint command`

Chaque commit compile et passe les tests. Push à la fin pour la revue.

## 6. Tests et vérification

- **Avant toute correction** : captures de référence (voile du menu, dialogue, menu de ligne, liste déroulante,
  lignes de transaction, édition de sous-catégorie) et mesure du comportement actuel du cas G.
- **Tests ajoutés** : Entrée et Espace sur une option la
  choisissent une seule fois ; le champ d'édition de sous-catégorie reçoit le focus ; `cancelled` ferme le
  formulaire.
- **Fin de tâche** : `npm run lint` (0 erreur, 0 avertissement), `npx ng test --no-watch`, `npm run build`,
  `npm audit`, `git diff --check`, relecture du `git diff`.
- **Playwright MCP** : parcours au clavier (Tab, Entrée, Espace, Échap) de chaque élément corrigé ; comparaison
  avant/après en thème clair et sombre, à 375 px, 900 px (voile du menu) et 1280 px. Le serveur lancé pour ces
  vérifications est arrêté aussitôt après, et jamais actif pendant une installation.
- **Revue d'usage** : utilisabilité au clavier à confirmer par l'utilisateur.

## 7. Décisions du PM

- **A** : `role="presentation"`, pas de `<button>`, aucun changement de SCSS.
- **Q1** : `role="presentation"` sur le voile du dialogue.
- **Q2** : `aria-label`.
- **Q3** : focus programmé avec `afterNextRender` ; comportement avant et après noté dans la PR.
- **Échap en édition de sous-catégorie** : mesuré, non corrigé. Sera traité au lot 4, avec l'alignement sur la
  convention d'édition en ligne de TASK-013 (Entrée enregistre ; Échap ou sortie du champ annulent).

## 8. Mesures avant et après correction (Chromium) — à reprendre dans la PR

| Geste sur une sous-catégorie (1280 px) | Avant | Après |
|---|---|---|
| Première ouverture de l'édition (souris ou Entrée) | le champ a le focus | le champ a le focus |
| Ouvertures suivantes sans rechargement | **pas de focus** (reste sur `body`) | le champ a le focus |
| Saisie puis **Échap** | **la saisie est enregistrée** | inchangé (bug confirmé, lot 4) |
| Saisie puis Entrée | enregistrée | inchangé |
| Saisie puis clic à l'extérieur | enregistrée | inchangé |

- **Clavier** (Entrée et Espace) : fermeture du menu latéral, menu de ligne, dialogue, liste déroulante, dépliage d'une
  transaction (nom annoncé : son libellé) et édition en ligne fonctionnent. Aucune erreur en console.
- **Menu latéral** : après ouverture, le focus reste sur le bouton hamburger masqué ; il faut 8 Maj+Tab pour atteindre
  le bouton de fermeture. Aucun code touchant au focus n'a été modifié par cette tâche.
- **Menu de ligne** : un clic dans sa marge intérieure donne désormais le focus au panneau (`tabindex="-1"`) ; le menu
  reste ouvert et les flèches fonctionnent.
- **Aspect** : 38 captures avant/après (clair et sombre ; 375, 900 et 1280 px) ; 36 identiques, 2 avec quelques pixels
  d'écart d'un niveau sur 255 (rendu).
