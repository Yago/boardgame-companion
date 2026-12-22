import { useSession, useSessionToolState } from "@workspace/game-kit"
import { Switch } from "@workspace/ui/components/switch"
import { Fragment } from "react"

import {
  EMPTY_COSTS,
  RESOURCES,
  tradeCost,
  type City,
  type Purchase,
  type ResourceGroup,
} from "./cost.ts"
import { Card, CountField, SelectField } from "./fields.tsx"
import {
  playerNames,
  SIDES,
  updateSide,
  type Pair,
  type Side,
} from "./players.ts"

const DECREES: readonly { group: ResourceGroup; name: string }[] = [
  { group: "brown", name: "Décret −1 marron" },
  { group: "gray", name: "Décret −1 gris" },
]

const DECREE_RESOURCES: Record<ResourceGroup, string> = {
  brown: "Argile, Bois, Pierre",
  gray: "Verre, Papyrus",
}

/** The costs Tool: what a card or Wonder costs the buyer, trade included. */
export default function CostsTool() {
  const { expansions, players } = useSession()
  const [state, setState] = useSessionToolState(EMPTY_COSTS)
  const names = playerNames(players)
  const { purchases, total } = tradeCost(state, expansions)

  const setCity = (side: Side, change: (city: City) => City) =>
    setState((previous) => ({
      ...previous,
      cities: updateSide(previous.cities, side, change),
    }))

  return (
    <>
      <Card title="Achat">
        <BuyerChoice
          names={names}
          buyer={state.buyer}
          onChange={(buyer) => setState((previous) => ({ ...previous, buyer }))}
        />
        <div className="grid grid-cols-[minmax(0,1fr)_5rem] items-center gap-2">
          {RESOURCES.map(({ id, name }) => (
            <Fragment key={id}>
              <span className="text-sm font-semibold">{name}</span>
              <CountField
                label={`Quantité voulue, ${name}`}
                value={state.wanted[id]}
                onChange={(quantity) =>
                  setState((previous) => ({
                    ...previous,
                    wanted: { ...previous.wanted, [id]: quantity },
                  }))
                }
              />
            </Fragment>
          ))}
          <span className="text-sm font-semibold">Coût en pièces</span>
          <CountField
            label="Coût en pièces"
            value={state.coins}
            onChange={(coins) =>
              setState((previous) => ({ ...previous, coins }))
            }
          />
        </div>
        <p className="text-sm text-muted-foreground">
          Retirez vous-même des ressources voulues celles que fournit une
          production au choix ou une réduction (Architecture, Maçonnerie…).
        </p>
      </Card>
      <Card title="À payer">
        <CostDetails purchases={purchases} coins={state.coins} />
        <p className="flex items-baseline justify-between gap-2 font-extrabold">
          Total
          <output
            aria-label="Total à payer"
            className="text-2xl leading-6 tabular-nums"
          >
            {formatCoins(total)}
          </output>
        </p>
      </Card>
      {SIDES.map((side) => (
        <CityCard
          key={side}
          name={names[side]}
          city={state.cities[side]}
          onChange={(change) => setCity(side, change)}
        />
      ))}
      {expansions.includes("agora") && (
        <Card title="Décrets">
          {DECREES.map(({ group, name }) => (
            <div
              key={group}
              className="grid grid-cols-2 items-center gap-2 text-sm"
            >
              <span className="flex flex-col">
                <span className="font-semibold">{name}</span>
                <span className="text-xs text-muted-foreground">
                  {DECREE_RESOURCES[group]}
                </span>
              </span>
              <SelectField
                label={`${name}, contrôlé par`}
                value={state.decrees[group] ?? ""}
                onChange={({ target }) => {
                  const side =
                    SIDES.find((side) => String(side) === target.value) ?? null
                  setState((previous) => ({
                    ...previous,
                    decrees: { ...previous.decrees, [group]: side },
                  }))
                }}
              >
                <option value="">Personne</option>
                {SIDES.map((side) => (
                  <option key={side} value={side}>
                    {names[side]}
                  </option>
                ))}
              </SelectField>
            </div>
          ))}
        </Card>
      )}
    </>
  )
}

