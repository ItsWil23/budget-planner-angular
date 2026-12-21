## Tâche : TASK-042 — régularité des catégories et reste à dépenser (domaine et calculs)

Lot : 3 (prérequis de l'en-tête du Dashboard)
Plan : requis — à transmettre au PM avant toute implémentation.
Branche : `feat/TASK-042-regularite-domaine`, créée depuis `main` **après la fusion de TASK-041**.

Vocabulaire : « Réservé aux charges fixes », jamais « à venir ». Une charge payée moins cher que prévu garde son écart
réservé alors qu'elle n'est plus à venir.

### Suivi de livraison — 2026-12-21

- Commits : `6ad6db3` (modèle, mocks, calculs et jeu de cas du point 9), `22e7b47` (cas des points 10 et 11), `34eaa6f`
  (documents de décision, spec et plan), `0c47972` (notes demandées après revue PM), puis le commit d'archivage
  `docs: archive TASK-042 spec`.
- Revue PM du plan : validé, avec trois choix confirmés (`expenseActualCents` vient des transactions de type `expense`
  du mois ; sur un mois non préparé, la réserve ne dépend que du prévu, de la régularité et du mois ; l'écart
  `label` / `name` de `domain-model.md` § 2 relève du lot 4) et deux précisions (cas proches du maximum sans modifier le
  code pour faire accepter un montant ; mois système figé à signaler dans la PR).
- Revue PM de la branche : code et tests validés. Correction apportée par `0c47972` : commentaire « ce qu'il me reste
  dans mon budget » ; exclut l'épargne rétabli dans `domain-model.md` § 3, et lignes de prévu orphelines notées dans
  `roadmap.md` § 7.
- Validation : « revue faite et validée » par l'utilisateur le 2026-12-21. Le détail de sa revue d'usage n'a pas été
  communiqué.
- Écarts avec la spec ou le plan :
  - Commit `0c47972` non prévu par le plan ; il touche `roadmap.md` § 7, hors des fichiers listés par la spec (demandé
    par le PM).
  - Test existant de `fam-4` (égalité stricte) complété des quatre nouveaux champs, sans changement de montant.
  - Les transactions des nouveaux tests passent d'abord par `assertTransactionAddable`, comme dans l'application.
  - Cas proches du maximum : aucun montant refusé, les valeurs du plan sont conservées.
- Limites connues :
  - Lignes orphelines : supprimer une catégorie laisse ses lignes de prévu comptées dans la famille. Sur une catégorie
    fixe non soldée, la réserve disparaît et le reste à dépenser augmente à tort ; la famille peut alors être
    `isFullyFixed` avec une part non fixe différente de zéro. À corriger au lot 4.
  - `systemMonthKey` est figé au démarrage : une application restée ouverte au changement de mois garde l'ancien mois
    système. À traiter avec l'en-tête ou au lot 7 (noté par le PM dans `claude/decisions-categories-regularite.md`, hors
    dépôt).
- Vérifications faites sur `34eaa6f` : `npm run lint` réussi ; `npm run format:check` réussi ; `npx ng test --no-watch` :
  779 tests sur 779 (40 fichiers), contre 747 avant la branche ; `npm run build` réussi, avec 6 avertissements de budget
  de taille (bundle initial et cinq SCSS), non comparés à `main` ; `git diff --check` réussi. Après `0c47972`
  (documents seuls) : `npm run format:check` et `git diff --check` réussis ; lint, tests et build non relancés.
- Contrôle des tests : deux formules faussées temporairement (ordre de soustraction, réserve de famille) ont fait
  échouer 8 tests ; fichier restauré.
- Identité visuelle avec `main` : aucun template, style ni fichier i18n modifié ; l'application n'a pas été comparée à
  l'écran par l'IA dev.
- Vérifications faites à la clôture : branche `feat/TASK-042-regularite-domaine`, arbre propre, `npm run format:check`
  réussi, `git diff --check main...HEAD` réussi. Les tests n'ont pas été relancés à la clôture.
- Dépendances : aucune nouvelle dépendance npm, `package.json` et le lockfile non modifiés ; `npm audit` non lancé.
- CI : pas encore exécutée au moment de l'archivage (la PR est créée ensuite).
- Revue de branche par un agent indépendant : non faite ; relecture par l'IA dev et revue PM seulement.

