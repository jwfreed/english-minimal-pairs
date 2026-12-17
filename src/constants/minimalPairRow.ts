import { definePairId } from '@/src/domain/identity';
import type { Difficulty, Pair, Position } from './minimalPairs';

// IDs are allocated once. Keep the literal with its example through edits and reordering.
export type Row = [
  pairId: string, word1: string, word2: string, difficulty: Difficulty,
  ipa1: string, ipa2: string, group: string, position: Position,
];

export function make(
  [id, word1, word2, difficulty, ipa1, ipa2, group, position]: Row,
  contrastPhoneme1: string,
  contrastPhoneme2: string
): Pair {
  return {
    pairId: definePairId(id),
    word1,
    word2,
    ipa1,
    ipa2,
    difficulty,
    group,
    position,
    contrastPhoneme1,
    contrastPhoneme2,
  };
}
