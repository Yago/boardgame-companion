import { useRouteContext } from "@tanstack/react-router"
import type { Level, LoadedReferenceEntry } from "@workspace/game-kit"

import { RulebookLink } from "@/components/rules-content"
import { ExpansionBadge, VariantBadge } from "@/components/session-badge"

/** Tallest a non-square visual shows, in CSS pixels. */
const MAX_VISUAL_HEIGHT = 192

/**
 * A Fiche: its visual, its name and its « p. N », then its text at the
 * current level. A square visual is a pictogram, beside the name; any other
 * (a card, a token…) shows larger, under it. To render in a `RulesContent`.
 */
export function EntryCard({
  entry,
  level,
}: {
  entry: LoadedReferenceEntry
  level: Level
}) {
  const { game } = useRouteContext({ from: "/$gameSlug" })
  const expansion = game.expansions.find(({ id }) => id === entry.expansion)
  const variant = game.variants.find(({ id }) => id === entry.variant)
  const { src, width, height } = entry.image
  const isSquare = width === height
  const Text = level === "full" ? entry.details : entry.summary

  return (
    <article
      id={entry.id}
      aria-labelledby={`${entry.id}-title`}
      className="scroll-mt-4 rounded-xl bg-card p-4 shadow-card"
    >
      <div className="mb-2 flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-3">
          {isSquare && <img src={src} alt="" className="size-12 shrink-0" />}
          <h3 id={`${entry.id}-title`} className="text-lg font-extrabold">
            {entry.name}
          </h3>
        </div>
        {entry.page !== undefined && (
          <div className="-my-2.5 -mr-2 flex shrink-0">
            <RulebookLink
              page={entry.page}
              expansion={entry.expansion}
              rulebook={entry.rulebook}
            />
          </div>
        )}
      </div>
      {(expansion || variant) && (
        <div className="mb-2 flex flex-wrap gap-1.5">
          {expansion && <ExpansionBadge expansion={expansion} />}
          {variant && <VariantBadge variant={variant} />}
        </div>
      )}
      {!isSquare && (
        // Its size is known before it loads: the page doesn't move under an
        // anchor.
        <img
          src={src}
          alt=""
          width={width}
          height={height}
          style={{
            width: Math.min(width, (MAX_VISUAL_HEIGHT * width) / height),
          }}
          className="mx-auto mb-3 h-auto max-w-full rounded-lg"
        />
      )}
      <div className="flex flex-col gap-3">
        <Text />
      </div>
    </article>
  )
}
