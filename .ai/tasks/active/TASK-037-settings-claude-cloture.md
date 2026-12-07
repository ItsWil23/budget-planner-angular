## Tâche : permissions partagées, hook Prettier, `.git-blame-ignore-revs` et commande `/cloturer-tache`
Lot : transverse (outillage, hors lots produit)
Branche : `chore/claude-settings`
Plan : non requis

### Contexte
Dernière tâche d'outillage de l'audit du 2026-11-30. Aujourd'hui, les règles « jamais sans validation » ne sont
appliquées que par le texte d'`AGENTS.md`, et le seul fichier de permissions est `.claude/settings.local.json`
(non versionné), qui autorise notamment `Bash(gh pr *)` : cette règle inclut `gh pr merge`. La documentation de
Claude Code précise que les règles sont évaluées dans l'ordre **deny, puis ask, puis allow**, la première
correspondance l'emportant : une règle `deny` ou `ask` du fichier partagé s'applique donc même si le fichier local
autorise la commande. Sous Windows, Claude Code utilise aussi l'outil `PowerShell` : chaque règle Bash doit avoir son
équivalent `PowerShell(...)`.

Par ailleurs, la clôture d'une tâche (suivi de livraison, archivage, PR) est répétée à la main à chaque tâche, avec
deux erreurs récurrentes : proposer une mise à jour de la roadmap pour une tâche hors lot, et oublier des éléments de
la description de PR. Enfin, le commit de reformatage Prettier (TASK-035) pollue `git blame`.

Décisions du 2026-12-04 et du 2026-12-07 : commits et pushes sur la branche de tâche autorisés sans demande ; création
de PR seulement après validation de l'utilisateur ; fusion toujours faite par l'utilisateur.

### Ce qu'il faut faire
1. **`.claude/settings.json`** (nouveau, versionné), avec exactement ces règles, chacune en version `Bash(...)` et
   `PowerShell(...)` :
   - `deny` : `gh pr merge *` ; `git push --force *` ; `git push -f *` ; `git push --force-with-lease *` ;
     `npm audit fix --force *`.
   - `ask` : `gh pr create *` ; `git reset --hard *`.
   - `allow` : `npm run lint *` ; `npm run format *` ; `npm run format:check *` ; `npm run build *` ;
     `npx ng test *` ; `gh pr view *` ; `gh pr checks *`.
   - Syntaxe : forme à espace (`Bash(gh pr merge *)`), comme dans la documentation « Configure permissions ».
   - Aucune autre clé que `permissions` et `hooks`.
2. **Hook Prettier** (dans le même fichier) : `PostToolUse`, matcher `Edit|Write`, qui formate le fichier modifié.
   - L'exemple officiel utilise `jq`, absent du poste Windows : écrire à la place un petit script Node
     `.claude/hooks/format-edited-file.mjs`, appelé avec le chemin `$CLAUDE_PROJECT_DIR`, qui lit le JSON reçu sur
     l'entrée standard, récupère `tool_input.file_path` et lance Prettier sur ce seul fichier avec
     `--ignore-unknown` (les fichiers exclus par `.prettierignore` restent ignorés).
   - Le hook ne doit jamais bloquer Claude Code : en cas d'erreur, message sur la sortie d'erreur et code de sortie 0.
   - Fonctionne sous Windows (Git Bash ou PowerShell) et sous Linux ; aucune dépendance ajoutée.
   - Le script est lui-même conforme au lint et à Prettier.
3. **`.git-blame-ignore-revs`** (nouveau) : un commentaire, puis le hash
   `ebc686483f0db89d00bea527d4196701a6b1aac2` (fusion de TASK-035, « style: apply Prettier formatting… »). GitHub le
   prend en compte automatiquement ; `README.md` indique la commande locale
   `git config blame.ignoreRevsFile .git-blame-ignore-revs`.
