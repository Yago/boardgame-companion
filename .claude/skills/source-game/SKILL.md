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

For a new Game, list its Variants from the Rulebooks: a way to play that changes
the players, the setup, the turn or the end, and that players choose before the
Partie. An option inside a mode, or a different starting deck, isn't one. Note
those that exclude each other.

Done when you can list what the scope still lacks.

### 2. Find the Rulebooks

One Rulebook per booklet of the boxes of the scope, matching the owned edition: a
box may hold two, and one booklet may serve several Variants, whose Blocks and
entries then name it with `rulebook`. You can't see the
box: note the publisher, the year, the cover and the list of components of each
PDF, for the user to compare at the stop. The policy for a
reseller's copy, a scan or a Rulebook in another language is in ADR 0010.

- Download into a temporary folder outside the repo: nothing enters
  `games/<slug>/` before the human stop.
- A publisher's site may refuse `curl` (403) and still open in a browser. If
  both fail, ask the user for the file.
- Diagnose each PDF with step 1 of `.claude/skills/extract-rulebook/SKILL.md`:
  page count, text layer or scan.
- Look for the publisher's FAQ and errata of the scope too, and check whether the
  PDF is already corrected. Look for a later edition (the publisher's news), the
  original version and its articles on the rules as well. Give their URL in the
  README, under « Aides pour les ambiguïtés », with what differs from the owned
  edition: later phases settle ambiguities with them. Note there the mistakes of
  the Rulebook you already see.
- A site that refuses automated requests, such as BoardGameGeek, isn't worked
  around: say what couldn't be read.
- A PDF already in the repo: download it again and compare the SHA-256.
- `source` must be a URL: the Rulebook viewer parses it. A scan of the user's
  own box has none: say so at the stop.

Done when each box has a PDF that opens, with its source URL and its download
date, or is reported as not found.

### 3. Find the rules videos

Look for rules videos in French for the scope:

```bash
yt-dlp --flat-playlist --print "%(id)s | %(title)s | %(channel)s | %(duration)s" "ytsearch10:<Jeu> <Extension> règles"
```

Keep those that explain the rules of the scope, in the owned edition, rather than
a review or a filmed game. Prefer the publisher's, then the shortest one that
covers the scope. For each one kept, read the title, the channel and the
duration (in seconds) at the source, even when a research document already lists
it:

```bash
yt-dlp --extractor-args "youtube:lang=fr" --skip-download --print "%(title)s | %(channel)s | %(duration)s" "https://www.youtube.com/watch?v=<youtubeId>"
```

When no video covers the whole scope, keep the one that covers the base game best
and say what it leaves out.

Done when each video has these three values, or you know there is none.

### 4. Human stop: the edition, the Rulebooks and the videos

**Present**: the edition; for each Variant, its id, its French name, its page and
your doubts; for each Rulebook, its box, source, language, page
count, and text layer or scan; for each video, its title, channel and
duration, with the one you recommend; the FAQ and errata; and what you couldn't
find. Ask the user to compare the edition with their box. For a new Game, add
the players, duration and age you will declare, from the box or the publisher's
page; the players cover every Variant. For a scan, say that its transcription will need a
human proofreading. Dispatched, also return the path of each downloaded PDF, so
that the next agent can reuse it.

**Wait for** an explicit confirmation of the edition and of every Rulebook, and
the choice of the videos, possibly none.
« ok » to a list of numbered proposals accepts them all.
After a correction, go back to the step it touches and present again.

**Record it** as the first thing you write, in
`games/<slug>/rulebooks/README.md`, under `## Validations`:

```markdown
- Édition et Livrets confirmés le AAAA-MM-JJ : <périmètre>, <édition> (`<fichier>.pdf`, …).
- Variantes confirmées le AAAA-MM-JJ : <Nom> (`<id>`), …
- Vidéos de règles choisies le AAAA-MM-JJ : <périmètre>, « <titre> » de <chaîne> (`<youtubeId>`), … | aucune.
```

### 5. Declare

Add only what is missing.

- **Rulebooks**: the PDF in `rulebooks/`, its row in the README (model:
  `games/7-wonders-duel/rulebooks/README.md`) and its item in `game.ts`. The
  first Rulebook without `expansion` is the base one, so a Variant's own
  Rulebook goes after it.
- **New Game, or package to complete**: follow [NEW-GAME.md](NEW-GAME.md).
- **Expansion or Variant**: its item in `expansions` or `variants`.
- **Videos**: every chosen one, with `chapters: []`, after those already there:
  the smoke test uses the first. `RulesVideo` names no Expansion, so an
  Expansion's video shows even when it is off. The chapters belong to
  `chapter-video`, once the
  Blocks they link to exist. No video: `videos: []`.

### 6. Check

`bun run check` and `bun run typecheck` in `games/<slug>/`, then
`bun run build` from the repo root, are green.

**Expected red** in `bun run test`, for a newly declared Game only, in the
tests of `apps/web/e2e/smoke.spec.ts` under its name:

- The smoke, the search test and the « p. N » link test stay red until the first
  Section is finished, because they look for a base Block there. Each other Section stays red in its own test (« la
  Section … affiche ses Blocs… ») until it has a base Block, and the offline
  test needs one in the first and the last Section.
- « toucher un chapitre y amène le lecteur… » stays red as long as the first
  video has no chapter: until `chapter-video`. A later video without chapters
  turns nothing red.

Any other red is an error to fix. Tell the user that the branch of a new Game
can't be merged before these are green.

The phase is finished when the validation is dated, `game.ts` declares every
confirmed Rulebook, every chosen video and every Expansion and Variant of the
scope (`expansions`, `variants`), `apps/web/src/games.ts` lists the Game, and only the reds above
remain.
