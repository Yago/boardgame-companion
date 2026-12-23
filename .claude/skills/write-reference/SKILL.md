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

Done when every element of the assigned pages is in one family.

### 2. Write a family

For each element, one entry. The fields are in
`packages/game-kit/src/reference.ts`; `games/7-wonders-duel/reference/` shows
examples.

- `details` follows the Rulebook's text, with its precisions and FAQ.
- `summary` restates it for the table. The effect itself is in it, and it
  still says when and how often the effect applies.
- `page` is the page index in the PDF, not the printed number. Every entry has
  one.
- `image`: see "Visuals". Every entry has its own.
- An Expansion's entry has `expansion`. `rulebook` names the Rulebook when the
  default one is wrong.
- For a Rulebook in another language, translate as ADR 0010 says.

Declare a category in `game.ts` along with its first entries.

Done when every element of the family has its entry, and each text has been
compared with the transcription, then with the page image for pictograms and
numbers.

### 3. Update the coverage

In `COVERAGE.md`, replace each « Manque » you filled with the ids of the
entries. A page that also waits for Blocks keeps « Manque » for those.

### 4. Check

- `bun run check` in `games/<slug>/` and `bun run build` from the repo root are
  green.
- `bun run test` is green, except, for a new Game, the reds that
  `.claude/skills/source-game/SKILL.md` lists under "Expected red".
- In the app, the Reference tab shows each new entry in both levels, with a
  legible visual.

The phase is finished when no row of the scope is marked « Manque » for a
reference category.

## Variants

`game-kit` has two limits here. Check first whether it still does: a `variant`
field in `packages/game-kit/src/reference.ts`, a `rulebook` prop on
`BlockProps` in `packages/game-kit/src/index.ts`. If one is lifted, use it.

- **An entry has no `variant`**: it shows even when the Variant is off. Name the
  Variant in its `summary` and `details`, and point to the Variant's Rulebook
  with `rulebook`.
- **A Block can't name its Rulebook**: `write-rules` leaves out its `page`. An
  entry isn't affected, thanks to `rulebook`.

Tell the user which limits the content met.

## Visuals

The method for every image taken from a Rulebook: entries, `<Figure>` and
Cover. `PDF` and `WORK` are those of
`.claude/skills/extract-rulebook/SKILL.md`.

1. **Get the pixels.** Render the page:

   ```bash
   mkdir -p "$WORK"
   pdftoppm -r 300 -f <page> -singlefile -png "$PDF" "$WORK/render"
   ```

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
   it (ADR 0007): crop pictograms square. Printed tokens and cards are often
   tiny in the PDF, and a higher resolution adds no detail: keep their size.

3. **Look at it enlarged**, each one:

   ```bash
   magick games/<slug>/assets/<id>.webp -filter point -resize 400% "$WORK/zoom.png"
   ```

   The pictogram is whole, nothing of its neighbours shows, and the colours are
   those of the page. Some pictograms are already cut in the PDF: use another
   occurrence, or report it if there is none.

4. **Note the provenance** in `assets/README.md`: file, Rulebook, page, and the
   commands with their crop. Visuals of one family made the same way share one
   entry, with a table of their crops.

Done when every new file of `assets/` has been looked at enlarged and is in
`assets/README.md`.
