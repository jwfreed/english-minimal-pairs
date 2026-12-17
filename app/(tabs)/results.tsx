// app/(tabs)/results.tsx
import React, { useMemo, useCallback, useEffect, useSyncExternalStore } from 'react';
import { View, Text, StyleSheet, useWindowDimensions } from 'react-native';
import { FlashList } from '@shopify/flash-list';
import { useNavigation } from 'expo-router';
import { minimalPairs } from '@/src/constants/minimalPairs';
import { usePairProgress } from '@/src/context/PairProgressContext';
import { useAllThemeColors } from '@/src/context/theme';
import { getCardShadowStyles, type ThemeColors } from '@/src/constants/styles';
import { useAppStyles } from '@/src/hooks/useAppStyles';
import { font } from '@/src/constants/typography';
import { useLanguage } from '@/src/context/LanguageContext';
import { useCategory } from '@/src/context/CategoryContext';
import { tKeys } from '@/src/constants/translationKeys';
import PairItem from '@/src/components/PairItem';
import LevelIndicator from '@/src/components/LevelIndicator';
import { buildPairId } from '@/utils/idHelpers';
import { resultsPairProgress } from '@/src/domain/resultsPairProgress';
import { validPairAttempts } from '@/src/storage/progressStorage';
import { useContrastPairs } from '@/src/hooks/useContrastPairs';
import { cumulative } from '@/src/storage/practiceTime';
import { formatPracticeTime } from '@/utils/formatPracticeTime';
import { buildMasterySummary } from '@/src/domain/contrast/masterySummary';

type ContrastHeader = {
  type: 'header';
  group: string;
  phoneme1: string;
  phoneme2: string;
};
type PairRow = {
  type: 'pair';
  id: string;
  word1: string;
  word2: string;
  category: string;
  group: string;
  colIndex: number;
};
type ListItem = ContrastHeader | PairRow;

