import { requireNativeModule } from 'expo';
import { CryptoDigestAlgorithm, digestStringAsync } from 'expo-crypto';
import { openDatabaseAsync, type SQLiteDatabase } from 'expo-sqlite';
import type { PairId } from '@/src/domain/identity';
import { validatePairLedger, type PairPracticeLedger } from '@/src/domain/pairPracticeLedger';
import {
  createPairManifest, decodePairJournal, encodePairJournal, needsPreparation,
  settlementTarget, UnsupportedPairJournalError, validatePublication, verifyPairBaseline,
  type PairJournal, type PairLedgerRead, type PairLedgerStore,
} from './pairLedgerContract';
import { createPairSchema, inspectPairSchema } from './pairLedgerSchema';

class DigestFailure extends Error {}

async function sha256(text: string) {
  try {
    const hex = await digestStringAsync(CryptoDigestAlgorithm.SHA256, text);
    if (!/^[a-f0-9]{64}$/.test(hex)) throw new Error('Malformed SHA-256 result');
    return hex;
  } catch (error) {
    throw new DigestFailure('Ledger digest failed', { cause: error });
  }
}

interface Metadata {
  ledger_version: number;
  revision: number;
  reset_epoch: number;
  pair_count: number;
  ledger_checksum: string;
  pending_checksum: string | null;
}

interface PairRow {
  pair_id: string;
  total_duration_ms: number;
  history_status: string;
  source_checkpoints_json: string;
}

async function readState(db: SQLiteDatabase): Promise<PairLedgerRead> {
  const state = await inspectPairSchema(db);
  if (state !== 'ready') return { state };
  const meta = await db.getFirstAsync<Metadata>('SELECT * FROM ledger_metadata');
  if (!meta) return { state: 'invalid' };
  if (meta.ledger_version !== 1) return { state: meta.ledger_version > 1 ? 'unsupported' : 'invalid' };
  const rows = await db.getAllAsync<PairRow>('SELECT * FROM pair_duration');
  const journal = await db.getFirstAsync<PairJournal & { operation_id: string }>(
    'SELECT * FROM pending_operation'
  );
  if (rows.length !== meta.pair_count || (journal?.checksum ?? null) !== meta.pending_checksum) {
    return { state: 'invalid' };
  }

  // Only decoding/validation failures classify stored data as invalid. SQL
  // and digest failures must reject so a caller can retry the same snapshot.
  try {
    const pairs = Object.fromEntries(rows.map(row => [row.pair_id, {
      totalDurationMs: row.total_duration_ms,
      historyStatus: row.history_status,
      sourceCheckpoints: JSON.parse(row.source_checkpoints_json),
    }]));
    const baseline = await verifyPairBaseline({
      version: meta.ledger_version, revision: meta.revision, resetEpoch: meta.reset_epoch, pairs,
    }, { pairCount: meta.pair_count, checksum: meta.ledger_checksum }, sha256);
    const pending = journal ? await decodePairJournal(baseline, journal, sha256) : null;
    if (pending?.operationId !== journal?.operation_id) return { state: 'invalid' };
    return { state: 'ready', baseline, pending };
  } catch (error) {
    if (error instanceof DigestFailure) throw error;
    return { state: error instanceof UnsupportedPairJournalError ? 'unsupported' : 'invalid' };
  }
}

async function install(db: SQLiteDatabase, previous: PairPracticeLedger | null, target: PairPracticeLedger) {
  const manifest = await createPairManifest(target, sha256);
  if (previous && previous.resetEpoch !== target.resetEpoch) {
    await db.runAsync('DELETE FROM pair_duration');
  }
  for (const id of Object.keys(target.pairs) as PairId[]) {
    const pair = target.pairs[id]!;
    const old = previous?.pairs[id];
    if (old === pair || (old && JSON.stringify(old) === JSON.stringify(pair))) continue;
    await db.runAsync(
      `INSERT INTO pair_duration (pair_id,total_duration_ms,history_status,source_checkpoints_json)
       VALUES (?,?,?,?) ON CONFLICT(pair_id) DO UPDATE SET
       total_duration_ms=excluded.total_duration_ms, history_status=excluded.history_status,
       source_checkpoints_json=excluded.source_checkpoints_json`,
      id, pair.totalDurationMs, pair.historyStatus, JSON.stringify(pair.sourceCheckpoints)
    );
  }
  await db.runAsync(
    `INSERT INTO ledger_metadata (id,ledger_version,revision,reset_epoch,pair_count,ledger_checksum)
     VALUES (1,?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET
     ledger_version=excluded.ledger_version, revision=excluded.revision, reset_epoch=excluded.reset_epoch,
     pair_count=excluded.pair_count, ledger_checksum=excluded.ledger_checksum, pending_checksum=NULL`,
    target.version, target.revision, target.resetEpoch, manifest.pairCount, manifest.checksum
  );
}

