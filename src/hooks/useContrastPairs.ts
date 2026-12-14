import { useState, useMemo, useEffect, useCallback, useRef } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Pair } from '@/src/constants/minimalPairs';
import {
  FEATURE_FLAGS,
  isContrastMasteryAuthoritative,
  isContrastMasteryShadowEnabled,
} from '@/src/config/featureFlags';
import { selectVisiblePairsByMastery } from '@/src/domain/practiceSession';
import {
  buildMasteryStorageKey,
  readStoredMastery,
  serializeMastery,
  type MasteryMap,
} from '@/src/domain/masteryPersistence';
import { historicalIdentityMapping } from '@/src/domain/compatibility/historicalIdentityMapping';
import {
  nextMasteryLevel,
  practiceTierMap,
  practiceTierOf,
} from '@/src/domain/masteryLevel';
import {
  compareMasteryInShadow,
  readCompatibleMastery,
  writeCompatibleMastery,
} from '@/src/storage/masteryCompatibility';
import {
  assertPlanStillValid,
  writeVerifiedBackup,
  type RecoveryPlan,
} from '@/src/storage/recoveryBackup';
import { writeWithRetry } from '@/src/storage/writeRetry';

/**
 * Whether learner mastery is durable. `saved`: every mutation has been
 * acknowledged by storage. `pending`: at least one category has a mutation
 * (or reset) that storage has not acknowledged — in flight, or failed and
 * awaiting retry. `blocked`: this category's stored mastery could not be read
 * or is malformed, so nothing is written over it.
 *
 * Pending mutations are held in memory only. They are retried while the app
 * runs, but are lost if the app is terminated before a retry succeeds.
 */
export type MasteryPersistence = 'saved' | 'pending' | 'blocked';

const MALFORMED_MASTERY_ERROR = 'Stored mastery is malformed';

/**
 * Mastery is always attributed to the storage key it was hydrated from. It may
 * be persisted only when that key hydrated successfully and a learner action
 * (not a read) produced it: a failed read is not "no saved mastery".
 */
interface MasteryState {
  key: string;
  hydration: 'loading' | 'ready' | 'failed';
  // map group → mastery level (1–7, start at 1); see masteryLevel.ts
  mastery: MasteryMap;
  mutation: 'practice' | 'placement' | null;
}

const hydrated = (
  key: string,
  hydration: MasteryState['hydration'],
  mastery: MasteryMap = {}
): MasteryState => ({ key, hydration, mastery, mutation: null });

// Tabs are keyed by L1. Keep the one legacy writer alive when React replaces
// those screens. Only mounted subscribers retain React setters.
const pendingWrites = new Map<string, MasteryMap | null>();
// Only carry blocked progress across readers of the same malformed bytes.
interface BlockedMastery {
  raw: string;
  mastery: MasteryMap;
  attempted?: MasteryMap;
}
const blocked = new Map<string, BlockedMastery>();
const keyRevisions = new Map<string, number>();
const listeners = new Set<(change?: MasteryState, error?: unknown) => void>();
let flushing: Promise<void> | null = null;
let flushAgain = false;
let writeFailing = false;

// Placement may be followed by practice before storage replies. Only the
// latest acknowledged revision of this assignment can open its durable gate.
const placements = new Map<
  string,
  {
    resolve: (saved: boolean) => void;
    waiting?: MasteryMap;
  }
>();

function registerPlacement(key: string, waiting?: MasteryMap) {
  placements.get(key)?.resolve(false);
  let resolve!: (saved: boolean) => void;
  const saved = new Promise<boolean>((done) => {
    resolve = done;
  });
  const assignment = { resolve, waiting };
  placements.set(key, assignment);
  return { saved, isCurrent: () => placements.get(key) === assignment };
}

function bumpRevision(key: string) {
  keyRevisions.set(key, (keyRevisions.get(key) ?? 0) + 1);
}

async function readCurrent(key: string) {
  for (;;) {
    const revision = keyRevisions.get(key);
    const raw = await AsyncStorage.getItem(key);
    if (keyRevisions.get(key) === revision) return raw;
  }
}

function notify(change?: MasteryState, error?: unknown) {
  if (!pendingWrites.size) writeFailing = false;
  for (const listener of listeners) listener(change, error);
}

function enqueueMastery(key: string, mastery: MasteryMap | null) {
  blocked.delete(key);
  pendingWrites.set(key, mastery);
  bumpRevision(key);
  notify(hydrated(key, 'ready', mastery ?? {}));
  return flushPendingWrites();
}

