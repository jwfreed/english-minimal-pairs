// constants/minimalPairs/indonesian.ts
import type { Category } from '../minimalPairs';
import { make, type Row } from '../minimalPairRow';

/* ---------- word-lists with group IDs --------------------------- */
const thetaT: Row[] = [
  ['pair.indonesian.0001', 'thin', 'tin', 1, '/θɪn/', '/tɪn/', 'thetaT', 'initial'],
  ['pair.indonesian.0002', 'thick', 'tick', 2, '/θɪk/', '/tɪk/', 'thetaT', 'initial'],
  ['pair.indonesian.0003', 'thank', 'tank', 3, '/θæŋk/', '/tæŋk/', 'thetaT', 'initial'],
  ['pair.indonesian.0004', 'thaw', 'taw', 4, '/θɔː/', '/tɔː/', 'thetaT', 'initial'],
  ['pair.indonesian.0005', 'math', 'mat', 5, '/mæθ/', '/mæt/', 'thetaT', 'final'],
  ['pair.indonesian.0006', 'oath', 'oat', 6, '/oʊθ/', '/oʊt/', 'thetaT', 'final'],
  ['pair.indonesian.0007', 'thigh', 'tie', 1, '/θaɪ/', '/taɪ/', 'thetaT', 'initial'],
  ['pair.indonesian.0008', 'thorn', 'torn', 1, '/θɔːrn/', '/tɔːrn/', 'thetaT', 'initial'],
  ['pair.indonesian.0009', 'thought', 'taught', 2, '/θɔːt/', '/tɔːt/', 'thetaT', 'initial'],
  ['pair.indonesian.0010', 'three', 'tree', 2, '/θriː/', '/triː/', 'thetaT', 'initial'],
  ['pair.indonesian.0011', 'thread', 'tread', 3, '/θrɛd/', '/trɛd/', 'thetaT', 'initial'],
  ['pair.indonesian.0012', 'threw', 'true', 3, '/θruː/', '/truː/', 'thetaT', 'initial'],
];

const ethD: Row[] = [
  ['pair.indonesian.0013', 'then', 'den', 1, '/ðɛn/', '/dɛn/', 'ethD', 'initial'],
  ['pair.indonesian.0014', 'though', 'dough', 2, '/ðoʊ/', '/doʊ/', 'ethD', 'initial'],
  ['pair.indonesian.0015', 'they', 'day', 3, '/ðeɪ/', '/deɪ/', 'ethD', 'initial'],
  ['pair.indonesian.0016', 'there', 'dare', 4, '/ðɛə/', '/dɛə/', 'ethD', 'initial'],
  ['pair.indonesian.0017', 'breathe', 'breed', 5, '/briːð/', '/briːd/', 'ethD', 'final'],
  ['pair.indonesian.0018', 'loathe', 'load', 6, '/loʊð/', '/loʊd/', 'ethD', 'final'],
  ['pair.indonesian.0019', 'those', 'doze', 1, '/ðoʊz/', '/doʊz/', 'ethD', 'initial'],
  ['pair.indonesian.0020', 'father', 'fodder', 2, '/ˈfɑːðər/', '/ˈfɑːdər/', 'ethD', 'medial'],
  ['pair.indonesian.0021', 'lather', 'ladder', 3, '/ˈlæðər/', '/ˈlædər/', 'ethD', 'medial'],
  ['pair.indonesian.0022', 'seethe', 'seed', 3, '/siːð/', '/siːd/', 'ethD', 'final'],
];

const vF: Row[] = [
  ['pair.indonesian.0023', 'vine', 'fine', 1, '/vaɪn/', '/faɪn/', 'vF', 'initial'],
  ['pair.indonesian.0024', 'vast', 'fast', 1, '/væst/', '/fæst/', 'vF', 'initial'],
  ['pair.indonesian.0025', 'veil', 'fail', 1, '/veɪl/', '/feɪl/', 'vF', 'initial'],
  ['pair.indonesian.0026', 'vat', 'fat', 2, '/væt/', '/fæt/', 'vF', 'initial'],
  ['pair.indonesian.0027', 'vault', 'fault', 2, '/vɔːlt/', '/fɔːlt/', 'vF', 'initial'],
  ['pair.indonesian.0028', 'view', 'few', 2, '/vjuː/', '/fjuː/', 'vF', 'initial'],
  ['pair.indonesian.0029', 'van', 'fan', 3, '/væn/', '/fæn/', 'vF', 'initial'],
  ['pair.indonesian.0030', 'very', 'ferry', 3, '/ˈvɛri/', '/ˈfɛri/', 'vF', 'initial'],
  ['pair.indonesian.0031', 'veer', 'fear', 3, '/vɪər/', '/fɪər/', 'vF', 'initial'],
  ['pair.indonesian.0032', 'vase', 'face', 4, '/veɪs/', '/feɪs/', 'vF', 'initial'],
  ['pair.indonesian.0033', 'save', 'safe', 5, '/seɪv/', '/seɪf/', 'vF', 'final'],
  ['pair.indonesian.0034', 'leave', 'leaf', 6, '/liːv/', '/liːf/', 'vF', 'final'],
];