// Capture inputs before the first await. Otherwise queued callers could
// change the rows between manifest creation and the SQL writes.
function snapshot(ledger: PairPracticeLedger): PairPracticeLedger {
  validatePairLedger(ledger);
  return JSON.parse(JSON.stringify(ledger));
}

// Explicit opt-in only. Importing the module never opens a database.
export async function openPairLedger(): Promise<PairLedgerStore & { close(): Promise<void> }> {
  const storage = requireNativeModule<{ prepareLedgerDirectory(): Promise<string> }>('SoundwiseLocalStorage');
  const directory = await storage.prepareLedgerDirectory();
  if (typeof directory !== 'string' || !directory.startsWith('/') || !directory.endsWith('/SoundwiseLedger')) {
    throw new Error('Missing protected ledger directory');
  }
  const db = await openDatabaseAsync('pair-practice-time.db', { useNewConnection: true }, directory);
  let closed = false;
  async function close() {
    if (!closed) {
      closed = true;
      await db.closeAsync();
    }
  }
  try {
    await db.execAsync('PRAGMA busy_timeout = 500');
    const schema = await inspectPairSchema(db);
    if (schema === 'ready' || schema === 'missing') {
      const mode = await db.getFirstAsync<{ journal_mode: string }>('PRAGMA journal_mode = WAL');
      await db.execAsync('PRAGMA synchronous = FULL');
      const sync = await db.getFirstAsync<{ synchronous: number }>('PRAGMA synchronous');
      if (mode?.journal_mode !== 'wal' || sync?.synchronous !== 2) {
        throw new Error('Ledger durability settings unavailable');
      }
    }
  } catch (error) {
    await close();
    throw error;
  }

  let queue = Promise.resolve();
  function enqueue<T>(work: () => Promise<T>) {
    const result = queue.then(work);
    queue = result.then(() => undefined, () => undefined);
    return result;
  }

  function transaction<T>(write: boolean, work: (state: PairLedgerRead) => Promise<T>) {
    return enqueue(async () => {
      if (closed) throw new Error('Pair ledger closed');
      await db.execAsync(write ? 'BEGIN IMMEDIATE' : 'BEGIN');
      try {
        const result = await work(await readState(db));
        await db.execAsync('COMMIT');
        return result;
      } catch (error) {
        // Even COMMIT can fail after landing. Retire an uncertain connection.
        await db.execAsync('ROLLBACK').catch(close);
        throw error;
      }
    });
  }

  return {
    read: () => transaction(false, async state => state),
    async publish(position, value) {
      const expected = position && { ...position };
      const ledger = snapshot(value);
      return transaction(true, async state => {
        validatePublication(state, expected, ledger);
        if (state.state === 'missing') await createPairSchema(db);
        await install(db, state.state === 'ready' ? state.baseline.ledger : null, ledger);
      });
    },
    async prepare(value) {
      const operation = { ...value, target: snapshot(value.target) };
      return transaction(true, async state => {
        if (!needsPreparation(state, operation) || state.state !== 'ready') return;
        const journal = await encodePairJournal(state.baseline, operation, sha256);
        await db.runAsync(
          'INSERT INTO pending_operation (id,operation_id,payload,checksum) VALUES (1,?,?,?)',
          operation.operationId, journal.payload, journal.checksum
        );
        await db.runAsync('UPDATE ledger_metadata SET pending_checksum=? WHERE id=1', journal.checksum);
      });
    },
    settle(position, operationId, outcome) {
      const expected = { ...position };
      return transaction(true, async state => {
        const target = settlementTarget(state, expected, operationId, outcome);
        if (outcome === 'commit' && state.state === 'ready') {
          await install(db, state.baseline.ledger, target);
        } else {
          await db.runAsync('UPDATE ledger_metadata SET pending_checksum=NULL WHERE id=1');
        }
        await db.runAsync('DELETE FROM pending_operation WHERE id=1');
      });
    },
    close: () => enqueue(close),
  };
}