function legacyState(
  key: string,
  raw: string | null,
  fallback: MasteryMap = {}
) {
  const pending = pendingWrites.get(key);
  if (pending !== undefined) return hydrated(key, 'ready', pending ?? {});
  const stored = readStoredMastery(raw);
  const prior = blocked.get(key);
  const assignment = placements.get(key);
  const waiting = assignment?.waiting;
  if (assignment) assignment.waiting = undefined;
  if (raw !== null && stored.status === 'malformed') {
    const source =
      prior?.raw === raw ? prior : { raw, mastery: stored.mastery };
    if (prior && prior.raw !== raw) assignment?.resolve(false);
    if (waiting) source.mastery = waiting;
    blocked.set(key, source);
    return hydrated(key, 'failed', source.mastery);
  }
  blocked.delete(key);
  if (waiting) {
    void enqueueMastery(key, waiting);
    return hydrated(key, 'ready', waiting);
  }
  // A rejected replacement may actually have landed. Only those exact bytes
  // authorize continuing from the newer work made during that replacement.
  if (prior?.attempted && raw === serializeMastery(prior.attempted)) {
    // A read could hit the native cache. Completion requires a write ack.
    if (assignment || prior.attempted !== prior.mastery) {
      void enqueueMastery(key, prior.mastery);
    }
    return hydrated(key, 'ready', prior.mastery);
  }
  if (prior) placements.get(key)?.resolve(false);
  return hydrated(key, 'ready', raw === null ? fallback : stored.mastery);
}

// A retry takes the latest target. Give every other key a turn before
// revisiting a key that changed during its write.
function flushPendingWrites(): Promise<void> {
  if (flushing) {
    flushAgain = true;
    return flushing;
  }
  if (!pendingWrites.size) return Promise.resolve();
  flushing = (async () => {
    do {
      flushAgain = false;
      const attempted = new Set<string>();
      for (;;) {
        const key = [...pendingWrites.keys()].find((k) => !attempted.has(k));
        if (key === undefined) break;
        attempted.add(key);
        let revision: number | undefined;
        try {
          await writeWithRetry(async () => {
            const target = pendingWrites.get(key);
            revision = keyRevisions.get(key);
            if (target === undefined) return;
            try {
              if (target === null) await AsyncStorage.removeItem(key);
              else await AsyncStorage.setItem(key, serializeMastery(target));
            } catch (error) {
              writeFailing = true;
              notify();
              throw error;
            }
          });
          if (keyRevisions.get(key) === revision) {
            pendingWrites.delete(key);
            placements.get(key)?.resolve(true);
            bumpRevision(key);
          } else {
            flushAgain = true;
          }
          notify();
        } catch (error) {
          notify(undefined, error);
        }
      }
    } while (flushAgain);
  })().finally(() => {
    flushing = null;
    if (flushAgain && pendingWrites.size) void flushPendingWrites();
  });
  return flushing;
}

