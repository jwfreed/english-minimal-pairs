# Local rules — src/constants/minimalPairs (teaching content)

Each file is one learner L1's pair list: rows of
`[pairId, word1, word2, difficulty 1–6, ipa1, ipa2, group, position]`.

- Pair IDs (`pair.<language>.NNNN`) are permanent. Never renumber, reuse or
  reassign one: learner history and Results resolve through them. New pairs get
  the next unused number.
- Released pairs are recorded append-only in
  `src/domain/compatibility/releasedPairs.ts`. Never edit or remove an entry,
  including retired pairs. Renames and spelling changes become aliases there.
- IPA must differ in exactly one phoneme, and the contrast phonemes must appear
  in the IPA. Any exception must state its reason. `position` is initial, medial
  or final.
- Words are spoken by device TTS (no per-word audio files). A word that TTS
  mispronounces is a pronunciation-risk issue: see `docs/pronunciation-risk-audit.md`.
- Checks: `npm run validate:data` (also enforces unique pair IDs), plus
  `npm run audit:pronunciation` when an IPA or word changes. All must pass.
- New pair batches follow the existing `docs/pair-expansion-*` audit pattern.
