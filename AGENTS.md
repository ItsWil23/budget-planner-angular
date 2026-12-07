# Agent Instructions — Budget Planner v3

> Ce fichier s'adresse à l'agent de développement (actuellement Claude Code). Il ne remplace pas
> la revue humaine : chaque tâche se termine par une Pull Request relue par l'humain avant fusion dans `main`.

## Project context

Application Angular 22 de gestion de budget personnel (prévisionnel vs réel), phase A = frontend sur données
mockées, sans backend. Stack : Angular standalone + signals, SCSS pur, pas de framework CSS, i18n runtime FR/EN.

## Before you start

Avant toute modification, lire dans cet ordre :

1. `PRD.md` — ce que le produit doit faire
2. `ARCHITECTURE.md` — comment le projet est structuré
3. `DESIGN_SYSTEM.md` — comment ça doit être stylé
4. Le composant ou service existant le plus proche du besoin, pour réutiliser ses conventions plutôt qu'en inventer
   de nouvelles

**Avant chaque tâche : vérifie toi-même que le fichier a réellement changé sur le disque** (pas seulement affiché
dans le chat) avant de considérer une tâche terminée. Une tâche = un composant, un service, ou une correction
ciblée. Si une demande semble couvrir plusieurs écrans ou plusieurs couches (modèle + service + UI) à la fois,
dis-le explicitement et propose de la découper, plutôt que de deviner un découpage.

## General rules

- **TypeScript strict**, types explicites sur toute fonction publique. Pas de `any`.
- **Composants standalone uniquement.** Pas de `NgModule`.
- **Signals pour l'état**, jamais de nouvel état géré à la main en dehors de `signal`/`computed`/`effect`.
- **Aucun accès direct à un mock depuis un composant.** Toujours via un service typé (`services/`). C'est la règle
  la plus importante du projet — elle seule garantit que le futur backend ne cassera aucun composant.
- **Montants en entiers, en centimes.** Jamais de nombre à virgule pour un montant. Conversion euros ↔ centimes
  dans les services, jamais dans un composant.
- **Aucune chaîne de texte visible en dur** dans un template : tout texte visible passe par Transloco, avec les clés
  ajoutées dans `public/i18n/fr.json` et `public/i18n/en.json`.
- **Mobile-first réel** : écrire les styles pour mobile d'abord, ajouter les media queries `min-width` ensuite —
  jamais l'inverse. Aucune fonctionnalité ne doit dépendre exclusivement du survol (`:hover`) ; le survol enrichit,
  il ne conditionne jamais l'accès.
- Réutilise un composant existant avant d'en créer un nouveau. Si un composant proche existe déjà, adapte-le ou
  demande avant d'en dupliquer un.
- Respecte la structure de dossiers de `ARCHITECTURE.md` sans en créer de nouvelle.

## Design rules

- Toute couleur, taille, espacement ou rayon vient des tokens de `DESIGN_SYSTEM.md`. Aucune valeur brute
  (`#hexadécimal`, `16px`…) écrite directement dans un composant.
- **Aucune ombre portée**, dans aucun thème. La séparation visuelle vient de la luminance et d'une bordure de 1px.
- Disposition en « cartes flottantes » (îles opaques sur fond dégradé) — pas de châssis applicatif à réintroduire.
- Chiffres monétaires toujours en `font-variant-numeric: tabular-nums`.
- Une dépense n'est **jamais** colorée en rouge par défaut (seul le dépassement de budget l'est). Voir
  `DESIGN_SYSTEM.md` § 4.1.

## Security rules

- Jamais de clé, jeton ou secret en dur dans le code. Variables d'environnement uniquement.
- Valide toute entrée utilisateur côté client (aucun backend à ce jour pour valider côté serveur).
- Jamais de `innerHTML` ni de `bypassSecurityTrust*` sans validation explicite de l'humain.
- Aucune donnée financière dans un `console.log` laissé dans le code final.

## Commands

