import { readFileSync } from "node:fs"
import { join } from "node:path"
import { describe, expect, it } from "vitest"

import {
  checkDuplicateIds,
  checkReference,
  checkSection,
} from "../src/check/index.ts"

const declared = { expansions: ["pantheon"], variants: ["duo"] }
const entryIds = ["clay"]
const assets = ["clay.webp", "idol.webp"]

function read(file: string) {
  return readFileSync(join(import.meta.dirname, "fixtures", file), "utf8")
}

function check(fixture: string) {
  return checkSection(read(`${fixture}.mdx`), fixture, declared, entryIds)
}

/** Checks a Fiches fixture as the CLI does: the file, then duplicate ids. */
function checkEntries(fixture: string) {
  const { issues, ids } = checkReference(
    read(`${fixture}.yaml`),
    fixture,
    declared,
    assets
  )
  return [...issues, ...checkDuplicateIds(ids)]
}

describe("block-levels", () => {
  it("accepts a Block with a Summary then Règles complètes", () => {
    expect(check("valid")).toEqual([])
  })

  it.each([
    ["missing-summary", "il manque la Synthèse"],
    ["empty-summary", "la Synthèse est vide"],
    ["missing-full-rules", "il manque les Règles complètes"],
    ["summary-not-first", "doit venir en premier"],
  ])("rejects %s", (fixture, message) => {
    const issues = check(fixture)
    expect(issues).toHaveLength(1)
    expect(issues[0]).toMatchObject({ rule: "block-levels", line: 1 })
    expect(issues[0]?.message).toContain(`Bloc « ${fixture} »`)
    expect(issues[0]?.message).toContain(message)
  })
})

describe("declared ids", () => {
  it("accepts a Block citing a declared Expansion and Variant", () => {
    expect(check("declared-ids")).toEqual([])
  })

  it.each([
    ["unknown-expansion", "l'Extension « cites »"],
    ["unknown-variant", "la Variante « solo »"],
  ])("rejects a Block with an %s", (fixture, message) => {
    const issues = check(fixture)
    expect(issues).toHaveLength(1)
    expect(issues[0]).toMatchObject({ rule: fixture, line: 1 })
    expect(issues[0]?.message).toContain(`Bloc « ${fixture} »`)
    expect(issues[0]?.message).toContain(message)
  })
})

describe("unknown-symbol", () => {
  it("accepts known Symbols, inline and as flow, inside and outside Blocks", () => {
    expect(check("known-symbols")).toEqual([])
  })

  it("rejects a Symbol citing no Fiche", () => {
    const issues = check("unknown-symbol")
    expect(issues).toHaveLength(1)
    expect(issues[0]).toMatchObject({ rule: "unknown-symbol", line: 4 })
    expect(issues[0]?.message).toContain("« inconnu »")
  })
})

describe("Fiches", () => {
  it("accepts valid Fiches", () => {
    const { issues, ids } = checkReference(
      read("valid-reference.yaml"),
      "valid-reference",
      declared,
      assets
    )
    expect(issues).toEqual([])
    expect(ids).toEqual([
      { id: "clay", file: "valid-reference", line: 1 },
      { id: "idol", file: "valid-reference", line: 9 },
    ])
  })

  it.each([
    ["missing-image", "missing-image", 1, "il manque `image`"],
    ["unknown-image", "missing-image", 1, "« brick.webp »"],
    ["duplicate-id", "duplicate-id", 6, "duplicate-id:1"],
    ["unknown-expansion", "unknown-expansion", 1, "l'Extension « cites »"],
    ["invalid-entry", "invalid-entry", 1, "summary, details"],
    ["not-a-list", "invalid-entry", 1, "une liste de Fiches"],
  ])("rejects %s with %s", (fixture, rule, line, message) => {
    const issues = checkEntries(fixture)
    expect(issues).toHaveLength(1)
    expect(issues[0]).toMatchObject({ rule, line })
    expect(issues[0]?.message).toContain(message)
  })

  it("rejects an id already used in another category", () => {
    const issues = checkDuplicateIds([
      { id: "clay", file: "resources.yaml", line: 1 },
      { id: "clay", file: "effects.yaml", line: 7 },
    ])
    expect(issues).toEqual([
      expect.objectContaining({
        rule: "duplicate-id",
        file: "effects.yaml",
        line: 7,
      }),
    ])
  })
})
