// constants/minimalPairs/portuguese.ts
import type { Category } from '../minimalPairs';
import { make, type Row } from '../minimalPairRow';

/* ---------- word-lists with group IDs --------------------------- */
const thetaT: Row[] = [
  ['pair.portuguese.0001', 'thin', 'tin', 1, '/θɪn/', '/tɪn/', 'thetaT', 'initial'],
  ['pair.portuguese.0002', 'thigh', 'tie', 1, '/θaɪ/', '/taɪ/', 'thetaT', 'initial'],
  ['pair.portuguese.0003', 'thorn', 'torn', 1, '/θɔːrn/', '/tɔːrn/', 'thetaT', 'initial'],
  ['pair.portuguese.0004', 'thick', 'tick', 2, '/θɪk/', '/tɪk/', 'thetaT', 'initial'],
  ['pair.portuguese.0005', 'thought', 'taught', 2, '/θɔːt/', '/tɔːt/', 'thetaT', 'initial'],
  ['pair.portuguese.0006', 'three', 'tree', 2, '/θriː/', '/triː/', 'thetaT', 'initial'],
  ['pair.portuguese.0007', 'thank', 'tank', 3, '/θæŋk/', '/tæŋk/', 'thetaT', 'initial'],
  ['pair.portuguese.0008', 'thrill', 'trill', 3, '/θrɪl/', '/trɪl/', 'thetaT', 'initial'],
  ['pair.portuguese.0009', 'thread', 'tread', 3, '/θrɛd/', '/trɛd/', 'thetaT', 'initial'],
  ['pair.portuguese.0010', 'thaw', 'taw', 4, '/θɔː/', '/tɔː/', 'thetaT', 'initial'],
  ['pair.portuguese.0011', 'math', 'mat', 5, '/mæθ/', '/mæt/', 'thetaT', 'final'],
  ['pair.portuguese.0012', 'oath', 'oat', 6, '/oʊθ/', '/oʊt/', 'thetaT', 'final'],
];

const ethD: Row[] = [
  ['pair.portuguese.0013', 'then', 'den', 1, '/ðɛn/', '/dɛn/', 'ethD', 'initial'],
  ['pair.portuguese.0014', 'those', 'doze', 1, '/ðoʊz/', '/doʊz/', 'ethD', 'initial'],
  ['pair.portuguese.0015', 'though', 'dough', 2, '/ðoʊ/', '/doʊ/', 'ethD', 'initial'],
  ['pair.portuguese.0016', 'father', 'fodder', 2, '/ˈfɑːðər/', '/ˈfɑːdər/', 'ethD', 'medial'],
  ['pair.portuguese.0017', 'they', 'day', 3, '/ðeɪ/', '/deɪ/', 'ethD', 'initial'],
  ['pair.portuguese.0018', 'lather', 'ladder', 3, '/ˈlæðər/', '/ˈlædər/', 'ethD', 'medial'],
  ['pair.portuguese.0019', 'seethe', 'seed', 3, '/siːð/', '/siːd/', 'ethD', 'final'],
  ['pair.portuguese.0020', 'there', 'dare', 4, '/ðɛə/', '/dɛə/', 'ethD', 'initial'],
  ['pair.portuguese.0021', 'soothe', 'sued', 4, '/suːð/', '/suːd/', 'ethD', 'final'],
  ['pair.portuguese.0022', 'breathe', 'breed', 5, '/briːð/', '/briːd/', 'ethD', 'final'],
  ['pair.portuguese.0023', 'loathe', 'load', 6, '/loʊð/', '/loʊd/', 'ethD', 'final'],
];

const iVsI: Row[] = [
  ['pair.portuguese.0024', 'sheep', 'ship', 1, '/ʃiːp/', '/ʃɪp/', 'iVsI', 'medial'],
  ['pair.portuguese.0025', 'peel', 'pill', 1, '/piːl/', '/pɪl/', 'iVsI', 'medial'],
  ['pair.portuguese.0026', 'heel', 'hill', 1, '/hiːl/', '/hɪl/', 'iVsI', 'medial'],
  ['pair.portuguese.0027', 'leave', 'live', 2, '/liːv/', '/lɪv/', 'iVsI', 'medial'],
  ['pair.portuguese.0028', 'feel', 'fill', 2, '/fiːl/', '/fɪl/', 'iVsI', 'medial'],
  ['pair.portuguese.0029', 'bead', 'bid', 2, '/biːd/', '/bɪd/', 'iVsI', 'medial'],
  ['pair.portuguese.0030', 'beat', 'bit', 3, '/biːt/', '/bɪt/', 'iVsI', 'medial'],
  ['pair.portuguese.0031', 'green', 'grin', 3, '/ɡriːn/', '/ɡrɪn/', 'iVsI', 'medial'],
  ['pair.portuguese.0032', 'seek', 'sick', 3, '/siːk/', '/sɪk/', 'iVsI', 'medial'],
  ['pair.portuguese.0033', 'feet', 'fit', 4, '/fiːt/', '/fɪt/', 'iVsI', 'medial'],
  ['pair.portuguese.0034', 'neat', 'knit', 5, '/niːt/', '/nɪt/', 'iVsI', 'medial'],
  ['pair.portuguese.0035', 'peach', 'pitch', 6, '/piːtʃ/', '/pɪtʃ/', 'iVsI', 'medial'],
];