### Contexte

Décisions du 2026-12-15 : chaque catégorie de dépense porte une **régularité**, et une charge fixe compte comme
engagée dès le 1er du mois. Le reste à dépenser ne laisse donc plus croire que l'argent du loyer est disponible tant
que le loyer n'est pas saisi. Cette tâche couvre le modèle, les calculs, les tests et les documents. **Aucun
changement visible.** Le vocabulaire est celui de TASK-041 (Famille → Catégorie).

### Ce qu'il faut faire

**Modèle**

1. `type CategoryRegularity = 'fixed' | 'everyday' | 'occasional'` et champ facultatif
   `regularity?: CategoryRegularity` sur `Category`. Les valeurs techniques sont indépendantes des libellés, qui ne
   sont pas tous arrêtés.
2. Absence de valeur = `everyday`. Cette règle vit à un seul endroit (fonction pure).
3. La régularité n'a d'effet que si la famille est de type `expense`. Pour `income` et `saving`, elle est ignorée. Si
   le type d'une famille change, la valeur stockée est conservée.
4. Mocks : Loyer, Internet, Électricité en `fixed` ; Courses, Carburant en `everyday`.

**Calculs (`BudgetService`, dérivés, jamais stockés)**

5. Par catégorie de dépense : `reservedFixedCents` = `max(prévu − réel, 0)` si la catégorie est `fixed` **et** si le
   mois n'est pas passé ; sinon `0`. Un mois est passé si son `monthKey` est strictement inférieur à
   `MonthContextService.systemMonthKey`.
6. Par famille de dépense : somme des `reservedFixedCents` de ses catégories. **Jamais** recalculé depuis les totaux
   de la famille : le dépassement d'une charge masquerait la réserve d'une autre.
7. `BudgetMonthSummary` gagne :
   - `expenseActualCents` : dépenses réelles du mois ;
   - `reservedFixedCents` : somme réservée aux charges fixes du mois ;
   - `remainingToSpendCents` = `expensePlannedCents − reservedFixedCents − expenseActualCents`, calculé **dans cet
     ordre** : le résultat intermédiaire reste entre 0 et le prévu, donc exact. Il peut être négatif.

   `BudgetCategorySummary` gagne :
   - `reservedFixedCents` (point 5 ; `0` hors dépenses) ;
   - `isFixed` : vrai si la régularité effective est `fixed` **et** si la famille est de type `expense`.

   `BudgetFamilySummary` gagne :
   - `reservedFixedCents` (point 6 ; `0` hors dépenses) ;
   - `nonFixedPlannedCents` et `nonFixedActualCents` : total de la famille moins la part de ses catégories fixes. Une
     transaction dont la catégorie a été supprimée reste ainsi comptée ;
   - `isFullyFixed` : vrai si toutes ses catégories sont fixes ; faux pour une famille sans catégorie ou d'un autre type
     que `expense`.

   Ces valeurs sont dérivées, jamais stockées. Elles servent aux règles du Dashboard (décisions du 2026-12-17) ; le
   dérapage (réel + réservé > prévu) reste un calcul d'affichage fait par les widgets.
8. Inchangés : statuts `under` / `on-track` / `over`, taux et écarts (toujours prévu contre réel), `unallocatedCents`,
   soldes d'ouverture et de clôture, cascade. La réserve ne touche **pas** au disponible réel.

**Tests**

9. Reprendre ce jeu de cas, prévu total 1 400 € : Loyer 750, Électricité 80, Netflix 15 (`fixed`) ; Courses 400,
   Sorties 155 (`everyday`).

| Cas (mois courant, sauf mention) | Réel | Réservé aux charges fixes | Reste |
|---|---|---|---|
| Rien de saisi | 0 | 845 | 555 |
| Loyer 750 | 750 | 95 | 555 |
| Loyer 750, Courses 200 | 950 | 95 | 355 |
| Loyer 750, Électricité 95, Netflix 15, Courses 380, Sorties 120 | 1 360 | 0 | 40 |
| Idem avec Électricité 60 | 1 325 | 20 | 55 |
| Idem avec Électricité 60, **mois passé** | 1 325 | 0 | 75 |
| Idem avec Électricité 95, Netflix jamais saisi | 1 345 | 15 | 40 |
| Idem avec Électricité 95, Netflix jamais saisi, **mois passé** | 1 345 | 0 | 55 |

