// Tier-2 Ming W1 pure-geometry formation definitions (7 formations from pureGeometrySpecs7).
// Kept strictly separate from TRUSTED_FORMATION_DEFINITIONS (46 Tân Biên entries) to preserve
// zero-drift invariants on existing V1/CatalogV1/CatalogV2 pools while reusing the exact same
// formationsV3 AST leaves, chartFacts, applicability and status primitives.
// Data + structural evaluation only: no meaning, polarity, grade evaluation or prose lives here.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { sha256Text } from '../../sourceBinding.js';
import { classifyApplicability } from '../interpretationV3/applicability.js';
import { formationChartRecord } from './chartFacts.js';
import { branch, zone, and, or, validateFormationDefinition } from './definitions.js';
import { evaluateFormationTree } from './leaves.js';
import { capBySource } from './status.js';

const deepFreeze = (v) => {
    if (v !== null && typeof v === 'object' && !Object.isFrozen(v)) {
        Object.values(v).forEach(deepFreeze);
        Object.freeze(v);
    }
    return v;
};

const W1_EDITION = Object.freeze({
    sourceId: 'quanshu-ming-w1',
    editionId: 'quanshu-ming-w1-transcriptions',
});
const W1_DIR = 'docs/knowledge/research/knowledge-wave-2/w1-transcriptions';
const EXEC_SPEC_DECISION = 'docs/engineering/classical-source-research/formations-ast-ext-and-executable-specs-v1/ast-v3-ext-executable-specs.json';
const PATH_RE = /^(docs|backend)\/[A-Za-z0-9_./-]+$/;
const safePath = (p) => typeof p === 'string' && PATH_RE.test(p) && !p.split('/').includes('..');

