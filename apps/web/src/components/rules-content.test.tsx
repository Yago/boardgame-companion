import {
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
  RouterProvider,
} from "@tanstack/react-router"
import type { Level, ReferenceEntry } from "@workspace/game-kit"
import { renderToString } from "react-dom/server"
import { describe, expect, it } from "vitest"

import { RulesContent, SymbolIcon } from "./rules-content"

const clay: ReferenceEntry = {
  id: "clay",
  image: "/assets/clay.webp",
  name: "Argile",
  summary: "Matière première.",
  details: "Produite par les cartes marron.",
}

/** Renders `<Symbol id>` in a Section of 7 Wonders Duel at `level`, as HTML. */
async function renderSymbol(id: string, level: Level) {
  const rootRoute = createRootRoute()
  const sectionRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: "$gameSlug/rules/setup",
    component: () => (
      <RulesContent level={level} entries={[clay]}>
        <SymbolIcon id={id} />
      </RulesContent>
    ),
  })
  const referenceRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: "$gameSlug/reference",
  })
  const router = createRouter({
    routeTree: rootRoute.addChildren([sectionRoute, referenceRoute]),
    history: createMemoryHistory({
      initialEntries: ["/7-wonders-duel/rules/setup"],
    }),
  })
  await router.load()
  return renderToString(<RouterProvider router={router} />)
}

describe("<Symbol>", () => {
  it("shows the Fiche's visual, linking to it in the Synthèse", async () => {
    const html = await renderSymbol("clay", "summary")
    expect(html).toContain(
      '<a href="/7-wonders-duel/reference#clay"><img src="/assets/clay.webp" alt="Argile"'
    )
  })

  it("keeps the Règles complètes in its link", async () => {
    const html = await renderSymbol("clay", "full")
    expect(html).toContain(
      '<a href="/7-wonders-duel/reference?level=full#clay"><img src="/assets/clay.webp" alt="Argile"'
    )
  })

  it("renders nothing for an unknown id", async () => {
    const html = await renderSymbol("inconnu", "summary")
    expect(html).not.toMatch(/<a |<img /)
  })
})
