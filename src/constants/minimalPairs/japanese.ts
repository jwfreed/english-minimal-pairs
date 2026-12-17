// constants/minimalPairs/japanese.ts
import type { Category } from '../minimalPairs';
import { make, type Row } from '../minimalPairRow';

/* ---------- word-lists with group IDs --------------------------- */
const rL: Row[] = [
  ['pair.japanese.0001', 'rake', 'lake', 1, '/reɪk/', '/leɪk/', 'rL', 'initial'],
  ['pair.japanese.0002', 'right', 'light', 1, '/raɪt/', '/laɪt/', 'rL', 'initial'],
  ['pair.japanese.0003', 'red', 'led', 1, '/rɛd/', '/lɛd/', 'rL', 'initial'],
  ['pair.japanese.0004', 'rate', 'late', 2, '/reɪt/', '/leɪt/', 'rL', 'initial'],
  ['pair.japanese.0005', 'rice', 'lice', 2, '/raɪs/', '/laɪs/', 'rL', 'initial'],
  ['pair.japanese.0006', 'road', 'load', 2, '/roʊd/', '/loʊd/', 'rL', 'initial'],
  ['pair.japanese.0007', 'rag', 'lag', 3, '/ræɡ/', '/læɡ/', 'rL', 'initial'],
  ['pair.japanese.0008', 'rip', 'lip', 3, '/rɪp/', '/lɪp/', 'rL', 'initial'],
  ['pair.japanese.0009', 'rain', 'lane', 3, '/reɪn/', '/leɪn/', 'rL', 'initial'],
  ['pair.japanese.0010', 'pray', 'play', 4, '/preɪ/', '/pleɪ/', 'rL', 'initial'],
  ['pair.japanese.0011', 'correct', 'collect', 5, '/kəˈrɛkt/', '/kəˈlɛkt/', 'rL', 'medial'],
  ['pair.japanese.0012', 'crowd', 'cloud', 6, '/kraʊd/', '/klaʊd/', 'rL', 'initial'],
];

const bV: Row[] = [
  ['pair.japanese.0013', 'ban', 'van', 1, '/bæn/', '/væn/', 'bV', 'initial'],
  ['pair.japanese.0014', 'bet', 'vet', 1, '/bɛt/', '/vɛt/', 'bV', 'initial'],
  ['pair.japanese.0015', 'best', 'vest', 1, '/bɛst/', '/vɛst/', 'bV', 'initial'],
  ['pair.japanese.0016', 'berry', 'very', 2, '/ˈbɛri/', '/ˈvɛri/', 'bV', 'initial'],
  ['pair.japanese.0017', 'boat', 'vote', 2, '/boʊt/', '/voʊt/', 'bV', 'initial'],
  ['pair.japanese.0018', 'bail', 'veil', 2, '/beɪl/', '/veɪl/', 'bV', 'initial'],
  ['pair.japanese.0019', 'bow', 'vow', 3, '/baʊ/', '/vaʊ/', 'bV', 'initial'],
  ['pair.japanese.0020', 'bat', 'vat', 4, '/bæt/', '/væt/', 'bV', 'initial'],
  ['pair.japanese.0021', 'marble', 'marvel', 5, '/ˈmɑːrbəl/', '/ˈmɑːrvəl/', 'bV', 'medial'],
  ['pair.japanese.0022', 'curb', 'curve', 6, '/kɜːrb/', '/kɜːrv/', 'bV', 'final'],
];

const sTheta: Row[] = [
  ['pair.japanese.0023', 'sink', 'think', 1, '/sɪŋk/', '/θɪŋk/', 'sTheta', 'initial'],
  ['pair.japanese.0024', 'saw', 'thaw', 1, '/sɔː/', '/θɔː/', 'sTheta', 'initial'],
  ['pair.japanese.0025', 'sum', 'thumb', 1, '/sʌm/', '/θʌm/', 'sTheta', 'initial'],
  ['pair.japanese.0026', 'sick', 'thick', 2, '/sɪk/', '/θɪk/', 'sTheta', 'initial'],
  ['pair.japanese.0027', 'sought', 'thought', 2, '/sɔːt/', '/θɔːt/', 'sTheta', 'initial'],
  ['pair.japanese.0028', 'sank', 'thank', 2, '/sæŋk/', '/θæŋk/', 'sTheta', 'initial'],
  ['pair.japanese.0029', 'mass', 'math', 3, '/mæs/', '/mæθ/', 'sTheta', 'final'],
  ['pair.japanese.0030', 'sigh', 'thigh', 4, '/saɪ/', '/θaɪ/', 'sTheta', 'initial'],
  ['pair.japanese.0031', 'moss', 'moth', 5, '/mɒs/', '/mɒθ/', 'sTheta', 'final'],
  ['pair.japanese.0032', 'face', 'faith', 6, '/feɪs/', '/feɪθ/', 'sTheta', 'final'],
];

