import { expect, test, type Page } from "@playwright/test"

const turnPath = "/7-wonders-duel/rules/turn"

const activation = (page: Page) =>
  page.locator("main section#pantheon-activation")

/** Turns on an Expansion from the « Partie » dialog, then closes it. */
async function activate(page: Page, name: string) {
  await page.getByRole("button", { name: "Partie" }).click()
  const dialog = page.getByRole("dialog", { name: "Partie" })
  const toggle = dialog.getByRole("switch", { name })
  await toggle.click()
  await expect(toggle).toBeChecked()
  await page.keyboard.press("Escape")
  await expect(dialog).toHaveCount(0)
}

test("sans Partie, les Blocs Pantheon sont masqués", async ({ page }) => {
  await page.goto(turnPath)
  await expect(page.locator("main section#player-turn")).toBeVisible()
  await expect(activation(page)).toHaveCount(0)
})

test("avec Pantheon, ses Blocs apparaissent avec leur badge", async ({
  page,
}) => {
  await page.goto(turnPath)
  await activate(page, "Pantheon")
  await expect(activation(page)).toBeVisible()
  await expect(
    activation(page).getByText("Pantheon", { exact: true })
  ).toBeVisible()
})

test("avec Agora seule, les Blocs Pantheon restent masqués", async ({
  page,
}) => {
  await page.goto(turnPath)
  await activate(page, "Agora")
  await expect(page.locator("main section#player-turn")).toBeVisible()
  await expect(activation(page)).toHaveCount(0)
})

test("avec Pantheon, les visuels de base qu'il contredit sont masqués", async ({
  page,
}) => {
  await page.goto("/7-wonders-duel/rules/setup")
  const ageDecks = page.locator("main section#age-decks img")
  const boardSetup = page.locator("main section#board img")
  await expect(ageDecks).toHaveCount(1)
  await activate(page, "Pantheon")
  await expect(ageDecks).toHaveCount(0)
  await expect(page.locator("main section#age-decks")).toBeVisible()
  await expect(boardSetup).toHaveCount(1)

  await page.goto(turnPath)
  await expect(page.locator("main section#age-structure")).toBeVisible()
  await expect(page.locator("main section#age-structure img")).toHaveCount(0)
})
