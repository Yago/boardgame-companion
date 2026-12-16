import type { Game } from "@workspace/game-kit"
import { Button } from "@workspace/ui/components/button"
import { useEffect, useState } from "react"

import { isGameOffline, makeGameOffline, MEDIA_CACHE } from "@/lib/offline"

type Status = "idle" | "downloading" | "done" | "failed"

/**
 * « Rendre ce jeu disponible hors-ligne »: downloads every Rulebook of the
 * Game into the media cache. Hidden without a service worker, the Cache API
 * or a Rulebook.
 */
export function OfflineButton({ game }: { game: Game }) {
  const [status, setStatus] = useState<Status>("idle")
  const supported = "serviceWorker" in navigator && "caches" in window
  const shown = supported && game.rulebooks.length > 0

  useEffect(() => {
    if (!shown) return
    let cancelled = false
    caches
      .open(MEDIA_CACHE)
      .then((cache) => isGameOffline(game, cache))
      .then(
        (offline) => offline && !cancelled && setStatus("done"),
        () => {}
      )
    return () => {
      cancelled = true
    }
  }, [game, shown])

  if (!shown) return null

  const download = async () => {
    setStatus("downloading")
    try {
      await makeGameOffline(game, await caches.open(MEDIA_CACHE))
      setStatus("done")
    } catch {
      setStatus("failed")
    }
  }

  return (
    <section aria-label="Hors-ligne" className="flex flex-col gap-1">
      <h3 className="text-sm font-bold text-muted-foreground">Hors-ligne</h3>
      {status === "done" ? (
        <p className="flex min-h-11 items-center text-base font-semibold">
          Disponible hors-ligne
        </p>
      ) : (
        <>
          {status === "failed" && (
            <p role="alert" className="text-sm font-semibold text-destructive">
              Échec du téléchargement
            </p>
          )}
          <Button
            variant="outline"
            size="lg"
            disabled={status === "downloading"}
            onClick={download}
          >
            {status === "downloading"
              ? "Téléchargement…"
              : status === "failed"
                ? "Réessayer"
                : "Rendre ce jeu disponible hors-ligne"}
          </Button>
        </>
      )}
    </section>
  )
}
