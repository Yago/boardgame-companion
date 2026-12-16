import { createFileRoute, getRouteApi } from "@tanstack/react-router"
import { isBlockShown, useSession } from "@workspace/game-kit"
import type { Game, ReferenceEntry } from "@workspace/game-kit"

import { EmptyTab } from "@/components/empty-tab"
import { LevelToggle } from "@/components/level-toggle"
import { ExpansionBadge } from "@/components/session-badge"

const gameRoute = getRouteApi("/$gameSlug")

export const Route = createFileRoute("/$gameSlug/reference")({
  component: ReferencePage,
})

function ReferencePage() {
  const { game } = Route.useRouteContext()
  const { reference } = gameRoute.useLoaderData()
  const { level } = Route.useSearch()
  const session = useSession()
  const categories = reference
    .map(({ category, entries }) => ({
      category,
      entries: entries.filter((entry) => isBlockShown(entry, session)),
    }))
    .filter(({ entries }) => entries.length > 0)

  if (game.reference.length === 0)
    return (
      <>
        <LevelToggle />
        <EmptyTab title="Référence">
          Les Fiches de ce jeu arrivent bientôt.
        </EmptyTab>
      </>
    )

  return (
    <>
      <LevelToggle />
      {categories.map(({ category, entries }) => (
        <section
          key={category.id}
          aria-labelledby={`${category.id}-title`}
          className="flex flex-col gap-3"
        >
          <h2 id={`${category.id}-title`} className="text-lg font-extrabold">
            {category.name}
          </h2>
          {entries.map((entry) => (
            <EntryCard
              key={entry.id}
              entry={entry}
              game={game}
              text={level === "full" ? entry.details : entry.summary}
            />
          ))}
        </section>
      ))}
    </>
  )
}

/** A Fiche: its visual, its name, then its text at the current level. */
function EntryCard({
  entry,
  game,
  text,
}: {
  entry: ReferenceEntry
  game: Game
  text: string
}) {
  const expansion = game.expansions.find(({ id }) => id === entry.expansion)

  return (
    <article
      id={entry.id}
      aria-labelledby={`${entry.id}-title`}
      className="scroll-mt-4 rounded-xl bg-card p-4 shadow-card"
    >
      <div className="mb-2 flex items-center gap-3">
        <img src={entry.image} alt="" className="size-12 shrink-0" />
        <h3 id={`${entry.id}-title`} className="text-lg font-extrabold">
          {entry.name}
        </h3>
      </div>
      {expansion && (
        <div className="mb-2 flex flex-wrap gap-1.5">
          <ExpansionBadge expansion={expansion} />
        </div>
      )}
      <div className="flex flex-col gap-3">
        {text.split(/\n\s*\n/).map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
      </div>
    </article>
  )
}
