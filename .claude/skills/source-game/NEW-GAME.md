# Create or complete a Game's package

The model is `games/7-wonders-duel/`; the fields are typed and documented in
`packages/game-kit/src/index.ts`. Keep every file that already exists.

1. **`package.json`**: start from the model, with the name `@games/<slug>`.
   Leave out the `test` and `test:unit` scripts and `vitest` (`vitest run`
   fails without a test file), and `@workspace/ui` and `cn`, which only Tools
   use: `build-tools` adds them with the first Tool.
2. **`tsconfig.json`**: the model's, unchanged.
3. **`game.ts`**: no `/// <reference types>` for YAML yet, `write-reference` adds
   it with the first category; the four common Sections, each with an empty
   `rules/<id>.mdx`; `reference: []` and `tools: []`, since a category comes
   with its first entries; the confirmed Rulebooks and videos; the Expansions
   and Variants of the scope.
4. **Cover**: a WebP of the box illustration, without title or frame
   (`CONTEXT.md`), made with "Visuals" in
   `.claude/skills/write-reference/SKILL.md`. When the page prints the title
   over it, crop to a part without it. No PDF shows it well: the publisher's
   press images or shop page, a flat front of the box before a photo at an angle.
   The home page shows it square and the Game header as a wide band: look at
   both, `position` only frames the header. Take `accent` from it, legible in
   both themes.
5. **`assets/README.md`**: the provenance of the Cover, like
   `games/7-wonders-duel/assets/README.md`.
6. **Registration**: `@games/<slug>` in the dependencies of
   `apps/web/package.json`, the import and the entry in
   `apps/web/src/games.ts`, then `bun install` for `bun.lock`.

Done when the Game shows on the home page of the dev server with its Cover.
`COVERAGE.md` comes with `extract-rulebook`.
