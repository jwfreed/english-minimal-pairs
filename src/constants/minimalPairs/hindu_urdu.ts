// constants/minimalPairs/hindu_urdu.ts
import type { Category } from '../minimalPairs';
import { make, type Row } from '../minimalPairRow';

/* ---------- word-lists with group IDs --------------------------- */
const thetaT: Row[] = [
  ['pair.hindi-urdu.0001', 'thin', 'tin', 1, '/θɪn/', '/tɪn/', 'thetaT', 'initial'],
  ['pair.hindi-urdu.0002', 'thigh', 'tie', 1, '/θaɪ/', '/taɪ/', 'thetaT', 'initial'],
  ['pair.hindi-urdu.0003', 'thorn', 'torn', 1, '/θɔːrn/', '/tɔːrn/', 'thetaT', 'initial'],
  ['pair.hindi-urdu.0004', 'thick', 'tick', 2, '/θɪk/', '/tɪk/', 'thetaT', 'initial'],
  ['pair.hindi-urdu.0005', 'thought', 'taught', 2, '/θɔːt/', '/tɔːt/', 'thetaT', 'initial'],
  ['pair.hindi-urdu.0006', 'three', 'tree', 2, '/θriː/', '/triː/', 'thetaT', 'initial'],
  ['pair.hindi-urdu.0007', 'thank', 'tank', 3, '/θæŋk/', '/tæŋk/', 'thetaT', 'initial'],
  ['pair.hindi-urdu.0008', 'thread', 'tread', 3, '/θrɛd/', '/trɛd/', 'thetaT', 'initial'],
  ['pair.hindi-urdu.0009', 'threw', 'true', 3, '/θruː/', '/truː/', 'thetaT', 'initial'],
  ['pair.hindi-urdu.0010', 'thaw', 'taw', 4, '/θɔː/', '/tɔː/', 'thetaT', 'initial'],
  ['pair.hindi-urdu.0011', 'math', 'mat', 5, '/mæθ/', '/mæt/', 'thetaT', 'final'],
  ['pair.hindi-urdu.0012', 'oath', 'oat', 6, '/oʊθ/', '/oʊt/', 'thetaT', 'final'],
];

const ethD: Row[] = [
  ['pair.hindi-urdu.0013', 'then', 'den', 1, '/ðɛn/', '/dɛn/', 'ethD', 'initial'],
  ['pair.hindi-urdu.0014', 'those', 'doze', 1, '/ðoʊz/', '/doʊz/', 'ethD', 'initial'],
  ['pair.hindi-urdu.0015', 'though', 'dough', 2, '/ðoʊ/', '/doʊ/', 'ethD', 'initial'],
  ['pair.hindi-urdu.0016', 'father', 'fodder', 2, '/ˈfɑːðər/', '/ˈfɑːdər/', 'ethD', 'medial'],
  ['pair.hindi-urdu.0017', 'they', 'day', 3, '/ðeɪ/', '/deɪ/', 'ethD', 'initial'],
  ['pair.hindi-urdu.0018', 'lather', 'ladder', 3, '/ˈlæðər/', '/ˈlædər/', 'ethD', 'medial'],
  ['pair.hindi-urdu.0019', 'seethe', 'seed', 3, '/siːð/', '/siːd/', 'ethD', 'final'],
  ['pair.hindi-urdu.0020', 'there', 'dare', 4, '/ðɛə/', '/dɛə/', 'ethD', 'initial'],
  ['pair.hindi-urdu.0021', 'soothe', 'sued', 4, '/suːð/', '/suːd/', 'ethD', 'final'],
  ['pair.hindi-urdu.0022', 'breathe', 'breed', 5, '/briːð/', '/briːd/', 'ethD', 'final'],
  ['pair.hindi-urdu.0023', 'loathe', 'load', 6, '/loʊð/', '/loʊd/', 'ethD', 'final'],
];

