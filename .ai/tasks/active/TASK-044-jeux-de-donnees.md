# TASK-044 — jeux de données et résultats attendus

Extraits de la maquette de référence du Projet PM (Claude Design), pour les tests des fonctions pures et du widget. Ils
serviront aussi à la carte prévu / réel et au donut. Ils complètent la spec ; en cas de contradiction, la spec prévaut.

- Montants des données en **centimes**, au format `prévu / réel` ; `—` = aucun prévu.
- Régularité : `F` fixe, `C` courante (`everyday`), `P` ponctuelle (`occasional`).
- Toutes les familles listées sont des familles de dépense. Les noms ne servent qu'à la lecture des tests : aucun
  comportement n'en dépend.
- Le réel est le total du mois par catégorie : les tests des fonctions pures peuvent le fournir directement, sans
  transactions détaillées.
- Le disponible réel n'est pas fixé ici : les tests du widget vérifient qu'il affiche `actualClosingBalanceCents`.

## Cas de la maquette

### `normal` — Mois courant, familles mixtes, loyer à venir

Mois affiché 2026-12, phase `current`, jour 12 sur 31. Épargne 20000 / 40000 (réel / prévu).

- Logement : Loyer F 75000 / 0 ; Ameublement C 10000 / 0
- Courses : Alimentation C 38000 / 44000 ; Hygiène et maison C 4000 / 2500
- Transports : Pass Navigo F 8640 / 8640 ; VTC et taxis C 9360 / 1000
- Abonnements : Box internet F 2999 / 2999 ; Forfait mobile F 1999 / 1999 ; Streaming F 1199 / 1199 ; Applis et jeux P 1303 / 0
- Loisirs : Sorties C 10000 / 12400 ; Salle de sport F 3800 / 3800 ; Livres P 1200 / 0
- Santé : Mutuelle F 4000 / 0 ; Pharmacie C 2000 / 0
- Cadeaux : Anniversaires P 8000 / 4990 ; Noël P 12000 / 8973

| Attendu | |
|---|---|
| Niveau | familles |
| Équation | 1 935,00 € − 925,00 € − 790,00 € = 220,00 € |
| Résultat | Reste à dépenser 220,00 € |
| Barre | ton `warn`, Proche de la limite, 89 % engagé |
| Dérapages | Courses +45,00 € ; Loisirs +12,00 € |
| Épargne | Épargné 200,00 € sur 400,00 € |

### `normalElec` — Électricité payée plus cher que prévu, loyer à venir

Mois affiché 2026-12, phase `current`, jour 12 sur 31. Épargne 20000 / 40000 (réel / prévu).

- Logement : Loyer F 75000 / 0 ; Électricité F 8000 / 13000
- Courses : Alimentation C 38000 / 44000 ; Hygiène et maison C 4000 / 2500
- Transports : Pass Navigo F 8640 / 8640 ; VTC et taxis C 9360 / 1000
- Abonnements : Box internet F 2999 / 2999 ; Forfait mobile F 1999 / 1999 ; Streaming F 1199 / 1199 ; Applis et jeux P 1303 / 0
- Loisirs : Sorties C 10000 / 12400 ; Salle de sport F 3800 / 3800 ; Livres P 1200 / 0
- Santé : Mutuelle F 4000 / 0 ; Pharmacie C 2000 / 0
- Cadeaux : Anniversaires P 8000 / 4990 ; Noël P 12000 / 8973

| Attendu | |
|---|---|
| Niveau | familles |
| Équation | 1 915,00 € − 1 055,00 € − 790,00 € = 70,00 € |
| Résultat | Reste à dépenser 70,00 € |
| Barre | ton `warn`, Proche de la limite, 96 % engagé |
| Dérapages | Logement +50,00 € ; Courses +45,00 € ; Loisirs +12,00 € |
| Épargne | Épargné 200,00 € sur 400,00 € |

### `unprepared` — Mois non préparé avec du réel

