# TASK-039b — Contrastes, police, mouvement réduit et petites largeurs : plan d'implémentation

> **Pour l'agent :** exécution dans la session, tâche par tâche (superpowers:executing-plans), sans sous-agent.

**Spec :** `.ai/tasks/active/TASK-039b-accessibilite-theme-clair-et-petites-largeurs.md`
**Branche :** `fix/TASK-039b-accessibilite-theme-clair`

## Context

Le design system dans Claude Design et les maquettes du Dashboard ont révélé des contrastes sous WCAG, un caractère
absent de la police et des débordements aux petites largeurs. La tâche les corrige et reporte les valeurs dans
`DESIGN_SYSTEM.md`. La spec exige que le PM valide les valeurs **avant toute implémentation**.

## A. Décisions du PM (plan validé le 2026-12-21)

| # | Décision |
|---|---|
| D1 | Icônes dans la navigation latérale, partagées avec la barre du bas via `NavIcon`. L'écart « navigation sans icônes » sort de la liste du lot 4 |
| D2 | Libellé actif en `--text-primary` dans les deux thèmes |
| D3 | Tokens clairs : `--color-ok` et `--color-income` `#147638`, `--color-over` `#bb3833` |
| D4, D5 | `--border-field` : `#8e8e9b` en clair, `#706a72` en sombre |
| D6 | Le bouton de saisie du prévu est un champ : il prend `--border-field` |
| D7 | Survol de « Déconnecter » : texte en `--surface-card` |
| D8 | U+202F (absent de Plus Jakarta Sans) associé au glyphe de U+00A0 |
| D9 (modifiée) | Colonnes ajustées au contenu à toutes les largeurs sous 768px. « Dashboard » et « Paramètres » (EN « Dashboard », « Settings ») restent dès 360px. « Accueil » / « Réglages » (EN « Home » / « Settings ») et la marge `--space-xs` seulement sous 360px |
| D10 | Sous 360px, l'emplacement vide de l'avatar n'est pas affiché |
| D11 | Pastille « Ajusté manuellement » corrigée ici (texte en `--text-primary`) |
| « Aujourd'hui » | Décision selon la mesure : texte court (« Auj. » / « Today ») à toute largeur sous 768px où il tient sans débordement, avec les cibles de 44px et la largeur réservée du mois ; sinon icône seule avec le nom accessible existant. Seuils éventuellement différents en FR et en EN |

**À noter dans la PR :** `--color-warn` clair sur `--surface-app` à 4,54:1 (conforme, sous la cible de 4,6:1,
inchangé). Si « Aujourd'hui » sort en icône seule partout sous 500px dans les deux langues, le signaler.

**Ni PR ni clôture avant la revue de la branche par le PM.**

## B. Mesures de contraste (calculées, cinq palettes)

Ordre des colonnes : terracotta / linen / gold / midnight / aurora.

| Cas | Avant | Après |
|---|---|---|
| Nav active, libellé, clair | 3,96 / 4,34 / 4,09 / 4,54 / 4,62 | 15,96 / 16,08 / 16,01 / 15,86 / 15,92 |
| Nav active, libellé, sombre | 5,68 / 8,76 / 6,80 / 6,18 / 6,09 | 11,10 / 10,79 / 10,57 / 10,08 / 10,56 |
| Nav active, icône accent sur fond atténué (≥ 3) | — | clair : valeurs « avant » du libellé clair ; sombre : idem sombre |
| Survol « Déconnecter », sombre | 2,16 / 2,21 / 2,19 / 2,22 / 2,17 | 6,63 / 6,48 / 6,54 / 6,22 / 6,62 |
| Survol « Déconnecter », clair | 3,62 (toutes) | 5,64 (toutes, avec `#bb3833`) ; 5,02 sans D3 |
| Bordure de champ sur carte, sombre (D5) | 1,25 / 1,27 / 1,25 / 1,32 / 1,27 | 3,35 / 3,27 / 3,30 / 3,14 / 3,34 |

Identiques dans les cinq palettes, en clair :

| Cas | Avant (carte / `--surface-app`) | Après |
|---|---|---|
| Pastille « ok » | 4,27 / 4,13 | 4,83 / 4,66 |
| Pastille « dépassé » | 4,36 / 4,21 | 4,85 / 4,72 |
| `--color-ok` et `--color-income` sur carte | 5,02 | 5,71 |
| `--color-over` sur carte | 5,02 | 5,64 |
| Bordure de champ | 1,23 / 1,19 | 3,23 / 3,13 |

En sombre, les pastilles passent déjà et ne changent pas (ok 6,80 à 7,36 ; dépassé 4,93 à 5,25). `--color-warn` clair
(4,66 / 4,54) passe et reste inchangé. Le code ne définit que la palette terracotta : les autres sont calculées depuis
les valeurs du § 4.4.

