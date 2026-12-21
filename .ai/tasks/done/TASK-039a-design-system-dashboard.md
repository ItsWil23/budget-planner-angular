## Tâche : TASK-039a — reporter les décisions UI dans `DESIGN_SYSTEM.md` (documentation seule)

Lot : 3 (prérequis des widgets du Dashboard)
Plan : requis — plan court, transmis au PM avant toute rédaction : liste des décisions à reporter, section par section,
avec leur source.
Branche : `chore/TASK-039a-design-system-dashboard`, depuis `main` à jour (TASK-042 fusionnée).

### Suivi de livraison — 2026-12-21

- Commits : `2ba6ca4` (points 1 à 4, spec et plan), `608f9cb` (points 5 à 7), `a085177` (roadmap et vision), `11b3ba8`
  (tokens `--color-danger`, demandés après revue PM), puis le commit d'archivage `docs: archive TASK-039a spec`.
- Revue PM du plan : validé avec quatre réponses (rouge pour les erreurs et actions destructives ; bornes des statuts
  alignées sur `domain-model.md` § 3 ; ligne « Table » étendue ; couleur au-delà de 10 catégories renvoyée à la spec de
  la carte) et six corrections (aucun défaut écrit comme une règle ; aucun contraste non mesuré ; sous-section 2.1 ;
  `roadmap.md` § 7 ; limites de Cyan et Olive ; contenu de la PR).
- Revue PM de la branche : conforme, deux points corrigés par `11b3ba8`. `--color-danger`, `-hover` et `-soft` sont
  documentés au § 4.3 et `--color-danger` est employé aux § 4.1, 7 et 10. La mention « boutons primaires » au § 7 est
  gardée avec le défaut constaté : elle figurait au point D4 du plan approuvé, ajoutée en intégrant le premier retour
  du PM sans lui être signalée.
- Validation : l'utilisateur a transmis la revue PM avec la consigne de clôturer après ces corrections. Aucune revue
  d'usage rapportée ; la tâche ne change aucun rendu.
- Écarts avec la spec :
  - Statuts : « vert jusqu'à 80 % inclus, ambre de plus de 80 % à moins de 100 % », au lieu de « sous 80 % » et « entre
    80 % et 100 % exclu ».
  - La règle Dashboard est une sous-section § 2.1, et la ligne « Table » existante est étendue au lieu d'en ajouter une.
  - Ajouts hors liste : § 4.1, § 4.3 (précision sur `--color-warn` et alias de danger) et `roadmap.md` § 7.
  - § 2.2 : la disposition sous 1024px est décrite d'après le code (cartes repliables et raccourcis), et non par
    « inchangé ».
- Limites : les valeurs et les incohérences code / document viennent de la lecture du code et des specs, sans contrôle
  en navigateur. Les décisions de TASK-011 à TASK-013 et de TASK-020 n'ont pas été relues (hors plage de la spec).
  `--color-danger-surface`, employé par la carte de famille et défini nulle part, a été repéré pendant la correction
  après revue.
- Vérifications faites sur `a085177` : `npm run lint` réussi ; `npm run format:check` réussi ; `npx ng test --no-watch` :
  779 tests sur 779 (40 fichiers) ; `npm run build` réussi avec des avertissements de budget (bundle initial 562 kB pour
  500 kB, et cinq SCSS), aucun fichier de code ne différant de `main` ; `git diff --check` réussi. Après `11b3ba8`
  (document seul) : `npm run format:check` et `git diff --check` réussis ; lint, tests et build non relancés. Prettier
  ignore les `*.md` et `.ai/`.
