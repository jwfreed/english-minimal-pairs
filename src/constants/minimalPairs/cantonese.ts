// constants/minimalPairs/cantonese.ts
import type { Category } from '../minimalPairs';
import { make, type Row } from '../minimalPairRow';

/* ---------- word-lists with group IDs --------------------------- */
const thetaT: Row[] = [
  ['pair.cantonese.0001', 'thin', 'tin', 1, '/θɪn/', '/tɪn/', 'thetaT', 'initial'],
  ['pair.cantonese.0002', 'thigh', 'tie', 1, '/θaɪ/', '/taɪ/', 'thetaT', 'initial'],
  ['pair.cantonese.0003', 'thorn', 'torn', 1, '/θɔːrn/', '/tɔːrn/', 'thetaT', 'initial'],
  ['pair.cantonese.0004', 'thick', 'tick', 2, '/θɪk/', '/tɪk/', 'thetaT', 'initial'],
  ['pair.cantonese.0005', 'thought', 'taught', 2, '/θɔːt/', '/tɔːt/', 'thetaT', 'initial'],
  ['pair.cantonese.0006', 'three', 'tree', 2, '/θriː/', '/triː/', 'thetaT', 'initial'],
  ['pair.cantonese.0007', 'thank', 'tank', 3, '/θæŋk/', '/tæŋk/', 'thetaT', 'initial'],
  ['pair.cantonese.0008', 'thread', 'tread', 3, '/θrɛd/', '/trɛd/', 'thetaT', 'initial'],
  ['pair.cantonese.0009', 'threw', 'true', 3, '/θruː/', '/truː/', 'thetaT', 'initial'],
  ['pair.cantonese.0010', 'thaw', 'taw', 4, '/θɔː/', '/tɔː/', 'thetaT', 'initial'],
  ['pair.cantonese.0011', 'math', 'mat', 5, '/mæθ/', '/mæt/', 'thetaT', 'final'],
  ['pair.cantonese.0012', 'oath', 'oat', 6, '/oʊθ/', '/oʊt/', 'thetaT', 'final'],
];

const ethD: Row[] = [
  ['pair.cantonese.0013', 'then', 'den', 1, '/ðɛn/', '/dɛn/', 'ethD', 'initial'],
  ['pair.cantonese.0014', 'those', 'doze', 1, '/ðoʊz/', '/doʊz/', 'ethD', 'initial'],
  ['pair.cantonese.0015', 'though', 'dough', 2, '/ðoʊ/', '/doʊ/', 'ethD', 'initial'],
  ['pair.cantonese.0016', 'father', 'fodder', 2, '/ˈfɑːðər/', '/ˈfɑːdər/', 'ethD', 'medial'],
  ['pair.cantonese.0017', 'they', 'day', 3, '/ðeɪ/', '/deɪ/', 'ethD', 'initial'],
  ['pair.cantonese.0018', 'lather', 'ladder', 3, '/ˈlæðər/', '/ˈlædər/', 'ethD', 'medial'],
  ['pair.cantonese.0019', 'seethe', 'seed', 3, '/siːð/', '/siːd/', 'ethD', 'final'],
  ['pair.cantonese.0020', 'there', 'dare', 4, '/ðɛə/', '/dɛə/', 'ethD', 'initial'],
  ['pair.cantonese.0021', 'soothe', 'sued', 4, '/suːð/', '/suːd/', 'ethD', 'final'],
  ['pair.cantonese.0022', 'breathe', 'breed', 5, '/briːð/', '/briːd/', 'ethD', 'final'],
  ['pair.cantonese.0023', 'loathe', 'load', 6, '/loʊð/', '/loʊd/', 'ethD', 'final'],
];

const vW: Row[] = [
  ['pair.cantonese.0024', 'vine', 'wine', 1, '/vaɪn/', '/waɪn/', 'vW', 'initial'],
  ['pair.cantonese.0025', 'vent', 'went', 1, '/vɛnt/', '/wɛnt/', 'vW', 'initial'],
  ['pair.cantonese.0026', 'vet', 'wet', 1, '/vɛt/', '/wɛt/', 'vW', 'initial'],
  ['pair.cantonese.0027', 'vest', 'west', 2, '/vɛst/', '/wɛst/', 'vW', 'initial'],
  ['pair.cantonese.0028', 'vile', 'while', 2, '/vaɪl/', '/waɪl/', 'vW', 'initial'],
  ['pair.cantonese.0029', 'verse', 'worse', 2, '/vɜːrs/', '/wɜːrs/', 'vW', 'initial'],
  ['pair.cantonese.0030', 'vow', 'wow', 3, '/vaʊ/', '/waʊ/', 'vW', 'initial'],
  ['pair.cantonese.0031', 'veil', 'wail', 3, '/veɪl/', '/weɪl/', 'vW', 'initial'],
  ['pair.cantonese.0032', 'vane', 'wane', 4, '/veɪn/', '/weɪn/', 'vW', 'initial'],
  ['pair.cantonese.0033', 'veal', 'wheel', 5, '/viːl/', '/wiːl/', 'vW', 'initial'],
  ['pair.cantonese.0034', 'viper', 'wiper', 6, '/ˈvaɪpər/', '/ˈwaɪpər/', 'vW', 'initial'],
];

