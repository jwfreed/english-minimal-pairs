/* global __dirname */
const assert = require('node:assert/strict');
const path = require('node:path');
const { loadTsModule } = require('./load-ts-module');
const { reconcilePairPractice, emptyPairLedger } = loadTsModule(
  path.resolve(__dirname, '../src/domain/pairPracticeLedger.ts')
);
const key = 'Español__iVsI__sheep_ship';
const alias = 'idioma español__iVsI__sheep_ship';
const attempt = timestamp => ({ timestamp, isCorrect: true, durationMin: 0.1 });
const history = attempts => ({ [key]: { attempts } });
const rows = Array.from({ length: 125 }, (_, i) => attempt(i));
const imported = reconcilePairPractice(null, {
  ...history(rows),
  [alias]: { attempts: [attempt(0), attempt(0)] },
  '廣東話__aVsE__bad_bed': { attempts: [attempt(0)] },
  unknown: { attempts: rows },
});
const entry = ledger => Object.values(ledger.pairs).find(pair => pair.sourceCheckpoints[key]);
assert.equal(imported.version, 1);
assert.equal(Object.keys(imported.pairs).length, 2);
assert.equal(imported.pairs['pair.cantonese.9001'].totalDurationMs, 6000);
assert.equal(entry(imported).totalDurationMs, 762000);
assert.equal(entry(imported).historyStatus, 'partial');
assert.equal(entry(imported).sourceCheckpoints[key].tail.length, 100);
assert.equal(entry(imported).sourceCheckpoints[alias].count, 2);

// Pruning previously imported unbounded histories must never credit the tail twice.
const trimmed = reconcilePairPractice(imported, {
  ...history(rows.slice(-100)),
  [alias]: { attempts: [attempt(0), attempt(0), attempt(-1)] },
  '廣東話__aVsE__bad_bed': { attempts: [attempt(0)] },
});
assert.equal(entry(trimmed).totalDurationMs, 768000);
assert.equal(entry(trimmed).sourceCheckpoints[key].count, 100);
assert.equal(entry(imported).totalDurationMs, 762000);
assert.equal(trimmed.revision, imported.revision + 1);
assert.equal(entry(reconcilePairPractice(trimmed, history(rows))).historyStatus, 'uncertain');

// Identical attempts are separate occurrences. Clock order is irrelevant.
const clean = emptyPairLedger(3);
const one = reconcilePairPractice(clean, history([attempt(5)]));
const two = reconcilePairPractice(one, history([attempt(5), attempt(5)]));
assert.equal(entry(two).totalDurationMs, 12000);
assert.equal(entry(two).historyStatus, 'complete');
assert.equal(two.resetEpoch, 3);
assert.equal(reconcilePairPractice(two, history([attempt(5), attempt(5)])), two);
const reset = reconcilePairPractice(two, {});
assert.equal(entry(reset).historyStatus, 'uncertain');
assert.equal(reconcilePairPractice(reset, history([attempt(5), attempt(5)])), reset);
assert.equal(entry(reconcilePairPractice(emptyPairLedger(4), history([attempt(2)]))).totalDurationMs, 6000);

const broken = reconcilePairPractice(clean, history([
  null, {}, { ...attempt(1), durationMin: -1 }, { ...attempt(2), durationMin: Number.MAX_VALUE },
  { ...attempt(3), durationMin: 1 / 60000 }, attempt(4),
]));
assert.equal(entry(broken).totalDurationMs, 6001);
assert.equal(entry(broken).historyStatus, 'partial');
assert.equal(entry(reconcilePairPractice(one, history(null))).historyStatus, 'uncertain');
assert.equal(entry(reconcilePairPractice(two, history([attempt(5)]))).historyStatus, 'uncertain');
assert.equal(entry(reconcilePairPractice(two, history(rows))).historyStatus, 'uncertain');

// Both a one-row and a two-row overlap fit this capped window.
const repeated = reconcilePairPractice(clean, history([attempt(4), attempt(5), attempt(5)]));
const ambiguous = reconcilePairPractice(repeated, history([attempt(5), attempt(5), ...rows.slice(-98)]));
assert.equal(entry(ambiguous).historyStatus, 'uncertain');
assert.equal(entry(ambiguous).totalDurationMs, 18000);
assert.throws(() => reconcilePairPractice(one, []));
assert.throws(() => reconcilePairPractice({ ...one, version: 2 }, {}));

// A long raw import may be pruned without any new attempts, even if every
// occurrence has the same signature. Its entire checkpoint still matches.
const identical = Array(125).fill(attempt(8));
const long = reconcilePairPractice(null, history(identical));
const pruned = reconcilePairPractice(long, history(identical.slice(-100)));
assert.equal(entry(pruned).totalDurationMs, 750000);
assert.equal(entry(pruned).historyStatus, 'partial');
assert.equal(entry(pruned).sourceCheckpoints[key].count, 100);

console.log('ok - pair ledger imports, checkpoints, overlap, reset and uncertainty');
