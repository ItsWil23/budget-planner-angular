## Tâche : TASK-039b — contrastes du thème clair, police et petites largeurs

Lot : 3 (corrections transverses avant les widgets du Dashboard)
Plan : requis — le plan propose les valeurs (points 2, 3 et 4) et les mesures de contraste ; le PM les valide avant toute
implémentation.
Branche : `fix/TASK-039b-accessibilite-theme-clair`, depuis `main` **après la fusion de TASK-039a**.

### Suivi de livraison — 2026-12-21

- Commits : `8e28bda` (spec et plan), `6247816` (points 1, 2 et 4), `e1ada6a` (point 3), `acb2ae0` (point 6), `854516d`
  (point 7), `7be5d62` (points 8 à 10), `1564f0a` (point 11), `b5bacfe` (résultats de vérification), puis le commit
  d'archivage `docs: archive TASK-039b spec`.
- Revue PM du plan : validé avec les décisions D1 à D11. D9 modifiée (libellés courts sous 360px seulement) et
  « Aujourd'hui » tranché par la mesure.
- Revue PM de la branche : validée, aucune correction demandée.
- Validation : l'utilisateur a transmis la revue PM avec la consigne de clôturer. Aucune revue d'usage rapportée.
- Écarts avec la spec :
  - La navigation latérale n'avait pas d'icônes : elles sont ajoutées (composant partagé `NavIcon`).
  - U+202F n'existe pas dans Plus Jakarta Sans : il reprend le glyphe de U+00A0, sans nouveau sous-ensemble ; la
    commande notée au § 5.1 est celle de cet ajout.
  - Le thème sombre change sur les points validés : libellé actif, bordure de champ (dont la saisie du prévu), survol
    de « Déconnecter », pastille « Ajusté manuellement ».
  - Hors liste de la spec : pastille « Ajusté manuellement » (D11), même défaut de contraste que la navigation.
  - Sous 360px, l'emplacement de l'avatar a une largeur nulle et garde sa hauteur.
  - `--color-warn` clair sur son fond atténué, sur `--surface-app` : 4,52:1, conforme mais sous la cible de 4,6:1 ;
    inchangé.
- Vérifications faites sur `1564f0a` : `npm run lint` réussi ; `npm run format:check` réussi ; `npx ng test --no-watch` :
  784 tests sur 784 (40 fichiers) ; `npm run build` réussi avec des avertissements de budget (bundle initial 564 kB pour
  500 kB, et cinq SCSS) ; `git diff --check` réussi. À la clôture, sur `b5bacfe` : `npm run format:check` et
  `git diff --check` réussis.
- Vérifications au navigateur (contrastes, mouvement réduit, police, petites largeurs en FR et EN) : résultats à la fin
  du plan.
- Limites : pas de captures « avant » du thème sombre ; les palettes autres que terracotta sont calculées (absentes du
  code) ; revue finale faite par l'agent lui-même, sans relecteur indépendant.
- Constaté, non corrigé : bouton d'ajout de Catégories sous 44px de haut entre 500 et 767px, déjà présent sur `main`
  (lot 4) ; 2px entre le sélecteur de mois et l'emplacement de l'avatar à 360px (lot 5).
