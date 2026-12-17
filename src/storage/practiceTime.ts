import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  SESSION_TIMER_CUMULATIVE_STORAGE_KEY,
  SESSION_TIMER_STORAGE_KEY,
  parseStoredCumulativeTimerSeconds,
  parseStoredSessionTimerSeconds,
  serializeCumulativeTimerSeconds,
  serializeSessionTimerSeconds,
} from '@/src/domain/sessionTimerPersistence';
import {
  PAIR_PROGRESS_STORAGE_KEY,
  estimateActivePracticeTime,
  inspectStoredProgress,
} from './progressStorage';

const ESTIMATED_KEY = '@sessionTimerCumulativeEstimated';
// A delayed first read (or retry) can see answers already timed in this process.
const startedAt = Date.now();

async function cumulativeBase(raw: string | null) {
  if (raw !== null) {
    const seconds = parseStoredCumulativeTimerSeconds(raw, -1);
    if (!Number.isSafeInteger(seconds) || seconds < 0) throw new Error('Invalid practice time');
    // Older builds could start counting after the learner had already practiced.
    const estimated = await AsyncStorage.getItem(ESTIMATED_KEY) !== '0';
    return { seconds, estimated };
  }

  const history = await AsyncStorage.getItem(PAIR_PROGRESS_STORAGE_KEY);
  const { progress, intact } = inspectStoredProgress(history);
  if (!intact || history === '') throw new Error('Unreadable practice history');
  let milliseconds = 0;
  let estimated = false;
  for (const { attempts } of Object.values(progress)) {
    const prior = attempts.filter(attempt => attempt?.timestamp < startedAt);
    // Even zero-duration or unreadable attempts are evidence of earlier practice.
    if (prior.length || attempts.some(attempt => !Number.isFinite(attempt?.timestamp))) {
      estimated = true;
    }
    milliseconds += estimateActivePracticeTime(prior);
  }
  const seconds = milliseconds > 0 ? Math.max(1, Math.round(milliseconds / 1000)) : 0;
  if (!Number.isSafeInteger(seconds)) throw new Error('Invalid practice history duration');
  // Mark the estimate first so even a lost write acknowledgement cannot
  // turn an estimated baseline into an apparently exact total on restart.
  if (estimated) await AsyncStorage.setItem(ESTIMATED_KEY, '1');
  return { seconds, estimated };
}

interface TimerSnapshot {
  seconds: number | undefined;
  estimated: boolean;
  failed: boolean;
}

// Each counter has its own serialized absolute target. A slow or failed read
// of one key must never block the other or authorize overwriting an unknown base.
function timerCounter(key: string) {
  let queue = Promise.resolve();
  let day = '';
  let acknowledged: number | undefined;
  let total = 0;
  let estimated = false;
  let snapshot: TimerSnapshot = { seconds: undefined, estimated, failed: false };
  const listeners = new Set<() => void>();

  function publish(failed: boolean) {
    const seconds = acknowledged === undefined ? undefined : total;
    if (snapshot.seconds === seconds && snapshot.estimated === estimated && snapshot.failed === failed) return;
    snapshot = { seconds, estimated, failed };
    listeners.forEach(listener => listener());
  }

  function sync(forDay: string, delta = 0) {
    if (day !== forDay) {
      day = forDay;
      acknowledged = undefined;
      total = 0;
    }
    total += delta;
    publish(snapshot.failed);
    queue = queue.then(async () => {
      if (day !== forDay) return;
      if (acknowledged === undefined) {
        const raw = await AsyncStorage.getItem(key);
        if (day !== forDay) return;
        if (forDay) {
          acknowledged = parseStoredSessionTimerSeconds(raw, forDay);
          total += acknowledged;
        } else {
          const base = await cumulativeBase(raw);
          estimated = base.estimated;
          total += base.seconds;
          acknowledged = raw === null ? 0 : base.seconds;
        }
        publish(false);
      }
      if (total === acknowledged) return;
      if (!Number.isSafeInteger(total)) throw new Error('Invalid timer total');
      const target = total;
      await AsyncStorage.setItem(
        key,
        forDay
          ? serializeSessionTimerSeconds(forDay, target)
          : serializeCumulativeTimerSeconds(target)
      );
      // Mark a clean start only after its first total lands. An interrupted
      // write leaves an unmarked total, which is conservatively estimated.
      if (!forDay && !estimated && acknowledged === 0) {
        await AsyncStorage.setItem(ESTIMATED_KEY, '0');
      }
      if (day === forDay) {
        acknowledged = target;
        publish(false);
      }
    }).catch(() => {
      if (day === forDay) publish(true);
    });
    return queue;
  }

  return {
    sync,
    seconds: (forDay: string) => day === forDay ? total : 0,
    snapshot: () => snapshot,
    subscribe(listener: () => void) {
      listeners.add(listener);
      return () => { listeners.delete(listener); };
    },
  };
}

export const daily = timerCounter(SESSION_TIMER_STORAGE_KEY);
export const cumulative = timerCounter(SESSION_TIMER_CUMULATIVE_STORAGE_KEY);
