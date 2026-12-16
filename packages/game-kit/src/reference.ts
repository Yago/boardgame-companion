import { z } from "zod"

/** A Fiche of the Reference Tab, one item of `reference/<category>.yaml`. */
export const referenceEntrySchema = z.object({
  /** Anchor and `<Symbol id>`, in English, e.g. "clay". */
  id: z.string().min(1),
  /** File name in the Game's `assets/`, e.g. "clay.webp"; once loaded by the app, its URL. */
  image: z.string().min(1),
  /** French name, e.g. "Argile". */
  name: z.string().min(1),
  /** Synthèse: plain text, paragraphs split by a blank line. */
  summary: z.string().min(1),
  /** Règles complètes: plain text, paragraphs split by a blank line. */
  details: z.string().min(1),
  /** Id of the Expansion it belongs to: shown only while it is active. */
  expansion: z.string().optional(),
})

/** A `reference/<category>.yaml` file: a list of Fiches. */
export const referenceFileSchema = z.array(referenceEntrySchema)

export type ReferenceEntry = z.infer<typeof referenceEntrySchema>
