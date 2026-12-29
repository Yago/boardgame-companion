import {
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
  Outlet,
  RouterProvider,
} from "@tanstack/react-router"
import { game } from "@games/7-wonders-duel"
import type { Game, Level, LoadedReferenceEntry } from "@workspace/game-kit"
import { renderToString } from "react-dom/server"
import { describe, expect, it } from "vitest"

import entries from "../../e2e/fixtures/reference/entries.yaml"
import { EntryCard } from "./entry-card"
import { RulesContent } from "./rules-content"

function fixture(id: string): LoadedReferenceEntry {
  const entry = entries.find((entry) => entry.id === id)
  if (!entry) throw new Error(id)
  return entry
}

/** Renders a Fiche of the fixtures in 7 Wonders Duel at `level`, as HTML. */
function renderEntry(id: string, level: Level = "summary") {
  return renderCard(fixture(id), game, level)
}

/** Renders a Fiche in `game` at `level`, as HTML. */
async function renderCard(
  entry: LoadedReferenceEntry,
  game: Game,
  level: Level = "summary"
) {
  const rootRoute = createRootRoute()
  const gameRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: "$gameSlug",
    beforeLoad: () => ({ game }),
    component: Outlet,
  })
  const referenceRoute = createRoute({
    getParentRoute: () => gameRoute,
    path: "reference",
    component: () => (
      <RulesContent level={level} entries={entries}>
        <EntryCard entry={entry} level={level} />
      </RulesContent>
    ),
  })
  const rulebookRoute = createRoute({
    getParentRoute: () => gameRoute,
    path: "rulebooks/$rulebookId",
  })
  const router = createRouter({
    routeTree: rootRoute.addChildren([
      gameRoute.addChildren([referenceRoute, rulebookRoute]),
    ]),
    history: createMemoryHistory({
      initialEntries: ["/7-wonders-duel/reference"],
    }),
  })
  await router.load()
  return renderToString(<RouterProvider router={router} />)
}

describe("<EntryCard> « p. N »", () => {
  it("links its page to the base Rulebook", async () => {
    const html = await renderEntry("square")
    expect(html).toContain('aria-label="Livret, page 3"')
    expect(html).toContain(
      'href="/7-wonders-duel/rulebooks/base?page=3">p. 3</a>'
    )
  })

  it("links the page of an Expansion's Fiche to its Rulebook", async () => {
    const html = await renderEntry("tall")
    expect(html).toContain(
      'href="/7-wonders-duel/rulebooks/pantheon?page=2">p. 2</a>'
    )
  })

  it("links the page of a Fiche to the Rulebook it names", async () => {
    const html = await renderEntry("other-rulebook")
    expect(html).toContain('aria-label="Livret, page 1"')
    expect(html).toContain(
      'href="/7-wonders-duel/rulebooks/helpsheet?page=1">p. 1</a>'
    )
  })

  it("keeps the Règles complètes in its link", async () => {
    const html = await renderEntry("tall", "full")
    expect(html).toContain(
      'href="/7-wonders-duel/rulebooks/pantheon?level=full&amp;page=2"'
    )
  })

  it("shows no link without a page", async () => {
    const html = await renderEntry("tall-base")
    expect(html).toContain("Visuel haut")
    expect(html).not.toContain("Livret, page")
  })
})

describe("<EntryCard> badges", () => {
  // 7 Wonders Duel declares no Variant.
  const variantGame: Game = {
    ...game,
    variants: [{ id: "duo", name: "Mode duo" }],
  }

  it("shows the badge of its Variant", async () => {
    const entry = { ...fixture("square"), variant: "duo" }
    const html = await renderCard(entry, variantGame)
    expect(html).toContain("Mode duo")
    expect(html).not.toContain("Pantheon")
  })

  it("shows the badges of its Expansion and its Variant", async () => {
    const entry = { ...fixture("tall"), variant: "duo" }
    const html = await renderCard(entry, variantGame)
    expect(html).toContain("Pantheon")
    expect(html).toContain("Mode duo")
  })
})

describe("<EntryCard> text", () => {
  it.each([
    ["summary", "/7-wonders-duel/reference#tall"],
    ["full", "/7-wonders-duel/reference?level=full#tall"],
  ] as const)("renders its Markdown at the level %s", async (level, href) => {
    const html = await renderEntry("square", level)
    expect(html).toContain("<strong>gras</strong>")
    expect(html).toContain("<em>italique</em>")
    expect(html).toMatch(/<ul class="list-disc[^>]*>\s*<li>Une puce<\/li>/)
    expect(html).toMatch(/<ol class="list-decimal[^>]*>\s*<li>Un numéro<\/li>/)
    expect(html).toContain(`<a href="${href}"><img`)
    expect(html.includes("Les Règles complètes")).toBe(level === "full")
  })

  it("keeps each paragraph", async () => {
    const html = await renderEntry("tall", "full")
    expect(html).toMatch(
      /<p>Un premier paragraphe\.<\/p>\s*<p>Un second paragraphe\.<\/p>/
    )
  })
})