```
npm install       # installer les dépendances
npm start         # ng serve — serveur de développement
npm run build     # build de production
npm test          # ng test (Vitest), mode interactif
npm run lint      # angular-eslint, utilisée en fin de tâche
npm run format    # Prettier, réécrit les fichiers
npm run format:check     # vérification du formatage, utilisée en fin de tâche
npx ng test --no-watch   # validation non interactive, utilisée en fin de tâche
/cloturer-tache TASK-XXX # commande Claude Code : clôture d'une tâche validée (archivage, PR)
```

Avant chaque commit, l'agent lance `npm run format` (la CI rejette tout fichier non formaté).

La CI (GitHub Actions) exécute `npm run lint`, `npm run format:check`, `npx ng test --no-watch` et `npm run build`
sur chaque PR : une PR ne se présente pas comme prête si la CI est rouge.

## Exécution des commandes

- Une commande par appel : ne pas enchaîner installation, commit et push dans un même appel.
- Pas de `| tail` ni `| head` sur les commandes longues (installations, tests, build) : écrire la sortie dans un
  journal non versionné (`.tmp-*.log`), puis le lire ; ne jamais masquer une question interactive.
- Arrêter tout serveur lancé par l'agent (`ng serve`, `npm start`) dès la vérification terminée ; aucun serveur ne
  tourne pendant une installation de paquets.
- En cas d'`EBUSY` ou de verrou sur `node_modules`, s'arrêter et identifier le processus, sans le tuer.
- Le lockfile est écrit avec la version de npm déclarée dans `packageManager` (`package.json`).

## Plans et plugins

- Un plan d'implémentation (Superpowers ou autre) est enregistré à côté de sa spec :
  `.ai/tasks/active/TASK-XXX-<nom>-plan.md`, puis archivé avec elle dans `.ai/tasks/done/` ; jamais dans `docs/`.
- Quand une spec existe, Superpowers ne refait pas le brainstorming : il part de la spec pour écrire le plan puis
  l'exécuter.

## Boundaries — ne jamais faire sans validation humaine explicite

- Voir `.claude/settings.json` : les interdictions et demandes de confirmation y sont appliquées par l'outil.
- Ne modifie pas les fichiers `.ai/*.md`, `PRD.md`, `ARCHITECTURE.md`, `DESIGN_SYSTEM.md` — ce sont des documents de
  décision produit/archi, pas du code — sauf, quand la spec ou l'humain le demande : création de la spec dans
  `.ai/tasks/active/`, archivage de la spec et de son plan dans `.ai/tasks/done/`, mise à jour du statut de la tâche
  dans `.ai/roadmap.md`.
- N'ajoute pas de nouvelle dépendance npm sans le signaler clairement dans la description de la Pull Request.
- Ne touche pas au routage global ni à la structure de dossiers au-delà de ce que demande la tâche.
- N'écris pas de code backend/API — hors périmètre tant que la phase B n'a pas démarré.
- **Un commit = un état cohérent qui compile**, une unité logique. Messages en anglais, Conventional Commits
  (`feat:`, `fix:`, `refactor:`, `style:`, `chore:`, `docs:`). Le titre de la PR suit le même format, en anglais
  (ex. `feat: add monthly budget table (TASK-011)`), car il devient le message du commit de fusion. La description de
  la PR est rédigée en anglais.
- **Une branche par tâche** (`feat/…`, `fix/…` ou `chore/…`), créée par l'humain depuis `main` à jour : l'agent ne
  crée pas de branche. Commits de travail et push sur cette branche pour permettre la revue du PM ; **jamais de commit
  ni de push sur `main`**.
- **Clôture** (archivage de la spec et du plan dans `.ai/tasks/done/`, statut dans `.ai/roadmap.md`, commit, Pull
  Request) uniquement après validation explicite de l'humain, jamais par une fusion automatique. Voir
  `.ai/workflow.md` § 2.
- Si les fichiers de contexte se contredisent, ou qu'une information nécessaire est absente, demande avant de
  supposer.
