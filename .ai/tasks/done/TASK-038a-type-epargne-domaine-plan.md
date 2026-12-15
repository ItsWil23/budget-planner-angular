# TASK-038a : plan d'implémentation du type de catégorie `saving` (domaine et calculs)

Spec : `TASK-038a-type-epargne-domaine.md`. Branche : `feat/TASK-038a-type-epargne-domaine`. État de départ : `main`
propre, 711 tests existants (à re-mesurer avant la première modification).

Après approbation du plan, ce fichier est copié tel quel dans
`.ai/tasks/active/TASK-038a-type-epargne-domaine-plan.md`, commité, poussé, puis **transmis au PM : aucune
implémentation avant son feu vert** (exigence de la spec, `AGENTS.md` § Plans et plugins).

## 1. Contexte

`CategoryType` passe de deux à trois valeurs (`income | expense | saving`). L'épargne sort des dépenses : elle ne
compte plus dans `expensePlannedCents`, est soustraite du non alloué, de la clôture budgétée et de la clôture réelle,
et le futur « reste à dépenser » l'exclura. Aucun mock n'utilise `saving` (bascule en TASK-038b) : l'application doit
rester visuellement identique à `main`.

## 2. Constat sur le code existant

`Transaction.type` est déjà un `CategoryType` dérivé de la catégorie (`resolveTransactionType`,
`services/transaction.ts:50`) : élargir `CategoryType` suffit à ce que `TransactionService` dérive `saving` sans autre
changement de logique (seuls un commentaire et un test sont à ajouter).

### Points qui branchent sur le type (inventaire complet, hors `.spec.ts`)

| # | Fichier:ligne | Aujourd'hui | Traitement dans 038a |
|---|---|---|---|
| 1 | `services/budget.ts:202` `netByMonthKey` | `type === 'income' ? +c : -c` (le reste = dépense) | `switch` exhaustif : income `+`, expense et saving `−` |
| 2 | `services/budget.ts:229` `actualTotalsByMonthKey` | `if income … else expense` (range `saving` en dépense) | `switch` exhaustif, 3 cumuls |
| 3 | `services/budget.ts:313` et `:317` | `filter(=== 'income')`, `filter(=== 'expense')` | totaux prévus par type via `Record<CategoryType, number>` (clé manquante = erreur de compilation) |
| 4 | `services/budget.ts:99` `assertPlannedTotalsSafe` | égalité de type, générique | aucun changement de logique ; commentaires de doc mis à jour |
| 5 | `services/budget.ts:636` (`typeTotal` du précontrôle) | égalité de type, générique | aucun changement : l'épargne a son propre total, distinct des dépenses |
| 6 | `services/budget.ts:149` `budgetedClosingCents` + 2 appels (`:331`, `:779`) | 3 paramètres | 4e paramètre `savingPlannedCents`, BigInt, `null` hors plage |
| 7 | `components/ui/money-pipe/money-pipe.ts:31-33` | income `+`, expense `−`, autre = montant brut | `switch` exhaustif ; `saving` garde le comportement actuel du repli (brut) — le signe `−` est le point 3 de TASK-038b |
| 8 | `pages/budget-mensuel/budget-mensuel.ts:192` `toneOf` | `if (type !== 'income') return status` (range tout le reste avec les dépenses) | `switch` exhaustif : income inversé ; expense et saving inchangés (l'inversion de l'épargne = TASK-038b) |
| 9 | `pages/budget-mensuel/budget-mensuel.ts:350` `cardSign` | seul `income` est signé | inchangé (ne branche que sur `income`, le type de retour reste compilable) |
| 10 | `components/ui/category-card/category-card.html:36-38` | `type === 'income' ? … : …` | **non modifié** (template, non vérifiable par le compilateur) ; `saving` s'afficherait comme dépense. Listé pour TASK-038b |
| 11 | `components/ui/category-card/category-card.html:15` + `.ts:41,50` | sélecteur de type, valeur en `string` | **non modifié** ; l'option `saving` est TASK-038b |
| 12 | `components/ui/transaction-list/transaction-list.html:62-65` | classes `amount-income` / `amount-expense` | **non modifié** ; `saving` n'aurait aucune classe. Listé pour TASK-038b |
| 13 | `pages/categories/categories.ts:49` | `payload.type as 'income' \| 'expense'` | voir décision D2 |
| 14 | `models/transactions.ts:11`, `models/budget-summary.ts:7,17`, `services/category.ts:17` | simple propagation de `CategoryType` | aucun changement |

### Règle transverse « jamais de nom de catégorie » (point 10 de la spec)

