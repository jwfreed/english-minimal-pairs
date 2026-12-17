// constants/minimalPairs/spanish.ts
import type { Category } from '../minimalPairs';
import { make, type Row } from '../minimalPairRow';

/* ---------- word-lists with group IDs ---------------------------- */
const iVsI: Row[] = [
  ['pair.spanish.0001', 'sheep', 'ship', 1, '/ʃiːp/', '/ʃɪp/', 'iVsI', 'medial'],
  ['pair.spanish.0002', 'seat', 'sit', 1, '/siːt/', '/sɪt/', 'iVsI', 'medial'],
  ['pair.spanish.0003', 'teen', 'tin', 1, '/tiːn/', '/tɪn/', 'iVsI', 'medial'],
  ['pair.spanish.0004', 'deed', 'did', 1, '/diːd/', '/dɪd/', 'iVsI', 'medial'],
  ['pair.spanish.0005', 'leave', 'live', 2, '/liːv/', '/lɪv/', 'iVsI', 'medial'],
  ['pair.spanish.0006', 'feel', 'fill', 2, '/fiːl/', '/fɪl/', 'iVsI', 'medial'],
  ['pair.spanish.0007', 'heat', 'hit', 2, '/hiːt/', '/hɪt/', 'iVsI', 'medial'],
  ['pair.spanish.0008', 'bead', 'bid', 2, '/biːd/', '/bɪd/', 'iVsI', 'medial'],
  ['pair.spanish.0009', 'beat', 'bit', 3, '/biːt/', '/bɪt/', 'iVsI', 'medial'],
  ['pair.spanish.0010', 'heal', 'hill', 3, '/hiːl/', '/hɪl/', 'iVsI', 'medial'],
  ['pair.spanish.0011', 'meal', 'mill', 3, '/miːl/', '/mɪl/', 'iVsI', 'medial'],
  ['pair.spanish.0012', 'feet', 'fit', 4, '/fiːt/', '/fɪt/', 'iVsI', 'medial'],
  ['pair.spanish.0013', 'neat', 'knit', 5, '/niːt/', '/nɪt/', 'iVsI', 'medial'],
  ['pair.spanish.0014', 'peach', 'pitch', 6, '/piːtʃ/', '/pɪtʃ/', 'iVsI', 'medial'],
];

const uhVsAh: Row[] = [
  ['pair.spanish.0015', 'cut', 'cot', 1, '/kʌt/', '/kɑːt/', 'uhVsAh', 'medial'],
  ['pair.spanish.0016', 'luck', 'lock', 2, '/lʌk/', '/lɑːk/', 'uhVsAh', 'medial'],
  ['pair.spanish.0017', 'cup', 'cop', 3, '/kʌp/', '/kɑːp/', 'uhVsAh', 'medial'],
  ['pair.spanish.0018', 'duck', 'dock', 4, '/dʌk/', '/dɑːk/', 'uhVsAh', 'medial'],
  ['pair.spanish.0019', 'hut', 'hot', 5, '/hʌt/', '/hɑːt/', 'uhVsAh', 'medial'],
  ['pair.spanish.0020', 'sung', 'song', 6, '/sʌŋ/', '/sɑːŋ/', 'uhVsAh', 'medial'],
  ['pair.spanish.0021', 'nut', 'not', 1, '/nʌt/', '/nɑːt/', 'uhVsAh', 'medial'],
  ['pair.spanish.0022', 'bus', 'boss', 1, '/bʌs/', '/bɑːs/', 'uhVsAh', 'medial'],
  ['pair.spanish.0023', 'gun', 'gone', 2, '/ɡʌn/', '/ɡɑːn/', 'uhVsAh', 'medial'],
  ['pair.spanish.0024', 'done', 'don', 2, '/dʌn/', '/dɑːn/', 'uhVsAh', 'medial'],
  ['pair.spanish.0025', 'sub', 'sob', 3, '/sʌb/', '/sɑːb/', 'uhVsAh', 'medial'],
  ['pair.spanish.0026', 'bug', 'bog', 3, '/bʌɡ/', '/bɑːɡ/', 'uhVsAh', 'medial'],
];

