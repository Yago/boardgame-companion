---
status: accepted
date: 2026-12-14
type: grilling
depends_on: []
---

# Stratégie de tests

## Question

Que teste-t-on et avec quoi : la logique des Outils (calculs de points et de coûts), le contrôle de cohérence du contenu au build, la Partie persistée, la navigation et le hors-ligne de la PWA ? Quel niveau de tests est attendu des skills pour les Outils d'un nouveau Jeu ?

## Answer

Lanceur : **Vitest** (natif Vite) pour les tests unitaires, **Playwright** pour la fumée de bout en bout.

**Outils**
- Les calculs (points, coûts…) sont des fonctions pures, séparées de l'interface.
- Tests unitaires Vitest dont les cas viennent des exemples chiffrés du Livret.
- L'interface des Outils n'est pas testée.

**Contrôle de cohérence du contenu**
- Le contrôleur est testé sur des fixtures valides et cassées (Symbole inconnu, Bloc sans Synthèse, chapitre orphelin…) : chaque règle du contrôle a au moins un test.

**Partie**
- Chaque Outil déclare une version de son état. Si la version stockée diffère, seul l'état de cet Outil est remis à zéro ; Joueurs et autres Outils sont conservés. Pas de migrations écrites.
- Tests unitaires du magasin de Partie : « Nouvelle partie » (Outils seuls réinitialisés), écart de version, Joueurs conservés.

**PWA**
- Tests de fumée Playwright sur le build de production (`vite preview`) : ouvrir un Jeu, changer d'onglet, chercher, utiliser un Outil, Partie conservée au rechargement, rechargement hors-ligne.
- Scénarios génériques paramétrés sur le registre des Jeux : tout Jeu ajouté est couvert sans écrire de test.

**Exécution**
- `bun run build` (le build Vercel) enchaîne typecheck + contrôle du contenu + tests unitaires : aucun déploiement au rouge.
- Playwright tourne dans le script `test` d'`apps/web`, donc dans `bun run test` et le gate de la software factory, sur un port libre construit à la volée. Pas de navigateur dans le build Vercel.

> Révisé le 2026-12-15 (issue #2) : la fumée Playwright passe de `bun run e2e`, lancé à la main, au script `test`, pour que le gate de la software factory la voie.

**Skills (phase `build-tools`)**
- Tests des calculs obligatoires : absents ou rouges = build en échec.
- Cas issus des exemples du Livret ; à défaut, cas construits à partir des règles, marqués « construits » et soumis au point d'arrêt de relecture humaine.

> Précisé le 2026-12-23 (issue #17) : des tests rouges font échouer `test:unit`, mais Turbo ignore sans rien dire un package sans ce script. Le contrôle du contenu a donc la règle `missing-tool-tests` : un Jeu qui déclare un Outil doit avoir au moins un fichier `test/**/*.test.ts`, et des scripts `test` et `test:unit` qui lancent `vitest run`. Sa limite : elle voit la présence de tests, pas la couverture de chaque calcul, que `build-tools` exige. Les cas construits sont soumis au point d'arrêt du choix des Outils.

**Critère de réussite de Gwent** : skills seuls + build vert + fumée e2e verte (mis à jour dans [Catalogue des skills « ajouter un jeu »](0009-catalogue-skills.md)).