10. Autres cas : mois futur (traité comme le mois courant) ; charge fixe en plusieurs transactions ; charge fixe sans
    prévu, avec et sans réel ; mois non préparé (réserve = 0) ; régularité absente ; régularité `fixed` dans une
    famille `income` ou `saving` (sans effet) ; dans une même famille, une charge dépassée et une autre non payée (les
    deux ne se compensent pas) ; reste négatif ; montants proches de `Number.MAX_SAFE_INTEGER`.
11. Cas des familles :
    - famille mixte : la part non fixe est calculée sans la part fixe ; `isFullyFixed` faux ;
    - famille entièrement fixe : part non fixe à `0` en prévu et en réel ; `isFullyFixed` vrai ;
    - famille sans catégorie, famille `income` ou `saving` : `isFullyFixed` faux, réserve à `0` ;
    - famille Logement, loyer 750 € fixe non payé et électricité 80 € fixe payée 130 € : prévu 830, réel 130, réservé
      750, donc engagé (réel + réservé) 880, au-dessus du prévu de 50 €.

**Documents de décision** (modification explicitement demandée par cette spec)

12. `.ai/domain-model.md` :
    - § 2 : ajouter `CategoryRegularity` et le champ, avec les points 2 et 3 ; préciser que la régularité sert aux
      calculs, jamais au rangement, et qu'elle est indépendante des `RecurringRule` (une récurrence pré-remplit le
      prévu ; elle ne rend pas une catégorie fixe) ;
    - § 3 : remplacer la formule de `resteADepenser` par :

      ```
      reserveChargesFixes(m) = Σ max(prévu − réel, 0) sur les catégories fixes des familles de dépense ; 0 si m est passé
      resteADepenser         = depensesPrevues − depensesReelles − reserveChargesFixes
      ```

      et ajouter : « **Engagé** d'une catégorie, d'une famille ou d'un mois = réel + réservé aux charges fixes. » et
      « Dans le mois courant, une charge fixe payée moins cher que prévu garde son économie réservée
      jusqu'à la fin du mois. »
13. `.ai/product-vision.md` § 13, ajouter trois lignes datées 2026-12-15 :
    - « Régularité portée par la catégorie (Fixe / Courante variable ou Au quotidien, à départager par un test /
      Ponctuelle), dépenses uniquement en v3 ; elle sert aux calculs, jamais au rangement » ;
    - « Charge fixe engagée dès le 1er : reste à dépenser = prévu − réel − réservé aux charges fixes ; mois passé :
      prévu − réel » ;
    - « Statut « Réglée » d'une charge fixe : simple indication, sans effet sur les calculs ».

### Fichiers concernés

- `src/app/models/category.ts`, `src/app/models/budget-summary.ts`
- `src/app/services/budget.ts` et `budget.spec.ts`
- `src/app/mocks/mock-categories.ts`
- `.ai/domain-model.md`, `.ai/product-vision.md`

### Critères d'acceptation

- C'est fait quand les huit cas du point 9 et les cas des points 10 et 11 sont couverts par des tests exacts au centime.
- C'est fait quand le mois système est contrôlé dans les tests, sans dépendre de la date d'exécution.
- C'est fait quand l'application est visuellement identique à `main`.
- C'est fait quand les tests existants passent sans changement de montant attendu.
- C'est fait quand `domain-model.md` ne contient plus l'ancienne formule du reste à dépenser.
- C'est fait quand `npm run lint`, `npm run format:check`, `npx ng test --no-watch`, `npm run build` et
  `git diff --check` passent.

### Hors périmètre pour cette tâche

- Tout affichage ou réglage de la régularité, et les textes associés.
- Statut « Réglée » et liste des charges fixes.
- En-tête et widgets du Dashboard, y compris le calcul du dérapage, du statut et du tri.
- Date attendue, « En retard ? », fréquences non mensuelles, montant par jour.
- Régularité des revenus et de l'épargne ; toute modification des `RecurringRule`.

### Références

- `.ai/domain-model.md` § 2, § 3, § 4 ; `.ai/product-vision.md` § 13
- Documents du Projet PM : `claude/decisions-categories-regularite.md`, `claude/revue-dashboard-lot-3.md` § 9
