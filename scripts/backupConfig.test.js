const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const os = require('node:os');
const path = require('node:path');
const { XML } = require('@expo/config-plugins');
const { expo } = require('../app.json');

const domains = [
  'root', 'file', 'database', 'sharedpref', 'external',
  'device_root', 'device_file', 'device_database', 'device_sharedpref',
];

function checkExclusions(section) {
  assert.equal(section.include, undefined);
  assert.deepEqual(section.exclude.map(({ $ }) => $.domain).sort(), [...domains].sort());
  for (const { $ } of section.exclude) assert.equal($.path, '.', $.domain);
}

module.exports = (async () => {
  assert.equal(expo.android.allowBackup, false);
  assert.equal(expo.ios.infoPlist.RCTAsyncStorageExcludeFromBackup, true);
  assert.ok(expo.plugins.includes('./plugins/withLocalOnlyStorage.js'));
  const withLocalOnlyStorage = require('../plugins/withLocalOnlyStorage');
  const projectRoot = await fs.mkdtemp(path.join(os.tmpdir(), 'soundwise-backup-'));
  const platformProjectRoot = path.join(projectRoot, 'android');
  const xmlRoot = path.join(platformProjectRoot, 'app/src/main/res/xml');
  const app = { $: { 'android:name': '.MainApplication', 'android:allowBackup': 'true' } };
  const manifest = { manifest: { application: [app] } };
  try {
    await fs.mkdir(xmlRoot, { recursive: true });
    for (let pass = 0; pass < 2; pass++) {
      const config = withLocalOnlyStorage({ ...expo });
      for (const modName of ['dangerous', 'manifest']) {
        const modRequest = { projectRoot, platformProjectRoot, platform: 'android', modName };
        await config.mods.android[modName]({ ...config, modRequest, modResults: manifest });
      }
      assert.equal(app.$['android:name'], '.MainApplication');
      assert.equal(app.$['android:allowBackup'], 'false');
      assert.equal(app.$['android:fullBackupContent'], '@xml/soundwise_backup_rules');
      assert.equal(app.$['android:dataExtractionRules'], '@xml/soundwise_data_extraction_rules');

      const read = name => XML.readXMLAsync({ path: path.join(xmlRoot, name + '.xml') });
      checkExclusions((await read('soundwise_backup_rules'))['full-backup-content']);
      const rules = (await read('soundwise_data_extraction_rules'))['data-extraction-rules'];
      for (const mode of ['cloud-backup', 'device-transfer', 'cross-platform-transfer']) {
        assert.equal(rules[mode].length, 1);
        checkExclusions(rules[mode][0]);
      }
      assert.equal(rules['cross-platform-transfer'][0].$.platform, 'ios');
    }
    console.log('ok - Expo backup exclusions survive repeated Android generation and iOS opts out');
  } finally {
    await fs.rm(projectRoot, { recursive: true, force: true });
  }
})();
