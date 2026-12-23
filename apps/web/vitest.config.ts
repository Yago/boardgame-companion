import { resolve } from "node:path"
import { defineConfig } from "vitest/config"

import { content } from "./vite/content.ts"

export default defineConfig({
  plugins: [content()],
  resolve: {
    alias: {
      "@": resolve(import.meta.dirname, "./src"),
    },
  },
  test: {
    include: ["server/**/*.test.ts", "src/**/*.test.ts", "src/**/*.test.tsx"],
  },
})
