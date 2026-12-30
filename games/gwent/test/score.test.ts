import { describe, expect, test } from "vitest"

import {
  activeFormat,
  EMPTY_ROUNDS,
  pointsToWin,
  score,
  setNilfgaard,
  setTotal,
  shownRounds,
  totalOf,
  type Sheet,
  type Total,
} from "../tools/score.ts"

const sheet = (rounds: Total[][], nilfgaard: number[] = []): Sheet => ({
  rounds,
  nilfgaard,
})

const ongoing = { kind: "ongoing" }
const draw = { kind: "draw" }
const firstWins = { kind: "win", side: 0 }

describe("gemmes", () => {
  const gems = (rounds: Total[][], nilfgaard?: number[]) =>
    score("duel", sheet(rounds, nilfgaard), 2)

  test("construit : sans saisie, 2 gemmes chacun", () => {
    expect(gems([])).toEqual({
      rounds: [],
      standing: [2, 2],
      outcome: ongoing,
    })
  })

  test("construit : 34 à 28", () => {
    expect(gems([[34, 28]])).toMatchObject({
      standing: [2, 1],
      outcome: ongoing,
    })
  })

  test("construit : 34-28, puis 30-12", () => {
    const rounds = sheet([
      [34, 28],
      [30, 12],
    ])
    const result = score("duel", rounds, 2)
    expect(result).toMatchObject({ standing: [2, 0], outcome: firstWins })
    expect(shownRounds(rounds, 2, result)).toBe(2)
  })

  test("construit : 34-28, 20-25, 40-31", () => {
    expect(
      gems([
        [34, 28],
        [20, 25],
        [40, 31],
      ])
    ).toMatchObject({ standing: [1, 0], outcome: firstWins })
  })

  test("construit : 30-30, puis 25-25", () => {
    expect(
      gems([
        [30, 30],
        [25, 25],
      ])
    ).toMatchObject({ standing: [0, 0], outcome: draw })
  })

  test("construit : 30-30, le premier joue Nilfgaard", () => {
    expect(gems([[30, 30]], [0])).toMatchObject({
      rounds: [[0, -1]],
      standing: [2, 1],
      outcome: ongoing,
    })
  })

  test.each(["duel", "two-vs-two"] as const)(
    "construit : 30-30, deux Nilfgaard (%s)",
    (format) => {
      expect(score(format, sheet([[30, 30]], [0, 1]), 2)).toMatchObject({
        standing: [1, 1],
        outcome: ongoing,
      })
    }
  )

  test("construit : 28-34, le premier joue Nilfgaard", () => {
    expect(gems([[28, 34]], [0]).standing).toEqual([1, 2])
  })
})

describe("points de Chacun pour soi", () => {
  const points = (rounds: Total[][], nilfgaard?: number[]) =>
    score("free-for-all", sheet(rounds, nilfgaard), rounds[0]?.length ?? 3)

  test("construit : Chacun pour soi, sans saisie, 0 point", () => {
    expect(points([])).toEqual({
      rounds: [],
      standing: [0, 0, 0],
      outcome: ongoing,
    })
  })

  test("Livret Modes de jeu, p. 3 : Chacun pour soi à 4, un joueur dépasse 2 de ses 3 adversaires (40, 30, 20, 50)", () => {
    expect(points([[40, 30, 20, 50]]).standing).toEqual([2, 1, 0, 3])
  })

  test("Livret Modes de jeu, p. 3 : 4, 5 et 6 points à gagner à 3, 4 et 5 joueurs", () => {
    expect([3, 4, 5].map(pointsToWin)).toEqual([4, 5, 6])
  })

  test("construit : Chacun pour soi, 30-30-10", () => {
    expect(points([[30, 30, 10]]).standing).toEqual([1, 1, 0])
  })

  test("construit : Chacun pour soi, 30-30-10, le deuxième joue Nilfgaard", () => {
    expect(points([[30, 30, 10]], [1]).standing).toEqual([1, 2, 0])
  })

  test("construit : Chacun pour soi, 30-30-10, les deux premiers jouent Nilfgaard", () => {
    expect(points([[30, 30, 10]], [0, 1]).standing).toEqual([2, 2, 0])
  })

  test("construit : Chacun pour soi à 3, 30-20-10 deux fois", () => {
    expect(
      points([
        [30, 20, 10],
        [30, 20, 10],
      ])
    ).toMatchObject({ standing: [4, 2, 0], outcome: firstWins })
  })

  test("construit : Chacun pour soi à 3, 30-20-10, 20-30-10, puis 30-20-10", () => {
    expect(
      points([
        [30, 20, 10],
        [20, 30, 10],
        [30, 20, 10],
      ])
    ).toMatchObject({ standing: [5, 4, 0], outcome: firstWins })
  })

  test("construit : Chacun pour soi à 3, 30-20-10, 20-30-10, puis 20-20-10", () => {
    expect(
      points([
        [30, 20, 10],
        [20, 30, 10],
        [20, 20, 10],
      ])
    ).toMatchObject({ standing: [4, 4, 0], outcome: draw })
  })
})

