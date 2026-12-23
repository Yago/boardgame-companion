import type { RootContent } from "mdast"
import type { MdxJsxFlowElement, MdxJsxTextElement } from "mdast-util-mdx-jsx"
import remarkGfm from "remark-gfm"
import remarkMdx from "remark-mdx"
import remarkParse from "remark-parse"
import { unified } from "unified"

/** Parses the MDX source of a Section or of a Fiche's text into its syntax tree. */
export const parser = unified().use(remarkParse).use(remarkGfm).use(remarkMdx)

export function isElement(
  node: RootContent,
  name: string
): node is MdxJsxFlowElement {
  return node.type === "mdxJsxFlowElement" && node.name === name
}

/** The string value of a JSX attribute, if it has one. */
export function attribute(
  block: MdxJsxFlowElement | MdxJsxTextElement,
  name: string
): string | undefined {
  const found = block.attributes.find(
    (attribute) =>
      attribute.type === "mdxJsxAttribute" && attribute.name === name
  )
  return typeof found?.value === "string" ? found.value : undefined
}

/** Every `<Block>` of a tree, in source order. */
export function* blocks(nodes: RootContent[]): Generator<MdxJsxFlowElement> {
  for (const node of nodes) {
    if (isElement(node, "Block")) yield node
    else if ("children" in node) yield* blocks(node.children as RootContent[])
  }
}

/** Every JSX element of a tree with this name, inline or flow, in source order. */
export function* elements(
  nodes: RootContent[],
  name: string
): Generator<MdxJsxFlowElement | MdxJsxTextElement> {
  for (const node of nodes) {
    if (
      (node.type === "mdxJsxFlowElement" ||
        node.type === "mdxJsxTextElement") &&
      node.name === name
    )
      yield node
    if ("children" in node)
      yield* elements(node.children as RootContent[], name)
  }
}

/** Every `<Symbol>` of a tree, in source order. */
export function symbols(
  nodes: RootContent[]
): Generator<MdxJsxFlowElement | MdxJsxTextElement> {
  return elements(nodes, "Symbol")
}
