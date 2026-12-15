import { createFileRoute } from "@tanstack/react-router"

import { EmptyTab } from "@/components/empty-tab"
import { LevelToggle } from "@/components/level-toggle"

export const Route = createFileRoute("/$gameSlug/reference")({
  component: ReferencePage,
})

function ReferencePage() {
  return (
    <>
      <LevelToggle />
      <EmptyTab title="Référence">
        Les Fiches de ce jeu arrivent bientôt.
      </EmptyTab>
    </>
  )
}
