import type { Game } from "@workspace/game-kit"

export const game: Game = {
  slug: "7-wonders-duel",
  name: "7 Wonders Duel",
  sections: [
    {
      id: "setup",
      name: "Mise en place",
      content: () => import("./rules/setup.mdx"),
    },
  ],
}
