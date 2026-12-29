import { readFileSync } from "node:fs"
import { join } from "node:path"
import { describe, expect, it } from "vitest"

import {
  blockIds,
  checkCover,
  checkDuplicateIds,
  checkReference,
  checkRulebooks,
  checkSection,
  checkToolTests,
  checkVideos,
  referenceIds,
} from "../src/check/index.ts"

const declared = { expansions: ["pantheon"], variants: ["duo"] }
const entryIds = ["clay"]
const assets = ["clay.webp", "idol.webp"]
// No Rulebook for Pantheon: its Blocks' pages point nowhere.
const rulebooks = [
  { id: "base", pages: 4 },
  { id: "helpsheet", pages: 2 },
]

function read(file: string) {
  return readFileSync(join(import.meta.dirname, "fixtures", file), "utf8")
}

function check(fixture: string) {
  return checkSection(
    read(`${fixture}.mdx`),
    fixture,
    declared,
    entryIds,
    rulebooks
  )
}

/** Checks a Fiches fixture as the CLI does: the file, then duplicate ids. */
function checkEntries(fixture: string) {
  const source = read(`${fixture}.yaml`)
  const issues = checkReference(
    source,
    fixture,
    declared,
    assets,
    // "clay" stands for a Fiche of another category.
    ["clay", ...referenceIds(source, fixture).map(({ id }) => id)],
    rulebooks
  )
  return [...issues, ...checkDuplicateIds(referenceIds(source, fixture))]
}

describe("block-levels", () => {
  it("accepts a Block with a Summary then Règles complètes", () => {
    expect(check("valid")).toEqual([])
  })

  it.each([
    ["missing-summary", "il manque la Synthèse"],
    ["empty-summary", "la Synthèse est vide"],
    ["missing-full-rules", "il manque les Règles complètes"],
    ["summary-not-first", "doit venir en premier"],
  ])("rejects %s", (fixture, message) => {
    const issues = check(fixture)
    expect(issues).toHaveLength(1)
    expect(issues[0]).toMatchObject({ rule: "block-levels", line: 1 })
    expect(issues[0]?.message).toContain(`Bloc « ${fixture} »`)
    expect(issues[0]?.message).toContain(message)
  })
})

describe("declared ids", () => {
  it("accepts a Block citing a declared Expansion and Variant", () => {
    expect(check("declared-ids")).toEqual([])
  })

  it.each([
    ["unknown-expansion", "l'Extension « cites »"],
    ["unknown-variant", "la Variante « solo »"],
  ])("rejects a Block with an %s", (fixture, message) => {
    const issues = check(fixture)
    expect(issues).toHaveLength(1)
    expect(issues[0]).toMatchObject({ rule: fixture, line: 1 })
    expect(issues[0]?.message).toContain(`Bloc « ${fixture} »`)
    expect(issues[0]?.message).toContain(message)
  })
})

describe("hiddenWith", () => {
  it("accepts a Figure hidden with a declared Expansion and Variant", () => {
    expect(check("hidden-with-declared")).toEqual([])
  })

  it("rejects a Figure hidden with an undeclared id", () => {
    const issues = check("hidden-with")
    expect(issues).toHaveLength(1)
    expect(issues[0]).toMatchObject({ rule: "unknown-expansion", line: 12 })
    expect(issues[0]?.message).toBe(
      "<Figure> : l'id « cites » de hiddenWith n'est ni une Extension ni une Variante déclarée dans game.ts."
    )
  })
})

describe("unknown-symbol", () => {
  it("accepts known Symbols, inline and as flow, inside and outside Blocks", () => {
    expect(check("known-symbols")).toEqual([])
  })

  it("rejects a Symbol citing no Fiche", () => {
    const issues = check("unknown-symbol")
    expect(issues).toHaveLength(1)
    expect(issues[0]).toMatchObject({ rule: "unknown-symbol", line: 4 })
    expect(issues[0]?.message).toContain("« inconnu »")
  })

  it("rejects a Symbol citing no Fiche in a table cell", () => {
    const issues = check("unknown-symbol-in-table")
    expect(issues).toHaveLength(1)
    expect(issues[0]).toMatchObject({ rule: "unknown-symbol", line: 11 })
    expect(issues[0]?.message).toContain("« inconnu »")
  })
})

