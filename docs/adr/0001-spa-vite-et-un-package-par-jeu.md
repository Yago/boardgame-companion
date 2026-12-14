---
status: accepted
date: 2026-12-14
depends_on: []
---

# SPA Vite, et un package par jeu derrière un contrat `game-kit`

L'application reste une SPA Vite (React, TanStack Router, vite-plugin-pwa) et non un framework orienté contenu comme Astro. Ce n'est pas un site de contenu mais une app :
- une barre d'onglets ;
- une fenêtre Partie ;
- une recherche plein écran ;
- des Outils interactifs dont l'état doit survivre à la navigation ;
- un fonctionnement hors-ligne complet.

Astro rechargerait la page à chaque navigation et cloisonnerait l'état entre îlots. TanStack Start a une incompatibilité PWA encore ouverte.

Chaque Jeu est un package workspace autonome (`games/<slug>`) : contenu, visuels, Livret et Outils. Il implémente le contrat de `packages/game-kit`, et l'app le déclare dans un registre explicite. Ainsi, ajouter un jeu revient à produire un package vérifiable isolément, ce que les skills « ajouter un jeu » peuvent faire sans toucher au cœur de l'app.

## Considered Options

- **Astro + îlots React** : collections de contenu Zod natives, optimisation d'images, Pagefind clé en main. Écarté pour l'état cloisonné et la navigation MPA.
- **TanStack Start** : stable depuis 10/2026, intégration PWA non résolue (TanStack/router#4988). Le SSR est inutile ici.
- **Contenu et outils dans `apps/web`** : plus simple, mais un jeu serait éparpillé et le périmètre d'un skill flou.

Voir la recherche `research/options-stack:docs/research/options-stack.md` et le ticket « Choix de stack et d'architecture ».
