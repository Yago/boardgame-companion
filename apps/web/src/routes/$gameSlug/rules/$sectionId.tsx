import { createFileRoute, Link, notFound } from "@tanstack/react-router"
import type { Level } from "@workspace/game-kit"

import { RulesContent } from "@/components/rules-content"
import { findGame } from "@/games"

export const Route = createFileRoute("/$gameSlug/rules/$sectionId")({
  validateSearch: (search: Record<string, unknown>): { level?: Level } =>
    search.level === "full" ? { level: "full" } : {},
  loader: async ({ params }) => {
    const game = findGame(params.gameSlug)
    const section = game?.sections.find(({ id }) => id === params.sectionId)
    if (!game || !section) throw notFound()
    const { default: Content } = await section.content()
    return { game, section, Content }
  },
  component: SectionPage,
})

function SectionPage() {
  const { game, section, Content } = Route.useLoaderData()
  const { level = "summary" } = Route.useSearch()
  const other: Level = level === "summary" ? "full" : "summary"

  return (
    <main className="flex flex-col gap-4">
      <header className="flex flex-col gap-1">
        <Link to="/" className="text-sm underline">
          ← Mes jeux
        </Link>
        <p className="text-sm">{game.name}</p>
        <h1 className="text-2xl font-semibold">{section.name}</h1>
        <Link
          from={Route.fullPath}
          search={other === "full" ? { level: "full" } : {}}
          className="text-sm underline"
        >
          {other === "full" ? "Voir les Règles complètes" : "Voir la Synthèse"}
        </Link>
      </header>
      <RulesContent level={level}>
        <Content />
      </RulesContent>
    </main>
  )
}