- CI : non connue à la rédaction (elle s'exécute sur la PR).

### Contexte

La conception du Dashboard est terminée (revue du Projet PM `claude/revue-dashboard-lot-3.md`, § 8 à 10, et maquette
de référence dans Claude Design). Une décision n'existe que lorsqu'elle est écrite dans `DESIGN_SYSTEM.md` : cette
tâche reporte les décisions visuelles du lot 3, celles restées dans les specs terminées TASK-021 à TASK-029, et les
valeurs que le code livré applique sans que le document les décrive. **Aucun fichier de code ne change.** Les
corrections de code (contrastes, police, petites largeurs) sont l'objet de TASK-039b.

Les décisions ci-dessous sont reproduites ici pour que la tâche ne dépende pas d'un document hors dépôt.

### Ce qu'il faut faire

**1. Nouvelle section `DESIGN_SYSTEM.md` « Dashboard — règles d'affichage »** (à placer après le § 2 « Cas de
l'en-tête du Dashboard », qui y renvoie). Contenu :

- **En-tête (équation de tableur)** : Dépenses prévues · − Dépenses réelles · − Réservé aux charges fixes · = Reste à
  dépenser, en colonne de tableur (montants alignés à droite, chiffres tabulaires, trait avant le résultat) ; seul le
  résultat en chiffre héros. Une charge fixe payée moins cher que prévu garde son écart réservé jusqu'à la fin du
  mois (règle MVP). La ligne « Réservé aux charges fixes » s'affiche dès que le mois compte une catégorie
  fixe, même à 0 € ; absente pour un mois sans charge fixe et pour un mois passé. L'épargne a sa propre ligne
  (« Épargné X / Y ») ; « Disponible réel » en secondaire, sous-titré « Trésorerie d'après vos saisies ».
- **Libellés du résultat** : intitulés de ligne, sans préposition ni deux-points : « Reste à dépenser », « Dépassement »
  (mois en cours), « Non dépensé » / « Dépassement » (mois terminé) ; EN « Left to spend », « Over budget »,
  « Unspent ». « Dépassement » en rouge, sans icône. **Position** : sous 768px, toujours au-dessus du montant, sur une
  ligne, 8px d'écart, montant aligné à droite ; en desktop, toujours à côté, même ligne de base. Jamais selon le
  montant.
- **États de l'en-tête** : non préparé (invitation vers le Budget Mensuel, sans pilules), en cours (« jour N sur M »
  en texte, sans repère de rythme), terminé (bilan prévu − réel, sans réserve ; « terminé » et non « clôturé »), futur
  (traité comme le mois courant, réserve comprise). Libellés exacts : ceux de la maquette de référence, repris dans
  les specs des widgets.
- **Barre globale** : compare l'**engagé** (réel + réservé) au prévu ; « N % engagé » si le mois a une charge fixe,
  sinon et pour un mois passé « N % du prévu ». Statut écrit sous la barre, sans icône ; en dépassement, seulement le
  pourcentage.
- **Dérapages** : une ligne de texte sous la barre, seule icône d'alerte de l'en-tête ; pilules cliquables (44px),
  triées par montant de dépassement décroissant. Dérapage d'une ligne = engagé > prévu, montant = engagé − prévu.
  Sans dérapage : « Aucune famille / catégorie dépassée » avec coche verte (les signaux positifs gardent leur coche).
- **Carte prévu / réel** : 6 lignes au maximum puis « + N autres » ; les lignes en dérapage toujours affichées. Tri :
  dérapages (montant décroissant), puis lignes courantes et familles mixtes par pourcentage décroissant, puis lignes
  fixes par prévu décroissant ; à égalité, prévu le plus élevé d'abord ; ligne sans prévu ni réel absente. Mois passé :
  tri sur le total. « Réel / prévu » toujours en texte ; statut en texte (et icône pour un dépassement ou « proche »).
- **Statuts d'affichage d'une ligne** (le statut métier `under` / `on-track` / `over` de `domain-model.md` § 3 ne
  change pas) :

  | Situation | Affichage |
  |---|---|
  | Ligne courante sous 80 % | vert, « Reste X € » (Reste = prévu − engagé) |
  | Ligne courante entre 80 % et 100 % exclu | ambre, « Proche de la limite · reste X € » |
  | Exactement 100 % | gris neutre, « Prévu atteint » |
  | Engagé > prévu | rouge + icône, « Dépassé de X € » |
  | Réel sans prévu, mois préparé | rouge + icône, sans barre, « Hors budget · X € » |
  | Réel sans prévu, mois non préparé | neutre, sans barre ni icône, « Non prévu » |
  | Catégorie fixe ou famille entièrement fixe | jamais d'ambre ni de vert : « Réservé · X € » ou « Prévu atteint », rouge seulement en dérapage |
  | Famille mixte | rouge si dérapage ; sinon statut calculé sur sa seule part non fixe ; part non fixe sans prévu ni réel (mois courant ou futur) : traitée comme entièrement fixe |
  | Mois terminé | statut sur le total : « Dans le budget » (vert, « · non dépensé X € » si moins que prévu) ou dépassement ; jamais d'ambre |

