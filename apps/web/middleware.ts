import { handleAccess } from "./server/access.ts"

// Vercel Routing Middleware: runs before every file and rewrite (ADR 0015).
// No matcher: every URL, assets and service worker included, goes through it.
export default function middleware(request: Request) {
  return handleAccess(request, process.env.APP_PASSWORD)
}