describe("invalid-page", () => {
  it.each([
    ["invalid-page", "la page 99 dépasse les 4 pages du Livret « base »"],
    ["page-not-integer", "la page « 1.5 » n'est pas un entier"],
    [
      "page-without-rulebook",
      "aucun Livret de l'Extension « pantheon » n'est déclaré",
    ],
  ])("rejects %s", (fixture, message) => {
    const issues = check(fixture)
    expect(issues).toHaveLength(1)
    expect(issues[0]).toMatchObject({ rule: "invalid-page", line: 1 })
    expect(issues[0]?.message).toContain(`Bloc « ${fixture} »`)
    expect(issues[0]?.message).toContain(message)
  })
})

describe("a Block's Rulebook", () => {
  it("accepts a page of the Rulebook the Block names", () => {
    expect(check("block-rulebook")).toEqual([])
  })

  it.each([
    [
      "block-unknown-rulebook",
      "unknown-rulebook",
      "le Livret « inconnu » n'est pas déclaré dans game.ts",
    ],
    [
      "block-unknown-rulebook-without-page",
      "unknown-rulebook",
      "le Livret « inconnu » n'est pas déclaré dans game.ts",
    ],
    [
      "block-rulebook-invalid-page",
      "invalid-page",
      "la page 3 dépasse les 2 pages du Livret « helpsheet »",
    ],
  ])("rejects %s with %s", (fixture, rule, message) => {
    const issues = check(fixture)
    expect(issues).toHaveLength(1)
    expect(issues[0]).toMatchObject({ rule, line: 1 })
    expect(issues[0]?.message).toContain(`Bloc « ${fixture} »`)
    expect(issues[0]?.message).toContain(message)
  })
})

describe("missing-rulebook", () => {
  const source = [
    "export const game = {",
    '  rulebooks: [{ id: "base", file: "base.pdf" }],',
    '  rulebooks: [{ id: "agora", file: "agora.pdf" }],',
    "}",
  ].join("\n")

  it("accepts Rulebooks whose file exists", () => {
    expect(
      checkRulebooks(
        [{ id: "base", file: "base.pdf" }],
        ["base.pdf", "base.md"],
        source,
        "game.ts"
      )
    ).toEqual([])
  })

  it("rejects a Rulebook whose file is missing", () => {
    const issues = checkRulebooks(
      [
        { id: "base", file: "base.pdf" },
        { id: "agora", file: "agora.pdf" },
      ],
      ["base.pdf"],
      source,
      "game.ts"
    )
    expect(issues).toEqual([
      {
        file: "game.ts",
        line: 3,
        rule: "missing-rulebook",
        message:
          "Livret « agora » : le fichier « agora.pdf » n'existe pas dans rulebooks/.",
      },
    ])
  })
})

describe("missing-cover", () => {
  const source = ["cover: {", '  file: "cover.webp",', "}"].join("\n")

  it("accepts a Cover whose file exists", () => {
    expect(
      checkCover(
        { file: "cover.webp" },
        ["clay.webp", "cover.webp"],
        source,
        "game.ts"
      )
    ).toEqual([])
  })

  it("rejects a Cover whose file is missing", () => {
    expect(
      checkCover({ file: "cover.webp" }, assets, source, "game.ts")
    ).toEqual([
      {
        file: "game.ts",
        line: 2,
        rule: "missing-cover",
        message:
          "Couverture : le fichier « cover.webp » n'existe pas dans assets/.",
      },
    ])
  })
})

