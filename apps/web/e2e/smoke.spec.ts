import { readFileSync } from "node:fs"
import { join } from "node:path"
import { expect, test } from "@playwright/test"
import type { Game, ReferenceEntry } from "@workspace/game-kit"
import { parse } from "yaml"

import { games } from "../src/games"

/** The Fiches of a category, read from its YAML: the app bundles them. */
function readEntries(game: Game, category: string): ReferenceEntry[] {
  const file = join(
    import.meta.dirname,
    "../../../games",
    game.slug,
    "reference",
    `${category}.yaml`
  )
  return parse(readFileSync(file, "utf8")) as ReferenceEntry[]
}

// Generic over the registry: every Game added is covered without a new test.
for (const game of games) {
  const firstSection = game.sections[0]
  const rulesPath = `/${game.slug}/rules/${firstSection?.id}`

  test.describe(game.name, () => {
    test("l'accueil liste le Jeu et le filtre par nom", async ({ page }) => {
      await page.goto("/")
      await expect(
        page.getByRole("heading", { level: 1, name: "Mes jeux" })
      ).toBeVisible()
      const row = page.getByRole("link", { name: game.name })
      await expect(row).toContainText("joueurs")

      const filter = page.getByLabel("Filtrer les jeux")
      await filter.fill(game.name.toLowerCase())
      await expect(row).toBeVisible()

      await filter.fill("zzz")
      await expect(page.getByText("Aucun jeu ne correspond")).toBeVisible()
      await expect(page.getByRole("link", { name: game.name })).toHaveCount(0)
    })

    test("la page d'accueil mène à sa première Section", async ({ page }) => {
      await page.goto("/")
      await page.getByRole("link", { name: game.name }).click()
      await expect(page).toHaveURL(new RegExp(`${rulesPath}$`))
      await expect(
        page.getByRole("heading", { level: 1, name: game.name })
      ).toBeVisible()
      await expect(
        page
          .getByRole("navigation", { name: "Sections" })
          .getByRole("link", { name: firstSection?.name })
      ).toHaveAttribute("aria-current", "page")
      await expect(page.locator("main section[id]").first()).toBeVisible()
    })

    test("le lien de retour ramène à Mes jeux", async ({ page }) => {
      await page.goto(rulesPath)
      await page.getByRole("link", { name: "Retour à Mes jeux" }).click()
      await expect(page).toHaveURL(/\/$/)
      await expect(
        page.getByRole("heading", { level: 1, name: "Mes jeux" })
      ).toBeVisible()
    })

    test("la barre d'onglets mène à chaque onglet", async ({ page }) => {
      await page.goto(rulesPath)
      const tabs = page.getByRole("navigation", { name: "Onglets" })
      const steps = [
        ["Référence", `/${game.slug}/reference`],
        ["Outils", `/${game.slug}/tools`],
        ["Vidéo", `/${game.slug}/video`],
        ["Règles", rulesPath],
      ] as const
      for (const [name, path] of steps) {
        const tab = tabs.getByRole("link", { name })
        await tab.click()
        await expect(page).toHaveURL(new RegExp(`${path}$`))
        await expect(tab).toHaveAttribute("aria-current", "page")
      }
    })

    test("le niveau suit d'un onglet et d'une Section à l'autre", async ({
      page,
    }) => {
      await page.goto(`${rulesPath}?level=full`)
      const tabs = page.getByRole("navigation", { name: "Onglets" })
      const level = page.getByRole("group", { name: "Niveau de lecture" })

      await tabs.getByRole("link", { name: "Référence" }).click()
      await expect(page).toHaveURL(/\/reference\?level=full$/)
      await expect(
        level.getByRole("link", { name: "Règles complètes" })
      ).toHaveAttribute("aria-current", "true")

      await tabs.getByRole("link", { name: "Règles" }).click()
      await expect(page).toHaveURL(new RegExp(`${rulesPath}\\?level=full$`))

      await page
        .getByRole("navigation", { name: "Sections" })
        .getByRole("link", { name: firstSection?.name })
        .click()
      await expect(page).toHaveURL(new RegExp(`${rulesPath}\\?level=full$`))
    })

    test("les onglets sans contenu affichent leur état vide", async ({
      page,
    }) => {
      await page.goto(`/${game.slug}/tools`)
      await expect(
        page.getByText("Les Outils de ce jeu arrivent bientôt.")
      ).toBeVisible()

      await page.goto(`/${game.slug}/video`)
      await expect(
        page.getByText("La Vidéo de règles de ce jeu arrive bientôt.")
      ).toBeVisible()

      if (game.reference.length === 0) {
        await page.goto(`/${game.slug}/reference`)
        await expect(
          page.getByText("Les Fiches de ce jeu arrivent bientôt.")
        ).toBeVisible()
        await expect(
          page.getByRole("group", { name: "Niveau de lecture" })
        ).toBeVisible()
      }
    })

    if (game.reference.length > 0) {
      const categories = game.reference.map((category) => ({
        category,
        // Without an Expansion, only the base Fiches show.
        entries: readEntries(game, category.id).filter(
          (entry) => entry.expansion === undefined
        ),
      }))
      const entries = categories.flatMap(({ entries }) => entries)

      test("la Référence affiche ses Fiches dans les deux niveaux", async ({
        page,
      }) => {
        await page.goto(`/${game.slug}/reference`)
        await expect(
          page.getByRole("group", { name: "Niveau de lecture" })
        ).toBeVisible()
        for (const { category } of categories)
          await expect(
            page.getByRole("heading", { level: 2, name: category.name })
          ).toBeVisible()
        for (const entry of entries)
          await expect(
            page.locator(`[id="${entry.id}"]`).getByRole("heading", {
              level: 3,
              name: entry.name,
            })
          ).toBeAttached()

        const [first] = entries
        const card = page.locator(`[id="${first?.id}"]`)
        const summary = await card.innerText()
        await page
          .getByRole("group", { name: "Niveau de lecture" })
          .getByRole("link", { name: "Règles complètes" })
          .click()
        await expect(page).toHaveURL(/level=full/)
        await expect(card).not.toHaveText(summary)
      })

      test.describe("sur un petit écran", () => {
        test.use({ viewport: { width: 390, height: 844 } })

        test("l'ancre d'une Fiche l'amène à l'écran", async ({ page }) => {
          const last = entries.at(-1)
          await page.goto(`/${game.slug}/reference#${last?.id}`)
          await expect(page.locator(`[id="${last?.id}"]`)).toBeInViewport()
        })
      })
    }

    const [expansion] = game.expansions
    if (expansion) {
      test("la Partie garde son Extension au rechargement et à « Nouvelle partie »", async ({
        page,
      }) => {
        await page.goto(rulesPath)
        const badges = page.getByRole("list", { name: "Extensions actives" })
        await expect(badges).toHaveCount(0)

        await page.getByRole("button", { name: "Partie" }).click()
        const dialog = page.getByRole("dialog", { name: "Partie" })
        const toggle = dialog.getByRole("switch", { name: expansion.name })
        await expect(toggle).not.toBeChecked()
        await toggle.click()
        await expect(toggle).toBeChecked()
        await expect(badges.getByText(expansion.name)).toBeVisible()

        await page.reload()
        await expect(badges.getByText(expansion.name)).toBeVisible()

        await page.getByRole("button", { name: "Partie" }).click()
        await dialog.getByRole("button", { name: "Nouvelle partie" }).click()
        await expect(toggle).toBeChecked()
        await expect(badges.getByText(expansion.name)).toBeVisible()
      })
    }

    for (const section of game.sections) {
      test(`la Section « ${section.name} » affiche ses Blocs dans les deux niveaux`, async ({
        page,
      }) => {
        await page.goto(`/${game.slug}/rules/${section.id}`)
        await expect(
          page.getByRole("heading", { level: 1, name: game.name })
        ).toBeVisible()

        const level = page.getByRole("group", { name: "Niveau de lecture" })
        const summaryLink = level.getByRole("link", { name: "Synthèse" })
        const fullLink = level.getByRole("link", { name: "Règles complètes" })
        await expect(summaryLink).toHaveAttribute("aria-current", "true")

        const blocks = page.locator("main section[id]")
        await expect(blocks.first()).toBeVisible()
        const summary = await blocks.first().innerText()

        await fullLink.click()
        await expect(page).toHaveURL(/level=full/)
        await expect(fullLink).toHaveAttribute("aria-current", "true")
        await expect(blocks.first()).not.toHaveText(summary)

        await summaryLink.click()
        await expect(page).not.toHaveURL(/level=/)
        await expect(summaryLink).toHaveAttribute("aria-current", "true")
      })
    }
  })
}

test("l'app est installable : manifeste et service worker", async ({
  page,
}) => {
  await page.goto("/")
  const manifest = await page.request.get("/manifest.webmanifest")
  expect(manifest.ok()).toBe(true)
  expect(await manifest.json()).toMatchObject({ name: "Boardgame Companion" })
  const registered = await page.evaluate(async () => {
    const registration = await navigator.serviceWorker.ready
    return registration.active !== null
  })
  expect(registered).toBe(true)
})
