import type { BlockProps, FigureProps } from "../index.ts"
import type { Session } from "./store.ts"

/**
 * Whether a Block or a Fiche shows in this Session: its Expansion and its
 * Variant, if any, are active.
 */
export function isBlockShown(
  { expansion, variant }: Pick<BlockProps, "expansion" | "variant">,
  session: Pick<Session, "expansions" | "variants">
): boolean {
  if (expansion !== undefined && !session.expansions.includes(expansion))
    return false
  if (variant !== undefined && !session.variants.includes(variant)) return false
  return true
}

/**
 * The Expansion and Variant ids of a Figure's `hiddenWith`, e.g.
 * "pantheon agora".
 */
export function hiddenWithIds(hiddenWith: string | undefined): string[] {
  return hiddenWith?.split(/\s+/).filter(Boolean) ?? []
}

/**
 * Whether a Figure shows in this Session: no Expansion or Variant of its
 * `hiddenWith` is active.
 */
export function isFigureShown(
  { hiddenWith }: Pick<FigureProps, "hiddenWith">,
  session: Pick<Session, "expansions" | "variants">
): boolean {
  return !hiddenWithIds(hiddenWith).some(
    (id) => session.expansions.includes(id) || session.variants.includes(id)
  )
}
