/** An `assets/<file>.webp?url` import: the URL Vite emits for the image. */
declare module "*.webp?url" {
  const url: string
  export default url
}