export default function ResultsScreen() {
  const history = usePairProgress();
  const { progress } = history;
  const pairRows = useMemo(() => resultsPairProgress(progress), [progress]);
  const { translate, learnerLanguageStatus } = useLanguage();
  const { categoryIndex, isCategoryResolved } = useCategory();
  const themeColors = useAllThemeColors();
  const styles = useAppStyles();
  const resultsStyles = useMemo(() => createResultsStyles(themeColors), [themeColors]);
  const { width } = useWindowDimensions();
  const isTablet = width > 700;

  const numColumns = isTablet ? 2 : 1;
  const gap = 16;

  const practiceTime = useSyncExternalStore(cumulative.subscribe, cumulative.snapshot);

  const categories = useMemo(() => minimalPairs.map((cat) => cat.category), []);
  // Until the learner's L1 is explicitly resolved, the category index is a
  // placeholder and must not be read as their inventory.
  const selectedCategoryName = isCategoryResolved
    ? categories[categoryIndex]
    : undefined;
  const catObj = useMemo(
    () => minimalPairs.find((cat) => cat.category === selectedCategoryName),
    [selectedCategoryName]
  );

  // Get mastery data for the current category
  const contrast = useContrastPairs(catObj?.pairs ?? [], catObj?.category ?? '');
  const { mastery, refresh: refreshMastery } = contrast;
  const historyBlocked = history.persistence === 'blocked';
  const masteryBlocked = contrast.persistence === 'blocked';
  const blocked = historyBlocked || masteryBlocked;
  const saveFailed = history.saveNeedsAttention || contrast.saveNeedsAttention ||
    (practiceTime.failed && practiceTime.seconds !== undefined);

  // Compute mastery summary stats
  const masterySummary = useMemo(
    () => buildMasterySummary({ pairs: catObj?.pairs ?? [], mastery }),
    [catObj, mastery]
  );

  // Refresh mastery from AsyncStorage whenever this tab gains focus,
  // so it stays in sync with promotions made on the practice screen.
  const navigation = useNavigation();
  useEffect(() => {
    void cumulative.sync('');
    const unsubscribe = navigation.addListener('focus', () => {
      void cumulative.sync('');
      refreshMastery();
    });
    return unsubscribe;
  }, [navigation, refreshMastery]);

  const listData = useMemo((): ListItem[] => {
    if (!catObj || catObj.pairs.length === 0) return [];

    const groupOrder: string[] = [];
    const groupedPairs: Record<string, typeof catObj.pairs> = {};

    for (const pairObj of catObj.pairs) {
      if (!groupedPairs[pairObj.group]) {
        groupOrder.push(pairObj.group);
        groupedPairs[pairObj.group] = [];
      }
      groupedPairs[pairObj.group].push(pairObj);
    }

    const items: ListItem[] = [];
    for (const group of groupOrder) {
      const sorted = [...groupedPairs[group]].sort((a, b) => a.difficulty - b.difficulty);
      const rep = sorted[0];
      items.push({ type: 'header', group, phoneme1: rep.contrastPhoneme1, phoneme2: rep.contrastPhoneme2 });
      sorted.forEach((pairObj, i) => {
        items.push({
          type: 'pair',
          id: buildPairId(pairObj, catObj.category),
          word1: pairObj.word1,
          word2: pairObj.word2,
          category: catObj.category,
          group,
          colIndex: i % numColumns,
        });
      });
    }
    // A missing row in an unreadable history is not evidence of zero practice.
    if (historyBlocked) {
      return items.filter(item => item.type === 'pair' &&
        validPairAttempts(pairRows[item.id]?.attempts).length > 0);
    }
    return items;
  }, [catObj, numColumns, historyBlocked, pairRows]);

  const renderItem = useCallback(
    ({ item }: { item: ListItem }) => {
      if (item.type === 'header') {
        return (
          <View style={resultsStyles.pairSectionHeader}>
            <View>
              <Text style={resultsStyles.pairSectionTitle}>
                {`/${item.phoneme1}/ – /${item.phoneme2}/`}
              </Text>
            </View>
            {!masteryBlocked && (
              <LevelIndicator masteryLevel={mastery[item.group] ?? 1} compact showCompletedTiers />
            )}
          </View>
        );
      }

      const stats = pairRows[item.id] || { attempts: [] };
      const itemStyle: object = numColumns > 1
        ? { flex: 1, marginRight: item.colIndex === 0 ? gap / 2 : 0, marginLeft: item.colIndex !== 0 ? gap / 2 : 0 }
        : {};

      return (
        <View style={itemStyle}>
          <PairItem
            item={item}
            stats={stats}
            translate={translate}
            themeColors={themeColors}
            styles={styles}
          />
        </View>
      );
    },
    [pairRows, mastery, masteryBlocked, translate, themeColors, styles, resultsStyles, numColumns, gap],
  );

  if (!isCategoryResolved) {
    return (
      <View
        style={[styles.container, { backgroundColor: themeColors.background }]}
      >
        {learnerLanguageStatus === 'unresolved' ? (
          <>
            <Text style={[styles.title, { color: themeColors.text }]}>
              {translate(tKeys.chooseLearnerLanguage)}
            </Text>
            <Text style={[styles.sectionSubtitle, { color: themeColors.textSecondary }]}>
              {translate(tKeys.learnerLanguageHint)}
            </Text>
          </>
        ) : (
          <Text style={{ color: themeColors.textSecondary }}>
            {translate(tKeys.loading)}
          </Text>
        )}
      </View>
    );
  }

  if (history.isLoading || contrast.isLoading) {
    return (
      <View style={[styles.container, { backgroundColor: themeColors.background }]}>
        <Text style={styles.sectionSubtitle}>{translate(tKeys.loading)}</Text>
      </View>
    );
  }

  if (!catObj || catObj.pairs.length === 0) {
    return (
      <View
        style={[styles.container, { backgroundColor: themeColors.background }]}
      >
        <Text style={[styles.title, { color: themeColors.text }]}>
          {`${translate(tKeys.noPairsFound)} ${selectedCategoryName}`}
        </Text>
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: themeColors.background }}>
      <View style={{ width: '100%', maxWidth: isTablet ? 800 : 600, alignSelf: 'center', flex: 1 }}>
        <View style={resultsStyles.header}>
          <Text accessibilityRole="header" style={resultsStyles.screenTitle}>
            {translate(tKeys.results)}
          </Text>
          <View accessible style={{ flexShrink: 1, marginStart: 12 }}>
            {practiceTime.seconds === undefined ? (
              <Text style={resultsStyles.practicedLabel}>
                {translate(practiceTime.failed ? tKeys.timeUnavailable : tKeys.loading)}
              </Text>
            ) : (
              <>
                <Text style={resultsStyles.practicedLabel}>
                  {translate(practiceTime.estimated ? tKeys.estimatedPractice : tKeys.allTimePractice)}
                </Text>
                <Text style={[resultsStyles.practicedLabel, resultsStyles.practicedValue]}>
                  {formatPracticeTime(practiceTime.seconds, translate)}
                </Text>
              </>
            )}
          </View>
        </View>

        {(blocked || saveFailed) && (
          <Text accessibilityRole="alert" style={[styles.sectionSubtitle, { color: themeColors.error }]}>
            {translate(blocked ? tKeys.progressBlocked : tKeys.progressNotSaved)}
          </Text>
        )}

        {!masteryBlocked && (
          <View style={resultsStyles.statsRow}>
            <View style={resultsStyles.statCard}>
              <Text style={resultsStyles.statValue}>
                {masterySummary.masteredGroups}
                <Text style={resultsStyles.statDenominator}> / {masterySummary.totalGroups}</Text>
              </Text>
              <Text style={resultsStyles.statLabel}>
                {translate(tKeys.pairsMastered)}
              </Text>
            </View>
            <View style={resultsStyles.statCard}>
              <Text style={resultsStyles.statValue}>
                {masterySummary.completedLevels}
                <Text style={resultsStyles.statDenominator}> / {masterySummary.totalLevels}</Text>
              </Text>
              <Text style={resultsStyles.statLabel}>
                {translate(tKeys.levelsCompleted)}
              </Text>
            </View>
          </View>
        )}

        {listData.length > 0 && (
          <View style={{ flex: 1, paddingHorizontal: 16 }}>
            <FlashList
              data={listData}
              extraData={[progress, mastery, numColumns]}
              keyExtractor={(item) => item.type === 'header' ? `header-${item.group}` : item.id}
              renderItem={renderItem}
              numColumns={numColumns}
              key={numColumns.toString()} // Force re-render when columns change
              contentContainerStyle={{ paddingBottom: 20 }}
              overrideItemLayout={(layout, item) => { if (item.type === 'header') { layout.span = numColumns; } }}
            />
          </View>
        )}
      </View>
    </View>
  );
}

