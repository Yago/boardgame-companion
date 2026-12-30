---
name: add-game
description: Add a Game to the app end to end, by running the content phases in order. Use when the user wants a new Game, wants an Expansion or a Variant added to an existing Game, or wants to resume an addition already started.
---

# Add a Game

You are the orchestrator: you dispatch the phases, hold the human stops and
report. The phase skills do the writing. The split and its reasons are in
`docs/adr/0009-catalogue-skills.md`; the method behind the phases comes from
`docs/research/bilan-7wd.md`.

## Modes

- **Whole Game**: the base box first, then each owned Expansion, then each
  Variant.
- **Add an Expansion or a Variant**: that one only, in a Game that exists.

The scope is the Game's slug plus « jeu entier », one Expansion id or one
Variant id. Pass it to every phase, in the same words.

## Steps

### 1. Settle the scope

Name the Game, its slug and the mode. Ask only what the request leaves open.
Done when the scope fits in one line.

### 2. Find the next phase

Read the files the table names, from the top. The next phase is the first one
that isn't finished for the scope.

| #   | Phase              | Finished for the scope when                                                                                                                                                                                                                                                                                 |
| --- | ------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | `source-game`      | `games/<slug>/rulebooks/README.md` has a dated confirmation that names the scope, `game.ts` declares every confirmed Rulebook and every Expansion and Variant of the scope (`expansions`, `variants`), and `apps/web/src/games.ts` lists the Game; every video the README records as chosen is declared too |
| 2   | `extract-rulebook` | every Rulebook of the scope has its `.md`, with one `<!-- page N -->` per PDF page, and `games/<slug>/COVERAGE.md` has one row per page of it, or excludes the whole Rulebook with a reason                                                                                                                 |
| 3   | `write-reference`  | no row of the scope is marked « Manque » for a reference category, deferred rows aside                                                                                                                                                                                                                      |
| 4   | `write-rules`      | no row of the scope is marked « Manque » for a Section or a Block, deferred rows aside, and every Block of the scope has its `<Summary>`                                                                                                                                                                    |
| 5   | `chapter-video`    | every video of the scope in `game.ts` has at least one chapter and its line under `## Vidéos de règles` in `COVERAGE.md`, or that section says the scope has no video                                                                                                                                       |
| 6   | `build-tools`      | `## Validations` in `COVERAGE.md` has the dated choice of Tools for the scope, « aucun » included, every Tool it names is declared in `game.ts` with its tests in `test/`, and nothing there is still « à modifier » or « à valider »                                                                       |

- Without a dated confirmation, `source-game` is next, whatever else exists:
  it checks what is there, gets it confirmed, and adds only what is missing.
- One « Manque » for a whole Rulebook is not a row per page: phase 2 is next.
- **A deferred row** is written `**Manque** (#<issue>)`: the user put it off, and
  that issue tracks it. It blocks no phase. When what it waits for arrives,
  remove the number: its phase is next again.
- Inside `write-rules`, the files tell where to resume: Full rules missing,
  then Full rules without a dated validation in `COVERAGE.md` (the human
  stop), then validated Full rules without their Summary.

### 3. Run the phases

Go through the table in order, from the next phase to the last.

- **One agent context per batch.** Split the phase into batches (see the
  contract below) and dispatch each to a fresh subagent. Give it the skill's
  name, the scope, its batch and the user's answers so far, verbatim. Wait for
  it to end before the next one.
- **Check the files yourself.** A phase is finished when its row of the table
  holds, not when its agent says so.
- **You hold the questions and the human stops.** A subagent can't reach the
  user: it ends and returns what to present. Present it, then wait for an
  explicit answer. Dispatch the rest of the phase with what you presented and
  that answer, both verbatim: its agent starts by recording the validation, and
  « oui » alone doesn't say what was approved.
- **A phase the user leaves unfinished**, such as `chapter-video` for a video
  whose chapters nobody can give: carry it to the final report and move on.

Done when each of the six phases is finished, or left unfinished by the user.

### 4. Check and report

Run `bash factory/checks.sh` from the repo root. The build is green. Playwright
and the build both write `apps/web/dist`: never run them at the same time.
The only red the tests may show is the one `source-game` names for a video
without chapters, when the user left `chapter-video` unfinished.

Then report to the user:

- what is covered, and what is missing: the « Manque » rows left, with their
  issue when they are deferred;
- the ambiguities and errors of the Rulebooks, with what was decided;
- the phases left unfinished, the `game-kit` limits met, and any red left;
- the Summary and the Reference to proofread, with their URLs;
- every fix made outside the skills, by you or by the user. Each one is a
  defect of the skill concerned: name the skill and the correction it needs
  (ADR 0009).

## Phase contract

