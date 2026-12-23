# Design system — Budget Planner v3

> Spécification exploitable pour l'implémentation. Toute valeur ici découle d'une décision tracée dans
> [`.ai/product-vision.md`](./.ai/product-vision.md) § 11. Aucune couleur, taille ou espacement ne doit être écrit
> en dur dans un composant : tout passe par les tokens de ce document.
> Exploration visuelle : [`.ai/design/palettes.html`](./.ai/design/palettes.html), [`.ai/design/fonts.html`](./.ai/design/fonts.html).
> Dernière mise à jour : 2026-12-21

---

## 1. Principe directeur

**Composants → tokens sémantiques → valeurs.** Un composant ne référence jamais une couleur ou une taille brute,
toujours un rôle (`--color-accent`, `--text-title`, `--space-md`). Changer de palette, de thème ou de langue ne doit
jamais nécessiter de toucher un composant.

**Échelle fixe, usage sémantique.** Les échelles ci-dessous (couleur, typographie, espacement) sont volontairement
courtes. Un composant pioche dans l'échelle existante ; on n'ajoute une valeur que si aucun rôle existant ne convient,
et jamais pour un seul composant isolé.

**Ce que ce document ne dit pas.** Pour ce que ce document ne dit pas, le code livré fait référence ; tout écart est
reporté ici.

## 2. Disposition — « cartes flottantes »

Pas de châssis applicatif. Le fond en mesh gradient est le fond de page et traverse toute l'interface. Chaque bloc —
navigation, barre supérieure, chaque carte — est une **île opaque**, séparée des autres par de l'espace. Appliqué à
toutes les pages, y compris Budget Mensuel (une île peut contenir une table entière).

```
┌─ page (fond mesh gradient, ne défile jamais sur desktop) ───────────────┐
│ ┌──────────┐  ┌────────────────────────────────────────────────────┐   │
│ │          │  │ topbar (île) : titre · sélecteur de mois · compte  │   │
│ │  nav     │  ├────────────────────────────────────────────────────┤   │
│ │  (île,   │  │ hero (île, fixe, non réarrangeable)                │   │
│ │  pleine  │  ├────────────────────────────────────────────────────┤   │
│ │  hauteur)│  │ grille de contenu (îles, défilement interne)       │   │
│ │          │  │  ...                                               │   │
│ └──────────┘  └────────────────────────────────────────────────────┘   │
└──────────────────────────────────────────────────────────────────────────┘
```

**Topbar.** Île en `--surface-card`, bordure `--border`, `--radius-lg`, padding `--space-sm` / `--space-lg`, hauteur
62px (contrôles de 44px). Contenu selon la largeur de la fenêtre ; le sélecteur de mois n'est présent que sur les
écrans liés à un mois :

| Largeur | Contenu |
|---|---|
| sous 360px | « Aujourd'hui » en icône seule (si le mois affiché n'est pas le mois courant), sélecteur de mois aligné à droite ; l'emplacement de l'avatar n'a pas de largeur ; pas de titre de page |
| 360 à 499px | « Aujourd'hui » (icône, puis libellé court selon les seuils ci-dessous), sélecteur de mois centré, emplacement de l'avatar (44px, vide jusqu'au lot 5) ; pas de titre de page |
| 500 à 767px | le même contenu, précédé du bouton d'ajout de la page quand elle le place dans la topbar (Catégories seulement) |
| 768 à 1023px | bouton hamburger, titre de page (`--text-heading`), sélecteur de mois, « Aujourd'hui » à sa droite, emplacement de l'avatar |
| dès 1024px | sélecteur de mois, « Aujourd'hui » à sa droite, emplacement de l'avatar ; pas de titre, la navigation indique la page active |

Sous 768px, « Aujourd'hui » est à gauche du sélecteur. Son libellé court n'apparaît qu'à partir de la largeur où il
tient à `--space-sm` au moins de la bordure : **390px en français** (« Auj. »), **422px en anglais** (« Today »). En
dessous, icône seule ; le nom accessible reste « Aujourd'hui » / « Today ». La largeur réservée au nom du mois (le
plus long de l'année) ne change à aucune largeur : les flèches ne bougent pas. Espace entre colonnes : `--space-sm`
de 360 à 499px, `--space-md` dès 500px. Sur Paramètres, la topbar n'est affichée que de 768 à 1023px.

**Navigation latérale** (dès 768px) : largeur 16rem (§ 2.1) ; chaque entrée a son icône (les mêmes que la barre du bas)
et son libellé ; entrée active sur fond `--color-accent-soft`, libellé en `--text-primary`, icône en `--color-accent` ;
au pied, bascule de thème, nom de l'utilisateur et « Déconnexion » (survol : fond `--color-danger-hover`, texte
`--surface-card`).

### Layout desktop (≥ 1024px)

