#!/usr/bin/env bun
/**
 * Consistency check of a Game package: `game-kit check [dir]`.
 * Run from the package's `check` script; exits 1 on any issue.
 */
import { readFile } from "node:fs/promises"
import { join, relative, resolve } from "node:path"
import { Glob } from "bun"

import type { Game } from "./index.ts"
import { checkSection, formatIssue, type Issue } from "./check/index.ts"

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
const issues: Issue[] = []
let files = 0
for await (const path of new Glob("rules/**/*.mdx").scan(root)) {
  files++
  const source = await readFile(join(root, path), "utf8")
  issues.push(
    ...checkSection(source, relative(process.cwd(), join(root, path)), declared)
  )
}

for (const issue of issues) console.error(formatIssue(issue))
if (issues.length > 0) {
  console.error(`\n${issues.length} erreur(s) de contenu.`)
  process.exit(1)
}
console.log(`Contenu cohérent (${files} Section(s)).`)
