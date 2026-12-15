import { createFileRoute } from "@tanstack/react-router"

import { EmptyTab } from "@/components/empty-tab"

export const Route = createFileRoute("/$gameSlug/tools")({
  component: ToolsPage,
})

function ToolsPage() {
  return (
    <EmptyTab title="Outils">Les Outils de ce jeu arrivent bientôt.</EmptyTab>
  )
}
