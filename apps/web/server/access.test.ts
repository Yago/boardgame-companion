import { afterEach, describe, expect, it, vi } from "vitest"

import middleware from "../middleware.ts"
import { ACCESS_MAX_AGE, createAccessToken, safeEqual } from "./access.ts"

const ORIGIN = "https://companion.example"

function get(path: string, cookie?: string) {
  return new Request(`${ORIGIN}${path}`, {
    headers: cookie ? { cookie } : {},
  })
}

function postLogin(body: string) {
  return new Request(`${ORIGIN}/login`, {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body,
  })
}

async function cookieFrom(response: Response | undefined) {
  const header = response?.headers.get("set-cookie") ?? ""
  return header.split(";")[0]
}

async function logIn() {
  const response = await middleware(postLogin("password=secret&next=%2F"))
  return cookieFrom(response)
}

afterEach(() => {
  vi.unstubAllEnvs()
  vi.useRealTimers()
})

describe("closed by default", () => {
  it.each([undefined, ""])(
    "refuses everything when APP_PASSWORD is %j",
    async (value) => {
      vi.stubEnv("APP_PASSWORD", value)
      const requests = [
        get("/"),
        get("/assets/index-abc.js"),
        get("/login"),
        postLogin("password=&next=%2F"),
        postLogin("password=secret&next=%2F"),
      ]
      for (const request of requests) {
        const response = await middleware(request)
        expect(response?.status).toBe(503)
        expect(response?.headers.get("set-cookie")).toBeNull()
        expect(await response?.text()).toContain("Accès fermé")
      }
    }
  )
})

describe("without a cookie", () => {
  it.each([
    "/",
    "/games/7-wonders-duel",
    "/assets/index-abc.js",
    "/pwa-192x192.png",
    "/manifest.webmanifest",
    "/sw.js",
  ])("redirects GET %s to the login page", async (path) => {
    vi.stubEnv("APP_PASSWORD", "secret")
    const response = await middleware(get(path))
    expect(response?.status).toBe(302)
    expect(response?.headers.get("location")).toBe(
      `/login?next=${encodeURIComponent(path)}`
    )
    expect(response?.headers.get("cache-control")).toContain("no-store")
  })

  it("keeps the query string in next", async () => {
    vi.stubEnv("APP_PASSWORD", "secret")
    const response = await middleware(get("/games?q=1"))
    expect(response?.headers.get("location")).toBe(
      "/login?next=%2Fgames%3Fq%3D1"
    )
  })
})

describe("login page", () => {
  it("renders a standalone French form", async () => {
    vi.stubEnv("APP_PASSWORD", "secret")
    const response = await middleware(get("/login?next=%2Fgames"))
    expect(response?.status).toBe(200)
    expect(response?.headers.get("content-type")).toBe(
      "text/html; charset=utf-8"
    )
    expect(response?.headers.get("cache-control")).toContain("no-store")
    const body = (await response?.text()) ?? ""
    expect(body).toContain('<form method="post" action="/login">')
    expect(body).toMatch(/<input[^>]*name="password"[^>]*type="password"/)
    expect(body).toContain('<input type="hidden" name="next" value="/games">')
    expect(body).toContain("Entrer")
    expect(body).toContain('<meta name="viewport"')
    expect(body).not.toContain("<script")
    expect(body).not.toContain('<link rel="stylesheet"')
  })

  it("escapes next", async () => {
    vi.stubEnv("APP_PASSWORD", "secret")
    const next = encodeURIComponent('/"><script>alert(1)</script>')
    const body =
      (await (await middleware(get(`/login?next=${next}`)))?.text()) ?? ""
    expect(body).not.toContain("<script")
    expect(body).toContain("&quot;&gt;&lt;script&gt;")
  })
})