const aVsE: Row[] = [
  ['pair.spanish.0027', 'bad', 'bed', 1, '/bæd/', '/bɛd/', 'aVsE', 'medial'],
  ['pair.spanish.0028', 'pan', 'pen', 2, '/pæn/', '/pɛn/', 'aVsE', 'medial'],
  ['pair.spanish.0029', 'dad', 'dead', 3, '/dæd/', '/dɛd/', 'aVsE', 'medial'],
  ['pair.spanish.0030', 'bat', 'bet', 4, '/bæt/', '/bɛt/', 'aVsE', 'medial'],
  ['pair.spanish.0031', 'band', 'bend', 5, '/bænd/', '/bɛnd/', 'aVsE', 'medial'],
  ['pair.spanish.0032', 'ham', 'hem', 6, '/hæm/', '/hɛm/', 'aVsE', 'medial'],
  ['pair.spanish.0033', 'man', 'men', 1, '/mæn/', '/mɛn/', 'aVsE', 'medial'],
  ['pair.spanish.0034', 'sat', 'set', 1, '/sæt/', '/sɛt/', 'aVsE', 'medial'],
  ['pair.spanish.0035', 'gas', 'guess', 2, '/ɡæs/', '/ɡɛs/', 'aVsE', 'medial'],
  ['pair.spanish.0036', 'sad', 'said', 2, '/sæd/', '/sɛd/', 'aVsE', 'medial'],
  ['pair.spanish.0037', 'land', 'lend', 3, '/lænd/', '/lɛnd/', 'aVsE', 'medial'],
  ['pair.spanish.0038', 'mat', 'met', 3, '/mæt/', '/mɛt/', 'aVsE', 'medial'],
];

const bV: Row[] = [
  ['pair.spanish.0039', 'ban', 'van', 1, '/bæn/', '/væn/', 'bV', 'initial'],
  ['pair.spanish.0040', 'bet', 'vet', 1, '/bɛt/', '/vɛt/', 'bV', 'initial'],
  ['pair.spanish.0041', 'boat', 'vote', 1, '/boʊt/', '/voʊt/', 'bV', 'initial'],
  ['pair.spanish.0042', 'berry', 'very', 2, '/ˈbɛri/', '/ˈvɛri/', 'bV', 'initial'],
  ['pair.spanish.0043', 'best', 'vest', 2, '/bɛst/', '/vɛst/', 'bV', 'initial'],
  ['pair.spanish.0044', 'bolt', 'volt', 2, '/boʊlt/', '/voʊlt/', 'bV', 'initial'],
  ['pair.spanish.0045', 'bow', 'vow', 3, '/baʊ/', '/vaʊ/', 'bV', 'initial'],
  ['pair.spanish.0046', 'bane', 'vane', 3, '/beɪn/', '/veɪn/', 'bV', 'initial'],
  ['pair.spanish.0047', 'bat', 'vat', 4, '/bæt/', '/væt/', 'bV', 'initial'],
  ['pair.spanish.0048', 'marble', 'marvel', 5, '/ˈmɑːrbəl/', '/ˈmɑːrvəl/', 'bV', 'medial'],
  ['pair.spanish.0049', 'curb', 'curve', 6, '/kɜːrb/', '/kɜːrv/', 'bV', 'final'],
  ['pair.spanish.0050', 'bail', 'veil', 3, '/beɪl/', '/veɪl/', 'bV', 'initial'],
];

const thetaS: Row[] = [
  ['pair.spanish.0051', 'thin', 'sin', 1, '/θɪn/', '/sɪn/', 'thetaS', 'initial'],
  ['pair.spanish.0052', 'thick', 'sick', 2, '/θɪk/', '/sɪk/', 'thetaS', 'initial'],
  ['pair.spanish.0053', 'think', 'sink', 3, '/θɪŋk/', '/sɪŋk/', 'thetaS', 'initial'],
  ['pair.spanish.0054', 'theme', 'seem', 4, '/θiːm/', '/siːm/', 'thetaS', 'initial'],
  ['pair.spanish.0055', 'mouth', 'mouse', 5, '/maʊθ/', '/maʊs/', 'thetaS', 'final'],
  ['pair.spanish.0056', 'path', 'pass', 6, '/pæθ/', '/pæs/', 'thetaS', 'final'],
  ['pair.spanish.0057', 'thaw', 'saw', 1, '/θɔː/', '/sɔː/', 'thetaS', 'initial'],
  ['pair.spanish.0058', 'thumb', 'sum', 1, '/θʌm/', '/sʌm/', 'thetaS', 'initial'],
  ['pair.spanish.0059', 'thought', 'sought', 2, '/θɔːt/', '/sɔːt/', 'thetaS', 'initial'],
  ['pair.spanish.0060', 'thank', 'sank', 2, '/θæŋk/', '/sæŋk/', 'thetaS', 'initial'],
  ['pair.spanish.0061', 'faith', 'face', 3, '/feɪθ/', '/feɪs/', 'thetaS', 'final'],
  ['pair.spanish.0062', 'math', 'mass', 3, '/mæθ/', '/mæs/', 'thetaS', 'final'],
];

/* ---------- export category object ------------------------------- */
const spanish: Category = {
  category: 'Español',
  pairs: [
    ...iVsI.map(r => make(r, 'iː', 'ɪ')),
    ...uhVsAh.map(r => make(r, 'ʌ', 'ɑː')),
    ...aVsE.map(r => make(r, 'æ', 'ɛ')),
    ...bV.map(r => make(r, 'b', 'v')),
    ...thetaS.map(r => make(r, 'θ', 's')),
  ],
};

export default spanish;
