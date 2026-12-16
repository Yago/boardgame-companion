import type { Expansion, Variant } from "@workspace/game-kit"
import { Badge } from "@workspace/ui/components/badge"

/** Badge of an active Expansion, on its color. */
export function ExpansionBadge({ expansion }: { expansion: Expansion }) {
  return (
    <Badge
      style={{ backgroundColor: expansion.color }}
      className="font-semibold text-white"
    >
      {expansion.name}
    </Badge>
  )
}

/** Badge of an active Variant, in a neutral style. */
export function VariantBadge({ variant }: { variant: Variant }) {
  return (
    <Badge variant="secondary" className="font-semibold">
      {variant.name}
    </Badge>
  )
}
