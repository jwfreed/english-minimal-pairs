// D1: a Results pair card renders from well-formed attempts only, so a
// malformed stored entry can neither crash Results nor distort its numbers.
// Real React render of the real PairItem.
const assert = require('assert');
const path = require('path');
const React = require('react');
// Installed through expo-module-scripts (jest-expo / @testing-library/react-native).
const TestRenderer = require('react-test-renderer');
const { loadTsModule } = require('./load-ts-module');

const ROOT = path.join(__dirname, '..');

// run-tests.js shares one process across suites; these are restored below.
const previousGlobals = {
  IS_REACT_ACT_ENVIRONMENT: globalThis.IS_REACT_ACT_ENVIRONMENT,
  IS_REACT_NATIVE_TEST_ENVIRONMENT: globalThis.IS_REACT_NATIVE_TEST_ENVIRONMENT,
};
globalThis.IS_REACT_ACT_ENVIRONMENT = true;
globalThis.IS_REACT_NATIVE_TEST_ENVIRONMENT = true;

const { englishTranslations } = loadTsModule(path.join(ROOT, 'src/constants/alternateLanguages.ts'));
const translate = key => englishTranslations[key];

const { default: PairItem } = loadTsModule(
  path.join(ROOT, 'src', 'components', 'PairItem.tsx'),
  new Map(),
  {
    'react-native': { View: 'View', Text: 'Text' },
    'react-native-chart-kit': { LineChart: 'LineChart' },
    '@/src/context/LanguageContext': { useLanguage: () => ({ translate }) },
    '@/src/hooks/useThemeColor': { useThemeColor: (_, key) => key },
    '@/src/constants/typography': { font: () => ({}) },
    '@react-native-async-storage/async-storage': {},
  }
);

function render(attempts) {
  let root;
  TestRenderer.act(() => {
    root = TestRenderer.create(
      React.createElement(PairItem, {
        item: { id: 'p', word1: 'rock', word2: 'lock', category: '日本語', group: 'rL' },
        stats: { attempts },
        translate,
        themeColors: { primaryText: 'neutral', success: 'green' },
        styles: new Proxy({}, { get: () => ({}) }),
      })
    );
  });
  const layout = root.root.findAllByType('View').find(node => node.props.onLayout);
  if (layout) {
    TestRenderer.act(() => layout.props.onLayout({ nativeEvent: { layout: { width: 300 } } }));
  }
  const texts = root.root
    .findAllByType('Text')
    .map((node) => [node.props.children].flat().join(''));
  const chart = root.root.findAllByType('LineChart')[0]?.props;
  const points = Array.from(chart?.data.datasets[0].data ?? []);
  if (chart) {
    assert.strictEqual(chart.fromZero, true);
    assert.strictEqual(chart.fromNumber, 100);
    assert.strictEqual(chart.segments, 2);
    assert.strictEqual(chart.yAxisSuffix, '%');
    assert.ok(!chart.bezier);
    assert.strictEqual(chart.data.labels.at(-1), String(points.length));
  }
  if (texts.some(text => text.endsWith('%'))) {
    assert.strictEqual(root.root.findAllByType('Text')[1].props.style[1].color, 'neutral');
  }
  TestRenderer.act(() => root.unmount());
  return { texts, points };
}

function runTest(name, fn) {
  try {
    fn();
    console.log(`ok - ${name}`);
  } catch (error) {
    console.error(`not ok - ${name}`);
    throw error;
  }
}

try {
  runTest('a pair card with malformed history renders from its valid attempts only', () => {
    const valid = [
      { isCorrect: true, timestamp: 1000, durationMin: 0.5 },
      { isCorrect: false, timestamp: 2000, durationMin: 0.5 },
    ];
    const clean = render(valid);
    const mixed = render([null, valid[0], 7, { isCorrect: 'yes' }, valid[1], { timestamp: 'x' }]);
    assert.deepStrictEqual(mixed, clean);
    assert.deepStrictEqual(mixed.points, []);
    assert.ok(mixed.texts.includes('50%'));
    assert.ok(mixed.texts.includes('Recent accuracy · 1 of 2 correct'));
  });

  runTest('headline and plotted accuracy share the last 20 valid answers at every boundary', () => {
    for (const size of [1, 3, 4, 5, 19, 20, 21, 100]) {
      const attempts = Array.from({ length: size }, (_, index) => ({
        timestamp: index + 1,
        durationMin: 0.1,
        isCorrect: index < 80 && index % 3 !== 2,
      }));
      const { texts, points } = render([...attempts].reverse().concat(null));
      const recent = attempts.slice(-20);
      const correct = recent.filter(answer => answer.isCorrect).length;
      const percent = Math.round(correct / recent.length * 100);
      assert.ok(texts.includes(`${percent}%`));
      assert.ok(texts.includes(`Recent accuracy · ${correct} of ${recent.length} correct`));
      assert.strictEqual(points.length, size < 5 ? 0 : size);
      points.forEach((point, index) => {
        const window = attempts.slice(Math.max(0, index - 19), index + 1);
        assert.strictEqual(point, window.filter(answer => answer.isCorrect).length / window.length * 100);
      });
      assert.ok(texts.includes(`${(size / 10).toFixed(1)} / 60 min`));
    }
  });

  runTest('recent 17 of 20 replaces an older low score without a success threshold', () => {
    const history = Array.from({ length: 100 }, (_, index) => ({
      timestamp: index + 1,
      durationMin: 0.1,
      isCorrect: index >= 83,
    }));
    const { texts, points } = render(history);
    assert.ok(texts.includes('85%'));
    assert.ok(texts.includes('Recent accuracy · 17 of 20 correct'));
    assert.strictEqual(points.at(-1), 85);
  });

  runTest('a pair card whose history is entirely malformed shows as not yet practiced', () => {
    const { texts, points } = render([null, { isCorrect: true }]);
    assert.ok(texts.includes('Not practiced yet'));
    assert.strictEqual(points.length, 0);
  });
} finally {
  Object.assign(globalThis, previousGlobals);
}
