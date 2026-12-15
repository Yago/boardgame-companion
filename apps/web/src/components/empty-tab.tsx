import type { ReactNode } from "react"

/** A Tab without content yet: its title and a short notice in a card. */
export function EmptyTab({
  title,
  children,
}: {
  title: string
  children: ReactNode
}) {
  return (
    <div className="flex flex-col gap-3">
      <h2 className="text-lg">{title}</h2>
      <p className="rounded-xl bg-card p-4 text-muted-foreground shadow-card">
        {children}
      </p>
    </div>
  )
}
