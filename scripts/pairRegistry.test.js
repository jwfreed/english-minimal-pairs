const assert = require('node:assert/strict');
const { createHash } = require('node:crypto');
const path = require('node:path');
const { loadTsModule } = require('./load-ts-module');

const cache = new Map();
const load = file => loadTsModule(path.resolve(__dirname, '../src', file), cache);
const { minimalPairs } = load('constants/minimalPairs.ts');
const { contrastRegistry } = load('domain/contrast/contrastRegistry.ts');
const {
  createHistoricalIdentityMapping,
  historicalIdentityMapping: mapping,
  HISTORICAL_CATEGORY_LABELS,
} = load('domain/compatibility/historicalIdentityMapping.ts');
const { RELEASED_PAIRS, RETIRED_PAIRS } = load('domain/compatibility/releasedPairs.ts');
const { pairRegistry, createPairRegistry } = load('domain/compatibility/pairRegistry.ts');

// Protect the original assignments, allowing later aliases and new IDs to append.
const baseline = RELEASED_PAIRS.slice(0, 813).map(row => {
  const language = row[0].split('.')[1];
  const renamed = ['spanish', 'russian', 'arabic', 'hindi-urdu', 'farsi', 'indonesian'];
  return row.slice(0, renamed.includes(language) ? 4 : 3);
});
assert.equal(createHash('sha256').update(JSON.stringify(baseline)).digest('hex'),
  '42671e00779922f04d5fd83ab3ec840a2a05bc3214603801be5182372438c521');
assert.equal(createHash('sha256').update(JSON.stringify(RETIRED_PAIRS.slice(0, 62))).digest('hex'),
  'b7bd3bd4be2835d835c72324a542d67575603c0475af054c8d5e224361a54224');
for (const [id, owner, ...keys] of RETIRED_PAIRS) {
  assert.equal(pairRegistry.getById(id).pair, undefined);
  assert.equal(pairRegistry.getById(id).contrastId, owner);
  for (const key of keys) assert.equal(pairRegistry.resolvePairId(key), id);
}
const releasedKeys = new Set(RELEASED_PAIRS.flatMap(row => row.slice(2)));
for (const row of mapping.pairAssignments) {
  assert.ok(releasedKeys.has(row.legacyPairProgressKey), 'append the new key to the release ledger');
  assert.equal(pairRegistry.resolvePairId(row.legacyPairProgressKey), row.pairId);
  const identity = pairRegistry.getById(row.pairId);
  assert.equal(identity.pair, row.pairReference.pair);
  assert.equal(identity.languageId, row.languageId);
  assert.equal(identity.contrastId, row.contrastId);
}
assert.equal(pairRegistry.resolvePairId('中文__vW__wheel_veal'), 'pair.mandarin.0022');
assert.equal(pairRegistry.resolvePairId('中文__vW__wiper_viper'), 'pair.mandarin.0023');
assert.equal(pairRegistry.resolvePairId('Español__iVsI__ship_sheep'), undefined);
assert.notEqual(pairRegistry.resolvePairId('日本語__iVsI__sheep_ship'),
  pairRegistry.resolvePairId('Español__iVsI__sheep_ship'));
console.log('ok - every current and historical key has one frozen, language-scoped pair assignment');

const id = 'pair.spanish.0001';
const original = pairRegistry.getById(id).pair;
function rebuild(replace, retired = []) {
  const datasets = [...minimalPairs].reverse().map(category => ({
    ...category,
    pairs: [...category.pairs].reverse().flatMap(pair => pair === original ? replace(pair) : pair),
  }));
  return createPairRegistry(createHistoricalIdentityMapping({
    datasets, categoryLabels: HISTORICAL_CATEGORY_LABELS, contrasts: contrastRegistry,
  }), RELEASED_PAIRS, retired);
}

const corrected = rebuild(pair => ({
  ...pair, word1: 'corrected', ipa1: '/example/', difficulty: 6,
}));
for (const key of ['idioma español__iVsI__sheep_ship', 'Español__iVsI__sheep_ship',
  'Español__iVsI__corrected_ship']) {
  assert.equal(corrected.resolvePairId(key), id);
}
assert.equal(corrected.getById(id).pair.word1, 'corrected');
console.log('ok - reordering and content edits retain the original key, aliases and pair ID');

assert.throws(() => rebuild(() => []), /Missing active pair/);
const retired = rebuild(() => [], [id]);
assert.equal(retired.resolvePairId('Español__iVsI__sheep_ship'), id);
assert.equal(retired.getById(id).pair, undefined);
assert.throws(() => rebuild(pair => pair, [id]), /retired pair/);
assert.throws(() => rebuild(pair => ({ ...pair, pairId: undefined })), /Unregistered/);
assert.throws(() => rebuild(pair => ({ ...pair, pairId: 'pair.spanish.0002' })), /Duplicate pair ID/);
assert.throws(() => rebuild(pair => ({ ...pair, group: 'bV' })), /Changed ownership/);
const swapped = mapping.pairAssignments.map(row => ({
  ...row,
  pairId: row.pairId === id ? 'pair.spanish.0002' : row.pairId === 'pair.spanish.0002' ? id : row.pairId,
}));
assert.throws(() => createPairRegistry({ ...mapping, pairAssignments: swapped }, RELEASED_PAIRS),
  /Reassigned pair key/);
assert.throws(() => createPairRegistry(mapping, [...RELEASED_PAIRS, RELEASED_PAIRS[0]]),
  /Duplicate released/);
assert.throws(() => createPairRegistry(mapping, [...RELEASED_PAIRS,
  ['pair.spanish.9999', 'contrast.spanish.iVsI', 'Español__iVsI__sheep_ship']]),
  /duplicate released pair key/);
console.log('ok - retired identities remain reserved and invalid ownership or reuse fails closed');
