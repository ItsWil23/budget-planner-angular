# TASK-043 — Plan : régularité des catégories dans l'interface

> **For agentic workers:** REQUIRED SUB-SKILL: superpowers:executing-plans (dans la session, sans sous-agent).

**Goal :** régler la régularité d'une catégorie dans la page Catégories et l'afficher en étiquette dans le Budget Mensuel.

**Architecture :** `SelectFieldOption` gagne une `description` facultative ; `FamilyCard` affiche la liste partagée sous
chaque catégorie de dépense et émet le choix, relayé vers `CategoryService` ; le Budget Mensuel dérive l'étiquette de la
catégorie et du type de famille. `BudgetService` et les calculs ne changent pas.

**Tech Stack :** Angular 22 standalone, signals, `FormsModule` (`ngModel`, déjà dans `@angular/forms`), Transloco,
Vitest. Aucune dépendance ajoutée.

**Spec :** `.ai/tasks/active/TASK-043-regularite-interface.md` · **Branche :** `feat/TASK-043-regularite-interface`

**Statut :** validé par le PM avec trois corrections, intégrées ci-dessous (elles modifient la spec). Implémentation
sans nouvelle revue. Push pour la revue PM ; ni clôture ni PR avant validation.

## Contexte

TASK-042 a livré la régularité dans le modèle et la réserve des charges fixes dans les calculs, mais aucun écran ne
permet de la régler : une catégorie créée par l'utilisateur ne peut pas devenir fixe. Prérequis de TASK-044.

## Pour la validation du PM

### 1. La description dans `app-select-field`, sans changer le rendu ailleurs

- `SelectFieldOption` gagne `readonly description?: string`. Aucun nouvel `input` sur le composant.
- **Avec description**, l'option contient deux `span` (libellé, description), porte la classe `has-description`
  (empilement vertical, `padding-block: var(--space-xs)`, 44px au minimum), `aria-labelledby` vers le libellé et
  `aria-describedby` vers l'aide. Sans `aria-labelledby`, l'aide ferait partie du nom et serait lue deux fois.
- **Sans description**, le template garde sa branche actuelle : texte directement dans le `li`, aucun `span`, aucun
  attribut ni classe en plus. Les nouvelles règles SCSS ne visent que `.has-description`. Formulaire de transaction et
  règles récurrentes ne passent aucune description.
- Le déclencheur et la saisie au clavier continuent de n'utiliser que `label`.
- Couleur de l'aide : `--text-muted` ; **sur l'option sélectionnée, `--text-primary`** (décidé le 2026-12-23 :
  `--text-muted` sur `--color-accent-soft` ne donne que 4,03:1 en sombre). Graisse 400 dans tous les états ; seul le
  libellé passe en 600.

### 2. La liste dans la carte de famille

Sous la ligne « nom + boutons », sur toute la largeur de l'encadré de la catégorie, hauteur 44px :

```
┌ .category-item ──────────────────┐
│ Électricité            [✎] [🗑]  │  .category-row (nom, ou champ pendant l'édition)
│ ┌──────────────────────────────┐ │
│ │ Fixe                       ⌄ │ │  app-select-field
│ └──────────────────────────────┘ │
└──────────────────────────────────┘
```

Le panneau a la largeur du champ, s'ouvre dessous, ou dessus s'il reste moins de 280px sous le champ.

Largeurs calculées depuis le CSS (à confirmer au navigateur, avant et après) :

| Fenêtre | Carte | Liste | Remarque |
|---|---|---|---|
| 320px | 320px, inchangée | 246px | défaut connu : carte rognée à droite ; le bord droit du champ dépasse d'environ 3px, comme les boutons de suppression. Lot 4 |
| 375px | 320px | 246px | tout reste dans la fenêtre ; la carte dépasse déjà sa colonne (295px) de 25px, **avant cette tâche** |
| ≥ 1024px | colonne de grille, ≥ 320px | carte − 74px | rien à signaler |

La largeur de la carte ne change pas : la grille impose `minmax(20rem, 1fr)` et le champ peut rétrécir
(`min-width: 0`, libellé tronqué par une ellipse).

### 3. Tests prévus

