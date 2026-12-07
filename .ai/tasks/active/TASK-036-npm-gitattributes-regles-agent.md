## Tâche : npm du projet, fins de ligne, règles d'exécution de l'agent et défauts reportés
Lot : transverse (outillage et documentation, hors lots produit)
Branche : `chore/npm-gitattributes`
Plan : non requis

Note : cette tâche passe **avant** TASK-035 (Prettier), car elle fixe les fins de ligne que Prettier appliquera.

### Contexte
Les TASK-033 et TASK-034 ont révélé quatre irritants répétés, plus deux défauts à ne pas perdre :

1. **npm 11.3.0**, déclaré dans `package.json` (`packageManager`), plante sur `npm audit fix` et retire les 45 champs
   `libc` du lockfile. Deux tâches ont dû écrire le lockfile avec `npx npm@11.21.3`. La dernière version 11.x publiée
   est 11.21.3 (vérifiée par le PM le 2026-12-07) ; npm 12 est une version majeure, hors périmètre.
2. **Fins de ligne** : sous Windows, Git signale à chaque commit `LF will be replaced by CRLF`. Tous les fichiers
   texte du dépôt sont déjà en LF (`git ls-files --eol` : 232 `i/lf`, 0 `i/crlf`, 2 binaires), mais aucune règle ne
   le garantit.
3. **Commandes de l'agent** : trois blocages le 2026-12-04 (`ng add`, `npm install`, commit et push enchaînés). Causes :
   sortie redirigée vers `| tail` qui masque la progression et les questions interactives, commandes enchaînées dans
   un seul appel, et un serveur `ng serve` orphelin (port 4233) qui verrouillait `node_modules` (`EBUSY`).
4. **Défauts confirmés en TASK-034, non rattachés à la roadmap** :
   - Échap enregistre la saisie en édition de sous-catégorie, et la sortie du champ enregistre aussi, contrairement à
     la convention d'édition en ligne de TASK-013 (Entrée enregistre ; Échap ou sortie du champ annulent) ;
   - menu latéral (768 à 1023 px) : à l'ouverture, le focus reste sur le bouton hamburger masqué (8 Maj+Tab pour
     atteindre le bouton de fermeture), et Échap ne ferme pas le menu.

**Autorisation explicite pour cette tâche** : modification de `AGENTS.md`, `.ai/workflow.md`, `.ai/roadmap.md` et
`README.md` limitée aux points listés ci-dessous ; modification de `package.json` limitée au champ `packageManager`.