const rL: Row[] = [
  ['pair.cantonese.0035', 'right', 'light', 1, '/raɪt/', '/laɪt/', 'rL', 'initial'],
  ['pair.cantonese.0036', 'red', 'led', 1, '/rɛd/', '/lɛd/', 'rL', 'initial'],
  ['pair.cantonese.0037', 'row', 'low', 1, '/roʊ/', '/loʊ/', 'rL', 'initial'],
  ['pair.cantonese.0038', 'rate', 'late', 2, '/reɪt/', '/leɪt/', 'rL', 'initial'],
  ['pair.cantonese.0039', 'road', 'load', 2, '/roʊd/', '/loʊd/', 'rL', 'initial'],
  ['pair.cantonese.0040', 'rice', 'lice', 2, '/raɪs/', '/laɪs/', 'rL', 'initial'],
  ['pair.cantonese.0041', 'rip', 'lip', 3, '/rɪp/', '/lɪp/', 'rL', 'initial'],
  ['pair.cantonese.0042', 'rain', 'lane', 3, '/reɪn/', '/leɪn/', 'rL', 'initial'],
  ['pair.cantonese.0043', 'read', 'lead', 3, '/riːd/', '/liːd/', 'rL', 'initial'],
  ['pair.cantonese.0044', 'rake', 'lake', 4, '/reɪk/', '/leɪk/', 'rL', 'initial'],
  ['pair.cantonese.0045', 'rung', 'lung', 4, '/rʌŋ/', '/lʌŋ/', 'rL', 'initial'],
  ['pair.cantonese.0046', 'correct', 'collect', 5, '/kəˈrɛkt/', '/kəˈlɛkt/', 'rL', 'medial'],
  ['pair.cantonese.0047', 'ride', 'lied', 5, '/raɪd/', '/laɪd/', 'rL', 'initial'],
  ['pair.cantonese.0048', 'crowd', 'cloud', 6, '/kraʊd/', '/klaʊd/', 'rL', 'initial'],
];

const iVsI: Row[] = [
  ['pair.cantonese.0049', 'sheep', 'ship', 1, '/ʃiːp/', '/ʃɪp/', 'iVsI', 'medial'],
  ['pair.cantonese.0050', 'peel', 'pill', 1, '/piːl/', '/pɪl/', 'iVsI', 'medial'],
  ['pair.cantonese.0051', 'bean', 'bin', 1, '/biːn/', '/bɪn/', 'iVsI', 'medial'],
  ['pair.cantonese.0052', 'leave', 'live', 2, '/liːv/', '/lɪv/', 'iVsI', 'medial'],
  ['pair.cantonese.0053', 'feel', 'fill', 2, '/fiːl/', '/fɪl/', 'iVsI', 'medial'],
  ['pair.cantonese.0054', 'reed', 'rid', 2, '/riːd/', '/rɪd/', 'iVsI', 'medial'],
  ['pair.cantonese.0055', 'beat', 'bit', 3, '/biːt/', '/bɪt/', 'iVsI', 'medial'],
  ['pair.cantonese.0056', 'seal', 'sill', 3, '/siːl/', '/sɪl/', 'iVsI', 'medial'],
  ['pair.cantonese.0057', 'heap', 'hip', 3, '/hiːp/', '/hɪp/', 'iVsI', 'medial'],
  ['pair.cantonese.0058', 'feet', 'fit', 4, '/fiːt/', '/fɪt/', 'iVsI', 'medial'],
  ['pair.cantonese.0059', 'neat', 'knit', 5, '/niːt/', '/nɪt/', 'iVsI', 'medial'],
  ['pair.cantonese.0060', 'peach', 'pitch', 6, '/piːtʃ/', '/pɪtʃ/', 'iVsI', 'medial'],
];

/* ---------- export category object ----------------------------- */
const cantonese: Category = {
  category: '廣東話',
  pairs: [
    ...thetaT.map(r => make(r, 'θ', 't')),
    ...ethD.map(r => make(r, 'ð', 'd')),
    ...vW.map(r => make(r, 'v', 'w')),
    ...rL.map(r => make(r, 'r', 'l')),
    ...iVsI.map(r => make(r, 'iː', 'ɪ')),
  ],
};

export default cantonese;
