import { describe, expect, it } from "vitest"

import { rulebookFor } from "../src/rulebook.ts"

const base = { id: "base" }
const pantheon = { id: "pantheon", expansion: "pantheon" }
const helpsheet = { id: "helpsheet" }
const rulebooks = [base, pantheon, helpsheet]

describe("rulebookFor", () => {
  it("gives a base Block the base Rulebook, not the help sheet", () => {
    expect(rulebookFor(rulebooks, {})).toBe(base)
    expect(rulebookFor([helpsheet, base], {})).toBe(helpsheet)
  })

  it("gives an Expansion Block its Expansion's Rulebook", () => {
    expect(rulebookFor(rulebooks, { expansion: "pantheon" })).toBe(pantheon)
  })

  it("gives an Expansion Block without Rulebook none", () => {
    expect(rulebookFor(rulebooks, { expansion: "agora" })).toBeUndefined()
  })

  it("gives a Block or a Fiche the Rulebook it names, whatever its Expansion", () => {
    expect(rulebookFor(rulebooks, { rulebook: "helpsheet" })).toBe(helpsheet)
    expect(
      rulebookFor(rulebooks, { rulebook: "helpsheet", expansion: "pantheon" })
    ).toBe(helpsheet)
  })

  it("gives a Block or a Fiche naming an unknown Rulebook none", () => {
    expect(rulebookFor(rulebooks, { rulebook: "inconnu" })).toBeUndefined()
    expect(
      rulebookFor(rulebooks, { rulebook: "inconnu", expansion: "pantheon" })
    ).toBeUndefined()
  })
})
