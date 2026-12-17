import type { SQLiteDatabase } from 'expo-sqlite';

const tables = [
  `CREATE TABLE ledger_metadata (
    id INTEGER PRIMARY KEY CHECK (id = 1),
    ledger_version INTEGER NOT NULL,
    revision INTEGER NOT NULL CHECK (typeof(revision) = 'integer' AND revision BETWEEN 0 AND 9007199254740991),
    reset_epoch INTEGER NOT NULL CHECK (typeof(reset_epoch) = 'integer' AND reset_epoch BETWEEN 0 AND 9007199254740991),
    pair_count INTEGER NOT NULL CHECK (typeof(pair_count) = 'integer' AND pair_count >= 0),
    ledger_checksum TEXT NOT NULL,
    pending_checksum TEXT
  )`,
  `CREATE TABLE pair_duration (
    pair_id TEXT PRIMARY KEY NOT NULL,
    total_duration_ms INTEGER NOT NULL CHECK (typeof(total_duration_ms) = 'integer' AND total_duration_ms BETWEEN 0 AND 9007199254740991),
    history_status TEXT NOT NULL CHECK (history_status IN ('complete','partial','uncertain')),
    source_checkpoints_json TEXT NOT NULL
  )`,
  `CREATE TABLE pending_operation (
    id INTEGER PRIMARY KEY CHECK (id = 1),
    operation_id TEXT NOT NULL,
    payload TEXT NOT NULL,
    checksum TEXT NOT NULL
  )`,
];

// Schema and first publication share a transaction. Version 1 with no
// metadata is damaged, even when no pair rows or pending operations survive.
export async function inspectPairSchema(db: SQLiteDatabase) {
  const version = await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version');
  if (!version) throw new Error('Cannot read ledger schema version');
  if (version.user_version > 1) return 'unsupported';
  const objects = await db.getAllAsync<{ sql: string }>(
    "SELECT sql FROM sqlite_master WHERE name NOT GLOB 'sqlite_*'"
  );
  if (version.user_version === 0 && objects.length === 0) return 'missing';
  if (version.user_version !== 1 || objects.length !== tables.length ||
      !tables.every(sql => objects.some(row => row.sql === sql))) return 'invalid';
  return 'ready';
}

export async function createPairSchema(db: SQLiteDatabase) {
  for (const sql of tables) await db.execAsync(sql);
  await db.execAsync('PRAGMA user_version = 1');
}
