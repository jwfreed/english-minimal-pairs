#!/usr/bin/env bash
# Codex -> Claude read-only second opinion.
# Usage: ask-claude.sh <question-file> [model]   (default model: haiku; use sonnet for T2)
set -euo pipefail
q="${1:?question file required}"; model="${2:-haiku}"
root="$(git rev-parse --show-toplevel)"; cd "$root"
out="_icm/reviews/claude-$(date +%Y%m%d-%H%M%S).md"
command -v claude >/dev/null || { echo "claude CLI not found (install Claude Code)"; exit 1; }
claude -p --model "$model" --allowedTools "Read,Grep,Glob" \
  "Follow CLAUDE.md and _icm/ROUTER.md. Answer using _icm/reviews/TEMPLATE.md format. Question: $(cat "$q")" > "$out"
echo "$out"
