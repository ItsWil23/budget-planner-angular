## Tâche : TASK-044 — Dashboard, widget en-tête (équation, barre globale, dérapages)

Lot : 3
Plan : requis — transmis au PM avant l'implémentation (découpage des fonctions pures, API du widget, liste des clés
de traduction, cas de test).
Branche : `feat/TASK-044-dashboard-en-tete`, depuis `main` à jour (TASK-043 fusionnée).

Livraison en deux PR (décision de la revue PM du plan, 2026-12-23) :

- **044a** — parties A et B, jeux de données et date système dans la roadmap, sur la branche ci-dessus. PR :
  `feat: add dashboard view rules (TASK-044a)`.
- **044b** — partie C et le reste, sur `feat/TASK-044b-dashboard-en-tete`, créée depuis `main` après la fusion de 044a.
  PR : `feat: add dashboard header widget (TASK-044b)`.

La spec, le plan et les jeux de données (`TASK-044-jeux-de-donnees.md`) restent dans `.ai/tasks/active/` à la clôture de
044a ; ils sont archivés à celle de 044b.

Prérequis livrés sur `main` : TASK-040 (barre `app-plan-actual-bar`) et TASK-043 (régularité réglable dans l'écran
Catégories).

### Suivi de livraison 044a — 2026-12-23

- Commits : `17317a0` (spec, jeux de données et plan), `a87ba53` (épargne réelle et jour système), `d4b3bf7`
  (fonctions pures), `3681966` (16 jeux de données), puis le commit `docs: record TASK-044a delivery`.
- Revue PM du plan : validé avec la coupe en deux PR et quatre corrections, reportées dans la spec et le plan. La
  correction 4 (identifiants `case-fam-N` / `case-cat-N`, contrôle des lignes de budget de chaque cas) est faite en
  044a ; les corrections 1 à 3 (mois non préparé, disponible réel, mois passé sans dépense) portent sur le widget et
  restent à faire en 044b.
- Revue PM de la branche : validée, sans correction. Validation de l'utilisateur le même jour.
- Écarts avec la spec : aucun pour les parties A et B. Les jeux de données ne la contredisent pas : les 16 cas donnent
  les résultats attendus.
- Ajout prévu par le plan révisé : `getMonthTiming` (position du mois, préparé ou non), pour le repère de temps d'un
  mois non préparé.
- Vérifications (sur `3681966`) :
  - `npm run lint`, `npm run format:check` et `git diff --check` : passés.
  - `npx ng test --no-watch` : 924 tests réussis, 42 fichiers.
  - `npm run build` : réussi, avec six avertissements de budget (bundle initial 579,03 ko et cinq SCSS que la tâche ne
    modifie pas).
- Non fait : vérification au navigateur, car rien ne change à l'écran (le Dashboard reste vide jusqu'à 044b).
- CI : non connue à la rédaction (elle s'exécute à l'ouverture de la PR).

### Suivi de livraison 044b — 2026-12-23

- Commits : `374bc77` (`.visually-hidden` globale, `--num-hero-compact`, textes FR / EN), `ac55f5a` (widget),
  `891a870` (première ligne de l'équation alignée avec son montant), `961b3aa` (pourcentage aligné à droite en
  dépassement), puis le commit `docs: archive TASK-044 spec`.
- Corrections 1 à 3 de la revue PM du plan (mois non préparé, disponible réel, mois passé sans dépense) : faites.
- Revue PM de la branche : validée avec une correction, faite dans `961b3aa`. En dépassement, le pourcentage, seul sous
  la barre, passait à gauche ; il reste à droite.
- Choix acceptés par le PM : libellé et montant du résultat tous deux en rouge en dépassement ; pilules à fond neutre
  bordé, seul leur montant en rouge ; fonction partagée `pluralForm` pour les pluriels.
- Points laissés en l'état, acceptés par le PM : à 1024px en français, « Reste à dépenser » passe sur deux lignes avec
  99 999,99 € ; un pourcentage démesuré s'affiche sans séparateur de milliers.
