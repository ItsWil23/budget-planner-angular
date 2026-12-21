# TASK-042 — Régularité des catégories et reste à dépenser : plan d'implémentation

> **Pour l'agent qui exécute :** utiliser superpowers:executing-plans (tâches dans l'ordre, cases `- [ ]`).
> **Plan validé par le PM** : implémentation sans nouvelle revue du plan.

## Contexte

Décisions du 2026-12-15 : chaque catégorie de dépense porte une régularité, et une charge fixe compte comme engagée
dès le 1er du mois, pour que le reste à dépenser ne laisse plus croire que l'argent du loyer est disponible. La tâche
couvre le modèle, les calculs, les tests et deux documents. **Aucun changement visible.**

**Spec :** `.ai/tasks/active/TASK-042-regularite-domaine.md`
**Branche :** `feat/TASK-042-regularite-domaine` (déjà courante)

## Démarrage

1. Enregistrer ce plan dans `.ai/tasks/active/TASK-042-regularite-domaine-plan.md`.
2. Avant toute modification du code, lancer `npx ng test --no-watch` et noter le **nombre de tests avant**.
3. Enchaîner les tâches 1 à 3.

## Architecture

La règle « absence = `everyday` » vit dans une fonction pure de `models/category.ts`. `BudgetService.monthSummary`
dérive le reste, sans nouvel état : réserve par catégorie, puis sommes vers la famille et le mois.

## Contraintes globales

- Montants en centimes entiers ; valeurs dérivées, jamais stockées.
- `remainingToSpendCents = expensePlannedCents − reservedFixedCents − expenseActualCents`, **dans cet ordre**.
- Réserve de famille = somme des réserves de ses catégories, jamais recalculée depuis les totaux de famille.
- Mois passé : `monthKey < MonthContextService.systemMonthKey`.
- Inchangés : statuts, taux, écarts, `unallocatedCents`, soldes, cascade.
- Aucun template, style ni fichier i18n touché ; aucune dépendance ajoutée.
- Tous les tests nouveaux vont dans `src/app/services/budget.spec.ts`.

## Choix confirmés par le PM

1. **`expenseActualCents`** vient des transactions de `type === 'expense'` du mois (`actualTotalsByMonthKey`).
   Les transactions d'une famille supprimée, ou passée ensuite en revenu, restent donc comptées.
2. **Mois non préparé** : la réserve ne dépend que du prévu, de la régularité et du mois.
3. **Écart `label` / `name`** de `domain-model.md` § 2 : non corrigé ici, il relève du lot 4. On ajoute seulement le
   champ `regularity`.

## Points de vigilance (au-delà des points 9 à 11)

| Entrée | Attendu | Épinglé en |
|---|---|---|
| Famille passée de dépense à revenu puis revenue | valeur conservée, sans effet puis de nouveau effective | T2 |
| Famille supprimée après saisie | dépense toujours dans `expenseActualCents` | T2 |
| Catégorie fixe renommée | reste fixe | T2 |
| Paiement d'une charge supprimé | la réserve revient | T2 |
| Navigation courant → passé → courant | réserve 0 puis de nouveau calculée | T2 |

Limite connue, hors périmètre : `systemMonthKey` est figé au démarrage ; une application laissée ouverte au
changement de mois garde l'ancien mois système.

## Contrôle du mois système dans les tests

`MonthContextService` lit `new Date()` une seule fois, à sa construction. Le `beforeEach` existant de
`describe('Budget Service')` l'injecte avant tout `beforeEach` imbriqué : figer la date dans un sous-bloc serait trop
tard. Les nouveaux tests vont donc dans un **second `describe` de premier niveau** du même fichier, qui fige la date
**avant** la première injection. Les tests existants ne changent pas.

```ts
describe('Budget Service — régularité et reste à dépenser', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date(2027, 2, 15)); // mois système : '2027-03'
    // puis seulement TestBed.inject(...)
  });
  afterEach(() => vi.useRealTimers());
});
```

- Courant `'2027-03'`, passé `'2027-02'`, futur `'2027-04'`. Aucun mock de transaction n'existe en 2027, donc les
  réels du jeu de cas sont exacts.
- Premier test du bloc : `expect(monthContext.systemMonthKey).toBe('2027-03')`, preuve que la date est bien contrôlée.
- TestBed est réinitialisé entre les tests : chacun a un service neuf.

---

## Tâche 1 — Modèle, mocks et calculs, avec le jeu de cas du point 9

**Fichiers :** `models/category.ts`, `models/budget-summary.ts`, `services/budget.ts`, `services/budget.spec.ts`,
`mocks/mock-categories.ts`.

**Interfaces produites :**

```ts
// models/category.ts
export type CategoryRegularity = 'fixed' | 'everyday' | 'occasional';
// Category : regularity?: CategoryRegularity;
export function getCategoryRegularity(category: Category): CategoryRegularity; // absent → 'everyday'

// models/budget-summary.ts
// BudgetCategorySummary : reservedFixedCents: number; isFixed: boolean;
// BudgetFamilySummary   : reservedFixedCents, nonFixedPlannedCents, nonFixedActualCents: number; isFullyFixed: boolean;
// BudgetMonthSummary    : expenseActualCents, reservedFixedCents, remainingToSpendCents: number;
```

