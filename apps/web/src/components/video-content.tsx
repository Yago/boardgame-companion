import { Link } from "@tanstack/react-router"
import type { Game, Level } from "@workspace/game-kit"
import { useState } from "react"

import { CurrentLink } from "@/components/current-link"
import { EmptyTab } from "@/components/empty-tab"
import { formatTimestamp } from "@/lib/game-meta"
import {
  playerUrl,
  selectVideo,
  useOnline,
  type VideoSearch,
} from "@/lib/video"

/**
 * The Video Tab: one rules video at a time, with its chapters. The URL drives
 * the player: a chapter is a link to its moment, which replaces the history
 * entry so that Back leaves the Tab.
 */
export function VideoContent({
  game,
  level,
  search,
}: {
  game: Pick<Game, "slug" | "videos">
  level?: Level
  search: VideoSearch
}) {
  const online = useOnline()
  const [replays, setReplays] = useState(0)
  const { video, start } = selectVideo(game.videos, search)
  if (!video)
    return (
      <EmptyTab title="Vidéo de règles">
        La Vidéo de règles de ce jeu arrive bientôt.
      </EmptyTab>
    )
  const params = { gameSlug: game.slug }
  const kept = level === "full" ? { level } : {}

  return (
    <div className="flex flex-col gap-4">
      {game.videos.length > 1 && (
        <nav aria-label="Vidéos de règles" className="flex flex-wrap gap-2">
          {game.videos.map(({ youtubeId, name }) => (
            <CurrentLink
              key={youtubeId}
              to="/$gameSlug/video"
              params={params}
              search={{ ...kept, video: youtubeId }}
              replace
              current={youtubeId === video.youtubeId ? "page" : undefined}
              className="flex min-h-11 items-center rounded-full px-3.5 py-1.5 text-sm font-semibold text-muted-foreground aria-[current=page]:bg-accent aria-[current=page]:text-accent-foreground"
            >
              {name}
            </CurrentLink>
          ))}
        </nav>
      )}
      {online ? (
        // Changing the `src` of a mounted iframe adds a history entry: the key
        // mounts a new one instead.
        <iframe
          key={`${video.youtubeId} ${start} ${replays}`}
          src={playerUrl(video, start)}
          title={video.name}
          allow="autoplay; encrypted-media; fullscreen; picture-in-picture"
          allowFullScreen
          referrerPolicy="strict-origin-when-cross-origin"
          className="aspect-video w-full rounded-xl bg-black"
        />
      ) : (
        <p
          role="status"
          className="flex aspect-video w-full items-center justify-center rounded-xl bg-card p-4 text-center text-muted-foreground shadow-card"
        >
          La Vidéo de règles demande une connexion.
        </p>
      )}
      <div>
        <h2 className="text-lg">{video.name}</h2>
        <p className="text-sm text-muted-foreground">{video.channel}</p>
      </div>
      <ol
        aria-label="Chapitres"
        className="flex flex-col rounded-xl bg-card p-2 shadow-card"
      >
        {video.chapters.map(({ time, name }) => (
          <li key={time}>
            <Link
              to="/$gameSlug/video"
              params={params}
              search={{ ...kept, video: video.youtubeId, t: time }}
              replace
              // The URL doesn't change when it already is at this chapter.
              onClick={() => {
                if (time === start) setReplays((count) => count + 1)
              }}
              className="flex min-h-11 items-center gap-3 rounded-lg px-2 py-1.5 hover:bg-accent hover:text-accent-foreground"
            >
              <span className="min-w-10 text-sm font-semibold text-muted-foreground tabular-nums">
                {formatTimestamp(time)}
              </span>{" "}
              {name}
            </Link>
          </li>
        ))}
      </ol>
    </div>
  )
}
