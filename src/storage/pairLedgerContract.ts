import { validatePairLedger, type PairPracticeLedger } from '@/src/domain/pairPracticeLedger';
import type { PairId } from '@/src/domain/identity';

// Equality evidence for exact, unnormalized v2 bytes. null means a successful
// read of a missing key. A failed read must reject before comparing evidence.
type Digest = `sha256:${string}`;
type Evidence = Digest | null;
type Sha256 = (utf8Text: string) => Promise<string>;

async function digest(text: string, sha256: Sha256): Promise<Digest> {
  const hex = await sha256(text);
  if (typeof hex !== 'string' || !/^[a-f0-9]{64}$/.test(hex)) throw new Error('Invalid SHA-256');
  return `sha256:${hex}`;
}

export async function progressEvidence(raw: string | null, sha256: Sha256): Promise<Evidence> {
  if (raw === null) return null;
  if (typeof raw !== 'string') throw new Error('Invalid progress bytes');
  return digest(raw, sha256);
}

export interface PairLedgerManifest {
  readonly pairCount: number;
  readonly checksum: Digest;
}

// Only a verified snapshot may enter a ready state. Keep integrity metadata
// outside the domain ledger and outside its canonical hash input.
// A copied wrapper can substitute different rows, so verify object identity.
const verified = new WeakSet<VerifiedPairBaseline>();
export interface VerifiedPairBaseline {
  readonly ledger: PairPracticeLedger;
  readonly manifest: PairLedgerManifest;
}

type Position = Pick<PairPracticeLedger, 'resetEpoch' | 'revision'> & { readonly checksum: Digest };

// For a new commit only. Store the manifest atomically with the ledger rows.
export async function createPairManifest(
  ledger: PairPracticeLedger, sha256: Sha256
): Promise<PairLedgerManifest> {
  validatePairLedger(ledger);
  const pairCount = Object.keys(ledger.pairs).length;
  const checksum = await digest(orderedJson(ledger), sha256);
  return { pairCount, checksum };
}

function freezeSnapshot(value: unknown): void {
  if (value && typeof value === 'object') {
    for (const child of Object.values(value)) freezeSnapshot(child);
    Object.freeze(value);
  }
}

// Compare against independently stored metadata, even without a pending write.
// Snapshot before awaiting the digest so mutable caller data cannot change
// what was checked. Never recompute replacement metadata on a failed read.
export async function verifyPairBaseline(
  value: unknown, stored: unknown, sha256: Sha256
): Promise<VerifiedPairBaseline> {
  validatePairLedger(value);
  if (!stored || typeof stored !== 'object' || Array.isArray(stored) ||
      !('pairCount' in stored) || !('checksum' in stored)) throw new Error('Missing pair baseline integrity');
  const { pairCount, checksum } = stored;
  if (pairCount !== Object.keys(value.pairs).length) throw new Error('Pair baseline count mismatch');
  const canonical = orderedJson(value);
  if (checksum !== await digest(canonical, sha256)) throw new Error('Pair baseline checksum mismatch');
  const ledger: PairPracticeLedger = JSON.parse(canonical);
  freezeSnapshot(ledger);
  const baseline = Object.freeze({ ledger, manifest: Object.freeze({ pairCount, checksum }) });
  verified.add(baseline);
  return baseline;
}

export interface PendingPairWrite {
  readonly operationId: string;
  readonly kind: 'save' | 'reset' | 'recovery';
  readonly resetEpoch: number;
  readonly baseRevision: number;
  readonly baseChecksum: Digest;
  readonly before: Evidence;
  readonly after: Evidence;
  readonly target: PairPracticeLedger;
}

export type PairLedgerRead =
  | { state: 'missing' | 'invalid' | 'unsupported' }
  | { state: 'ready'; baseline: VerifiedPairBaseline; pending: PendingPairWrite | null };

