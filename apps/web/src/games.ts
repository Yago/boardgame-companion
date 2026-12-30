import { game as sevenWondersDuel } from "@games/7-wonders-duel"
import { game as gwent } from "@games/gwent"
import type { Game } from "@workspace/game-kit"

/** The explicit registry of Games: one line per Game. */
export const games: Game[] = [sevenWondersDuel, gwent]

export function findGame(slug: string): Game | undefined {
  return games.find((game) => game.slug === slug)
}
