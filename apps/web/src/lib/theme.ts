import { useEffect } from "react"

export type ThemePreference = "light" | "dark" | "system"

// Same key and colours as the inline script in index.html.
const storageKey = "theme"
const darkQuery = "(prefers-color-scheme: dark)"
const themeColors = { light: "#f2650f", dark: "#1a110b" }

/** The device's stored preference; "system" when absent, invalid or unreadable. */
export function readPreference(): ThemePreference {
  try {
    const stored = localStorage.getItem(storageKey)
    if (stored === "light" || stored === "dark") return stored
  } catch {
    // Storage blocked: follow the system.
  }
  return "system"
}

export function savePreference(preference: ThemePreference) {
  try {
    localStorage.setItem(storageKey, preference)
  } catch {
    // Storage blocked: the choice lasts until the page reloads.
  }
}

/** Sets the `dark` class on <html> and the theme-color for a preference. */
export function applyTheme(preference: ThemePreference) {
  const dark =
    preference === "dark" ||
    (preference === "system" && matchMedia(darkQuery).matches)
  document.documentElement.classList.toggle("dark", dark)
  document
    .querySelector('meta[name="theme-color"]')
    ?.setAttribute("content", dark ? themeColors.dark : themeColors.light)
}

/** Follows the system's colour scheme while the preference is "system". */
export function useSystemTheme() {
  useEffect(() => {
    const media = matchMedia(darkQuery)
    const onChange = () => {
      if (readPreference() === "system") applyTheme("system")
    }
    media.addEventListener("change", onChange)
    return () => media.removeEventListener("change", onChange)
  }, [])
}
