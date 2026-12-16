/**
 * Asks the browser to keep the Sessions' storage (ADR 0008). Missing API,
 * refusal or error: nothing happens.
 */
export async function requestPersistentStorage(): Promise<void> {
  try {
    if (!navigator.storage?.persist) return
    if (await navigator.storage.persisted?.()) return
    await navigator.storage.persist()
  } catch {
    // The app works without it: the Session may just be evicted.
  }
}
