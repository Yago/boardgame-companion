import { createServer } from "node:net"
import { defineConfig, devices } from "@playwright/test"

// A free port, so that several worktrees can run the smoke at once. Workers
// load this file again: they inherit the port the main process picked.
async function freePort(): Promise<number> {
  return new Promise((resolve, reject) => {
    const server = createServer()
    server.unref()
    server.on("error", reject)
    server.listen(0, () => {
      const address = server.address()
      server.close(() =>
        typeof address === "object" && address
          ? resolve(address.port)
          : reject(new Error("Aucun port libre"))
      )
    })
  })
}

process.env.E2E_PORT ??= String(await freePort())
process.env.E2E_VISUALS_PORT ??= String(await freePort())
const port = Number(process.env.E2E_PORT)
const visualsPort = Number(process.env.E2E_VISUALS_PORT)

// Smoke tests on the production build (`vite preview`), per ADR 0013.
export default defineConfig({
  testDir: "e2e",
  forbidOnly: !!process.env.CI,
  reporter: "list",
  use: {
    baseURL: `http://localhost:${port}`,
    trace: "retain-on-failure",
  },
  projects: [{ name: "mobile", use: { ...devices["Pixel 7"] } }],
  webServer: [
    {
      command: `bunx vite build && bunx vite preview --port ${port} --strictPort`,
      url: `http://localhost:${port}`,
      reuseExistingServer: false,
      timeout: 120_000,
    },
    // The same app on the Fiches of `e2e/fixtures/`, for `visuals.spec.ts`.
    {
      command: `bunx vite build --config e2e/visuals.config.ts && bunx vite preview --config e2e/visuals.config.ts --port ${visualsPort} --strictPort`,
      url: `http://localhost:${visualsPort}`,
      reuseExistingServer: false,
      timeout: 120_000,
    },
  ],
})