Mois affiché 2026-12, phase `unprepared`. Épargne 0 / — (réel / prévu).

- Courses : Courses C — / 3820
- Transports : Transports C — / 8640
- Loisirs : Loisirs C — / 2400

Attendu : invitation, « Déjà dépensé » 148,60 €, 3 transactions de dépense ; ni équation, ni barre, ni pilules.

### `over` — Dépassement global, charges fixes toutes payées

Mois affiché 2026-12, phase `current`, jour 19 sur 31. Épargne 20000 / 40000 (réel / prévu).

- Logement : Loyer F 85000 / 85000 ; Électricité F 6000 / 6000 ; Assurance habitation F 4000 / 4000
- Courses : Alimentation C 38000 / 54000 ; Hygiène et maison C 4000 / 4500
- Transports : Pass Navigo F 8640 / 8640 ; VTC et taxis C 9360 / 10000
- Abonnements : Box internet F 2999 / 2999 ; Forfait mobile F 1999 / 1999 ; Streaming F 1199 / 1199 ; Applis et jeux P 1303 / 0
- Loisirs : Sorties C 10000 / 17700 ; Salle de sport F 3800 / 3800 ; Livres P 1200 / 1200
- Santé : Mutuelle F 4000 / 4000 ; Pharmacie C 2000 / 2000
- Cadeaux : Anniversaires P 8000 / 4990 ; Noël P 12000 / 8973

| Attendu | |
|---|---|
| Niveau | familles |
| Équation | 2 035,00 € − 2 210,00 € − 0,00 € = −175,00 € |
| Résultat | Dépassement 175,00 € |
| Barre | ton `over`, (aucun texte), 109 % engagé |
| Dérapages | Courses +165,00 € ; Loisirs +77,00 € ; Transports +6,40 € |
| Épargne | Épargné 200,00 € sur 400,00 € |

### `surplus` — Mois passé en excédent, sans charge fixe

Mois affiché 2026-11, phase `past`. Épargne 40000 / 40000 (réel / prévu).

- Logement : Logement C 95000 / 95000
- Courses : Courses C 42000 / 40120
- Transports : Transports C 18000 / 18000
- Abonnements : Abonnements C 7500 / 6197
- Loisirs : Loisirs C 15000 / 11850
- Santé : Santé C 6000 / 4500
- Cadeaux : Cadeaux C 20000 / 14533

| Attendu | |
|---|---|
| Niveau | familles |
| Équation | 2 035,00 € − 1 902,00 € = 133,00 € (pas de ligne « Réservé ») |
| Résultat | Non dépensé 133,00 € |
| Barre | ton `ok`, Dans le budget, 93 % du prévu |
| Dérapages | « Aucune famille dépassée » |
| Épargne | Épargné 400,00 € sur 400,00 € · Objectif atteint |

### `deficit` — Mois passé en déficit, sans charge fixe

Mois affiché 2026-10, phase `past`. Épargne 40000 / 40000 (réel / prévu).

- Logement : Logement C 95000 / 95000
- Courses : Courses C 42000 / 46840
- Transports : Transports C 18000 / 17260
- Abonnements : Abonnements C 7500 / 6197
- Loisirs : Loisirs C 15000 / 18900
- Santé : Santé C 6000 / 6000
- Cadeaux : Cadeaux C 20000 / 21603

| Attendu | |
|---|---|
| Niveau | familles |
| Équation | 2 035,00 € − 2 118,00 € = −83,00 € (pas de ligne « Réservé ») |
| Résultat | Dépassement 83,00 € |
| Barre | ton `over`, (aucun texte), 104 % du prévu |
| Dérapages | Courses +48,40 € ; Loisirs +39,00 € ; Cadeaux +16,03 € |
| Épargne | Épargné 400,00 € sur 400,00 € · Objectif atteint |

### `future` — Mois futur

Mois affiché 2027-01, phase `future`. Épargne 0 / 40000 (réel / prévu).