// Each mutation is atomic within the companion store. Reject storage errors,
// stale positions and conflicting intents without replacing existing evidence.
// A rejected call may have committed: re-read before retrying. The adapter
// validates decoded ledgers and pending writes before returning ready.
export interface PairLedgerStore {
  read(): Promise<PairLedgerRead>;
  // null is create-only. Otherwise publish a reconciled baseline at the
  // next revision of the same epoch. Neither path may bypass a pending write.
  publish(expected: Position | null, ledger: PairPracticeLedger): Promise<void>;
  // At most one pending operation. Repeating the identical intent is safe.
  prepare(operation: PendingPairWrite): Promise<void>;
  // Match ID and base position. Commit installs the stored absolute target;
  // discard retains the base. Clear the intent in that same transaction.
  settle(expected: Position, operationId: string, outcome: 'commit' | 'discard'): Promise<void>;
}

function isEvidence(value: unknown): value is Evidence {
  return value === null || (typeof value === 'string' && /^sha256:[a-f0-9]{64}$/.test(value));
}

export function validatePendingPairWrite(
  baseline: VerifiedPairBaseline, value: unknown
): asserts value is PendingPairWrite {
  if (!verified.has(baseline)) throw new Error('Unverified pair baseline');
  const { ledger: base, manifest } = baseline;
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw new Error('Invalid pair write');
  const op = value as Partial<PendingPairWrite>;
  if (typeof op.operationId !== 'string' || !op.operationId.trim() || op.operationId.length > 128 ||
      op.resetEpoch !== base.resetEpoch || op.baseRevision !== base.revision || op.baseChecksum !== manifest.checksum ||
      !isEvidence(op.before) || !isEvidence(op.after)) {
    throw new Error('Invalid or stale pair write');
  }
  const target = op.target;
  validatePairLedger(target);
  if (op.kind === 'reset') {
    if (op.after !== null || target.resetEpoch !== base.resetEpoch + 1 ||
        target.revision !== 0 || Object.keys(target.pairs).length) {
      throw new Error('Invalid pair reset');
    }
    return;
  }
  if ((op.kind !== 'save' && op.kind !== 'recovery') || (op.kind === 'save' && op.after === null)) {
    throw new Error('Invalid pair write kind or evidence');
  }
  validateAdvance(base, target);
}

function validateAdvance(base: PairPracticeLedger, target: PairPracticeLedger) {
  if (target.resetEpoch !== base.resetEpoch || target.revision !== base.revision + 1) {
    throw new Error('Invalid pair write target');
  }
  for (const id of Object.keys(base.pairs) as PairId[]) {
    const old = base.pairs[id]!;
    const next = target.pairs[id];
    if (!next || next.totalDurationMs < old.totalDurationMs ||
        (old.historyStatus === 'uncertain' && next.historyStatus !== 'uncertain') ||
        (old.historyStatus === 'partial' && next.historyStatus === 'complete') ||
        Object.keys(old.sourceCheckpoints).some(key => !next.sourceCheckpoints[key])) {
      throw new Error('Pair write would lose history or remove uncertainty');
    }
  }
}

// Classification only. Divergence (e.g. a downgrade) and identical bytes
// cannot prove a commit. Neither authorizes automatically applying a delta.
export function inspectPendingPairWrite(
  base: VerifiedPairBaseline, operation: PendingPairWrite, observed: Evidence
): 'before' | 'after' | 'ambiguous' | 'diverged' {
  validatePendingPairWrite(base, operation);
  if (!isEvidence(observed)) throw new Error('Invalid progress evidence');
  if (observed === operation.before) return observed === operation.after ? 'ambiguous' : 'before';
  return observed === operation.after ? 'after' : 'diverged';
}

// The full target exists in memory only. Store the payload verbatim, with its
// checksum, in the same transaction that checks the base position.
export interface PairJournal {
  readonly payload: string;
  readonly checksum: Digest;
}

export async function encodePairJournal(
  base: VerifiedPairBaseline, operation: PendingPairWrite, sha256: Sha256
): Promise<PairJournal> {
  const payload = journalPayload(base, operation);
  return { payload, checksum: await digest(payload, sha256) };
}

// Database row order can change across reads. Keep object keys stable and
// preserve every array position, including repeated attempts.
function orderedJson(value: unknown): string {
  return JSON.stringify(value, (_, item) =>
    item && typeof item === 'object' && !Array.isArray(item)
      ? Object.fromEntries(Object.keys(item).sort().map(key => [key, item[key]]))
      : item
  );
}

