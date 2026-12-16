## Tâche : TASK-038b — type de catégorie `saving` (interface)

Lot : 3 (prérequis du Dashboard)
Plan : non requis. Dépend de TASK-038a, fusionnée sur `main`.

### Suivi de livraison — 2026-12-16

- Commits : `8ecd73d` (implémentation, tests et `DESIGN_SYSTEM.md` § 4.1), puis le commit d'archivage
  `docs: archive TASK-038b spec`. Aucun commit de correction.
- Validation : le message de clôture du 2026-12-16 indique « TASK-038b validée par le PM ». Aucune revue ni correction du
  PM n'a été communiquée à l'IA dev ; les retours éventuels ne sont donc pas consignés ici.
- Écarts avec la spec :
  - `budget-equation.scss` (hors « Fichiers concernés ») : avec cinq termes, la formule horizontale débordait de sa
    colonne dès environ 1700 px de large (706 px pour 658 px disponibles, avec des montants de type `2 450,00 €`) et
    chevauchait « Montant non alloué ». Seuils de conteneur relevés : formule horizontale à 56 rem (avant 44 rem),
    colonne secondaire à droite à 72 rem (avant 56 rem). Constaté dans le navigateur, puis revérifié : la formule tient
    (902 px sur 902 px) avec des montants de type `−12 345,67 €`.
  - « Créer » une catégorie d'épargne (critère d'acceptation) : le bouton « Nouvelle catégorie » est un placeholder
    (« Fonctionnalité à venir en phase B »). Seule la modification du type d'une catégorie existante est possible et
    testée.
  - Point 1 : aucune transaction mock à basculer, `cat-4` n'ayant ni sous-catégorie ni transaction. Seul le type de la
    catégorie change.
  - `budget.spec.ts` (hors « Fichiers concernés ») : l'attente sur `cat-4` passe de `expense` à `saving`.
  - Tests ajoutés dans `category-card.spec.ts`, `money-pipe.spec.ts`, `transaction-list.spec.ts`,
    `budget-mensuel.spec.ts` et `categories.spec.ts`, dont un test de bout en bout sur l'écran Catégories (non demandé
    explicitement).
  - Les tests de l'équation et du Budget Mensuel ont été adaptés au sixième montant (terme d'épargne) et au quatrième
    opérateur.
  - Décision d'implémentation : la classe `amount-saving` est distincte de `amount-expense` dans la liste des
    transactions (même couleur de texte), pour garder une condition explicite sur le type.
- Vérifications faites le 2026-12-15, avant le commit : `npm run lint` réussi ; `npm run format:check` réussi ;
  `npx ng test --no-watch` : 747 tests sur 747 réussis (40 fichiers) ; `npm run build` réussi, avec des avertissements
  de budget de taille (bundle initial 562,61 kB pour 500 kB ; SCSS de `recurring-rule-manager`, `category-card`,
  `transaction-list`, `date-picker` et `budget-mensuel`), non comparés à ceux de `main` ; `git diff --check` réussi.
