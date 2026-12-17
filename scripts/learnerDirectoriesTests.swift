import Foundation

@main
struct DirectoryTests {
  static func main() throws {
    let files = FileManager.default
    let root = files.temporaryDirectory.appendingPathComponent(UUID().uuidString, isDirectory: true)
    defer { try? files.removeItem(at: root) }
    let docs = root.appendingPathComponent("Documents", isDirectory: true)
    let support = root.appendingPathComponent("Application Support", isDirectory: true)
    let paths = LearnerDirectories(documents: docs, support: support, bundleID: "test.app")
    try files.createDirectory(at: docs, withIntermediateDirectories: true)
    try paths.protectExisting()
    let initial = try files.contentsOfDirectory(atPath: root.path)
    precondition(initial == ["Documents"])
    let empty = try files.contentsOfDirectory(atPath: docs.path)
    precondition(empty.isEmpty)
    let existing = [
      docs.appendingPathComponent("RCTAsyncLocalStorage"),
      docs.appendingPathComponent("RNCAsyncLocalStorage_V1"),
      docs.appendingPathComponent("RCTAsyncLocalStorage_V1"),
      support.appendingPathComponent("test.app/RCTAsyncLocalStorage_V1")
    ]
    let bytes = Data("legacy-語".utf8)
    for directory in existing {
      try files.createDirectory(at: directory, withIntermediateDirectories: true)
      try bytes.write(to: directory.appendingPathComponent("manifest.json"))
    }
    try paths.protectExisting()
    try paths.protectExisting()
    for directory in existing {
      let flag = try directory.resourceValues(forKeys: [.isExcludedFromBackupKey]).isExcludedFromBackup
      precondition(flag == true)
      let saved = try Data(contentsOf: directory.appendingPathComponent("manifest.json"))
      precondition(saved == bytes)
    }
    let ledger = try paths.prepareLedgerDirectory()
    precondition(ledger == support.appendingPathComponent("test.app/SoundwiseLedger").path)
    let flag = try URL(fileURLWithPath: ledger).resourceValues(forKeys: [.isExcludedFromBackupKey]).isExcludedFromBackup
    precondition(flag == true)
    try files.removeItem(atPath: ledger)
    let reopened = try paths.prepareLedgerDirectory()
    precondition(reopened == ledger)
    let old = docs.appendingPathComponent("SQLite")
    try files.createDirectory(at: old, withIntermediateDirectories: true)
    let wal = old.appendingPathComponent("pair-practice-time.db-wal")
    try bytes.write(to: wal)
    do {
      _ = try paths.prepareLedgerDirectory()
      preconditionFailure("orphaned ledger must block a fresh database")
    } catch CocoaError.fileWriteFileExists {}
    let saved = try Data(contentsOf: wal)
    precondition(saved == bytes)
    print("ok - protected history in place and verified ledger exclusions")
  }
}
