/** A `reference/<category>.yaml` file, as the app's Vite plugin loads it. */
declare module "*.yaml" {
  const entries: import("./reference.ts").ReferenceEntry[]
  export default entries
}