- Reporté à la tâche suivante, avec la mise en page du Dashboard : largeur de l'en-tête sur moyen et grand écran.
- À prévoir pour la carte prévu / réel : le défilement vers l'ancre n'est pas activé dans `app.config.ts` ; dès 1024px,
  c'est `.main-content` qui défile et non la fenêtre ; un second clic sur la même pilule est ignoré par le routeur.
- Vérifications (sur `961b3aa`) :
  - `npm run lint`, `npm run format:check` et `git diff --check` : passés.
  - `npx ng test --no-watch` : 975 tests réussis, 43 fichiers.
  - `npm run build` : réussi, avec six avertissements de budget (bundle initial 602,72 ko et cinq SCSS plus anciens).
    Aucun SCSS du widget ne dépasse 4 ko.
- Vérifications au navigateur :
  - avant `961b3aa` : 160 rendus (8 cas, 5 largeurs de 320 à 1440px, 2 thèmes, FR et EN), sans débordement ni erreur
    dans la console, cibles d'au moins 44px ; pilules et bouton au clavier, focus visible ; libellés masqués de Budget
    Mensuel et Catégories contrôlés à 320 et 1440px ;
  - avec la correction de `961b3aa` : `over`, `extremeOver` et `normal` aux mêmes largeurs, thèmes et langues ;
    pourcentage au bord droit dans tous les cas.
- Relecture finale de la branche faite par l'agent lui-même, sans relecteur indépendant.
- Captures : à joindre à la PR par l'utilisateur.
- CI : non connue à la rédaction (elle s'exécute à l'ouverture de la PR).

### Contexte

Premier widget du Dashboard, aujourd'hui vide. Les calculs sont livrés (TASK-038a, TASK-042 : `remainingToSpendCents`,
`reservedFixedCents`, `isFixed`, `isFullyFixed`…), le composant barre aussi (TASK-040). Les règles d'affichage sont
dans `DESIGN_SYSTEM.md` § 2.1 ; la maquette de référence est décrite dans la revue du Projet PM
(`claude/revue-dashboard-lot-3.md` § 8 à 10). Cette tâche pose aussi les fonctions partagées par les widgets suivants
(phase du mois, niveau affiché, dérapages).

### Ce qu'il faut faire

**A. Domaine (petits ajouts)**

1. `BudgetMonthSummary` : ajouter `savingActualCents` (épargne réelle du mois, déjà calculée dans
   `actualTotalsByMonthKey`), avec test.
2. `MonthContextService` : exposer le jour courant pris **au même instant** que `systemMonthKey` (par exemple
   `systemDay` et le nombre de jours du mois système), pour « Jour N sur M ». Limite assumée et documentée dans le
   code : la date système reste figée au démarrage. Ce point n'est pas
   encore dans la roadmap : l'y ajouter au lot 7 (« mois et jour système figés au démarrage de l'application »).

**B. Fonctions pures partagées** (fichier du Dashboard, testées sans composant)

3. **Phase du mois affiché** : `unprepared` si le mois n'est pas préparé (`isMonthOpened` faux, quelle que soit sa
   date), sinon `past` (avant le mois système), `current` ou `future`. Le mois futur se traite comme le mois courant,
   réserve comprise.
4. **Niveau affiché** : `categories` si moins de 4 familles de dépense ayant au moins une catégorie (quel que soit le
   mois ; « non archivées » s'appliquera quand l'archivage existera), sinon `families`.
5. **Lignes au niveau affiché** (dépenses seulement) : pour chaque ligne, prévu, réel, réservé, engagé (= réel +
   réservé), et un **dérapage** :
   - prévu > 0 et engagé > prévu → dérapage de engagé − prévu ;
   - pas de prévu (ou prévu à 0) et réel > 0, mois préparé → dérapage de réel (« Hors budget ») ;
   - sinon pas de dérapage.
   Dérapages triés par montant décroissant ; à égalité, prévu le plus élevé d'abord, puis nom (ordre stable).
   Ces fonctions seront reprises telles quelles par la carte prévu / réel et le donut.
