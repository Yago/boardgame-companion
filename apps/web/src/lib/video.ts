import type { RulesVideo } from "@workspace/game-kit"
import { useSyncExternalStore } from "react"

/** The search parameters of the Video Tab: a rules video and a moment of it. */
export interface VideoSearch {
  /** The video's `youtubeId`. */
  video?: string
  /** Seconds from its start. */
  t?: number
}

/**
 * The video to show and the moment to start it at. The first video without
 * `video`; an unknown `video` is ignored with its `t`, and so is a `t` that
 * isn't an integer from 0 to before the video's end.
 */
export function selectVideo(
  videos: RulesVideo[],
  { video: id, t }: VideoSearch
): { video?: RulesVideo; start?: number } {
  const found = videos.find(({ youtubeId }) => youtubeId === id)
  if (id !== undefined && !found) return { video: videos[0] }
  const video = found ?? videos[0]
  const valid =
    video !== undefined &&
    t !== undefined &&
    Number.isInteger(t) &&
    t >= 0 &&
    t < video.duration
  return { video, start: valid ? t : undefined }
}

/** The URL of the embedded player: with a `start`, it plays from there. */
export function playerUrl(video: RulesVideo, start?: number): string {
  const search = new URLSearchParams({ playsinline: "1" })
  if (start !== undefined) {
    search.set("start", String(start))
    search.set("autoplay", "1")
  }
  return `https://www.youtube-nocookie.com/embed/${video.youtubeId}?${search}`
}

function subscribe(onChange: () => void) {
  window.addEventListener("online", onChange)
  window.addEventListener("offline", onChange)
  return () => {
    window.removeEventListener("online", onChange)
    window.removeEventListener("offline", onChange)
  }
}

/** Whether the device has a network, followed as it changes. */
export function useOnline(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => navigator.onLine,
    () => true
  )
}