function formatCoins(coins: number): string {
  return `${coins} ${coins > 1 ? "pièces" : "pièce"}`
}

function BuyerChoice({
  names,
  buyer,
  onChange,
}: {
  names: Pair<string>
  buyer: Side
  onChange: (buyer: Side) => void
}) {
  return (
    <fieldset className="min-w-0">
      <legend className="pb-1 text-sm font-semibold">Acheteur</legend>
      <div className="flex rounded-full bg-muted p-1">
        {SIDES.map((side) => (
          <label
            key={side}
            className="flex min-h-11 min-w-0 flex-1 cursor-pointer items-center justify-center rounded-full px-3 text-sm font-semibold text-muted-foreground has-checked:bg-card has-checked:text-accent-foreground has-checked:shadow-raised has-focus-visible:ring-3 has-focus-visible:ring-ring/50 dark:has-checked:bg-accent"
          >
            <input
              type="radio"
              name="buyer"
              aria-label={`Acheteur, ${names[side]}`}
              checked={side === buyer}
              onChange={() => onChange(side)}
              className="sr-only"
            />
            <span className="truncate">{names[side]}</span>
          </label>
        ))}
      </div>
    </fieldset>
  )
}

/** The price of each wanted resource, then the coins of the cost. */
function CostDetails({
  purchases,
  coins,
}: {
  purchases: Purchase[]
  coins: number
}) {
  return (
    <table className="w-full text-sm tabular-nums">
      <thead>
        <tr className="text-xs text-muted-foreground [&_th]:pb-1 [&_th]:font-semibold">
          <th scope="col" className="text-left">
            Ressource
          </th>
          <th scope="col">Manque</th>
          <th scope="col">Prix unitaire</th>
          <th scope="col" className="text-right">
            Sous-total
          </th>
        </tr>
      </thead>
      <tbody className="[&_td]:py-1 [&_td]:text-center [&_td:last-child]:text-right [&_th]:py-1 [&_th]:text-left [&_th]:font-semibold">
        {purchases.map(({ resource, missing, unitPrice, subtotal }) => (
          <tr key={resource.id}>
            <th scope="row">{resource.name}</th>
            <td>{missing}</td>
            <td>{unitPrice}</td>
            <td>{subtotal}</td>
          </tr>
        ))}
        <tr>
          <th scope="row" colSpan={3}>
            Coût en pièces
          </th>
          <td>{coins}</td>
        </tr>
      </tbody>
    </table>
  )
}

/** What a Player's brown and gray cards produce, and his fixed prices. */
function CityCard({
  name,
  city,
  onChange,
}: {
  name: string
  city: City
  onChange: (change: (city: City) => City) => void
}) {
  return (
    <Card title={`Cité : ${name}`}>
      <div className="grid grid-cols-[minmax(0,1fr)_5rem_5rem] items-center gap-2">
        <span />
        <span className="text-center text-xs font-semibold text-muted-foreground">
          Cartes marron et grises
        </span>
        <span className="text-center text-xs font-semibold text-muted-foreground">
          Prix fixe (1 pièce)
        </span>
        {RESOURCES.map(({ id, name: resource }) => (
          <Fragment key={id}>
            <span className="text-sm font-semibold">{resource}</span>
            <CountField
              label={`Production, ${resource}, ${name}`}
              value={city.production[id]}
              onChange={(quantity) =>
                onChange((city) => ({
                  ...city,
                  production: { ...city.production, [id]: quantity },
                }))
              }
            />
            <label className="flex h-11 cursor-pointer items-center justify-center">
              <span className="sr-only">
                Prix fixe, {resource}, {name}
              </span>
              <Switch
                checked={city.fixedPrice[id]}
                onCheckedChange={(checked) =>
                  onChange((city) => ({
                    ...city,
                    fixedPrice: { ...city.fixedPrice, [id]: checked },
                  }))
                }
              />
            </label>
          </Fragment>
        ))}
      </div>
    </Card>
  )
}
