import type { MDXContent } from "mdx/types"

/** A Section of the Rules Tab: one MDX file of Blocks. */
export interface Section {
  /** URL segment, e.g. "setup". */
  id: string
  /** French label, e.g. "Mise en place". */
  name: string
  /** Loads the Section's compiled MDX. */
  content: () => Promise<{ default: MDXContent }>
}

/** A Game's manifest (`games/<slug>/game.ts`). */
export interface Game {
  /** URL segment and package name, e.g. "7-wonders-duel". */
  slug: string
  /** French display name. */
  name: string
  /** CSS hex color of the Game, e.g. "#b45309": tints its header only. */
  accent: string
  /** Player count range, e.g. { min: 2, max: 2 }. */
  players: { min: number; max: number }
  /** Typical play time, in minutes. */
  duration: number
  /** Minimum player age, in years. */
  age: number
  /** Sections of the Rules Tab, in reading order. */
  sections: Section[]
}

/** The reading level of a Block: Synthèse or Règles complètes. */
export type Level = "summary" | "full"

export const LEVELS: readonly Level[] = ["summary", "full"]

/** Props of `<Block>` in a Section's MDX. */
export interface BlockProps {
  id: string
  /** French title of the rule unit, e.g. "Chaînage". */
  title: string
  /** Page index in the Rulebook PDF (1 = first page of the file). */
  page?: number
}