- Vérifications faites le 2026-12-16, à la clôture : branche `feat/TASK-038b-type-epargne-interface`, arbre ne
  contenant que la spec non suivie (attendu, elle est ajoutée par ce commit d'archivage), `npm run format:check`
  réussi, `git diff --check main...HEAD` réussi, branche à jour avec `origin/main` (0 commit de retard, 1 d'avance).
- Contrôle visuel (serveur de développement arrêté ensuite) : équation à 320 px (sombre), 375 px (clair), 1440 px
  (sombre) et à des largeurs intermédiaires (640, 800, 1024, 1800, 2200 px) pour le débordement ; écran Catégories à
  375 px (clair) avec le sélecteur à trois options et le badge « Épargne ». **Non fait** : la vérification en anglais
  (aucun sélecteur de langue dans l'interface), 320 px en clair, 1440 px en clair, 375 px et 1440 px de l'écran Catégories
  en sombre, et aucun contrôle visuel d'une ligne d'épargne avec sous-catégorie (le mock n'en a pas) ni de la liste des
  transactions avec une transaction d'épargne. Ces cas sont couverts par des tests unitaires seulement.
- Dépendances : aucune nouvelle dépendance npm, `package.json` et le lockfile non modifiés ; `npm audit` non lancé.
- Règle transverse (aucun affichage ne dépend d'un nom de catégorie) : les nouveaux traitements ne dépendent que de
  `type` ; `DESIGN_SYSTEM.md` § 4.1 le rappelle.
- CI : pas encore exécutée au moment de l'archivage (la PR est créée ensuite).
- Roadmap : statut du lot 3 (« À faire », le Dashboard lui-même restant à réaliser) non modifié ; aucune ligne de
  `roadmap.md` ne suit les prérequis TASK-038a / TASK-038b individuellement.
- Clôture : la spec 038b était restée non suivie dans git jusqu'à ce commit, à la demande de l'utilisateur (« commit
  seulement les modif »).

### Contexte

TASK-038a a introduit le type `saving` dans le modèle et les calculs, sans changement visible. Cette tâche le rend
utilisable et lisible : création d'une catégorie d'épargne, affichage des montants et des progressions, et terme
« épargne » dans l'équation du Budget Mensuel, qui sinon ne tomberait plus juste. Le mock « Epargne » bascule en
`saving`.

### Ce qu'il faut faire

1. **Mocks** : la catégorie `cat-4` (« Epargne ») passe en `type: 'saving'` ; ses transactions mockées passent en
   `type: 'saving'`. Aucun autre mock ne change.
2. **Catégories** (`category-card`, `categories.ts`) : troisième option du sélecteur de type, avec libellé traduit
   (FR « Épargne (mise de côté) », EN « Savings (set aside) ») ; badge de type pour l'épargne, neutre (aucune couleur
   sémantique, aucune couleur de catégorie).
3. **Montants** (`MoneyPipe`) : une transaction `saving` est signée « − », comme une dépense.
4. **Liste des transactions** : montant d'épargne en couleur de texte par défaut, comme une dépense, jamais en vert ni
   en rouge. Condition explicite sur le type (pas de « tout ce qui n'est pas un revenu »).
5. **Budget Mensuel, barres de progression** : le ton d'une ligne d'épargne suit le **sens favorable inversé**, comme
   les revenus (décision du 2026-11-05 étendue). Au-dessus du prévu : favorable. Sous le prévu : défavorable. Le statut
   métier calculé par le service reste inchangé. Factoriser la règle (« ce type est-il favorable quand il dépasse ? »)
   plutôt que d'empiler des conditions.
6. **Budget Mensuel, cartes** : montants d'épargne affichés comme les dépenses (valeurs positives, sans signe).
7. **Équation du Budget Mensuel** (`budget-equation`) : ajouter un terme « − Épargne prévue » entre les dépenses prévues
   et la clôture budgétée, affiché **même à 0 €** pour que la disposition ne bouge pas d'un mois à l'autre. Nouvelle
   entrée alimentée par `monthSummary().savingPlannedCents`. Vérifier la disposition empilée à 375px et 320px.
8. **i18n** : toutes les nouvelles clés en FR et EN.
9. **`DESIGN_SYSTEM.md` § 4.1** (modification explicitement demandée par cette spec) : l'axe « Nature » devient
   revenu / dépense / épargne. Épargne : couleur de texte par défaut, signée « − » en transaction ; ses barres de
   progression suivent le sens favorable inversé, comme les revenus. Rappeler qu'aucun affichage ne dépend du nom d'une
   catégorie.
10. **Tests** : sélecteur à trois options ; signe « − » de `MoneyPipe` pour `saving` ; ton inversé d'une ligne
    d'épargne ; présence et valeur du terme épargne dans l'équation (y compris 0 €).

### Fichiers concernés

- `src/app/mocks/mock-categories.ts`, `src/app/mocks/mock-transactions.ts`
- `src/app/components/ui/category-card/*`, `src/app/pages/categories/categories.ts`
- `src/app/components/ui/money-pipe/money-pipe.ts`
- `src/app/components/ui/transaction-list/*`
- `src/app/pages/budget-mensuel/budget-mensuel.ts` / `.html`
- `src/app/components/ui/budget-equation/*`
- `public/i18n/fr.json`, `public/i18n/en.json`
- `DESIGN_SYSTEM.md`

### Critères d'acceptation

- C'est fait quand une catégorie d'épargne peut être créée ou modifiée depuis l'écran Catégories, et que ses
  transactions sont dérivées en `saving`.
- C'est fait quand l'épargne s'affiche partout en couleur de texte par défaut, signée « − » en transaction, et
  qu'aucune ligne d'épargne au-dessus du prévu n'apparaît en ton de dépassement.
- C'est fait quand l'équation du Budget Mensuel tombe juste avec la mise en épargne : ouverture + revenus − dépenses −
  épargne = clôture budgétée, terme épargne visible même à 0 €.
- C'est fait quand le contrôle visuel est fait à 320, 375 et 1440px, thèmes clair et sombre, en FR et en EN.
- C'est fait quand `npm run lint`, `npm run format:check`, `npx ng test --no-watch` et `npm run build` passent.

### Hors périmètre pour cette tâche

- Tout widget du Dashboard.
- Les autres reprises de l'écran Catégories (archivage, renommage `name` → `label`, restyle) → lot 4.
- Toute logique fondée sur le nom d'une catégorie.
- Mécanique de retrait d'épargne, type `loan`, multi-comptes.

### Références

- `.ai/domain-model.md` § 2 et § 3 (mis à jour par TASK-038a)
- `DESIGN_SYSTEM.md` § 4.1, § 4.3, § 10 (barre de progression)
- `.ai/product-vision.md` § 13 (décisions des 2026-11-05 et 2026-12-07)
