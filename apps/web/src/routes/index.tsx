import { createFileRoute, Link } from "@tanstack/react-router"

import { games } from "@/games"

export const Route = createFileRoute("/")({
  component: Home,
})

function Home() {
  return (
    <main className="flex flex-col gap-4">
      <h1 className="text-2xl font-semibold">Mes jeux</h1>
      <ul className="flex flex-col gap-2">
        {games.map((game) => (
          <li key={game.slug}>
            <Link
              to="/$gameSlug/rules/$sectionId"
              params={{
                gameSlug: game.slug,
                sectionId: game.sections[0]?.id ?? "",
              }}
              className="underline"
            >
              {game.name}
            </Link>
          </li>
        ))}
      </ul>
    </main>
  )
}
