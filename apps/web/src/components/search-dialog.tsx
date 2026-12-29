import { Link, useNavigate } from "@tanstack/react-router"
import { isBlockShown, useSession } from "@workspace/game-kit"
import type { Game, Level } from "@workspace/game-kit"
import { foldTerm, searchOptions } from "@workspace/game-kit/search/options"
import type { SearchDocument } from "@workspace/game-kit/search/options"
import { Button } from "@workspace/ui/components/button"
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogTrigger,
} from "@workspace/ui/components/dialog"
import { Search } from "lucide-react"
import MiniSearch, { type SearchResult } from "minisearch"
import { useEffect, useRef, useState, type MouseEvent } from "react"
import searchIndexes from "virtual:search-indexes"

import { ExpansionBadge, VariantBadge } from "@/components/session-badge"

// Each Game's index, loaded once then kept in memory.
const indexes = new Map<string, Promise<MiniSearch<SearchDocument>>>()

function loadIndex(slug: string): Promise<MiniSearch<SearchDocument>> {
  let index = indexes.get(slug)
  if (!index) {
    index = (searchIndexes[slug]?.() ?? Promise.reject(new Error(slug))).then(
      ({ default: json }) =>
        MiniSearch.loadJSON<SearchDocument>(json, searchOptions)
    )
    indexes.set(slug, index)
  }
  return index
}

const EXCERPT_LENGTH = 120

/**
 * About 120 characters of `text` around the first occurrence of a found
 * term, or its start.
 */
function excerpt(text: string, terms: string[]): string {
  const flat = text.replace(/\s+/g, " ").trim()
  // Folds character by character, so that an index in `folded` is one in `flat`.
  let folded = ""
  const offsets: number[] = []
  for (let index = 0; index < flat.length; index++)
    for (const char of foldTerm(flat[index] ?? "")) {
      folded += char
      offsets.push(index)
    }
  const found = terms
    .map((term) => folded.indexOf(term))
    .filter((position) => position >= 0)
  const position = found.length > 0 ? (offsets[Math.min(...found)] ?? 0) : 0
  if (flat.length <= EXCERPT_LENGTH) return flat
  const start = Math.max(
    0,
    Math.min(position - EXCERPT_LENGTH / 2, flat.length - EXCERPT_LENGTH)
  )
  const end = start + EXCERPT_LENGTH
  // Cuts between words: drops the partial words at both ends.
  let slice = flat.slice(start, end)
  if (start > 0) slice = `…${slice.slice(slice.indexOf(" ") + 1)}`
  if (end < flat.length) slice = `${slice.slice(0, slice.lastIndexOf(" "))}…`
  return slice
}

/** What a result shows and where it leads. */
interface Hit {
  id: string
  title: string
  excerpt: string
  tab: string
  level: Level
  expansion?: string
  variant?: string
  sectionId?: string
  hash: string
}

function toHit(result: SearchResult, game: Game): Hit {
  const document = result as SearchResult & SearchDocument
  if (document.kind === "block") {
    const section = game.sections.find(({ id }) => id === document.sectionId)
    return {
      id: document.id,
      title: document.title,
      excerpt: excerpt(document.text, result.terms),
      tab: `Règles · ${section?.name ?? document.sectionId}`,
      level: document.level,
      expansion: document.expansion,
      variant: document.variant,
      sectionId: document.sectionId,
      hash: document.blockId,
    }
  }
  // A Fiche found only in its Règles complètes leads to that level.
  const fields = Object.values(result.match).flat()
  const level = fields.every((field) => field === "details")
    ? "full"
    : "summary"
  return {
    id: document.id,
    title: document.name,
    excerpt: excerpt(
      level === "full" ? document.details : document.summary,
      result.terms
    ),
    tab: "Référence",
    level,
    expansion: document.expansion,
    variant: document.variant,
    hash: document.entryId,
  }
}

