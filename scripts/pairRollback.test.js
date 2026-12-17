/* global __dirname */
// Decision 008 rollback proof. All proposed fields and writes stay in synthetic fixtures.
const assert = require('node:assert/strict');
const { spawnSync } = require('node:child_process');
const path = require('node:path');
const { loadTsModule } = require('./load-ts-module');

const root = path.resolve(__dirname, '..');
const storagePath = path.join(root, 'src/storage/progressStorage.ts');
const { pairRegistry } = loadTsModule(path.join(root, 'src/domain/compatibility/pairRegistry.ts'));
const { reconcilePairPractice } = loadTsModule(path.join(root, 'src/domain/pairPracticeLedger.ts'));
const key = '@pairProgress_v2';
const spanish = 'Español__iVsI__sheep_ship';
const alias = 'idioma español__iVsI__sheep_ship';
const japanese = '日本語__rL__rake_lake';
const plain = value => JSON.parse(JSON.stringify(value));

// Exact progressStorage.ts Git blobs from version bumps. Versions sharing a blob
// exercise identical code. Metadata may survive a write only on untouched pairs.
const releases = [
  // ae55dc4, 48b6012
  ['1.0.0/1.1.0', '52f979b50ed6d0ae4df175b5992b2a48cd48b23d', 'all', false],
  // 72cab3b
  ['1.1.1', 'efbd6e672e9eb01548e5ae829744dabb2528cf73', 'untouched', false],
  // 8c74931
  ['1.1.2', '8da7bf4e49c049571391e598f2e5663d9e78053d', 'none', true],
  // f831f91
  ['1.2.0', '9c4e3fe44b60fba388a317fc73d843029871366c', 'none', true],
  // a6750f4, d649a18
  ['1.2.1/1.2.2', 'ff5bb0fcdba39f5c75452535a9cea65e64280cf0', 'none', true],
  // 1ad4e4e
  ['1.2.3', 'f8b458107b7ac8dc5dcf7347d70ba51ffa4140fd', 'all', true],
];

function proposedRecord(legacyKey, count) {
  const pairId = pairRegistry.resolvePairId(legacyKey);
  assert.ok(pairId);
  const checkpoint = 'oldest-' + legacyKey;
  const attempts = Array.from({ length: count }, (_, index) => ({
    timestamp: index + 1, durationMin: 0.1, isCorrect: true,
  }));
  attempts[0].checkpoint = checkpoint;
  return {
    attempts,
    practiceTime: { version: 1, pairId, archivedDurationMs: 720000, historyComplete: true, checkpoint },
  };
}

// The probe classifies evidence only. An absent marker cannot prove completeness,
// and a missing oldest attempt means a surviving archive may be stale.
function continuity(legacyKey, record) {
  const metadata = record.practiceTime;
  if (!metadata) return 'unknown';
  if (metadata.version !== 1 || metadata.pairId !== pairRegistry.resolvePairId(legacyKey) ||
      !metadata.historyComplete || !metadata.checkpoint ||
      !Number.isSafeInteger(metadata.archivedDurationMs) || metadata.archivedDurationMs < 0) {
    return 'unverified';
  }
  return metadata.checkpoint === record.attempts[0]?.checkpoint ? 'intact' : 'gap';
}

const next = { isCorrect: false, timestamp: 101, durationMin: 0.2 };

