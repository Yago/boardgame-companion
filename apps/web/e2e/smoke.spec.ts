import { readFileSync } from "node:fs"
import { join } from "node:path"
import { expect, test, type Locator, type Page } from "@playwright/test"
import type { Game, ReferenceEntry, Rulebook } from "@workspace/game-kit"
import { foldTerm, searchDocuments } from "@workspace/game-kit/search"
import { parse } from "yaml"

import { games } from "../src/games"
import {
  formatDuration,
  formatPlayers,
  formatTimestamp,
} from "../src/lib/game-meta"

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

/** The first base Block of the first Section, as the search index has it. */
function firstBlock(game: Game, entries: ReferenceEntry[]) {
  const sectionId = game.sections[0]?.id ?? ""
  const file = join(
    import.meta.dirname,
    "../../../games",
    game.slug,
    "rules",
    `${sectionId}.mdx`
  )
  const source = readFileSync(file, "utf8")
  return searchDocuments([{ sectionId, source }], entries).find(
    (document) =>
      document.kind === "block" &&
      document.expansion === undefined &&
      document.variant === undefined
  )
}

/** The id of the Section that holds a base Block, if it is one. */
function sectionOf(game: Game, blockId: string): string | undefined {
  const dir = join(import.meta.dirname, "../../../games", game.slug, "rules")
  return game.sections.find(({ id: sectionId }) => {
    const source = readFileSync(join(dir, `${sectionId}.mdx`), "utf8")
    return searchDocuments([{ sectionId, source }], []).some(
      (document) =>
        document.kind === "block" &&
        document.blockId === blockId &&
        document.expansion === undefined &&
        document.variant === undefined
    )
  })?.id
}

/** Answers for YouTube, so that no test depends on it. Lists the requests. */
async function stubYouTube(page: Page): Promise<string[]> {
  const requests: string[] = []
  await page.route("https://www.youtube-nocookie.com/**", (route) => {
    requests.push(route.request().url())
    return route.fulfill({
      contentType: "text/html",
      body: "<!doctype html><title>YouTube</title>",
    })
  })
  return requests
}

/** The page doesn't scroll sideways. */
async function expectNoSidewaysScroll(page: Page) {
  const { scrollWidth, clientWidth } = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    clientWidth: document.documentElement.clientWidth,
  }))
  expect(scrollWidth).toBe(clientWidth)
}

/** Waits for the service worker to be active and to control the page. */
async function waitForServiceWorker(page: Page) {
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready
  })
  // The very first load may stay uncontrolled until the worker claims it.
  if (!(await page.evaluate(() => navigator.serviceWorker.controller)))
    await page.reload()
  await expect
    .poll(() => page.evaluate(() => !!navigator.serviceWorker.controller))
    .toBe(true)
}

/** The Game's card (accueil) or header shows its Cover, loaded and decorative. */
async function expectCover(container: Locator) {
  const image = container.locator("img")
  await expect(image).toBeVisible()
  await expect
    .poll(() =>
      image.evaluate(
        (image: HTMLImageElement) => image.complete && image.naturalWidth > 0
      )
    )
    .toBe(true)
  await expect(image).toHaveAttribute("alt", "")
}

/** The header of a Game's screens. */
function gameHeader(page: Page, game: Game): Locator {
  return page.locator("header").filter({
    has: page.getByRole("heading", { level: 1, name: game.name }),
  })
}

