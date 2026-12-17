// constants/minimalPairs/farsi.ts
import type { Category } from '../minimalPairs';
import { make, type Row } from '../minimalPairRow';

/* ---------- word-lists with group IDs --------------------------- */
const thetaT: Row[] = [
  ['pair.farsi.0001', 'thin', 'tin', 1, '/θɪn/', '/tɪn/', 'thetaT', 'initial'],
  ['pair.farsi.0002', 'thigh', 'tie', 1, '/θaɪ/', '/taɪ/', 'thetaT', 'initial'],
  ['pair.farsi.0003', 'thorn', 'torn', 1, '/θɔːrn/', '/tɔːrn/', 'thetaT', 'initial'],
  ['pair.farsi.0004', 'thick', 'tick', 2, '/θɪk/', '/tɪk/', 'thetaT', 'initial'],
  ['pair.farsi.0005', 'thought', 'taught', 2, '/θɔːt/', '/tɔːt/', 'thetaT', 'initial'],
  ['pair.farsi.0006', 'three', 'tree', 2, '/θriː/', '/triː/', 'thetaT', 'initial'],
  ['pair.farsi.0007', 'thank', 'tank', 3, '/θæŋk/', '/tæŋk/', 'thetaT', 'initial'],
  ['pair.farsi.0008', 'thread', 'tread', 3, '/θrɛd/', '/trɛd/', 'thetaT', 'initial'],
  ['pair.farsi.0009', 'threw', 'true', 3, '/θruː/', '/truː/', 'thetaT', 'initial'],
  ['pair.farsi.0010', 'thaw', 'taw', 4, '/θɔː/', '/tɔː/', 'thetaT', 'initial'],
  ['pair.farsi.0011', 'thrash', 'trash', 4, '/θræʃ/', '/træʃ/', 'thetaT', 'initial'],
  ['pair.farsi.0012', 'math', 'mat', 5, '/mæθ/', '/mæt/', 'thetaT', 'final'],
  ['pair.farsi.0013', 'bath', 'bat', 5, '/bæθ/', '/bæt/', 'thetaT', 'final'],
  ['pair.farsi.0014', 'oath', 'oat', 6, '/oʊθ/', '/oʊt/', 'thetaT', 'final'],
  ['pair.farsi.0015', 'cloth', 'clot', 6, '/klɑːθ/', '/klɑːt/', 'thetaT', 'final'],
];

const ethD: Row[] = [
  ['pair.farsi.0016', 'then', 'den', 1, '/ðɛn/', '/dɛn/', 'ethD', 'initial'],
  ['pair.farsi.0017', 'those', 'doze', 1, '/ðoʊz/', '/doʊz/', 'ethD', 'initial'],
  ['pair.farsi.0018', 'though', 'dough', 2, '/ðoʊ/', '/doʊ/', 'ethD', 'initial'],
  ['pair.farsi.0019', 'father', 'fodder', 2, '/ˈfɑːðər/', '/ˈfɑːdər/', 'ethD', 'medial'],
  ['pair.farsi.0020', 'they', 'day', 3, '/ðeɪ/', '/deɪ/', 'ethD', 'initial'],
  ['pair.farsi.0021', 'lather', 'ladder', 3, '/ˈlæðər/', '/ˈlædər/', 'ethD', 'medial'],
  ['pair.farsi.0022', 'seethe', 'seed', 3, '/siːð/', '/siːd/', 'ethD', 'final'],
  ['pair.farsi.0023', 'there', 'dare', 4, '/ðɛə/', '/dɛə/', 'ethD', 'initial'],
  ['pair.farsi.0024', 'soothe', 'sued', 4, '/suːð/', '/suːd/', 'ethD', 'final'],
  ['pair.farsi.0025', 'breathe', 'breed', 5, '/briːð/', '/briːd/', 'ethD', 'final'],
  ['pair.farsi.0026', 'loathe', 'load', 6, '/loʊð/', '/loʊd/', 'ethD', 'final'],
];

const wV: Row[] = [
  ['pair.farsi.0027', 'wine', 'vine', 1, '/waɪn/', '/vaɪn/', 'wV', 'initial'],
  ['pair.farsi.0028', 'went', 'vent', 1, '/wɛnt/', '/vɛnt/', 'wV', 'initial'],
  ['pair.farsi.0029', 'wet', 'vet', 1, '/wɛt/', '/vɛt/', 'wV', 'initial'],
  ['pair.farsi.0030', 'west', 'vest', 2, '/wɛst/', '/vɛst/', 'wV', 'initial'],
  ['pair.farsi.0031', 'while', 'vile', 2, '/waɪl/', '/vaɪl/', 'wV', 'initial'],
  ['pair.farsi.0032', 'worse', 'verse', 2, '/wɜːrs/', '/vɜːrs/', 'wV', 'initial'],
  ['pair.farsi.0033', 'wow', 'vow', 3, '/waʊ/', '/vaʊ/', 'wV', 'initial'],
  ['pair.farsi.0034', 'wail', 'veil', 3, '/weɪl/', '/veɪl/', 'wV', 'initial'],
  ['pair.farsi.0035', 'wane', 'vane', 4, '/weɪn/', '/veɪn/', 'wV', 'initial'],
  ['pair.farsi.0036', 'wheel', 'veal', 5, '/wiːl/', '/viːl/', 'wV', 'initial'],
  ['pair.farsi.0037', 'wiper', 'viper', 6, '/ˈwaɪpər/', '/ˈvaɪpər/', 'wV', 'initial'],
];

