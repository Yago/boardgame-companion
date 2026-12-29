import type { Root } from "mdast"
import type { MdxJsxFlowElement, MdxJsxTextElement } from "mdast-util-mdx-jsx"
import { toString } from "mdast-util-to-string"
import { isMap, isSeq, LineCounter, parseDocument } from "yaml"

import {
  attribute,
  blocks,
  elements,
  isElement,
  parser,
  symbols,
} from "../mdx.ts"
import type { Cover, Rulebook, RulesVideo, Tool } from "../index.ts"
import { referenceEntrySchema, type ReferenceEntry } from "../reference.ts"
import { rulebookFor } from "../rulebook.ts"
import { hiddenWithIds } from "../session/filter.ts"

/** A content error found by the consistency check. */
export interface Issue {
  file: string
  line: number
  rule:
    | "block-levels"
    | "unknown-expansion"
    | "unknown-variant"
    | "unknown-symbol"
    | "missing-image"
    | "duplicate-id"
    | "invalid-entry"
    | "missing-cover"
    | "missing-rulebook"
    | "invalid-page"
    | "unknown-rulebook"
    | "unknown-block"
    | "invalid-chapter-time"
    | "missing-tool-tests"
  message: string
}

/** The Expansion and Variant ids a Game declares. */
export interface Declared {
  expansions: string[]
  variants: string[]
}

/**
 * A Rulebook a Game declares, with its page count: none when its file is
 * missing, which the rule "missing-rulebook" reports.
 */
export type RulebookPages = Pick<Rulebook, "id" | "expansion"> & {
  pages?: number
}

/** The source of an attribute, string or expression: `page={4}` gives "4". */
function attributeSource(
  block: MdxJsxFlowElement,
  name: string
): string | undefined {
  const found = block.attributes.find(
    (attribute) =>
      attribute.type === "mdxJsxAttribute" && attribute.name === name
  )
  if (typeof found?.value === "string") return found.value
  if (found?.value?.type === "mdxJsxAttributeValueExpression")
    return found.value.value
  return undefined
}

function blockId(block: MdxJsxFlowElement): string {
  return attribute(block, "id") ?? "?"
}

/**
 * Rule "block-levels": every Block has both levels, a non-empty `<Summary>`
 * as its first child, then non-empty Règles complètes.
 */
function checkBlockLevels(block: MdxJsxFlowElement, file: string): Issue[] {
  const line = block.position?.start.line ?? 0
  const id = blockId(block)
  const issue = (message: string): Issue => ({
    file,
    line,
    rule: "block-levels",
    message: `Bloc « ${id} » : ${message}`,
  })

  const [first, ...rest] = block.children
  const summaries = block.children.filter((child) =>
    isElement(child, "Summary")
  )
  if (summaries.length === 0)
    return [issue("il manque la Synthèse (<Summary>).")]
  if (summaries.length > 1) return [issue("il a plusieurs <Summary>.")]
  if (first !== summaries[0])
    return [issue("la Synthèse (<Summary>) doit venir en premier.")]

  const issues: Issue[] = []
  if (toString(first).trim() === "") issues.push(issue("la Synthèse est vide."))
  if (rest.every((child) => toString(child).trim() === ""))
    issues.push(issue("il manque les Règles complètes après la Synthèse."))
  return issues
}

/**
 * Rules "unknown-expansion" and "unknown-variant": a Block's `expansion` and
 * `variant` cite ids the Game declares.
 */
function checkDeclared(
  block: MdxJsxFlowElement,
  file: string,
  declared: Declared
): Issue[] {
  const line = block.position?.start.line ?? 0
  const id = blockId(block)
  const issues: Issue[] = []
  const expansion = attribute(block, "expansion")
  if (expansion !== undefined && !declared.expansions.includes(expansion))
    issues.push({
      file,
      line,
      rule: "unknown-expansion",
      message: `Bloc « ${id} » : l'Extension « ${expansion} » n'est pas déclarée dans game.ts.`,
    })
  const variant = attribute(block, "variant")
  if (variant !== undefined && !declared.variants.includes(variant))
    issues.push({
      file,
      line,
      rule: "unknown-variant",
      message: `Bloc « ${id} » : la Variante « ${variant} » n'est pas déclarée dans game.ts.`,
    })
  return issues
}

