# TASK-040 — Plan : composant barre prévu / réel

> **For agentic workers:** REQUIRED SUB-SKILL: superpowers:executing-plans (dans la session, sans sous-agent).

**Goal:** créer `PlanActualBar`, composant d'affichage pur, utilisé par aucun écran.

**Spec:** `.ai/tasks/active/TASK-040-barre-prevu-reel.md` · **Branche :** `feat/TASK-040-barre-prevu-reel`

**Tech Stack:** Angular 22 standalone, signals, SCSS avec tokens, Vitest. Aucune dépendance ajoutée.

**Statut :** validé tel quel par le PM. Ni PR ni clôture avant la revue de la branche.

## Contexte

L'en-tête, la carte prévu / réel et la carte Revenus du Dashboard ont besoin d'une même barre, qui remplacera
ensuite celle du Budget Mensuel. Cette tâche livre le composant seul ; les widgets le brancheront.

## Pour la validation du PM

**Composant :** `PlanActualBar`, `app-plan-actual-bar`, dans `src/app/components/ui/plan-actual-bar/`.

| Entrée | Type | Défaut |
|---|---|---|
| `plannedCents` | `number` (requis) | |
| `actualCents` | `number` (requis) | |
| `reservedCents` | `number` | `0` |
| `tone` | `'ok' \| 'warn' \| 'over' \| 'neutral'` (requis) | |
| `ariaLabel` | `string \| undefined` | absent : barre décorative |

**Tokens ajoutés** (`src/styles.scss` et `DESIGN_SYSTEM.md` § 6) :

| Token | Valeur | Rôle |
|---|---|---|
| `--size-progress-marker` | `14px` | hauteur du trait du prévu |
| `--size-progress-marker-width` | `2px` | largeur du trait |
| `--size-progress-hatch` | `3px` | hachure de couleur |
| `--size-progress-hatch-gap` | `2px` | intervalle en `--surface-card` |

Les coins du trait réutilisent `--radius-full`.

**Cas de test :** les 7 lignes du tableau de la spec, prévu à 0, entrées non entières ou négatives, segment réservé,
ton, accessibilité (détail dans les tâches 1 et 2).

**Choix faits là où la spec ne dit rien :**

- Le composant occupe 14px de haut (celle du trait), la piste centrée : le trait ne déborde sur aucun texte voisin.
- Prévu à 0 : l'élément hôte est en `display: none`, pour ne pas créer d'espace dans un parent en `gap`.
- Réel et réservé sont validés même quand le prévu est à 0.
- `ariaLabel` vide : traité comme absent.
- Pas de largeur minimale de segment : un montant infime peut ne pas se voir, il est écrit en texte à côté.

**Points à connaître :**

- La maquette `claude/revue-dashboard-lot-3.md` n'est pas dans le dépôt. Le rendu suit les valeurs écrites dans la spec.
- Contrastes calculés depuis les valeurs du `DESIGN_SYSTEM.md` : trait / piste ≥ 10.46:1, trait / carte ≥ 13.82:1
  (deux thèmes, cinq palettes) ; l'exigence de 3:1 est tenue.
- En sombre, le trait contraste peu avec le **remplissage** (1.35 à 2.81:1, non exigé par la spec). Il reste repérable
  par les 4px qui dépassent de la piste, sur la carte.
- Seule la palette `terracotta` existe dans `styles.scss` : la vérification navigateur porte sur elle, les quatre
  autres sont couvertes par le calcul.
- `DESIGN_SYSTEM.md` est modifié parce que le point 6 de la spec le demande. La ligne § 10 dit aussi « l'échelle
  s'étend jusqu'au réel » : corrigé en « jusqu'à l'engagé » (point 2 de la spec).

## Global Constraints

- Montants entiers ≥ 0, en centimes ; sinon erreur. Aucun calcul de statut, aucun texte, aucune icône, aucune traduction.
- Aucune valeur brute hors tokens ; aucune ombre, transition ni animation ; pas de `role="progressbar"`.
- `progress-bar`, `models/budget-status.ts` et les écrans restent inchangés.
- Une commande par appel ; sorties longues dans `.tmp-*.log` ; `npm run format` avant chaque commit ; push sur la
  branche seulement.

