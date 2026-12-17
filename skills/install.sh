#!/bin/sh
# Repo skills installer. Plain markdown files only: nothing runs, nothing is sent anywhere.
# Usage: curl -sS <site>/skills/install.sh | sh -s -- <site> [folder] [--with-basics]
#   <site>    where the skills are served, e.g. https://example.com
#   [folder]  where to put them (default .claude/skills; Codex: ~/.codex/skills)
set -e
BASE="${1:?pass the site address as the first argument}"
DIR="${2:-.claude/skills}"
SKILLS="first-principles-teardown inversion-premortem one-way-door-decisions strategy-kernel seven-powers-check non-consensus-and-right working-backwards six-page-memo founder-mode-audit category-point-of-view global-from-india bar-raiser-hiring talent-density capital-allocation board-meeting-that-decides pricing-power-test ai-native-org agent-eval-loop"
[ "$3" = "--with-basics" ] && SKILLS="$SKILLS investor-update deck-review cold-outreach weekly-review sop-writer"
for s in $SKILLS; do
  mkdir -p "$DIR/$s"
  curl -fsS "$BASE/skills/files/$s/SKILL.md" -o "$DIR/$s/SKILL.md"
  echo "installed $DIR/$s/SKILL.md"
done
