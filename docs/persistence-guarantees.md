# Learner progress persistence guarantees

Applies to the active (legacy) storage scheme: mastery in `@mastery_<label>`
and attempt history in `@pairProgress_v2`. The writers are
`src/hooks/useContrastPairs.ts` and `src/storage/progressStorage.ts`.

## Native backup exclusions (LP1 and LP2)

Rebuild the native apps from the Expo configuration to apply these protections.
An over-the-air JavaScript update cannot install them. No learner history is
moved or rewritten. Local recovery records remain in AsyncStorage.

- Android disables backup in the manifest. The config plugin excludes app
  data from legacy backup, cloud backup, device transfer and cross-platform
  transfer. The isolated ledger uses a child of `noBackupFilesDir`.
- iOS explicitly enables AsyncStorage's exclusion flag. A launch and
  foreground subscriber checks existing current and historical folders and
  sets the Foundation exclusion attribute in place. Failure logs a generic
  warning and retries on foreground. Existing history remains accessible.
- Before each ledger open, the local Expo module provides the protected
  directory. iOS verifies the exclusion on the dedicated Application Support
  directory. Keep the database, WAL and other sidecars together. If protection
  fails or the former default location contains ledger files, opening fails
  without creating a replacement database. Review any such files separately.
  No production caller opens the ledger.

Backup exclusions cannot recall prior backups. Older binaries can re-enable
backup on rollback. Platform handling, device transfers and backups made
outside the app's control require separate verification. These safeguards do
not encrypt learner history. Device loss or app removal can permanently
remove progress.

Before release, verify the packaged manifest, both Android rule files, the
compiled Info.plist and the actual directory flags. Upgrade over synthetic
history, including recovery keys, and compare original bytes. Exercise backup,
restore and device transfer with synthetic data only. Verify no learner data
appears on the destination and that the source still reads correctly.

## While the app is running

- A mutation is `pending` from the moment it is made until storage
  acknowledges it. A rejected write is retried twice (0.3 s, 1.5 s), then again
  on every new practice round (mastery) or the next answer (history).
- The legacy mastery writer, pending targets and revisions live for the app
  process. Switching learner languages replaces the screens. Returning to a
  language sees its latest intent even if the old write is still outstanding.
  A reset or newer placement supersedes an earlier assignment. A placement
  receipt follows the assignment through subsequent practice until the latest
  revision is acknowledged.
- One write at a time per store, always of the latest value: an older value
  never lands after a newer one, one category never overwrites another, and a
  reset is ordered after any write already in flight.
- History attempts are written exactly once. If storage rejects a write that
  it actually committed, the next pass recognises the stored bytes and does
  not append the attempts again. Attempts are never compared by value.
- A stored value that is not entirely valid is never rewritten. Its valid
  entries stay readable and saving is `blocked`.

## Placement and entry

A completed assessment retires the old prompt and the replaced language's
speed and streak state. Ordinary focus and Skip keep the run. While the
initial mastery read is unsettled, the screen waits up to three seconds,
then offers practice with the blocked notice. This changes only the UI.
The read remains active and no mastery write is authorized by elapsed time.

Practice can open in memory before a placement is saved. The category marker
follows an acknowledged assignment or a later acknowledged practice update
from it. A failed marker is retried on focus or Play without replaying levels.
If the process stops between the two writes, placement can appear again.
Skip writes only the marker and keeps the stored levels.

The legacy grant is serialized with marker changes. An interrupted upgrade
with an existing supported marker finishes its sentinel without granting
another language. A Settings retake protects the sentinel before removing
the category marker and reports success only after removal.

## What is not guaranteed

Unsaved work is held in process memory only. There is no durable journal.

| Situation | Outcome |
|---|---|
| App terminated while a mastery write is unacknowledged | Storage keeps the last acknowledged level for that category. At most the unacknowledged promotions or placement since then are lost. Normally this window is a few milliseconds; it is longer only while storage is rejecting writes. |
| App terminated while history attempts are pending | Those attempts are lost. Stored history is unchanged. |
| App terminated before a reset is acknowledged | The reset did not happen: the stored value is still there on next launch. |
| A storage call never settles | That store's writer waits on it: later writes for the store queue behind it and stay `pending`. Nothing is lost while the app runs, nothing is written, and the learner sees no notice because no write has failed. There is deliberately no timeout: abandoning a write that may still complete could let an older value land after a newer one. |
| Storage rejects every write for the whole session | Practice continues in memory with the "progress can't be saved" notice. Everything since the last acknowledged write is lost on exit. |