/** The Rulebook shows its first page, painted opaque by pdf.js. */
async function expectFirstPage(page: Page, rulebook: Rulebook) {
  await expect(page.getByText(/^Page 1 \/ \d+$/)).toBeVisible()
  const canvas = page.getByRole("img", { name: `${rulebook.name}, page 1` })
  await expect
    .poll(() =>
      canvas.evaluate((canvas: HTMLCanvasElement) => {
        const context = canvas.getContext("2d")
        const { width, height } = canvas
        return context?.getImageData(width / 2, height / 2, 1, 1).data[3]
      })
    )
    .toBe(255)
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

    test("la carte de l'accueil est carrée et montre la Couverture", async ({
      page,
    }) => {
      await page.goto("/")
      const card = page.getByRole("link", { name: game.name })
      await expectCover(card)
      // The exact name: the Game's own name is in it only once.
      await expect(card).toHaveAccessibleName(
        `${game.name} ${formatPlayers(game)} · ${formatDuration(game)}`
      )
      const box = await card.boundingBox()
      expect(box?.width).toBeGreaterThan(0)
      expect(
        Math.abs((box?.width ?? 0) - (box?.height ?? 0))
      ).toBeLessThanOrEqual(1)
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
      await stubYouTube(page)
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

    test("l'en-tête montre la Couverture sur chaque onglet", async ({
      page,
    }) => {
      await stubYouTube(page)
      const header = gameHeader(page, game)
      const image = header.locator("img")
      for (const path of [
        rulesPath,
        `/${game.slug}/reference`,
        `/${game.slug}/tools`,
        `/${game.slug}/video`,
      ]) {
        await page.goto(path)
        await expectCover(header)

        const outer = await header.boundingBox()
        const inner = await image.boundingBox()
        expect(outer?.height).toBeGreaterThan(0)
        for (const side of ["x", "y", "width", "height"] as const)
          expect(
            Math.abs((inner?.[side] ?? 0) - (outer?.[side] ?? 0))
          ).toBeLessThanOrEqual(1)

        // The browser computes the declared value too: "top" is "50% 0%".
        const [actual, expected] = await image.evaluate((image, position) => {
          const reference = document.createElement("img")
          reference.style.objectPosition = position
          document.body.append(reference)
          const values = [image, reference].map(
            (element) => getComputedStyle(element).objectPosition
          )
          reference.remove()
          return values
        }, game.cover.position ?? "50% 50%")
        expect(actual).toBe(expected)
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
      if (game.tools.length === 0) {
        await page.goto(`/${game.slug}/tools`)
        await expect(
          page.getByText("Les Outils de ce jeu arrivent bientôt.")
        ).toBeVisible()
      }

      if (game.videos.length === 0) {
        await stubYouTube(page)
        await page.goto(`/${game.slug}/video`)
        await expect(
          page.getByText("La Vidéo de règles de ce jeu arrive bientôt.")
        ).toBeVisible()
      }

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
      const categories = game.reference
        .map((category) => ({
          category,
          // Without an Expansion, only the base Fiches show.
          entries: readEntries(game, category.id).filter(
            (entry) => entry.expansion === undefined
          ),
        }))
        // A category without any is hidden.
        .filter(({ entries }) => entries.length > 0)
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

    test("chercher mène au Bloc et à la Fiche trouvés", async ({ page }) => {
      const entries = game.reference
        .flatMap((category) => readEntries(game, category.id))
        .filter((entry) => entry.expansion === undefined)
      const block = firstBlock(game, entries)
      expect(block?.kind).toBe("block")
      if (block?.kind !== "block") return

      await page.goto(rulesPath)
      const open = page.getByRole("button", { name: "Rechercher" })
      const dialog = page.getByRole("dialog", { name: "Rechercher" })
      const query = dialog.getByRole("searchbox", {
        name: "Rechercher dans les règles",
      })

      await open.click()
      await expect(query).toBeFocused()
      await page.keyboard.press("Escape")
      await expect(dialog).toBeHidden()

      await open.click()
      await query.fill("zzzz")
      await expect(
        dialog.getByText("Aucun résultat pour « zzzz ».")
      ).toBeVisible()

      const blockPath = `/${game.slug}/rules/${block.sectionId}#${block.blockId}`
      await query.fill(foldTerm(block.title))
      await dialog.locator(`a[href="${blockPath}"]`).click()
      await expect(dialog).toBeHidden()
      await expect(page).toHaveURL(new RegExp(`${blockPath}$`))
      await expect(
        page.locator(`section[id="${block.blockId}"]`)
      ).toBeInViewport()

      const [entry] = entries
      if (!entry) return
      const entryPath = `/${game.slug}/reference#${entry.id}`
      await open.click()
      await query.fill(foldTerm(entry.name))
      await dialog.locator(`a[href="${entryPath}"]`).click()
      await expect(dialog).toBeHidden()
      await expect(page).toHaveURL(new RegExp(`${entryPath}$`))
      await expect(page.locator(`article[id="${entry.id}"]`)).toBeInViewport()
    })

    const tool = game.tools.find(({ requires }) => !requires?.length)
    if (tool) {
      test("utiliser un Outil, recharger, état conservé", async ({ page }) => {
        await page.goto(rulesPath)
        await page
          .getByRole("navigation", { name: "Onglets" })
          .getByRole("link", { name: "Outils" })
          .click()
        const field = page
          .getByRole("region", { name: tool.name, exact: true })
          .getByRole("spinbutton")
          .first()
        await field.fill("7")
        await expect(field).toHaveValue("7")

        await page.reload()
        await expect(field).toHaveValue("7")

        await page.getByRole("button", { name: "Partie" }).click()
        const dialog = page.getByRole("dialog", { name: "Partie" })
        await dialog.getByRole("button", { name: "Nouvelle partie" }).click()
        await page.keyboard.press("Escape")
        await expect(dialog).toHaveCount(0)
        // An empty field counts as 0.
        await expect(field).toHaveValue(/^0?$/)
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

    if (game.rulebooks.length > 0) {
      test("le lien « p. N » d'un Bloc ouvre son Livret à cette page", async ({
        page,
      }) => {
        await page.goto(rulesPath)
        const link = page
          .getByRole("link", { name: /^Livret, page \d+$/ })
          .first()
        const href = (await link.getAttribute("href")) ?? ""
        const [, rulebookId, number] =
          /\/rulebooks\/([^?]+)\?page=(\d+)$/.exec(href) ?? []
        const rulebook = game.rulebooks.find(({ id }) => id === rulebookId)
        expect(rulebook).toBeDefined()
        await expect(link).toHaveText(`p. ${number}`)

        await link.click()
        await expect(page).toHaveURL(
          new RegExp(`/${game.slug}/rulebooks/${rulebookId}\\?page=${number}$`)
        )
        await expect(
          page.getByText(new RegExp(`^Page ${number} / \\d+$`))
        ).toBeVisible()
        await expect(
          page.getByRole("heading", { level: 2, name: rulebook?.name })
        ).toBeVisible()
        await expect(
          page.getByRole("link", {
            name: new URL(rulebook?.source ?? "").hostname,
          })
        ).toHaveAttribute("href", rulebook?.source ?? "")
        await expect(
          page.locator(`time[datetime="${rulebook?.retrieved}"]`)
        ).toBeVisible()
        await expect(page.locator("iframe, embed")).toHaveCount(0)
        // pdf.js paints the page opaque, over the canvas' transparent pixels.
        const canvas = page.getByRole("img", {
          name: `${rulebook?.name}, page ${number}`,
        })
        await expect
          .poll(() =>
            canvas.evaluate((canvas: HTMLCanvasElement) => {
              const context = canvas.getContext("2d")
              const { width, height } = canvas
              return context?.getImageData(width / 2, height / 2, 1, 1).data[3]
            })
          )
          .toBe(255)
        await expectNoSidewaysScroll(page)
      })

      test("la fenêtre Partie liste les Livrets de la Partie", async ({
        page,
      }) => {
        await page.goto(rulesPath)
        await page.getByRole("button", { name: "Partie" }).click()
        const dialog = page.getByRole("dialog", { name: "Partie" })
        const list = dialog.getByRole("region", { name: "Livrets" })
        for (const rulebook of game.rulebooks)
          await expect(
            list.getByRole("link", { name: rulebook.name })
          ).toHaveCount(rulebook.expansion === undefined ? 1 : 0)

        const covered = game.rulebooks.find(({ expansion }) => expansion)
        const expansion = game.expansions.find(
          ({ id }) => id === covered?.expansion
        )
        if (covered && expansion) {
          await dialog.getByRole("switch", { name: expansion.name }).click()
          await list.getByRole("link", { name: covered.name }).click()
          await expect(page).toHaveURL(
            new RegExp(`/${game.slug}/rulebooks/${covered.id}\\?page=1$`)
          )
          await expect(dialog).toHaveCount(0)
          await expect(page.getByText(/^Page 1 \/ \d+$/)).toBeVisible()
        }
      })
    }

    test("recharger hors-ligne affiche la Section et la recherche", async ({
      page,
      context,
    }) => {
      const entries = game.reference
        .flatMap((category) => readEntries(game, category.id))
        .filter((entry) => entry.expansion === undefined)
      const block = firstBlock(game, entries)
      expect(block?.kind).toBe("block")
      if (block?.kind !== "block") return

      await page.goto(rulesPath)
      await waitForServiceWorker(page)
      await context.setOffline(true)
      await page.goto(`/${game.slug}/rules/${game.sections.at(-1)?.id}`)
      await expect(
        page.getByRole("heading", { level: 1, name: game.name })
      ).toBeVisible()
      await expect(page.locator("main section[id]").first()).toBeVisible()

      await page.getByRole("button", { name: "Rechercher" }).click()
      const dialog = page.getByRole("dialog", { name: "Rechercher" })
      await dialog
        .getByRole("searchbox", { name: "Rechercher dans les règles" })
        .fill(foldTerm(block.title))
      await expect(
        dialog.locator(
          `a[href="/${game.slug}/rules/${block.sectionId}#${block.blockId}"]`
        )
      ).toBeVisible()
    })

    test("la Couverture s'affiche hors-ligne sur l'accueil jamais visité", async ({
      page,
      context,
    }) => {
      await page.goto(rulesPath)
      await waitForServiceWorker(page)
      await context.setOffline(true)
      await page.goto("/")
      await expectCover(page.getByRole("link", { name: game.name }))
    })

    test("la Couverture s'affiche hors-ligne dans l'en-tête", async ({
      page,
      context,
    }) => {
      await page.goto("/")
      await waitForServiceWorker(page)
      await context.setOffline(true)
      await page.goto(rulesPath)
      await expectCover(gameHeader(page, game))
    })

    if (game.rulebooks.length > 0) {
      // An Expansion's Rulebook proves the button downloads them all.
      const rulebook =
        game.rulebooks.find(({ expansion }) => expansion) ?? game.rulebooks[0]
      const rulebookPath = `/${game.slug}/rulebooks/${rulebook?.id}?page=1`

      test("le bouton hors-ligne rend un Livret lisible sans réseau", async ({
        page,
        context,
      }) => {
        await page.goto(rulesPath)
        await waitForServiceWorker(page)
        await page.getByRole("button", { name: "Partie" }).click()
        const dialog = page.getByRole("dialog", { name: "Partie" })
        const section = dialog.getByRole("region", { name: "Hors-ligne" })
        await section
          .getByRole("button", { name: "Rendre ce jeu disponible hors-ligne" })
          .click()
        await expect(
          section.getByText("Disponible hors-ligne", { exact: true })
        ).toBeVisible({ timeout: 30_000 })
        const cached = await page.evaluate(async () => {
          const cache = await caches.open("game-media")
          const keys = await cache.keys()
          return keys.filter(({ url }) => url.endsWith(".pdf")).length
        })
        expect(cached).toBe(game.rulebooks.length)

        await page.keyboard.press("Escape")
        await expect(dialog).toBeHidden()
        await page.getByRole("button", { name: "Partie" }).click()
        await expect(
          section.getByText("Disponible hors-ligne", { exact: true })
        ).toBeVisible()

        await context.setOffline(true)
        await page.goto(rulebookPath)
        if (rulebook) await expectFirstPage(page, rulebook)
      })

      test("un Livret ouvert reste lisible hors-ligne", async ({
        page,
        context,
      }) => {
        await page.goto(rulesPath)
        await waitForServiceWorker(page)
        await page.goto(rulebookPath)
        if (rulebook) await expectFirstPage(page, rulebook)
        // The service worker stores the response just after serving it.
        await expect
          .poll(() =>
            page.evaluate(async () => {
              const cache = await caches.open("game-media")
              const keys = await cache.keys()
              return keys.some(({ url }) => url.endsWith(".pdf"))
            })
          )
          .toBe(true)

        await context.setOffline(true)
        await page.reload()
        if (rulebook) await expectFirstPage(page, rulebook)
      })
    }

    const [video] = game.videos
    if (video) {
      const videoPath = `/${game.slug}/video`
      const player = (page: Page) => page.locator("main iframe")
      const chapters = (page: Page) =>
        page.getByRole("list", { name: "Chapitres" }).getByRole("link")
      const embed = `https://www.youtube-nocookie.com/embed/${video.youtubeId}?playsinline=1`

      test("l'onglet Vidéo montre le lecteur et ses chapitres", async ({
        page,
      }) => {
        await stubYouTube(page)
        await page.goto(videoPath)
        await expect(player(page)).toHaveAttribute("src", embed)
        await expect(player(page)).toHaveAttribute("title", video.name)
        await expect(
          page.getByRole("heading", { level: 2, name: video.name })
        ).toBeVisible()
        await expect(page.getByText(video.channel)).toBeVisible()
        await expect(chapters(page)).toHaveText(
          video.chapters.map(
            ({ time, name }) => `${formatTimestamp(time)} ${name}`
          )
        )
      })

      test("toucher un chapitre y amène le lecteur, encore et encore", async ({
        page,
      }) => {
        const requests = await stubYouTube(page)
        await page.goto(`${videoPath}?level=full`)
        await expect.poll(() => requests).toEqual([embed])

        const chapter = chapters(page).last()
        const time = video.chapters.at(-1)?.time
        const jump = `${embed}&start=${time}&autoplay=1`
        await chapter.click()
        await expect(page).toHaveURL(
          `${videoPath}?level=full&video=${video.youtubeId}&t=${time}`
        )
        await expect(player(page)).toHaveAttribute("src", jump)
        await expect(player(page)).toBeInViewport()
        await expect.poll(() => requests).toEqual([embed, jump])

        await chapter.click()
        await expect.poll(() => requests).toEqual([embed, jump, jump])
        await chapter.click()
        await expect.poll(() => requests).toEqual([embed, jump, jump, jump])
      })

      test("une URL de Vidéo invalide est ignorée", async ({ page }) => {
        await stubYouTube(page)
        const errors: Error[] = []
        page.on("pageerror", (error) => errors.push(error))
        for (const search of [
          "t=abc",
          "t=-5",
          "t=1.5",
          "t=",
          "t=true",
          `t=${video.duration}`,
          "video=inconnu&t=39",
          "video=123&t=39",
        ]) {
          await page.goto(`${videoPath}?${search}`)
          await expect(player(page)).toHaveAttribute("src", embed)
        }
        expect(errors).toEqual([])
      })

      test("couper le réseau remplace le lecteur, le rétablir le ramène", async ({
        page,
        context,
      }) => {
        await stubYouTube(page)
        const notice = page.getByText(
          "La Vidéo de règles demande une connexion."
        )
        await page.goto(videoPath)
        await expect(player(page)).toBeVisible()

        await context.setOffline(true)
        await expect(notice).toBeVisible()
        await expect(player(page)).toHaveCount(0)
        await expect(chapters(page)).toHaveCount(video.chapters.length)

        await context.setOffline(false)
        await expect(player(page)).toBeVisible()
        await expect(notice).toHaveCount(0)
      })

      const linked = video.chapters.flatMap(({ time, block }) => {
        const sectionId = block && sectionOf(game, block)
        return sectionId ? [{ time, block, sectionId }] : []
      })
      if (linked.length > 0) {
        test("le lien ▶ d'un Bloc ouvre la Vidéo, Retour ramène à la Section", async ({
          page,
        }) => {
          await stubYouTube(page)
          for (const { block, sectionId, time } of linked) {
            const sectionPath = `/${game.slug}/rules/${sectionId}`
            const section = page.locator(`section[id="${block}"]`)
            await page.goto(sectionPath)
            await section
              .getByRole("link", { name: `Vidéo, ${formatTimestamp(time)}` })
              .click()
            await expect(page).toHaveURL(
              `${videoPath}?video=${video.youtubeId}&t=${time}`
            )
            await expect(player(page)).toHaveAttribute(
              "src",
              `${embed}&start=${time}&autoplay=1`
            )

            for (const index of [0, video.chapters.length - 1]) {
              await chapters(page).nth(index).click()
              await expect(player(page)).toHaveAttribute(
                "src",
                `${embed}&start=${video.chapters[index]?.time}&autoplay=1`
              )
            }
            await page.goBack()
            await expect(page).toHaveURL(sectionPath)
            await expect(section).toBeVisible()
          }
        })

        test.describe("sur un écran de 360 px", () => {
          test.use({ viewport: { width: 360, height: 740 } })

          test("la Vidéo et les liens ▶ tiennent dans la largeur", async ({
            page,
          }) => {
            await stubYouTube(page)
            await page.goto(videoPath)
            await expect(player(page)).toBeVisible()
            await expectNoSidewaysScroll(page)

            for (const sectionId of new Set(
              linked.map(({ sectionId }) => sectionId)
            )) {
              await page.goto(`/${game.slug}/rules/${sectionId}`)
              await expect(
                page.getByRole("link", { name: /^Vidéo, / }).first()
              ).toBeVisible()
              await expectNoSidewaysScroll(page)
            }

            for (const { block, sectionId, time } of linked) {
              await page.goto(`/${game.slug}/rules/${sectionId}`)
              const section = page.locator(`section[id="${block}"]`)
              const link = await section
                .getByRole("link", { name: `Vidéo, ${formatTimestamp(time)}` })
                .boundingBox()
              expect(link?.height).toBeGreaterThanOrEqual(44)
              expect(link?.width).toBeGreaterThanOrEqual(44)
              const pageLink = section.getByRole("link", { name: /^Livret, / })
              if ((await pageLink.count()) === 0) continue
              const next = await pageLink.boundingBox()
              expect((link?.x ?? 0) + (link?.width ?? 0)).toBeLessThanOrEqual(
                next?.x ?? 0
              )
            }
          })
        })
      }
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
