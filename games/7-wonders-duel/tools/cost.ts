import { opponent, type Pair, type Side } from "./players.ts"

export type ResourceId = "clay" | "wood" | "stone" | "glass" | "papyrus"

/** The colour of the cards that produce a resource: a Decree covers one. */
export type ResourceGroup = "brown" | "gray"

export interface Resource {
  id: ResourceId
  /** French label. */
  name: string
  group: ResourceGroup
}

export const RESOURCES: readonly Resource[] = [
  { id: "clay", name: "Argile", group: "brown" },
  { id: "wood", name: "Bois", group: "brown" },
  { id: "stone", name: "Pierre", group: "brown" },
  { id: "glass", name: "Verre", group: "gray" },
  { id: "papyrus", name: "Papyrus", group: "gray" },
]

/** What a Player's city brings to trade. */
export interface City {
  /** Symbols on his brown and gray cards. */
  production: Record<ResourceId, number>
  /** Resources he buys for 1 coin. */
  fixedPrice: Record<ResourceId, boolean>
}

export interface CostsState {
  cities: Pair<City>
  buyer: Side
  /** Resources of the cost of the card or Wonder. */
  wanted: Record<ResourceId, number>
  /** Coins of that cost. */
  coins: number
  /** Agora: who controls each « −1 » Decree. */
  decrees: Record<ResourceGroup, Side | null>
}

const NO_RESOURCES: Record<ResourceId, number> = {
  clay: 0,
  wood: 0,
  stone: 0,
  glass: 0,
  papyrus: 0,
}

const EMPTY_CITY: City = {
  production: NO_RESOURCES,
  fixedPrice: {
    clay: false,
    wood: false,
    stone: false,
    glass: false,
    papyrus: false,
  },
}

export const EMPTY_COSTS: CostsState = {
  cities: [EMPTY_CITY, EMPTY_CITY],
  buyer: 0,
  wanted: NO_RESOURCES,
  coins: 0,
  decrees: { brown: null, gray: null },
}

/** What a wanted resource costs the buyer. */
export interface Purchase {
  resource: Resource
  /** Units he doesn't produce. */
  missing: number
  unitPrice: number
  subtotal: number
}

function unitPrice(
  { cities, buyer, decrees }: CostsState,
  { id, group }: Resource,
  expansions: string[]
): number {
  const price = cities[buyer].fixedPrice[id]
    ? 1
    : 2 + cities[opponent(buyer)].production[id]
  const discounted = expansions.includes("agora") && decrees[group] === buyer
  return discounted ? Math.max(1, price - 1) : price
}

/** The purchase of each wanted resource, and the total with the coins. */
export function tradeCost(
  state: CostsState,
  expansions: string[]
): { purchases: Purchase[]; total: number } {
  const { production } = state.cities[state.buyer]
  const purchases = RESOURCES.filter(({ id }) => state.wanted[id] > 0).map(
    (resource) => {
      const missing = Math.max(
        0,
        state.wanted[resource.id] - production[resource.id]
      )
      const price = unitPrice(state, resource, expansions)
      return {
        resource,
        missing,
        unitPrice: price,
        subtotal: missing * price,
      }
    }
  )
  return {
    purchases,
    total: purchases.reduce(
      (total, { subtotal }) => total + subtotal,
      state.coins
    ),
  }
}
