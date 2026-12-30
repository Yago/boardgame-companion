---
name: build-tools
description: Propose a Game's Tools (score, costs…) from its rules, let the user choose, then write their tested calculations and their interface. Use after write-rules, to add a Tool, or to adapt the Tools to an Expansion or a Variant.
---

# Build the Tools

First read "Phase contract" in `.claude/skills/add-game/SKILL.md`.

- **Scope**: the Tools of the whole Game, or what one Expansion or one Variant
  changes in them. The proposal is one batch, then one Tool per batch.
- **Input**: the Blocks and reference entries of the scope (otherwise:
  `write-rules`, `write-reference`), the transcription in
  `games/<slug>/rulebooks/` and `games/<slug>/COVERAGE.md` (otherwise:
  `extract-rulebook`).
- **Output**: `games/<slug>/tools/`, `games/<slug>/test/`, the `tools` of
  `game.ts`, and the dated choice in `COVERAGE.md`.

The contract of a Tool is in `docs/adr/0008-contrat-outil-partie.md`; the model
is `games/7-wonders-duel/`. A Tool is made for its Game: there is no shared
library of Tools.

Where to resume, from `## Validations` in `COVERAGE.md`:

- no choice of Tools for the scope: step 1;
- a chosen Tool that is not declared, or still « à modifier »: step 3;
- a line « Cas construits à valider »: step 6;
- « aucun »: nothing is left, unless the user asks for a Tool.

## Steps

### 1. Prepare the proposal

Read the Full rules of the scope. A Tool is worth proposing when players count,
add up or compare several things at the table: final scoring, a cost with
exceptions, a track to keep. Proposing none is a valid result.

For each Tool, prepare its test cases:

- **from the Rulebook**: every worked example with numbers, with its page, and
  those of the other official sources in the README (a later edition, the
  original version), look at their page images when they have no text layer;
- **constructed**: for each rule, exception or limit no example covers, a case
  whose expected result you work out by hand from the rule;
- **input and state**, when the result shows it: an empty field next to a typed
  0, a round or a line half entered, a Variant or a number of Players changed
  during the Partie, Variants that exclude each other.

Give each case the full name its test will have, readable alone: « construit :
34 à 28, puis 30 à 12 », never « le même, avec… ».

`page` is the page index in the PDF, not the printed number.

**For an Expansion or a Variant**, also go through the existing Tools: list those
the addition makes wrong or incomplete, and prepare their change like a new
Tool, and those it leaves right, with the reason. Tests already in the repo
aren't up for validation, unless the scope changes their result.

Read the readings the user accepted, under `## Validations` in `COVERAGE.md`: a
case may rest on one, and names it. A case that needs a new reading follows
"Ambiguities" and "Readings" in `.claude/skills/add-game/SKILL.md`: compare it
with every source first, and once accepted, write it in the entry or Block that
holds the rule too.

Done when every rule a Tool applies has at least one case.

### 2. Human stop: the choice of Tools

Reached before any code: this phase has changed no file.

**Present**, for each Tool, new or to change:

- what it calculates, what players enter, and what it doesn't cover;
- the Expansion it requires, if any: a base Tool that gains a field for an
  Expansion requires none;
- for a changed Tool, whether the entries of a current Partie are lost (its
  `version` increases, step 5), and the ADR it revises, if any;
- the labels it adds on screen, with what it says when there is nothing to show;
- the Rulebook's cases, with their page;
- the constructed cases, each with its expected result and the rule it comes
  from.

Then name the Tools checked and left unchanged, and in one line each the ideas
you rule out, without cases. If you propose none, say why.

Dispatched, end there and return this proposal in full: the agent that records
the choice receives it together with the answer, and has nothing else to go by.

**Wait for** an explicit choice: the Tools kept, possibly none, and the approval
of their constructed cases. After a correction, present again what changed.

**Record it** as the first thing you write, in `games/<slug>/COVERAGE.md`, under
`## Validations` (create the section if needed):

```markdown
- Outils choisis le AAAA-MM-JJ : <périmètre>, <Nom> (`<id>`), <Nom> (`<id>`, à modifier) ; cas construits validés.
  - `<id>` : calcule <…> ; on saisit <…> ; ne couvre pas <…> ; exige <Extension ou rien>.
  - `<id>`, « Livret, p. N : <cas> » → <résultat attendu>.
  - `<id>`, « construit : <cas> » → <résultat attendu> ; règle : <règle>, p. N ou lecture <lettre>.
  - `<id>` : vérifié, inchangé ; <raison>.
```

A rule shared by several cases is written once, above them. For each Tool
kept, as approved: one line that describes it, then one per case,
with the name its test will have. Each Tool is then written in a fresh context, from these lines alone: a
case names everything players enter that changes its result. Without the
proposal in hand, don't rebuild the cases from memory: go back to step 1.