const iVsI: Row[] = [
  ['pair.farsi.0038', 'sheep', 'ship', 1, '/ʃiːp/', '/ʃɪp/', 'iVsI', 'medial'],
  ['pair.farsi.0039', 'peel', 'pill', 1, '/piːl/', '/pɪl/', 'iVsI', 'medial'],
  ['pair.farsi.0040', 'bean', 'bin', 1, '/biːn/', '/bɪn/', 'iVsI', 'medial'],
  ['pair.farsi.0041', 'leave', 'live', 2, '/liːv/', '/lɪv/', 'iVsI', 'medial'],
  ['pair.farsi.0042', 'feel', 'fill', 2, '/fiːl/', '/fɪl/', 'iVsI', 'medial'],
  ['pair.farsi.0043', 'reed', 'rid', 2, '/riːd/', '/rɪd/', 'iVsI', 'medial'],
  ['pair.farsi.0044', 'beat', 'bit', 3, '/biːt/', '/bɪt/', 'iVsI', 'medial'],
  ['pair.farsi.0045', 'green', 'grin', 3, '/ɡriːn/', '/ɡrɪn/', 'iVsI', 'medial'],
  ['pair.farsi.0046', 'seal', 'sill', 3, '/siːl/', '/sɪl/', 'iVsI', 'medial'],
  ['pair.farsi.0047', 'feet', 'fit', 4, '/fiːt/', '/fɪt/', 'iVsI', 'medial'],
  ['pair.farsi.0048', 'peak', 'pick', 4, '/piːk/', '/pɪk/', 'iVsI', 'medial'],
  ['pair.farsi.0049', 'neat', 'knit', 5, '/niːt/', '/nɪt/', 'iVsI', 'medial'],
  ['pair.farsi.0050', 'heed', 'hid', 5, '/hiːd/', '/hɪd/', 'iVsI', 'medial'],
  ['pair.farsi.0051', 'peach', 'pitch', 6, '/piːtʃ/', '/pɪtʃ/', 'iVsI', 'medial'],
  ['pair.farsi.0052', 'least', 'list', 6, '/liːst/', '/lɪst/', 'iVsI', 'medial'],
];

const aVsE: Row[] = [
  ['pair.farsi.0053', 'bad', 'bed', 1, '/bæd/', '/bɛd/', 'aVsE', 'medial'],
  ['pair.farsi.0054', 'man', 'men', 1, '/mæn/', '/mɛn/', 'aVsE', 'medial'],
  ['pair.farsi.0055', 'sat', 'set', 1, '/sæt/', '/sɛt/', 'aVsE', 'medial'],
  ['pair.farsi.0056', 'pan', 'pen', 2, '/pæn/', '/pɛn/', 'aVsE', 'medial'],
  ['pair.farsi.0057', 'mass', 'mess', 2, '/mæs/', '/mɛs/', 'aVsE', 'medial'],
  ['pair.farsi.0058', 'sad', 'said', 2, '/sæd/', '/sɛd/', 'aVsE', 'medial'],
  ['pair.farsi.0059', 'dad', 'dead', 3, '/dæd/', '/dɛd/', 'aVsE', 'medial'],
  ['pair.farsi.0060', 'land', 'lend', 3, '/lænd/', '/lɛnd/', 'aVsE', 'medial'],
  ['pair.farsi.0061', 'mat', 'met', 3, '/mæt/', '/mɛt/', 'aVsE', 'medial'],
  ['pair.farsi.0062', 'bat', 'bet', 4, '/bæt/', '/bɛt/', 'aVsE', 'medial'],
  ['pair.farsi.0063', 'rack', 'wreck', 4, '/ræk/', '/rɛk/', 'aVsE', 'medial'],
  ['pair.farsi.0064', 'band', 'bend', 5, '/bænd/', '/bɛnd/', 'aVsE', 'medial'],
  ['pair.farsi.0065', 'bland', 'blend', 5, '/blænd/', '/blɛnd/', 'aVsE', 'medial'],
  ['pair.farsi.0066', 'ham', 'hem', 6, '/hæm/', '/hɛm/', 'aVsE', 'medial'],
  ['pair.farsi.0067', 'flash', 'flesh', 6, '/flæʃ/', '/flɛʃ/', 'aVsE', 'medial'],
];

/* ---------- export category object ----------------------------- */
const farsi: Category = {
  category: 'فارسی',
  pairs: [
    ...thetaT.map(r => make(r, 'θ', 't')),
    ...ethD.map(r => make(r, 'ð', 'd')),
    ...wV.map(r => make(r, 'w', 'v')),
    ...iVsI.map(r => make(r, 'iː', 'ɪ')),
    ...aVsE.map(r => make(r, 'æ', 'ɛ')),
  ],
};

export default farsi;
