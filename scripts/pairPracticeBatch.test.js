/* global __dirname */
const assert = require('node:assert/strict');
const path = require('node:path');
const { loadTsModule } = require('./load-ts-module');
const cache = new Map();
const load = name => loadTsModule(path.resolve(__dirname, '../src', name + '.ts'), cache);
const { emptyPairLedger, reconcilePairPractice, calculatePairBatch, validatePairLedger } =
  load('domain/pairPracticeLedger');
const key = 'Español__iVsI__sheep_ship';
const alias = 'idioma español__iVsI__sheep_ship';
const id = 'pair.spanish.0001';
const other = '日本語__rL__rake_lake';
const row = (pairId = key, durationMin = 0.1, timestamp = 42) =>
  ({ pairId, attempt: { durationMin, timestamp, isCorrect: true } });
const copy = value => JSON.parse(JSON.stringify(value));
const empty = emptyPairLedger(4);
const hundred = Array(100).fill(row());
const full = calculatePairBatch(empty, hundred).target;
assert.equal(full.pairs[id].totalDurationMs, 600000);
assert.equal(full.pairs[id].historyStatus, 'complete');
const next = calculatePairBatch(full, [row()]).target;
assert.equal(next.pairs[id].totalDurationMs, 606000);
assert.deepEqual(next.pairs[id].sourceCheckpoints, full.pairs[id].sourceCheckpoints);
assert.equal(next.revision, 2);
assert.equal(next.resetEpoch, 4);
assert.equal(calculatePairBatch(next, []).target, next);
assert.deepEqual(calculatePairBatch(full, [row()]).target, next);

// Unbounded legacy history is reconciled first. The writer prunes even untouched sources.
const raw = { [key]: { attempts: Array(125).fill(row().attempt) } };
const imported = reconcilePairPractice(null, raw);
const batch = [...Array(125).fill(row(alias, 0.2)), row(other, 1 / 60000), row('unknown')];
const { target, skippedKeys } = calculatePairBatch(imported, batch);
assert.deepEqual(copy(skippedKeys), ['unknown']);
assert.equal(target.pairs[id].totalDurationMs, 2250000);
assert.equal(target.pairs[id].historyStatus, 'partial');
assert.equal(target.pairs[id].sourceCheckpoints[key].count, 100);
assert.equal(target.pairs[id].sourceCheckpoints[alias].count, 100);
assert.equal(imported.pairs[id].sourceCheckpoints[key].count, 125);
assert.equal(Object.values(target.pairs).find(p => p.sourceCheckpoints[other]).totalDurationMs, 1);
assert.equal(reconcilePairPractice(target, {
  [key]: { attempts: raw[key].attempts.slice(-100) },
  [alias]: { attempts: batch.slice(25, 125).map(item => item.attempt) },
  [other]: { attempts: [row(other, 1 / 60000).attempt] },
}), target);

// Compare ordered evidence with the actual v2 retention helper, including
// a backward clock and multiple attempts at the same timestamp.
const { appendAttempt, MAX_ATTEMPTS_PER_PAIR } = loadTsModule(
  path.resolve(__dirname, '../src/storage/progressStorage.ts'), new Map(),
  { '@react-native-async-storage/async-storage': {} }
);
const ordered = Array.from({ length: 101 }, (_, i) => row(key, i / 60000, 500 - Math.floor(i / 2)));
const retained = ordered.reduce((rows, item) => appendAttempt(rows, item.attempt), []);
const orderedTarget = calculatePairBatch(full, ordered).target;
assert.equal(orderedTarget.pairs[id].totalDurationMs, 605050);
assert.equal(orderedTarget.pairs[id].sourceCheckpoints[key].count, MAX_ATTEMPTS_PER_PAIR);
assert.equal(reconcilePairPractice(orderedTarget, { [key]: { attempts: retained } }), orderedTarget);

const mixed = calculatePairBatch(empty, [row(key, -1), row(key, Infinity), row(key, 0), row()]).target;
assert.equal(mixed.pairs[id].totalDurationMs, 6000);
assert.equal(mixed.pairs[id].historyStatus, 'partial');
assert.deepEqual(copy(mixed.pairs[id].sourceCheckpoints[key].tail), [null, null, [42,true,0], [42,true,0.1]]);
const uncertain = reconcilePairPractice(full, {});
const frozen = calculatePairBatch(uncertain, [row()]);
assert.equal(frozen.target, uncertain);
assert.deepEqual(copy(frozen.skippedKeys), [key]);

