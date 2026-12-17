/* global __dirname */
const assert = require('node:assert/strict');
const { Buffer } = require('node:buffer');
const { createHash } = require('node:crypto');
const path = require('node:path');
const { loadTsModule } = require('./load-ts-module');
const cache = new Map();
const load = name => loadTsModule(path.resolve(__dirname, '../src', name + '.ts'), cache);
const { historicalIdentityMapping } = load('domain/compatibility/historicalIdentityMapping');
const { reconcilePairPractice, calculatePairBatch, emptyPairLedger } = load('domain/pairPracticeLedger');
const {
  createPairManifest, verifyPairBaseline,
  validatePublication, needsPreparation, settlementTarget, progressEvidence, encodePairJournal, decodePairJournal, inspectPendingPairWrite,
} = load('storage/pairLedgerContract');
const sha256 = async text => createHash('sha256').update(text, 'utf8').digest('hex');
const verify = async ledger => verifyPairBaseline(ledger, await createPairManifest(ledger, sha256), sha256);
const evidence = raw => progressEvidence(raw, sha256);
const bytes = obj => Buffer.byteLength(JSON.stringify(obj), 'utf8');
const copy = obj => JSON.parse(JSON.stringify(obj));
const keys = historicalIdentityMapping.pairAssignments
  .filter(row => row.historicalCategoryLabel === row.pairReference.currentCategoryLabel)
  .map(row => row.legacyPairProgressKey);
const attempts = Array.from({ length: 100 }, (_, i) => ({
  timestamp: 1784000000000 + i, durationMin: 1.234 / 60, isCorrect: true,
}));

