import { pairRegistry } from './compatibility/pairRegistry';
import { isValidAttempt, type ProjectedAttempt } from './contrast/pairProgressProjection';
import type { PairId } from './identity';

// Historical v2 window. Keep this independent of future live retention changes.
const WINDOW = 100;
type Evidence = readonly [timestamp: number, correct: boolean, minutes: number] | null;
interface Checkpoint {
  readonly count: number;
  readonly tail: readonly Evidence[];
}

interface PairTime {
  readonly totalDurationMs: number;
  readonly historyStatus: 'complete' | 'partial' | 'uncertain';
  readonly sourceCheckpoints: Readonly<Record<string, Checkpoint>>;
}

export interface PairPracticeLedger {
  readonly version: 1;
  readonly revision: number;
  readonly resetEpoch: number;
  readonly pairs: Readonly<Partial<Record<PairId, PairTime>>>;
}

// Only for a confirmed clean start or explicit reset. Legacy imports pass null.
export function emptyPairLedger(resetEpoch: number): PairPracticeLedger {
  if (!natural(resetEpoch)) throw new Error('Invalid reset epoch');
  return { version: 1, revision: 0, resetEpoch, pairs: {} };
}

function evidence(value: unknown): Evidence {
  return isValidAttempt(value) && Number.isSafeInteger(Math.round(value.durationMin * 60000))
    ? [value.timestamp, value.isCorrect, value.durationMin] : null;
}

function credit(total: number, row: Evidence): number | null {
  if (!row) return null;
  const next = total + Math.round(row[2] * 60000);
  if (!Number.isSafeInteger(next)) throw new RangeError('Pair duration overflow');
  return next;
}

function advance(base: PairPracticeLedger, pairs: PairPracticeLedger['pairs']): PairPracticeLedger {
  if (base.revision === Number.MAX_SAFE_INTEGER) throw new RangeError('Pair revision overflow');
  return { ...base, revision: base.revision + 1, pairs };
}

function natural(value: unknown): value is number {
  return typeof value === 'number' && Number.isSafeInteger(value) && value >= 0;
}

