> **ARCHIVÉ le 2026-12-04** — journal de la période mentor (juillet–septembre 2026), conservé pour l'historique ; les routes, la cartographie et la stratégie backend qu'il décrit ne sont plus à jour.

# Journal de refonte Angular — budget-planner

## Phase actuelle
Phase A (frontend statique) en cours. Écrans 1 (landing), 2 (layout + navigation), 3 (auth) et 4 (categories) terminés et mergés dans main.

## Stratégie de refonte (décision utilisateur, 2026-07-22)
- **Phase A — Frontend statique** : reconstruire tous les écrans avec des données mockées typées (fichiers de mocks + interfaces calquées sur le modèle réel). Objectif : valider/améliorer le visuel.
- **Phase B — Dynamique** : services, signals partagés, récupération de données (Supabase), formulaires fonctionnels.
- Règle : jamais de données en dur dans les templates → mocks typés séparés pour faciliter la phase B.

## Cartographie (validée)
- Routes : / (landing page), /auth/login, /auth/register, /dashboard, /transactions, /budget-mensuel, /categories, /accounts, /settings
- Transverse : Sidebar/Navigation, MonthSelector (état global), ThemeSwitch (dark mode), modales
- Modèle : Account, Category→Subcategory, Transaction, BudgetMonth→BudgetLines
- Agrégations côté Supabase (RPC) : get_budget_aggregation, get_dashboard_aggregation, get_real_expenses, get_category_aggregation, get_recent_expenses
- État global Zustand → à remplacer par services Angular + signals
- Pas d'autres fonctionnalités cachées (drag & drop etc. hors périmètre pour l'instant)

## Ordre de construction retenu (par dépendances)
1. Landing (/) — statique
2. Layout + navigation (Sidebar, routes, dark mode)
3. Auth
4. Accounts (CRUD simple)
5. Categories (CRUD hiérarchique)
6. Transactions
7. Budget mensuel
8. Dashboard (agrège tout → en dernier)
9. Settings (indépendant)

