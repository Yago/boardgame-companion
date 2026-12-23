import { describe, expect, it } from "vitest"

import { formatTimestamp } from "./game-meta"

describe("formatTimestamp", () => {
  it.each([
    [0, "0:00"],
    [39, "0:39"],
    [60, "1:00"],
    [278, "4:38"],
    [605, "10:05"],
  ])("formats %d s as %s", (time, text) => {
    expect(formatTimestamp(time)).toBe(text)
  })
})
