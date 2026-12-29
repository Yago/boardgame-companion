import { Link, useParams, useRouteContext } from "@tanstack/react-router"
import {
  chapterFor,
  isBlockShown,
  isFigureShown,
  rulebookFor,
  useSession,
} from "@workspace/game-kit"
import type {
  BlockProps,
  FigureProps,
  Level,
  LoadedReferenceEntry,
  SymbolProps,
} from "@workspace/game-kit"
import { MDXProvider } from "@mdx-js/react"
import { Play } from "lucide-react"
import type { MDXComponents } from "mdx/types"
import { ExpansionBadge, VariantBadge } from "@/components/session-badge"
import { formatTimestamp } from "@/lib/game-meta"
import {
  Children,
  createContext,
  isValidElement,
  use,
  useEffect,
  useRef,
  useState,
  type ComponentProps,
  type ReactNode,
} from "react"

const LevelContext = createContext<Level>("summary")
const ReferenceContext = createContext<LoadedReferenceEntry[]>([])

const blockLink =
  "flex min-h-11 min-w-11 items-center justify-center gap-1 rounded-full px-2 text-sm font-semibold whitespace-nowrap text-muted-foreground hover:text-foreground"

/** Wraps a Block's Synthèse in a Section's MDX. */
export function Summary({ children }: { children?: ReactNode }) {
  return <>{children}</>
}

/**
 * « p. N »: links the `page` of a Block or a Fiche to that page of its
 * Rulebook, keeping the level. Renders nothing without a page.
 */
export function RulebookLink({
  page,
  expansion,
  rulebook: rulebookId,
}: Pick<LoadedReferenceEntry, "page" | "expansion" | "rulebook">) {
  const { game } = useRouteContext({ from: "/$gameSlug" })
  const level = use(LevelContext)
  const rulebook =
    page === undefined
      ? undefined
      : rulebookFor(game.rulebooks, { expansion, rulebook: rulebookId })
  if (!rulebook) return null

  return (
    <Link
      to="/$gameSlug/rulebooks/$rulebookId"
      params={{ gameSlug: game.slug, rulebookId: rulebook.id }}
      search={level === "full" ? { level, page } : { page }}
      aria-label={`Livret, page ${page}`}
      className={blockLink}
    >
      {`p. ${page}`}
    </Link>
  )
}

/**
 * A rule unit: shows its Synthèse or its Règles complètes, per the level.
 * An Expansion or Variant Block shows only while it is active in the Session.
 * Its `page` links to that page of its Rulebook, and the rules video chapter
 * that cites it, if any, to that moment of the video.
 */