Dans `monthSummary` :

- `isFixed` = famille `expense` et `getCategoryRegularity(category) === 'fixed'` ;
- réserve de catégorie = `max(prévu − réel, 0)` si `isFixed` et `monthKey >= systemMonthKey`, sinon `0` ;
- réserve de famille et de mois = `sumBy` (existant) des niveaux inférieurs ;
- `nonFixed*` = total de la famille − somme des catégories `isFixed` ;
- `isFullyFixed` = famille `expense`, au moins une catégorie, toutes `isFixed` ;
- `expenseActualCents` = `actualTotalsByMonthKey().get(monthKey)?.expenseCents ?? 0`.

Mocks : `cat-2`, `cat-3`, `cat-4` → `fixed` ; `cat-5`, `cat-6` → `everyday`.

- [ ] **1.1 Écrire les tests (ils échouent)**

Préparation du jeu de cas : `openMonth(mois)`, ajout de `cat-netflix` (`fam-2`, `fixed`) et `cat-sorties` (`fam-3`,
`everyday`), puis prévus `cat-2` 75000, `cat-4` 8000, `cat-netflix` 1500, `cat-5` 40000, `cat-sorties` 15500.
Total dépenses prévues : 140000. Transactions ajoutées par `TransactionService.add`, datées dans le mois testé.

`it.each` des huit cas, assertions sur `expensePlannedCents` (140000), `expenseActualCents`, `reservedFixedCents`,
`remainingToSpendCents` :

| # | Cas | Mois | Réel | Réservé | Reste |
|---|---|---|---|---|---|
| 1 | Rien de saisi | courant | 0 | 84500 | 55500 |
| 2 | Loyer 750 | courant | 75000 | 9500 | 55500 |
| 3 | Loyer 750, Courses 200 | courant | 95000 | 9500 | 35500 |
| 4 | Loyer 750, Élec. 95, Netflix 15, Courses 380, Sorties 120 | courant | 136000 | 0 | 4000 |
| 5 | Idem, Élec. 60 | courant | 132500 | 2000 | 5500 |
| 6 | Idem, Élec. 60 | passé | 132500 | 0 | 7500 |
| 7 | Idem Élec. 95, Netflix jamais saisi | courant | 134500 | 1500 | 4000 |
| 8 | Idem Élec. 95, Netflix jamais saisi | passé | 134500 | 0 | 5500 |

Plus un test des mocks : `isFixed` vrai pour `cat-2`, `cat-3`, `cat-4`, faux pour `cat-5`, `cat-6`.

- [ ] **1.2** `npx ng test --no-watch > .tmp-test.log` : échec (champs inconnus).
- [ ] **1.3** Implémenter les interfaces ci-dessus.
- [ ] **1.4** Mettre à jour le seul test existant à égalité stricte (`fam-4`, « garde toutes les familles… ») : ajouter
  `reservedFixedCents: 0`, `nonFixedPlannedCents: 0`, `nonFixedActualCents: 0`, `isFullyFixed: false`. Aucun montant
  existant ne change.
- [ ] **1.5** Tests verts, puis `npm run format`, `git diff`, commit
  `feat: add category regularity and reserved fixed charges`, push.

## Tâche 2 — Cas des points 10 et 11

**Fichier :** `services/budget.spec.ts` (correction dans `budget.ts` seulement si un test échoue). Ces tests viennent
après le code de la tâche 1 : ils le vérifient, on ne les attend pas en échec.

Montants en centimes. Mois courant sauf mention.

- [ ] **2.1 Point 10**

| Cas | Entrées | Assertions |
|---|---|---|
| Mois futur | Loyer prévu 75000, `'2027-04'` | réserve 75000 |
| Charge en plusieurs transactions | prévu 75000 ; 30000 + 20000, puis +40000 | réserve 25000, puis 0 (jamais négative) |
| Fixe sans prévu, sans réel | — | `isFixed`, réserve 0 |
| Fixe sans prévu, avec réel | réel 5000 | réserve 0, réel 5000, reste −5000 |
| Mois non préparé | ni `openMonth` ni prévu ; réel Loyer 5000 | réserve 0, reste −5000 |
| Régularité absente | catégorie sans `regularity`, prévu 10000 | `isFixed` faux, réserve 0, part non fixe 10000 |
| `fixed` en `income` | `cat` fixe dans `fam-1`, prévu 10000 | `isFixed` faux, réserve 0, non fixe 10000, `isFullyFixed` faux, `remainingToSpendCents` 0 |
| `fixed` en `saving` | `cat` fixe dans `fam-4`, prévu 10000 | mêmes assertions |
| Dépassée + non payée, même famille | Loyer prévu 75000 non payé ; Élec. prévu 8000, réel 9000 | réserve famille 75000 (pas 74000) |
| Reste négatif | Loyer prévu 75000 non payé ; Courses prévu 10000, réel 30000 | prévu 85000, réserve 75000, réel 30000, reste −20000 |
| Proche du maximum, ordre du calcul | `M = Number.MAX_SAFE_INTEGER` ; Loyer prévu `M` non payé ; Courses réel `M − 1` sans prévu | réserve `M`, reste exactement `−(M − 1)` (échoue avec `prévu − (réserve + réel)`) |
| Proche du maximum, paiement partiel | Loyer prévu `M`, réel 1 | réserve `M − 1`, reste 0 |

