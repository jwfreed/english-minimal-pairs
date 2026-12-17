# Stage 04 — Review

**Purpose:** a second opinion from the agent that didn't write it.
**Model tier:** T1 for small diffs, T2 for most, T3 only for plan reviews.
**Load:** the diff (`git diff main...<branch>`) or the plan file, plus the
domain CONTEXT.md. Do not load the wider repo.

**Output:** `reviews/<id>-<plan|diff>.md` from the template.
Verdict + max 5 findings with file:line.