function record(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function valid(condition: unknown): asserts condition {
  if (!condition) throw new Error('Invalid pair ledger');
}

// Validate decoded data before using it as a credit baseline. Never repair an
// unknown schema or infer an owner from the label in a historical key.
export function validatePairLedger(value: unknown): asserts value is PairPracticeLedger {
  valid(record(value) && natural(value.version));
  if (value.version !== 1) throw new Error('Unsupported pair ledger version');
  valid(natural(value.revision) && natural(value.resetEpoch) && record(value.pairs));
  for (const [id, pair] of Object.entries(value.pairs)) {
    valid(record(pair) && natural(pair.totalDurationMs) && record(pair.sourceCheckpoints));
    const status = pair.historyStatus;
    valid(status === 'complete' || status === 'partial' || status === 'uncertain');
    const sources = Object.entries(pair.sourceCheckpoints);
    valid(sources.length > 0);
    let remaining = pair.totalDurationMs;
    for (const [key, checkpoint] of sources) {
      valid(pairRegistry.resolvePairId(key) === id && record(checkpoint));
      const { count, tail } = checkpoint;
      valid(natural(count) && Array.isArray(tail) && tail.length === Math.min(count, WINDOW));
      for (const row of tail) {
        if (row === null && status !== 'complete') continue;
        valid(Array.isArray(row) && row.length === 3);
        const [timestamp, isCorrect, durationMin] = row;
        const attempt = evidence({ timestamp, isCorrect, durationMin });
        valid(attempt);
        remaining -= Math.round(attempt[2] * 60000);
        valid(remaining >= 0);
      }
    }
  }
}

// Use occurrence order, never timestamp ordering. An unbounded writer may
// append after a capped writer, so a surviving overlap can precede >100 rows.
function firstNewIndex(old: Checkpoint, rows: Evidence[]): number | undefined {
  const { count, tail } = old;
  const matches = (start: number, length: number) =>
    tail.slice(-length).every((item, i) => {
      const row = rows[start + i];
      return item === row || (item && row && item.every((v, j) => v === row[j]));
    });
  if (rows.length >= count && matches(count - tail.length, tail.length)) return count;
  if (rows.length < WINDOW) return undefined;
  // A normalizing save can trim an unbounded history without appending.
  if (count > WINDOW && rows.length === WINDOW && matches(0, WINDOW)) return WINDOW;
  let overlap: number | undefined;
  for (let n = tail.length; n > 0; n--) {
    if (!matches(0, n)) continue;
    if (overlap !== undefined || tail.slice(-n).includes(null)) return undefined;
    overlap = n;
  }
  return overlap;
}

// Uncertain totals are quarantined evidence. Never expose them as current
// practice or revive them on a subsequent snapshot, even if old rows reappear.
function reconcilePair(
  prior: PairTime | undefined, sources: Map<string, Evidence[]>, importing: boolean
): PairTime {
  if (prior?.historyStatus === 'uncertain') return prior;
  const sourceCheckpoints = { ...prior?.sourceCheckpoints };
  let totalDurationMs = prior?.totalDurationMs ?? 0;
  let historyStatus = prior?.historyStatus ?? (importing ? 'partial' : 'complete');
  let changed = false;
  if (prior && Object.keys(sourceCheckpoints).some(key => !sources.has(key))) {
    return { ...prior, historyStatus: 'uncertain' };
  }
  for (const [key, rows] of sources) {
    const old = sourceCheckpoints[key];
    const start = old ? firstNewIndex(old, rows) : 0;
    if (start === undefined && prior) return { ...prior, historyStatus: 'uncertain' };
    if (old && old.count === rows.length && start === rows.length) continue;
    changed = true;
    if (!old?.count && rows.length >= WINDOW) historyStatus = 'partial';
    for (const row of rows.slice(start)) {
      const next = credit(totalDurationMs, row);
      if (next !== null) totalDurationMs = next;
      else historyStatus = 'partial';
    }
    sourceCheckpoints[key] = { count: rows.length, tail: rows.slice(-WINDOW) };
  }
  return !changed && prior ? prior : { totalDurationMs, historyStatus, sourceCheckpoints };
}

// Input is a successfully decoded, unpruned v2 snapshot. A confirmed missing
// key is represented by {}. Read failures must never be passed as empty history.
export function reconcilePairPractice(
  previous: PairPracticeLedger | null,
  snapshot: Record<string, unknown>
): PairPracticeLedger {
  if (!snapshot || typeof snapshot !== 'object' || Array.isArray(snapshot)) {
    throw new Error('Invalid pair progress snapshot');
  }
  if (previous !== null) validatePairLedger(previous);
  const base = previous ?? emptyPairLedger(0);
  const groups = new Map<PairId, Map<string, Evidence[]>>();
  for (const id of Object.keys(base.pairs) as PairId[]) groups.set(id, new Map());
  for (const [key, record] of Object.entries(snapshot)) {
    const id = pairRegistry.resolvePairId(key);
    if (!id || !record || typeof record !== 'object' || !('attempts' in record) ||
        !Array.isArray(record.attempts)) continue;
    const sources = groups.get(id) ?? new Map<string, Evidence[]>();
    sources.set(key, record.attempts.map(evidence));
    groups.set(id, sources);
  }
  const pairs = { ...base.pairs };
  let changed = false;
  for (const [id, sources] of groups) {
    const pair = reconcilePair(pairs[id], sources, !previous);
    if (pair !== pairs[id]) changed = true;
    pairs[id] = pair;
  }
  return changed ? advance(base, pairs) : base;
}

// The writer's pairId is an exact legacy key. Start from the reconciled raw
// pre-write snapshot. Retries reuse the absolute target from this same base.
export function calculatePairBatch(
  base: PairPracticeLedger,
  batch: readonly { readonly pairId: string; readonly attempt: ProjectedAttempt }[]
): { target: PairPracticeLedger; skippedKeys: readonly string[] } {
  validatePairLedger(base);
  if (!batch.length) return { target: base, skippedKeys: [] };
  const pairs = { ...base.pairs };
  const skipped = new Set<string>();
  let changed = false;

  // A v2 save normalizes every history. The checkpoint already holds its tail.
  for (const id of Object.keys(pairs) as PairId[]) {
    const pair = pairs[id];
    if (!pair || pair.historyStatus === 'uncertain') continue;
    for (const [key, checkpoint] of Object.entries(pair.sourceCheckpoints)) {
      if (checkpoint.count <= WINDOW) continue;
      pairs[id] = {
        ...pair,
        sourceCheckpoints: {
          ...pairs[id]?.sourceCheckpoints,
          [key]: { count: WINDOW, tail: checkpoint.tail },
        },
      };
      changed = true;
    }
  }
  for (const { pairId: key, attempt } of batch) {
    const id = pairRegistry.resolvePairId(key);
    if (!id || pairs[id]?.historyStatus === 'uncertain') {
      skipped.add(key);
      continue;
    }
    const prior = pairs[id];
    const row = evidence(attempt);
    const total = prior?.totalDurationMs ?? 0;
    const next = credit(total, row);
    const tail = [...(prior?.sourceCheckpoints[key]?.tail ?? []), row].slice(-WINDOW);
    pairs[id] = {
      totalDurationMs: next ?? total,
      historyStatus: next === null ? 'partial' : prior?.historyStatus ?? 'complete',
      sourceCheckpoints: { ...prior?.sourceCheckpoints, [key]: { count: tail.length, tail } },
    };
    changed = true;
  }
  return { target: changed ? advance(base, pairs) : base, skippedKeys: [...skipped] };
}
