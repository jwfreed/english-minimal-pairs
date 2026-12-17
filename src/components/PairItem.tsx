import React, { useMemo } from 'react';
import { View, Text } from 'react-native';
import AccuracyTimeChart from './AccuracyTimeChart';
import {
  getAccuracyAndTimeOverTime,
  estimateActivePracticeTime,
  PairStats,
} from '@/src/storage/progressStorage';
import { tKeys, TranslationKey } from '@/src/constants/translationKeys';
import { formatTranslation } from '@/utils/formatTranslation';

// Maximum minutes to display in the progress bar
const MAX_PRACTICE_MIN = 60;

interface FlattenedPair {
  id: string;
  word1: string;
  word2: string;
  category: string;
  group?: string;
}

interface Props {
  item: FlattenedPair;
  stats: PairStats;
  translate: (key: TranslationKey) => string;
  themeColors: Record<string, string>;
  styles: any;
}

const PairItem: React.FC<Props> = React.memo(
  ({ item, stats, translate, themeColors, styles }) => {
    const trendData = useMemo(() => getAccuracyAndTimeOverTime(stats.attempts), [stats.attempts]);
    const recent = trendData[trendData.length - 1];
    const displayPracticeMin = useMemo(
      () => Math.min(estimateActivePracticeTime(stats.attempts) / 60000, MAX_PRACTICE_MIN),
      [stats.attempts]
    );
    const percentFilled = displayPracticeMin / MAX_PRACTICE_MIN;

    return (
      <View style={styles.pairItemContainer}>
        <View style={styles.pairItemHeadingRow}>
          <Text style={styles.pairItemTitle}>{`${item.word1} · ${item.word2}`}</Text>
          {recent && (
            <Text style={[styles.pairItemAccuracy, { color: themeColors.primaryText }]}>
              {Math.round(recent.accuracy * 100)}%
            </Text>
          )}
        </View>

        {!recent ? (
          <View style={styles.unpracticedRow}>
            <Text style={styles.unpracticedText}>{translate(tKeys.notPracticedYet)}</Text>
            <Text style={styles.unpracticedText}>—</Text>
          </View>
        ) : (
          <>
            <Text style={styles.pairItemStatsText}>
              {formatTranslation(translate(tKeys.recentCorrectCount), {
                correct: recent.correct,
                total: recent.total,
              })}
            </Text>
            {trendData.length >= 5 && <AccuracyTimeChart practiceData={trendData} />}
            <View style={styles.pairTimeRow}>
              <View style={styles.progressBarOuter}>
                <View
                  style={[
                    styles.progressBarInner,
                    {
                      width: `${percentFilled * 100}%`,
                      backgroundColor:
                        percentFilled >= 1 ? themeColors.success : themeColors.primaryText,
                    },
                  ]}
                />
              </View>
              <Text style={styles.timePracticedText}>
                {`${displayPracticeMin.toFixed(1)} / ${MAX_PRACTICE_MIN} ${translate(tKeys.min)}`}
              </Text>
            </View>
          </>
        )}
      </View>
    );
  }
);

PairItem.displayName = 'PairItem';

export default PairItem;
