#!/usr/bin/env bash
# Claude -> Codex read-only second opinion.
# Usage: ask-codex.sh <question-file> [model]   (default model: gpt-5.4-mini)
set -euo pipefail
q="${1:?question file required}"; model="${2:-gpt-5.4-mini}"
root="$(git rev-parse --show-toplevel)"; cd "$root"
out="_icm/reviews/codex-$(date +%Y%m%d-%H%M%S).md"
command -v codex >/dev/null || { echo "codex CLI not found (npm i -g @openai/codex)"; exit 1; }
codex exec --sandbox read-only -m "$model" -o "$out" \
  "Follow AGENTS.md and _icm/ROUTER.md. Answer using _icm/reviews/TEMPLATE.md format. Question: $(cat "$q")"
echo "$out"
