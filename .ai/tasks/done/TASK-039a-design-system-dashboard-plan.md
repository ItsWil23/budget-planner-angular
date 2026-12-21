# TASK-039a — Plan : reporter les décisions UI dans `DESIGN_SYSTEM.md`

**Spec :** `.ai/tasks/active/TASK-039a-design-system-dashboard.md` · **Branche :** `chore/TASK-039a-design-system-dashboard`
**Statut :** validé par le PM avec réponses et corrections, intégrées ci-dessous.

## Contexte

Les décisions du Dashboard (lot 3), celles restées dans les specs TASK-021 à 029 et plusieurs valeurs du code livré ne
sont pas écrites dans `DESIGN_SYSTEM.md`. La tâche les y reporte, et met à jour `.ai/roadmap.md` et
`.ai/product-vision.md` § 13. Documentation seule : aucun fichier de code ne change.

## A. Réponses du PM

- **A1** : ajouter au § 4.1 que le rouge sert aussi aux erreurs de saisie et au texte d'une action destructive. Token
  vérifié : `--color-over` est le token défini (§ 4.3, `styles.scss`) ; `--color-danger` n'est qu'un alias du pont
  temporaire. Le document n'emploie que **`--color-over`**.
- **A2** : aligné sur `domain-model.md` § 3. Vert jusqu'à 80 % inclus ; ambre de plus de 80 % à moins de 100 % ; gris
  « Prévu atteint » à exactement 100 %.
- **A3** : étendre la ligne « Table » existante, sans doublon.
- **A4** : noté au § 12, à trancher dans la spec de la carte prévu / réel.

## Règles de rédaction (retour PM)

- **Aucun défaut de la liste D n'est écrit comme une règle.** Soit le document énonce la règle visée avec la mention
  « code non conforme, voir PR », soit le point est laissé de côté.
- **Aucune affirmation de contraste non mesurée.**
- **Pas de section sans numéro ni de renumérotation** : les ajouts sont des sous-sections numérotées (2.1, 2.2, 10.1).

## B. Décisions à reporter, section par section

Sources : `S n` = point n de la spec ; `T0xx` = spec terminée ; `code` = fichier livré. Les anciens termes des specs
sont convertis (catégorie → **famille**, sous-catégorie → **catégorie**).

### En-tête, § 1
- Date de mise à jour : 2026-12-21.
- « Pour ce que ce document ne dit pas, le code livré fait référence ; tout écart est reporté ici. » (S6)

### § 2 Disposition
- Contenu de la topbar par largeur (`code` `topbar`, `month-selector`) : sous 500px `Aujourd'hui` (hors mois courant),
  sélecteur, emplacement avatar de 44px (vide, lot 5) ; 500 à 767px, en plus le bouton d'ajout de la page (seule
  Catégories l'utilise) ; 768 à 1023px hamburger et titre `--text-heading`, « Aujourd'hui » à droite du sélecteur ; dès
  1024px pas de titre. Paramètres : topbar de 768 à 1023px seulement. Libellé court de « Aujourd'hui » sous 768px.
  Remplace la phrase actuelle « Topbar mobile (sous 768px) ».
- Topbar, valeurs (`code`) : `--surface-card`, `--border`, `--radius-lg`, padding `--space-sm` / `--space-lg`, hauteur
  62px. La marge sous la topbar n'est pas écrite (D11).
- Navigation (`code` `sidebar`, `bottom-nav` ; S1) : **16rem** ; tiroir de 768 à 1023px, île fixe dès 1024px ; entrée
  active `--color-accent-soft` + texte accent ; pied : bascule de thème, utilisateur, déconnexion. Barre du bas :
  `--size-bottom-nav`, marges `--space-md` + safe-area, `--radius-lg`, entrée active en accent avec trait 24×2px. La
  règle « icône + libellé » reste, avec « code non conforme (sidebar), voir PR ».
- Bouton d'ajout de page : pleine largeur sous 768px, à droite de 768 à 1023px, à gauche dès 1024px (T029, `code`).
- « Cas de l'en-tête du Dashboard » : ajouter le renvoi vers § 2.1.

