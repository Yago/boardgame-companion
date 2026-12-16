/** A `rulebooks/<file>.pdf?url` import: the URL Vite emits for the PDF. */
declare module "*.pdf?url" {
  const url: string
  export default url
}
