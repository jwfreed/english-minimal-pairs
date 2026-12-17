// constants/minimalPairs/mandarin.ts
import type { Category } from '../minimalPairs';
import { make, type Row } from '../minimalPairRow';

/* ---------- word-lists with group IDs ---------------------------- */
const thetaS: Row[] = [
  ['pair.mandarin.0001', 'thin', 'sin', 1, '/θɪn/', '/sɪn/', 'thetaS', 'initial'],
  ['pair.mandarin.0002', 'thaw', 'saw', 1, '/θɔː/', '/sɔː/', 'thetaS', 'initial'],
  ['pair.mandarin.0003', 'thumb', 'sum', 1, '/θʌm/', '/sʌm/', 'thetaS', 'initial'],
  ['pair.mandarin.0004', 'thick', 'sick', 2, '/θɪk/', '/sɪk/', 'thetaS', 'initial'],
  ['pair.mandarin.0005', 'thought', 'sought', 2, '/θɔːt/', '/sɔːt/', 'thetaS', 'initial'],
  ['pair.mandarin.0006', 'thank', 'sank', 2, '/θæŋk/', '/sæŋk/', 'thetaS', 'initial'],
  ['pair.mandarin.0007', 'think', 'sink', 3, '/θɪŋk/', '/sɪŋk/', 'thetaS', 'initial'],
  ['pair.mandarin.0008', 'faith', 'face', 3, '/feɪθ/', '/feɪs/', 'thetaS', 'final'],
  ['pair.mandarin.0009', 'math', 'mass', 3, '/mæθ/', '/mæs/', 'thetaS', 'final'],
  ['pair.mandarin.0010', 'mouth', 'mouse', 4, '/maʊθ/', '/maʊs/', 'thetaS', 'final'],
  ['pair.mandarin.0011', 'both', 'boss', 5, '/boʊθ/', '/bɒs/', 'thetaS', 'final'],
  ['pair.mandarin.0012', 'path', 'pass', 6, '/pæθ/', '/pæs/', 'thetaS', 'final'],
];

const vW: Row[] = [
  ['pair.mandarin.0013', 'vine', 'wine', 1, '/vaɪn/', '/waɪn/', 'vW', 'initial'],
  ['pair.mandarin.0014', 'vent', 'went', 1, '/vɛnt/', '/wɛnt/', 'vW', 'initial'],
  ['pair.mandarin.0015', 'vet', 'wet', 1, '/vɛt/', '/wɛt/', 'vW', 'initial'],
  ['pair.mandarin.0016', 'vest', 'west', 2, '/vɛst/', '/wɛst/', 'vW', 'initial'],
  ['pair.mandarin.0017', 'vile', 'while', 2, '/vaɪl/', '/waɪl/', 'vW', 'initial'],
  ['pair.mandarin.0018', 'verse', 'worse', 2, '/vɜːrs/', '/wɜːrs/', 'vW', 'initial'],
  ['pair.mandarin.0019', 'vow', 'wow', 3, '/vaʊ/', '/waʊ/', 'vW', 'initial'],
  ['pair.mandarin.0020', 'veil', 'wail', 3, '/veɪl/', '/weɪl/', 'vW', 'initial'],
  ['pair.mandarin.0021', 'vane', 'wane', 4, '/veɪn/', '/weɪn/', 'vW', 'initial'],
  ['pair.mandarin.0022', 'veal', 'wheel', 5, '/viːl/', '/wiːl/', 'vW', 'initial'],
  ['pair.mandarin.0023', 'viper', 'wiper', 6, '/ˈvaɪpər/', '/ˈwaɪpər/', 'vW', 'initial'],
];

