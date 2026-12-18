# Local rules — src/storage (learner progress persistence)

Learner history lives only on the device. A mistake here can lose or corrupt
progress, and an update can't repair it. Read `docs/persistence-guarantees.md`
before changing any writer, retry path or stored format.

- Never rewrite, migrate or delete stored learner data unless an accepted
  Decision authorises it. A stored value that isn't entirely valid stays
  readable and saving goes `blocked`. Never "fix" it in place.
- One write at a time per store, always of the latest value. Don't add timeouts
  that abandon in-flight writes: an older value could then land after a newer one.
- History attempts are written exactly once and never compared by value.
- Keep `CONTRAST_MASTERY_ROLLOUT_STATE` disabled (see `src/config/featureFlags.ts`).
- If a change affects backup exclusions, it needs a native rebuild, not an OTA update.
- Tests: `npm test` (persistence tests: `scripts/progressStorage.test.js`,
  `scripts/pairProgressRetention.test.js`). Any change here is T2 at least and
  goes through the diff review gate in `_icm/PROTOCOL.md`.