- **Niveau affiché** : moins de 4 familles de dépense (non archivées, avec au moins une catégorie, quel que soit le
  mois) → catégories, sinon familles. Le même niveau pour la carte, le donut, les pilules et les libellés (« Dépenses
  par famille / par catégorie », EN « Spending by group / by category »).
- **Donut** : dépenses réelles seulement, 6 parts au plus (5 + « Autres »), total au centre ; légende en vrai tableau
  (en-têtes 12px, casse normale) dont les lignes sont des boutons ; interaction par la légende, jamais au survol seul.
  Sous-titre selon le niveau : « Dépenses réelles · sélectionnez une famille / une catégorie pour la repérer dans le
  graphique ».
- **Pastilles** : sur le Dashboard, colorées seulement pour les lignes de dépense (lien avec le donut et la carte) ;
  transactions de revenu et d'épargne en pastille neutre en contour (cercle gris vide). Mode familles : couleur de la
  famille ; mode catégories : palette attribuée dans un ordre stable (ordre des familles, puis des catégories), jamais
  selon le montant. Les autres écrans gardent la couleur de la famille.
- **Composition** : 5 îles au plus, jamais une île dans une île, tailles variées ; une seule carte KPI (Revenus) ;
  aucune icône décorative dans les titres. Desktop : en-tête pleine largeur en deux colonnes (équation et barre à
  gauche ; dérapages, épargne, disponible à droite), puis deux colonnes inégales (carte prévu / réel à gauche ;
  Revenus, donut, transactions à droite), colonnes 1,55 / 1. Largeur de la navigation : **16rem**, celle du code
  livré (décision du 2026-12-21 ; les 232px de la maquette ne sont pas retenus).

**2. `§ 4.5 Palette catégorielle`** : remplacer les valeurs provisoires par les 10 teintes, dans l'ordre
d'attribution : Olive `#869225`, Cyan `#1a99ae`, Violet `#8063cf`, Rose `#c26289`, Pervenche `#6e82d7`, Sarcelle
`#0f8d81`, Magenta `#bc51a6`, Bleu `#4083db`, Orchidée `#a66dc5`, Ardoise `#65859b`. « Autres » : `#6e6e6e` hachuré à
45° avec la couleur de la carte. Le plan mesure et note le contraste de chaque teinte sur `--surface-card` dans les deux thèmes (cible ≥ 3:1) ;
une teinte sous le seuil est signalée au PM, pas modifiée.
Limites connues : Rose et Sarcelle proches du gris en deutéranopie / protanopie (d'où le hachuré de « Autres » et la
légende en tableau) ; Olive à surveiller près du vert en thème clair. Retirer la ligne correspondante du § 12.

**3. `§ 5.3`** : ajouter le token `--num-hero-compact` 38px, graisse 400, chiffre héros sous 360px de large.

**4. `§ 10 Composants de base`** : remplacer la ligne « Barre de progression prévu/réel » par **« Barre prévu /
réel »** : réel en plein ; part réservée aux charges fixes en hachuré de la couleur du statut de la ligne (vert,
ambre, rouge ; gris sur une ligne fixe) ; trait vertical au prévu ; en dépassement, l'échelle s'étend jusqu'au réel et le trait recule ; couleur pilotée
par le statut d'affichage, jamais par la famille ; montants toujours écrits en texte à côté. Composant unique, appelé à
remplacer la barre actuelle du Budget Mensuel (tâche dédiée). Ajouter la ligne **« Table »** (légende du donut).

**5. Décisions UI restées dans les specs terminées** : relire `.ai/tasks/done/TASK-021` à `TASK-029` et reporter
dans les sections existantes chaque décision d'interface durable (grille du Budget Mensuel, menu d'actions de ligne,
cartes étroites, édition et suppression d'une transaction avec confirmation et annulation, styles de la liste des
transactions…). Le plan liste chaque décision retenue avec son fichier source ; une décision déjà présente dans le
document n'est pas dupliquée.

