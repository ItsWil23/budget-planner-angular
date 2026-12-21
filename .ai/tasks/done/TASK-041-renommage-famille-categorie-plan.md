# TASK-041 — Renommage Famille → Catégorie : plan d'implémentation

> **For agentic workers:** REQUIRED SUB-SKILL: superpowers:executing-plans (exécution en session, tâche par tâche).

**Goal :** renommer les deux niveaux de classement (`Category` → `Family`, puis `Subcategory` → `Category`) dans le
code, les textes FR/EN et les documents de décision, sans changer aucun comportement, calcul ni style.

**Architecture :** deux passes successives et séparées par un commit. La première libère le mot `Category`, la
seconde le réattribue. Après la passe 1, tout reste de l'ancien niveau haut est une erreur de compilation.

**Tech Stack :** Angular 22 standalone + signals, Transloco, Vitest. Aucune dépendance ajoutée.

**Spec :** `.ai/tasks/active/TASK-041-renommage-famille-categorie.md` (branche
`chore/TASK-041-renommage-famille-categorie`).

## Contraintes globales

- Correspondance : celle du tableau de la spec. Noms conservés : `CategoryService` (et `services/category.ts`,
  variable `categoryService`), page `Categories`, route `/categories`, icône et entrée de navigation, clés
  `categories.title` / `comingSoon` / `empty` et `sidebar.nav.categories`.
