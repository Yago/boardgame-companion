import { useSession, useSessionToolState } from "@workspace/game-kit"
import { Switch } from "@workspace/ui/components/switch"
import { Fragment } from "react"

import { Card, CountField, SelectField, TextField } from "./fields.tsx"
import {
  FREE_FOR_ALL_COUNTS,
  freeForAllCount,
  playerNames,
  renamePlayer,
  resizePlayers,
  typedNames,
} from "./players.ts"
import {
  activeFormat,
  EMPTY_ROUNDS,
  pointsToWin,
  score,
  setNilfgaard,
  setTotal,
  shownRounds,
  totalOf,
  type Format,
  type Outcome,
  type Sheet,
} from "./score.ts"

/** The sides of the formats that don't name their Players. */
const FIXED_NAMES: Partial<Record<Format, string[]>> = {
  "two-vs-two": ["Équipe A", "Équipe B"],
  solo: ["Vous", "Adversaire"],
}

/** The rounds Tool: who wins each round, and where the Partie stands. */
export default function RoundsTool() {
  const { variants } = useSession()
  const format = activeFormat(variants)

  if (!format)
    return (
      <Card title="Variantes incompatibles">
        <p>
          « Chacun pour soi », « 2 VS 2 » et « Gwent Solo » ne se jouent pas
          ensemble : n’en gardez qu’une dans la fenêtre Partie. Vos saisies sont
          conservées.
        </p>
      </Card>
    )
  // The key drops what is being typed when the Variant changes.
  return <Rounds key={format} format={format} />
}

function Rounds({ format }: { format: Format }) {
  const { variants, players } = useSession()
  const [state, setState] = useSessionToolState(EMPTY_ROUNDS)
  const sheet = state[format]
  const setSheet = (change: (sheet: Sheet) => Sheet) =>
    setState((previous) => ({
      ...previous,
      [format]: change(previous[format]),
    }))

  const freeForAll = format === "free-for-all"
  const names =
    FIXED_NAMES[format] ??
    playerNames(players, freeForAll ? freeForAllCount(players) : 2)
  const result = score(format, sheet, names.length)
  const { rounds, standing, outcome } = result

  return (
    <>
      <Sides
        format={format}
        names={names}
        nilfgaard={sheet.nilfgaard}
        onNilfgaardChange={(side, active) =>
          setSheet((sheet) => setNilfgaard(sheet, side, active))
        }
      />
      {Array.from(
        { length: shownRounds(sheet, names.length, result) },
        (_, round) => (
          <Card key={round} title={`Manche ${round + 1}`}>
            <div className="grid grid-cols-[minmax(0,1fr)_5rem_5rem] items-center gap-2">
              <span />
              <span className="text-center text-xs font-semibold text-muted-foreground">
                Force totale
              </span>
              <span className="text-right text-xs font-semibold text-muted-foreground">
                Résultat
              </span>
              {names.map((name, side) => (
                <Fragment key={side}>
                  <span className="text-sm font-semibold wrap-anywhere">
                    {name}
                  </span>
                  <CountField
                    label={`Force totale, manche ${round + 1}, ${name}`}
                    value={totalOf(sheet, round, side)}
                    onChange={(total) =>
                      setSheet((sheet) => setTotal(sheet, round, side, total))
                    }
                  />
                  <output
                    aria-label={`Résultat, manche ${round + 1}, ${name}`}
                    className="text-right text-sm font-semibold tabular-nums"
                  >
                    {formatChange(format, rounds[round]?.[side])}
                  </output>
                </Fragment>
              ))}
            </div>
            <RoundNote
              format={format}
              totals={names.map((_, side) => totalOf(sheet, round, side))}
              changes={rounds[round]}
              nilfgaard={sheet.nilfgaard}
              waitingFor={round > rounds.length ? rounds.length + 1 : null}
            />
          </Card>
        )
      )}
      <Card title={freeForAll ? "Points" : "Gemmes restantes"}>
        {freeForAll && (
          <p className="text-sm text-muted-foreground">
            Il faut {pointsToWin(names.length)} points pour gagner à{" "}
            {names.length} joueurs.
          </p>
        )}
        <div className="grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-x-2 gap-y-3">
          {names.map((name, side) => (
            <Fragment key={side}>
              <span className="text-sm font-semibold wrap-anywhere">
                {name}
              </span>
              <output
                aria-label={`${freeForAll ? "Points" : "Gemmes restantes"}, ${name}`}
                className="text-right text-2xl leading-6 font-extrabold tabular-nums"
              >
                {standing[side]}
              </output>
            </Fragment>
          ))}
        </div>
        <Result outcome={outcome} names={names} />
      </Card>
      <p className="text-sm text-muted-foreground">
        L’Outil ne dit pas qui commence, ni quelles cartes piocher ou garder.
        {variants.includes("tournament") &&
          " Il suit une seule partie du Tournoi : avant la suivante, touchez « Nouvelle partie » dans la fenêtre Partie."}
      </p>
    </>
  )
}