const aVsUh: Row[] = [
  ['pair.japanese.0033', 'cat', 'cut', 1, '/kæt/', '/kʌt/', 'aVsUh', 'medial'],
  ['pair.japanese.0034', 'bat', 'but', 1, '/bæt/', '/bʌt/', 'aVsUh', 'medial'],
  ['pair.japanese.0035', 'hat', 'hut', 1, '/hæt/', '/hʌt/', 'aVsUh', 'medial'],
  ['pair.japanese.0036', 'batter', 'butter', 2, '/ˈbætər/', '/ˈbʌtər/', 'aVsUh', 'medial'],
  ['pair.japanese.0037', 'bag', 'bug', 2, '/bæɡ/', '/bʌɡ/', 'aVsUh', 'medial'],
  ['pair.japanese.0038', 'mad', 'mud', 2, '/mæd/', '/mʌd/', 'aVsUh', 'medial'],
  ['pair.japanese.0039', 'ran', 'run', 3, '/ræn/', '/rʌn/', 'aVsUh', 'medial'],
  ['pair.japanese.0040', 'pan', 'pun', 3, '/pæn/', '/pʌn/', 'aVsUh', 'medial'],
  ['pair.japanese.0041', 'match', 'much', 3, '/mætʃ/', '/mʌtʃ/', 'aVsUh', 'medial'],
  ['pair.japanese.0042', 'cap', 'cup', 4, '/kæp/', '/kʌp/', 'aVsUh', 'medial'],
  ['pair.japanese.0043', 'hang', 'hung', 5, '/hæŋ/', '/hʌŋ/', 'aVsUh', 'medial'],
  ['pair.japanese.0044', 'stamp', 'stump', 6, '/stæmp/', '/stʌmp/', 'aVsUh', 'medial'],
];

const iVsI: Row[] = [
  ['pair.japanese.0045', 'sheep', 'ship', 1, '/ʃiːp/', '/ʃɪp/', 'iVsI', 'medial'],
  ['pair.japanese.0046', 'peel', 'pill', 1, '/piːl/', '/pɪl/', 'iVsI', 'medial'],
  ['pair.japanese.0047', 'bean', 'bin', 1, '/biːn/', '/bɪn/', 'iVsI', 'medial'],
  ['pair.japanese.0048', 'leave', 'live', 2, '/liːv/', '/lɪv/', 'iVsI', 'medial'],
  ['pair.japanese.0049', 'feel', 'fill', 2, '/fiːl/', '/fɪl/', 'iVsI', 'medial'],
  ['pair.japanese.0050', 'reed', 'rid', 2, '/riːd/', '/rɪd/', 'iVsI', 'medial'],
  ['pair.japanese.0051', 'beat', 'bit', 3, '/biːt/', '/bɪt/', 'iVsI', 'medial'],
  ['pair.japanese.0052', 'seal', 'sill', 3, '/siːl/', '/sɪl/', 'iVsI', 'medial'],
  ['pair.japanese.0053', 'heap', 'hip', 3, '/hiːp/', '/hɪp/', 'iVsI', 'medial'],
  ['pair.japanese.0054', 'feet', 'fit', 4, '/fiːt/', '/fɪt/', 'iVsI', 'medial'],
  ['pair.japanese.0055', 'neat', 'knit', 5, '/niːt/', '/nɪt/', 'iVsI', 'medial'],
  ['pair.japanese.0056', 'peach', 'pitch', 6, '/piːtʃ/', '/pɪtʃ/', 'iVsI', 'medial'],
];

/* ---------- export category object ----------------------------- */
const japanese: Category = {
  category: '日本語',
  pairs: [
    ...rL.map(r => make(r, 'r', 'l')),
    ...bV.map(r => make(r, 'b', 'v')),
    ...sTheta.map(r => make(r, 's', 'θ')),
    ...aVsUh.map(r => make(r, 'æ', 'ʌ')),
    ...iVsI.map(r => make(r, 'iː', 'ɪ')),
  ],
};

export default japanese;
