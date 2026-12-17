import React, { useMemo, useState } from 'react';
import { View, Text, LayoutChangeEvent } from 'react-native';
import { LineChart } from 'react-native-chart-kit';
import { useThemeColor } from '@/src/hooks/useThemeColor';
import { useLanguage } from '@/src/context/LanguageContext';
import { tKeys } from '@/src/constants/translationKeys';
import { font } from '@/src/constants/typography';

interface PracticeData {
  accuracy: number;
  timestamp: number;
}

interface Props {
  practiceData: PracticeData[];
}

export default function AccuracyTimeChart({ practiceData }: Props) {
  const { translate } = useLanguage();
  const [chartWidth, setChartWidth] = useState(0);

  const text = useThemeColor({}, 'text');
  const primaryText = useThemeColor({}, 'primaryText');
  const surface = useThemeColor({}, 'surface');
  const hairline = useThemeColor({}, 'hairline');

  const chartData = useMemo(
    () => ({
      labels: practiceData.map((_, index) =>
        index === 0 || index === Math.floor(practiceData.length / 2) || index === practiceData.length - 1
          ? String(index + 1)
          : ''
      ),
      datasets: [
        {
          data: practiceData.map(point => point.accuracy * 100),
          strokeWidth: 2,
          color: () => primaryText,
        },
      ],
    }),
    [practiceData, primaryText]
  );

  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel={translate(tKeys.accuracyTrend)}
      accessibilityValue={{
        text: chartData.labels
          .map((label, index) => label && `${label}: ${Math.round(chartData.datasets[0].data[index])}%`)
          .filter(Boolean)
          .join(', '),
      }}
      onLayout={(event: LayoutChangeEvent) => setChartWidth(event.nativeEvent.layout.width)}
    >
      <Text
        style={{
          ...font('600'),
          fontSize: 14,
          marginTop: 14,
          marginBottom: 4,
          color: text,
        }}
      >
        {translate(tKeys.accuracyTrend)}
      </Text>
      {chartWidth > 0 && (
        <LineChart
          data={chartData}
          width={chartWidth}
          height={132}
          chartConfig={{
            backgroundGradientFrom: surface,
            backgroundGradientTo: surface,
            color: () => primaryText,
            labelColor: () => text,
            propsForVerticalLabels: { textAnchor: 'end' },
            propsForBackgroundLines: { stroke: hairline },
            decimalPlaces: 0,
          }}
          yAxisSuffix="%"
          withDots={false}
          withShadow={false}
          withInnerLines={true}
          withOuterLines={false}
          withVerticalLines={false}
          fromZero
          xLabelsOffset={-8}
          yLabelsOffset={10}
          fromNumber={100}
          segments={2}
          style={{ marginVertical: 8, paddingTop: 12, borderRadius: 8 }}
        />
      )}
    </View>
  );
}
