import { useRouteContext } from "@tanstack/react-router"
import { isBlockShown, useSession } from "@workspace/game-kit"
import type { BlockProps, FigureProps, Level } from "@workspace/game-kit"
import { MDXProvider } from "@mdx-js/react"
import type { MDXComponents } from "mdx/types"
import { ExpansionBadge, VariantBadge } from "@/components/session-badge"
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

/**
 * A rule unit: shows its Synthèse or its Règles complètes, per the level.
 * An Expansion or Variant Block shows only while it is active in the Session.
 */
export function Block({
  id,
  title,
  expansion,
  variant,
  children,
}: BlockProps & { children?: ReactNode }) {
  const { game } = useRouteContext({ from: "/$gameSlug" })
  const session = useSession()
  const level = use(LevelContext)
  if (!isBlockShown({ expansion, variant }, session)) return null
  const blockExpansion = game.expansions.find(({ id }) => id === expansion)
  const blockVariant = game.variants.find(({ id }) => id === variant)
  const isSummary = (child: ReactNode) =>
    isValidElement(child) && child.type === Summary
  const parts = Children.toArray(children).filter((child) =>
    level === "summary" ? isSummary(child) : !isSummary(child)
  )

  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      className="scroll-mt-4 rounded-xl bg-card p-4 shadow-card"
    >
      <h2 id={`${id}-title`} className="mb-2 text-lg font-extrabold">
        {title}
      </h2>
      {(blockExpansion || blockVariant) && (
        <div className="mb-2 flex flex-wrap gap-1.5">
          {blockExpansion && <ExpansionBadge expansion={blockExpansion} />}
          {blockVariant && <VariantBadge variant={blockVariant} />}
        </div>
      )}
      <div className="flex flex-col gap-3">{parts}</div>
    </section>
  )
}

/**
 * A visual of the Rulebook, cropped into the Game's `assets/` from a 300 dpi
 * render: `3x`, without a 1x `src`, shows it at about its printed size.
 */
export function Figure({ src, alt }: FigureProps) {
  return (
    <img
      srcSet={`${src} 3x`}
      alt={alt}
      loading="lazy"
      className="mx-auto h-auto max-h-80 w-auto max-w-full rounded-lg"
    />
  )
}

const components: MDXComponents = {
  Block,
  Figure,
  Summary,
  ol: (props) => (
    <ol
      className="list-decimal space-y-1 pl-6 marker:text-primary"
      {...props}
    />
  ),
  ul: (props) => (
    <ul className="list-disc space-y-1 pl-6 marker:text-primary" {...props} />
  ),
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
