---
name: chapter-video
description: Split a Game's rules videos into timestamped chapters linked to its Blocks, from the YouTube chapters, else the transcript, else the user. Use after write-rules, or when a declared rules video has no chapters.
---

# Chapter the rules videos

First read "Phase contract" in `.claude/skills/add-game/SKILL.md`.

- **Scope**: the rules videos of the whole Game, of one Expansion or of one
  Variant. One video per batch.
- **Input**: the videos declared in `game.ts`, or `videos: []` once
  `source-game` has looked for them (otherwise: `source-game`), the Blocks of
  the scope in `games/<slug>/rules/` (otherwise: `write-rules`), and
  `games/<slug>/COVERAGE.md` (otherwise: `extract-rulebook`).
- **Output**: the `chapters` of each video in `game.ts`, and its line under
  `## Vidéos de règles` in `COVERAGE.md`.

The commands below use three variables, to set in each shell call: `ID`, the
video's `youtubeId`, `URL`, `https://www.youtube.com/watch?v=$ID`, and `WORK`, a
work folder outside the repo such as `${TMPDIR:-/tmp}/videos/<slug>`.

## Steps

### 1. List the videos

`RulesVideo` doesn't say which Expansion a video is about. For an Expansion or a
Variant, take the videos whose title names it, and ask the user about a doubtful
one.

- **No video in the scope**: go to step 6 and write that line.
- **A video with chapters and its line in `COVERAGE.md`** is done, unless the user
  asks for finer chapters: add them from the transcript (step 3) and complete
  its line.
- **A video with chapters but no line**: keep its chapters, check their links
  (steps 2 and 4), then write its line. Its source is YouTube when the times are
  those of the YouTube chapters; otherwise ask the user, never guess it.

Done when you know which videos still need chapters, a line, or both.

### 2. Fetch the chapters and the transcript

```bash
yt-dlp --skip-download --print "%(chapters)j" "$URL"
```

It prints a JSON list (`start_time`, `title`), or `NA` when the video has no
chapters.

Fetch the transcript in both cases, since it is also what the links are checked
against:

```bash
mkdir -p "$WORK"
yt-dlp --skip-download --write-subs --write-auto-subs --sub-langs "fr-orig,fr" --sub-format json3 -o "$WORK/%(id)s.%(ext)s" "$URL"
```

It writes `$ID.fr.json3`, `$ID.fr-orig.json3` or both. Read `fr`,
or `fr-orig` when it is alone. To get one line per caption, with
its start in seconds:

```bash
jq -r '.events[] | select(.segs) | {t: (.tStartMs / 1000 | floor), s: ([.segs[].utf8] | join("") | gsub("\\s+"; " "))} | select(.s != " ") | "\(.t)\t\(.s)"' "$WORK/$ID.fr.json3"
```

To get one line per word, with its exact start:

```bash
jq -r '.events[] | select(.segs) | .tStartMs as $t | .segs[] | select(.utf8 != "\n") | "\(($t + (.tOffsetMs // 0)) / 1000)\t\(.utf8)"' "$WORK/$ID.fr.json3"
```

A command that fails (network, 429, sign-in request) says nothing about the
video: update `yt-dlp` and try again before you conclude. This method was tried
on a Ludochrono without chapters: the result and its limits are in
`docs/adr/0009-catalogue-skills.md`.

Done when you have the output of both commands, or know that one has none.

### 3. Get the chapters

Take the first source that exists:

1. **YouTube chapters**, when the first command printed a list. Keep them all.
   When one covers several Blocks, propose finer chapters from the transcript in
   your report, each with its time and Block: they are added if the user agrees.
2. **Transcript**, when it printed `NA` and the second command wrote a file. Read
   it whole. A chapter starts where the video changes subject; bring the
   subjects close to the Blocks, without forcing one chapter per Block. A
   chapter may last only ten seconds when it explains a Block of its own. A
   sentence often starts in the middle of a caption: take the time of its first
   word, from the second listing.
3. **The user**, when there is neither. See "Ask for the chapters".

Automatic captions distort proper nouns, game terms and numbers. They tell where
a subject is, never what the rule says: nothing from them goes into a Block or a
reference entry.

Write each chapter in this form:

- `time` in whole seconds, rounded down, in playing order;
- `name` short and in French, with the terms of the Rulebook. A YouTube title in
  capitals goes to normal case (« MISE EN PLACE » → « Mise en place »), and a
  foreign one is translated.

Done when the chapters run from the start of the video to its end.

### 4. Link the Blocks

A chapter gets a `block` only if the video explains that Block during the
chapter: read that part of the transcript next to the Block, for YouTube
chapters too. Mentioning a subject is not explaining it.

- No matching Block (introduction, conclusion, several subjects at once): no
  `block`.
- A Block links back to the first chapter that cites it: cite each Block once
  per video, in the chapter that explains it best. A first mention inside
  another chapter doesn't count.
- A wide chapter over several Blocks: link the one it starts with, when the
  passage explains it.
- **The video contradicts the Rulebook**: link the Block when the rest of the
  passage explains it well, leave it out when the error is its main point. The
  Block keeps the rule of the Rulebook. Write the error in step 6. The same goes
  for a video faithful to a mistake of the Rulebook that the app corrects.
- **Without a transcript**, a link can only come from the title. Keep it when the
  title leaves no doubt, and list it in your report as « déduit du titre, non
  vérifié ».

Done when each chapter has its Block or a reason to have none.

### 5. Declare and check

Write the `chapters` in `game.ts`, then run `bun run check` in `games/<slug>/`:
it checks the times and the ids of the Blocks.

Then, in the app, touch two chapters and the « Vidéo » link of a Block: the player
gets the right start. A headless browser may not play the video. In that case,
say in your report that nobody has checked the times against the picture, and
ask the user to try two or three.

Done when the check is green and the player gets the right starts.

### 6. Record it

Last, in `games/<slug>/COVERAGE.md`, under `## Vidéos de règles` (create the
section before `## Validations` if needed), one line per video of the scope, with the source of its
chapters:

```markdown
- `<youtubeId>` (<périmètre>) : chapitres <YouTube | déduits de la transcription | saisis par l'utilisateur | YouTube, plus N déduits de la transcription (<temps>)>, le AAAA-MM-JJ.
  - Erreur à <m:ss> : <ce que dit la vidéo> ; Livret, p. N : <la règle>.
```

Or, when the scope has no video:

```markdown
- Aucune Vidéo de règles (<périmètre>), le AAAA-MM-JJ.
```

A time the user approved may move by a few seconds to the first word of its
subject: say it in your report.

`bun run build` from the repo root is green. `bun run test` is green too, once
the first video of the Game has a chapter.

The phase is finished when every video of the scope has at least one chapter and
its line in `COVERAGE.md`, or the line « Aucune Vidéo de règles » is there for
the scope, and `bun run check` is green.

## Ask for the chapters

This is a question, not a validation: nothing is dated under `## Validations`.
Dispatched by `add-game`, end there and return the question.

**Ask** for the list of chapters, one « m:ss nom » per line. Give the video's
title, URL and duration, what you tried, and the titles of the Blocks to look
for. Continue from step 3 with the answer; the user can also say which Block a
chapter explains.

If the user has no list to give, they choose:

- **remove the video**: take it out of `game.ts`. If the scope has no other,
  write the line « Aucune Vidéo de règles »;
- **leave the phase unfinished**: keep `chapters: []` and write no line. Say in
  your report that the test « toucher un chapitre y amène le lecteur… » stays
  red if it is the first video of the Game.

Never invent a chapter to finish the phase.
