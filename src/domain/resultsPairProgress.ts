import { historicalIdentityMapping } from '@/src/domain/compatibility/historicalIdentityMapping';
import { pruneAttemptHistory, validPairAttempts, type PairStats } from '@/src/storage/progressStorage';
import { buildPairId } from '@/utils/idHelpers';

/** Read-only view keyed like the current inventory. Only exact pair aliases qualify. */
export function resultsPairProgress(progress: Record<string, PairStats>) {
  const rows: Record<string, PairStats> = {};
  for (const [key, stats] of Object.entries(progress)) {
    const reference = historicalIdentityMapping.resolvePairProgressKey(key)?.pairReference;
    if (!reference) continue;
    const id = buildPairId(reference.pair, reference.currentCategoryLabel);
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
