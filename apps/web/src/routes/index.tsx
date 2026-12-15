import { createFileRoute, Link } from "@tanstack/react-router"
import type { Game } from "@workspace/game-kit"
import { useState, type CSSProperties } from "react"

import { ThemeToggle } from "@/components/theme-toggle"
import { games } from "@/games"
import {
  formatDuration,
  formatPlayers,
  initials,
  normalize,
} from "@/lib/game-meta"

export const Route = createFileRoute("/")({
  component: Home,
})

function Home() {
  const [query, setQuery] = useState("")
  const shown = games.filter((game) =>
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
        <ul className="flex flex-col divide-y divide-border px-4">
          {shown.map((game) => (
            <li key={game.slug}>
              <GameRow game={game} />
            </li>
          ))}
        </ul>
      )}
    </main>
  )
}

function GameRow({ game }: { game: Game }) {
  return (
    <Link
      to="/$gameSlug/rules/$sectionId"
      params={{ gameSlug: game.slug, sectionId: game.sections[0]?.id ?? "" }}
      className="flex items-center gap-4 py-3"
    >
      <span
        aria-hidden
        style={{ "--game-accent": game.accent } as CSSProperties}
        className="flex h-14 w-11 shrink-0 items-center justify-center rounded-lg bg-linear-to-b from-(--game-accent) to-[color-mix(in_oklab,var(--game-accent)_70%,black)] text-sm font-extrabold text-white shadow-thumb"
      >
        {initials(game)}
      </span>
      <span className="flex flex-col">
        <span className="font-bold">{game.name}</span>
        <span className="text-sm text-muted-foreground">
          {formatPlayers(game)} · {formatDuration(game)}
        </span>
      </span>
    </Link>
  )
}
