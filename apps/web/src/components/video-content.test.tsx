import {
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
  RouterProvider,
} from "@tanstack/react-router"
import type { Level, RulesVideo } from "@workspace/game-kit"
import { renderToString } from "react-dom/server"
import { describe, expect, it } from "vitest"

import type { VideoSearch } from "@/lib/video"

import { VideoContent } from "./video-content"

const base: RulesVideo = {
  youtubeId: "base-id",
  name: "Tuto du jeu de base",
  channel: "Éditeur",
  duration: 500,
  chapters: [
    { time: 0, name: "Introduction" },
    { time: 278, name: "Construire", block: "build" },
  ],
}
const other: RulesVideo = {
  youtubeId: "other-id",
  name: "Autre tuto",
  channel: "Chaîne",
  duration: 60,
  chapters: [{ time: 5, name: "Début" }],
}

/** Renders the Video Tab of a Game with these `videos`, as HTML. */
async function renderTab(
  videos: RulesVideo[],
  search: VideoSearch = {},
  level?: Level
) {
  const rootRoute = createRootRoute()
  const videoRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: "$gameSlug/video",
    component: () => (
      <VideoContent
        game={{ slug: "jeu", videos }}
        level={level}
        search={search}
      />
    ),
  })
  const router = createRouter({
    routeTree: rootRoute.addChildren([videoRoute]),
    history: createMemoryHistory({ initialEntries: ["/jeu/video"] }),
  })
  await router.load()
  return renderToString(<RouterProvider router={router} />)
}

describe("<VideoContent>", () => {
  it("keeps the empty state without a video", async () => {
    const html = await renderTab([])
    expect(html).toContain("La Vidéo de règles de ce jeu arrive bientôt.")
    expect(html).not.toContain("<iframe")
  })

  it("shows a single video, without links between videos", async () => {
    const html = await renderTab([base])
    expect(html).toContain(
      'src="https://www.youtube-nocookie.com/embed/base-id?playsinline=1"'
    )
    expect(html).toContain("Éditeur")
    expect(html).toContain("4:38")
    expect(html).not.toContain("<nav")
  })

  it("links to each video when there are several", async () => {
    const html = await renderTab([base, other], { video: "other-id" })
    expect(html).toContain('href="/jeu/video?video=base-id"')
    expect(html).toContain('href="/jeu/video?video=other-id"')
    expect(html.match(/<iframe/g)).toHaveLength(1)
    expect(html).toContain("/embed/other-id?")
    expect(html).toContain("Début")
    expect(html).not.toContain("Introduction")
  })

  it("keeps the Règles complètes in its links", async () => {
    const html = await renderTab([base, other], {}, "full")
    expect(html).toContain('href="/jeu/video?level=full&amp;video=other-id"')
    expect(html).toContain(
      'href="/jeu/video?level=full&amp;video=base-id&amp;t=278"'
    )
  })
})
