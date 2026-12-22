import { describe, expect, test } from "vitest"

import { parseCount } from "../tools/count.ts"
import { playerNames } from "../tools/players.ts"

describe("saisie", () => {
  test("construit : un champ vidé vaut 0", () => {
    expect(parseCount("")).toBe(0)
  })

  test("construit : seuls les entiers de 0 à 999 sont acceptés", () => {
    expect(parseCount("0")).toBe(0)
    expect(parseCount("12")).toBe(12)
    expect(parseCount("999")).toBe(999)
    for (const text of ["-3", "1.5", "1e2", "abc", "1000"])
      expect(parseCount(text)).toBeNull()
  })
})

describe("noms des Joueurs", () => {
  test("construit : un nom vide ou fait d'espaces a un nom par défaut", () => {
    expect(playerNames([])).toEqual(["Joueur 1", "Joueur 2"])
    expect(
      playerNames([
        { id: "1", name: "  " },
        { id: "2", name: "Antoine" },
      ])
    ).toEqual(["Joueur 1", "Antoine"])
  })

  test("construit : deux noms identiques restent distincts", () => {
    expect(
      playerNames([
        { id: "1", name: "Alex" },
        { id: "2", name: "Alex " },
      ])
    ).toEqual(["Alex (1)", "Alex (2)"])
  })
})
