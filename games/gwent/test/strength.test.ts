import { describe, expect, test } from "vitest"

import {
  addUnit,
  EMPTY_ROW,
  hornUnitId,
  removeUnit,
  rowForces,
  rowTotal,
  updateUnit,
  type Row,
  type Unit,
} from "../tools/strength.ts"

const unit = (force: number | null, entry: Partial<Unit> = {}): Unit => ({
  id: 0,
  force,
  count: 1,
  hero: false,
  ability: "none",
  ...entry,
})

const row = (units: Unit[], effects: Partial<Row> = {}): Row => ({
  units: units.map((unit, index) => ({ ...unit, id: index + 1 })),
  weather: false,
  horn: false,
  ...effects,
})

/** The Force of each unit, then the total of the row. */
const result = (row: Row) => [rowForces(row), rowTotal(row)]

const bonds = unit(4, { count: 3, ability: "tight-bond" })
const morale = (force: number, entry: Partial<Unit> = {}) =>
  unit(force, { ability: "morale-boost", ...entry })
const hornUnit = (force: number, entry: Partial<Unit> = {}) =>
  unit(force, { ability: "horn", ...entry })

describe("Force d'une ligne", () => {
  test("Livret, p. 11 : 3 Liens étroits de Force 4", () => {
    expect(result(row([bonds]))).toEqual([[12], 36])
  })

  test("Livret, p. 11 : 3 Liens étroits de Force 4 sous la Météo", () => {
    expect(result(row([bonds], { weather: true }))).toEqual([[3], 9])
  })

  test("Livret, p. 11 : 3 Liens étroits de Force 4, un Moral regonflé de Force 5 et la carte Sonnerie", () => {
    expect(result(row([bonds, morale(5)], { horn: true }))).toEqual([
      [26, 10],
      88,
    ])
  })

  test("Livret, p. 11 : 3 Liens étroits de Force 4, un Moral regonflé de Force 5 et la carte Sonnerie, sous la Météo", () => {
    expect(
      result(row([bonds, morale(5)], { horn: true, weather: true }))
    ).toEqual([[8, 2], 26])
  })

  test("construit : 2 Morals regonflés de Force 4 et une unité de 6", () => {
    // Two cards of the same name or not: entered together or apart.
    expect(result(row([morale(4), morale(4), unit(6)]))).toEqual([
      [5, 5, 8],
      18,
    ])
    expect(result(row([morale(4, { count: 2 }), unit(6)]))).toEqual([
      [5, 8],
      18,
    ])
  })

  test("construit : capacité Sonnerie sur une unité de 2, avec une 5 et une 6", () => {
    expect(result(row([hornUnit(2), unit(5), unit(6)]))).toEqual([
      [2, 10, 12],
      24,
    ])
  })

  test("construit : capacité Sonnerie sur une unité de 2, avec une 5 et une 6, et la carte Sonnerie", () => {
    expect(
      result(row([hornUnit(2), unit(5), unit(6)], { horn: true }))
    ).toEqual([[4, 10, 12], 26])
  })

  test("construit : Héros de 10 et Moral regonflé de 3, avec Météo et carte Sonnerie", () => {
    expect(
      result(
        row([unit(10, { hero: true }), morale(3)], {
          weather: true,
          horn: true,
        })
      )
    ).toEqual([[10, 2], 12])
  })

  test("construit : une unité de Force 0 et une unité de 5 sous la Météo", () => {
    expect(result(row([unit(0), unit(5)], { weather: true }))).toEqual([
      [1, 1],
      2,
    ])
  })

  test("2e édition anglaise, p. 14 et 15 : l'exemple tour par tour", () => {
    const emissaries = (count: number) =>
      unit(5, { count, ability: "tight-bond" })
    const olgierd = morale(6)
    const letho = unit(10, { hero: true })
    const horn = { horn: true }
    const both = { horn: true, weather: true }
    expect(result(row([emissaries(1)]))).toEqual([[5], 5])
    expect(result(row([emissaries(2)]))).toEqual([[10], 20])
    expect(result(row([emissaries(2)], horn))).toEqual([[20], 40])
    expect(result(row([emissaries(2), olgierd], horn))).toEqual([[22, 12], 56])
    expect(result(row([emissaries(2), olgierd], both))).toEqual([[6, 2], 14])
    expect(result(row([emissaries(2), olgierd, letho], both))).toEqual([
      [6, 2, 10],
      24,
    ])
  })

  test("construit : sans saisie, 0", () => {
    expect(result(EMPTY_ROW)).toEqual([[], 0])
  })

  test("construit : la capacité d'un Héros agit sur les autres unités", () => {
    const hero = { hero: true }
    expect(result(row([morale(10, hero), unit(5)]))).toEqual([[10, 6], 16])
    expect(result(row([hornUnit(10, hero), unit(5)]))).toEqual([[10, 10], 20])
  })

  test("construit : deux groupes de Lien étroit de noms différents", () => {
    const pair = unit(5, { count: 2, ability: "tight-bond" })
    expect(result(row([bonds, pair]))).toEqual([[12, 10], 56])
  })

  test("construit : 2 exemplaires sans Lien étroit", () => {
    expect(result(row([unit(5, { count: 2 })]))).toEqual([[5], 10])
  })

  test("construit : une unité de Force 0 avec un Moral regonflé et la carte Sonnerie", () => {
    expect(result(row([unit(0), morale(3)], { horn: true }))).toEqual([
      [2, 6],
      8,
    ])
  })

  test("construit : une unité incomplète ne compte pas, sa capacité non plus", () => {
    for (const incomplete of [
      unit(null, { ability: "morale-boost" }),
      morale(4, { count: null }),
      morale(4, { count: 0 }),
      unit(null, { ability: "horn" }),
    ])
      expect(result(row([incomplete, unit(5)]))).toEqual([[null, 5], 5])
  })
})

describe("saisie d'une ligne", () => {
  test("construit : ajouter puis retirer une unité garde les autres", () => {
    const two = addUnit(addUnit(EMPTY_ROW))
    expect(two.units).toEqual([unit(null, { id: 1 }), unit(null, { id: 2 })])
    // The id of a removed unit isn't given to a unit still being entered.
    const again = addUnit(removeUnit(two, 1))
    expect(again.units.map(({ id }) => id)).toEqual([2, 3])
  })

  test("construit : une seule unité à capacité Sonnerie, en un exemplaire", () => {
    const start = row([unit(2, { count: 3 }), unit(5)])
    expect(hornUnitId(start)).toBeNull()
    const horn = updateUnit(start, 1, { ability: "horn" })
    expect(horn.units[0]).toMatchObject({ ability: "horn", count: 1 })
    expect(hornUnitId(horn)).toBe(1)
    expect(updateUnit(horn, 2, { ability: "horn" })).toEqual(horn)
    expect(updateUnit(horn, 2, { force: 6 }).units[1]?.force).toBe(6)
  })
})
