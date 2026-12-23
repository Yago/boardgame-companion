import { Link } from "@tanstack/react-router"
import type { Game } from "@workspace/game-kit"
import { isBlockShown, useSession } from "@workspace/game-kit"
import { Button } from "@workspace/ui/components/button"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@workspace/ui/components/dialog"
import { Switch } from "@workspace/ui/components/switch"
import { useState } from "react"

import { OfflineButton } from "@/components/offline-button"

function SwitchList({
  title,
  items,
  active,
  onChange,
}: {
  title: string
  items: { id: string; name: string }[]
  active: string[]
  onChange: (id: string, active: boolean) => void
}) {
  if (items.length === 0) return null
  return (
    <section aria-label={title} className="flex flex-col gap-1">
      <h3 className="text-sm font-bold text-muted-foreground">{title}</h3>
      {items.map((item) => (
        <label
          key={item.id}
          className="flex min-h-11 items-center justify-between gap-3 text-base font-semibold"
        >
          {item.name}
          <Switch
            checked={active.includes(item.id)}
            onCheckedChange={(checked) => onChange(item.id, checked)}
          />
        </label>
      ))}
    </section>
  )
}

/**
 * The Partie window: the Session's Expansions, Variants and Rulebooks (the
 * base ones and those of its active Expansions), the offline button and
 * « Nouvelle partie ».
 */
export function SessionDialog({ game }: { game: Game }) {
  const session = useSession()
  const [open, setOpen] = useState(false)
  const rulebooks = game.rulebooks.filter((rulebook) =>
    isBlockShown(rulebook, session)
  )

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={
          <Button
            variant="ghost"
            className="-mr-2 h-11 rounded-full bg-black/40 px-4 text-sm font-semibold text-white hover:bg-black/55 hover:text-white focus-visible:ring-white dark:hover:bg-black/55"
          />
        }
      >
        Partie
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="text-lg font-extrabold">Partie</DialogTitle>
        </DialogHeader>
        <SwitchList
          title="Extensions"
          items={game.expansions}
          active={session.expansions}
          onChange={session.setExpansion}
        />
        <SwitchList
          title="Variantes"
          items={game.variants}
          active={session.variants}
          onChange={session.setVariant}
        />
        {rulebooks.length > 0 && (
          <section aria-label="Livrets" className="flex flex-col gap-1">
            <h3 className="text-sm font-bold text-muted-foreground">Livrets</h3>
            <ul>
              {rulebooks.map((rulebook) => (
                <li key={rulebook.id}>
                  <Link
                    to="/$gameSlug/rulebooks/$rulebookId"
                    params={{ gameSlug: game.slug, rulebookId: rulebook.id }}
                    search={(search) => ({ ...search, page: 1 })}
                    onClick={() => setOpen(false)}
                    className="flex min-h-11 items-center text-base font-semibold underline-offset-4 hover:underline"
                  >
                    {rulebook.name}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}
        <OfflineButton game={game} />
        <Button variant="outline" size="lg" onClick={session.newSession}>
          Nouvelle partie
        </Button>
      </DialogContent>
    </Dialog>
  )
}