6. **Statut global** (sur le mois) : taux = engagé / dépenses prévues.
   - Mois courant ou futur : ≤ 80 % → `ok` « Sous le budget » ; > 80 % et < 100 % → `warn` « Proche de la limite » ;
     exactement 100 % → `neutral` « Prévu atteint » ; > 100 % → `over`, sans texte de statut (§ 2.1).
   - Mois passé : ≤ 100 % → `ok` « Dans le budget » ; sinon `over`.
   - Comparaisons en produit croisé d'entiers, comme `getBudgetLineStatus` (aucune division flottante).
   - Pourcentage affiché : arrondi à l'entier, **sans jamais afficher 100 % si le taux n'est pas exactement 100 %**
     (99,6 % → 99 % ; 100,2 % → 101 %).
   - Libellé du pourcentage : « N % engagé » si le mois compte au moins une catégorie fixe et n'est pas passé, sinon
     « N % du prévu ».

**C. Widget en-tête** (composant autonome, sans connaissance de sa position, placé en tête de la page Dashboard)

7. **État normal** (phase `current`, `future`, `past`) :
   - Équation en colonne de tableur, montants alignés à droite, chiffres tabulaires, trait avant le résultat :
     Dépenses prévues · − Dépenses réelles · − Réservé aux charges fixes · = résultat. La ligne « Réservé » apparaît
     si le mois compte au moins une catégorie fixe dans une famille de dépense, **même à 0 €** ; jamais pour un mois
     passé.
   - Résultat = `remainingToSpendCents`, affiché en valeur absolue en `--num-hero` (`--num-hero-compact` sous 360px) ;
     libellé « Reste à dépenser » si ≥ 0, « Dépassement » sinon (en `--color-over`, sans icône) ; mois passé :
     « Non dépensé » ou « Dépassement ». Position du libellé selon § 2.1 (au-dessus sous 768px, à côté dès 768px).
   - Repère de temps : « Jour N sur M » (courant), « Mois à venir » (futur), « Mois terminé · bilan » (passé).
   - Barre globale : composant de TASK-040 avec prévu = dépenses prévues, réel = dépenses réelles, réservé =
     `reservedFixedCents`, ton du statut global, `ariaLabel` = statut et pourcentage. Sous la barre : statut écrit en
     couleur du ton (sans icône) et pourcentage. Pas de barre, ni statut, ni pourcentage, si les
     dépenses prévues valent 0 ; le repère de temps reste.
   - Dérapages : une ligne « 1 famille dépassée : » / « N familles dépassées : » (ou catégories, selon le niveau),
     seule icône d'alerte de l'en-tête, puis une pilule par dérapage (nom et montant signé « + », cible ≥ 44px) ;
     chaque pilule est un lien vers l'ancre de la ligne dans la future carte prévu / réel (convention d'identifiant
     à définir dans le plan, réutilisée par la carte). Passer par le routeur (`routerLink` et `fragment`), **jamais par
     `href="#…"`** : avec `<base href="/">`, ce lien quitterait le Dashboard pour la page d'accueil. Tant que la carte
     n'existe pas, le clic reste sur le Dashboard sans autre effet. Sans dérapage et avec des dépenses : « Aucune famille / catégorie
     dépassée » avec une coche verte ; sans aucune dépense : « Aucune dépense saisie pour l'instant. » (courant)
     ou « Aucune dépense saisie pour ce mois. » (passé, futur).
   - Épargne : « Épargné X sur Y », affichée si l'épargne prévue ou réelle est > 0 ; si le réel atteint le prévu
     (> 0) : coche verte « Objectif atteint », suivi de « · +Z » s'il le dépasse.
   - Disponible réel : `actualClosingBalanceCents`, sous-titre « Trésorerie d'après vos saisies ».
     **Jamais sur un mois futur**, préparé ou non.