export const useContrastPairs = (pairs: Pair[], categoryKey: string) => {
  const storageKey = buildMasteryStorageKey(categoryKey);
  const [state, setState] = useState<MasteryState>(
    hydrated(storageKey, 'loading')
  );
  const [persistenceError, setPersistenceError] = useState<unknown>(null);
  // Derived only from `pendingWrites`, never set by an individual write's
  // outcome, so an older success cannot report "saved" over newer unsaved work.
  const [unsaved, setUnsaved] = useState({
    any: pendingWrites.size > 0,
    failing: writeFailing,
  });
  const [stableSaveFailed, setStableSaveFailed] = useState(false);
  const stableWriteQueue = useRef<Promise<void>>(Promise.resolve());
  // Bumped by reset so reads issued before it cannot resurrect cleared mastery.
  const readGeneration = useRef(0);
  // The latest render's state and key, for callbacks that outlive a render.
  const latest = useRef({ state, storageKey });
  latest.current = { state, storageKey };
  const mounted = useRef(false);
  const plans = useRef(new WeakSet<RecoveryPlan>());

  const { mastery } = state;
  const isLoading = state.key !== storageKey || state.hydration === 'loading';
  const languageId =
    historicalIdentityMapping.resolveCategoryLabel(categoryKey);
  const rolloutState = FEATURE_FLAGS.contrastMasteryRollout;
  const stablePathEnabled =
    isContrastMasteryAuthoritative(rolloutState) && languageId !== undefined;
  const shadowPathEnabled =
    isContrastMasteryShadowEnabled(rolloutState) && languageId !== undefined;

  useEffect(() => {
    if (stablePathEnabled) return;
    const sync = (change?: MasteryState, error?: unknown) => {
      if (change?.key === storageKey) {
        latest.current = { state: change, storageKey };
        setState(change);
      }
      if (error) setPersistenceError(error);
      const any = pendingWrites.size > 0;
      const failing = writeFailing;
      setUnsaved((current) =>
        current.any === any && current.failing === failing
          ? current
          : { any, failing }
      );
    };
    mounted.current = true;
    listeners.add(sync);
    sync();
    return () => {
      mounted.current = false;
      plans.current = new WeakSet();
      listeners.delete(sync);
    };
  }, [stablePathEnabled, storageKey]);

  // Load persisted mastery on mount / category change
  useEffect(() => {
    let cancelled = false;
    // Reset to loading state so the UI doesn't render stale data
    const provisional = stablePathEnabled
      ? undefined
      : placements.get(storageKey)?.waiting;
    setState(hydrated(storageKey, 'loading', provisional));
    // Only a state still awaiting this read may adopt it; a reset or a newer
    // refresh supersedes it.
    const settle = (next: MasteryState) =>
      setState((current) =>
        current.key === storageKey && current.hydration === 'loading'
          ? next
          : current
      );
    (async () => {
      try {
        if (stablePathEnabled && languageId) {
          const result = await readCompatibleMastery(
            AsyncStorage,
            languageId,
            categoryKey,
            rolloutState
          );
          if (!cancelled) {
            if (result.status === 'ready') {
              settle(hydrated(storageKey, 'ready', result.mastery));
            } else {
              // A blocked read must never be followed by an empty write that
              // could erase still-readable legacy progress.
              settle(hydrated(storageKey, 'failed'));
              setPersistenceError(result);
            }
          }
        } else {
          const pending = pendingWrites.get(storageKey);
          if (pending !== undefined)
            settle(hydrated(storageKey, 'ready', pending ?? {}));
          const raw = await readCurrent(storageKey);
          if (!cancelled) {
            const next = legacyState(storageKey, raw);
            settle(next);
            if (next.hydration === 'failed') {
              setPersistenceError(new Error(MALFORMED_MASTERY_ERROR));
              return;
            }
            if (shadowPathEnabled && languageId) {
              void compareMasteryInShadow(
                AsyncStorage,
                languageId,
                categoryKey
              ).catch(() => {});
            }
          }
        }
      } catch (error) {
        if (!cancelled) {
          const provisional = stablePathEnabled
            ? undefined
            : placements.get(storageKey)?.waiting ??
              blocked.get(storageKey)?.mastery;
          settle(hydrated(storageKey, 'failed', provisional));
          setPersistenceError(error);
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [
    categoryKey,
    languageId,
    rolloutState,
    shadowPathEnabled,
    stablePathEnabled,
    storageKey,
  ]);

  // Stable compatibility writes retain the existing effect and order.
  useEffect(() => {
    if (
      !stablePathEnabled ||
      state.key !== storageKey ||
      state.hydration !== 'ready' ||
      !state.mutation
    )
      return;
    const { mastery: nextMastery, mutation: provenance } = state;
    if (languageId) {
      stableWriteQueue.current = stableWriteQueue.current
        .then(async () => {
          const result = await writeCompatibleMastery(
            AsyncStorage,
            languageId,
            categoryKey,
            nextMastery,
            provenance,
            rolloutState
          );
          setStableSaveFailed(result.status !== 'complete');
          if (result.status !== 'complete') setPersistenceError(result);
        })
        .catch(setPersistenceError);
      return;
    }
  }, [
    categoryKey,
    languageId,
    rolloutState,
    stablePathEnabled,
    state,
    storageKey,
  ]);

  const visible = useMemo(() => {
    return selectVisiblePairsByMastery(pairs, practiceTierMap(mastery));
  }, [pairs, mastery]);

  const mutate = useCallback(
    (
      mutation: 'practice' | 'placement',
      update: (map: MasteryMap) => MasteryMap
    ) => {
      const current = latest.current.state;
      if (
        current.key !== storageKey ||
        latest.current.storageKey !== storageKey
      )
        return;
      const next = { ...current, mastery: update(current.mastery), mutation };
      const assignment = placements.get(storageKey);
      if (!stablePathEnabled && assignment?.waiting)
        assignment.waiting = next.mastery;
      if (!stablePathEnabled && current.hydration === 'ready') {
        void enqueueMastery(storageKey, next.mastery);
      } else if (
        !stablePathEnabled &&
        current.hydration === 'failed' &&
        blocked.has(storageKey)
      ) {
        const source = blocked.get(storageKey)!;
        source.mastery = next.mastery;
        bumpRevision(storageKey);
        notify(hydrated(storageKey, 'failed', next.mastery));
      } else {
        latest.current = { storageKey, state: next };
        setState(next);
      }
    },
    [stablePathEnabled, storageKey]
  );

  const promote = useCallback(
    (group: string) => {
      mutate('practice', (map) => ({
        ...map,
        [group]: nextMasteryLevel(map[group]),
      }));
    },
    [mutate]
  );

  /**
   * Applies per-contrast placement levels (Decision 021), replacing the
   * category's levels. Placement sets practice tiers only: every level is
   * clamped to 1–6 so placement can never record final-tier completion.
   */
  const setPlacementLevels = useCallback(
    (levels: MasteryMap) => {
      const placed: MasteryMap = {};
      for (const [group, level] of Object.entries(levels)) {
        placed[group] = Math.max(1, practiceTierOf(level));
      }
      if (stablePathEnabled) {
        mutate('placement', () => placed);
        return;
      }
      const current = latest.current.state;
      if (
        !mounted.current ||
        current.key !== storageKey ||
        latest.current.storageKey !== storageKey
      )
        return;
      const trusted =
        current.hydration === 'ready' ||
        (current.hydration === 'failed' && blocked.has(storageKey));
      const receipt = registerPlacement(
        storageKey,
        trusted ? undefined : placed
      );
      mutate('placement', () => placed);
      return receipt;
    },
    [mutate, stablePathEnabled, storageKey]
  );

  const resetMastery = useCallback(async () => {
    readGeneration.current += 1;
    // The reset itself establishes this key's contents: empty.
    setState((current) =>
      current.key === storageKey ? hydrated(storageKey, 'ready') : current
    );
    if (stablePathEnabled && languageId) {
      // Queue behind in-flight mutation writes so none can land after the reset.
      stableWriteQueue.current = stableWriteQueue.current
        .then(async () => {
          const result = await writeCompatibleMastery(
            AsyncStorage,
            languageId,
            categoryKey,
            {},
            'reset',
            rolloutState
          );
          if (result.status !== 'complete') setPersistenceError(result);
        })
        .catch(setPersistenceError);
      await stableWriteQueue.current;
      return;
    }
    // The reset replaces any unsaved mastery for this key and goes through
    // the same writer, so it is ordered after a write already in flight and
    // is itself retried if storage rejects it.
    placements.get(storageKey)?.resolve(false);
    placements.delete(storageKey);
    await enqueueMastery(storageKey, null);
  }, [categoryKey, languageId, rolloutState, stablePathEnabled, storageKey]);

  /** Re-read mastery from AsyncStorage (e.g. when the tab gains focus). */
  const refresh = useCallback(async () => {
    // A refresh that resolves after a category change or a reset must not
    // rebind state. In-memory mastery is a fallback only once it is hydrated.
    const generation = readGeneration.current;
    const applyRead = (read: (current: MasteryMap) => MasteryMap) =>
      setState((current) =>
        current.key === storageKey && generation === readGeneration.current
          ? hydrated(
              storageKey,
              'ready',
              read(current.hydration === 'ready' ? current.mastery : {})
            )
          : current
      );
    try {
      if (stablePathEnabled && languageId) {
        const result = await readCompatibleMastery(
          AsyncStorage,
          languageId,
          categoryKey,
          rolloutState
        );
        if (result.status === 'ready') {
          applyRead(() => result.mastery);
        } else {
          setPersistenceError(result);
        }
        return;
      }
      const raw = await readCurrent(storageKey);
      if (
        !mounted.current ||
        latest.current.storageKey !== storageKey ||
        generation !== readGeneration.current
      )
        return;
      const current = latest.current.state;
      const next = legacyState(
        storageKey,
        raw,
        current.key === storageKey && current.hydration === 'ready'
          ? current.mastery
          : {}
      );
      if (next.hydration === 'failed') {
        setPersistenceError(new Error(MALFORMED_MASTERY_ERROR));
      }
      setState(next);
      if (shadowPathEnabled && languageId) {
        void compareMasteryInShadow(
          AsyncStorage,
          languageId,
          categoryKey
        ).catch(() => {});
      }
    } catch (error) {
      setPersistenceError(error);
    }
  }, [
    categoryKey,
    languageId,
    rolloutState,
    shadowPathEnabled,
    stablePathEnabled,
    storageKey,
  ]);

  /**
   * Recovery step 1 for this category's blocked mastery (see
   * recoveryBackup.ts): backs up the malformed stored value and reports what
   * would be kept. Legacy scheme only; it never touches another category.
   *
   * Resolves null when the stored value turns out to be valid (the key was
   * blocked by a failed read, or an earlier recovery's write did land): the
   * hook simply resumes from it. Rejects while storage cannot be read.
   */
  const prepareRecovery =
    useCallback(async (): Promise<RecoveryPlan | null> => {
      if (stablePathEnabled) return null;
      const binding = plans.current;
      const raw = await readCurrent(storageKey);
      const stored = readStoredMastery(raw);
      if (raw === null || stored.status === 'ok') {
        if (mounted.current && latest.current.storageKey === storageKey) {
          setPersistenceError(null);
          notify(legacyState(storageKey, raw));
        }
        return null;
      }
      if (
        mounted.current &&
        latest.current.storageKey === storageKey &&
        !pendingWrites.has(storageKey)
      ) {
        notify(legacyState(storageKey, raw));
      }
      const backupKey = await writeVerifiedBackup(
        AsyncStorage,
        storageKey,
        raw
      );
      const plan = {
        raw,
        backupKey,
        keptCount: Object.keys(stored.mastery).length,
      };
      binding.add(plan);
      return plan;
    }, [stablePathEnabled, storageKey]);

  /**
   * Recovery step 2, after the learner confirmed. Runs as the writer's only
   * operation, so no write or reset for any key can interleave with it, and
   * replaces the value only if storage still holds exactly what was backed
   * up. Rejects, changing nothing, if this hook has moved to another category
   * or a write or reset for this key was issued meanwhile.
   *
   * What is written is the learner's current mastery for this category — the
   * recovered levels plus whatever they did while saving was blocked,
   * including a placement that replaced those levels. If the session did not
   * start from this stored value, only the recovered levels are written.
   */
  const applyRecovery = useCallback(
    async (plan: RecoveryPlan): Promise<void> => {
      // Wait for the writer, then hold it for the duration.
      while (flushing) await flushing.catch(() => undefined);
      const replacing = (async () => {
        const { state: now, storageKey: currentKey } = latest.current;
        if (
          !mounted.current ||
          !plans.current.has(plan) ||
          currentKey !== storageKey ||
          now.key !== storageKey
        ) {
          throw new Error('Recovery was prepared for another category');
        }
        if (pendingWrites.has(storageKey)) {
          throw new Error('Mastery has changed since recovery was prepared');
        }
        await assertPlanStillValid(AsyncStorage, storageKey, plan);
        if (
          !plans.current.has(plan) ||
          !mounted.current ||
          latest.current.storageKey !== storageKey
        ) {
          throw new Error('Recovery was prepared for another category');
        }
        if (pendingWrites.has(storageKey)) return;
        const source = blocked.get(storageKey);
        if (source?.raw !== plan.raw) {
          throw new Error('Mastery has changed since recovery was prepared');
        }
        const target = source.mastery;
        source.attempted = target;
        await AsyncStorage.setItem(storageKey, serializeMastery(target));
        bumpRevision(storageKey);
        if (pendingWrites.has(storageKey)) return;
        const newer = blocked.get(storageKey);
        blocked.delete(storageKey);
        if (mounted.current && latest.current.storageKey === storageKey)
          setPersistenceError(null);
        if (newer?.raw === plan.raw && newer.mastery !== target) {
          void enqueueMastery(storageKey, newer.mastery);
        } else {
          placements.get(storageKey)?.resolve(true);
          notify(hydrated(storageKey, 'ready', target));
        }
      })();
      flushing = replacing
        .catch(() => undefined)
        .finally(() => {
          flushing = null;
          // Anything queued behind the recovery is written now.
          if (pendingWrites.size > 0) void flushPendingWrites();
        });
      await replacing;
    },
    [storageKey]
  );

  // Learner progress over a failed read cannot be saved; retry the read. On
  // success stored mastery replaces the in-session state, whose baseline was
  // unknown, and later mutations persist normally.
  useEffect(() => {
    if (
      state.key === storageKey &&
      state.hydration === 'failed' &&
      state.mutation
    ) {
      void refresh();
    }
  }, [refresh, state, storageKey]);

  const persistence: MasteryPersistence =
    state.key === storageKey && state.hydration === 'failed'
      ? 'blocked'
      : unsaved.any || stableSaveFailed || placements.get(storageKey)?.waiting
      ? 'pending'
      : 'saved';

  return {
    visible,
    promote,
    mastery,
    resetMastery,
    setPlacementLevels,
    refresh,
    isLoading,
    persistenceError,
    persistence,
    /**
     * True when the learner should be told: progress is blocked, or a write
     * has failed and is awaiting retry. An ordinary write in flight is
     * `pending` but needs no attention.
     */
    saveNeedsAttention:
      persistence === 'blocked' || unsaved.failing || stableSaveFailed,
    retryPendingSave: flushPendingWrites,
    prepareRecovery,
    applyRecovery,
  };
};
