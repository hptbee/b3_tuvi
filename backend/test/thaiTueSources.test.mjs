// Annual Thái Tuế (lưu niên 太歲) pointer: per-branch source coverage, pinned as data, with drift guards.
// Evidence document: docs/engineering/THAI_TUE_VALIDATION_V3.md. Structural only; no fortune text.
//
// Every locator line this coverage relies on is pinned by the sha256 of the line as stored in the repository
// (LF split, no line terminator). Han literals in this file are runs of at most 4 characters (project text rule);
// longer matches are assembled from pieces or compared by hash. Nothing expected is read from the module under test.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { luuThaiTuePosition } from '../src/time/temporalStructure.js';
import { chartForDate } from './fixtures/timeContextChart.mjs';

const ROOT = fileURLToPath(new URL('../../', import.meta.url));
const FILES = Object.freeze({
    // Qing digital transcription (iztro mirror); same text lineage as Wikisource 卷三 rev 2268626 (not independent of it).
    IZ3: 'docs/knowledge/research/juan3-palace/tai-ziwei-fubi-candidate/derived-juan3.txt',
    // Ming print, single-pass AI transcription (NAJ 子060-0001), 卷五 frames 37-45.
    W1J: 'docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_juan5b_J.txt',
    W1I: 'docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_juan5a_I.txt',
    // Qing Wikisource 卷二 rev 1963110 excerpt (simplified characters) and the Ming 卷三 frame 79 AI transcription.
    WS2: 'docs/knowledge/research/source-reproducibility-v3/qing-excerpts/excerpts/ws2-1963110.txt',
    W1C: 'docs/knowledge/research/knowledge-wave-3/temporal/w1_juan3_f79_C.txt'
});
const cache = new Map();
const fileLines = key => {
    if (!cache.has(key)) cache.set(key, readFileSync(join(ROOT, FILES[key]), 'utf8').split(/\r?\n/));
    return cache.get(key);
};
const line = (key, n) => fileLines(key)[n - 1];
const sha256 = s => createHash('sha256').update(s, 'utf8').digest('hex');

const BRANCHES = ['Tí', 'Sửu', 'Dần', 'Mão', 'Thìn', 'Tị', 'Ngọ', 'Mùi', 'Thân', 'Dậu', 'Tuất', 'Hợi'];
const HAN = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'];
const GLYPH = '[己/巳]'; // Ming transcription mark: the print does not separate 己 and 巳 (W1J L3)
const BRANCH_TOKEN = `(\\[己/巳\\]|[${HAN.join('')}])`;
const REACH = new RegExp(`${BRANCH_TOKEN}年太歲[併並]小限(到${BRANCH_TOKEN}(宮)?)?`, 'g');
const MET = new RegExp(`${BRANCH_TOKEN}${'年太歲'}${'所值'}`, 'g');
const hanOf = token => (token === GLYPH ? '巳' : token);

// ---- Pinned data: heading inventory (THAI_TUE_VALIDATION_V3 §2) ----
// Per witness, per branch in order Tí..Hợi: [in-temple reaching heading, not-in-temple reaching heading, "stars met" heading].
const HEADING_LINES = Object.freeze({
    IZ3: [[176, 178, 180], [182, 184, 186], [188, 190, 192], [194, 196, 198], [200, 202, 204], [205, 207, 209],
        [211, 213, 215], [217, 219, 221], [222, 224, 226], [228, 230, 232], [234, 236, 238], [240, 242, 244]],
    W1J: [[39, 46, 48], [55, 59, 62], [68, 70, 73], [79, 81, 84], [90, 94, 99], [106, 110, 115],
        [119, 122, 126], [131, 134, 139], [144, 150, 154], [158, 162, 166], [170, 177, 182], [189, 193, 198]]
});
// Palace phrase of a reaching heading: GONG = "到X宮", NO_GONG = "到X" without 宮, NONE = no palace phrase. Default GONG.
const PALACE_FORM_EXCEPTIONS = Object.freeze({ 'W1J:150': 'NO_GONG', 'W1J:158': 'NO_GONG', 'W1J:177': 'NONE' });
// Reaching headings that begin mid-line in the digital copy (layout defect, not a textual variant).
const MID_LINE_HEADINGS = Object.freeze(['IZ3:205', 'IZ3:222']);