describe("rules videos", () => {
  // Both names are also elsewhere: a Section's, and the other video's.
  const source = [
    'sections: [{ id: "setup", name: "Mise en place" }],',
    "videos: [",
    '  { youtubeId: "one", name: "Un", duration: 100, chapters: [',
    '    { time: 0, name: "Introduction" },',
    '    { time: 39, name: "Mise en place", block: "board" },',
    "  ] },",
    '  { youtubeId: "two", name: "Deux", duration: 100, chapters: [',
    '    { time: 0, name: "Introduction" },',
    "    {",
    "      time: 39,",
    '      name: "Mise en place",',
    '      block: "board",',
    "    },",
    "  ] },",
    "]",
  ].join("\n")

  /** Checks both videos, the second chapter of video `index` changed. */
  function checkChapter(
    index: number,
    change: { time?: number; block?: string }
  ) {
    const videos = ["Un", "Deux"].map((name, video) => ({
      youtubeId: ["one", "two"][video] ?? "",
      name,
      channel: "Éditeur",
      duration: 100,
      chapters: [
        { time: 0, name: "Introduction" },
        {
          time: 39,
          name: "Mise en place",
          block: "board",
          ...(video === index ? change : {}),
        },
      ],
    }))
    return checkVideos(videos, ["board", "trade"], source, "game.ts")
  }

  it("lists the ids of a Section's Blocks", () => {
    expect(blockIds(read("valid.mdx"))).toEqual(["valid"])
  })

  it("accepts known Blocks and times within the video", () => {
    expect(checkChapter(0, {})).toEqual([])
    expect(checkChapter(0, { time: 0 })).toEqual([])
    expect(checkChapter(0, { time: 99 })).toEqual([])
  })

  it.each([
    [0, 5, "Un"],
    [1, 10, "Deux"],
  ])("rejects an unknown Block in video %d", (index, line, name) => {
    expect(checkChapter(index, { block: "inconnu" })).toEqual([
      {
        file: "game.ts",
        line,
        rule: "unknown-block",
        message: `Vidéo « ${name} », chapitre « Mise en place » : aucun Bloc ne porte l'id « inconnu ».`,
      },
    ])
  })

  it.each([-1, 1.5, 100, 101])("rejects the time %d", (time) => {
    const issues = checkChapter(0, { time })
    expect(issues).toHaveLength(1)
    expect(issues[0]).toMatchObject({ rule: "invalid-chapter-time", line: 5 })
    expect(issues[0]?.message).toContain(
      `Vidéo « Un », chapitre « Mise en place » : l'horodatage « ${time} »`
    )
  })
})

describe("missing-tool-tests", () => {
  const manifest = {
    file: "game.ts",
    source: ["{", "  tools: [", '    { id: "points" },', "  ],", "}"].join(
      "\n"
    ),
  }
  const vitest = { test: "vitest run", "test:unit": "vitest run" }

  function checkTools(
    scripts: Record<string, string> | undefined,
    { tools = [{ id: "points" }], testFiles = ["test/score.test.ts"] } = {}
  ) {
    return checkToolTests(tools, testFiles, manifest, {
      file: "package.json",
      source: JSON.stringify({ name: "@games/jeu", scripts }, null, 2),
    })
  }

  it("accepts Tools with a test file and both scripts", () => {
    expect(checkTools(vitest)).toEqual([])
  })

  it("rejects Tools without a test file", () => {
    expect(checkTools(vitest, { testFiles: [] })).toEqual([
      {
        file: "game.ts",
        line: 2,
        rule: "missing-tool-tests",
        message:
          "Outils : aucun fichier de test (test/**/*.test.ts) pour leurs calculs.",
      },
    ])
  })

  it.each([
    ["test", { "test:unit": "vitest run" }],
    ["test:unit", { test: "vitest run" }],
  ])("rejects Tools without the script %s", (name, scripts) => {
    expect(checkTools(scripts)).toEqual([
      {
        file: "package.json",
        line: 3,
        rule: "missing-tool-tests",
        message: `Outils : il manque le script « ${name} » (vitest run) dans package.json.`,
      },
    ])
  })

  it.each([
    ["test", 4],
    ["test:unit", 5],
  ])("rejects a script %s that doesn't run Vitest", (name, line) => {
    expect(checkTools({ ...vitest, [name]: "echo ok" })).toEqual([
      {
        file: "package.json",
        line,
        rule: "missing-tool-tests",
        message: `Outils : le script « ${name} » de package.json ne lance pas « vitest run ».`,
      },
    ])
  })

  it("reports each missing piece on its own", () => {
    expect(checkTools(undefined, { testFiles: [] })).toHaveLength(3)
  })

  it("accepts a Game without Tools, whatever its files and scripts", () => {
    expect(checkTools(undefined, { tools: [], testFiles: [] })).toEqual([])
  })
})

