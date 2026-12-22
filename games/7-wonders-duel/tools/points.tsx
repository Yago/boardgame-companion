import { useSession, useSessionToolState } from "@workspace/game-kit"
import { Fragment } from "react"

import { Card, CountField, SelectField, TextField } from "./fields.tsx"
import {
  playerNames,
  sessionPlayers,
  SIDES,
  updateSide,
  type Pair,
  type Side,
} from "./players.ts"
import {
  EMPTY_POINTS,
  GRAND_TEMPLE_POINTS,
  linePoints,
  MILITARY_POINTS,
  militaryPoints,
  outcome,
  scoreLines,
  setMilitary,
  totalPoints,
  type LineId,
  type Outcome,
} from "./score.ts"

/** The points Tool: each Player's score sheet, its total and the winner. */
export default function PointsTool() {
  const { expansions, players } = useSession()
  const [state, setState] = useSessionToolState(EMPTY_POINTS)
  const names = playerNames(players)

  const setEntry = (side: Side, id: LineId, entry: number) =>
    setState((previous) => ({
      ...previous,
      entries: updateSide(previous.entries, side, (entries) => ({
        ...entries,
        [id]: entry,
      })),
    }))

  return (
    <>
      <PlayerNames />
      <Card title="Décompte">
        <div className="grid grid-cols-[minmax(0,1fr)_repeat(2,5rem)] items-center gap-x-2 gap-y-2">
          <span />
          {SIDES.map((side) => (
            <span
              key={side}
              title={names[side]}
              className="truncate text-center text-sm font-bold"
            >
              {names[side]}
            </span>
          ))}
          {scoreLines(expansions).map(({ id, name }) => (
            <Fragment key={id}>
              <span className="text-sm font-semibold">{name}</span>
              {SIDES.map((side) => {
                const label = `${name}, ${names[side]}`
                const entry = state.entries[side][id]
                if (id === "grandTemples")
                  return (
                    <div key={side}>
                      <SelectField
                        label={label}
                        value={entry}
                        onChange={({ target }) =>
                          setEntry(side, id, Number(target.value))
                        }
                      >
                        {GRAND_TEMPLE_POINTS.map((_, count) => (
                          <option key={count} value={count}>
                            {count}
                          </option>
                        ))}
                      </SelectField>
                      <Worth points={linePoints(id, entry)} />
                    </div>
                  )
                return (
                  <div key={side}>
                    <CountField
                      label={label}
                      value={entry}
                      onChange={(entry) => setEntry(side, id, entry)}
                    />
                    {id === "coins" && <Worth points={linePoints(id, entry)} />}
                  </div>
                )
              })}
            </Fragment>
          ))}
          <span className="text-sm font-semibold">Militaire</span>
          {SIDES.map((side) => (
            <SelectField
              key={side}
              label={`Militaire, ${names[side]}`}
              value={militaryPoints(state.military, side)}
              onChange={({ target }) =>
                setState((previous) => ({
                  ...previous,
                  military: setMilitary(
                    previous.military,
                    side,
                    Number(target.value)
                  ),
                }))
              }
            >
              {MILITARY_POINTS.map((points) => (
                <option key={points} value={points}>
                  {points}
                </option>
              ))}
            </SelectField>
          ))}
          <span className="border-t border-border pt-3 font-extrabold">
            Total
          </span>
          {SIDES.map((side) => (
            <output
              key={side}
              aria-label={`Total, ${names[side]}`}
              className="border-t border-border pt-3 text-center text-2xl leading-6 font-extrabold tabular-nums"
            >
              {totalPoints(state, side, expansions)}
            </output>
          ))}
        </div>
        <Result outcome={outcome(state, expansions)} names={names} />
      </Card>
    </>
  )
}

/** The Players' names, kept in the Session for every Tool. */
function PlayerNames() {
  const session = useSession()
  const players = sessionPlayers(session.players)

  return (
    <Card title="Joueurs">
      <div className="grid grid-cols-2 gap-2">
        {SIDES.map((side) => (
          <label
            key={side}
            className="flex min-w-0 flex-col gap-1 text-sm font-semibold"
          >
            Nom du Joueur {side + 1}
            <TextField
              autoComplete="off"
              placeholder={`Joueur ${side + 1}`}
              value={players[side].name}
              onChange={({ target }) =>
                session.setPlayers([
                  ...updateSide(players, side, (player) => ({
                    ...player,
                    name: target.value,
                  })),
                ])
              }
            />
          </label>
        ))}
      </div>
    </Card>
  )
}

/** What a counted entry is worth, under its field. */
function Worth({ points }: { points: number }) {
  return (
    <p className="pt-0.5 text-center text-xs text-muted-foreground">
      = {points} {points > 1 ? "points" : "point"}
    </p>
  )
}

function Result({ outcome, names }: { outcome: Outcome; names: Pair<string> }) {
  return (
    <div role="status">
      {outcome.kind !== "none" && (
        <div className="rounded-lg bg-accent p-3 text-center text-accent-foreground">
          <p className="font-extrabold wrap-anywhere">
            {outcome.kind === "shared"
              ? "Victoire partagée"
              : `Victoire : ${names[outcome.side]}`}
          </p>
          {outcome.kind === "win" && outcome.tieBreak && (
            <p className="text-sm">
              Égalité départagée aux points des cartes bleues.
            </p>
          )}
        </div>
      )}
    </div>
  )
}
