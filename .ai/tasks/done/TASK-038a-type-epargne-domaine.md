## Tâche : TASK-038a — type de catégorie `saving` (domaine et calculs)

Lot : 3 (prérequis du Dashboard)
Plan : requis — mode Plan ; plan commité dans `.ai/tasks/active/TASK-038a-type-epargne-domaine-plan.md` et transmis
au PM avant toute implémentation.

### Suivi de livraison — 2026-12-15

- Commits : `a283cd3` (spec et plan), `318ee24` (modèle, services, typage exhaustif, tests), `08fe5d8` (documents de
  décision), puis le commit d'archivage `docs: archive TASK-038a spec`.
- Plan : `TASK-038a-type-epargne-domaine-plan.md`, validé par le PM avant l'implémentation (2026-12-08), avec les
  décisions D1 à D5 ci-dessous.
- Validation de l'utilisateur : la clôture a été lancée le 2026-12-15 avec le message « plan validé par le PM ». La
  formule « TASK-038a validée » n'a pas été écrite ; l'utilisateur a relancé `/cloturer-tache TASK-038a` après qu'on
  lui a signalé l'absence de validation explicite.
- Revue PM de la branche : aucun retour ni correction communiqué à l'IA dev. Aucun commit de correction.
- Décisions du PM sur le plan :
  - D1 : `MoneyPipe` traite `saving` explicitement et renvoie le montant brut ; le signe « − » relève de TASK-038b.
  - D2 : le cast `payload.type as 'income' | 'expense'` de `categories.ts:49` reste en place ; à traiter en TASK-038b
    et signalé dans la PR.
  - D3 : tant que l'équation du Budget Mensuel n'a pas son terme « épargne » (TASK-038b), elle n'est pas juste avec une
    épargne prévue non nulle ; TASK-038a ne doit pas être livrée seule. Signalé dans la PR.
  - D4 : dates « Dernière mise à jour » de `domain-model.md`, `product-vision.md` et `roadmap.md` passées au
    2026-12-08.
  - D5 : aucun changement de calcul pour `unallocatedCents` ; commentaire ajouté sur la soustraction à trois termes non
    bornée en BigInt.
- Écarts avec la spec :
  - la spec 038a, non suivie dans git, a été commitée avec le plan (`a283cd3`) ;
  - le point 9 demande d'étendre le typage exhaustif à l'interface « sans modifier le comportement visible » : seuls
    `money-pipe.ts` et `budget-mensuel.ts` (`toneOf`) ont été modifiés ; les templates `category-card.html` et
    `transaction-list.html` et le cast de `categories.ts` sont listés dans le plan et laissés pour TASK-038b, car le
    compilateur ne les vérifie pas.
- Vérifications faites le 2026-12-08, avant les commits : `npm run lint` réussi ; `npm run format:check` réussi ;
  `npx ng test --no-watch` : 727 tests sur 727 réussis (711 existants et 16 ajoutés) ; `npm run build` réussi, avec des
  avertissements de budget de taille (bundle initial et fichiers SCSS), non comparés à ceux de `main` ; `git diff
  --check` réussi.
- Vérifications faites le 2026-12-15, à la clôture : branche `feat/TASK-038a-type-epargne-domaine`, arbre propre,
  `npm run format:check` réussi, `git diff --check main...HEAD` réussi, branche non en retard sur `origin/main`.
- Contrôle d'identité visuelle : aucun fichier de mock, de template `.html` ni de `.scss` modifié ; aucune vérification
  dans un navigateur n'a été faite (aucun serveur de développement lancé).
- Dépendances : aucune nouvelle dépendance npm, `package.json` et le lockfile non modifiés ; `npm audit` non lancé.
- Constat sur la règle transverse (point 10) : aucune comparaison sur un nom de catégorie ou de sous-catégorie dans le
  code hors tests.
- CI : pas encore exécutée au moment de l'archivage (la PR est créée ensuite).
- Roadmap : statut du lot 3 non modifié à la clôture, sur décision de l'utilisateur. Les § 6 et § 13 avaient déjà été
  modifiés par la tâche (`08fe5d8`), comme la spec le demandait.
- Clôture : un premier lancement s'est arrêté au contrôle d'arbre propre (spec TASK-038b non suivie) ; l'utilisateur
  l'a déplacée hors du dépôt, et la spec 038b n'est pas dans cette PR.

### Contexte

La revue de conception du Dashboard (2026-12-07) a validé un troisième type de catégorie, `saving`. Il revient sur
la décision de `domain-model.md` § 2 (« épargne et crédits sont des catégories de type `expense` »). Raison : épargner
n'est pas dépenser. Le futur « reste à dépenser » doit exclure l'épargne, et une épargne au-dessus du prévu ne doit
plus apparaître comme un dépassement. Cette tâche couvre le modèle, les services, les tests et les documents de
décision. **Aucun changement visible** : aucun mock n'utilise encore `saving` (la bascule et l'interface sont
l'objet de TASK-038b).

