import { readFileSync } from "node:fs"
import { basename, dirname, join } from "node:path"
import mdx from "@mdx-js/rollup"
import { referenceFileSchema } from "@workspace/game-kit/reference"
import { imageSize } from "image-size"
import remarkGfm from "remark-gfm"
import type { Plugin, PluginOption } from "vite"
import { parse } from "yaml"

// One text of a Fiche, as a module beside its YAML file:
// `resources.yaml-0-summary.mdx`.
const entryText = /^(.+\.yaml)-(\d+)-(summary|details)\.mdx$/

/**
 * Loads a Game's `reference/<category>.yaml`: validates its Fiches with the
 * game-kit schema, imports each `image` from the Game's `assets/` with its
 * size, and each `summary` and `details` as an MDX module, which the MDX
 * plugin compiles like a Section.
 */
function reference(): Plugin {
  return {
    name: "reference",
    enforce: "pre",
    async resolveId(id, importer) {
      const [, file, index, level] = entryText.exec(id) ?? []
      if (!file) return
      // Found from its YAML file, whether `id` is a path or a dev server URL.
      const yaml = await this.resolve(file, importer)
      return yaml && `${yaml.id}-${index}-${level}.mdx`
    },
    load(id) {
      const [, file, index, level] = entryText.exec(id) ?? []
      if (!file) return
      this.addWatchFile(file)
      const entries = referenceFileSchema.parse(
        parse(readFileSync(file, "utf8"))
      )
      return entries[Number(index)]?.[level as "summary" | "details"]
    },
    transform(source, id) {
      if (!id.endsWith(".yaml")) return
      const result = referenceFileSchema.safeParse(parse(source))
      if (!result.success)
        this.error(
          `Fiches invalides : ${result.error.issues
            .map(({ path, message }) => `${path.join(".")} (${message})`)
            .join(", ")}`
        )
      const imports = result.data.flatMap((entry, index) => [
        `import image${index} from ${JSON.stringify(`../assets/${entry.image}`)}`,
        ...["summary", "details"].map(
          (level) =>
            `import ${level}${index} from ${JSON.stringify(`./${basename(id)}-${index}-${level}.mdx`)}`
        ),
      ])
      const entries = result.data.map((entry, index) => {
        const image = join(dirname(id), "../assets", entry.image)
        const { width, height } = imageSize(readFileSync(image))
        return `{ ...${JSON.stringify(entry)}, image: { src: image${index}, width: ${width}, height: ${height} }, summary: summary${index}, details: details${index} }`
      })
      return {
        code: `${imports.join("\n")}\nexport default [${entries.join(", ")}]`,
        moduleType: "js",
        map: null,
      }
    },
  }
}

/** Loads a Game's content: its Fiches and the MDX of its Sections. */
export function content(): PluginOption[] {
  return [
    reference(),
    {
      enforce: "pre",
      ...mdx({
        providerImportSource: "@mdx-js/react",
        // As in the `parser` of the content check and the search index.
        remarkPlugins: [remarkGfm],
      }),
    },
  ]
}
