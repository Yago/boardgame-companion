import { expect, test, type Page } from "@playwright/test"

import { games } from "../src/games"

const game = games[0]!
const rulesPath = `/${game.slug}/rules/${game.sections[0]?.id}`

const html = (page: Page) => page.locator("html")
const themeColor = (page: Page) => page.locator('meta[name="theme-color"]')
const choice = (page: Page, name: string) =>
  page.getByRole("group", { name: "Thème" }).getByRole("button", { name })

test("le réglage Thème est sur l'accueil et pas dans un Jeu", async ({
  page,
}) => {
  await page.goto("/")
  const group = page.getByRole("group", { name: "Thème" })
  await expect(group).toBeVisible()
  for (const name of ["Clair", "Sombre", "Système"]) {
    await expect(group.getByRole("button", { name })).toBeVisible()
  }

  await page.goto(rulesPath)
  await expect(
    page.getByRole("heading", { level: 1, name: game.name })
  ).toBeVisible()
  await expect(page.getByRole("group", { name: "Thème" })).toHaveCount(0)
})

test("Système est le choix par défaut et suit l'appareil en direct", async ({
  page,
}) => {
  await page.emulateMedia({ colorScheme: "dark" })
  await page.goto("/")
  await expect(html(page)).toHaveClass(/\bdark\b/)
  await expect(choice(page, "Système")).toHaveAttribute("aria-pressed", "true")
  await expect(choice(page, "Clair")).toHaveAttribute("aria-pressed", "false")
  await expect(themeColor(page)).toHaveAttribute("content", "#1a110b")

  await page.emulateMedia({ colorScheme: "light" })
  await expect(html(page)).not.toHaveClass(/\bdark\b/)
  await expect(themeColor(page)).toHaveAttribute("content", "#f2650f")

  // Still followed away from the accueil, where the réglage isn't mounted.
  await page.getByRole("link", { name: game.name }).click()
  await page.emulateMedia({ colorScheme: "dark" })
  await expect(html(page)).toHaveClass(/\bdark\b/)
  await expect(themeColor(page)).toHaveAttribute("content", "#1a110b")
})

test("Sombre et Clair s'imposent au système", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light" })
  await page.goto("/")
  await choice(page, "Sombre").click()
  await expect(html(page)).toHaveClass(/\bdark\b/)
  await expect(choice(page, "Sombre")).toHaveAttribute("aria-pressed", "true")
  await expect(choice(page, "Système")).toHaveAttribute("aria-pressed", "false")
  await expect(themeColor(page)).toHaveAttribute("content", "#1a110b")

  await page.emulateMedia({ colorScheme: "dark" })
  await choice(page, "Clair").click()
  await expect(html(page)).not.toHaveClass(/\bdark\b/)
  await expect(choice(page, "Clair")).toHaveAttribute("aria-pressed", "true")
  await expect(themeColor(page)).toHaveAttribute("content", "#f2650f")

  await page.emulateMedia({ colorScheme: "light" })
  await page.emulateMedia({ colorScheme: "dark" })
  await expect(html(page)).not.toHaveClass(/\bdark\b/)
  await expect(themeColor(page)).toHaveAttribute("content", "#f2650f")
})

test("le choix persiste au rechargement et d'un écran à l'autre", async ({
  page,
}) => {
  await page.emulateMedia({ colorScheme: "light" })
  await page.goto("/")
  await choice(page, "Sombre").click()

  await page.reload()
  await expect(html(page)).toHaveClass(/\bdark\b/)
  await expect(choice(page, "Sombre")).toHaveAttribute("aria-pressed", "true")

  await page.goto(rulesPath)
  await expect(html(page)).toHaveClass(/\bdark\b/)
  await expect(themeColor(page)).toHaveAttribute("content", "#1a110b")

  await page.getByRole("link", { name: "Retour à Mes jeux" }).click()
  await expect(choice(page, "Sombre")).toHaveAttribute("aria-pressed", "true")
})

test("la classe dark est posée avant l'exécution du bundle", async ({
  page,
}) => {
  await page.emulateMedia({ colorScheme: "light" })
  await page.goto("/")
  await choice(page, "Sombre").click()

  // Snapshot <html> as soon as the parser reaches #root: the head is parsed,
  // and the module bundle, deferred, hasn't run yet.
  await page.addInitScript(() => {
    new MutationObserver((_, observer) => {
      if (!document.getElementById("root")) return
      observer.disconnect()
      Object.assign(window, {
        beforeBundle: {
          dark: document.documentElement.classList.contains("dark"),
          rendered: document.getElementById("root")?.childElementCount,
          themeColor: document
            .querySelector('meta[name="theme-color"]')
            ?.getAttribute("content"),
        },
      })
    }).observe(document, { childList: true, subtree: true })
  })
  await page.reload()
  const beforeBundle = await page.evaluate(
    () => (window as unknown as { beforeBundle?: unknown }).beforeBundle
  )
  expect(beforeBundle).toEqual({
    dark: true,
    rendered: 0,
    themeColor: "#1a110b",
  })
})
