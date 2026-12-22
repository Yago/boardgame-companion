import { describe, expect, test } from "vitest"

import {
  EMPTY_COSTS,
  tradeCost,
  type City,
  type CostsState,
  type ResourceId,
} from "../tools/cost.ts"

type Quantities = Partial<Record<ResourceId, number>>

function city(production: Quantities, fixedPrice: ResourceId[] = []): City {
  const [empty] = EMPTY_COSTS.cities
  return {
    production: { ...empty.production, ...production },
    fixedPrice: {
      ...empty.fixedPrice,
      ...Object.fromEntries(fixedPrice.map((id) => [id, true])),
    },
  }
}

/** Bruno (0) and Antoine (1), as in the Rulebook's examples. */
function costs({
  wanted,
  ...state
}: Partial<Omit<CostsState, "wanted">> & { wanted: Quantities }): CostsState {
  return {
    ...EMPTY_COSTS,
    ...state,
    wanted: { ...EMPTY_COSTS.wanted, ...wanted },
  }
}

describe("coûts", () => {
  test("Livret, p. 9 : les Fortifications coûtent 5 pièces à Bruno", () => {
    const { purchases, total } = tradeCost(
      costs({
        cities: [city({ stone: 2 }), city({ clay: 1 })],
        buyer: 0,
        wanted: { stone: 2, clay: 1, papyrus: 1 },
      }),
      []
    )
    expect(total).toBe(5)
    expect(
      purchases.map(({ resource, missing, unitPrice, subtotal }) => [
        resource.id,
        missing,
        unitPrice,
        subtotal,
      ])
    ).toEqual([
      ["clay", 1, 3, 3],
      ["stone", 0, 2, 0],
      ["papyrus", 1, 2, 2],
    ])
  })

  /** Antoine buys the 3 Stones of the Aqueduc: Bruno produces 2. */
  const aqueduct = costs({
    cities: [city({ stone: 2 }), city({ clay: 1 })],
    buyer: 1,
    wanted: { stone: 3 },
  })
  const aqueductFixed: CostsState = {
    ...aqueduct,
    cities: [aqueduct.cities[0], city({ clay: 1 }, ["stone"])],
  }

  test("Livret, p. 9 : l'Aqueduc coûte 12 pièces à Antoine", () => {
    expect(tradeCost(aqueduct, []).total).toBe(12)
  })

  test("Livret, p. 9 : le Caravansérail coûte 7 pièces à Bruno", () => {
    const state = costs({
      cities: [city({}), city({ glass: 1 })],
      buyer: 0,
      wanted: { glass: 1, papyrus: 1 },
      coins: 2,
    })
    expect(tradeCost(state, []).total).toBe(7)
  })

  test("construit : à prix fixe, chaque unité coûte 1 pièce", () => {
    expect(tradeCost(aqueductFixed, []).total).toBe(3)
  })

  test("construit : le prix fixe de l'adversaire ne sert pas à l'acheteur", () => {
    const state: CostsState = {
      ...aqueduct,
      cities: [city({ stone: 2 }, ["stone"]), city({ clay: 1 })],
    }
    expect(tradeCost(state, []).total).toBe(12)
  })

  test("construit : le Décret marron retire 1 pièce par ressource marron seulement", () => {
    const state = costs({
      decrees: { brown: 0, gray: null },
      cities: [city({}), city({ clay: 1, wood: 1, stone: 1, glass: 1 })],
      wanted: { clay: 1, wood: 1, stone: 1, glass: 1, papyrus: 1 },
    })
    expect(
      tradeCost(state, ["agora"]).purchases.map(({ unitPrice }) => unitPrice)
    ).toEqual([2, 2, 2, 3, 2])
  })

  test("construit : le Décret gris retire 1 pièce par ressource grise seulement", () => {
    const state = costs({
      decrees: { brown: null, gray: 0 },
      cities: [city({}), city({ clay: 1, wood: 1, stone: 1, glass: 1 })],
      wanted: { clay: 1, wood: 1, stone: 1, glass: 1, papyrus: 1 },
    })
    expect(
      tradeCost(state, ["agora"]).purchases.map(({ unitPrice }) => unitPrice)
    ).toEqual([3, 3, 3, 2, 1])
  })

  test("construit : avec le Décret et le prix fixe, l'unité coûte encore 1 pièce", () => {
    const state: CostsState = {
      ...aqueductFixed,
      decrees: { brown: 1, gray: null },
    }
    expect(tradeCost(state, ["agora"]).total).toBe(3)
  })

  test("construit : un Décret contrôlé par l'adversaire est sans effet", () => {
    const state: CostsState = {
      ...aqueduct,
      decrees: { brown: 0, gray: null },
    }
    expect(tradeCost(state, ["agora"]).total).toBe(12)
  })

  test("construit : un Décret est ignoré sans Agora", () => {
    const state: CostsState = {
      ...aqueduct,
      decrees: { brown: 1, gray: null },
    }
    expect(tradeCost(state, ["agora"]).total).toBe(9)
    expect(tradeCost(state, []).total).toBe(12)
    expect(tradeCost(state, ["pantheon"]).total).toBe(12)
  })

  test("construit : une production supérieure au besoin ne rapporte rien", () => {
    const state = costs({
      cities: [city({ wood: 3 }), city({})],
      wanted: { wood: 1 },
      coins: 4,
    })
    const { purchases, total } = tradeCost(state, [])
    expect(purchases[0]).toMatchObject({ missing: 0, subtotal: 0 })
    expect(total).toBe(4)
  })
})
