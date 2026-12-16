import type { Game } from "@workspace/game-kit"

/** The runtime cache of the Rulebooks and of the images not precached. */
export const MEDIA_CACHE = "game-media"

/**
 * What these functions use of a `Cache`, typed here: `vite.config.ts` imports
 * this module without the DOM types.
 */
interface MediaCache {
  match(url: string): Promise<Response | undefined>
  add(url: string): Promise<void>
}

/** The URLs of all the Game's Rulebooks, those of its Expansions included. */
async function rulebookUrls(game: Game): Promise<string[]> {
  return Promise.all(
    game.rulebooks.map(async (rulebook) => (await rulebook.url()).default)
  )
}

/** Whether every Rulebook of `game` is already in `cache`. */
export async function isGameOffline(game: Game, cache: MediaCache) {
  const urls = await rulebookUrls(game)
  const matches = await Promise.all(urls.map((url) => cache.match(url)))
  return matches.every((response) => response !== undefined)
}

/** Downloads every Rulebook of `game` into `cache`; rejects if one fails. */
export async function makeGameOffline(game: Game, cache: MediaCache) {
  const urls = await rulebookUrls(game)
  await Promise.all(urls.map((url) => cache.add(url)))
}
