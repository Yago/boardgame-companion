import { createFileRoute } from "@tanstack/react-router"
import { ToolProvider, useSession } from "@workspace/game-kit"
import { Suspense } from "react"

import { CurrentLink } from "@/components/current-link"
import { EmptyTab } from "@/components/empty-tab"

export const Route = createFileRoute("/$gameSlug/tools")({
  validateSearch: (search: Record<string, unknown>): { tool?: string } =>
    typeof search.tool === "string" ? { tool: search.tool } : {},
  component: ToolsPage,
})

function ToolsPage() {
  const { game } = Route.useRouteContext()
  const { level, tool: toolId } = Route.useSearch()
  const { expansions } = useSession()
  const tools = game.tools.filter(({ requires = [] }) =>
    requires.every((id) => expansions.includes(id))
  )
  const tool = tools.find(({ id }) => id === toolId) ?? tools[0]

  if (!tool)
    return (
      <EmptyTab title="Outils">Les Outils de ce jeu arrivent bientôt.</EmptyTab>
    )

  return (
    <>
      <nav
        aria-label="Outils"
        className="-mx-4 flex gap-2 overflow-x-auto px-4"
      >
        {tools.map(({ id, name }) => (
          <CurrentLink
            key={id}
            to="/$gameSlug/tools"
            params={{ gameSlug: game.slug }}
            search={level ? { level, tool: id } : { tool: id }}
            current={id === tool.id ? "page" : undefined}
            className="flex min-h-11 shrink-0 items-center rounded-full px-3.5 text-sm font-semibold whitespace-nowrap text-muted-foreground aria-[current=page]:bg-accent aria-[current=page]:text-accent-foreground"
          >
            {name}
          </CurrentLink>
        ))}
      </nav>
      <section
        key={tool.id}
        aria-labelledby={`${tool.id}-title`}
        className="flex flex-col gap-3"
      >
        <h2 id={`${tool.id}-title`} className="text-lg">
          {tool.name}
        </h2>
        <ToolProvider tool={tool}>
          <Suspense
            fallback={
              <p className="text-muted-foreground">Chargement de l’Outil…</p>
            }
          >
            <tool.component />
          </Suspense>
        </ToolProvider>
      </section>
    </>
  )
}
