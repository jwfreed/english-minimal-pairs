const assert = require('assert');
const fs = require('fs');
const path = require('path');
const { loadTsModule } = require('./load-ts-module');

const projectRoot = path.join(__dirname, '..');
const { tKeys } = loadTsModule(
  path.join(projectRoot, 'src', 'constants', 'translationKeys.ts')
);
const { englishTranslations, alternateLanguages } = loadTsModule(
  path.join(projectRoot, 'src', 'constants', 'alternateLanguages.ts')
);
const { formatTranslation } = loadTsModule(
  path.join(projectRoot, 'utils', 'formatTranslation.ts')
);
const { resolveTranslation } = loadTsModule(
  path.join(projectRoot, 'utils', 'resolveTranslation.ts')
);
const { buildContrastLabel } = loadTsModule(
  path.join(projectRoot, 'utils', 'contrastLabel.ts')
);
const { buildPracticeFeedbackCopy } = loadTsModule(
  path.join(projectRoot, 'utils', 'practiceFeedback.ts')
);

function runTest(name, fn) {
  try {
    fn();
    console.log(`ok - ${name}`);
  } catch (error) {
    console.error(`not ok - ${name}`);
    throw error;
  }
}

const translate = (language, key) =>
  resolveTranslation(language, key, { isDevelopment: false });
const nonEnglishLanguages = Object.keys(alternateLanguages).filter(
  (language) => language !== 'English'
);

function buildLocalizedUi(language) {
  const t = (key) => translate(language, key);
  return {
    results: [
      t(tKeys.allTimePractice),
      t(tKeys.notPracticedYet),
      formatTranslation(t(tKeys.recentCorrectCount), {
        correct: 1,
        total: 1,
      }),
      formatTranslation(t(tKeys.levelProgress), { level: 1, total: 6 }),
    ],
    detail: [
      t(tKeys.practiceExamples),
      t(tKeys.availableNow),
      formatTranslation(t(tKeys.levelAt), { level: 2 }),
      t(tKeys.listening),
    ],
  };
}

runTest('all-time practice durations use localized units and omit empty parts', () => {
  const { formatPracticeTime } = loadTsModule(path.join(projectRoot, 'utils/formatPracticeTime.ts'));
  const english = key => englishTranslations[key];
  for (const [seconds, expected] of [
    [0, '0 sec'], [42, '42 sec'], [60, '1 min'], [65, '1 min 5 sec'],
    [3600, '1 hr'], [5420, '1 hr 30 min'], [360000, '100 hr'],
  ]) assert.strictEqual(formatPracticeTime(seconds, english), expected);
  assert.strictEqual(formatPracticeTime(65, key => translate('ภาษาไทย', key)), '1 นาที 5 วินาที');
});

runTest('Thai results and practice metadata contain no English UI labels', () => {
  const ui = buildLocalizedUi('ภาษาไทย');
  const rendered = [...ui.results, ...ui.detail].join('\n');

  for (const englishUi of [
    'Practiced',
    'Not practiced yet',
    'Level',
    'correct',
    'weighted',
    'Practice examples',
    'Available now',
    'Listening',
  ]) {
    assert.ok(
      !rendered.toLowerCase().includes(englishUi.toLowerCase()),
      `Thai UI leaked English text: ${englishUi}`
    );
  }

  assert.deepStrictEqual(ui.results, [
    'เวลาฝึกฝนทั้งหมด',
    'ยังไม่ได้ฝึก',
    'ความแม่นยำล่าสุด · ถูก 1 จาก 1 ข้อ',
    'ระดับ 1 จาก 6',
  ]);
  assert.deepStrictEqual(ui.detail, [
    'ตัวอย่างฝึก',
    'ใช้ได้ตอนนี้',
    'ระดับ 2',
    'กำลังเล่นเสียง…',
  ]);
});

runTest('every non-English locale resolves complete results and practice UI', () => {
  const migratedKeys = [
    tKeys.allTimePractice,
    tKeys.estimatedPractice,
    tKeys.timeUnavailable,
    tKeys.hr,
    tKeys.sec,
    tKeys.min,
    tKeys.notPracticedYet,
    tKeys.recentCorrectCount,
    tKeys.levelProgress,
    tKeys.practiceExamples,
    tKeys.availableNow,
    tKeys.levelAt,
    tKeys.listening,
  ];

  for (const language of nonEnglishLanguages) {
    const ui = buildLocalizedUi(language);
    for (const renderedValue of [...ui.results, ...ui.detail]) {
      assert.ok(renderedValue.length > 0, `${language} rendered blank localized UI`);
      assert.ok(
        !/\{\w+\}/.test(renderedValue),
        `${language} rendered an unresolved placeholder: ${renderedValue}`
      );
    }

    for (const key of migratedKeys) {
      assert.strictEqual(
        translate(language, key),
        alternateLanguages[language][key],
        `${language} did not resolve its own translation for ${key}`
      );
    }
  }
});

