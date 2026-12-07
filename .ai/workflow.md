# Workflow — Budget Planner v3

> Comment le travail circule entre les trois rôles, du choix d'une tâche jusqu'à la fusion dans `main`.
> Dernière mise à jour : 2026-12-04

## 1. Les trois rôles

| Rôle | Porte | Ne fait pas |
|---|---|---|
| **Toi** | Usage, rendu visuel, arbitrages produit, validation finale, fusion des PR | N'écrit pas le code de l'application |
| **PM** (Claude Web, Opus, Projet « Budget Planner ») | Vision, décisions produit, specs, cohérence des documents de référence, **revue technique de la branche** (lecture seule du dépôt) | N'écrit pas de code, ne commite pas |
| **IA dev** (Claude Code, Sonnet, VS Code) | Implémentation et tests à partir d'une spec, corrections issues des revues, puis, après validation de l'utilisateur, commit final, archivage et PR | Ne décide pas du produit ni de l'architecture ; s'arrête et demande si une info manque (`AGENTS.md`) |

Aucun code applicatif n'est écrit par toi ou par le PM. Tout code vient de l'IA dev, sur la base d'une spec, et n'est
fusionné qu'après relecture humaine.

Un hook Prettier (`.claude/settings.json`) formate automatiquement chaque fichier que Claude Code modifie ou crée.

### Plugins

**Superpowers** et **Frontend Design** sont installés dans Claude Code.

- **Superpowers** : uniquement pour les tâches complexes, refontes, migrations ou tâches nécessitant un plan
  structuré. Ne pas l'utiliser pour une tâche simple. Quand une spec existe, Superpowers ne refait pas le
  brainstorming : il part de la spec pour écrire le plan puis l'exécuter. Le plan est enregistré à côté de la spec :
  `.ai/tasks/active/TASK-XXX-<nom>-plan.md`, puis archivé avec elle dans `.ai/tasks/done/` ; jamais dans `docs/`.
- **Frontend Design** : à utiliser pour créer ou refondre des écrans, composants ou parcours UI importants,
  dans le respect de `DESIGN_SYSTEM.md`, de l'accessibilité et du mobile-first.

| Complexité | Agent et plugin |
|---|---|
| Tâche simple | Claude Code, sans Superpowers |
| Tâche UI importante | Claude Code avec Frontend Design |
| Tâche complexe, refonte ou migration | Claude Code avec Superpowers ; ajouter Frontend Design si l'UI est concernée |

Ne pas créer de skill maison dupliquant `workflow.md` ou `AGENTS.md`.

## 2. Cycle de vie d'une tâche

```
1.  Choisir la tâche      → dans .ai/roadmap.md, une tâche = un point d'un lot (jamais un lot entier)
2.  Spec                  → rédigée par le PM ; l'IA dev l'enregistre dans .ai/tasks/active/TASK-XXX-nom.md
                             sur la branche (format § 3)
3.  Branche               → toi crées feat/…, fix/… ou chore/… depuis main à jour
4.  Implémentation        → l'IA dev travaille à partir de la spec (/lancer-tache) et ajoute les tests nécessaires
5.  Vérification locale   → npm run lint, npm run format:check, npx ng test --no-watch, npm run build,
                             git diff --check, puis les contrôles de sécurité et de dépendances applicables (§ 5)
6.  Commits et push       → commits de travail sur la branche et push, pour que le PM puisse relire la branche
                             (décision du 2026-12-04) ; jamais de commit ni de push sur main
7.  Revue usage           → toi : la fonctionnalité rendue correspond-elle à l'intention, sur mobile et desktop,
                             dans un thème clair et un thème sombre ?
8.  Revue PM              → le PM relit la branche (diff contre main, critères d'acceptation, documents de
                             référence) ; corrections par l'IA dev sur la même branche, puis nouvelle revue si
                             nécessaire
9.  Validation            → validation explicite de l'utilisateur
10. Clôture               → par l'IA dev, avec /cloturer-tache TASK-XXX : archivage de la spec (et du plan) dans
                             .ai/tasks/done/ avec le suivi de livraison, statut dans roadmap.md, commit, PR (via gh
                             si installé, sinon l'utilisateur la crée)
11. Merge                 → squash & merge et suppression de la branche par toi
12. Mise à jour           → le PM met à jour product-vision.md si une décision a été prise en cours de route
                             (l'IA dev l'applique sur demande)
```

Une session peut couvrir plusieurs tâches, mais **une tâche à la fois en revue** — ne pas ouvrir une seconde
branche avant que la première soit fusionnée ou explicitement mise en pause.

## 3. Format de spec (ce que je te fournirai à chaque tâche)

```markdown
## Tâche : <nom court>
Lot : <n° du lot dans roadmap.md>
Plan : <non requis | requis — …>

### Contexte
<1-2 phrases : pourquoi cette tâche, ce sur quoi elle s'appuie>

### Ce qu'il faut faire
<liste concrète, vérifiable>

### Fichiers concernés
<chemins probables — composants/services/modèles à créer ou modifier>

### Critères d'acceptation
<liste de "c'est fait quand...">

### Hors périmètre pour cette tâche
<explicitement ce qu'il ne faut PAS faire, pour éviter la dérive de périmètre>

### Références
<sections précises de PRD.md / ARCHITECTURE.md / DESIGN_SYSTEM.md / domain-model.md concernées>
```

