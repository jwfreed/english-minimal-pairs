# Pair duration storage feasibility and isolated adapter

## Scope and decision

Use a versioned journal of absolute replacements for changed pairs. B3b.2b.2 adds a
local SQLite adapter for independent testing. It does not authorize production writes or amend
[Decision 008](Contrast-Domain-Architecture-Decisions.md). The active
[persistence guarantees](persistence-guarantees.md) still apply. Older
builds must be able to ignore any companion data and read v2 without repair.

## Capacity experiment

Run `node scripts/pairLedgerFeasibility.test.js` from the application root.
The test also runs under `npm test`. Values are UTF-8 JSON bytes for one
answer. The full journal reference includes the raw before and after strings
and the complete target ledger. The committed ledger is separate in both cases.
The table excludes the separately stored pair count and baseline checksum.

| Synthetic profile | v2 before | Committed ledger | Full journal | Compact journal |
| --- | ---: | ---: | ---: | ---: |
| 52 mixed sources including an alias | 209,649 | 116,704 | — | 5,450 |
| 20 pairs × 100 attempts | 161,039 | 87,209 | 433,644 | 4,851 |
| 100 pairs × 100 attempts | 804,851 | 435,282 | 2,165,795 | 4,851 |
| 813 pairs × 100 attempts | 6,542,756 | 3,537,630 | 17,605,443 | 4,851 |

The mixed fixture varies history lengths and appends through an alias. The
full windows use distinct timestamps and 1,234 ms per attempt. The last row
is a stress case. The v2 payload alone exceeds the installed Android
AsyncStorage default of 6 MiB. Sharing that quota would put legacy saves at
risk. Compacting the journal does not shrink v2 or its committed companion.

The tests budget 8 KiB per changed pair in these fixtures and 512 bytes for
the reset fixture. These are regression thresholds, not storage limits.
One changed pair includes all its aliases. A bulk operation can approach a
full ledger. The measurements exclude database pages, indexes, transaction
logs, temporary allocations and native bridge costs. Reading, validating or
hashing a full snapshot still scales with its size.

## Baseline integrity (B3b.2b.1)

For each new committed state, use `createPairManifest` to compute the number
of distinct stable pair IDs and a SHA-256 checksum over the complete version 1
ledger. Store both alongside the rows in the same transaction. Include the
ledger version, reset epoch, revision, pair IDs, totals, status and every
source checkpoint in the digest. Canonical JSON sorts object keys recursively
and preserves array order and duplicate occurrences.

On every read, including reads without a journal, load the rows and stored
manifest together. Reject duplicate IDs before constructing the pair map.
Pass the reconstructed ledger and independently stored manifest to
`verifyPairBaseline`. Only its immutable result may enter a ready state.
A missing manifest on an existing ledger or a mismatch means invalid data.
Preserve it for recovery. Regenerating a manifest on read could legitimize
lost history. A digest-provider failure must propagate as a failed read.

Hold the verified snapshot for the transaction. Use its checksum alongside
revision and epoch for publication and settlement, and as `baseChecksum` for
each pending operation. Verify a fresh snapshot on reopen. Publishing or
committing replaces the manifest atomically with the new state, including
the empty ledger after reset. Discard retains the original manifest.

The compact journal format advances to version 2. Reject unbound version 1
journals and preserve them untouched. This change affects only the proposed
companion format. Neither the domain ledger version nor `@pairProgress_v2`
changes. Checksums detect accidental inconsistency. They cannot detect a
coherent rollback of all rows, metadata and journal together.

## Adapter contract

- Treat a missing ledger, invalid data, an unsupported version and a failed
  read separately. Only a successful missing result permits create-only
  publication. A read failure rejects. Preserve invalid and newer data.
- Use SHA-256 of the exact UTF-8 string returned by v2, with lowercase hex
  and a `sha256:` tag. Reserve null for a confirmed absent key. Never parse,
  reorder or trim progress before hashing. A digest is probabilistic evidence.
  Keep the existing live writer's exact byte comparison intact.
- Persist the version 2 journal payload verbatim with its checksum. It binds
  the operation ID, kind, base checksum, epoch and revision, both progress digests and
  changed pair records. Sorted object keys make retries independent of row
  order. Preserve ordered attempts. The checksum detects accidental damage,
  without authenticating the data.
- Read the base and pending row consistently. Decode only against the
  matching validated base. Ordinary targets advance one revision. Reset
  advances the epoch and starts at revision zero with no pairs.
- Run the publication, preparation or settlement guard against the current
  state within the same transaction as its mutation. Allow a single pending
  intent. Repeating it is a no-op. Reject conflicting intents, stale
  positions, reused IDs with different pending content and publication over
  an unresolved intent. Use a fresh operation ID for each logical write.
- Commit installs absolute values and clears the pending row atomically.
  Discard clears only the pending row. Re-read after an uncertain result.
  Identical or divergent progress evidence cannot decide settlement alone.
  Cross-store recovery and authority to settle belong to the later writer.

## Isolated SQLite adapter (B3b.2b.2)

The native-only factory in `src/storage/sqlitePairLedger.native.ts` uses
`expo-sqlite` and `expo-crypto`. No application caller opens this database.
The dedicated file is `pair-practice-time.db`. The private connection uses
WAL, FULL synchronization, a 500 ms busy timeout and serialized transactions.
A lock timeout rejects. After an uncertain commit, reopen if the connection
was retired and read the durable state before deciding whether to retry.

First publication creates schema version 1 and the initial verified baseline
in one transaction. An unversioned empty database is missing. Missing metadata
in an initialized database is invalid. Keep the original table definitions
stable since the schema check compares their stored SQL. Future changes need
an explicit version and compatibility review.

Preparing a journal writes its checksum into metadata in the same transaction.
Every read compares that marker with the journal, verifies the committed
manifest and checks the operation ID and journal binding before returning
ready. Settlement removes both marker and journal atomically. No operation
reads or writes AsyncStorage. The future writer must decide settlement.

Run `node scripts/sqlitePairLedger.test.js` with Node 22.13+ on the Node 22
line. The fixture runs the adapter SQL on a temporary file through the built-in
SQLite engine and substitutes the Expo bridge and SHA-256 provider. It covers
reopening, locking, corrupt and unsupported states, transaction failures and
populated ledgers. These tests do not measure the native bridge.

## Before activation

Rebuild development clients with both native modules. Verify device SHA-256
parity, effective connection settings, disk exhaustion, process termination,
downgrade and re-upgrade on iOS and Android. Measure latency and peak memory
for large batches, including input snapshot copies, full manifest hashing and
verification. Keep native-only imports out of the static web module graph.
Production initialization, the legacy progress writer and Results are outside
this slice.
