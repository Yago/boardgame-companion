import { readFileSync } from "node:fs"
import { join } from "node:path"
import { describe, expect, it } from "vitest"

function read(file: string) {
  return readFileSync(join(import.meta.dirname, "..", file), "utf8")
}

interface Card {
  name: string
  age: number
  gives: string[]
  freeWith: string[]
}

/** The ids of the Symbols that follow `label` in a « Chaînage » cell. */
function cited(cell: string, label: string): string[] {
  return [
    ...cell.matchAll(new RegExp(`${label} <Symbol id="([^"]+)" />`, "g")),
  ].map(([, id]) => id)
}

/** The tables of the « Liste des cartes » Block, by title, in source order. */
const tables = new Map(
  read("rules/overview.mdx")
    .split('<Block id="card-list"')[1]
    .split("</Block>")[0]
    .split("\n### ")
    .slice(1)
    .map((part, index): [string, Card[]] => {
      const [title, ...lines] = part.split("\n")
      const [, , ...rows] = lines.filter((line) => line.startsWith("|"))
      const cards = rows.map((row) => {
        const [name, , , chaining] = row
          .split("|")
          .slice(1, -1)
          .map((cell) => cell.trim())
        return {
          name,
          age: index + 1,
          gives: cited(chaining, "Donne"),
          freeWith: cited(chaining, "Gratuite avec"),
        }
      })
      return [title, cards]
    })
)
const cards = [...tables.values()].flat()
const symbols = [
  ...read("reference/chaining.yaml").matchAll(/^- id: (.+)$/gm),
].map(([, id]) => id)

describe("Liste des cartes", () => {
  it("has one row per card of each Age and per Guild", () => {
    expect([...tables].map(([title, cards]) => [title, cards.length])).toEqual([
      ["Âge I", 23],
      ["Âge II", 23],
      ["Âge III", 20],
      ["Guildes", 7],
    ])
  })

  it("names each card once", () => {
    expect(new Set(cards.map(({ name }) => name)).size).toBe(73)
  })

  it("cites the 17 chaining symbols, and no other", () => {
    expect(symbols).toHaveLength(17)
    const known = [...symbols].sort()
    expect(cards.flatMap(({ gives }) => gives).sort()).toEqual(known)
    expect(cards.flatMap(({ freeWith }) => freeWith).sort()).toEqual(known)
  })

  it.each(symbols)("makes a card of a later Age free with %s", (symbol) => {
    const giver = cards.find(({ gives }) => gives.includes(symbol))
    const free = cards.find(({ freeWith }) => freeWith.includes(symbol))
    expect(free?.age).toBeGreaterThan(giver?.age ?? Infinity)
  })
})
