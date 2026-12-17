// constants/minimalPairs/korean.ts
import type { Category } from '../minimalPairs';
import { make, type Row } from '../minimalPairRow';

/* ---------- word-lists with group IDs ---------------------------- */
const iVsI: Row[] = [
  ['pair.korean.0001', 'sheep', 'ship', 1, '/ʃiːp/', '/ʃɪp/', 'iVsI', 'medial'],
  ['pair.korean.0002', 'peel', 'pill', 1, '/piːl/', '/pɪl/', 'iVsI', 'medial'],
  ['pair.korean.0003', 'bean', 'bin', 1, '/biːn/', '/bɪn/', 'iVsI', 'medial'],
  ['pair.korean.0004', 'leave', 'live', 2, '/liːv/', '/lɪv/', 'iVsI', 'medial'],
  ['pair.korean.0005', 'feel', 'fill', 2, '/fiːl/', '/fɪl/', 'iVsI', 'medial'],
  ['pair.korean.0006', 'reed', 'rid', 2, '/riːd/', '/rɪd/', 'iVsI', 'medial'],
  ['pair.korean.0007', 'beat', 'bit', 3, '/biːt/', '/bɪt/', 'iVsI', 'medial'],
  ['pair.korean.0008', 'feet', 'fit', 4, '/fiːt/', '/fɪt/', 'iVsI', 'medial'],
  ['pair.korean.0009', 'neat', 'knit', 5, '/niːt/', '/nɪt/', 'iVsI', 'medial'],
  ['pair.korean.0010', 'peach', 'pitch', 6, '/piːtʃ/', '/pɪtʃ/', 'iVsI', 'medial'],
];

const fP: Row[] = [
  ['pair.korean.0011', 'fine', 'pine', 1, '/faɪn/', '/paɪn/', 'fP', 'initial'],
  ['pair.korean.0012', 'face', 'pace', 1, '/feɪs/', '/peɪs/', 'fP', 'initial'],
  ['pair.korean.0013', 'fork', 'pork', 1, '/fɔːrk/', '/pɔːrk/', 'fP', 'initial'],
  ['pair.korean.0014', 'fan', 'pan', 2, '/fæn/', '/pæn/', 'fP', 'initial'],
  ['pair.korean.0015', 'fat', 'pat', 2, '/fæt/', '/pæt/', 'fP', 'initial'],
  ['pair.korean.0016', 'file', 'pile', 2, '/faɪl/', '/paɪl/', 'fP', 'initial'],
  ['pair.korean.0017', 'ferry', 'perry', 3, '/ˈfɛri/', '/ˈpɛri/', 'fP', 'initial'],
  ['pair.korean.0018', 'feel', 'peel', 3, '/fiːl/', '/piːl/', 'fP', 'initial'],
  ['pair.korean.0019', 'foot', 'put', 3, '/fʊt/', '/pʊt/', 'fP', 'initial'],
  ['pair.korean.0020', 'fail', 'pale', 4, '/feɪl/', '/peɪl/', 'fP', 'initial'],
  ['pair.korean.0021', 'coffee', 'copy', 5, '/ˈkɒfi/', '/ˈkɒpi/', 'fP', 'medial'],
  ['pair.korean.0022', 'leaf', 'leap', 6, '/liːf/', '/liːp/', 'fP', 'final'],
];

const vB: Row[] = [
  ['pair.korean.0023', 'van', 'ban', 1, '/væn/', '/bæn/', 'vB', 'initial'],
  ['pair.korean.0024', 'vet', 'bet', 1, '/vɛt/', '/bɛt/', 'vB', 'initial'],
  ['pair.korean.0025', 'vent', 'bent', 1, '/vɛnt/', '/bɛnt/', 'vB', 'initial'],
  ['pair.korean.0026', 'vest', 'best', 2, '/vɛst/', '/bɛst/', 'vB', 'initial'],
  ['pair.korean.0027', 'vote', 'boat', 2, '/voʊt/', '/boʊt/', 'vB', 'initial'],
  ['pair.korean.0028', 'very', 'berry', 2, '/ˈvɛri/', '/ˈbɛri/', 'vB', 'initial'],
  ['pair.korean.0029', 'vow', 'bow', 3, '/vaʊ/', '/baʊ/', 'vB', 'initial'],
  ['pair.korean.0030', 'veil', 'bail', 3, '/veɪl/', '/beɪl/', 'vB', 'initial'],
  ['pair.korean.0031', 'vat', 'bat', 3, '/væt/', '/bæt/', 'vB', 'initial'],
  ['pair.korean.0032', 'vase', 'base', 4, '/veɪs/', '/beɪs/', 'vB', 'initial'],
  ['pair.korean.0033', 'dove', 'dub', 5, '/dʌv/', '/dʌb/', 'vB', 'final'],
  ['pair.korean.0034', 'curve', 'curb', 6, '/kɜːrv/', '/kɜːrb/', 'vB', 'final'],
];

