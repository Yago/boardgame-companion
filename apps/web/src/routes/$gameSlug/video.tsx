import { createFileRoute } from "@tanstack/react-router"

import { VideoContent } from "@/components/video-content"
import type { VideoSearch } from "@/lib/video"

export const Route = createFileRoute("/$gameSlug/video")({
  // An ignored value is set to undefined: left out, the router would keep the
  // raw one. A `video` of any type counts, so that its `t` is ignored with it.
  validateSearch: (search: Record<string, unknown>): VideoSearch => ({
    video: search.video === undefined ? undefined : String(search.video),
    t: typeof search.t === "number" ? search.t : undefined,
  }),
  component: VideoPage,
})

function VideoPage() {
  const { game } = Route.useRouteContext()
  const { level, video, t } = Route.useSearch()

  return <VideoContent game={game} level={level} search={{ video, t }} />
}
