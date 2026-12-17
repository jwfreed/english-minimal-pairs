// constants/minimalPairs/vietnamese.ts
import type { Category } from '../minimalPairs';
import { make, type Row } from '../minimalPairRow';

/* ---------- word-lists with group IDs --------------------------- */
const thetaT: Row[] = [
  ['pair.vietnamese.0001', 'thin', 'tin', 1, '/θɪn/', '/tɪn/', 'thetaT', 'initial'],
  ['pair.vietnamese.0002', 'thick', 'tick', 2, '/θɪk/', '/tɪk/', 'thetaT', 'initial'],
  ['pair.vietnamese.0003', 'thank', 'tank', 3, '/θæŋk/', '/tæŋk/', 'thetaT', 'initial'],
  ['pair.vietnamese.0004', 'thaw', 'taw', 4, '/θɔː/', '/tɔː/', 'thetaT', 'initial'],
  ['pair.vietnamese.0005', 'math', 'mat', 5, '/mæθ/', '/mæt/', 'thetaT', 'final'],
  ['pair.vietnamese.0006', 'oath', 'oat', 6, '/oʊθ/', '/oʊt/', 'thetaT', 'final'],
  ['pair.vietnamese.0007', 'thigh', 'tie', 1, '/θaɪ/', '/taɪ/', 'thetaT', 'initial'],
  ['pair.vietnamese.0008', 'thorn', 'torn', 1, '/θɔːrn/', '/tɔːrn/', 'thetaT', 'initial'],
  ['pair.vietnamese.0009', 'thought', 'taught', 2, '/θɔːt/', '/tɔːt/', 'thetaT', 'initial'],
  ['pair.vietnamese.0010', 'three', 'tree', 2, '/θriː/', '/triː/', 'thetaT', 'initial'],
  ['pair.vietnamese.0011', 'thread', 'tread', 3, '/θrɛd/', '/trɛd/', 'thetaT', 'initial'],
  ['pair.vietnamese.0012', 'threw', 'true', 3, '/θruː/', '/truː/', 'thetaT', 'initial'],
];

const ethD: Row[] = [
  ['pair.vietnamese.0013', 'then', 'den', 1, '/ðɛn/', '/dɛn/', 'ethD', 'initial'],
  ['pair.vietnamese.0014', 'though', 'dough', 2, '/ðoʊ/', '/doʊ/', 'ethD', 'initial'],
  ['pair.vietnamese.0015', 'they', 'day', 3, '/ðeɪ/', '/deɪ/', 'ethD', 'initial'],
  ['pair.vietnamese.0016', 'there', 'dare', 4, '/ðɛə/', '/dɛə/', 'ethD', 'initial'],
  ['pair.vietnamese.0017', 'breathe', 'breed', 5, '/briːð/', '/briːd/', 'ethD', 'final'],
  ['pair.vietnamese.0018', 'loathe', 'load', 6, '/loʊð/', '/loʊd/', 'ethD', 'final'],
  ['pair.vietnamese.0019', 'those', 'doze', 1, '/ðoʊz/', '/doʊz/', 'ethD', 'initial'],
  ['pair.vietnamese.0020', 'father', 'fodder', 2, '/ˈfɑːðər/', '/ˈfɑːdər/', 'ethD', 'medial'],
  ['pair.vietnamese.0021', 'lather', 'ladder', 3, '/ˈlæðər/', '/ˈlædər/', 'ethD', 'medial'],
  ['pair.vietnamese.0022', 'seethe', 'seed', 3, '/siːð/', '/siːd/', 'ethD', 'final'],
];

const zS: Row[] = [
  ['pair.vietnamese.0023', 'zip', 'sip', 1, '/zɪp/', '/sɪp/', 'zS', 'initial'],
  ['pair.vietnamese.0024', 'zeal', 'seal', 2, '/ziːl/', '/siːl/', 'zS', 'initial'],
  ['pair.vietnamese.0025', 'zone', 'sewn', 3, '/zoʊn/', '/soʊn/', 'zS', 'initial'],
  ['pair.vietnamese.0026', 'zoo', 'sue', 4, '/zuː/', '/suː/', 'zS', 'initial'],
  ['pair.vietnamese.0027', 'buzz', 'bus', 5, '/bʌz/', '/bʌs/', 'zS', 'final'],
  ['pair.vietnamese.0028', 'lies', 'lice', 6, '/laɪz/', '/laɪs/', 'zS', 'final'],
  ['pair.vietnamese.0029', 'zap', 'sap', 1, '/zæp/', '/sæp/', 'zS', 'initial'],
  ['pair.vietnamese.0030', 'zinc', 'sink', 1, '/zɪŋk/', '/sɪŋk/', 'zS', 'initial'],
  ['pair.vietnamese.0031', 'rise', 'rice', 2, '/raɪz/', '/raɪs/', 'zS', 'final'],
  ['pair.vietnamese.0032', 'maze', 'mace', 2, '/meɪz/', '/meɪs/', 'zS', 'final'],
  ['pair.vietnamese.0033', 'phase', 'face', 3, '/feɪz/', '/feɪs/', 'zS', 'final'],
  ['pair.vietnamese.0034', 'prize', 'price', 3, '/praɪz/', '/praɪs/', 'zS', 'final'],
];

