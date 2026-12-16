import type { Rulebook } from "@workspace/game-kit"
import { Button } from "@workspace/ui/components/button"
import { ChevronLeft, ChevronRight } from "lucide-react"
import {
  getDocument,
  GlobalWorkerOptions,
  RenderingCancelledException,
  type PDFDocumentProxy,
  type RenderTask,
} from "pdfjs-dist/legacy/build/pdf.mjs"
import workerUrl from "pdfjs-dist/legacy/build/pdf.worker.min.mjs?url"
import { useCallback, useEffect, useRef, useState } from "react"

// The legacy build: the modern one needs APIs too recent for older iOS.
GlobalWorkerOptions.workerSrc = workerUrl

const languages = new Intl.DisplayNames(["fr"], { type: "language" })

/** Loads the PDF at `url`: undefined while loading, null if it failed. */
function usePdf(url: string): PDFDocumentProxy | null | undefined {
  const [loaded, setLoaded] = useState<{
    url: string
    pdf: PDFDocumentProxy | null
  }>()

  useEffect(() => {
    let cancelled = false
    // Whole, without Range requests: the service worker caches it at once.
    const task = getDocument({ url, disableRange: true })
    task.promise.then(
      (pdf) => !cancelled && setLoaded({ url, pdf }),
      () => !cancelled && setLoaded({ url, pdf: null })
    )
    return () => {
      cancelled = true
      void task.destroy()
    }
  }, [url])

  return loaded?.url === url ? loaded.pdf : undefined
}

/**
 * Renders one page of `pdf` on a canvas at the width of its container, sharp
 * at the screen's pixel ratio.
 */
function PdfPage({
  pdf,
  page,
  label,
  onError,
}: {
  pdf: PDFDocumentProxy
  page: number
  label: string
  onError: () => void
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    let cancelled = false
    let task: RenderTask | undefined
    pdf
      .getPage(page)
      .then((pdfPage) => {
        if (cancelled) return
        const scale =
          canvas.clientWidth / pdfPage.getViewport({ scale: 1 }).width
        const viewport = pdfPage.getViewport({
          scale: scale * window.devicePixelRatio,
        })
        canvas.width = Math.floor(viewport.width)
        canvas.height = Math.floor(viewport.height)
        task = pdfPage.render({ canvas, viewport })
        return task.promise
      })
      .catch((error: unknown) => {
        if (!(error instanceof RenderingCancelledException)) onError()
      })
    return () => {
      cancelled = true
      task?.cancel()
    }
  }, [pdf, page, onError])

  return (
    <canvas
      ref={canvasRef}
      role="img"
      aria-label={label}
      className="h-auto w-full rounded-lg bg-white shadow-card"
    />
  )
}

/** A Rulebook's provenance: its box, language, source and download date. */
function Provenance({ rulebook }: { rulebook: Rulebook }) {
  const retrieved = new Date(rulebook.retrieved).toLocaleDateString("fr-FR", {
    dateStyle: "long",
    timeZone: "UTC",
  })

  return (
    <section
      aria-labelledby="rulebook-title"
      className="rounded-xl bg-card p-4 shadow-card"
    >
      <h2 id="rulebook-title" className="text-lg font-extrabold">
        {rulebook.name}
      </h2>
      <p className="text-sm text-muted-foreground">
        En {languages.of(rulebook.language)}, récupéré le{" "}
        <time dateTime={rulebook.retrieved}>{retrieved}</time> depuis{" "}
        <a
          href={rulebook.source}
          target="_blank"
          rel="noreferrer"
          className="font-semibold text-accent-foreground underline"
        >
          {new URL(rulebook.source).hostname}
        </a>
        .
      </p>
    </section>
  )
}

const pageButton = "h-11 px-3 text-sm font-semibold"

/**
 * The Rulebook viewer: its provenance, then `page` of its PDF with buttons
 * to turn the pages. A page past the end shows the last one.
 */
export function RulebookViewer({
  rulebook,
  url,
  page,
  onPageChange,
}: {
  rulebook: Rulebook
  url: string
  page: number
  onPageChange: (page: number) => void
}) {
  const pdf = usePdf(url)
  const [failed, setFailed] = useState<string>()
  const onError = useCallback(() => setFailed(url), [url])

  return (
    <>
      <Provenance rulebook={rulebook} />
      {pdf === null || failed === url ? (
        <p role="alert" className="text-base font-semibold">
          Impossible de charger le Livret. Vérifiez votre connexion, puis
          réessayez.
        </p>
      ) : pdf === undefined ? (
        <p role="status" className="text-base text-muted-foreground">
          Chargement du Livret…
        </p>
      ) : (
        <Pages
          pdf={pdf}
          page={Math.min(page, pdf.numPages)}
          name={rulebook.name}
          onPageChange={onPageChange}
          onError={onError}
        />
      )}
    </>
  )
}

function Pages({
  pdf,
  page,
  name,
  onPageChange,
  onError,
}: {
  pdf: PDFDocumentProxy
  page: number
  name: string
  onPageChange: (page: number) => void
  onError: () => void
}) {
  return (
    <>
      <nav aria-label="Pages" className="flex items-center justify-between">
        <Button
          variant="outline"
          className={pageButton}
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
        >
          <ChevronLeft aria-hidden />
          Page précédente
        </Button>
        <p aria-live="polite" className="text-sm font-semibold">
          Page {page} / {pdf.numPages}
        </p>
        <Button
          variant="outline"
          className={pageButton}
          disabled={page >= pdf.numPages}
          onClick={() => onPageChange(page + 1)}
        >
          Page suivante
          <ChevronRight aria-hidden />
        </Button>
      </nav>
      <PdfPage
        pdf={pdf}
        page={page}
        label={`${name}, page ${page}`}
        onError={onError}
      />
    </>
  )
}