async function exercise(version, source, preservation, capped) {
  let raw;
  const storage = {
    async removeItem(name) {
      assert.equal(name, key);
      raw = null;
    },
    async getItem(name) {
      assert.equal(name, key);
      return raw;
    },
    async setItem(name, payload) {
      assert.equal(name, key);
      raw = payload;
    },
  };
  const mocks = { '@react-native-async-storage/async-storage': storage };
  const writer = loadTsModule(storagePath, new Map(), mocks, { Date: { now: () => next.timestamp } }, source);
  const upgraded = loadTsModule(storagePath, new Map(), mocks);
  for (const count of [2, 100]) {
    const before = {
      [spanish]: proposedRecord(spanish, count),
      [alias]: proposedRecord(alias, 1),
      [japanese]: proposedRecord(japanese, 1),
    };
    raw = JSON.stringify(before);
    const legacy = await writer.getProgress();
    for (const [id, record] of Object.entries(before)) {
      assert.deepEqual(plain(legacy[id].attempts), record.attempts, version);
    }
    assert.equal(raw, JSON.stringify(before), 'read-only downgrade');
    await writer.saveAttempt(spanish, next.isCorrect, next.durationMin, next.timestamp);
    const stored = JSON.parse(raw);
    const after = plain(await upgraded.getProgress());
    const appended = [...before[spanish].attempts, next];
    assert.deepEqual(stored[spanish].attempts, capped ? appended.slice(-100) : appended, version);
    assert.deepEqual(after[spanish].attempts, appended.slice(-100), version);
    for (const id of [spanish, alias, japanese]) {
      const preserved = preservation === 'all' || (preservation === 'untouched' && id !== spanish);
      assert.deepEqual(after[id].practiceTime, preserved ? before[id].practiceTime : undefined, version);
      if (id !== spanish) assert.deepEqual(after[id].attempts, before[id].attempts);
      const expected = id === spanish && count === 100 ? 'gap' : 'intact';
      assert.equal(continuity(id, after[id]), preserved ? expected : 'unknown', version);
    }
    assert.equal(raw, JSON.stringify(stored), 're-upgrade reads never repair storage');
  }
  // Re-upgrade from the actual raw writer output, before the current reader prunes it.
  const id = pairRegistry.resolvePairId(spanish);
  const baseline = { [spanish]: proposedRecord(spanish, 100), [alias]: proposedRecord(alias, 1) };
  const ledger = reconcilePairPractice(null, baseline);
  raw = JSON.stringify(baseline);
  for (let n = 1; n <= 125; n++) {
    await writer.saveAttempt(spanish, false, 0.2, next.timestamp);
    if (![1, 99, 100, 101, 125].includes(n)) continue;
    const snapshot = JSON.parse(raw);
    const upgradedLedger = reconcilePairPractice(ledger, snapshot);
    const pair = upgradedLedger.pairs[id];
    const disconnected = capped && n >= 100;
    assert.equal(pair.historyStatus, disconnected ? 'uncertain' : 'partial', version);
    assert.equal(pair.totalDurationMs, 606000 + (disconnected ? 0 : n * 12000), version);
    assert.deepEqual(plain(reconcilePairPractice(plain(upgradedLedger), snapshot)), plain(upgradedLedger), version);
    assert.equal(raw, JSON.stringify(snapshot), version);
  }
  await writer.clearProgress();
  assert.equal(raw, null, version);
  const cleared = reconcilePairPractice(ledger, {});
  assert.equal(cleared.pairs[id].historyStatus, 'uncertain', version);
  assert.equal(cleared.pairs[id].totalDurationMs, 606000, version);
  console.log(`ok - ${version} metadata preservation=${preservation}, capped=${capped}`);
}

module.exports = (async () => {
  // Portable re-upgrade cases also run in source archives and depth-one CI.
  const { parseStoredProgress } = loadTsModule(storagePath, new Map(), {
    '@react-native-async-storage/async-storage': {},
  });
  const original = proposedRecord(spanish, 100);
  for (const [record, expected] of [
    [original, 'intact'],
    [{ attempts: original.attempts }, 'unknown'],
    [{ ...original, attempts: [...original.attempts, next] }, 'gap'],
    [{ ...original, attempts: [...original.attempts.slice(1), next] }, 'gap'],
    [{ ...original, practiceTime: proposedRecord(japanese, 1).practiceTime }, 'unverified'],
    [{ ...original, practiceTime: { ...original.practiceTime, version: 2 } }, 'unverified'],
  ]) {
    const parsed = parseStoredProgress(JSON.stringify({ [spanish]: record }));
    assert.equal(continuity(spanish, parsed[spanish]), expected);
  }
  await exercise('current', undefined, 'all', true);
  for (const [version, blob, preservation, capped] of releases) {
    const result = spawnSync('git', ['cat-file', 'blob', blob], { cwd: root, encoding: 'utf8' });
    if (result.status !== 0) {
      const shallow = spawnSync('git', ['rev-parse', '--is-shallow-repository'], { cwd: root, encoding: 'utf8' });
      if (process.env.GITHUB_ACTIONS || shallow.stdout?.trim() === 'false') throw new Error(result.stderr);
      console.log(`skip - ${version} requires Git blob ${blob} in a full checkout`);
      continue;
    }
    await exercise(version, result.stdout, preservation, capped);
  }
})();