- Logement : Loyer F 85000 / 0 ; Électricité F 6000 / 0 ; Assurance habitation F 4000 / 0
- Courses : Alimentation C 38000 / 0 ; Hygiène et maison C 4000 / 0
- Transports : Pass Navigo F 8640 / 0 ; VTC et taxis C 9360 / 0
- Abonnements : Box internet F 2999 / 0 ; Forfait mobile F 1999 / 0 ; Streaming F 1199 / 0 ; Applis et jeux P 1303 / 0
- Loisirs : Sorties C 10000 / 0 ; Salle de sport F 3800 / 0 ; Livres P 1200 / 0
- Santé : Mutuelle F 4000 / 0 ; Pharmacie C 2000 / 0
- Cadeaux : Anniversaires P 8000 / 0 ; Noël P 12000 / 0

| Attendu | |
|---|---|
| Niveau | familles |
| Équation | 2 035,00 € − 0,00 € − 1 176,37 € = 858,63 € |
| Résultat | Reste à dépenser 858,63 € |
| Barre | ton `ok`, Sous le budget, 58 % engagé |
| Dérapages | « Aucune dépense saisie pour ce mois. » |
| Épargne | Épargné 0,00 € sur 400,00 € |

### `empty` — Mois préparé sans transaction

Mois affiché 2026-12, phase `current`, jour 2 sur 31. Épargne 0 / 40000 (réel / prévu).

- Logement : Loyer F 85000 / 0 ; Électricité F 6000 / 0 ; Assurance habitation F 4000 / 0
- Courses : Alimentation C 38000 / 0 ; Hygiène et maison C 4000 / 0
- Transports : Pass Navigo F 8640 / 0 ; VTC et taxis C 9360 / 0
- Abonnements : Box internet F 2999 / 0 ; Forfait mobile F 1999 / 0 ; Streaming F 1199 / 0 ; Applis et jeux P 1303 / 0
- Loisirs : Sorties C 10000 / 0 ; Salle de sport F 3800 / 0 ; Livres P 1200 / 0
- Santé : Mutuelle F 4000 / 0 ; Pharmacie C 2000 / 0
- Cadeaux : Anniversaires P 8000 / 0 ; Noël P 12000 / 0

| Attendu | |
|---|---|
| Niveau | familles |
| Équation | 2 035,00 € − 0,00 € − 1 176,37 € = 858,63 € |
| Résultat | Reste à dépenser 858,63 € |
| Barre | ton `ok`, Sous le budget, 58 % engagé |
| Dérapages | « Aucune dépense saisie pour l'instant. » |
| Épargne | Épargné 0,00 € sur 400,00 € |

### `savings` — Épargne au-dessus du prévu, sans charge fixe

Mois affiché 2026-12, phase `current`, jour 19 sur 31. Épargne 45000 / 40000 (réel / prévu).

- Logement : Logement C 95000 / 95000
- Courses : Courses C 42000 / 46500
- Transports : Transports C 18000 / 9640
- Abonnements : Abonnements C 7500 / 6197
- Loisirs : Loisirs C 15000 / 16200
- Santé : Santé C 6000 / 0
- Cadeaux : Cadeaux C 20000 / 13963

| Attendu | |
|---|---|
| Niveau | familles |
| Équation | 2 035,00 € − 1 875,00 € = 160,00 € (pas de ligne « Réservé ») |
| Résultat | Reste à dépenser 160,00 € |
| Barre | ton `warn`, Proche de la limite, 92 % du prévu |
| Dérapages | Courses +45,00 € ; Loisirs +12,00 € |
| Épargne | Épargné 450,00 € sur 400,00 € · Objectif atteint · +50,00 € |

### `many` — 12 familles, sans charge fixe

Mois affiché 2026-12, phase `current`, jour 19 sur 31. Épargne 20000 / 40000 (réel / prévu).

