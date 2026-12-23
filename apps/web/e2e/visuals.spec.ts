import { expect, test, type Locator, type Page } from "@playwright/test"

// The Fiches of `fixtures/`, built and served apart (see `visuals.config.ts`).
test.use({
  baseURL: `http://localhost:${process.env.E2E_VISUALS_PORT}`,
  viewport: { width: 390, height: 844 },
})

const referencePath = "/7-wonders-duel/reference"
const ratios = { square: 1, tall: 210 / 370, wide: 915 / 411 }

/** The size of an image, once loaded, and of the text around it. */
async function measure(image: Locator) {
  await image.scrollIntoViewIfNeeded()
  await expect
    .poll(() => image.evaluate((image: HTMLImageElement) => image.naturalWidth))
    .toBeGreaterThan(0)
  return image.evaluate((image: HTMLImageElement) => {
    const { width, height } = image.getBoundingClientRect()
    const text = image.closest("p")
    const fontSize = text ? parseFloat(getComputedStyle(text).fontSize) : 0
    return { width, height, fontSize }
  })
}

/** The width over height of `size` is `ratio`, within 2%. */
function expectRatio(size: { width: number; height: number }, ratio: number) {
  expect(Math.abs(size.width / size.height / ratio - 1)).toBeLessThan(0.02)
}

async function expectNoSideScroll(page: Page) {
  const { scrollWidth, clientWidth } = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    clientWidth: document.documentElement.clientWidth,
  }))
  expect(scrollWidth).toBe(clientWidth)
}

test("un visuel carré fait 48 px dans la Référence", async ({ page }) => {
  await page.goto(referencePath)
  const size = await measure(page.locator("#square img").first())
  expect(size).toMatchObject({ width: 48, height: 48 })
})

for (const [id, ratio] of [
  ["tall-base", ratios.tall],
  ["wide", ratios.wide],
] as const)
  test(`le visuel de « ${id} » garde ses proportions dans la Référence`, async ({
    page,
  }) => {
    await page.goto(referencePath)
    const size = await measure(page.locator(`#${id} img`).first())
    expectRatio(size, ratio)
    expect(Math.max(size.width, size.height)).toBeGreaterThanOrEqual(120)
    expect(size.height).toBeLessThanOrEqual(320)
    await expectNoSideScroll(page)
  })

for (const [place, path, text] of [
  ["une Fiche", referencePath, "#wide p"],
  ["une Section", "/7-wonders-duel/rules/overview", "#visuals p"],
] as const)
  test(`un <Symbol> a la hauteur du texte dans ${place}`, async ({ page }) => {
    await page.goto(path)
    const images = page.locator(`${text} img`)
    await expect(images).toHaveCount(3)
    for (const [index, ratio] of Object.values(ratios).entries()) {
      const size = await measure(images.nth(index))
      expect(size.fontSize).toBeGreaterThan(0)
      expect(Math.abs(size.height - size.fontSize)).toBeLessThan(0.1)
      expectRatio(size, ratio)
    }
    await expectNoSideScroll(page)
  })

test("un tableau trop large défile dans son cadre, pas la page", async ({
  page,
}) => {
  await page.goto("/7-wonders-duel/rules/overview")
  const frame = page.getByRole("group", { name: /^Tableau/ })
  await expect(frame.getByRole("table")).toBeVisible()
  await expect(frame.getByRole("columnheader")).toHaveCount(4)
  expect(
    await frame.evaluate(
      ({ scrollWidth, clientWidth }) => scrollWidth > clientWidth
    )
  ).toBe(true)
  await expectNoSideScroll(page)

  const lastColumn = frame.getByRole("columnheader", { name: "Quatrième" })
  await expect(lastColumn).not.toBeInViewport()
  const more = page.locator('[data-slot="table-more"]')
  await expect(more).toBeVisible()
  await page.locator("#visuals a").last().focus()
  await page.keyboard.press("Tab")
  await expect(frame).toBeFocused()
  await expect(async () => {
    await page.keyboard.press("ArrowRight")
    // Not 1: the scroll position is rounded to a pixel.
    await expect(lastColumn).toBeInViewport({ ratio: 0.99, timeout: 200 })
  }).toPass()
  await expect(more).toHaveCount(0)
  await expectNoSideScroll(page)
})

test("l'ancre amène la Fiche à l'écran sous de grands visuels", async ({
  page,
}) => {
  await page.goto(`${referencePath}#tall-base`)
  await measure(page.locator("#wide img").first())
  await page.goto("about:blank")
  await page.goto(`${referencePath}#tall-base`)
  await expect(
    page.locator("#tall-base").getByRole("heading", { level: 3 })
  ).toBeInViewport()
})
