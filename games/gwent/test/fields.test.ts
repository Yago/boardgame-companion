import { describe, expect, test } from "vitest"

import { parseCount } from "../tools/count.ts"
import {
  freeForAllCount,
  playerNames,
  renamePlayer,
  resizePlayers,
  typedNames,
} from "../tools/players.ts"

describe("saisie", () => {
  test("construit : un champ vidé n'est pas un 0", () => {
    expect(parseCount("")).toBeNull()
    expect(parseCount("0")).toBe(0)
  })

  test("construit : seuls les entiers de 0 à 999 sont acceptés", () => {
    expect(parseCount("12")).toBe(12)
    expect(parseCount("999")).toBe(999)
    for (const text of ["-3", "1.5", "1e2", "abc", "1000"])
      expect(parseCount(text)).toBeUndefined()
  })
})

describe("Joueurs", () => {
  test("construit : un nom vide a un nom par défaut, deux noms identiques restent distincts", () => {
    const players = [
      { id: "1", name: "Alex" },
      { id: "2", name: "  " },
      { id: "3", name: "Alex " },
    ]
    expect(playerNames(players, 3)).toEqual([
      "Alex (1)",
      "Joueur 2",
      "Alex (3)",
    ])
    expect(playerNames([], 2)).toEqual(["Joueur 1", "Joueur 2"])
    expect(typedNames(players, 4)).toEqual(["Alex", "  ", "Alex ", ""])
  })

  test("construit : renommer un Joueur garde ceux que la Variante n'affiche pas", () => {
    const four = resizePlayers([{ id: "1", name: "Alex" }], 4)
    const renamed = renamePlayer(four, 1, "Bruno")
    expect(typedNames(renamed, 4)).toEqual(["Alex", "Bruno", "", ""])
    expect(freeForAllCount(renamed)).toBe(4)
    expect(renamePlayer([], 1, "Bruno")).toEqual([
      { id: "1", name: "" },
      { id: "2", name: "Bruno" },
    ])
  })

  test("construit : Chacun pour soi compte de 3 à 5 Joueurs", () => {
    expect(freeForAllCount([])).toBe(3)
    expect(freeForAllCount(resizePlayers([], 5))).toBe(5)
    expect(freeForAllCount(resizePlayers([], 6))).toBe(5)
    expect(freeForAllCount(resizePlayers(resizePlayers([], 5), 3))).toBe(3)
  })
})
