// constants/minimalPairs/turkish.ts
import type { Category } from '../minimalPairs';
import { make, type Row } from '../minimalPairRow';

/* ---------- word-lists with group IDs --------------------------- */
const thetaT: Row[] = [
  ['pair.turkish.0001', 'thin', 'tin', 1, '/θɪn/', '/tɪn/', 'thetaT', 'initial'],
  ['pair.turkish.0002', 'thigh', 'tie', 1, '/θaɪ/', '/taɪ/', 'thetaT', 'initial'],
  ['pair.turkish.0003', 'thorn', 'torn', 1, '/θɔːrn/', '/tɔːrn/', 'thetaT', 'initial'],
  ['pair.turkish.0004', 'thick', 'tick', 2, '/θɪk/', '/tɪk/', 'thetaT', 'initial'],
  ['pair.turkish.0005', 'thought', 'taught', 2, '/θɔːt/', '/tɔːt/', 'thetaT', 'initial'],
  ['pair.turkish.0006', 'three', 'tree', 2, '/θriː/', '/triː/', 'thetaT', 'initial'],
  ['pair.turkish.0007', 'thank', 'tank', 3, '/θæŋk/', '/tæŋk/', 'thetaT', 'initial'],
  ['pair.turkish.0008', 'thread', 'tread', 3, '/θrɛd/', '/trɛd/', 'thetaT', 'initial'],
  ['pair.turkish.0009', 'threw', 'true', 3, '/θruː/', '/truː/', 'thetaT', 'initial'],
  ['pair.turkish.0010', 'thaw', 'taw', 4, '/θɔː/', '/tɔː/', 'thetaT', 'initial'],
  ['pair.turkish.0011', 'thrash', 'trash', 4, '/θræʃ/', '/træʃ/', 'thetaT', 'initial'],
  ['pair.turkish.0012', 'math', 'mat', 5, '/mæθ/', '/mæt/', 'thetaT', 'final'],
  ['pair.turkish.0013', 'bath', 'bat', 5, '/bæθ/', '/bæt/', 'thetaT', 'final'],
  ['pair.turkish.0014', 'oath', 'oat', 6, '/oʊθ/', '/oʊt/', 'thetaT', 'final'],
  ['pair.turkish.0015', 'cloth', 'clot', 6, '/klɑːθ/', '/klɑːt/', 'thetaT', 'final'],
];

const ethD: Row[] = [
  ['pair.turkish.0016', 'then', 'den', 1, '/ðɛn/', '/dɛn/', 'ethD', 'initial'],
  ['pair.turkish.0017', 'those', 'doze', 1, '/ðoʊz/', '/doʊz/', 'ethD', 'initial'],
  ['pair.turkish.0018', 'though', 'dough', 2, '/ðoʊ/', '/doʊ/', 'ethD', 'initial'],
  ['pair.turkish.0019', 'father', 'fodder', 2, '/ˈfɑːðər/', '/ˈfɑːdər/', 'ethD', 'medial'],
  ['pair.turkish.0020', 'they', 'day', 3, '/ðeɪ/', '/deɪ/', 'ethD', 'initial'],
  ['pair.turkish.0021', 'lather', 'ladder', 3, '/ˈlæðər/', '/ˈlædər/', 'ethD', 'medial'],
  ['pair.turkish.0022', 'seethe', 'seed', 3, '/siːð/', '/siːd/', 'ethD', 'final'],
  ['pair.turkish.0023', 'there', 'dare', 4, '/ðɛə/', '/dɛə/', 'ethD', 'initial'],
  ['pair.turkish.0024', 'soothe', 'sued', 4, '/suːð/', '/suːd/', 'ethD', 'final'],
  ['pair.turkish.0025', 'breathe', 'breed', 5, '/briːð/', '/briːd/', 'ethD', 'final'],
  ['pair.turkish.0026', 'loathe', 'load', 6, '/loʊð/', '/loʊd/', 'ethD', 'final'],
];

