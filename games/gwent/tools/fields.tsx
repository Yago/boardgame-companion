import { cn } from "cn"
import { useState, type ComponentProps, type ReactNode } from "react"

import { MAX_COUNT, parseCount } from "./count.ts"

const field =
  "h-11 w-full min-w-0 rounded-lg border border-input bg-background text-base outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"

/** A titled card of a Tool. */
export function Card({
  title,
  children,
}: {
  title: string
  children: ReactNode
}) {
  return (
    <section
      aria-label={title}
      className="flex flex-col gap-3 rounded-xl bg-card p-4 shadow-card"
    >
      <h3 className="text-lg wrap-anywhere">{title}</h3>
      {children}
    </section>
  )
}

/** A text field, for a card. */
export function TextField({ className, ...props }: ComponentProps<"input">) {
  return (
    <input type="text" className={cn(field, "px-3", className)} {...props} />
  )
}

/**
 * A count, null when empty: the « – » shown then is not a 0. What is typed
 * stays shown while it isn't valid, but never reaches `onChange`: leaving the
 * field brings the last count back.
 */
export function CountField({
  label,
  value,
  onChange,
  autoFocus,
}: {
  label: string
  value: number | null
  onChange: (value: number | null) => void
  autoFocus?: boolean
}) {
  const [draft, setDraft] = useState<string | null>(null)
  const text = value === null ? "" : String(value)

  return (
    <input
      type="number"
      inputMode="numeric"
      min={0}
      max={MAX_COUNT}
      step={1}
      placeholder="–"
      autoFocus={autoFocus}
      aria-label={label}
      aria-invalid={draft !== null}
      value={draft ?? text}
      onChange={({ target }) => {
        // The browser reads an unfinished number, e.g. "-", as an empty value.
        const count = target.validity.badInput
          ? undefined
          : parseCount(target.value)
        setDraft(count === undefined ? target.value : null)
        if (count !== undefined) onChange(count)
      }}
      onBlur={({ target }) => {
        setDraft(null)
        target.value = text
      }}
      className={cn(
        field,
        "[appearance:textfield] px-1 text-center font-semibold tabular-nums placeholder:text-muted-foreground aria-invalid:border-destructive [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
      )}
    />
  )
}

/** A native select. */
export function SelectField({
  label,
  className,
  ...props
}: ComponentProps<"select"> & { label: string }) {
  return (
    <select
      aria-label={label}
      className={cn(field, "px-2 font-semibold", className)}
      {...props}
    />
  )
}
