import { describe, expect, it } from "vitest"

import type { RulesVideo } from "../src/index.ts"
import { chapterFor } from "../src/video.ts"

const setup = { time: 39, name: "Mise en place", block: "board" }
const setupAgain = { time: 90, name: "Mise en place, suite", block: "board" }
const scoring = { time: 12, name: "Décompte", block: "scoring" }

function video(
  youtubeId: string,
  chapters: RulesVideo["chapters"]
): RulesVideo {
  return { youtubeId, name: youtubeId, channel: "", duration: 100, chapters }
}

const first = video("first", [
  { time: 0, name: "Introduction" },
  setup,
  setupAgain,
])
const second = video("second", [{ ...setup, time: 5 }, scoring])

describe("chapterFor", () => {
  it("gives the first chapter declared for the Block", () => {
    expect(chapterFor([first, second], "board")).toEqual({
      video: first,
      chapter: setup,
    })
  })

  it("looks in every video", () => {
    expect(chapterFor([first, second], "scoring")).toEqual({
      video: second,
      chapter: scoring,
    })
  })

  it("gives none for a Block without chapter or a Game without video", () => {
    expect(chapterFor([first, second], "trade")).toBeUndefined()
    expect(chapterFor([], "board")).toBeUndefined()
  })
})
