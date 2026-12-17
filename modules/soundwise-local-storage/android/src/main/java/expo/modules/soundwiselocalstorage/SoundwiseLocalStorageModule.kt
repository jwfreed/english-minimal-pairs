package expo.modules.soundwiselocalstorage

import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import java.io.File

class SoundwiseLocalStorageModule : Module() {
  override fun definition() = ModuleDefinition {
    Name("SoundwiseLocalStorage")

    AsyncFunction("prepareLedgerDirectory") {
      val context = requireNotNull(appContext.reactContext)
      // Never silently replace a database left by an earlier verification build.
      val old = File(context.filesDir, "SQLite")
      check(listOf("", "-wal", "-shm", "-journal").none {
        File(old, "pair-practice-time.db$it").exists()
      }) { "Existing ledger requires a separate migration" }

      val root = requireNotNull(context.noBackupFilesDir).canonicalFile
      val directory = File(root, "SoundwiseLedger")
      check(directory.canonicalFile == directory && (directory.mkdirs() || directory.isDirectory)) {
        "Protected ledger directory unavailable"
      }
      directory.absolutePath
    }
  }
}
