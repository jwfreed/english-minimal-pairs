# Board — english-minimal-pairs

| id | task | stage | domain | owner | tier | status |
|----|------|-------|--------|-------|------|--------|
| ICM-001 | Map key files into domains/app/CONTEXT.md | 01_intake | app | claude | T1 | done 2026-12-17 |
| ICM-002 | Review ICM-001 map against the repo; fix gaps (max 20 entries) | 04_review | app | codex | T1 | open |
| APP-003 | B3b.2b.2 isolated ledger adapter. Include contract, feasibility docs, CI workflow and lockfile for real SQLite testing | 03_build | app | codex | T2 | built on APP-003-sqlite-ledger, diff review pending |
| APP-004 | LP1/LP2 backup exclusions. Check native module conventions, Expo SQLite paths, AsyncStorage migration, app config, tests and CI for platform compatibility | 03_build | app | codex | T2 | active |

### APP-003 build summary

- Installed Expo SQLite and Crypto for a local companion database.
- Added atomic schema creation, verified baseline reads and journal settlement.
- Kept startup, learner data, the existing writer and Results unchanged.
- Full checks, on-disk SQLite fault tests and static web export passed.
- Native verification and independent diff review remain before release.

## Needs Jon

(none)
