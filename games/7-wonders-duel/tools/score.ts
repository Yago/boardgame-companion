import { SIDES, type Pair, type Side } from "./players.ts"

export type LineId =
  | "civilian"
  | "scientific"
  | "commercial"
  | "guilds"
  | "wonders"
  | "progress"
  | "divinities"
  | "grandTemples"
  | "senate"
  | "coins"

/** A line of the score sheet, counted per Player. */
export interface Line {
  id: LineId
  /** French label. */
  name: string
  /** Id of the Expansion that adds it. */
  expansion?: string
  /** Id of the Expansion that removes it. */
  hiddenWith?: string
}

const LINES: readonly Line[] = [
  { id: "civilian", name: "Cartes bleues" },
  { id: "scientific", name: "Cartes vertes" },
  { id: "commercial", name: "Cartes jaunes" },
  { id: "guilds", name: "Cartes violettes (Guildes)", hiddenWith: "pantheon" },
  { id: "wonders", name: "Merveilles" },
  { id: "progress", name: "Progrès" },
  { id: "divinities", name: "Divinités", expansion: "pantheon" },
  { id: "grandTemples", name: "Grands Temples", expansion: "pantheon" },
  { id: "senate", name: "Sénat", expansion: "agora" },
  { id: "coins", name: "Trésor (pièces)" },
]

/** What a Player enters: points, except Grands Temples and coins, counted. */
export type Entries = Record<LineId, number>

/** Points of the Conflict pawn, by its position. */
export const MILITARY_POINTS = [0, 2, 5, 10] as const

/** Points of 0, 1, 2 or 3 Grands Temples. */
export const GRAND_TEMPLE_POINTS = [0, 5, 12, 21] as const

export interface PointsState {
  entries: Pair<Entries>
  /** The Player the Conflict pawn favours, and his points. */
  military: { side: Side; points: number } | null
}

const NO_ENTRIES: Entries = {
  civilian: 0,
  scientific: 0,
  commercial: 0,
  guilds: 0,
  wonders: 0,
  progress: 0,
  divinities: 0,
  grandTemples: 0,
  senate: 0,
  coins: 0,
}

export const EMPTY_POINTS: PointsState = {
  entries: [NO_ENTRIES, NO_ENTRIES],
  military: null,
}

/** The lines that count with these active Expansions. */
export function scoreLines(expansions: string[]): Line[] {
  return LINES.filter(
    ({ expansion, hiddenWith }) =>
      (expansion === undefined || expansions.includes(expansion)) &&
      (hiddenWith === undefined || !expansions.includes(hiddenWith))
  )
}

/** The points a line's entry is worth. */
export function linePoints(id: LineId, entry: number): number {
  if (id === "coins") return Math.floor(entry / 3)
  if (id === "grandTemples") return GRAND_TEMPLE_POINTS[entry] ?? 0
  return entry
}

export function militaryPoints(
  military: PointsState["military"],
  side: Side
): number {
  return military?.side === side ? military.points : 0
}

/** Gives a Player military points, which takes the other's away. */
export function setMilitary(
  military: PointsState["military"],
  side: Side,
  points: number
): PointsState["military"] {
  if (points > 0) return { side, points }
  return military?.side === side ? null : military
}

export function totalPoints(
  state: PointsState,
  side: Side,
  expansions: string[]
): number {
  return scoreLines(expansions).reduce(
    (total, { id }) => total + linePoints(id, state.entries[side][id]),
    militaryPoints(state.military, side)
  )
}

export type Outcome =
  /** Nothing entered yet. */
  | { kind: "none" }
  | { kind: "win"; side: Side; /** Won on the blue cards. */ tieBreak: boolean }
  | { kind: "shared" }

/** The civilian victory: the highest total, then the most blue points. */
export function outcome(state: PointsState, expansions: string[]): Outcome {
  const [first, second] = SIDES.map((side) =>
    totalPoints(state, side, expansions)
  ) as [number, number]
  if (first === 0 && second === 0) return { kind: "none" }
  if (first !== second)
    return { kind: "win", side: first > second ? 0 : 1, tieBreak: false }

  const [blue, otherBlue] = state.entries.map(({ civilian }) => civilian) as [
    number,
    number,
  ]
  if (blue === otherBlue) return { kind: "shared" }
  return { kind: "win", side: blue > otherBlue ? 0 : 1, tieBreak: true }
}
