import {
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
  Outlet,
  RouterProvider,
} from "@tanstack/react-router"
import { game } from "@games/7-wonders-duel"
import { SessionProvider } from "@workspace/game-kit"
import type { Level, LoadedReferenceEntry } from "@workspace/game-kit"
import type { ReactNode } from "react"
import { renderToString } from "react-dom/server"
import { describe, expect, it } from "vitest"

import { Block, RulesContent, Summary, SymbolIcon } from "./rules-content"

const clay: LoadedReferenceEntry = {
  id: "clay",
  image: { src: "/assets/clay.webp", width: 120, height: 120 },
  name: "Argile",
  summary: () => "Matière première.",
  details: () => "Produite par les cartes marron.",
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

/** Renders `content` in a Section of 7 Wonders Duel at `level`, as HTML. */
async function renderSection(content: ReactNode, level: Level = "summary") {
  const rootRoute = createRootRoute()
  const gameRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: "$gameSlug",
    beforeLoad: () => ({ game }),
    component: () => (
      <SessionProvider game={game}>
        <Outlet />
      </SessionProvider>
    ),
  })
  const sectionRoute = createRoute({
    getParentRoute: () => gameRoute,
    path: "rules/setup",
    component: () => (
      <RulesContent level={level} entries={[]}>
        {content}
      </RulesContent>
    ),
  })
  const rulebookRoute = createRoute({
    getParentRoute: () => gameRoute,
    path: "rulebooks/$rulebookId",
  })
  const videoRoute = createRoute({
    getParentRoute: () => gameRoute,
    path: "video",
  })
  const router = createRouter({
    routeTree: rootRoute.addChildren([
      gameRoute.addChildren([sectionRoute, rulebookRoute, videoRoute]),
    ]),
    history: createMemoryHistory({
      initialEntries: ["/7-wonders-duel/rules/setup"],
    }),
  })
  await router.load()
  return renderToString(<RouterProvider router={router} />)
}

describe("<Block> « p. N »", () => {
  it("links its page to the base Rulebook", async () => {
    const html = await renderSection(
      <Block id="goal" title="But" page={3}>
        <Summary>Gagner.</Summary>
      </Block>
    )
    expect(html).toContain('aria-label="Livret, page 3"')
    expect(html).toContain(
      'href="/7-wonders-duel/rulebooks/base?page=3">p. 3</a>'
    )
  })

  it("keeps the Règles complètes in its link", async () => {
    const html = await renderSection(
      <Block id="goal" title="But" page={3}>
        <Summary>Gagner.</Summary>
        Gagner, en détail.
      </Block>,
      "full"
    )
    expect(html).toContain(
      'href="/7-wonders-duel/rulebooks/base?level=full&amp;page=3"'
    )
  })

  it("links its page to the Rulebook it names", async () => {
    const html = await renderSection(
      <Block id="goal" title="But" page={1} rulebook="helpsheet">
        <Summary>Gagner.</Summary>
      </Block>
    )
    expect(html).toContain(
      'href="/7-wonders-duel/rulebooks/helpsheet?page=1">p. 1</a>'
    )
  })

  it("shows no link without a page", async () => {
    const html = await renderSection(
      <Block id="goal" title="But">
        <Summary>Gagner.</Summary>
      </Block>
    )
    expect(html).toContain("But")
    expect(html).not.toContain("Livret, page")
  })
})

describe("<Block> « ▶ m:ss »", () => {
  const block = (id: string) => (
    <Block id={id} title="Construire" page={10}>
      <Summary>Construire.</Summary>
      Construire, en détail.
    </Block>
  )

  it("links to the chapter of the rules video that cites it", async () => {
    const html = await renderSection(block("build-building"))
    expect(html).toContain('aria-label="Vidéo, 4:38"')
    expect(html).toContain(
      'href="/7-wonders-duel/video?video=VjTToH-E8MQ&amp;t=278"'
    )
    expect(html).toContain('aria-label="Livret, page 10"')
  })

  it("keeps the Règles complètes in its link", async () => {
    const html = await renderSection(block("build-building"), "full")
    expect(html).toContain('aria-label="Vidéo, 4:38"')
    expect(html).toContain(
      'href="/7-wonders-duel/video?level=full&amp;video=VjTToH-E8MQ&amp;t=278"'
    )
  })

  it("shows no link without a chapter", async () => {
    const html = await renderSection(block("trade"))
    expect(html).toContain("Livret, page 10")
    expect(html).not.toContain("Vidéo,")
  })
})