Every phase follows these rules, dispatched from here or launched alone.

- **Scope**: « jeu entier », one Expansion or one Variant. Launched alone
  without one, ask for it.
- **Batch**: a session covers at most one Section, one Expansion for one type
  of content (Blocks or reference entries), one to two families of reference
  entries, one video, the proposal of Tools or one Tool. A bigger scope is a
  list of batches: do yours, name the others in your report. Batches of one Game run one after the
  other, because they all edit `game.ts` and `COVERAGE.md`.
- **Missing input**: stop and name the phase that produces it. A deferred row
  isn't a missing input: do the rest, and say what depends on it.
- **An element the Rulebook doesn't show** (a card's name, which card has which
  effect): ask the user for photos and go on with the rest. If they can't give
  them now, they defer it: open an issue that lists the photos, and mark its
  rows deferred.
- **Re-run**: read what exists and add only what is missing. Text covered by a
  dated validation is settled: propose a change to the user before making it.
- **Ambiguities**: when the Rulebook is ambiguous, contradicts itself or has a
  mistake, look in every source of the README's « Aides pour les ambiguïtés »
  (FAQ, original version, later edition, the publisher's articles), then report
  the page, the quoted passage, the possible readings and the one you recommend.
  Give each reading its source, its page and its words, reread at the source
  before you present it: a reading presented as ours while an edition settles
  it misleads the user. Present what a source contradicts too. The user decides;
  until then the content says what is printed. "Readings" below says how to
  record and mark the answer.
- **Human stops**: launched alone, ask in the session and wait for an explicit
  answer. Dispatched, end there and return what to present.
- **Language**: content and messages to the user in French, with the terms of
  `CONTEXT.md`; identifiers and file names in English.
- **Content model**: `docs/adr/0007-modele-contenu.md`, down to its last
  revision, and the types in `packages/game-kit/src/index.ts`.
- **ADRs**: a change that an ADR rules out comes with a dated revision of it.
- **Uncommitted work**: the files of earlier phases may be uncommitted. Compare
  with the state you found, not with `HEAD`.
- **Look in the app**: the content of an Expansion or a Variant shows only once
  it is on in the Partie window. Look at it alone, then with each other
  Expansion of the Game.
- **Checks**: those the phase names, plus `bun run lint` and
  `bun run typecheck` from the repo root. `bun run lint` doesn't cover
  `games/*`. Dispatched, leave `bun run build` and `bun run test` from the root
  to `add-game`, even when the phase lists them, unless your brief asks for
  them; say so in your report.
- **A `<Symbol>` in a validated text** can be added later, when its entry comes,
  as long as no word changes.
- **Report**: what you produced, what is left, the ambiguities, the checks you
  ran and each red with its cause.

## Readings

What the Rulebook doesn't say is marked where it is written, so that a player
can tell it from the printed rule:

| Source                            | In `summary` and `<Summary>` | In `details` and the Full rules                                           |
| --------------------------------- | ---------------------------- | ------------------------------------------------------------------------- |
| The publisher's FAQ               | « (FAQ de l'éditeur) »       | _FAQ de l'éditeur (absent du Livret) : …_                                 |
| The original version, a later one | « (version anglaise) »       | _D'après la version anglaise (absent du Livret) : …_                      |
| Another source of the publisher   | « (notre lecture) »          | _D'après <la source> (absent du Livret) : …_                              |
| The user's decision               | « (notre lecture) »          | _Notre lecture (ni le Livret ni la FAQ de l'éditeur ne le précisent) : …_ |
| A mistake of the Rulebook         | the corrected rule, unmarked | _Corrigé : le Livret imprime « … »._                                      |
| A card in another language        | unmarked                     | _Traduit de la carte anglaise « X » (carte française non vue)._           |

Without a FAQ, or with one that couldn't be read, the decision's mark is « Notre
lecture (le Livret ne le précise pas) : … ».

Record the user's decisions in `games/<slug>/COVERAGE.md`, under
`## Validations` (create the section if needed), undecided points included:

```markdown
- Lectures acceptées le AAAA-MM-JJ : <périmètre>.
  - A. <question> (p. N) : <lecture>. <Fiche ou Bloc> `<id>`.
  - B. <question> (p. N) : non tranché, le contenu garde le texte imprimé.
```

- A reading goes in the one entry or Block that holds the rule. When the
  Rulebook repeats that rule in several entries, such as four cards of one
  family, it goes in each.
- A rule the Rulebook prints elsewhere is no reading: it needs no mark.
- When that entry isn't written yet, say so here and on its « Manque » row: the
  phase that writes it applies the reading.
- Adding an accepted reading to validated Full rules needs no second
  validation, as long as nothing else in the text changes.
