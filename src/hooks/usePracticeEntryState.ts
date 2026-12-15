import AsyncStorage from '@react-native-async-storage/async-storage';
import { useCallback, useEffect, useState } from 'react';

import { minimalPairs } from '@/src/constants/minimalPairs';
import {
  PLACEMENT_DONE_KEY,
  PLACEMENT_LEGACY_MIGRATION_KEY,
  buildPlacementStorageKey,
  resolvePlacementStateForCategory,
  serializePlacementDone,
} from '@/src/domain/masteryPersistence';
import {
  ONBOARDING_SEEN_KEY,
  markOnboardingSeen,
  shouldShowOnboarding,
} from '@/src/storage/onboardingStorage';

interface EntryStorage {
  getItem(key: string): Promise<string | null>;
  setItem(key: string, value: string): Promise<void>;
}

interface PracticeEntryState {
  showOnboarding: boolean;
  showPlacement: boolean;
}

// Reads that decide who receives the old global grant must run inside the
// same queue as marker writes and retakes. A failed operation never poisons it.
let tail = Promise.resolve();
function ordered<T>(work: () => Promise<T>): Promise<T> {
  const result = tail.then(work);
  tail = result.then(
    () => {},
    () => {}
  );
  return result;
}

export function initializePracticeEntryState(
  categoryKey: string,
  storage: EntryStorage = AsyncStorage
): Promise<PracticeEntryState> {
  return ordered(async () => {
    const key = buildPlacementStorageKey(categoryKey);
    const [categoryRaw, legacyRaw, sentinelRaw, onboardingRaw] =
      await Promise.all([
        storage.getItem(key),
        storage.getItem(PLACEMENT_DONE_KEY),
        storage.getItem(PLACEMENT_LEGACY_MIGRATION_KEY),
        storage.getItem(ONBOARDING_SEEN_KEY),
      ]);
    const decision = resolvePlacementStateForCategory({
      categoryRaw,
      legacyRaw,
      sentinelRaw,
    });
    const showOnboarding = shouldShowOnboarding(onboardingRaw);
    if (legacyRaw !== null && sentinelRaw === null) {
      if (decision.shouldSeedCurrentCategoryFromLegacy) {
        // A previous claimant may have saved its marker but not the sentinel.
        // Only this ambiguous upgrade needs to inspect the other inventories.
        try {
          const others = await Promise.all(
            minimalPairs
              .filter(({ category }) => category !== categoryKey)
              .map(({ category }) =>
                storage.getItem(buildPlacementStorageKey(category))
              )
          );
          if (others.some((value) => value !== null)) {
            await storage.setItem(
              PLACEMENT_LEGACY_MIGRATION_KEY,
              serializePlacementDone()
            );
            return { showOnboarding, showPlacement: true };
          }
          await storage.setItem(key, serializePlacementDone());
        } catch {
          return { showOnboarding, showPlacement: true };
        }
      }
      // Acknowledged category marker first. If interrupted, the next read
      // detects the claimant above and retries only this sentinel.
      await storage
        .setItem(PLACEMENT_LEGACY_MIGRATION_KEY, serializePlacementDone())
        .catch(() => {});
    }
    return { showOnboarding, showPlacement: decision.shouldShowPlacement };
  });
}

interface PlacementReceipt {
  saved: Promise<boolean>;
  isCurrent(): boolean;
}
interface Completion {
  receipt?: PlacementReceipt;
  failed: boolean;
}
const assessments = new Map<string, symbol>();
const pending = new Map<string, Completion>();
const retaking = new Map<string, Promise<void>>();
const listeners = new Set<(key: string) => void>();
function changed(key: string) {
  for (const listener of listeners) listener(key);
}

function saveMarker(key: string, completion: Completion) {
  completion.failed = false;
  return ordered(async () => {
    if (pending.get(key) !== completion) return;
    const current = () => !completion.receipt || completion.receipt.isCurrent();
    try {
      if (current()) {
        await AsyncStorage.setItem(
          buildPlacementStorageKey(key),
          serializePlacementDone()
        );
        // A reset can supersede a marker that was already in flight.
        if (!current())
          await AsyncStorage.removeItem(buildPlacementStorageKey(key));
      }
      pending.delete(key);
    } catch {
      completion.failed = true;
    }
    changed(key);
  });
}

