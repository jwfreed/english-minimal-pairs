// components/SessionTimer.tsx
// -----------------------------------------------------------------------------
// Tracks active practice time for the current session using AppState to detect
// foreground / background transitions.  Automatically pauses after IDLE_TIMEOUT
// seconds of no user interaction and resumes on the next touch / play / answer.
// Persists today's total to AsyncStorage.
// -----------------------------------------------------------------------------
import React, { ReactNode, useCallback, useEffect, useRef, useState } from 'react';
import { View, Text, AppState, AppStateStatus } from 'react-native';
import Reanimated, { useReducedMotion } from 'react-native-reanimated';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useAppStyles } from '@/src/hooks/useAppStyles';
import {
  barFillTransition,
  goalBarPulseAnimation,
  liveDotAnimation,
} from '@/src/constants/motion';
import {
  SESSION_TIMER_CUMULATIVE_STORAGE_KEY,
  SESSION_TIMER_STORAGE_KEY,
  localDayKey,
  parseStoredCumulativeTimerSeconds,
  parseStoredSessionTimerSeconds,
  serializeCumulativeTimerSeconds,
  serializeSessionTimerSeconds,
} from '@/src/domain/sessionTimerPersistence';

const DAILY_GOAL_MINUTES = 15;
/** Pause the timer after this many seconds of inactivity */
const IDLE_TIMEOUT_SEC = 120; // 2 minutes
const IDLE_TIMEOUT_MS = IDLE_TIMEOUT_SEC * 1000;

// One process-local target per timer. A remount can add time while an older
// snapshot is saving. Never infer a zero base from a rejection or recompute a
// delta from a write that might have committed before rejecting.
function timerCounter(key: string) {
  let queue = Promise.resolve();
  let day = '';
  let acknowledged: number | undefined;
  let total = 0;

  function sync(forDay: string, delta: number, save: boolean) {
    if (day !== forDay) {
      day = forDay;
      acknowledged = undefined;
      total = 0;
    }
    total += delta;
    queue = queue.then(async () => {
      if (day !== forDay) return;
      if (acknowledged === undefined) {
        const raw = await AsyncStorage.getItem(key);
        if (day !== forDay) return;
        acknowledged = forDay
          ? parseStoredSessionTimerSeconds(raw, forDay)
          : parseStoredCumulativeTimerSeconds(raw);
        total += acknowledged;
      }
      if (!save || total === acknowledged) return;
      const target = total;
      await AsyncStorage.setItem(
        key,
        forDay
          ? serializeSessionTimerSeconds(forDay, target)
          : serializeCumulativeTimerSeconds(target)
      );
      if (day === forDay) acknowledged = target;
    }).catch(() => {
      // The next lifecycle event retries this key with its entire target.
    });
    return queue;
  }
  return { sync, seconds: (forDay: string) => day === forDay ? total : 0 };
}

const daily = timerCounter(SESSION_TIMER_STORAGE_KEY);
const cumulative = timerCounter(SESSION_TIMER_CUMULATIVE_STORAGE_KEY);

function formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${s.toString().padStart(2, '0')}`;
}

export interface SessionTimerHandle {
  /** Call this from the parent whenever the user does something (play, answer, scroll). */
  poke: () => void;
}

/** Read the cumulative all-time practice seconds from AsyncStorage. */
export async function getCumulativeSeconds(): Promise<number> {
  try {
    const raw = await AsyncStorage.getItem(SESSION_TIMER_CUMULATIVE_STORAGE_KEY);
    return parseStoredCumulativeTimerSeconds(raw);
  } catch {
    // ignore
  }
  return 0;
}

interface Props {
  /** Optional ref so the parent can call poke() */
  timerRef?: React.MutableRefObject<SessionTimerHandle | null>;
  leading?: ReactNode;
  trailing?: ReactNode;
  /** Briefly emphasize the truthful goal progress without changing its value. */
  highlightProgress?: boolean;
}

export default function SessionTimer({
  timerRef,
  leading,
  trailing,
  highlightProgress = false,
}: Props) {
  const styles = useAppStyles();
  const reduceMotion = useReducedMotion();

  const [elapsedToday, setElapsedToday] = useState(() => daily.seconds(localDayKey(new Date())));
  // Display the process total plus only this mount’s uncontributed time.
  const dayRef = useRef(localDayKey(new Date()));
  const accumulatedRef = useRef(0);
  const sessionStartRef = useRef(Date.now());
  const lastActivityRef = useRef(Date.now());
  const pausedRef = useRef(false);
  const contributedRef = useRef(0);

  // A counting window stays active until IDLE_TIMEOUT after the last activity
  // — exactly what the display counts — so pausing never takes time back.
  const openWindowSec = useCallback((now: number) => {
    if (pausedRef.current) return 0;
    const activeUntil = Math.min(now, lastActivityRef.current + IDLE_TIMEOUT_MS);
    return Math.max(0, Math.floor((activeUntil - sessionStartRef.current) / 1000));
  }, []);

  const todayTotal = useCallback(
    (now: number) =>
      daily.seconds(dayRef.current) + accumulatedRef.current + openWindowSec(now) - contributedRef.current,
    [openWindowSec]
  );

  const pauseAt = useCallback(
    (now: number) => {
      accumulatedRef.current += openWindowSec(now);
      pausedRef.current = true;
    },
    [openWindowSec]
  );

  const persistDay = useCallback((now: number) => {
    const elapsed = accumulatedRef.current + openWindowSec(now);
    const delta = Math.max(0, elapsed - contributedRef.current);
    contributedRef.current += delta;
    void daily.sync(dayRef.current, delta, true);
    void cumulative.sync('', delta, true);
  }, [openWindowSec]);

  /** Applies idle pausing and local-midnight rollover as of `now`. */
  const settle = useCallback(
    (now: number) => {
      if (!pausedRef.current && now - lastActivityRef.current >= IDLE_TIMEOUT_MS) {
        pauseAt(now);
      }
      const day = localDayKey(new Date(now));
      if (day !== dayRef.current) {
        // Close out the previous day, then start the new day from zero.
        persistDay(now);
        dayRef.current = day;
        accumulatedRef.current = 0;
        contributedRef.current = 0;
        sessionStartRef.current = now;
      }
    },
    [pauseAt, persistDay]
  );

  // Expose poke() so the parent can signal activity
  const poke = useCallback(() => {
    const now = Date.now();
    settle(now);
    lastActivityRef.current = now;
    if (pausedRef.current) {
      // Resume: start a new counting window from now
      pausedRef.current = false;
      sessionStartRef.current = now;
    }
  }, [settle]);

  useEffect(() => {
    if (timerRef) timerRef.current = { poke };
  }, [timerRef, poke]);

  // A delayed cumulative read must never hold up the daily clock.
  useEffect(() => {
    let mounted = true;
    const day = dayRef.current;
    void daily.sync(day, 0, false).then(() => {
      if (mounted && dayRef.current === day) setElapsedToday(todayTotal(Date.now()));
    });
    void cumulative.sync('', 0, false);
    return () => { mounted = false; };
  }, [todayTotal]);

  // Tick every second, respecting the idle timeout and local midnight
  useEffect(() => {
    const interval = setInterval(() => {
      const now = Date.now();
      settle(now);
      setElapsedToday(todayTotal(now));
    }, 1000);
    return () => clearInterval(interval);
  }, [settle, todayTotal]);

  // Persist helper
  const persist = useCallback(() => {
    const now = Date.now();
    settle(now);
    persistDay(now);
  }, [persistDay, settle]);

  useEffect(() => {
    const sub = AppState.addEventListener('change', (state: AppStateStatus) => {
      const now = Date.now();
      if (state === 'background' || state === 'inactive') {
        // In-memory time stays authoritative for the day; no reload on return.
        settle(now);
        if (!pausedRef.current) pauseAt(now);
        void persist();
      } else if (state === 'active') {
        settle(now);
        lastActivityRef.current = now;
        if (pausedRef.current) {
          pausedRef.current = false;
          sessionStartRef.current = now;
        }
        setElapsedToday(todayTotal(now));
      }
    });
    return () => {
      persist();
      sub.remove();
    };
  }, [pauseAt, persist, settle, todayTotal]);

  const goalSeconds = DAILY_GOAL_MINUTES * 60;
  const progress = Math.min(elapsedToday / goalSeconds, 1);

  return (
    <View style={styles.sessionTimerContainer}>
      <View style={styles.practiceHeaderTopRow}>
        {leading}
        <View style={styles.practiceHeaderActions}>
          <View style={styles.sessionTimerRow}>
            <Reanimated.View
              style={[styles.sessionTimerDot, !reduceMotion && liveDotAnimation]}
            />
            <Text style={styles.sessionTimerText}>
              {formatTime(elapsedToday)}
            </Text>
            <Text style={styles.sessionTimerGoal}>
              / {DAILY_GOAL_MINUTES}:00{pausedRef.current ? '  ⏸' : ''}
            </Text>
          </View>
          {trailing}
        </View>
      </View>
      <Reanimated.View
        style={[
          styles.sessionTimerBarBg,
          highlightProgress && !reduceMotion && goalBarPulseAnimation,
        ]}
      >
        <Reanimated.View
          style={[
            styles.sessionTimerBarFill,
            { width: `${Math.round(progress * 100)}%` },
            !reduceMotion && barFillTransition,
          ]}
        />
      </Reanimated.View>
    </View>
  );
}
