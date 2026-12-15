import { createFileRoute } from "@tanstack/react-router"

import { EmptyTab } from "@/components/empty-tab"

export const Route = createFileRoute("/$gameSlug/video")({
  component: VideoPage,
})

function VideoPage() {
  return (
    <EmptyTab title="Vidéo de règles">
      La Vidéo de règles de ce jeu arrive bientôt.
    </EmptyTab>
  )
}
