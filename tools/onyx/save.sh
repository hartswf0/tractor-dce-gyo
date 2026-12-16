#!/usr/bin/env bash
# tools/onyx/save.sh PATH "message" — commit one path (e.g. films/onyx/M-12/R2) and push, one saver at a time.
# Several agents share this working tree, so nothing else is staged and the push is retried.
set -u; cd "$(dirname "$0")/../.."; P="$1"; MSG="$2"; BR=claude/bold-turing-o4igbs
exec 9>/home/user/.onyx-kit/git.lock; flock -w 600 9 || { echo "could not get the git lock"; exit 1; }
[ "$(git rev-parse --abbrev-ref HEAD)" = "$BR" ] || { echo "not on $BR"; exit 1; }
git add -A -- "$P" || exit 1
if git diff --cached --quiet -- "$P"; then echo "nothing new to save in $P"; else
git commit -q -m "$MSG

Co-Authored-By: Claude Fable 5.2 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_012XUjiSQfb6Ld1hpbgsveSS" -- "$P" || exit 1; fi
for i in 1 2 3 4; do if git push -q -u origin "$BR" 2>/tmp/onyx-push.err; then echo "saved and pushed: $P ($(git rev-parse --short HEAD))"; exit 0; fi; sleep $((i * 4)); done
echo "committed locally, push failed (will go with the next push): $(tail -1 /tmp/onyx-push.err)"; exit 0
