import { game as sevenWondersDuel } from "@games/7-wonders-duel"
import type { Game } from "@workspace/game-kit"

/** The explicit registry of Games: one line per Game. */
export const games: Game[] = [sevenWondersDuel]

export function findGame(slug: string): Game | undefined {
  return games.find((game) => game.slug === slug)
}
