# Router — english-minimal-pairs (Soundwise app). Read this first.

## Step 1: pick ONE stage

| The task is…                                   | Stage folder          |
|-----------------------------------------------|-----------------------|
| A new idea, bug report or request, still vague | `stages/01_intake/`   |
| Clear goal, needs a plan or design             | `stages/02_plan/`     |
| Approved plan, ready to change code/content    | `stages/03_build/`    |
| Work done, needs a second pair of eyes         | `stages/04_review/`   |
| Reviewed, ready to merge / deploy / publish    | `stages/05_ship/`     |

## Step 2: pick ONE domain

| The task touches…                                         | Domain folder         |
|-----------------------------------------------------------|-----------------------|
| App code, contrast/practice logic, storage, UI, tests     | `domains/app/`        |
| App analytics events (src/analytics), GA4/Search Console  | `domains/analytics/`  |
| Growth OS Google Sheet, Apps Script                       | `domains/growth-os/`  |
| Google Play / App Store listing, EAS builds, release      | `domains/play-store/` |
| getsoundwise.co pages or SEO                              | other repo: `../english-minimal-pairs-landing` (has its own `_icm/`) |

A task that spans both repos gets one board row in each repo, linked by id.

## Step 3: load budget

- Load: this file + the stage CONTEXT.md + the domain CONTEXT.md + the files they list.
- Anything else: write one line on `board.md` saying why, then load it.
- Search (grep/glob) before you read. Read line ranges, not whole files.
- Never paste whole files into a prompt or a cross-review when path + lines will do.
- Skip `node_modules/`, `dist/`, `.worktrees/`, `.expo/`, `temp/`, `output/`, generated files.

## Shared files (always allowed)

`board.md` (who is doing what), `PROTOCOL.md` (coordination), `ROUTING.md` (models).