// ---- Pinned data: per-branch coverage verdict (THAI_TUE_VALIDATION_V3 §3) ----
// conjunct: the witness names palace X in a "year X 太歲 with 小限 reaching palace X" heading (explicit only for the
//   case where 太歲 and 小限 coincide). EXPLICIT_GLYPH_BY_CONTEXT: explicit, but the transcription marks the branch
//   glyph as 己/巳; 巳 follows from heading order (辰 .. 午) and from palaces being named by branches.
// standalone: a statement placing the year-X 太歲 without 小限. Only 卯, branch level (卯-year 歲君 clashes the 酉-born).
// generic: the anchors that make 流年太歲 the year branch for every branch alike (ws2 L59/L65/L67, W1C L16/L24-26).
const COVERAGE = Object.freeze(Object.fromEntries(BRANCHES.map(b => [b, Object.freeze({
    qingConjunct: 'EXPLICIT',
    mingConjunct: b === 'Tị' ? 'EXPLICIT_GLYPH_BY_CONTEXT' : 'EXPLICIT',
    standalone: b === 'Mão' ? 'BRANCH_CLASH_BOTH' : 'NONE',
    generic: 'ALL_BRANCHES'
})])));

// Context anchors (THAI_TUE_VALIDATION_V3 §4). Content probes use pieces of at most 4 Han characters.
const ANCHORS = Object.freeze([
    ['IZ3', 141, ['太歲獨守']], ['IZ3', 142, ['小限逢', '太歲']], ['IZ3', 143, ['太歲沖', '小限']],
    ['IZ3', 148, ['流年太歲']], ['IZ3', 149, ['太歲到子']], ['IZ3', 170, ['卯年歲君', '酉生人']],
    ['IZ3', 175, ['太歲小限', '行年']],
    ['W1J', 3, [GLYPH]], ['W1J', 26, ['酉生人', '卯年歲']], ['W1J', 27, ['君相冲']],
    ['W1J', 37, ['太歲小限']], ['W1J', 38, ['行年']],
    ['W1I', 142, ['二限太歲']], ['W1I', 143, ['太歲獨守']], ['W1I', 144, ['小限相逢']], ['W1I', 145, ['逢太歲']],
    ['W1I', 146, ['太歲冲']], ['W1I', 154, ['流年太歲']], ['W1I', 155, ['太歲在命']], ['W1I', 156, ['太歲到子']],
    ['WS2', 53, ['流年太岁', '丧门']], ['WS2', 55, ['岁君']], ['WS2', 59, ['太岁宫', '正月', '斗君']],
    ['WS2', 61, ['大岁宫中']], ['WS2', 65, ['流年太岁', '天德', '月德']], ['WS2', 67, ['当生年', '太岁']],
    ['W1C', 11, ['流年太歲', '喪門']], ['W1C', 13, ['歲君']], ['W1C', 16, ['太歲宮', '正月']],
    ['W1C', 21, ['太歲宮中']], ['W1C', 24, ['天德', '流年太歲']], ['W1C', 25, ['月德', '流年太歲']],
    ['W1C', 26, ['當生年', '太歲']]
]);