runTest('practice suggestion placeholders preserve the approved English semantics', () => {
  const suggestionKeys = [
    tKeys.suggestedNext,
    tKeys.continueCurrentSuggestion,
    tKeys.tryUnobservedSuggestion,
  ];

  assert.deepStrictEqual(
    suggestionKeys.map((key) => englishTranslations[key]),
    [
      'Suggested next',
      'Just a few tries recorded here so far.',
      "You haven't tried {contrastLabel} yet.",
    ]
  );

  for (const language of Object.keys(alternateLanguages)) {
    for (const key of suggestionKeys) {
      assert.strictEqual(
        alternateLanguages[language][key],
        englishTranslations[key],
        `${language}.${key} must remain an explicit English placeholder pending review`
      );
    }
    assert.strictEqual(
      formatTranslation(translate(language, tKeys.tryUnobservedSuggestion), {
        contrastLabel: '/r/ vs /l/',
      }),
      "You haven't tried /r/ vs /l/ yet."
    );
  }
});

runTest('English UI preserves the migrated metadata copy', () => {
  const ui = buildLocalizedUi('English');
  assert.deepStrictEqual(ui.results, [
    'All-time practice',
    'Not practiced yet',
    'Recent accuracy · 1 of 1 correct',
    'Level 1 of 6',
  ]);
  assert.deepStrictEqual(ui.detail, [
    'Practice examples',
    'Available now',
    'Level 2',
    'Listening…',
  ]);
});

runTest('learning words, IPA, and phonemes remain English in every UI locale', () => {
  const pair = {
    word1: 'thin',
    word2: 'tin',
    ipa1: '/θɪn/',
    ipa2: '/tɪn/',
    contrastPhoneme1: 'θ',
    contrastPhoneme2: 't',
    difficulty: 1,
    group: 'thT',
    position: 'initial',
  };

  assert.strictEqual(`${pair.word1} ↔ ${pair.word2}`, 'thin ↔ tin');
  assert.strictEqual(`${pair.ipa1} · ${pair.ipa2}`, '/θɪn/ · /tɪn/');
  assert.strictEqual(buildContrastLabel(pair), '/θ/ vs /t/');

  for (const language of Object.keys(alternateLanguages)) {
    const feedback = buildPracticeFeedbackCopy({
      pair,
      feedback: 'correct',
      playedIdx: 0,
      translate: (key) => translate(language, key),
    });
    assert.ok(feedback.headline.includes('/θ/'), `${language} changed the phoneme`);
    assert.ok(feedback.headline.includes('thin'), `${language} changed the English word`);
  }
});

runTest('missing translations are loud in development and blank-safe in production', () => {
  const missingKey = 'missingRuntimeKey';

  for (const language of nonEnglishLanguages) {
    const warnings = [];
    assert.strictEqual(
      resolveTranslation(language, missingKey, {
        isDevelopment: true,
        onMissing: (message) => warnings.push(message),
      }),
      missingKey
    );
    assert.strictEqual(warnings.length, 1);
    assert.ok(warnings[0].includes(missingKey));
    assert.ok(warnings[0].includes(language));

    assert.strictEqual(
      resolveTranslation(language, missingKey, { isDevelopment: false }),
      ''
    );
  }
});

runTest('missing template values stay visible in development and safe in production', () => {
  const missingValues = [];
  assert.strictEqual(
    formatTranslation('Level {level}', {}, {
      isDevelopment: true,
      onMissingValue: (placeholder) => missingValues.push(placeholder),
    }),
    'Level {level}'
  );
  assert.deepStrictEqual(missingValues, ['level']);
  assert.strictEqual(
    formatTranslation('{level}', {}, { isDevelopment: false }),
    ''
  );
});

runTest('production components use localization keys for migrated UI states', () => {
  const contracts = [
    ['app/(tabs)/results.tsx', ['tKeys.allTimePractice', 'tKeys.estimatedPractice', 'tKeys.timeUnavailable']],
    ['src/components/PairItem.tsx', ['tKeys.notPracticedYet', 'tKeys.recentCorrectCount']],
    ['src/components/LevelIndicator.tsx', ['tKeys.levelProgress', 'tKeys.levelCompact']],
    [
      'src/components/practice/ContrastDetailsModal.tsx',
      ['tKeys.practiceExamples', 'tKeys.availableNow', 'tKeys.levelAt'],
    ],
    ['src/components/practice/ListenControls.tsx', ['tKeys.listening']],
    [
      'src/components/practice/NextContrastSuggestion.tsx',
      [
        'tKeys.suggestedNext',
        'tKeys.continueCurrentSuggestion',
        'tKeys.tryUnobservedSuggestion',
      ],
    ],
  ];

  for (const [relativePath, requiredKeys] of contracts) {
    const source = fs.readFileSync(path.join(projectRoot, relativePath), 'utf8');
    for (const requiredKey of requiredKeys) {
      assert.ok(source.includes(requiredKey), `${relativePath} must use ${requiredKey}`);
    }
  }

  const forbiddenSourceCopy = [
    ['app/(tabs)/results.tsx', "Practiced{' '}"],
    ['src/components/PairItem.tsx', '>Not practiced yet<'],
    ['src/components/PairItem.tsx', ' correct · weighted '],
    ['src/components/LevelIndicator.tsx', '`Level ${currentTier} of ${TOTAL_TIERS}`'],
    ['src/components/practice/ContrastDetailsModal.tsx', '>Practice examples<'],
    ['src/components/practice/ListenControls.tsx', "'Listening…'"],
  ];

  for (const [relativePath, forbiddenCopy] of forbiddenSourceCopy) {
    const source = fs.readFileSync(path.join(projectRoot, relativePath), 'utf8');
    assert.ok(
      !source.includes(forbiddenCopy),
      `${relativePath} reintroduced English UI copy: ${forbiddenCopy}`
    );
  }
});

console.log('\nAll localization regression tests passed.');
