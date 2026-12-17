// constants/minimalPairs/arabic.ts
import type { Category } from '../minimalPairs';
import { make, type Row } from '../minimalPairRow';

/* ---------- word-lists with group IDs ---------------------------- */
const pB: Row[] = [
  ['pair.arabic.0001', 'pat', 'bat', 1, '/pæt/', '/bæt/', 'pB', 'initial'],
  ['pair.arabic.0002', 'pig', 'big', 1, '/pɪɡ/', '/bɪɡ/', 'pB', 'initial'],
  ['pair.arabic.0003', 'pin', 'bin', 1, '/pɪn/', '/bɪn/', 'pB', 'initial'],
  ['pair.arabic.0004', 'pan', 'ban', 2, '/pæn/', '/bæn/', 'pB', 'initial'],
  ['pair.arabic.0005', 'pet', 'bet', 2, '/pɛt/', '/bɛt/', 'pB', 'initial'],
  ['pair.arabic.0006', 'pill', 'bill', 2, '/pɪl/', '/bɪl/', 'pB', 'initial'],
  ['pair.arabic.0007', 'pear', 'bear', 3, '/pɛə/', '/bɛə/', 'pB', 'initial'],
  ['pair.arabic.0008', 'peak', 'beak', 3, '/piːk/', '/biːk/', 'pB', 'initial'],
  ['pair.arabic.0009', 'pale', 'bale', 3, '/peɪl/', '/beɪl/', 'pB', 'initial'],
  ['pair.arabic.0010', 'pack', 'back', 4, '/pæk/', '/bæk/', 'pB', 'initial'],
  ['pair.arabic.0011', 'rapid', 'rabid', 5, '/ˈræpɪd/', '/ˈræbɪd/', 'pB', 'medial'],
  ['pair.arabic.0012', 'cap', 'cab', 6, '/kæp/', '/kæb/', 'pB', 'final'],
];

const vF: Row[] = [
  ['pair.arabic.0013', 'vine', 'fine', 1, '/vaɪn/', '/faɪn/', 'vF', 'initial'],
  ['pair.arabic.0014', 'vat', 'fat', 2, '/væt/', '/fæt/', 'vF', 'initial'],
  ['pair.arabic.0015', 'van', 'fan', 3, '/væn/', '/fæn/', 'vF', 'initial'],
  ['pair.arabic.0016', 'vase', 'face', 4, '/veɪs/', '/feɪs/', 'vF', 'initial'],
  ['pair.arabic.0017', 'save', 'safe', 5, '/seɪv/', '/seɪf/', 'vF', 'final'],
  ['pair.arabic.0018', 'leave', 'leaf', 6, '/liːv/', '/liːf/', 'vF', 'final'],
  ['pair.arabic.0019', 'vast', 'fast', 1, '/væst/', '/fæst/', 'vF', 'initial'],
  ['pair.arabic.0020', 'veil', 'fail', 1, '/veɪl/', '/feɪl/', 'vF', 'initial'],
  ['pair.arabic.0021', 'vault', 'fault', 2, '/vɔːlt/', '/fɔːlt/', 'vF', 'initial'],
  ['pair.arabic.0022', 'view', 'few', 2, '/vjuː/', '/fjuː/', 'vF', 'initial'],
  ['pair.arabic.0023', 'very', 'ferry', 3, '/ˈvɛri/', '/ˈfɛri/', 'vF', 'initial'],
  ['pair.arabic.0024', 'veer', 'fear', 3, '/vɪər/', '/fɪər/', 'vF', 'initial'],
];

const thetaS: Row[] = [
  ['pair.arabic.0025', 'thin', 'sin', 1, '/θɪn/', '/sɪn/', 'thetaS', 'initial'],
  ['pair.arabic.0026', 'thaw', 'saw', 1, '/θɔː/', '/sɔː/', 'thetaS', 'initial'],
  ['pair.arabic.0027', 'thumb', 'sum', 1, '/θʌm/', '/sʌm/', 'thetaS', 'initial'],
  ['pair.arabic.0028', 'thick', 'sick', 2, '/θɪk/', '/sɪk/', 'thetaS', 'initial'],
  ['pair.arabic.0029', 'thought', 'sought', 2, '/θɔːt/', '/sɔːt/', 'thetaS', 'initial'],
  ['pair.arabic.0030', 'thank', 'sank', 2, '/θæŋk/', '/sæŋk/', 'thetaS', 'initial'],
  ['pair.arabic.0031', 'think', 'sink', 3, '/θɪŋk/', '/sɪŋk/', 'thetaS', 'initial'],
  ['pair.arabic.0032', 'mouth', 'mouse', 4, '/maʊθ/', '/maʊs/', 'thetaS', 'final'],
  ['pair.arabic.0033', 'both', 'boss', 5, '/boʊθ/', '/bɒs/', 'thetaS', 'final'],
  ['pair.arabic.0034', 'path', 'pass', 6, '/pæθ/', '/pæs/', 'thetaS', 'final'],
];

