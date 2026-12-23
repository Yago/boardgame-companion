import {
  createFileRoute,
  Link,
  notFound,
  Outlet,
  useLocation,
} from "@tanstack/react-router"
import { SessionProvider, useSession } from "@workspace/game-kit"
import type { Game, Level } from "@workspace/game-kit"
import { BookOpen, CirclePlay, Shapes, Wrench } from "lucide-react"
import type { CSSProperties } from "react"

import { CurrentLink } from "@/components/current-link"
import { ExpansionBadge } from "@/components/session-badge"
import { SearchDialog } from "@/components/search-dialog"
import { SessionDialog } from "@/components/session-dialog"
import { findGame } from "@/games"
import { formatAge, formatDuration, formatPlayers } from "@/lib/game-meta"

export const Route = createFileRoute("/$gameSlug")({
  validateSearch: (search: Record<string, unknown>): { level?: Level } =>
    search.level === "full" ? { level: "full" } : {},
  beforeLoad: ({ params }) => {
    const game = findGame(params.gameSlug)
    if (!game) throw notFound()
    return { game }
  },
  loader: async ({ context }) => ({
    cover: (await context.game.cover.url()).default,
    // The Fiches serve both the Reference Tab and the Symbols of the Sections.
    reference: await Promise.all(
      context.game.reference.map(async (category) => ({
        category,
        entries: (await category.entries()).default,
      }))
    ),
  }),
  component: GameLayout,
})

function GameLayout() {
  const { game } = Route.useRouteContext()
  const { cover } = Route.useLoaderData()

  return (
    <SessionProvider game={game}>
      <GameHeader game={game} cover={cover} />
      <main className="flex flex-col gap-4 px-4 pt-4 pb-28">
        <Outlet />
      </main>
      <TabBar game={game} />
    </SessionProvider>
  )
}

function GameHeader({ game, cover }: { game: Game; cover: string }) {
  const session = useSession()
  const active = game.expansions.filter((expansion) =>
    session.expansions.includes(expansion.id)
  )

  return (
    <header
      style={{ "--game-accent": game.accent } as CSSProperties}
      className="relative isolate flex flex-col items-start gap-2 overflow-hidden rounded-b-[1.5rem] px-4 pt-1 pb-5 text-white"
    >
      <img
        src={cover}
        alt=""
        style={{ objectPosition: game.cover.position }}
        className="pointer-events-none absolute inset-0 -z-10 size-full object-cover"
      />
      {/* Light over the row of buttons, which have their own background, then
          dense enough from the name down for AA contrast over any image. */}
      <div className="pointer-events-none absolute inset-0 -z-10 bg-linear-to-b from-[color-mix(in_oklab,var(--game-accent)_85%,black)]/35 via-[color-mix(in_oklab,var(--game-accent)_70%,black)]/70 via-[3.75rem] to-[color-mix(in_oklab,var(--game-accent)_55%,black)]/90" />
      <div className="flex w-full items-center justify-between">
        <Link
          to="/"
          aria-label="Retour à Mes jeux"
          className="-ml-3 flex min-h-11 min-w-11 items-center justify-center rounded-full bg-black/40 text-2xl leading-none outline-none hover:bg-black/55 focus-visible:ring-3 focus-visible:ring-white"
        >
          ←
        </Link>
        <div className="flex items-center">
          <SearchDialog game={game} />
          <SessionDialog game={game} />
        </div>
      </div>
      <h1 className="text-[1.6rem] leading-tight">{game.name}</h1>
      <p className="rounded-xl bg-black/22 px-3 py-1.5 text-xs font-semibold">
        {formatPlayers(game)} · {formatDuration(game)} · {formatAge(game)}
      </p>
      {active.length > 0 && (
        <ul aria-label="Extensions actives" className="flex flex-wrap gap-1.5">
          {active.map((expansion) => (
            <li key={expansion.id}>
              <ExpansionBadge expansion={expansion} />
            </li>
          ))}
        </ul>
      )}
    </header>
  )
}

const tab =
  "flex flex-1 flex-col items-center gap-0.5 rounded-full py-1.5 text-xs font-semibold text-muted-foreground aria-[current=page]:bg-accent aria-[current=page]:text-accent-foreground [&_svg]:size-5"

function TabBar({ game }: { game: Game }) {
  const { level } = Route.useSearch()
  const pathname = useLocation({ select: (location) => location.pathname })
  const search = level ? { level } : {}
  const params = { gameSlug: game.slug }
  const at = (path: string) =>
    pathname === `/${game.slug}/${path}` ? "page" : undefined

  return (
    <nav
      aria-label="Onglets"
      className="fixed inset-x-4 bottom-4 mx-auto flex max-w-[34rem] rounded-full bg-card/92 p-1 shadow-float backdrop-blur"
    >
      <CurrentLink
        to="/$gameSlug/rules/$sectionId"
        params={{ ...params, sectionId: game.sections[0]?.id ?? "" }}
        search={search}
        current={
          pathname.startsWith(`/${game.slug}/rules/`) ? "page" : undefined
        }
        className={tab}
      >
        <BookOpen aria-hidden />
        Règles
      </CurrentLink>
      <CurrentLink
        to="/$gameSlug/reference"
        params={params}
        search={search}
        current={at("reference")}
        className={tab}
      >
        <Shapes aria-hidden />
        Référence
      </CurrentLink>
      <CurrentLink
        to="/$gameSlug/tools"
        params={params}
        search={search}
        current={at("tools")}
        className={tab}
      >
        <Wrench aria-hidden />
        Outils
      </CurrentLink>
      <CurrentLink
        to="/$gameSlug/video"
        params={params}
        search={search}
        current={at("video")}
        className={tab}
      >
        <CirclePlay aria-hidden />
        Vidéo
      </CurrentLink>
    </nav>
  )
}
