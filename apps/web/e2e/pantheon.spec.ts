import { readFileSync } from "node:fs"
import { join } from "node:path"
import { expect, test, type Page } from "@playwright/test"
import { game } from "@games/7-wonders-duel"
import type { ReferenceEntry } from "@workspace/game-kit"
import { parse } from "yaml"

const turnPath = "/7-wonders-duel/rules/turn"
const referencePath = "/7-wonders-duel/reference"

/** The Pantheon Fiches of each category that has some, read from its YAML. */
const pantheonCategories = game.reference
  .map(({ id, name }) => {
    const file = join(
      import.meta.dirname,
      "../../../games/7-wonders-duel/reference",
      `${id}.yaml`
    )
    const entries = parse(readFileSync(file, "utf8")) as ReferenceEntry[]
    return {
      name,
      entries: entries.filter(({ expansion }) => expansion === "pantheon"),
    }
  })
  .filter(({ entries }) => entries.length > 0)
const pantheonEntries = pantheonCategories.flatMap(({ entries }) => entries)

/** The Reference shows its base Fiches, and none of Pantheon. */
async function expectNoPantheonEntry(page: Page) {
  await expect(page.locator("main article#clay")).toBeVisible()
  await expect(
    page.getByRole("heading", { level: 2, name: "Divinités et Porte" })
  ).toHaveCount(0)
  for (const { id } of pantheonEntries)
    await expect(page.locator(`article[id="${id}"]`)).toHaveCount(0)
}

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

test("sans Pantheon, ses Fiches sont absentes de la Référence", async ({
  page,
}) => {
  expect(pantheonEntries).toHaveLength(21)
  await page.goto(referencePath)
  await expectNoPantheonEntry(page)
  await activate(page, "Agora")
  await expectNoPantheonEntry(page)
})

test("avec Pantheon, ses Fiches apparaissent avec leur badge", async ({
  page,
}) => {
  await page.goto(referencePath)
  await activate(page, "Pantheon")
  expect(pantheonCategories.map(({ name }) => name)).toEqual([
    "Merveilles",
    "Jetons Progrès",
    "Divinités et Porte",
  ])
  for (const { name, entries } of pantheonCategories) {
    const category = page.getByRole("region", { name, exact: true })
    await expect(category).toBeVisible()
    for (const entry of entries) {
      const card = category.locator(`article[id="${entry.id}"]`)
      await expect(
        card.getByRole("heading", { level: 3, name: entry.name })
      ).toBeVisible()
      await expect(card.getByText("Pantheon", { exact: true })).toBeVisible()
    }
  }
})

test("toucher le Symbole d'une Divinité amène sa Fiche à l'écran", async ({
  page,
}) => {
  await page.goto("/7-wonders-duel/rules/overview?level=full")
  await activate(page, "Pantheon")
  await page
    .locator("main section#divinity-cards")
    .getByRole("link", { name: "Neptune" })
    .click()
  await expect(page).toHaveURL(`${referencePath}?level=full#neptune`)
  await expect(page.locator("article#neptune")).toBeInViewport()
})