/**
 * Rule "invalid-page": the `page` of a Block or a Fiche is an integer from 1,
 * its Rulebook (see `rulebookFor`) exists and has that page. `source` is the
 * page as written. Returns what is wrong, if anything.
 */
function pageError(
  page: number,
  source: string,
  target: Pick<ReferenceEntry, "expansion" | "rulebook">,
  rulebooks: RulebookPages[]
): string | undefined {
  if (!Number.isInteger(page) || page < 1)
    return `la page « ${source} » n'est pas un entier supérieur ou égal à 1.`
  const rulebook = rulebookFor(rulebooks, target)
  if (!rulebook)
    return target.expansion === undefined
      ? "aucun Livret de base n'est déclaré dans game.ts pour sa page."
      : `aucun Livret de l'Extension « ${target.expansion} » n'est déclaré dans game.ts pour sa page.`
  if (rulebook.pages !== undefined && page > rulebook.pages)
    return `la page ${page} dépasse les ${rulebook.pages} pages du Livret « ${rulebook.id} ».`
  return undefined
}

/**
 * Rules "unknown-rulebook" and "invalid-page", for a Block: its `rulebook`,
 * with or without a `page`, is a Rulebook the Game declares, and its `page`
 * is one of its Rulebook.
 */
function checkPage(
  block: MdxJsxFlowElement,
  file: string,
  rulebooks: RulebookPages[]
): Issue[] {
  const issue = (rule: Issue["rule"], message: string): Issue => ({
    file,
    line: block.position?.start.line ?? 0,
    rule,
    message: `Bloc « ${blockId(block)} » : ${message}`,
  })
  const rulebook = attribute(block, "rulebook")
  if (rulebook !== undefined && !rulebooks.some(({ id }) => id === rulebook))
    return [
      issue(
        "unknown-rulebook",
        `le Livret « ${rulebook} » n'est pas déclaré dans game.ts.`
      ),
    ]
  const source = attributeSource(block, "page")
  if (source === undefined) return []
  const error = pageError(
    Number(source.trim()),
    source,
    { expansion: attribute(block, "expansion"), rulebook },
    rulebooks
  )
  return error === undefined ? [] : [issue("invalid-page", error)]
}

/**
 * Rule "unknown-expansion", for a `<Figure>`: every id of its `hiddenWith`
 * is an Expansion or a Variant the Game declares.
 */
function checkFigure(
  figure: MdxJsxFlowElement | MdxJsxTextElement,
  file: string,
  declared: Declared
): Issue[] {
  return hiddenWithIds(attribute(figure, "hiddenWith"))
    .filter(
      (id) =>
        !declared.expansions.includes(id) && !declared.variants.includes(id)
    )
    .map((id) => ({
      file,
      line: figure.position?.start.line ?? 0,
      rule: "unknown-expansion",
      message: `<Figure> : l'id « ${id} » de hiddenWith n'est ni une Extension ni une Variante déclarée dans game.ts.`,
    }))
}

/**
 * Rule "unknown-symbol": every `<Symbol>` cites the id of a Fiche. Returns
 * what is wrong, if anything.
 */
function symbolError(
  symbol: MdxJsxFlowElement | MdxJsxTextElement,
  entryIds: string[]
): string | undefined {
  const id = attribute(symbol, "id")
  if (id === undefined) return "<Symbol> sans id."
  if (!entryIds.includes(id))
    return `<Symbol> « ${id} » : aucune Fiche ne porte cet id.`
  return undefined
}

/** Rule "unknown-symbol", for a `<Symbol>` of a Section. */
function checkSymbol(
  symbol: MdxJsxFlowElement | MdxJsxTextElement,
  file: string,
  entryIds: string[]
): Issue[] {
  const error = symbolError(symbol, entryIds)
  if (error === undefined) return []
  return [
    {
      file,
      line: symbol.position?.start.line ?? 0,
      rule: "unknown-symbol",
      message: error,
    },
  ]
}

/**
 * Checks one Section's MDX source against the ids its Game declares, the ids
 * of its Fiches and its Rulebooks. `file` only labels the issues.
 */
