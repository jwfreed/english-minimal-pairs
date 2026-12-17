import ExpoModulesCore
import UIKit

private func directories() throws -> LearnerDirectories {
  let files = FileManager.default
  guard let documents = files.urls(for: .documentDirectory, in: .userDomainMask).first,
        let support = files.urls(for: .applicationSupportDirectory, in: .userDomainMask).first,
        let bundleID = Bundle.main.bundleIdentifier else {
    throw CocoaError(.fileNoSuchFile)
  }
  return LearnerDirectories(documents: documents, support: support, bundleID: bundleID)
}

public final class SoundwiseBackupSubscriber: ExpoAppDelegateSubscriber {
  private func protectExisting() {
    do {
      try directories().protectExisting()
    } catch {
      // Preserve access to existing history and retry on foreground.
      NSLog("Soundwise could not verify learner storage backup exclusions")
    }
  }

  public func application(
    _ application: UIApplication,
    willFinishLaunchingWithOptions launchOptions: [UIApplication.LaunchOptionsKey: Any]? = nil
  ) -> Bool {
    protectExisting()
    return true
  }

  public func applicationWillEnterForeground(_ application: UIApplication) {
    protectExisting()
  }
}

public final class SoundwiseLocalStorageModule: Module {
  public func definition() -> ModuleDefinition {
    Name("SoundwiseLocalStorage")
    AsyncFunction("prepareLedgerDirectory") { () throws -> String in
      try directories().prepareLedgerDirectory()
    }
  }
}
