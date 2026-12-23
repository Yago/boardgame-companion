import { createFileRoute, getRouteApi } from "@tanstack/react-router"
import { isBlockShown, useSession } from "@workspace/game-kit"

import { EmptyTab } from "@/components/empty-tab"
import { EntryCard } from "@/components/entry-card"
import { LevelToggle } from "@/components/level-toggle"
import { RulesContent } from "@/components/rules-content"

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
      <RulesContent
        level={level ?? "summary"}
        entries={reference.flatMap(({ entries }) => entries)}
      >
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
                level={level ?? "summary"}
              />
            ))}
          </section>
        ))}
      </RulesContent>
    </>
  )
}
