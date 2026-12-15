import type { BlockProps, Level } from "@workspace/game-kit"
import { MDXProvider } from "@mdx-js/react"
import type { MDXComponents } from "mdx/types"
import {
  Children,
  createContext,
  isValidElement,
  use,
  type ReactNode,
} from "react"

const LevelContext = createContext<Level>("summary")

/** Wraps a Block's Synthèse in a Section's MDX. */
export function Summary({ children }: { children?: ReactNode }) {
  return <>{children}</>
}

/** A rule unit: shows its Synthèse or its Règles complètes, per the level. */
export function Block({
  id,
  title,
  children,
}: BlockProps & { children?: ReactNode }) {
  const level = use(LevelContext)
  const isSummary = (child: ReactNode) =>
    isValidElement(child) && child.type === Summary
  const parts = Children.toArray(children).filter((child) =>
    level === "summary" ? isSummary(child) : !isSummary(child)
  )

  return (
    <section id={id} aria-labelledby={`${id}-title`} className="scroll-mt-4">
      <h2 id={`${id}-title`} className="mb-2 text-lg font-semibold">
        {title}
      </h2>
      <div className="flex flex-col gap-3">{parts}</div>
    </section>
  )
}

const components: MDXComponents = {
  Block,
  Summary,
  ol: (props) => <ol className="list-decimal space-y-1 pl-6" {...props} />,
  ul: (props) => <ul className="list-disc space-y-1 pl-6" {...props} />,
}

/** Renders a Section's MDX at the given level. */
export function RulesContent({
  level,
  children,
}: {
  level: Level
  children: ReactNode
}) {
  return (
    <LevelContext value={level}>
      <MDXProvider components={components}>{children}</MDXProvider>
    </LevelContext>
  )
}
