const React = require('react'),
  R = require('react-test-renderer'),
  assert = require('node:assert/strict');
const { loadTsModule: load } = require('./load-ts-module');
const previous = {
  IS_REACT_ACT_ENVIRONMENT: global.IS_REACT_ACT_ENVIRONMENT,
  IS_REACT_NATIVE_TEST_ENVIRONMENT: global.IS_REACT_NATIVE_TEST_ENVIRONMENT,
};
global.IS_REACT_ACT_ENVIRONMENT = true;
global.IS_REACT_NATIVE_TEST_ENVIRONMENT = true;
const alarm = setTimeout(() => {
  throw Error('unfinished');
}, 60000);
// Render the screen with its actual entry, session, mastery and recovery hooks.
// A fresh module cache models a process restart. Changing key only remounts Tabs.
const home = 'app/(tabs)/index.tsx',
  noop = () => {},
  act = async (fn) =>
    R.act(async () => {
      await fn();
    });
const cats = load('src/constants/minimalPairs').minimalPairs;
const M = '@mastery_日本語',
  P = '@placementDone_日本語',
  levels = (n) => Object.fromEntries(cats[0].pairs.map((p) => [p.group, n]));
async function fixture(initial, placed = true) {
  const db = new Map([
    [M, initial],
    ['@hasSeenOnboarding', 'true'],
    ['@placementDoneLegacyMigrated', '1'],
  ]);
  if (placed) db.set(P, '1');
  let focus,
    index = 0,
    root,
    fail = 0,
    held = [],
    hold = false,
    confirm,
    attempts = 0;
  const writes = [],
    storage = {
      async getItem(k) {
        if (k === M && hold) await new Promise((r) => held.push(r));
        return db.get(k) ?? null;
      },
      async setItem(k, v) {
        writes.push(k);
        if (k === M && fail > 0) {
          fail--;
          throw Error('write');
        }
        db.set(k, v);
      },
      async removeItem(k) {
        db.delete(k);
      },
    };
  const nav = {
    addListener: (event, handler) => {
      focus = handler;
      return noop;
    },
  };
  const mocks = {
    'react-native': {
      Alert: {
        alert: (title, msg, buttons) => {
          if (buttons) confirm = buttons[1].onPress;
        },
      },
      ScrollView: 'ScrollView',
      View: 'View',
      Text: 'Text',
      TouchableOpacity: 'TouchableOpacity',
    },
    'expo-router': { useNavigation: () => nav },
    '@react-native-async-storage/async-storage': storage,
    '@/src/context/LanguageContext': {
      useLanguage: () => ({
        translate: (x) => x,
        learnerLanguageStatus: 'resolved',
      }),
    },
    '@/src/context/CategoryContext': {
      useCategory: () => ({ categoryIndex: index, isCategoryResolved: true }),
    },
    '@/src/context/theme': { useAllThemeColors: () => ({}) },
    '@/src/hooks/useAppStyles': { useAppStyles: () => ({}) },
    '@/src/hooks/useNextContrastSuggestion': {
      useNextContrastSuggestion: () => null,
    },
    '@/src/hooks/useHaptics': { useHaptics: () => ({ triggerHaptic: noop }) },
    '@/src/context/PairProgressContext': {
      usePairProgress: () => ({
        recordAttempt: () => attempts++,
        persistence: 'saved',
      }),
    },
    '@/src/context/SettingsContext': {
      useSettings: () => ({ getNextVoice: () => null }),
    },
    '@/src/hooks/useAudio': {
      useAudio: () => ({
        audioModeReady: true,
        isSpeaking: false,
        play: async (i, cb) => cb?.({ kind: 'completed', requestId: 'r' }),
      }),
    },
  };
  for (const [, name, id] of require('fs')
    .readFileSync(home, 'utf8')
    .matchAll(/import (\w+) from '(@\/src\/components\/[^']+)'/g))
    mocks[id] = name;
  const Home = load(home, new Map(), mocks, {
    Math: Object.assign(Object.create(Math), { random: () => 0 }),
    Date: { now: () => 1000 },
    setTimeout: (f) => setImmediate(f),
  }).default;
  const render = (i) =>
    act(() => {
      index = i;
      const el = React.createElement(Home, { key: cats[i].category });
      if (root) root.update(el);
      else root = R.create(el);
    });
  const get = (t) => root.root.findByType(t).props,
    level = () => get('LevelIndicator').masteryLevel;
  const play = () => act(() => get('ListenControls').onPlay()),
    answer = (correct = true) =>
      act(() => {
        let a = get('AnswerButtons');
        a.onAnswer(correct ? a.playedIdx : 1 - a.playedIdx);
      });
  const run = async (n) => {
    for (let j = 0; j < n; j++) {
      await play();
      await answer();
    }
  };
  const flush = () =>
    act(async () => {
      for (let i = 0; i < 10; i++) await new Promise((r) => setImmediate(r));
    });
  return {
    db,
    render,
    get,
    level,
    play,
    answer,
    run,
    flush,
    writes,
    fail: (n) => (fail = n),
    hold: () => (hold = true),
    release: () =>
      act(() => {
        hold = false;
        held.splice(0).forEach((f) => f());
      }),
    close: () => act(() => root.unmount()),
    attempts: () => attempts,
    retake: () =>
      act(() => {
        db.delete(P);
        focus();
      }),
    place: (n) => act(() => get('PlacementTest').onComplete(levels(n))),
    recover: async () => {
      let done;
      await act(() => {
        done = get('ProgressNotSavedNotice').onRecover();
      });
      hold = true;
      await act(() => confirm());
      return { wait: () => act(() => done) };
    },
  };
}
module.exports = (async () => {
  const b = await fixture('{"rL":3}');
  await b.render(0);
  b.fail(3);
  await b.run(9);
  await b.flush();
  assert.equal(b.level(), 4);
  assert.equal(b.get('ProgressNotSavedNotice').state, 'failing');
  assert.equal(b.writes.length, 3);
  await b.render(1);
  await b.render(0);
  assert.equal(b.level(), 4);
  await b.play();
  await b.flush();
  assert.equal(JSON.parse(b.db.get(M)).rL, 4);
  assert.equal(b.writes.length, 4);
  await b.close();
  console.log(
    'ok - a rejected promotion survives a keyed screen change and saves on Play'
  );
  const c = await fixture('{"rL":3,"bad":0}');
  await c.render(0);
  await c.run(8);
  await c.play();
  const pending = await c.recover();
  await c.answer();
  assert.equal(c.level(), 4);
  await c.release();
  await pending.wait();
  assert.equal(c.level(), 4);
  assert.equal(JSON.parse(c.db.get(M)).rL, 4);
  await c.close();
  console.log(
    'ok - a ninth fast answer during recovery validation survives replacement'
  );
})().finally(() => {
  clearTimeout(alarm);
  Object.assign(global, previous);
});
