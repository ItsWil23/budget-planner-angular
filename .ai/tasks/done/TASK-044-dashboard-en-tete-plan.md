# TASK-044 — Plan : widget en-tête du Dashboard

> **For agentic workers:** REQUIRED SUB-SKILL: superpowers:executing-plans (dans la session, sans sous-agent).

**Goal:** afficher en tête du Dashboard l'équation « reste à dépenser », la barre globale, les dérapages, l'épargne et
le disponible réel, avec l'état « mois non préparé ».

**Spec :** `.ai/tasks/active/TASK-044-dashboard-en-tete.md` · **Données de test :**
`.ai/tasks/active/TASK-044-jeux-de-donnees.md` · **Branche :** `feat/TASK-044-dashboard-en-tete`

**Architecture :** les règles d'affichage sont des fonctions pures dans `pages/dashboard/dashboard-view.ts`
(réutilisées ensuite par la carte prévu / réel et le donut). Le widget `app-dashboard-header` lit les services, construit
un modèle d'affichage en `computed` et délègue à trois sous-composants d'affichage.

**Tech Stack :** Angular 22 standalone, signals, SCSS avec tokens, Transloco 8.4.0, Vitest. Aucune dépendance ajoutée.

**Statut :** validé par le PM le 2026-12-23, avec une coupe en deux PR et les corrections reportées ci-dessous.

## Contexte

Le Dashboard est vide. Les calculs (TASK-038a, TASK-042), la barre (TASK-040) et le réglage de la régularité
(TASK-043) sont livrés. Cette tâche pose le premier widget et les fonctions partagées par les suivants.

## Coupe en deux PR (acceptée)

| PR | Contenu | Tâches | Branche |
|---|---|---|---|
| **044a** `feat: add dashboard view rules (TASK-044a)` | `savingActualCents`, jour système, fonctions pures, 16 jeux de données, ligne du lot 7 dans la roadmap | 0 à 3 | `feat/TASK-044-dashboard-en-tete` (actuelle) |
| **044b** `feat: add dashboard header widget (TASK-044b)` | `.visually-hidden` global, token, traductions, 4 composants, page, vérification navigateur | 4 à 6 | `feat/TASK-044b-dashboard-en-tete`, créée par toi depuis `main` après fusion de 044a |

À la clôture de 044a, la spec, le plan et les jeux de données restent dans `.ai/tasks/active/`. Ils sont archivés à
celle de 044b.

## Global Constraints

- Montants en centimes entiers ; comparaisons en produit croisé, aucune division flottante pour un statut.
- Aucun texte visible en dur : clés `dashboard.header.*` en `fr.json` et `en.json`.
- Tokens seulement (couleurs, tailles, durées) ; mobile-first ; aucune ombre ; cibles ≥ 44px.
- Aucun composant n'importe un mock. Pas de `any`, pas d'`innerHTML`, pas de `console.log`.
- Chaque SCSS de composant sous 4 ko au build (8 ko bloquant), sans relever la limite.
- Pilules : `routerLink` + `fragment`, jamais `href="#…"`.

## Découpage

| Unité | Fichier (sous `src/app/`) | Rôle |
|---|---|---|
| Fonctions pures | `pages/dashboard/dashboard-view.ts` | phase, niveau, lignes, dérapages, statut, pourcentage, ancre |
| Jeux de test | `pages/dashboard/dashboard-cases.testing.ts` | les 16 cas et leur chargement dans les services |
| Widget | `components/ui/dashboard-header/` | île, états, repère de temps, barre et statut, épargne, disponible |
| Équation | `components/ui/dashboard-equation/` | colonne de tableur et résultat (affichage pur) |
| Dérapages | `components/ui/dashboard-overruns/` | ligne d'alerte, pilules, messages sans dérapage (affichage pur) |
| Non préparé | `components/ui/dashboard-unprepared/` | invitation, « Déjà dépensé », bouton (affichage pur) |