- Logement : Logement C 95000 / 95000
- Courses : Courses C 42000 / 46500
- Transports : Transports C 18000 / 9640
- Abonnements : Abonnements C 7500 / 6197
- Loisirs : Loisirs C 15000 / 16200
- Santé : Santé C 6000 / 0
- Cadeaux : Cadeaux C 20000 / 13963
- Entretien de la maison et du jardin : Entretien de la maison et du jardin C 8000 / 6250
- Restaurants : Restaurants C 12000 / 13480
- Vêtements : Vêtements C 10000 / 4500
- Animaux : Animaux C 5000 / 3890
- Éducation : Éducation C 4000 / 0

| Attendu | |
|---|---|
| Niveau | familles |
| Équation | 2 425,00 € − 2 156,20 € = 268,80 € (pas de ligne « Réservé ») |
| Résultat | Reste à dépenser 268,80 € |
| Barre | ton `warn`, Proche de la limite, 89 % du prévu |
| Dérapages | Courses +45,00 € ; Restaurants +14,80 € ; Loisirs +12,00 € |
| Épargne | Épargné 200,00 € sur 400,00 € |

### `extremeLeft` — Montant long positif

Mois affiché 2026-12, phase `current`, jour 19 sur 31. Épargne 1000000 / 1000000 (réel / prévu).

- Travaux : Travaux C 10000000 / 1500000
- Logement : Logement C 1200000 / 300000
- Courses : Courses C 800000 / 200001

| Attendu | |
|---|---|
| Niveau | catégories |
| Équation | 120 000,00 € − 20 000,01 € = 99 999,99 € (pas de ligne « Réservé ») |
| Résultat | Reste à dépenser 99 999,99 € |
| Barre | ton `ok`, Sous le budget, 17 % du prévu |
| Dérapages | « Aucune catégorie dépassée » |
| Épargne | Épargné 10 000,00 € sur 10 000,00 € · Objectif atteint |

### `extremeOver` — Montant long négatif

Mois affiché 2026-12, phase `current`, jour 19 sur 31. Épargne 20000 / 40000 (réel / prévu).

- Logement : Logement C 95000 / 1345567
- Courses : Courses C 42000 / 46500
- Transports : Transports C 18000 / 9640
- Abonnements : Abonnements C 7500 / 6197
- Loisirs : Loisirs C 15000 / 16200
- Santé : Santé C 6000 / 0
- Cadeaux : Cadeaux C 20000 / 13963

| Attendu | |
|---|---|
| Niveau | familles |
| Équation | 2 035,00 € − 14 380,67 € = −12 345,67 € (pas de ligne « Réservé ») |
| Résultat | Dépassement 12 345,67 € |
| Barre | ton `over`, (aucun texte), 707 % du prévu |
| Dérapages | Logement +12 505,67 € ; Courses +45,00 € ; Loisirs +12,00 € |
| Épargne | Épargné 200,00 € sur 400,00 € |

### `pastMixed` — Mois passé, familles mixtes

Mois affiché 2026-11, phase `past`. Épargne 40000 / 40000 (réel / prévu).

- Logement : Loyer F 75000 / 75000 ; Ameublement C 10000 / 4000
- Courses : Alimentation C 38000 / 44000 ; Hygiène et maison C 4000 / 2500
- Transports : Pass Navigo F 8640 / 8640 ; VTC et taxis C 9360 / 1000
- Abonnements : Box internet F 2999 / 2999 ; Forfait mobile F 1999 / 1999 ; Streaming F 1199 / 1199 ; Applis et jeux P 1303 / 0
- Loisirs : Sorties C 10000 / 12400 ; Salle de sport F 3800 / 3800 ; Livres P 1200 / 0
- Santé : Mutuelle F 4000 / 0 ; Pharmacie C 2000 / 0
- Cadeaux : Anniversaires P 8000 / 4990 ; Noël P 12000 / 8973

| Attendu | |
|---|---|
| Niveau | familles |
| Équation | 1 935,00 € − 1 715,00 € = 220,00 € (pas de ligne « Réservé ») |
| Résultat | Non dépensé 220,00 € |
| Barre | ton `ok`, Dans le budget, 89 % du prévu |
| Dérapages | Courses +45,00 € ; Loisirs +12,00 € |
| Épargne | Épargné 400,00 € sur 400,00 € · Objectif atteint |

