/** The abilities of a Carte Unité that change the Force of a row. */
export type Ability = "none" | "tight-bond" | "morale-boost" | "horn"

/** Cards of the same name, with the same printed Force. */
export interface Unit {
  id: number
  /** The printed Force, or null while it isn't entered: a 0 is a Force. */
  force: number | null
  /** How many copies are on the row, or null while the field is empty. */
  count: number | null
  hero: boolean
  ability: Ability
}

/** One row of one side of the battlefield. */
export interface Row {
  units: Unit[]
  /** A Météo card applies to the row. */
  weather: boolean
  /** The Sonnerie de la charge card is on the row. */
  horn: boolean
}

export const EMPTY_ROW: Row = { units: [], weather: false, horn: false }

export function addUnit(row: Row): Row {
  const id = Math.max(0, ...row.units.map((unit) => unit.id)) + 1
  const unit: Unit = { id, force: null, count: 1, hero: false, ability: "none" }
  return { ...row, units: [...row.units, unit] }
}

export function removeUnit(row: Row, id: number): Row {
  return { ...row, units: row.units.filter((unit) => unit.id !== id) }
}

/** The unit with the Sonnerie ability, or null: the Tool covers only one. */
export function hornUnitId(row: Row): number | null {
  return row.units.find(({ ability }) => ability === "horn")?.id ?? null
}

/** The row with a unit changed, unless it would be a second Sonnerie unit. */
export function updateUnit(
  row: Row,
  id: number,
  change: Partial<Omit<Unit, "id">>
): Row {
  const horn = hornUnitId(row)
  if (change.ability === "horn" && horn !== null && horn !== id) return row
  return {
    ...row,
    units: row.units.map((unit) => {
      if (unit.id !== id) return unit
      const changed = { ...unit, ...change }
      return changed.ability === "horn" ? { ...changed, count: 1 } : changed
    }),
  }
}

/** The copies on the row: none until the Force and the count are entered. */
function copies({ force, count }: Unit): number {
  return force === null ? 0 : (count ?? 0)
}

/**
 * The Force of one copy of each unit, or null for a unit that isn't entered in
 * full. A Hero is never affected, but its ability acts on the others.
 */
export function rowForces(row: Row): (number | null)[] {
  const played = row.units.filter((unit) => copies(unit) > 0)
  const horn = played.find(({ ability }) => ability === "horn")
  const morale = played
    .filter(({ ability }) => ability === "morale-boost")
    .reduce((sum, unit) => sum + copies(unit), 0)

  return row.units.map((unit) => {
    if (unit.force === null || copies(unit) === 0) return null
    if (unit.hero) return unit.force

    // The order of the effects is the Rulebook's (p. 11).
    let force = row.weather ? 1 : unit.force
    if (unit.ability === "tight-bond") force *= copies(unit)
    force += unit.ability === "morale-boost" ? morale - 1 : morale
    // The Sonnerie ability spares its own unit and never adds to the card.
    const doubled = row.horn || (horn !== undefined && horn !== unit)
    return doubled ? force * 2 : force
  })
}

export function rowTotal(row: Row): number {
  const forces = rowForces(row)
  return row.units.reduce(
    (total, unit, index) => total + (forces[index] ?? 0) * copies(unit),
    0
  )
}
