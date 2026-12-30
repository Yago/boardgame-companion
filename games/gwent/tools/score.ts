/**
 * What the active Variants make of the Partie: two Players, two teams, a
 * Player against the game, or 3 to 5 Players who score points.
 */
export type Format = "duel" | "two-vs-two" | "solo" | "free-for-all"

/** The Variants that set the format. Two of them can't be played together. */
const FORMAT_VARIANTS = ["two-vs-two", "solo", "free-for-all"] as const

/** The format of the Partie, or null when its Variants exclude each other. */
export function activeFormat(variants: string[]): Format | null {
  const formats = FORMAT_VARIANTS.filter((id) => variants.includes(id))
  if (formats.length > 1) return null
  return formats[0] ?? "duel"
}

/** A side's Force totale, or null while it isn't entered: a 0 is a total. */
export type Total = number | null

/** What is entered for one format. A side is an index in each list. */
export interface Sheet {
  /** The totals of each round, by side. A missing one isn't entered. */
  rounds: Total[][]
  /** The sides that play Nilfgaard. */
  nilfgaard: number[]
}

/**
 * One sheet per format: a total entered for a Player never counts for a team,
 * and turning a Variant off then on again brings its sheet back.
 */
export type RoundsState = Record<Format, Sheet>

const EMPTY_SHEET: Sheet = { rounds: [], nilfgaard: [] }

export const EMPTY_ROUNDS: RoundsState = {
  duel: EMPTY_SHEET,
  "two-vs-two": EMPTY_SHEET,
  solo: EMPTY_SHEET,
  "free-for-all": EMPTY_SHEET,
}

export function totalOf(sheet: Sheet, round: number, side: number): Total {
  return sheet.rounds[round]?.[side] ?? null
}

export function setTotal(
  sheet: Sheet,
  round: number,
  side: number,
  total: Total
): Sheet {
  const rounds = Array.from(
    { length: Math.max(sheet.rounds.length, round + 1) },
    (_, index) => sheet.rounds[index] ?? []
  )
  const totals = rounds[round] ?? []
  rounds[round] = Array.from(
    { length: Math.max(totals.length, side + 1) },
    (_, index) => (index === side ? total : (totals[index] ?? null))
  )
  return { ...sheet, rounds }
}

export function setNilfgaard(
  sheet: Sheet,
  side: number,
  active: boolean
): Sheet {
  const others = sheet.nilfgaard.filter((other) => other !== side)
  return { ...sheet, nilfgaard: active ? [...others, side] : others }
}

export type Outcome =
  { kind: "ongoing" } | { kind: "win"; side: number } | { kind: "draw" }

export interface Score {
  /** What each scored round changes, by side: gems lost, or points won. */
  rounds: number[][]
  /** The gems left, or the points, by side. */
  standing: number[]
  outcome: Outcome
}

const START_GEMS = 2

/** The points that win « Chacun pour soi ». */
export function pointsToWin(sides: number): number {
  return sides + 1
}

/** Whether a side wins against another: Nilfgaard also wins a tie. */
function beats(
  totals: number[],
  nilfgaard: number[],
  side: number,
  other: number
): boolean {
  const total = totals[side] ?? 0
  const otherTotal = totals[other] ?? 0
  return (
    total > otherTotal || (total === otherTotal && nilfgaard.includes(side))
  )
}

/** The gems of two sides: the loser removes one, a tie costs one to each. */
function gemChanges(totals: number[], nilfgaard: number[]): number[] {
  const first = beats(totals, nilfgaard, 0, 1)
  const second = beats(totals, nilfgaard, 1, 0)
  // Two Nilfgaard cancel out: the tie costs both a gem.
  if (first === second) return [-1, -1]
  return first ? [0, -1] : [-1, 0]
}

/** « Chacun pour soi »: a point for each opponent beaten. */
function pointChanges(totals: number[], nilfgaard: number[]): number[] {
  return totals.map(
    (_, side) =>
      totals.filter(
        (_, other) => other !== side && beats(totals, nilfgaard, side, other)
      ).length
  )
}

function gemOutcome([first = 0, second = 0]: number[]): Outcome {
  if (first > 0 && second > 0) return { kind: "ongoing" }
  if (first === second) return { kind: "draw" }
  return { kind: "win", side: first > second ? 0 : 1 }
}

function pointOutcome(points: number[]): Outcome {
  const best = Math.max(...points)
  if (best < pointsToWin(points.length)) return { kind: "ongoing" }
  const side = points.indexOf(best)
  return side === points.lastIndexOf(best)
    ? { kind: "win", side }
    : { kind: "draw" }
}

/**
 * The score after the rounds entered in full. It stops at the first incomplete
 * one, as what follows depends on it, and at the end of the Partie.
 */
export function score(format: Format, sheet: Sheet, sides: number): Score {
  const freeForAll = format === "free-for-all"
  const changesOf = freeForAll ? pointChanges : gemChanges
  const outcomeOf = freeForAll ? pointOutcome : gemOutcome

  const rounds: number[][] = []
  let standing = Array<number>(sides).fill(freeForAll ? 0 : START_GEMS)
  for (let round = 0; round < sheet.rounds.length; round++) {
    const totals = standing
      .map((_, side) => totalOf(sheet, round, side))
      .filter((total) => total !== null)
    if (totals.length < sides || outcomeOf(standing).kind !== "ongoing") break
    const changes = changesOf(totals, sheet.nilfgaard)
    rounds.push(changes)
    standing = standing.map((value, side) => value + (changes[side] ?? 0))
  }
  return { rounds, standing, outcome: outcomeOf(standing) }
}

/**
 * How many rounds to show: those scored, then, until the Partie ends, the next
 * one and any already started after it.
 */
export function shownRounds(
  sheet: Sheet,
  sides: number,
  { rounds, outcome }: Score
): number {
  if (outcome.kind !== "ongoing") return rounds.length
  const started = sheet.rounds.reduce(
    (last, totals, round) =>
      totals.slice(0, sides).some((total) => total !== null) ? round + 1 : last,
    0
  )
  return Math.max(rounds.length + 1, started)
}