describe("saisie des manches", () => {
  test("construit : 34 et un champ vide, puis 34 et un 0 saisi", () => {
    expect(score("duel", sheet([[34, null]]), 2)).toMatchObject({
      rounds: [],
      standing: [2, 2],
    })
    expect(score("duel", sheet([[34, 0]]), 2).standing).toEqual([2, 1])
  })

  test("construit : manche 1 incomplète, manche 2 saisie", () => {
    const gap = sheet([
      [34, null],
      [30, 12],
    ])
    const result = score("duel", gap, 2)
    expect(result).toMatchObject({
      rounds: [],
      standing: [2, 2],
      outcome: ongoing,
    })
    expect(shownRounds(gap, 2, result)).toBe(2)
  })

  test("construit : une manche saisie après la fin de la partie", () => {
    const over = sheet([
      [34, 28],
      [30, 12],
      [10, 40],
    ])
    const result = score("duel", over, 2)
    expect(result).toMatchObject({ standing: [2, 0], outcome: firstWins })
    expect(shownRounds(over, 2, result)).toBe(2)
  })

  test("construit : la manche suivante s'affiche quand la précédente est complète", () => {
    for (const [totals, shown] of [
      [[], 1],
      [[[34, null]], 1],
      [[[34, 28]], 2],
    ] as [Total[][], number][]) {
      const rounds = sheet(totals)
      expect(shownRounds(rounds, 2, score("duel", rounds, 2))).toBe(shown)
    }
  })

  test("construit : Chacun pour soi, de 3 à 4 joueurs puis retour à 3", () => {
    const three = sheet([
      [30, 20, 10],
      [30, 20, 10],
    ])
    expect(score("free-for-all", three, 4)).toMatchObject({
      rounds: [],
      standing: [0, 0, 0, 0],
      outcome: ongoing,
    })
    const four = setTotal(three, 0, 3, 40)
    expect(score("free-for-all", four, 4).standing).toEqual([2, 1, 0, 3])
    expect(score("free-for-all", four, 3).standing).toEqual([4, 2, 0])
  })

  test("construit : modifier un total ou Nilfgaard ne touche que lui", () => {
    const empty = EMPTY_ROUNDS.duel
    const entered = setTotal(empty, 1, 1, 0)
    expect(entered.rounds).toEqual([[], [null, 0]])
    expect(totalOf(entered, 1, 1)).toBe(0)
    expect(totalOf(entered, 1, 0)).toBeNull()
    expect(setTotal(entered, 1, 1, null).rounds).toEqual([[], [null, null]])
    expect(empty.rounds).toEqual([])

    const both = setNilfgaard(setNilfgaard(empty, 0, true), 1, true)
    expect(both.nilfgaard).toEqual([0, 1])
    expect(setNilfgaard(both, 0, false).nilfgaard).toEqual([1])
  })
})

describe("Variantes", () => {
  test("construit : chaque Variante a son format, Avancé et Tournois n'en changent pas", () => {
    expect(activeFormat([])).toBe("duel")
    expect(activeFormat(["advanced", "tournament"])).toBe("duel")
    expect(activeFormat(["two-vs-two"])).toBe("two-vs-two")
    expect(activeFormat(["advanced", "solo"])).toBe("solo")
    expect(activeFormat(["free-for-all"])).toBe("free-for-all")
  })

  test("construit : deux Variantes incompatibles, aucun score", () => {
    expect(activeFormat(["free-for-all", "two-vs-two"])).toBeNull()
    expect(activeFormat(["solo", "free-for-all"])).toBeNull()
    expect(activeFormat(["two-vs-two", "solo"])).toBeNull()
  })
})
