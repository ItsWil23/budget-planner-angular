# Roadmap — Budget Planner v3

> Plan de livraison. Chaque lot se découpe en tâches assez petites pour être relues en une revue : une tâche = un
> composant, un service ou une correction ciblée, jamais un lot entier d'un coup.
> Chaque tâche se termine par une Pull Request relue avant fusion.
> Dernière mise à jour : 2026-12-23
>
> Vocabulaire (décision du 2026-12-15) : la **Famille** (`Family`) est le niveau haut, la **Catégorie**
> (`Category`) le niveau fin. Avant cette date, ces niveaux s'appelaient catégorie et sous-catégorie.
> Les § 3 à 5 (lots terminés) gardent l'ancien vocabulaire.

## 1. Pourquoi cet ordre

L'ordre de **construction** suit `PRD.md` (Budget Mensuel → Transactions → Dashboard → Catégories → Paramètres),
mais un lot 0 s'intercale avant : le nouveau design system (cartes flottantes, mesh gradient, palettes, typographie,
i18n) restructure des fondations que les écrans déjà construits en phase A (landing, layout, auth, catégories,
transactions) ne respectent pas encore. Continuer sans ce lot ferait cohabiter deux styles visuels dans la même
application.

## 2. Vue d'ensemble

| Lot | Contenu | Statut |
|---|---|---|
| 0 | Fondations design + données + services | Terminé (points 1 à 6 faits ; bascule de langue et menu de compte au lot 5) |
| 1 | Budget Mensuel | Terminé (PR #50, 2026-11-06) |
| 2 | Transactions — finalisation | Terminé pour TASK-025 à TASK-029 (PR #71 fusionnée le 2026-11-23) |
| 3 | Dashboard | À faire |
| 4 | Catégories — reprise | Fait en phase A, à corriger |
| 5 | Paramètres | À faire |
| 6 | Auth & Landing — restyle | Fait en phase A, à restyler |
| 7 | PWA & transverse | À faire |

## 3. Lot 0 — Fondations (bloquant, à faire en premier)

### Design
- [x] **Tokens SCSS remplacés par les variables de `DESIGN_SYSTEM.md`** (`data-theme`, `data-palette`, échelle de
  luminance, palette terracotta, pont de compatibilité temporaire). Fait le 2026-09-28 (`src/styles.scss`).
  Reste à faire dans la foulée : poser `data-theme`/`data-palette` sur `<html>` (`theme.ts`, `index.html`) pour que
  les tokens prennent effet visuellement — sans ça, les écrans restent non stylés (comportement attendu).
- Police Plus Jakarta Sans auto-hébergée + police de secours ajustée en métriques (`DESIGN_SYSTEM.md` § 5.1).
- Mesh gradient de fond : génération bornée, graine jamais dérivée de l'identité. La logique 01a
  est implémentée et validée le 2026-10-01 (`Background`, PRNG mulberry32). La graine vient de `SettingsService`
  via `UserSettings.backgroundSeed` ; plus aucune persistance navigateur (PR #11). Branchement
  visuel 01b implémenté et rendu validé le 2026-10-05 (thèmes clair/sombre, stabilité après rechargement).
- Layout racine : disposition « cartes flottantes », navigation en île pleine hauteur, `100dvh` desktop /
  défilement + tiroir mobile, topbar (titre, sélecteur de mois, menu compte). Correctif du défaut de hauteur de la
  sidebar mobile validé et fusionné le 2026-10-05 (PR #3) : sous 1024px, l'hôte est retiré du flux avec
  `display: contents`, sans masquer le tiroir. Topbar, coquille (PR #25) et finitions (PR #26) faites :
  hamburger dans la topbar, topbar sticky, défilement mobile,
  voile `--overlay-scrim` (`DESIGN_SYSTEM.md` § 4.6), cibles tactiles 44px, × du tiroir actif jusqu'à 1023px,
  `aria-label` / `aria-expanded` traduits. Titre de page et sélecteur (PR #28), navigation mobile (PR #29) faits.

### Données & services
- Interfaces mises à jour selon `.ai/domain-model.md` : `Transaction.subcategoryId` obligatoire, `BudgetLine`,
  `RecurringRule`, `BudgetMonth`, `UserSettings` étendu (`palette`, `backgroundSeed`, `language`).
- [x] Montants convertis en entiers (centimes) dans les mocks et les modèles (PR #9, #10).
- Squelettes de services : `BudgetService` et `RecurringRuleService` à faire ; `SettingsService` (PR #11) et
  `MonthContextService` (PR #12) faits ; `CategoryService`/`TransactionService` adaptés aux centimes (PR #10).
- Bibliothèque i18n runtime installée : Transloco 8.4.0 (PR #14). Extraction faite pour la landing (PR #16) ; restent
  auth, catégories, transactions (voir point 5 ci-dessous).

### Ordre de réalisation du lot 0 (décidé le 2026-10-05)

Une branche et une PR par tâche, une seule en revue à la fois (`workflow.md` § 2).

1. Remettre `npm test` au vert (7 échecs préexistants : assertion de titre obsolète, providers `ActivatedRoute`
   manquants, locale `fr-FR` absente, fixture `CategoryCard` incomplète).
2. Police Plus Jakarta Sans auto-hébergée.
3. Modèles et mocks en centimes (`domain-model.md`), puis `SettingsService` : transfert de `backgroundSeed` vers
   `UserSettings` et suppression de la persistance `localStorage` de `Background`. Fait (PR #9 à #11).
4. `MonthContextService`. Fait (PR #12), mois système par défaut.
5. Bibliothèque i18n : faite (PR #14). Extraction des chaînes UI faite pour la landing (PR #16), l'auth (PR #19),
   les catégories (PR #20), les transactions (PR #21) et la sidebar (PR #23). Les libellés de données mockées (noms de
   transactions et de catégories) ne sont pas traduits : données utilisateur, pas interface (décision validée).
5bis. `UserService` : la sidebar n'importe plus `MOCK_USER` (règle d'accès aux mocks, AGENTS.md). Fait avant la topbar.
6. Topbar et navigation : coquille (PR #25), finitions (PR #26), titre et sélecteur (PR #28), navigation mobile (PR #29) faits.
   Le panneau mois/année et le menu compte accessible restent au lot 5.

**Definition of done** : un écran vide (ex. squelette de page) affiche déjà le bon fond, la bonne typographie, la
bonne navigation, et bascule thème/palette/langue depuis un état global fonctionnel.

*Clôture du lot 0 (2026-10-20)* : la bascule de langue et le menu de compte dépendent des Paramètres (lot 5). Le lot 0 est clos sans elles.

## 4. Lot 1 — Budget Mensuel (écran cœur)

- Tables catégorie → sous-catégories, saisie du prévu au niveau sous-catégorie (`BudgetLine.plannedAmountCents`),
  catégorie toujours agrégée automatiquement, réel agrégé en regard aux deux niveaux.
- Bandeau d'allocation : revenus prévus, dépenses prévues, montant non encore alloué.
- Barre de progression prévu/réel par ligne, statut `under` / `on-track` / `over` (seuils `domain-model.md` § 3).
- Ouverture d'un mois : génération semi-automatique des lignes depuis les `RecurringRule` actives.
- Solde d'ouverture reporté automatiquement du mois précédent, ajustable manuellement
  (`BudgetMonth.openingBalanceOverridden`).

### Ordre de réalisation du lot 1 (décidé le 2026-10-22)

Une branche et une PR par tâche, une seule en revue à la fois (`workflow.md` § 2). Décisions de modèle prises en
amont, lors de la revue de code du lot 0 : identifiants de montant suffixés `Cents` partout (`domain-model.md`
§ 2), formule du montant non alloué (`domain-model.md` § 3), portée de la cascade du solde d'ouverture
(`domain-model.md` § 4), prévu saisi au niveau sous-catégorie comme en v2, catégorie toujours agrégée
automatiquement (`domain-model.md` § 2, `BudgetLine`, corrigé le 2026-10-23), suppression/archivage des
catégories traité au lot 4 (§ 7).

0. [x] `chore/strict-typescript` : activer `strict` et `strictTemplates` dans la configuration TypeScript. Fait le
   2026-10-23 (PR #34). Dette relevée en revue du 2026-10-22.
1. [x] `feat/lot1-budget-models` : modèles `BudgetLine`, `RecurringRule`, `BudgetMonth`, type `BudgetLineStatus`,
   constante des seuils et fonction pure de statut, avec tests. Fait le 2026-10-28 (PR #35).
2. [x] `TransactionService` : `monthKey` dérivé de `date`, sélection des transactions d'un mois, `amountEuros` retiré
   de l'état, mocks étalés sur `2026-07` à `2026-12`. Fait le 2026-11-03.
3. [x] `RecurringRuleService` : lecture seule, règles actives d'un mois ; pas d'interface de gestion dans cette tâche.
   Fait le 2026-11-03.
4. [x] `BudgetService` (4a) : état des `BudgetLine`, unicité par mois/sous-catégorie, saisie du prévu (euros vers
  centimes). Fait le 2026-11-03 (PR #40).
  [x] `BudgetService` (4b) : ouverture idempotente d'un mois depuis les `RecurringRule` actives. Fait le
  2026-11-03 (PR #41).
5. [x] `BudgetService` : réel et statut par sous-catégorie et par catégorie agrégée (`domain-model.md` § 3),
   totaux du bandeau d'allocation. Fait le 2026-11-03 (PR #42).
6. [x] `BudgetService` : solde d'ouverture reporté depuis la clôture réelle, ajustable, avec cascade qui reprend après
   un mois override et retour au calcul automatique. Fait le 2026-11-03 (PR #43).
7. [x] Formateur monétaire centralisé (`MoneyPipe`), basé sur `SettingsService` (devise, locale), signes `+`/`−`
   (`DESIGN_SYSTEM.md` § 4.1). Fait le 2026-11-03 (PR #44).
8. [x] Tokens sémantiques en thème clair, dont `--color-warn` (`DESIGN_SYSTEM.md` § 4.3) — couleurs validées
  visuellement le 2026-11-03 et implémentées. Fait le 2026-11-03 (PR #45).
9. [x] Composant `ui/progress-bar`. Fait le 2026-11-03 (PR #46).
10. [x] Page : bandeau d'allocation, lecture seule. Fait le 2026-11-03 (PR #47).
11. [x] Page : table catégorie → sous-catégories, réel en regard aux deux niveaux, barres de progression,
  signalement d'une catégorie sans sous-catégorie. Fait le 2026-11-05 (PR #48).
12. [x] Page : saisie inline du prévu **au niveau sous-catégorie** (le total de la catégorie se recalcule
  automatiquement), avec validation (montant minimal `0.01`, pas `0.1` — piège relevé en revue du
  2026-10-22 sur `TransactionForm`, voir Lot 2). Fait le 2026-11-06 (PR #49).
13. [x] Page : préparation explicite du mois (récurrences actives), solde d'ouverture et ajustement manuel. Le
  sélecteur de mois ne l'initialise pas automatiquement. Contrôle final à 375px, thèmes clair et sombre. Fait le
  2026-11-06 (PR #50).

**Definition of done** : un mois complet peut être planifié de bout en bout, sans dépendre du Dashboard.

### Suivis décidés après le Lot 1

Ces sujets sont hors des 13 tâches clôturées et seront découpés en specs séparées, une à la fois :

- [x] **TASK-014 — formatage monétaire exact dans `MoneyPipe`** : formatage direct depuis les centimes sûrs. Fait le 2026-11-06 (PR #51).
- [x] **TASK-015 — saisie exacte du prévu** : parsing direct en centimes, garde-fous sur les agrégats et préparation récurrente atomique. Fait le 2026-11-09 (PR #52).
- [x] **TASK-016 — saisie exacte des transactions** : saisie et stockage en centimes exacts ; prévalidation des agrégats réels et de la cascade avant mutation. Fait le 2026-11-09 (PR #53).
- [x] **TASK-017 — layout partagé pleine largeur** : le conteneur des pages `MainLayout` utilise toute la largeur disponible ; les contenus étroits gardent des limites locales. Fait le 2026-11-16 (PR #54).
- [x] **TASK-018 — solde de clôture budgétée** : calcul exact en centimes et synthèse du mois par équation, avec préparation et ajustement du solde d'ouverture. Fait le 2026-11-16 (PR #55).
- [x] **TASK-019 — versionner et synchroniser les règles récurrentes** : nouvelles versions effectives au mois système suivant; synchronisation facultative des mois préparés concernés, en préservant les montants manuels et les effacements à zéro. Fait le 2026-11-16 (PR #57).
- [x] **TASK-020 — dialogue de gestion des règles récurrentes** : création en tête, liste défilante, édition dans le même dialogue, actions accessibles par menu; date d'effet localisée et choix de synchronisation seulement pour une série existante. Dépend de TASK-019. Fait le 2026-11-16 (PR #59).
- [x] **TASK-021 — grille Budget Mensuel sur grand écran** : cartes plafonnées à 30rem et groupe centré ; nettoyage SCSS mesuré. Fait le 2026-11-16 (PR #61).
- [x] **TASK-022 — grille adaptative des catégories selon la largeur** : nombre de colonnes selon la largeur (5 au maximum), groupes conservés, bascule en colonnes équilibrées dans le cas des grandes catégories. Fait le 2026-11-17 (PR #62).
- [x] **TASK-023 — menu contextuel des actions d'une règle récurrente** : remplacer la ligne dépliable par un menu accessible clavier et tactile, comme prévu initialement pour TASK-020. Fait le 2026-11-17 (PR #63).
- [x] **TASK-024 — cartes étroites sous 340px** : choix d'affichage des noms de catégories et sous-catégories (ellipse, deux lignes ou montants sous le nom), sans coupure lettre par lettre. Fait le 2026-11-17 (PR #64).
- **Validation appareil réel (reportée) :** test du clavier numérique mobile et du signe négatif en attente d'accès à un téléphone ; non bloquant pour la clôture du Lot 1, à reprendre après quelques lots.
- **Clôture du lot 1 (2026-11-18)** : definition of done atteinte ; la validation appareil réel reste reportée et non bloquante.

## 5. Lot 2 — Transactions (finalisation)

Déjà fait en phase A : liste, modal, formulaire d'ajout, filtrage catégorie/sous-catégorie. Interface de gestion des `RecurringRule` depuis Budget Mensuel livrée (TASK-020, TASK-023).

### Ordre de réalisation du lot 2 (décidé le 2026-11-18)

Une branche et une PR par tâche, une seule en revue à la fois (`workflow.md` § 2). Spec produite pour chaque tâche avant son démarrage.

1. [x] **TASK-025 — liste et formulaire par mois** : liste filtrée sur le mois sélectionné (`MonthContextService`) ; date par défaut = date du jour en heure locale, quel que soit le mois sélectionné ; après un ajout, le mois affiché bascule sur celui de la transaction (décisions du 2026-11-18). Fait le 2026-11-18 (PR #65).
2. [x] **TASK-026 — service de transactions** : `update` et `remove` ; dérivation du `type` déplacée de `TransactionForm` vers `TransactionService` ; précontrôle des agrégats et de la cascade du solde avant mutation (comme `assertTransactionAddable`). Testable sans interface. Fait le 2026-11-18 (PR #67).
3. [x] **TASK-027 — édition et suppression**, découpée le 2026-11-18 (PR #69 fusionnée) :
   - **027a** : composant partagé `row-menu`, extrait du menu de TASK-023 sans changement visuel ;
   - **027b** : édition d'une transaction (menu « ⋯ », formulaire en mode édition, `update` après précontrôle) ;
   - **027c** : suppression avec confirmation, annulation possible pendant 10 secondes (`restore`).
4. [x] **TASK-028 — catégorie sans sous-catégorie** : visible mais désactivée dans le formulaire, avec explication et lien vers la page Catégories (PR #70 fusionnée).
5. [x] **TASK-029 — styling Transactions** : liste responsive, formulaire harmonisé, sélecteur partagé et calendrier journalier (PR #71 fusionnée le 2026-11-23).
6. [ ] **TASK-030 (optionnelle) — pagination et tri** : non bloquants pour la definition of done du produit.

Écarts relevés en revue de code du 2026-10-22, état au 2026-11-18 :

- Liste non filtrée par mois : **résolu** par TASK-025 (PR #65).
- Date par défaut calculée via `toISOString()` (UTC) : **résolu** par TASK-025 (PR #65).
- Montant minimal `Validators.min(0.1)` : **résolu** par TASK-016 (saisie en centimes via `parseEurosInput`, tout centime positif accepté).
- Génération de l'`id` : **déjà faite** dans `TransactionService.add()`. Dérivation du `type` dans `TransactionForm` : **résolue** par TASK-026 (PR #67).

## 6. Lot 3 — Dashboard

Décisions de la revue de conception du 2026-12-07.

Prérequis : TASK-038a (type `saving`, domaine et calculs), TASK-038b (type `saving`, interface), TASK-041 (vocabulaire
Famille → Catégorie, fait le 2026-12-21), TASK-042 (régularité et charges fixes, fait le 2026-12-21), TASK-039a
(décisions UI dans `DESIGN_SYSTEM.md`, fait le 2026-12-21), TASK-039b (contrastes, police, mouvement réduit et
petites largeurs, fait le 2026-12-21), TASK-043 (régularité dans l'interface, fait le 2026-12-23).

TASK-044 (en-tête), en deux PR : 044a (domaine et fonctions partagées) livrée le 2026-12-23 ; 044b (widget) à faire.

- En-tête fixe en forme d'équation : dépenses prévues − dépenses réelles − réservé aux charges fixes = reste à
  dépenser ; épargne sur sa ligne ; barre globale de l'engagé ; dérapages en une ligne cliquable ; disponible réel en
  secondaire. États : non préparé, en cours, terminé (bilan), futur.
- Une carte KPI « Revenus » (réel principal, prévu en regard).
- Prévu / réel par famille ou par catégorie selon le nombre de familles (6 lignes au maximum), détail via le Budget
  Mensuel.
- Répartition des dépenses réelles en donut (5 parts + « Autres »), légende en tableau accessible.
- 5 dernières transactions, « Voir tout » et ajout rapide (fenêtre de saisie existante).
- Composant barre prévu / réel (TASK-040, fait le 2026-12-21), palette catégorielle de 10 teintes.
- Graphiques sans bibliothèque (SVG et CSS), sous réserve d'un essai concluant.
- Règles d'affichage : `DESIGN_SYSTEM.md`, section « Dashboard — règles d'affichage ».
- v3.1 : widgets réarrangeables, catégories dépliables, échéances à venir, évolution sur 6 mois, interrupteur
  familles / catégories.

**Contrainte transverse** : chaque bloc est un composant autonome, sans connaissance de sa position — condition
posée dès la v3 pour permettre la grille réarrangeable de la v3.1 (`product-vision.md` § 14).

## 7. Lot 4 — Catégories (reprise)

- Famille sans catégorie signalée comme **incomplète**, pas un état vide neutre (`domain-model.md` § 2).
- Catégorie proposée par défaut à la création d'une famille (champ pré-rempli, supprimable).
- Palette catégorielle produite, voir `DESIGN_SYSTEM.md` § 4.5.
- Restyle selon le nouveau design system (îles, tokens).

Écarts relevés en revue de code du 2026-10-22, à corriger dans ce lot :

- Suppression bloquée et remplacée par un archivage (`archived`) quand la famille ou la catégorie porte au
  moins une transaction, avec message explicite (`domain-model.md` § 2, décision du 2026-10-22).
- `addCategory` génère son id dans le composant (`cat-${Date.now()}`) plutôt que dans `CategoryService` ; à
  déplacer dans le service à cette occasion.
- Renommage `Category.name` → `label`, ajout de `Family.icon?`, pour correspondre à `domain-model.md` § 2.
- Remplacement des `$any($event.target)` du template par un typage explicite (`HTMLInputElement` /
  `HTMLSelectElement`).
- Token CSS manquant `--color-accent-surface` (anneau de focus invisible) à définir ou remplacer avant le restyle.
- Édition en ligne d'une catégorie à aligner sur la convention de TASK-013 : Entrée enregistre ; Échap et sortie
  du champ annulent (aujourd'hui, Échap et la sortie du champ enregistrent ; constaté en TASK-034).
- Page Catégories à 320px : cartes rognées à droite et boutons de suppression hors écran
  (défaut constaté pendant TASK-041, déjà présent avant).
- Suppression d'une catégorie : ses lignes de prévu restent comptées dans la famille (lignes orphelines). Depuis
  TASK-042, supprimer une catégorie fixe non soldée augmente à tort le reste à dépenser. À corriger avec
  l'archivage : aucune ligne orpheline, et une catégorie archivée garde sa régularité et sa réserve.
- Liste déroulante partagée : dans le formulaire de transaction et les règles récurrentes, le nom accessible du
  champ n'inclut pas la valeur choisie (constaté en TASK-043).
- `budget-mensuel.scss` : 7,66 ko pour une limite bloquante de 8 ko. À alléger avant le remplacement de la barre de
  progression, par exemple en partageant `.visually-hidden`, dupliquée dans `family-card.scss`. Ne pas relever la
  limite.
- Liste déroulante partagée : le seuil d'ouverture vers le haut (280px) ne tient pas compte de la barre du bas ; sur
  mobile, le panneau de régularité peut passer dessous de 14px au plus (constaté en TASK-043).

## 8. Lot 5 — Paramètres

- Thème (sombre / clair / système), palette (5 options), langue (FR/EN), devise (affichage seul).
- Réinitialisation des données (mock).
- Menu compte dans la topbar : accès aux paramètres + déconnexion (composant accessible : Échap, piège de focus).
- Bascule de langue (FR/EN) dans les paramètres : reportée depuis la définition de fin du lot 0.
- Panneau de sélection mois/année (fenêtre flottante, navigation par année) : même socle accessible que le menu de compte, construit une fois pour les deux.

Écarts relevés en revue de code du 2026-10-22, à corriger dans ce lot :

- `Theme` gère son propre signal sans lire `SettingsService.settings().theme` ; `data-palette` et `lang` sont
  figés en dur dans `index.html`, `LOCALE_ID` figé à `fr-FR` dans `app.config.ts` : à unifier derrière
  `SettingsService`.
- `ThemeMode` n'a pas de valeur `'system'` alors que `UserSettings.theme` en prévoit une : à aligner.

## 9. Lot 6 — Auth & Landing (restyle)

Fonctionnellement déjà faits en phase A. Restent : adaptation au nouveau design system, i18n des textes en dur,
et pour la landing — pattern hero + aperçu produit (amélioration déjà notée comme différée dans le journal
`.ai/archive/refonte-angular.md`, à reprendre maintenant que le Dashboard va exister).

Écarts relevés en revue de code du 2026-10-22, à corriger dans ce lot :

- `User.id` est un `number` ; `domain-model.md` § 5 impose des identifiants `string` (UUID) partout.
- Token CSS manquant `--color-accent-shadow` dans `auth.scss` (anneau de focus invisible), à remplacer par un
  token existant du design system.

## 10. Lot 7 — PWA & transverse

- Manifest, icônes, service worker minimal.
- Lazy loading des routes (`loadComponent`).
- Vérification accessibilité : contrastes, focus visible, cibles tactiles ≥ 44px, `prefers-reduced-motion`.
- Vérification mobile-first sur tous les écrans (aucune fonction dépendante du survol seul).
- Menu latéral (768 à 1023 px) : focus déplacé dans le menu à l'ouverture, rendu au bouton hamburger à la fermeture,
  fermeture par Échap (constaté en TASK-034).
- Mois et jour système figés au démarrage de l'application : après minuit, « Jour N sur M », le mois courant et la
  réserve des charges fixes ne changent qu'au rechargement (constaté en TASK-044).

## 11. Backlog de parité v2 → v3

État des fonctionnalités de la v2 (référence fonctionnelle gelée) face à la v3. « Abandonné » = décision actée dans
`product-vision.md` § 6, pas un oubli.

| Fonctionnalité v2 | Statut v3 |
|---|---|
| Dashboard : revenus / charges prévues / dépenses réelles / solde / reste à vivre | À refaire (lot 3), formules revues (`domain-model.md` § 3) |
| Dashboard : répartition par catégorie | À refaire (lot 3) |
| Dashboard : 5 dernières dépenses | À refaire (lot 3) |
| Sélecteur de mois synchronisé sur toute l'app | Fait (PR #12, #28) ; panneau mois/année reporté (lot 5) |
| Page Budget mensuel / Overview | À refaire, restructurée (lot 1) — la version v2 « n'est pas bien réussie » (saisie sans retour visuel) |
| Table `budget_lines` (prévu/réel) | Reprise avec révision : `actual_amount` supprimé, toujours recalculé (`domain-model.md` § 1 et § 7) |
| Mode simple / mode avancé (planification fine) | ❌ Abandonné — un seul parcours |
| Transactions prévisionnelles (`is_planned`) | ❌ Abandonné — remplacé par `BudgetLine` |
| Comptes (`accounts`, solde initial) | ❌ Abandonné — remplacé par `BudgetMonth.openingBalanceCents` |
| Familles/catégories personnalisées | Repris (lot 4), invariant catégorie obligatoire ajouté |
| Transactions : saisie réelle, catégorisation | Repris (lot 2) |
| Paramètres : switch planification fine | ❌ Abandonné avec le mode avancé |
| Mode sombre | Repris et étendu (5 palettes au lieu d'un thème unique) |
| Dépenses récurrentes automatiques | Nouveau en v3 (lot 1/2, `RecurringRule`) — absent de la v2 |
| Graphiques interactifs prévu vs réel | Repris (lot 3), forme revue (barres + donut) |
| Export CSV | Non traité — jamais implémenté en v2, hors périmètre v3 |
| Support multilingue | Nouveau en v3 (lot 0) — la v2 ne l'avait pas |

## 12. Hors périmètre (rappel)

Multi-comptes, mode avancé, import CSV, agrégation bancaire, budget partagé, application native, multi-devise,
constructeur de graphiques sur mesure, navigation personnalisable. Détail et justification :
`.ai/product-vision.md` § 6 et § 14.

## 13. État des lieux au 2026-12-07

- Lots 0, 1 et 2 terminés (fondations, Budget Mensuel, Transactions).
- Lots 3 à 7 à faire : Dashboard, Catégories (reprise), Paramètres, Auth & Landing (restyle), PWA & transverse.
- Outillage transverse : CI, Dependabot et lint en place ; Prettier en place (TASK-035).
- Outillage IA actuel : PM sur Claude Web (Opus), IA dev sur Claude Code (Sonnet) — voir `.ai/workflow.md` § 1.
- Documents de contrat à la racine : `PRD.md`, `ARCHITECTURE.md`, `DESIGN_SYSTEM.md`, `AGENTS.md`, `CLAUDE.md`.