export const FORMATION_DEFINITIONS_W1_PURE_7 = deepFreeze([
    {
        definitionId: 'W3-PURE-01-PATTERNS-19',
        formationId: 'patterns-19',
        name: 'Phụ Bật Giáp Mệnh',
        usage: 'source_bound',
        source: {
            researchId: 'RF-P1-W1-patterns-19',
            ...W1_EDITION,
            locator: 'w1_tongyuan_E.txt:L168',
            spanFile: `${W1_DIR}/w1_tongyuan_E.txt`,
            startLine: 168,
            endLine: 168,
            fileLfSha256: '1606e4e29a626bd978e1aa7c7b48b7e3c3baec14466ca549ea82e89d213684fe',
            decisionFile: EXEC_SPEC_DECISION,
            passageDigest: '9a07a9dc2b6364f0571672146f5a1aa8bc546c04ece251502867cd278c820f3e',
            literal: ['左右夾命為貴格'],
            companionAnchors: [
                {
                    role: 'W1_SHISI_A_JIAGUI',
                    spanFile: `${W1_DIR}/w1_shisi_A.txt`,
                    startLine: 21,
                    endLine: 25,
                    fileLfSha256: '3e08bbca5139543d4c7c9a0f41b4fd45b460e72947fc76bfe3670ccb9041d988',
                    spanLfSha256: '1c6b127083dab4a43ce6869a149dad5275be5711fb4edba13b11713618ca41b7',
                },
                {
                    role: 'W1_SHISI_B_JIAGUI',
                    spanFile: `${W1_DIR}/w1_shisi_B.txt`,
                    startLine: 17,
                    endLine: 21,
                    fileLfSha256: '5de1f92f894955a62680ccd6622f89ce5de7c881e8fb5250541a088542d486da',
                    spanLfSha256: '7dba1a3a18d6437d28337e3cf7d4cf41d58d836c211af5ec3159e1a999f05a85',
                },
            ],
        },
        formulaRef: null,
        readings: [
            {
                readingId: 'R',
                origin: 'SOURCE_STATED',
                evidenceRef: 'w1_tongyuan_E.txt:L168 + w1_shisi_A.txt:L21-25 + w1_shisi_B.txt:L17-21',
                condition: { op: 'flank_split', target: 'menh', starIds: ['ta_phu', 'huu_bat'] },
                exclusion: null,
            },
        ],
        decisionConditions: {
            palace_menh: { disposition: 'ENCODED', ref: 'anchors menh' },
            flank_split_ta_phu_huu_bat: { disposition: 'ENCODED', ref: 'condition flank_split ta_phu/huu_bat around menh' },
        },
        limitations: [
            'w1_tongyuan_E.txt:L168 is SINGLE_PASS_AI_TRANSCRIPTION_NOT_HUMAN_VERIFIED; w1_shisi_A/B are TWO_INDEPENDENT_AI_BLIND_READS_NOT_HUMAN_VERIFIED.',
            'Geometrically Tả Phù and Hữu Bật split-flank Mệnh only at Sửu or Mùi.',
        ],
        readingRelation: null,
        qualifiers: [],
        grades: [],
        anchors: ['menh'],
        unencodedClauses: [
            { text: 'outcome clause (favourable: quý cách, bất quý tắc đại phú) not encoded', classification: 'OUTCOME', gating: false },
        ],
    },
    {
        definitionId: 'W3-PURE-02-PATTERNS-20',
        formationId: 'patterns-20',
        name: 'Xương Khúc Giáp Mệnh',
        usage: 'source_bound',
        source: {
            researchId: 'RF-P1-W1-patterns-20',
            ...W1_EDITION,
            locator: 'w1_shisi_A.txt:L21-25',
            spanFile: `${W1_DIR}/w1_shisi_A.txt`,
            startLine: 21,
            endLine: 25,
            fileLfSha256: '3e08bbca5139543d4c7c9a0f41b4fd45b460e72947fc76bfe3670ccb9041d988',
            decisionFile: EXEC_SPEC_DECISION,
            passageDigest: '1c6b127083dab4a43ce6869a149dad5275be5711fb4edba13b11713618ca41b7',
            literal: ['有昌曲夾命', '皆為夾貴格'],
            companionAnchors: [
                {
                    role: 'W1_TONGYUAN_CHANGQU_FLANK',
                    spanFile: `${W1_DIR}/w1_tongyuan_D.txt`,
                    startLine: 166,
                    endLine: 166,
                    fileLfSha256: '61735e562a25dc6cb4a1aaad0c25534c97a3aeebef006d129aaa656b47f6526e',
                    spanLfSha256: '4e9ba293f1a777d37070d00b5e3fc9729c6950fa821021f7add2d5ce0c379dec',
                },
                {
                    role: 'W1_GUSUI_CHANGQU_FLANK',
                    spanFile: `${W1_DIR}/w1_gusui_F.txt`,
                    startLine: 33,
                    endLine: 36,
                    fileLfSha256: '6ae5e91cd3da0000a206a0fbd111a5151f0d96e103588fc7e4e34657a48671b7',
                    spanLfSha256: 'ca68045226c22d6dde761d210732018b86d5bca3c9f500b0ddd625c6508688b4',
                },
            ],
        },
        formulaRef: null,
        readings: [
            {
                readingId: 'R',
                origin: 'SOURCE_STATED',
                evidenceRef: 'w1_shisi_A.txt:L21-25 (bare 夾貴格; companion caveats in w1_tongyuan_D.txt:L166 & w1_gusui_F.txt:L33-36 disclosed)',
                condition: { op: 'flank_split', target: 'menh', starIds: ['van_xuong', 'van_khuc'] },
                exclusion: null,
            },
        ],
        decisionConditions: {
            palace_menh: { disposition: 'ENCODED', ref: 'anchors menh' },
            flank_split_van_xuong_van_khuc: { disposition: 'ENCODED', ref: 'condition flank_split van_xuong/van_khuc around menh' },
        },
        limitations: [
            'w1_shisi_A.txt:L21-25 states bare 夾貴格 (TWO_INDEPENDENT_AI_BLIND_READS_NOT_HUMAN_VERIFIED); companion spans w1_tongyuan_D.txt:L166 ("吉多方論") and w1_gusui_F.txt:L33-36 ("不逢空劫羊鈴") carry additional qualifiers not encoded as structural gates here.',
        ],
        readingRelation: null,
        qualifiers: [],
        grades: [],
        anchors: ['menh'],
        unencodedClauses: [
            { text: 'secondary-anchor qualifiers (D:166 吉多方論; F:33-36 不逢空劫羊鈴) disclosed, not encoded as structural gates', classification: 'GRADE', gating: false },
            { text: 'outcome clause (favourable: quý cách, bất quý tức phú) not encoded', classification: 'OUTCOME', gating: false },
        ],
    },
    {
        definitionId: 'W3-PURE-03-DINGGUI-04',
        formationId: 'dinggui-04',
        name: 'Nguyệt Sinh Thương Hải',
        usage: 'source_bound',
        source: {
            researchId: 'RF-P1-W1-dinggui-04',
            ...W1_EDITION,
            locator: 'w1_dingju_C.txt:L36',
            spanFile: `${W1_DIR}/w1_dingju_C.txt`,
            startLine: 36,
            endLine: 36,
            fileLfSha256: 'c619abb9e4c9473ec2fcdee1e015cfa8953c6b08548eda30388d21fe63b9da6a',
            decisionFile: EXEC_SPEC_DECISION,
            passageDigest: '8e96299af646837de5334c986ab827c8c40d3ee1cbe3720e0b5158aa801bf0e0',
            literal: ['月生滄海〔月在子宮守田宅是也〕'],
            companionAnchors: [],
        },
        formulaRef: null,
        readings: [
            {
                readingId: 'R',
                origin: 'SOURCE_STATED',
                evidenceRef: 'w1_dingju_C.txt:L36 (月在子宮守田宅是也)',
                condition: and(branch('dien_trach', ['Tý']), zone('dien_trach', ['thai_am'])),
                exclusion: null,
            },
        ],
        decisionConditions: {
            palace_dien_trach: { disposition: 'ENCODED', ref: 'anchors dien_trach' },
            branch_ty: { disposition: 'ENCODED', ref: 'condition branch dien_trach Tý' },
            star_thai_am_host: { disposition: 'ENCODED', ref: 'condition stars_in_zone thai_am target' },
        },
        limitations: [
            'CROSS-SCHOOL ANCHOR DIVERGENCE: Ming W1 (w1_dingju_C.txt:L36) anchors Nguyệt Sinh Thương Hải to Điền Trạch at Tý, whereas Tân Biên 19.2.13 (combo_06) anchors it to Mệnh/Quan Lộc.',
            'w1_dingju_C.txt:L36 is SINGLE_PASS_AI_TRANSCRIPTION_NOT_HUMAN_VERIFIED.',
            'Geometrically Thái Âm at Tý always co-resides with Thiên Đồng.',
        ],
        readingRelation: null,
        qualifiers: [],
        grades: [],
        anchors: ['dien_trach'],
        unencodedClauses: [
            { text: 'section classification (Định Quý Cục) not encoded as numeric grade', classification: 'OUTCOME', gating: false },
        ],
    },
    {
        definitionId: 'W3-PURE-04-DINGGUI-05',
        formationId: 'dinggui-05',
        name: 'Phụ Bật Củng Chủ',
        usage: 'source_bound',
        source: {
            researchId: 'RF-P1-W1-dinggui-05',
            ...W1_EDITION,
            locator: 'w1_dingju_C.txt:L37',
            spanFile: `${W1_DIR}/w1_dingju_C.txt`,
            startLine: 37,
            endLine: 37,
            fileLfSha256: 'c619abb9e4c9473ec2fcdee1e015cfa8953c6b08548eda30388d21fe63b9da6a',
            decisionFile: EXEC_SPEC_DECISION,
            passageDigest: 'd2f827104a46afebf13cd3f60e63185e99a1d075ca252d62764d68de317ab5bc',
            literal: ['輔弼拱主〔紫微守命二星來拱是也夾之亦然〕'],
            companionAnchors: [
                {
                    role: 'W1_GUSUI_FUBI_JIADI',
                    spanFile: `${W1_DIR}/w1_gusui_G.txt`,
                    startLine: 205,
                    endLine: 206,
                    fileLfSha256: 'd64f9840246ba15d7a65418abe36de40f42617f1b9a3316bab653df54d47850c',
                    spanLfSha256: 'b467860781dda798116677f8f313268d9103969f6233b5e6927280dbf1817af9',
                },
            ],
        },
        formulaRef: null,
        readings: [
            {
                readingId: 'R',
                origin: 'SOURCE_STATED',
                evidenceRef: 'w1_dingju_C.txt:L37 + w1_gusui_G.txt:L205-206',
                condition: and(
                    zone('menh', ['tu_vi']),
                    or(
                        zone('menh', ['ta_phu', 'huu_bat'], 'tam_phuong_tu_chinh'),
                        { op: 'flank_split', target: 'menh', starIds: ['ta_phu', 'huu_bat'] }
                    )
                ),
                exclusion: null,
            },
        ],
        decisionConditions: {
            palace_menh: { disposition: 'ENCODED', ref: 'anchors menh' },
            star_tu_vi_host: { disposition: 'ENCODED', ref: 'condition stars_in_zone tu_vi target' },
            ta_phu_huu_bat_tptc_or_flank: { disposition: 'ENCODED', ref: 'condition or(tam_phuong_tu_chinh, flank_split) ta_phu/huu_bat' },
        },
        limitations: [
            'PRECISION CAVEAT: tam_phuong_tu_chinh includes co-residence in Mệnh, which the same W1 line (C:37) names Quân Thần Khánh Hội (紫微左右同守命是也), whereas Phụ Bật Củng Chủ states 二星來拱是也夾之亦然.',
            'w1_dingju_C.txt:L37 & w1_gusui_G.txt:L205-206 are SINGLE_PASS_AI_TRANSCRIPTION_NOT_HUMAN_VERIFIED.',
        ],
        readingRelation: null,
        qualifiers: [],
        grades: [],
        anchors: ['menh'],
        unencodedClauses: [
            { text: 'section classification (Định Quý Cục) and G:205-206 thượng phẩm note not encoded as numeric grade', classification: 'OUTCOME', gating: false },
        ],
    },
    {
        definitionId: 'W3-PURE-05-DINGGUI-18',
        formationId: 'dinggui-18',
        name: 'Vũ Khúc Thủ Viên',
        usage: 'source_bound',
        source: {
            researchId: 'RF-P1-W1-dinggui-18',
            ...W1_EDITION,
            locator: 'w1_dingju_C.txt:L43',
            spanFile: `${W1_DIR}/w1_dingju_C.txt`,
            startLine: 43,
            endLine: 43,
            fileLfSha256: 'c619abb9e4c9473ec2fcdee1e015cfa8953c6b08548eda30388d21fe63b9da6a',
            decisionFile: EXEC_SPEC_DECISION,
            passageDigest: 'd78f4c8c9b5f3b5c03d6c16b0649c4928f8615ff0917b1203060025d4f41ae0c',
            literal: ['武曲守垣〔武守命卯宮是也餘不是〕'],
            companionAnchors: [],
        },
        formulaRef: null,
        readings: [
            {
                readingId: 'R',
                origin: 'SOURCE_STATED',
                evidenceRef: 'w1_dingju_C.txt:L43 (武守命卯宮是也餘不是)',
                condition: and(branch('menh', ['Mão']), zone('menh', ['vu_khuc'])),
                exclusion: null,
            },
        ],
        decisionConditions: {
            palace_menh: { disposition: 'ENCODED', ref: 'anchors menh' },
            branch_mao: { disposition: 'ENCODED', ref: 'condition branch menh Mão (explicit exclusivity)' },
            star_vu_khuc_host: { disposition: 'ENCODED', ref: 'condition stars_in_zone vu_khuc target' },
        },
        limitations: [
            'Explicit branch exclusivity in W1 (C:43): Mão only, other branches excluded.',
            'w1_dingju_C.txt:L43 is SINGLE_PASS_AI_TRANSCRIPTION_NOT_HUMAN_VERIFIED.',
            'Geometrically Vũ Khúc at Mão always co-resides with Thất Sát.',
        ],
        readingRelation: null,
        qualifiers: [],
        grades: [],
        anchors: ['menh'],
        unencodedClauses: [
            { text: 'section classification (Định Quý Cục) not encoded as numeric grade', classification: 'OUTCOME', gating: false },
        ],
    },
    {
        definitionId: 'W3-PURE-06-DINGFU-03',
        formationId: 'dingfu-03',
        name: 'Tài Lộc Giáp Mã',
        usage: 'source_bound',
        source: {
            researchId: 'RF-P1-W1-dingfu-03',
            ...W1_EDITION,
            locator: 'w1_dingju_C.txt:L30',
            spanFile: `${W1_DIR}/w1_dingju_C.txt`,
            startLine: 30,
            endLine: 30,
            fileLfSha256: 'c619abb9e4c9473ec2fcdee1e015cfa8953c6b08548eda30388d21fe63b9da6a',
            decisionFile: EXEC_SPEC_DECISION,
            passageDigest: 'b6c4080478fe221c08497caa7393e3e2feecc6298d3a0c70ad7aa170380d045c',
            literal: ['財祿夾馬〔馬守命武祿來夾是也逢生旺尤妙〕'],
            companionAnchors: [],
        },
        formulaRef: null,
        readings: [
            {
                readingId: 'R',
                origin: 'SOURCE_STATED',
                evidenceRef: 'w1_dingju_C.txt:L30 (馬守命武祿來夾是也)',
                condition: and(
                    zone('menh', ['thien_ma']),
                    { op: 'flank_split', target: 'menh', starIds: ['vu_khuc', 'loc_ton'] }
                ),
                exclusion: null,
            },
        ],
        decisionConditions: {
            palace_menh: { disposition: 'ENCODED', ref: 'anchors menh' },
            star_thien_ma_host: { disposition: 'ENCODED', ref: 'condition stars_in_zone thien_ma target' },
            flank_split_vu_khuc_loc_ton: { disposition: 'ENCODED', ref: 'condition flank_split vu_khuc/loc_ton around menh' },
        },
        limitations: [
            'Non-gating grade clause "逢生旺尤妙" is disclosed as an unencoded GRADE clause, not a structural gate.',
            'w1_dingju_C.txt:L30 is SINGLE_PASS_AI_TRANSCRIPTION_NOT_HUMAN_VERIFIED.',
        ],
        readingRelation: null,
        qualifiers: [],
        grades: [],
        anchors: ['menh'],
        unencodedClauses: [
            { text: 'non-gating grade clause (gặp Sinh Vượng càng diệu) not encoded as structural gate', classification: 'GRADE', gating: false },
            { text: 'section classification (Định Phú Cục) not encoded as numeric grade', classification: 'OUTCOME', gating: false },
        ],
    },
    {
        definitionId: 'W3-PURE-07-DINGFU-05',
        formationId: 'dingfu-05',
        name: 'Nhật Nguyệt Chiếu Bích',
        usage: 'source_bound',
        source: {
            researchId: 'RF-P1-W1-dingfu-05',
            ...W1_EDITION,
            locator: 'w1_dingju_C.txt:L31',
            spanFile: `${W1_DIR}/w1_dingju_C.txt`,
            startLine: 31,
            endLine: 31,
            fileLfSha256: 'c619abb9e4c9473ec2fcdee1e015cfa8953c6b08548eda30388d21fe63b9da6a',
            decisionFile: EXEC_SPEC_DECISION,
            passageDigest: '84c6335fe19185332e5e587997e92a8d6aae7e1d12db6512f65bdcc6a0d0d871',
            literal: ['日月照壁〔日月臨田宅宮是也喜居墓庫〕'],
            companionAnchors: [],
        },
        formulaRef: null,
        readings: [
            {
                readingId: 'R',
                origin: 'SOURCE_STATED',
                evidenceRef: 'w1_dingju_C.txt:L31 (日月臨田宅宮是也)',
                condition: zone('dien_trach', ['thai_duong', 'thai_am']),
                exclusion: null,
            },
        ],
        decisionConditions: {
            palace_dien_trach: { disposition: 'ENCODED', ref: 'anchors dien_trach' },
            stars_thai_duong_thai_am_host: { disposition: 'ENCODED', ref: 'condition stars_in_zone thai_duong/thai_am target' },
        },
        limitations: [
            'Non-gating preference clause "喜居墓庫" is disclosed; geometrically Thái Dương and Thái Âm co-reside only at Sửu and Mùi (both Mộ Khố branches).',
            'w1_dingju_C.txt:L31 is SINGLE_PASS_AI_TRANSCRIPTION_NOT_HUMAN_VERIFIED.',
        ],
        readingRelation: null,
        qualifiers: [],
        grades: [],
        anchors: ['dien_trach'],
        unencodedClauses: [
            { text: 'non-gating preference clause (ưa đóng tại đất Mộ Khố; trên thực tế Nhật Nguyệt chỉ đồng cung tại Sửu hoặc Mùi) not encoded separately', classification: 'GRADE', gating: false },
            { text: 'section classification (Định Phú Cục) not encoded as numeric grade', classification: 'OUTCOME', gating: false },
        ],
    },
]);

