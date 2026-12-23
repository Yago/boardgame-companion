import type { RulesVideo } from "@workspace/game-kit"
import { describe, expect, it } from "vitest"

import { playerUrl, selectVideo } from "./video"

function video(youtubeId: string, duration: number): RulesVideo {
  return { youtubeId, name: youtubeId, channel: "", duration, chapters: [] }
}

const first = video("first", 500)
const second = video("second", 60)
const videos = [first, second]

describe("selectVideo", () => {
  it("gives the first video, without a start, by default", () => {
    expect(selectVideo(videos, {})).toEqual({ video: first })
  })

  it("gives the requested video and start", () => {
    expect(selectVideo(videos, { video: "second", t: 59 })).toEqual({
      video: second,
      start: 59,
    })
    expect(selectVideo(videos, { t: 0 })).toEqual({ video: first, start: 0 })
  })

  it.each([-5, 1.5, 500, 900, NaN])("ignores t = %d", (t) => {
    expect(selectVideo(videos, { t })).toEqual({ video: first })
  })

  it("ignores an unknown video with its t", () => {
    expect(selectVideo(videos, { video: "inconnu", t: 39 })).toEqual({
      video: first,
    })
  })

  it("gives none for a Game without video", () => {
    expect(selectVideo([], { t: 39 }).video).toBeUndefined()
  })
})

describe("playerUrl", () => {
  it("doesn't play by itself without a start", () => {
    expect(playerUrl(first)).toBe(
      "https://www.youtube-nocookie.com/embed/first?playsinline=1"
    )
  })

  it("plays from its start", () => {
    expect(playerUrl(first, 0)).toBe(
      "https://www.youtube-nocookie.com/embed/first?playsinline=1&start=0&autoplay=1"
    )
  })
})
