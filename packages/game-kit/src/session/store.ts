import {
  createJSONStorage,
  persist,
  type StateStorage,
} from "zustand/middleware"
import { createStore } from "zustand/vanilla"

import type { Player } from "../index.ts"

/** A Tool's stored state, with the Tool version that wrote it. */
export interface ToolState {
  version: number
  state: unknown
}

/** The ongoing Partie of one Game. */
export interface Session {
  /** Ids of the active Expansions. */
  expansions: string[]
  /** Ids of the active Variants. */
  variants: string[]
  players: Player[]
  /** State of each Tool, by Tool id. */
  tools: Record<string, ToolState>
}

/** The Session of a Game that has none yet. */
export const EMPTY_SESSION: Session = {
  expansions: [],
  variants: [],
  players: [],
  tools: {},
}

export interface SessionState {
  /** One Session per Game, by Game slug. */
  sessions: Record<string, Session>
  setExpansion: (slug: string, id: string, active: boolean) => void
  setVariant: (slug: string, id: string, active: boolean) => void
  setPlayers: (slug: string, players: Player[]) => void
  /** The Tool's state, or `initial` if none is stored for this version. */
  readToolState: <T>(slug: string, id: string, version: number, initial: T) => T
  writeToolState: (
    slug: string,
    id: string,
    version: number,
    state: unknown
  ) => void
  /** « Nouvelle partie » : clears the Tools, keeps everything else. */
  newSession: (slug: string) => void
}

/** Reads a Tool's state from a Session, discarding another version's. */
export function toolState<T>(
  session: Session | undefined,
  id: string,
  version: number,
  initial: T
): T {
  const stored = session?.tools[id]
  return stored && stored.version === version ? (stored.state as T) : initial
}

function toggle(ids: string[], id: string, active: boolean): string[] {
  const others = ids.filter((other) => other !== id)
  return active ? [...others, id] : others
}

/** A Session store persisted in `storage` (localStorage in the app). */
export function createSessionStore(storage: () => StateStorage) {
  return createStore<SessionState>()(
    persist(
      (set, get) => {
        const update = (slug: string, change: (session: Session) => Session) =>
          set((state) => ({
            sessions: {
              ...state.sessions,
              [slug]: change(state.sessions[slug] ?? EMPTY_SESSION),
            },
          }))

        return {
          sessions: {},
          setExpansion: (slug, id, active) =>
            update(slug, (session) => ({
              ...session,
              expansions: toggle(session.expansions, id, active),
            })),
          setVariant: (slug, id, active) =>
            update(slug, (session) => ({
              ...session,
              variants: toggle(session.variants, id, active),
            })),
          setPlayers: (slug, players) =>
            update(slug, (session) => ({ ...session, players })),
          readToolState: (slug, id, version, initial) =>
            toolState(get().sessions[slug], id, version, initial),
          writeToolState: (slug, id, version, state) =>
            update(slug, (session) => ({
              ...session,
              tools: { ...session.tools, [id]: { version, state } },
            })),
          newSession: (slug) =>
            update(slug, (session) => ({ ...session, tools: {} })),
        }
      },
      {
        name: "sessions",
        storage: createJSONStorage(storage),
        partialize: (state) => ({ sessions: state.sessions }),
      }
    )
  )
}

export type SessionStore = ReturnType<typeof createSessionStore>