### Ce qu'il faut faire

**Modèle**
1. `CategoryType = 'income' | 'expense' | 'saving'` (`models/category.ts`). Pas de type `loan` ni `credit`.
2. `BudgetMonthSummary` gagne `savingPlannedCents: number` (somme des `BudgetLine` des catégories `saving` du mois).
   `expensePlannedCents` ne compte plus que les catégories `expense`.

**Calculs (`BudgetService`)**
3. Totaux réels par mois (`actualTotalsByMonthKey`, `MonthlyActualTotals`) : trois cumuls distincts (revenus,
   dépenses, épargne). Le net réel d'un mois vaut `revenus − dépenses − épargne`.
4. `netByMonthKey` (précontrôle) : même règle, épargne soustraite.
5. `unallocatedCents = incomePlannedCents − expensePlannedCents − savingPlannedCents`.
6. Clôture budgétée : `ouverture + revenus prévus − dépenses prévues − épargne prévue`, toujours en BigInt, avec
   `null` hors plage sûre. Mettre à jour `budgetedClosingCents` et **tous** ses appels (y compris le calcul du
   brouillon de l'équation).
7. Cascade du solde d'ouverture : l'épargne réelle réduit la clôture réelle comme une sortie du flux suivi ; les règles
   de cascade de `domain-model.md` § 4 sont inchangées.
8. Statut des lignes (`under` / `on-track` / `over`) : **inchangé** (taux de consommation). Le sens favorable de
   l'épargne est une affaire d'affichage, traitée par TASK-038b.

**Robustesse**
9. Tout branchement sur le type devient **exhaustif** : `switch` avec vérification `never` (ou équivalent typé), jamais
   un `else` qui range implicitement un type inconnu dans les dépenses. Points connus : `budget.ts` (lignes ~202, ~229,
   ~313-317). Lister dans le plan tous les autres points trouvés, y compris dans l'interface (`money-pipe`,
   `budget-mensuel.ts` `toneOf` et `cardSign`, `transaction-list.html`, `category-card.html`, `categories.ts`), **sans
   modifier leur comportement visible** : seul le typage doit compiler. Le traitement visuel relève de TASK-038b.
10. **Règle transverse** : aucun calcul ni affichage ne dépend du nom d'une catégorie ou sous-catégorie, uniquement de
    `type` ou d'attributs explicites. Vérifier qu'aucun code existant ne teste un nom ; signaler dans la PR tout cas
    trouvé.

**Tests**
11. Cas à ajouter au minimum :
    - le type d'une transaction saisie dans une catégorie `saving` est dérivé en `saving` (`TransactionService`) ;
    - l'épargne prévue n'entre pas dans `expensePlannedCents` et réduit `unallocatedCents` ;
    - l'épargne prévue réduit la clôture budgétée ;
    - l'épargne réelle réduit la clôture réelle et se propage dans la cascade (mois suivant non surchargé) ;
    - le précontrôle d'ajout, de modification et de suppression accepte et calcule correctement une transaction
      `saving` ;
    - un mois mêlant les trois types donne des totaux exacts au centime.
    Les 711 tests existants restent verts.

**Documents de décision** (modification explicitement demandée par cette spec)
12. `.ai/domain-model.md` :
    - § 2 : `CategoryType` à trois valeurs ; remplacer la phrase « Épargne et crédits sont des catégories de type
      `expense` … » par : « **L'épargne est un type de catégorie à part entière (`saving`)** ; les crédits restent
      des catégories de type `expense`. Les valeurs `saving` et `credit` du schéma v2 portaient sur les transactions ;
      en v3, le type vient toujours de la catégorie. Un retrait d'épargne vers le compte se saisit comme un revenu. »
    - § 2 : ajouter la règle « Aucun calcul ni affichage ne dépend du nom d'une catégorie ou sous-catégorie (saisi par
      l'utilisateur, non traduit, modifiable) : uniquement de `type` ou d'attributs explicites. »
    - § 3 : ajouter `epargnePrevue` et `epargneReelle` ; mettre à jour `montantNonAlloue`, `soldeClotureReel` et
      `soldeCloturePrevu` (épargne soustraite) ; préciser que `resteADepenser = depensesPrevues − depensesReelles`
      **exclut l'épargne**, et que le statut d'une ligne d'épargne garde le calcul commun mais s'affiche en sens
      favorable inversé, comme les revenus.
    - § 7 : corriger la ligne « `transactions.type` à 4 valeurs » → v3 : « 3 types de catégorie (`income`, `expense`,
      `saving`) » ; raison : « L'épargne n'est pas une dépense ; les crédits sont des catégories de dépense ».
