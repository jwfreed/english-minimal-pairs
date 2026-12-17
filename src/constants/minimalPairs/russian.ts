// constants/minimalPairs/russian.ts
import type { Category } from '../minimalPairs';
import { make, type Row } from '../minimalPairRow';

/* ---------- word-lists with group IDs ---------------------------- */
const iVsI: Row[] = [
  ['pair.russian.0001', 'sheep', 'ship', 1, '/ʃiːp/', '/ʃɪp/', 'iVsI', 'medial'],
  ['pair.russian.0002', 'leave', 'live', 2, '/liːv/', '/lɪv/', 'iVsI', 'medial'],
  ['pair.russian.0003', 'beat', 'bit', 3, '/biːt/', '/bɪt/', 'iVsI', 'medial'],
  ['pair.russian.0004', 'feet', 'fit', 4, '/fiːt/', '/fɪt/', 'iVsI', 'medial'],
  ['pair.russian.0005', 'neat', 'knit', 5, '/niːt/', '/nɪt/', 'iVsI', 'medial'],
  ['pair.russian.0006', 'peach', 'pitch', 6, '/piːtʃ/', '/pɪtʃ/', 'iVsI', 'medial'],
  ['pair.russian.0007', 'bean', 'bin', 1, '/biːn/', '/bɪn/', 'iVsI', 'medial'],
  ['pair.russian.0008', 'keen', 'kin', 1, '/kiːn/', '/kɪn/', 'iVsI', 'medial'],
  ['pair.russian.0009', 'reed', 'rid', 2, '/riːd/', '/rɪd/', 'iVsI', 'medial'],
  ['pair.russian.0010', 'deep', 'dip', 2, '/diːp/', '/dɪp/', 'iVsI', 'medial'],
  ['pair.russian.0011', 'seal', 'sill', 3, '/siːl/', '/sɪl/', 'iVsI', 'medial'],
  ['pair.russian.0012', 'heap', 'hip', 3, '/hiːp/', '/hɪp/', 'iVsI', 'medial'],
];

const aVsUh: Row[] = [
  ['pair.russian.0013', 'bat', 'but', 1, '/bæt/', '/bʌt/', 'aVsUh', 'medial'],
  ['pair.russian.0014', 'cap', 'cup', 2, '/kæp/', '/kʌp/', 'aVsUh', 'medial'],
  ['pair.russian.0015', 'pan', 'pun', 3, '/pæn/', '/pʌn/', 'aVsUh', 'medial'],
  ['pair.russian.0016', 'ban', 'bun', 4, '/bæn/', '/bʌn/', 'aVsUh', 'medial'],
  ['pair.russian.0017', 'hang', 'hung', 5, '/hæŋ/', '/hʌŋ/', 'aVsUh', 'medial'],
  ['pair.russian.0018', 'stamp', 'stump', 6, '/stæmp/', '/stʌmp/', 'aVsUh', 'medial'],
  ['pair.russian.0019', 'cat', 'cut', 1, '/kæt/', '/kʌt/', 'aVsUh', 'medial'],
  ['pair.russian.0020', 'hat', 'hut', 1, '/hæt/', '/hʌt/', 'aVsUh', 'medial'],
  ['pair.russian.0021', 'bag', 'bug', 2, '/bæɡ/', '/bʌɡ/', 'aVsUh', 'medial'],
  ['pair.russian.0022', 'mad', 'mud', 2, '/mæd/', '/mʌd/', 'aVsUh', 'medial'],
  ['pair.russian.0023', 'match', 'much', 3, '/mætʃ/', '/mʌtʃ/', 'aVsUh', 'medial'],
  ['pair.russian.0024', 'ran', 'run', 3, '/ræn/', '/rʌn/', 'aVsUh', 'medial'],
];

