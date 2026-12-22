import { describe, expect, test } from "vitest"

import {
  EMPTY_POINTS,
  linePoints,
  militaryPoints,
  outcome,
  scoreLines,
  setMilitary,
  totalPoints,
  type Entries,
  type PointsState,
} from "../tools/score.ts"

/** A state from what each Player enters, 0 elsewhere. */
function points(
  first: Partial<Entries>,
  second: Partial<Entries> = {},
  military: PointsState["military"] = null
): PointsState {
  const [none] = EMPTY_POINTS.entries
  return {
    entries: [
      { ...none, ...first },
      { ...none, ...second },
    ],
    military,
  }
}

const lineIds = (expansions: string[]) =>
  scoreLines(expansions).map(({ id }) => id)

describe("points", () => {
  test("Livret Pantheon, p. 8 : 2 Grands Temples valent 12 points, 1 en vaut 5", () => {
    const state = points({ grandTemples: 2 }, { grandTemples: 1 })
    expect(totalPoints(state, 0, ["pantheon"])).toBe(12)
    expect(totalPoints(state, 1, ["pantheon"])).toBe(5)
  })

  test("construit : 0 et 3 Grands Temples valent 0 et 21 points", () => {
    expect(linePoints("grandTemples", 0)).toBe(0)
    expect(linePoints("grandTemples", 3)).toBe(21)
  })

  test.each([
    [2, 0],
    [3, 1],
    [8, 2],
  ])("construit : un trésor de %i pièces vaut %i point(s)", (coins, worth) => {
    expect(totalPoints(points({ coins }), 0, [])).toBe(worth)
  })

  const full = points(
    {
      civilian: 10,
      scientific: 5,
      commercial: 3,
      guilds: 7,
      wonders: 9,
      progress: 4,
      coins: 8,
      divinities: 9,
      grandTemples: 2,
      senate: 5,
    },
    {},
    { side: 0, points: 5 }
  )

  test("construit : sans Extension, ses lignes ne comptent pas", () => {
    expect(totalPoints(full, 0, [])).toBe(45)
    expect(lineIds([])).not.toContain("divinities")
    expect(lineIds([])).not.toContain("grandTemples")
    expect(lineIds([])).not.toContain("senate")
  })

  test("construit : Pantheon ajoute Divinités et Grands Temples, et masque les Guildes", () => {
    expect(totalPoints(full, 0, ["pantheon"])).toBe(59)
    expect(lineIds(["pantheon"])).toEqual(
      expect.arrayContaining(["divinities", "grandTemples"])
    )
    expect(lineIds(["pantheon"])).not.toContain("guilds")
    expect(lineIds(["pantheon"])).not.toContain("senate")
  })

  test("construit : Agora ajoute le Sénat et garde les Guildes", () => {
    expect(totalPoints(full, 0, ["agora"])).toBe(50)
    expect(lineIds(["agora"])).toEqual(
      expect.arrayContaining(["guilds", "senate"])
    )
  })

  test("construit : Pantheon et Agora ensemble cumulent leurs lignes", () => {
    expect(totalPoints(full, 0, ["pantheon", "agora"])).toBe(64)
  })

  test("construit : le militaire n'est attribué qu'à un Joueur à la fois", () => {
    const first = setMilitary(null, 0, 5)
    const second = setMilitary(first, 1, 10)
    expect(militaryPoints(second, 0)).toBe(0)
    expect(militaryPoints(second, 1)).toBe(10)
    expect(setMilitary(second, 0, 0)).toEqual(second)
    expect(setMilitary(second, 1, 0)).toBeNull()
  })
})

describe("résultat", () => {
  test("construit : le plus haut total gagne", () => {
    expect(outcome(points({ civilian: 6 }, { scientific: 7 }), [])).toEqual({
      kind: "win",
      side: 1,
      tieBreak: false,
    })
  })

  test("construit : une égalité se départage aux cartes bleues", () => {
    expect(outcome(points({ scientific: 6 }, { civilian: 6 }), [])).toEqual({
      kind: "win",
      side: 1,
      tieBreak: true,
    })
  })

  test("construit : une égalité aux cartes bleues aussi est une victoire partagée", () => {
    expect(outcome(points({ civilian: 6 }, { civilian: 6 }), [])).toEqual({
      kind: "shared",
    })
  })

  test("construit : aucun résultat tant que les deux totaux sont à 0", () => {
    expect(outcome(EMPTY_POINTS, [])).toEqual({ kind: "none" })
    expect(outcome(points({ senate: 5 }), [])).toEqual({ kind: "none" })
  })
})
