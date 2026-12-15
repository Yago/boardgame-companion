import { expect, test } from "@playwright/test"

import { games } from "../src/games"

// Generic over the registry: every Game added is covered without a new test.
for (const game of games) {
  test.describe(game.name, () => {
    test("la page d'accueil mène à sa première Section", async ({ page }) => {
      await page.goto("/")
      await page.getByRole("link", { name: game.name }).click()
      await expect(page).toHaveURL(
        new RegExp(`/${game.slug}/rules/${game.sections[0]?.id}$`)
      )
    })

    for (const section of game.sections) {
      test(`la Section « ${section.name} » affiche ses Blocs dans les deux niveaux`, async ({
        page,
      }) => {
        await page.goto(`/${game.slug}/rules/${section.id}`)
        await expect(
          page.getByRole("heading", { level: 1, name: section.name })
        ).toBeVisible()

        const blocks = page.locator("main section[id]")
        await expect(blocks.first()).toBeVisible()
        const summary = await blocks.first().innerText()

        await page
          .getByRole("link", { name: "Voir les Règles complètes" })
          .click()
        await expect(page).toHaveURL(/level=full/)
        await expect(blocks.first()).toBeVisible()
        expect(await blocks.first().innerText()).not.toBe(summary)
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
