// Serve factory/ for dashboard.html, with HTML indexes for directories like
// `python -m http.server`, which the dashboard reads to find jobs and files.
import { existsSync, readdirSync, statSync } from "node:fs"
import { join, normalize, sep } from "node:path"
import { REPO } from "./common.ts"

const escape = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;")

/** Answer one request for a file or directory under root, never outside it. */
export function serve(root: string, pathname: string): Response {
  const rel = normalize(decodeURIComponent(pathname)).replace(/^[/\\]+/, "")
  const path = join(root, rel)
  if (path !== root && !path.startsWith(root + sep))
    return new Response("Forbidden", { status: 403 })
  if (!existsSync(path)) return new Response("Not found", { status: 404 })
  if (statSync(path).isDirectory()) {
    if (!pathname.endsWith("/")) return Response.redirect(pathname + "/", 301)
    const links = readdirSync(path)
      .sort()
      .map((name) => {
        const href =
          encodeURIComponent(name) +
          (statSync(join(path, name)).isDirectory() ? "/" : "")
        return `<li><a href="${href}">${escape(name)}</a></li>`
      })
    return new Response(
      `<!DOCTYPE html><html><body><ul>\n${links.join("\n")}\n</ul></body></html>\n`,
      {
        headers: {
          "content-type": "text/html; charset=utf-8",
          "cache-control": "no-store",
        },
      }
    )
  }
  return new Response(Bun.file(path), {
    headers: { "cache-control": "no-store" },
  })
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
