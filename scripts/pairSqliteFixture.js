// Run the native adapter's SQL against a private, file-backed SQLite database.
// Only the Expo transport and digest provider are substituted.
const assert = require('node:assert/strict');
const { createHash } = require('node:crypto');
const { mkdtempSync, rmSync } = require('node:fs');
const { tmpdir } = require('node:os');
const { join } = require('node:path');
const { DatabaseSync } = require('node:sqlite');

function createFixture() {
  const directory = mkdtempSync(join(tmpdir(), 'soundwise-ledger-'));
  const filename = join(directory, 'ledger.db');
  const inspect = new DatabaseSync(filename);
  const handles = new Set([inspect]);
  let failure;

  function execute(sql, action) {
    if (!failure || !sql.includes(failure.substring)) return action();
    const { substring, after } = failure;
    failure = undefined;
    if (after) action();
    throw new Error('Injected SQLite failure: ' + substring);
  }

  const protectedPath = join(directory, 'SoundwiseLedger');
  const protection = { prepareLedgerDirectory: async () => protectedPath };
  let openCount = 0;
  async function openDatabaseAsync(name, options, path) {
    openCount++;
    assert.equal(name, 'pair-practice-time.db');
    assert.equal(path, protectedPath);
    const db = new DatabaseSync(filename);
    handles.add(db);
    return {
      async execAsync(sql) {
        return execute(sql, () => db.exec(sql));
      },
      async getFirstAsync(sql, ...params) {
        return execute(sql, () => db.prepare(sql).get(...params) ?? null);
      },
      async getAllAsync(sql, ...params) {
        return execute(sql, () => db.prepare(sql).all(...params));
      },
      async runAsync(sql, ...params) {
        return execute(sql, () => {
          const { changes, lastInsertRowid } = db.prepare(sql).run(...params);
          return { changes, lastInsertRowId: lastInsertRowid };
        });
      },
      async closeAsync() {
        db.close();
        handles.delete(db);
      },
    };
  }

  return {
    filename,
    inspect,
    get openCount() { return openCount; },
    mocks: {
      expo: { requireNativeModule(name) {
        assert.equal(name, 'SoundwiseLocalStorage');
        return protection;
      } },
      'expo-sqlite': { openDatabaseAsync },
      'expo-crypto': {
        CryptoDigestAlgorithm: { SHA256: 'SHA-256' },
        async digestStringAsync(algorithm, text) {
          if (algorithm !== 'SHA-256') throw new Error('Expected SHA-256');
          return createHash('sha256').update(text, 'utf8').digest('hex');
        },
      },
    },
    fail(substring, after = false) {
      failure = { substring, after };
    },
    close() {
      for (const db of handles) db.close();
      handles.clear();
      rmSync(directory, { recursive: true, force: true });
    },
  };
}

module.exports = { createFixture };
