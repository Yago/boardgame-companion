/** The highest count a field takes: well above any real one, it fits the field. */
export const MAX_COUNT = 999

/**
 * The count typed in a field: null when emptied, which is not a 0, or
 * undefined if it isn't valid.
 */
export function parseCount(text: string): number | null | undefined {
  if (text === "") return null
  if (!/^\d+$/.test(text)) return undefined
  const count = Number(text)
  return count <= MAX_COUNT ? count : undefined
}