Les deux cas proches du maximum passent par `setPlannedAmount` sans `openMonth` (la règle de loyer des mocks
s'ajouterait sinon). Si un précontrôle refuse un montant, **ne pas modifier le code pour le faire accepter** :
prendre la plus grande valeur acceptée qui fait encore échouer `prévu − (réserve + réel)`, et le signaler dans le
compte rendu.

- [ ] **2.2 Point 11**

| Cas | Entrées | Assertions |
|---|---|---|
| Famille mixte | famille dépense neuve : fixe prévu 50000 réel 45000, courante prévu 20000 réel 12000 | prévu 70000, réel 57000, non fixe 20000 / 12000, réserve 5000, `isFullyFixed` faux |
| Entièrement fixe | `fam-2` des mocks, prévus et réels saisis | non fixe 0 / 0, `isFullyFixed` vrai |
| Sans catégorie (dépense) | famille dépense neuve vide ; et `fam-4` | `isFullyFixed` faux, réserve 0 |
| `income`, `saving` | `fam-1` et `fam-4` avec catégorie `fixed` | `isFullyFixed` faux, réserve 0 |
| Logement | famille neuve : Loyer fixe 75000 non payé, Élec. fixe 8000 payée 13000 | prévu 83000, réel 13000, réservé 75000, engagé 88000, soit prévu + 5000 |
| Catégorie supprimée | catégorie fixe avec prévu et réel, puis `deleteCategory` | montants comptés dans `nonFixedPlannedCents` / `nonFixedActualCents` et dans `expenseActualCents` |

- [ ] **2.3 Points de vigilance**

| Cas | Entrées | Assertions |
|---|---|---|
| Changement de type | `updateFamily` de `fam-2` en `income`, puis retour en `expense` | `regularity` toujours `'fixed'` ; `isFixed` faux puis vrai |
| Famille supprimée | réel 5000 dans `fam-3`, puis `deleteFamily` | `expenseActualCents` 5000 |
| Renommage | `updateCategory('cat-2', …)` | `isFixed` vrai |
| Paiement supprimé | Loyer prévu 75000, payé, puis `remove` | réserve 0 puis 75000 |
| Navigation | `setMonth` courant → `'2027-02'` → courant, prévu dans les deux mois | 75000, 0, 75000 |

- [ ] **2.4** Tests verts, `npm run format`, `git diff`, commit `test: cover reserved fixed charges edge cases`, push.

## Tâche 3 — Documents de décision (point 12 et 13)

**Fichiers :** `.ai/domain-model.md`, `.ai/product-vision.md`.

- [ ] **3.1** `domain-model.md` § 2 : ajouter `type CategoryRegularity` et `regularity?` à l'interface ; absence =
  `everyday` ; effet seulement pour une famille `expense`, valeur conservée si le type change ; sert aux calculs, jamais
  au rangement ; indépendante des `RecurringRule` (une récurrence pré-remplit le prévu, elle ne rend pas une catégorie
  fixe).
- [ ] **3.2** § 3 : remplacer la ligne `resteADepenser = …` par le bloc exact du point 12 de la spec, puis ajouter
  après le bloc ses deux phrases (« Engagé… » et « Dans le mois courant… »), mot pour mot.
- [ ] **3.3** `product-vision.md` § 13 : ajouter à la fin du tableau les trois lignes datées 2026-12-15 du point 13,
  mot pour mot.
- [ ] **3.4** Relire `git diff` ; commit `docs: record category regularity decisions` (avec la spec et ce plan, encore
  non suivis), push. Trois commits au total.

## Vérification finale

Une commande par appel, sortie longue dans un journal `.tmp-*.log` :

1. `npm run lint`
2. `npm run format:check`
3. `npx ng test --no-watch`
4. `npm run build`
5. `git diff --check`
6. `git status`, puis `git diff main...HEAD --stat` : seuls les fichiers de la spec, la spec et ce plan.

Identité visuelle avec `main` : le diff ne contient aucun `.html`, `.scss` ni `public/i18n/`, et le seul changement
de mock est un champ qu'aucun template ne lit. La revue d'usage reste à l'utilisateur.

## Compte rendu attendu

- nombre de tests avant et après ;
- sortie des cinq vérifications (points 1 à 5) ;
- `git diff main...HEAD --stat` ;
- écarts avec la spec ou le plan, et valeurs retenues pour les cas proches du maximum.

**Ni clôture ni PR** avant la validation explicite de l'utilisateur.

## Pour la description de la PR (à la clôture)

Limite connue, hors périmètre : `systemMonthKey` est figé au démarrage de l'application ; laissée ouverte au
changement de mois, elle garde l'ancien mois système, donc l'ancienne réserve.
