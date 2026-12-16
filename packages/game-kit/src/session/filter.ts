import type { BlockProps } from "../index.ts"
import type { Session } from "./store.ts"

/** Whether a Block shows in this Session: its Expansion or Variant is active. */
export function isBlockShown(
  { expansion, variant }: Pick<BlockProps, "expansion" | "variant">,
  session: Pick<Session, "expansions" | "variants">
): boolean {
  if (expansion !== undefined && !session.expansions.includes(expansion))
    return false
  if (variant !== undefined && !session.variants.includes(variant)) return false
  return true
}
