import { useSearch } from "@tanstack/react-router"

import { CurrentLink } from "@/components/current-link"

const option =
  "flex-1 rounded-full px-3 py-1.5 text-center text-sm font-semibold text-muted-foreground aria-[current=true]:bg-card aria-[current=true]:text-accent-foreground aria-[current=true]:shadow-raised dark:aria-[current=true]:bg-accent"

/** Segmented control between Synthèse and Règles complètes, kept in the URL. */
export function LevelToggle() {
  const level = useSearch({ strict: false, select: (search) => search.level })

  return (
    <div
      role="group"
      aria-label="Niveau de lecture"
      className="flex rounded-full bg-muted p-1"
    >
      <CurrentLink
        to="."
        search={{}}
        current={level !== "full" ? "true" : undefined}
        className={option}
      >
        Synthèse
      </CurrentLink>
      <CurrentLink
        to="."
        search={{ level: "full" }}
        current={level === "full" ? "true" : undefined}
        className={option}
      >
        Règles complètes
      </CurrentLink>
    </div>
  )
}