const createResultsStyles = (colors: ThemeColors) =>
  StyleSheet.create({
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginTop: 16,
      marginBottom: 16,
      paddingHorizontal: 16,
    },
    screenTitle: {
      ...font('800'),
      fontSize: 22,
      letterSpacing: -0.4,
      color: colors.text,
    },
    practicedLabel: {
      textAlign: 'right',
      ...font('600'),
      fontSize: 12,
      color: colors.textSecondary,
      fontVariant: ['tabular-nums'],
    },
    practicedValue: {
      color: colors.primaryText,
    },
    statsRow: {
      flexDirection: 'row',
      gap: 12,
      marginBottom: 12,
      paddingHorizontal: 16,
    },
    statCard: {
      flex: 1,
      minHeight: 94,
      justifyContent: 'center',
      padding: 16,
      borderRadius: 18,
      backgroundColor: colors.surface,
      ...getCardShadowStyles(colors),
    },
    statValue: {
      ...font('800'),
      fontSize: 26,
      color: colors.primaryText,
      fontVariant: ['tabular-nums'],
    },
    statDenominator: {
      ...font('700'),
      fontSize: 15,
      color: colors.textSecondary,
    },
    statLabel: {
      marginTop: 4,
      ...font('600'),
      fontSize: 12,
      color: colors.textSecondary,
    },
    pairSectionHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginTop: 10,
      marginBottom: 8,
      paddingHorizontal: 2,
    },
    pairSectionTitle: {
      ...font('700'),
      fontSize: 15,
      color: colors.text,
    },
  });