Les trois sous-composants existent d'emblée pour tenir sous 4 ko de SCSS chacun. `app-dashboard-header` n'a ni entrée
ni sortie : il injecte ses services et ignore sa position.

## Convention d'ancre des pilules

`dashboardLineAnchorId(level, lineId)` renvoie `dashboard-family-<familyId>` (mode familles) ou
`dashboard-category-<categoryId>` (mode catégories). La carte prévu / réel posera `[id]` sur ses lignes avec la même
fonction. Lien : `routerLink="/dashboard" [fragment]="…"`.

À prévoir dans la spec de la carte (hors périmètre ici) : le défilement vers l'ancre n'est pas activé dans
`app.config.ts` ; dès 1024px c'est `.main-content` qui défile et non la fenêtre ; un second clic sur la même pilule est
ignoré par le routeur.

## Décisions de la revue PM

1. « Le mois compte une catégorie fixe » = il existe une catégorie de dépense fixe, même sans prévu ce mois-là
   (`isFixed` du résumé). Cela pilote la ligne « Réservé » et le libellé « engagé ».
2. Mois non préparé : pas de ligne d'épargne ; « Disponible réel » (`actualClosingBalanceCents`, même libellé et même
   sous-titre) sous « Déjà dépensé » ; repère de temps au-dessus du titre : « Jour N sur M » si mois système, « Mois à
   venir » si futur, rien si passé.
3. Mois futur, préparé ou non : **pas de disponible réel** (remplace le point 7 de la spec).
4. Mois passé sans dépense : « Aucune dépense saisie pour ce mois. » ; « pour l'instant » ne sert qu'au mois courant.
5. Deux colonnes à partir de 1024px ; libellé à côté du résultat dès 768px.
6. Mois préparé avec dépenses prévues à 0 : ni barre, ni statut, ni pourcentage ; le repère de temps reste.
7. Titre du mois non préparé : nom du mois sans l'année.
8. `--num-hero-compact` (`DESIGN_SYSTEM.md` § 5.3) est ajouté à `styles.scss`.
9. Les jeux de test utilisent les identifiants `case-fam-N` / `case-cat-N`, jamais ceux des mocks.

## Écarts

- Jeux de données contre spec : aucune contradiction (les 16 cas et les bornes ont été recalculés). La ligne
  « Équation » y donne le résultat signé ; à l'écran il est en valeur absolue, comme le demande la spec.

## Review Focus

1. Changement de mois ou ajout d'une transaction widget affiché : tout se recalcule (test en tâche 5).
2. Deux dérapages de même montant : prévu le plus élevé d'abord, puis nom (test en tâche 2).
3. Mois non préparé avec 0 ou 1 transaction : « 0 transaction saisie », « 1 transaction saisie » (test en tâche 5).
4. Changement de langue à chaud : nom du mois, pluriels et libellés suivent (test en tâche 5).
5. Nom de catégorie très long dans une pilule à 320px, et `.visually-hidden` devenu global (spécificité plus faible) :
   aucun débordement, libellés toujours masqués (vérification en tâche 6).

---

## Clés de traduction (`dashboard.header.*`)

Espaces insécables (U+00A0) avant `%` et `:` en français.

