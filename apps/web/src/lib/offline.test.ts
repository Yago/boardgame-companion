import type { Game, Rulebook } from "@workspace/game-kit"
import { describe, expect, it } from "vitest"

import { isGameOffline } from "./offline"

function rulebook(id: string, expansion?: string): Rulebook {
  return {
    id,
    name: id,
    file: `${id}.pdf`,
    url: async () => ({ default: `/assets/${id}.pdf` }),
    language: "fr",
    source: `https://example.com/${id}.pdf`,
    retrieved: "2026-12-16",
    expansion,
  }
}

/** A Cache holding a response for each URL of `urls`. */
function fakeCache(urls: string[]): Cache {
  return {
    match: async (url: string) =>
      urls.includes(url) ? new Response("pdf") : undefined,
  } as unknown as Cache
}

const game = {
  rulebooks: [rulebook("base"), rulebook("pantheon", "pantheon")],
} as Game

describe("isGameOffline", () => {
  it("is true when every Rulebook, an Expansion's included, is cached", async () => {
    const cache = fakeCache(["/assets/base.pdf", "/assets/pantheon.pdf"])
    expect(await isGameOffline(game, cache)).toBe(true)
  })

  it("is false when one Rulebook is missing", async () => {
    const cache = fakeCache(["/assets/base.pdf"])
    expect(await isGameOffline(game, cache)).toBe(false)
  })

  it("is true for a Game without Rulebooks", async () => {
    expect(
      await isGameOffline({ rulebooks: [] } as unknown as Game, fakeCache([]))
    ).toBe(true)
  })
})