Recherche de comparaisons sur `.name`, `toLowerCase()`, `includes('…')` dans le code hors tests : **aucune
occurrence**. Le nom « Epargne » n'apparaît que comme donnée de mock (`mocks/mock-categories.ts:7`, commentaire `:23`)
et dans des libellés de tests. Rien à signaler dans la PR, hormis ce constat.

## 3. Modifications

### 3.1 Modèle

- `models/category.ts` : `export type CategoryType = 'income' | 'expense' | 'saving';`
- `models/budget-summary.ts` : `BudgetMonthSummary.savingPlannedCents: number` (après `expensePlannedCents`).
  `expensePlannedCents` ne compte plus que les catégories `expense` (commentaire de doc à ajouter).

### 3.2 `services/budget.ts`

- Fonction locale `assertNever(value: never): never` (aucun nouveau fichier ni dossier).
- `MonthlyActualTotals` : `incomeCents`, `expenseCents`, `savingCents`. `actualTotalsByMonthKey` : `switch` avec
  `default: assertNever(transaction.type)`.
- `netCents(totals)` : `income − expense − saving`.
- `netByMonthKey` (BigInt, précontrôle) : `switch` exhaustif, épargne soustraite. `computeMonthBalances`, la cascade
  et `assertTransactionMutationSafe` n'ont rien d'autre à changer.
- `monthSummary` : totaux prévus par type via `Record<CategoryType, number>` initialisé à trois clés ;
  `unallocatedCents = income − expense − saving` ; `savingPlannedCents` ajouté au résultat.
- `budgetedClosingCents(opening, income, expense, saving)` : `BigInt(opening) + BigInt(income) − BigInt(expense) −
  BigInt(saving)`, `null` si hors plage sûre. Appels mis à jour : `monthSummary` et
  `previewBudgetedClosingBalanceCents` (brouillon de l'équation).
- Commentaires de doc des garde-fous (`PlannedAggregateOverflowError`, `assertPlannedTotalsSafe`,
  `assertTransactionMutationSafe`) : « revenus, dépenses ou épargne ».
- Le statut `under / on-track / over` (`buildFigures`, `budget-status`) n'est **pas touché** (point 8).

### 3.3 `services/transaction.ts`

Commentaire de `resolveTransactionType` : « revenu, dépense ou épargne ». Aucune autre modification.

### 3.4 Typage seulement, sans effet visible

- `money-pipe.ts` : `signedCents` en `switch` exhaustif (point 7 du tableau). `undefined` (pas de type) garde le montant brut.
- `budget-mensuel.ts` : `toneOf` en `switch` exhaustif (point 8). Aucun changement de rendu pour income et expense.

### 3.5 Documents de décision (modification demandée par la spec)

Reprise mot pour mot des textes de la spec, points 12 à 14 :

- `.ai/domain-model.md` : § 2 (`CategoryType` à trois valeurs ; phrase sur l'épargne remplacée ; règle « aucun calcul
  ni affichage ne dépend du nom ») ; § 3 (`epargnePrevue`, `epargneReelle`, `montantNonAlloue`, `soldeClotureReel`,
  `soldeCloturePrevu` ; `resteADepenser` exclut l'épargne ; statut d'une ligne d'épargne) ; § 7 (ligne
  `transactions.type`). Contrôle final : plus aucune phrase disant que l'épargne est une dépense (aujourd'hui lignes
  53 et 276).
- `.ai/product-vision.md` : § 13, trois lignes datées 2026-12-07 ; § 15, retrait de la question « Gestion de
  l'épargne » (ligne 337).
- `.ai/roadmap.md` : § 6 remplacé par le bloc de la spec (contrainte sur les widgets autonomes conservée) ; § 13
  « Prettier à venir (TASK-035) » → « Prettier en place (TASK-035) ».

## 4. Tests (TDD : écrits d'abord, vus en échec, puis implémentation)

Les tests ajoutent une catégorie `saving` et une sous-catégorie via `CategoryService.addCategory` /
`addSubcategory` : aucun mock modifié.

`services/transaction.spec.ts`
- `add()` dans une catégorie `saving` → `type === 'saving'` ; idem pour `update()` d'une dépense vers l'épargne.

`services/budget.spec.ts` (nouveau `describe` « type saving »)
1. L'épargne prévue n'entre pas dans `expensePlannedCents`, alimente `savingPlannedCents` et réduit `unallocatedCents`.
2. L'épargne prévue réduit `budgetedClosingBalanceCents` ; idem `previewBudgetedClosingBalanceCents`.
3. Une transaction `saving` réduit la clôture réelle et se propage au mois suivant non surchargé ; un mois suivant
   surchargé reste fixe.
