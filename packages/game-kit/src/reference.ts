import type { MDXContent } from "mdx/types"
import { z } from "zod"

/** A Fiche of the Reference Tab, one item of `reference/<category>.yaml`. */
export const referenceEntrySchema = z.object({
  /** Anchor and `<Symbol id>`, in English, e.g. "clay". */
  id: z.string().min(1),
  /** File name in the Game's `assets/`, e.g. "clay.webp". */
  image: z.string().min(1),
  /** French name, e.g. "Argile". */
  name: z.string().min(1),
  /**
   * Synthèse, in light Markdown with the Sections' MDX grammar: paragraphs,
   * bold, italic, lists and `<Symbol id="…" />`.
   */
  summary: z.string().min(1),
  /** Règles complètes, in the same light Markdown. */
  details: z.string().min(1),
  /** Page index in the Rulebook PDF (1 = first page of the file). */
  page: z.number().int().min(1).optional(),
  /** Id of the Rulebook `page` points to, instead of the default one. */
  rulebook: z.string().optional(),
  /** Id of the Expansion it belongs to: shown only while it is active. */
  expansion: z.string().optional(),
  /** Id of the Variant it belongs to: shown only while it is active. */
  variant: z.string().optional(),
})

/** A `reference/<category>.yaml` file: a list of Fiches. */
export const referenceFileSchema = z.array(referenceEntrySchema)

export type ReferenceEntry = z.infer<typeof referenceEntrySchema>

/** A Fiche as the app loads it: its visual resolved, its texts compiled. */
export type LoadedReferenceEntry = Omit<
  ReferenceEntry,
  "image" | "summary" | "details"
> & {
  /** URL of the visual and its size in the file, in pixels. */
  image: { src: string; width: number; height: number }
  summary: MDXContent
  details: MDXContent
}