| Clé | FR | EN |
|---|---|---|
| `title` | Synthèse du mois | Month summary |
| `equation.planned` | Dépenses prévues | Planned |
| `equation.actual` | Dépenses réelles | Spent |
| `equation.reserved` | Réservé aux charges fixes | Reserved for fixed costs |
| `result.left` | Reste à dépenser | Left to spend |
| `result.over` | Dépassement | Over budget |
| `result.unspent` | Non dépensé | Unspent |
| `time.day` | Jour {{day}} sur {{total}} | Day {{day}} of {{total}} |
| `time.future` | Mois à venir | Upcoming month |
| `time.past` | Mois terminé · bilan | Month closed · summary |
| `status.underBudget` | Sous le budget | Under budget |
| `status.nearLimit` | Proche de la limite | Close to the limit |
| `status.planReached` | Prévu atteint | Plan reached |
| `status.withinBudget` | Dans le budget | Within budget |
| `percent.committed` | {{n}} % engagé | {{n}}% committed |
| `percent.ofPlan` | {{n}} % du prévu | {{n}}% of plan |
| `barLabel` | {{status}}, {{percent}} | {{status}}, {{percent}} |
| `overruns.families.one` | {{count}} famille dépassée : | {{count}} group over budget: |
| `overruns.families.other` | {{count}} familles dépassées : | {{count}} groups over budget: |
| `overruns.categories.one` | {{count}} catégorie dépassée : | {{count}} category over budget: |
| `overruns.categories.other` | {{count}} catégories dépassées : | {{count}} categories over budget: |
| `noOverrun.families` | Aucune famille dépassée | No group over budget |
| `noOverrun.categories` | Aucune catégorie dépassée | No category over budget |
| `noSpend.soFar` | Aucune dépense saisie pour l'instant. | No spending entered yet. |
| `noSpend.month` | Aucune dépense saisie pour ce mois. | No spending entered for this month. |
| `savings.amounts` | Épargné {{saved}} sur {{planned}} | Saved {{saved}} of {{planned}} |
| `savings.goalReached` | Objectif atteint | Goal reached |
| `available.label` | Disponible réel | Available |
| `available.hint` | Trésorerie d'après vos saisies | Cash based on your entries |
| `unprepared.title` | {{month}} n'est pas encore préparé | {{month}} is not planned yet |
| `unprepared.text` | Posez le budget prévu par catégorie pour suivre votre reste à dépenser et repérer les dérapages. | Set a planned budget per category to track what is left to spend and spot overruns. |
| `unprepared.spent` | Déjà dépensé | Already spent |
| `unprepared.transactions.one` | {{count}} transaction saisie | {{count}} transaction |
| `unprepared.transactions.other` | {{count}} transactions saisies | {{count}} transactions |
| `unprepared.prepare` | Préparer le mois | Plan the month |

Pluriels : `Intl.PluralRules(langue active)`, `one` → clé `.one`, toute autre catégorie → `.other` (aucune dépendance
`messageformat`). Les signes `+`, `−`, `=` et `·` isolés restent dans le template.

---

## Tâche 0 : enregistrer et pousser les documents