## Review Focus

1. Les montants changent après le premier rendu (prévu > 0 → 0 → > 0) : la barre disparaît puis revient (tâche 2).
2. Réservé invalide avec prévu à 0 : erreur, pas un « rien » silencieux (tâche 1).
3. `ariaLabel=""` : barre décorative, jamais une image sans nom (tâche 2).
4. Prévu très petit devant le réel : le trait reste entier au bord gauche (tâche 3, navigateur).
5. Conteneur étroit (carte à 320px) : la barre prend la largeur sans déborder (tâche 3, navigateur).

---

### Tâche 0 : enregistrer la spec et le plan

- [ ] Copier ce plan dans `.ai/tasks/active/TASK-040-barre-prevu-reel-plan.md`.
- [ ] Commit et push de la spec et du plan : `docs: add plan-actual bar spec and plan (TASK-040)`.

### Tâche 1 : géométrie

**Files:** créer `src/app/components/ui/plan-actual-bar/plan-actual-bar.ts` et `plan-actual-bar.spec.ts`.

**Produces** (exportés depuis `plan-actual-bar.ts`, comme `splitAmountGroups` dans `transaction-list.ts`) :

```ts
export type PlanActualTone = 'ok' | 'warn' | 'over' | 'neutral';
export interface PlanActualAmounts { plannedCents: number; actualCents: number; reservedCents?: number; }
export interface PlanActualGeometry { actualPercent: number; reservedPercent: number; plannedPercent: number; }
export function getPlanActualGeometry(amounts: PlanActualAmounts): PlanActualGeometry | null; // null si prévu = 0
```

Échelle = `max(actualCents + reservedCents, plannedCents)` ; pourcentages de 0 à 100, non arrondis. Messages d'erreur
sur le modèle de `getBudgetLineStatus` (`<nom> must be an integer`, `<nom> must be greater than or equal to 0`).

- [ ] Écrire les tests, `describe('getPlanActualGeometry')` :

```ts
// [cas, prévu, réel, réservé, % réel, % réservé, % trait]
it.each([
  ['under the plan', 10000, 6000, 0, 60, 0, 100],
  ['exactly the plan', 10000, 10000, 0, 100, 0, 100],
  ['overrun', 10000, 13000, 0, 100, 0, 76.92],
  ['upcoming fixed charge', 75000, 0, 75000, 0, 100, 100],
  ['paid less than planned', 8000, 6000, 2000, 75, 25, 100],
  ['mixed family overrun', 83000, 13000, 75000, 14.77, 85.23, 94.32],
  ['income above plan', 200000, 220000, 0, 100, 0, 90.91],
])  // chaque pourcentage : toBeCloseTo(attendu, 2)
```

Plus : `plannedCents: 0` → `null` ; `reservedCents` omis = 0 ; pour chacun des trois champs, `1.5` et `-1` lèvent
l'erreur nommant le champ ; `{ plannedCents: 0, actualCents: 0, reservedCents: -1 }` lève aussi.

- [ ] Lancer `npx ng test --no-watch --include "**/plan-actual-bar.spec.ts"` : échec attendu (fonction absente).
- [ ] Implémenter, relancer : tout passe.
- [ ] Commit : `feat: add plan-actual bar geometry (TASK-040)`.

### Tâche 2 : composant, styles et tokens

**Files:** compléter `plan-actual-bar.ts` et `.spec.ts` ; créer `.html` et `.scss` ; modifier `src/styles.scss`
(bloc « Dimensions » de `:root`, les 4 tokens).

**Consumes:** `getPlanActualGeometry`. **Produces:** classe `PlanActualBar`, entrées du tableau ci-dessus.

Structure du gabarit, rendu seulement si la géométrie n'est pas `null` :

```
.bar.<tone>           role="img" + aria-label, sinon aria-hidden="true"
  .track              piste ; overflow hidden
    .actual           [style.width.%] ; classe .before-reserved si réservé > 0
    .reserved         [style.width.%] ; seulement si réservé > 0
  .planned            [style.--planned-position]="plannedPercent + '%'"
```

