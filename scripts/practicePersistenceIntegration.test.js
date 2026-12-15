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
async function fixture(initial, placed = true, durable) {
  const db =
    durable ??
    new Map([
      [M, initial],
      ['@hasSeenOnboarding', 'true'],
      ['@placementDoneLegacyMigrated', '1'],
    ]);
  if (!durable && placed) db.set(P, '1');
  let stallRead;
  let failRead = false,
    failMarker = false,
    holdMarker = false,
    lateAudio = false,
    terminal,
    speed,
    focus,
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
        if (k === M && failRead) throw Error('read');
        if (k === M && hold) await new Promise((r) => held.push(r));
        return db.get(k) ?? null;
      },
      async setItem(k, v) {
        writes.push(k);
        if (k === P && failMarker) throw Error('marker');
        if (k === P && holdMarker) await new Promise((r) => held.push(r));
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
      useAudio: (_, rate) => {
        speed = rate;
        return {
          audioModeReady: true,
          isSpeaking: false,
          play: async (i, cb) => {
            terminal = () => cb?.({ kind: 'completed', requestId: 'r' });
            if (!lateAudio) terminal();
            else cb({ kind: 'started' });
          },
        };
      },
    },
  };
  for (const [, name, id] of require('fs')
    .readFileSync(home, 'utf8')
    .matchAll(/import (\w+) from '(@\/src\/components\/[^']+)'/g))
    mocks[id] = name;
  const cache = new Map();
  const Home = load(home, cache, mocks, {
    Math: Object.assign(Object.create(Math), { random: () => 0 }),
    Date: { now: () => 1000 },
    setTimeout: (f, ms) => {
      if (ms === 3000) { stallRead = f; return; }
      return setImmediate(f);
    },
  }).default;
  const { retakePlacement } = load(
    require('path').resolve('src/hooks/usePracticeEntryState.ts'),
    cache,
    mocks
  );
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
    focus: () => act(focus),
    stall: () => act(stallRead),
    failRead: (value) => (failRead = value),
    failMarker: (value) => (failMarker = value),
    resetGate: () => retakePlacement(cats[0].category),
    holdMarker: () => (holdMarker = true),
    delayAudio: () => (lateAudio = true),
    terminal: () => terminal,
    speed: () => speed,
    skip: () => act(() => get('PlacementTest').onSkip()),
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
        holdMarker = hold = false;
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
  for (const mode of [
    'wrong',
    'awaiting',
    'playing',
    'manual',
    'celebrating',
    'streak',
  ]) {
    const a = await fixture('{"rL":1}');
    await a.render(0);
    const initialSpeed = a.speed();
    if (mode === 'playing') a.delayAudio();
    if (mode === 'streak' || mode === 'celebrating')
      await a.run(mode === 'streak' ? 8 : 9);
    else if (mode === 'manual')
      await act(() => a.get('PracticePairSelector').onIndexChange(1));
    else {
      await a.play();
      if (mode === 'wrong') await a.answer(false);
    }
    const terminal = a.terminal(),
      count = a.attempts();
    await a.retake();
    await a.place(4);
    const props = a.get('AnswerButtons');
    assert.equal(props.feedback, null, mode);
    assert.equal(props.playedIdx, null);
    assert.equal(props.disabled, true);
    assert.equal(props.isPlaybackActive, false);
    assert.equal(a.get('LevelUpCelebration').promotedLevel, null);
    assert.equal(a.get('LevelIndicator').nextLevelProgress, 0);
    assert.equal(a.speed(), initialSpeed);
    assert.equal(a.level(), 4);
    if (terminal) await act(terminal);
    await a.answer();
    assert.equal(a.attempts(), count);
    await a.play();
    if (mode === 'playing') {
      await act(terminal);
      assert.equal(a.get('AnswerButtons').disabled, true);
      await act(a.terminal());
    }
    assert.equal(a.get('AnswerButtons').disabled, false);
    await act(() => {
      const p = a.get('AnswerButtons');
      p.onAnswer(p.playedIdx);
      p.onAnswer(p.playedIdx);
    });
    assert.equal(a.attempts(), count + 1);
    assert.equal(a.level(), 4, mode);
    await a.close();
  }
  const control = await fixture('{"rL":1}');
  await control.render(0);
  await control.run(8);
  await control.focus();
  await control.retake();
  const late = control.get('PlacementTest').onComplete;
  await control.skip();
  await act(() => late(levels(5)));
  assert.equal(control.level(), 1);
  await control.run(1);
  assert.equal(control.level(), 2);
  await control.close();
  console.log(
    'ok - completed retakes isolate playback, feedback, speed and streaks. Focus and Skip preserve the run'
  );
  for (const mode of ['held', 'read', 'writes', 'marker', 'malformed']) {
    const a = await fixture(
      mode === 'malformed' ? '{"rL":7,"bad":0}' : '{"rL":6}',
      false
    );
    if (mode === 'held') a.hold();
    if (mode === 'read') a.failRead(true);
    if (mode === 'writes') a.fail(3);
    if (mode === 'marker') a.failMarker(true);
    await a.render(0);
    if (mode === 'held') {
      assert.throws(() => a.get('PlacementTest'), /No instances/);
      await a.stall();
    }
    await a.place(2);
    await a.flush();
    assert.equal(a.db.has(P), false, mode);
    assert.equal(a.level(), 2);
    const restart = await fixture(null, false, new Map(a.db));
    await restart.render(0);
    await restart.skip();
    assert.equal(
      restart.level(),
      mode === 'marker' ? 2 : mode === 'malformed' ? 7 : 6
    );
    await restart.close();
    if (mode === 'held') {
      assert.deepEqual(a.writes, []);
      assert.equal(a.get('ListenControls').disabled, false);
      assert.equal(a.get('ProgressNotSavedNotice').state, 'blocked');
      await a.run(1);
      assert.equal(a.attempts(), 1);
      await a.release();
    }
    if (mode === 'read' || mode === 'malformed') {
      assert.deepEqual(a.writes, []);
      a.failRead(false);
      if (mode === 'read')
        await act(() => a.get('ProgressNotSavedNotice').onRecover());
      else {
        const p = await a.recover();
        await a.release();
        await p.wait();
      }
    }
    if (mode === 'writes') {
      assert.deepEqual(a.writes, [M, M, M]);
      await a.render(1);
      await a.render(0);
      assert.equal(a.level(), 2);
      await a.play();
    }
    if (mode === 'marker') {
      assert.equal(a.get('ProgressNotSavedNotice').state, 'failing');
      await a.run(9);
      assert.equal(a.level(), 3);
      a.failMarker(false);
      await a.focus();
      assert.equal(a.writes.filter((k) => k === M).length, 2);
    }
    await a.flush();
    assert.equal(a.db.get(P), '1', mode);
    assert.ok(a.writes.indexOf(P) > a.writes.indexOf(M));
    assert.equal(JSON.parse(a.db.get(M)).rL, mode === 'marker' ? 3 : 2);
    const saved = await fixture(null, false, new Map(a.db));
    await saved.render(0);
    assert.equal(saved.level(), a.level());
    await saved.close();
    await a.close();
  }
  console.log(
    'ok - only acknowledged placement unlocks durable entry. Restart preserves the last stored assignment'
  );
  const loading = await fixture('{"rL":5}');
  loading.hold();
  await loading.render(0);
  assert.throws(() => loading.get('AnswerButtons'), /No instances/);
  await loading.stall();
  assert.equal(loading.get('ProgressNotSavedNotice').state, 'blocked');
  await loading.run(1);
  assert.deepEqual(loading.writes, []);
  await loading.release();
  assert.equal(loading.level(), 5);
  await loading.close();
  const race = await fixture('{"rL":7}', false);
  race.holdMarker();
  await race.render(0);
  await race.place(2);
  assert.equal(JSON.parse(race.db.get(M)).rL, 2);
  assert.equal(race.db.has(P), false);
  await race.focus();
  assert.equal(race.level(), 2);
  const reset = race.resetGate();
  assert.equal(race.resetGate(), reset);
  await race.release();
  await act(() => reset);
  await race.focus();
  assert.equal(race.db.has(P), false);
  const stale = race.get('PlacementTest').onComplete;
  await act(() => race.resetGate());
  await act(() => stale(levels(6)));
  assert.equal(JSON.parse(race.db.get(M)).rL, 2);
  await race.focus();
  const oldLanguage = race.get('PlacementTest').onComplete;
  await race.render(1);
  await act(() => oldLanguage(levels(5)));
  assert.equal(race.db.has(P), false);
  assert.equal(race.db.has('@mastery_中文'), false);
  await race.close();
  console.log(
    'ok - retake orders after an issued marker and retires earlier assessment callbacks'
  );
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
