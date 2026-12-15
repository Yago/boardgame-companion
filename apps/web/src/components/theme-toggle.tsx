import { useState } from "react"

import {
  applyTheme,
  readPreference,
  savePreference,
  type ThemePreference,
} from "@/lib/theme"

const option =
  "rounded-full px-2.5 py-1.5 text-center text-xs font-semibold text-muted-foreground aria-pressed:bg-card aria-pressed:text-accent-foreground aria-pressed:shadow-raised dark:aria-pressed:bg-accent"

const choices: { value: ThemePreference; label: string }[] = [
  { value: "light", label: "Clair" },
  { value: "dark", label: "Sombre" },
  { value: "system", label: "Système" },
]

/** Segmented control between Clair, Sombre and Système, kept on the device. */
export function ThemeToggle() {
  const [preference, setPreference] = useState(readPreference)

  function choose(value: ThemePreference) {
    setPreference(value)
    savePreference(value)
    applyTheme(value)
  }

  return (
    <div
      role="group"
      aria-label="Thème"
      className="flex rounded-full bg-muted p-1"
    >
      {choices.map(({ value, label }) => (
        <button
          key={value}
          type="button"
          aria-pressed={preference === value}
          onClick={() => choose(value)}
          className={option}
        >
          {label}
        </button>
      ))}
    </div>
  )
}
