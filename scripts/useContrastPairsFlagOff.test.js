const assert = require('assert');
const path = require('path');
const { loadTsModule } = require('./load-ts-module');

const ROOT = path.join(__dirname, '..');
const hookPath = path.join(ROOT, 'src', 'hooks', 'useContrastPairs.ts');
const plain = (value) => JSON.parse(JSON.stringify(value));

function createStorage(initial = {}, failRead = false) {
  const values = new Map(Object.entries(initial));
  const reads = [];
  const writes = [];
  return {
    values,
    reads,
    writes,
    failRead,
    failWrite: false,
    holdReads: false,
    heldReads: [],
    async getItem(key) {
      reads.push(key);
      // Like AsyncStorage's ordered queue, a read observes storage as of when
      // it was issued, even if its result is delivered later.
      const value = values.has(key) ? values.get(key) : null;
      if (this.holdReads) {
        await new Promise((resolve) => this.heldReads.push(resolve));
      }
      if (this.failRead) throw new Error('legacy read failed');
      return value;
    },
    failWrites: 0,
    writeAttempts: 0,
    holdWrites: false,
    heldWrites: [],
    async setItem(key, value) {
      this.writeAttempts += 1;
      if (this.holdWrites) {
        await new Promise((resolve) => this.heldWrites.push(resolve));
      }
      if (this.failWrite) throw new Error('legacy write failed');
      if (this.failWrites > 0) {
        this.failWrites -= 1;
        throw new Error('legacy write failed');
      }
      writes.push([key, value]);
      values.set(key, value);
    },
    failRemoves: false,
    removes: [],
    async removeItem(key) {
      if (this.failRemoves) throw new Error('legacy remove failed');
      this.removes.push(key);
      values.delete(key);
    },
  };
}

function createHookHarness() {
  const states = [];
  const refs = [];
  const callbacks = [];
  const effectDependencies = [];
  const effectCleanups = [];
  let stateIndex = 0;
  let refIndex = 0;
  let callbackIndex = 0;
  let effectIndex = 0;
  let pendingEffects = [];

  const sameDependencies = (previous, dependencies) =>
    previous &&
    dependencies.length === previous.length &&
    dependencies.every((dependency, dependencyIndex) =>
      Object.is(dependency, previous[dependencyIndex])
    );

  const react = {
    useState(initialValue) {
      const index = stateIndex++;
      if (states.length <= index) states[index] = initialValue;
      return [
        states[index],
        (nextValue) => {
          states[index] =
            typeof nextValue === 'function'
              ? nextValue(states[index])
              : nextValue;
        },
      ];
    },
    useRef(initialValue) {
      const index = refIndex++;
      if (refs.length <= index) refs[index] = { current: initialValue };
      return refs[index];
    },
    useMemo(factory) {
      return factory();
    },
    useCallback(callback, dependencies) {
      const index = callbackIndex++;
      if (!sameDependencies(callbacks[index]?.dependencies, dependencies)) {
        callbacks[index] = { callback, dependencies };
      }
      return callbacks[index].callback;
    },
    useEffect(effect, dependencies) {
      const index = effectIndex++;
      const previous = effectDependencies[index];
      const changed =
        !previous ||
        dependencies.length !== previous.length ||
        dependencies.some(
          (dependency, dependencyIndex) =>
            !Object.is(dependency, previous[dependencyIndex])
        );
      if (changed) {
        pendingEffects.push({ effect, index });
        effectDependencies[index] = dependencies;
      }
    },
  };

  function render(renderHook) {
    stateIndex = 0;
    refIndex = 0;
    callbackIndex = 0;
    effectIndex = 0;
    pendingEffects = [];
    const result = renderHook();
    for (const { effect, index } of pendingEffects) {
      effectCleanups[index]?.();
      effectCleanups[index] = effect();
    }
    return result;
  }

  async function settle() {
    await new Promise((resolve) => setImmediate(resolve));
  }

  return { react, render, settle };
}

function japanesePairs() {
  return [
    {
      word1: 'right',
      word2: 'light',
      ipa1: '/raɪt/',
      ipa2: '/laɪt/',
      difficulty: 1,
      group: 'rL',
      contrastPhoneme1: 'r',
      contrastPhoneme2: 'l',
    },
  ];
}

function loadHook(storage, harness, compatibilityCalls) {
  const compatibilityMock = {
    async readCompatibleMastery() {
      compatibilityCalls.reads += 1;
      compatibilityCalls.migrations += 1;
      throw new Error('disabled hook invoked compatibility read');
    },
    async writeCompatibleMastery() {
      compatibilityCalls.writes += 1;
      throw new Error('disabled hook invoked compatibility write');
    },
  };
  return loadTsModule(
    hookPath,
    new Map(),
    {
      react: harness.react,
      '@react-native-async-storage/async-storage': storage,
      '@/src/storage/masteryCompatibility': compatibilityMock,
    },
    // Write-retry backoff elapses immediately.
    { setTimeout: (callback) => setImmediate(callback) }
  ).useContrastPairs;
}

/** Renders and drains microtasks until retries and their state updates land. */
async function settleAll(harness, renderHook) {
  let result;
  for (let i = 0; i < 10; i += 1) {
    result = harness.render(renderHook);
    await harness.settle();
  }
  return harness.render(renderHook);
}

async function runTest(name, fn) {
  try {
    await fn();
    console.log(`ok - ${name}`);
  } catch (error) {
    console.error(`not ok - ${name}`);
    throw error;
  }
}