| Fichier | Cas |
|---|---|
| `select-field.spec.ts` | aide affichée, déclencheur au libellé seul ; nom et description accessibles ; option sans aide inchangée ; saisie au clavier sur le libellé seul ; couleur et graisse de l'aide, choisie ou non |
| `category.spec.ts` | enregistre sans toucher nom, icône, famille ; identifiant inconnu ; le renommage garde la régularité |
| `family-card.spec.ts` | une liste par catégorie de dépense, valeur effective ; trois options dans l'ordre avec aide ; label masqué avec nom **et valeur** ; émission ; Échap ; ni liste en revenu ni en épargne ; liste utilisable pendant l'édition du nom ; changement de langue |
| `categories.spec.ts` | Électricité Fixe → Courante → Ponctuelle → Fixe, avec `monthSummary()` ; le label suit le choix ; clavier ; catégorie ajoutée ; dépense → revenu → dépense |
| `budget-mensuel.spec.ts` | « Fixe » sur les mocks fixes, rien sur les courantes ; « Ponctuelle » et mise à jour ; ni revenu ni épargne ; anglais ; ligne sans étiquette inchangée ; étiquette sur une ligne |

Au navigateur : largeurs à 320 / 375 / 1280px, FR et EN, deux thèmes, souris, clavier, toucher, focus visible,
placement de l'étiquette (Task 5).

### Choix faits là où la spec ne dit rien

- Re-choisir la valeur affichée l'enregistre sans autre effet (confirmé par le PM).
- Largeurs de cartes inchangées ; défauts à 320 et 375px laissés au lot 4 (confirmé par le PM).

### 4. Corrections de la revue PM

**Valeur dans le nom accessible.** Le label masqué dit « {{ name }}, régularité : {{ value }} », `value` étant le
libellé traduit de la régularité effective. Il suit chaque changement de valeur et de langue. `app-select-field` ne
change pas sur ce point.

**Étiquette jamais coupée** (`white-space: nowrap`, ni `overflow-wrap: anywhere` ni `hyphens`) :

| Carte | Place de l'étiquette |
|---|---|
| moins de 28,5rem (`@container budget-card`) | sa propre rangée (`grid-column: 1 / -1`), à gauche, entre nom / montants et barre |
| 28,5rem et plus | après le nom dans sa colonne, dessous si la place manque |