13. `.ai/product-vision.md` :
    - § 13, ajouter trois lignes datées 2026-12-07 :
      - « Type de catégorie `saving` ajouté (pas de `loan`) ; l'épargne est exclue du reste à dépenser et ne compte
        jamais comme dépassement ; un retrait d'épargne se saisit comme un revenu » ;
      - « Aucun calcul ni affichage ne dépend du nom d'une catégorie » ;
      - « Revue de conception du Dashboard validée (en-tête en équation, dérapages en ligne, prévu/réel par catégorie,
        donut du réel, carte Revenus seule, graphiques sans bibliothèque) ; détail dans `roadmap.md` § 6 ».
    - § 15 : retirer la question « Gestion de l'épargne » (tranchée le 2026-12-07).
14. `.ai/roadmap.md` :
    - § 6 : remplacer le contenu par le Dashboard MVP validé (voir le bloc ci-dessous), en gardant la contrainte
      transverse sur les widgets autonomes.
    - § 13 : remplacer « Prettier à venir (TASK-035) » par « Prettier en place (TASK-035) ».

Bloc à reporter en `roadmap.md` § 6 :

```markdown
Décisions de la revue de conception du 2026-12-07.

Prérequis : TASK-038a (type `saving`, domaine et calculs), TASK-038b (type `saving`, interface).

- En-tête fixe en forme d'équation : dépenses prévues − dépenses réelles = reste à dépenser ; l'épargne sur sa propre
  ligne ; barre globale réel / prévu ; dérapages en une ligne de texte cliquable (message positif s'il n'y en a pas) ;
  « disponible réel » en secondaire. États : mois non préparé, en cours (« jour N sur M »), terminé (bilan), futur
  (prévu seul).
- Une carte KPI « Revenus » (réel principal, prévu en regard).
- Prévu / réel par catégorie de dépense (barres, dépassements d'abord) ; détail par sous-catégorie via un lien vers
  Budget Mensuel.
- Répartition des dépenses réelles en donut (5 ou 6 catégories + « Autres »), légende en tableau accessible.
- 5 dernières transactions, « Voir tout » et ajout rapide (fenêtre de saisie existante).
- Palette catégorielle (8 à 10 teintes), avancée depuis le lot 4.
- Graphiques sans bibliothèque (SVG et CSS), sous réserve d'un essai concluant.
- v3.1 : widgets réarrangeables, sous-catégories dépliables, échéances à venir, évolution sur 6 mois.
```

### Fichiers concernés

- `src/app/models/category.ts`, `src/app/models/budget-summary.ts`
- `src/app/services/budget.ts`, `src/app/services/transaction.ts` (et leurs `.spec.ts`)
- Typage seulement si la compilation l'exige : `src/app/pages/categories/categories.ts`,
  `src/app/pages/budget-mensuel/budget-mensuel.ts`, `src/app/components/ui/money-pipe/money-pipe.ts`
- `.ai/domain-model.md`, `.ai/product-vision.md`, `.ai/roadmap.md`

### Critères d'acceptation

- C'est fait quand `CategoryType` a trois valeurs et que tout branchement sur le type est exhaustif et vérifié à la
  compilation.
- C'est fait quand les formules du non alloué, de la clôture budgétée et de la clôture réelle soustraient l'épargne,
  et que `expensePlannedCents` l'exclut, avec les tests du point 11.
- C'est fait quand l'application est **visuellement identique** à `main` (aucun mock ne passe en `saving`).
- C'est fait quand les trois documents sont mis à jour comme demandé, et que `domain-model.md` ne contient plus aucune
  phrase disant que l'épargne est une dépense.
- C'est fait quand `npm run lint`, `npm run format:check`, `npx ng test --no-watch` et `npm run build` passent.

### Hors périmètre pour cette tâche

- Toute modification visible : option `saving` dans le formulaire de catégorie, badge, signe et couleur, ton des barres
  de progression, terme supplémentaire de l'équation du Budget Mensuel, bascule du mock « Epargne » → TASK-038b.
- Calcul ou exposition du « reste à dépenser » et des totaux réels pour le Dashboard → specs des widgets.
- Type `loan` / `credit`, mécanique de retrait d'épargne, multi-comptes.
- `DESIGN_SYSTEM.md` → TASK-038b.

### Références

- `.ai/domain-model.md` § 2 (`Category`, `Transaction`), § 3 (règles de calcul), § 4 (cascade), § 7
- `.ai/product-vision.md` § 13, § 15
- `.ai/roadmap.md` § 6, § 13
- Revue de conception du Dashboard, 2026-12-07 (document du Projet PM `claude/revue-dashboard-lot-3.md`)
