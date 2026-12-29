/// <reference types="@workspace/game-kit/yaml" />
/// <reference types="@workspace/game-kit/pdf" />
/// <reference types="@workspace/game-kit/webp" />
import type { Game } from "@workspace/game-kit"
import { lazy } from "react"

export const game: Game = {
  slug: "7-wonders-duel",
  name: "7 Wonders Duel",
  accent: "#b45309",
  cover: {
    file: "cover.webp",
    url: () => import("./assets/cover.webp?url"),
    position: "50% 65%",
  },
  players: { min: 2, max: 2 },
  duration: 30,
  age: 10,
  sections: [
    {
      id: "overview",
      name: "Aperçu",
      content: () => import("./rules/overview.mdx"),
    },
    {
      id: "setup",
      name: "Mise en place",
      content: () => import("./rules/setup.mdx"),
    },
    {
      id: "turn",
      name: "Tour de jeu",
      content: () => import("./rules/turn.mdx"),
    },
    {
      id: "end",
      name: "Fin & décompte",
      content: () => import("./rules/end.mdx"),
    },
  ],
  reference: [
    {
      id: "resources",
      name: "Ressources",
      entries: () => import("./reference/resources.yaml"),
    },
    {
      id: "common-symbols",
      name: "Pictogrammes courants",
      entries: () => import("./reference/common-symbols.yaml"),
    },
    {
      id: "card-effects",
      name: "Effets des cartes",
      entries: () => import("./reference/card-effects.yaml"),
    },
    {
      id: "guilds",
      name: "Guildes",
      entries: () => import("./reference/guilds.yaml"),
    },
    {
      id: "wonders",
      name: "Merveilles",
      entries: () => import("./reference/wonders.yaml"),
    },
    {
      id: "military",
      name: "Jetons Militaire",
      entries: () => import("./reference/military.yaml"),
    },
    {
      id: "progress-tokens",
      name: "Jetons Progrès",
      entries: () => import("./reference/progress-tokens.yaml"),
    },
    {
      id: "science",
      name: "Symboles scientifiques",
      entries: () => import("./reference/science.yaml"),
    },
    {
      id: "chaining",
      name: "Symboles de chaînage",
      entries: () => import("./reference/chaining.yaml"),
    },
    {
      id: "divinities",
      name: "Divinités et Porte",
      entries: () => import("./reference/divinities.yaml"),
    },
    {
      id: "senate",
      name: "Sénat et Sénateurs",
      entries: () => import("./reference/senate.yaml"),
    },
    {
      id: "decrees",
      name: "Décrets",
      entries: () => import("./reference/decrees.yaml"),
    },
  ],
  expansions: [
    { id: "pantheon", name: "Pantheon", color: "#1d4ed8" },
    { id: "agora", name: "Agora", color: "#b91c1c" },
  ],
  variants: [],
  // Loaded on demand: Node reads this file for the Vite config, without `.tsx`.
  tools: [
    {
      id: "points",
      name: "Points",
      version: 1,
      component: lazy(() => import("./tools/points.tsx")),
    },
    {
      id: "costs",
      name: "Coûts",
      version: 2,
      component: lazy(() => import("./tools/costs.tsx")),
    },
  ],
  rulebooks: [
    {
      id: "base",
      name: "Jeu de base",
      file: "base.pdf",
      url: () => import("./rulebooks/base.pdf?url"),
      language: "fr",
      source:
        "https://cdn.svc.asmodee.net/production-rprod/storage/downloads/games/7wonders-duel/fr/7du-rules-fr-1599056130lyX89.pdf",
      retrieved: "2026-12-14",
    },
    {
      id: "pantheon",
      name: "Extension Pantheon",
      file: "pantheon.pdf",
      url: () => import("./rulebooks/pantheon.pdf?url"),
      language: "fr",
      source:
        "https://cdn.svc.asmodee.net/production-rprod/storage/downloads/games/7wonders-duel-pantheon/fr/7dpa-rules-fr-1624535212Z5igQ.pdf",
      retrieved: "2026-12-14",
      expansion: "pantheon",
    },
    {
      id: "agora",
      name: "Extension Agora",
      file: "agora.pdf",
      url: () => import("./rulebooks/agora.pdf?url"),
      language: "fr",
      source:
        "https://cdn.svc.asmodee.net/production-rprod/storage/downloads/games/7wonders-duel-agora/fr/7dag-rules-fr-1624535760uABke.pdf",
      retrieved: "2026-12-14",
      expansion: "agora",
    },
    {
      id: "helpsheet",
      name: "Aide de jeu",
      file: "helpsheet.pdf",
      url: () => import("./rulebooks/helpsheet.pdf?url"),
      language: "fr",
      source:
        "https://cdn.svc.asmodee.net/production-rprod/storage/downloads/games/7wonders-duel/fr/7du-helpsheet-fr-modif-15992106210hddA.pdf",
      retrieved: "2026-12-14",
    },
    {
      id: "messe-essen",
      name: "Merveille promo La Messe d'Essen",
      file: "messe-essen.pdf",
      url: () => import("./rulebooks/messe-essen.pdf?url"),
      language: "fr",
      source:
        "https://cdn.svc.asmodee.net/production-rprod/storage/downloads/games/7wonders-duel/fr/7wd-messe-rules-fr-1614250167shEOu.pdf",
      retrieved: "2026-12-23",
    },
  ],
  videos: [
    {
      youtubeId: "VjTToH-E8MQ",
      name: "TUTO VIDEO - 7 Wonders Duel",
      channel: "Repos Production",
      duration: 500,
      chapters: [
        { time: 0, name: "Introduction" },
        { time: 39, name: "Mise en place", block: "board" },
        { time: 139, name: "Présentation des cartes Âge", block: "age-cards" },
        { time: 244, name: "Déroulement de la partie", block: "game-flow" },
        { time: 278, name: "Construire un Bâtiment", block: "build-building" },
        { time: 366, name: "Construire une Merveille", block: "build-wonder" },
        { time: 390, name: "Défausser une carte", block: "discard" },
        { time: 409, name: "Début d'un nouvel Âge", block: "end-of-age" },
        { time: 441, name: "Fin de partie", block: "game-end" },
      ],
    },
    {
      youtubeId: "RyKDr-Wy_GE",
      name: "Ludochrono - 7 Wonders Duel – Agora",
      channel: "Ludovox",
      duration: 272,
      chapters: [
        { time: 0, name: "Introduction" },
        { time: 46, name: "Le Sénat et ses Chambres", block: "senate-board" },
        { time: 71, name: "Cartes Sénateur", block: "senator-cards" },
        {
          time: 84,
          name: "Recruter un Sénateur",
          block: "recruit-senator",
        },
        { time: 95, name: "Recruter un Politicien", block: "politician" },
        { time: 121, name: "Recruter un Comploteur", block: "conspirator" },
        { time: 149, name: "Préparer un Complot", block: "prepare-conspiracy" },
        {
          time: 163,
          name: "Déclencher un Complot",
          block: "trigger-conspiracy",
        },
        { time: 182, name: "Contrôler une Chambre", block: "chamber-control" },
        { time: 210, name: "Nouveaux jetons et nouvelles Merveilles" },
        { time: 222, name: "Fin de la partie", block: "agora-game-end" },
        {
          time: 230,
          name: "Suprématie Politique",
          block: "political-supremacy",
        },
        { time: 242, name: "Conclusion" },
      ],
    },
  ],
}
