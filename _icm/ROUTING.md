# Model routing — cheapest model that can do the job well

Model names change often. Check what is current with `/model` in each tool and
update this table. Last checked: 2026-12-17.

## Tiers

| Tier | Use for | Claude side | Codex side |
|------|---------|-------------|------------|
| T1 micro | renames, formatting, grep-and-summarise, changelog lines, commit messages, small copy tweaks, test-name lists | Haiku | gpt-5.4-mini |
| T2 routine | single-file features, bug fixes with a known cause, writing tests, routine content pages | Sonnet | gpt-5.3-codex (medium reasoning) |
| T3 heavy | architecture, multi-file refactors, tricky bugs, SEO/growth strategy, plan approval | Opus | gpt-5.5 / gpt-5.3-codex (high reasoning) |

Rule: start one tier lower than your gut says. Move up only after a failed attempt,
and note it on `board.md` so the routing table can be tuned.

## Default lanes (who leads)

| Work | Lead | Reviewer |
|------|------|----------|
| Plans, specs, architecture decisions | Claude (T3) | Codex (T2) |
| Implementation in the app repo, tests, refactors | Codex (T2) | Claude (T2) |
| SEO content, contrast pages, store listing copy | Claude (T2) | Codex (T1) |
| Growth OS sheet / Apps Script, GA4 & Search Console analysis | Claude (connectors) | Codex (T1) |
| Micro-tasks from either lane | whoever is free | none (T1 only) |

Lanes are defaults, not walls. Swap leads when one side is rate-limited.

## Cross-review calls (cheap second opinions)

- From Claude, ask Codex: `_icm/scripts/ask-codex.sh <file-with-question>`
- From Codex, ask Claude: `_icm/scripts/ask-claude.sh <file-with-question>`

Both scripts run read-only, use the T1/T2 model by default, and write the answer
to `_icm/reviews/`. Send a diff or a plan, never the whole repo.
