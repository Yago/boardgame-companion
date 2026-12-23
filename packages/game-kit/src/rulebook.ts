import type { ReferenceEntry, Rulebook } from "./index.ts"

/**
 * The Rulebook the `page` of a Block or a Fiche points to: the one a Fiche
 * names with `rulebook`, otherwise its Expansion's Rulebook, or without
 * Expansion the first Rulebook without one (the base Rulebook).
 */
export function rulebookFor<R extends Pick<Rulebook, "id" | "expansion">>(
  rulebooks: R[],
  { expansion, rulebook: id }: Pick<ReferenceEntry, "expansion" | "rulebook">
): R | undefined {
  if (id !== undefined) return rulebooks.find((rulebook) => rulebook.id === id)
  return rulebooks.find((rulebook) => rulebook.expansion === expansion)
}
