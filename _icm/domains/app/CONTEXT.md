# Domain — Soundwise app (Expo / React Native)

The repo contract is AGENTS.md (Decision 015 phase authority; never advance
`CONTRAST_MASTERY_ROLLOUT_STATE`). This file is the short map for routine work.

## Key files (load these instead of exploring)
- `app/_layout.tsx`, `app/(tabs)/{index,results,settings,_layout}.tsx` — screens (expo-router)
- `src/domain/contrast/` — contrast model: `contrastRegistry.ts`, `contrast.ts`, `contrastKnowledge.ts`, `masterySummary.ts`, `pairProgressProjection.ts`
- `src/domain/practice/` — session logic: `trialScheduling.ts`, `placementAssessment.ts`, `progressionState.ts`, `nextContrastSuggestion.ts`, `practicePlaybackLifecycle.ts`
- `src/domain/speechPlaybackCoordinator.ts`, `src/domain/voiceSelection.ts` — TTS / playback
- `src/learning/adaptiveProgression.ts` — adaptive progression
- `src/storage/` — persistence (`progressStorage.ts`, `contrastProgressStorage.ts`, `contrastMasteryStorage.ts`, `writeRetry.ts`, `recoveryBackup.ts`); guarantees in `docs/persistence-guarantees.md`
- `src/hooks/usePracticeSession.ts`, `useContrastPairs.ts`, `useAudio.ts` — main hooks
- `src/constants/minimalPairs/<language>.ts` — pair content per learner L1 (domain data: verify conventions before editing)
- `src/components/practice/` — practice UI
- `scripts/run-tests.js` + `scripts/*.test.*` — test runner and tests
- `app.json`, `eas.json`, `package.json`, `patches/` — config, EAS, expo-speech patch

## Architecture docs (load only for architectural changes)
- `docs/Contrast-Domain-Architecture-Decisions.md`, `docs/Contrast-Domain-Architecture-Evolution Plan.md`, the relevant `docs/Phase-*.md`

## Checks before "done"
- Full: `npm run check` (lint, typecheck, validate:data, validate:audio, expo-speech patch, tests). CI also runs `npm run test:expo-speech-native`.
- Fast loop: `npm run typecheck` and `npm test`. Content edits: `npm run validate:data`, plus `npm run audit:pronunciation` if pronunciations change.

- Isolated pair ledger: `src/storage/sqlitePairLedger.native.ts`, `pairLedgerSchema.ts` and `pairLedgerContract.ts`. Run `node scripts/sqlitePairLedger.test.js` on Node 22.13+ (22.x). No production caller.

## Off-limits without Jon
- `CONTRAST_MASTERY_ROLLOUT_STATE` (in `src/config/featureFlags.ts`), EAS credentials, signing, store accounts, payment config

## Local rule files (auto-loaded by Claude; Codex: read the one for the folder you touch)
- `src/storage/AGENTS.md` — persistence rules (load before any storage change)
- `src/constants/minimalPairs/AGENTS.md` — pair IDs, released-pairs registry, IPA rules
