# Claude ↔ Codex coordination protocol

The two agents don't talk live. They coordinate through files in `_icm/` and
through short read-only calls to each other (see ROUTING.md).

## 1. Claim before you work

Add or update a row on `board.md`:
`| id | task | stage | domain | owner (claude/codex) | model tier | status |`
Never work on a row owned by the other agent. If a row looks abandoned
(no update in 24h), ask Jon before taking it.

## 2. Hand off with a note, not a transcript

When passing work across, create `handoffs/<id>-<from>-to-<to>.md` from
`handoffs/TEMPLATE.md`. Max ~40 lines. The receiver reads the note and the
files it lists. Nothing else.

## 3. Review gates (mandatory)

- **Plan gate** (end of 02_plan): T3 plans get a review from the other agent
  before anyone builds. Reviewer writes `reviews/<id>-plan.md`.
- **Diff gate** (end of 03_build): any change over ~50 lines, or touching
  payments, analytics config, store listings or the live site, gets a review
  of the diff before 05_ship. Reviewer writes `reviews/<id>-diff.md`.
- T1 micro-tasks skip both gates.

Reviewer output is always: verdict (ship / fix / rethink), max 5 findings,
each with file:line and a suggested fix. No rewrites of the whole thing.

## 4. Disagreement

If the two agents disagree after one round, stop and write both positions
(3 lines each) on `board.md` under "Needs Jon". Don't loop.

## 5. Things only Jon does

- Merging to main, deploying, publishing store releases
- Anything that changes GA4 filters, billing, payments profiles or account settings
- Deleting data or files outside `_icm/`

## 6. Keep the context small

- Update the domain CONTEXT.md when you learn a durable fact (one line).
- Move finished board rows to `board-archive.md` weekly.
- Handoffs and reviews older than 30 days can be deleted by Jon.

## 7. Board edits across branches

Board ids use the `ICM-` prefix so they never clash with feature ids like
`APP-004`. On a branch, only ADD rows or change your own row's status; never
reorder or rewrite others. When `board.md` conflicts on merge, keep both sides.
