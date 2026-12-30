import { useSessionToolState } from "@workspace/game-kit"
import { Button } from "@workspace/ui/components/button"
import { Switch } from "@workspace/ui/components/switch"
import { cn } from "cn"
import { useRef, useState, type ReactNode } from "react"

import { Card, CountField, SelectField } from "./fields.tsx"
import {
  addUnit,
  EMPTY_ROW,
  hornUnitId,
  removeUnit,
  rowForces,
  rowTotal,
  updateUnit,
  type Ability,
  type Unit,
} from "./strength.ts"

const ABILITIES: readonly { id: Ability; name: string }[] = [
  { id: "none", name: "Autre ou aucune" },
  { id: "tight-bond", name: "Lien étroit" },
  { id: "morale-boost", name: "Moral regonflé" },
  { id: "horn", name: "Sonnerie" },
]

/** The Force Tool: the Force of each unit of a row, and the row's total. */
export default function StrengthTool() {
  const [row, setRow] = useSessionToolState(EMPTY_ROW)
  /** The unit just added, whose Force is the next thing to type. */
  const [addedId, setAddedId] = useState<number | null>(null)
  const addButton = useRef<HTMLButtonElement>(null)
  const forces = rowForces(row)
  const horn = hornUnitId(row)
  const empty = row.units.length === 0 && !row.weather && !row.horn

  return (
    <>
      <Card title="Ligne">
        <p className="text-sm text-muted-foreground">
          Une seule ligne d’un seul camp à la fois. Notez son total, puis videz
          la ligne pour calculer la suivante.
        </p>
        <RowSwitch
          name="Météo sur la ligne"
          checked={row.weather}
          onChange={(weather) =>
            setRow((previous) => ({ ...previous, weather }))
          }
        />
        <RowSwitch
          name="Carte Sonnerie de la charge"
          hint="Ou Foltest Maître du siège, qui a le même effet"
          checked={row.horn}
          onChange={(horn) => setRow((previous) => ({ ...previous, horn }))}
        />
      </Card>
      <Card title="Unités">
        <p className="text-sm text-muted-foreground">
          Saisissez ensemble les cartes de même nom : le Lien étroit multiplie
          leur Force par leur nombre.
        </p>
        {row.units.map((unit, index) => (
          <UnitEntry
            key={unit.id}
            name={`Unité ${index + 1}`}
            unit={unit}
            force={forces[index] ?? null}
            hornTaken={horn !== null && horn !== unit.id}
            autoFocus={unit.id === addedId}
            onChange={(change) =>
              setRow((previous) => updateUnit(previous, unit.id, change))
            }
            onRemove={() => {
              setRow((previous) => removeUnit(previous, unit.id))
              addButton.current?.focus()
            }}
          />
        ))}
        <Button
          ref={addButton}
          className="h-11 text-base"
          onClick={() => {
            const next = addUnit(row)
            setRow(next)
            setAddedId(next.units.at(-1)?.id ?? null)
          }}
        >
          Ajouter une unité
        </Button>
      </Card>
      <Card title="Total">
        <p className="flex items-baseline justify-between gap-2 font-extrabold">
          Force de la ligne
          <output
            aria-label="Force de la ligne"
            className="text-2xl leading-6 tabular-nums"
          >
            {rowTotal(row)}
          </output>
        </p>
        {forces.includes(null) && (
          <p className="text-sm text-muted-foreground">
            Une unité sans Force ou sans exemplaire ne compte pas.
          </p>
        )}
        <Button
          variant="outline"
          className="h-11 text-base"
          disabled={empty}
          onClick={() => {
            setRow(EMPTY_ROW)
            addButton.current?.focus()
          }}
        >
          Vider la ligne
        </Button>
      </Card>
      <div className="flex flex-col gap-2 text-sm text-muted-foreground">
        <p>
          L’Outil ne couvre ni les Chefs King Bran et Eredin Bréacc Glas, ni une
          deuxième unité à capacité Sonnerie de la charge sur la ligne.
        </p>
        <p>
          Leurre : ne le saisissez pas, il reste toujours à 0 (notre lecture).
        </p>
      </div>
    </>
  )
}

