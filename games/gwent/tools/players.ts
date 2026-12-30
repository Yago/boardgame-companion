import type { Player } from "@workspace/game-kit"

/** The numbers of Players of « Chacun pour soi ». */
export const FREE_FOR_ALL_COUNTS = [3, 4, 5] as const

/** The Session's first Players, unnamed until a Tool names them. */
function sessionPlayers(players: Player[], count: number): Player[] {
  return Array.from({ length: count }, (_, index) => {
    const id = String(index + 1)
    return players.find((player) => player.id === id) ?? { id, name: "" }
  })
}

/** What each Player typed as his name, "" without one. */
export function typedNames(players: Player[], count: number): string[] {
  return sessionPlayers(players, count).map(({ name }) => name)
}

/** The names to display, always distinct: they tell the controls apart. */
export function playerNames(players: Player[], count: number): string[] {
  const names = typedNames(players, count).map(
    (name, index) => name.trim() || `Joueur ${index + 1}`
  )
  return names.map((name, index) =>
    names.indexOf(name) === names.lastIndexOf(name)
      ? name
      : `${name} (${index + 1})`
  )
}

/** The Players with one renamed. Those the current Variant hides are kept. */
export function renamePlayer(
  players: Player[],
  index: number,
  name: string
): Player[] {
  return sessionPlayers(players, Math.max(players.length, index + 1)).map(
    (player, other) => (other === index ? { ...player, name } : player)
  )
}

/** How many play « Chacun pour soi »: the Session's Players, from 3 to 5. */
export function freeForAllCount(players: Player[]): number {
  return Math.min(Math.max(players.length, 3), 5)
}

/** The Players once there are `count` of them: the last ones leave or join. */
export function resizePlayers(players: Player[], count: number): Player[] {
  return sessionPlayers(players, count)
}
