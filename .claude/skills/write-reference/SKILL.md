---
name: write-reference
description: Write a Game's reference entries (Fiches) in YAML with their WebP visuals, Symbols first. Use after extract-rulebook, to add a family of symbols, cards or tokens, or to make any visual from a Rulebook.
---

# Write the reference

First read "Phase contract" in `.claude/skills/add-game/SKILL.md`.

- **Scope**: the entries of the whole Game, of one Expansion or of one
  Variant. One to two families per batch.
- **Input**: the transcription in `games/<slug>/rulebooks/` and the rows of
  `games/<slug>/COVERAGE.md` that assign pages to reference categories.
  Otherwise: `extract-rulebook`.
- **Output**: `games/<slug>/reference/<category>.yaml`, visuals in `assets/`
  with their provenance, the categories in `game.ts`, `COVERAGE.md` up to date.

A reference entry (`ReferenceEntry`, « Fiche » in French) is the only place for
the effects of a named element: a Block explains the mechanism and points to it.

## Steps

### 1. List the families

From the « Manque » rows and the pictogram glossary of the Rulebooks' README,
list the families and their elements. The Symbols come first: every other text
cites them with `<Symbol>`.

For an Expansion or a Variant, also list the existing entries it touches: an
effect it extends, a word it makes inexact. Each one stays true with the
addition on and off, or is corrected in this batch.

Done when every element of the assigned pages is in one family.

### 2. Write a family

For each element, one entry. The fields are in
`packages/game-kit/src/reference.ts`; `games/7-wonders-duel/reference/` shows
examples.

- `details` follows the Rulebook's text, with its precisions and FAQ.
- `summary` restates it for the table. The effect itself is in it, and it
  still says when and how often the effect applies.
- `page` is the page index in the PDF, not the printed number: the page of the
  effect, when another one shows the element. Only an element the Rulebook
  doesn't show at all has none.
- `image`: see "Visuals". Every entry has its own. A family whose elements have
  no visual may share one file, noted in the provenance.
- `id` in English, different from every other entry's and every Block's.
  `game-kit check` only sees duplicates between entries: compare with the Blocks
  yourself, and leave the name of a mechanism to its Block.
- An element the Rulebook doesn't name gets a descriptive name of ours: say so
  in `COVERAGE.md`. Elements that differ only by a colour are one entry each
  when they are separate cards or tokens.
- Two elements of the same name, such as an ability and a card, take ids that
  say which (`mardrome-card`), and names that tell them apart in the search.
- An element the Rulebook doesn't show, when the user has no photo of it: look
  for the card online, at the publisher first. Say in `COVERAGE.md` where each
  text comes from, and mark it as "Readings" says. Without a reliable text, no
  entry: its row is deferred.
- A `<Symbol>` cites an entry that exists: write the cited one first, or add the
  link when it comes.
- Put a `<Symbol>` in the sentence rather than alone in parentheses, where it
  wraps badly.
- What comes from the publisher's FAQ or from the user is marked as "Readings"
  says in `.claude/skills/add-game/SKILL.md`.
- An Expansion's entry has `expansion`. `rulebook` names the Rulebook when the
  default one is wrong.
- For a Rulebook in another language, translate as ADR 0010 says.

Declare a category in `game.ts` along with its first entries. The first one also
brings the model's `/// <reference types="…" />` line for the YAML imports.

Done when every element of the family has its entry, and each text has been
compared with the transcription, then with the page image for pictograms and
numbers.

### 3. Update the coverage

In `COVERAGE.md`, replace each « Manque » you filled with the ids of the
entries. A page that also waits for Blocks keeps « Manque » for those. A
pictogram left without an entry on purpose has its reason there.

### 4. Check

- `bun run check` in `games/<slug>/` and `bun run build` from the repo root are
  green.
- `bun run test` is green, except, for a new Game, the reds that
  `.claude/skills/source-game/SKILL.md` lists under "Expected red".
- In the app, the Reference tab shows each new entry in both levels, with a
  legible visual. A `<Symbol>` shows its visual at the height of the text: look
  at it there too.

The phase is finished when no row of the scope is marked « Manque » for a
reference category, deferred rows aside.

## Variants

- **An entry of a Variant** has `variant`: it shows, with the Variant's badge,
  only while the Variant is on. With `expansion` too, both must be on.
- **A page of the Variant's own Rulebook** takes `rulebook` along with `page`:
  `variant` doesn't choose the Rulebook, so `page` alone points to the base one,
  or to that of the entry's `expansion`. The same goes for a Block.
- **A base visual that a Variant contradicts** is hidden with `hiddenWith`, and
  the Variant's visual goes in its Block: see "Expansions and Variants" in
  `.claude/skills/write-rules/SKILL.md`.

## Visuals

The method for every image taken from a Rulebook: entries, `<Figure>` and
Cover. `PDF` and `WORK` are those of
`.claude/skills/extract-rulebook/SKILL.md`.

1. **Get the pixels.** Render the page:

   ```bash
   mkdir -p "$WORK"
   pdftoppm -r 300 -f <page> -singlefile -png "$PDF" "$WORK/render"
   ```

   A vector pictogram, sharp at any zoom in the PDF, is rendered at `-r 600`.

   For a scan, start from the page's own image (`pdfimages -list` gives its
   resolution): a higher `-r` adds no detail.

   When the visual is one image of the PDF (`pdfimages -list`), you can take it
   directly with `pdfimages -f <page> -l <page> -png "$PDF" "$WORK/image"`.
   Many are CMYK JPEGs: `-png` converts them properly, while ImageMagick
   inverts the colours of an extracted JPEG.

2. **Crop and convert**, 1200 px wide at most:

   ```bash
   magick "$WORK/render.png" -crop <width>x<height>+<x>+<y> +repage -resize '1200x>' "$WORK/visual.png"
   mkdir -p games/<slug>/assets
   cwebp -quiet -q 80 "$WORK/visual.png" -o games/<slug>/assets/<id>.webp
   ```

   A square file is displayed as an icon next to the name, any other shape below
   it (ADR 0007): crop pictograms and round tokens square, on a transparent
   background when the page's would show. When the crop can't be square without
   a neighbour, extend it by its edges (`-virtual-pixel edge`); the commands are
   in `games/7-wonders-duel/assets/README.md`. A `<Figure>` shows at 320 px high
   at most: split a taller one. It is displayed large on a dense screen: enlarge a small scanned
   crop about three times (`-resize 300%`) so that its text stays readable. A
   pictogram is 144 px square. Printed tokens and cards are often
   tiny in the PDF, and a higher resolution adds no detail: keep their size.

3. **Look at it enlarged**, each one:

   ```bash
   magick games/<slug>/assets/<id>.webp -filter point -resize 400% "$WORK/zoom.png"
   ```

   The pictogram is whole, nothing of its neighbours shows, and the colours are
   those of the page. In the app, look at a white or black pictogram in both
   themes. Some pictograms are already cut in the PDF: use another
   occurrence, or report it if there is none.

4. **Note the provenance** in `assets/README.md`: file, Rulebook, page, and the
   commands with their crop. Visuals of one family made the same way share one
   entry, with a table of their crops.

Done when every new file of `assets/` has been looked at enlarged and is in
`assets/README.md`.
