## Tâche : TASK-043 — régularité des catégories dans l'interface

Lot : 3 (prérequis de l'en-tête du Dashboard, TASK-044)
Plan : requis — à transmettre au PM avant toute implémentation.
Branche : `feat/TASK-043-regularite-interface`, créée depuis `main` **après la fusion de TASK-040**.

### Suivi de livraison — 2026-12-23

- Commits : `e82f8dc` (spec et plan), `4080b7e` (description des options), `f508e3a` (service et libellés), `62f2b3c`
  (page Catégories), `0c3d968` (étiquette du Budget Mensuel), `0153577` (documents de décision), `df8ed1c` (options
  traduites seulement après le chargement du dictionnaire), `7164b06` (libellés revus), puis le commit d'archivage
  `docs: archive TASK-043 spec`.
- Revue PM du plan : validé avec trois corrections, intégrées à la spec et au plan avant l'implémentation (valeur dans
  le nom accessible, étiquette jamais coupée et placée selon la largeur de la carte, clé `regularity.label` retirée).
- Revue PM de la branche : code, tests et rendu validés. Correction demandée, faite dans `7164b06` : « Courante » au
  lieu de « Au quotidien », nouvelle aide pour cette valeur, `fieldLabel` français sans « de » (pour éviter
  « Régularité de Électricité »), deux écarts ajoutés à `.ai/roadmap.md` § 7.
- Validation : « TASK-043 validée par le PM et par moi : tu peux clôturer », par l'utilisateur le 2026-12-23, sans
  correction du chevauchement du panneau (page Catégories reprise au lot 4).