for (const ledger of [empty, full, next, imported, target, uncertain, mixed]) {
  validatePairLedger(copy(ledger));
}
assert.throws(() => emptyPairLedger(-1));
assert.throws(() => validatePairLedger({ ...empty, version: 2 }), /Unsupported/);
for (const damage of [
  value => value.revision = -1,
  value => value.resetEpoch = 0.2,
  value => value.pairs = [],
  value => value.pairs.foreign = value.pairs[id],
  (_, pair) => pair.totalDurationMs = 1,
  (_, pair) => pair.totalDurationMs = 2 ** 53,
  (_, pair) => pair.historyStatus = 'okay',
  (_, pair) => pair.sourceCheckpoints = {},
  (_, pair, cp) => pair.sourceCheckpoints[other] = cp,
  (_, pair, cp) => cp.count = 99,
  (_, pair, cp) => cp.count = -1,
  (_, pair, cp) => cp.tail.push(null),
  (_, pair, cp) => cp.tail[0] = null,
  (_, pair, cp) => cp.tail[0] = [0, true, -1],
  (_, pair, cp) => cp.tail[0] = [NaN, true, 0],
  (_, pair, cp) => cp.tail[0] = [0, 1, 0],
  (_, pair, cp) => cp.tail[0] = [0, true, 0, 1],
]) {
  const value = copy(full);
  const pair = value.pairs[id];
  damage(value, pair, pair.sourceCheckpoints[key]);
  assert.throws(() => validatePairLedger(value), /Invalid/, String(damage));
  assert.throws(() => calculatePairBatch(value, [row()]));
  assert.throws(() => reconcilePairPractice(value, {}));
}
const limit = copy(full);
limit.pairs[id].totalDurationMs = Number.MAX_SAFE_INTEGER;
assert.throws(() => calculatePairBatch(limit, [row()]), /overflow/);
assert.throws(() => calculatePairBatch({ ...full, revision: Number.MAX_SAFE_INTEGER }, [row()]), /overflow/);
console.log('ok - known batch credit, checkpoint retention and ledger validation');

const { createHash } = require('node:crypto');
const { inspectPendingPairWrite, createPairManifest, verifyPairBaseline } = load('storage/pairLedgerContract');
module.exports = (async () => {
  const sha256 = async text => createHash('sha256').update(text, 'utf8').digest('hex');
  const newEpoch = emptyPairLedger(5);
  const verified = new Map();
  for (const ledger of [full, next, uncertain, newEpoch]) {
    const manifest = await createPairManifest(ledger, sha256);
    verified.set(ledger, await verifyPairBaseline(ledger, manifest, sha256));
  }
  const [before, after, otherDigest] = ['a', 'b', 'c'].map(char => 'sha256:' + char.repeat(64));
  const operation = {
    baseChecksum: verified.get(full).manifest.checksum,
    operationId: 'save-1', kind: 'save', resetEpoch: 4, baseRevision: 1,
    before, after, target: next,
  };
  const inspect = (changes, observed = after, base = full) =>
    inspectPendingPairWrite(verified.get(base), copy({
      ...operation, baseChecksum: verified.get(base).manifest.checksum, ...changes,
    }), observed);
  assert.equal(inspect({}), 'after');
  assert.equal(inspect({}, before), 'before');
  assert.equal(inspect({}, otherDigest), 'diverged');
  assert.equal(inspect({ before: after }), 'ambiguous');
  assert.equal(inspect({ before: null }, null), 'before');
  assert.equal(inspect({ kind: 'recovery', after: null }, null), 'after');
  assert.equal(inspect({ kind: 'reset', after: null, target: emptyPairLedger(5) }, null), 'after');
  for (const changes of [
    { operationId: '' }, { baseChecksum: before }, { kind: 'unknown' }, { before: 42 }, { after: null },
    { baseRevision: 0 }, { resetEpoch: 5 }, { target: full },
    { target: { ...next, resetEpoch: 5 } }, { target: { ...next, revision: 3 } },
    { target: { ...next, pairs: {} } },
    { kind: 'reset', after: null }, { kind: 'reset', target: emptyPairLedger(5) },
    { kind: 'reset', after: null, target: emptyPairLedger(6) },
    { kind: 'reset', after: null, target: { ...next, resetEpoch: 5, revision: 0 } },
  ]) assert.throws(() => inspect(changes));
  assert.throws(() => inspect({}, after, next)); // already advanced
  assert.throws(() => inspect({}, after, newEpoch)); // stale epoch
  const lostCredit = copy(next);
  lostCredit.pairs[id].totalDurationMs = 600000;
  lostCredit.revision = 3;
  assert.throws(() => inspect({ baseRevision: 2, target: lostCredit }, after, next), /lose history/);
  assert.throws(() => inspect({
    baseRevision: uncertain.revision, target: { ...next, revision: uncertain.revision + 1 },
  }, after, uncertain), /uncertainty/);
  assert.throws(() => inspect({}, ''), /evidence/);
  console.log('ok - pending write evidence, reset generations and stale targets');
})();
