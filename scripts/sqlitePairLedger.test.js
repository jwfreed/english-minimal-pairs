/* global __dirname */
const assert = require('node:assert/strict');
const path = require('node:path');
const { loadTsModule } = require('./load-ts-module');
const { createFixture } = require('./pairSqliteFixture');

const key = 'Español__iVsI__sheep_ship';
const id = 'pair.spanish.0001';
const row = { pairId: key, attempt: { timestamp: 123, durationMin: 0.1, isCorrect: true } };
const position = ({ ledger, manifest }) => ({
  revision: ledger.revision, resetEpoch: ledger.resetEpoch, checksum: manifest.checksum,
});

module.exports = (async () => {
  const fixture = createFixture();
  const { mocks, inspect, fail } = fixture;
  const cache = new Map();
  const load = name => loadTsModule(path.resolve(__dirname, '../src', name + '.ts'), cache, mocks);
  let store;
  try {
    const { openPairLedger } = load('storage/sqlitePairLedger.native');
    const { emptyPairLedger, calculatePairBatch } = load('domain/pairPracticeLedger');
    const base = calculatePairBatch(emptyPairLedger(0), [row]).target;
    const tables = () => inspect.prepare("SELECT name FROM sqlite_master WHERE type='table'").all();
    assert.equal(tables().length, 0);
    const protection = mocks.expo.requireNativeModule('SoundwiseLocalStorage');
    const prepareDirectory = protection.prepareLedgerDirectory;
    for (const path of [undefined, '', 'relative', '/Documents/SQLite']) {
      protection.prepareLedgerDirectory = async () => path;
      await assert.rejects(openPairLedger(), /protected/);
    }
    protection.prepareLedgerDirectory = async () => { throw new Error('exclusion failed'); };
    await assert.rejects(openPairLedger(), /exclusion failed/);
    assert.equal(fixture.openCount, 0);
    protection.prepareLedgerDirectory = prepareDirectory;
    store = await openPairLedger();
    assert.equal((await store.read()).state, 'missing');
    inspect.exec('CREATE TABLE unrelated (id INTEGER)');
    assert.equal((await store.read()).state, 'invalid');
    await assert.rejects(store.publish(null, base));
    assert.equal(tables()[0].name, 'unrelated');
    inspect.exec('DROP TABLE unrelated');
    assert.equal(tables().length, 0);
    fail('INSERT INTO ledger_metadata');
    await assert.rejects(store.publish(null, base), /Injected/);
    assert.equal(tables().length, 0);
    const mutable = JSON.parse(JSON.stringify(base));
    const publishing = store.publish(null, mutable);
    mutable.pairs[id].totalDurationMs++;
    const race = await Promise.allSettled([publishing, store.publish(null, base)]);
    assert.deepEqual(race.map(item => item.status), ['fulfilled', 'rejected']);
    assert.equal(tables().length, 3);
    assert.equal(inspect.prepare('PRAGMA journal_mode').get().journal_mode, 'wal');
    const { baseline } = await store.read();
    assert.equal(baseline.ledger.pairs[id].totalDurationMs, 6000);
    const at = position(baseline);
    const target = calculatePairBatch(baseline.ledger, [row]).target;
    const op = {
      operationId: 'save-1', kind: 'save', resetEpoch: 0, baseRevision: at.revision,
      baseChecksum: at.checksum, before: 'sha256:' + 'a'.repeat(64), after: 'sha256:' + 'b'.repeat(64), target,
    };
    fail('UPDATE ledger_metadata');
    await assert.rejects(store.prepare(op), /Injected/);
    assert.equal((await store.read()).pending, null);
    await store.prepare(op);
    await store.prepare(op);
    await assert.rejects(store.prepare({ ...op, operationId: 'different' }));
    await assert.rejects(store.publish(at, target));
    await store.close();
    store = await openPairLedger();
    const pending = await store.read();
    assert.equal(pending.pending.operationId, op.operationId);
    assert.equal(pending.baseline.ledger.pairs[id].totalDurationMs, 6000);
    await assert.rejects(store.settle({ ...at, revision: 0 }, op.operationId, 'commit'));
    fail('DELETE FROM pending_operation');
    await assert.rejects(store.settle(at, op.operationId, 'commit'), /Injected/);
    assert.equal((await store.read()).baseline.ledger.revision, at.revision);
    await store.settle(at, op.operationId, 'discard');
    assert.equal((await store.read()).baseline.manifest.checksum, at.checksum);
    await store.prepare({ ...op, operationId: 'save-2' });
    fail('COMMIT', true);
    await assert.rejects(store.settle(at, 'save-2', 'commit'), /Injected/);
    await store.close();
    store = await openPairLedger();
    const saved = await store.read();
    assert.equal(saved.pending, null);
    assert.equal(saved.baseline.ledger.pairs[id].totalDurationMs, 12000);
    await assert.rejects(store.settle(at, 'save-2', 'commit'));
    console.log('ok - SQLite atomic initialization, retries, rollback and uncertain commit');

    // Every inconsistent combination must remain untouched. Restore the
    // original row between probes using the independent inspection connection.
    async function rejectDamage(sql, undo, expected = 'invalid') {
      inspect.exec(sql);
      const changes = inspect.prepare('PRAGMA data_version').get().data_version;
      assert.equal((await store.read()).state, expected, sql);
      await assert.rejects(store.publish(null, base));
      assert.equal(inspect.prepare('PRAGMA data_version').get().data_version, changes);
      inspect.exec(undo);
      assert.equal((await store.read()).state, 'ready');
    }
    await rejectDamage('PRAGMA user_version=99', 'PRAGMA user_version=1', 'unsupported');
    await rejectDamage('UPDATE ledger_metadata SET ledger_version=2',
      'UPDATE ledger_metadata SET ledger_version=1', 'unsupported');
    await rejectDamage('UPDATE pair_duration SET total_duration_ms=13000',
      'UPDATE pair_duration SET total_duration_ms=12000');
    await rejectDamage('UPDATE ledger_metadata SET pair_count=0', 'UPDATE ledger_metadata SET pair_count=1');
    for (const table of ['ledger_metadata', 'pair_duration']) {
      await rejectDamage('CREATE TEMP TABLE backup AS SELECT * FROM ' + table + '; DELETE FROM ' + table,
        'INSERT INTO ' + table + ' SELECT * FROM backup; DROP TABLE backup');
    }
    fail('SELECT * FROM pair_duration');
    await assert.rejects(store.read(), /Injected/);
    const crypto = mocks['expo-crypto'];
    const digest = crypto.digestStringAsync;
    crypto.digestStringAsync = async () => { throw new Error('unavailable'); };
    await assert.rejects(store.read(), /digest failed/);
    crypto.digestStringAsync = digest;
    const committed = position(saved.baseline);
    const reset = {
      ...op, operationId: 'reset-1', kind: 'reset', baseRevision: committed.revision,
      baseChecksum: committed.checksum, after: null, target: emptyPairLedger(1),
    };
    inspect.exec('BEGIN IMMEDIATE');
    try {
      await assert.rejects(store.prepare(reset), /locked/);
    } finally {
      inspect.exec('ROLLBACK');
    }
    await store.prepare(reset);
    await rejectDamage('CREATE TEMP TABLE backup AS SELECT * FROM pending_operation; DELETE FROM pending_operation',
      'INSERT INTO pending_operation SELECT * FROM backup; DROP TABLE backup');
    for (const marker of ['NULL', "'wrong'"]) {
      await rejectDamage('UPDATE ledger_metadata SET pending_checksum=' + marker,
        'UPDATE ledger_metadata SET pending_checksum=(SELECT checksum FROM pending_operation)');
    }
    await rejectDamage("UPDATE pending_operation SET operation_id='other'",
      "UPDATE pending_operation SET operation_id='reset-1'");
    await rejectDamage("UPDATE pending_operation SET payload=payload||'x'",
      "UPDATE pending_operation SET payload=substr(payload,1,length(payload)-1)");
    const original = inspect.prepare('SELECT * FROM pending_operation').get();
    const payload = JSON.stringify({ ...JSON.parse(original.payload), version: 99 });
    const checksum = 'sha256:' + await digest('SHA-256', payload);
    function replaceJournal(text, hash) {
      inspect.prepare('UPDATE pending_operation SET payload=?,checksum=?').run(text, hash);
      inspect.prepare('UPDATE ledger_metadata SET pending_checksum=?').run(hash);
    }
    replaceJournal(payload, checksum);
    assert.equal((await store.read()).state, 'unsupported');
    await assert.rejects(store.settle(committed, reset.operationId, 'discard'));
    replaceJournal(original.payload, original.checksum);
    fail('INSERT INTO ledger_metadata');
    await assert.rejects(store.settle(committed, reset.operationId, 'commit'), /Injected/);
    assert.equal((await store.read()).pending.kind, 'reset');
    await store.settle(committed, reset.operationId, 'commit');
    await store.close();
    store = await openPairLedger();
    const cleared = await store.read();
    assert.equal(cleared.baseline.manifest.pairCount, 0);
    assert.equal(cleared.baseline.ledger.resetEpoch, 1);
    await assert.rejects(store.prepare(op));
    console.log('ok - SQLite corruption, unsupported versions, lock contention and atomic reset');

    const { historicalIdentityMapping } = load('domain/compatibility/historicalIdentityMapping');
    const keys = historicalIdentityMapping.pairAssignments
      .filter(item => item.historicalCategoryLabel === item.pairReference.currentCategoryLabel)
      .map(item => item.legacyPairProgressKey);
    let current = cleared.baseline;
    let previousCount = 0;
    for (const count of [20, 100, keys.length]) {
      const batch = keys.slice(previousCount, count).flatMap(pairId =>
        Array.from({ length: 100 }, (_, i) => ({
          pairId, attempt: { ...row.attempt, timestamp: 1784000000000 + i, durationMin: 1.234 / 60 },
        })));
      const next = calculatePairBatch(current.ledger, batch).target;
      await store.publish(position(current), next);
      await store.close();
      store = await openPairLedger();
      current = (await store.read()).baseline;
      assert.equal(current.manifest.pairCount, count);
      assert.ok(Object.values(current.ledger.pairs).every(pair => pair.totalDurationMs === 123400));
      previousCount = count;
    }
    const repair = {
      ...op, kind: 'recovery', operationId: 'recover-1', after: null,
      resetEpoch: current.ledger.resetEpoch, baseRevision: current.ledger.revision,
      baseChecksum: current.manifest.checksum, target: calculatePairBatch(current.ledger, [row]).target,
    };
    await store.prepare(repair);
    await store.settle(position(current), repair.operationId, 'commit');
    assert.equal((await store.read()).baseline.ledger.pairs[id].totalDurationMs, 129400);
    console.log('ok - SQLite reopen at 20, 100 and ' + keys.length + ' populated pairs');
  } finally {
    await store?.close();
    fixture.close();
  }
})();