const rL: Row[] = [
  ['pair.mandarin.0024', 'right', 'light', 1, '/raɪt/', '/laɪt/', 'rL', 'initial'],
  ['pair.mandarin.0025', 'red', 'led', 1, '/rɛd/', '/lɛd/', 'rL', 'initial'],
  ['pair.mandarin.0026', 'rock', 'lock', 1, '/rɑːk/', '/lɑːk/', 'rL', 'initial'],
  ['pair.mandarin.0027', 'road', 'load', 2, '/roʊd/', '/loʊd/', 'rL', 'initial'],
  ['pair.mandarin.0028', 'rate', 'late', 2, '/reɪt/', '/leɪt/', 'rL', 'initial'],
  ['pair.mandarin.0029', 'rain', 'lane', 2, '/reɪn/', '/leɪn/', 'rL', 'initial'],
  ['pair.mandarin.0030', 'rake', 'lake', 3, '/reɪk/', '/leɪk/', 'rL', 'initial'],
  ['pair.mandarin.0031', 'rice', 'lice', 3, '/raɪs/', '/laɪs/', 'rL', 'initial'],
  ['pair.mandarin.0032', 'rung', 'lung', 3, '/rʌŋ/', '/lʌŋ/', 'rL', 'initial'],
  ['pair.mandarin.0033', 'rip', 'lip', 4, '/rɪp/', '/lɪp/', 'rL', 'initial'],
  ['pair.mandarin.0034', 'correct', 'collect', 5, '/kəˈrɛkt/', '/kəˈlɛkt/', 'rL', 'medial'],
  ['pair.mandarin.0035', 'crowd', 'cloud', 6, '/kraʊd/', '/klaʊd/', 'rL', 'initial'],
];

const iVsI: Row[] = [
  ['pair.mandarin.0036', 'beat', 'bit', 1, '/biːt/', '/bɪt/', 'iVsI', 'medial'],
  ['pair.mandarin.0037', 'sheep', 'ship', 1, '/ʃiːp/', '/ʃɪp/', 'iVsI', 'medial'],
  ['pair.mandarin.0038', 'bean', 'bin', 1, '/biːn/', '/bɪn/', 'iVsI', 'medial'],
  ['pair.mandarin.0039', 'leave', 'live', 2, '/liːv/', '/lɪv/', 'iVsI', 'medial'],
  ['pair.mandarin.0040', 'feel', 'fill', 2, '/fiːl/', '/fɪl/', 'iVsI', 'medial'],
  ['pair.mandarin.0041', 'reed', 'rid', 2, '/riːd/', '/rɪd/', 'iVsI', 'medial'],
  ['pair.mandarin.0042', 'feet', 'fit', 3, '/fiːt/', '/fɪt/', 'iVsI', 'medial'],
  ['pair.mandarin.0043', 'seat', 'sit', 4, '/siːt/', '/sɪt/', 'iVsI', 'medial'],
  ['pair.mandarin.0044', 'neat', 'knit', 5, '/niːt/', '/nɪt/', 'iVsI', 'medial'],
  ['pair.mandarin.0045', 'peach', 'pitch', 6, '/piːtʃ/', '/pɪtʃ/', 'iVsI', 'medial'],
];

const uVsU: Row[] = [
  ['pair.mandarin.0046', 'pool', 'pull', 1, '/puːl/', '/pʊl/', 'uVsU', 'medial'],
  ['pair.mandarin.0047', 'suit', 'soot', 2, '/suːt/', '/sʊt/', 'uVsU', 'medial'],
  ['pair.mandarin.0048', 'fool', 'full', 3, '/fuːl/', '/fʊl/', 'uVsU', 'medial'],
  ['pair.mandarin.0049', 'wooed', 'wood', 3, '/wuːd/', '/wʊd/', 'uVsU', 'medial'],
  ['pair.mandarin.0050', 'Luke', 'look', 4, '/luːk/', '/lʊk/', 'uVsU', 'medial'],
  ['pair.mandarin.0051', 'cooed', 'could', 5, '/kuːd/', '/kʊd/', 'uVsU', 'medial'],
  ['pair.mandarin.0052', 'stewed', 'stood', 6, '/stuːd/', '/stʊd/', 'uVsU', 'medial'],
];

/* ---------- export category object ------------------------------- */
const chinese: Category = {
  category: '中文',
  pairs: [
    ...thetaS.map(r => make(r, 'θ', 's')),
    ...vW.map(r => make(r, 'v', 'w')),
    ...rL.map(r => make(r, 'r', 'l')),
    ...iVsI.map(r => make(r, 'iː', 'ɪ')),
    ...uVsU.map(r => make(r, 'uː', 'ʊ')),
  ],
};

export default chinese;