## C. Petites largeurs (estimations tirées des métriques de la police, à confirmer au navigateur)

- **Barre du bas**, libellés à 12px : Dashboard 63,5, Budget 43, Transactions 72,4, Catégories 64,4, Paramètres 66.
  Cinq colonnes égales font 59px à 320 et 70px à 375 : des libellés sont tronqués **aux deux largeurs**. Des colonnes
  ajustées au contenu : 309,5px pour 349 à 375 et 334 à 360 (FR). À 320 : 276px avec les libellés courts en français,
  pour 310px disponibles avec la marge `--space-xs`. Le 11px ne résout rien (« Transactions » : 66px).
- **Topbar**, sélecteur de mois ≈ 219px (« Septembre 2026 » : 123px). Bouton « Aujourd'hui » avec texte court :
  ≈ 65px (« Auj. ») et 82px (« Today »). Sous 500px, écart de grille `--space-sm`.
- **320px** : 219 + 44 + 44 = 307px pour 302px à l'intérieur de la bordure, d'où D10. Sans l'emplacement : sélecteur
  aligné à droite, 44 + 4 + 219 = 267px pour 270.

## Global Constraints

- Ratios : texte ≥ 4,5:1 et éléments d'interface ≥ 3:1, deux thèmes, cinq palettes ; viser 4,6:1 au moins pour le texte.
- Couleur de marque inchangée ; thème sombre visuellement inchangé sauf valeur validée (D2, D5, D7).
- Cibles ≥ 44px ; largeur réservée du nom du mois conservée ; aucune ombre ; tokens uniquement ; mobile-first.
- Aucune dépendance npm ; aucun sélecteur de langue ni code permanent pour vérifier l'anglais.
- Hors périmètre : harmonisation des boutons, widgets et barre prévu / réel, mois système.

## Review Focus

1. Passage d'un mois court à un mois long, et apparition d'« Aujourd'hui » : les flèches ne bougent pas.
2. Catégories entre 500 et 767px : le bouton d'ajout de la topbar ne chevauche pas « Aujourd'hui ».
3. Survol des champs et listes avec la nouvelle bordure : le changement reste visible ; l'erreur reste en rouge.
4. Mouvement réduit : la sidebar s'ouvre et se ferme toujours, le hamburger réapparaît sans délai.
5. Montants à séparateur de milliers aux graisses 400, 500 et 600 : aucun repli de police, aucune coupure de ligne.

## Tâches

### Tâche 0 : enregistrer le plan
- [ ] Copier ce plan dans `.ai/tasks/active/TASK-039b-accessibilite-theme-clair-plan.md`.
- [ ] Commit `docs: add TASK-039b spec and implementation plan`. Push de la branche après les commits.

### Tâche 1 : contrastes et navigation latérale (points 1, 2, 4, 5)
**Fichiers :** `src/styles.scss` ; `components/layout/sidebar/{sidebar.html,sidebar.scss,sidebar.ts,sidebar.spec.ts}` ;
`components/layout/bottom-nav/{bottom-nav.html,bottom-nav.ts}` ; créer `components/ui/nav-icon/{nav-icon.ts,nav-icon.html}` ;
`components/ui/opening-balance/opening-balance.scss` (D11).

**Produit :** `NavIcon`, sélecteur `app-nav-icon`, `readonly name = input.required<NavItem['icon']>()`, SVG `aria-hidden`.

- [ ] Test dans `sidebar.spec.ts` : « affiche une icône décorative par entrée » (5 `svg[aria-hidden="true"]` dans
      `.sidebar-nav-list`). Lancer : échec attendu.
- [ ] Déplacer le `@switch` des SVG de `bottom-nav.html` dans `NavIcon` ; l'utiliser dans les deux navigations, sans
      changement visuel de la barre du bas (taille et trait par les tokens `--size-icon`, `--size-icon-stroke`).
- [ ] Sidebar : `.sidebar-item` en flex avec écart `--space-sm` ; actif : fond `--color-accent-soft`, libellé
      `--text-primary`, icône `--color-accent`.
- [ ] `styles.scss`, bloc clair : `--color-income` et `--color-ok` `#147638`, `--color-ok-soft`
      `rgba(20, 118, 56, 0.12)`, `--color-over` `#bb3833`, `--color-over-soft` `rgba(187, 56, 51, 0.1)` ; commentaires à jour.
- [ ] `.logout-button:hover` : `color: var(--color-surface)`.
- [ ] `.opening-badge-manual` : `color: var(--text-primary)`.
- [ ] `npx ng test --no-watch`, puis commit `fix: meet contrast thresholds for navigation, status pills and logout`.