const uVsU: Row[] = [
  ['pair.portuguese.0036', 'pool', 'pull', 1, '/puːl/', '/pʊl/', 'uVsU', 'medial'],
  ['pair.portuguese.0037', 'suit', 'soot', 2, '/suːt/', '/sʊt/', 'uVsU', 'medial'],
  ['pair.portuguese.0038', 'fool', 'full', 3, '/fuːl/', '/fʊl/', 'uVsU', 'medial'],
  ['pair.portuguese.0039', 'wooed', 'wood', 3, '/wuːd/', '/wʊd/', 'uVsU', 'medial'],
  ['pair.portuguese.0040', 'Luke', 'look', 4, '/luːk/', '/lʊk/', 'uVsU', 'medial'],
  ['pair.portuguese.0041', 'cooed', 'could', 5, '/kuːd/', '/kʊd/', 'uVsU', 'medial'],
  ['pair.portuguese.0042', 'stewed', 'stood', 6, '/stuːd/', '/stʊd/', 'uVsU', 'medial'],
];

const aVsE: Row[] = [
  ['pair.portuguese.0043', 'bad', 'bed', 1, '/bæd/', '/bɛd/', 'aVsE', 'medial'],
  ['pair.portuguese.0044', 'man', 'men', 1, '/mæn/', '/mɛn/', 'aVsE', 'medial'],
  ['pair.portuguese.0045', 'sat', 'set', 1, '/sæt/', '/sɛt/', 'aVsE', 'medial'],
  ['pair.portuguese.0046', 'pan', 'pen', 2, '/pæn/', '/pɛn/', 'aVsE', 'medial'],
  ['pair.portuguese.0047', 'mass', 'mess', 2, '/mæs/', '/mɛs/', 'aVsE', 'medial'],
  ['pair.portuguese.0048', 'sad', 'said', 2, '/sæd/', '/sɛd/', 'aVsE', 'medial'],
  ['pair.portuguese.0049', 'dad', 'dead', 3, '/dæd/', '/dɛd/', 'aVsE', 'medial'],
  ['pair.portuguese.0050', 'land', 'lend', 3, '/lænd/', '/lɛnd/', 'aVsE', 'medial'],
  ['pair.portuguese.0051', 'mat', 'met', 3, '/mæt/', '/mɛt/', 'aVsE', 'medial'],
  ['pair.portuguese.0052', 'bat', 'bet', 4, '/bæt/', '/bɛt/', 'aVsE', 'medial'],
  ['pair.portuguese.0053', 'rack', 'wreck', 4, '/ræk/', '/rɛk/', 'aVsE', 'medial'],
  ['pair.portuguese.0054', 'band', 'bend', 5, '/bænd/', '/bɛnd/', 'aVsE', 'medial'],
  ['pair.portuguese.0055', 'bland', 'blend', 5, '/blænd/', '/blɛnd/', 'aVsE', 'medial'],
  ['pair.portuguese.0056', 'ham', 'hem', 6, '/hæm/', '/hɛm/', 'aVsE', 'medial'],
  ['pair.portuguese.0057', 'flash', 'flesh', 6, '/flæʃ/', '/flɛʃ/', 'aVsE', 'medial'],
];

/* ---------- export category object ----------------------------- */
const portuguese: Category = {
  category: 'Português',
  pairs: [
    ...thetaT.map(r => make(r, 'θ', 't')),
    ...ethD.map(r => make(r, 'ð', 'd')),
    ...iVsI.map(r => make(r, 'iː', 'ɪ')),
    ...uVsU.map(r => make(r, 'uː', 'ʊ')),
    ...aVsE.map(r => make(r, 'æ', 'ɛ')),
  ],
};

export default portuguese;
