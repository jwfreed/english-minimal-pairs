import Foundation

struct LearnerDirectories {
  let documents: URL
  let support: URL
  let bundleID: String

  private var appSupport: URL { support.appendingPathComponent(bundleID, isDirectory: true) }
  private var ledger: URL { appSupport.appendingPathComponent("SoundwiseLedger", isDirectory: true) }
  private var previousSQLite: URL { documents.appendingPathComponent("SQLite", isDirectory: true) }

  private func exclude(_ directory: URL) throws {
    var url = directory
    url.removeAllCachedResourceValues()
    let current = try url.resourceValues(forKeys: [.isDirectoryKey, .isSymbolicLinkKey, .isExcludedFromBackupKey])
    guard current.isDirectory == true, current.isSymbolicLink != true else {
      throw CocoaError(.fileReadInvalidFileName)
    }
    if current.isExcludedFromBackup != true {
      var values = URLResourceValues()
      values.isExcludedFromBackup = true
      try url.setResourceValues(values)
      url.removeAllCachedResourceValues()
      guard try url.resourceValues(forKeys: [.isExcludedFromBackupKey]).isExcludedFromBackup == true else {
        throw CocoaError(.fileWriteUnknown)
      }
    }
  }

  // AsyncStorage chooses migration sources based on which directories exist.
  // Never synthesize, move or delete any of them. Attempt every exclusion.
  func protectExisting() throws {
    let current = "RCTAsyncLocalStorage_V1"
    var failures = false
    let historical = [current, "RNCAsyncLocalStorage_V1", "RCTAsyncLocalStorage"]
      .map { documents.appendingPathComponent($0, isDirectory: true) }
    for directory in historical + [appSupport.appendingPathComponent(current, isDirectory: true), previousSQLite, ledger] {
      do {
        try exclude(directory)
      } catch CocoaError.fileReadNoSuchFile {
        continue
      } catch {
        failures = true
      }
    }
    if failures { throw CocoaError(.fileWriteUnknown) }
  }

  func prepareLedgerDirectory() throws -> String {
    try protectExisting()
    let files = FileManager.default
    for suffix in ["", "-wal", "-shm", "-journal"] {
      if files.fileExists(atPath: previousSQLite.appendingPathComponent("pair-practice-time.db" + suffix).path) {
        throw CocoaError(.fileWriteFileExists)
      }
    }
    try files.createDirectory(at: ledger, withIntermediateDirectories: true)
    try exclude(ledger)
    return ledger.path
  }
}
