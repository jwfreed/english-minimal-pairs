import React, { ReactNode, useCallback, useEffect, useRef, useState } from 'react';
import { View, Text, AppState, AppStateStatus } from 'react-native';
import Reanimated, { useReducedMotion } from 'react-native-reanimated';
import { useNavigation } from 'expo-router';
import { useAppStyles } from '@/src/hooks/useAppStyles';
import {
  barFillTransition,
  goalBarPulseAnimation,
  liveDotAnimation,
} from '@/src/constants/motion';
import { localDayKey } from '@/src/domain/sessionTimerPersistence';
import { daily, cumulative } from '@/src/storage/practiceTime';

const DAILY_GOAL_MINUTES = 15;
const IDLE_TIMEOUT_MS = 120_000;
const CHECKPOINT_SECONDS = 15;

function formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${s.toString().padStart(2, '0')}`;
}

export interface SessionTimerHandle {
  /** Call this from the parent whenever the user does something (play, answer, scroll). */
  poke: () => void;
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
  const navigation = useNavigation();
  const foreground = useRef(AppState.currentState === 'active');
  const pausedRef = useRef(true);
  const [paused, setPaused] = useState(true);
  const contributedRef = useRef(0);

  // A counting window stays active until IDLE_TIMEOUT after the last activity
  // — exactly what the display counts — so pausing never takes time back.
  const openWindowMs = useCallback((now: number) => {
    if (pausedRef.current) return 0;
    const activeUntil = Math.min(now, lastActivityRef.current + IDLE_TIMEOUT_MS);
    return Math.max(0, activeUntil - sessionStartRef.current);
  }, []);

  const todayTotal = useCallback(
    (now: number) =>
      daily.seconds(dayRef.current) +
      Math.floor((accumulatedRef.current + openWindowMs(now)) / 1000) - contributedRef.current,
    [openWindowMs]
  );

  const pauseAt = useCallback(
    (now: number) => {
      accumulatedRef.current += openWindowMs(now);
      pausedRef.current = true;
    },
    [openWindowMs]
  );

  const persistDay = useCallback((now: number) => {
    const elapsed = Math.floor((accumulatedRef.current + openWindowMs(now)) / 1000);
    const delta = Math.max(0, elapsed - contributedRef.current);
    contributedRef.current += delta;
    void daily.sync(dayRef.current, delta);
    void cumulative.sync('', delta);
  }, [openWindowMs]);

  const settle = useCallback((now: number) => {
    const date = new Date(now);
    const day = localDayKey(date);
    if (day !== dayRef.current) {
      // A delayed tick can span midnight. Split the active interval there.
      const midnight = date.setHours(0, 0, 0, 0);
      persistDay(midnight);
      dayRef.current = day;
      accumulatedRef.current = 0;
      contributedRef.current = 0;
      sessionStartRef.current = Math.max(midnight, sessionStartRef.current);
      void daily.sync(day);
    }
    if (!pausedRef.current && now - lastActivityRef.current >= IDLE_TIMEOUT_MS) {
      pauseAt(now);
      setPaused(true);
      persistDay(now);
    }
  }, [pauseAt, persistDay]);

  const poke = useCallback(() => {
    if (!foreground.current || !navigation.isFocused()) return;
    const now = Date.now();
    settle(now);
    lastActivityRef.current = now;
    if (pausedRef.current) {
      pausedRef.current = false;
      sessionStartRef.current = now;
      setPaused(false);
    }
  }, [navigation, settle]);

  useEffect(() => {
    if (!timerRef) return;
    timerRef.current = { poke };
    return () => { timerRef.current = null; };
  }, [timerRef, poke]);

  useEffect(() => {
    let mounted = true;
    const day = dayRef.current;
    void daily.sync(day).then(() => {
      if (mounted && dayRef.current === day) setElapsedToday(todayTotal(Date.now()));
    });
    void cumulative.sync('');

    const pause = () => {
      const now = Date.now();
      settle(now);
      if (!pausedRef.current) pauseAt(now);
      persistDay(now);
      if (mounted) {
        setPaused(true);
        setElapsedToday(todayTotal(now));
      }
    };
    const unsubscribe = navigation.addListener('blur', pause);
    const sub = AppState.addEventListener('change', (state: AppStateStatus) => {
      foreground.current = state === 'active';
      if (!foreground.current) pause();
      else settle(Date.now());
    });
    const interval = setInterval(() => {
      const now = Date.now();
      settle(now);
      const elapsed = Math.floor((accumulatedRef.current + openWindowMs(now)) / 1000);
      if (elapsed - contributedRef.current >= CHECKPOINT_SECONDS) persistDay(now);
      setElapsedToday(todayTotal(now));
    }, 1000);
    return () => {
      mounted = false;
      clearInterval(interval);
      unsubscribe();
      sub.remove();
      pause();
    };
  }, [navigation, openWindowMs, pauseAt, persistDay, settle, todayTotal]);

  const goalSeconds = DAILY_GOAL_MINUTES * 60;
  const progress = Math.min(elapsedToday / goalSeconds, 1);

  return (
    <View style={styles.sessionTimerContainer}>
      <View style={styles.practiceHeaderTopRow}>
        {leading}
        <View style={styles.practiceHeaderActions}>
          <View style={styles.sessionTimerRow}>
            <Reanimated.View
              style={[styles.sessionTimerDot, !paused && !reduceMotion && liveDotAnimation]}
            />
            <Text style={styles.sessionTimerText}>
              {formatTime(elapsedToday)}
            </Text>
            <Text style={styles.sessionTimerGoal}>
              / {DAILY_GOAL_MINUTES}:00{paused ? '  ⏸' : ''}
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
