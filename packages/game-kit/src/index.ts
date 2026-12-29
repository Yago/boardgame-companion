import type { MDXContent } from "mdx/types"
import type { ComponentType } from "react"

import type { LoadedReferenceEntry } from "./reference.ts"

/** A Section of the Rules Tab: one MDX file of Blocks. */
export interface Section {
  /** URL segment, e.g. "setup". */
  id: string
  /** French label, e.g. "Mise en place". */
  name: string
  /** Loads the Section's compiled MDX. */
  content: () => Promise<{ default: MDXContent }>
}

/** A category of the Reference Tab: one `reference/<id>.yaml` file of Fiches. */
export interface ReferenceCategory {
  /** File name without extension, e.g. "resources". */
  id: string
  /** French label, e.g. "Ressources". */
  name: string
  /** Loads the category's Fiches, visuals resolved and texts compiled. */
  entries: () => Promise<{ default: LoadedReferenceEntry[] }>
}

/** An Extension of a Game, which the Session can turn on. */
export interface Expansion {
  /** Code name, e.g. "pantheon": what a Block's `expansion` cites. */
  id: string
  /** French label, e.g. "Pantheon". */
  name: string
  /** CSS hex color of its badges, readable under white text. */
  color: string
}

/** A Variant of a Game's rules, which the Session can turn on. */
export interface Variant {
  /** Code name: what the `variant` of a Block or a Fiche cites. */
  id: string
  /** French label. */
  name: string
}

/** The Cover of a Game: its box illustration, without title or frame. */
export interface Cover {
  /** File name in the Game's `assets/`, e.g. "cover.webp". */
  file: string
  /** Loads the URL of `./assets/<file>`. */
  url: () => Promise<{ default: string }>
  /**
   * CSS `object-position` of the Cover in the Game header, which crops it,
   * e.g. "50% 65%"; centered by default.
   */
  position?: string
}

/** A Rulebook of a Game: the PDF of one box, with its provenance. */
export interface Rulebook {
  /** URL segment, e.g. "base". */
  id: string
  /** French label of the box, e.g. "Jeu de base". */
  name: string
  /** File name in the Game's `rulebooks/`, e.g. "base.pdf". */
  file: string
  /** Loads the URL of `./rulebooks/<file>`. */
  url: () => Promise<{ default: string }>
  /** BCP 47 code of its language, e.g. "fr". */
  language: string
  /** URL it was downloaded from. */
  source: string
  /** Date it was downloaded, as YYYY-MM-DD. */
  retrieved: string
  /** Id of the Expansion it covers; none for the base box. */
  expansion?: string
}

/** A chapter of a rules video. */
export interface VideoChapter {
  /** Start, in whole seconds from the start of the video. */
  time: number
  /** French label, e.g. "Mise en place". */
  name: string
  /** Id of the Block it explains, which links to it. */
  block?: string
}

/** A rules video of a Game: an external YouTube video, split into chapters. */
export interface RulesVideo {
  /** YouTube id, e.g. "VjTToH-E8MQ". */
  youtubeId: string
  /** Its title on YouTube. */
  name: string
  /** YouTube channel that publishes it, e.g. "Repos Production". */
  channel: string
  /** Length, in seconds. */
  duration: number
  /** Chapters, in playing order. */
  chapters: VideoChapter[]
}

/** A per-game Tool of the Tools Tab. */
export interface Tool {
  id: string
  /** French label. */
  name: string
  /** Version of its state: a stored state of another version is discarded. */
  version: number
  component: ComponentType
  /** Ids of the Expansions it needs. */
  requires?: string[]
}

/** A Player of the Session, named once and shared by every Tool. */
export interface Player {
  id: string
  name: string
}

/** A Game's manifest (`games/<slug>/game.ts`). */
export interface Game {
  /** URL segment and package name, e.g. "7-wonders-duel". */
  slug: string
  /** French display name. */
  name: string
  /** CSS hex color of the Game, e.g. "#b45309": tints its header only. */
  accent: string
  /** Illustration that stands for the Game in the app. */
  cover: Cover
  /** Player count range, e.g. { min: 2, max: 2 }. */
  players: { min: number; max: number }
  /** Typical play time, in minutes. */
  duration: number
  /** Minimum player age, in years. */
  age: number
  /** Sections of the Rules Tab, in reading order. */
  sections: Section[]
  /** Categories of the Reference Tab, in reading order. */
  reference: ReferenceCategory[]
  expansions: Expansion[]
  variants: Variant[]
  tools: Tool[]
  /** Rulebooks, one per box: the base one first. */
  rulebooks: Rulebook[]
  /** Rules videos of the Video Tab: the first one shows by default. */
  videos: RulesVideo[]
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
  /** Id of the Rulebook `page` points to, instead of the default one. */
  rulebook?: string
  /** Id of the Expansion it belongs to: shown only while it is active. */
  expansion?: string
  /** Id of the Variant it belongs to: shown only while it is active. */
  variant?: string
}

/** Props of `<Figure>` in a Section's MDX: a visual of the Rulebook. */
export interface FigureProps {
  /** URL of the image, imported from the Game's `assets/`. */
  src: string
  /** French description of what the visual shows. */
  alt: string
  /**
   * Space-separated ids of the Expansions and Variants that hide it: a base
   * visual that an active one contradicts, e.g. "pantheon".
   */
  hiddenWith?: string
}

/** Props of `<Symbol>` in a Section or a Fiche: the pictogram of a Fiche. */
export interface SymbolProps {
  /** Id of the Fiche. */
  id: string
}

export type { LoadedReferenceEntry, ReferenceEntry } from "./reference.ts"
export type { Session, ToolState } from "./session/store.ts"
export { rulebookFor } from "./rulebook.ts"
export { chapterFor } from "./video.ts"
export { isBlockShown, isFigureShown } from "./session/filter.ts"
export {
  SessionProvider,
  ToolProvider,
  useSession,
  useSessionToolState,
} from "./session/react.tsx"