const W1_BY_DEF_ID = new Map(FORMATION_DEFINITIONS_W1_PURE_7.map((d) => [d.definitionId, d]));
for (const def of FORMATION_DEFINITIONS_W1_PURE_7) {
    const check = validateFormationDefinition(def);
    if (!check.valid) throw Error(`FORMATION_W1_DEFINITION_INVALID:${def.definitionId}:${JSON.stringify(check.errors)}`);
}

const w1EvidenceTrusted = new WeakSet();

function verifySingleAnchor(readText, spanFile, startLine, endLine, expectedFileSha, expectedSpanSha) {
    if (!safePath(spanFile) || !Number.isInteger(startLine) || !Number.isInteger(endLine) || startLine < 1 || endLine < startLine) {
        return { ok: false, spanText: null };
    }
    try {
        const text = readText(spanFile).replaceAll('\r\n', '\n');
        if (sha256Text(text) !== expectedFileSha) return { ok: false, spanText: null };
        const lines = text.split('\n');
        if (endLine > lines.length) return { ok: false, spanText: null };
        const spanText = lines.slice(startLine - 1, endLine).join('\n');
        if (sha256Text(spanText) !== expectedSpanSha) return { ok: false, spanText: null };
        return { ok: true, spanText };
    } catch {
        return { ok: false, spanText: null };
    }
}

