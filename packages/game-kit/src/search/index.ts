import type { Nodes, Root, RootContent } from "mdast"
import MiniSearch from "minisearch"

import { attribute, blocks, isElement, parser } from "../mdx.ts"
import type { ReferenceEntry } from "../reference.ts"
import { searchOptions } from "./options.ts"
import type { BlockDocument, EntryDocument, SearchDocument } from "./options.ts"

export * from "./options.ts"

/** The MDX source of one Section, `sectionId` being its file name. */
export interface SectionSource {
  sectionId: string
  source: string
}

// Nodes whose children are blocks of text: a line break between them keeps
// two neighbouring words apart.
const flow = new Set([
  "root",
  "blockquote",
  "list",
  "listItem",
  "mdxJsxFlowElement",
  "table",
  "tableRow",
])

/**
 * The plain text of a node: a `<Symbol>` gives the name of its Fiche, while
 * `import`s, expressions and `<Figure>`s give nothing.
 */
function plainText(node: Nodes, names: Map<string, string>): string {
  switch (node.type) {
    case "text":
    case "inlineCode":
    case "code":
      return node.value
    case "break":
      return "\n"
    case "mdxjsEsm":
    case "mdxFlowExpression":
    case "mdxTextExpression":
      return ""
    case "mdxJsxFlowElement":
    case "mdxJsxTextElement":
      if (node.name === "Symbol")
        return names.get(attribute(node, "id") ?? "") ?? ""
      if (node.name === "Figure") return ""
  }
  if (!("children" in node)) return ""
  const children = node.children as Nodes[]
  return children
    .map((child) => plainText(child, names))
    .join(flow.has(node.type) ? "\n" : "")
}

/** Trims each line and drops the empty ones. */
function tidy(text: string): string {
  return text
    .split("\n")
    .map((line) => line.replace(/\s+/g, " ").trim())
    .filter(Boolean)
    .join("\n")
}

function blockDocuments(
  { sectionId, source }: SectionSource,
  names: Map<string, string>
): BlockDocument[] {
  const tree = parser.parse(source) as Root
  return [...blocks(tree.children)].flatMap((block) => {
    const blockId = attribute(block, "id") ?? ""
    const expansion = attribute(block, "expansion")
    const variant = attribute(block, "variant")
    const text = (children: RootContent[]) =>
      tidy(children.map((child) => plainText(child, names)).join("\n"))
    const summary = block.children.filter((child) =>
      isElement(child, "Summary")
    )
    const full = block.children.filter((child) => !isElement(child, "Summary"))
    return (
      [
        ["summary", text(summary)],
        ["full", text(full)],
      ] as const
    ).map(([level, text]) => ({
      id: `block:${blockId}:${level}`,
      kind: "block" as const,
      blockId,
      sectionId,
      level,
      title: attribute(block, "title") ?? "",
      text,
      ...(expansion !== undefined && { expansion }),
      ...(variant !== undefined && { variant }),
    }))
  })
}

function entryDocument(
  entry: ReferenceEntry,
  names: Map<string, string>
): EntryDocument {
  const text = (source: string) =>
    tidy(plainText(parser.parse(source) as Root, names))
  return {
    id: `entry:${entry.id}`,
    kind: "entry",
    entryId: entry.id,
    name: entry.name,
    summary: text(entry.summary),
    details: text(entry.details),
    ...(entry.expansion !== undefined && { expansion: entry.expansion }),
    ...(entry.variant !== undefined && { variant: entry.variant }),
  }
}

/**
 * The documents of a Game's search index: two per Block (Synthèse and Règles
 * complètes), one per Fiche.
 */
export function searchDocuments(
  sections: SectionSource[],
  entries: ReferenceEntry[]
): SearchDocument[] {
  const names = new Map(entries.map((entry) => [entry.id, entry.name]))
  return [
    ...sections.flatMap((section) => blockDocuments(section, names)),
    ...entries.map((entry) => entryDocument(entry, names)),
  ]
}

/** Builds a Game's MiniSearch index and serializes it to JSON. */
export function buildSearchIndex(documents: SearchDocument[]): string {
  const index = new MiniSearch<SearchDocument>(searchOptions)
  index.addAll(documents)
  return JSON.stringify(index)
}
