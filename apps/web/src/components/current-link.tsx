import { createLink } from "@tanstack/react-router"
import type { ComponentPropsWithRef } from "react"

/** An anchor whose `aria-current` comes from `current`, not from the router's own matching. */
function CurrentAnchor({
  current,
  ...props
}: ComponentPropsWithRef<"a"> & { current?: "page" | "true" }) {
  return <a {...props} aria-current={current} />
}

/** A router Link that marks itself current only when told to. */
export const CurrentLink = createLink(CurrentAnchor)
