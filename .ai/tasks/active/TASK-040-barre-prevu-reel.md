## Tâche : TASK-040 — composant barre prévu / réel

Lot : 3 (prérequis des widgets du Dashboard)
Plan : requis — plan court transmis au PM avant l'implémentation (nom et API du composant, tokens ajoutés, cas de test).
Branche : `feat/TASK-040-barre-prevu-reel`, depuis `main` à jour (TASK-039b fusionnée).

### Contexte

La barre prévu / réel est le composant unique retenu pour l'en-tête, la carte prévu / réel et la carte Revenus du
Dashboard ; elle remplacera ensuite la barre du Budget Mensuel. Sa règle est écrite dans `DESIGN_SYSTEM.md` § 10
(ligne « Barre prévu / réel ») et ses statuts d'affichage au § 2.1. Cette tâche crée le composant seul, sans
l'utiliser dans un écran : les widgets le brancheront.

### Ce qu'il faut faire

1. **Composant d'affichage pur**, standalone, dans `src/app/components/ui/` (nom proposé : `PlanActualBar`, sélecteur
   `app-plan-actual-bar`). Il ne calcule aucun statut et ne connaît ni famille, ni catégorie, ni mois.
   Entrées (signaux `input`) :
   - `plannedCents` (requis), `actualCents` (requis), `reservedCents` (facultatif, 0 par défaut) : entiers ≥ 0 ;
   - `tone` (requis) : ton d'affichage `'ok' | 'warn' | 'over' | 'neutral'`, fourni par l'appelant selon le § 2.1
     (`neutral` couvre « Prévu atteint », les lignes fixes et les revenus) ;
   - `ariaLabel` (facultatif) : voir le point 4.
2. **Géométrie**, dans une fonction pure exportée et testée à part :
   - échelle = max(réel + réservé, prévu) ;
   - réel plein de 0 à réel / échelle ; réservé hachuré juste après, sur réservé / échelle ;
   - trait du prévu à prévu / échelle. À 100 % de l'échelle, le trait reste entièrement visible (collé au bord droit) ;
   - en dépassement, l'échelle s'étend jusqu'à l'engagé et le trait recule ;
   - `plannedCents` égal à 0 : le composant n'affiche rien (les cas « Hors budget » et « Non prévu » n'ont pas de
     barre, § 2.1). Valeur non entière ou négative : erreur, comme `getBudgetLineStatus`.
3. **Rendu**, d'après la maquette de référence (`claude/revue-dashboard-lot-3.md` § 10) :
   - piste de `--size-progress-track` (6px), fond `--border`, extrémités arrondies ; le composant prend toute la
     largeur de son conteneur ;
   - réel plein de la couleur du ton : `ok` → `--color-ok`, `warn` → `--color-warn`, `over` → `--color-over`,
     `neutral` → `--text-muted` ;
   - réservé : hachures à 45° de la couleur du ton, alternées avec `--surface-card` (maquette : 3px de couleur, 2px
     de fond) ; coin droit du réel non arrondi quand un réservé le suit ;
   - trait du prévu : 2px de large, en `--text-primary`, plus haut que la piste (maquette : 14px pour une piste de
     6px, centré), coins légèrement arrondis ;
   - les valeurs absentes de l'échelle (hauteur du trait, motif des hachures) deviennent des tokens documentés
     (`DESIGN_SYSTEM.md` § 5.4 et § 6) ; le plan les propose ;
   - aucune transition ni animation de largeur ; aucune ombre.
4. **Accessibilité** : les montants et le statut sont toujours écrits en texte à côté de la barre (§ 10). Donc :
   - sans `ariaLabel`, la barre est décorative (`aria-hidden="true"`) ;
   - avec `ariaLabel`, elle porte `role="img"` et ce nom (cas de la barre globale de l'en-tête, comme dans la
     maquette).
   Pas de `role="progressbar"` : une barre qui dépasse son maximum n'est pas une progression.
   Le trait du prévu garde au moins 3:1 contre la piste et contre la carte, dans les deux thèmes et les cinq palettes
   (ratios dans la PR).
5. **Tests** de la fonction de géométrie, au minimum :

   | Cas | Prévu | Réel | Réservé | Réel | Réservé | Trait |
   |---|---|---|---|---|---|---|
   | Sous le prévu | 100,00 | 60,00 | 0 | 60 % | 0 % | 100 % |
   | Exactement le prévu | 100,00 | 100,00 | 0 | 100 % | 0 % | 100 % |
   | Dépassement | 100,00 | 130,00 | 0 | 100 % | 0 % | 76,92 % |
   | Charge fixe à venir | 750,00 | 0 | 750,00 | 0 % | 100 % | 100 % |
   | Payée moins cher (électricité) | 80,00 | 60,00 | 20,00 | 75 % | 25 % | 100 % |
   | Famille mixte en dérapage (Logement) | 830,00 | 130,00 | 750,00 | 14,77 % | 85,23 % | 94,32 % |
   | Revenus au-dessus du prévu | 2 000,00 | 2 200,00 | 0 | 100 % | 0 % | 90,91 % |

   Plus : prévu à 0 (rien d'affiché), entrée non entière ou négative (erreur).
   Tests du composant : un segment réservé n'existe que si `reservedCents` > 0 ; la classe ou la couleur suit `tone` ;
   `aria-hidden` sans `ariaLabel`, `role="img"` et nom avec `ariaLabel`.
6. **Documentation** : compléter la ligne « Barre prévu / réel » de `DESIGN_SYSTEM.md` § 10 (nom du composant, tons,
   tokens ajoutés, règle d'accessibilité du point 4) ; tokens ajoutés au § 6.

### Fichiers concernés

- À créer : `src/app/components/ui/<nom>/<nom>.ts|html|scss|spec.ts` (et la fonction de géométrie, dans le composant
  ou un fichier voisin selon les conventions d'`AGENTS.md`)
- `src/styles.scss` (tokens), `DESIGN_SYSTEM.md`
- Lecture seule : `src/app/components/ui/progress-bar/`, `src/app/models/budget-status.ts`

### Critères d'acceptation

- C'est fait quand les cas du point 5 passent, à 0,01 point de pourcentage près.
- C'est fait quand le composant n'est utilisé par aucun écran et que `progress-bar` et le Budget Mensuel sont
  inchangés (`git diff --stat`).
- C'est fait quand le rendu a été vérifié au navigateur dans les deux thèmes, sur les cas du tableau, par une page ou
  un test temporaire **retiré avant le commit** (aucune page de démonstration dans l'application), avec des captures
  dans la PR.
- C'est fait quand aucune couleur, taille ou durée n'est écrite en dur hors tokens.
- C'est fait quand `npm run lint`, `npm run format:check`, `npx ng test --no-watch`, `npm run build` et
  `git diff --check` passent, sans dépendance ajoutée.

### Hors périmètre pour cette tâche

- Calcul des tons d'affichage (statuts du § 2.1), libellés et montants en texte : dans les specs des widgets.
- Remplacement de la barre du Budget Mensuel : tâche dédiée, après les widgets.
- Donut et motif hachuré de « Autres » (SVG) : spec du donut.
- Toute icône, tout texte, toute traduction.

### Références

- `DESIGN_SYSTEM.md` § 2.1 (statuts d'affichage), § 4.3, § 5.4, § 6, § 9, § 10 (« Barre prévu / réel »)
- `.ai/domain-model.md` § 3 ; revue du Projet PM `claude/revue-dashboard-lot-3.md` § 8 à 10