- Dépendances : aucune ajoutée.
- CI : non connue à la rédaction (elle s'exécute sur la PR).

### Contexte

La création du design system dans Claude Design et les maquettes du Dashboard ont révélé des défauts dans l'application
livrée : contrastes du thème clair sous les seuils WCAG, un caractère manquant dans la police, et des débordements
probables de la topbar et de la barre du bas aux petites largeurs. Cette tâche les corrige et reporte les valeurs
finales dans `DESIGN_SYSTEM.md`.

### Ce qu'il faut faire

**Contrastes du thème clair** (mesurés par Claude Design le 2026-12-08 ; à remesurer d'abord)

1. Entrée de navigation active : texte accent sur fond accent atténué à 3,96:1 (terracotta), 4,09:1 (gold), 4,33:1
   (linen), sous 4,5:1. **Correction décidée le 2026-12-21** : libellé actif en `--text-primary` ; l'accent reste porté
   par le fond atténué et l'icône (icône ≥ 3:1 contre ce fond, à mesurer). **La couleur de marque ne change pas.**
2. Pastilles de statut « ok » et « dépassé » : texte à 4,27:1 et 4,35:1 sur leur fond atténué. Le plan propose la
   correction (teinte du texte des pastilles, ou fond atténué plus clair) avec les ratios obtenus dans les deux thèmes.
   Claude Design proposait `--color-over` `#bb3833` en clair (4,85:1).
3. Bordure des champs : environ 1,2:1, et fond du champ (`#fbfbfd`) presque identique à la carte. Le plan propose une
   bordure de champ à ≥ 3:1 contre la carte (WCAG 1.4.11), par un token dédié si aucun ne convient (discipline du
   § 5.4 : un token ajouté est documenté).
4. Survol de « Déconnexion » (relevé par TASK-039a) : texte sur fond rouge à 2,16:1 (sombre) et 3,62:1 (clair). Le
   plan propose une correction qui atteint ≥ 4,5:1 dans les deux thèmes et les cinq palettes.
5. Toute nouvelle valeur garde ≥ 4,5:1 pour le texte et ≥ 3:1 pour les éléments d'interface, dans les deux thèmes et
   les cinq palettes, avec une marge (viser 4,6:1 au moins).

**Mouvement réduit** (relevé par TASK-039a)

6. Les transitions écrites en dur ignorent `prefers-reduced-motion` : ouverture de la sidebar (0.3s), hamburger,
   chevron des cartes (150ms). Les rendre conformes au § 9 de `DESIGN_SYSTEM.md` (pas d'animation, ou une animation
   réduite, quand la préférence est active). Le plan liste toute autre transition trouvée sans cette garde.

**Police**

7. Le sous-ensemble `public/assets/fonts/plus-jakarta-sans.woff2` ne contient pas l'espace fine insécable U+202F,
   séparateur des milliers du formatage français (`Intl.NumberFormat('fr-FR')`). Le régénérer en gardant **exactement**
   les glyphes actuels plus U+202F, et les mêmes axes (graisse variable). Aucune dépendance ajoutée au projet : l'outil
   de sous-ensemble est utilisé ponctuellement, la commande est notée dans `DESIGN_SYSTEM.md` § 5.1. La licence OFL
   reste à côté du fichier.

**Petites largeurs**

8. Topbar à 320 et 375px, en français et en anglais : le libellé court anglais « Today » du bouton « Aujourd'hui » ne
   tiendrait pas (environ 75px pour 62px) ; l'avatar dépasserait de 6px à 320px. Mesurer d'abord. Piste pour
   « Today » : icône seule avec « Today » comme nom accessible sous une largeur à déterminer. La largeur minimale du nom
   du mois est **conservée** (elle évite que les flèches bougent d'un mois à l'autre).
9. Barre du bas à 320px : vérifier si les cinq libellés tiennent en 12px. S'ils ne tiennent pas, le plan propose une
   solution dans l'échelle existante (libellés courts déjà présents dans `nav-items.ts`, ajustement d'espacement) ; une
   taille hors échelle (11px) n'est retenue qu'avec l'accord du PM et devient alors un token documenté.
10. Vérification en anglais : il n'y a pas de sélecteur de langue dans l'interface (prévu au lot 5). Vérifier l'anglais
   en changeant la langue active de Transloco pendant le contrôle (Playwright ou outils du navigateur), **sans ajouter
   d'interface ni de code permanent** ; ajouter si besoin des tests de composant en anglais.

**Documentation**

11. `DESIGN_SYSTEM.md` : valeurs finales des § 4.3 et § 4.4 (et ratios mesurés), token de bordure de champ s'il est
   créé, règle de la topbar et de la barre du bas aux petites largeurs, commande de génération de la police (§ 5.1).

### Fichiers concernés

- `src/styles.scss` (tokens), composants `sidebar/`, `bottom-nav/`, `topbar/`, `month-selector/`, chevron des cartes du Budget Mensuel (selon le plan),
  styles des pastilles et des champs
- `public/assets/fonts/plus-jakarta-sans.woff2`
- `DESIGN_SYSTEM.md` ; les `.spec.ts` touchés

### Critères d'acceptation

- C'est fait quand les défauts de contraste (points 1 à 4) sont corrigés, ratios mesurés et notés dans la PR et dans
  `DESIGN_SYSTEM.md`, dans les deux thèmes et les cinq palettes.
- C'est fait quand « 1 875,00 € » s'affiche entièrement dans Plus Jakarta Sans (aucun caractère dans la police de
  secours), et que le fichier de police ne perd aucun glyphe.
- C'est fait quand la topbar et la barre du bas tiennent sans débordement à 320 et 375px, en français et en anglais,
  avec des cibles ≥ 44px.
- C'est fait quand les transitions respectent `prefers-reduced-motion` (test ou vérification notée dans la PR).
- C'est fait quand le thème sombre est visuellement inchangé (sauf valeur explicitement validée par le PM).
- C'est fait quand `npm run lint`, `npm run format:check`, `npx ng test --no-watch`, `npm run build` et
  `git diff --check` passent, et qu'aucune dépendance n'est ajoutée.

### Hors périmètre pour cette tâche

- Harmonisation des boutons du code avec le document (lot 4).
- Sélecteur de langue dans l'interface (lot 5).
- Mois système figé au démarrage (spec de l'en-tête du Dashboard ou lot 7).
- Widgets du Dashboard et composant barre prévu / réel.

### Références

- `DESIGN_SYSTEM.md` § 4.3, 4.4, 5.1, 5.4, 8 ; revue du Projet PM `claude/revue-dashboard-lot-3.md` § 8 et 10
