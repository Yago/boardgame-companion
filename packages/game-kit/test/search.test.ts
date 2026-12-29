import { readFileSync } from "node:fs"
import { join } from "node:path"
import MiniSearch, { type SearchResult } from "minisearch"
import { describe, expect, it } from "vitest"

import type { ReferenceEntry } from "../src/reference.ts"
import {
  buildSearchIndex,
  searchDocuments,
  searchOptions,
} from "../src/search/index.ts"
import type { SearchDocument } from "../src/search/index.ts"
import { isBlockShown } from "../src/session/filter.ts"
import type { Session } from "../src/session/store.ts"

const source = readFileSync(
  join(import.meta.dirname, "fixtures", "search.mdx"),
  "utf8"
)
const entries: ReferenceEntry[] = [
  {
    id: "clay",
    image: "clay.webp",
    name: "Argile",
    summary: "Matière première des cartes marron.",
    details: "Elle s'achète à la banque.",
  },
  {
    id: "idol",
    image: "idol.webp",
    name: "Idole",
    summary: "Une Fiche d'Extension.",
    details: "Ses Règles complètes.",
    expansion: "pantheon",
  },
  {
    id: "duo-token",
    image: "duo-token.webp",
    name: "Pion solidaire",
    summary: "Une Fiche de Variante.",
    details: "Son texte intégral.",
    variant: "duo",
  },
]
const documents = searchDocuments([{ sectionId: "turn", source }], entries)

function document(id: string) {
  return documents.find((document) => document.id === id)
}

function search(
  query: string,
  session: Pick<Session, "expansions" | "variants"> = {
    expansions: ["pantheon"],
    variants: ["duo"],
  }
) {
  const index = MiniSearch.loadJSON<SearchDocument>(
    buildSearchIndex(documents),
    searchOptions
  )
  return index
    .search(query, {
      filter: (result) =>
        isBlockShown(result as SearchResult & SearchDocument, session),
    })
    .map((result) => result.id)
}

describe("searchDocuments", () => {
  it("gives two documents per Block, with each level's text", () => {
    expect(document("block:chaining:summary")).toEqual({
      id: "block:chaining:summary",
      kind: "block",
      blockId: "chaining",
      sectionId: "turn",
      level: "summary",
      title: "Chaînage",
      text: "Un Bâtiment se construit gratuitement s'il porte le symbole d'un autre.",
    })
    expect(document("block:chaining:full")).toMatchObject({
      level: "full",
      text: "Construction gratuite\nIl coûte Argile sinon.\nPremier point\nSecond point",
    })
    expect(documents.filter(({ kind }) => kind === "block")).toHaveLength(6)
  })

  it("puts the name of the Fiche in place of a <Symbol>", () => {
    const { text } = document("block:chaining:full") as { text: string }
    expect(text).toContain("coûte Argile sinon")
    expect(text).not.toContain("Symbol")
  })

  it("takes no text from imports nor <Figure>s", () => {
    const text = JSON.stringify(documents)
    expect(text).not.toContain("import")
    expect(text).not.toContain(".webp")
    expect(text).not.toContain("clayImage")
    expect(text).not.toContain("entourée")
  })

  it("carries the Expansion and the Variant", () => {
    expect(document("block:trade:summary")).toMatchObject({
      expansion: "pantheon",
    })
    expect(document("block:trade:full")).toMatchObject({
      expansion: "pantheon",
    })
    expect(document("block:duo-rule:full")).toMatchObject({ variant: "duo" })
    expect(document("block:chaining:full")).not.toHaveProperty("expansion")
  })

  it("gives one document per Fiche", () => {
    expect(documents.filter(({ kind }) => kind === "entry")).toEqual([
      {
        id: "entry:clay",
        kind: "entry",
        entryId: "clay",
        name: "Argile",
        summary: "Matière première des cartes marron.",
        details: "Elle s'achète à la banque.",
      },
      {
        id: "entry:idol",
        kind: "entry",
        entryId: "idol",
        name: "Idole",
        summary: "Une Fiche d'Extension.",
        details: "Ses Règles complètes.",
        expansion: "pantheon",
      },
      {
        id: "entry:duo-token",
        kind: "entry",
        entryId: "duo-token",
        name: "Pion solidaire",
        summary: "Une Fiche de Variante.",
        details: "Son texte intégral.",
        variant: "duo",
      },
    ])
    expect(document("entry:clay")).not.toHaveProperty("variant")
  })
})

describe("searchDocuments, for a table", () => {
  const table = [
    '<Block id="cards" title="Cartes">',
    "",
    "| Carte | Coût |",
    "| --- | --- |",
    '| Mine | 2 <Symbol id="clay" /> |',
    "| Autel | Gratuit |",
    "",
    "</Block>",
  ].join("\n")
  const found = searchDocuments(
    [{ sectionId: "overview", source: table }],
    entries
  )

  it("keeps the words of neighbouring cells apart, without its syntax", () => {
    expect(found.find(({ id }) => id === "block:cards:full")).toMatchObject({
      text: "Carte\nCoût\nMine\n2 Argile\nAutel\nGratuit",
    })
    expect(buildSearchIndex(found)).not.toContain("|")
  })
})

describe("searchDocuments, for a Fiche in Markdown", () => {
  const [found] = searchDocuments(
    [],
    [
      {
        id: "brick",
        image: "brick.webp",
        name: "Brique",
        summary: 'Une ressource **brute**, *comme* <Symbol id="clay" />.',
        details:
          'Elle sert à :\n\n- bâtir ;\n- vendre <Symbol id="clay" />.\n\n1. Payer\n2. Poser',
      },
      ...entries,
    ]
  )

  it("gives plain text, with the name of the Fiche a <Symbol> cites", () => {
    expect(found).toMatchObject({
      id: "entry:brick",
      summary: "Une ressource brute, comme Argile.",
      details: "Elle sert à :\nbâtir ;\nvendre Argile.\nPayer\nPoser",
    })
  })

  it("stores no Markdown in the index", () => {
    const index = buildSearchIndex(found ? [found] : [])
    expect(index).toContain("Argile")
    expect(index).not.toMatch(/\*|Symbol/)
  })
})

describe("search index", () => {
  it("finds an accented title without accents nor capitals", () => {
    expect(search("chainage")).toContain("block:chaining:summary")
  })

  it("finds a whole word from its prefix", () => {
    expect(search("argil")).toContain("entry:clay")
  })

  it("finds a word with a one-letter typo", () => {
    expect(search("argille")).toContain("entry:clay")
  })

  it("finds a Fiche of a Variant only while it is active", () => {
    const session = { expansions: [], variants: ["duo"] }
    expect(search("solidaire", session)).toEqual(["entry:duo-token"])
    expect(search("solidaire", { ...session, variants: [] })).toEqual([])
  })

  it("ranks a Block with the term in its title first", () => {
    const results = search("chainage")
    expect(results).toContain("block:trade:summary")
    expect(results.indexOf("block:chaining:summary")).toBeLessThan(
      results.indexOf("block:trade:summary")
    )
  })
})
