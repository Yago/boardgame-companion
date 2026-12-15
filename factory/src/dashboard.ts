// Serve dashboard.html, the jobs as JSON, and the jobs' files.
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs"
import { join, normalize, sep } from "node:path"
import { REPO } from "./common.ts"

const MARKED = Bun.resolveSync("marked", import.meta.dir)

/** Every .md file under dir, as paths relative to it. */
function markdownFiles(dir: string, prefix = ""): string[] {
  return readdirSync(dir)
    .sort()
    .flatMap((name) => {
      const path = join(dir, name)
      if (statSync(path).isDirectory())
        return markdownFiles(path, `${prefix}${name}/`)
      return name.endsWith(".md") ? [prefix + name] : []
    })
}

const firstLine = (path: string) =>
  readFileSync(path, "utf8").split("\n")[0]!.trim()

/**
 * Each job's job.json, plus `files`: the first line of every .md file in its
 * folder. First lines carry the verdicts, so the board needs nothing else.
 */
export function jobs(root: string) {
  const dir = join(root, "jobs")
  if (!existsSync(dir)) return []
  return readdirSync(dir)
    .filter((id) => existsSync(join(dir, id, "job.json")))
    .sort()
    .map((id) => {
      const d = join(dir, id)
      const files = Object.fromEntries(
        markdownFiles(d).map((f) => [f, firstLine(join(d, f))])
      )
      return { ...JSON.parse(readFileSync(join(d, "job.json"), "utf8")), files }
    })
}

/** Answer one request: the API, marked, or a file under root, never outside it. */
export function serve(root: string, pathname: string): Response {
  const headers = { "cache-control": "no-store" }
  if (pathname === "/api/jobs") return Response.json(jobs(root), { headers })
  if (pathname === "/vendor/marked.js")
    return new Response(Bun.file(MARKED), { headers })
  const rel = normalize(decodeURIComponent(pathname)).replace(/^[/\\]+/, "")
  const path = join(root, rel)
  if (!path.startsWith(root + sep))
    return new Response("Forbidden", { status: 403 })
  if (!existsSync(path) || statSync(path).isDirectory())
    return new Response("Not found", { status: 404 })
  return new Response(Bun.file(path), { headers })
}

export function cli(argv: string[]) {
  const port = Number(argv[0] ?? 8000)
  const root = join(REPO, "factory")
  const server = Bun.serve({
    hostname: "127.0.0.1",
    port,
    fetch: (req) => serve(root, new URL(req.url).pathname),
  })
  console.log(`Dashboard: http://localhost:${server.port}/dashboard.html`)
}