// sha256 of each relied-on line (UTF-8, without the line terminator).
const LINE_SHA256 = Object.freeze({
    IZ3: {
        141: 'b0468fa8b85b0c3d4d2291c95ccd05bf3f10510557a5832dabc61bf4eb299877',
        142: '60bc8a315988f4b786736568165be2795299cd700a6677fd56598e086e197362',
        143: '40c38acdce9418776debfe7afeebe17a4f4d06fe0f9c1da451413cf38d13f9a9',
        148: '3e7cfe6f1975065ca002a094f23628e478a2eda854307d4e2a53517dfebc37a6',
        149: 'd9c8be091b010cf369c910dd1296d91b8a71b3bb1c9fef489fd044d75eb5e4ec',
        170: '6b8ced757a48033d8a278ad11e75d95f716d25dac336b1af38368f67bd4278aa',
        175: '6b1690f164ea9bece5e205245e30bcc761d26f6b552316a73dfa487856d27b66',
        176: '77d4db4d39c02f4fee59b4f655b2e3ba953b0c3243a631d0ec87a5da3a36cbe4',
        178: '144de80e6aa2ba7ec7a9495a9df45e233a4046d76fbb14f479c27488224a4f3b',
        180: '4a76e49fccaccce9f1b589f33ef11d46cab6df57505abc58863e16469bb19443',
        182: 'b75444abd36a25347e44e02cbe434622965cf1010dc65350fc927a48bfb9dec4',
        184: 'e8386fb89259142be7e6f156ed1f151417caeb9035a80cdbdc2328f62ec29773',
        186: '902f0e7108e98e4adaa145ebddcf547b1bf69a229f7263c7f585f8f52847aaa1',
        188: '80c684ff1b5e2a78f6047b06dcfae66a73875767ff91b65d43e51c4b517e0798',
        190: 'bb2d5182e9a3635227e6c0a94f066be6f7a75d6777fbe26968714fbaff6f73be',
        192: '31bf95b96a2af304ee82fe7e7807deadcd2b789d9306a885bceca1073bd3b138',
        194: 'eec2bbae21727beac2f0e2eb0f480102a9627114ab214811fd94a0e3f0dab93a',
        196: '16269aacfc30e759635d64574a23954364673952feef6dbd6677233470cc188c',
        198: '583e71b647aed5b6827013c567e79427a496caf9c2d5a6b1e69fd0a96b72dafc',
        200: '7487dfd80ed9802916ce51b18ce3bb944dfbab90bc37682664e90db03630cba4',
        202: 'f072c5521e788e0548d4b90f679c27c9fae8505100bf88e8b1907ca87b599f62',
        204: '110555aaf50cce05a6d63d7ba4929f4c3e7bd381eb881c6ecbd3dc17539a0644',
        205: 'b85aeb5296acbeef7b6f25ab828ddb5b17b272008d8d028d64f0e8b97ee5d100',
        207: 'a5bb823367ce78d8f284bf6bb90b506e9e853e3af1f4494345e65aa4597d481b',
        209: 'ce930a527c046e4324a4568198ef6dd4e49a3565621bb91d95e076c4f44583ab',
        211: '189285e186987d547381da100844676da5c52fea79c0beac3d9a55dc6d3f82d4',
        213: 'f0916bb03c21102f2fc45596ee6e97ac638809222db7021fc6ee1dea9f08fb28',
        215: '5b114d785551a417d1e0a2b499807c77aacfbb7a68a17b6012a1644329b92c2d',
        217: '483f5b7082b5217b7cd39e2428410489030d4738ca590c8ab38c36cebe88ed4f',
        219: 'bf0331b0561d85531799ea9a8c3905cbd1899ee4cfad5aa5e70dd1180a55a36b',
        221: '4c9dbf2c92bc7388034093c1e0086e48a8ec85872544d7814b76db5cff63600d',
        222: '389a8e6d77dc14ff6b4b1fe16b3a2aa869d30b0b154cbe5ebc11b50e193f33b8',
        224: '9c3599b7a3e9e4023d8f0ebf48b2a1bf38a4f6ec49b81aaee73cebd5069b9048',
        226: '7897d4e7486803e7c15f8909be9f936700c06f4238c1e04179d96a07951f3a9b',
        228: '7e5b5ed2bdfd89cffcb921dbfd51ab5d3cbfcbc0af4d92e17a81ac2ca5f2bac2',
        230: '0d1a8b1abb8ca9aba9257c3d0b24ce3834d3fe95e76a94d79ba26ee417bca5e8',
        232: '20d02171056c40f322d8046180f100fa93c593d74c44e93bcda8d1ba3b7f6911',
        234: 'f68d44c9d3eef3060e5b32e702c3c25190a820c58cdd713d37837b4c5b5feb0f',
        236: '14449d74127757438e16de866d1e865ef9c264f97478d2e7581816a5cd123e63',
        238: 'af7477d4dd6466e48158937ae243f13059b4a98161c8db4514f266928f340743',
        240: 'e78417fc889069368fe447f5c5645994a467d0e762fe72b63d7885811a703ca1',
        242: '4dacbceb91d5210159f84797a6c885f7edbf338e5ba320af6dca4affb0c1e1ef',
        244: '1caf94ce9839048f3990a684b0ccc12db9901ab316938391f60ad1d93be7f91a'
    },
    W1J: {
        3: '90f0193c40f32a374a9452a9cc15fd6cad9f0147869a08a62c51639cf6f019df',
        26: '3ecc4bbb6e58331f13369b5a7e6d22c47a0a9ac47f7d254b46de981892ba1269',
        27: '3d458c9a46c7d27a2f112db813b6ae32419b5e74384020aa31df1551e6699c36',
        37: '6c65a00de5183f56fc62c2066fdc6684492a7bcf90b77211bf6e1247b19cad07',
        38: '81ade5b1cce34db7e32ac181c3839e57c666cdd9a29d3deb10c7cfde00b66510',
        39: '344d8aa4889b93ca55d638390ea7212563f27a00007396d185ce12e093cb9a08',
        46: 'a9e29b4aef90fdba6c7ebe5b2bbff083e697872121bee53c32f0fb88ee5bd5ab',
        48: '7944520c51d4634af00634dc7d82fad70527f9d252b03726bdb89b7257753447',
        55: '9e0424e79d7a85833252e95e6888215ce9ef9748f382f0d3d3c01732c9cef9fb',
        59: '1b8f1e4d8301bef5b5825c692ee11587dfe33fc2551a5fecc402b65fca07bda1',
        62: 'd0c1e9cf294460904766df2e32c91cce0513a33c573fc86fabf86079ef7f3dd6',
        68: '6bd09d79637e5656a3a0432f6e3caf57446526f729c32040bcf4a5552395ed59',
        70: '8af7858a01a67316590de827502403e71539a517465504e28bc83585b7f74555',
        73: 'edae5c6dbebc909e2fdae839e78bd8f1a953970b703881a66e5d1c2de62c3269',
        79: '4819948881779e8ae8ef8209d895f4f300b35e104b186f2bacd92bc8923fc9bc',
        81: '4b646a62c005af08235fd9640d4864a88816adebb2163ba9f19be9b14a9fec6f',
        84: '6af01551df5b1e869f8f4ee967595943fd05680c27b3fd38c01f4199c029ab8d',
        90: '4adf504daa1bd242e7609ab87aa8a0abc399e16d30bc3e466e56ba15e5563bb3',
        94: '821638cba5d428cbeb2b283b634e674401978fcecf94c1dcb179e8ad18964a0e',
        99: '842ec3fae8d68413221b20cd6a8369e8c2d6ec2304d8238ec56885e2d73685d4',
        106: 'e7c83e6186dde0ee1cae4fe2d61b2568264f56ef02b25a028a465335ca576702',
        110: '891a030fe70b568e142a5c7780b2790b39d93e1bad5bcaba6932c52ca6552a04',
        115: 'e5662e7060bc98fe323651a83544f6f1fa24df13346e173cb5562852bd1986c7',
        119: '93e3ec54924f512054242776947a1339f9e2448a621d69eab381cf8f45c98ca5',
        122: 'e627cb81c71f881c8755426da9e167edd9b5fa5e40f311734eae9edf20e55594',
        126: '87bf1dc7ae0dba056a8b338efa9a998ad54573de3b839c6f67c7ca2edb1d9eff',
        131: '58c91070bc52756f6d010f1178fd64207a5ee1fd61c98b6298e6641340567682',
        134: '3a34bbce187859081ca86cdcbce85509e6e4e445717f46b823d1dbe1e2a60c30',
        139: 'a010525b7d6f7b37a5c143905d9f4d51183293f177fb10890efc3bc8e0026440',
        144: '9c1c5022811e09957acddf78506f0709498e368a6156c407ac370474f3805247',
        150: '40cc2421a82f9e040e42eb4409ccb3ff6947f1f38f0752cc75bb3e0d2ea46666',
        154: 'dcdb2f67bd922e7916760f0e1472e180fde99f95b6bb0871963a5b5ee1680f9f',
        158: '624c40ff3213729e12948eec30fc4b2710ac3017108b7b1a50c310698cb8b644',
        162: 'bdcfb78463f1e7fe86a78c081a387087461e37ef029396d2f73dbb6c68e4b3b8',
        166: 'd8eb0b07d1bbf76433e23c23fb0a5baf756aae9fc5a41b72df827217ecf0e1c9',
        170: '92ac48287de0ceadc0153201dca86df1a5b1dba5fdaa6121667ffba497d4db63',
        177: '57ab883238cf1669690ab347aaeeffb66ebb5430330f49afe7a816d863c04870',
        182: 'bf96d5fd3f22c37d743258b670f901030eae443437c7a58016d942f6bd61c4fc',
        189: 'a0ce42de42b9938cb2f0e973f5a45d205e7e31bc5e005d1726eea400dad4be09',
        193: '1012060465b9647b50f257030164bcf03231e396fac5a2a96c89cbeb715bfd08',
        198: '1ad1339cace55f92244562fe2b961eb6fb14222c4eee25456a52971f684bd3f0'
    },
    W1I: {
        142: '3f71e919258282f43dbcdc096e3eb5f5c37bac3461c996fa6f65f03a520aaa2a',
        143: '0ab54a15fc2c56263b35796d81c34781707b2ffefc6ec05f64ef5ade50d96af7',
        144: '4933a2f46109088b796f97c2818668dbf9f298f6955387d78240bcc80282048c',
        145: '59c3450dca9d33ee1b2fe9e5d30f8026e4ecd0b4a4b9ed404ec0b1bea9f850f5',
        146: '6f718299d855483fa44f6798e1b30e643c01f4f791651a346b8f4a4e8c770bde',
        154: 'c355e83b5b7d7b73a524b7f1f504ac93a1c4c9e1ba778136966656573f1c3b0c',
        155: '58bfb6305e33d92d19d9c4f98e2a7da446ae441ddd94f1a74a44a646ce1b6103',
        156: 'aaf3caf256bb6724df2acedb5666985c3452926f91baaeff7343457230e6725c'
    },
    WS2: {
        53: '568a0469b4bb7dfd459859a22f8ed2e0451dc4624f40096e19e386274114692f',
        55: '42364bec20d6b50613371481ed25e4500edcd476883fe4f7ab75b4b05436b58f',
        59: 'ee962362634c4e4e9f90934da4330a19ddb448c21be3adf09b6acee170620471',
        61: 'bed51e3d85e1f204b4b9e31bf39731614ed2566594d6537a81acb0161c7300ed',
        65: 'e07adbfeb9485f65609d99e34e28ecba703758e1598f3ca8f936bbe5377db0e1',
        67: 'd176f4b7955aba260b3b7c28079b06dd9d08d032bd814c6c5adab8b00dfd71db'
    },
    W1C: {
        11: '9f49c3f0a1f424ccb4e56cc1d151fddd2128cd6ae3af0cd257351bbe3eb4aebd',
        13: 'f4ea368048cd345721fad8d833253ed9b9e73244285663f946efb02abdbfac50',
        16: 'decf7b5c14b7c4842181a70ae20c18e127bfd0298fcfbd1cfdd347b6b00732a4',
        21: 'a3af041a20c7f682a6fcb653f35e47e1ba73ec192178b1c859dd140ac852044b',
        24: '6f11576eb475a20a46abfc54fee7e5e53e351ab7feeb4b4bbd08514dbc821f53',
        25: '8c76128da52c0be1da50bc49827e384009cd3ecaf8ce019d5e4a11ccfd880cf2',
        26: '6f8466e4dfacaecc4fd0ddac4a9dd370dc0b992fa0b879017f317708742facc0'
    }
});

