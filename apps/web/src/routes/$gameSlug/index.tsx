import { createFileRoute, redirect } from "@tanstack/react-router"

export const Route = createFileRoute("/$gameSlug/")({
  beforeLoad: ({ context, params, search }) => {
    throw redirect({
      to: "/$gameSlug/rules/$sectionId",
      params: {
        gameSlug: params.gameSlug,
        sectionId: context.game.sections[0]?.id ?? "",
      },
      search,
      replace: true,
    })
  },
})