### Tâche 2 : bordure des champs (point 3)
**Fichiers :** `src/styles.scss` ; `.scss` de `transaction-form`, `select-field`, `date-picker`, `month-picker`,
`recurring-rule-manager`, `opening-balance`, `family-card`, `pages/auth`, `pages/budget-mensuel`.

- [ ] Créer `--border-field` : `#706a72` dans `:root`, `#8e8e9b` dans `[data-theme='light']`.
- [ ] L'appliquer à la bordure au repos de : `input` (formulaire de transaction), `.select-trigger`, les deux
      `.picker-trigger`, `.form-field input`, `.opening-input` et `.opening-sign`, `.input` et `.select` de la carte
      famille, `input` d'Auth, `.planned-button` (D6). Survols, focus et erreur inchangés. Les boutons, panneaux et
      cartes gardent `--border`.
- [ ] Vérifier par `Grep` qu'aucun champ ne garde `--border`, puis commit `fix: give form fields a visible border`.

### Tâche 3 : mouvement réduit (point 6)
Transitions sans garde trouvées : sidebar (panneau, bouton ×, entrées, « Déconnecter »), hamburger (barres et délai
d'opacité), chevron des cartes du Budget Mensuel, chevrons du calendrier et de la liste déroulante, halo de la bascule
de thème (0,15s), carte famille, Catégories, Auth, Landing. La seule animation (notification d'annulation) est gardée.

- [ ] Ajouter dans `src/styles.scss` une règle unique sous `@media (prefers-reduced-motion: reduce)` :
      `*, *::before, *::after { transition: none !important; }`. Les gardes locales existantes restent.
- [ ] Vérifier au navigateur avec la préférence émulée : `transition-duration` calculée à `0s` sur `.sidebar`, une
      barre du hamburger, le chevron d'une carte et `.sidebar-item`.
- [ ] Commit `fix: disable transitions when reduced motion is requested`.

### Tâche 4 : police (point 7)
**Fichier :** `public/assets/fonts/plus-jakarta-sans.woff2` (la licence OFL reste à côté, aucun nom réservé).

- [ ] Relever avant : 285 glyphes, 229 caractères, axe `wght` 200–800, fonctionnalités GSUB et GPOS.
- [ ] Modifier le fichier actuel (pas de nouveau sous-ensemble, donc aucun glyphe perdu) avec fontTools en
      environnement éphémère ; `uv` télécharge Python et fontTools dans son cache, hors du projet :

```bash
uv run --with fonttools --with brotli python -c "from fontTools.ttLib import TTFont; p='public/assets/fonts/plus-jakarta-sans.woff2'; f=TTFont(p); [t.cmap.__setitem__(0x202F, t.cmap[0x00A0]) for t in f['cmap'].tables if t.isUnicode()]; f.save(p)"
```

- [ ] Vérifier après : 285 glyphes, 230 caractères (les 229 et U+202F), mêmes axes et fonctionnalités ; au
      navigateur, « 1 875,00 € » rendu par la seule police Plus Jakarta Sans.
- [ ] Commit `fix: map narrow no-break space in the self-hosted font`.

### Tâche 5 : petites largeurs (points 8, 9, 10)
**Fichiers :** `topbar.scss`, `month-selector.scss`, `bottom-nav.{ts,html,scss,spec.ts}`, `nav-items.ts`,
`models/navitem.ts`, `public/i18n/{fr,en}.json`, `month-selector.spec.ts`.

**Produit :** `NavItem.compactLabelKey?: string`, libellé employé sous 360px seulement. `BottomNav` suit
`matchMedia('(min-width: 360px)')` dans un signal (précédent : `budget-mensuel.ts`), pour que les tests vérifient le
choix selon la largeur ; sans `matchMedia`, libellés complets.

- [ ] Tests de la barre du bas, `matchMedia` simulé : à 375px, « Dashboard, Budget, Transactions, Catégories,
      Paramètres » (EN « Dashboard, Budget, Transactions, Categories, Settings ») ; à 320px, « Accueil, …, Réglages »
      (EN « Home, …, Settings ») ; le changement de largeur met les libellés à jour. Échec attendu à 320px.
- [ ] Test du sélecteur de mois : en EN, `.today-button` a pour nom accessible « Today ».
- [ ] `nav-items.ts` : `compactLabelKey` `bottomNav.home` (dashboard) et `bottomNav.settings` ; FR « Accueil »,
      « Réglages » ; EN « Home », « Settings ».
- [ ] `bottom-nav.scss` : `grid-template-columns: repeat(5, minmax(var(--size-touch-min), auto))` ; marge latérale
      `--space-xs` sous 360px.
- [ ] Mesurer au navigateur que les libellés complets tiennent à 360 et 375px, FR et EN (langue changée par
      `TranslocoService.setActiveLang` dans les outils, sans code ajouté). **S'ils ne tiennent pas : revenir vers le
      PM avec la largeur mesurée avant de changer le seuil.**
- [ ] `topbar.scss` : écart `--space-sm` sous 500px ; sous 360px, `.topbar-end` masqué, grille
      `minmax(0, 1fr) auto`, sélecteur aligné à droite.
- [ ] « Aujourd'hui » : mesurer sous 768px, FR et EN, à partir de quelle largeur le texte court tient. Critère : le
      bouton reste à au moins `--space-sm` de la bordure de la topbar et ne chevauche rien (Catégories comprises, avec
      son bouton d'ajout de 500 à 767px). Poser les seuils en media queries `min-width`, par langue avec
      `:host-context(:lang(en))` s'ils diffèrent ; en dessous, icône seule.
- [ ] Vérifier à 320, 360, 375, 499, 500, 768 et 1024px : aucun débordement ni ellipse, cibles ≥ 44px, Review Focus
      1 et 2. Arrêter `ng serve` ensuite.
- [ ] Commit `fix: fit the topbar and bottom navigation on narrow screens`.

### Tâche 6 : documentation (point 11, demandé par la spec)
- [ ] `DESIGN_SYSTEM.md` : § 2 (tableau de la topbar avec les seuils mesurés, barre du bas, navigation latérale),
      § 4.3 et § 4.4 (valeurs et ratios), `--border-field` (§ 4 et § 10, ligne « Champ de formulaire »), § 5.1
      (commande de la police).
- [ ] Écarts non conformes : retirer la note « navigation latérale » sans icônes du § 2 et « Déconnexion » du § 7.
      Au § 7, « navigation latérale » désigne le survol invisible, non corrigé ici : la mention reste.
- [ ] Commit `docs: record contrast, narrow width and font decisions (TASK-039b)`.

## Verification

- `npm run format`, `npm run lint`, `npm run format:check`, `npx ng test --no-watch`, `npm run build`,
  `git diff --check`, `git status` ; relecture du `git diff` réel.
- Au navigateur, thèmes clair et sombre : ratios relevés sur les couleurs calculées (nav active, pastille, champs,
  survol de « Déconnecter »), captures avant / après du sombre pour confirmer que seuls D2, D5 et D7 changent.
- Résultats (ratios, mesures, mouvement réduit, police) notés pour la description de la PR. La clôture attend la
  validation explicite de l'utilisateur.

## Résultats et notes pour la PR (2026-12-21)

**Mesures au navigateur**

- Libellés complets de la barre du bas : aucun tronqué à 360 et 375px, FR et EN. Libellés courts à 320px : aucun tronqué.
- « Aujourd'hui » : texte court dès 390px (FR) et 422px (EN), icône seule en dessous. Flèches fixes sur 12 mois.
- Topbar : 62px, aucun débordement ni chevauchement de 320 à 1024px, avec et sans barre de défilement.
- Mouvement réduit : `transition-duration` à `0s` (sidebar, entrées, « Déconnecter », hamburger, chevron, bascule de
  thème) ; la sidebar s'ouvre et se ferme toujours.
- Police : « 1 875,00 € » rendu par Plus Jakarta Sans seule aux graisses 400, 500 et 600. 285 glyphes avant et après,
  229 → 230 caractères, mêmes axes ; seule la table `cmap` change.
- Aucune dépendance ajoutée.

**À noter dans la PR**

- `--color-warn` clair sur son fond atténué, sur `--surface-app` : **4,52:1** au navigateur (le plan annonçait 4,54).
  Conforme, sous la cible de 4,6:1 ; inchangé.
- Pastilles au navigateur : ok 4,81 / 4,67 ; dépassé 4,85 / 4,70 (carte / `--surface-app`).
- D6 et D11 changent aussi le thème sombre, en plus de D2, D5 et D7.

**Écarts au plan**

- `nav-icon.scss` ajouté (le plan ne listait que le `.ts` et le `.html`).
- Sous 360px, l'emplacement de l'avatar a une largeur nulle mais garde sa hauteur : le masquer aurait réduit la topbar
  sur les pages sans sélecteur de mois.
- Review Focus 2 sans objet : Catégories n'a pas de sélecteur de mois.
- Pas de captures « avant » du sombre : remplacées par la relecture du diff (seul token sombre ajouté :
  `--border-field`) et les mesures au navigateur.
- Revue finale faite par l'agent lui-même (plan sans sous-agent).
- § 7 de `DESIGN_SYSTEM.md` : aucun écart « sans icônes » à retirer ; la mention « navigation latérale » qui reste vise
  le survol invisible.

**Constaté, non corrigé**

- Le bouton d'ajout de Catégories dans la topbar (500 à 767px) fait moins de 44px de haut (lot 4).
- À 360px, il ne reste que 2px entre le sélecteur de mois et l'emplacement vide de l'avatar (lot 5).
