import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Alert } from 'react-native';

import { practiceAnalytics } from '@/src/analytics/practiceAnalytics';
import type { SessionTimerHandle } from '@/src/components/SessionTimer';
import type { Category, Pair } from '@/src/constants/minimalPairs';
import { tKeys } from '@/src/constants/translationKeys';
import { useLanguage } from '@/src/context/LanguageContext';
import { usePairProgress } from '@/src/context/PairProgressContext';
import { useSettings } from '@/src/context/SettingsContext';
import {
  applyPracticeAnswer,
  buildTrialPairId,
  choosePlaybackForRound,
  selectPairIndexAfterPromotion,
} from '@/src/domain/practiceSession';
import {
  initialTrialSchedulingState,
  planNextTrial,
  reduceTrialScheduling,
  type TrialSchedulingEvent,
} from '@/src/domain/practice/trialScheduling';
import {
  canAnswerPracticePrompt,
  classifyDeferredPromptRender,
  initialPracticePlaybackState,
  isPracticePlaybackActive,
  playbackEventFromOutcome,
  reducePracticePlayback,
  type PracticePlaybackAttempt,
  type PracticePlaybackEvent,
} from '@/src/domain/practice/practicePlaybackLifecycle';
import { resolveProgressionKey } from '@/src/domain/practice/progressionIdentity';
import {
  applyProgressionAnswer,
  getContrastProgression,
  initialProgressionState,
} from '@/src/domain/practice/progressionState';
import { useAudio, type AudioPlaybackOutcome } from '@/src/hooks/useAudio';
import { useContrastPairs } from '@/src/hooks/useContrastPairs';
import {
  isMasteredLevel,
  nextMasteryLevel,
  practiceTierMap,
  practiceTierOf,
} from '@/src/domain/masteryLevel';
import { useHaptics } from '@/src/hooks/useHaptics';
import { useProgressRecovery } from '@/src/hooks/useProgressRecovery';
import {
  FAST_STREAK_NEEDED,
  FAST_THRESHOLD_MS,
  LONG_STREAK_NEEDED,
  SPEED_TABLE,
  progressTowardNextTier,
} from '@/src/learning/adaptiveProgression';

interface UsePracticeSessionOptions {
  categoryIndex: number;
  category: Category;
  isPracticeReady: boolean;
}

