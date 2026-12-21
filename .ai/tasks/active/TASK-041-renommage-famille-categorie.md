## Tâche : TASK-041 — renommer le classement en Famille → Catégorie

Lot : 3 (prérequis des widgets du Dashboard)
Plan : requis — à transmettre au PM avant toute implémentation.
Branche : `chore/TASK-041-renommage-famille-categorie`, créée depuis `main` à jour (TASK-038b fusionnée, PR #99).
Commits et titre de PR en `refactor:` ; la branche reste en `chore/`, car `AGENTS.md` n'admet que `feat/`, `fix/` et
`chore/`.

### Contexte

Décision du 2026-12-15 : les deux niveaux de classement s'appellent désormais **Famille → Catégorie**. Le mot
« catégorie » change donc de niveau : il désignait le niveau haut, il désigne maintenant le niveau fin. Le code et
l'interface sont renommés ensemble, avant le backend, pour ne jamais tenir de table de correspondance. Aucun
comportement, calcul ni style ne change : seuls les noms et les textes changent.

### Ce qu'il faut faire

**Correspondance**

| Aujourd'hui | Après |
|---|---|
| `Category` (niveau haut) | `Family` |
| `CategoryType` | `FamilyType` |
| `Subcategory` (niveau fin) | `Category` |
| `categoryId` (référence au niveau haut) | `familyId` |
| `subcategoryId` (référence au niveau fin) | `categoryId` |
| `BudgetCategorySummary` (`categoryId`, `categoryType`) | `BudgetFamilySummary` (`familyId`, `familyType`) |
| `BudgetSubcategorySummary` (`categoryId`, `subcategoryId`, `categoryType`) | `BudgetCategorySummary` (`familyId`, `categoryId`, `familyType`) |
| `BudgetMonthSummary.categories`, puis `.subcategories` | `.families`, puis `.categories` |
| `CategoryCard` (`ui/category-card/`, `app-category-card`) | `FamilyCard` (`ui/family-card/`, `app-family-card`) |
| `MOCK_CATEGORIES`, `MOCK_SUBCATEGORIES` | `MOCK_FAMILIES`, `MOCK_CATEGORIES` |
| Identifiants de mocks et de tests `cat-…`, `sub-…` | `fam-…`, `cat-…` |

Les méthodes, variables, classes CSS, clés Transloco et titres de tests suivent la même règle.

**Ordre imposé : deux commits, jamais un remplacement global en une fois**

`categoryId` existe avant et après, avec un sens différent, et tous les identifiants sont des `string` : le
compilateur ne détectera pas une inversion.

1. Commit 1, niveau haut : `Category` → `Family`, `categoryId` → `familyId`, `cat-…` → `fam-…`, y compris les
   champs `categoryId` et `categoryType` de `BudgetSubcategorySummary`. `Subcategory` et `subcategoryId` restent
   intacts. Lint, tests et build passent. Vérifier par recherche qu'il ne reste aucun
   `Category`, `categoryId` ni `cat-…` désignant le niveau haut, hors noms conservés ci-dessous.
2. Commit 2, niveau fin : `Subcategory` → `Category`, `subcategoryId` → `categoryId`, `sub-…` → `cat-…`. Lint, tests
   et build passent.

**Noms conservés** : `CategoryService` (il gère les deux niveaux), la page `Categories`, la route `/categories`,
l'icône et l'entrée de navigation « Catégories », le titre de la page.

**Textes de l'interface** (`fr.json` et `en.json`)

3. Français : « catégorie » → « famille » et « sous-catégorie » → « catégorie ». Exemples : « Nouvelle famille »,
   « Nom de la famille », « Aucune catégorie » dans une famille vide, « Créer une catégorie dans Catégories »,
   « Transaction refusée : le total de la famille, de la catégorie ou du mois… ».
4. Anglais : « category » → « group » et « subcategory » → « category » (« New group », « Group name »…).
5. Relire chaque texte en contexte : « Suivi par catégorie » devient « Suivi par famille », la colonne
   « Sous-catégories » devient « Catégories ». Lister dans le plan tous les textes avant / après.

**Documents de décision** (modification explicitement demandée par cette spec)

6. `.ai/domain-model.md` : nouveau vocabulaire dans les § 1 à 8 (entités, champs, formules). Au § 2, ajouter :
   « Vocabulaire (décision du 2026-12-15) : la **Famille** (`Family`) est le niveau haut, la **Catégorie**
   (`Category`) le niveau fin. Avant cette date, ces niveaux s'appelaient catégorie et sous-catégorie. » Au § 7, la
   colonne v2 garde les noms de la v2.
7. `.ai/product-vision.md` : § 1 à 11, 14 et 15 au nouveau vocabulaire là où le niveau est désigné. Au § 13, **ne pas
   réécrire les lignes existantes** ; ajouter :
   - « 2026-12-15 | Classement renommé **Famille → Catégorie** (auparavant catégorie → sous-catégorie), dans
     l'interface et dans le code (`Family` / `Category`). Les lignes antérieures de ce tableau gardent l'ancien
     vocabulaire. »
8. `.ai/roadmap.md` : § 6, 7 et ligne « Catégories/sous-catégories » du § 11 au nouveau vocabulaire ; prérequis du § 6
   complétés par TASK-041 et TASK-042. Les § 3 à 5 (lots terminés) ne sont pas réécrits : ajouter en tête du document
   la même note de vocabulaire.
9. `PRD.md`, `ARCHITECTURE.md`, `DESIGN_SYSTEM.md` : uniquement les passages qui désignent un niveau (dont
   `Category.color` → `Family.color`). Ne rien changer d'autre dans `DESIGN_SYSTEM.md`, dont la mise à jour relève de
   TASK-039.

### Fichiers concernés

- `src/app/models/` : `category.ts`, `transactions.ts`, `budget-line.ts`, `budget-summary.ts`, `recurring-rule.ts`,
  `recurring-rule-suppression.ts` (nouveau `family.ts` si cela suit la convention en place)
- `src/app/services/` : `category.ts`, `budget.ts`, `transaction.ts`, `recurring-rule.ts`
- `src/app/mocks/` : `mock-categories.ts`, `mock-transactions.ts`, `mock-recurring-rules.ts`
- `src/app/components/ui/` : `category-card/`, `transaction-form/`, `transaction-list/`, `recurring-rule-manager/`,
  `money-pipe/`
- `src/app/pages/` : `categories/`, `budget-mensuel/`, `transactions/`
- Les `.spec.ts` associés ; `public/i18n/fr.json`, `public/i18n/en.json`
- Les documents des points 6 à 9

### Critères d'acceptation

- C'est fait quand une recherche insensible à la casse de `subcategor` et `sous-catégor` ne trouve plus rien dans
  `src/` et `public/`.
- C'est fait quand aucun identifiant `sub-…` ne reste dans les mocks et les tests, et qu'aucun `cat-…` ne désigne une
  famille.
- C'est fait quand le nombre de tests est le même qu'avant la branche et que **les montants attendus** n'ont pas
  changé ; seuls les noms, identifiants et textes attendus ont été modifiés.
- C'est fait quand Budget Mensuel, Transactions, Catégories et le dialogue des récurrences se comportent comme sur
  `main`, en français et en anglais, sur mobile et desktop, textes exceptés.
- C'est fait quand la création d'une transaction, la saisie d'un prévu et la préparation d'un mois ont été vérifiées à
  la main et se rangent dans la bonne famille et la bonne catégorie.
- C'est fait quand aucun texte plus long ne déborde à 320 et 375px.
- C'est fait quand `npm run lint`, `npm run format:check`, `npx ng test --no-watch`, `npm run build` et
  `git diff --check` passent.

### Hors périmètre pour cette tâche

- Régularité et charges fixes (TASK-042 et suivantes).
- Réorganisation des mocks (« Charges fixes » et « Charges variables » restent des noms de familles d'exemple).
- Corrections du lot 4 : archivage, `name` → `label`, `icon`, `$any`, génération d'identifiant dans le composant.
- Toute modification de style, de calcul, de route ou de spec archivée dans `.ai/tasks/done/`.

### Références

- `.ai/domain-model.md` § 2, § 3, § 7 ; `.ai/product-vision.md` § 9, § 13 ; `.ai/roadmap.md` § 6, § 7
- Document du Projet PM : `claude/decisions-categories-regularite.md`
