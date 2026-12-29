import { describe, expect, it } from "vitest"
import type { StateStorage } from "zustand/middleware"

import type { ReferenceEntry } from "../src/reference.ts"
import { isBlockShown, isFigureShown } from "../src/session/filter.ts"
import { createSessionStore, EMPTY_SESSION } from "../src/session/store.ts"

function memoryStorage(): StateStorage {
  const items = new Map<string, string>()
  return {
    getItem: (name) => items.get(name) ?? null,
    setItem: (name, value) => void items.set(name, value),
    removeItem: (name) => void items.delete(name),
  }
}

function setup() {
  const storage = memoryStorage()
  const store = createSessionStore(() => storage)
  return {
    storage,
    store,
    session: (slug: string) => store.getState().sessions[slug],
  }
}

const players = [
  { id: "a", name: "Alice" },
  { id: "b", name: "Bob" },
]

describe("Session store", () => {
  it("« Nouvelle partie » only clears the Tools", () => {
    const { store, session } = setup()
    const actions = store.getState()
    actions.setExpansion("duel", "pantheon", true)
    actions.setVariant("duel", "solo", true)
    actions.setPlayers("duel", players)
    actions.writeToolState("duel", "points", 1, { score: 12 })

    actions.newSession("duel")

    expect(session("duel")).toEqual({
      expansions: ["pantheon"],
      variants: ["solo"],
      players,
      tools: {},
    })
  })

  it("resets only the Tool whose version changed", () => {
    const { store } = setup()
    const actions = store.getState()
    actions.setPlayers("duel", players)
    actions.writeToolState("duel", "points", 1, { score: 12 })
    actions.writeToolState("duel", "costs", 1, { coins: 3 })

    const read = store.getState().readToolState
    expect(read("duel", "points", 2, { score: 0 })).toEqual({ score: 0 })
    expect(read("duel", "points", 1, { score: 0 })).toEqual({ score: 12 })
    expect(read("duel", "costs", 1, { coins: 0 })).toEqual({ coins: 3 })

    actions.writeToolState("duel", "points", 2, { score: 1 })
    expect(store.getState().sessions.duel).toEqual({
      ...EMPTY_SESSION,
      players,
      tools: {
        points: { version: 2, state: { score: 1 } },
        costs: { version: 1, state: { coins: 3 } },
      },
    })
  })

  it("keeps the Players across Tools and « Nouvelle partie »", () => {
    const { store, session } = setup()
    const actions = store.getState()
    actions.setPlayers("duel", players)
    actions.writeToolState("duel", "points", 1, { score: 12 })
    actions.newSession("duel")
    actions.newSession("duel")
    expect(session("duel")?.players).toEqual(players)
  })

  it("keeps the Sessions of two Games independent", () => {
    const { store, session } = setup()
    const actions = store.getState()
    actions.setExpansion("gwent", "nilfgaard", true)
    actions.writeToolState("gwent", "points", 1, { round: 2 })

    actions.setExpansion("duel", "pantheon", true)
    actions.newSession("duel")

    expect(session("gwent")).toEqual({
      ...EMPTY_SESSION,
      expansions: ["nilfgaard"],
      tools: { points: { version: 1, state: { round: 2 } } },
    })
    expect(session("duel")?.expansions).toEqual(["pantheon"])
  })

  it("turns an Expansion off", () => {
    const { store, session } = setup()
    const actions = store.getState()
    actions.setExpansion("duel", "pantheon", true)
    actions.setExpansion("duel", "agora", true)
    actions.setExpansion("duel", "pantheon", false)
    expect(session("duel")?.expansions).toEqual(["agora"])
  })

  it("reads the Session back from the storage", () => {
    const { storage, store } = setup()
    const actions = store.getState()
    actions.setExpansion("duel", "pantheon", true)
    actions.setPlayers("duel", players)
    actions.writeToolState("duel", "points", 1, { score: 12 })

    const reloaded = createSessionStore(() => storage).getState()
    expect(reloaded.sessions.duel).toEqual(store.getState().sessions.duel)
    expect(reloaded.readToolState("duel", "points", 1, null)).toEqual({
      score: 12,
    })
  })
})

describe("isBlockShown", () => {
  const session = { expansions: ["pantheon"], variants: ["duo"] }

  it("shows a base Block", () => {
    expect(isBlockShown({}, session)).toBe(true)
    expect(isBlockShown({}, EMPTY_SESSION)).toBe(true)
  })

  it("shows an Expansion Block while it is active", () => {
    expect(isBlockShown({ expansion: "pantheon" }, session)).toBe(true)
  })

  it("hides an Expansion Block while it is inactive", () => {
    expect(isBlockShown({ expansion: "agora" }, session)).toBe(false)
  })

  it("shows a Variant Block only while it is active", () => {
    expect(isBlockShown({ variant: "duo" }, session)).toBe(true)
    expect(isBlockShown({ variant: "solo" }, session)).toBe(false)
  })

  it("shows a Fiche of a Variant only while it is active", () => {
    const entry: ReferenceEntry = {
      id: "duo-token",
      image: "duo-token.webp",
      name: "Jeton duo",
      summary: "Une Fiche de Variante.",
      details: "Ses Règles complètes.",
      variant: "duo",
    }
    expect(isBlockShown(entry, session)).toBe(true)
    expect(isBlockShown(entry, EMPTY_SESSION)).toBe(false)
  })

  it("shows a Fiche of an Expansion and a Variant while both are active", () => {
    const entry = { expansion: "pantheon", variant: "duo" }
    expect(isBlockShown(entry, session)).toBe(true)
    expect(isBlockShown(entry, { ...session, variants: [] })).toBe(false)
    expect(isBlockShown(entry, { ...session, expansions: [] })).toBe(false)
  })
})

describe("isFigureShown", () => {
  const session = { expansions: ["pantheon"], variants: ["duo"] }

  it("shows a Figure without hiddenWith", () => {
    expect(isFigureShown({}, session)).toBe(true)
  })

  it("hides a Figure while an Expansion of its hiddenWith is active", () => {
    expect(isFigureShown({ hiddenWith: "pantheon" }, session)).toBe(false)
    expect(isFigureShown({ hiddenWith: "agora pantheon" }, session)).toBe(false)
  })

  it("hides a Figure only while the Variant of its hiddenWith is active", () => {
    const figure = { hiddenWith: "duo" }
    expect(isFigureShown(figure, session)).toBe(false)
    expect(isFigureShown(figure, { ...session, variants: [] })).toBe(true)
  })

  it("hides a Figure while either its Expansion or its Variant is active", () => {
    const figure = { hiddenWith: "pantheon duo" }
    expect(isFigureShown(figure, { ...session, variants: [] })).toBe(false)
    expect(isFigureShown(figure, { ...session, expansions: [] })).toBe(false)
    expect(isFigureShown(figure, EMPTY_SESSION)).toBe(true)
  })

  it("shows it while none of them is active", () => {
    expect(isFigureShown({ hiddenWith: "agora" }, session)).toBe(true)
    expect(isFigureShown({ hiddenWith: "pantheon" }, EMPTY_SESSION)).toBe(true)
  })
})
