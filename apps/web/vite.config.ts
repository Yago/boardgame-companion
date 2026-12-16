import { existsSync, readdirSync, readFileSync } from "node:fs"
import { basename, join, resolve } from "node:path"
import mdx from "@mdx-js/rollup"
import tailwindcss from "@tailwindcss/vite"
import { tanstackRouter } from "@tanstack/router-plugin/vite"
import react from "@vitejs/plugin-react"
import { referenceFileSchema } from "@workspace/game-kit/reference"
import { buildSearchIndex, searchDocuments } from "@workspace/game-kit/search"
import { defineConfig, type Plugin } from "vite"
import { VitePWA } from "vite-plugin-pwa"
import { parse } from "yaml"

import { games } from "./src/games.ts"
import { MEDIA_CACHE } from "./src/lib/offline.ts"

/**
 * Loads a Game's `reference/<category>.yaml`: validates its Fiches with the
 * game-kit schema, then imports each `image` from the Game's `assets/`.
 */
function reference(): Plugin {
  return {
    name: "reference",
    enforce: "pre",
    transform(source, id) {
      if (!id.endsWith(".yaml")) return
      const result = referenceFileSchema.safeParse(parse(source))
      if (!result.success)
        this.error(
          `Fiches invalides : ${result.error.issues
            .map(({ path, message }) => `${path.join(".")} (${message})`)
            .join(", ")}`
        )
      const imports = result.data.map(
        (entry, index) =>
          `import image${index} from ${JSON.stringify(`../assets/${entry.image}`)}`
      )
      const entries = result.data.map(
        (entry, index) =>
          `{ ...${JSON.stringify(entry)}, image: image${index} }`
      )
      return {
        code: `${imports.join("\n")}\nexport default [${entries.join(", ")}]`,
        moduleType: "js",
        map: null,
      }
    },
  }
}

/**
 * Builds the search index of every Game of the registry from its
 * `rules/*.mdx` and `reference/*.yaml`. `virtual:search-indexes` maps each
 * slug to a dynamic import of its serialized index, one chunk per Game.
 */
function searchIndex(): Plugin {
  const registry = "virtual:search-indexes"
  const prefix = "virtual:search-index-"
  // A Game without Fiches may have no `reference/`.
  const files = (dir: string, extension: string) =>
    existsSync(dir)
      ? readdirSync(dir)
          .filter((file) => file.endsWith(extension))
          .map((file) => join(dir, file))
      : []
  return {
    name: "search-index",
    resolveId(id) {
      if (id === registry || id.startsWith(prefix)) return `\0${id}`
    },
    load(id) {
      if (id === `\0${registry}`) {
        const loaders = games.map(
          ({ slug }) =>
            `${JSON.stringify(slug)}: () => import(${JSON.stringify(`${prefix}${slug}`)})`
        )
        return `export default { ${loaders.join(", ")} }`
      }
      if (!id.startsWith(`\0${prefix}`)) return
      const slug = id.slice(prefix.length + 1)
      const dir = resolve(import.meta.dirname, "../../games", slug)
      const rules = files(join(dir, "rules"), ".mdx")
      const reference = files(join(dir, "reference"), ".yaml")
      for (const file of [...rules, ...reference]) this.addWatchFile(file)
      const sections = rules.map((file) => ({
        sectionId: basename(file, ".mdx"),
        source: readFileSync(file, "utf8"),
      }))
      const entries = reference.flatMap((file) =>
        referenceFileSchema.parse(parse(readFileSync(file, "utf8")))
      )
      const index = buildSearchIndex(searchDocuments(sections, entries))
      return `export default ${JSON.stringify(index)}`
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    tanstackRouter({ target: "react", autoCodeSplitting: true }),
    reference(),
    searchIndex(),
    {
      enforce: "pre",
      ...mdx({ providerImportSource: "@mdx-js/react" }),
    },
    react({ include: /\.(mdx|js|jsx|ts|tsx)$/ }),
    tailwindcss(),
    VitePWA({
      registerType: "autoUpdate",
      useCredentials: true,
      workbox: {
        // Precache the Rulebook visuals, the PDF.js worker and the fonts too,
        // so the Rules read offline.
        globPatterns: ["**/*.{js,css,html,webp,mjs,woff2}"],
        // The Rulebooks and the images left out of the precache: kept on
        // first access, or by « Rendre ce jeu disponible hors-ligne ».
        runtimeCaching: [
          {
            urlPattern: ({ request, url, sameOrigin }) =>
              sameOrigin &&
              request.method === "GET" &&
              (url.pathname.endsWith(".pdf") ||
                /^\/assets\/.+\.(webp|png|jpe?g|avif)$/.test(url.pathname)),
            handler: "CacheFirst",
            options: {
              cacheName: MEDIA_CACHE,
              cacheableResponse: { statuses: [200] },
            },
          },
        ],
      },
      includeAssets: ["favicon.ico", "apple-touch-icon-180x180.png"],
      manifest: {
        name: "Boardgame Companion",
        short_name: "Boardgame Companion",
        description:
          "Compagnon de table pour se remettre dans un jeu de plateau : règles, référence, outils.",
        lang: "fr",
        start_url: "/",
        display: "standalone",
        theme_color: "#f2650f",
        background_color: "#fffbf2",
        icons: [
          { src: "pwa-64x64.png", sizes: "64x64", type: "image/png" },
          { src: "pwa-192x192.png", sizes: "192x192", type: "image/png" },
          { src: "pwa-512x512.png", sizes: "512x512", type: "image/png" },
          {
            src: "maskable-icon-512x512.png",
            sizes: "512x512",
            type: "image/png",
            purpose: "maskable",
          },
        ],
      },
    }),
  ],
  resolve: {
    // A Game package's MDX imports these: use the app's single copies.
    dedupe: ["react", "react-dom", "@mdx-js/react"],
    alias: {
      "@": resolve(import.meta.dirname, "./src"),
    },
  },
})