La largeur du nom et la règle des deux lignes ne changent pas ; une ligne sans étiquette garde son DOM et son rendu.
Technique : sur une ligne étiquetée seulement, `span.line-title` entoure nom et étiquette ; il est en
`display: contents` en carte étroite (l'étiquette devient un item de la grille, `grid-row: 2`), en flex avec retour à la
ligne au-delà.

**Clé `regularity.label`** retirée des traductions, de la spec et du plan.

## Global Constraints

- Libellés, verbatim :

| Clé `regularity.*` | FR | EN |
|---|---|---|
| `fieldLabel` | {{ name }}, régularité : {{ value }} | {{ name }} regularity: {{ value }} |
| `values.fixed` | Fixe | Fixed |
| `values.everyday` | Courante | Everyday |
| `values.occasional` | Ponctuelle | Occasional |
| `help.fixed` | Tombe toute seule à une date connue, même si le montant bouge un peu. | Goes out on its own on a known date, even if the amount varies a little. |
| `help.everyday` | Dépenses du quotidien (courses, essence…), que leur montant varie ou non d'un mois à l'autre. | Day-to-day spending (groceries, fuel…), whether or not the amount changes from month to month. |
| `help.occasional` | Ne revient pas tous les mois. | Doesn't come back every month. |

- Aucun texte dépendant des valeurs techniques, aucune valeur de design brute, aucune ombre, pas de `any`.
- Hors périmètre : Dashboard, `BudgetService`, restyle de la page Catégories (défaut à 320px, Échap du nom, `$any`,
  `name` → `label`), barre de progression du Budget Mensuel.
- `npm run format` avant chaque commit ; une commande par appel ; sorties longues dans `.tmp-*.log`.
- Commits en anglais (Conventional Commits), terminés par `Co-Authored-By: Claude Sonnet 5.6 <noreply@anthropic.com>`.
- Test d'un fichier : `npx ng test --no-watch --include <chemin du spec>`.

## Review Focus

1. Changement de langue avec la page ouverte : déclencheurs et options se traduisent (test, tâche 3).
2. Clic sur la liste pendant l'édition d'un nom : le nom est enregistré et le panneau s'ouvre au premier clic
   (test tâche 3 pour la présence, navigateur pour le clic).
3. Nom de catégorie très long avec étiquette : le nom garde ses deux lignes, l'étiquette passe dessous (navigateur).
4. Famille de revenu ou d'épargne portant une valeur `fixed` enregistrée : aucune étiquette (test, tâche 4).
5. Panneau en bas de page sur mobile : les trois options restent atteignables au-dessus de la barre du bas (navigateur).

---

### Task 0 : spec, plan et mesures de référence

- [ ] Enregistrer ce plan dans `.ai/tasks/active/TASK-043-regularite-interface-plan.md`.
- [ ] Reporter les trois corrections dans la spec : tableau des libellés (`label` retirée, `fieldLabel` avec
  `{{value}}`), point 5 (nom accessible avec la valeur), points 12-13 (étiquette sur une ligne, placement selon la
  carte), critères d'acceptation correspondants.
- [ ] Avant tout code : `npx ng test --no-watch` (noter le nombre de tests) ; `npm start`, mesurer la largeur des
  `app-family-card` de `/categories` à 320, 375 et 1280px, arrêter le serveur (arbre de processus, puis vérifier).
- [ ] Commit `docs: add TASK-043 spec and plan`.

### Task 1 : description des options

**Files :** modifier `src/app/components/ui/select-field/select-field.{ts,html,scss,spec.ts}`

**Produces :** `SelectFieldOption.description?: string` ; classes `.select-option-label`,
`.select-option-description` ; ids `<inputId>-listbox-<index>-label` et `-description`.

- [ ] Tests (avec `DESCRIBED = [{ value: 'a', label: 'Fixe', description: 'Aide A' }, { value: 'b', label: 'Ponctuelle',
  description: 'Aide B' }]`, et les `OPTIONS` existantes pour le cas sans aide) :
  - `shows each description under its label, and only the label on the trigger` : les textes `.select-option-description`
    valent `['Aide A', 'Aide B']` ; après `writeValue('a')`, `trigger().textContent.trim()` vaut `'Fixe'`.
  - `names each option by its label and describes it with its help` : l'élément visé par `aria-labelledby` a pour texte
    `Fixe`, celui visé par `aria-describedby` `Aide A` ; les ids diffèrent d'une option à l'autre.
  - `leaves an option without description untouched` : `options()[0].children.length === 0`, texte `Alimentation`, pas
    d'attribut `aria-labelledby` ni `aria-describedby`, pas de classe `has-description`.
  - `ignores descriptions in the typeahead` : options ouvertes, touche `a` : le focus ne bouge pas.
  - `keeps the help muted and regular, primary on the selected option` : `getComputedStyle` de l'aide : `color`
    contient `--text-muted`, et `--text-primary` sur l'option choisie ; `font` de l'aide : `var(--text-caption)`.
- [ ] Lancer le spec : les nouveaux tests échouent.
- [ ] Implémenter : `@if (option.description)` dans le `li` ; SCSS sous `.select-option.has-description`
  (`flex-direction: column; align-items: flex-start; justify-content: center; padding-block: var(--space-xs)`), aide en
  `font: var(--text-caption)` (graisse 400, ne pas hériter du 600), `color: var(--text-muted)`, et
  `.is-selected .select-option-description { color: var(--text-primary); }`.
- [ ] Lancer les specs `select-field`, `transaction-form`, `recurring-rule-manager` : tout passe.
- [ ] Commit `feat: add optional description to select field options`.

### Task 2 : service et traductions

**Files :** modifier `src/app/services/category.{ts,spec.ts}`, `public/i18n/{fr,en}.json`

**Produces :** `setCategoryRegularity(id: string, regularity: CategoryRegularity): void` ; espace de noms `regularity`.

- [ ] Tests :
  - `sets the regularity without touching name, icon or family` :
    `setCategoryRegularity('cat-4', 'occasional')` puis `toEqual({ ...before, regularity: 'occasional' })`.
  - `changes nothing for an unknown id` : `categories()` reste `toEqual(before)`.
  - `keeps the regularity when the category is renamed`.
- [ ] Échec, puis implémentation (`map` immuable, comme `updateCategory`), puis succès.
- [ ] Ajouter l'espace `regularity` (tableau ci-dessus) dans les deux fichiers.
- [ ] Commit `feat: add category regularity setter and labels`.

### Task 3 : page Catégories

**Files :** modifier `src/app/components/ui/family-card/family-card.{ts,html,scss,spec.ts}`,
`src/app/pages/categories/categories.{ts,html,spec.ts}`

**Consumes :** tâches 1 et 2, `getCategoryRegularity` (`src/app/models/category.ts`).

**Produces :** `@Output() changeRegularity: EventEmitter<{ id: string; regularity: CategoryRegularity }>` ;
`Categories.onChangeRegularity(payload)` ; ids `regularity-<categoryId>`.

- [ ] Tests `family-card` (traductions `regularity` ajoutées au module de test, `await fixture.whenStable()` après
  chaque rendu car `ngModel` écrit en différé) :
  - `shows the effective regularity under each expense category` : sans valeur → `Courante` ; `fixed` → `Fixe`.
  - `offers the three values in order with their help` : libellés `['Fixe', 'Courante', 'Ponctuelle']` et les trois
    aides.
  - `labels the field with the category name and its value` : `label.visually-hidden[for="regularity-cat-1"]`, texte
    `Courses, régularité : Courante` ; après `setInput` avec `regularity: 'fixed'`, `Courses, régularité : Fixe` ;
    en `en`, `Courses regularity: Fixed` (module de test en `reRenderOnLangChange: true`).
  - `emits the chosen regularity once` : `[{ id: 'cat-1', regularity: 'fixed' }]`.
  - `emits nothing on Escape` : panneau fermé, aucune émission.
  - `shows no list for income and saving families` (`it.each`).
  - `keeps the list usable while the name is being edited`.
  - `translates the list when the language changes` : `en` → `Everyday`.
- [ ] Tests `categories` (mois `'2099-01'` via `MonthContextService`, `setPlannedAmount` de 10000 sur `cat-4`) :
  - `updates the hidden label after a choice` : sur `cat-5`, `Courses, régularité : Courante`, puis après le clic
    sur `Fixe`, `Courses, régularité : Fixe`.
  - `updates the month summary as the regularity of Électricité changes` : par clics, `reservedFixedCents`
    10000 → 0 (Courante) → 0 (Ponctuelle) → 10000 (Fixe), et `isFixed` de `cat-4` suit.
  - `changes the regularity from the keyboard` : `ArrowDown`, `ArrowUp`, `Enter`.
  - `gives an added category no regularity and lets it become fixed` : déclencheur `Courante`,
    `regularity` `undefined`, puis `fixed`.
  - `restores the regularity when a family goes back to expense` : `updateFamily` en `income` (aucune liste dans la
    carte), puis `expense` (`Fixe` de nouveau).
- [ ] Échec, puis implémentation :
  - `FamilyCard` : `imports` + `FormsModule`, `SelectField` ; options en `computed` qui dépend de
    `toSignal(transloco.selectTranslation())` et traduit par `transloco.translate` ; valeur par
    `[ngModel]="regularityOf(cat)"` ; `(ngModelChange)` reçoit une `string`, filtrée sur la liste des trois valeurs
    avant l'émission.
  - Template : `li.category-item` contient `div.category-row` (contenu actuel, les deux modes) puis, **hors du `@if`
    d'édition**, `@if (family.type === 'expense')` : label masqué (`regularity.fieldLabel` avec `name` et
    `value: ('regularity.values.' + regularityOf(cat) | transloco)`) et `app-select-field`.
  - SCSS : `.category-item` passe en colonne (`align-items: stretch; gap: var(--space-xs); min-width: 0`),
    `.category-row` reprend la ligne actuelle ; `.visually-hidden` comme dans `budget-mensuel.scss`.
  - Page : `(changeRegularity)` → `categoryService.setCategoryRegularity`.