export function checkSection(
  source: string,
  file: string,
  declared: Declared,
  entryIds: string[],
  rulebooks: RulebookPages[]
): Issue[] {
  const tree = parser.parse(source) as Root
  return [
    ...[...blocks(tree.children)].flatMap((block) => [
      ...checkBlockLevels(block, file),
      ...checkDeclared(block, file, declared),
      ...checkPage(block, file, rulebooks),
    ]),
    ...[...symbols(tree.children)].flatMap((symbol) =>
      checkSymbol(symbol, file, entryIds)
    ),
    ...[...elements(tree.children, "Figure")].flatMap((figure) =>
      checkFigure(figure, file, declared)
    ),
  ].sort((a, b) => a.line - b.line)
}

/**
 * Rule "missing-cover": the `file` of the Cover exists in the Game's
 * `assets/`, whose file names `assets` lists. `source` is the Game's
 * `game.ts`, to locate the issue; `file` only labels it.
 */
export function checkCover(
  cover: Pick<Cover, "file">,
  assets: string[],
  source: string,
  file: string
): Issue[] {
  if (assets.includes(cover.file)) return []
  const lines = source.split("\n")
  return [
    {
      file,
      line:
        lines.findIndex((line) => line.includes(JSON.stringify(cover.file))) +
        1,
      rule: "missing-cover",
      message: `Couverture : le fichier « ${cover.file} » n'existe pas dans assets/.`,
    },
  ]
}

/**
 * Rule "missing-rulebook": the `file` of every Rulebook exists in the Game's
 * `rulebooks/`, whose file names `files` lists. `source` is the Game's
 * `game.ts`, to locate the issues; `file` only labels them.
 */
export function checkRulebooks(
  rulebooks: Pick<Rulebook, "id" | "file">[],
  files: string[],
  source: string,
  file: string
): Issue[] {
  const lines = source.split("\n")
  return rulebooks
    .filter((rulebook) => !files.includes(rulebook.file))
    .map((rulebook) => ({
      file,
      line:
        lines.findIndex((line) =>
          line.includes(JSON.stringify(rulebook.file))
        ) + 1,
      rule: "missing-rulebook",
      message: `Livret « ${rulebook.id} » : le fichier « ${rulebook.file} » n'existe pas dans rulebooks/.`,
    }))
}

/** The ids of the Blocks of one Section's MDX source, for `checkVideos`. */
export function blockIds(source: string): string[] {
  const tree = parser.parse(source) as Root
  return [...blocks(tree.children)].flatMap(
    (block) => attribute(block, "id") ?? []
  )
}

/**
 * The line of a rules video's nth chapter in `game.ts`: the nth `time:` after
 * the video's id. A chapter's name would be ambiguous, since a Section or
 * another chapter may share it.
 */
function chapterLine(source: string, youtubeId: string, index: number): number {
  const start = source.indexOf(JSON.stringify(youtubeId))
  const times = [...source.slice(start).matchAll(/\btime:/g)]
  const offset = start + (times[index]?.index ?? 0)
  return source.slice(0, offset).split("\n").length
}

/**
 * Rules "unknown-block" and "invalid-chapter-time": the `block` of every
 * chapter is the id of a Block of the Game, which `blockIds` lists, and its
 * `time` is an integer from 0 to before the end of its video. `source` is the
 * Game's `game.ts`, to locate the issues; `file` only labels them.
 */
export function checkVideos(
  videos: RulesVideo[],
  blockIds: string[],
  source: string,
  file: string
): Issue[] {
  return videos.flatMap((video) =>
    video.chapters.flatMap(({ time, name, block }, index) => {
      const issue = (rule: Issue["rule"], message: string): Issue => ({
        file,
        line: chapterLine(source, video.youtubeId, index),
        rule,
        message: `Vidéo « ${video.name} », chapitre « ${name} » : ${message}`,
      })
      const issues: Issue[] = []
      if (block !== undefined && !blockIds.includes(block))
        issues.push(
          issue("unknown-block", `aucun Bloc ne porte l'id « ${block} ».`)
        )
      if (!Number.isInteger(time) || time < 0 || time >= video.duration)
        issues.push(
          issue(
            "invalid-chapter-time",
            `l'horodatage « ${time} » n'est pas un entier compris entre 0 inclus et la durée de la Vidéo (${video.duration} s) exclue.`
          )
        )
      return issues
    })
  )
}