const zS: Row[] = [
  ['pair.hindi-urdu.0024', 'zip', 'sip', 1, '/zɪp/', '/sɪp/', 'zS', 'initial'],
  ['pair.hindi-urdu.0025', 'zeal', 'seal', 2, '/ziːl/', '/siːl/', 'zS', 'initial'],
  ['pair.hindi-urdu.0026', 'zone', 'sewn', 3, '/zoʊn/', '/soʊn/', 'zS', 'initial'],
  ['pair.hindi-urdu.0027', 'zoo', 'sue', 4, '/zuː/', '/suː/', 'zS', 'initial'],
  ['pair.hindi-urdu.0028', 'buzz', 'bus', 5, '/bʌz/', '/bʌs/', 'zS', 'final'],
  ['pair.hindi-urdu.0029', 'lies', 'lice', 6, '/laɪz/', '/laɪs/', 'zS', 'final'],
  ['pair.hindi-urdu.0030', 'zap', 'sap', 1, '/zæp/', '/sæp/', 'zS', 'initial'],
  ['pair.hindi-urdu.0031', 'zinc', 'sink', 1, '/zɪŋk/', '/sɪŋk/', 'zS', 'initial'],
  ['pair.hindi-urdu.0032', 'rise', 'rice', 2, '/raɪz/', '/raɪs/', 'zS', 'final'],
  ['pair.hindi-urdu.0033', 'maze', 'mace', 2, '/meɪz/', '/meɪs/', 'zS', 'final'],
  ['pair.hindi-urdu.0034', 'phase', 'face', 3, '/feɪz/', '/feɪs/', 'zS', 'final'],
  ['pair.hindi-urdu.0035', 'prize', 'price', 3, '/praɪz/', '/praɪs/', 'zS', 'final'],
];

const wV: Row[] = [
  ['pair.hindi-urdu.0036', 'wine', 'vine', 1, '/waɪn/', '/vaɪn/', 'wV', 'initial'],
  ['pair.hindi-urdu.0037', 'west', 'vest', 2, '/wɛst/', '/vɛst/', 'wV', 'initial'],
  ['pair.hindi-urdu.0038', 'wow', 'vow', 3, '/waʊ/', '/vaʊ/', 'wV', 'initial'],
  ['pair.hindi-urdu.0039', 'wane', 'vane', 4, '/weɪn/', '/veɪn/', 'wV', 'initial'],
  ['pair.hindi-urdu.0040', 'wheel', 'veal', 5, '/wiːl/', '/viːl/', 'wV', 'initial'],
  ['pair.hindi-urdu.0041', 'wiper', 'viper', 6, '/ˈwaɪpər/', '/ˈvaɪpər/', 'wV', 'initial'],
];

const aVsE: Row[] = [
  ['pair.hindi-urdu.0042', 'bad', 'bed', 1, '/bæd/', '/bɛd/', 'aVsE', 'medial'],
  ['pair.hindi-urdu.0043', 'bag', 'beg', 1, '/bæɡ/', '/bɛɡ/', 'aVsE', 'medial'],
  ['pair.hindi-urdu.0044', 'man', 'men', 1, '/mæn/', '/mɛn/', 'aVsE', 'medial'],
  ['pair.hindi-urdu.0045', 'pan', 'pen', 2, '/pæn/', '/pɛn/', 'aVsE', 'medial'],
  ['pair.hindi-urdu.0046', 'gas', 'guess', 2, '/ɡæs/', '/ɡɛs/', 'aVsE', 'medial'],
  ['pair.hindi-urdu.0047', 'sad', 'said', 2, '/sæd/', '/sɛd/', 'aVsE', 'medial'],
  ['pair.hindi-urdu.0048', 'dad', 'dead', 3, '/dæd/', '/dɛd/', 'aVsE', 'medial'],
  ['pair.hindi-urdu.0049', 'land', 'lend', 3, '/lænd/', '/lɛnd/', 'aVsE', 'medial'],
  ['pair.hindi-urdu.0050', 'mat', 'met', 3, '/mæt/', '/mɛt/', 'aVsE', 'medial'],
  ['pair.hindi-urdu.0051', 'bat', 'bet', 4, '/bæt/', '/bɛt/', 'aVsE', 'medial'],
  ['pair.hindi-urdu.0052', 'band', 'bend', 5, '/bænd/', '/bɛnd/', 'aVsE', 'medial'],
  ['pair.hindi-urdu.0053', 'ham', 'hem', 6, '/hæm/', '/hɛm/', 'aVsE', 'medial'],
];

/* ---------- export category object ----------------------------- */
const hinduUrdu: Category = {
  category: 'हिन्दी / اردو',
  pairs: [
    ...thetaT.map(r => make(r, 'θ', 't')),
    ...ethD.map(r => make(r, 'ð', 'd')),
    ...zS.map(r => make(r, 'z', 's')),
    ...wV.map(r => make(r, 'w', 'v')),
    ...aVsE.map(r => make(r, 'æ', 'ɛ')),
  ],
};

export default hinduUrdu;