/** The search button of the Game header and its full-screen window. */
export function SearchDialog({ game }: { game: Game }) {
  const session = useSession()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState("")
  const [index, setIndex] = useState<MiniSearch<SearchDocument>>()
  // The result chosen: navigated to once the window has closed, so that
  // giving back focus and scrolling doesn't move the page after the jump.
  const chosen = useRef<Hit>(undefined)

  useEffect(() => {
    if (open) void loadIndex(game.slug).then(setIndex)
  }, [open, game.slug])

  const trimmed = query.trim()
  const hits =
    index && trimmed
      ? index
          .search(trimmed, {
            filter: (result) =>
              isBlockShown(result as SearchResult & SearchDocument, session),
          })
          .map((result) => toHit(result, game))
      : []

  function go(hit: Hit) {
    const params = { gameSlug: game.slug }
    const search = hit.level === "full" ? { level: "full" as const } : {}
    if (hit.sectionId)
      void navigate({
        to: "/$gameSlug/rules/$sectionId",
        params: { ...params, sectionId: hit.sectionId },
        search,
        hash: hit.hash,
      })
    else
      void navigate({
        to: "/$gameSlug/reference",
        params,
        search,
        hash: hit.hash,
      })
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(isOpen) => {
        if (isOpen) chosen.current = undefined
        setOpen(isOpen)
      }}
      onOpenChangeComplete={(isOpen) => {
        const hit = chosen.current
        if (isOpen || !hit) return
        chosen.current = undefined
        go(hit)
      }}
    >
      <DialogTrigger
        render={
          <Button
            variant="ghost"
            aria-label="Rechercher"
            className="size-11 rounded-full bg-black/40 text-white hover:bg-black/55 hover:text-white focus-visible:ring-white dark:hover:bg-black/55 [&_svg:not([class*='size-'])]:size-5"
          />
        }
      >
        <Search aria-hidden />
      </DialogTrigger>
      <DialogContent
        initialFocus="#search-query"
        // Full screen, its content in the app's `max-w-xl` column, the
        // « Fermer » button (its last child) at the column's right edge.
        className="inset-0 top-0 left-0 flex h-dvh max-w-none translate-x-0 translate-y-0 flex-col gap-3 overflow-y-auto rounded-none bg-background px-[max(1rem,calc((100vw-36rem)/2+1rem))] py-4 ring-0 sm:max-w-none data-open:zoom-in-100 data-closed:zoom-out-100 [&>button:last-child]:right-[max(0.5rem,calc((100vw-36rem)/2+0.5rem))]"
      >
        <DialogTitle className="pr-10 text-lg font-extrabold">
          Rechercher
        </DialogTitle>
        <input
          id="search-query"
          type="search"
          aria-label="Rechercher dans les règles"
          placeholder="Rechercher dans les règles"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          className="h-11 w-full shrink-0 rounded-full border-0 bg-card px-5 text-base shadow-field outline-none placeholder:text-muted-foreground focus-visible:ring-3 focus-visible:ring-ring/50 [&::-webkit-search-cancel-button]:appearance-none"
        />
        {index && trimmed && hits.length === 0 && (
          <p className="rounded-xl bg-card p-4 text-muted-foreground shadow-card">
            Aucun résultat pour « {trimmed} ».
          </p>
        )}
        {hits.length > 0 && (
          <ul aria-label="Résultats" className="flex flex-col gap-2">
            {hits.map((hit) => (
              <li key={hit.id}>
                <HitLink
                  game={game}
                  hit={hit}
                  onChoose={() => {
                    chosen.current = hit
                    setOpen(false)
                  }}
                />
              </li>
            ))}
          </ul>
        )}
      </DialogContent>
    </Dialog>
  )
}

/** A result: its title, Tab, level, badge and excerpt, linking to it. */
function HitLink({
  game,
  hit,
  onChoose,
}: {
  game: Game
  hit: Hit
  onChoose: () => void
}) {
  const expansion = game.expansions.find(({ id }) => id === hit.expansion)
  const variant = game.variants.find(({ id }) => id === hit.variant)
  const params = { gameSlug: game.slug }
  const search = hit.level === "full" ? { level: "full" as const } : {}
  const className =
    "flex flex-col gap-1 rounded-xl bg-card p-4 text-sm shadow-card"
  const onClick = (event: MouseEvent) => {
    event.preventDefault()
    onChoose()
  }
  const content = (
    <>
      <span className="text-base font-extrabold">{hit.title}</span>
      <span className="text-xs font-semibold text-muted-foreground">
        {hit.tab} · {hit.level === "full" ? "Règles complètes" : "Synthèse"}
      </span>
      {(expansion || variant) && (
        <span className="flex flex-wrap gap-1.5">
          {expansion && <ExpansionBadge expansion={expansion} />}
          {variant && <VariantBadge variant={variant} />}
        </span>
      )}
      <span className="text-muted-foreground">{hit.excerpt}</span>
    </>
  )

  return hit.sectionId ? (
    <Link
      to="/$gameSlug/rules/$sectionId"
      params={{ ...params, sectionId: hit.sectionId }}
      search={search}
      hash={hit.hash}
      onClick={onClick}
      className={className}
    >
      {content}
    </Link>
  ) : (
    <Link
      to="/$gameSlug/reference"
      params={params}
      search={search}
      hash={hit.hash}
      onClick={onClick}
      className={className}
    >
      {content}
    </Link>
  )
}