const iVsI: Row[] = [
  ['pair.turkish.0027', 'sheep', 'ship', 1, '/ʃiːp/', '/ʃɪp/', 'iVsI', 'medial'],
  ['pair.turkish.0028', 'peel', 'pill', 1, '/piːl/', '/pɪl/', 'iVsI', 'medial'],
  ['pair.turkish.0029', 'bean', 'bin', 1, '/biːn/', '/bɪn/', 'iVsI', 'medial'],
  ['pair.turkish.0030', 'leave', 'live', 2, '/liːv/', '/lɪv/', 'iVsI', 'medial'],
  ['pair.turkish.0031', 'feel', 'fill', 2, '/fiːl/', '/fɪl/', 'iVsI', 'medial'],
  ['pair.turkish.0032', 'reed', 'rid', 2, '/riːd/', '/rɪd/', 'iVsI', 'medial'],
  ['pair.turkish.0033', 'beat', 'bit', 3, '/biːt/', '/bɪt/', 'iVsI', 'medial'],
  ['pair.turkish.0034', 'green', 'grin', 3, '/ɡriːn/', '/ɡrɪn/', 'iVsI', 'medial'],
  ['pair.turkish.0035', 'seal', 'sill', 3, '/siːl/', '/sɪl/', 'iVsI', 'medial'],
  ['pair.turkish.0036', 'feet', 'fit', 4, '/fiːt/', '/fɪt/', 'iVsI', 'medial'],
  ['pair.turkish.0037', 'peak', 'pick', 4, '/piːk/', '/pɪk/', 'iVsI', 'medial'],
  ['pair.turkish.0038', 'neat', 'knit', 5, '/niːt/', '/nɪt/', 'iVsI', 'medial'],
  ['pair.turkish.0039', 'heed', 'hid', 5, '/hiːd/', '/hɪd/', 'iVsI', 'medial'],
  ['pair.turkish.0040', 'peach', 'pitch', 6, '/piːtʃ/', '/pɪtʃ/', 'iVsI', 'medial'],
  ['pair.turkish.0041', 'least', 'list', 6, '/liːst/', '/lɪst/', 'iVsI', 'medial'],
];

const uVsU: Row[] = [
  ['pair.turkish.0042', 'pool', 'pull', 1, '/puːl/', '/pʊl/', 'uVsU', 'medial'],
  ['pair.turkish.0043', 'suit', 'soot', 2, '/suːt/', '/sʊt/', 'uVsU', 'medial'],
  ['pair.turkish.0044', 'fool', 'full', 3, '/fuːl/', '/fʊl/', 'uVsU', 'medial'],
  ['pair.turkish.0045', 'wooed', 'wood', 3, '/wuːd/', '/wʊd/', 'uVsU', 'medial'],
  ['pair.turkish.0046', 'Luke', 'look', 4, '/luːk/', '/lʊk/', 'uVsU', 'medial'],
  ['pair.turkish.0047', 'cooed', 'could', 5, '/kuːd/', '/kʊd/', 'uVsU', 'medial'],
  ['pair.turkish.0048', 'stewed', 'stood', 6, '/stuːd/', '/stʊd/', 'uVsU', 'medial'],
];

const aVsUh: Row[] = [
  ['pair.turkish.0049', 'cat', 'cut', 1, '/kæt/', '/kʌt/', 'aVsUh', 'medial'],
  ['pair.turkish.0050', 'bat', 'but', 1, '/bæt/', '/bʌt/', 'aVsUh', 'medial'],
  ['pair.turkish.0051', 'hat', 'hut', 1, '/hæt/', '/hʌt/', 'aVsUh', 'medial'],
  ['pair.turkish.0052', 'batter', 'butter', 2, '/ˈbætər/', '/ˈbʌtər/', 'aVsUh', 'medial'],
  ['pair.turkish.0053', 'bag', 'bug', 2, '/bæɡ/', '/bʌɡ/', 'aVsUh', 'medial'],
  ['pair.turkish.0054', 'mad', 'mud', 2, '/mæd/', '/mʌd/', 'aVsUh', 'medial'],
  ['pair.turkish.0055', 'ran', 'run', 3, '/ræn/', '/rʌn/', 'aVsUh', 'medial'],
  ['pair.turkish.0056', 'pan', 'pun', 3, '/pæn/', '/pʌn/', 'aVsUh', 'medial'],
  ['pair.turkish.0057', 'match', 'much', 3, '/mætʃ/', '/mʌtʃ/', 'aVsUh', 'medial'],
  ['pair.turkish.0058', 'cap', 'cup', 4, '/kæp/', '/kʌp/', 'aVsUh', 'medial'],
  ['pair.turkish.0059', 'hang', 'hung', 5, '/hæŋ/', '/hʌŋ/', 'aVsUh', 'medial'],
  ['pair.turkish.0060', 'stamp', 'stump', 6, '/stæmp/', '/stʌmp/', 'aVsUh', 'medial'],
];

/* ---------- export category object ----------------------------- */
const turkish: Category = {
  category: 'Türkçe',
  pairs: [
    ...thetaT.map(r => make(r, 'θ', 't')),
    ...ethD.map(r => make(r, 'ð', 'd')),
    ...iVsI.map(r => make(r, 'iː', 'ɪ')),
    ...uVsU.map(r => make(r, 'uː', 'ʊ')),
    ...aVsUh.map(r => make(r, 'æ', 'ʌ')),
  ],
};

export default turkish;
