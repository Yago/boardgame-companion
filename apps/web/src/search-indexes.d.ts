/** Built by the `searchIndex()` plugin of `vite.config.ts`. */
declare module "virtual:search-indexes" {
  /** Each Game's serialized MiniSearch index, by slug. */
  const searchIndexes: Record<string, () => Promise<{ default: string }>>
  export default searchIndexes
}