Nothing above deletes or overwrites data that was already stored.

## Recovering blocked progress

When a stored record is `blocked`, the practice screen offers an explicit
recovery. The protocol is in `src/storage/recoveryBackup.ts`; storage has no
multi-key transaction, so each step is safe to stop after and safe to repeat.

1. **Prepare.** The original bytes are copied to a separate backup key and
   read back; the copy must be byte-identical. Nothing else changes.
2. **Ask.** The learner is told what will be kept and that the invalid part is
   removed, or that the record starts over when nothing is readable.
3. **Apply.** Only if the record still holds exactly the bytes that were backed
   up, and the backup still matches, is it replaced with its valid entries.
   Attempts recorded while history was blocked are then saved once each;
   mastery changes made against the same malformed bytes survive language
   switches. Replacement uses the latest levels after validation. Changes
   during the write follow through the same queue, including lower placements.
   A failed read has no trustworthy baseline. Speculative gains from it are
   discarded on reread, while an explicit full placement can be retained.

| Interruption | Result |
|---|---|
| Backup write or verification fails | Recovery stops. The record is unchanged and still blocked. |
| App terminated after the backup, before the replacement | The record is unchanged and still blocked. Recovering again reuses the same backup. |
| Replacement write rejected | Still blocked. If the write landed despite rejection, rereading the exact replacement allows newer work to continue. The backup remains intact. |
| App terminated during the replacement write | The single-key write either happened or did not. The backup holds the original either way. |
| The record changed after the learner was asked | The replacement is refused; the newer value is kept. |
| One store recovered, the other failed | Reported as not fully fixed. The recovered store saves normally; the other stays blocked. |

Backups are never deleted or overwritten by the app. A later, different
corruption gets a new backup key. There is no in-app way to restore from a
backup; it exists so the original can be retrieved by support or a later
release. Recovery applies to the active (legacy) scheme only and to the
current category's mastery; it does not touch other categories.

## Independent review dispositions · 15 December 2026

The reviewed remediation at `9c22158` covers timer persistence (#3), live
mastery and recovery (#2, #4), and placement isolation and entry (#1, #5,
#8). The owner accepted the bounded implementation. Keep the current
architecture and Decision 011 gate.

- **F1 is mandatory before any mastery rollout.** Keep
  `CONTRAST_MASTERY_ROLLOUT_STATE` disabled. Before enabling any further
  stage, demonstrate that an assessed placement marker cannot precede
  durable or recoverable mastery on the rollout-enabled path too. Require
  tests for held and rejected writes, partial compatibility writes, restart,
  superseding placement and reset. A completed queue alone proves nothing
  about the specific assignment. The current legacy receipt does not
  establish this guarantee on the stable path. Existing operational evidence
  and human approval requirements still apply.
- **F2 is deferred.** Automatic retry after a failed initial read is
  optional. Continue treating an unreadable baseline as unknown.
- **F3 is unchanged.** Keep the existing legacy sentinel protocol, including
  the single grant and sentinel protection before retake removal.

### Deferred engineering findings

These eight items remain outside the merged work. The IDs follow the
independent engineering review at `fb162d9`.

| ID | Open question or follow-up |
|---|---|
| #6 | Review the both/boss IPA exception in four inventories under dataset change control. |
| #7 | Reproduce stale live history after a held load or recovery without another answer. Compare display and durable rows. |
| #9 | Reconcile historical alias keys with the rows shown in Results. |
| #10 | Verify invalid or unavailable voice reuse and rejected native speech requests on hardware. |
| #11 | Retain approved manual-pair progression. Any restriction needs a learning-policy decision. |
| #12 | Review Russian hZero feedback that presents absence as a heard sound. |
| #13 | Retain borrowing behavior. A first audible example below the displayed tier was not established as a scheduling defect. |
| #14 | Measure unused icon font cost before considering import changes. |

See the [iPhone verification checklist](manual-smoke-test.md#19-iphone-persistence-and-placement-verification)
for release evidence, including the native cache versus disk test.