8. **État non préparé** : titre « {Mois} n'est pas encore préparé », texte d'invitation, montant « Déjà dépensé »
   (dépenses réelles) avec le nombre de transactions de dépense saisies, bouton principal « Préparer le mois » vers
   `/budget-mensuel` (le mois affiché est partagé). Ni équation, ni barre, ni pilules, ni épargne.
   - Titre : nom du mois sans l'année. Au-dessus, le repère de temps : « Jour N sur M » pour le mois système, « Mois à
     venir » pour un mois futur, rien pour un mois passé.
   - Sous « Déjà dépensé » : « Disponible réel » (`actualClosingBalanceCents`, même libellé et même sous-titre qu'au
     point 7), sauf pour un mois futur.
9. **Disposition** : île pleine largeur. Sous 768px, une colonne (équation, repère, barre, dérapages, épargne,
   disponible). Desktop (dès 1024px) : deux colonnes, équation et barre à gauche ; dérapages, épargne et disponible à droite.
   Section avec un titre accessible « Synthèse du mois » (visuellement masqué si la maquette n'en montre pas). Pour ce masquage, créer une classe globale
   `.visually-hidden` dans `styles.scss` et supprimer les deux copies identiques de `budget-mensuel.scss` et
   `family-card.scss` (demandé par la roadmap pour alléger `budget-mensuel.scss`) ; ne pas toucher au mixin de
   `topbar.scss`, qui est différent.
10. **Textes** : toutes les chaînes en `fr.json` et `en.json` sous `dashboard.header.*`, avec pluriels. Libellés de la
    maquette :

    | Clé (indicative) | FR | EN |
    |---|---|---|
    | planned / actual / reserved | Dépenses prévues / Dépenses réelles / Réservé aux charges fixes | Planned / Spent / Reserved for fixed costs |
    | left / over / unspent | Reste à dépenser / Dépassement / Non dépensé | Left to spend / Over budget / Unspent |
    | day / future / past | Jour {n} sur {m} / Mois à venir / Mois terminé · bilan | Day {n} of {m} / Upcoming month / Month closed · summary |
    | status | Sous le budget / Proche de la limite / Prévu atteint / Dans le budget | Under budget / Close to the limit / Plan reached / Within budget |
    | percent | {n} % engagé / {n} % du prévu | {n}% committed / {n}% of plan |
    | overruns | 1 famille dépassée : / {n} familles dépassées : (idem catégories) | 1 group over budget: / {n} groups over budget: (idem categories) |
    | noOverrun | Aucune famille dépassée / Aucune catégorie dépassée | No group over budget / No category over budget |
    | noSpend | Aucune dépense saisie pour l'instant. / Aucune dépense saisie pour ce mois. | No spending entered yet. / No spending entered for this month. |
    | saved / goal | Épargné / sur / Objectif atteint | Saved / of / Goal reached |
    | available | Disponible réel / Trésorerie d'après vos saisies | Available / Cash based on your entries |
    | invite | {Mois} n'est pas encore préparé / Posez le budget prévu par catégorie pour suivre votre reste à dépenser et repérer les dérapages. / Déjà dépensé / {n} transactions saisies / Préparer le mois | {Month} is not planned yet / Set a planned budget per category to track what is left to spend and spot overruns. / Already spent / {n} transactions / Plan the month |
    | title | Synthèse du mois | Month summary |

    Écart volontaire avec la maquette : elle masquait les dérapages d'un mois futur ; ici, le futur suit la règle du
    mois courant (§ 2.1).

### Fichiers concernés

- `src/app/models/budget-summary.ts`, `src/app/services/budget.ts`, `src/app/services/month-context.ts` (+ specs)
- `src/app/pages/dashboard/` (page et fonctions partagées) ; widget dans `src/app/components/` selon les conventions
  d'`AGENTS.md` (+ specs)
- `public/i18n/fr.json`, `public/i18n/en.json`
- `src/styles.scss`, `budget-mensuel.scss`, `family-card.scss` (classe `.visually-hidden` seulement)
- `.ai/roadmap.md` (date système au lot 7 ; dette `.visually-hidden` retirée)
- Lecture seule : composant de TASK-040, `budget-equation`, `money-pipe`

### Critères d'acceptation

- C'est fait quand les fonctions pures sont testées sur les cas de la maquette, au minimum :
  - mois courant, familles mixtes (cas `normal`) ; électricité payée plus cher dans Logement (`normalElec` : dérapage
    Logement +50,00 € alors que son réel est sous le prévu) ;
  - 12 catégories, mode catégories (`case12` : 1 400 − 1 130 − 80 = 190,00 €, 86 % engagé ; `case12end` : 55,00 €,
    96 %) ;
  - mois futur et mois préparé sans transaction (2 035 − 0 − 1 176,37 = 858,63 €, 58 % engagé) ;
  - dépassement global (`over`), mois passé en excédent et en déficit, famille mixte d'un mois passé (`pastMixed`),
    part courante vide (`emptyCurrentPart`), mois non préparé avec « Hors budget » exclu des pilules ;
  - bornes : 80 % pile (`ok`), 100 % pile (`neutral`), 99,6 % (99 %), 100,2 % (101 %), dépenses prévues à 0.
- C'est fait quand le widget est testé pour les quatre états, la présence ou non de la ligne « Réservé » (même à 0 €),
  les libellés du résultat, les pluriels, et en anglais.
- C'est fait quand ces cas sont testés : mois non préparé système, futur et passé (repère de temps et disponible réel) ;
  mois futur sans disponible réel ; mois passé sans dépense (« pour ce mois »).
- C'est fait quand chaque jeu de données ne contient que ses propres lignes de budget (identifiants `case-fam-N` et
  `case-cat-N`, distincts de ceux des mocks).