/** Verifies every pinned W1 file and line-span SHA-256 on disk; returns a read-only Map of loader-stamped evidence entries. */
export function loadW1FormationSources(root, definitions = FORMATION_DEFINITIONS_W1_PURE_7) {
    const cache = new Map();
    const readText = (relPath) => {
        if (!safePath(relPath)) throw Error('FORMATION_W1_INVALID_INPUT_PATH');
        if (!cache.has(relPath)) cache.set(relPath, readFileSync(resolve(root, relPath), 'utf8'));
        return cache.get(relPath);
    };
    const out = new Map();
    for (const def of definitions) {
        const s = def.source;
        const primary = verifySingleAnchor(readText, s.spanFile, s.startLine, s.endLine, s.fileLfSha256, s.passageDigest);
        const literalFound = primary.ok && s.literal.every((piece) => primary.spanText.includes(piece));
        const companionsOk = (s.companionAnchors ?? []).every((a) =>
            verifySingleAnchor(readText, a.spanFile, a.startLine, a.endLine, a.fileLfSha256, a.spanLfSha256).ok
        );
        const decisionOk = safePath(s.decisionFile) && (() => {
            try { return Boolean(readText(s.decisionFile)); } catch { return false; }
        })();
        const complete = primary.ok && literalFound && companionsOk && decisionOk;
        const ev = deepFreeze({
            researchId: s.researchId,
            sourceId: s.sourceId,
            editionId: s.editionId,
            locator: s.locator,
            passageDigest: s.passageDigest,
            digestVerified: primary.ok && companionsOk,
            literalFound,
            state: complete ? 'COMPLETE' : 'INCOMPLETE',
            limitations: [...(def.limitations ?? [])],
        });
        w1EvidenceTrusted.add(ev);
        out.set(def.definitionId, ev);
    }
    return Object.freeze({
        get: (id) => out.get(id),
        has: (id) => out.has(id),
        keys: () => [...out.keys()],
        size: out.size,
    });
}