- [ ] Copier ce plan dans `.ai/tasks/active/TASK-044-dashboard-en-tete-plan.md`.
- [ ] Reporter les décisions de la revue PM dans la spec (points 7 et 8, critères d'acceptation, coupe en deux PR).
- [ ] `npm run format` (les `.md` et `.ai/` sont ignorés par Prettier), puis `git add` de la spec, des jeux de données
      et du plan ; commit `docs: add TASK-044 spec, data sets and plan`.

## Tâche 1 : domaine

**Files:** `models/budget-summary.ts`, `services/budget.ts`, `services/month-context.ts` (+ specs),
`.ai/roadmap.md`

**Interfaces — Produces:** `BudgetMonthSummary.savingActualCents: number` ;
`MonthContextService.systemDay: number`, `.systemMonthDayCount: number`.

- [ ] Tests d'abord.
  - `budget.spec.ts` : mois affiché avec deux transactions d'épargne (20000 et 5000) et une d'un autre mois (7000) →
    `savingActualCents === 25000` ; sans épargne → `0`.
  - `month-context.spec.ts` : date simulée 2028-02-10 → `systemMonthKey '2028-02'`, `systemDay 10`,
    `systemMonthDayCount 29` ; `setMonth('2035-02')` ne change ni l'un ni l'autre.
- [ ] Les voir échouer, puis implémenter : la valeur vient de `actualTotalsByMonthKey().get(monthKey)?.savingCents` ;
      `MonthContextService` lit **une seule** `new Date()` pour mois, jour et nombre de jours, avec un commentaire sur la
      date figée au démarrage.
- [ ] Roadmap, lot 7 : « Mois et jour système figés au démarrage de l'application. »
- [ ] Commit `feat: expose actual savings and system day`.

## Tâche 2 : fonctions pures

**Files:** Create `pages/dashboard/dashboard-view.ts` et `dashboard-view.spec.ts`

**Interfaces — Produces:**

```ts
export type MonthPhase = 'unprepared' | 'past' | 'current' | 'future';
export type DashboardLevel = 'families' | 'categories';
export type MonthStatusKind = 'underBudget' | 'nearLimit' | 'planReached' | 'withinBudget' | 'over';
export interface DashboardLine {
  id: string; name: string;
  plannedCents: number; actualCents: number; reservedCents: number; committedCents: number;
  overrunCents: number; // 0 : pas de dérapage
}
export interface MonthStatus { kind: MonthStatusKind; tone: PlanActualTone; percent: number; }

export type MonthTiming = Exclude<MonthPhase, 'unprepared'>;
/** Position du mois, préparé ou non : repère de temps du mois non préparé. */
export function getMonthTiming(monthKey: string, systemMonthKey: string): MonthTiming;
export function getMonthPhase(monthKey: string, systemMonthKey: string, opened: boolean): MonthPhase;
export function getDashboardLevel(families: readonly BudgetFamilySummary[]): DashboardLevel;
export function buildExpenseLines(
  summary: BudgetMonthSummary, level: DashboardLevel,
  names: { families: readonly Family[]; categories: readonly Category[] }, opened: boolean,
): DashboardLine[];
export function getOverruns(lines: readonly DashboardLine[], lang: string): DashboardLine[];
export function getMonthStatus(committedCents: number, plannedCents: number, phase: MonthPhase): MonthStatus | null;
export function hasFixedExpenses(families: readonly BudgetFamilySummary[]): boolean;
export function dashboardLineAnchorId(level: DashboardLevel, lineId: string): string;
```

`getMonthStatus` renvoie `null` si le prévu vaut 0, réutilise `getBudgetLineStatus` (seuils centralisés ; `on-track` à
égalité → `planReached` / `neutral`) et arrondit le pourcentage en `BigInt`, borné à 99 sous le prévu et à 101 au-dessus.

- [ ] Tests (prévu 100000, phase `current`) :

| Engagé | `kind` | `tone` | % |
|---|---|---|---|
| 80000 | underBudget | ok | 80 |
| 80001 | nearLimit | warn | 80 |
| 99600 | nearLimit | warn | 99 |
| 100000 | planReached | neutral | 100 |
| 100200 | over | over | 101 |
| 100000, `past` | withinBudget | ok | 100 |
| 100001, `past` | over | over | 101 |
| prévu 0 | `null` | | |

- [ ] Autres tests :
  - phase : mois passé non préparé → `unprepared` ; `2026-11` / `2026-12` / `2027-01` préparés, système `2026-12` →
    `past` / `current` / `future` ; `getMonthTiming` rend la même position sans tenir compte de la préparation ;
  - niveau : 3 familles de dépense avec catégorie + 1 vide + revenus et épargne → `categories` ; 4 → `families` ;
  - lignes : « Hors budget » (prévu 0, réel 5000) → `overrunCents 5000` si préparé, `0` sinon ; épargne et revenus
    absents ;
  - tri à égalité : B (20000 / 21000), C et A (10000 / 11000), dérapages de 1000 → `B, A, C` ;
  - ancres : `dashboard-family-fam-1`, `dashboard-category-cat-1`.
- [ ] Échec, implémentation, succès, commit `feat: add dashboard view rules`.

## Tâche 3 : les 16 jeux de données

**Files:** Create `pages/dashboard/dashboard-cases.testing.ts` ; Modify `dashboard-view.spec.ts`

**Interfaces — Produces:** `DASHBOARD_CASES` (16 cas, clés = identifiants du fichier de données, transcrits sans
modification) et
`loadDashboardCase(services: { category; transaction; budget; monthContext }, id): void`, qui vide les familles et les
transactions mockées, crée familles et catégories (`case-fam-N`, `case-cat-N` : les identifiants `fam-N` / `cat-N`
des mocks feraient générer des prévus par les règles récurrentes fictives), saisit les prévus, prépare le mois sauf
`unprepared`, ajoute une transaction par réel non nul (épargne comprise) et affiche le mois. Le fichier n'importe ni
Vitest ni mock (il est compilé par `tsconfig.app.json`) ; la spec fixe la date système au 2026-12 avant l'injection.

- [ ] Un test paramétré (`it.each`) passant par le vrai `BudgetService`, puis les fonctions de la tâche 2 :

| Cas | Phase / niveau | Prévu | Réel | Réservé | Résultat | Ton, % | Dérapages (dans l'ordre) |
|---|---|---|---|---|---|---|---|
| `normal` | current / familles | 193500 | 92500 | 79000 | 22000 | warn, 89 | Courses 4500 ; Loisirs 1200 |
| `normalElec` | current / familles | 191500 | 105500 | 79000 | 7000 | warn, 96 | Logement 5000 ; Courses 4500 ; Loisirs 1200 |
| `unprepared` | unprepared / catégories | 0 | 14860 | 0 | −14860 | — | aucun |
| `over` | current / familles | 203500 | 221000 | 0 | −17500 | over, 109 | Courses 16500 ; Loisirs 7700 ; Transports 640 |
| `surplus` | past / familles | 203500 | 190200 | 0 | 13300 | ok, 93 | aucun |
| `deficit` | past / familles | 203500 | 211800 | 0 | −8300 | over, 104 | Courses 4840 ; Loisirs 3900 ; Cadeaux 1603 |
| `future` | future / familles | 203500 | 0 | 117637 | 85863 | ok, 58 | aucun |
| `empty` | current / familles | 203500 | 0 | 117637 | 85863 | ok, 58 | aucun |
| `savings` | current / familles | 203500 | 187500 | 0 | 16000 | warn, 92 | Courses 4500 ; Loisirs 1200 |
| `many` | current / familles | 242500 | 215620 | 0 | 26880 | warn, 89 | Courses 4500 ; Restaurants 1480 ; Loisirs 1200 |
| `extremeLeft` | current / catégories | 12000000 | 2000001 | 0 | 9999999 | ok, 17 | aucun |
| `extremeOver` | current / familles | 203500 | 1438067 | 0 | −1234567 | over, 707 | Logement 1250567 ; Courses 4500 ; Loisirs 1200 |
| `pastMixed` | past / familles | 193500 | 171500 | 0 | 22000 | ok, 89 | Courses 4500 ; Loisirs 1200 |
| `emptyCurrentPart` | current / familles | 163500 | 78537 | 79000 | 5963 | warn, 96 | Courses 4500 ; Loisirs 1200 |
| `case12` | current / catégories | 140000 | 113000 | 8000 | 19000 | warn, 86 | Sorties 1000 |
| `case12end` | current / catégories | 140000 | 132500 | 2000 | 5500 | warn, 96 | Sorties 1000 |

- [ ] Pour chaque cas, `linesForMonth` ne contient que les lignes du cas : mêmes couples catégorie / montant, rien de
      plus (aucune ligne générée par une règle récurrente).
- [ ] Borne « prévu à 0 » : mois préparé, réel 5000 → statut `null`, résultat −5000, dérapage 5000.
- [ ] Succès, `npm run build` sans avertissement sur le fichier `.testing.ts`, commit
      `test: cover dashboard rules with reference data sets`.

**Fin de 044a :** contrôles complets (`npm run lint`, `npm run format:check`, `npx ng test --no-watch`,
`npm run build`, `git diff --check`, `git status`), push de la branche, puis **arrêt** jusqu'à la revue. Ni PR ni
clôture avant.

## Tâche 4 : styles globaux et traductions

**Files:** `styles.scss`, `pages/budget-mensuel/budget-mensuel.scss`, `components/ui/family-card/family-card.scss`,
`public/i18n/{fr,en}.json`, `.ai/roadmap.md`

- [ ] Déplacer `.visually-hidden` (copie à l'identique) dans `styles.scss`, supprimer les deux copies ; ne pas toucher à
      `topbar.scss`.
- [ ] Ajouter `--num-hero-compact: 400 38px/1 var(--font-body);`.
- [ ] Ajouter les clés ci-dessus.
- [ ] `npx ng test --no-watch` et `npm run build` ; relever la taille de `budget-mensuel.scss` et mettre à jour la dette
      du lot 4 (retirer `.visually-hidden`, nouvelle taille).
- [ ] Commit `refactor: share visually hidden class and add header texts`.

## Tâche 5 : widget

**Files:** les quatre dossiers `components/ui/dashboard-*/` (`.ts`, `.html`, `.scss`),
`dashboard-header/dashboard-header.spec.ts`, `pages/dashboard/dashboard.{ts,html,spec.ts}`, `i18n.spec.ts`

**Interfaces — Consumes:** tâches 1 à 3. **Produces (entrées des sous-composants) :**

| Composant | Entrées |
|---|---|
| `app-dashboard-equation` | `plannedCents`, `actualCents`, `reservedCents: number \| null` (`null` : pas de ligne), `resultCents`, `resultLabel: 'left' \| 'over' \| 'unspent'`, `settings` |
| `app-dashboard-overruns` | `overruns: readonly DashboardLine[]`, `level`, `hasSpending`, `phase`, `lang`, `settings` |
| `app-dashboard-unprepared` | `monthLabel`, `timing: MonthTiming`, `day`, `dayCount`, `spentCents`, `transactionCount`, `availableCents: number \| null` (`null` : mois futur), `lang`, `settings` |

Règles du widget :

- `reservedCents` : `null` si mois passé ou sans catégorie fixe, sinon `summary.reservedFixedCents`.
- Résultat en valeur absolue ; libellé `unspent` / `over` (passé), `left` / `over` sinon ; `over` en `--color-over`.
- Barre `app-plan-actual-bar` seulement si le prévu est > 0 ; `ariaLabel` = statut et pourcentage (pourcentage seul en
  dépassement). Statut écrit dans la couleur du ton.
- Libellé « engagé » si catégorie fixe et mois non passé, sinon « du prévu ».
- Épargne si prévu ou réel > 0 ; « Objectif atteint » si prévu > 0 et réel ≥ prévu ; « · +Z » si réel > prévu.
- Disponible réel : jamais sur un mois futur, préparé ou non.
- Sans dépense : « pour l'instant » sur le mois courant, « pour ce mois » sur un mois passé ou futur.
- Mois non préparé : repère de temps au-dessus du titre (rien si passé), « Déjà dépensé », puis « Disponible réel » ;
  ni épargne, ni équation, ni barre, ni pilules.
- Pilules : liste `<ul>`, montant « + », `min-height: var(--size-touch-min)`, texte qui passe à la ligne.
- Icônes SVG décoratives de `var(--space-lg)` : alerte (dérapages), coche en `--color-ok` (aucun dépassement,
  objectif).
- Île `--surface-card`, `--border`, `--radius-lg` ; `<section aria-labelledby>` avec `<h2 class="visually-hidden">` ;
  `tabular-nums` ; `--num-hero-compact` sous 360px. Une colonne ; deux (`minmax(0, 1.55fr) minmax(0, 1fr)`) dès 1024px.

- [ ] Tests du widget (vrais services, `loadDashboardCase`, vrais `fr.json` / `en.json` via `import.meta.glob`) :
  - quatre états : `normal` (« Jour 12 sur 31 »), `future` (« Mois à venir »), `surplus` (« Mois terminé · bilan »),
    `unprepared` (« Décembre n'est pas encore préparé », « Déjà dépensé » 148,60 €, « 3 transactions saisies », lien
    `/budget-mensuel`, ni équation, ni barre, ni pilules) ;
  - « Réservé » : 790,00 € (`normal`), 0,00 € (`over`), absente (`surplus`, `pastMixed`) ;
  - résultat : « Reste à dépenser 220,00 € » ; « Dépassement 175,00 € » sans signe (`over`) ; « Non dépensé 133,00 € » ;
    « Dépassement 83,00 € » (`deficit`) ;
  - barre : `aria-label` « Proche de la limite, 89 % engagé » ; « 109 % engagé » (`over`) ; aucune barre à prévu 0 ;
  - pluriels : « 2 familles dépassées : », « 1 catégorie dépassée : » (`case12`), « 0 » et « 1 transaction saisie » ;
  - sans dérapage : « Aucune famille dépassée » (`surplus`), « Aucune catégorie dépassée » (`extremeLeft`), « pour
    l'instant » (`empty`), « pour ce mois » (`future`, et un mois passé préparé sans dépense) ;
  - mois non préparé : « Jour 12 sur 31 » et disponible (`unprepared`) ; « Mois à venir » sans disponible (même cas
    affiché sur un mois futur) ; aucun repère, avec disponible (mois passé) ; jamais de ligne d'épargne ;
  - `future` : aucun « Disponible réel » ;
  - épargne : « · +50,00 € » (`savings`), « Objectif atteint » (`surplus`), ligne absente à 0 / 0 ;
  - disponible = `actualClosingBalanceCents` formaté ;
  - anglais : `normal` (« Left to spend », « 2 groups over budget: », « 89% committed ») puis changement à chaud sur
    `unprepared` (« December is not planned yet », « 3 transactions ») ;
  - `setMonth` widget affiché : l'en-tête passe de `normal` au mois sans données.
- [ ] Test des pilules (`RouterTestingHarness`, route `dashboard` → `Dashboard`) : `href`
      = `/dashboard#dashboard-family-case-fam-2` pour « Courses » (`normal`), et après clic
      `router.url === '/dashboard#dashboard-family-case-fam-2'`.
- [ ] `dashboard.spec.ts` : la page rend `app-dashboard-header`. `i18n.spec.ts` : ajouter les templates
      `dashboard-*`.
- [ ] Échec, implémentation, succès, commit `feat: add dashboard header widget`.

## Tâche 6 : vérification

- [ ] `npm start`, puis au navigateur 320, 375, 768, 1024, 1440px, sombre et clair, FR et EN. Les cas `normal`,
      `extremeLeft` (99 999,99 €), `extremeOver` (−12 345,67 €), `unprepared` et `over` sont injectés par les services
      depuis la console (mode développement, `ng.getComponent`), sans modifier de fichier.
- [ ] Contrôler : aucun débordement horizontal ; pilules et bouton au clavier, focus visible, cibles ≥ 44px ; position
      du libellé du résultat ; Budget Mensuel et Catégories inchangés (libellés toujours masqués).
- [ ] Captures dans le dossier temporaire de session, à joindre à la PR. Arrêter le serveur et vérifier qu'il l'est.
- [ ] `npm run lint`, `npm run format:check`, `npx ng test --no-watch`, `npm run build` (aucun SCSS du widget au-delà de
      4 ko), `git diff --check`, `git diff`, `git status` ; liste des fichiers et écarts ; push. Ni PR ni clôture avant
      validation explicite. À la clôture, archiver spec, plan et jeux de données dans `.ai/tasks/done/`.