- C'est fait quand le rendu est vérifié au navigateur à 320, 375, 768, 1024 et 1440px, thèmes clair et sombre, FR et
  EN, avec « 99 999,99 € » et « −12 345,67 € » sans débordement ; captures dans la PR.
- C'est fait quand les pilules et le bouton sont utilisables au clavier, avec des cibles ≥ 44px, et que l'information
  n'est jamais portée par la couleur seule.
- C'est fait quand un clic sur une pilule laisse l'utilisateur sur `/dashboard` (test).
- C'est fait quand chaque fichier SCSS du widget reste sous 4 ko dans le build (seuil d'alerte ; 8 ko est bloquant),
  au besoin en découpant le widget en sous-composants, sans relever la limite.
- C'est fait quand aucune couleur, taille ou durée n'est écrite en dur, et que `npm run lint`, `npm run format:check`,
  `npx ng test --no-watch`, `npm run build` et `git diff --check` passent.

### Précisions de la revue PM du plan (2026-12-23)

- « Le mois compte une catégorie fixe » : il existe une catégorie fixe dans une famille de dépense, même sans prévu ce
  mois-là.
- Ajout du token `--num-hero-compact` (`DESIGN_SYSTEM.md` § 5.3) dans `styles.scss` accepté.
- Données de test : `TASK-044-jeux-de-donnees.md` ; en cas de contradiction, la spec prévaut.

### Hors périmètre pour cette tâche

- Carte Revenus, carte prévu / réel, donut, dernières transactions (specs suivantes) ; la cible des ancres des pilules
  est créée par la carte prévu / réel.
- Date système mise à jour sans recharger la page (lot 7).
- Réglage et étiquette de la régularité (livrés par TASK-043) ; aucune étiquette de régularité sur le Dashboard.
- Remplacement de la barre du Budget Mensuel par `app-plan-actual-bar` (tâche dédiée).
- Widgets réarrangeables, interrupteur familles / catégories (v3.1).

### Références

- `DESIGN_SYSTEM.md` § 2 (« Cas de l'en-tête du Dashboard »), § 2.1, § 5.3, § 10 (« Barre prévu / réel »)
- `.ai/domain-model.md` § 3 ; `.ai/roadmap.md` § 6 ; `.ai/product-vision.md` § 13 (décisions du 2026-12-15 et du
  2026-12-21)
- Revue du Projet PM `claude/revue-dashboard-lot-3.md` § 8 à 10
