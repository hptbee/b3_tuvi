// Synthetic supporting-packet fixtures (Wave 3 supporting + Wave 2 cross-check shapes). Not historical evidence,
// not expert-verified values and not a runtime table. Markers ending in MUST-NOT-LEAK must never reach the projection.
import { makeFormationRepo } from './wave3FormationRepo.mjs';
import { SUPPORTING_FILES } from '../../src/knowledge/projection/wave3Supporting.js';

const src = (witness, profile, locator, n) => ({ witness, profile, locator, excerpt: `EXCERPT-${n}-MUST-NOT-LEAK` });
const STEMS = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸'];
const SLOTS = ['祿', '權', '科', '忌'];
const PROFILES = ['MING_W1_AI', 'QING_WS2', 'T1_TANBIEN', 'IZTRO_DOC', 'IZTRO_CODE', 'RUNTIME'];
const SOURCE = {
    MING_W1_AI: ['W1', 'MING_W1_AI'], QING_WS2: ['WS2', 'QING_QUANSHU'], T1_TANBIEN: ['T1', 'T1_TANBIEN'],
    IZTRO_DOC: ['IZM', 'IZTRO_MODERN'], IZTRO_CODE: ['IZM', 'IZTRO_MODERN'], RUNTIME: ['RT', 'RUNTIME']
};

function tuHoaDocs() {
    // Synthetic table: every profile agrees except the Ming column at 庚 科 (a recorded, unresolved variant).
    const starsOf = (stem, profile) => SLOTS.map((slot, i) => (stem === '庚' && slot === '科' && profile === 'MING_W1_AI' ? 'Fixture Variant' : `Fixture ${stem}${i}`));
    const rows = STEMS.map((stem, si) => {
        const profiles = Object.fromEntries(PROFILES.map(p => {
            const source = { witness: SOURCE[p][0], profile: SOURCE[p][1], locator: `${p} L${si}`, excerpt: `${stem}-verse-${p}` };
            if (p === 'RUNTIME') { delete source.excerpt; source.note = `key "${si}"`; }
            return [p, { ...(['MING_W1_AI', 'QING_WS2', 'IZTRO_DOC'].includes(p) ? { raw: `${stem}raw` } : {}), stars: starsOf(stem, p), source }];
        }));
        const cells = SLOTS.map((slot, i) => {
            const values = Object.fromEntries(PROFILES.map(p => [p, profiles[p].stars[i]]));
            const varies = stem === '庚' && slot === '科';
            return { slot, values, agreeAll: !varies, differFromRuntime: varies ? ['MING_W1_AI'] : [] };
        });
        return { stem, vi: `Fixture ${si}`, profiles, cells, flags: stem === '庚' ? ['Fixture: AI-only Ming variant, unresolved'] : [] };
    });
    const pairwiseDifferences = {};
    PROFILES.forEach((a, i) => PROFILES.slice(i + 1).forEach(b => { pairwiseDifferences[`${a}|${b}`] = a === 'MING_W1_AI' ? ['庚科'] : []; }));
    const primary = {
        meta: { packet: 'Synthetic supporting packet', status: 'research matrix; no profile chosen',
            profiles: Object.fromEntries(PROFILES.map(p => [p, `Fixture profile ${p}`])), independence: 'Fixture: IZTRO_DOC and IZTRO_CODE are one profile', expansionNote: 'Fixture expansion note' },
        rows,
        differingCells: [{ stem: '庚', slot: '科', values: rows[6].cells[2].values }],
        pairwiseDifferences,
        natalVsTemporal: [{ layer: 'natal', status: 'all profiles', sources: [src('W1', 'MING_W1_AI', 'W1 L0 (AI)', 'tuhoa-layer')] }],
        calculationVsMeaning: { calculation: 'fixture', meaning: 'MEANING-PROSE-MUST-NOT-LEAK', consequence: 'fixture' }
    };
    const wave2 = {
        id: 'FIXTURE-STEM-TABLE', status: 'research_evidence_only_not_approved',
        // The Wave 2 T1 column differs at 壬 (spelling), which the adapter must record, not resolve.
        stems: STEMS.map((stem, si) => ({ stem, T1: stem === '壬' ? ['Fixture print spelling', ...starsOf(stem, 'T1_TANBIEN').slice(1)] : starsOf(stem, 'T1_TANBIEN'),
            runtime: starsOf(stem, 'RUNTIME'), W1_jue_raw: `${stem}-verse-MING_W1_AI`, WS2_jue_raw: `${stem}-verse-QING_WS2`, agreement: si === 6 ? 'DISAGREE (fixture)' : 'all' }))
    };
    return [primary, wave2];
}