4. **Commande `.claude/commands/cloturer-tache.md`**, appelée `/cloturer-tache TASK-XXX`. Elle :
   - vérifie d'abord que l'utilisateur a validé la tâche dans la conversation ; sinon, s'arrête ;
   - vérifie la branche (jamais `main`), un arbre propre, puis `npm run format:check` et `git diff --check` ;
   - ajoute à la spec une section « Suivi de livraison » (commits, revue PM et corrections, écarts acceptés,
     vérifications, résultat de la CI s'il est connu), puis déplace la spec **et son plan s'il existe** de
     `.ai/tasks/active/` vers `.ai/tasks/done/` ;
   - met à jour `.ai/roadmap.md` **uniquement si** la ligne `Lot :` de la spec désigne un lot produit (Lot 0 à 7) ;
     jamais pour une tâche `transverse` ;
   - commite (`docs: archive TASK-XXX spec`), pousse, puis crée la PR avec `gh pr create` : titre en anglais au
     format Conventional Commits, description en anglais avec les rubriques Summary, Decisions and deviations,
     Checks, Follow-ups ;
   - donne le lien de la PR et le résultat de `gh pr checks` ; ne fusionne jamais ;
   - respecte `AGENTS.md` § Exécution des commandes (une commande par appel, pas de `| tail`).
5. **Documentation**
   - `AGENTS.md` : une ligne dans § Boundaries renvoyant à `.claude/settings.json` (« les interdictions et demandes
     de confirmation y sont appliquées par l'outil »), et une ligne dans § Commands pour `/cloturer-tache`.
   - `.ai/workflow.md` § 2, étape 10 : utiliser `/cloturer-tache TASK-XXX` ; § 1 : mentionner le hook Prettier.
   - `README.md` : la commande `git config blame.ignoreRevsFile .git-blame-ignore-revs`.

**Autorisation explicite pour cette tâche** : modification de `AGENTS.md`, `.ai/workflow.md` et `README.md` limitée
aux lignes listées ; création des fichiers listés ci-dessous.

### Fichiers concernés
`.claude/settings.json` (nouveau), `.claude/hooks/format-edited-file.mjs` (nouveau),
`.claude/commands/cloturer-tache.md` (nouveau), `.git-blame-ignore-revs` (nouveau), `AGENTS.md`, `.ai/workflow.md`,
`README.md`. Vérifier que `.gitignore` n'exclut que `.claude/settings.local.json` et pas ces nouveaux fichiers.

### Critères d'acceptation
- `.claude/settings.json` est valide et chargé : dans une nouvelle session, `/permissions` affiche les règles deny,
  ask et allow ci-dessus (vérification par l'utilisateur, notée à la clôture).
- Test du `deny` sans effet réel : demander à Claude Code d'exécuter `gh pr merge 999` → la commande est refusée
  par l'outil, sans être exécutée.
- Test du hook : une modification volontairement mal formatée d'un fichier `.ts` par Claude Code est reformatée
  automatiquement ; la modification d'un fichier `.md` n'est pas touchée. Les deux modifications de test sont
  annulées ensuite et ne sont pas commitées.
- `git blame` local, après la commande `git config`, n'attribue plus au commit de reformatage une ligne seulement
  reformatée (vérifié sur un fichier au choix, cité dans la PR).
- `/cloturer-tache` est utilisé **pour clôturer cette tâche elle-même** (premier essai réel).
- `npm run lint`, `npm run format:check`, `npx ng test --no-watch` et `npm run build` passent ; CI verte.
- Aucun fichier de `src/` modifié ; `git diff --check` propre.

### Hors périmètre pour cette tâche
- Modification de `.claude/settings.local.json` (local à l'utilisateur, voir ci-dessous).
- Mode de permission par défaut, sandbox, MCP partagé (`.mcp.json`), autres hooks.
- Plugin `commit-commands` : remplacé par `/cloturer-tache`, non installé.

### Action utilisateur, après la fusion
Dans `.claude/settings.local.json`, remplacer `"Bash(gh pr *)"` par `"Bash(gh pr view *)"` et
`"Bash(gh pr checks *)"`, si ce n'est pas déjà fait. Les règles partagées protègent déjà contre `gh pr merge`, mais
le fichier local ne doit pas contenir d'autorisation plus large que nécessaire.

### Références
Audit PM du 2026-11-30 (§ 5) ; documentation Claude Code « Configure permissions » (ordre deny, ask, allow ; syntaxe
des règles) et « Automate actions with hooks » (exemple Prettier) ; `AGENTS.md` ; `.ai/workflow.md` § 2 ;
TASK-035 (hash du commit de reformatage).