**6. Valeurs appliquées par le code mais absentes du document** : relever dans le code livré et décrire, sans les
modifier : couleurs de survol, style du message d'erreur, topbar (hauteur, contenu par largeur), largeur de la
navigation, modale, menu de compte, squelettes de chargement s'il y en a. Règle à écrire dans le § 1 : « Pour ce que ce
document ne dit pas, le code livré fait référence ; tout écart est reporté ici. » Signaler dans la PR toute
incohérence trouvée entre code et document **sans la corriger** (elle relèvera d'une tâche de correction).

**7. Arbitrages à noter** : `DESIGN_SYSTEM.md` prévaut sur `.ai/design/palettes.html` (maquette d'exploration) ; les
boutons suivent le document (rayon `--radius-sm`, secondaire transparent), l'harmonisation du code est à faire quand
les écrans concernés sont repris (lot 4).

**8. Autres documents** (modification explicitement demandée par cette spec) :
- `.ai/roadmap.md` § 6 : remplacer les puces du contenu par le bloc ci-dessous (garder les prérequis et la contrainte
  transverse).
- `.ai/product-vision.md` § 13 : ajouter « 2026-12-21 | Conception du Dashboard close : en-tête en équation avec la
  réserve des charges fixes, dérapage = engagé > prévu, niveau familles / catégories automatique, statuts d'affichage,
  palette catégorielle de 10 teintes ; détail dans `DESIGN_SYSTEM.md` ».

Bloc pour `roadmap.md` § 6 :

```markdown
- En-tête fixe en forme d'équation : dépenses prévues − dépenses réelles − réservé aux charges fixes = reste à
  dépenser ; épargne sur sa ligne ; barre globale de l'engagé ; dérapages en une ligne cliquable ; disponible réel en
  secondaire. États : non préparé, en cours, terminé (bilan), futur.
- Une carte KPI « Revenus » (réel principal, prévu en regard).
- Prévu / réel par famille ou par catégorie selon le nombre de familles (6 lignes au maximum), détail via le Budget
  Mensuel.
- Répartition des dépenses réelles en donut (5 parts + « Autres »), légende en tableau accessible.
- 5 dernières transactions, « Voir tout » et ajout rapide (fenêtre de saisie existante).
- Composant barre prévu / réel (TASK-040), palette catégorielle de 10 teintes.
- Graphiques sans bibliothèque (SVG et CSS), sous réserve d'un essai concluant.
- Règles d'affichage : `DESIGN_SYSTEM.md`, section « Dashboard — règles d'affichage ».
- v3.1 : widgets réarrangeables, catégories dépliables, échéances à venir, évolution sur 6 mois, interrupteur
  familles / catégories.
```

### Fichiers concernés

- `DESIGN_SYSTEM.md`, `.ai/roadmap.md`, `.ai/product-vision.md`
- En lecture seule : `.ai/tasks/done/TASK-021` à `TASK-029`, `src/` (relevé des valeurs)

### Critères d'acceptation

- C'est fait quand les points 1 à 8 sont reportés, sans contradiction interne dans `DESIGN_SYSTEM.md` (une règle
  déplacée n'existe plus à son ancien endroit).
- C'est fait quand aucun fichier hors des trois documents n'est modifié (`git diff --stat`).
- C'est fait quand chaque décision reportée au point 5 est sourcée dans le plan, et que les incohérences code /
  document trouvées au point 6 sont listées dans la PR.
- C'est fait quand `npm run format:check` et `git diff --check` passent.

### Hors périmètre pour cette tâche

- Toute modification de code, de style, de token appliqué ou de police → TASK-039b.
- Contrastes du thème clair, barre du bas et topbar à 320 / 375px, police U+202F → TASK-039b.
- Composant barre prévu / réel → TASK-040 ; widgets du Dashboard → specs dédiées.
- Libellés définitifs de la régularité (en attente du test de compréhension).

### Références

- Revue du Projet PM : `claude/revue-dashboard-lot-3.md` § 8 à 10 ; `claude/decisions-categories-regularite.md`
- `DESIGN_SYSTEM.md` § 2, 4, 5, 10, 12 ; `.ai/domain-model.md` § 3 ; `.ai/roadmap.md` § 6
