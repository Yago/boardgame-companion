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

/** What the « Coût réduit » Decree used for a purchase applies to. */
export type CostDecree = "card" | "wonder"

export interface CostsState {
  cities: Pair<City>
  buyer: Side
  /** Resources of the cost of the card or Wonder. */
  wanted: Record<ResourceId, number>
  /** Coins of that cost. */
  coins: number
  /** Agora: who controls each « −1 » Decree. */
  decrees: Record<ResourceGroup, Side | null>
  /** Agora: the « Coût réduit » Decree the buyer uses, if any. */
  costDecree: CostDecree | null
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
  costDecree: null,
}

/** What a wanted resource costs the buyer. */
export interface Purchase {
  resource: Resource
  /** Units he doesn't produce. */
  missing: number
  unitPrice: number
  subtotal: number
}

/** The symbol of the cost that a « Coût réduit » Decree ignores. */
export interface Ignored {
  /** null: the coins of the cost, all of them. */
  resource: Resource | null
  /** Coins the buyer saves. */
  saving: number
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

/**
 * The symbol that saves the most, or null when none saves anything. On a tie, a
 * resource rather than the coins: the opponent may earn what trade costs
 * (Économie). A Wonder's Decree never ignores the coins.
 */
function bestIgnored(
  { coins, costDecree }: CostsState,
  purchases: Purchase[],
  expansions: string[]
): Ignored | null {
  if (costDecree === null || !expansions.includes("agora")) return null
  const options: Ignored[] = purchases.map(
    ({ resource, missing, unitPrice }) => ({
      resource,
      saving: missing > 0 ? unitPrice : 0,
    })
  )
  if (costDecree === "card") options.push({ resource: null, saving: coins })
  return options.reduce<Ignored | null>(
    (best, option) => (option.saving > (best?.saving ?? 0) ? option : best),
    null
  )
}

/**
 * The purchase of each wanted resource, the symbol a Decree ignores, and the
 * total with the coins.
 */
export function tradeCost(
  state: CostsState,
  expansions: string[]
): { purchases: Purchase[]; ignored: Ignored | null; total: number } {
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
  const ignored = bestIgnored(state, purchases, expansions)
  return {
    purchases,
    ignored,
    total: purchases.reduce(
      (total, { subtotal }) => total + subtotal,
      state.coins - (ignored?.saving ?? 0)
    ),
  }
}
