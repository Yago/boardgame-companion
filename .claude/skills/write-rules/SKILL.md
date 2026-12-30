---
name: write-rules
description: Write a Game's Sections in MDX, the Full rules first, then the Summary once the user has validated them. Use after write-reference, to add the Blocks of a Section, an Expansion or a Variant, or to write the Summary of validated Full rules.
---

# Write the rules

First read "Phase contract" in `.claude/skills/add-game/SKILL.md`.

- **Scope**: the Blocks of the whole Game, of one Expansion or of one Variant.
  One Section per batch, or one Expansion.
- **Input**: the transcription in `games/<slug>/rulebooks/`, the rows of
  `games/<slug>/COVERAGE.md` (otherwise: `extract-rulebook`), and the reference
  entries of the scope (otherwise: `write-reference`).
- **Output**: the Blocks in `games/<slug>/rules/<section>.mdx`, their visuals,
  `COVERAGE.md` up to date, with the dated validation.

The work has two parts with a human stop between them. Part 2 starts from a
validation dated in `COVERAGE.md`, never from an unvalidated text.

## Part 1: the Full rules

### 1. Write the Section

Follow the Rulebook's order. When another order reads better, such as cards before
the end of a round, propose it at the human stop. `games/7-wonders-duel/rules/turn.mdx` is an example
of the form.

- **Everything is there**: each rule, precision and example of the assigned
  pages is in a Block, or in a reference entry for the effects of a named
  element. The Block then points to the entries, and doesn't repeat a table that
  one of them holds.
- **No `<Summary>` yet**, and no placeholder in its place: a provisional text
  turns the check green and could be published.
- **`page`** is the page index in the PDF, not the printed number.
- **`<Symbol>`** goes where the Rulebook prints a pictogram, with the name still
  written in the sentence.
- **Visuals are part of the writing**: each diagram, setup or illustrated
  example that carries a rule gets its `<Figure>` in the same batch, made with
  "Visuals" in `.claude/skills/write-reference/SKILL.md`. Mood illustrations
  stay out.
- **What a diagram says** goes in the text too, not only in the `alt`.
- **A rule on two pages**: `page` is the first, `COVERAGE.md` has the other.
- **A Block's id** differs from every entry's: `game-kit check` doesn't compare
  them.
- **The card list** is one Block with tables, written once all the entries
  exist, since its effects are `<Symbol>`s.
- **A Section of the Game's own** is declared in `game.ts` with its first Block.
- For a Rulebook in another language, translate as ADR 0010 says.

An Expansion or a Variant also follows "Expansions and Variants" below.

### 2. Compare

Go through the transcription sentence by sentence and find each one in the Blocks
or the entries: same numbers, conditions, exceptions and order. Compare tables
and pictograms with the page image too, card by card.

Done when every sentence of the assigned pages has its place, or is excluded
with a reason in `COVERAGE.md`.

### 3. Look at it in the app

With the dev server (`CLAUDE.md`), open the Section with `?level=full` at 320,
390 and 1280 px wide, in both themes, and with each Variant of the Section on. At 1280 px a Block's column is still only 512 px. The page
never scrolls sideways, a table's last column can be reached, and each visual is
legible.

### 4. Update the coverage and check

In `COVERAGE.md`, replace each « Manque » you filled with the ids of the Blocks.

Then run `bun run check` in `games/<slug>/`. **Expected red**: one
`[block-levels]` error « il manque la Synthèse (<Summary>) » per new Block, and
nothing else. `bun run build` runs the same check and fails for the same reason.
Any other error is to be fixed now.

### 5. Human stop: the Full rules

Reached when every Section of the scope has been through steps 1 to 4.

**Present**: the Sections to read, with their URL in `?level=full` (and the
Expansion or Variant to turn on in the Partie window); the Rulebook pages each
one covers; the base Blocks each Variant contradicts; where the text departs from the printed words; the ambiguities, each
with a letter, its page, its passage and your reading; the base entries and
visuals the addition makes false; the expected red.