const aVsUh: Row[] = [
  ['pair.indonesian.0035', 'cat', 'cut', 1, '/kæt/', '/kʌt/', 'aVsUh', 'medial'],
  ['pair.indonesian.0036', 'batter', 'butter', 2, '/ˈbætər/', '/ˈbʌtər/', 'aVsUh', 'medial'],
  ['pair.indonesian.0037', 'ran', 'run', 3, '/ræn/', '/rʌn/', 'aVsUh', 'medial'],
  ['pair.indonesian.0038', 'cap', 'cup', 4, '/kæp/', '/kʌp/', 'aVsUh', 'medial'],
  ['pair.indonesian.0039', 'hang', 'hung', 5, '/hæŋ/', '/hʌŋ/', 'aVsUh', 'medial'],
  ['pair.indonesian.0040', 'stamp', 'stump', 6, '/stæmp/', '/stʌmp/', 'aVsUh', 'medial'],
  ['pair.indonesian.0041', 'bat', 'but', 1, '/bæt/', '/bʌt/', 'aVsUh', 'medial'],
  ['pair.indonesian.0042', 'hat', 'hut', 1, '/hæt/', '/hʌt/', 'aVsUh', 'medial'],
  ['pair.indonesian.0043', 'bag', 'bug', 2, '/bæɡ/', '/bʌɡ/', 'aVsUh', 'medial'],
  ['pair.indonesian.0044', 'mad', 'mud', 2, '/mæd/', '/mʌd/', 'aVsUh', 'medial'],
  ['pair.indonesian.0045', 'pan', 'pun', 3, '/pæn/', '/pʌn/', 'aVsUh', 'medial'],
  ['pair.indonesian.0046', 'match', 'much', 3, '/mætʃ/', '/mʌtʃ/', 'aVsUh', 'medial'],
];

const iVsI: Row[] = [
  ['pair.indonesian.0047', 'sheep', 'ship', 1, '/ʃiːp/', '/ʃɪp/', 'iVsI', 'medial'],
  ['pair.indonesian.0048', 'leave', 'live', 2, '/liːv/', '/lɪv/', 'iVsI', 'medial'],
  ['pair.indonesian.0049', 'beat', 'bit', 3, '/biːt/', '/bɪt/', 'iVsI', 'medial'],
  ['pair.indonesian.0050', 'feet', 'fit', 4, '/fiːt/', '/fɪt/', 'iVsI', 'medial'],
  ['pair.indonesian.0051', 'neat', 'knit', 5, '/niːt/', '/nɪt/', 'iVsI', 'medial'],
  ['pair.indonesian.0052', 'peach', 'pitch', 6, '/piːtʃ/', '/pɪtʃ/', 'iVsI', 'medial'],
  ['pair.indonesian.0053', 'bean', 'bin', 1, '/biːn/', '/bɪn/', 'iVsI', 'medial'],
  ['pair.indonesian.0054', 'keen', 'kin', 1, '/kiːn/', '/kɪn/', 'iVsI', 'medial'],
  ['pair.indonesian.0055', 'reed', 'rid', 2, '/riːd/', '/rɪd/', 'iVsI', 'medial'],
  ['pair.indonesian.0056', 'deep', 'dip', 2, '/diːp/', '/dɪp/', 'iVsI', 'medial'],
  ['pair.indonesian.0057', 'seal', 'sill', 3, '/siːl/', '/sɪl/', 'iVsI', 'medial'],
  ['pair.indonesian.0058', 'heap', 'hip', 3, '/hiːp/', '/hɪp/', 'iVsI', 'medial'],
];

/* ---------- export category object ----------------------------- */
const indonesian: Category = {
  category: 'Bahasa Indonesia',
  pairs: [
    ...thetaT.map(r => make(r, 'θ', 't')),
    ...ethD.map(r => make(r, 'ð', 'd')),
    ...vF.map(r => make(r, 'v', 'f')),
    ...aVsUh.map(r => make(r, 'æ', 'ʌ')),
    ...iVsI.map(r => make(r, 'iː', 'ɪ')),
  ],
};

export default indonesian;