- Deux commits de code, jamais les deux niveaux dans la même passe. Préfixe `refactor:`.
- Même nombre de tests, mêmes montants attendus. Aucun test ajouté ni supprimé.
- Hors périmètre : lot 4 (`name` → `label`, `icon`, `$any`, génération d'id dans le composant), TASK-042, style,
  calcul, route, specs archivées.

## Décisions de ce plan (validées par la revue PM du plan)

1. `Family`, `FamilyType` et `Category` restent ensemble dans `models/category.ts` (convention actuelle : un
   fichier par domaine). Pas de `family.ts`.
2. `.rule-category` (ligne « Famille / Catégorie » d'une règle) → `.rule-family` ; `.categories-grid` →
   `.families-grid` (grille de cartes de familles, même si la page garde son nom).
3. « Palette catégorielle » (`DESIGN_SYSTEM.md`, vision, roadmap) est un terme de dataviz, il ne désigne pas un
   niveau : conservé. « Pastilles de catégorie » → « pastilles de famille ».
4. Les documents de décision vont dans un 3e commit `refactor:`, avec la spec et ce plan.
5. Chaque passe est appliquée par un script (liste explicite de mots, liste de noms protégés), rangé hors dépôt,
   puis relue hunk par hunk. Environ 1 400 occurrences : à la main, le risque d'oubli est plus grand.

## Review Focus

1. Un `categoryId` resté au sens « famille » après la passe 2 : tout est `string`, rien ne compile de travers.
   → contrôle par renommage inverse (tâche 4).
2. Un nom réutilisé à l'autre niveau (id DOM `transactionCategory` et `recurring-rule-category`, clé
   `transactionForm.category`, output `editCategory`, erreur `Category not found`) : un test peut réussir en visant
   le mauvais élément. → renommage inverse.
3. Une clé Transloco absente de `fr.json` / `en.json` : les specs ont leurs propres traductions et ne le verraient
   pas. → contrôle des clés (tâche 4).
4. Une classe renommée dans le HTML mais pas dans le SCSS : style perdu en silence. → renommage inverse et contrôle
   visuel.
5. Un identifiant `cat-N` de famille non converti désigne soudain une catégorie existante (mêmes numéros).
   → recherche `cat-` après la passe 1.

La spec fige le nombre de tests : ces points sont couverts par des contrôles, pas par de nouveaux tests.

## Textes de l'interface, avant / après

`categoryCard.*` devient `familyCard.*`.

| Clé avant → après | FR avant → après | EN avant → après |
|---|---|---|
| `categories.newCategory` → `newFamily` | Nouvelle catégorie → Nouvelle famille | New category → New group |
| `categories.empty` | Aucune catégorie pour le moment. → Aucune famille pour le moment. | No categories yet. → No groups yet. |
| `categoryCard.namePlaceholder` | Nom de la catégorie → Nom de la famille | Category name → Group name |
| `categoryCard.actions.editCategory` → `editFamily` | Modifier la catégorie → Modifier la famille | Edit category → Edit group |
| `categoryCard.actions.deleteCategory` → `deleteFamily` | Supprimer la catégorie → Supprimer la famille | Delete category → Delete group |
| `categoryCard.emptySubcategories` → `emptyCategories` | Aucune sous-catégorie → Aucune catégorie | No subcategory → No category |
| `categoryCard.subcategoryPlaceholder` → `categoryPlaceholder` | Nouvelle sous-catégorie → Nouvelle catégorie | New subcategory → New category |
| `transactionList.headers.category` → `family` | Catégorie → Famille | Category → Group |
| `transactionList.headers.subcategory` → `category` | Sous-catégorie → Catégorie | Subcategory → Category |
| `transactionForm.category` → `family` | Catégorie → Famille | Category → Group |
| `transactionForm.categoryPlaceholder` → `familyPlaceholder` | — Choisir une catégorie — → — Choisir une famille — | — Choose a category — → — Choose a group — |
| `transactionForm.categoryHint` → `familyHint` | Une transaction requiert une sous-catégorie. Catégories sans sous-catégorie : {{categoryNames}}. → Une transaction requiert une catégorie. Familles sans catégorie : {{familyNames}}. | A transaction requires a subcategory. Categories without a subcategory: {{categoryNames}}. → A transaction requires a category. Groups without a category: {{familyNames}}. |
| `transactionForm.categoryLink` → `familyLink` | Créer une sous-catégorie dans Catégories → Créer une catégorie dans Catégories | Create a subcategory in Categories → Create a category in Categories |
| `transactionForm.subcategory` → `category` | Sous-Catégorie → Catégorie | Subcategory → Category |
| `transactionForm.subcategoryPlaceholder` → `categoryPlaceholder` | — Choisir une sous-catégorie — → — Choisir une catégorie — | — Choose a subcategory — → — Choose a category — |
| `transactionForm.aggregateOverflow` | …le total de la catégorie, de la sous-catégorie ou du mois… → …le total de la famille, de la catégorie ou du mois… | …the category, subcategory or month total… → …the group, category or month total… |
| `budgetMensuel.recurringRules.category` → `family` | Catégorie → Famille | Category → Group |
| `…recurringRules.categoryPlaceholder` → `familyPlaceholder` | — Choisir une catégorie — → — Choisir une famille — | — Choose a category — → — Choose a group — |
| `…recurringRules.subcategory` → `category` | Sous-catégorie → Catégorie | Subcategory → Category |
| `…recurringRules.subcategoryPlaceholder` → `categoryPlaceholder` | — Choisir une sous-catégorie — → — Choisir une catégorie — | — Choose a subcategory — → — Choose a category — |
| `…recurringRules.ruleInvalid` | Vérifiez le libellé, la catégorie, la sous-catégorie et le montant de la règle. → Vérifiez le libellé, la famille, la catégorie et le montant de la règle. | Check the rule label, category, subcategory, and amount. → Check the rule label, group, category, and amount. |
| `budgetMensuel.table.label` | Suivi par catégorie → Suivi par famille | Category tracking → Group tracking |
| `…table.columns.subcategory` → `category` | Sous-catégories → Catégories | Subcategories → Categories |
| `…table.noSubcategory` → `noCategory` | À compléter : aucune sous-catégorie configurée. → À compléter : aucune catégorie configurée. | To complete: no subcategory configured. → To complete: no category configured. |
| `…table.amountAggregateOverflow` | …le total prévu de la catégorie ou du mois… → …le total prévu de la famille ou du mois… | …the planned total of the category or the month… → …of the group or the month… |
| `…table.shortcuts` | Accès rapide aux catégories → Accès rapide aux familles | Quick access to categories → Quick access to groups |

Inchangés : titre de page et navigation « Catégories » / « Categories », `comingSoon`, `typeOptions`, `badge`,
noms des mocks.

---

### Renommage inverse (contrôle anti-inversion, après chaque passe)

Script hors dépôt, lecture seule. Il reprend **la même liste de noms protégés** que le script direct
(`CategoryService`, `services/category.ts`, `categoryService`, page `Categories`, route `/categories`, icône et
entrée de navigation, clés `categories.title` / `comingSoon` / `empty` et `sidebar.nav.categories`), sinon de faux
écarts masquent les vrais. Il compare à `main` les `.ts`, `.html`, `.scss` de `src/`, espaces ignorés.

- Après la passe 1, avant le commit 1 : `Family` → `Category`, `familyId` → `categoryId`, `fam-` → `cat-`.
- Après la passe 2, avant le commit 2, sur les deux passes cumulées : `Category` → `Subcategory` et `cat-` →
  `sub-`, puis `Family` → `Category` et `fam-` → `cat-`.

Chaque écart restant est soit corrigé (identifiant : c'est une inversion), soit justifié dans le compte rendu
(commentaire ou texte reformulé, casse `SubCategory`, retour à la ligne Prettier).

### Tâche 0 : enregistrer le plan

- [ ] Copier ce plan dans `.ai/tasks/active/TASK-041-renommage-famille-categorie-plan.md`, puis enchaîner : le PM a
  validé le plan et ne demande pas de nouvelle revue.

### Tâche 1 : référence avant modification

- [ ] `npx ng test --no-watch` dans `.tmp-test-baseline.log` ; noter le nombre de tests et de fichiers.

### Tâche 2 : commit 1, niveau haut → `Family`

**Fichiers :** ceux de « Fichiers concernés » ; `git mv` de `ui/category-card/category-card.*` vers
`ui/family-card/family-card.*`. `Subcategory` et `subcategoryId` ne bougent pas.

**Noms produits (utilisés par la tâche 3) :**
- Modèles : `Family`, `FamilyType`, `Subcategory.familyId`, `familyId` dans `Transaction`, `BudgetLine`,
  `RecurringRule` ; `BudgetFamilySummary { familyId, familyType }` ; `BudgetSubcategorySummary { familyId,
  familyType }` ; `BudgetMonthSummary.families`.
- `CategoryService` : `families`, `addFamily`, `updateFamily`, `deleteFamily`, `getSubcategoriesForFamily`.
- `FamilyCard` (`app-family-card`) : entrée `family`, sorties `editFamily`, `deleteFamily`, payload
  `{ familyId, label }`.
- `TransactionForm.formFamilies`, `TransactionList.families` / `getFamilyById`, `FamilyView`,
  `buildFamilyColumns`, `planFamilyColumns`, préfixe d'ancre `budget-family-`.
- DOM et CSS : `transactionFamily`, `recurring-rule-family`, `.family-*`, `.col-family`, `.family-cell`,
  `.detail-family`, `.rule-family`, `.families-grid`.
- Données : `MOCK_FAMILIES`, `cat-…` → `fam-…` (mocks et tests, y compris `cat-99`, `cat-x`, `cat-saving`,
  `empty-category`), `SAVING_FAMILY_ID`.
- Erreurs : `Family not found`, `Subcategory not in family`, `Unhandled family type`.

- [ ] Appliquer la passe 1 (noms protégés exclus ; `subcategor*` intact quelle que soit la casse, `SubCategory`
  compris), renommer à la main les abréviations
  `cat` / `cats`, les commentaires et les titres de tests. Dans les traductions de test EN : « group », pas
  « family ».
- [ ] Clés et textes du niveau haut du tableau ci-dessus dans `fr.json`, `en.json` et les traductions des specs.
  Le paramètre `categoryNames` de `categoryHint` devient `familyNames`, en même temps dans
  `transaction-form.html` et les deux JSON.
- [ ] Renommage inverse de la passe 1 (ci-dessus), écarts traités avant de continuer.
- [ ] `npm run format`, `npm run lint`, `npx ng test --no-watch` (même nombre qu'à la tâche 1), `npm run build`.
- [ ] Recherche `categor|catégor|cat-` sur `src/` et `public/` : il ne reste que les noms protégés et le niveau fin.
- [ ] `git diff` relu, puis commit `refactor: rename top classification level to Family (TASK-041)`.

### Tâche 3 : commit 2, niveau fin → `Category`

**Noms produits :**
- `Category` (ex-`Subcategory`), `categoryId` (ex-`subcategoryId`) ; `BudgetCategorySummary { familyId, categoryId,
  familyType }` ; `BudgetFamilySummary.categories`.
- `CategoryService` : `categories`, `addCategory`, `updateCategory`, `deleteCategory`, `getCategoriesForFamily`.
- `FamilyCard` : entrée `categories`, sorties `addCategory`, `editCategory`, `deleteCategory`.
- `TransactionForm.formCategories`, `TransactionList.categories` / `getCategoryById`.
- DOM et CSS : `transactionCategory`, `recurring-rule-category`, `.category-*`, `.col-category`, `.category-cell`,
  `.detail-category`.
- Données : `MOCK_CATEGORIES`, `sub-…` → `cat-…` (dont `` `sub-${Date.now()}` `` et `${id}-sub-${index}`),
  `SAVING_CATEGORY_ID`.
- Erreurs : `Category not found`, `Category not in family`, `Unknown category`,
  `Invalid recurring rule category`.

- [ ] Appliquer la passe 2, variante `SubCategory` (C majuscule) comprise — par exemple l'identifiant DOM
  `transactionSubCategory` dans `transaction-form.html` et `transaction-form.spec.ts` —, puis abréviations `sub` /
  `subs`, commentaires et titres de tests.
- [ ] Reste des clés et textes du tableau.
- [ ] `npm run format`, `npm run lint`, `npx ng test --no-watch`, `npm run build`.
- [ ] Recherche insensible à la casse `subcategor|sous-catégor|sub-` sur `src/` et `public/` : aucun résultat.

### Tâche 4 : contrôles anti-inversion (avant le commit 2)

Scripts hors dépôt (scratchpad), lecture seule.

- [ ] **Renommage inverse cumulé** des deux passes (ci-dessus).
- [ ] **Clés Transloco** : mêmes clés dans `fr.json` et `en.json`, chaque clé citée dans un `.html` ou un `.ts`
  hors spec existe, et les paramètres `{{…}}` sont les mêmes dans le `.html`, `fr.json` et `en.json`.
- [ ] Les nombres attendus dans les specs sont identiques à ceux de `main`.
- [ ] `git diff` relu, puis commit `refactor: rename fine classification level to Category (TASK-041)`.

### Tâche 5 : documents de décision (points 6 à 9 de la spec)

- [ ] `.ai/domain-model.md` § 1 à 8 : entités, champs, formules (`prevuFamille(f)`, `familyId`), note de
  vocabulaire au § 2, date de mise à jour. Les noms v2 (§ 2 et § 7 : `budget_lines.subcategory_id`,
  `transactions.subcategory_id`, `subcategories`) restent.
- [ ] `.ai/product-vision.md` § 1 à 11, 14, 15 ; au § 13, ajouter seulement la ligne du 2026-12-15.
- [ ] `.ai/roadmap.md` : note en tête ; § 6 (prérequis TASK-041 et TASK-042), § 7, ligne du § 11. § 3 à 5 intacts.
- [ ] Règle sur les noms, dans `domain-model.md` § 2 (« Aucun calcul ni affichage ne dépend du nom… ») et
  `DESIGN_SYSTEM.md` § 4.1 (« aucun affichage ne dépend du nom… ») : « d'une famille ou d'une catégorie ».
- [ ] `PRD.md`, `ARCHITECTURE.md`, `DESIGN_SYSTEM.md` : passages repérés par leur contenu, pas par leur numéro.
  PRD : écart prévu / réel, périmètre v3, saisie d'une transaction. ARCHITECTURE : « totaux par catégorie ».
  DESIGN_SYSTEM : « Identité de catégorie », règle sur les noms, « pastilles de catégorie », états « Désactivé » et
  « Incomplet », barre de progression, « Pastille de catégorie ». Rien d'autre.
- [ ] `npm run format:check`, `git diff`, commit `refactor: adopt Family and Category vocabulary in documents
  (TASK-041)`.

### Tâche 6 : vérification finale et push

- [ ] `npm run lint`, `npm run format:check`, `npx ng test --no-watch`, `npm run build`, `git diff --check`,
  `git status`.
- [ ] `npm start`, puis dans le navigateur, FR et EN (bascule de langue par les outils de développement, sans
  changement commité), à 320, 375 et desktop, thèmes clair et sombre : Budget Mensuel (préparer un mois, saisir un
  prévu, dialogue des récurrences), Transactions (créer, modifier), Catégories (ajouter, renommer, supprimer).
  Vérifier le rangement dans la bonne famille et la bonne catégorie, et l'absence de débordement. Arrêter le
  serveur.
- [ ] Push des trois commits sur la branche, pour la revue PM. Ni clôture ni PR avant validation.
- [ ] Compte rendu : résultats des deux renommages inverses (écarts restants, chacun justifié), nombre de tests
  avant et après, sortie des cinq vérifications, écarts éventuels avec la spec.