### `emptyCurrentPart` — Famille mixte dont la part non fixe est vide

Mois affiché 2026-12, phase `current`, jour 12 sur 31. Épargne 20000 / 40000 (réel / prévu).

- Logement : Loyer F 75000 / 0 ; Ameublement C 0 / 0
- Courses : Alimentation C 38000 / 44000 ; Hygiène et maison C 4000 / 2500
- Transports : Pass Navigo F 8640 / 8640 ; VTC et taxis C 9360 / 1000
- Abonnements : Box internet F 2999 / 2999 ; Forfait mobile F 1999 / 1999 ; Streaming F 1199 / 1199 ; Applis et jeux P 1303 / 0
- Loisirs : Sorties C 10000 / 12400 ; Salle de sport F 3800 / 3800 ; Livres P 1200 / 0
- Santé : Mutuelle F 4000 / 0 ; Pharmacie C 2000 / 0

| Attendu | |
|---|---|
| Niveau | familles |
| Équation | 1 635,00 € − 785,37 € − 790,00 € = 59,63 € |
| Résultat | Reste à dépenser 59,63 € |
| Barre | ton `warn`, Proche de la limite, 96 % engagé |
| Dérapages | Courses +45,00 € ; Loisirs +12,00 € |
| Épargne | Épargné 200,00 € sur 400,00 € |

### `case12` — Mode catégories, mois courant

Mois affiché 2026-12, phase `current`, jour 12 sur 31. Épargne 0 / 30000 (réel / prévu).

- Logement : Loyer F 75000 / 75000 ; Électricité F 8000 / 0
- Vie courante : Courses C 35000 / 21000 ; Carburant C 12000 / 6000
- Loisirs et abonnements : Netflix F 1500 / 1500 ; Sorties C 8500 / 9500

| Attendu | |
|---|---|
| Niveau | catégories |
| Équation | 1 400,00 € − 1 130,00 € − 80,00 € = 190,00 € |
| Résultat | Reste à dépenser 190,00 € |
| Barre | ton `warn`, Proche de la limite, 86 % engagé |
| Dérapages | Sorties +10,00 € |
| Épargne | Épargné 0,00 € sur 300,00 € |

### `case12end` — Mode catégories, dernier jour du mois

Mois affiché 2026-12, phase `current`, jour 31 sur 31. Épargne 30000 / 30000 (réel / prévu).

- Logement : Loyer F 75000 / 75000 ; Électricité F 8000 / 6000
- Vie courante : Courses C 35000 / 32000 ; Carburant C 12000 / 8500
- Loisirs et abonnements : Netflix F 1500 / 1500 ; Sorties C 8500 / 9500

| Attendu | |
|---|---|
| Niveau | catégories |
| Équation | 1 400,00 € − 1 325,00 € − 20,00 € = 55,00 € |
| Résultat | Reste à dépenser 55,00 € |
| Barre | ton `warn`, Proche de la limite, 96 % engagé |
| Dérapages | Sorties +10,00 € |
| Épargne | Épargné 300,00 € sur 300,00 € · Objectif atteint |

## Bornes (fonctions pures)

Une seule famille, une catégorie courante, mois courant préparé, prévu 100000 :

| Réel | Ton | Statut | Pourcentage |
|---|---|---|---|
| 80000 | `ok` | Sous le budget | 80 % |
| 80001 | `warn` | Proche de la limite | 80 % |
| 99600 | `warn` | Proche de la limite | 99 % |
| 100000 | `neutral` | Prévu atteint | 100 % |
| 100200 | `over` | (aucun texte) | 101 % |

Dépenses prévues à 0 dans un mois préparé, réel 5000 : pas de barre ; Dépassement 50,00 € ; dérapage de +50,00 €
(« Hors budget »).