- Racine applicative en `height: 100dvh`, `overflow: hidden`.
- Navigation : île pleine hauteur, fixe, icône + libellé (jamais un rail d'icônes seules).
- Topbar : île fixe en haut de la colonne de contenu, **toujours visible** (elle ne défile jamais avec le contenu).
  Son bord supérieur est aligné avec celui de la navigation.
- Le bouton d'ajout de l'en-tête de page est à gauche.
- Zone de contenu sous la topbar (hero + reste) : `overflow-y: auto`, seule cette zone défile.
- Le conteneur partagé des pages occupe toute la largeur disponible dans la zone de contenu : pas de plafond global
  qui recentre une page étroite sur les très grands écrans. Les formulaires et blocs qui ont besoin d'une mesure de
  lecture plus courte définissent leur propre largeur maximale localement.
- Le fond ne bouge donc jamais — c'est l'effet recherché, cohérent avec les références retenues.

### Layout mobile / tablette (< 1024px)

- Défilement de page classique (pas de `100dvh` contraint).
- Entre 768 et 1023px : navigation en tiroir (drawer), déclenchée par un bouton hamburger dans la topbar. Le fond du
  tiroir ouvert est assombri par `--overlay-scrim` (§ 4.6).
- Sous 768px : barre de navigation du bas, en île flottante au-dessus du contenu (icônes et libellés, cinq entrées).
  Il n'y a pas de tiroir sur mobile. Hauteur `--size-bottom-nav`, marges `--space-md` (plus la zone sûre en bas),
  `--radius-lg` ; entrée active en `--color-accent` avec un trait de 24×2px au-dessus. Colonnes ajustées à la largeur
  des libellés (44px au moins), jamais cinq colonnes égales, qui tronqueraient les plus longs. Sous 360px : libellés
  « Accueil » / « Réglages » (EN « Home » / « Settings ») au lieu de « Dashboard » / « Paramètres », et marges
  latérales `--space-xs`.
- Bouton d'ajout de l'en-tête de page : pleine largeur sous 768px, à droite de 768 à 1023px.
- Topbar (contenu : tableau ci-dessus) : **sticky** (`position: sticky; top: 0`), elle reste visible pendant le
  défilement de page.
- La topbar sticky est opaque (`--surface-card`) ; le défilement passe sous elle sans transparence.
- Chaque fonction doit être accessible au doigt (cible tactile ≥ 44×44px), aucune ne dépend du survol.

### Cas de l'en-tête du Dashboard

Le chiffre héros (`hero`) est **fixe, jamais réarrangeable**, même en v3.1 quand le reste du Dashboard devient une
grille de widgets. Sert de repère constant. Règles d'affichage : § 2.1.

### 2.1 Dashboard — règles d'affichage

- **En-tête (équation de tableur)** : Dépenses prévues · − Dépenses réelles · − Réservé aux charges fixes · = Reste à
  dépenser, en colonne de tableur (montants alignés à droite, chiffres tabulaires, trait avant le résultat) ; seul le
  résultat en chiffre héros. Une charge fixe payée moins cher que prévu garde son écart réservé jusqu'à la fin du
  mois (règle MVP). La ligne « Réservé aux charges fixes » s'affiche dès que le mois compte une catégorie fixe, même
  à 0 € ; absente pour un mois sans charge fixe et pour un mois passé. L'épargne a sa propre ligne
  (« Épargné X / Y ») ; « Disponible réel » en secondaire, sous-titré « Trésorerie d'après vos saisies ».
- **Libellés du résultat** : intitulés de ligne, sans préposition ni deux-points : « Reste à dépenser »,
  « Dépassement » (mois en cours), « Non dépensé » / « Dépassement » (mois terminé) ; EN « Left to spend »,
  « Over budget », « Unspent ». « Dépassement » en rouge, sans icône. **Position** : sous 768px, toujours au-dessus du
  montant, sur une ligne, 8px d'écart, montant aligné à droite ; en desktop, toujours à côté, même ligne de base.
  Jamais selon le montant.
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
- **Statuts d'affichage d'une ligne** (tableau ci-dessous ; le statut métier `under` / `on-track` / `over` de
  `domain-model.md` § 3 ne change pas).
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

| Situation | Affichage |
|---|---|
| Ligne courante jusqu'à 80 % inclus | vert, « Reste X € » (Reste = prévu − engagé) |
| Ligne courante de plus de 80 % à moins de 100 % | ambre, « Proche de la limite · reste X € » |
| Exactement 100 % | gris neutre, « Prévu atteint » |
| Engagé > prévu | rouge + icône, « Dépassé de X € » |
| Réel sans prévu, mois préparé | rouge + icône, sans barre, « Hors budget · X € » |
| Réel sans prévu, mois non préparé | neutre, sans barre ni icône, « Non prévu » |
| Catégorie fixe ou famille entièrement fixe | jamais d'ambre ni de vert : « Réservé · X € » ou « Prévu atteint », rouge seulement en dérapage |
| Famille mixte | rouge si dérapage ; sinon statut calculé sur sa seule part non fixe ; part non fixe sans prévu ni réel (mois courant ou futur) : traitée comme entièrement fixe |
| Mois terminé | statut sur le total : « Dans le budget » (vert, « · non dépensé X € » si moins que prévu) ou dépassement ; jamais d'ambre |

### 2.2 Grille du Budget Mensuel

- Une île par famille.
- **Dès 1024px, disposition groupée** : `min(5, floor((W + 16) / 336))` colonnes au plus, où W est la largeur du
  conteneur (320px par colonne au minimum, 16px d'espace). Cartes plafonnées à **30rem**, groupe de colonnes centré.
- Les cartes petites, moyennes et grandes (selon leur nombre de lignes) ne se mélangent jamais dans une colonne, et
  une grande n'est jamais fusionnée avec une autre. Une colonne n'est jamais divisée pour remplir la largeur.
- **Colonnes équilibrées** quand moins de 2 colonnes tiennent, ou quand les groupes ne tiennent pas dans le nombre de
  colonnes : cartes repliables, ouvertes par défaut, précédées d'une rangée de raccourcis vers les familles.
- **Sous 1024px** : toujours cette disposition, sur une colonne ; les raccourcis restent visibles sous la topbar.
- Noms de famille et de catégorie : deux lignes au plus, retour aux espaces puis césure (`hyphens: auto`, l'attribut
  `lang` de la page suivant la langue active).

## 3. Fond — mesh gradient organique

Plusieurs taches colorées très diffuses, tailles et positions variées, réparties sur tout le fond (pas seulement
aux coins).

### Génération

```ts
interface MeshBlob {
  x: number; // position en % (peut légèrement déborder : -10 à 110)
  y: number; // idem
  w: number; // largeur du dégradé radial en % (bornes : 20–62)
  h: number; // hauteur en %                    (bornes : 18–64)
}
```

- 6 à 8 taches par composition.
- Couleurs = les `hues` de la palette active (3 à 4 teintes définies par palette, voir § 4).
- Position/taille tirées via un générateur pseudo-aléatoire **borné** par les plages ci-dessus — jamais de tache
  pouvant couvrir tout l'écran ou disparaître à une taille nulle.
- CSS : une pile de `radial-gradient(w% h% at x% y%, hue 0%, transparent 64%)` sur un pseudo-élément `::before` en
  arrière-plan de la racine applicative, `inset: -10%` pour dépasser légèrement les bords.
- **Aucun flou** (`backdrop-filter` ou `filter: blur()`) — la diffusion vient uniquement du `transparent` en fin de
  dégradé. Coût de performance nul.

### Graine — stabilité et confidentialité

- Un **nombre aléatoire** (`crypto.getRandomValues`) est tiré **une seule fois**, au premier lancement, puis stocké
  dans `UserSettings.backgroundSeed`. La composition ne change plus ensuite : stable d'une session à l'autre.
- **Jamais dérivée de l'identifiant utilisateur.** L'algorithme de génération étant du code front, donc public, une
  graine déterministe à partir de l'identifiant rendrait le fond corrélable entre captures d'écran — un identifiant
  observable involontaire. Principe de minimisation : une donnée ne sert qu'à ce pour quoi elle est collectée.
- Jamais de nouveau tirage au chargement de page : l'interface doit rester visuellement constante.

### Piste écartée (documentée, pas fermée)

Semer la composition par le `monthKey` affiché plutôt que par utilisateur, pour donner un repère sensoriel au
changement de mois. Voir `product-vision.md` § 14 — à reconsidérer une fois le produit stabilisé.

## 4. Couleur

### 4.1 Trois axes indépendants, jamais mélangés

| Axe | Exprime | Traitement |
|---|---|---|
| **Nature** | revenu / dépense / épargne | Revenu = `--color-income`, signé « + ». Dépense = `--text-primary` (couleur de texte par défaut), signée « − ». Épargne = `--text-primary` comme une dépense, signée « − » en transaction ; ses barres de progression suivent le sens favorable inversé, comme les revenus (au-dessus du prévu : favorable). **Aucun token `expense` ni `saving`.** |
| **Santé budgétaire** | sous le budget / proche / dépassé | Seul axe qui emploie vert / ambre / rouge : `--color-ok`, `--color-warn`, `--color-over` (autre emploi du rouge ci-dessous) |
| **Identité de famille** | quelle famille | Palette catégorielle (`Family.color`), pastilles et graphiques uniquement ; sur le Dashboard, attribution selon le § 2.1 |

Les signes `+` / `−` ne sont pas décoratifs : ils garantissent que l'information n'est jamais portée par la couleur
seule (WCAG 1.4.1). Une dépense n'est pas une mauvaise nouvelle — payer son loyer dans l'enveloppe prévue est une
réussite. De même, aucun affichage ne dépend du nom d'une famille ou d'une catégorie : seul le type de la famille (revenu, dépense, épargne) pilote
signe, couleur et sens favorable.

Le rouge sert aussi aux erreurs de saisie et au texte d'une action destructive, par le token `--color-danger` (alias de
`--color-over`, § 4.3).

### 4.2 Échelle de luminance fixe (garantit le contraste par construction)

Chaque palette respecte les mêmes marches de luminance ; seules la teinte et la saturation varient. Le contraste ne
dépend que de la luminance : **aucune validation palette par palette n'est nécessaire**, seul l'accent est à
vérifier (jamais utilisé pour du texte long).

| Rôle | Luminance visée (sombre) | Luminance visée (clair) |
|---|---|---|
| `--surface-page` (fond de la scène, derrière le mesh) | ≈ 3–4 % | ≈ 92–95 % |
| `--surface-app` (fond sous les îles) | ≈ 6–8 % | ≈ 97–99 % |
| `--surface-card` (îles : nav, topbar, hero, cartes) | ≈ 10–12 % | 100 % (blanc pur) |
| `--border` (hairline 1px) | ≈ 17–19 % | ≈ 90–92 % |
| `--text-muted` (labels, dates) | ≈ 58–62 % | ≈ 40–44 % |
| `--text-primary` | ≈ 90–93 % | ≈ 8–10 % |

Règle de séparation : `--surface-card` est toujours nettement plus clair (sombre) ou plus contrasté (clair) que
`--surface-app`, complété par la hairline `--border`. **Aucune ombre portée dans les deux thèmes** — la profondeur
vient exclusivement de la luminance et de la bordure.

### 4.3 Couleurs sémantiques — invariantes, quelle que soit la palette

```css
/* Thème sombre (valeurs par défaut) */
--color-income:      #7dd3a0;
--color-ok:          #7dd3a0;
--color-ok-soft:      rgba(125,211,160,.14);
--color-over:        #f17c7c;
--color-over-soft:    rgba(241,124,124,.15);
--color-warn:        #e8c56b;
--color-warn-soft:    rgba(232,197,107,.14);

/* Thème clair (income, ok et over foncés le 2026-12-21 pour le contraste des pastilles) */
[data-theme='light'] {
  --color-income:      #147638;
  --color-ok:          #147638;
  --color-ok-soft:      rgba(20,118,56,.12);
  --color-over:        #bb3833;
  --color-over-soft:    rgba(187,56,51,.10);
  --color-warn:        #946000;
  --color-warn-soft:    rgba(148,96,0,.10);
}
```

Le contraste des tokens clairs sur `--surface-card: #ffffff` est ≥ 4.5:1 pour les couleurs de texte :
`--color-income` / `--color-ok` 5.71:1, `--color-over` 5.64:1, `--color-warn` 5.34:1. Les tokens sémantiques
varient selon le thème, mais restent invariants quelle que soit la palette. `--color-warn` représente le statut métier
`on-track` (plus de 80 % et jusqu'à 100 % inclus ; `domain-model.md` § 3) et a été validé visuellement en thème clair
et sombre le 2026-11-03. Les statuts d'affichage, où 100 % exactement est en gris neutre, sont au § 2.1.

**Pastilles de statut** (texte sur son fond atténué), identiques dans les cinq palettes en clair :

| Pastille | Clair, sur `--surface-card` | Clair, sur `--surface-app` | Sombre, sur `--surface-card` |
|---|---|---|---|
| ok | 4.81:1 | 4.67:1 | 6.79 à 7.35:1 |
| dépassé | 4.85:1 | 4.70:1 | 4.94 à 5.24:1 |
| proche (`warn`) | 4.67:1 | 4.52:1 (sous la cible de 4.6:1) | — |

**Alias pour les erreurs et les actions destructives**, définis dans `src/styles.scss` (bloc « Pont temporaire ») ; ils
suivent le thème comme leur source :

| Token | Alias de | Rôle |
|---|---|---|
| `--color-danger` | `--color-over` | erreurs de saisie (texte et bordure du champ), texte d'une action destructive |
| `--color-danger-hover` | `--color-over` | fond au survol d'une action destructive |
| `--color-danger-soft` | `--color-over-soft` | fond atténué d'une action destructive ; aucun emploi à ce jour |

### 4.4 Palettes — choix utilisateur

Une palette par défaut (couleur de marque) + 4 alternatives, sélectionnables dans les paramètres
(`UserSettings.palette`). Retenues après comparatif visuel ([`palettes.html`](./.ai/design/palettes.html)) :

| Identifiant | Nom | Rôle | Registre |
|---|---|---|---|
| `terracotta` | A — Terracotta | **Par défaut, couleur de marque** | Chaleureux, humain, sans connotation de luxe |
| `linen` | G — Lin & graphite | Alternative | Accent quasi neutre, intemporel |
| `gold` | C — Or sobre | Alternative | Le plus premium |
| `midnight` | E — Bleu nuit & cyan | Alternative | Calme, lisible, registre financier |
| `aurora` | H — Aurore | Alternative | Le plus spectaculaire |

Écartées : **D — Teal** (accent confondable avec `--color-income`), **B — Violet** (redondante avec Aurore),
**F — Corail** (accent trop proche de `--color-over`).

**Valeurs exactes** (extraites du comparatif, à reprendre telles quelles) ; en cas d'écart avec
`palettes.html`, maquette d'exploration, ce document prévaut :

```css
/* ===== terracotta (défaut — marque) ===== */
[data-theme='dark'][data-palette='terracotta'] {
  --surface-page: #0a0809; --surface-app: #0f0e10; --surface-card: #1b181b; --border: #2f2a2e;
  --text-primary: #eae7e8; --text-muted: #94898d;
  --color-accent: #e8926b; --color-accent-soft: rgba(232,146,107,.15);
  --mesh-hue-1: rgba(232,146,107,.22); --mesh-hue-2: rgba(124,92,190,.18); --mesh-hue-3: rgba(216,150,96,.13);
}
[data-theme='light'][data-palette='terracotta'] {
  --surface-page: #f0eaea; --color-accent: #c2562a; --color-accent-soft: rgba(194,86,42,.10);
  --mesh-hue-1: rgba(232,146,107,.40); --mesh-hue-2: rgba(150,120,210,.30); --mesh-hue-3: rgba(230,180,130,.22);
}

/* ===== linen ===== */
[data-theme='dark'][data-palette='linen'] {
  --surface-page: #09090a; --surface-app: #0f0f10; --surface-card: #1b1b1d; --border: #2e2e30;
  --text-primary: #ebeae8; --text-muted: #8d8c88;
  --color-accent: #ded3c0; --color-accent-soft: rgba(222,211,192,.12);
  --mesh-hue-1: rgba(210,190,160,.15); --mesh-hue-2: rgba(110,120,150,.17); --mesh-hue-3: rgba(160,150,170,.10);
}
[data-theme='light'][data-palette='linen'] {
  --surface-page: #f1efec; --color-accent: #7e6f52; --color-accent-soft: rgba(126,111,82,.10);
  --mesh-hue-1: rgba(215,196,166,.42); --mesh-hue-2: rgba(140,150,180,.26); --mesh-hue-3: rgba(180,170,190,.18);
}

/* ===== gold ===== */
[data-theme='dark'][data-palette='gold'] {
  --surface-page: #08080a; --surface-app: #0e0e10; --surface-card: #1a1a1d; --border: #2c2c2e;
  --text-primary: #eae9e7; --text-muted: #8e8c88;
  --color-accent: #e5b567; --color-accent-soft: rgba(229,181,103,.15);
  --mesh-hue-1: rgba(229,181,103,.18); --mesh-hue-2: rgba(96,96,140,.17); --mesh-hue-3: rgba(180,140,90,.11);
}
[data-theme='light'][data-palette='gold'] {
  --surface-page: #f1eee7; --color-accent: #9a6c16; --color-accent-soft: rgba(154,108,22,.10);
  --mesh-hue-1: rgba(229,181,103,.40); --mesh-hue-2: rgba(150,150,190,.26); --mesh-hue-3: rgba(200,170,120,.20);
}

/* ===== midnight ===== */
[data-theme='dark'][data-palette='midnight'] {
  --surface-page: #050a11; --surface-app: #0b1119; --surface-card: #162029; --border: #273545;
  --text-primary: #e4ecf3; --text-muted: #82949f;
  --color-accent: #6bc5e8; --color-accent-soft: rgba(107,197,232,.15);
  --mesh-hue-1: rgba(72,166,224,.26); --mesh-hue-2: rgba(86,108,220,.20); --mesh-hue-3: rgba(64,190,196,.15);
}
[data-theme='light'][data-palette='midnight'] {
  --surface-page: #e9f0f7; --color-accent: #17749f; --color-accent-soft: rgba(23,116,159,.10);
  --mesh-hue-1: rgba(100,180,235,.40); --mesh-hue-2: rgba(120,140,235,.28); --mesh-hue-3: rgba(90,200,205,.22);
}

/* ===== aurora ===== */
[data-theme='dark'][data-palette='aurora'] {
  --surface-page: #07060d; --surface-app: #0d0c14; --surface-card: #191823; --border: #2d2b3a;
  --text-primary: #e9e7f1; --text-muted: #8b889c;
  --color-accent: #9ab0f5; --color-accent-soft: rgba(154,176,245,.16);
  --mesh-hue-1: rgba(150,110,235,.28); --mesh-hue-2: rgba(226,120,180,.20);
  --mesh-hue-3: rgba(70,180,210,.18); --mesh-hue-4: rgba(120,140,245,.15);
}
[data-theme='light'][data-palette='aurora'] {
  --surface-page: #eeeaf7; --color-accent: #5a5fd0; --color-accent-soft: rgba(90,95,208,.10);
  --mesh-hue-1: rgba(165,130,240,.38); --mesh-hue-2: rgba(240,150,200,.30);
  --mesh-hue-3: rgba(110,200,225,.28); --mesh-hue-4: rgba(140,160,250,.20);
}

/* ===== neutres communs au thème clair (toutes palettes) ===== */
[data-theme='light'] {
  --surface-app: #fbfbfd; --surface-card: #ffffff; --border: #e7e7ee; --border-field: #8e8e9b;
  --text-primary: #15151c; --text-muted: #6a6a78;
}

/* ===== bordure de champ en sombre, commune aux palettes ===== */
[data-theme='dark'] {
  --border-field: #706a72;
}
```

**Bordure de champ** (`--border-field`) : bordure au repos des champs de saisie, des déclencheurs de liste et de
calendrier et du bouton de saisie du prévu ; 3:1 au moins contre la carte (WCAG 1.4.11). `--border` reste celle des
îles, des boutons et des panneaux. En clair : 3.23:1 sur `--surface-card`, 3.13:1 sur `--surface-app`.

**Contrastes par palette** (mesures du 2026-12-21) :

| Palette | Nav active, libellé : sombre / clair | Nav active, icône : sombre / clair | Bordure de champ en sombre (carte) | Survol « Déconnexion » en sombre |
|---|---|---|---|---|
| `terracotta` | 11.08 / 15.96 | 5.67 / 3.96 | 3.35 | 6.63 |
| `linen` | 10.77 / 16.04 | 8.75 / 4.33 | 3.27 | 6.48 |
| `gold` | 10.52 / 16.04 | 6.77 / 4.09 | 3.30 | 6.54 |
| `midnight` | 10.12 / 15.87 | 6.20 / 4.55 | 3.14 | 6.22 |
| `aurora` | 10.55 / 15.90 | 6.08 / 4.62 | 3.34 | 6.62 |

Survol « Déconnexion » en clair : 5.64:1 dans les cinq palettes.

Règles non négociables :

- Les couleurs sémantiques (§ 4.3) ne changent **jamais** avec la palette.
- L'accent d'une palette ne doit **jamais** être confondable avec `--color-income` ni `--color-over` — critère qui a
  éliminé D et F.
- Aucune couleur en dur dans un composant : uniquement via ces tokens.

### 4.5 Palette catégorielle

Couleurs distinctes pour les pastilles de famille et les graphiques (donut, légendes), indépendantes de la palette
d'interface et du thème. Les 10 teintes, dans l'ordre d'attribution :

| Ordre | Teinte | Valeur |
|---|---|---|
| 1 | Olive | `#869225` |
| 2 | Cyan | `#1a99ae` |
| 3 | Violet | `#8063cf` |
| 4 | Rose | `#c26289` |
| 5 | Pervenche | `#6e82d7` |
| 6 | Sarcelle | `#0f8d81` |
| 7 | Magenta | `#bc51a6` |
| 8 | Bleu | `#4083db` |
| 9 | Orchidée | `#a66dc5` |
| 10 | Ardoise | `#65859b` |

« Autres » : `#6e6e6e`, hachuré à 45° avec la couleur de la carte.

Les 10 teintes et « Autres » sont à ≥ 3:1 sur `--surface-card`, dans les deux thèmes et les cinq palettes (mesure du
2026-12-21).

Limites connues :

- Rose et Sarcelle proches du gris en deutéranopie / protanopie (d'où le hachuré de « Autres » et la légende en
  tableau).
- Olive à surveiller près du vert en thème clair.
- En thème clair, Cyan (3.38:1) et Olive (3.41:1) sont juste au-dessus du seuil.

### 4.6 Overlay (voile derrière tiroir et modale)

```css
--overlay-scrim: rgba(0, 0, 0, 0.6);   /* thème clair : rgba(0, 0, 0, 0.4) */
```

- Neutre et **invariant selon la palette** : seul le thème (sombre / clair) le fait varier.
- Utilisé uniquement pour le voile qui assombrit la page derrière un élément superposé : backdrop du tiroir de
  navigation de tablette (768 à 1023px) et overlay de la modale. Jamais comme fond d'île, jamais pour simuler une ombre.
- Aucun flou associé (§ 3) ; la séparation avec l'élément superposé reste assurée par `--border` et la luminance.
- Valeurs validées visuellement dans les deux thèmes (2026-10-20).

## 5. Typographie

**Famille unique : Plus Jakarta Sans**, graisses 400 / 500 / 600. Choisie après comparatif sur maquette
([`fonts.html`](./.ai/design/fonts.html)) — meilleur compromis chaleureux/premium parmi 8 candidates.

### 5.1 Chargement — éliminer le décalage visuel (FOUT)

1. **Auto-hébergement** du fichier `.woff2`, jamais de CDN tiers (performance + RGPD : pas d'appel à un domaine
   externe).
2. `font-display: swap` — le texte s'affiche immédiatement dans la police de secours, jamais invisible.
3. **Police de secours ajustée en métriques** : `size-adjust`, `ascent-override`, `descent-override` calculés sur la
   pile système de repli pour qu'elle occupe exactement la même largeur que Plus Jakarta Sans. Aucun texte ne se
   déplace au moment du remplacement (même principe que `next/font`, à reproduire via `@font-face` manuel en
   Angular).

Le fichier livré est le sous-ensemble latin de Plus Jakarta Sans 2.071 (graisse variable 200 à 800), plus U+202F, le
séparateur des milliers du français. La police d'origine n'a pas ce caractère : il reprend le glyphe de l'espace
insécable U+00A0, sans glyphe ajouté. Commande à rejouer après tout remplacement du fichier (outil éphémère, aucune
dépendance du projet) :

```bash
uv run --no-project --with fonttools --with brotli python -c "from fontTools.ttLib import TTFont; p='public/assets/fonts/plus-jakarta-sans.woff2'; f=TTFont(p); [t.cmap.__setitem__(0x202F, t.cmap[0x00A0]) for t in f['cmap'].tables if t.isUnicode()]; f.save(p)"
```

```css
@font-face {
  font-family: 'Plus Jakarta Sans';
  src: url('/assets/fonts/plus-jakarta-sans.woff2') format('woff2');
  font-weight: 400 600;
  font-display: swap;
}
@font-face {
  font-family: 'Plus Jakarta Sans Fallback';
  size-adjust: 105%;         /* valeurs indicatives — à calibrer avec un outil de métriques (ex. Fontaine) */
  ascent-override: 90%;
  src: local('Arial');
}
--font-body: 'Plus Jakarta Sans', 'Plus Jakarta Sans Fallback', system-ui, sans-serif;
```

### 5.2 Échelle sémantique — texte

| Token | Taille | Graisse | Usage |
|---|---|---|---|
| `--text-label` | 11px | 500, `letter-spacing: .09em`, majuscules | Labels de section (« REVENUS DU MOIS ») |
| `--text-caption` | 12px | 400 | Texte secondaire, dates, ratios, sous-titres de carte |
| `--text-body` | 14px | 400 | Corps par défaut : nav, cellules de table, contenu de formulaire |
| `--text-emphasis` | 15px | 600 | Titres de carte |
| `--text-heading` | 20px | 600 | Titre de page dans la topbar (768 à 1023px), titres de section |

### 5.3 Échelle sémantique — chiffres (toujours `font-variant-numeric: tabular-nums`)

| Token | Taille | Graisse | Usage |
|---|---|---|---|
| `--num-caption` | 12px | 400 | Ratios (« 320 / 400 € »), pourcentages en pastille |
| `--num-body` | 14px | 500 | Montants dans une liste (transactions) |
| `--num-emphasis` | 19px | 500 | Montants de carte KPI |
| `--num-hero` | 42px | **400** (jamais gras) | Chiffre héros du Dashboard uniquement |
| `--num-hero-compact` | 38px | 400 | Chiffre héros sous 360px de large |

Règle : les chiffres tabulaires garantissent l'alignement en colonne quel que soit le contenu — indispensable dans
un produit qui compare sans cesse deux totaux.

### 5.4 Discipline d'extension

Ces deux échelles (10 tailles au total) couvrent tous les écrans identifiés à ce jour. Un nouveau rôle ne s'ajoute que
si aucun token existant ne convient — jamais une taille en dur pour un seul composant.

## 6. Espacement, rayons, bordures

```css
--space-xs:  4px;
--space-sm:  8px;
--space-md:  12px;
--space-lg:  16px;
--space-xl:  20px;
--space-2xl: 28px;
--space-3xl: 40px;

--radius-sm:   9px;    /* boutons, items de nav, pastilles */
--radius-md:   14px;   /* cartes de contenu */
--radius-lg:   18px;   /* nav, topbar, hero */
--radius-full: 999px;  /* pilules, avatar, pastilles de statut */

--border-width: 1px;   /* hairline — unique moyen de séparation avec la luminance, jamais d'ombre */
--size-touch-min: 44px;   /* cible tactile minimale */
--size-bottom-nav: 64px;  /* barre de navigation du bas, sous 768px (hors safe-area) */
--size-icon: 20px;
--size-icon-stroke: 1.5;  /* trait fin des icônes de navigation */
--size-bar-length: 24px;  /* barres du hamburger */
--size-bar-thickness: 2px;
--size-focus-ring: 2px;
--size-focus-offset: 2px;
--size-progress-track: 6px;  /* hauteur de la piste du composant de progression */
--size-progress-marker: 14px;       /* barre prévu / réel : hauteur du trait du prévu */
--size-progress-marker-width: 2px;  /* largeur de ce trait */
--size-progress-hatch: 3px;         /* hachure à 45° du réservé : bande de couleur… */
--size-progress-hatch-gap: 2px;     /* …puis intervalle en --surface-card */
--duration-slow: 320ms;   /* transition du hamburger */
```

Gaps entre îles : `--space-lg` (16px) en desktop, `--space-md` (12px) en mobile. L'aération prime sur la
compression — le défilement n'est pas un problème à éviter.

## 7. États

| État | Règle |
|---|---|
| **Survol (desktop)** | N'ouvre jamais l'accès à une fonction. **Enrichit** uniquement ce qui est déjà lisible/actionnable : infobulle sur libellé tronqué, infobulle sur segment de graphique, léger soulèvement de carte (`translateY(-1px)`, pas d'ombre ajoutée). Chaque enrichissement a un équivalent tactile (tap). |
| **Focus clavier** | Toujours visible, jamais supprimé (`outline` personnalisé autorisé, `outline: none` sans remplacement interdit). Contour en `--color-accent`, épaisseur 2px, offset 2px. |
| **Désactivé** | Opacité ~45 %, `cursor: not-allowed`, jamais simplement masqué (ex. famille sans catégorie dans le formulaire de transaction — visible, désactivée, avec explication). |
| **Chargement** | Squelettes (`skeleton`) sur les îles de contenu, jamais de spinner plein écran qui bloque la disposition. |
| **Vide** | Message contextuel + action proposée (ex. « Aucune transaction ce mois — Ajouter »), jamais une carte simplement absente. |
| **Erreur** | Message inline au plus près du champ concerné ; jamais uniquement une couleur (§ 4.1). |
| **Incomplet** (famille sans catégorie) | Signalé explicitement dans l'écran Catégories, pas un état vide neutre — voir `domain-model.md` § 2. |

**Survol.** Un survol posé est visible et garde un contraste du texte ≥ 4.5:1. _Code non conforme, voir PR : sélecteur
de mois de la topbar, navigation latérale et boutons primaires de Transactions
(`--color-accent-hover` vaut `--color-accent` : au survol, rien ne change)._ Couleurs appliquées, hors écrans
Catégories, Auth et Landing (lots 4 et 6) :

- bordure `--color-accent` : déclencheurs des listes déroulantes, du calendrier journalier et du sélecteur de mois des
  règles récurrentes, navigation de calendrier, boutons de ces règles ;
- fond `--color-accent-soft` : items de menu, bouton secondaire du formulaire de transaction ;
- bordure `--text-muted` : saisie du prévu ;
- bordure `--border` : jour du calendrier.

**Message d'erreur.** `--text-caption` en `--color-danger`, au plus près du champ, `role="alert"` ; le champ est signalé
par sa bordure en `--color-danger` (saisie du prévu, sans bordure : par son texte). _Code non conforme (erreur globale du
dialogue des règles), voir PR._

**Chargement.** Aucun écran livré n'affiche encore de squelette (données mockées).

**Désactivé.** La règle du tableau fait foi : _code non conforme (liste déroulante, calendrier, Catégories), voir PR._
Dans le formulaire de transaction, une aide sous le sélecteur nomme les familles indisponibles et mène à Catégories ;
le brouillon n'est pas conservé (comportement provisoire, à revoir avec la refonte de Catégories).

## 8. Accessibilité — cibles concrètes

- **Contraste** : ≥ 4.5:1 pour le texte courant, ≥ 3:1 pour le texte large (≥ 24px ou 19px gras) et les éléments
  d'interface. Garanti par construction grâce à l'échelle de luminance (§ 4.2) ; seul l'accent est à vérifier au cas
  par cas.
- **Cible tactile** : ≥ 44×44px sur tout élément interactif en dessous de 1024px.
- **Information jamais portée par la couleur seule** (WCAG 1.4.1) : signes `+`/`−`, icônes, texte — toujours en plus
  de la couleur.
- **Navigation clavier complète** : tout ce qui est cliquable est atteignable au clavier, dans un ordre logique.
- **`prefers-reduced-motion`** : toutes les transitions (§ 9) sont désactivées ou réduites à une simple apparition
  si l'utilisateur l'a demandé au niveau système.
- **Sémantique HTML** : listes réelles pour les `@for`, `<label for>` + `<input id>` sur tout champ, boutons
  natifs pour les actions (pas de `<div>` cliquable).

## 9. Mouvement

```css
--duration-fast: 120ms;   /* survol, focus */
--duration-base: 200ms;   /* ouverture de modale, tiroir de navigation */
--duration-slow: 320ms;   /* transitions de page, slide de sidebar mobile */
--ease-standard: cubic-bezier(.2, 0, 0, 1);
```

Toujours désactivé/réduit sous `prefers-reduced-motion: reduce` : une règle globale de `src/styles.scss` coupe toutes
les transitions ; chaque animation garde sa propre garde.

## 10. Composants de base — règles transverses

| Composant | Règle spécifique |
|---|---|
| **Carte (île)** | `--surface-card`, `--border`, `--radius-md` ou `--radius-lg`. Jamais d'ombre. |
| **Bouton primaire** | Fond `--color-accent`, texte `--surface-card` (contrastes mesurés ci-dessous). `--radius-sm`. |
| **Bouton secondaire** | Bordure `--border`, fond transparent, texte `--text-primary`. |
| **Champ de formulaire** | `font: inherit`, `margin: 0` avant tout dimensionnement en `em` (piège déjà rencontré). Label toujours visible, jamais uniquement un placeholder. Hauteur 44px, fond `--surface-app`, bordure `--border-field` (§ 4.4), `--radius-md`, erreur sous le champ (§ 7). Formulaire de transaction : deux colonnes si son conteneur fait au moins 480px ; actions empilées, puis sur une ligne alignée à droite dès 768px. |
| **Table** (Budget Mensuel, Transactions, légende du donut) | Une seule île contenante par table ; les lignes ne sont pas elles-mêmes des îles séparées (sinon la page devient interminable — décision `product-vision.md` § 9). La légende du donut est un vrai tableau (§ 2.1). |
| **Modale** | Contenu projeté détruit/recréé à l'ouverture (déjà acquis en phase A). Fermeture : bouton ×, backdrop, touche Échap. Piège de focus obligatoire. Voile : `--overlay-scrim` (§ 4.6). 560px de large au plus (90 % de la fenêtre en dessous), hauteur limitée à `100dvh − 2 × --space-lg` avec défilement interne, `--surface-card`, `--radius-lg`, padding `--space-xl`, titre `--text-heading`, bouton × de 44px ; page figée pendant l'ouverture, focus rendu à l'élément précédent. Bordure `--border` et transition d'ouverture (§ 9) attendues : _code non conforme, voir PR._ |
| **Menu de compte** (avatar, topbar) | Un vrai composant accessible : Échap pour fermer, piège de focus, navigation clavier — jamais un `<div>` conditionnel simple. Non livré (lot 5). |
| **Menu d'actions de ligne** (« ⋯ ») | Composant partagé. Déclencheur de 44×44px, distinct du bouton de dépliage de la ligne. Un seul menu ouvert à la fois ; Échap, clic extérieur et Tab le ferment ; le focus revient au déclencheur (après « Modifier », il va au formulaire). Entrée ou Espace ouvre sur le premier item ; flèches, Début, Fin. S'ouvre vers le haut faute de place. Panneau `--surface-card`, bordure `--border`, `--radius-lg`, 12rem de large au moins ; items de 44px. Absent en lecture seule. |
| **Édition d'une transaction** | Même formulaire que l'ajout, en modale, avec son titre et son libellé de bouton ; le focus revient au « ⋯ » de la ligne. Après un ajout ou une modification, le mois affiché bascule sur celui de la transaction. Date proposée à l'ajout : aujourd'hui, en heure locale. |
| **Suppression** | Confirmée en modale ; « Supprimer » en texte `--color-danger`. « Annuler », × et Échap ne modifient rien. |
| **Notification d'annulation** | `--surface-card`, bordure `--border`, `--radius-md`, 10 secondes, `role="status"`, sans bouton de fermeture ; une seule à la fois, la nouvelle remplace la précédente. Sous 768px, au-dessus de la barre du bas ; dès 768px, en bas à droite, 28rem au plus. Barre de temps décorative `--color-accent` sur le bord inférieur, qui se vide de droite à gauche (fixe en mouvement réduit). Après une suppression, focus sur le bouton d'annulation ; à la disparition, sur « Nouvelle transaction » s'il y était. Aucun texte ne cite la durée. |
| **Liste déroulante** | Composant partagé (formulaire de transaction, règles récurrentes). Présentée comme un champ, place du chevron réservée ; panneau `--surface-card` avec bordure `--border`, hauteur bornée et défilement, items de 44px en `--text-body`, option choisie en `--color-accent-soft` et graisse 600 ; s'ouvre vers le haut faute de place. Clavier : flèches, Début, Fin, Entrée ou Espace, Échap, Tab, saisie du libellé ; Échap ne ferme pas la modale. Description facultative sous le libellé d'une option, en `--text-caption` et `--text-muted` (**`--text-primary` sur l'option choisie** : `--text-muted` sur `--color-accent-soft` ne donne que 4,03:1 en sombre), graisse 400 dans tous les états ; l'item grandit avec le texte. Elle décrit l'option pour les lecteurs d'écran ; le déclencheur n'affiche que le libellé. |
| **Étiquette de régularité** (Budget Mensuel) | Sur une ligne d'une famille `expense`, pour Fixe et Ponctuelle seulement (rien pour « Au quotidien », la valeur par défaut). Texte `--text-caption` en `--text-muted`, bordure `--border`, `--radius-full`, sans couleur sémantique ni icône : ce n'est pas un statut. Toujours sur une seule ligne, jamais coupée. Carte de moins de 28,5rem : sa propre rangée, à gauche, entre la rangée nom / montants et la barre de progression. Au-delà : après le nom dans sa colonne, dessous si la place manque. La largeur du nom et la règle des deux lignes (§ 2.2) ne changent pas. Lecture seule ; absente du Dashboard (§ 2.1). |
| **Calendrier journalier** | Trois niveaux : jours, mois, années, depuis l'en-tête. Naviguer ne change pas la valeur ; seul le choix d'un jour l'enregistre et ferme le panneau ; Échap garde la date. Aujourd'hui (bordure) et jour choisi (fond et graisse 600) ne reposent pas sur la seule couleur. Navigation au clavier ; 7 colonnes tiennent à 375px. |
| **Barre prévu / réel** | Composant `PlanActualBar` (`app-plan-actual-bar`), d'affichage pur. Réel en plein ; part réservée aux charges fixes en hachuré de la couleur du statut de la ligne (vert, ambre, rouge ; gris sur une ligne fixe) ; trait vertical au prévu ; en dépassement, l'échelle s'étend jusqu'à l'engagé (réel + réservé) et le trait recule ; prévu à 0 : rien d'affiché. Couleur pilotée par le statut d'affichage (§ 2.1), jamais par la famille, à travers le ton fourni par l'appelant : `ok` (`--color-ok`), `warn` (`--color-warn`), `over` (`--color-over`), `neutral` (`--text-muted` : « Prévu atteint », lignes fixes hors dérapage, revenus). Dimensions : `--size-progress-*` (§ 6). Montants et statut toujours écrits en texte à côté : sans nom accessible, la barre est décorative (`aria-hidden`) ; avec un nom, `role="img"` (barre globale de l'en-tête) ; jamais `progressbar`. Aucune transition. Composant unique, appelé à remplacer la barre actuelle du Budget Mensuel (tâche dédiée). |
| **Pastille de famille** | Couleur de `Family.color` (palette catégorielle, § 4.5), jamais une couleur sémantique. Sur le Dashboard, règles du § 2.1. |

**Boutons.** Ce document fait foi : rayon `--radius-sm`, bouton secondaire transparent. _Code non conforme, voir PR ;_
l'harmonisation se fait quand les écrans concernés sont repris (lot 4).

**Contraste du bouton primaire** (`--surface-card` sur `--color-accent`, au repos) :

| Palette | Sombre | Clair |
|---|---|---|
| `terracotta` | 7.34:1 | 4.51:1 |
| `linen` | 11.62:1 | 4.90:1 |
| `gold` | 9.21:1 | 4.64:1 |
| `midnight` | 8.47:1 | 5.20:1 |
| `aurora` | 8.28:1 | 5.27:1 |

### 10.1 Liste des transactions

- Une seule île ; aucune carte par ligne, des séparateurs fins.
- La disposition suit la largeur réelle de la liste, pas celle de la fenêtre. Seuil : **720px**.
- **Sous 720px** : pastille, libellé et détail, montant et date, menu. Au repos, libellé sur une ligne avec ellipse et
  catégorie seule dessous ; déplié, libellé complet, famille et catégorie. Toute la ligne, hors menu, déplie ou replie
  (au doigt comme au clavier) ; une seule ligne dépliée à la fois ; chevron avant le libellé, centré sur la hauteur de
  la ligne.
- **Dès 720px** : colonnes libellé, famille, catégorie, date, montant, menu, de largeurs indépendantes du contenu ;
  date et montant alignés à droite ; aucun bouton de dépliage.
- Aucun défilement horizontal ; dans les colonnes comme dans une ligne dépliée, les noms longs passent à la ligne.
- Libellé en `--text-emphasis`, montant en `--num-body` (chiffres tabulaires, couleurs du § 4.1), informations
  secondaires en `--text-muted`.
- Date localisée avec mois abrégé et année (`22 nov. 2026`, `Nov 22, 2026`), sans décalage de jour.
- En lecture seule : pas de menu, même dépliage.

## 11. Icônes

Traits fins (style *line icons*, ex. Lucide/Feather), `stroke-width` cohérent, tailles `16px` (inline avec texte
14px) et `20px` (navigation, boutons). Couleur héritée (`currentColor`), jamais de couleur figée dans le SVG.

## 12. Ce que ce document ne couvre pas encore

- Couleur au-delà de 10 catégories affichées (§ 2.1, § 4.5) — à trancher dans la spec de la carte prévu / réel.
- Composants avancés du Dashboard v3.1 (catalogue de widgets, drag & drop) — hors périmètre tant que le Dashboard
  fixe n'est pas livré.
- Design de la landing page (hors application connectée) — patterns déjà actés dans le journal `.ai/archive/refonte-angular.md`
  (bandes pleine largeur + `.container` 72rem + paragraphes 65ch), à harmoniser avec ce design system.

> Contexte produit complet : [`.ai/product-vision.md`](./.ai/product-vision.md) · Modèle de données : [`.ai/domain-model.md`](./.ai/domain-model.md)