export function Block({
  id,
  title,
  page,
  rulebook,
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
  const linked = chapterFor(game.videos, id)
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
      <div className="mb-2 flex items-start justify-between gap-2">
        <h2 id={`${id}-title`} className="text-lg font-extrabold">
          {title}
        </h2>
        {(linked || page !== undefined) && (
          <div className="-my-2.5 -mr-2 flex shrink-0">
            {linked && (
              <Link
                to="/$gameSlug/video"
                params={{ gameSlug: game.slug }}
                search={{
                  ...(level === "full" ? { level } : {}),
                  video: linked.video.youtubeId,
                  t: linked.chapter.time,
                }}
                aria-label={`Vidéo, ${formatTimestamp(linked.chapter.time)}`}
                className={blockLink}
              >
                <Play aria-hidden className="size-3 fill-current" />
                {formatTimestamp(linked.chapter.time)}
              </Link>
            )}
            <RulebookLink
              page={page}
              expansion={expansion}
              rulebook={rulebook}
            />
          </div>
        )}
      </div>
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
 * A base visual is hidden while an Expansion or a Variant of its `hiddenWith`
 * is active.
 */
export function Figure({ src, alt, hiddenWith }: FigureProps) {
  const session = useSession()
  if (!isFigureShown({ hiddenWith }, session)) return null
  return (
    <img
      srcSet={`${src} 3x`}
      alt={alt}
      loading="lazy"
      className="mx-auto h-auto max-h-80 w-auto max-w-full rounded-lg"
    />
  )
}

/**
 * `<Symbol>`: the pictogram of a Fiche at the height of the text, linking to
 * the Fiche in the Reference Tab. An unknown id renders nothing: the content
 * check rejects it at build time.
 */
export function SymbolIcon({ id }: SymbolProps) {
  const entries = use(ReferenceContext)
  const level = use(LevelContext)
  const { gameSlug } = useParams({ strict: false })
  const entry = entries.find((entry) => entry.id === id)
  if (!entry || !gameSlug) return null

  return (
    <Link
      to="/$gameSlug/reference"
      params={{ gameSlug }}
      search={level === "full" ? { level } : {}}
      hash={entry.id}
      // In the Reference Tab, only the anchor of the URL is the current page.
      activeOptions={{ includeHash: true }}
    >
      <img
        src={entry.image.src}
        alt={entry.name}
        className="inline-block h-[1em] w-auto align-baseline"
      />
    </Link>
  )
}

/**
 * A table wider than the Block scrolls in its own frame, also with the
 * keyboard, never the page: its cells only wrap past `max-w-32`, so that four
 * columns fit in the Block on a desktop. A shadow over its right edge shows
 * while columns remain on that side.
 */
function Table(props: ComponentProps<"table">) {
  const frame = useRef<HTMLDivElement>(null)
  const [hasMore, setHasMore] = useState(false)

  const update = () => {
    if (!frame.current) return
    const { scrollLeft, clientWidth, scrollWidth } = frame.current
    // The scroll position is rounded: the end may be a pixel short.
    setHasMore(scrollLeft + clientWidth < scrollWidth - 1)
  }

  useEffect(() => {
    if (!frame.current) return
    const observer = new ResizeObserver(update)
    observer.observe(frame.current)
    // The table too: it widens as its Symbols load.
    for (const table of frame.current.children) observer.observe(table)
    return () => observer.disconnect()
  }, [])

  return (
    <div className="relative">
      <div
        ref={frame}
        role="group"
        aria-label="Tableau, à faire défiler horizontalement"
        tabIndex={0}
        onScroll={update}
        className="overflow-x-auto rounded-lg border outline-none focus-visible:ring-3 focus-visible:ring-ring"
      >
        <table className="w-max min-w-full text-left" {...props} />
      </div>
      {hasMore && (
        <div
          aria-hidden
          data-slot="table-more"
          className="pointer-events-none absolute inset-y-px right-px w-8 rounded-r-lg bg-linear-to-l from-black/25 to-transparent dark:from-black/70"
        />
      )}
    </div>
  )
}

const components: MDXComponents = {
  Block,
  Figure,
  Summary,
  Symbol: SymbolIcon,
  ol: (props) => (
    <ol
      className="list-decimal space-y-1 pl-6 marker:text-primary"
      {...props}
    />
  ),
  ul: (props) => (
    <ul className="list-disc space-y-1 pl-6 marker:text-primary" {...props} />
  ),
  table: Table,
  tr: (props) => (
    <tr className="border-b last:border-b-0 even:bg-muted/50" {...props} />
  ),
  th: (props) => (
    <th scope="col" className="bg-muted px-2 py-2 font-bold" {...props} />
  ),
  td: (props) => <td className="max-w-32 px-2 py-2 align-top" {...props} />,
}

/**
 * Renders the MDX of a Section or of Fiches at the given level, its Symbols
 * from `entries`.
 */
export function RulesContent({
  level,
  entries,
  children,
}: {
  level: Level
  entries: LoadedReferenceEntry[]
  children: ReactNode
}) {
  return (
    <LevelContext value={level}>
      <ReferenceContext value={entries}>
        <MDXProvider components={components}>{children}</MDXProvider>
      </ReferenceContext>
    </LevelContext>
  )
}
