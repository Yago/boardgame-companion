import type { RulesVideo, VideoChapter } from "./index.ts"

/**
 * The rules video chapter a Block links to, with its video: the first one
 * declared when several cite the Block, none when no chapter does.
 */
export function chapterFor(
  videos: RulesVideo[],
  blockId: string
): { video: RulesVideo; chapter: VideoChapter } | undefined {
  for (const video of videos) {
    const chapter = video.chapters.find(({ block }) => block === blockId)
    if (chapter) return { video, chapter }
  }
  return undefined
}