- [ ] Succès des deux specs, commit `feat: set category regularity from the categories page`.

### Task 4 : étiquette du Budget Mensuel

**Files :** modifier `src/app/pages/budget-mensuel/budget-mensuel.{ts,html,scss,spec.ts}`

**Produces :** `LineView.regularityTag: Exclude<CategoryRegularity, 'everyday'> | undefined`.

- [ ] Tests (`regularity` ajouté à `FR_TRANSLATIONS` et `EN_TRANSLATIONS`) :
  - `tags the fixed lines only` : Loyer, Internet, Électricité → `Fixe` ; Courses, Carburant → pas de
    `.regularity-tag` ; `.line-name` reste le nom seul.
  - `follows a regularity change` : `cat-5` `occasional` → `Ponctuelle` ; `cat-2` `everyday` → plus d'étiquette.
  - `tags no income or saving line` : valeur `fixed` enregistrée sur `cat-1` et sur la ligne d'épargne de test.
  - `translates the tag` : `Fixed`.
  - `leaves an untagged line as before` : sur Courses, pas de `.line-title`, `.line-name` est enfant direct du `li`.
  - `never cuts the tag` : `white-space` calculé `nowrap`.
- [ ] Échec, puis implémentation : étiquette dérivée dans `families` (type `expense` et
  `getCategoryRegularity` ≠ `everyday`) ; template : `@if (line.regularityTag)`
  `span.line-title > span.line-name + span.regularity-tag` (texte
  `'regularity.values.' + line.regularityTag | transloco`), `@else` `span.line-name` seul, comme aujourd'hui.
