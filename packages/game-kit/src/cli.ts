#!/usr/bin/env bun
/**
 * Consistency check of a Game package: `game-kit check [dir]`.
 * Run from the package's `check` script; exits 1 on any issue.
 */
import { readFile } from "node:fs/promises"
import { join, relative, resolve } from "node:path"
import { Glob } from "bun"
import { getDocument } from "pdfjs-dist/legacy/build/pdf.mjs"

import type { Game } from "./index.ts"
import {
  blockIds,
  checkCover,
  checkDuplicateIds,
  checkReference,
  checkRulebooks,
  checkSection,
  checkToolTests,
  checkVideos,
  formatIssue,
  referenceIds,
  type EntryId,
  type Issue,
  type RulebookPages,
} from "./check/index.ts"

const [command, dir = "."] = process.argv.slice(2)
if (command !== "check") {
  console.error("Usage : game-kit check [dossier du Jeu]")
  process.exit(2)
}

const root = resolve(dir)
const { game } = (await import(join(root, "game.ts"))) as { game: Game }
const declared = {
  expansions: game.expansions.map((expansion) => expansion.id),
  variants: game.variants.map((variant) => variant.id),
}
const label = (path: string) => relative(process.cwd(), join(root, path))
const issues: Issue[] = []
const manifest = await readFile(join(root, "game.ts"), "utf8")

const assets: string[] = []
for await (const path of new Glob("assets/**/*").scan(root))
  assets.push(relative("assets", path))
issues.push(...checkCover(game.cover, assets, manifest, label("game.ts")))

// Read first: a `<Symbol>` may cite a Fiche of any category.
const references: { file: string; source: string }[] = []
for await (const path of new Glob("reference/*.yaml").scan(root))
  references.push({
    file: label(path),
    source: await readFile(join(root, path), "utf8"),
  })
const ids: EntryId[] = references.flatMap(({ file, source }) =>
  referenceIds(source, file)
)
issues.push(...checkDuplicateIds(ids))
const entryIds = ids.map(({ id }) => id)

const rulebookFiles: string[] = []
for await (const path of new Glob("rulebooks/*").scan(root))
  rulebookFiles.push(relative("rulebooks", path))
issues.push(
  ...checkRulebooks(game.rulebooks, rulebookFiles, manifest, label("game.ts"))
)
const rulebooks: RulebookPages[] = []
for (const rulebook of game.rulebooks) {
  if (!rulebookFiles.includes(rulebook.file)) {
    rulebooks.push(rulebook)
    continue
  }
  const data = await readFile(join(root, "rulebooks", rulebook.file))
  const task = getDocument({ data: new Uint8Array(data) })
  rulebooks.push({ ...rulebook, pages: (await task.promise).numPages })
  await task.destroy()
}

for (const { file, source } of references)
  issues.push(
    ...checkReference(source, file, declared, assets, entryIds, rulebooks)
  )

let files = 0
const sectionBlockIds: string[] = []
for await (const path of new Glob("rules/**/*.mdx").scan(root)) {
  files++
  const source = await readFile(join(root, path), "utf8")
  issues.push(
    ...checkSection(source, label(path), declared, entryIds, rulebooks)
  )
  sectionBlockIds.push(...blockIds(source))
}
issues.push(
  ...checkVideos(game.videos, sectionBlockIds, manifest, label("game.ts"))
)

const testFiles = await Array.fromAsync(
  new Glob("test/**/*.test.ts").scan(root)
)
issues.push(
  ...checkToolTests(
    game.tools,
    testFiles,
    { file: label("game.ts"), source: manifest },
    {
      file: label("package.json"),
      source: await readFile(join(root, "package.json"), "utf8"),
    }
  )
)

for (const issue of issues) console.error(formatIssue(issue))
if (issues.length > 0) {
  console.error(`\n${issues.length} erreur(s) de contenu.`)
  process.exit(1)
}
console.log(
  `Contenu cohérent (${files} Section(s), ${ids.length} Fiche(s), ${rulebooks.length} Livret(s), ${game.videos.length} Vidéo(s)).`
)