- Écarts avec la spec :
  - Couleur : sur l'option choisie, l'aide est en `--text-primary` et non en `--text-muted`, qui ne donne que 4,03:1 sur
    `--color-accent-soft` en sombre (décidé par l'utilisateur pendant le plan ; noté dans `DESIGN_SYSTEM.md` § 10).
  - « Rien ne déborde à 375px » : les cartes de la page Catégories (320px) dépassent leur colonne, comme avant la tâche.
  - Les captures ne sont pas jointes à la PR (`gh` ne téléverse pas d'images). Celles de Catégories prises avant
    `7164b06` montrent les anciens libellés.
- Choix fait là où la spec ne dit rien (confirmé par le PM) : re-choisir la valeur affichée l'enregistre sans autre
  effet.
- Limites connues, inscrites à `.ai/roadmap.md` § 7 :
  - En français, à 375px, le panneau de régularité peut passer sous la barre du bas de 14px au plus, quand il reste
    entre 280 et 295px sous le champ (environ 3px de la dernière aide masqués dans le pire cas).
  - Le nom accessible des listes du formulaire de transaction et des règles récurrentes n'inclut pas la valeur.
  - `budget-mensuel.scss` : 7,66 ko pour une limite bloquante de 8 ko.
- Autres constats :
  - Cartes du Budget Mensuel à 453px sur un écran de 1280px, sous le seuil de 28,5rem : l'étiquette y occupe sa propre
    rangée.
  - À 320px, des noms courts sont coupés en deux dans le Budget Mensuel, comme avant la tâche.
- Vérifications (sur `7164b06`) :
  - `npm run lint`, `npm run format:check` et `git diff --check` : passés.
  - `npx ng test --no-watch` : 839 tests réussis, 41 fichiers (808 avant la tâche).
  - `npm run build` : réussi, avec six avertissements de budget, tous déjà présents sur `main` ; trois s'aggravent
    (bundle initial 564,24 → 578,84 ko, `family-card.scss` 4,04 → 4,28 ko, `budget-mensuel.scss` 7,25 → 7,66 ko).
- Vérifications au navigateur, avant `7164b06` :
  - Largeur des cartes de Catégories inchangée : 320px à 320 et à 375px, 416,5px à 1280px.
  - « Ponctuelle » et « Occasional » sur une ligne à 320px, 375px et dans une carte desktop de 320px, y compris pendant
    l'édition du prévu et avec son erreur.
  - Noms et descriptions accessibles lus dans Chrome, clavier, deux thèmes, FR et EN.
  - Clic sur une liste pendant l'édition d'un nom : nom enregistré, panneau ouvert au premier clic ou toucher.
- Après `7164b06`, seuls la nouvelle aide et le panneau à 375px ont été revérifiés au navigateur, en FR et en EN.
- Revue finale de la branche par l'IA dev elle-même, sans relecteur indépendant.
- CI : non connue à l'archivage (elle s'exécute à l'ouverture de la PR).

### Contexte

TASK-042 a ajouté la régularité au modèle (`fixed`, `everyday`, `occasional`) et la réserve des charges fixes au
calcul du reste à dépenser. Aucun écran ne permet encore de la régler : seules les catégories des mocks sont fixes, et
une catégorie créée par l'utilisateur ne peut pas l'être. Cette tâche ajoute le réglage dans la page Catégories et une
étiquette discrète dans le Budget Mensuel. Les libellés sont provisoires (décision du 2026-12-21) : ils seront ajustés
après le test de compréhension, mené sur l'application réelle après TASK-044, en ne changeant que les traductions.

### Ce qu'il faut faire

**Libellés** (`fr.json` et `en.json`, espace de noms `regularity`)

| Clé | FR | EN |
|---|---|---|
| `regularity.fieldLabel` | {{name}}, régularité : {{value}} | {{name}} regularity: {{value}} |
| `regularity.values.fixed` | Fixe | Fixed |
| `regularity.values.everyday` | Courante | Everyday |
| `regularity.values.occasional` | Ponctuelle | Occasional |
| `regularity.help.fixed` | Tombe toute seule à une date connue, même si le montant bouge un peu. | Goes out on its own on a known date, even if the amount varies a little. |
| `regularity.help.everyday` | Dépenses du quotidien (courses, essence…), que leur montant varie ou non d'un mois à l'autre. | Day-to-day spending (groceries, fuel…), whether or not the amount changes from month to month. |
| `regularity.help.occasional` | Ne revient pas tous les mois. | Doesn't come back every month. |

Aucun texte de l'interface ne dépend des valeurs techniques : tout passe par ces clés.

**Liste déroulante partagée** (`app-select-field`)

1. `SelectFieldOption` gagne un champ facultatif `description`. Dans le panneau, il s'affiche sous le libellé de
   l'option, en `--text-caption` et `--text-muted` ; l'item garde 44px de haut au minimum et grandit avec le texte. Le
   déclencheur n'affiche que le libellé.
2. La description est associée à l'option pour les lecteurs d'écran (par exemple `aria-describedby` sur l'option).
3. Sans `description`, le rendu et le comportement sont strictement inchangés (formulaire de transaction, règles
   récurrentes).

**Page Catégories** (`FamilyCard`)

4. Dans une famille de type `expense`, chaque catégorie affiche, **sous son nom**, une liste déroulante partagée : ses
   trois options portent le libellé et l'aide ci-dessus, dans l'ordre Fixe, Courante, Ponctuelle. Valeur affichée :
   la régularité effective (`getCategoryRegularity`), donc « Courante » quand rien n'est enregistré.
5. Nom accessible du champ : `regularity.fieldLabel` (« Loyer, régularité : Fixe »), porté par un label masqué
   visuellement ; `value` est le libellé traduit de la régularité effective, et le label suit chaque changement de
   valeur et de langue. Le nom de la catégorie, juste au-dessus, tient lieu de libellé visible. `app-select-field` ne
   change pas sur ce point.
6. Choisir une valeur l'enregistre aussitôt, sans bouton de validation. Échap ferme le panneau sans rien changer.
7. Familles `income` et `saving` : ni liste déroulante, ni étiquette. La valeur enregistrée est conservée ; elle
   réapparaît si la famille repasse en `expense`.
8. Pendant l'édition du nom d'une catégorie, la liste déroulante de cette catégorie reste affichée et utilisable.
9. Une catégorie ajoutée n'enregistre aucune régularité (effective : « Courante »). Pas de question à la création.

**Service**

10. `CategoryService.setCategoryRegularity(id: string, regularity: CategoryRegularity): void`. Elle ne touche à rien
    d'autre (nom, icône, famille), et un identifiant inconnu ne change rien.
11. `FamilyCard` émet un nouvel événement (par exemple `changeRegularity` avec `{ id, regularity }`), relayé par la
    page Catégories vers le service, comme les autres actions de la carte.

**Budget Mensuel**

12. Sur une ligne d'une famille `expense`, une étiquette suit le nom de la catégorie, **seulement** pour Fixe et
    Ponctuelle. Rien pour « Courante », la valeur par défaut et la plus fréquente.
13. Étiquette : texte `regularity.values.*`, `--text-caption`, `--text-muted`, bordure `--border`, `--radius-full`,
    sans couleur sémantique ni icône (ce n'est pas un statut). Elle tient toujours sur une seule ligne
    (`white-space: nowrap`, ni `overflow-wrap: anywhere` ni césure). Dans une carte de moins de 28,5rem (seuil
    `@container budget-card` existant), elle occupe sa propre rangée de la grille (`grid-column: 1 / -1`), alignée à
    gauche, entre la rangée nom / montants et la barre de progression. Au-delà, elle suit le nom dans sa colonne et
    passe dessous si la place manque. La largeur du nom et la règle des deux lignes du § 2.2 ne changent pas ; une
    ligne sans étiquette garde exactement son rendu.
14. Lecture seule : le réglage se fait dans la page Catégories.
15. `LineView` gagne la donnée nécessaire (par exemple `regularityTag: 'fixed' | 'occasional' | undefined`), dérivée
    de la régularité effective et du type de la famille.

**Documents de décision** (modification explicitement demandée par cette spec)

16. `DESIGN_SYSTEM.md` § 10 : à la ligne « Liste déroulante », ajouter la description facultative des options ;
    ajouter une ligne « Étiquette de régularité » (règles des points 12 et 13, et absence sur le Dashboard, § 2.1).
17. `.ai/product-vision.md` § 13 : ajouter « 2026-12-21 | Régularité réglée dans l'écran Catégories (liste déroulante
    avec une phrase d'aide par valeur) et affichée en étiquette dans le Budget Mensuel pour Fixe et Ponctuelle
    seulement ; libellés provisoires (« Courante »), à ajuster après le test de compréhension. »
18. `.ai/roadmap.md` § 6 : ajouter TASK-043 aux prérequis de l'en-tête.

### Fichiers concernés

- `src/app/components/ui/select-field/` (`.ts`, `.html`, `.scss`, `.spec.ts`)
- `src/app/components/ui/family-card/` (`.ts`, `.html`, `.scss`, `.spec.ts`)
- `src/app/pages/categories/` (`.ts`, `.html`, `.spec.ts`)
- `src/app/services/category.ts` et `category.spec.ts`
- `src/app/pages/budget-mensuel/` (`.ts`, `.html`, `.scss`, `.spec.ts`)
- `public/i18n/fr.json`, `public/i18n/en.json`
- `DESIGN_SYSTEM.md`, `.ai/product-vision.md`, `.ai/roadmap.md`

### Critères d'acceptation

- C'est fait quand on peut passer « Électricité » de Fixe à Courante puis à Ponctuelle dans la page Catégories,
  à la souris, au clavier et au toucher, et que `BudgetService.monthSummary()` en tient compte aussitôt
  (`reservedFixedCents`, `isFixed`), vérifié par un test.
- C'est fait quand une catégorie ajoutée à une famille de dépense affiche « Courante » et peut être passée en Fixe.
- C'est fait quand les familles de revenus et d'épargne n'affichent ni liste déroulante ni étiquette, et qu'une
  famille passée de dépense à revenu puis revenue en dépense retrouve la régularité de ses catégories.
- C'est fait quand chaque option du panneau montre son aide, lue aussi par un lecteur d'écran, et que les listes
  déroulantes du formulaire de transaction et des règles récurrentes sont inchangées (tests existants verts).
- C'est fait quand le Budget Mensuel montre « Fixe » sur Loyer, Internet et Électricité (mocks), rien sur Courses et
  Carburant, et « Ponctuelle » sur une catégorie réglée ainsi.
- C'est fait quand tous les textes viennent de `fr.json` et `en.json` (mêmes clés et mêmes paramètres dans les deux).
- C'est fait quand rien ne déborde à 375px et en desktop, en FR et en EN, dans les deux thèmes, et que la largeur des
  cartes de la page Catégories à 320px n'augmente pas (défaut connu, corrigé au lot 4).
- C'est fait quand le champ a sa cible de 44px sous 1024px et un focus visible.
- C'est fait quand le nom accessible du champ donne la valeur (« Courses, régularité : Courante », puis
  « … : Fixe » après le choix).
- C'est fait quand « Ponctuelle » et « Occasional » restent sur une ligne à 320px, à 375px et dans une carte desktop de
  320px, y compris pendant l'édition du prévu et avec son message d'erreur.
- C'est fait quand `npm run lint`, `npm run format:check`, `npx ng test --no-watch`, `npm run build` et
  `git diff --check` passent.

### Hors périmètre pour cette tâche

- Dashboard : aucune étiquette (revue du lot 3, § 9) ; en-tête et widgets (TASK-044 et suivantes).
- Question à la création d'une catégorie, modèles de départ.
- Liste des charges fixes et statut « Réglée ».
- Barre de progression du Budget Mensuel (couleur d'une ligne fixe) : relève du remplacement par le composant de
  TASK-040.
- Reprise de la page Catégories prévue au lot 4 : restyle, archivage, défaut à 320px, édition du nom (Échap),
  `$any`, génération d'identifiant, renommage `name` → `label`.
- Régularité des revenus et de l'épargne ; toute modification de `BudgetService` ou des calculs.
- Le test de compréhension et le choix définitif des libellés.

### Références

- `.ai/domain-model.md` § 2 (régularité), § 3 (réserve des charges fixes)
- `DESIGN_SYSTEM.md` § 2.1, § 2.2, § 7, § 8, § 10
- `.ai/product-vision.md` § 13 (décisions du 2026-12-15)
- Documents du Projet PM : `claude/decisions-categories-regularite.md`, `claude/revue-dashboard-lot-3.md` § 9
