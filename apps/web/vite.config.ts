import { resolve } from "node:path"
import mdx from "@mdx-js/rollup"
import tailwindcss from "@tailwindcss/vite"
import { tanstackRouter } from "@tanstack/router-plugin/vite"
import react from "@vitejs/plugin-react"
import { defineConfig } from "vite"
import { VitePWA } from "vite-plugin-pwa"

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    tanstackRouter({ target: "react", autoCodeSplitting: true }),
    {
      enforce: "pre",
      ...mdx({ providerImportSource: "@mdx-js/react" }),
    },
    react({ include: /\.(mdx|js|jsx|ts|tsx)$/ }),
    tailwindcss(),
    VitePWA({
      registerType: "autoUpdate",
      useCredentials: true,
      // Precache the Rulebook visuals too, so the Rules read offline.
      workbox: { globPatterns: ["**/*.{js,css,html,webp}"] },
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
