---
status: todo
mode: afk
blocked_by: [00-preparation]
---

# Tranche verticale : un Bloc de 7WD de bout en bout

## Objectif

Prouver toute la chaîne avec le minimum de contenu : package de Jeu, MDX, contrôle au build, tests, PWA, déploiement.

## Critères d'acceptation

- [ ] `packages/game-kit` expose le type du manifeste (`Game`) et le registre explicite des Jeux est en place dans `apps/web`.
- [ ] `games/7-wonders-duel` contient `game.ts` et `rules/setup.mdx` avec un seul `<Block>` (`<Summary>` + Règles complètes).
- [ ] La route `/7-wonders-duel/rules/setup` affiche ce Bloc (TanStack Router).
- [ ] Une première règle du contrôle de cohérence existe, testée sur fixtures valides et cassées (Vitest).
- [ ] `bun run build` = typecheck + contrôle du contenu + tests unitaires ; il échoue si l'un échoue.
- [ ] La PWA est installable (vite-plugin-pwa) et déployée sur Vercel.
- [ ] Références : [Choix de stack](../adr/0006-choix-stack.md), [Modèle de contenu](../adr/0007-modele-contenu.md), [Stratégie de tests](../adr/0013-strategie-tests.md).
