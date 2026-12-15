import type { Root, RootContent } from "mdast"
import type { MdxJsxFlowElement } from "mdast-util-mdx-jsx"
import { toString } from "mdast-util-to-string"
import remarkMdx from "remark-mdx"
import remarkParse from "remark-parse"
import { unified } from "unified"

/** A content error found by the consistency check. */
export interface Issue {
  file: string
  line: number
  rule: "block-levels"
  message: string
}

const parser = unified().use(remarkParse).use(remarkMdx)

function isElement(node: RootContent, name: string): node is MdxJsxFlowElement {
  return node.type === "mdxJsxFlowElement" && node.name === name
}

function blockId(block: MdxJsxFlowElement): string {
  const id = block.attributes.find(
    (attribute) =>
      attribute.type === "mdxJsxAttribute" && attribute.name === "id"
  )
  return typeof id?.value === "string" ? id.value : "?"
}

function* blocks(nodes: RootContent[]): Generator<MdxJsxFlowElement> {
  for (const node of nodes) {
    if (isElement(node, "Block")) yield node
    else if ("children" in node) yield* blocks(node.children as RootContent[])
  }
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

/** Checks one Section's MDX source. `file` only labels the issues. */
export function checkSection(source: string, file: string): Issue[] {
  const tree = parser.parse(source) as Root
  return [...blocks(tree.children)].flatMap((block) =>
    checkBlockLevels(block, file)
  )
}

export function formatIssue(issue: Issue): string {
  return `${issue.file}:${issue.line} [${issue.rule}] ${issue.message}`
}
