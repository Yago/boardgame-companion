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

/** A text field, styled as the home page's filter: set it on the page background. */
export function TextField({ className, ...props }: ComponentProps<"input">) {
  return (
    <input
      type="text"
      className={cn(
        "h-11 w-full min-w-0 rounded-full border-0 bg-card px-5 text-base shadow-field outline-none placeholder:text-muted-foreground focus-visible:ring-3 focus-visible:ring-ring/50",
        className
      )}
      {...props}
    />
  )
}

/**
 * A count, 0 when empty. What is typed stays shown while it isn't valid, but
 * never reaches `onChange`: leaving the field brings the last count back.
 */
export function CountField({
  label,
  value,
  onChange,
}: {
  label: string
  value: number
  onChange: (value: number) => void
}) {
  const [draft, setDraft] = useState<string | null>(null)
  const text = value === 0 ? "" : String(value)

  return (
    <input
      type="number"
      inputMode="numeric"
      min={0}
      max={MAX_COUNT}
      step={1}
      placeholder="0"
      aria-label={label}
      aria-invalid={draft !== null}
      value={draft ?? text}
      onChange={({ target }) => {
        // The browser reads an unfinished number, e.g. "-", as an empty value.
        const count = target.validity.badInput ? null : parseCount(target.value)
        setDraft(count === null ? target.value : null)
        if (count !== null) onChange(count)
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
