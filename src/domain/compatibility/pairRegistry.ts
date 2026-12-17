import type { Pair } from '@/src/constants/minimalPairs';
import {
  assertContrastIdOwnedByLanguage,
  assertUniquePairIds,
  defineContrastId,
  defineLanguageId,
  definePairId,
  type ContrastId,
  type LanguageId,
  type PairId,
} from '@/src/domain/identity';
import {
  historicalIdentityMapping,
  isStructurallyValidLegacyPairProgressKey,
  type HistoricalIdentityMapping,
} from './historicalIdentityMapping';
import { RELEASED_PAIRS, RETIRED_PAIRS, type ReleasedPair } from './releasedPairs';

interface PairIdentity {
  readonly pairId: PairId;
  readonly languageId: LanguageId;
  readonly contrastId: ContrastId | null;
  /** Absent for an explicitly retired example. Its ID and keys stay reserved. */
  readonly pair?: Pair;
  readonly currentKey?: string;
}

export function createPairRegistry(
  mapping: HistoricalIdentityMapping,
  released: readonly ReleasedPair[],
  retired: readonly PairId[] = []
) {
  const retiredIds = new Set(retired);
  const byId = new Map<PairId, PairIdentity>();
  const byKey = new Map<string, PairId>();

  function bind(key: string, id: PairId) {
    const previous = byKey.get(key);
    if (previous && previous !== id) throw new Error(`Reassigned pair key: ${key}`);
    byKey.set(key, id);
  }

  for (const [value, owner, ...keys] of released) {
    const pairId = definePairId(value);
    const match = /^pair\.([a-z-]+)\.\d{4}$/.exec(value);
    if (!match) throw new Error(`Invalid pair ID: ${value}`);
    const languageId = defineLanguageId(`lang.${match[1]}`);
    const contrastId = owner === null ? null : defineContrastId(owner);
    if (contrastId) assertContrastIdOwnedByLanguage(contrastId, languageId);
    else if (!retiredIds.has(pairId)) throw new Error(`Missing active contrast: ${value}`);
    if (byId.has(pairId)) throw new Error(`Duplicate released pair ID: ${value}`);
    byId.set(pairId, Object.freeze({ pairId, languageId, contrastId }));
    for (const key of keys) {
      if (!isStructurallyValidLegacyPairProgressKey(key) || byKey.has(key)) {
        throw new Error(`Invalid or duplicate released pair key: ${key}`);
      }
      const [label, group] = key.split('__');
      if (mapping.resolveCategoryLabel(label) !== languageId ||
          (contrastId && mapping.resolveContrast(label, group) !== contrastId)) {
        throw new Error(`Invalid historical ownership: ${key}`);
      }
      bind(key, pairId);
    }
  }

  const current = mapping.pairAssignments.filter(
    row => row.historicalCategoryLabel === row.pairReference.currentCategoryLabel
  );
  assertUniquePairIds(current.map(row => row.pairId));
  for (const row of mapping.pairAssignments) {
    const identity = byId.get(row.pairId);
    if (!identity || retiredIds.has(row.pairId)) {
      throw new Error(`Unregistered or retired pair ID: ${row.pairId}`);
    }
    if (identity.languageId !== row.languageId || identity.contrastId !== row.contrastId) {
      throw new Error(`Changed ownership of ${row.pairId}`);
    }
    bind(row.legacyPairProgressKey, row.pairId);
  }
  for (const { pairId, pairReference, languageId, contrastId, legacyPairProgressKey } of current) {
    byId.set(pairId, Object.freeze({
      pairId, languageId, contrastId, pair: pairReference.pair, currentKey: legacyPairProgressKey,
    }));
  }
  for (const { pairId, pair } of byId.values()) {
    if (!pair && !retiredIds.has(pairId)) throw new Error(`Missing active pair: ${pairId}`);
  }
  for (const id of retired) {
    if (!byId.has(id)) throw new Error(`Unknown retired pair: ${id}`);
  }

  return Object.freeze({
    getById: (id: PairId) => byId.get(id),
    resolvePairId: (legacyKey: string) => byKey.get(legacyKey),
  });
}

export const pairRegistry = createPairRegistry(
  historicalIdentityMapping,
  [...RELEASED_PAIRS, ...RETIRED_PAIRS],
  RETIRED_PAIRS.map(([id]) => definePairId(id))
);