La ligne `Plan :` (décision du 2026-12-04) : le PM indique dans chaque spec si un plan d'implémentation est attendu et
s'il doit lui être transmis avant l'implémentation.

Cette spec courte est conservée dans `.ai/tasks/active/TASK-XXX-nom.md` et transmise à l'IA dev avec les fichiers
concernés. Le fichier de tâche reste la référence jusqu'à son archivage selon le § 2.

> **Piège rencontré (2026-09-25, avec Aider en terminal)** : ne jamais coller une spec longue directement dans un
> terminal interactif. Un collage multi-lignes dans une console Windows peut être interprété ligne par ligne
> (comme si Entrée était pressé à chaque ligne) — seule la fin du texte arrive intacte comme message, le reste se
> perd silencieusement. Ce risque ne concerne pas les panneaux de chat graphiques, mais reste
> valable pour tout outil en ligne de commande.
>
> **Piège plus grave rencontré le même jour** : un commit généré par l'agent a remplacé le contenu de plusieurs
> fichiers `.scss` par un simple commentaire — silencieusement appliqué et commité. **Toujours vérifier sur le
> disque** (`git diff`, ou relire le fichier) que le résultat correspond à la spec avant de continuer, **jamais**
> se fier uniquement à ce qui s'affiche dans le chat.

## 4. Git

- **GitHub Flow** : `main` toujours stable et déployable en l'état, une branche par tâche (`feat/…`, `fix/…` ou `chore/…`).
- **Nommage de branche** : `feat/<lot>-<nom-court>` (ex. `feat/budget-mensuel-tables`), `fix/...` pour une
  correction, `chore/...` pour de l'outillage.
- **Commits** : Conventional Commits, messages en anglais, un commit = un état cohérent qui compile. Vérifier le
  diff avant de commiter (`git diff`) plutôt que de faire confiance à un commit automatique.
- **Pull Request** : une par tâche. Description = la spec d'origine + ce qui a effectivement changé. Toute
  dépendance ajoutée ou décision prise en cours de route y est mentionnée explicitement (`AGENTS.md` § boundaries).
  Le titre de la PR suit le format Conventional Commits, en anglais (ex. `feat: add monthly budget table
  (TASK-011)`), car il devient le message du commit de fusion. La description de la PR est rédigée en anglais.
- **Commits, clôture et merge** : suivre le § 2, étapes 6 et 9 à 11 ; commits de travail et push sur la branche de
  la tâche (jamais sur `main`), clôture et PR par l'IA dev seulement après validation explicite de l'utilisateur,
  squash & merge et suppression de branche par toi.

## 5. Portes de qualité avant Pull Request

- [ ] Lint, format, tests et build passants (`npm run lint`, `npm run format:check`, `npx ng test --no-watch`,
      `npm run build`)
- [ ] `git diff --check` propre
- [ ] Vérifié en thème sombre **et** clair
- [ ] Vérifié en largeur mobile **et** desktop
- [ ] Revue PM faite
- [ ] Règles d'`AGENTS.md` respectées
- [ ] CI verte sur la PR (`build-and-test`)

### Sécurité et dépendances

- Avant toute PR touchant l'authentification, les données utilisateur, les formulaires, le stockage local ou les
  appels API, exécuter `/security-review`.
- Pour un audit global, utiliser le plugin officiel **claude-security**.
- Après tout ajout ou mise à jour de dépendance, exécuter `npm audit` et consigner les résultats dans la PR.
- PR Dependabot : vérifier que la CI est verte, lire les notes de version pour les mises à jour non triviales, puis
  squash & merge par toi. Une mise à jour majeure d'Angular passe par une spec dédiée avec `ng update`.

## 6. Quand ça bloque

- **L'IA dev dévie du scope ou modifie trop de fichiers d'un coup** : annuler (`git checkout -- <fichier>` pour
  des modifications non commitées ; `git reset --hard <dernier commit sain>` seulement pour des commits non
  poussés). Sur une branche déjà poussée, annuler par `git revert` ou par un commit correctif, jamais par un force
  push. Reformuler ensuite une tâche plus petite plutôt que de laisser filer.
- **Une modification est appliquée sans que le résultat corresponde à la spec** : ne jamais commiter avant d'avoir
  relu le fichier réel sur le disque (voir le piège du § 3 — un fichier peut être silencieusement vidé ou
  tronqué).
- **La spec s'avère ambiguë une fois en implémentation** : on revient ici avant de continuer — pas de suppositions
  côté IA dev (`AGENTS.md`), pas de suppositions côté moi non plus si le produit n'a pas tranché.
- **Un désaccord de revue** (toi sur l'usage, moi sur l'architecture) : le point remonte dans `product-vision.md`
  comme une décision à prendre, pas résolu silencieusement dans le code.
- **L'agent est bloqué sur une commande** (commande figée, `EBUSY`, serveur orphelin) : appliquer les règles
  d'`AGENTS.md` § Exécution des commandes.

## 7. Cadence

Pas de contrainte de calendrier (`product-vision.md` § 12). Le rythme est dicté par la qualité de chaque tâche
livrée, pas par une échéance.
