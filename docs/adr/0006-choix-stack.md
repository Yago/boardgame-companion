---
status: accepted
date: 2026-12-14
type: grilling
depends_on: [0004-options-stack]
---

# Choix de stack et d'architecture

## Question

Quelle stack et quelle architecture retenir (garder la SPA Vite ou passer à un framework orienté contenu), et comment organiser le monorepo (app, package UI, contenu des jeux, outils) ?

## Answer

Décidé avec l'utilisateur le 2026-12-14. ADR : [0001 — SPA Vite et un package par jeu](0001-spa-vite-et-un-package-par-jeu.md).

**Socle**
- SPA Vite 8 + React 19 + TanStack Router + vite-plugin-pwa + shadcn/Tailwind 4, en monorepo bun + turbo. On garde le scaffold actuel.
- Déploiement statique sur Vercel, avec une réécriture vers `index.html`.

**Monorepo**
- `apps/web` : l'app, générique, avec un **registre explicite** des jeux (une ligne par jeu).
- `packages/ui` : les composants shadcn.
- `packages/game-kit` : le **contrat** entre l'app et les jeux. Il contient les types d'un Jeu, d'un Bloc et d'un Outil, et les hooks de la Partie.
- `games/<slug>` : un **package workspace par jeu** (`@games/7-wonders-duel`). Il contient le contenu, les visuels, le Livret et les Outils, et se vérifie isolément.

**Transverse**
- **Hors-ligne** :
  - Precache : app, texte de toutes les règles, index de recherche.
  - Livrets et grosses images : runtime cache au premier accès, plus un bouton « Rendre ce jeu disponible hors-ligne » par jeu.
  - Révisé le 2026-12-16 (issue #13) : le bouton « Rendre ce jeu disponible hors-ligne » est dans la fenêtre Partie, faute de page d'accueil propre au Jeu. Il télécharge tous les Livrets du Jeu, Extensions comprises, dans le cache `game-media`. PDF.js charge le Livret d'un seul tenant, sans requêtes `Range`, pour que ce cache le garde dès la première ouverture. Le precache comprend aussi le worker PDF.js et les polices.
- **Recherche** : MiniSearch.
  - Index JSON construit au build depuis les Blocs.
  - Accents retirés, recherche par préfixe et approximative.
- **Livret** : lecteur PDF.js intégré, avec saut à la page.
- **URL** : elle reflète jeu / onglet / section dans le chemin, le niveau en paramètre et le Bloc en ancre. Ex. `/7-wonders-duel/rules/turn?level=full#chaining` (URLs en anglais depuis [Contrat d'un Outil et de la Partie](0008-contrat-outil-partie.md)).

**Laissé aux autres tickets**
- Format source du contenu à l'intérieur d'un package de jeu : « Modèle de contenu d'un Jeu ».
- Détail de `game-kit` et persistance de la Partie : « Contrat d'un Outil et de la Partie ».
