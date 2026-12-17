const { execFileSync } = require('node:child_process');
const { mkdtempSync, rmSync } = require('node:fs');
const { tmpdir } = require('node:os');
const { join } = require('node:path');

if (process.platform === 'darwin') {
  const dir = mkdtempSync(join(tmpdir(), 'learner-directories-'));
  try {
    const executable = join(dir, 'directory-tests');
    execFileSync('xcrun', ['swiftc', '-module-cache-path', join(tmpdir(), 'soundwise-clang-module-cache'),
      'modules/soundwise-local-storage/ios/LearnerDirectories.swift',
      'scripts/learnerDirectoriesTests.swift', '-o', executable], { stdio: 'inherit' });
    execFileSync(executable, [], { stdio: 'inherit' });
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
} else {
  console.log('skip - Foundation directory exclusions require Darwin');
}