const ethD: Row[] = [
  ['pair.arabic.0035', 'then', 'den', 1, '/ðɛn/', '/dɛn/', 'ethD', 'initial'],
  ['pair.arabic.0036', 'those', 'doze', 1, '/ðoʊz/', '/doʊz/', 'ethD', 'initial'],
  ['pair.arabic.0037', 'though', 'dough', 2, '/ðoʊ/', '/doʊ/', 'ethD', 'initial'],
  ['pair.arabic.0038', 'father', 'fodder', 2, '/ˈfɑːðər/', '/ˈfɑːdər/', 'ethD', 'medial'],
  ['pair.arabic.0039', 'they', 'day', 3, '/ðeɪ/', '/deɪ/', 'ethD', 'initial'],
  ['pair.arabic.0040', 'lather', 'ladder', 3, '/ˈlæðər/', '/ˈlædər/', 'ethD', 'medial'],
  ['pair.arabic.0041', 'seethe', 'seed', 3, '/siːð/', '/siːd/', 'ethD', 'final'],
  ['pair.arabic.0042', 'there', 'dare', 4, '/ðɛə/', '/dɛə/', 'ethD', 'initial'],
  ['pair.arabic.0043', 'soothe', 'sued', 4, '/suːð/', '/suːd/', 'ethD', 'final'],
  ['pair.arabic.0044', 'breathe', 'breed', 5, '/briːð/', '/briːd/', 'ethD', 'final'],
  ['pair.arabic.0045', 'loathe', 'load', 6, '/loʊð/', '/loʊd/', 'ethD', 'final'],
];

const iVsI: Row[] = [
  ['pair.arabic.0046', 'sheep', 'ship', 1, '/ʃiːp/', '/ʃɪp/', 'iVsI', 'medial'],
  ['pair.arabic.0047', 'peel', 'pill', 1, '/piːl/', '/pɪl/', 'iVsI', 'medial'],
  ['pair.arabic.0048', 'bean', 'bin', 1, '/biːn/', '/bɪn/', 'iVsI', 'medial'],
  ['pair.arabic.0049', 'leave', 'live', 2, '/liːv/', '/lɪv/', 'iVsI', 'medial'],
  ['pair.arabic.0050', 'feel', 'fill', 2, '/fiːl/', '/fɪl/', 'iVsI', 'medial'],
  ['pair.arabic.0051', 'reed', 'rid', 2, '/riːd/', '/rɪd/', 'iVsI', 'medial'],
  ['pair.arabic.0052', 'beat', 'bit', 3, '/biːt/', '/bɪt/', 'iVsI', 'medial'],
  ['pair.arabic.0053', 'green', 'grin', 3, '/ɡriːn/', '/ɡrɪn/', 'iVsI', 'medial'],
  ['pair.arabic.0054', 'seal', 'sill', 3, '/siːl/', '/sɪl/', 'iVsI', 'medial'],
  ['pair.arabic.0055', 'feet', 'fit', 4, '/fiːt/', '/fɪt/', 'iVsI', 'medial'],
  ['pair.arabic.0056', 'peak', 'pick', 4, '/piːk/', '/pɪk/', 'iVsI', 'medial'],
  ['pair.arabic.0057', 'neat', 'knit', 5, '/niːt/', '/nɪt/', 'iVsI', 'medial'],
  ['pair.arabic.0058', 'heed', 'hid', 5, '/hiːd/', '/hɪd/', 'iVsI', 'medial'],
  ['pair.arabic.0059', 'peach', 'pitch', 6, '/piːtʃ/', '/pɪtʃ/', 'iVsI', 'medial'],
  ['pair.arabic.0060', 'least', 'list', 6, '/liːst/', '/lɪst/', 'iVsI', 'medial'],
];

/* ---------- export category object ------------------------------- */
const arabic: Category = {
  category: 'العربية',
  pairs: [
    ...pB.map(r => make(r, 'p', 'b')),
    ...vF.map(r => make(r, 'v', 'f')),
    ...thetaS.map(r => make(r, 'θ', 's')),
    ...ethD.map(r => make(r, 'ð', 'd')),
    ...iVsI.map(r => make(r, 'iː', 'ɪ')),
  ],
};

export default arabic;