/** A source file of a Game: `file` only labels the issues it locates. */
export interface SourceFile {
  file: string
  source: string
}

/**
 * Rule "missing-tool-tests": a Game with Tools has a test file, among the
 * `test/**\/*.test.ts` that `testFiles` lists, and the scripts `test` and
 * `test:unit` that run them. Turbo skips a package without the script silently.
 * `manifest` is the Game's `game.ts`, `packageJson` its `package.json`.
 */
export function checkToolTests(
  tools: Pick<Tool, "id">[],
  testFiles: string[],
  manifest: SourceFile,
  packageJson: SourceFile
): Issue[] {
  if (tools.length === 0) return []
  const issue = (
    { file, source }: SourceFile,
    located: string,
    message: string
  ): Issue => ({
    file,
    line:
      source.split("\n").findIndex((line) => line.trim().startsWith(located)) +
      1,
    rule: "missing-tool-tests",
    message: `Outils : ${message}`,
  })

  const issues: Issue[] = []
  if (testFiles.length === 0)
    issues.push(
      issue(
        manifest,
        "tools:",
        "aucun fichier de test (test/**/*.test.ts) pour leurs calculs."
      )
    )
  const { scripts = {} } = JSON.parse(packageJson.source) as {
    scripts?: Record<string, string>
  }
  for (const name of ["test", "test:unit"]) {
    const script = scripts[name]
    if (script === undefined)
      issues.push(
        issue(
          packageJson,
          '"scripts":',
          `il manque le script « ${name} » (vitest run) dans package.json.`
        )
      )
    else if (!script.includes("vitest run"))
      issues.push(
        issue(
          packageJson,
          `${JSON.stringify(name)}:`,
          `le script « ${name} » de package.json ne lance pas « vitest run ».`
        )
      )
  }
  return issues
}

/** A Fiche's id and where it is, for the rule "duplicate-id". */
export interface EntryId {
  id: string
  file: string
  line: number
}

/**
 * The ids of the Fiches of one `reference/<category>.yaml` source: those of
 * the whole Game serve `checkDuplicateIds` and the rule "unknown-symbol".
 * `file` only labels them.
 */
export function referenceIds(source: string, file: string): EntryId[] {
  const lineCounter = new LineCounter()
  const document = parseDocument(source, { lineCounter })
  if (document.errors.length > 0 || !isSeq(document.contents)) return []
  return document.contents.items.flatMap((node) => {
    const id = isMap(node) ? node.get("id") : undefined
    if (!isMap(node) || typeof id !== "string" || id === "") return []
    return [{ id, file, line: lineCounter.linePos(node.range?.[0] ?? 0).line }]
  })
}

/**
 * Rules "invalid-entry" and "unknown-symbol", for a text of a Fiche: the MDX
 * parser reads it, and its `<Symbol>`s cite Fiches of the Game.
 */
function checkText(
  field: "summary" | "details",
  text: string,
  entryIds: string[]
): { rule: Issue["rule"]; message: string }[] {
  let tree: Root
  try {
    tree = parser.parse(text) as Root
  } catch (error) {
    const reason = error instanceof Error ? error.message : String(error)
    return [
      {
        rule: "invalid-entry",
        message: `\`${field}\` illisible en MDX : ${reason.split("\n")[0]}`,
      },
    ]
  }
  return [...symbols(tree.children)].flatMap((symbol) => {
    const error = symbolError(symbol, entryIds)
    if (error === undefined) return []
    return [
      { rule: "unknown-symbol" as const, message: `\`${field}\` : ${error}` },
    ]
  })
}

// `image` and `page` have their own rules.
const entryFieldsSchema = referenceEntrySchema.omit({ image: true, page: true })

/**
 * Checks one `reference/<category>.yaml` source: rules "invalid-entry",
 * "missing-image", "unknown-expansion", "unknown-variant",
 * "unknown-rulebook", "invalid-page" and "unknown-symbol".
 * `assets` lists the file names in the Game's `assets/`, `entryIds` the ids
 * of all its Fiches; `file` only labels the issues.
 */
