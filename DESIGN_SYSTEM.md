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

### Layout desktop (≥ 1024px)

- Racine applicative en `height: 100dvh`, `overflow: hidden`.
- Navigation : île pleine hauteur, fixe, icône + libellé (jamais un rail d'icônes seules).
- Topbar : île fixe en haut de la colonne de contenu, **toujours visible** (elle ne défile jamais avec le contenu).
  Son bord supérieur est aligné avec celui de la navigation.
- Sur desktop, le titre de page n'est pas affiché dans la topbar : la navigation indique déjà la page active. Le bouton
  d'ajout de l'en-tête de page est à gauche.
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
  Il n'y a pas de tiroir sur mobile.
- Topbar mobile (sous 768px) : `Aujourd'hui (si le mois n'est pas le courant) | sélecteur de mois | avatar`, sans titre
  de page. **Sticky** (`position: sticky; top: 0`) : elle reste visible pendant le défilement de page.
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
| **Santé budgétaire** | sous le budget / proche / dépassé | Seul axe qui emploie vert / ambre / rouge : `--color-ok`, `--color-warn`, `--color-over` |
| **Identité de famille** | quelle famille | Palette catégorielle (`Family.color`), pastilles et graphiques uniquement ; sur le Dashboard, attribution selon le § 2.1 |

Les signes `+` / `−` ne sont pas décoratifs : ils garantissent que l'information n'est jamais portée par la couleur
seule (WCAG 1.4.1). Une dépense n'est pas une mauvaise nouvelle — payer son loyer dans l'enveloppe prévue est une
réussite. De même, aucun affichage ne dépend du nom d'une famille ou d'une catégorie : seul le type de la famille (revenu, dépense, épargne) pilote
signe, couleur et sens favorable.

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

/* Thème clair (valeurs validées visuellement le 2026-11-03) */
[data-theme='light'] {
  --color-income:      #15803d;
  --color-ok:          #15803d;
  --color-ok-soft:      rgba(21,128,61,.12);
  --color-over:        #c93c37;
  --color-over-soft:    rgba(201,60,55,.10);
  --color-warn:        #946000;
  --color-warn-soft:    rgba(148,96,0,.10);
}
```

Le contraste des tokens clairs sur `--surface-card: #ffffff` est ≥ 4.5:1 pour les couleurs de texte :
`--color-income` / `--color-ok` 5.02:1, `--color-over` 5.02:1, `--color-warn` 5.34:1. Les tokens sémantiques
varient selon le thème, mais restent invariants quelle que soit la palette. `--color-warn` représente le statut métier
`on-track` (plus de 80 % et jusqu'à 100 % inclus ; `domain-model.md` § 3) et a été validé visuellement en thème clair
et sombre le 2026-11-03. Les statuts d'affichage, où 100 % exactement est en gris neutre, sont au § 2.1.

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

**Valeurs exactes** (extraites du comparatif, à reprendre telles quelles) :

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
  --surface-app: #fbfbfd; --surface-card: #ffffff; --border: #e7e7ee;
  --text-primary: #15151c; --text-muted: #6a6a78;
}
```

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

Toujours désactivé/réduit sous `prefers-reduced-motion: reduce`.

## 10. Composants de base — règles transverses

| Composant | Règle spécifique |
|---|---|
| **Carte (île)** | `--surface-card`, `--border`, `--radius-md` ou `--radius-lg`. Jamais d'ombre. |
| **Bouton primaire** | Fond `--color-accent`, texte contrastant garanti par palette. `--radius-sm`. |
| **Bouton secondaire** | Bordure `--border`, fond transparent, texte `--text-primary`. |
| **Champ de formulaire** | `font: inherit`, `margin: 0` avant tout dimensionnement en `em` (piège déjà rencontré). Label toujours visible, jamais uniquement un placeholder. |
| **Table** (Budget Mensuel, Transactions, légende du donut) | Une seule île contenante par table ; les lignes ne sont pas elles-mêmes des îles séparées (sinon la page devient interminable — décision `product-vision.md` § 9). La légende du donut est un vrai tableau (§ 2.1). |
| **Modale** | Contenu projeté détruit/recréé à l'ouverture (déjà acquis en phase A). Fermeture : bouton ×, backdrop, touche Échap. Piège de focus obligatoire. Voile : `--overlay-scrim` (§ 4.6). |
| **Menu de compte** (avatar, topbar) | Un vrai composant accessible : Échap pour fermer, piège de focus, navigation clavier — jamais un `<div>` conditionnel simple. |
| **Barre prévu / réel** | Réel en plein ; part réservée aux charges fixes en hachuré de la couleur du statut de la ligne (vert, ambre, rouge ; gris sur une ligne fixe) ; trait vertical au prévu ; en dépassement, l'échelle s'étend jusqu'au réel et le trait recule ; couleur pilotée par le statut d'affichage (§ 2.1), jamais par la famille ; montants toujours écrits en texte à côté. Composant unique, appelé à remplacer la barre actuelle du Budget Mensuel (tâche dédiée). |
| **Pastille de famille** | Couleur de `Family.color` (palette catégorielle, § 4.5), jamais une couleur sémantique. Sur le Dashboard, règles du § 2.1. |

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