// W1 transcription lines start with a column number ("10 "); text before the heading beyond that prefix = mid-line.
const midLine = (text, index) => text.slice(0, index).replace(/^\d+\s+/, '').length > 0;

function scanHeadings(key) {
    const out = [];
    fileLines(key).forEach((text, i) => {
        for (const m of text.matchAll(REACH)) {
            const rest = text.slice(m.index);
            out.push({ n: i + 1, kind: rest.includes('不入廟') ? 'OUT' : 'IN', year: hanOf(m[1]), palace: m[3] ? hanOf(m[3]) : null,
                form: m[2] ? (m[4] ? 'GONG' : 'NO_GONG') : 'NONE', glyph: m[1] === GLYPH, midLine: midLine(text, m.index) });
        }
        for (const m of text.matchAll(MET)) out.push({ n: i + 1, kind: 'MET', year: hanOf(m[1]), palace: null, form: null, glyph: m[1] === GLYPH, midLine: midLine(text, m.index) });
    });
    return out;
}

test('drift guard: every pinned locator line hashes to its recorded sha256', () => {
    const pinned = new Set();
    for (const [key, rows] of Object.entries(HEADING_LINES)) rows.flat().forEach(n => pinned.add(`${key}:${n}`));
    for (const [key, n] of ANCHORS) pinned.add(`${key}:${n}`);
    const recorded = new Set(Object.entries(LINE_SHA256).flatMap(([key, rows]) => Object.keys(rows).map(n => `${key}:${n}`)));
    assert.deepEqual([...recorded].sort(), [...pinned].sort(), 'hash table covers exactly the relied-on lines');
    for (const [key, rows] of Object.entries(LINE_SHA256)) {
        for (const [n, hash] of Object.entries(rows)) assert.equal(sha256(line(key, Number(n))), hash, `${FILES[key]} L${n}`);
    }
});

