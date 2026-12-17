const { AndroidConfig, withAndroidManifest, withDangerousMod } = require('@expo/config-plugins');
const fs = require('node:fs/promises');
const path = require('node:path');

// AsyncStorage uses the database domain. Expo SQLite defaults to the file
// domain. Cover both, including recovery copies and SQLite sidecars.
const exclusions = [
  'root', 'file', 'database', 'sharedpref', 'external',
  'device_root', 'device_file', 'device_database', 'device_sharedpref',
].map(domain => `    <exclude domain="${domain}" path="." />`).join('\n');

module.exports = function withLocalOnlyStorage(config) {
  const result = withAndroidManifest(config, mod => {
    const app = AndroidConfig.Manifest.getMainApplicationOrThrow(mod.modResults);
    app.$['android:allowBackup'] = 'false';
    app.$['android:fullBackupContent'] = '@xml/soundwise_backup_rules';
    app.$['android:dataExtractionRules'] = '@xml/soundwise_data_extraction_rules';
    return mod;
  });
  return withDangerousMod(result, ['android', async mod => {
    const dir = path.join(mod.modRequest.platformProjectRoot, 'app/src/main/res/xml');
    await fs.mkdir(dir, { recursive: true });
    await fs.writeFile(path.join(dir, 'soundwise_backup_rules.xml'),
      `<full-backup-content>\n${exclusions}\n</full-backup-content>\n`);
    await fs.writeFile(path.join(dir, 'soundwise_data_extraction_rules.xml'),
      `<data-extraction-rules>
  <cloud-backup>
${exclusions}
  </cloud-backup>
  <device-transfer>
${exclusions}
  </device-transfer>
  <cross-platform-transfer platform="ios">
${exclusions}
  </cross-platform-transfer>
</data-extraction-rules>
`);
    return mod;
  }]);
};