## Étapes validées
- 2026-07-22 : Cartographie de l'existant (écrans, routes, modèle de données, état global)
- 2026-07-27 : Exercice prérequis validé (interface + mocks typés, @for/track, @if/@else) dans test-component
- 2026-07-27 : Structure de dossiers décidée : pages/ (écrans routés), components/ (réutilisables, subdiviser ui/+layout/ plus tard), models/ (interfaces), mocks/ (données phase A), services/ (phase B). Journal déplacé dans ce repo (source de vérité unique).
- 2026-07-27 : Workflow Git acté (GitHub Flow, dev abandonné). Design tokens écrits par le mentor (exception acceptée : design system ≠ apprentissage Angular) dans styles.scss — à valider visuellement par l'utilisateur.
- 2026-07-27 : Design tokens validés (test .dark OK), commités et pushés. Accès navigateur aux pages protégées de l'ancien site OK (utilisateur connecté).
- 2026-07-27 : Écran 1 landing page terminé et mergé dans main (feat/landing-page). Revue visuelle faite : pattern container + 65ch, cartes améliorées, transitions corrigées (sur état de base, pas :hover).
- 2026-08-05 : Écran 2 layout + navigation terminé et mergé dans main (feat/layout-navigation). Contenu : routes squelettes (layout route pathless + children + wildcard), MainLayout (sidebar + main + router-outlet), Sidebar (nav sémantique, routerLink/routerLinkActive), Theme service (premier signal + effect + DOCUMENT), ThemeSwitch animé adapté d'Uiverse. Page /accounts volontairement reportée.
- 2026-08-05 : Écran 3 auth terminé et mergé dans main (feat/auth). Deux routes (/auth/login, /auth/register) avec un seul composant + signal mode alimenté par ActivatedRoute. Formulaire statique (phase A) avec labels corrects, autocomplete, bouton OAuth placeholder désactivé. Zones de message mockées (signal mockState). Liens de bascule plutôt qu'onglets (décision UX). Correction boutons landing page (routerLink) + reset box-sizing global.
- 2026-08-05 : Écran 4 categories terminé et mergé dans main (feat/categories). CRUD hiérarchique Category→Subcategory. Composant CategoryCard réutilisable avec @Input (category, subcategories) + @Output (editCategory, deleteCategory, addSubcategory, editSubcategory, deleteSubcategory). Page Categories orchestratrice avec signals (categories, subcategories) et filtrage. Édition inline (catégories + sous-catégories). Icônes SVG (gris pour edit, rouge pour delete — convention UX moderne). Grille responsive 3 colonnes (auto-fill minmax). Gestion état vide ("Aucune sous-catégorie"). Premier composant avec communication parent-enfant.
- 2026-08-07 : Sidebar responsive terminée et mergée dans main (feat/responsive-sidebar). Mobile (< 768px) : sidebar en position fixed hors écran, bouton hamburger pour ouvrir, backdrop semi-transparent, bouton X dans header sidebar, fermeture auto au clic lien/backdrop, padding contenu réduit. Desktop (≥ 768px) : sidebar persistante, pas de hamburger/X. Animations : sidebar slide (transform 0.3s), hamburger fade avec timing différencié (disparition instantanée, réapparition après 0.3s). Compétences : media queries, viewChild (accès composant enfant), position fixed + absolute, transitions CSS conditionnelles, responsive design patterns modernes.
- 2026-10 : Lot 0 (fondations), points 3 et 4 du roadmap livrés : montants en centimes et `MoneyService` (PR #9, #10), `SettingsService` et graine du fond sortie de `localStorage` (PR #11), `MonthContextService` avec mois système par défaut (PR #12).
- 2026-10 : Lot 0, suite : i18n Transloco (PR #14), extraction landing, auth, catégories, transactions et sidebar (PR #16, #19, #20, #21, #23), `UserService` sans mot de passe dans le mock (PR #22), `rootDir` de `tsconfig.spec.json` (PR #24), topbar coquille et finitions (PR #25, #26). Titre de page et sélecteur (PR #28), navigation mobile (PR #29). Lot 0 clos le 2026-10-20.
- 2026-11-06 : TASK-013 du lot 1 implémentée et revue : préparation explicite du mois, report et ajustement du solde d'ouverture, îles côte à côte sur desktop et empilées sur mobile. Conversion d'entrée et préremplissage validés en centimes exacts, y compris aux limites sûres. Vérification visuelle claire/sombre et responsive effectuée ; typechecks, 396 tests et build réussis. Spec archivée ; PR #50 mergée dans main. Le Lot 1 est clôturé.
- 2026-11-06 : Revue post-Lot 1 : conteneur partagé pleine largeur, limites locales ; Budget Mensuel reçoit le seul KPI de clôture budgétée (ouverture + revenus prévus − dépenses prévues), une grille de catégories adaptative et un dialogue de gestion des récurrences avec actions en menu contextuel. Formatage monétaire exact, noms sous 340px et nettoyage CSS sont des suivis distincts. Vérification du clavier sur téléphone mise en attente.
- 2026-11-09 : TASK-014 : `MoneyPipe` formate directement les centimes sûrs, sans flottant en euros ; exactitude vérifiée aux bornes positives et négatives (PR #51, 421 tests). La saisie Prévu puis Transaction est prévue dans TASK-015 et TASK-016.
- 2026-11-09 : TASK-015 : saisie du prévu parsée en centimes exacts ; garde-fou atomique des agrégats dans `setPlannedAmount()` et `openMonth()`, messages distincts pour saisie/agrégat. PR #52 mergée ; 453 tests.
- 2026-11-09 : TASK-016 : formulaire Transaction parsé en centimes exacts, `TransactionInput` porte `amountCents`, et le précontrôle refuse les agrégats réels/clôtures non sûrs avant mutation. PR #53 mergée ; 490 tests. Les limites SCSS et l'absence de lint configuré restent inchangées.
- 2026-11-16 : TASK-017 : le conteneur partagé utilise toute la largeur disponible et les limites de lecture restent locales. PR #54 mergée.
- 2026-11-16 : TASK-018 : synthèse de clôture budgétée ajoutée avec calcul exact en centimes, équation mensuelle et rail de préparation. PR #55 mergée ; 512 tests passent. Spec archivée.
- 2026-11-16 : TASK-019 : versionnage des règles récurrentes au mois système suivant et synchronisation facultative des mois préparés, sans perdre les changements manuels ni les suppressions à zéro. PR #57 mergée ; 531 tests passent. Spec archivée.
- 2026-11-16 : TASK-020 : dialogue de gestion des règles récurrentes depuis Budget Mensuel, avec fin de période choisie dans un sélecteur mois/année et choix de synchronisation seulement pour une série existante. PR #59 mergée ; 573 tests passent. Spec archivée.
- 2026-11-23 : TASK-029 : liste Transactions responsive, formulaire restylé, sélecteur partagé et calendrier journalier. PR #71 fusionnée (`4d9b15b`) ; build, deux vérifications TypeScript et 707 tests réussis. Vérification navigateur FR/sombre de 375 à 1280 px sans débordement horizontal ; avertissements de budgets build à suivre. Spec archivée.
- 2026-09-18 (en cours) : Écran 6 Transactions, branche feat/transactions. TransactionList (table 5 colonnes, pastilles couleur+icône, montants colorés income/expense, locale fr-FR via LOCALE_ID). Composant Modal générique (overlay + panel + ng-content, fermeture bouton ×/backdrop avec stopPropagation, pas de shadow ni titre — décisions UX alignées sur l'inspiration Sam's Finance App). TransactionForm en Reactive Forms typés (FormBuilder.nonNullable, FormControl explicite pour amount en number|null, Validators required/min) : génération id via crypto.randomUUID(), déduction du type depuis la catégorie choisie, filtrage dynamique des sous-catégories via valueChanges + takeUntilDestroyed (souscription dans le constructeur = contexte d'injection valide). Ajout de transaction au signal via update() (jamais set/push, immutabilité). Refactor important : @if déplacé du Modal (template) vers le parent Transactions (autour de <app-modal>) pour que TransactionForm soit détruit/recréé à chaque ouverture — élimine le besoin de réinitialiser manuellement filteredSubcategories. Modal ne porte plus d'@Input isOpen (sa présence dans le DOM IS l'état ouvert).

## Décisions design (phase A)
- Accent unique emerald (abandon du duo blue/emerald de l'ancien code) — à valider sur la nav.
- Tokens sémantiques financiers séparés : --color-income / --color-expense (≠ accent/danger).
- Dark mode par classe .dark sur <html> ; seuls couleurs + ombres redéfinies (jamais radius/spacing).
- Signature visuelle conservée : arrondis généreux, ombres douces, palette slate.
- Amélioration différée (fin phase A) : aperçu produit avec données fictives dans le hero de la landing (pattern « hero + product preview ») — attendre que le dashboard existe.
- Landing : pattern « bandes pleine largeur + .container interne (max-width 72rem) + paragraphes 65ch ». Cartes features améliorées vs original (surface + ombre + hover lift) → base du futur composant Card.
- Auth : inscription simplifiée (email + double mot de passe uniquement, pas de nom/prénom/date de naissance — décision RGPD/YAGNI). OAuth Google prévu (bouton désactivé en phase A, connexion Supabase en phase B). Lien de bascule login/register plutôt qu'onglets (action principale mise en avant).

## Compétences acquises
- Bases Angular (cours OpenClassrooms « Débutez avec Angular »)

## Compétences à travailler (prérequis immédiats — priorités phase A)
- [x] SCSS : variables CSS, Flexbox, Grid, nesting, dark mode, media queries
- [x] TypeScript de base (interfaces, types)
- [x] @Input/@Output + EventEmitter (communication parent-enfant)
- [x] Standalone components, control flow @if/@for
- [x] Routing : routes enfants, layout route pathless, pathMatch, wildcard, routerLink/routerLinkActive, paramètres de route
- [x] Premier signal + effect + inject(DOCUMENT) (service Theme)
- [x] ActivatedRoute : lecture de segments d'URL (snapshot.url)
- [x] viewChild : accès à un composant enfant depuis le parent
- [x] Media queries : responsive design mobile/desktop
- [x] Reactive Forms typés (FormBuilder.nonNullable, FormControl explicite, Validators, getRawValue vs value)
- [x] RxJS minimal (valueChanges, pipe, subscribe, takeUntilDestroyed + contexte d'injection/DestroyRef)
- [ ] (Phase B) Signals avancés (computed)
- [ ] Lazy loading des routes (loadComponent) — à appliquer en fin de phase A

## Workflow Git (à suivre par le mentor à chaque étape)
- Stratégie : GitHub Flow — `main` toujours stable, une branche `feat/...` par implémentation, merge dans `main` après validation en revue. (`dev` abandonné tant qu'il n'y a pas de déploiement — à reconsidérer en phase déploiement.)
- Le mentor indique les moments opportuns de commit/push/merge + suggère le message ; l'utilisateur tape lui-même les commandes.
- Commit = état cohérent qui compile, une unité logique par commit.
- Messages : anglais, Conventional Commits (feat/fix/style/refactor/chore/docs).
- Push : fin de session + avant merge. Merge dans main : après validation mentor.

## Blocages
- (aucun)

## Prochaine étape
Lot 0 clos (2026-10-20). Lot 1 (Budget Mensuel) clôturé après la fusion de TASK-013 (PR #50) ; TASK-014, TASK-015 et TASK-016 sont mergées (PR #51 à #53). TASK-017 à TASK-019 sont mergées (PR #54 à #57) ; leurs specs sont archivées. TASK-020 est mergée (PR #59) ; sa spec est archivée. Le filtre mensuel des transactions reste un écart du Lot 2. La grille Budget Mensuel, les noms sous 340px et le nettoyage CSS restent des suivis distincts décidés après le Lot 1. Lot 2 : sous-catégorie obligatoire, corrections de date locale et minimum à 0,01 €, édition/suppression et styling. Lot 5 : bascule de langue, menu de compte et panneau mois/année. Pagination et tri restent différés.

### Écran 5 Transactions — décisions UX (2026-08-24)
- Référence d'inspiration validée par l'utilisateur : Sam's Finance App — https://sams-finance-app.onrender.com/transactions (repo : https://github.com/samabati/finance-app)
- Structure retenue : card list des transactions du mois (colonnes d'infos), pagination avec nombre d'items par page ajustable, filtres/tri (par date, catégorie, sous-catégorie, type — combinaisons sauvegardables envisagées), bouton « Nouvelle Transaction » au-dessus de la liste ouvrant un modal/formulaire.
- Modal assumé (même s'il cache la liste) — préféré au formulaire inline discuté précédemment.
- Mobile-first : l'affichage doit rester propre en mobile comme en desktop.
- Hors périmètre phase A : planification fine / transactions prévisionnelles (discussion reportée en phase B).

En attente : Accounts (reporté, nécessite discussion sur la structure des données et l'intégration avec Transactions).

## Notes pédagogiques
- Compris (avec aide) : MonthSelector = service + signal car source de vérité unique partagée entre écrans (équivalent du store Zustand).
- Acquis : grid auto-fit/minmax (trouvé seul, mieux que la consigne), tokens, nesting SCSS, encapsulation des styles composant.
- À surveiller : tendance YAGNI (propriétés CSS « au cas où » — footer relative conservé malgré avertissement) ; confusion initiale aération verticale vs largeur de ligne (résolu avec pattern container + 65ch).
- Acquis écran 2 : layout route pathless vs condition sur l'URL, routerLinkActiveOptions exact, `.update()` vs `.set()` sur un signal, `protected readonly` pour tout ce que le template consomme, services jamais dans `imports:` d'un composant.
- Erreurs répétées à surveiller : sémantique HTML dans les boucles (@for sur le conteneur au lieu de l'item, texte hors du <a>), classes CSS du template et du SCSS qui divergent, transitions sans durée, `gap` sur un élément non-flex, styles par défaut des listes/inputs non neutralisés.
- Pièges rencontrés (mentor) : encapsulation Angular ajoute un attribut par compound selector → les spécificités égales d'un CSS externe sont rompues (combinateur `~` l'emporte sur `:nth-child`) ; les contrôles de formulaire n'héritent ni de `font-size` ni d'une marge nulle → `font: inherit; margin: 0` requis avant tout dimensionnement en `em`.
- Décision design : ThemeSwitch dans le footer de la sidebar plutôt qu'en position fixed bas-droite (slot réservé à l'action principale).
- Acquis écran 3 : ActivatedRoute.snapshot.url pour lire le segment de route, pattern lien de bascule vs onglets (UX moderne), <label for> + <input id> + autocomplete + name (accessibilité formulaires), box-sizing: border-box requis en global pour éviter débordement des inputs à width: 100%.
- Décisions auth : email + double password seulement (pas de nom/prénom/date de naissance), OAuth Google en phase B, zones de message avec signal mockState pour tests visuels.
- Acquis écran 4 : @Input/@Output + EventEmitter pour communication parent-enfant, principe flux unidirectionnel (données descendent, événements remontent), édition inline (signal isEditing), filtrage de données (subcategories.filter), icônes SVG avec fill: currentColor, gestion état vide avec @empty. Décision UX : gris pour edit + rouge pour delete (convention moderne) plutôt que bleu + rouge (trop coloré). grid auto-fill minmax pour responsive sans media queries.
- Acquis sidebar responsive : media queries (`@media (min-width: 768px)` pour desktop, `@media (max-width: 767px)` pour mobile), `viewChild.required()` pour accéder au composant enfant depuis le parent (vs template reference variable), position fixed + absolute pour overlay, backdrop pattern (position fixed + z-index + semi-transparent), transitions CSS conditionnelles (durée/délai différents selon état avec `&.classe`), pattern hamburger → X (deux approches testées : transformation CSS vs deux boutons séparés — choix final : deux boutons pour simplicité), :host sans display pour ne pas occuper d'espace en position fixed, pointer-events: none pour désactiver interactions sans retirer du DOM (permet transitions). Erreur corrigée : `&.open` vs `.open` en SCSS (avec & = même élément, sans & = enfant).
- Acquis Transactions (Modal + TransactionForm) : différence Observable/Observer, canaux next/error/complete d'un subscribe (piège initial : logique placée dans `complete` qui ne se déclenche qu'à la destruction, pas à chaque émission), `takeUntilDestroyed()` doit être appelé dans un contexte d'injection (constructeur ou initialiseur de champ, pas dans ngOnInit → NG0203), `getRawValue()` vs `value` (value exclut les contrôles disabled et devient Partial), le spread `...obj` sur une valeur narrowée ailleurs ne conserve pas le narrowing (nécessite réaffectation explicite de la clé après le spread, ou déstructuration préalable), les validators `min`/`max` d'Angular ignorent les valeurs vides (c'est `required` qui garantit la non-nullité, pas `min`), option `<select>` vide nécessite `value=""` sans crochets (littéral, pas une expression), piège `disabled` sur l'option placeholder : la spec HTML sélectionne alors la 1ère option non-disabled par défaut → ne pas combiner `disabled` avec l'attente d'un affichage vide, `ng-content` projette une instance créée par le parent → un `@if` interne au composant (Modal) ne détruit que l'affichage, pas l'instance projetée (le cycle de vie réel du contenu projeté suit celui de l'endroit où le `@if` est posé côté parent), collision de nom entre un `@Output() submit` et l'événement DOM natif du `<form>` (renommer, ex. transactionSubmit).

