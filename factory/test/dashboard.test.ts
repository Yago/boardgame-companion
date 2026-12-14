import { expect, test } from "bun:test"
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { serve } from "../src/dashboard.ts"

function root() {
  const root = mkdtempSync(join(tmpdir(), "dashboard-test-"))
  const job = join(root, "jobs", "001-x")
  mkdirSync(join(job, "round-1"), { recursive: true })
  writeFileSync(join(job, "job.json"), '{"id":"001-x"}')
  writeFileSync(join(job, "spec.md"), "# Spec\n\nbody")
  writeFileSync(join(job, "round-1", "checks.md"), "GATE: PASS\nCOMMIT: abc")
  writeFileSync(join(job, "round-1", "checks.log"), "log")
  mkdirSync(join(root, "jobs", "stray"))
  return root
}

test("serves each job with the first line of its markdown files", async () => {
  const res = serve(root(), "/api/jobs")
  expect(await res.json()).toEqual([
    {
      id: "001-x",
      files: { "round-1/checks.md": "GATE: PASS", "spec.md": "# Spec" },
    },
  ])
})

test("serves marked for the browser", async () => {
  const res = serve(root(), "/vendor/marked.js")
  expect(res.status).toBe(200)
  expect(await res.text()).toContain("export")
})

test("serves files and stays inside the root", async () => {
  const r = root()
  expect(await serve(r, "/jobs/001-x/job.json").text()).toBe('{"id":"001-x"}')
  expect(serve(r, "/jobs/001-x/").status).toBe(404)
  expect(serve(r, "/missing").status).toBe(404)
  expect(serve(r, "/../../etc/passwd").status).not.toBe(200)
  expect(serve(r, "/%2e%2e/%2e%2e/etc/passwd").status).not.toBe(200)
})
