import { resolve } from "node:path"
import { mergeConfig } from "vite"

import config from "../vite.config.ts"

const fixtures = resolve(import.meta.dirname, "fixtures")
const replaced: Record<string, string> = {
  "./reference/resources.yaml": resolve(fixtures, "reference/entries.yaml"),
  "./rules/overview.mdx": resolve(fixtures, "rules/overview.mdx"),
}

/**
 * The app with the Fiches and the Section of `fixtures/` in place of those of
 * 7 Wonders Duel, for `visuals.spec.ts`. Built apart from `dist/`.
 */
export default mergeConfig(config, {
  plugins: [
    {
      name: "fixtures",
      enforce: "pre",
      resolveId: (id: string) => replaced[id],
    },
  ],
  build: { outDir: "node_modules/.visuals", emptyOutDir: true },
})
