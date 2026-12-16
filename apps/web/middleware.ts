// Vercel Routing Middleware: runs before every file and rewrite (ADR 0015).
// No matcher: every URL, assets and service worker included, goes through it.
// Self-contained on purpose: Vercel compiles this file alone and does not ship
// the files it imports, so a relative import fails at runtime.
// Web APIs only: it runs on Vercel and in Node for the tests.
export const ACCESS_COOKIE = "bgc_access"
export const ACCESS_MAX_AGE = 31536000 // one year, in seconds

const LOGIN_PATH = "/login"
const encoder = new TextEncoder()

function base64url(bytes: Uint8Array): string {
  let binary = ""
  for (const byte of bytes) binary += String.fromCharCode(byte)
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "")
}

async function sha256(value: string): Promise<Uint8Array<ArrayBuffer>> {
  return new Uint8Array(
    await crypto.subtle.digest("SHA-256", encoder.encode(value))
  )
}

/** Compares two strings in constant time: both are hashed first, so neither the first differing character nor the lengths leak. */
export async function safeEqual(a: string, b: string): Promise<boolean> {
  const [hashA, hashB] = await Promise.all([sha256(a), sha256(b)])
  let diff = 0
  for (let i = 0; i < hashA.length; i++) diff |= hashA[i] ^ hashB[i]
  return diff === 0
}

/** The HMAC key comes from APP_PASSWORD: rotating the password voids every cookie. */
async function deriveKey(password: string): Promise<CryptoKey> {
  const material = await sha256(`${ACCESS_COOKIE}:${password}`)
  return crypto.subtle.importKey(
    "raw",
    material,
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  )
}

async function sign(value: string, password: string): Promise<string> {
  const key = await deriveKey(password)
  const signature = await crypto.subtle.sign("HMAC", key, encoder.encode(value))
  return base64url(new Uint8Array(signature))
}

/** Cookie value: `<expiry in seconds>.<HMAC-SHA-256 of the expiry, base64url>`. */
export async function createAccessToken(
  password: string,
  now = Date.now()
): Promise<string> {
  const expires = String(Math.floor(now / 1000) + ACCESS_MAX_AGE)
  return `${expires}.${await sign(expires, password)}`
}

export async function verifyAccessToken(
  token: string,
  password: string,
  now = Date.now()
): Promise<boolean> {
  const match = /^(\d{1,15})\.([A-Za-z0-9_-]+)$/.exec(token)
  if (!match) return false
  const [, expires, signature] = match
  const valid = await safeEqual(signature, await sign(expires, password))
  return valid && Number(expires) * 1000 > now
}

function readCookie(request: Request, name: string): string | undefined {
  const header = request.headers.get("cookie") ?? ""
  for (const part of header.split(";")) {
    const [key, ...rest] = part.trim().split("=")
    if (key === name) return rest.join("=")
  }
  return undefined
}

/** Keeps `next` only when it is a same-site path other than the login page; otherwise `/`. */
export function sanitizeNext(next: string | null | undefined): string {
  if (!next || !next.startsWith("/")) return "/"
  if (next.startsWith("//") || next.startsWith("/\\")) return "/"
  // Control characters, and anything a Location header can't carry raw.
  if (/[^\u0020-\u007e]/.test(next)) return "/"
  const base = "https://app.invalid"
  const url = new URL(next, base)
  if (url.origin !== base) return "/"
  if (url.pathname === LOGIN_PATH || url.pathname.startsWith(`${LOGIN_PATH}/`))
    return "/"
  return next
}

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;")
}

export function renderLoginPage(next: string, error?: string): string {
  const message = error
    ? `<p class="error" role="alert">${escapeHtml(error)}</p>`
    : ""
  return `<!doctype html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<meta name="color-scheme" content="light dark">
<title>Boardgame Companion</title>
<style>
*{box-sizing:border-box}
body{margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;padding:1.5rem;background:#fffbf2;color:#3b2a1e;font-family:system-ui,-apple-system,"Segoe UI",sans-serif}
main{width:100%;max-width:22rem;background:#fff;border-radius:1.25rem;padding:1.75rem 1.5rem;box-shadow:0 1px 3px rgba(59,42,30,.12)}
h1{margin:0 0 .5rem;font-size:1.5rem;font-weight:800}
p{margin:0 0 1.25rem;line-height:1.4}
label{display:block;font-weight:600;margin-bottom:.4rem}
input[type=password]{width:100%;font-size:1rem;padding:.75rem 1rem;border:2px solid #e8dccb;border-radius:999px;background:#fffbf2;color:inherit}
input[type=password]:focus{outline:none;border-color:#f2650f}
button{margin-top:1rem;width:100%;font-size:1rem;font-weight:700;padding:.8rem 1rem;border:0;border-radius:999px;background:#f2650f;color:#fff;cursor:pointer}
.error{color:#b3261e;font-weight:600;margin:0 0 1rem}
@media (prefers-color-scheme:dark){
body{background:#1a110b;color:#f8ecdc}
main{background:#2a1c13;box-shadow:0 4px 16px rgb(0 0 0/.3)}
p{color:#c4a68f}
input[type=password]{background:#1a110b;border-color:#3b2a1e}
.error{color:#ff6467}
}
</style>
</head>
<body>
<main>
<h1>Boardgame Companion</h1>
<p>Cette app est privée. Entrez le mot de passe pour continuer.</p>
${message}<form method="post" action="/login">
<label for="password">Mot de passe</label>
<input id="password" name="password" type="password" autocomplete="current-password" required autofocus>
<input type="hidden" name="next" value="${escapeHtml(next)}">
<button type="submit">Entrer</button>
</form>
</main>
</body>
</html>
`
}

function loginResponse(next: string, status: number, error?: string) {
  return new Response(renderLoginPage(next, error), {
    status,
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "no-store",
    },
  })
}

/**
 * Routes one request. Returns a Response to send, or undefined to let the
 * request through to the app. Closed when `password` is missing or empty.
 */
export async function handleAccess(
  request: Request,
  password: string | undefined,
  now = Date.now()
): Promise<Response | undefined> {
  if (!password) {
    return new Response("Accès fermé : l'app n'est pas configurée.", {
      status: 503,
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Cache-Control": "no-store",
      },
    })
  }

  const url = new URL(request.url)

  if (url.pathname === LOGIN_PATH) {
    if (request.method !== "POST") {
      return loginResponse(url.searchParams.get("next") ?? "", 200)
    }
    const form = new URLSearchParams(await request.text())
    const next = form.get("next") ?? ""
    const submitted = form.get("password") ?? ""
    if (!submitted || !(await safeEqual(submitted, password))) {
      return loginResponse(next, 401, "Mot de passe incorrect.")
    }
    const token = await createAccessToken(password, now)
    return new Response(null, {
      status: 303,
      headers: {
        Location: sanitizeNext(next),
        "Set-Cookie": `${ACCESS_COOKIE}=${token}; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=${ACCESS_MAX_AGE}`,
        "Cache-Control": "no-store",
      },
    })
  }

  const token = readCookie(request, ACCESS_COOKIE)
  if (token && (await verifyAccessToken(token, password, now))) return undefined

  const target = `${LOGIN_PATH}?next=${encodeURIComponent(url.pathname + url.search)}`
  return new Response(null, {
    status: 302,
    headers: { Location: target, "Cache-Control": "no-store" },
  })
}

export default function middleware(request: Request) {
  return handleAccess(request, process.env.APP_PASSWORD)
}
