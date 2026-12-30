/// <reference types="@workspace/game-kit/yaml" />
/// <reference types="@workspace/game-kit/pdf" />
/// <reference types="@workspace/game-kit/webp" />
import type { Game } from "@workspace/game-kit"
import { lazy } from "react"

export const game: Game = {
  slug: "gwent",
  name: "Gwent",
  accent: "#0f766e",
  cover: {
    file: "cover.webp",
    url: () => import("./assets/cover.webp?url"),
  },
  players: { min: 1, max: 5 },
  duration: 20,
  age: 14,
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
      id: "symbols",
      name: "Symboles",
      entries: () => import("./reference/symbols.yaml"),
    },
    {
      id: "factions",
      name: "Factions",
      entries: () => import("./reference/factions.yaml"),
    },
    {
      id: "unit-abilities",
      name: "Capacités des Unités",
      entries: () => import("./reference/unit-abilities.yaml"),
    },
    {
      id: "special-cards",
      name: "Cartes Spéciales",
      entries: () => import("./reference/special-cards.yaml"),
    },
    {
      id: "weather",
      name: "Cartes Météo",
      entries: () => import("./reference/weather.yaml"),
    },
    {
      id: "leaders",
      name: "Chefs",
      entries: () => import("./reference/leaders.yaml"),
    },
  ],
  expansions: [],
  variants: [
    { id: "advanced", name: "Avancé" },
    { id: "tournament", name: "Tournois" },
    { id: "free-for-all", name: "Chacun pour soi" },
    { id: "two-vs-two", name: "2 VS 2" },
    { id: "solo", name: "Gwent Solo" },
  ],
  tools: [
    {
      id: "rounds",
      name: "Manches",
      version: 1,
      component: lazy(() => import("./tools/rounds.tsx")),
    },
    {
      id: "strength",
      name: "Force",
      version: 1,
      component: lazy(() => import("./tools/strength.tsx")),
    },
  ],
  rulebooks: [
    {
      id: "base",
      name: "Livret de règles",
      file: "rules.pdf",
      url: () => import("./rulebooks/rules.pdf?url"),
      language: "fr",
      source:
        "https://www.gigamic.com/index.php?controller=attachment&id_attachment=622",
      retrieved: "2026-12-14",
    },
    {
      id: "game-modes",
      name: "Modes de jeu",
      file: "game-modes.pdf",
      url: () => import("./rulebooks/game-modes.pdf?url"),
      language: "fr",
      source:
        "https://www.gigamic.com/index.php?controller=attachment&id_attachment=623",
      retrieved: "2026-12-14",
    },
  ],
  videos: [
    {
      youtubeId: "d9nO2dAG-Fg",
      name: "Gwent - Règles et Tours de Jeu",
      channel: "Renard Ludique",
      duration: 691,
      chapters: [
        { time: 0, name: "Présentation" },
        { time: 33, name: "Éléments de jeu", block: "board-layout" },
        { time: 61, name: "Cartes Chef", block: "leader-cards" },
        { time: 79, name: "Cartes Unité", block: "unit-cards" },
        { time: 88, name: "Héros", block: "heroes" },
        { time: 98, name: "Cartes Spéciales", block: "special-cards" },
        { time: 120, name: "Mise en place", block: "starting-hand" },
        { time: 148, name: "Comment jouer", block: "turn-options" },
        { time: 221, name: "Résolution de la manche", block: "round-end" },
        { time: 241, name: "Fin de partie", block: "game-end" },
        { time: 256, name: "Factions" },
        { time: 339, name: "Tours de jeu", block: "playing-a-card" },
      ],
    },
  ],
}
