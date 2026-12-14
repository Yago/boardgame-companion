#!/usr/bin/env bash
# The repo's checks. Exit 0 only when the branch is fit to review.
#
# The gate runs this script from the main checkout with the job's worktree as
# the working directory. Keep it fast, deterministic and non-interactive: no
# watch modes, no prompts, nothing that rewrites files.
#
# `bun run test` is a turbo task: it runs every workspace's `test` script
# (factory/ today, Vitest in apps and packages once they have one), so new
# tests join the gate without editing this protected file.
set -euo pipefail

bun install --frozen-lockfile
bun run lint
bun run typecheck
bun run test
bun run build
