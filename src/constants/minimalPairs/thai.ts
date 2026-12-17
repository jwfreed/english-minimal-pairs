// constants/minimalPairs/thai.ts
import type { Category } from '../minimalPairs';
import { make, type Row } from '../minimalPairRow';

/* ---------- word-lists with group IDs ---------------------------- */
const thetaT: Row[] = [
  ['pair.thai.0001', 'thin', 'tin', 1, '/θɪn/', '/tɪn/', 'thetaT', 'initial'],
  ['pair.thai.0002', 'thigh', 'tie', 1, '/θaɪ/', '/taɪ/', 'thetaT', 'initial'],
  ['pair.thai.0003', 'thorn', 'torn', 1, '/θɔːrn/', '/tɔːrn/', 'thetaT', 'initial'],
  ['pair.thai.0004', 'thick', 'tick', 2, '/θɪk/', '/tɪk/', 'thetaT', 'initial'],
  ['pair.thai.0005', 'thought', 'taught', 2, '/θɔːt/', '/tɔːt/', 'thetaT', 'initial'],
  ['pair.thai.0006', 'three', 'tree', 2, '/θriː/', '/triː/', 'thetaT', 'initial'],
  ['pair.thai.0007', 'thank', 'tank', 3, '/θæŋk/', '/tæŋk/', 'thetaT', 'initial'],
  ['pair.thai.0008', 'thread', 'tread', 3, '/θrɛd/', '/trɛd/', 'thetaT', 'initial'],
  ['pair.thai.0009', 'threw', 'true', 3, '/θruː/', '/truː/', 'thetaT', 'initial'],
  ['pair.thai.0010', 'thaw', 'taw', 4, '/θɔː/', '/tɔː/', 'thetaT', 'initial'],
  ['pair.thai.0011', 'math', 'mat', 5, '/mæθ/', '/mæt/', 'thetaT', 'final'],
  ['pair.thai.0012', 'oath', 'oat', 6, '/oʊθ/', '/oʊt/', 'thetaT', 'final'],
];

const ethD: Row[] = [
  ['pair.thai.0013', 'then', 'den', 1, '/ðɛn/', '/dɛn/', 'ethD', 'initial'],
  ['pair.thai.0014', 'those', 'doze', 1, '/ðoʊz/', '/doʊz/', 'ethD', 'initial'],
  ['pair.thai.0015', 'though', 'dough', 2, '/ðoʊ/', '/doʊ/', 'ethD', 'initial'],
  ['pair.thai.0016', 'father', 'fodder', 2, '/ˈfɑːðər/', '/ˈfɑːdər/', 'ethD', 'medial'],
  ['pair.thai.0017', 'they', 'day', 3, '/ðeɪ/', '/deɪ/', 'ethD', 'initial'],
  ['pair.thai.0018', 'lather', 'ladder', 3, '/ˈlæðər/', '/ˈlædər/', 'ethD', 'medial'],
  ['pair.thai.0019', 'seethe', 'seed', 3, '/siːð/', '/siːd/', 'ethD', 'final'],
  ['pair.thai.0020', 'there', 'dare', 4, '/ðɛə/', '/dɛə/', 'ethD', 'initial'],
  ['pair.thai.0021', 'soothe', 'sued', 4, '/suːð/', '/suːd/', 'ethD', 'final'],
  ['pair.thai.0022', 'breathe', 'breed', 5, '/briːð/', '/briːd/', 'ethD', 'final'],
  ['pair.thai.0023', 'loathe', 'load', 6, '/loʊð/', '/loʊd/', 'ethD', 'final'],
];

const vF: Row[] = [
  ['pair.thai.0024', 'vine', 'fine', 1, '/vaɪn/', '/faɪn/', 'vF', 'initial'],
  ['pair.thai.0025', 'vast', 'fast', 1, '/væst/', '/fæst/', 'vF', 'initial'],
  ['pair.thai.0026', 'veil', 'fail', 1, '/veɪl/', '/feɪl/', 'vF', 'initial'],
  ['pair.thai.0027', 'vat', 'fat', 2, '/væt/', '/fæt/', 'vF', 'initial'],
  ['pair.thai.0028', 'vault', 'fault', 2, '/vɔːlt/', '/fɔːlt/', 'vF', 'initial'],
  ['pair.thai.0029', 'view', 'few', 2, '/vjuː/', '/fjuː/', 'vF', 'initial'],
  ['pair.thai.0030', 'van', 'fan', 3, '/væn/', '/fæn/', 'vF', 'initial'],
  ['pair.thai.0031', 'vase', 'face', 4, '/veɪs/', '/feɪs/', 'vF', 'initial'],
  ['pair.thai.0032', 'save', 'safe', 5, '/seɪv/', '/seɪf/', 'vF', 'final'],
  ['pair.thai.0033', 'leave', 'leaf', 6, '/liːv/', '/liːf/', 'vF', 'final'],
];

