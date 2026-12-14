import { expect, test } from "bun:test";
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { serve } from "../src/dashboard.ts";

test("lists directories like http.server and stays inside the root", async () => {
  const root = mkdtempSync(join(tmpdir(), "dashboard-test-"));
  mkdirSync(join(root, "jobs", "001-x", "round-1"), { recursive: true });
  writeFileSync(join(root, "jobs", "001-x", "job.json"), "{}");

  const index = await serve(root, "/jobs/001-x/").text();
  expect(index).toContain('<a href="job.json">job.json</a>');
  expect(index).toContain('<a href="round-1/">round-1</a>');
  expect(await serve(root, "/jobs/001-x/job.json").text()).toBe("{}");
  expect(serve(root, "/jobs").status).toBe(301);
  expect(serve(root, "/missing").status).toBe(404);
  expect(serve(root, "/../../etc/passwd").status).not.toBe(200);
  expect(serve(root, "/%2e%2e/%2e%2e/etc/passwd").status).not.toBe(200);
});
