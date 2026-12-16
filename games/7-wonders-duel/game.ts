/// <reference types="@workspace/game-kit/yaml" />
import type { Game } from "@workspace/game-kit"

export const game: Game = {
  slug: "7-wonders-duel",
  name: "7 Wonders Duel",
  accent: "#b45309",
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
  ],
  expansions: [
    { id: "pantheon", name: "Pantheon", color: "#1d4ed8" },
    { id: "agora", name: "Agora", color: "#b91c1c" },
  ],
  variants: [],
  tools: [],
}
