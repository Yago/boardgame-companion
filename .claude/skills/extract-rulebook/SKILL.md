---
name: extract-rulebook
description: Transcribe a Game's Rulebook PDF word for word next to the PDF, text or scan, and assign each of its pages in COVERAGE.md. Use after source-game, before any rules or reference content is written, or when a Rulebook has no transcription.
---

# Extract a Rulebook

First read "Phase contract" in `.claude/skills/add-game/SKILL.md`.

- **Scope**: the Rulebooks of the whole Game, of one Expansion or of one
  Variant. One Rulebook per batch.
- **Input**: the PDF in `games/<slug>/rulebooks/`, declared in `game.ts` and
  confirmed in the README's `## Validations`. Otherwise: `source-game`.
- **Output**: `games/<slug>/rulebooks/<name>.md`, the pictogram glossary (in
  that folder's README for the base Game, at the top of the `.md` for the
  pictograms of an Expansion or a Variant), and a row per page in
  `games/<slug>/COVERAGE.md`.

Everything the content phases write rests on this text. The tools were compared
in `docs/research/pipeline-extraction.md`.

The commands below use two variables, to set in each shell call: `PDF`, the
Rulebook, and `WORK`, a work folder outside the repo such as
`${TMPDIR:-/tmp}/rulebooks/<slug>-<name>`. It is disposable: anything in it can
be made again.

## Steps

### 1. Diagnose

Note the output of `git status --short -uall` first: step 6 compares with it.

```bash
pdfinfo "$PDF"             # pages, page size
pdffonts "$PDF"            # fonts: none in a scan
pdftotext "$PDF" - | wc -w # words: 0 in a scan
```

- **Text**: fonts, and a word count that fits the pages. Continue with step 2.
- **Scan**: no font and no word. Skip step 2.
- A text PDF may still have pages that are only an image: treat those pages as
  a scan.

### 2. Draft (text branch)

`pymupdf4llm` runs in an isolated Python environment inside `WORK`. Python 3.12
is the tested version: with a Python too recent for it, `pip` installs an old,
empty `pymupdf4llm` without an error, and only the import fails.

```bash
mkdir -p "$WORK"
python3.12 -m venv "$WORK/venv"
"$WORK/venv/bin/pip" install -q pymupdf4llm
"$WORK/venv/bin/python" -I - "$PDF" "$WORK/draft.md" <<'PY'
import sys, pathlib, pymupdf4llm

chunks = pymupdf4llm.to_markdown(sys.argv[1], page_chunks=True, ignore_images=True)
pages = [f"<!-- page {n} -->\n\n{chunk['text']}" for n, chunk in enumerate(chunks, 1)]
pathlib.Path(sys.argv[2]).write_text("\n\n".join(pages))
PY
```

The draft gives spelling, numbers and headings. It loses every pictogram, mixes
up columns and adds noise from the illustrations: the page image settles those.

### 3. Page images

```bash
mkdir -p "$WORK/pages"
pdftoppm -r 150 -png "$PDF" "$WORK/pages/p"
```

For a scan, `pdfimages -list` gives the real resolution: a higher `-r` adds no
detail, so enlarge the crop instead (`-resize 300%`).

For a dense passage, render its page at 300 dpi and crop
(`<width>x<height>+<x>+<y>`, in pixels):

```bash
pdftoppm -r 300 -f <page> -singlefile -png "$PDF" "$WORK/dense"
magick "$WORK/dense.png" -crop 1100x1100+0+0 +repage "$WORK/crop.png"
```

### 4. Transcribe

Write the `.md` page by page, looking at each page's image. The conventions
(page markers, `[Symbole : Nom]`, illustrations, tables) are in
`games/7-wonders-duel/rulebooks/README.md`: apply them, and note them in this
Game's README. Name each pictogram in the glossary the first time you meet it,
then always by that name; an Expansion reuses the names of the base Game.

- **Text branch**: the image gives the order and the pictograms, the draft the
  spelling and the numbers.
- **Scan branch**: read the images themselves, with enlarged crops for small
  print, tables and pictograms. Classic OCR is ruled out (ADR 0010).
- **Card pages** (costs, effects, links between cards) are pictograms: read
  them from enlarged crops, card by card, in both branches.
- **What only an illustration says** (a value on a token, a position, an order, a
  number of cards) is a rule: write it in the `[Illustration : …]`.
- **Rulebook in another language**: transcribe it in its language. The content
  phases translate.
- **An original version or another edition** helps you read a blurred word; it
  never replaces what is printed. Note what differs in a table of the README.
- **A second Rulebook**: reuse the glossary's names, and check whether it
  confirms or contradicts the mistakes noted for the first.
- **What you can't read** is `[illisible]`, with your best guess in the report.

Save after each few pages: a re-run starts at the first missing `<!-- page N -->`.

### 5. Proofread

Once the whole text is written, go back to page 1 and compare each page with
its image: every sentence, number and pictogram, and every `[Illustration : …]`
against what is drawn. Compare card pages item by item, against enlarged crops.

Compare the elements with the list of components too: list in your report those
the Rulebook doesn't name, or doesn't show, with the photos that would settle
them. Write that list at the top of `COVERAGE.md` too, and the ambiguities and
mistakes in the README: a report isn't in the repo.

For a scan, tell the user in your report that a human proofreading of the `.md`
is indispensable, and list the passages you were least sure of.

When it is done, note in the README, for this Rulebook, « comparée page par page
aux images de `<name>.pdf` le AAAA-MM-JJ ». A re-run that finds a complete `.md`
without that note proofreads it;
with the note, it goes straight to step 6.

Done when every page has been compared, and this prints the page count of
`pdfinfo`:

```bash
grep -c '^<!-- page ' games/<slug>/rulebooks/<name>.md
```

### 6. Assign every page

Last, because these rows are the sign that the extraction is finished: give the
Rulebook its table in `COVERAGE.md`, one row per PDF page. The model is
`games/7-wonders-duel/COVERAGE.md`. The third column says where the page goes:

- `**Manque** : Section \`<id>\`` for rules, with a Section of the Game's own
  if none of the common ones fits;
- `**Manque** : Fiches \`<category>\`` for the effects of named elements;
- both, when the page has both;
- the id of the Variant or Expansion, in each row that concerns one. A precision
  that only matters in a Variant goes to a Block of the Variant, not to a base
  entry;
- `Exclue : <raison>` for a page without rules, or that repeats another.

The pages at the end of a Rulebook are the ones that get lost, since no common
Section calls for them: symbol and effect descriptions go to a reference
category, the card list to a Block of a named Section.

Every pictogram of the glossary needs a category too. If no page describes it,
name its category in the row of the first page that prints it: `write-reference`
only follows these rows.

The table replaces a single « Manque » written for the whole Rulebook. Rows
that already name Blocks or entries stay.

Done when the table has as many rows as the PDF has pages, and this phase added
or changed no file of the repo besides the transcription, the README and
`COVERAGE.md`: compare `git status --short -uall` with its output from before
step 1. Files left uncommitted by earlier phases are expected there. The checks
keep the state they had before the phase.