test('heading inventory is complete: the pinned lines are exactly the headings in each witness', () => {
    for (const [key, rows] of Object.entries(HEADING_LINES)) {
        const found = scanHeadings(key);
        const expected = rows.flatMap((ns, bi) => ns.map((n, j) => ({ n, kind: ['IN', 'OUT', 'MET'][j], year: HAN[bi] })));
        assert.deepEqual(found.map(h => [h.n, h.kind, h.year]), expected.map(h => [h.n, h.kind, h.year]), key);
        for (const h of found.filter(x => x.kind !== 'MET')) {
            assert.equal(h.form, PALACE_FORM_EXCEPTIONS[`${key}:${h.n}`] ?? 'GONG', `${key} L${h.n} palace form`);
            // Where a palace is named it is always the year branch; no witness names another palace.
            if (h.palace !== null) assert.equal(h.palace, h.year, `${key} L${h.n}`);
        }
        assert.deepEqual(found.filter(h => h.midLine).map(h => `${key}:${h.n}`), MID_LINE_HEADINGS.filter(id => id.startsWith(`${key}:`)));
    }
});

test('heading counts: Qing 24 reaching headings with 宮; Ming 21 with 宮, 2 without 宮, 1 without a palace phrase; 12 "met" each', () => {
    const count = (key, pred) => scanHeadings(key).filter(pred).length;
    assert.equal(count('IZ3', h => h.kind !== 'MET' && h.form === 'GONG'), 24);
    assert.equal(count('IZ3', h => h.kind === 'MET'), 12);
    assert.equal(count('W1J', h => h.kind !== 'MET' && h.form === 'GONG'), 21);
    assert.equal(count('W1J', h => h.kind !== 'MET' && h.form === 'NO_GONG'), 2);
    assert.equal(count('W1J', h => h.kind !== 'MET' && h.form === 'NONE'), 1);
    assert.equal(count('W1J', h => h.kind === 'MET'), 12);
});

