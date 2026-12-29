# Boardgame Companion

A French, mobile-first, offline PWA that helps people get back into a board game at the table: rules (Summary and full rules), a symbol reference, rules videos, the rulebook, and per-game tools. Pilot games: 7 Wonders Duel, then Gwent added only through skills.

Read before working on an area:

- `CONTEXT.md`: the domain glossary (Jeu, Partie, Synthèse, Bloc…) with each term's English code name. Use these terms, not their _Avoid_ synonyms.
- `docs/README.md`, then the ADRs in `docs/adr/` that the area depends on. They are the decisions; don't contradict one without saying so.
- Issues live on GitHub (labels `afk`/`hitl`, native "blocked by" dependencies). There is no local ticket list. Chain the content issues of one Game with "blocked by": they all edit its `game.ts` and `COVERAGE.md`, so they conflict when they run in parallel.

## Layout

Bun + Turborepo monorepo:

- `apps/web/`: the Vite + React SPA.
- `packages/ui/`: shared shadcn components (`src/components/`) and the Tailwind v4 theme (`src/styles/globals.css`).
- `packages/game-kit/`: the contract between the app and the Games (types, content check and its `game-kit check` CLI, the extraction of each Game's search index (`@workspace/game-kit/search`, built by the `searchIndex()` Vite plugin), the Session store persisted in localStorage, and the `useSession` / `useSessionToolState` hooks under `SessionProvider` / `ToolProvider`).
- `games/<slug>/`: one workspace package per Game (`game.ts`, `rules/*.mdx`, `reference/*.yaml`, `assets/`, `rulebooks/`, `tools/`, `test/`), registered in `apps/web/src/games.ts`. The Sections accept Markdown tables (GFM). A `<Block>` takes an optional `rulebook`, the id of the Rulebook its `page` points to instead of the default one, and a `<Figure>` an optional `hiddenWith`, the space-separated ids of the Expansions and Variants that hide it while one of them is active. Besides its Sections, `game.ts` declares `accent`, its `cover` (`{ file, url, position? }`: a WebP of `assets/`, required, its URL loaded on demand with `() => import("./assets/<file>?url")`; the optional `position` is the CSS `object-position` that frames it in the Game header, centered by default), `players`, `duration`, `age`, its `reference` categories (one `reference/<id>.yaml` of Fiches each, whose `image` is a file of `assets/`, whose optional `page` is a page of the Rulebook PDF like a Block's, whose optional `rulebook` is the id of the Rulebook that `page` points to instead of the default one, whose optional `variant` is the id of the Variant it belongs to (hidden while that Variant is off, like `expansion`), and whose `summary` and `details` are light Markdown in the Sections' MDX grammar: paragraphs, bold, italic, lists and `<Symbol>`), its `expansions` (with a badge `color`), `variants`, `tools`, `rulebooks` (one PDF of `rulebooks/` per box, with its provenance) and `videos` (the rules videos on YouTube, `[]` without any: `youtubeId`, `name`, `channel`, `duration` in seconds, and `chapters`, each with its `time` in seconds, its `name` and the optional id of the `block` that links to it). A Tool's `component` is loaded on demand, `lazy(() => import("./tools/<id>.tsx"))`: Node runs `game.ts` for the Vite config and can't load a static `.tsx` import. Its calculations are pure functions in `tools/*.ts`, tested by Vitest in `test/` through the package's `test` and `test:unit` scripts: a Game with Tools but without a `test/**/*.test.ts` file or one of these scripts (`vitest run`) fails the content check (`missing-tool-tests`), so the build.
- `factory/`: the software factory (see below). Not app code.

To add a Game, or an Expansion or Variant of one, or to resume such an addition, run the `add-game` skill: it chains the phase skills of `.claude/skills/` (`source-game`, `extract-rulebook`, `write-reference`, `write-rules`, `chapter-video`, `build-tools`), each of which also runs alone. A skill phase runs in a fresh agent: it creates the folders it needs, and writes to the repo whatever a later phase must know.

Offline: the service worker precaches the app (JS with the Sections and search index, CSS, HTML, `.webp`, the PDF.js worker `.mjs`, the `.woff2` fonts); the Rulebook PDFs go to the `game-media` runtime cache on first open, or all at once with the « Rendre ce jeu disponible hors-ligne » button of the Partie window (`src/lib/offline.ts`). The service worker only exists in the production build (`vite preview`), not in `vite dev`.

## Conventions

- Code in English: identifiers, components, folders, URLs. UI text and content in French.
- Commits: Gitmoji, then a short French description (`✨ ajouter la recherche plein écran`).
- Format only the files you changed: `bunx prettier --write <files>` (`bun run format` rewrites every file).

## Setup

A fresh checkout or worktree needs `bun install` (Bun 1.4+). There are no env files: the only variable, `APP_PASSWORD`, is set in Vercel and protects production (ADR 0015); local work doesn't need it, since `vite dev` and `vite preview` don't go through the middleware. The Playwright smoke in `apps/web` needs Chromium once per machine: `cd apps/web && bunx playwright install chromium`.

## Dev server

`cd apps/web && bun run dev --port <port> --strictPort --bypass-lock`

`--bypass-lock` lets two dev servers run from the same checkout (Vite 8 otherwise allows one per project). Stop only the server you started: `kill $(lsof -tiTCP:<port> -sTCP:LISTEN)`.

## Validation

`bash factory/checks.sh` runs everything the factory's gate runs, in this order:

```bash
bun install --frozen-lockfile
bun run lint
bun run typecheck
bun run test     # turbo: every workspace's `test` script (Vitest, then the Playwright smoke)
bun run build    # turbo: typecheck + content check + unit tests + vite build
```

A package gets its tests into the gate by having a `test` script; never edit `factory/checks.sh` for that.

## Software factory

`/factory run` builds every open GitHub issue labeled `factory` through intake → spec → build → gate → review → approve, one PR per issue. Issues with an open "blocked by" dependency wait until their blockers are closed. State is in `factory/jobs/` (gitignored); `sfkit job` is its only writer. Checks: `factory/checks.sh`. Dashboard: `sfkit dashboard`, a terminal UI to run in its own pane (arrows or hjkl, Enter opens a job, `o` its PR, Esc closes, `q` quits).

The engine is [sfkit](https://github.com/Yago/sfkit), installed globally (`bun add -g sfkit-cli`, which provides the `sfkit` command); `factory/config.json` sets the version range it must be in. Fix engine bugs there, not here. This repo keeps what is its own: `factory/config.json`, `factory/checks.sh`, the agents and the skill. `factory/`, `.claude/agents/` and `.claude/skills/factory/` are protected paths: no factory job may modify, delete, rename or add a file under them; the gate fails the branch if it does.

Each job works in its own git worktree, a full checkout of the repo at `.worktrees/<job-id>` (gitignored). A tool run from the repo root that doesn't read `.gitignore` sees those copies too; exclude `.worktrees/` in its config.
