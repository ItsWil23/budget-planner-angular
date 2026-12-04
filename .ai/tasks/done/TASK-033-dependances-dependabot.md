## Tâche : corriger les vulnérabilités npm et configurer Dependabot
Lot : transverse (outillage et sécurité, hors lots produit)
Branche : `chore/deps-security`
Plan : non requis
Statut : implémentée et validée le 2026-12-04 par l'utilisateur et le PM (fusion par l'utilisateur à venir)

### Suivi de livraison — 2026-12-04
- Commits : `58057d4` (spec), `f562dc9` (`chore(deps): fix npm audit vulnerabilities and align Angular 22.3`),
  `e8eaf89` (`chore: configure monthly Dependabot updates (TASK-033)`), `9a7d67e` (correction issue de la revue PM).
- `npm audit` : 41 alertes avant (4 critiques, 16 hautes, 20 modérées, 1 faible), 0 après.
- Versions : framework et `compiler-cli` en 22.3.2, `build` et `cli` en 22.3.0. Critère d'alignement précisé par le PM :
  framework aligné entre lui, outillage aligné entre lui, même version mineure (les correctifs sont publiés
  séparément).
- Méthode : `npm audit fix` plante avec npm 11.3.0 (`Cannot read properties of null (reading 'edgesOut')`) ; npm
  11.21.3 utilisé ponctuellement via `npx`, `packageManager` inchangé. `npm audit fix` seul laissait 7 alertes (dont
  1 haute) : les 10 paquets `@angular/*` ont été désinstallés puis réinstallés. Lockfile écrit par npm, sans `--force`
  ni `--legacy-peer-deps`.
- Dépendances indirectes : `vite` 7 → 8 et `@babel/*` 7 → 8, exigés par `@angular/build` 22.3.0. Aucune version majeure
  changée dans `package.json`, aucune dépendance ajoutée ni retirée.
- Validations locales (npm 11.3.0) : `npm ci` réussi, 707/707 tests, `npm run build` réussi (avertissements de budgets
  existants), `git diff --check` propre. Budget Mensuel et Transactions vérifiés en thèmes clair et sombre, sans erreur
  en console.
- Revue PM : conforme, avec une correction (Dependabot ignore aussi les mineures de `typescript`, mises à jour avec
  Angular via `ng update`). Pas de règle pour Transloco : la mention « figée volontairement » de la spec était une
  erreur du PM ; ses mises à jour passent par Dependabot et la CI.
- Hors lot : `roadmap.md` non modifié, comme pour TASK-031 et TASK-032.
- À faire par l'utilisateur après la fusion : vérifier que Insights → Dependency graph → Dependabot ne signale pas
  d'erreur de configuration, et que les Dependabot security updates sont activées (voir « Après la fusion »).

### Contexte
`npm audit` sur `main` (`b4bbc01`, 2026-12-04) signale 41 vulnérabilités : 4 critiques, 16 hautes, 20 modérées,
1 faible. Les critiques touchent l'outillage de build et de développement (`@angular/build`, `cross-spawn`, `piscina`,
`proxy-addr`) ; `cross-spawn` concerne précisément Windows, le poste de développement. Côté application livrée, les
paquets `@angular/common`, `@angular/compiler` et `@angular/router` (haute) sont concernés. Toutes les alertes
annoncent une correction par `npm audit fix`, sans `--force`. La CI (TASK-032) vérifie désormais chaque PR, ce qui
permet d'ajouter Dependabot : il ouvrira automatiquement des PR de mise à jour, testées par la CI. Décisions de l'audit
PM du 2026-11-30, validées le 2026-12-02 et le 2026-12-04.

### Ce qu'il faut faire
1. **Corriger les vulnérabilités**
   - Lancer `npm audit fix` (**jamais** `--force`).
   - Vérifier que tous les paquets `@angular/*` (dépendances et devDependencies, y compris `@angular/build`,
     `@angular/cli`, `@angular/compiler-cli`) sont alignés sur la **même** version de correctif 22.x. Si `npm audit fix`
     les laisse désalignés, les aligner sur la dernière version 22.x publiée, sans changer de version majeure.
   - Ne pas modifier `@jsverse/transloco` (version figée volontairement à 8.4.0), ni la version de TypeScript.
   - Relancer `npm audit` et consigner le résultat dans la PR : nombre restant par gravité et, pour chaque alerte
     restante, la raison (pas de correctif publié, correctif seulement en version majeure, etc.).