Styles :

- chaque ton définit `--bar-tone` : `--color-ok`, `--color-warn`, `--color-over`, `--text-muted` ;
- `.reserved` : `repeating-linear-gradient(45deg, …)`, `--bar-tone` sur `--size-progress-hatch` puis `--surface-card`
  sur `--size-progress-hatch-gap` ; coins arrondis à droite seulement ;
- `.actual.before-reserved` : coins arrondis à gauche seulement ;
- `.planned` : absolu, pleine hauteur de `.bar`, `--text-primary`,
  `left: clamp(0%, calc(var(--planned-position) - var(--size-progress-marker-width) / 2), calc(100% - var(--size-progress-marker-width)))`.

- [ ] Écrire les tests, `describe('PlanActualBar')` (mêmes aides `host` / `query` que `progress-bar.spec.ts`) :
  - réservé 0 : pas de `.reserved`, `.actual` sans `before-reserved`, largeur `60%` ;
  - réservé > 0 : `.reserved` à `25%`, `.actual` à `75%` avec `before-reserved` ;
  - `.planned` : `--planned-position` à `100%` ;
  - pour chacun des 4 tons : `.bar` porte la classe du ton, et elle seule parmi les tons ;
  - sans `ariaLabel` puis avec `''` : `aria-hidden="true"`, ni `role` ni `aria-label` ;
  - avec `ariaLabel` : `role="img"`, `aria-label` égal, pas de `aria-hidden` ; jamais `role="progressbar"` ;
  - prévu à 0 : hôte sans `.bar`, `display: none` ; puis prévu > 0 : `.bar` présent, `display` rétabli.
- [ ] Lancer les tests : échec attendu ; implémenter ; relancer : tout passe.
- [ ] Commit : `feat: add plan-actual bar component (TASK-040)`.

### Tâche 3 : vérification au navigateur (rien n'est commité)

**Files:** modification temporaire de `src/app/app.ts` et `app.html`.

- [ ] Afficher les 7 cas du tableau avec les 4 tons, un cas avec `ariaLabel`, un prévu à 1 % du réel, un prévu à 0.
- [ ] `npm start`, puis captures à 320px, 375px et 1280px, `data-theme` `dark` et `light` posé depuis les outils du
  navigateur ; captures dans `.playwright-mcp/` (ignoré par git).
- [ ] Contrôler : trait entier aux deux extrémités, hachures, coins, aucun débordement, aucune erreur console.
- [ ] En sombre, regarder « dépassement » (trait sur remplissage rouge) et « famille mixte en dérapage ». Si le trait
  n'est pas repérable d'un coup d'œil : le signaler au compte rendu avec une capture, **sans corriger** (le PM décide
  d'un éventuel liseré en `--surface-card`).
- [ ] `git restore src/app/app.ts src/app/app.html` ; arrêter le serveur (arbre de processus) et vérifier l'arrêt.

Les captures sont à glisser par toi dans la description de la PR à la clôture (`gh` ne téléverse pas d'images).

### Tâche 4 : documentation et portes de qualité

**Files:** modifier `DESIGN_SYSTEM.md` § 6 et § 10.

- [ ] § 6 : les 4 tokens avec leur rôle. § 10, ligne « Barre prévu / réel » : nom et sélecteur du composant, 4 tons
  (`neutral` : « Prévu atteint », lignes fixes, revenus), tokens ajoutés, « jusqu'à l'engagé », règle d'accessibilité.
- [ ] Commit : `docs: document the plan-actual bar (TASK-040)`.
- [ ] `npm run lint`, `npm run format:check`, `npx ng test --no-watch`, `npm run build`, `git diff --check`,
  `git status` : tout passe.
- [ ] `git diff main --stat` : seuls `plan-actual-bar/`, `src/styles.scss`, `DESIGN_SYSTEM.md` et `.ai/tasks/active/`.
  Vérifier par recherche qu'aucun écran n'importe `PlanActualBar`.
- [ ] Push. Pas de clôture ni de PR avant ta validation.
