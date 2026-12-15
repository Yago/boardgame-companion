import type { Game } from "@workspace/game-kit"

/** "2 joueurs" or "1-5 joueurs". */
export function formatPlayers({ players }: Game): string {
  const { min, max } = players
  return min === max ? `${min} joueurs` : `${min}-${max} joueurs`
}

/** "30 min". */
export function formatDuration({ duration }: Game): string {
  return `${duration} min`
}

/** "10+". */
export function formatAge({ age }: Game): string {
  return `${age}+`
}

/** Thumbnail initials: "7 Wonders Duel" gives "7W", "Gwent" gives "Gw". */
export function initials({ name }: Game): string {
  const words = name.split(/\s+/).filter(Boolean)
  if (words.length === 1) {
    const word = words[0] ?? ""
    return word.charAt(0).toUpperCase() + word.slice(1, 2)
  }
  return words
    .slice(0, 2)
    .map((word) => word.charAt(0).toUpperCase())
    .join("")
}

/** Lowercase, accents removed: for the name filter. */
export function normalize(text: string): string {
  return text
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
}
