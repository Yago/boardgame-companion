import type { Game } from "@workspace/game-kit"
import { useSession } from "@workspace/game-kit"
import { Button } from "@workspace/ui/components/button"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@workspace/ui/components/dialog"
import { Switch } from "@workspace/ui/components/switch"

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

/** The Partie window: the Session's Expansions, Variants and « Nouvelle partie ». */
export function SessionDialog({ game }: { game: Game }) {
  const session = useSession()

  return (
    <Dialog>
      <DialogTrigger
        render={
          <Button
            variant="ghost"
            className="-mr-2 h-11 rounded-full px-4 text-sm font-semibold text-white hover:bg-white/15 hover:text-white"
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
        <Button variant="outline" size="lg" onClick={session.newSession}>
          Nouvelle partie
        </Button>
      </DialogContent>
    </Dialog>
  )
}