const rL: Row[] = [
  ['pair.korean.0035', 'right', 'light', 1, '/raɪt/', '/laɪt/', 'rL', 'initial'],
  ['pair.korean.0036', 'red', 'led', 1, '/rɛd/', '/lɛd/', 'rL', 'initial'],
  ['pair.korean.0037', 'row', 'low', 1, '/roʊ/', '/loʊ/', 'rL', 'initial'],
  ['pair.korean.0038', 'rate', 'late', 2, '/reɪt/', '/leɪt/', 'rL', 'initial'],
  ['pair.korean.0039', 'road', 'load', 2, '/roʊd/', '/loʊd/', 'rL', 'initial'],
  ['pair.korean.0040', 'rice', 'lice', 2, '/raɪs/', '/laɪs/', 'rL', 'initial'],
  ['pair.korean.0041', 'rip', 'lip', 3, '/rɪp/', '/lɪp/', 'rL', 'initial'],
  ['pair.korean.0042', 'rain', 'lane', 3, '/reɪn/', '/leɪn/', 'rL', 'initial'],
  ['pair.korean.0043', 'read', 'lead', 3, '/riːd/', '/liːd/', 'rL', 'initial'],
  ['pair.korean.0044', 'rake', 'lake', 4, '/reɪk/', '/leɪk/', 'rL', 'initial'],
  ['pair.korean.0045', 'correct', 'collect', 5, '/kəˈrɛkt/', '/kəˈlɛkt/', 'rL', 'medial'],
  ['pair.korean.0046', 'crowd', 'cloud', 6, '/kraʊd/', '/klaʊd/', 'rL', 'initial'],
];

const thetaS: Row[] = [
  ['pair.korean.0047', 'thin', 'sin', 1, '/θɪn/', '/sɪn/', 'thetaS', 'initial'],
  ['pair.korean.0048', 'thaw', 'saw', 1, '/θɔː/', '/sɔː/', 'thetaS', 'initial'],
  ['pair.korean.0049', 'thumb', 'sum', 1, '/θʌm/', '/sʌm/', 'thetaS', 'initial'],
  ['pair.korean.0050', 'thick', 'sick', 2, '/θɪk/', '/sɪk/', 'thetaS', 'initial'],
  ['pair.korean.0051', 'thought', 'sought', 2, '/θɔːt/', '/sɔːt/', 'thetaS', 'initial'],
  ['pair.korean.0052', 'thank', 'sank', 2, '/θæŋk/', '/sæŋk/', 'thetaS', 'initial'],
  ['pair.korean.0053', 'think', 'sink', 3, '/θɪŋk/', '/sɪŋk/', 'thetaS', 'initial'],
  ['pair.korean.0054', 'mouth', 'mouse', 4, '/maʊθ/', '/maʊs/', 'thetaS', 'final'],
  ['pair.korean.0055', 'both', 'boss', 5, '/boʊθ/', '/bɒs/', 'thetaS', 'final'],
  ['pair.korean.0056', 'path', 'pass', 6, '/pæθ/', '/pæs/', 'thetaS', 'final'],
];

/* ---------- export category object ------------------------------- */
const korean: Category = {
  category: '한국어',
  pairs: [
    ...iVsI.map(r => make(r, 'iː', 'ɪ')),
    ...fP.map(r => make(r, 'f', 'p')),
    ...vB.map(r => make(r, 'v', 'b')),
    ...rL.map(r => make(r, 'r', 'l')),
    ...thetaS.map(r => make(r, 'θ', 's')),
  ],
};

export default korean;