export function checkReference(
  source: string,
  file: string,
  declared: Declared,
  assets: string[],
  entryIds: string[],
  rulebooks: RulebookPages[]
): Issue[] {
  const lineCounter = new LineCounter()
  const document = parseDocument(source, { lineCounter })
  const lineAt = (offset: number) => lineCounter.linePos(offset).line
  const [error] = document.errors
  if (error)
    return [
      {
        file,
        line: lineAt(error.pos[0]),
        rule: "invalid-entry",
        message: `YAML illisible : ${error.message.split("\n")[0]}`,
      },
    ]
  if (!isSeq(document.contents))
    return [
      {
        file,
        line: 1,
        rule: "invalid-entry",
        message: "le fichier doit être une liste de Fiches.",
      },
    ]

  const issues: Issue[] = []
  for (const node of document.contents.items) {
    const line = lineAt(isMap(node) ? (node.range?.[0] ?? 0) : 0)
    const entry: unknown = isMap(node) ? node.toJSON() : undefined
    if (typeof entry !== "object" || entry === null) {
      issues.push({
        file,
        line,
        rule: "invalid-entry",
        message: "une Fiche doit être un objet (id, image, name…).",
      })
      continue
    }
    const fields = entry as Record<string, unknown>
    const id = typeof fields.id === "string" && fields.id ? fields.id : "?"
    const issue = (rule: Issue["rule"], message: string): Issue => ({
      file,
      line,
      rule,
      message: `Fiche « ${id} » : ${message}`,
    })

    const parsed = entryFieldsSchema.safeParse(entry)
    if (!parsed.success) {
      const paths = parsed.error.issues.map((issue) => issue.path.join("."))
      issues.push(
        issue(
          "invalid-entry",
          `champ(s) manquant(s), vide(s) ou invalide(s) : ${[...new Set(paths)].join(", ")}.`
        )
      )
    }
    for (const field of ["summary", "details"] as const) {
      const text = fields[field]
      if (typeof text !== "string") continue
      for (const { rule, message } of checkText(field, text, entryIds))
        issues.push(issue(rule, message))
    }
    const { image, expansion, variant, page, rulebook } = fields
    if (typeof image !== "string" || image === "")
      issues.push(issue("missing-image", "il manque `image`."))
    else if (!assets.includes(image))
      issues.push(
        issue(
          "missing-image",
          `l'image « ${image} » n'existe pas dans assets/.`
        )
      )
    if (
      typeof expansion === "string" &&
      !declared.expansions.includes(expansion)
    )
      issues.push(
        issue(
          "unknown-expansion",
          `l'Extension « ${expansion} » n'est pas déclarée dans game.ts.`
        )
      )
    if (typeof variant === "string" && !declared.variants.includes(variant))
      issues.push(
        issue(
          "unknown-variant",
          `la Variante « ${variant} » n'est pas déclarée dans game.ts.`
        )
      )
    const isUnknownRulebook =
      typeof rulebook === "string" &&
      !rulebooks.some(({ id }) => id === rulebook)
    if (isUnknownRulebook)
      issues.push(
        issue(
          "unknown-rulebook",
          `le Livret « ${rulebook} » n'est pas déclaré dans game.ts.`
        )
      )
    // An `expansion` or a `rulebook` that is no string is already an
    // "invalid-entry".
    if (
      page !== undefined &&
      !isUnknownRulebook &&
      (expansion === undefined || typeof expansion === "string") &&
      (rulebook === undefined || typeof rulebook === "string")
    ) {
      const error = pageError(
        typeof page === "number" ? page : NaN,
        typeof page === "number" ? String(page) : JSON.stringify(page),
        { expansion, rulebook },
        rulebooks
      )
      if (error !== undefined) issues.push(issue("invalid-page", error))
    }
  }
  return issues
}

/** Rule "duplicate-id": no two Fiches of a Game share an id. */
export function checkDuplicateIds(ids: EntryId[]): Issue[] {
  const seen = new Map<string, EntryId>()
  const issues: Issue[] = []
  for (const entry of ids) {
    const first = seen.get(entry.id)
    if (first)
      issues.push({
        file: entry.file,
        line: entry.line,
        rule: "duplicate-id",
        message: `Fiche « ${entry.id} » : id déjà porté par une Fiche de ${first.file}:${first.line}.`,
      })
    else seen.set(entry.id, entry)
  }
  return issues
}

export function formatIssue(issue: Issue): string {
  return `${issue.file}:${issue.line} [${issue.rule}] ${issue.message}`
}
