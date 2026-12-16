import { createFileRoute, notFound } from "@tanstack/react-router"

import { RulebookViewer } from "@/components/rulebook-viewer"

export const Route = createFileRoute("/$gameSlug/rulebooks/$rulebookId")({
  // A page that isn't an integer from 1 means the first page.
  validateSearch: (search: Record<string, unknown>): { page?: number } => {
    const page = Number(search.page)
    return Number.isInteger(page) && page >= 1 ? { page } : {}
  },
  loader: async ({ context, params }) => {
    const rulebook = context.game.rulebooks.find(
      ({ id }) => id === params.rulebookId
    )
    if (!rulebook) throw notFound()
    const { default: url } = await rulebook.url()
    return { rulebook, url }
  },
  component: RulebookPage,
})

function RulebookPage() {
  const { rulebook, url } = Route.useLoaderData()
  const { page = 1 } = Route.useSearch()
  const navigate = Route.useNavigate()

  return (
    <RulebookViewer
      rulebook={rulebook}
      url={url}
      page={page}
      onPageChange={(page) =>
        navigate({ search: (search) => ({ ...search, page }) })
      }
    />
  )
}