module.exports = (async () => {
  await runTest('flag-off hook loads legacy mastery and persists only mutations', async () => {
    const storage = createStorage({
      '@mastery_日本語': JSON.stringify({ rL: 3 }),
    });
    const calls = { reads: 0, writes: 0, migrations: 0 };
    const harness = createHookHarness();
    const useContrastPairs = loadHook(storage, harness, calls);
    const renderHook = () => useContrastPairs(japanesePairs(), '日本語');

    let result = harness.render(renderHook);
    assert.strictEqual(result.isLoading, true);
    assert.deepStrictEqual(plain(result.mastery), {});
    assert.strictEqual(result.persistenceError, null);
    assert.strictEqual(storage.reads.length, 1);
    assert.strictEqual(storage.writes.length, 0);

    await harness.settle();
    result = harness.render(renderHook);
    assert.strictEqual(result.isLoading, false);
    assert.deepStrictEqual(plain(result.mastery), { rL: 3 });
    assert.strictEqual(result.persistenceError, null);
    await harness.settle();

    result = harness.render(renderHook);
    assert.strictEqual(result.isLoading, false);
    assert.deepStrictEqual(plain(result.mastery), { rL: 3 });
    assert.strictEqual(storage.reads.length, 1);
    // Hydration alone is not a mutation and must not rewrite storage.
    assert.deepStrictEqual(storage.writes, []);

    result.promote('rL');
    result = harness.render(renderHook);
    await harness.settle();
    assert.deepStrictEqual(plain(result.mastery), { rL: 4 });
    assert.deepStrictEqual(storage.writes, [
      ['@mastery_日本語', JSON.stringify({ rL: 4 })],
    ]);
    assert.deepStrictEqual(calls, { reads: 0, writes: 0, migrations: 0 });
    assert.strictEqual(
      [...storage.reads, ...storage.writes.map(([key]) => key)].filter(
        (key) => key.startsWith('@masteryByContrast')
      ).length,
      0
    );
  });

  await runTest('failed read surfaces an error and never overwrites saved mastery', async () => {
    const storage = createStorage(
      { '@mastery_日本語': JSON.stringify({ rL: 5 }) },
      true
    );
    const calls = { reads: 0, writes: 0, migrations: 0 };
    const harness = createHookHarness();
    const useContrastPairs = loadHook(storage, harness, calls);
    const renderHook = () => useContrastPairs(japanesePairs(), '日本語');

    let result = harness.render(renderHook);
    assert.strictEqual(result.isLoading, true);
    assert.strictEqual(result.persistenceError, null);

    await harness.settle();
    result = harness.render(renderHook);
    assert.strictEqual(result.isLoading, false);
    assert.deepStrictEqual(plain(result.mastery), {});
    assert.strictEqual(result.persistenceError.message, 'legacy read failed');
    await harness.settle();

    // In-session progress on top of a failed read must not replace real data.
    result.promote('rL');
    result = harness.render(renderHook);
    await harness.settle();
    harness.render(renderHook);

    // The mutation retried the read, which failed again.
    assert.strictEqual(storage.reads.length, 2);
    assert.deepStrictEqual(storage.writes, []);
    assert.strictEqual(
      storage.values.get('@mastery_日本語'),
      JSON.stringify({ rL: 5 })
    );
    assert.deepStrictEqual(calls, { reads: 0, writes: 0, migrations: 0 });
  });

  await runTest('a mutation after storage recovers re-hydrates stored mastery before any write', async () => {
    const storage = createStorage(
      { '@mastery_日本語': JSON.stringify({ rL: 5 }) },
      true
    );
    const calls = { reads: 0, writes: 0, migrations: 0 };
    const harness = createHookHarness();
    const useContrastPairs = loadHook(storage, harness, calls);
    const renderHook = () => useContrastPairs(japanesePairs(), '日本語');

    let result = harness.render(renderHook);
    await harness.settle();
    result = harness.render(renderHook);
    result.promote('rL');
    result = harness.render(renderHook);
    await harness.settle();
    result = harness.render(renderHook);
    assert.deepStrictEqual(plain(result.mastery), { rL: 2 });

    // Storage recovers; the next learner mutation triggers re-hydration, and
    // progress earned against the unread baseline is discarded, not merged.
    storage.failRead = false;
    result.promote('rL');
    result = harness.render(renderHook);
    await harness.settle();
    result = harness.render(renderHook);
    await harness.settle();
    assert.deepStrictEqual(plain(result.mastery), { rL: 5 });
    assert.deepStrictEqual(storage.writes, []);

    result.promote('rL');
    result = harness.render(renderHook);
    await harness.settle();
    assert.deepStrictEqual(storage.writes, [
      ['@mastery_日本語', JSON.stringify({ rL: 6 })],
    ]);
  });

  await runTest('recovering an empty key never adopts progress made while unreadable', async () => {
    const storage = createStorage({}, true);
    const calls = { reads: 0, writes: 0, migrations: 0 };
    const harness = createHookHarness();
    const useContrastPairs = loadHook(storage, harness, calls);
    const renderHook = () => useContrastPairs(japanesePairs(), '日本語');

    let result = harness.render(renderHook);
    await harness.settle();
    result = harness.render(renderHook);
    result.promote('rL');
    result = harness.render(renderHook);
    await harness.settle();
    result = harness.render(renderHook);

    storage.failRead = false;
    await result.refresh();
    result = harness.render(renderHook);
    await harness.settle();
    assert.deepStrictEqual(plain(result.mastery), {});
    assert.deepStrictEqual(storage.writes, []);

    result.promote('rL');
    result = harness.render(renderHook);
    await harness.settle();
    assert.deepStrictEqual(storage.writes, [
      ['@mastery_日本語', JSON.stringify({ rL: 2 })],
    ]);
  });

  await runTest('reset removes mastery and later writes start from the reset state', async () => {
    const storage = createStorage({
      '@mastery_日本語': JSON.stringify({ rL: 4 }),
    });
    const calls = { reads: 0, writes: 0, migrations: 0 };
    const harness = createHookHarness();
    const useContrastPairs = loadHook(storage, harness, calls);
    const renderHook = () => useContrastPairs(japanesePairs(), '日本語');

    let result = harness.render(renderHook);
    await harness.settle();
    result = harness.render(renderHook);
    result.promote('rL');
    result = harness.render(renderHook);
    await harness.settle();

    await result.resetMastery();
    result = harness.render(renderHook);
    await harness.settle();
    result = harness.render(renderHook);
    assert.deepStrictEqual(plain(result.mastery), {});
    assert.strictEqual(storage.values.has('@mastery_日本語'), false);
    assert.deepStrictEqual(storage.writes, [
      ['@mastery_日本語', JSON.stringify({ rL: 5 })],
    ]);

    result.promote('rL');
    result = harness.render(renderHook);
    await harness.settle();
    assert.deepStrictEqual(storage.writes.at(-1), [
      '@mastery_日本語',
      JSON.stringify({ rL: 2 }),
    ]);
  });

  await runTest('reads in flight during reset cannot resurrect pre-reset mastery', async () => {
    for (const pendingRead of ['hydration', 'refresh']) {
      const storage = createStorage({
        '@mastery_日本語': JSON.stringify({ rL: 4 }),
      });
      const calls = { reads: 0, writes: 0, migrations: 0 };
      const harness = createHookHarness();
      const useContrastPairs = loadHook(storage, harness, calls);
      const renderHook = () => useContrastPairs(japanesePairs(), '日本語');

      storage.holdReads = pendingRead === 'hydration';
      let result = harness.render(renderHook);
      let staleRefresh = Promise.resolve();
      if (pendingRead === 'refresh') {
        await harness.settle();
        result = harness.render(renderHook);
        storage.holdReads = true;
        staleRefresh = result.refresh();
      }
      storage.holdReads = false;

      await result.resetMastery();
      result = harness.render(renderHook);
      storage.heldReads.forEach((release) => release());
      await staleRefresh;
      await harness.settle();
      result = harness.render(renderHook);
      assert.deepStrictEqual(plain(result.mastery), {}, pendingRead);

      result.promote('rL');
      result = harness.render(renderHook);
      await harness.settle();
      assert.deepStrictEqual(
        storage.writes,
        [['@mastery_日本語', JSON.stringify({ rL: 2 })]],
        pendingRead
      );
    }
  });

  await runTest('a successful refresh after a failed read re-enables persistence', async () => {
    const storage = createStorage(
      { '@mastery_日本語': JSON.stringify({ rL: 5 }) },
      true
    );
    const calls = { reads: 0, writes: 0, migrations: 0 };
    const harness = createHookHarness();
    const useContrastPairs = loadHook(storage, harness, calls);
    const renderHook = () => useContrastPairs(japanesePairs(), '日本語');

    let result = harness.render(renderHook);
    await harness.settle();
    result = harness.render(renderHook);
    assert.deepStrictEqual(plain(result.mastery), {});

    storage.failRead = false;
    await result.refresh();
    result = harness.render(renderHook);
    await harness.settle();
    assert.deepStrictEqual(plain(result.mastery), { rL: 5 });
    assert.deepStrictEqual(storage.writes, []);

    result.promote('rL');
    result = harness.render(renderHook);
    await harness.settle();
    assert.deepStrictEqual(storage.writes, [
      ['@mastery_日本語', JSON.stringify({ rL: 6 })],
    ]);
  });

  await runTest('a successful read of absent mastery starts empty and persists mutations', async () => {
    const storage = createStorage();
    const calls = { reads: 0, writes: 0, migrations: 0 };
    const harness = createHookHarness();
    const useContrastPairs = loadHook(storage, harness, calls);
    const renderHook = () => useContrastPairs(japanesePairs(), '日本語');

    let result = harness.render(renderHook);
    await harness.settle();
    result = harness.render(renderHook);
    await harness.settle();
    assert.strictEqual(result.isLoading, false);
    assert.deepStrictEqual(plain(result.mastery), {});
    assert.strictEqual(result.persistenceError, null);
    assert.deepStrictEqual(storage.writes, []);

    result.promote('rL');
    result = harness.render(renderHook);
    await harness.settle();
    assert.deepStrictEqual(storage.writes, [
      ['@mastery_日本語', JSON.stringify({ rL: 2 })],
    ]);
  });

  await runTest('category rebinding never writes the previous category under the new key', async () => {
    const storage = createStorage({
      '@mastery_日本語': JSON.stringify({ rL: 5 }),
      '@mastery_한국어': JSON.stringify({ rL: 2 }),
      '@mastery_Português': JSON.stringify({ rL: 3 }),
    });
    const calls = { reads: 0, writes: 0, migrations: 0 };
    const harness = createHookHarness();
    const useContrastPairs = loadHook(storage, harness, calls);
    let category = '日本語';
    const renderHook = () => useContrastPairs(japanesePairs(), category);

    let result = harness.render(renderHook);
    await harness.settle();
    result = harness.render(renderHook);
    assert.deepStrictEqual(plain(result.mastery), { rL: 5 });

    category = '한국어';
    result = harness.render(renderHook);
    assert.strictEqual(result.isLoading, true);
    await harness.settle();
    result = harness.render(renderHook);
    await harness.settle();
    harness.render(renderHook);
    assert.strictEqual(result.isLoading, false);
    assert.deepStrictEqual(plain(result.mastery), { rL: 2 });
    assert.deepStrictEqual(storage.writes, []);

    // A destination whose read fails must not receive the source's state.
    storage.failRead = true;
    category = 'Português';
    result = harness.render(renderHook);
    await harness.settle();
    result = harness.render(renderHook);
    await harness.settle();
    harness.render(renderHook);
    assert.strictEqual(result.persistenceError.message, 'legacy read failed');
    assert.deepStrictEqual(storage.writes, []);
    assert.deepStrictEqual(Object.fromEntries(storage.values), {
      '@mastery_日本語': JSON.stringify({ rL: 5 }),
      '@mastery_한국어': JSON.stringify({ rL: 2 }),
      '@mastery_Português': JSON.stringify({ rL: 3 }),
    });
  });

  await runTest('a read pending for a previous category cannot hydrate the new key', async () => {
    const storage = createStorage({
      '@mastery_日本語': JSON.stringify({ rL: 5 }),
    });
    const calls = { reads: 0, writes: 0, migrations: 0 };
    const harness = createHookHarness();
    const useContrastPairs = loadHook(storage, harness, calls);
    let category = '日本語';
    const renderHook = () => useContrastPairs(japanesePairs(), category);

    harness.render(renderHook);
    category = '한국어';
    let result = harness.render(renderHook);
    await harness.settle();
    result = harness.render(renderHook);
    await harness.settle();
    assert.deepStrictEqual(plain(result.mastery), {});
    assert.deepStrictEqual(storage.writes, []);

    result.promote('rL');
    result = harness.render(renderHook);
    await harness.settle();
    assert.deepStrictEqual(storage.writes, [
      ['@mastery_한국어', JSON.stringify({ rL: 2 })],
    ]);
    assert.strictEqual(
      storage.values.get('@mastery_日本語'),
      JSON.stringify({ rL: 5 })
    );
  });

  await runTest('a refresh resolving after rebinding cannot hydrate the new key', async () => {
    const storage = createStorage({
      '@mastery_日本語': JSON.stringify({ rL: 5 }),
      '@mastery_한국어': JSON.stringify({ rL: 2 }),
    });
    const calls = { reads: 0, writes: 0, migrations: 0 };
    const harness = createHookHarness();
    const useContrastPairs = loadHook(storage, harness, calls);
    let category = '日本語';
    const renderHook = () => useContrastPairs(japanesePairs(), category);

    let result = harness.render(renderHook);
    await harness.settle();
    result = harness.render(renderHook);

    storage.holdReads = true;
    const staleRefresh = result.refresh();
    storage.holdReads = false;
    category = '한국어';
    harness.render(renderHook);
    await harness.settle();
    result = harness.render(renderHook);
    assert.deepStrictEqual(plain(result.mastery), { rL: 2 });

    storage.heldReads.forEach((release) => release());
    await staleRefresh;
    result = harness.render(renderHook);
    await harness.settle();
    assert.deepStrictEqual(plain(result.mastery), { rL: 2 });
    assert.deepStrictEqual(storage.writes, []);

    result.promote('rL');
    result = harness.render(renderHook);
    await harness.settle();
    assert.deepStrictEqual(storage.writes, [
      ['@mastery_한국어', JSON.stringify({ rL: 3 })],
    ]);
  });

  await runTest('a read-only second instance cannot erase or roll back saved mastery', async () => {
    const storage = createStorage({
      '@mastery_日本語': JSON.stringify({ rL: 3 }),
    });
    const calls = { reads: 0, writes: 0, migrations: 0 };
    const practiceHarness = createHookHarness();
    const resultsHarness = createHookHarness();
    const usePractice = loadHook(storage, practiceHarness, calls);
    const useResults = loadHook(storage, resultsHarness, calls);
    const renderPractice = () => usePractice(japanesePairs(), '日本語');
    const renderResults = () => useResults(japanesePairs(), '日本語');

    let practice = practiceHarness.render(renderPractice);
    let results = resultsHarness.render(renderResults);
    await practiceHarness.settle();

    // Practice promotes while Results still holds its hydrated { rL: 3 }.
    practice = practiceHarness.render(renderPractice);
    practice.promote('rL');
    practice = practiceHarness.render(renderPractice);
    await practiceHarness.settle();
    results = resultsHarness.render(renderResults);
    await resultsHarness.settle();
    resultsHarness.render(renderResults);
    assert.deepStrictEqual(plain(results.mastery), { rL: 3 });
    assert.strictEqual(
      storage.values.get('@mastery_日本語'),
      JSON.stringify({ rL: 4 })
    );

    await results.refresh();
    results = resultsHarness.render(renderResults);
    await resultsHarness.settle();
    assert.deepStrictEqual(plain(results.mastery), { rL: 4 });

    // A failed refresh keeps in-memory mastery, surfaces the error, and writes nothing.
    storage.failRead = true;
    await results.refresh();
    results = resultsHarness.render(renderResults);
    await resultsHarness.settle();
    assert.deepStrictEqual(plain(results.mastery), { rL: 4 });
    assert.strictEqual(results.persistenceError.message, 'legacy read failed');

    assert.deepStrictEqual(storage.writes, [
      ['@mastery_日本語', JSON.stringify({ rL: 4 })],
    ]);
  });

  await runTest('failed mastery writes surface through persistenceError', async () => {
    const storage = createStorage();
    const calls = { reads: 0, writes: 0, migrations: 0 };
    const harness = createHookHarness();
    const useContrastPairs = loadHook(storage, harness, calls);
    const renderHook = () => useContrastPairs(japanesePairs(), '日本語');

    let result = harness.render(renderHook);
    await harness.settle();
    result = harness.render(renderHook);
    await harness.settle();

    storage.failWrite = true;
    result.promote('rL');
    result = await settleAll(harness, renderHook);
    assert.deepStrictEqual(plain(result.mastery), { rL: 2 });
    assert.strictEqual(result.persistenceError.message, 'legacy write failed');
    assert.strictEqual(result.persistence, 'pending');
    // Bounded: one attempt plus two retries, then the intent is kept.
    assert.strictEqual(storage.writeAttempts, 3);
    assert.deepStrictEqual(storage.writes, []);
  });

  await runTest('a failed promotion stays pending, is saved on retry, and survives a restart', async () => {
    const storage = createStorage({
      '@mastery_日本語': JSON.stringify({ rL: 3 }),
    });
    const calls = { reads: 0, writes: 0, migrations: 0 };
    const harness = createHookHarness();
    const useContrastPairs = loadHook(storage, harness, calls);
    const renderHook = () => useContrastPairs(japanesePairs(), '日本語');

    let result = await settleAll(harness, renderHook);
    assert.strictEqual(result.persistence, 'saved');

    storage.failWrite = true;
    result.promote('rL');
    result = await settleAll(harness, renderHook);
    assert.deepStrictEqual(plain(result.mastery), { rL: 4 });
    assert.strictEqual(result.persistence, 'pending');
    assert.strictEqual(storage.values.get('@mastery_日本語'), JSON.stringify({ rL: 3 }));

    // Storage recovers with no further mutation: the retry saves the intent.
    storage.failWrite = false;
    await result.retryPendingSave();
    result = await settleAll(harness, renderHook);
    assert.strictEqual(result.persistence, 'saved');
    assert.deepStrictEqual(storage.writes, [
      ['@mastery_日本語', JSON.stringify({ rL: 4 })],
    ]);

    const restartHarness = createHookHarness();
    const useRestarted = loadHook(storage, restartHarness, calls);
    const restarted = await settleAll(restartHarness, () =>
      useRestarted(japanesePairs(), '日本語')
    );
    assert.deepStrictEqual(plain(restarted.mastery), { rL: 4 });
  });

  await runTest('a transient write failure recovers within the retry budget', async () => {
    const storage = createStorage();
    const calls = { reads: 0, writes: 0, migrations: 0 };
    const harness = createHookHarness();
    const useContrastPairs = loadHook(storage, harness, calls);
    const renderHook = () => useContrastPairs(japanesePairs(), '日本語');

    let result = await settleAll(harness, renderHook);
    storage.failWrites = 2;
    result.promote('rL');
    result = await settleAll(harness, renderHook);
    assert.strictEqual(result.persistence, 'saved');
    assert.deepStrictEqual(storage.writes, [
      ['@mastery_日本語', JSON.stringify({ rL: 2 })],
    ]);
  });

  await runTest('overlapping saves write one at a time and an older snapshot never lands after a newer one', async () => {
    const storage = createStorage();
    const calls = { reads: 0, writes: 0, migrations: 0 };
    const harness = createHookHarness();
    const useContrastPairs = loadHook(storage, harness, calls);
    const renderHook = () => useContrastPairs(japanesePairs(), '日本語');

    let result = await settleAll(harness, renderHook);
    storage.holdWrites = true;
    result.promote('rL');
    result = harness.render(renderHook);
    await harness.settle();
    result.promote('rL');
    result = harness.render(renderHook);
    await harness.settle();
    result.promote('rL');
    result = harness.render(renderHook);
    await harness.settle();
    // Only the first write is in flight; later promotions wait as one intent.
    assert.strictEqual(storage.heldWrites.length, 1);

    storage.holdWrites = false;
    storage.heldWrites.shift()();
    result = await settleAll(harness, renderHook);
    assert.deepStrictEqual(storage.writes, [
      ['@mastery_日本語', JSON.stringify({ rL: 2 })],
      ['@mastery_日本語', JSON.stringify({ rL: 4 })],
    ]);
    assert.strictEqual(result.persistence, 'saved');
  });

  await runTest('malformed stored mastery is blocked, never read as empty, and never overwritten', async () => {
    for (const raw of ['{"rL":7,"bV":5', '[["rL",2]]', '"text"']) {
      const storage = createStorage({ '@mastery_日本語': raw });
      const calls = { reads: 0, writes: 0, migrations: 0 };
      const harness = createHookHarness();
      const useContrastPairs = loadHook(storage, harness, calls);
      const renderHook = () => useContrastPairs(japanesePairs(), '日本語');

      let result = await settleAll(harness, renderHook);
      assert.strictEqual(result.isLoading, false);
      assert.strictEqual(result.persistence, 'blocked');
      assert.strictEqual(result.persistenceError.message, 'Stored mastery is malformed');

      result.promote('rL');
      result = await settleAll(harness, renderHook);
      await result.refresh();
      result = await settleAll(harness, renderHook);
      result.promote('rL');
      result = await settleAll(harness, renderHook);

      assert.strictEqual(result.persistence, 'blocked');
      assert.strictEqual(storage.writeAttempts, 0);
      assert.strictEqual(storage.values.get('@mastery_日本語'), raw);
    }
  });

  await runTest('mastery pending for a category is not replaced by older storage when the category is reopened', async () => {
    const storage = createStorage({
      '@mastery_日本語': JSON.stringify({ rL: 3 }),
    });
    const calls = { reads: 0, writes: 0, migrations: 0 };
    const harness = createHookHarness();
    const useContrastPairs = loadHook(storage, harness, calls);
    let category = '日本語';
    const renderHook = () => useContrastPairs(japanesePairs(), category);

    let result = await settleAll(harness, renderHook);
    storage.failWrite = true;
    result.promote('rL');
    result = await settleAll(harness, renderHook);
    assert.strictEqual(result.persistence, 'pending');

    category = '中文';
    result = await settleAll(harness, renderHook);
    assert.deepStrictEqual(plain(result.mastery), {});
    category = '日本語';
    result = await settleAll(harness, renderHook);
    assert.deepStrictEqual(plain(result.mastery), { rL: 4 });

    storage.failWrite = false;
    await result.retryPendingSave();
    assert.strictEqual(storage.values.get('@mastery_日本語'), JSON.stringify({ rL: 4 }));
    assert.strictEqual(storage.values.has('@mastery_中文'), false);
  });

  await runTest('saved final-tier completion (level 7) is read, protected, and never rewritten by reads', async () => {
    const storage = createStorage({
      '@mastery_日本語': JSON.stringify({ rL: 7 }),
    });
    const calls = { reads: 0, writes: 0, migrations: 0 };
    const harness = createHookHarness();
    const useContrastPairs = loadHook(storage, harness, calls);
    const renderHook = () => useContrastPairs(japanesePairs(), '日本語');

    let result = harness.render(renderHook);
    await harness.settle();
    result = harness.render(renderHook);
    await harness.settle();
    assert.deepStrictEqual(plain(result.mastery), { rL: 7 });
    assert.deepStrictEqual(storage.writes, []);

    const failing = createStorage(
      { '@mastery_日本語': JSON.stringify({ rL: 7 }) },
      true
    );
    const failingHarness = createHookHarness();
    const useFailing = loadHook(failing, failingHarness, calls);
    const renderFailing = () => useFailing(japanesePairs(), '日本語');
    let failed = failingHarness.render(renderFailing);
    await failingHarness.settle();
    failed = failingHarness.render(renderFailing);
    failed.promote('rL');
    failingHarness.render(renderFailing);
    await failingHarness.settle();
    failingHarness.render(renderFailing);
    assert.deepStrictEqual(failing.writes, []);
    assert.strictEqual(
      failing.values.get('@mastery_日本語'),
      JSON.stringify({ rL: 7 })
    );
  });

  await runTest('completing the final tier persists level 7 and advancing stops there', async () => {
    const storage = createStorage({
      '@mastery_日本語': JSON.stringify({ rL: 6 }),
    });
    const calls = { reads: 0, writes: 0, migrations: 0 };
    const harness = createHookHarness();
    const useContrastPairs = loadHook(storage, harness, calls);
    const renderHook = () => useContrastPairs(japanesePairs(), '日本語');

    let result = harness.render(renderHook);
    await harness.settle();
    result = harness.render(renderHook);
    result.promote('rL');
    result = harness.render(renderHook);
    await harness.settle();
    assert.deepStrictEqual(plain(result.mastery), { rL: 7 });
    assert.deepStrictEqual(storage.writes, [
      ['@mastery_日本語', JSON.stringify({ rL: 7 })],
    ]);

    result.promote('rL');
    result = harness.render(renderHook);
    await harness.settle();
    assert.deepStrictEqual(plain(result.mastery), { rL: 7 });
    assert.ok(storage.writes.every(([, value]) => JSON.parse(value).rL <= 7));

    await result.resetMastery();
    result = harness.render(renderHook);
    await harness.settle();
    result = harness.render(renderHook);
    assert.deepStrictEqual(plain(result.mastery), {});
    assert.strictEqual(storage.values.has('@mastery_日本語'), false);
  });

  await runTest('rebinding never carries level 7 to another category key', async () => {
    const storage = createStorage({
      '@mastery_日本語': JSON.stringify({ rL: 7 }),
      '@mastery_한국어': JSON.stringify({ rL: 2 }),
    });
    const calls = { reads: 0, writes: 0, migrations: 0 };
    const harness = createHookHarness();
    const useContrastPairs = loadHook(storage, harness, calls);
    let category = '日本語';
    const renderHook = () => useContrastPairs(japanesePairs(), category);

    let result = harness.render(renderHook);
    await harness.settle();
    harness.render(renderHook);
    category = '한국어';
    result = harness.render(renderHook);
    await harness.settle();
    result = harness.render(renderHook);
    await harness.settle();
    harness.render(renderHook);
    assert.deepStrictEqual(plain(result.mastery), { rL: 2 });
    assert.deepStrictEqual(storage.writes, []);
  });

  // ── PR #25 review: persistence safety ────────────────────────────────────

  await runTest('unsaved mastery is kept per category: a failed write for one is not discarded by a change to another', async () => {
    const storage = createStorage({
      '@mastery_日本語': JSON.stringify({ rL: 3 }),
      '@mastery_中文': JSON.stringify({ rL: 1 }),
    });
    const calls = { reads: 0, writes: 0, migrations: 0 };
    const harness = createHookHarness();
    const useContrastPairs = loadHook(storage, harness, calls);
    let category = '日本語';
    const renderHook = () => useContrastPairs(japanesePairs(), category);

    let result = await settleAll(harness, renderHook);
    storage.failWrite = true;
    result.promote('rL');
    result = await settleAll(harness, renderHook);

    category = '中文';
    result = await settleAll(harness, renderHook);
    result.promote('rL');
    result = await settleAll(harness, renderHook);
    assert.strictEqual(result.persistence, 'pending');
    assert.deepStrictEqual(storage.writes, []);

    storage.failWrite = false;
    await result.retryPendingSave();
    result = await settleAll(harness, renderHook);
    assert.strictEqual(result.persistence, 'saved');
    assert.strictEqual(storage.values.get('@mastery_日本語'), JSON.stringify({ rL: 4 }));
    assert.strictEqual(storage.values.get('@mastery_中文'), JSON.stringify({ rL: 2 }));

    for (const [label, expected] of [['日本語', { rL: 4 }], ['中文', { rL: 2 }]]) {
      const restartHarness = createHookHarness();
      const useRestarted = loadHook(storage, restartHarness, calls);
      const restarted = await settleAll(restartHarness, () => useRestarted(japanesePairs(), label));
      assert.deepStrictEqual(plain(restarted.mastery), expected, label);
    }
  });

  await runTest('a success for one category does not report saved while another is still unsaved', async () => {
    const storage = createStorage();
    const calls = { reads: 0, writes: 0, migrations: 0 };
    const harness = createHookHarness();
    const useContrastPairs = loadHook(storage, harness, calls);
    let category = '日本語';
    const renderHook = () => useContrastPairs(japanesePairs(), category);

    let result = await settleAll(harness, renderHook);
    const realSetItem = storage.setItem.bind(storage);
    storage.setItem = async (key, value) => {
      if (key === '@mastery_日本語') throw new Error('legacy write failed');
      return realSetItem(key, value);
    };
    result.promote('rL');
    result = await settleAll(harness, renderHook);

    category = '中文';
    result = await settleAll(harness, renderHook);
    result.promote('rL');
    result = await settleAll(harness, renderHook);
    assert.strictEqual(storage.values.get('@mastery_中文'), JSON.stringify({ rL: 2 }));
    assert.strictEqual(result.persistence, 'pending', '日本語 is still unsaved');
    assert.strictEqual(result.saveNeedsAttention, true);

    storage.setItem = realSetItem;
    await result.retryPendingSave();
    result = await settleAll(harness, renderHook);
    assert.strictEqual(result.persistence, 'saved');
    assert.strictEqual(result.saveNeedsAttention, false);
    assert.strictEqual(storage.values.get('@mastery_日本語'), JSON.stringify({ rL: 2 }));
  });

  await runTest('a write in flight when mastery is reset cannot recreate the cleared progress', async () => {
    const storage = createStorage({
      '@mastery_日本語': JSON.stringify({ rL: 3 }),
    });
    const calls = { reads: 0, writes: 0, migrations: 0 };
    const harness = createHookHarness();
    const useContrastPairs = loadHook(storage, harness, calls);
    const renderHook = () => useContrastPairs(japanesePairs(), '日本語');

    let result = await settleAll(harness, renderHook);
    storage.holdWrites = true;
    result.promote('rL');
    result = harness.render(renderHook);
    await harness.settle();
    assert.strictEqual(storage.heldWrites.length, 1);

    const reset = result.resetMastery();
    result = harness.render(renderHook);
    await harness.settle();
    assert.deepStrictEqual(plain(harness.render(renderHook).mastery), {});

    storage.holdWrites = false;
    storage.heldWrites.shift()();
    await reset;
    result = await settleAll(harness, renderHook);
    assert.strictEqual(storage.values.has('@mastery_日本語'), false, 'storage stays reset');
    assert.strictEqual(result.persistence, 'saved');
    assert.deepStrictEqual(plain(result.mastery), {});

    const restartHarness = createHookHarness();
    const useRestarted = loadHook(storage, restartHarness, calls);
    const restarted = await settleAll(restartHarness, () => useRestarted(japanesePairs(), '日本語'));
    assert.deepStrictEqual(plain(restarted.mastery), {});
  });

  await runTest('a failed write retried after a reset does not resurrect progress, and a failed reset is itself retried', async () => {
    const storage = createStorage({
      '@mastery_日本語': JSON.stringify({ rL: 3 }),
    });
    const calls = { reads: 0, writes: 0, migrations: 0 };
    const harness = createHookHarness();
    const useContrastPairs = loadHook(storage, harness, calls);
    const renderHook = () => useContrastPairs(japanesePairs(), '日本語');

    let result = await settleAll(harness, renderHook);
    storage.failWrite = true;
    storage.failRemoves = true;
    result.promote('rL');
    result = await settleAll(harness, renderHook);
    assert.strictEqual(result.persistence, 'pending');

    await result.resetMastery();
    result = await settleAll(harness, renderHook);
    // The reset could not be written either: it is the pending intent now.
    assert.strictEqual(result.persistence, 'pending');
    assert.deepStrictEqual(plain(result.mastery), {});
    assert.strictEqual(storage.values.get('@mastery_日本語'), JSON.stringify({ rL: 3 }));

    storage.failWrite = false;
    storage.failRemoves = false;
    await result.retryPendingSave();
    result = await settleAll(harness, renderHook);
    assert.strictEqual(storage.values.has('@mastery_日本語'), false);
    assert.deepStrictEqual(storage.writes, [], 'the pre-reset promotion was never written');
    assert.strictEqual(result.persistence, 'saved');
  });

  await runTest('a stored map with an invalid entry keeps its valid levels readable and is never rewritten', async () => {
    for (const raw of [
      '{"rL":3,"bV":9}',
      '{"rL":3,"bV":"4"}',
      '{"rL":3,"bV":0,"wV":2.5}',
      '{"rL":3,"bV":null}',
    ]) {
      const storage = createStorage({ '@mastery_日本語': raw });
      const calls = { reads: 0, writes: 0, migrations: 0 };
      const harness = createHookHarness();
      const useContrastPairs = loadHook(storage, harness, calls);
      const renderHook = () => useContrastPairs(japanesePairs(), '日本語');

      let result = await settleAll(harness, renderHook);
      assert.strictEqual(result.persistence, 'blocked', raw);
      assert.strictEqual(result.saveNeedsAttention, true);
      assert.deepStrictEqual(plain(result.mastery), { rL: 3 }, 'valid levels stay readable');

      result.promote('rL');
      result = await settleAll(harness, renderHook);
      await result.refresh();
      result = await settleAll(harness, renderHook);
      assert.strictEqual(storage.writeAttempts, 0, raw);
      assert.strictEqual(storage.values.get('@mastery_日本語'), raw);
      assert.strictEqual(result.persistence, 'blocked');
    }
  });

  await runTest('persistence is pending while a write is in flight and saved only once the latest mutation lands', async () => {
    const storage = createStorage();
    const calls = { reads: 0, writes: 0, migrations: 0 };
    const harness = createHookHarness();
    const useContrastPairs = loadHook(storage, harness, calls);
    const renderHook = () => useContrastPairs(japanesePairs(), '日本語');

    let result = await settleAll(harness, renderHook);
    assert.strictEqual(result.persistence, 'saved');

    storage.holdWrites = true;
    result.promote('rL');
    result = await settleAll(harness, renderHook);
    assert.strictEqual(result.persistence, 'pending', 'not saved before the write is acknowledged');
    // An ordinary write in flight is not a problem to show the learner.
    assert.strictEqual(result.saveNeedsAttention, false);

    result.promote('rL');
    result = await settleAll(harness, renderHook);
    storage.heldWrites.shift()();
    result = await settleAll(harness, renderHook);
    assert.strictEqual(result.persistence, 'pending', 'the first write landing does not cover the second mutation');

    storage.holdWrites = false;
    storage.heldWrites.shift()();
    result = await settleAll(harness, renderHook);
    assert.strictEqual(result.persistence, 'saved');
    assert.strictEqual(storage.values.get('@mastery_日本語'), JSON.stringify({ rL: 3 }));
  });

  await runTest('a read issued before a write was acknowledged cannot rehydrate the older value and write it back', async () => {
    const storage = createStorage({
      '@mastery_日本語': JSON.stringify({ rL: 3 }),
    });
    const calls = { reads: 0, writes: 0, migrations: 0 };
    const harness = createHookHarness();
    const useContrastPairs = loadHook(storage, harness, calls);
    let category = '日本語';
    const renderHook = () => useContrastPairs(japanesePairs(), category);

    let result = await settleAll(harness, renderHook);
    storage.holdWrites = true;
    result.promote('rL');
    result = harness.render(renderHook);
    await harness.settle();
    assert.strictEqual(storage.heldWrites.length, 1);

    // Leave and reopen the category; its read observes storage before the write.
    category = '中文';
    result = await settleAll(harness, renderHook);
    storage.holdReads = true;
    category = '日本語';
    harness.render(renderHook);
    await harness.settle();
    assert.strictEqual(storage.heldReads.length, 1);

    // The write is acknowledged, then the older read is delivered.
    storage.holdWrites = false;
    storage.heldWrites.shift()();
    await harness.settle();
    storage.holdReads = false;
    storage.heldReads.splice(0).forEach((release) => release());
    result = await settleAll(harness, renderHook);
    assert.deepStrictEqual(plain(result.mastery), { rL: 4 });

    result.promote('bV');
    result = await settleAll(harness, renderHook);
    assert.strictEqual(
      storage.values.get('@mastery_日本語'),
      JSON.stringify({ rL: 4, bV: 2 })
    );
  });

  await runTest('one category mutated continuously cannot starve another category\'s pending write', async () => {
    const storage = createStorage();
    const calls = { reads: 0, writes: 0, migrations: 0 };
    const harness = createHookHarness();
    const useContrastPairs = loadHook(storage, harness, calls);
    let category = '日本語';
    const renderHook = () => useContrastPairs(japanesePairs(), category);

    let result = await settleAll(harness, renderHook);
    storage.holdWrites = true;
    result.promote('rL'); // 日本語 write is held in flight
    result = harness.render(renderHook);
    await harness.settle();
    category = '中文';
    result = await settleAll(harness, renderHook);
    result.promote('rL'); // 中文 waits its turn
    result = await settleAll(harness, renderHook);
    category = '日本語';
    result = await settleAll(harness, renderHook);

    // Mutate 日本語 again before each of its writes is acknowledged.
    for (let i = 0; i < 3; i += 1) {
      result.promote('bV');
      result = harness.render(renderHook);
      await harness.settle();
      storage.heldWrites.shift()();
      await harness.settle();
      await harness.settle();
      if (storage.values.has('@mastery_中文')) break;
    }
    const keysWritten = storage.writes.map(([key]) => key);
    assert.ok(
      keysWritten.indexOf('@mastery_中文') !== -1 && keysWritten.indexOf('@mastery_中文') <= 1,
      `中文 is written on its turn, got ${keysWritten.join(',')}`
    );
    storage.holdWrites = false;
    storage.heldWrites.splice(0).forEach((release) => release());
    await settleAll(harness, renderHook);
  });

  await runTest('the first render after a mutation is already pending', async () => {
    const storage = createStorage();
    const calls = { reads: 0, writes: 0, migrations: 0 };
    const harness = createHookHarness();
    const useContrastPairs = loadHook(storage, harness, calls);
    const renderHook = () => useContrastPairs(japanesePairs(), '日本語');

    let result = await settleAll(harness, renderHook);
    storage.holdWrites = true;
    result.promote('rL');
    result = harness.render(renderHook);
    assert.deepStrictEqual(plain(result.mastery), { rL: 2 });
    assert.strictEqual(result.persistence, 'pending');
    storage.holdWrites = false;
    await harness.settle();
    storage.heldWrites.splice(0).forEach((release) => release());
    result = await settleAll(harness, renderHook);
    assert.strictEqual(result.persistence, 'saved');
  });

  // ── explicit recovery of blocked mastery ─────────────────────────────────

  await runTest('blocked promotion survives validation, replacement and L1 changes without a reset', async () => {
    for (const phase of ['validation', 'replacement', 'rebind', 'placement']) {
      const raw = '{"rL":3,"bad":0}';
      const storage = createStorage({ '@mastery_日本語': raw });
      const harness = createHookHarness();
      const use = loadHook(storage, harness, {});
      let category = '日本語';
      const render = () => use(japanesePairs(), category);
      let current = await settleAll(harness, render);
      if (phase === 'rebind') {
        current.promote('rL');
        await settleAll(harness, render);
        category = '中文';
        await settleAll(harness, render);
        category = '日本語';
        current = await settleAll(harness, render);
      }
      const plan = await current.prepareRecovery();
      storage.holdReads = phase === 'validation';
      storage.holdWrites = phase === 'replacement' || phase === 'placement';
      const done = current.applyRecovery(plan);
      await harness.settle();
      if (phase === 'placement') current.setPlacementLevels({ rL: 2 });
      else if (phase !== 'rebind') current.promote('rL');
      current = await settleAll(harness, render);
      const expected = phase === 'placement' ? 2 : 4;
      assert.equal(current.mastery.rL, expected, phase);
      storage.holdReads = storage.holdWrites = false;
      [...storage.heldReads, ...storage.heldWrites].forEach(release => release());
      await done;
      current = await settleAll(harness, render);
      assert.equal(current.mastery.rL, expected, phase);
      assert.equal(current.persistence, 'saved');
      assert.equal(storage.values.get('@mastery_日本語'), JSON.stringify({ rL: expected }), phase);
      assert.equal(storage.values.get(plan.backupKey), raw);
      assert.equal(storage.values.has('@mastery_中文'), false);
    }
  });

  await runTest('mastery recovery backs up the exact bytes, keeps valid levels and session progress, and touches no other category', async () => {
    const raw = '{"rL":3,"bV":9,"wV":"x"}';
    const other = JSON.stringify({ rL: 5 });
    const storage = createStorage({ '@mastery_日本語': raw, '@mastery_中文': other });
    const calls = { reads: 0, writes: 0, migrations: 0 };
    const harness = createHookHarness();
    const useContrastPairs = loadHook(storage, harness, calls);
    const renderHook = () => useContrastPairs(japanesePairs(), '日本語');

    let result = await settleAll(harness, renderHook);
    assert.strictEqual(result.persistence, 'blocked');
    result.promote('rL'); // progress made while saving is blocked
    result = await settleAll(harness, renderHook);
    assert.deepStrictEqual(plain(result.mastery), { rL: 4 });

    const plan = await result.prepareRecovery();
    assert.deepStrictEqual(plain(plan), {
      raw,
      backupKey: '@recoveryBackup_1_@mastery_日本語',
      keptCount: 1,
    });
    assert.strictEqual(storage.values.get(plan.backupKey), raw);
    assert.strictEqual(storage.values.get('@mastery_日本語'), raw, 'preparing changes nothing else');
    assert.strictEqual(storage.writeAttempts, 1, 'only the backup was written');

    await result.applyRecovery(plan);
    result = await settleAll(harness, renderHook);
    assert.strictEqual(result.persistence, 'saved');
    assert.deepStrictEqual(plain(result.mastery), { rL: 4 });
    assert.strictEqual(storage.values.get('@mastery_日本語'), JSON.stringify({ rL: 4 }));
    assert.strictEqual(storage.values.get(plan.backupKey), raw, 'backup preserved');
    assert.strictEqual(storage.values.get('@mastery_中文'), other);

    const restartHarness = createHookHarness();
    const useRestarted = loadHook(storage, restartHarness, calls);
    const restarted = await settleAll(restartHarness, () => useRestarted(japanesePairs(), '日本語'));
    assert.deepStrictEqual(plain(restarted.mastery), { rL: 4 });
    assert.strictEqual(restarted.persistence, 'saved');
    assert.strictEqual(await restarted.prepareRecovery(), null, 'nothing left to recover');
  });

  await runTest('unreadable mastery recovers to an empty record; failures change nothing and stay blocked', async () => {
    const raw = '{"rL":7,"bV":5';
    const storage = createStorage({ '@mastery_日本語': raw });
    const calls = { reads: 0, writes: 0, migrations: 0 };
    const harness = createHookHarness();
    const useContrastPairs = loadHook(storage, harness, calls);
    const renderHook = () => useContrastPairs(japanesePairs(), '日本語');
    let result = await settleAll(harness, renderHook);

    // Backup write rejected.
    storage.failWrite = true;
    let error;
    await result.prepareRecovery().catch((caught) => (error = caught));
    assert.ok(error);
    assert.strictEqual(storage.values.get('@mastery_日本語'), raw);
    storage.failWrite = false;

    const plan = await result.prepareRecovery();
    assert.strictEqual(plan.keptCount, 0);

    // Replacement rejected.
    storage.failWrite = true;
    error = undefined;
    await result.applyRecovery(plan).catch((caught) => (error = caught));
    assert.ok(error);
    result = await settleAll(harness, renderHook);
    assert.strictEqual(storage.values.get('@mastery_日本語'), raw);
    assert.strictEqual(result.persistence, 'blocked');
    storage.failWrite = false;

    // The stored value changed after the plan was made: refused.
    storage.values.set('@mastery_日本語', '{"rL":2}');
    error = undefined;
    await result.applyRecovery(plan).catch((caught) => (error = caught));
    assert.match(error.message, /changed since recovery was prepared/);
    assert.strictEqual(storage.values.get('@mastery_日本語'), '{"rL":2}');
    storage.values.set('@mastery_日本語', raw);

    await result.applyRecovery(plan);
    result = await settleAll(harness, renderHook);
    assert.strictEqual(storage.values.get('@mastery_日本語'), '{}');
    assert.strictEqual(storage.values.get(plan.backupKey), raw);
    assert.strictEqual(result.persistence, 'saved');
    assert.deepStrictEqual(plain(result.mastery), {});

    result.promote('rL');
    result = await settleAll(harness, renderHook);
    assert.strictEqual(storage.values.get('@mastery_日本語'), JSON.stringify({ rL: 2 }));
  });

  await runTest('recovery never restores levels a placement taken while blocked replaced', async () => {
    const raw = '{"rL":7,"bV":6,"bad":0}';
    const storage = createStorage({ '@mastery_日本語': raw });
    const calls = { reads: 0, writes: 0, migrations: 0 };
    const harness = createHookHarness();
    const useContrastPairs = loadHook(storage, harness, calls);
    const renderHook = () => useContrastPairs(japanesePairs(), '日本語');

    let result = await settleAll(harness, renderHook);
    result.setPlacementLevels({ rL: 2 });
    result = await settleAll(harness, renderHook);
    await result.applyRecovery(await result.prepareRecovery());
    result = await settleAll(harness, renderHook);
    assert.deepStrictEqual(plain(result.mastery), { rL: 2 });
    assert.strictEqual(storage.values.get('@mastery_日本語'), JSON.stringify({ rL: 2 }));
    assert.strictEqual(result.persistence, 'saved');
  });

  await runTest('a reset or placement issued while recovery is applying is not overwritten by it', async () => {
    const raw = '{"rL":3,"bad":0}';
    const storage = createStorage({ '@mastery_日本語': raw });
    const calls = { reads: 0, writes: 0, migrations: 0 };
    const harness = createHookHarness();
    const useContrastPairs = loadHook(storage, harness, calls);
    const renderHook = () => useContrastPairs(japanesePairs(), '日本語');

    let result = await settleAll(harness, renderHook);
    const plan = await result.prepareRecovery();
    // Pause recovery's validation reads, then reset and place through the writer.
    storage.holdReads = true;
    const applying = result.applyRecovery(plan).catch((error) => error);
    await harness.settle();
    const reset = result.resetMastery();
    result = harness.render(renderHook);
    result.setPlacementLevels({ rL: 2 });
    result = harness.render(renderHook);
    await harness.settle();

    storage.holdReads = false;
    for (let i = 0; i < 6; i += 1) {
      storage.heldReads.splice(0).forEach((release) => release());
      await harness.settle();
    }
    await applying;
    await reset;
    result = await settleAll(harness, renderHook);
    assert.strictEqual(storage.values.get('@mastery_日本語'), JSON.stringify({ rL: 2 }));
    assert.deepStrictEqual(plain(result.mastery), { rL: 2 });
    assert.strictEqual(result.persistence, 'saved');
  });

  await runTest('a recovery prepared for one category is refused after switching to another', async () => {
    const raw = '{"rL":3,"bad":0}';
    const storage = createStorage({ '@mastery_日本語': raw });
    const calls = { reads: 0, writes: 0, migrations: 0 };
    const harness = createHookHarness();
    const useContrastPairs = loadHook(storage, harness, calls);
    let category = '日本語';
    const renderHook = () => useContrastPairs(japanesePairs(), category);

    let result = await settleAll(harness, renderHook);
    result.promote('rL');
    result = await settleAll(harness, renderHook);
    const plan = await result.prepareRecovery();
    const applyForJapanese = result.applyRecovery;

    category = '中文';
    await settleAll(harness, renderHook);
    let error;
    await applyForJapanese(plan).catch((caught) => (error = caught));
    assert.ok(error, 'refused');
    assert.strictEqual(storage.values.get('@mastery_日本語'), raw, 'left blocked and intact');
    assert.strictEqual(storage.values.has('@mastery_中文'), false);
  });

  await runTest('a replacement that committed but was reported as failed is finished by trying again', async () => {
    const raw = '{"rL":3,"bad":0}';
    const storage = createStorage({ '@mastery_日本語': raw });
    const calls = { reads: 0, writes: 0, migrations: 0 };
    const harness = createHookHarness();
    const useContrastPairs = loadHook(storage, harness, calls);
    const renderHook = () => useContrastPairs(japanesePairs(), '日本語');

    let result = await settleAll(harness, renderHook);
    result.promote('rL');
    result = await settleAll(harness, renderHook);
    const plan = await result.prepareRecovery();
    const setItem = storage.setItem.bind(storage);
    storage.setItem = async (key, value) => {
      await setItem(key, value);
      throw new Error('acknowledgement lost');
    };
    await result.applyRecovery(plan).catch(() => {});
    storage.setItem = setItem;
    result = await settleAll(harness, renderHook);
    assert.strictEqual(result.persistence, 'blocked', 'not reported as recovered');

    // Trying again finds a valid record and simply resumes from it.
    assert.strictEqual(await result.prepareRecovery(), null);
    result = await settleAll(harness, renderHook);
    assert.strictEqual(result.persistence, 'saved');
    assert.deepStrictEqual(plain(result.mastery), { rL: 4 });
    assert.strictEqual(storage.values.get('@mastery_日本語'), JSON.stringify({ rL: 4 }));
  });

  await runTest('only matching replacement bytes authorize newer progress after a lost acknowledgement', async () => {
    for (const unrelated of [false, true]) {
      const key = '@mastery_日本語';
      const storage = createStorage({ [key]: '{"rL":3,"bad":0}' });
      const harness = createHookHarness();
      const use = loadHook(storage, harness, {});
      const render = () => use(japanesePairs(), '日本語');
      let current = await settleAll(harness, render);
      const plan = await current.prepareRecovery();
      const write = storage.setItem.bind(storage);
      storage.setItem = async (k, value) => {
        current.promote('rL');
        await write(k, unrelated ? '{"rL":6}' : value);
        throw new Error('lost ack');
      };
      await assert.rejects(current.applyRecovery(plan), /lost ack/);
      storage.setItem = write;
      assert.equal(await current.prepareRecovery(), null);
      current = await settleAll(harness, render);
      assert.equal(current.mastery.rL, unrelated ? 6 : 4);
      assert.equal(JSON.parse(storage.values.get(key)).rL, current.mastery.rL);
      assert.equal(current.persistence, 'saved');
    }
  });

  await runTest('readback after rejected recovery cannot acknowledge a placement', async () => {
    const key = '@mastery_日本語';
    const storage = createStorage({ [key]: '{"rL":7,"bad":0}' });
    const harness = createHookHarness();
    const use = loadHook(storage, harness, {});
    const render = () => use(japanesePairs(), '日本語');
    const current = await settleAll(harness, render);
    const receipt = current.setPlacementLevels({ rL: 2 });
    let saved = false;
    receipt.saved.then(result => { saved = result; });
    const plan = await current.prepareRecovery();
    const write = storage.setItem.bind(storage);
    storage.setItem = async (k, value) => {
      await write(k, value);
      throw new Error('rejected');
    };
    await assert.rejects(current.applyRecovery(plan), /rejected/);
    await current.prepareRecovery();
    await settleAll(harness, render);
    assert.equal(saved, false);
    storage.setItem = write;
    await current.retryPendingSave();
    assert.equal(saved, true);
    assert.equal(storage.values.get(key), '{"rL":2}');
  });

  await runTest('mastery blocked by a failed read is unblocked by recovery once storage is readable', async () => {
    const storage = createStorage({ '@mastery_日本語': JSON.stringify({ rL: 3 }) }, true);
    const calls = { reads: 0, writes: 0, migrations: 0 };
    const harness = createHookHarness();
    const useContrastPairs = loadHook(storage, harness, calls);
    const renderHook = () => useContrastPairs(japanesePairs(), '日本語');

    let result = await settleAll(harness, renderHook);
    assert.strictEqual(result.persistence, 'blocked');
    let error;
    await result.prepareRecovery().catch((caught) => (error = caught));
    assert.ok(error, 'still unreadable: recovery reports failure');

    storage.failRead = false;
    assert.strictEqual(await result.prepareRecovery(), null);
    result = await settleAll(harness, renderHook);
    assert.strictEqual(result.persistence, 'saved');
    assert.deepStrictEqual(plain(result.mastery), { rL: 3 });
    assert.strictEqual(storage.writeAttempts, 0);
  });

  await runTest('placement writes per-contrast practice tiers and can never record level 7', async () => {
    const storage = createStorage({
      '@mastery_日本語': JSON.stringify({ rL: 7, bV: 5 }),
    });
    const calls = { reads: 0, writes: 0, migrations: 0 };
    const harness = createHookHarness();
    const useContrastPairs = loadHook(storage, harness, calls);
    const renderHook = () => useContrastPairs(japanesePairs(), '日本語');

    let result = harness.render(renderHook);
    await harness.settle();
    result = harness.render(renderHook);
    result.setPlacementLevels({ rL: 7, bV: 3, sTheta: 0 });
    result = harness.render(renderHook);
    await harness.settle();
    assert.deepStrictEqual(plain(result.mastery), { rL: 6, bV: 3, sTheta: 1 });
    assert.deepStrictEqual(storage.writes, [
      ['@mastery_日本語', JSON.stringify({ rL: 6, bV: 3, sTheta: 1 })],
    ]);
  });
})();
