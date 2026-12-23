#!/bin/sh
# Chromatic VRT runner with snapshot budget guards.
#
# Guards applied (in order):
#   1. Skip gate  — exits early if all changed files are non-visual.
#                   Saves the Storybook build + any remaining Chromatic build quota.
#   2. TurboSnap  -- only-changed traces the dependency graph and snapshots only
#                   stories affected by the diff, not the full suite.
#
# Non-visual paths (safe to skip — no Storybook story can render these):
#   apps/studio/         Sanity CMS schema + config
#   apps/contentful-poc/ Next.js POC app
#   docs/                markdown documentation
#   .claude/             Claude Code session files
#   apps/web/src/generated/  CI-produced stats files
#   apps/web/scripts/    build scripts
#   .github/             CI workflows, Dependabot, rulesets, PR template (#463)
#   apps/storybook/.storybook/stories/  docs-only stories, none snapshotted (#155). Chromatic
#                        treats any change in its config folder as a reason for a full build, so
#                        run_vrt also passes this folder as --untraced for mixed batches.
#                        validate:snapshots fails if a story there is ever snapshotted.
#   apps/storybook/.storybook/storybook.lock  Storybook's record of CLI commands run (#468)
#
# Then a script file (.js .jsx .ts .tsx) that no story imports, directly or through what it
# imports, is non-visual too: scripts/story-reach.mjs traces the story import graph (#353).
# apps/web/src/lib/ goes through the trace like any other folder: components render through
# its helpers (routes, dates, labels), so a blanket skip missed real changes (#367).
# A page component such as GovernancePage.jsx is skipped that way, while page CSS a story
# imports is not. If the trace fails, every path-filtered file counts as visual.

# Load local secrets if present. `.env` is gitignored, so it never exists in CI —
# CHROMATIC_PROJECT_TOKEN comes from the workflow environment there instead.
#
# The existence check is load-bearing, not defensive. The POSIX dot command is a
# *special builtin*: if the file is missing it terminates a non-interactive shell
# outright, and a trailing 2>/dev/null hides the message without preventing the exit.
# The unguarded form killed this script before its first echo on every CI run from
# 2026-06-21 to 2026-07-28 — 36 days with no visual regression testing, and no output
# to indicate why (SUG-255 / INC-009).
if [ -f ./.env ]; then
  set -a; . ./.env; set +a
fi

# Compare against the last PUSHED commit, not HEAD~1.
#
# HEAD~1 is only correct when every commit is pushed individually. This repo
# batches commits between /eod pushes, so HEAD~1 asks "did the tip commit touch
# visual files?" when the real question is "did anything since the last push?".
# An epic that ends on a docs commit — which every close-out does — then skips
# VRT for its entire batch.
#
# This fired for real on SUG-231 (2026-07-22): the tip commit was docs-only, so
# CHANGED held one .md file, VISUAL came back empty, and the script would have
# exited 0 while 43 changed component/story files went unsnapshotted. Chromatic
# had to be invoked manually to get build 78.
#
# Locally, origin/main is the correct baseline: it is what production/Chromatic
# last saw. Falls back to HEAD~1 only when there is no origin/main.
#
# In CI on a push to main, origin/main IS HEAD, so that diff is always empty.
# Every main-push run from 2026-07-28 to 2026-12-07 logged "0 changed file(s)"
# and skipped (#324). CI therefore passes the push event's `before` SHA as
# CHROMATIC_DIFF_BASE. If that is set but unusable (all zeros on a new branch,
# or gone after a force-push), run VRT rather than skip: fail toward checking.
#
# Pause switch (#463). The repository variable CHROMATIC_PAUSED=true stops every run, in CI
# (ci.yml also skips the job) and locally (read with gh; a machine without gh can set the same
# name in its environment). It exits 0 so nothing goes red while the free-plan allowance is spent.
PAUSED="${CHROMATIC_PAUSED:-}"
if [ -z "$PAUSED" ] && command -v gh >/dev/null 2>&1; then
  PAUSED=$(gh variable get CHROMATIC_PAUSED 2>/dev/null || true)
fi
if [ "$PAUSED" = "true" ]; then
  echo "[chromatic] Paused (CHROMATIC_PAUSED=true) — no build, no snapshots spent. Record visual changes as 'Chromatic: deferred'."
  exit 0
fi

# CHROMATIC_DRY_RUN=1 prints the decision and stops before calling Chromatic,
# so the gate can be probed without a token or snapshot quota.
run_vrt() {
  if [ "${CHROMATIC_DRY_RUN:-}" = "1" ]; then
    echo "[chromatic] Dry run — would run VRT with TurboSnap"
    exit 0
  fi
  chromatic --build-script-name=storybook:build --exit-zero-on-changes --only-changed \
    --untraced 'apps/storybook/.storybook/stories/**'
  exit $?
}

if [ -n "${CHROMATIC_DIFF_BASE:-}" ]; then
  if BASE=$(git rev-parse --verify --quiet "${CHROMATIC_DIFF_BASE}^{commit}"); then
    :
  else
    echo "[chromatic] CHROMATIC_DIFF_BASE=$CHROMATIC_DIFF_BASE is not a commit in this checkout — running VRT without the skip gate"
    run_vrt
  fi
else
  BASE=$(git rev-parse --verify --quiet origin/main || echo "HEAD~1")
fi
CHANGED=$(git diff --name-only "$BASE"...HEAD 2>/dev/null)

echo "[chromatic] Comparing against $BASE ($(printf '%s\n' "$CHANGED" | grep -c . ) changed file(s))"

if [ -z "$CHANGED" ]; then
  echo "[chromatic] No changed files detected — skipping"
  exit 0
fi

VISUAL=$(printf '%s\n' "$CHANGED" | grep -Ev \
  '^apps/studio/|^apps/contentful-poc/|^docs/|^\.claude/|^\.github/|^apps/web/src/generated/|^apps/web/scripts/|^apps/storybook/\.storybook/stories/|^apps/storybook/\.storybook/storybook\.lock$|\.md$')

if [ -n "$VISUAL" ]; then
  # Resolve the script next to this file, so the gate works from any working directory.
  REACH="$(dirname "$0")/story-reach.mjs"
  if REACHED=$(printf '%s\n' "$VISUAL" | node "$REACH"); then
    VISUAL=$REACHED
  else
    echo "[chromatic] Story import trace failed — treating every changed file as visual"
  fi
fi

if [ -z "$VISUAL" ]; then
  echo "[chromatic] All changed files are non-visual — skipping VRT (snapshot budget preserved)"
  printf '%s\n' "$CHANGED" | sed 's/^/  /'
  exit 0
fi

echo "[chromatic] Visual files detected — running VRT with TurboSnap"
run_vrt