export function usePracticeSession({
  categoryIndex,
  category: catObj,
  isPracticeReady,
}: UsePracticeSessionOptions) {
  const { translate } = useLanguage();
  const {
    recordAttempt,
    persistence: historyPersistence,
    saveNeedsAttention: historyNeedsAttention,
    prepareRecovery: prepareHistoryRecovery,
    applyRecovery: applyHistoryRecovery,
  } = usePairProgress();
  const { getNextVoice } = useSettings();
  const { triggerHaptic } = useHaptics();
  const debugLog = useCallback(
    (...args: Parameters<typeof console.log>) => {
      if (__DEV__) {
        console.log(...args);
      }
    },
    []
  );

  // Practice mechanics intentionally live only for this mounted session. They
  // are not hydrated from or written to durable learner mastery.
  const practiceStateRef = useRef(initialProgressionState());
  const [, forceRender] = useState(0);
  const playbackStateRef = useRef(initialPracticePlaybackState());
  const nextPlaybackAttemptIdRef = useRef(0);
  const dispatchPracticePlayback = useCallback(
    (event: PracticePlaybackEvent) => {
      const nextState = reducePracticePlayback(
        playbackStateRef.current,
        event
      );
      if (nextState !== playbackStateRef.current) {
        playbackStateRef.current = nextState;
        forceRender((value) => value + 1);
      }
    },
    []
  );

  const {
    visible,
    promote,
    mastery,
    setPlacementLevels: assignLevels,
    isLoading: hydrating,
    persistence: masteryPersistence,
    saveNeedsAttention: masteryNeedsAttention,
    retryPendingSave,
    prepareRecovery: prepareMasteryRecovery,
    applyRecovery: applyMasteryRecovery,
  } = useContrastPairs(catObj.pairs, catObj.category);

  // This delay only changes presentation. Never abandon or bypass the read.
  // Until it settles, show the blocked notice and keep practice in memory.
  const [stalled, setStalled] = useState<string | null>(null);
  useEffect(() => {
    setStalled(null);
    if (!hydrating) return;
    const timer = setTimeout(() => setStalled(catObj.category), 3000);
    return () => clearTimeout(timer);
  }, [catObj.category, hydrating]);
  const readStalled = hydrating && stalled === catObj.category;
  const isLoading = hydrating && !readStalled;
  const masteryBlocked = masteryPersistence === 'blocked' || readStalled;
  const historyBlocked = historyPersistence === 'blocked';
  const recoverProgress = useProgressRecovery(
    useMemo(
      () => [
        {
          blocked: masteryBlocked,
          prepare: prepareMasteryRecovery,
          apply: applyMasteryRecovery,
        },
        {
          blocked: historyBlocked,
          prepare: prepareHistoryRecovery,
          apply: applyHistoryRecovery,
        },
      ],
      [
        applyHistoryRecovery,
        applyMasteryRecovery,
        historyBlocked,
        masteryBlocked,
        prepareHistoryRecovery,
        prepareMasteryRecovery,
      ]
    )
  );

  const timerRef = useRef<SessionTimerHandle | null>(null);
  const [pairIndex, setPairIndex] = useState(0);
  const [activeGroup, setActiveGroup] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<'correct' | 'incorrect' | null>(null);
  /** Mastery level just reached (7 = mastered) — drives the inline celebration */
  const [promotedLevel, setPromotedLevel] = useState<number | null>(null);
  const trialSchedulingRef = useRef(initialTrialSchedulingState());
  const lastStartedContrastRef = useRef<string | null>(null);
  const dispatchTrialScheduling = useCallback(
    (event: TrialSchedulingEvent) => {
      trialSchedulingRef.current = reduceTrialScheduling(
        trialSchedulingRef.current,
        event
      );
    },
    []
  );

  // Reset round state when the category changes so prompt identity and late
  // playback callbacks from the previous category cannot bleed into the next.
  useEffect(() => {
    setPairIndex(0);
    setActiveGroup(null);
    setFeedback(null);
    dispatchPracticePlayback({ kind: 'session-reset' });
    dispatchTrialScheduling({ kind: 'session-reset' });
    lastStartedContrastRef.current = null;
  }, [categoryIndex, dispatchPracticePlayback, dispatchTrialScheduling]);

  // Clamp pairIndex when visible list shrinks.
  const safePairIndex =
    visible.length > 0 ? Math.min(pairIndex, visible.length - 1) : 0;
  const selectedPair: Pair | undefined = visible[safePairIndex];

  const activeGroupPairs = useMemo(() => {
    if (!activeGroup) return [];
    return visible.filter((pair) => pair.group === activeGroup);
  }, [activeGroup, visible]);

  const contrastDetailPairs = useMemo(() => {
    const group = activeGroup ?? selectedPair?.group;
    if (!group) return [];
    return catObj.pairs.filter((pair) => pair.group === group);
  }, [activeGroup, catObj.pairs, selectedPair]);

  const activeGroupPairIdsKey = useMemo(
    () => activeGroupPairs.map(buildTrialPairId).join('|'),
    [activeGroupPairs]
  );

  useEffect(() => {
    if (isLoading || !selectedPair) return;
    if (!activeGroup || !visible.some((pair) => pair.group === activeGroup)) {
      setActiveGroup(selectedPair.group);
    }
  }, [activeGroup, isLoading, selectedPair, visible]);

  useEffect(() => {
    if (
      isLoading ||
      !isPracticeReady ||
      !selectedPair ||
      !activeGroup ||
      lastStartedContrastRef.current === activeGroup
    ) {
      return;
    }

    lastStartedContrastRef.current = activeGroup;
    practiceAnalytics.practiceStarted({
      contrast: activeGroup,
      // Analytics reports the practice tier, never level 7.
      masteryLevel: practiceTierOf(mastery[activeGroup]),
    });
  }, [activeGroup, isLoading, isPracticeReady, mastery, selectedPair]);

  useEffect(() => {
    dispatchTrialScheduling({
      kind: 'active-set-changed',
      activeGroupPairs,
    });
  }, [
    activeGroup,
    activeGroupPairs,
    activeGroupPairIdsKey,
    dispatchTrialScheduling,
  ]);

  // Keep a stable snapshot of items — only update when the picker is NOT being scrolled.
  const [stableVisible, setStableVisible] = useState<Pair[]>(visible);
  const scrollingRef = useRef(false);
  useEffect(() => {
    if (!scrollingRef.current && !isLoading) {
      setStableVisible(visible);
    }
  }, [visible, isLoading]);

  // A completed assessment replaces the evidence for this L1. Focus and Skip
  // never enter here. Keep attempt IDs monotonic so late terminals stay stale.
  const setPlacementLevels = useCallback(
    (levels: Record<string, number>) => {
      const group = activeGroup ?? selectedPair?.group;
      const remaining = { ...practiceStateRef.current };
      for (const name of new Set(catObj.pairs.map((pair) => pair.group))) {
        delete remaining[resolveProgressionKey(catObj.category, name)];
      }
      practiceStateRef.current = remaining;
      dispatchPracticePlayback({ kind: 'session-reset' });
      dispatchTrialScheduling({ kind: 'session-reset' });
      setFeedback(null);
      setPromotedLevel(null);
      scrollingRef.current = false;
      lastStartedContrastRef.current = null;
      setPairIndex(group ? selectPairIndexAfterPromotion({
        pairs: catObj.pairs,
        mastery: practiceTierMap(levels),
        group,
        promotedTier: practiceTierOf(levels[group]),
      }) : 0);
      return assignLevels(levels);
    },
    [activeGroup, assignLevels, catObj, dispatchPracticePlayback, dispatchTrialScheduling, selectedPair]
  );

  // Read at render: every answer updates the ref and then re-renders via
  // feedback state, so these reflect the latest answer.
  const selectedProgression = selectedPair
    ? getContrastProgression(
        practiceStateRef.current,
        resolveProgressionKey(catObj.category, selectedPair.group)
      )
    : null;
  const speedTier = selectedProgression?.speedTier ?? 0;
  const { play, audioModeReady, isSpeaking } = useAudio(
    selectedPair,
    SPEED_TABLE[speedTier],
    getNextVoice
  );

  const observePracticePlayback = useCallback(
    (attemptId: number, outcome: AudioPlaybackOutcome) => {
      dispatchPracticePlayback(playbackEventFromOutcome(attemptId, outcome));
    },
    [dispatchPracticePlayback]
  );

  const submitPracticePlayback = useCallback(
    async (attempt: PracticePlaybackAttempt) => {
      try {
        await play(attempt.prompt.playedIdx, (outcome) => {
          observePracticePlayback(attempt.attemptId, outcome);
        });
      } catch (error) {
        dispatchPracticePlayback({
          kind: 'playback-failed',
          attemptId: attempt.attemptId,
          reason: 'playback-error',
        });
        console.error('Audio playback error:', error);
        Alert.alert(
          translate(tKeys.audioError),
          translate(tKeys.audioPlaybackFailed)
        );
      }
    },
    [dispatchPracticePlayback, observePracticePlayback, play, translate]
  );

  useEffect(() => {
    const playback = playbackStateRef.current;
    if (
      playback.status !== 'loading' ||
      playback.submission !== 'awaiting-render'
    ) {
      return;
    }

    const requestedPairId = playback.attempt.prompt.pairId;
    const eligiblePairIds = visible.map(buildTrialPairId);
    const renderedPairId = selectedPair
      ? buildTrialPairId(selectedPair)
      : null;
    const renderState = classifyDeferredPromptRender({
      requestedPairId,
      renderedPairId,
      eligiblePairIds,
    });

    if (renderState === 'stale-mismatch') {
      dispatchPracticePlayback({
        kind: 'playback-failed',
        attemptId: playback.attempt.attemptId,
        reason: 'deferred-prompt-mismatch',
      });
      return;
    }

    if (renderState === 'transient-mismatch') {
      const requestedPairIndex = eligiblePairIds.indexOf(requestedPairId);
      if (requestedPairIndex !== pairIndex) {
        setPairIndex(requestedPairIndex);
      }
      return;
    }

    dispatchPracticePlayback({
      kind: 'playback-submitted',
      attemptId: playback.attempt.attemptId,
    });
    void submitPracticePlayback(playback.attempt);
  }, [
    dispatchPracticePlayback,
    pairIndex,
    selectedPair,
    submitPracticePlayback,
    visible,
  ]);

  const markScheduledPair = useCallback(
    (pair: Pair) => {
      const pairId = buildTrialPairId(pair);
      const groupPairs = visible.filter(
        (candidate) => candidate.group === pair.group
      );
      dispatchTrialScheduling({
        kind: 'trial-presented',
        pair,
        activeGroupPairs: groupPairs,
      });
      if (activeGroup !== pair.group) {
        setActiveGroup(pair.group);
      }
      return pairId;
    },
    [activeGroup, dispatchTrialScheduling, visible]
  );

  const findVisiblePairIndex = useCallback(
    (pair: Pair) => {
      const pairId = buildTrialPairId(pair);
      return visible.findIndex(
        (candidate) => buildTrialPairId(candidate) === pairId
      );
    },
    [visible]
  );

  const handlePlay = useCallback(async () => {
    const currentPlayback = playbackStateRef.current;
    if (isLoading || isPracticePlaybackActive(currentPlayback) || isSpeaking) return;

    timerRef.current?.poke();
    // Each round is another chance to save mastery a failed write left pending.
    void retryPendingSave();
    debugLog('🎯 handlePlay called, audioModeReady:', audioModeReady);
    if (!audioModeReady) {
      debugLog('❌ Audio not ready - showing error alert');
      Alert.alert(
        translate(tKeys.audioError),
        translate(tKeys.audioInitializing)
      );
      return;
    }
    triggerHaptic('light');

    const retryingUnavailablePrompt =
      currentPlayback.status === 'failed' &&
      currentPlayback.reason === 'deferred-prompt-mismatch';
    const currentPrompt =
      currentPlayback.status === 'idle' ||
      retryingUnavailablePrompt ||
      !selectedPair ||
      buildTrialPairId(selectedPair) !== currentPlayback.attempt.prompt.pairId
        ? null
        : currentPlayback.attempt.prompt;
    const playback = choosePlaybackForRound({
      playedIdx: currentPrompt?.playedIdx ?? null,
      feedback,
      randomValue: Math.random(),
    });
    let promptPair = selectedPair;
    let promptStartedAtMs = currentPrompt?.startedAtMs ?? Date.now();
    let submission: 'awaiting-render' | 'submitted' = 'submitted';

    if (playback.startsNewRound) {
      setFeedback(null);
      setPromotedLevel(null);
      promptStartedAtMs = Date.now();

      const group = activeGroup ?? selectedPair?.group ?? null;
      const nextPair = planNextTrial({
        state: trialSchedulingRef.current,
        eligiblePairs: visible,
        activeGroup: group,
        selectedPair,
        random: Math.random,
      });
      dispatchTrialScheduling({ kind: 'round-started' });

      if (nextPair) {
        promptPair = nextPair;
        markScheduledPair(nextPair);
        practiceAnalytics.pairPresented({
          pair: nextPair,
          category: catObj.category,
        });
        const nextPairIndex = findVisiblePairIndex(nextPair);
        if (nextPairIndex !== -1 && nextPairIndex !== safePairIndex) {
          setPairIndex(nextPairIndex);
          submission = 'awaiting-render';
        }
      }
    }

    if (!promptPair) return;
    const attempt: PracticePlaybackAttempt = {
      attemptId: ++nextPlaybackAttemptIdRef.current,
      prompt: {
        pairId: buildTrialPairId(promptPair),
        playedIdx: playback.playedIdx,
        startedAtMs: promptStartedAtMs,
      },
    };
    dispatchPracticePlayback({
      kind: 'playback-requested',
      attempt,
      submission,
    });

    if (submission === 'submitted') {
      await submitPracticePlayback(attempt);
    }
  }, [
    activeGroup,
    audioModeReady,
    catObj.category,
    debugLog,
    dispatchTrialScheduling,
    dispatchPracticePlayback,
    feedback,
    findVisiblePairIndex,
    markScheduledPair,
    isLoading,
    isSpeaking,
    retryPendingSave,
    safePairIndex,
    selectedPair,
    submitPracticePlayback,
    translate,
    triggerHaptic,
    visible,
  ]);

  /** Play a specific word from the rendered pair after feedback compare. */
  const handleCompareWord = useCallback(
    async (idx: 0 | 1) => {
      if (!audioModeReady) return;
      timerRef.current?.poke();
      try {
        await play(idx);
      } catch (error) {
        console.error('Compare playback error:', error);
      }
    },
    [play, audioModeReady]
  );

  const handleAnswer = useCallback(
    (idx: 0 | 1) => {
      const playback = playbackStateRef.current;
      if (
        playback.status !== 'awaiting-answer' ||
        !selectedPair ||
        buildTrialPairId(selectedPair) !== playback.attempt.prompt.pairId
      ) {
        return;
      }
      const { playedIdx, startedAtMs } = playback.attempt.prompt;
      timerRef.current?.poke();
      const group = selectedPair.group;
      // Practice state is keyed by contrast identity, not by the group string:
      // group names are reused across languages, and one mounted session can
      // cross a category change without resetting its transient state.
      const progressionKey = resolveProgressionKey(catObj.category, group);
      const contrastPracticeState = getContrastProgression(
        practiceStateRef.current,
        progressionKey
      );
      const curSpeed = contrastPracticeState.speedTier;
      const longStreak = contrastPracticeState.longStreak;
      const fastStreak = contrastPracticeState.fastStreak;

      const result = applyPracticeAnswer({
        selectedPair,
        category: catObj.category,
        answerIdx: idx,
        playedIdx,
        startTime: startedAtMs,
        nowMs: Date.now(),
        currentSpeed: curSpeed,
        fastStreak,
        longStreak,
        currentMasteryTier: practiceTierOf(mastery[group]),
        finalTierCompleted: isMasteredLevel(mastery[group]),
      });
      if (!result) return;

      dispatchPracticePlayback({
        kind: 'answer-accepted',
        attemptId: playback.attempt.attemptId,
      });
      setFeedback(result.feedback);
      recordAttempt(result.pairId, result.correct, result.durationMin);
      practiceAnalytics.answerSubmitted({
        pair: selectedPair,
        category: catObj.category,
        correct: result.correct,
        responseTimeMs: result.responseTimeMs,
      });
      if (!result.correct) {
        practiceAnalytics.comparisonOpened({
          pair: selectedPair,
          category: catObj.category,
          chosenIndex: idx,
          correctIndex: playedIdx,
          responseTimeMs: result.responseTimeMs,
        });
      }
      dispatchTrialScheduling({
        kind: 'answer-recorded',
        answeredPairId: buildTrialPairId(selectedPair),
        wasCorrect: result.correct,
      });

      practiceStateRef.current = applyProgressionAnswer(
        practiceStateRef.current,
        progressionKey,
        result
      );

      if (__DEV__) {
        const isFast = result.responseTimeMs < FAST_THRESHOLD_MS;
        console.log(
          `📊 ${group} | ${result.correct ? '✓' : '✗'} | rt=${result.responseTimeMs}ms (${isFast ? 'fast' : 'slow'})` +
            ` | speed=${curSpeed} | fastStreak=${result.nextFastStreak}/${FAST_STREAK_NEEDED}` +
            ` | longStreak=${result.nextLongStreak}/${LONG_STREAK_NEEDED}`
        );
      }

      if (
        !result.promoteSpeed &&
        !result.promoteMastery &&
        !result.completesFinalTier
      ) {
        // Wrong answers reset streaks (above) but do NOT demote speed.
        return;
      }

      // ── Promote speed or mastery ──
      if (result.promoteSpeed) {
        if (__DEV__) {
          console.log(
            `⬆ Speed ${group}: ${curSpeed} → ${result.nextSpeed}`
          );
        }
      } else {
        // A tier promotion or the first final-tier completion advances the
        // stored level by one; completion (6 → 7) keeps practice tier 6.
        promote(group);
        setPromotedLevel(nextMasteryLevel(mastery[group]));
        if (result.resetPairIndex) {
          // Stay on the promoted contrast: its example, heading, level,
          // details and scheduler target must all describe the same contrast.
          setPairIndex(
            selectPairIndexAfterPromotion({
              pairs: catObj.pairs,
              mastery: practiceTierMap(mastery),
              group,
              promotedTier:
                result.promotedTier ?? practiceTierOf(mastery[group]),
            })
          );
          setFeedback(null);
          dispatchPracticePlayback({ kind: 'session-reset' });
        }
        if (__DEV__) {
          console.log(
            `🎓 Mastery up for ${group}! Speed reset to 0 → level ${nextMasteryLevel(mastery[group])}`
          );
        }
      }

      forceRender((value) => value + 1);
    },
    [
      selectedPair,
      dispatchPracticePlayback,
      dispatchTrialScheduling,
      promote,
      mastery,
      recordAttempt,
      catObj.category,
      catObj.pairs,
    ]
  );

  const selectPairManually = useCallback(
    (nextPair: Pair, index: number) => {
      timerRef.current?.poke();
      const groupChanged = nextPair.group !== activeGroup;
      setActiveGroup(nextPair.group);
      dispatchTrialScheduling({ kind: 'manual-selection', groupChanged });
      setPairIndex(index);
      setFeedback(null);
      dispatchPracticePlayback({ kind: 'session-reset' });
      practiceAnalytics.pairSelected({
        pair: nextPair,
        category: catObj.category,
      });
    },
    [
      activeGroup,
      catObj.category,
      dispatchPracticePlayback,
      dispatchTrialScheduling,
    ]
  );

  const handlePairChange = useCallback(
    (index: number) => {
      const nextPair = stableVisible[index] ?? visible[index];
      if (!nextPair) return;
      selectPairManually(nextPair, index);
    },
    [selectPairManually, stableVisible, visible]
  );

  const handleContrastDetailPairSelect = useCallback(
    (pair: Pair) => {
      const nextIndex = visible.findIndex(
        (candidate) => buildTrialPairId(candidate) === buildTrialPairId(pair)
      );
      if (nextIndex === -1) return false;
      selectPairManually(pair, nextIndex);
      return true;
    },
    [selectPairManually, visible]
  );

  /** Tell us when the user starts / stops scrolling the picker. */
  const handlePickerScrollStart = useCallback(() => {
    scrollingRef.current = true;
  }, []);
  const handlePickerScrollEnd = useCallback(() => {
    scrollingRef.current = false;
    // Flush any pending visible update.
    setStableVisible(visible);
  }, [visible]);

  const playbackState = playbackStateRef.current;
  const matchesPrompt =
    playbackState.status !== 'idle' &&
    !!selectedPair &&
    buildTrialPairId(selectedPair) === playbackState.attempt.prompt.pairId;
  const playedIdx = matchesPrompt ? playbackState.attempt.prompt.playedIdx : null;
  const canAnswer = matchesPrompt && canAnswerPracticePrompt(playbackState);
  const isPromptPlaybackActive = isPracticePlaybackActive(playbackState);

  return {
    activeGroupPairs,
    audioModeReady,
    canAnswer,
    contrastDetailPairs,
    feedback: matchesPrompt ? feedback : null,
    handleAnswer,
    handleCompareWord,
    handleContrastDetailPairSelect,
    handlePairChange,
    handlePickerScrollEnd,
    handlePickerScrollStart,
    handlePlay,
    isLoading,
    isPromptPlaybackActive,
    isSpeaking,
    mastery,
    nextLevelProgress: selectedProgression
      ? progressTowardNextTier(selectedProgression)
      : 0,
    playedIdx,
    playbackFailureReason:
      playbackState.status === 'failed' ? playbackState.reason : null,
    playbackStatus: playbackState.status,
    // 'blocked': saved progress cannot be read and needs the recovery flow.
    // 'failing': a save was rejected and is being retried. null otherwise —
    // including the moment an ordinary write is in flight.
    progressSaveProblem: (masteryBlocked || historyBlocked
      ? 'blocked'
      : masteryNeedsAttention || historyNeedsAttention
        ? 'failing'
        : null) as 'blocked' | 'failing' | null,
    recoverProgress,
    promotedLevel,
    safePairIndex,
    selectedPair,
    setPlacementLevels,
    stableVisible,
    timerRef,
  };
}
