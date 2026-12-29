import type { Options } from "minisearch"

import type { Level } from "../index.ts"

/** A Block at one level: its Synthèse or its Règles complètes. */
export interface BlockDocument {
  /** `block:<blockId>:<level>`. */
  id: string
  kind: "block"
  blockId: string
  sectionId: string
  level: Level
  title: string
  text: string
  expansion?: string
  variant?: string
}

/** A Fiche, both levels in one document. */
export interface EntryDocument {
  /** `entry:<entryId>`. */
  id: string
  kind: "entry"
  entryId: string
  name: string
  summary: string
  details: string
  expansion?: string
  variant?: string
}

export type SearchDocument = BlockDocument | EntryDocument

/** Lowercase, without accents: « Chaînage » and « chainage » are one term. */
export function foldTerm(term: string): string {
  return term
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
}

/**
 * The MiniSearch options of every index: to build it at build time and to
 * load it with `MiniSearch.loadJSON` in the app.
 */
export const searchOptions: Options<SearchDocument> = {
  fields: ["title", "name", "text", "summary", "details"],
  storeFields: [
    "kind",
    "blockId",
    "sectionId",
    "level",
    "title",
    "text",
    "entryId",
    "name",
    "summary",
    "details",
    "expansion",
    "variant",
  ],
  processTerm: foldTerm,
  searchOptions: {
    boost: { title: 3, name: 3 },
    prefix: true,
    fuzzy: 0.2,
  },
}