const zS: Row[] = [
  ['pair.thai.0034', 'zip', 'sip', 1, '/zɪp/', '/sɪp/', 'zS', 'initial'],
  ['pair.thai.0035', 'zap', 'sap', 1, '/zæp/', '/sæp/', 'zS', 'initial'],
  ['pair.thai.0036', 'zinc', 'sink', 1, '/zɪŋk/', '/sɪŋk/', 'zS', 'initial'],
  ['pair.thai.0037', 'zeal', 'seal', 2, '/ziːl/', '/siːl/', 'zS', 'initial'],
  ['pair.thai.0038', 'raise', 'race', 2, '/reɪz/', '/reɪs/', 'zS', 'final'],
  ['pair.thai.0039', 'eyes', 'ice', 2, '/aɪz/', '/aɪs/', 'zS', 'final'],
  ['pair.thai.0040', 'zone', 'sewn', 3, '/zoʊn/', '/soʊn/', 'zS', 'initial'],
  ['pair.thai.0041', 'rise', 'rice', 3, '/raɪz/', '/raɪs/', 'zS', 'final'],
  ['pair.thai.0042', 'phase', 'face', 3, '/feɪz/', '/feɪs/', 'zS', 'final'],
  ['pair.thai.0043', 'zoo', 'sue', 4, '/zuː/', '/suː/', 'zS', 'initial'],
  ['pair.thai.0044', 'buzz', 'bus', 5, '/bʌz/', '/bʌs/', 'zS', 'final'],
  ['pair.thai.0045', 'lies', 'lice', 6, '/laɪz/', '/laɪs/', 'zS', 'final'],
];

const rL: Row[] = [
  ['pair.thai.0046', 'right', 'light', 1, '/raɪt/', '/laɪt/', 'rL', 'initial'],
  ['pair.thai.0047', 'red', 'led', 1, '/rɛd/', '/lɛd/', 'rL', 'initial'],
  ['pair.thai.0048', 'row', 'low', 1, '/roʊ/', '/loʊ/', 'rL', 'initial'],
  ['pair.thai.0049', 'road', 'load', 2, '/roʊd/', '/loʊd/', 'rL', 'initial'],
  ['pair.thai.0050', 'rate', 'late', 2, '/reɪt/', '/leɪt/', 'rL', 'initial'],
  ['pair.thai.0051', 'rice', 'lice', 2, '/raɪs/', '/laɪs/', 'rL', 'initial'],
  ['pair.thai.0052', 'rip', 'lip', 3, '/rɪp/', '/lɪp/', 'rL', 'initial'],
  ['pair.thai.0053', 'rain', 'lane', 3, '/reɪn/', '/leɪn/', 'rL', 'initial'],
  ['pair.thai.0054', 'read', 'lead', 3, '/riːd/', '/liːd/', 'rL', 'initial'],
  ['pair.thai.0055', 'rake', 'lake', 4, '/reɪk/', '/leɪk/', 'rL', 'initial'],
  ['pair.thai.0056', 'correct', 'collect', 5, '/kəˈrɛkt/', '/kəˈlɛkt/', 'rL', 'medial'],
  ['pair.thai.0057', 'crowd', 'cloud', 6, '/kraʊd/', '/klaʊd/', 'rL', 'initial'],
];

/* ---------- export category object ------------------------------- */
const thai: Category = {
  category: 'ภาษาไทย',
  pairs: [
    ...thetaT.map(r => make(r, 'θ', 't')),
    ...ethD.map(r => make(r, 'ð', 'd')),
    ...vF.map(r => make(r, 'v', 'f')),
    ...zS.map(r => make(r, 'z', 's')),
    ...rL.map(r => make(r, 'r', 'l')),
  ],
};

export default thai;