**Wait for** an explicit approval of the Full rules, read against the Rulebook.
Apply the corrections, repeat steps 2 to 4 on what changed, and present again.

**Record it** in `COVERAGE.md`, under `## Validations` (create the section if
needed):

```markdown
- Règles complètes relues contre le Livret le AAAA-MM-JJ : <périmètre>.
```

Then record the answers on the ambiguities, and write them in the content, as
"Readings" says in `.claude/skills/add-game/SKILL.md`. Check each source again
while you do: tell the user when one says something else than what they approved.

## Part 2: the Summary

### 6. Write the Summary

Without a dated validation for the scope, go back to step 5. With it, write each
Block's `<Summary>`, its first child, from the validated text and not from the
PDF. The validated text is the Block, the other Blocks and the entries it points
to: a number a player needs may come from there.

- Keep what players look up at the table: the sequence, the numbers, the
  exceptions, the scoring. A Summary that says an element exists but not what it
  is for has missed the point.
- Name an element with its `<Symbol>` and a few words; its effect stays in its
  entry.
- Repeat, unchanged and with its `hiddenWith`, a `<Figure>` that players look
  up: a setup, a structure, a track. Leave out one that only illustrates an
  example.
- Write like the existing Summaries: the infinitive and « on », a list for a
  sequence, a few lines per Block.
- Shortening must not change the rule. Reread each Summary alone, as someone who
  has forgotten the game: would they play it as the Full rules say? "Every
  turn", "once" and "if" are the words whose loss changes a rule.
- A reading keeps its short mark, and a Variant's Block its « Remplace … ».
- The Full rules stay as validated, accepted readings aside. To prove it, compare
  the files without their `<Summary>` before and after.
- The last batch reads all the Summaries in a row, as a player would.

A batch that leaves other Blocks without a Summary keeps the check and the build
red for those, and only for those.

### 7. Check

- `bun run check` in `games/<slug>/` and `bun run build` from the repo root are
  green.
- `bun run test` is green, except, for a new Game, the reds that
  `.claude/skills/source-game/SKILL.md` lists under "Expected red" and that
  still apply.
- The Summary level is legible at the three widths of step 3.

The phase is finished when no row of the scope is marked « Manque » for a
Section or a Block, deferred rows aside, and every Block of the scope has its two
levels.

## Expansions and Variants

- Their rules are Blocks of their own, with `expansion` or `variant`, placed
  right after the base Block they change. The text of the base Block stays as it
  is. When several Expansions change the same base Block, their Blocks follow
  the order of `expansions` in `game.ts`.
- A Block that replaces a base rule starts with « Remplace » and the exact title
  of the base Block, and its Section when it is another. List in part 1 every
  base Block the addition contradicts: nothing else warns the player, since
  `hiddenWith` hides a `<Figure>`, not a Block.
- It comes after the last base Block it changes. Blocks of several Variants
  follow the order of `variants`. Small Variants can share one batch.
- A Block has one `expansion`. A rule for two Expansions together goes in a
  Block of the one whose Rulebook states it, and its title and first sentence
  name the other.
- When an Expansion or a Variant contradicts a base visual, hide that `<Figure>`
  with `hiddenWith` and put the addition's own visual in its Block. A visual that
  is only incomplete stays. `hiddenWith` takes one or more Expansion and Variant
  ids, separated by spaces, and works between additions too: hide an Expansion's
  visual that another one contradicts. A visual partly contradicted and needed
  for the rest stays: tell the user.
- A Block's `page` points to its Expansion's Rulebook, otherwise to the base one.
  When the page is in another Rulebook, such as a Variant's own, give the Block
  `rulebook`, the id of that Rulebook, along with `page`.
- A reference entry that belongs to a Variant has `variant`, and `rulebook` with
  `page` when its page is in the Variant's own Rulebook, as in `write-reference`.
- Reread the base reference entries the addition touches. Report to the user
  those it makes false, with the sentence at fault.