module.exports = (async () => {
  // A confirmed reset has a real, verifiable baseline, even with zero rows.
  const resetBase = emptyPairLedger(1);
  const resetManifest = {
    pairCount: 0, checksum: await evidence('{"pairs":{},"resetEpoch":1,"revision":0,"version":1}'),
  };
  assert.deepEqual(copy(await createPairManifest(resetBase, sha256)), resetManifest);
  await verifyPairBaseline(resetBase, resetManifest, sha256);
  await assert.rejects(verifyPairBaseline(emptyPairLedger(0), resetManifest, sha256), /checksum/);
  assert.equal(await evidence(null), null);
  assert.equal(await evidence(''), 'sha256:e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855');
  assert.notEqual(await evidence('{"語":1}'), await evidence('{ "語":1}'));
  await assert.rejects(progressEvidence('{}', async () => 'short'));
  await assert.rejects(progressEvidence(undefined, sha256));
  await assert.rejects(progressEvidence('{}', async () => { throw new Error('offline'); }), /offline/);
  const attempt = { ...attempts[0], timestamp: 1784000000100, isCorrect: false };
  const pairId = keys[0];
  const mixed = Object.fromEntries(keys.slice(0, 50).map((key, i) => [
    key, { attempts: attempts.slice(0, 1 + (i * 17) % 100) },
  ]));
  mixed['Español__iVsI__sheep_ship'] = { attempts };
  mixed['idioma español__iVsI__sheep_ship'] = { attempts: attempts.slice(0, 12) };
  const legacy = reconcilePairPractice(null, mixed);
  const alias = 'idioma español__iVsI__sheep_ship';
  const updated = calculatePairBatch(legacy, [{ pairId: alias, attempt }]).target;
  const original = JSON.stringify(mixed);
  mixed[alias].attempts.push(attempt);
  const aliasBase = await verify(legacy);
  const aliasOp = {
    baseChecksum: aliasBase.manifest.checksum,
    operationId: 'alias-1', kind: 'save', resetEpoch: 0, baseRevision: legacy.revision,
    before: await evidence(original), after: await evidence(JSON.stringify(mixed)), target: updated,
  };
  // The digest covers identities, duration, status, aliases, ordered evidence
  // and position. Database row and source-key order have no significance.
  const manifest = aliasBase.manifest;
  assert.equal(manifest.pairCount, Object.keys(legacy.pairs).length);
  const reordered = copy(legacy);
  reordered.pairs = Object.fromEntries(Object.entries(reordered.pairs).reverse());
  const spanish = reordered.pairs['pair.spanish.0001'];
  spanish.sourceCheckpoints = Object.fromEntries(Object.entries(spanish.sourceCheckpoints).reverse());
  const checking = verifyPairBaseline(reordered, manifest, sha256);
  spanish.totalDurationMs++;
  const stable = await checking;
  assert.deepEqual(copy(stable.ledger), copy(legacy));
  assert.ok(Object.isFrozen(stable.ledger.pairs['pair.spanish.0001'].sourceCheckpoints[alias].tail[0]));
  for (const bad of [null, {}, { ...manifest, pairCount: 50 }, { ...manifest, checksum: 'bad' }]) {
    await assert.rejects(verifyPairBaseline(legacy, bad, sha256), /baseline/);
  }
  await assert.rejects(verifyPairBaseline(legacy, manifest, async () => { throw new Error('offline'); }), /offline/);
  for (const change of [
    ledger => ledger.revision++,
    ledger => ledger.resetEpoch++,
    (_, pair) => pair.totalDurationMs++,
    (_, pair) => pair.historyStatus = 'uncertain',
    (_, pair) => delete pair.sourceCheckpoints[alias],
    (_, pair) => pair.sourceCheckpoints[alias].tail.reverse(),
  ]) {
    const changed = copy(legacy);
    change(changed, changed.pairs['pair.spanish.0001']);
    await assert.rejects(verifyPairBaseline(changed, manifest, sha256), /baseline checksum/);
  }
  const aliasJournal = await encodePairJournal(aliasBase, aliasOp, sha256);
  const aliasTarget = (await decodePairJournal(aliasBase, aliasJournal, sha256)).target;
  assert.equal(reconcilePairPractice(aliasTarget, mixed), aliasTarget);
  assert.ok(bytes(aliasJournal) < 8192);
  console.log('ok - mixed sources / v2 bytes / ledger bytes / journal bytes',
    Object.keys(mixed).length, Buffer.byteLength(original), bytes(legacy), bytes(aliasJournal));

  for (const count of [20, 100, keys.length]) {
    const snapshot = Object.fromEntries(keys.slice(0, count).map(key => [key, { attempts }]));
    const base = reconcilePairPractice(null, snapshot);
    const { target } = calculatePairBatch(base, [{ pairId, attempt }]);
    const before = JSON.stringify(snapshot);
    snapshot[pairId] = { attempts: [...attempts.slice(1), attempt] };
    const after = JSON.stringify(snapshot);
    const baseline = await verify(base);
    const op = {
      baseChecksum: baseline.manifest.checksum,
      operationId: 'example-1', kind: 'save', resetEpoch: 0, baseRevision: base.revision,
      before: await evidence(before), after: await evidence(after), target,
    };
    const journal = await encodePairJournal(baseline, op, sha256);
    const recovered = await decodePairJournal(baseline, copy(journal), sha256);
    assert.deepEqual(copy(recovered), copy(op));
    assert.equal(inspectPendingPairWrite(baseline, recovered, await evidence(after)), 'after');
    assert.equal(Object.keys(JSON.parse(journal.payload).changes).length, 1);
    assert.ok(bytes(journal) < 8192);
    assert.ok(!journal.payload.includes(keys[1]));
    assert.equal(reconcilePairPractice(recovered.target, snapshot), recovered.target);
    const naive = bytes({ ...op, before, after });
    console.log('ok - pairs / v2 bytes / ledger bytes / full journal bytes / compact journal bytes',
      count, Buffer.byteLength(before), bytes(base), naive, bytes(journal));
    // An unrelated row disappears without moving the revision. The remaining
    // ledger is structurally valid and the compact journal is untouched.
    const damaged = copy(base);
    delete damaged.pairs[Object.keys(damaged.pairs).at(-1)];
    await assert.rejects(verifyPairBaseline(damaged, baseline.manifest, sha256), /baseline count/);
    // Even a separately valid baseline at the same revision cannot borrow this journal.
    await assert.rejects(decodePairJournal(await verify(damaged), journal, sha256), /baseline mismatch/);
    if (count !== 20) continue;
    const ready = { state: 'ready', baseline, pending: null };
    const pending = { ...ready, pending: recovered };
    const position = { checksum: baseline.manifest.checksum, revision: base.revision, resetEpoch: base.resetEpoch };
    const sameCount = copy(base);
    Object.values(Object.values(sameCount.pairs)[1].sourceCheckpoints)[0].tail[0][0]++;
    const unrelated = await verify(sameCount);
    const stale = { ...position, checksum: unrelated.manifest.checksum };
    assert.throws(() => validatePublication(ready, stale, target));
    assert.throws(() => settlementTarget(pending, stale, op.operationId, 'discard'));
    assert.throws(() => needsPreparation({ ...ready, baseline: unrelated }, op));
    assert.throws(() => needsPreparation({ ...ready, baseline: { ...baseline, ledger: sameCount } }, op));
    await assert.rejects(encodePairJournal(unrelated, op, sha256), /stale/);
    await assert.rejects(decodePairJournal(unrelated, journal, sha256), /baseline mismatch/);
    validatePublication({ state: 'missing' }, null, base);
    validatePublication(ready, position, target);
    for (const state of ['invalid', 'unsupported']) {
      assert.throws(() => validatePublication({ state }, null, base));
    }
    assert.throws(() => validatePublication(ready, null, base));
    assert.throws(() => validatePublication(ready, position, base));
    assert.throws(() => validatePublication(pending, position, target));
    assert.throws(() => validatePublication(ready, position, { ...target, pairs: {} }));
    assert.equal(needsPreparation(ready, op), true);
    assert.equal(needsPreparation(pending, copy(op)), false);
    assert.throws(() => needsPreparation(pending, { ...op, operationId: 'other' }));
    assert.throws(() => needsPreparation(pending, { ...op, after: op.before }));
    assert.equal(settlementTarget(pending, position, op.operationId, 'commit'), recovered.target);
    assert.equal(settlementTarget(pending, position, op.operationId, 'discard'), baseline.ledger);
    assert.throws(() => settlementTarget(ready, position, op.operationId, 'commit'));
    assert.throws(() => settlementTarget(pending, position, 'other', 'commit'));
    assert.throws(() => settlementTarget(pending, { ...position, resetEpoch: 1 }, op.operationId, 'commit'));
    assert.throws(() => settlementTarget(pending, position, op.operationId, 'bad'));
    const multi = calculatePairBatch(base, keys.slice(0, count).map(key => ({ pairId: key, attempt })));
    const multiOp = { ...op, target: multi.target, kind: 'recovery', after: null };
    const multiJournal = await encodePairJournal(baseline, multiOp, sha256);
    assert.equal(Object.keys(JSON.parse(multiJournal.payload).changes).length, count);
    assert.ok(bytes(multiJournal) < count * 8192);
    assert.deepEqual(copy(await decodePairJournal(baseline, multiJournal, sha256)), copy(multiOp));
    for (const change of [{ version: 1 }, { version: 3 }, { baseChecksum: null }, { changes: [] }, { changes: { wrong: {} } }, { before }]) {
      const payload = JSON.stringify({ ...JSON.parse(journal.payload), ...change });
      await assert.rejects(decodePairJournal(baseline, { payload, checksum: await evidence(payload) }, sha256));
    }
    const reordered = copy(op);
    reordered.target.pairs = Object.fromEntries(Object.entries(reordered.target.pairs).reverse());
    assert.deepEqual(await encodePairJournal(baseline, reordered, sha256), journal);
    assert.equal(needsPreparation(pending, reordered), false);
    await assert.rejects(decodePairJournal(await verify(target), journal, sha256));
    await assert.rejects(decodePairJournal(baseline, { ...journal, payload: journal.payload + ' ' }, sha256));
    await assert.rejects(encodePairJournal(baseline, { ...op, before }, sha256));
    const reset = { ...op, kind: 'reset', after: null, target: emptyPairLedger(1) };
    const cleared = await encodePairJournal(baseline, reset, sha256);
    await assert.rejects(decodePairJournal(unrelated, cleared, sha256), /baseline mismatch/);
    await assert.rejects(decodePairJournal(unrelated, multiJournal, sha256), /baseline mismatch/);
    assert.ok(bytes(cleared) < 512);
    assert.deepEqual(copy(await decodePairJournal(baseline, cleared, sha256)), copy(reset));
  }
})();
