import { createContext, use, useCallback, useMemo, type ReactNode } from "react"
import { useStore } from "zustand"

import type { Game, Player, Tool } from "../index.ts"
import { createSessionStore, EMPTY_SESSION, toolState } from "./store.ts"

/** The app's single Session store, in localStorage. */
const sessionStore = createSessionStore(() => localStorage)

const GameContext = createContext<Game | null>(null)
const ToolContext = createContext<Pick<Tool, "id" | "version"> | null>(null)

/** Sets the current Game, whose Session the hooks below read. */
export function SessionProvider({
  game,
  children,
}: {
  game: Game
  children?: ReactNode
}) {
  return <GameContext value={game}>{children}</GameContext>
}

/** Sets the current Tool, whose state `useSessionToolState` holds. */
export function ToolProvider({
  tool,
  children,
}: {
  tool: Pick<Tool, "id" | "version">
  children?: ReactNode
}) {
  return <ToolContext value={tool}>{children}</ToolContext>
}

function useGameSlug(): string {
  const game = use(GameContext)
  if (!game) throw new Error("Ce hook doit être appelé sous <SessionProvider>.")
  return game.slug
}

/** The current Game's Session, with the actions of the Partie window. */
export function useSession() {
  const slug = useGameSlug()
  const session = useStore(
    sessionStore,
    (state) => state.sessions[slug] ?? EMPTY_SESSION
  )

  return useMemo(() => {
    const actions = sessionStore.getState()
    return {
      expansions: session.expansions,
      variants: session.variants,
      players: session.players,
      setExpansion: (id: string, active: boolean) =>
        actions.setExpansion(slug, id, active),
      setVariant: (id: string, active: boolean) =>
        actions.setVariant(slug, id, active),
      setPlayers: (players: Player[]) => actions.setPlayers(slug, players),
      newSession: () => actions.newSession(slug),
    }
  }, [slug, session])
}

/** Like `useState`, persisted in the Session under the current Tool. */
export function useSessionToolState<T>(
  initial: T
): [T, (next: T | ((previous: T) => T)) => void] {
  const slug = useGameSlug()
  const tool = use(ToolContext)
  if (!tool) throw new Error("Ce hook doit être appelé sous <ToolProvider>.")
  const { id, version } = tool

  const session = useStore(sessionStore, (state) => state.sessions[slug])
  const state = toolState(session, id, version, initial)

  const setState = useCallback(
    (next: T | ((previous: T) => T)) => {
      const store = sessionStore.getState()
      const value =
        typeof next === "function"
          ? (next as (previous: T) => T)(
              store.readToolState(slug, id, version, initial)
            )
          : next
      store.writeToolState(slug, id, version, value)
    },
    [slug, id, version, initial]
  )

  return [state, setState]
}