### § 2.1 « Dashboard — règles d'affichage » (S1), juste après « Cas de l'en-tête du Dashboard »
En-tête en équation et réserve des charges fixes ; libellés du résultat et position ; quatre états ; barre globale de
l'engagé ; dérapages et pilules ; carte prévu / réel (6 lignes + « + N autres », tri) ; tableau des statuts
d'affichage, avec les bornes d'A2 (« jusqu'à 80 % inclus » / « plus de 80 % à moins de 100 % ») ; niveau familles /
catégories ; donut et légende ; pastilles ; composition (5 îles, 1,55 / 1, 16rem).

### § 2.2 « Grille du Budget Mensuel »
Une île par famille ; cartes plafonnées à **30rem**, groupe centré (T021, ajustement du 2026-11-17) ;
`min(5, floor((W+16)/336))` colonnes, groupes petite / moyenne / grande jamais mélangés, grandes jamais fusionnées,
sinon colonnes équilibrées, jamais de division ; sous 1024px inchangé (T022) ; noms de famille et de catégorie sur deux
lignes au plus, coupure aux espaces puis césure, `lang` suivant la langue active (T024).

### § 4 Couleur
- § 4.1 : la ligne « Identité de famille » renvoie aux pastilles du § 2.1 ; « `--color-over` sert aussi aux erreurs de
  saisie et au texte d'une action destructive » (A1).
- § 4.3 : la phrase sur `--color-warn` précise le statut métier `on-track` (plus de 80 % à 100 % inclus) et renvoie aux
  statuts d'affichage du § 2.1.
- § 4.4 : ce document prévaut sur `.ai/design/palettes.html` (S7).
- § 4.5 (S2) : les 10 teintes dans l'ordre d'attribution, « Autres » `#6e6e6e` hachuré à 45°. Limites : Rose et
  Sarcelle en deutéranopie / protanopie, Olive près du vert en clair, et **en thème clair Cyan (3,38:1) et Olive
  (3,41:1) juste au-dessus du seuil**.

### § 5 Typographie (S3)
- § 5.3 : `--num-hero-compact` 38px, 400, sous 360px. § 5.4 : « 9 tailles » devient « 10 tailles ».

### § 7 États (S6 sauf mention)
- Survol, couleurs : bordure `--color-accent` (sélecteurs, navigation de calendrier, boutons des règles) ; fond
  `--color-accent-soft` (items de menu, boutons secondaires du formulaire) ; bordure `--text-muted` (saisie du prévu) ;
  `--border` (jour du calendrier).
- Règle visée : un survol posé est visible et garde un contraste du texte ≥ 4,5:1 ; « code non conforme (sélecteur de
  mois, navigation, boutons primaires, Déconnexion), voir PR ». Catégories, Auth et Landing : hors relevé (lots 4 et 6).
- Erreur : `--text-caption` en `--color-over`, bordure du champ de même couleur, au plus près du champ, `role="alert"` ;
  « code non conforme (erreur globale du dialogue des règles), voir PR ».
- Chargement : aucun squelette dans le code livré ; la règle existante reste.
- Désactivé : règle existante inchangée, avec « code non conforme (sélecteur, calendrier, Catégories), voir PR » ;
  l'aide nomme les familles indisponibles et mène à Catégories, brouillon non conservé, provisoire (T028).

### § 10 Composants

| Ligne ou sous-section | Contenu | Source |
|---|---|---|
| **Barre prévu / réel** (remplace « Barre de progression ») | Texte de la spec | S4 |
| Table (ligne existante étendue) | Ajout de la légende du donut (A3) | S4 |
| Bouton primaire | Texte `--surface-card` sur `--color-accent`, avec les ratios mesurés (tableau ci-dessous) | T029 |
| Boutons | Le document fait foi (`--radius-sm`, secondaire transparent) ; « code non conforme, voir PR » | S7 |
| Champ de formulaire | Label visible, 44px, `--surface-app`, `--radius-md`, erreur sous le champ ; 2 colonnes si conteneur ≥ 480px ; actions empilées, à droite dès 768px | T029, `code` |
| Modale (valeurs) | 560px max, 90 % de large, hauteur `100dvh − 2 × --space-lg` défilante, `--surface-card`, `--radius-lg`, padding `--space-xl`, titre `--text-heading`, × de 44px ; `--border` et transition du § 9 attendus : « code non conforme, voir PR » | `code` `modal` |
| Menu d'actions « ⋯ » (nouveau) | Déclencheur 44px distinct du dépliage ; un seul ouvert ; Échap, clic extérieur, Tab ; retour du focus ; flèches, Début, Fin ; s'ouvre vers le haut faute de place ; panneau `--radius-lg`, 12rem min ; items 44px ; absent en lecture seule | T023, T027a-c |
| Édition d'une transaction (nouveau) | Même formulaire en modale, titre et bouton propres, focus rendu au « ⋯ » ; après ajout ou modification le mois affiché suit ; date par défaut = aujourd'hui (heure locale) | T025, T027b |
| Suppression (nouveau) | Confirmation en modale, « Supprimer » en texte `--color-over` ; × et Échap annulent | T027c |
| Notification d'annulation (nouveau) | 10 s, `role="status"`, sans bouton de fermeture, une seule à la fois ; au-dessus de la barre du bas, en bas à droite (28rem) dès 768px ; barre de temps accent, fixe en mouvement réduit ; focus sur « Annuler » puis « Nouvelle transaction » ; le message ne cite pas la durée | T027c |
| § 10.1 Liste des transactions | Une île, sans carte par ligne ; compact sous **720px de conteneur** (pastille, libellé, montant / date, menu), dépliage d'une seule ligne par toute la ligne, chevron centré ; au-delà colonnes classiques à largeurs stables, date et montant à droite ; aucun défilement horizontal ; `--num-body`, `--text-emphasis`, secondaire `--text-caption` ; date localisée à mois abrégé | T029 |
| Liste déroulante (nouveau) | Composant partagé thémé, place du chevron réservée, panneau opaque borné en hauteur, items 44px, clavier complet ; consommateurs : transaction et règles | T029 |
| Calendrier journalier (nouveau) | Jour → mois → année ; seul le choix d'un jour enregistre ; aujourd'hui et sélection non portés par la couleur seule ; 7 colonnes à 375px | T029 |
| Menu de compte | Règle conservée ; mention « non livré, lot 5 » | `code` |

Contraste mesuré du texte du bouton primaire (`--surface-card` sur `--color-accent`, au repos) :

| Palette | Sombre | Clair |
|---|---|---|
| terracotta | 7.34:1 | 4.51:1 |
| linen | 11.62:1 | 4.90:1 |
| gold | 9.21:1 | 4.64:1 |
| midnight | 8.47:1 | 5.20:1 |
| aurora | 8.28:1 | 5.27:1 |

### § 12
- Retirer la ligne « Palette catégorielle » (S2).
- Ajouter : couleur au-delà de 10 catégories, à trancher dans la spec de la carte prévu / réel (A4).

### `roadmap.md` et `product-vision.md` (S8)
- § 6 : puces remplacées par le bloc exact de la spec ; prérequis et contrainte transverse gardés.
- § 7 (autorisé par le PM, seule modification hors § 6) : la puce « Palette catégorielle à produire… » devient
  « Palette catégorielle produite, voir `DESIGN_SYSTEM.md` § 4.5 ».
- `product-vision.md` § 13 : ligne `2026-12-21` de la spec.

### Décisions non reportées
- T026 : service seul, aucune décision d'interface.
- Déjà écrites : aucune ombre, survol non requis, cible de 44px, option désactivée visible.
- **T011 à T013 et T020 non relues** (hors plage de la spec) : à signaler dans la PR, suite à prévoir.

## C. Contraste de la palette sur `--surface-card` (cible ≥ 3:1)

| Teinte | Clair | Terracotta | Linen | Gold | Midnight | Aurora |
|---|---|---|---|---|---|---|
| Olive `#869225` | 3.41 | 5.16 | 5.04 | 5.09 | 4.83 | 5.14 |
| Cyan `#1a99ae` | 3.38 | 5.21 | 5.09 | 5.14 | 4.88 | 5.19 |
| Violet `#8063cf` | 4.56 | 3.86 | 3.77 | 3.81 | 3.62 | 3.85 |
| Rose `#c26289` | 3.89 | 4.53 | 4.42 | 4.47 | 4.24 | 4.52 |
| Pervenche `#6e82d7` | 3.60 | 4.89 | 4.78 | 4.83 | 4.59 | 4.88 |
| Sarcelle `#0f8d81` | 4.08 | 4.31 | 4.22 | 4.26 | 4.04 | 4.30 |
| Magenta `#bc51a6` | 4.32 | 4.08 | 3.98 | 4.02 | 3.82 | 4.07 |
| Bleu `#4083db` | 3.83 | 4.60 | 4.49 | 4.54 | 4.31 | 4.59 |
| Orchidée `#a66dc5` | 3.74 | 4.71 | 4.60 | 4.64 | 4.41 | 4.69 |
| Ardoise `#65859b` | 3.90 | 4.51 | 4.41 | 4.45 | 4.23 | 4.50 |
| Autres `#6e6e6e` | 5.10 | 3.45 | 3.37 | 3.41 | 3.24 | 3.44 |

## D. Incohérences code / document à lister dans la PR (sans correction)

Relevé par lecture des SCSS, sans vérification en navigateur. Correction : **TASK-039b** pour le survol de
« Déconnexion » (D5) et les transitions (D7) ; **lot 4** pour le reste.

1. Boutons en `--radius-md` au lieu de `--radius-sm` ; secondaires sur `--surface-card` / `--surface-app` au lieu de
   transparent.
2. Navigation latérale sans icônes (§ 2 : « icône + libellé »).
3. Modale sans bordure (§ 4.6, § 10) et sans transition d'ouverture (§ 9).
4. Survol invisible : `--color-surface-hover` vaut `--surface-card` (sélecteur de mois, navigation) et
   `--color-accent-hover` vaut `--color-accent` (boutons primaires).
5. Survol de « Déconnexion » : texte sur rouge à 2.16:1 (sombre) et 3.62:1 (clair). → TASK-039b
6. Sidebar : 1.25rem / graisse 700 et 0.875rem, hors échelle (§ 5).
7. Transitions sans `prefers-reduced-motion` : sidebar (0.3s), hamburger, chevron des cartes (150ms). → TASK-039b
8. État désactivé sans l'opacité ~45 % du § 7 (sélecteur, calendrier ; Catégories à 50 %).
9. Sélection pleine accent (sélecteur de mois des règles) contre accent atténué (calendrier).
10. Erreur globale du dialogue des règles (`#recurring-rule-error`) sans style d'erreur.
11. Écarts d'espacement au § 6 : marge de la topbar 16px sur mobile (12px prévus), île de la liste à 20px.

## E. Exécution

Contraintes : trois documents modifiés seulement (plus spec et plan ajoutés dans `.ai/tasks/active/`) ; aucune valeur
nouvelle hors spec et code ; une commande par appel ; **ni PR ni archivage avant la revue de la branche par le PM**.

- [ ] **0.** Enregistrer ce plan dans `.ai/tasks/active/TASK-039a-design-system-dashboard-plan.md`.
- [ ] **1.** `DESIGN_SYSTEM.md`, points 1 à 4. Commit (avec spec et plan) :
      `docs: add dashboard display rules to design system (TASK-039a)`.
- [ ] **2.** `DESIGN_SYSTEM.md`, points 5 à 7. Commit : `docs: record shipped UI decisions in design system (TASK-039a)`.
- [ ] **3.** `roadmap.md` § 6 et § 7, `product-vision.md` § 13. Commit :
      `docs: update roadmap and product vision for dashboard design (TASK-039a)`.
- [ ] **4.** Vérifier, puis pousser la branche.

## Vérification

- `npm run format` avant chaque commit ; puis `npm run lint`, `npm run format:check`, `npx ng test --no-watch`,
  `npm run build`, `git diff --check`, `git status`.
- `git diff --stat main` : aucun fichier sous `src/` ni `public/`.
- Relecture du diff réel, point par point contre la spec (S1 à S8) et contre les règles de rédaction.
- Recherches sans résultat dans `DESIGN_SYSTEM.md` : `provisoires`, `#7aa2f7`, `9 tailles`,
  `Barre de progression prévu`, `sous-catégorie`, `40rem`, `--color-danger`.