const wV: Row[] = [
  ['pair.russian.0025', 'wine', 'vine', 1, '/waɪn/', '/vaɪn/', 'wV', 'initial'],
  ['pair.russian.0026', 'went', 'vent', 1, '/wɛnt/', '/vɛnt/', 'wV', 'initial'],
  ['pair.russian.0027', 'wet', 'vet', 1, '/wɛt/', '/vɛt/', 'wV', 'initial'],
  ['pair.russian.0028', 'west', 'vest', 2, '/wɛst/', '/vɛst/', 'wV', 'initial'],
  ['pair.russian.0029', 'while', 'vile', 2, '/waɪl/', '/vaɪl/', 'wV', 'initial'],
  ['pair.russian.0030', 'worse', 'verse', 2, '/wɜːrs/', '/vɜːrs/', 'wV', 'initial'],
  ['pair.russian.0031', 'wow', 'vow', 3, '/waʊ/', '/vaʊ/', 'wV', 'initial'],
  ['pair.russian.0032', 'wail', 'veil', 3, '/weɪl/', '/veɪl/', 'wV', 'initial'],
  ['pair.russian.0033', 'wane', 'vane', 4, '/weɪn/', '/veɪn/', 'wV', 'initial'],
  ['pair.russian.0034', 'wheel', 'veal', 5, '/wiːl/', '/viːl/', 'wV', 'initial'],
  ['pair.russian.0035', 'wiper', 'viper', 6, '/ˈwaɪpər/', '/ˈvaɪpər/', 'wV', 'initial'],
];

const thetaS: Row[] = [
  ['pair.russian.0036', 'thin', 'sin', 1, '/θɪn/', '/sɪn/', 'thetaS', 'initial'],
  ['pair.russian.0037', 'thaw', 'saw', 1, '/θɔː/', '/sɔː/', 'thetaS', 'initial'],
  ['pair.russian.0038', 'thumb', 'sum', 1, '/θʌm/', '/sʌm/', 'thetaS', 'initial'],
  ['pair.russian.0039', 'thick', 'sick', 2, '/θɪk/', '/sɪk/', 'thetaS', 'initial'],
  ['pair.russian.0040', 'thought', 'sought', 2, '/θɔːt/', '/sɔːt/', 'thetaS', 'initial'],
  ['pair.russian.0041', 'thank', 'sank', 2, '/θæŋk/', '/sæŋk/', 'thetaS', 'initial'],
  ['pair.russian.0042', 'think', 'sink', 3, '/θɪŋk/', '/sɪŋk/', 'thetaS', 'initial'],
  ['pair.russian.0043', 'mouth', 'mouse', 4, '/maʊθ/', '/maʊs/', 'thetaS', 'final'],
  ['pair.russian.0044', 'both', 'boss', 5, '/boʊθ/', '/bɒs/', 'thetaS', 'final'],
  ['pair.russian.0045', 'path', 'pass', 6, '/pæθ/', '/pæs/', 'thetaS', 'final'],
];

const hZero: Row[] = [
  ['pair.russian.0046', 'hat', 'at', 1, '/hæt/', '/æt/', 'hZero', 'initial'],
  ['pair.russian.0047', 'hit', 'it', 1, '/hɪt/', '/ɪt/', 'hZero', 'initial'],
  ['pair.russian.0048', 'hall', 'all', 1, '/hɔːl/', '/ɔːl/', 'hZero', 'initial'],
  ['pair.russian.0049', 'heat', 'eat', 2, '/hiːt/', '/iːt/', 'hZero', 'initial'],
  ['pair.russian.0050', 'hear', 'ear', 2, '/hɪr/', '/ɪr/', 'hZero', 'initial'],
  ['pair.russian.0051', 'hold', 'old', 2, '/hoʊld/', '/oʊld/', 'hZero', 'initial'],
  ['pair.russian.0052', 'hill', 'ill', 3, '/hɪl/', '/ɪl/', 'hZero', 'initial'],
  ['pair.russian.0053', 'harm', 'arm', 3, '/hɑːrm/', '/ɑːrm/', 'hZero', 'initial'],
  ['pair.russian.0054', 'her', 'err', 3, '/hɜːr/', '/ɜːr/', 'hZero', 'initial'],
  ['pair.russian.0055', 'hair', 'air', 4, '/heə/', '/eə/', 'hZero', 'initial'],
  ['pair.russian.0056', 'hedge', 'edge', 5, '/hɛdʒ/', '/ɛdʒ/', 'hZero', 'initial'],
  ['pair.russian.0057', 'hand', 'and', 6, '/hænd/', '/ænd/', 'hZero', 'initial'],
];

/* ---------- export category object ------------------------------- */
const russian: Category = {
  category: 'Русский',
  pairs: [
    ...iVsI.map(r => make(r, 'iː', 'ɪ')),
    ...aVsUh.map(r => make(r, 'æ', 'ʌ')),
    ...wV.map(r => make(r, 'w', 'v')),
    ...thetaS.map(r => make(r, 'θ', 's')),
    ...hZero.map(r => make(r, 'h', '∅')),
  ],
};

export default russian;