export function supportingDocs() {
    const w1 = n => src('W1', 'MING_W1_AI', `W1 fixture:${n} (AI)`, `w1-${n}`);
    const ws2 = n => src('WS2', 'QING_QUANSHU', `WS2 L${n}`, `ws2-${n}`);
    const star = (id, extra) => ({
        id, zh: `${id} zh`, vi: `${id} vi`, runtimeName: `${id} runtime`, depth: 'full', kind: 'star', aliases: [], placement: [], relations: [],
        hostPalace: 'HOST-PROSE-MUST-NOT-LEAK', brightness: 'No brightness table in the fixture', modifiers: [], adverse: [], exclusions: [],
        majorInteractions: ['INTERACTION-MUST-NOT-LEAK'], schoolVariation: [], unresolved: [], wave2: ['fixture.md §1'], ...extra
    });
    const stars = {
        meta: { packet: 'Synthetic supporting packet', status: 'research matrix; not an index', witnesses: 'Fixture: W1 is AI-read, not human-verified',
            witnessScopeLegend: 'Fixture scope legend', supersedes: 'Fixture supersedes note', fieldLegend: { basis: 'fixture' } },
        stars: [
            star('tiankong_year', { zh: '天空 (fixture year star)', vi: 'Thiên Không', runtimeName: 'Thiên Không', identityNote: 'Fixture: a different star from the hour-placed 天空',
                placement: [{ profile: 'T1_TANBIEN', rule: 'Fixture year rule', runtimeMatch: 'same', witnessScope: 'T1_TANBIEN', sources: [src('T1', 'T1_TANBIEN', 'T1 L1', 't1-1')] }] }),
            star('tiankong_hour', { zh: '天空 (fixture 全書) = 地空 (fixture heading)', vi: 'Địa Không (runtime position)', runtimeName: 'Địa Không',
                identityNote: 'Fixture: same position as runtime Địa Không, recorded as a name difference only',
                aliases: [{ text: '地空 (fixture heading)', profile: 'QING_QUANSHU', sources: [src('W2', 'QING_QUANSHU', 'W2:1', 'w2-1')] }, { text: 'unsourced fixture alias', sources: [] }],
                placement: [
                    { profile: 'MING_W1_AI', rule: 'Fixture hour rule', runtimeMatch: 'same as runtime Địa Không', witnessScope: 'QUANSHU_MING_AND_QING', sources: [w1(1)], note: 'HW-fixture' },
                    { profile: 'ALL', rule: 'Fixture mechanism', runtimeMatch: 'n/a', witnessScope: 'see fixture', sources: [] }
                ],
                relations: [
                    { relation: '夾 (fixture)', definition: 'Fixture flank definition', basis: 'ATTESTED_RULE', sourceBacked: true, sourceSupport: 'W1 (AI) + Qing',
                        semanticClarity: 'DEFINED', sources: [w1(2), { ...ws2(2), excerpt: '左輔正月起於辰' }], witnessBasis: 'INCLUDES_MING_W1_AI', note: 'Fixture relation note 左輔正月起於辰 per WS2' },
                    { relation: 'derived (fixture)', definition: 'Fixture arithmetic', basis: 'DERIVED', sourceBacked: false, sourceSupport: 'Qing',
                        semanticClarity: 'PARTIAL', sources: [ws2(3)], witnessBasis: 'NO_MING' }
                ],
                modifiers: [{ text: 'MODIFIER-PROSE-MUST-NOT-LEAK', profile: 'QING_QUANSHU', sources: [src('WS1', 'QING_QUANSHU', 'WS1:1', 'ws1-1')] }],
                adverse: [{ text: 'ADVERSE-PROSE-MUST-NOT-LEAK', sources: [w1(3)] }],
                schoolVariation: ['Fixture: T1 names it Địa Không'], unresolved: ['Fixture: bare 空 unresolved'], pairWith: 'tiankong_year' })
        ]
    };
    const compat = {
        meta: { packet: 'Synthetic supporting packet', status: 'research observation; no profile chosen', valueKeyNote: 'Fixture value key note',
            statusValues: { SHARED: 's', CONFLICT: 'c', PARTIAL: 'p', TEMPORAL_KEYING: 't', NAME_ONLY: 'n' }, witnessScopeValues: { QUANSHU_MING_AND_QING: 'fixture' } },
        knobs: [
            { knob: 'hour-placed 空: name (fixture)', values: { QUANSHU_PER_SCOPE: '天空', T1: 'Địa Không', IZTRO: '地空', RUNTIME: 'Địa Không' }, status: 'NAME_ONLY',
                consequence: 'Fixture: same position, different name', sources: [ws2(9)], witnessScope: 'QUANSHU_MING_AND_QING', dependentAgent: 'A' },
            { knob: 'fixture conflict knob', values: { QUANSHU_PER_SCOPE: 'x', T1: 'y', IZTRO: 'x', RUNTIME: 'x' }, status: 'CONFLICT',
                consequence: 'Fixture: T1 is the outlier', sources: [], witnessScope: 'QING_WS2_ONLY' }
        ],
        runtimeComposition: ['Fixture runtime composition'], mixingRules: ['Fixture: a reading carries the profile of its passage']
    };
    const brightness = {
        meta: { packet: 'Synthetic supporting packet', status: 'research observation; no default table chosen', witnessNote: 'Fixture: W1 AI-read only' },
        polarityRule: 'Fixture polarity rule; 正月起於 cited across packets',
        provenanceLabel: { witness: 'RT', profile: 'RUNTIME', locator: 'RT fixture:1', excerpt: 'EXCERPT-RT-MUST-NOT-LEAK', finding: 'Fixture finding' },
        majorTable: { verdict: 'T1_EXACT', equalCells: 2, totalCells: 2, differingCells: [], method: 'Fixture method',
            t1: { 'Tử Vi': { cells: { 子: 'B', 丑: 'Đ' }, explicitBranches: 2, sourceLines: 'T1 L10' } },
            otherComparisons: { V1: { compared: 2, exactLabel: 1, labelDiffer: 1, hard: ['fixture hard'], note: 'fixture' }, QUANSHU: 'Fixture inherited conflicts' } },
        supportingRows: [{
            runtimeKey: 'Văn Xương', zh: '文昌',
            witnesses: [
                { key: 'W1V', locator: 'W1 L1; W1 L2', cells: { 丑: '廟', 寅: '失陷' }, origin: 'wave-2 BRIGHTNESS_SOURCE_MATRIX.json' },
                { key: 'T1_TEXT', locator: 'T1 L3', cells: { 亥: 'fixture text' }, origin: 'this packet', polarityOverride: { 亥: '-text' } }
            ],
            runtime: { 子: 'Đ', 丑: 'H', 寅: 'H' },
            comparison: [
                { witness: 'W1V', compared: 2, agree: '寅', hardConflict: '丑', textConflict: '' },
                { witness: 'T1_TEXT', compared: 1, agree: '', hardConflict: '', textConflict: '亥' }
            ],
            conflictSplit: { hardVsQuanshuOrT1: '丑', textClaimOnly: '亥', v1OrH1Only: '' },
            runtimeCellsInConflict: '丑', verdict: 'UNSOURCED_CONFLICTING', note: 'Fixture: matches no witness'
        }],
        conflictSplitTotals: { hardVsQuanshuOrT1: 1, textClaimOnly: 1, v1OrH1Only: 0 },
        luminaryFanbei: { question: 'Fixture open question', disposition: 'OPEN — fixture', findings: ['Fixture finding'], lists: [{ id: 'L1' }], tableSets: {} },
        omittedRows: { note: 'Fixture omitted rows note', rows: [{ star: 'Kình Dương', witnesses: 'T1 only', locator: 'T1 L4', witness: 'T1', profile: 'T1_TANBIEN', excerpt: 'EXCERPT-OMIT-MUST-NOT-LEAK' }] }
    };
    const matrix = {
        revision: 'r-fixture', note: 'Fixture source-scoped brightness matrix',
        stars: { 文昌: { vn: 'Văn Xương', matrices: { W1V: { cells: { 寅: '失陷', 丑: '廟' }, loc: ['W1 L1', 'W1 L2'] }, RT: { cells: { 子: 'Đ', 丑: 'H', 寅: 'H' }, loc: ['RT'] } } } }
    };
    const [tuHoa, stemTable] = tuHoaDocs();
    return { stars: [stars, compat], brightness: [brightness, matrix], tuHoa: [tuHoa, stemTable] };
}

export function makeSupportingRepo(mutate = () => {}) {
    const repo = makeFormationRepo();
    const docs = supportingDocs();
    mutate(docs);
    for (const key of ['stars', 'brightness', 'tuHoa']) {
        docs[key].forEach((doc, index) => { repo.write(SUPPORTING_FILES[key][index], JSON.stringify(doc)); repo.refreeze(SUPPORTING_FILES[key][index]); });
    }
    return { ...repo, supportingDocs: docs };
}