function retryMarker(key: string) {
  const completion = pending.get(key);
  if (completion?.failed) void saveMarker(key, completion);
}

export function retakePlacement(key: string) {
  const issued = retaking.get(key);
  if (issued) return issued;
  const operation = ordered(async () => {
    // Protect the grant before removing its only evidence.
    await AsyncStorage.setItem(
      PLACEMENT_LEGACY_MIGRATION_KEY,
      serializePlacementDone()
    );
    await AsyncStorage.removeItem(buildPlacementStorageKey(key));
    assessments.delete(key);
    pending.delete(key);
    changed(key);
  }).finally(() => retaking.delete(key));
  retaking.set(key, operation);
  return operation;
}

/** A gate belongs to one mounted assessment. Skip, focus and unmount retire it. */
export function usePracticeEntryState(categoryKey: string | null) {
  const [showPlacement, setShowPlacement] = useState<boolean | null>(null);
  const [showOnboarding, setShowOnboarding] = useState<boolean | null>(null);
  const [refreshToken, setRefreshToken] = useState(0);
  const [gate, setGate] = useState<symbol | null>(null);
  const [entrySaveFailed, setEntrySaveFailed] = useState(false);

  useEffect(() => {
    if (categoryKey === null) return;
    const attempt = Symbol(categoryKey);
    let cancelled = false;
    const sync = (key: string) => {
      if (key === categoryKey) setEntrySaveFailed(!!pending.get(key)?.failed);
    };
    listeners.add(sync);
    sync(categoryKey);
    const open = (entry: PracticeEntryState) => {
      if (cancelled) return;
      if (entry.showPlacement) assessments.set(categoryKey, attempt);
      setGate(attempt);
      setShowPlacement(entry.showPlacement);
      setShowOnboarding(entry.showOnboarding);
    };
    if (pending.has(categoryKey) && !retaking.has(categoryKey)) {
      // Don't block practice on an outstanding storage acknowledgement.
      open({ showPlacement: false, showOnboarding: false });
      retryMarker(categoryKey);
    } else {
      initializePracticeEntryState(categoryKey)
        .then(open)
        .catch(() => open({ showPlacement: true, showOnboarding: false }));
    }
    return () => {
      cancelled = true;
      if (assessments.get(categoryKey) === attempt)
        assessments.delete(categoryKey);
      listeners.delete(sync);
    };
  }, [categoryKey, refreshToken]);

  const refreshEntryState = useCallback(() => {
    if (categoryKey && assessments.get(categoryKey) === gate)
      assessments.delete(categoryKey);
    setShowPlacement(null);
    setShowOnboarding(null);
    setRefreshToken((current) => current + 1);
  }, [categoryKey, gate]);

  const completeOnboarding = useCallback(async () => {
    try {
      await markOnboardingSeen();
    } catch {
      // Onboarding may reappear on the next cold launch.
    }
    setShowOnboarding(false);
  }, []);

  const isCurrentPlacement = useCallback(
    () =>
      categoryKey !== null &&
      assessments.get(categoryKey) === gate &&
      !retaking.has(categoryKey),
    [categoryKey, gate]
  );

  const completePlacement = useCallback(
    async (receipt?: PlacementReceipt) => {
      if (!categoryKey || !gate || !isCurrentPlacement()) return;
      assessments.delete(categoryKey);
      const completion = { receipt, failed: false };
      pending.set(categoryKey, completion);
      setShowPlacement(false);
      if (!receipt) return saveMarker(categoryKey, completion);
      void receipt.saved.then((saved) => {
        if (pending.get(categoryKey) !== completion) return;
        if (saved) void saveMarker(categoryKey, completion);
        else {
          pending.delete(categoryKey);
          changed(categoryKey);
        }
      });
    },
    [categoryKey, gate, isCurrentPlacement]
  );

  const skipPlacement = useCallback(
    () => completePlacement(),
    [completePlacement]
  );
  const retryEntrySave = useCallback(() => {
    if (categoryKey) retryMarker(categoryKey);
  }, [categoryKey]);

  return {
    showOnboarding,
    showPlacement,
    completeOnboarding,
    completePlacement,
    isCurrentPlacement,
    skipPlacement,
    refreshEntryState,
    entrySaveFailed,
    retryEntrySave,
    isLoading: showPlacement === null || showOnboarding === null,
    isPracticeReady: showOnboarding === false && showPlacement === false,
  };
}