/** Structural-only AST evaluation of a pinned W1 pure-geometry formation using the exact formationsV3 chartFacts and leaves engine. */
export function evaluateW1Formation(definitionId, chartHandle, { sources } = {}) {
    const def = W1_BY_DEF_ID.get(definitionId);
    if (!def) {
        return deepFreeze({ definitionId, formationId: null, status: 'NOT_EVALUABLE', reasonCodes: ['UNKNOWN_DEFINITION'], readings: [], evidence: null, interpretationAllowed: false });
    }
    const record = formationChartRecord(chartHandle);
    if (!record || !record.valid) {
        return deepFreeze({ definitionId, formationId: def.formationId, status: 'NOT_EVALUABLE', reasonCodes: ['UNPREPARED_CHART'], readings: [], evidence: null, interpretationAllowed: false });
    }
    const rawEv = typeof sources?.get === 'function' ? sources.get(definitionId) : null;
    const evMatches = Boolean(
        rawEv
        && w1EvidenceTrusted.has(rawEv)
        && rawEv.researchId === def.source.researchId
        && rawEv.sourceId === def.source.sourceId
        && rawEv.editionId === def.source.editionId
        && rawEv.locator === def.source.locator
        && rawEv.passageDigest === def.source.passageDigest
    );
    const evidence = evMatches ? rawEv : deepFreeze({
        researchId: def.source.researchId, sourceId: def.source.sourceId, editionId: def.source.editionId,
        locator: def.source.locator, passageDigest: null, digestVerified: false, literalFound: false, state: 'INCOMPLETE', limitations: [...(def.limitations ?? [])],
    });
    const chartData = { chart: record.chart, known: record.known, markersKnown: record.markersKnown === true };
    const reading = def.readings[0];
    const cond = evaluateFormationTree(reading.condition, chartData, {});
    const base = classifyApplicability(cond.status, null, false);
    const capped = capBySource(base, evidence.state, def.usage);
    return deepFreeze({
        definitionId: def.definitionId,
        formationId: def.formationId,
        usage: def.usage,
        status: capped.status,
        reasonCodes: [...new Set([
            ...(base === 'DOES_NOT_APPLY' ? ['CONDITION_NOT_MET'] : []),
            ...capped.reasonCodes,
        ])],
        readings: [{ readingId: reading.readingId, condition: { status: cond.status }, exclusion: null, qualifiers: [], outcome: base }],
        conventions: { decisive: [], nonDecisive: [], unapproved: [] },
        matchedAnchors: cond.status === 'MATCH' ? [...def.anchors] : [],
        evidence,
        peers: [],
        interpretationAllowed: false,
    });
}