Or, when the user keeps none, « aucun » meaning no new Tool and no change:

```markdown
- Outils choisis le AAAA-MM-JJ : <périmètre>, aucun.
```

With « aucun », run `bun run check` in `games/<slug>/`: the phase ends here.

### 3. Write the calculations and their tests

Start from the description and the cases recorded for the Tool in
`COVERAGE.md`. They are settled: if one looks wrong, ask the user before
changing it.

**First Tool of the Game**: add to its `package.json` what
`.claude/skills/source-game/NEW-GAME.md` left out, as in the model: the scripts
`test` and `test:unit` (`vitest run`), `vitest`, `@workspace/ui` and `cn`. Then
run `bun install`.

- The calculations are pure functions in `tools/*.ts`, without React. They take
  the state of the Tool, and the active Expansions or Variants when the result
  depends on them.
- Write the recorded cases as tests first, and see each one red: against a stub
  that returns a wrong value, since a missing import runs no test.
- When the rule is silent on a case met while coding, don't choose: the screen
  says what isn't settled, and the report asks the question.
- The tests are in `test/*.test.ts`. Every exported calculation has at least one.
- A test is named « Livret, p. N : … » or « construit : … », as in
  `games/7-wonders-duel/test/cost.test.ts`. For another Rulebook than the base
  one, name it: « Livret Pantheon, p. N : … ».
- The expected result comes from the Rulebook or from the rule, never from what
  the code returns. When a test is red, reread the rule before touching the
  expected result.

Done when each case recorded for the Tool in `COVERAGE.md` is a test with the
same name and the same expected result, and `bun run test:unit` is green in
`games/<slug>/`. A constructed case that you add during this phase and that isn't
recorded there goes through step 6. Constructed tests that were already in the
repo don't: leave them as they are, unless the scope changes their result.

### 4. Write the interface

In `tools/<id>.tsx`, a default export that only displays and enters: the numbers
come from step 3.

- `useSessionToolState(initial)` holds the state, with `initial` declared outside
  the component. `useSession()` gives the active Expansions and Variants, and
  the Players, whose names every Tool shares.
- What the Tool doesn't cover is said on screen.
- The model's `CountField` reads an empty field as 0. Where a 0 is a real entry,
  keep empty apart (`null`).
- The smoke test looks for a number field (`spinbutton`), empty or 0 at the
  start, in the first Tool without `requires`. If that Tool has no use for one,
  tell the user.

### 5. Declare it

In the `tools` of `game.ts`:

```ts
{
  id: "<id>",
  name: "<Nom>",
  version: 1,
  component: lazy(() => import("./tools/<id>.tsx")),
},
```

- `requires` lists the Expansions the Tool needs. It takes no Variant: a Tool
  made for one reads `variants` from `useSession()`.
- When you change the shape of an existing Tool's state, increase its `version`:
  the stored state is then reset instead of being misread.
- For a changed Tool, replace « à modifier » with « modifié » in the line of
  step 2, once its tests are green.

With the dev server (`CLAUDE.md`), open the Tool at 320, 390 and 1280 px wide and
enter one case of the Rulebook, or a constructed one: the page shows the expected
result and never scrolls sideways. A Tool loads on demand: in a script, wait for
one of its fields. For an Expansion or a Variant, look at it
turned on and off.

### 6. Constructed cases added later

A constructed case the user hasn't seen is not validated, even when its test is
green. Only cases where a rule or a visible result is at stake count: a test of
pure mechanics (parsing, adding a line) needs no validation. Write each one down
as soon as you add it, under `## Validations`:

```markdown
- Cas construits à valider :
  - `<id>`, « construit : <cas> » → <résultat attendu> ; règle : <règle>, p. N.
```

Your report says they are not validated. Before the phase ends, present each one
with its expected result and the rule it comes from, like at step 2, and wait
for an explicit answer. Then date the first line and keep the cases under it:

```markdown
- Cas construits validés le AAAA-MM-JJ :
  - `<id>`, « construit : <cas> » → <résultat attendu> ; règle : <règle>, p. N.
```

### 7. Check

- `bun run check` and `bun run test:unit` in `games/<slug>/`, then
  `bun run build` from the repo root, are green. `[missing-tool-tests]` means a
  Tool is declared without a test file or without the scripts that run it. It
  only sees that tests exist: that each calculation has one is for you to check.
- `bun run test` is green, except, for a new Game, the reds that
  `.claude/skills/source-game/SKILL.md` lists under "Expected red" and that
  still apply.

The phase is finished when the dated choice for the scope is in `COVERAGE.md`,
every Tool it names is declared and tested with none left « à modifier », no
constructed case waits for a validation, and `bun run check`,
`bun run test:unit` and `bun run build` are green. With « aucun », the line and a
green `bun run check` are enough.
