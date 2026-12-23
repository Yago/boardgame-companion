---
status: accepted
date: 2026-12-14
type: grilling
depends_on: [0011-accueil-choix-jeu, 0012-identite-visuelle, 0013-strategie-tests]
---

# Plan d'implémentation du pilote

## Question

Dans quel ordre et en quels tickets d'exécution découper le pilote ? Socle de l'app et `game-kit`, migration du contenu 7WD existant vers le nouveau modèle, Outils 7WD, écriture des skills, puis ajout de Gwent via `add-game`. C'est le point de passage de la carte vers l'implémentation.

## Answer

Découpage en **tranche verticale d'abord**, puis tranches qui l'élargissent. Les 18 tickets d'exécution sont des [issues GitHub](https://github.com/Yago/boardgame-companion/issues) (#1 à #18), reliées par leurs dépendances « blocked by ».

- **Ordre** : préparation (Livrets, scan Gwent, projet Vercel) → tranche verticale (un Bloc de 7WD de bout en bout, déployé) → identité « Étagère » et navigation → **règles d'abord** (contenu de base par Section, Référence et Symboles, recherche) → Partie et Extensions → contenu Pantheon + Agora → Outils Points et Coûts → Vidéo et Livret → hors-ligne → mode sombre → bilan 7WD → skills (deux parties) → Gwent via `add-game`.
- **Contenu 7WD** : rédigé depuis les Livrets FR (Règles complètes puis Synthèse). Pour chaque Section, une liste d'écarts avec l'ancienne app est tranchée par le Livret, les ambiguïtés étant soumises à l'utilisateur. L'ancienne app est un filet, jamais une source.
- **7WD « fini »** : checklist de parité avec l'ancienne app + couverture des Livrets sans omission + build et fumée e2e verts.
- **Skills** : écrites après le bilan de 7WD, tirées de l'expérience réelle, puis validées sur Gwent.

> Révisé le 2026-12-23 (issue #15) : l'ordre de fin devient base et Pantheon complets (#45 à #51) → bilan 7WD → skills (#16, #17) → Agora via `add-game` (#52) → Gwent. « 7WD fini » s'entend hors Agora, et la couverture se lit dans `games/7-wonders-duel/COVERAGE.md`. L'ajout d'Agora sert de premier essai aux skills.
