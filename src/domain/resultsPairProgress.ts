import { pairRegistry } from '@/src/domain/compatibility/pairRegistry';
import { pruneAttemptHistory, validPairAttempts, type PairStats } from '@/src/storage/progressStorage';

/** Read-only view keyed like the current inventory. Only exact pair aliases qualify. */
export function resultsPairProgress(progress: Record<string, PairStats>) {
  const rows: Record<string, PairStats> = {};
  for (const [key, stats] of Object.entries(progress)) {
    const pairId = pairRegistry.resolvePairId(key);
    const id = pairId && pairRegistry.getById(pairId)?.currentKey;
    if (!id) continue;
    const existing = rows[id];
    if (!existing) {
      rows[id] = stats;
      continue;
    }
    // Both labels have history. Preserve distinct attempts even if values match.
    const attempts = validPairAttempts([...existing.attempts, ...stats.attempts]);
    attempts.sort((a, b) => a.timestamp - b.timestamp);
    rows[id] = { attempts: pruneAttemptHistory(attempts) };
  }
  return rows;
}
