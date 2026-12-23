---
name: source-game
description: Find the edition, the Rulebook PDFs and the rules videos of a Game, get them confirmed, then declare the Game in the app. Use for the first phase of add-game, or to add the Rulebook or the declaration of an Expansion or a Variant.
---

# Source a Game

First read "Phase contract" in `.claude/skills/add-game/SKILL.md`.

- **Scope**: the whole Game, one Expansion or one Variant.
- **Input**: the name of the Game, and of the Expansion or Variant. If the
  edition the user owns is unknown, the human stop asks for it.
- **Output**: the PDFs and `README.md` in `games/<slug>/rulebooks/`, and the
  Game's package and its declaration in the app.

## Steps

### 1. Take stock

Read what exists in `games/<slug>/`, and what `docs/adr/0010-editions-et-livrets.md`
and `docs/research/sources-officielles.md` say of this Game. A PDF or a
declaration already there is checked and reused. A folder with only
`rulebooks/` is a package to complete.

Done when you can list what the scope still lacks.

### 2. Find the Rulebooks

One Rulebook per box of the scope, matching the owned edition: compare the
cover, the publisher and the components with the box. The policy for a
reseller's copy, a scan or a Rulebook in another language is in ADR 0010.

- Download into a temporary folder outside the repo: nothing enters
  `games/<slug>/` before the human stop.
- A publisher's site may refuse `curl` (403) and still open in a browser. If
  both fail, ask the user for the file.
- Diagnose each PDF with step 1 of `.claude/skills/extract-rulebook/SKILL.md`:
  page count, text layer or scan.
- `source` must be a URL: the Rulebook viewer parses it. A scan of the user's
  own box has none: say so at the stop.

Done when each box has a PDF that opens, with its source URL and its download
date, or is reported as not found.

### 3. Find the rules videos

Look for rules videos in French for the scope. Read the title, the channel and
the duration (in seconds) at the source, even for a video a research document
already lists:

```bash
yt-dlp --skip-download --print "%(title)s | %(channel)s | %(duration)s" "https://www.youtube.com/watch?v=<youtubeId>"
```

Done when each video has these three values, or you know there is none.

### 4. Human stop: the edition and the Rulebooks

**Present**: the edition; for each Rulebook, its box, source, language, page
count, and text layer or scan; for each video, its title, channel and
duration; and what you couldn't find. For a new Game, add the players, duration
and age you will declare. For a scan, say that its transcription will need a
human proofreading. Dispatched, also return the path of each downloaded PDF, so
that the next agent can reuse it.

**Wait for** an explicit confirmation of the edition and of every Rulebook.
After a correction, go back to the step it touches and present again.

**Record it** as the first thing you write, in
`games/<slug>/rulebooks/README.md`, under `## Validations`:

```markdown
- Édition et Livrets confirmés le AAAA-MM-JJ : <périmètre>, <édition> (`<fichier>.pdf`, …).
```

### 5. Declare

Add only what is missing.

- **Rulebooks**: the PDF in `rulebooks/`, its row in the README (model:
  `games/7-wonders-duel/rulebooks/README.md`) and its item in `game.ts`. The
  first Rulebook without `expansion` is the base one, so a Variant's own
  Rulebook goes after it.
- **New Game, or package to complete**: follow [NEW-GAME.md](NEW-GAME.md).
- **Expansion or Variant**: its item in `expansions` or `variants`.
- **Videos**: `chapters: []`. The chapters belong to `chapter-video`, once the
  Blocks they link to exist. No video: `videos: []`.

### 6. Check

`bun run check` and `bun run typecheck` in `games/<slug>/`, then
`bun run build` from the repo root, are green.

**Expected red** in `bun run test`, for a newly declared Game only, in the
tests of `apps/web/e2e/smoke.spec.ts` under its name:

- The smoke stays red until the first Section is finished, because it looks
  for a base Block there. Each other Section stays red in its own test (« la
  Section … affiche ses Blocs… ») until it has a base Block, and the offline
  test needs one in the last Section.
- « toucher un chapitre y amène le lecteur… » stays red as long as the first
  video has no chapter: until `chapter-video`.

Any other red is an error to fix. Tell the user that the branch of a new Game
can't be merged before these are green.

The phase is finished when the validation is dated, `game.ts` declares every
confirmed Rulebook and every Expansion and Variant of the scope (`expansions`,
`variants`), `apps/web/src/games.ts` lists the Game, and only the reds above
remain.
