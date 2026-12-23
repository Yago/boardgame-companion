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

/** Lowercase, accents removed: for the name filter. */
export function normalize(text: string): string {
  return text
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
}