- [ ] SCSS : `.regularity-tag` (`grid-row: 2; grid-column: 1 / -1; justify-self: start; white-space: nowrap`,
  `font: var(--text-caption)`, `color: var(--text-muted)`, `border: var(--border-width) solid var(--border)`,
  `border-radius: var(--radius-full)`, `padding: 0 var(--space-xs)`) ; `.line-title { display: contents; }` ; dans le
  `@container budget-card (min-width: 28.5rem)` existant, `.line-title` en `display: flex; flex-wrap: wrap;
  align-items: center; gap: var(--space-xs); min-width: 0` et son `.line-name` en `min-width: 0; max-width: 100%`.
- [ ] Succès du spec, commit `feat: show regularity tag in the monthly budget`.

### Task 5 : documents, vérification, livraison

**Files :** `DESIGN_SYSTEM.md`, `.ai/product-vision.md`, `.ai/roadmap.md` (modifications demandées par la spec)

- [ ] `DESIGN_SYSTEM.md` § 10, ligne « Liste déroulante » : ajouter « Description facultative sous le libellé d'une
  option, en `--text-caption` et `--text-muted` (`--text-primary` sur l'option choisie), graisse 400 ; l'item grandit
  avec le texte ; le déclencheur n'affiche que le libellé. » Ajouter la ligne « Étiquette de régularité » (points 12
  et 13 de la spec corrigée : une seule ligne, placement selon la carte ; absente du Dashboard, § 2.1).
- [ ] `.ai/product-vision.md` § 13 : ligne datée 2026-12-21, texte exact du point 17 de la spec.
- [ ] `.ai/roadmap.md` § 6 : « TASK-043 (régularité dans l'interface) » dans les prérequis ; « fait le » à la clôture.
- [ ] Commit `docs: record category regularity decisions (TASK-043)`.
- [ ] Au navigateur (`npm start`, puis arrêt) : comparer les largeurs de cartes à la référence (320px : non
  augmentées) ; rien de nouveau ne déborde à 375 et 1280px sur `/categories` et le Budget Mensuel, FR et EN, deux
  thèmes ; souris, clavier, toucher ; focus visible ; cible de 44px ; points 2, 3 et 5 du Review Focus.
- [ ] « Ponctuelle » et « Occasional » à 320px, 375px et dans une carte desktop de 320px : au repos, pendant
  l'édition du prévu et avec son message d'erreur.
- [ ] Clic sur une liste pendant l'édition d'un nom : noter le résultat (nom enregistré, panneau ouvert au premier
  clic).
- [ ] Captures, dans les deux thèmes, à 375px et en desktop : Catégories (liste fermée, puis ouverte) et Budget Mensuel.
- [ ] `npm run lint`, `npm run format:check`, `npx ng test --no-watch`, `npm run build`, `git diff --check`,
  `git status` ; relire le `git diff main` réel.
- [ ] Push. Ni PR ni clôture avant validation.

**Compte rendu :** nombre de tests avant et après ; sortie des cinq vérifications ; largeurs des cartes avant et après à
320, 375 et 1280px ; résultat du clic pendant l'édition d'un nom ; écarts avec la spec ou le plan ; captures.

**PR (à la clôture) :** `feat: set and show category regularity (TASK-043)` ; la description, en anglais, signale
l'écart avec la spec (aide en `--text-primary` sur l'option choisie), les défauts déjà présents à 320px et 375px, et le
fait que le formulaire de transaction et les règles récurrentes n'exposent pas non plus la valeur dans le nom
accessible de leurs listes (traité à part).
