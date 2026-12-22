/** The highest count a field takes: well above any real one, it fits the field. */
export const MAX_COUNT = 999

/** The count typed in a field, 0 when emptied, or null if it isn't valid. */
export function parseCount(text: string): number | null {
  if (text === "") return 0
  if (!/^\d+$/.test(text)) return null
  const count = Number(text)
  return count <= MAX_COUNT ? count : null
}
