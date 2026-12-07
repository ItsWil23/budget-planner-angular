---
description: Clôturer une tâche Budget Planner validée (suivi de livraison, archivage, PR)
argument-hint: TASK-XXX
---

Tu clôtures une tâche du projet Budget Planner v3 : celle dont l'identifiant est donné après la commande
(ex. `/cloturer-tache TASK-025`). Sans identifiant, arrête-toi et demande.

Pendant toute la clôture, respecte `AGENTS.md` § Exécution des commandes : une commande par appel, pas de `| tail` ni de
`| head`. Ne fusionne jamais la PR.

1. **Validation.** Vérifie que l'utilisateur a explicitement validé cette tâche dans la conversation. Sinon, arrête-toi
   et demande cette validation : l'appel de la commande seul ne la remplace pas.
2. **Contrôles préalables.** Au premier échec, arrête-toi et signale-le.
   - `git branch --show-current` : jamais `main`.
   - `git status --porcelain` : l'arbre doit être propre.
   - `npm run format:check`.
   - `git diff --check main...HEAD`.
3. **Suivi de livraison.** Dans la spec `.ai/tasks/active/TASK-XXX-<nom>.md`, ajoute une section
   `### Suivi de livraison — AAAA-MM-JJ` (date du jour), placée comme dans les specs de `.ai/tasks/done/`, avec :
   - les commits de la tâche (`git log --oneline main..HEAD`) ;
   - la revue PM et les corrections apportées ;
   - les écarts acceptés avec la spec ;
   - les vérifications faites et leurs résultats réels ;
   - le résultat de la CI s'il est connu.

   N'invente rien : ce qui n'a pas été fait ou n'est pas connu est écrit comme tel.
4. **Archivage.** Déplace avec `git mv` la spec **et son plan s'il existe** (`TASK-XXX-<nom>-plan.md`) de
   `.ai/tasks/active/` vers `.ai/tasks/done/`.
5. **Roadmap.** Mets à jour `.ai/roadmap.md` **uniquement si** la ligne `Lot :` de la spec désigne un lot produit
   (Lot 0 à 7). Jamais pour une tâche `transverse`. En cas de doute, demande.
6. **Commit et push.** Ajoute les seuls fichiers de la clôture, commite avec le message `docs: archive TASK-XXX spec`,
   puis pousse la branche de la tâche (deux appels séparés pour le commit et le push).
7. **Pull Request.** Crée-la vers `main` avec `gh pr create` :
   - titre en anglais au format Conventional Commits, avec l'identifiant (ex.
     `feat: add monthly budget table (TASK-011)`), car il devient le message du commit de fusion ;
   - description en anglais, avec les rubriques `## Summary`, `## Decisions and deviations`, `## Checks` et
     `## Follow-ups` (écris « None » pour une rubrique vide). Signale toute nouvelle dépendance npm et les résultats de
     `npm audit` si des dépendances ont changé ;
   - passe la description par un fichier temporaire hors du dépôt (`--body-file`).
8. **Compte rendu.** Donne le lien de la PR et le résultat de `gh pr checks` tel qu'il est (en cours, réussi ou en
   échec). La fusion reste à l'utilisateur.
