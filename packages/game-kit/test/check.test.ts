import { readFileSync } from "node:fs"
import { join } from "node:path"
import { describe, expect, it } from "vitest"

import { checkSection } from "../src/check/index.ts"

const declared = { expansions: ["pantheon"], variants: ["duo"] }

function check(fixture: string) {
  const file = join(import.meta.dirname, "fixtures", `${fixture}.mdx`)
  return checkSection(readFileSync(file, "utf8"), fixture, declared)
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