function journalPayload(base: VerifiedPairBaseline, operation: PendingPairWrite) {
  validatePendingPairWrite(base, operation);
  const { operationId, kind, resetEpoch, baseRevision, baseChecksum, before, after, target } = operation;
  const changes = Object.fromEntries(Object.entries(target.pairs).filter(([id, pair]) => {
    const old = base.ledger.pairs[id as PairId];
    return pair !== old && orderedJson(pair) !== orderedJson(old);
  }));
  return orderedJson({
    version: 2, operationId, kind, resetEpoch, baseRevision, baseChecksum, before, after, changes,
  });
}

export class UnsupportedPairJournalError extends Error {}

export async function decodePairJournal(
  baseline: VerifiedPairBaseline, journal: PairJournal, sha256: Sha256
): Promise<PendingPairWrite> {
  const { payload, checksum } = journal;
  if (typeof payload !== 'string' || await digest(payload, sha256) !== checksum) {
    throw new Error('Damaged pair journal');
  }
  const { version, operationId, kind, resetEpoch, baseRevision, baseChecksum, before, after, changes } = JSON.parse(payload);
  if (!Number.isSafeInteger(version) || version < 1) throw new Error('Invalid journal version');
  if (version !== 2) throw new UnsupportedPairJournalError('Unsupported pair journal version');
  if (!verified.has(baseline) || baseChecksum !== baseline.manifest.checksum) {
    throw new Error('Pair journal baseline mismatch');
  }
  const base = baseline.ledger;
  if (!changes || typeof changes !== 'object' || Array.isArray(changes) ||
      (kind === 'reset' && Object.keys(changes).length)) {
    throw new Error('Invalid pair journal changes');
  }
  // Target position is implied by the single-step transitions validated above.
  const target: PairPracticeLedger = kind === 'reset'
    ? { version: 1, revision: 0, resetEpoch: base.resetEpoch + 1, pairs: {} }
    : { ...base, revision: base.revision + 1, pairs: { ...base.pairs, ...changes } };
  const operation = { operationId, kind, resetEpoch, baseRevision, baseChecksum, before, after, target };
  validatePendingPairWrite(baseline, operation);
  return operation;
}

// Pure guards for the adapter. The state checked here and the ensuing mutation
// must share a transaction. No storage or cross-store recovery occurs here.
function requirePosition(state: PairLedgerRead, expected: Position) {
  if (state.state !== 'ready' || !verified.has(state.baseline) ||
      state.baseline.manifest.checksum !== expected.checksum ||
      state.baseline.ledger.resetEpoch !== expected.resetEpoch ||
      state.baseline.ledger.revision !== expected.revision) throw new Error('Stale pair ledger position');
  return state;
}

export function validatePublication(
  state: PairLedgerRead, expected: Position | null, target: PairPracticeLedger
): void {
  validatePairLedger(target);
  if (expected === null) {
    if (state.state !== 'missing') throw new Error('Pair ledger already exists or unavailable');
    return;
  }
  const { baseline, pending } = requirePosition(state, expected);
  if (pending) throw new Error('Unresolved pair write');
  validateAdvance(baseline.ledger, target);
}

export function needsPreparation(state: PairLedgerRead, operation: PendingPairWrite): boolean {
  if (state.state !== 'ready') throw new Error('Pair ledger unavailable');
  validatePendingPairWrite(state.baseline, operation);
  if (!state.pending) return true;
  if (journalPayload(state.baseline, state.pending) !== journalPayload(state.baseline, operation)) {
    throw new Error('Conflicting pair write');
  }
  return false;
}

export function settlementTarget(
  state: PairLedgerRead, expected: Position, operationId: string, outcome: 'commit' | 'discard'
): PairPracticeLedger {
  const { baseline, pending } = requirePosition(state, expected);
  if (!pending || operationId !== pending.operationId || (outcome !== 'commit' && outcome !== 'discard')) {
    throw new Error('Invalid pair settlement');
  }
  validatePendingPairWrite(baseline, pending);
  return outcome === 'commit' ? pending.target : baseline.ledger;
}