test('Ming 巳 headings: glyph marked 己/巳, resolved by heading order between 辰 and 午', () => {
    const ming = scanHeadings('W1J');
    const glyphLines = ming.filter(h => h.glyph).map(h => h.n);
    assert.deepEqual(glyphLines, HEADING_LINES.W1J[5]);
    const thin = Math.max(...HEADING_LINES.W1J[4]), ngo = Math.min(...HEADING_LINES.W1J[6]);
    assert.ok(glyphLines.every(n => n > thin && n < ngo));
    assert.ok(line('W1J', 3).includes(GLYPH));
    // The Qing witness writes 巳 for the same three headings.
    assert.ok(HEADING_LINES.IZ3[5].every(n => line('IZ3', n).includes('巳年太歲')));
});

test('per-branch coverage verdict is derived from the witnesses, not asserted', () => {
    const derive = (key, bi) => {
        const reach = scanHeadings(key).filter(h => h.kind !== 'MET' && h.year === HAN[bi]);
        const explicit = reach.some(h => h.form === 'GONG' && h.palace === HAN[bi]);
        if (!explicit) return reach.length ? 'IMPLIED' : 'MISSING';
        return reach.some(h => h.glyph) ? 'EXPLICIT_GLYPH_BY_CONTEXT' : 'EXPLICIT';
    };
    // Branch-level 歲君 clash statements (no 小限): IZ3 L170, Ming W1J L26-27 (one sentence across two lines).
    const clashMing = (line('W1J', 26) + line('W1J', 27)).replace(/^\d+ /gm, '');
    const standalone = bi => {
        const piece = `${HAN[bi]}年歲君`;
        const qing = line('IZ3', 170).includes(piece), ming = line('W1J', 26).endsWith(`${HAN[bi]}年歲`) && clashMing.includes('君相冲');
        return qing && ming ? 'BRANCH_CLASH_BOTH' : qing || ming ? 'BRANCH_CLASH_ONE' : 'NONE';
    };
    BRANCHES.forEach((b, bi) => {
        assert.deepEqual({ qingConjunct: derive('IZ3', bi), mingConjunct: derive('W1J', bi), standalone: standalone(bi), generic: 'ALL_BRANCHES' }, COVERAGE[b], b);
    });
});

