import { createFileRoute, getRouteApi, notFound } from "@tanstack/react-router"

import { CurrentLink } from "@/components/current-link"
import { LevelToggle } from "@/components/level-toggle"
import { RulesContent } from "@/components/rules-content"

const gameRoute = getRouteApi("/$gameSlug")

export const Route = createFileRoute("/$gameSlug/rules/$sectionId")({
  loader: async ({ context, params }) => {
    const section = context.game.sections.find(
      ({ id }) => id === params.sectionId
    )
    if (!section) throw notFound()
    const { default: Content } = await section.content()
    return { Content }
  },
  component: SectionPage,
})

function SectionPage() {
  const { game } = Route.useRouteContext()
  const { Content } = Route.useLoaderData()
  const { sectionId } = Route.useParams()
  const { level } = Route.useSearch()
  const { reference } = gameRoute.useLoaderData()

  return (
    <>
      <LevelToggle />
      <nav
        aria-label="Sections"
        className="-mx-4 flex gap-2 overflow-x-auto px-4"
      >
        {game.sections.map((section) => (
          <CurrentLink
            key={section.id}
            to="/$gameSlug/rules/$sectionId"
            params={{ gameSlug: game.slug, sectionId: section.id }}
            search={level ? { level } : {}}
            current={section.id === sectionId ? "page" : undefined}
            className="shrink-0 rounded-full px-3.5 py-1.5 text-sm font-semibold whitespace-nowrap text-muted-foreground aria-[current=page]:bg-accent aria-[current=page]:text-accent-foreground"
          >
            {section.name}
          </CurrentLink>
        ))}
      </nav>
      <RulesContent
        level={level ?? "summary"}
        entries={reference.flatMap(({ entries }) => entries)}
      >
        <Content />
      </RulesContent>
    </>
  )
}
