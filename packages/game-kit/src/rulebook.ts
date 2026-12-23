import type { BlockProps, Rulebook } from "./index.ts"

/**
 * The Rulebook the `page` of a Block or a Fiche points to: its Expansion's
 * Rulebook, or without Expansion the first Rulebook without one (the base
 * Rulebook).
 */
export function rulebookFor<R extends Pick<Rulebook, "id" | "expansion">>(
  rulebooks: R[],
  { expansion }: Pick<BlockProps, "expansion">
): R | undefined {
  return rulebooks.find((rulebook) => rulebook.expansion === expansion)
}