const rL: Row[] = [
  ['pair.vietnamese.0035', 'right', 'light', 1, '/raɪt/', '/laɪt/', 'rL', 'initial'],
  ['pair.vietnamese.0036', 'red', 'led', 1, '/rɛd/', '/lɛd/', 'rL', 'initial'],
  ['pair.vietnamese.0037', 'row', 'low', 1, '/roʊ/', '/loʊ/', 'rL', 'initial'],
  ['pair.vietnamese.0038', 'road', 'load', 2, '/roʊd/', '/loʊd/', 'rL', 'initial'],
  ['pair.vietnamese.0039', 'rain', 'lane', 2, '/reɪn/', '/leɪn/', 'rL', 'initial'],
  ['pair.vietnamese.0040', 'read', 'lead', 2, '/riːd/', '/liːd/', 'rL', 'initial'],
  ['pair.vietnamese.0041', 'rip', 'lip', 3, '/rɪp/', '/lɪp/', 'rL', 'initial'],
  ['pair.vietnamese.0042', 'rung', 'lung', 3, '/rʌŋ/', '/lʌŋ/', 'rL', 'initial'],
  ['pair.vietnamese.0043', 'ride', 'lied', 3, '/raɪd/', '/laɪd/', 'rL', 'initial'],
  ['pair.vietnamese.0044', 'rake', 'lake', 4, '/reɪk/', '/leɪk/', 'rL', 'initial'],
  ['pair.vietnamese.0045', 'correct', 'collect', 5, '/kəˈrɛkt/', '/kəˈlɛkt/', 'rL', 'medial'],
  ['pair.vietnamese.0046', 'crowd', 'cloud', 6, '/kraʊd/', '/klaʊd/', 'rL', 'initial'],
];

const aVsUh: Row[] = [
  ['pair.vietnamese.0047', 'cat', 'cut', 1, '/kæt/', '/kʌt/', 'aVsUh', 'medial'],
  ['pair.vietnamese.0048', 'batter', 'butter', 2, '/ˈbætər/', '/ˈbʌtər/', 'aVsUh', 'medial'],
  ['pair.vietnamese.0049', 'ran', 'run', 3, '/ræn/', '/rʌn/', 'aVsUh', 'medial'],
  ['pair.vietnamese.0050', 'cap', 'cup', 4, '/kæp/', '/kʌp/', 'aVsUh', 'medial'],
  ['pair.vietnamese.0051', 'hang', 'hung', 5, '/hæŋ/', '/hʌŋ/', 'aVsUh', 'medial'],
  ['pair.vietnamese.0052', 'stamp', 'stump', 6, '/stæmp/', '/stʌmp/', 'aVsUh', 'medial'],
  ['pair.vietnamese.0053', 'bat', 'but', 1, '/bæt/', '/bʌt/', 'aVsUh', 'medial'],
  ['pair.vietnamese.0054', 'hat', 'hut', 1, '/hæt/', '/hʌt/', 'aVsUh', 'medial'],
  ['pair.vietnamese.0055', 'bag', 'bug', 2, '/bæɡ/', '/bʌɡ/', 'aVsUh', 'medial'],
  ['pair.vietnamese.0056', 'mad', 'mud', 2, '/mæd/', '/mʌd/', 'aVsUh', 'medial'],
  ['pair.vietnamese.0057', 'pan', 'pun', 3, '/pæn/', '/pʌn/', 'aVsUh', 'medial'],
  ['pair.vietnamese.0058', 'match', 'much', 3, '/mætʃ/', '/mʌtʃ/', 'aVsUh', 'medial'],
];

/* ---------- export category object ----------------------------- */
const vietnamese: Category = {
  category: 'Tiếng Việt',
  pairs: [
    ...thetaT.map(r => make(r, 'θ', 't')),
    ...ethD.map(r => make(r, 'ð', 'd')),
    ...zS.map(r => make(r, 'z', 's')),
    ...rL.map(r => make(r, 'r', 'l')),
    ...aVsUh.map(r => make(r, 'æ', 'ʌ')),
  ],
};

export default vietnamese;