2. **Configurer Dependabot** : créer `.github/dependabot.yml` (format version 2) :
   - écosystème `npm`, répertoire `/`, fréquence **mensuelle** ;
     - un groupe `angular` pour `@angular/*` et `@angular-devkit/*` ;
     - un groupe pour les autres mises à jour mineures et correctifs ;
     - **ignorer les versions majeures** de `@angular/*` et de `typescript` : elles se font par une tâche dédiée avec
       `ng update`, qui applique les migrations ;
     - au plus 3 PR ouvertes ;
     - préfixe de message de commit `chore(deps)`, pour que les titres de PR respectent Conventional Commits ;
   - écosystème `github-actions`, répertoire `/`, fréquence **mensuelle**, préfixe `ci(deps)`.
   - Les alertes de sécurité restent traitées par les « security updates » de GitHub, en dehors du calendrier mensuel
     (activation par l'utilisateur, voir ci-dessous).
3. **Documentation**
   - `.ai/workflow.md` § 5, sous-section Sécurité et dépendances : ajouter le traitement des PR Dependabot (CI verte,
     lecture des notes de version pour les mises à jour non triviales, squash & merge par l'utilisateur ; une mise à
     jour majeure d'Angular passe par une spec dédiée avec `ng update`).
   - `ARCHITECTURE.md`, tableau Tech stack : ligne « Dépendances : Dependabot mensuel (npm, GitHub Actions), mises à
     jour majeures d'Angular via `ng update` ».

### Fichiers concernés
`package.json`, `package-lock.json`, `.github/dependabot.yml` (nouveau), `.ai/workflow.md`, `ARCHITECTURE.md`.

**Autorisation explicite pour cette tâche** : modification de `ARCHITECTURE.md` et `.ai/workflow.md` limitée aux
lignes listées ci-dessus ; modification de `package.json` et `package-lock.json` limitée aux mises à jour issues du
point 1. Aucune nouvelle dépendance.

### Critères d'acceptation
- `npm audit` ne signale plus aucune vulnérabilité critique ni haute ; les éventuelles alertes restantes sont listées
  et justifiées dans la PR.
- Tous les paquets `@angular/*` sont sur la même version 22.x ; aucune version majeure n'a changé dans
  `package.json`.
- Aucune dépendance ajoutée ni retirée dans `package.json`.
- `npx ng test --no-watch` et `npm run build` passent en local, depuis la copie de travail hors de `C:\Users\WHo` ;
  la CI `build-and-test` est verte sur la PR.
- Vérification rapide de l'application avec `npm start` : Budget Mensuel et Transactions s'affichent, en thème clair
  et sombre, sans erreur dans la console (Playwright MCP autorisé pour cette vérification).
- `.github/dependabot.yml` est valide : après la fusion, l'onglet Insights → Dependency graph → Dependabot du dépôt
  ne signale pas d'erreur de configuration (vérification par l'utilisateur, notée à la clôture).
- `git diff --check` propre. Titre de PR en anglais au format Conventional Commits, description en anglais.

### Hors périmètre pour cette tâche
- Mise à jour majeure de quoi que ce soit (Angular 23, TypeScript 7, Vitest 5, etc.).
- Lint (`angular-eslint`) : tâche suivante.
- Ajout de `npm audit` dans la CI.
- Correction des budgets de build dépassés (lot 7).

### Après la fusion (action utilisateur, hors IA dev)
GitHub → Settings → **Code security** (ou « Advanced Security ») : activer **Dependabot alerts** et **Dependabot
security updates**. Puis vérifier l'onglet Insights → Dependency graph → Dependabot.

### Références
Audit PM du 2026-11-30 (§ 2 et § 4) ; `npm audit` du 2026-12-04 ; `.ai/workflow.md` § 5 ; `AGENTS.md` § Boundaries
(dépendances).
