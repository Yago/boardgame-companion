import {
  defineConfig,
  minimal2023Preset,
} from "@vite-pwa/assets-generator/config"

// Provisional icons, generated once with `bun run generate-pwa-assets`
// and committed. The « Étagère » identity (issue #3) replaces them.
export default defineConfig({
  preset: minimal2023Preset,
  images: ["public/logo.svg"],
})