4. Précontrôle : `assertTransactionAddable`, `assertTransactionUpdatable`, `assertTransactionRemovable` acceptent une
   transaction `saving` et calculent la cascade avec l'épargne soustraite (cas limites autour de
   `Number.MAX_SAFE_INTEGER`, y compris : l'épargne a son total de type propre, donc une dépense à la limite
   n'empêche pas d'ajouter 1 centime d'épargne).
5. Mois mêlant revenus, dépenses et épargne : prévus, réels par catégorie, non alloué, clôtures prévue et réelle,
   exacts au centime.
6. Non-régression : sans catégorie `saving`, `savingPlannedCents` vaut 0 et les valeurs existantes ne changent pas
   (les 711 tests existants).

Le typage exhaustif est vérifié par la compilation (`npm run build`, `ng test`).

## 5. Décisions du PM (plan validé)

Plan validé par le PM, avec les réponses ci-dessous. Les paragraphes gardent le texte soumis ; la ligne « **Décision** »
fait foi.

- **D1 — `MoneyPipe` et `saving`.** Défaut proposé : `case 'saving'` explicite qui garde le comportement actuel du
  repli (montant brut), le signe `−` étant dans TASK-038b (point 3). Alternative : signer `−` dès 038a. Je retiens le
  défaut, car la spec classe le signe hors périmètre. **Décision : défaut retenu** (cas `saving` explicite, montant
  brut ; signe en 038b).
- **D2 — `categories.ts:49`.** Le cast `as 'income' | 'expense'` compile toujours. Défaut proposé : le laisser (la
  spec ne demande du typage que si la compilation l'exige) et le lister pour 038b, qui ouvre le sélecteur. Alternative
  : le remplacer par `as CategoryType`. **Décision : défaut retenu.** Le forçage de type de `categories.ts:49` reste
  dans la liste des points de TASK-038b et est mentionné dans la description de la PR.
- **D3 — équation du Budget Mensuel.** Dès qu'une épargne prévue existe, `budget-equation` affiche
  `ouverture + revenus − dépenses = clôture` alors que la clôture soustrait aussi l'épargne : l'équation ne tombe pas
  juste. Sans effet aujourd'hui (aucun mock en `saving`) ; corrigé par le terme « épargne » de TASK-038b (point 7).
  À garder en tête si 038a était livré seul. **Décision : noté.** Mentionné dans la description de la PR : 038a ne
  doit pas être livrée seule.
- **D4 — dates de mise à jour.** Les en-têtes « Dernière mise à jour » des trois documents ne sont pas dans la spec.
  Défaut : les passer à la date du jour. **Décision : oui**, dates de mise à jour à la date du jour.
- **D5 — débordement du non alloué.** `unallocatedCents` reste une soustraction de nombres (comme aujourd'hui) : la
  spec impose BigInt seulement pour la clôture budgétée. Aucun changement proposé. **Décision : aucun changement de
  calcul**, mais un commentaire sur `unallocatedCents` indique que la soustraction à trois termes n'est pas bornée en
  BigInt et que la limite théorique est hors de tout usage réel.

## 6. Commits

1. `docs: add TASK-038a implementation plan` (le plan, `.ai/tasks/active/`), poussé, avant toute autre modification.
2. `feat: add saving category type to domain and calculations (TASK-038a)` : modèle, services, typage, tests.
3. `docs: record saving category type decisions (TASK-038a)` : les trois documents `.ai/`.

Avant chaque commit : `npm run format`. Pas de clôture, d'archivage ni de PR sans validation explicite de l'humain.
Titre de PR prévu : `feat: add saving category type to domain and calculations (TASK-038a)`, description en anglais,
mentionnant l'absence de nouvelle dépendance et le constat sur les noms de catégories.

## 7. Vérification

1. Avant : `npx ng test --no-watch` (journal `.tmp-*.log`) pour confirmer la base de 711 tests.
2. Après : `npm run lint`, `npm run format:check`, `npx ng test --no-watch`, `npm run build`, `git diff --check`,
   `git status` (une commande par appel, sortie dans un journal non versionné).
3. Identique à `main` : `git diff main --stat` ne doit montrer **aucun** fichier de `src/app/mocks/`, de template
   `.html` ni de `.scss` ; la seule différence de comportement testable est celle de la catégorie `saving` ajoutée
   dans les tests.
4. Contrôle des documents : recherche de « dépense » à côté de « épargne » dans `.ai/domain-model.md` (aucune phrase
   restante), puis relecture du `git diff` réel des trois documents (règle `CLAUDE.md`).
5. Aucun serveur de développement n'est nécessaire ni lancé.

## 8. Hors périmètre (rappelé)

Option `saving` du formulaire de catégorie, badge, signe, couleurs, ton des barres, terme de l'équation, bascule du
mock « Epargne », `DESIGN_SYSTEM.md`, calcul du « reste à dépenser », type `loan`/`credit`, retrait d'épargne.
