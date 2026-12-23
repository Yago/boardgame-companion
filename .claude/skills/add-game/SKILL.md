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

| #   | Phase              | Finished for the scope when                                                                                                                                                                                                                       |
| --- | ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | `source-game`      | `games/<slug>/rulebooks/README.md` has a dated confirmation that names the scope, `game.ts` declares every confirmed Rulebook and every Expansion and Variant of the scope (`expansions`, `variants`), and `apps/web/src/games.ts` lists the Game |
| 2   | `extract-rulebook` | every Rulebook of the scope has its `.md`, with one `<!-- page N -->` per PDF page, and `games/<slug>/COVERAGE.md` has one row per page of it, or excludes the whole Rulebook with a reason                                                       |
| 3   | `write-reference`  | no row of the scope is marked « Manque » for a reference category                                                                                                                                                                                 |
| 4   | `write-rules`      | no row of the scope is marked « Manque », and every Block of the scope has its `<Summary>`                                                                                                                                                        |
| 5   | `chapter-video`    | its own `SKILL.md` says                                                                                                                                                                                                                           |
| 6   | `build-tools`      | its own `SKILL.md` says; it will bring its own human stop, the choice of Tools                                                                                                                                                                    |

- Without a dated confirmation, `source-game` is next, whatever else exists:
  it checks what is there, gets it confirmed, and adds only what is missing.
- One « Manque » for a whole Rulebook is not a row per page: phase 2 is next.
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
  explicit answer. Dispatch the rest of the phase with that answer, verbatim:
  its agent starts by recording the validation.
- **`chapter-video` and `build-tools`**: look for
  `.claude/skills/<phase>/SKILL.md` when you reach the step. If it exists, run
  it like any other phase. If it doesn't, tell the user the step is not done,
  carry it to the final report and move on: its work waits for its skill.

Done when each of the six phases is finished or announced as not done.

### 4. Check and report

Run `bun run test` and `bun run build` from the repo root. The build is green.
The only red the tests may show is the one `source-game` names for a video
without chapters, while `chapter-video` is not done.

Then report to the user:

- what is covered, and what is missing: the « Manque » rows left;
- the ambiguities and errors of the Rulebooks, with what was decided;
- the steps not done, the `game-kit` limits met, and any red left;
- the Summary and the Reference to proofread, with their URLs;
- every fix made outside the skills, by you or by the user. Each one is a
  defect of the skill concerned: name the skill and the correction it needs
  (ADR 0009).

## Phase contract

Every phase follows these rules, dispatched from here or launched alone.

- **Scope**: « jeu entier », one Expansion or one Variant. Launched alone
  without one, ask for it.
- **Batch**: a session covers at most one Section, one Expansion for one type
  of content (Blocks or reference entries), or one to two families of
  reference entries. A bigger scope is a list of batches: do yours, name the
  others in your report. Batches of one Game run one after the other, because
  they all edit `game.ts` and `COVERAGE.md`.
- **Missing input**: stop and name the phase that produces it.
- **Re-run**: read what exists and add only what is missing. Text covered by a
  dated validation is settled: propose a change to the user before making it.
- **Rulebook errors**: when the Rulebook is ambiguous, contradicts itself or
  has a mistake, report the page, the quoted passage and the possible
  readings. The user decides; until then the content says what is printed.
- **Human stops**: launched alone, ask in the session and wait for an explicit
  answer. Dispatched, end there and return what to present.
- **Language**: content and messages to the user in French, with the terms of
  `CONTEXT.md`; identifiers and file names in English.
- **Content model**: `docs/adr/0007-modele-contenu.md`, down to its last
  revision, and the types in `packages/game-kit/src/index.ts`.
- **Report**: what you produced, what is left, the ambiguities, the checks you
  ran and each red with its cause.