test('context anchors: 太歲 as a separate pointer, as the year branch, and as an anchor for other annual positions', () => {
    for (const [key, n, pieces] of ANCHORS) for (const p of pieces) assert.ok(line(key, n).includes(p), `${key} L${n}`);
    // ws2 L65 / W1C L24: counting runs over branch labels "up to the 流年太歲", so 流年太歲 names a branch.
    assert.ok(line('WS2', 65).includes('起子') && line('W1C', 24).includes('起子'));
});

test('decision guard: coverage is uniform across branches, so the pointer reports no per-branch evidence field', () => {
    // Uniform = every branch is explicit (conjunct form) in both witnesses and rests on the same generic anchors.
    const conj = new Set(Object.values(COVERAGE).flatMap(c => [c.qingConjunct, c.mingConjunct.replace('_GLYPH_BY_CONTEXT', '')]));
    assert.deepEqual([...conj], ['EXPLICIT']);
    assert.ok(Object.values(COVERAGE).every(c => c.generic === 'ALL_BRANCHES'));
    const chart = chartForDate();
    for (const b of BRANCHES) {
        const r = luuThaiTuePosition(chart, { view: { yearBranch: b } });
        assert.equal(r.status, 'SUPPORTED', b);
        assert.equal(r.branch, b);
        assert.equal(chart.palaces.find(p => p.id === r.palaceId).branchName, b);
        assert.equal(Object.hasOwn(r, 'mappingEvidence'), false, 'no per-branch field: revisit THAI_TUE_VALIDATION_V3 §6 first');
    }
});
