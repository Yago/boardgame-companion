import type { Player } from "@workspace/game-kit"

/** One of the two Players: his index in every pair of the Tools. */
export type Side = 0 | 1

/** One value per Player, in the order of the Session's Players. */
export type Pair<T> = readonly [T, T]

export const SIDES: Pair<Side> = [0, 1]

export function opponent(side: Side): Side {
  return side === 0 ? 1 : 0
}

/** The pair with one Player's value changed. */
export function updateSide<T>(
  pair: Pair<T>,
  side: Side,
  change: (value: T) => T
): Pair<T> {
  return side === 0 ? [change(pair[0]), pair[1]] : [pair[0], change(pair[1])]
}

/** The Session's two Players, unnamed until the Points Tool names them. */
export function sessionPlayers(players: Player[]): Pair<Player> {
  const player = (id: string) =>
    players.find((player) => player.id === id) ?? { id, name: "" }
  return [player("1"), player("2")]
}

/** The names to display, always distinct: they tell the controls apart. */
export function playerNames(players: Player[]): Pair<string> {
  const [first, second] = sessionPlayers(players)
  const names = [
    first.name.trim() || "Joueur 1",
    second.name.trim() || "Joueur 2",
  ] as const
  return names[0] === names[1] ? [`${names[0]} (1)`, `${names[1]} (2)`] : names
}
