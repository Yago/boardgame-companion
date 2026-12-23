import { createFileRoute, Link } from "@tanstack/react-router"
import type { Game } from "@workspace/game-kit"
import { useState } from "react"

import { ThemeToggle } from "@/components/theme-toggle"
import { games } from "@/games"
import { formatDuration, formatPlayers, normalize } from "@/lib/game-meta"

export const Route = createFileRoute("/")({
  loader: async () => ({
    cards: await Promise.all(
      games.map(async (game) => ({
        game,
        cover: (await game.cover.url()).default,
      }))
    ),
  }),
  component: Home,
})

function Home() {
  const { cards } = Route.useLoaderData()
  const [query, setQuery] = useState("")
  const shown = cards.filter(({ game }) =>
    normalize(game.name).includes(normalize(query.trim()))
  )

  return (
    <main className="flex flex-col pb-8">
      <header className="flex items-center justify-between gap-2 px-4 pt-9 pb-2">
        <h1 className="text-[2.1rem]">Mes jeux</h1>
        <ThemeToggle />
      </header>
      <div className="sticky top-0 z-10 bg-background px-4 py-3">
        <input
          type="search"
          aria-label="Filtrer les jeux"
          placeholder="Filtrer par nom"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          className="h-11 w-full rounded-full border-0 bg-card px-5 shadow-field outline-none placeholder:text-muted-foreground focus-visible:ring-3 focus-visible:ring-ring/50"
        />
      </div>
      {shown.length === 0 ? (
        <p className="px-4 py-6 text-muted-foreground">
          Aucun jeu ne correspond à « {query.trim()} ».
        </p>
      ) : (
        <ul className="flex flex-col gap-5 px-4 pt-2">
          {shown.map(({ game, cover }) => (
            <li key={game.slug}>
              <GameCard game={game} cover={cover} />
            </li>
          ))}
        </ul>
      )}
    </main>
  )
}

function GameCard({ game, cover }: { game: Game; cover: string }) {
  return (
    <Link
      to="/$gameSlug/rules/$sectionId"
      params={{ gameSlug: game.slug, sectionId: game.sections[0]?.id ?? "" }}
      className="relative block aspect-square scroll-mt-20 overflow-hidden rounded-[1.25rem] bg-card shadow-card outline-none focus-visible:ring-3 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
    >
      <img src={cover} alt="" className="size-full object-cover" />
      {/* The scrim fades out in the top padding only: behind the text it stays
          at 60% black or more, for AA contrast over any image. */}
      <span className="absolute inset-x-0 bottom-0 flex flex-col bg-linear-to-t from-black/80 via-black/60 via-[calc(100%-5rem)] to-transparent px-5 pt-20 pb-4 text-white">
        <span className="text-2xl leading-tight font-extrabold tracking-tight">
          {game.name}
        </span>
        <span className="font-semibold">
          {formatPlayers(game)} · {formatDuration(game)}
        </span>
      </span>
    </Link>
  )
}