/** An effect on the whole row. */
function RowSwitch({
  name,
  hint,
  checked,
  onChange,
}: {
  name: string
  hint?: string
  checked: boolean
  onChange: (checked: boolean) => void
}) {
  return (
    <label className="flex min-h-11 cursor-pointer items-center justify-between gap-3 text-sm">
      <span className="flex flex-col">
        <span className="font-semibold">{name}</span>
        {hint && <span className="text-xs text-muted-foreground">{hint}</span>}
      </span>
      <Switch
        aria-label={name}
        checked={checked}
        onCheckedChange={(checked) => onChange(checked)}
      />
    </label>
  )
}

function UnitEntry({
  name,
  unit,
  force,
  hornTaken,
  autoFocus,
  onChange,
  onRemove,
}: {
  name: string
  unit: Unit
  /** The Force of one copy, or null while the unit isn't entered in full. */
  force: number | null
  /** Another unit already has the Sonnerie ability. */
  hornTaken: boolean
  autoFocus: boolean
  onChange: (change: Partial<Omit<Unit, "id">>) => void
  onRemove: () => void
}) {
  return (
    <div
      role="group"
      aria-label={name}
      className="flex flex-col gap-2 border-t border-border pt-3"
    >
      <p className="flex items-baseline justify-between gap-2 font-semibold">
        {name}
        <output aria-label={`Force, ${name}`} className="tabular-nums">
          {formatForce(force, unit.count)}
        </output>
      </p>
      <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)_3.5rem] gap-2">
        <Labeled label="Force imprimée">
          <CountField
            label={`Force imprimée, ${name}`}
            value={unit.force}
            onChange={(force) => onChange({ force })}
            autoFocus={autoFocus}
          />
        </Labeled>
        <Labeled label="Exemplaires">
          {unit.ability === "horn" ? (
            <span className="flex h-11 items-center justify-center font-semibold tabular-nums">
              1
            </span>
          ) : (
            <CountField
              label={`Exemplaires, ${name}`}
              value={unit.count}
              onChange={(count) => onChange({ count })}
            />
          )}
        </Labeled>
        <Labeled label="Héros">
          <label className="flex h-11 cursor-pointer items-center justify-center">
            <Switch
              aria-label={`Héros, ${name}`}
              checked={unit.hero}
              onCheckedChange={(hero) => onChange({ hero })}
            />
          </label>
        </Labeled>
      </div>
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-end gap-2">
        <Labeled label="Capacité" className="text-left">
          <SelectField
            label={`Capacité, ${name}`}
            value={unit.ability}
            onChange={({ target }) =>
              onChange({
                ability:
                  ABILITIES.find(({ id }) => id === target.value)?.id ?? "none",
              })
            }
          >
            {ABILITIES.map(({ id, name }) => (
              <option key={id} value={id} disabled={id === "horn" && hornTaken}>
                {name}
              </option>
            ))}
          </SelectField>
        </Labeled>
        <Button
          variant="ghost"
          className="h-11"
          aria-label={`Retirer, ${name}`}
          onClick={onRemove}
        >
          Retirer
        </Button>
      </div>
    </div>
  )
}

/** A visible label above a control that has its own accessible name. */
function Labeled({
  label,
  className,
  children,
}: {
  label: string
  className?: string
  children: ReactNode
}) {
  return (
    <div className="flex min-w-0 flex-col gap-1">
      <span
        aria-hidden
        className={cn(
          "text-center text-xs font-semibold text-muted-foreground",
          className
        )}
      >
        {label}
      </span>
      {children}
    </div>
  )
}

/** « 12 chacune » for several copies, "–" until the unit counts. */
function formatForce(force: number | null, count: number | null): string {
  if (force === null) return "–"
  return (count ?? 0) > 1 ? `${force} chacune` : String(force)
}