/** Who plays, and who plays Nilfgaard. */
function Sides({
  format,
  names,
  nilfgaard,
  onNilfgaardChange,
}: {
  format: Format
  names: string[]
  nilfgaard: number[]
  onNilfgaardChange: (side: number, active: boolean) => void
}) {
  const { players, setPlayers } = useSession()
  const named = !FIXED_NAMES[format]
  const typed = typedNames(players, names.length)

  return (
    <Card title={format === "two-vs-two" ? "Équipes" : "Joueurs"}>
      {format === "free-for-all" && (
        <label className="grid grid-cols-[minmax(0,1fr)_5rem] items-center gap-2 text-sm font-semibold">
          Nombre de joueurs
          <SelectField
            label="Nombre de joueurs"
            value={names.length}
            onChange={({ target }) =>
              setPlayers(resizePlayers(players, Number(target.value)))
            }
          >
            {FREE_FOR_ALL_COUNTS.map((count) => (
              <option key={count} value={count}>
                {count}
              </option>
            ))}
          </SelectField>
        </label>
      )}
      <div className="grid grid-cols-[minmax(0,1fr)_5rem] items-center gap-2">
        <span />
        <span className="text-center text-xs font-semibold text-muted-foreground">
          Nilfgaard
        </span>
        {names.map((name, side) => (
          <Fragment key={side}>
            {named ? (
              <TextField
                aria-label={`Nom du Joueur ${side + 1}`}
                autoComplete="off"
                placeholder={`Joueur ${side + 1}`}
                value={typed[side]}
                onChange={({ target }) =>
                  setPlayers(renamePlayer(players, side, target.value))
                }
              />
            ) : (
              <span className="text-sm font-semibold">{name}</span>
            )}
            <label className="flex h-11 cursor-pointer items-center justify-center">
              <span className="sr-only">Nilfgaard, {name}</span>
              <Switch
                checked={nilfgaard.includes(side)}
                onCheckedChange={(active) => onNilfgaardChange(side, active)}
              />
            </label>
          </Fragment>
        ))}
      </div>
      {format === "solo" && (
        <p className="text-sm text-muted-foreground">
          Avec l’option Chef, saisissez les Forces totales après l’effet du Chef
          de l’adversaire.
        </p>
      )}
    </Card>
  )
}

/** What a round changes for a side, "–" until it is scored. */
function formatChange(format: Format, change: number | undefined): string {
  if (change === undefined) return "–"
  if (format === "free-for-all")
    return `+${change} ${change > 1 ? "points" : "point"}`
  return change < 0 ? "−1 gemme" : "Gagne"
}

/** Why a round isn't scored yet, or how its tie was settled. */
function RoundNote({
  format,
  totals,
  changes,
  nilfgaard,
  waitingFor,
}: {
  format: Format
  totals: (number | null)[]
  changes: number[] | undefined
  nilfgaard: number[]
  /** The number of the incomplete round before this one. */
  waitingFor: number | null
}) {
  const note = () => {
    if (waitingFor !== null) return `Complétez d’abord la manche ${waitingFor}.`
    if (!changes || format === "free-for-all" || totals[0] !== totals[1])
      return null
    if (changes.includes(0)) return "Égalité : Nilfgaard gagne la manche."
    return nilfgaard.length > 1
      ? "Égalité entre deux Nilfgaard : chacun perd une gemme."
      : "Égalité : chacun perd une gemme."
  }
  const text = note()
  return text && <p className="text-sm text-muted-foreground">{text}</p>
}

function Result({ outcome, names }: { outcome: Outcome; names: string[] }) {
  return (
    <div role="status">
      {outcome.kind !== "ongoing" && (
        <p className="rounded-lg bg-accent p-3 text-center font-extrabold wrap-anywhere text-accent-foreground">
          {outcome.kind === "draw"
            ? "Partie à égalité"
            : `Victoire : ${names[outcome.side]}`}
        </p>
      )}
    </div>
  )
}