describe("Fiches", () => {
  it("accepts valid Fiches", () => {
    expect(checkEntries("valid-reference")).toEqual([])
    expect(
      referenceIds(read("valid-reference.yaml"), "valid-reference")
    ).toEqual([
      { id: "clay", file: "valid-reference", line: 1 },
      { id: "idol", file: "valid-reference", line: 9 },
    ])
  })

  it.each([
    ["missing-image", "missing-image", 1, "il manque `image`"],
    ["unknown-image", "missing-image", 1, "« brick.webp »"],
    ["duplicate-id", "duplicate-id", 6, "duplicate-id:1"],
    ["unknown-expansion", "unknown-expansion", 1, "l'Extension « cites »"],
    ["invalid-entry", "invalid-entry", 1, "summary, details"],
    ["not-a-list", "invalid-entry", 1, "une liste de Fiches"],
  ])("rejects %s with %s", (fixture, rule, line, message) => {
    const issues = checkEntries(fixture)
    expect(issues).toHaveLength(1)
    expect(issues[0]).toMatchObject({ rule, line })
    expect(issues[0]?.message).toContain(message)
  })

  it("accepts a page, Markdown and a Symbol of another category", () => {
    expect(checkEntries("valid-markdown")).toEqual([])
  })

  it("accepts a page of the Rulebook the Fiche names", () => {
    expect(checkEntries("entry-rulebook")).toEqual([])
  })

  it("accepts a declared Variant", () => {
    expect(checkEntries("entry-variant")).toEqual([])
  })

  it.each([
    [
      "entry-invalid-page",
      "invalid-page",
      "la page 99 dépasse les 4 pages du Livret « base »",
    ],
    [
      "entry-page-not-integer",
      "invalid-page",
      "la page « 1.5 » n'est pas un entier",
    ],
    [
      "entry-page-not-number",
      "invalid-page",
      'la page « "2" » n\'est pas un entier',
    ],
    [
      "entry-page-below-one",
      "invalid-page",
      "la page « 0 » n'est pas un entier supérieur ou égal à 1",
    ],
    [
      "entry-page-without-rulebook",
      "invalid-page",
      "aucun Livret de l'Extension « pantheon » n'est déclaré",
    ],
    [
      "entry-unknown-rulebook",
      "unknown-rulebook",
      "le Livret « inconnu » n'est pas déclaré dans game.ts",
    ],
    [
      "entry-unknown-rulebook-without-page",
      "unknown-rulebook",
      "le Livret « inconnu » n'est pas déclaré dans game.ts",
    ],
    [
      "entry-rulebook-invalid-page",
      "invalid-page",
      "la page 3 dépasse les 2 pages du Livret « helpsheet »",
    ],
    ["entry-rulebook-not-string", "invalid-entry", "rulebook"],
    [
      "entry-unknown-variant",
      "unknown-variant",
      "la Variante « solo » n'est pas déclarée dans game.ts",
    ],
    [
      "entry-symbol-in-summary",
      "unknown-symbol",
      "`summary` : <Symbol> « inconnu »",
    ],
    [
      "entry-symbol-in-details",
      "unknown-symbol",
      "`details` : <Symbol> « inconnu »",
    ],
    [
      "entry-symbol-without-id",
      "unknown-symbol",
      "`summary` : <Symbol> sans id",
    ],
    ["entry-invalid-mdx", "invalid-entry", "`details` illisible en MDX"],
  ])("rejects %s with %s, naming the Fiche", (fixture, rule, message) => {
    const issues = checkEntries(fixture)
    expect(issues).toHaveLength(1)
    expect(issues[0]).toMatchObject({ rule, file: fixture, line: 1 })
    expect(issues[0]?.message).toMatch(new RegExp(`^Fiche « ${fixture} » : `))
    expect(issues[0]?.message).toContain(message)
  })

  it("rejects an id already used in another category", () => {
    const issues = checkDuplicateIds([
      { id: "clay", file: "resources.yaml", line: 1 },
      { id: "clay", file: "effects.yaml", line: 7 },
    ])
    expect(issues).toEqual([
      expect.objectContaining({
        rule: "duplicate-id",
        file: "effects.yaml",
        line: 7,
      }),
    ])
  })
})