### Ce qu'il faut faire
1. **npm**
   - `package.json` : `"packageManager": "npm@11.21.3"`.
   - Avec npm 11.21.3, refaire une installation propre (`npm ci`) puis `npm run lint`, `npx ng test --no-watch`,
     `npm run build`, et un `npm start` bref (page Budget Mensuel affichée, serveur arrêté aussitôt).
   - npm 11.21 affiche un avertissement `install-scripts` pour 4 paquets (`@parcel/watcher`, `esbuild`, `lmdb`,
     `msgpackr-extract`). Vérifier dans la documentation de npm 11.21 si ces scripts sont **bloqués** ou seulement
     **signalés**, et le dire dans la PR avec la source. S'ils sont bloqués et que l'un des contrôles ci-dessus échoue,
     **s'arrêter** et le signaler au PM, sans approuver de script ni modifier la configuration npm.
   - `package-lock.json` ne doit pas changer (à vérifier par `git diff`). S'il change, s'arrêter et le signaler.
   - `README.md` § prérequis (ou § installation, selon l'existant) : indiquer npm 11.21.3 et la commande de mise à jour
     locale `npm install -g npm@11.21.3`.
2. **`.gitattributes`** (nouveau, à la racine) :
   - `* text=auto eol=lf` ;
   - les types binaires présents ou probables marqués `binary` (`*.png`, `*.jpg`, `*.jpeg`, `*.gif`, `*.ico`,
     `*.webp`, `*.woff`, `*.woff2`) ;
   - puis `git add --renormalize .` : **aucun fichier ne doit changer** hormis `.gitattributes` lui-même (le dépôt est
     déjà en LF). Si d'autres fichiers changent, s'arrêter et lister lesquels.
3. **`AGENTS.md`**, nouvelle section `## Exécution des commandes` (5 puces au plus) :
   - une commande par appel ; ne pas enchaîner installation, commit et push dans un même appel ;
   - pas de redirection vers `| tail` ou `| head` pour les commandes longues (installations, tests, build) : écrire la
     sortie dans un fichier journal non versionné, puis le lire ; ne jamais masquer une question interactive ;
   - tout serveur lancé par l'agent (`ng serve`, `npm start`) est arrêté dès la vérification terminée, et aucun
     serveur ne tourne pendant une installation de paquets ;
   - en cas d'`EBUSY` ou de verrou sur `node_modules`, s'arrêter et identifier le processus, sans le tuer ;
   - le lockfile est écrit avec la version de npm de `packageManager`.
   - Ajouter le motif du fichier journal retenu (ex. `.tmp-*.log`) au `.gitignore`.
4. **`.ai/workflow.md` § 6** (gestion des erreurs) : une puce renvoyant à `AGENTS.md` § Exécution des commandes pour
   les blocages de l'agent (commande figée, `EBUSY`, serveur orphelin).
5. **`.ai/roadmap.md`**
   - Lot 4, liste « Écarts relevés » : ajouter « Édition en ligne d'une sous-catégorie à aligner sur la convention de
     TASK-013 : Entrée enregistre ; Échap et sortie du champ annulent (aujourd'hui, Échap et la sortie du champ
     enregistrent ; constaté en TASK-034) ».
   - Lot 7 : ajouter « Menu latéral (768 à 1023 px) : focus déplacé dans le menu à l'ouverture, rendu au bouton
     hamburger à la fermeture, fermeture par Échap (constaté en TASK-034) ».
   - § 13 : mettre à jour l'état (outillage transverse : CI, Dependabot, lint en place ; Prettier à venir).

### Fichiers concernés
`package.json`, `.gitattributes` (nouveau), `.gitignore`, `AGENTS.md`, `.ai/workflow.md`, `.ai/roadmap.md`,
`README.md`.

### Critères d'acceptation
- `packageManager` vaut `npm@11.21.3` ; `package-lock.json` inchangé.
- `npm ci`, `npm run lint`, `npx ng test --no-watch` et `npm run build` passent avec npm 11.21.3 ; la CI
  `build-and-test` est verte sur la PR.
- Le statut des scripts d'installation sous npm 11.21 est documenté dans la PR, avec sa source.
- `.gitattributes` présent ; `git add --renormalize .` ne modifie aucun autre fichier ; plus d'avertissement
  `LF will be replaced by CRLF` sur un fichier texte modifié après la tâche (à constater par l'utilisateur au
  commit suivant).
- La section `## Exécution des commandes` d'`AGENTS.md` contient les 5 règles ; `AGENTS.md` reste sous 200 lignes.
- Les deux défauts figurent dans la roadmap, au lot 4 et au lot 7.
- Aucun fichier de `src/` modifié. `git diff --check` propre. Titre de PR en anglais au format Conventional Commits,
  description en anglais.

### Hors périmètre pour cette tâche
- Passage à npm 12 ou changement de version de Node.
- Formatage Prettier (TASK-035).
- Correction des deux défauts (lots 4 et 7).
- `.claude/settings.json` partagé (permissions et hooks) : tâche ultérieure.

### Action utilisateur, en début de tâche
Mettre à jour le npm du poste : `npm install -g npm@11.21.3`, puis vérifier avec `npm -v`. Si la commande échoue faute
de droits, le signaler au PM.

### Références
Revues PM de TASK-033 et TASK-034 ; incidents du 2026-12-04 ; `AGENTS.md` ; `.ai/workflow.md` § 6 ; `.ai/roadmap.md`
§ 7, § 10 et § 13 ; convention d'édition en ligne de TASK-013.