describe("form submission", () => {
  it.each([
    "password=faux&next=%2Fgames",
    "password=&next=%2Fgames",
    "next=%2Fgames",
  ])("rejects %s", async (form) => {
    vi.stubEnv("APP_PASSWORD", "secret")
    const response = await middleware(postLogin(form))
    expect(response?.status).toBe(401)
    expect(response?.headers.get("set-cookie")).toBeNull()
    const body = (await response?.text()) ?? ""
    expect(body).toContain("Mot de passe incorrect.")
    expect(body).toContain('<input type="hidden" name="next" value="/games">')
  })

  it("sets the access cookie and redirects to next", async () => {
    vi.stubEnv("APP_PASSWORD", "secret")
    const response = await middleware(
      postLogin("password=secret&next=%2Fgames%3Fq%3D1")
    )
    expect(response?.status).toBe(303)
    expect(response?.headers.get("location")).toBe("/games?q=1")
    const setCookie = response?.headers.get("set-cookie") ?? ""
    for (const part of [
      "bgc_access=",
      "HttpOnly",
      "Secure",
      "SameSite=Lax",
      "Path=/",
      "Max-Age=31536000",
    ]) {
      expect(setCookie).toContain(part)
    }

    const cookie = await cookieFrom(response)
    expect(
      await middleware(get("/assets/index-abc.js", cookie))
    ).toBeUndefined()
    expect(await middleware(get("/", `theme=dark; ${cookie}`))).toBeUndefined()
  })

  it.each([
    "https://evil.example",
    "//evil.example",
    "/\\evil.example",
    "javascript:alert(1)",
    "/login",
    "/login?next=%2F",
    "/games\nSet-Cookie: x",
    "/é",
  ])("sends next=%j back to /", async (next) => {
    vi.stubEnv("APP_PASSWORD", "secret")
    const response = await middleware(
      postLogin(`password=secret&next=${encodeURIComponent(next)}`)
    )
    expect(response?.status).toBe(303)
    expect(response?.headers.get("location")).toBe("/")
  })

  it("sends a missing next back to /", async () => {
    vi.stubEnv("APP_PASSWORD", "secret")
    const response = await middleware(postLogin("password=secret"))
    expect(response?.status).toBe(303)
    expect(response?.headers.get("location")).toBe("/")
  })
})

describe("refused cookies", () => {
  async function expectRefused(cookie: string) {
    const response = await middleware(get("/games", cookie))
    expect(response?.status).toBe(302)
    expect(response?.headers.get("location")).toMatch(/^\/login\?next=/)
  }

  it("refuses a tampered signature or expiry", async () => {
    vi.stubEnv("APP_PASSWORD", "secret")
    const cookie = await logIn()
    const flip = (c: string) => (c === "A" ? "B" : "A")
    const signatureTampered = cookie.slice(0, -1) + flip(cookie.at(-1)!)
    const at = cookie.indexOf("=") + 1
    const expiryTampered =
      cookie.slice(0, at) +
      (cookie[at] === "9" ? "8" : "9") +
      cookie.slice(at + 1)
    await expectRefused(signatureTampered)
    await expectRefused(expiryTampered)
  })

  it("refuses an expired cookie", async () => {
    vi.stubEnv("APP_PASSWORD", "secret")
    const cookie = await logIn()
    vi.useFakeTimers()
    vi.setSystemTime(Date.now() + (ACCESS_MAX_AGE + 1) * 1000)
    await expectRefused(cookie)
  })

  it("refuses a cookie signed with a previous password", async () => {
    const token = await createAccessToken("ancien")
    vi.stubEnv("APP_PASSWORD", "secret")
    await expectRefused(`bgc_access=${token}`)
  })

  it.each([
    "bgc_access=",
    "bgc_access=abc",
    "bgc_access=123.",
    "bgc_access=.sig",
    "other=1",
  ])("refuses the malformed cookie %j", async (cookie) => {
    vi.stubEnv("APP_PASSWORD", "secret")
    await expectRefused(cookie)
  })
})

describe("safeEqual", () => {
  it("compares strings", async () => {
    expect(await safeEqual("secret", "secret")).toBe(true)
    expect(await safeEqual("secret", "secreT")).toBe(false)
    expect(await safeEqual("secret", "secret-longer")).toBe(false)
  })
})
