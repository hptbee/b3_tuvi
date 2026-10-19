/** Version 1 adapters for the frozen, implicitly versioned Wave 3 supporting packet (the
 * `b3.research-projection/2+supporting/1` extension only).
 * Three explicit packets: supporting-star semantics (+ profile compatibility), brightness provenance
 * (+ Wave 2 brightness matrix cross-check) and Tứ Hóa variants (+ Wave 2 stem table cross-check).
 * Everything here is descriptive research metadata: no runtime table, default profile, identity merge,
 * executable relation or interpretive wording is produced. Source quotations (`excerpt`) are never copied, and
 * quoted Han text inside carried free-text fields is withheld at build time (see `quoteRedactor`).
 */
import { isDeepStrictEqual } from 'node:util';
import { assertFrozen, lfDigest, ProjectionError } from './researchInputs.js';

export const SUPPORTING_ROOT = 'docs/knowledge/research/knowledge-wave-3/supporting';
const WAVE2_ROOT = 'docs/knowledge/research/knowledge-wave-2';
export const SUPPORTING_FILES = Object.freeze({
    stars: Object.freeze([`${SUPPORTING_ROOT}/SUPPORTING_STAR_SEMANTICS.json`, `${SUPPORTING_ROOT}/PROFILE_COMPATIBILITY.json`]),
    brightness: Object.freeze([`${SUPPORTING_ROOT}/BRIGHTNESS_PROVENANCE.json`, `${WAVE2_ROOT}/BRIGHTNESS_SOURCE_MATRIX.json`]),
    tuHoa: Object.freeze([`${SUPPORTING_ROOT}/TU_HOA_VARIANT_MATRIX.json`, `${WAVE2_ROOT}/TU_HOA_STEM_TABLE.json`])
});
/** Wave 2 files read only as cross-check references by the supporting adapters. */
export const SUPPORTING_CROSS_CHECK_FILES = Object.freeze([SUPPORTING_FILES.brightness[1], SUPPORTING_FILES.tuHoa[1]]);
export const SUPPORTING_ADAPTERS = Object.freeze({
    stars: 'b3.wave3-supporting-star-evidence/1',
    brightness: 'b3.wave3-brightness-provenance/1',
    tuHoa: 'b3.wave3-tu-hoa-variants/1'
});
/** Engineering isolation constants; none of them is a research approval. */
export const SUPPORTING_BOUNDARY = Object.freeze({
    usage: 'research_only', publicApiExposure: 'none', runtimeEligible: false, formulaAuthorization: false,
    expertVerified: false, publicContent: false, sourceReview: 'not_executed', profileSelection: 'none'
});
/**
 * Consistency rule over the packet's own witness labels (meta.witnesses / witnessNote): W1 is the AI-read Ming
 * print; WS1/WS2/WS3/W2 are one Qing family; T1, iztro, runtime and V1 are their own profiles. It validates the
 * recorded labels; it does not define a new source profile.
 */
export const WITNESS_PROFILE = Object.freeze({
    W1: 'MING_W1_AI', WS1: 'QING_QUANSHU', WS2: 'QING_QUANSHU', WS3: 'QING_QUANSHU', W2: 'QING_QUANSHU',
    T1: 'T1_TANBIEN', IZM: 'IZTRO_MODERN', RT: 'RUNTIME', V1: 'V1_DEPENDENT'
});
const BRANCHES = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'];
const STEMS = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸'];
const SLOTS = ['祿', '權', '科', '忌'];
const TU_HOA_PROFILES = Object.freeze({
    MING_W1_AI: 'MING_W1_AI', QING_WS2: 'QING_QUANSHU', T1_TANBIEN: 'T1_TANBIEN',
    IZTRO_DOC: 'IZTRO_MODERN', IZTRO_CODE: 'IZTRO_MODERN', RUNTIME: 'RUNTIME'
});
const DEPTH = new Set(['full', 'brief', 'operand']);
const KIND = new Set(['star', 'transformation', 'marker', 'operand-class']);
const BASIS = new Set(['ATTESTED_RULE', 'ATTESTED_EXAMPLE', 'ATTESTED_GLOSS', 'SECTION_CONTEXT', 'DERIVED']);
const CLARITY = new Set(['DEFINED', 'PARTIAL', 'UNDEFINED']);
const WITNESS_BASIS = new Set(['INCLUDES_MING_W1_AI', 'MING_W1_AI_ONLY', 'NO_MING']);
const PLACEMENT_PROFILE = new Set(['QING_QUANSHU', 'T1_TANBIEN', 'IZTRO_MODERN', 'MING_W1_AI', 'RUNTIME', 'ALL']);
const KNOB_STATUS = ['SHARED', 'CONFLICT', 'PARTIAL', 'TEMPORAL_KEYING', 'NAME_ONLY'];
const KNOB_VALUES = ['QUANSHU_PER_SCOPE', 'T1', 'IZTRO', 'RUNTIME'];
const BRIGHTNESS_VERDICT = new Set(['UNSOURCED_CONFLICTING', 'PARTIAL_T1', 'GENERIC_STATEMENT', 'UNSOURCED_PARTIAL']);
const MAJOR_VERDICT = new Set(['T1_EXACT']);
const WAVE2_ORIGIN = 'wave-2 BRIGHTNESS_SOURCE_MATRIX.json';
const ORIGIN_CHECK = Object.freeze({ [WAVE2_ORIGIN]: 'matches_wave2', 'this packet': 'not_applicable' });
const originCheck = origin => (typeof origin === 'string' && Object.hasOwn(ORIGIN_CHECK, origin) ? ORIGIN_CHECK[origin] : undefined);
const witnessProfile = witness => (typeof witness === 'string' && Object.hasOwn(WITNESS_PROFILE, witness) ? WITNESS_PROFILE[witness] : undefined);
const NOT_PROJECTED_PROSE = 'unstructured_source_prose_not_projected';
/** Fixed identity allow-list (the frozen Wave 3 roster). A new or renamed identity needs a reviewed code change. */
export const SUPPORTING_STAR_IDS = Object.freeze(['dahao', 'dijie', 'fengge', 'huagai', 'huaji', 'huake', 'hualu', 'huaquan', 'huoxing', 'jielu',
    'jiesha', 'kongwang_class', 'lingxing', 'longchi', 'lucun', 'qingyang', 'tiankong_hour', 'tiankong_year', 'tiankui', 'tianma', 'tianshang',
    'tianshi', 'tianxing', 'tianyue', 'tuoluo', 'wenchang', 'wenqu', 'xiaohao', 'xunkong', 'youbi', 'zuofu']);

/**
 * Build-time quotation withholding for carried free-text fields. Every Han run of 4+ characters in a recorded
 * `excerpt` (and the Wave 2 Tứ Hóa verse columns) contributes its 4-character windows; any Han run in a carried
 * free-text field that contains one of those windows is replaced by QUOTE_WITHHELD. Structured original values
 * (identity labels, Tứ Hóa `raw`/stars, knob values, brightness cells, branch sets, locators) are an explicit
 * allow-list and are not rewritten. The validator cannot re-run this (it has no excerpts); a fresh build can.
 */
export const QUOTE_WITHHELD = '[source quotation withheld]';
const HAN = /\p{Script=Han}+/gu;
const WINDOW = 4;
const windowsOf = value => {
    const out = [];
    for (const run of String(value).match(HAN) ?? []) {
        const ch = [...run];
        for (let i = 0; i + WINDOW <= ch.length; i++) out.push(ch.slice(i, i + WINDOW).join(''));
    }
    return out;
};
const quoteCache = new WeakMap();
function quoteWindows(reader, trust) {
    if (quoteCache.has(reader)) return quoteCache.get(reader);
    const windows = new Set();
    const walk = x => {
        if (Array.isArray(x)) return x.forEach(walk);
        if (!object(x)) return undefined;
        for (const [key, value] of Object.entries(x)) {
            if (typeof value === 'string' && ['excerpt', 'W1_jue_raw', 'WS2_jue_raw'].includes(key)) windowsOf(value).forEach(w => windows.add(w));
            else walk(value);
        }
        return undefined;
    };
    for (const file of Object.values(SUPPORTING_FILES).flat()) walk(readPacket(reader, trust, file).value);
    quoteCache.set(reader, windows);
    return windows;
}
export function quoteRedactor(windows) {
    const redact = value => (typeof value !== 'string' ? value : value.replace(HAN, run => {
        const ch = [...run];
        for (let i = 0; i + WINDOW <= ch.length; i++) if (windows.has(ch.slice(i, i + WINDOW).join(''))) return QUOTE_WITHHELD;
        return run;
    }));
    redact.list = value => (Array.isArray(value) ? value.map(redact) : value);
    redact.map = value => (object(value) ? Object.fromEntries(Object.entries(value).map(([k, v]) => [k, redact(v)])) : value);
    return redact;
}

const fail = message => { throw new ProjectionError('INVALID_SUPPORTING_EVIDENCE', message); };
const object = value => value !== null && typeof value === 'object' && !Array.isArray(value);
const text = (value, max = 10000) => {
    if (typeof value !== 'string' || value.length === 0 || value.length > max) fail('missing or oversized metadata text');
    return value;
};
const optionalText = value => value === undefined || value === null ? null : text(value);
const string = value => { if (typeof value !== 'string' || value.length > 10000) fail('invalid metadata string'); return value; };
const list = (value, map = text) => {
    if (!Array.isArray(value) || value.length > 1000) fail('invalid metadata list');
    return value.map(item => map(item));
};
const keys = (value, fields) => {
    if (!object(value) || !isDeepStrictEqual(Object.keys(value).sort(), [...fields].sort())) fail('unexpected or missing evidence fields');
};
/** Source rows: required fields plus a closed set of optional ones; anything else is an unexpected field. */
const sourceKeys = (value, required, optional = []) => {
    if (!object(value)) fail('packet row must be an object');
    for (const key of required) if (!Object.hasOwn(value, key)) fail(`missing packet field ${key}`);
    for (const key of Object.keys(value)) if (!required.includes(key) && !optional.includes(key)) fail(`unexpected packet field ${key}`);
};
const stringMap = (value, max = 40) => {
    if (!object(value) || Object.keys(value).length > max) fail('invalid metadata map');
    return Object.fromEntries(Object.entries(value).map(([key, val]) => [text(key), text(val)]));
};
const branchSet = value => {
    string(value);
    if ([...value].some(ch => !BRANCHES.includes(ch))) fail('invalid branch set');
    return value;
};
const branchCells = value => {
    if (!object(value) || Object.keys(value).some(key => !BRANCHES.includes(key))) fail('invalid branch cells');
    for (const cell of Object.values(value)) text(cell, 40);
    return { ...value };
};
const count = value => { if (!Number.isInteger(value) || value < 0) fail('invalid count'); return value; };
const ascii = (a, b) => (a < b ? -1 : a > b ? 1 : 0);
const uniqueIds = (ids, label) => { if (new Set(ids).size !== ids.length) fail(`duplicate ${label}`); };
const ref = (path, entryId) => ({ path, entryId });
const checkRef = (row, path, entryId) => { if (!isDeepStrictEqual(row.sourceRef, ref(path, entryId))) fail('broken origin reference'); };

/** Witness/profile/locator only; the recorded excerpt (a source quotation) is not copied. */
function sourceRef(raw) {
    sourceKeys(raw, ['witness', 'profile', 'locator'], ['excerpt', 'note']);
    return checkSource({ witness: text(raw.witness, 40), profile: text(raw.profile, 40), locator: text(raw.locator), note: optionalText(raw.note) });
}
function checkSource(source) {
    keys(source, ['witness', 'profile', 'locator', 'note']);
    if (witnessProfile(source.witness) === undefined) fail(`unknown witness ${source.witness}`);
    if (witnessProfile(source.witness) !== source.profile) fail(`source profile ${source.profile} does not match witness ${source.witness}`);
    text(source.locator); if (source.note !== null) text(source.note);
    return source;
}
const witnessBasisOf = sources => {
    const ming = sources.map(s => s.profile === 'MING_W1_AI');
    if (ming.length && ming.every(Boolean)) return 'MING_W1_AI_ONLY';
    return ming.some(Boolean) ? 'INCLUDES_MING_W1_AI' : 'NO_MING';
};
/** Hash before parse: untrusted bytes are never handed to JSON.parse. */
function readPacket(reader, trust, file) {
    const bytes = reader.bytes(file, 'docs/knowledge/research');
    assertFrozen(trust, file, bytes);
    let value;
    try {
        value = JSON.parse(bytes.toString('utf8'));
    } catch (error) {
        throw new ProjectionError('INVALID_JSON', error.message, { path: file });
    }
    if (!object(value) || ['schemaVersion', 'version', 'formatVersion'].some(key => Object.hasOwn(value, key))) {
        throw new ProjectionError('UNSUPPORTED_SCHEMA', 'supporting packets use an implicit packet schema', { path: file });
    }
    return { file, bytes, value };
}
const inputOf = ({ file, bytes, value }, role) => ({
    path: file, sha256: lfDigest(bytes), role,
    metadata: { packet: text(value.meta?.packet ?? value.id ?? value.revision), status: text(value.meta?.status ?? value.status ?? value.note) }
});
function checkInputs(inputs, files) {
    list(inputs, input => {
        keys(input, ['path', 'sha256', 'role', 'metadata']);
        if (!files.includes(input.path) || !/^[a-f0-9]{64}$/.test(input.sha256)) fail('untrusted supporting input path or digest');
        keys(input.metadata, ['packet', 'status']); text(input.metadata.packet); text(input.metadata.status);
        return input;
    });
    if (!isDeepStrictEqual(inputs.map(input => [input.path, input.role]), [[files[0], 'primary'], [files[1], 'cross_check']])) fail('supporting inputs must be exact and ordered');
}
function checkBoundary(section, adapter) {
    if (section.adapterVersion !== adapter) fail('unsupported supporting adapter version');
    if (!Array.isArray(section.limitations) || section.limitations.length === 0) fail('limitations must not be empty');
    for (const [key, value] of Object.entries(SUPPORTING_BOUNDARY)) if (section[key] !== value) fail(`invalid research boundary ${key}`);
}
const ownVersion = (version, label) => {
    if (version !== 1) throw new ProjectionError('UNSUPPORTED_SCHEMA', `unsupported ${label} adapter version`);
};
const sectionKeys = extra => ['adapterVersion', ...Object.keys(SUPPORTING_BOUNDARY), 'inputs', 'limitations', 'counts', ...extra];

// ---------------------------------------------------------------- supporting stars + profile compatibility

const STAR_FIELDS = ['starId', 'zh', 'vi', 'runtimeName', 'depth', 'kind', 'pairWith', 'identityNote', 'aliases', 'placement', 'relations',
    'brightnessNote', 'schoolVariation', 'unresolved', 'wave2Locators', 'interpretiveContent', 'sourceRef'];
const KNOB_FIELDS = ['knob', 'values', 'status', 'witnessScope', 'dependentAgent', 'consequence', 'sources', 'sourceRef'];
const RAW_STAR = ['id', 'zh', 'vi', 'runtimeName', 'depth', 'kind', 'aliases', 'placement', 'relations', 'hostPalace', 'brightness', 'modifiers',
    'adverse', 'exclusions', 'majorInteractions', 'schoolVariation', 'unresolved', 'wave2'];
export const starCounts = section => ({
    stars: section.supportingStars.length,
    aliases: section.supportingStars.reduce((n, s) => n + s.aliases.length, 0),
    placements: section.supportingStars.reduce((n, s) => n + s.placement.length, 0),
    relations: section.supportingStars.reduce((n, s) => n + s.relations.length, 0),
    profileKnobs: section.profileKnobs.length,
    knobsByStatus: Object.fromEntries(KNOB_STATUS.map(status => [status, section.profileKnobs.filter(k => k.status === status).length]))
});
const interpretive = (rows, profiled) => list(rows, row => {
    sourceKeys(row, ['text', 'sources'], profiled ? ['profile'] : []);
    text(row.text);
    const sources = list(row.sources, sourceRef);
    if (row.profile !== undefined && sources.some(s => s.profile !== row.profile)) fail('interpretive entry profile differs from its sources');
    return sources;
});

export function assertSupportingStarEvidence(section) {
    keys(section, sectionKeys(['legends', 'supportingStars', 'profileKnobs']));
    checkBoundary(section, SUPPORTING_ADAPTERS.stars);
    checkInputs(section.inputs, SUPPORTING_FILES.stars);
    list(section.limitations);
    keys(section.legends, ['knobStatus', 'witnessScope', 'mixingRules', 'runtimeComposition']);
    if (!isDeepStrictEqual(Object.keys(stringMap(section.legends.knobStatus)).sort(), [...KNOB_STATUS].sort())) fail('unknown profile knob status legend');
    stringMap(section.legends.witnessScope); list(section.legends.mixingRules); list(section.legends.runtimeComposition);
    const stars = list(section.supportingStars, row => { keys(row, STAR_FIELDS); return row; });
    const ids = stars.map(row => row.starId);
    uniqueIds(ids, 'supporting star identity');
    if (!isDeepStrictEqual(ids, [...ids].sort(ascii))) fail('non-deterministic supporting star order');
    // Disputed identities never collapse: every label stays distinct across records (e.g. the two 天空 records).
    for (const key of ['zh', 'vi', 'runtimeName']) uniqueIds(stars.map(row => row[key]), `supporting star ${key} label`);
    for (const row of stars) {
        if (typeof row.starId !== 'string' || !SUPPORTING_STAR_IDS.includes(row.starId)) fail('invalid stable supporting star ID');
        text(row.zh); text(row.vi); text(row.runtimeName);
        if (!DEPTH.has(row.depth) || !KIND.has(row.kind)) fail('unknown supporting star classification');
        if (row.pairWith !== null && (!ids.includes(row.pairWith) || row.pairWith === row.starId)) fail('broken pair reference');
        if (row.identityNote !== null) text(row.identityNote);
        list(row.aliases, alias => {
            keys(alias, ['text', 'profile', 'sources']); text(alias.text);
            const sources = list(alias.sources, checkSource);
            if (alias.profile !== null && sources.some(s => s.profile !== alias.profile)) fail('alias profile differs from its sources');
            return alias;
        });
        list(row.placement, p => {
            keys(p, ['profile', 'rule', 'runtimeMatch', 'witnessScope', 'note', 'sources']);
            if (!PLACEMENT_PROFILE.has(p.profile)) fail('unknown placement profile');
            text(p.rule); text(p.runtimeMatch); text(p.witnessScope); if (p.note !== null) text(p.note);
            const sources = list(p.sources, checkSource);
            if (p.profile !== 'ALL' && sources.some(s => s.profile !== p.profile)) fail('placement profile differs from its sources');
            return p;
        });
        list(row.relations, r => {
            keys(r, ['relation', 'definition', 'basis', 'sourceBacked', 'sourceSupport', 'semanticClarity', 'witnessBasis', 'note', 'sources', 'executableConditions']);
            text(r.relation); text(r.definition); text(r.sourceSupport); if (r.note !== null) text(r.note);
            if (!BASIS.has(r.basis) || !CLARITY.has(r.semanticClarity) || !WITNESS_BASIS.has(r.witnessBasis)) fail('unknown relation classification');
            if (r.sourceBacked !== (r.basis !== 'DERIVED')) fail('relation sourceBacked contradicts its basis');
            if (r.executableConditions !== null) fail('relation cannot carry executable conditions');
            if (witnessBasisOf(list(r.sources, checkSource)) !== r.witnessBasis) fail('relation witness basis does not match its sources');
            return r;
        });
        text(row.brightnessNote); list(row.schoolVariation); list(row.unresolved); list(row.wave2Locators);
        keys(row.interpretiveContent, ['representation', 'modifiers', 'adverse', 'exclusions', 'majorInteractions', 'hostPalace']);
        if (row.interpretiveContent.representation !== NOT_PROJECTED_PROSE) fail('interpretive content must stay unprojected');
        for (const key of ['modifiers', 'adverse', 'exclusions']) {
            keys(row.interpretiveContent[key], ['count', 'sources']);
            count(row.interpretiveContent[key].count); list(row.interpretiveContent[key].sources, checkSource);
        }
        for (const key of ['majorInteractions', 'hostPalace']) { keys(row.interpretiveContent[key], ['count']); count(row.interpretiveContent[key].count); }
        checkRef(row, SUPPORTING_FILES.stars[0], row.starId);
    }
    const knobs = list(section.profileKnobs, row => { keys(row, KNOB_FIELDS); return row; });
    uniqueIds(knobs.map(k => text(k.knob)), 'profile knob');
    for (const k of knobs) {
        keys(k.values, KNOB_VALUES); Object.values(k.values).forEach(v => text(v));
        if (!KNOB_STATUS.includes(k.status)) fail(`unknown profile knob status ${k.status}`);
        text(k.witnessScope); text(k.consequence);
        if (k.dependentAgent !== null && !/^[A-Z]$/.test(k.dependentAgent)) fail('invalid dependent agent label');
        list(k.sources, checkSource);
        checkRef(k, SUPPORTING_FILES.stars[1], k.knob);
    }
    if (!isDeepStrictEqual(section.counts, starCounts(section))) fail('supporting star counts mismatch');
    return section;
}

export function ingestSupportingStars({ reader, trust, entry, version }) {
    if (entry !== SUPPORTING_FILES.stars[0]) throw new ProjectionError('UNSAFE_PATH', 'supporting-star adapter entry is fixed');
    ownVersion(version, 'supporting-star');
    const [semantics, compat] = SUPPORTING_FILES.stars.map(file => readPacket(reader, trust, file));
    const q = quoteRedactor(quoteWindows(reader, trust));
    const s = semantics.value; const c = compat.value;
    if (!object(s.meta) || !Array.isArray(s.stars) || !object(c.meta) || !Array.isArray(c.knobs)) fail('missing supporting packet structure');
    if (!isDeepStrictEqual(Object.keys(c.meta.statusValues ?? {}).sort(), [...KNOB_STATUS].sort())) fail('unknown profile knob status legend');
    const supportingStars = list(s.stars, row => {
        sourceKeys(row, RAW_STAR, ['pairWith', 'identityNote']);
        const sources = rows => list(rows, sourceRef);
        return {
            starId: row.id, zh: row.zh, vi: row.vi, runtimeName: row.runtimeName, depth: row.depth, kind: row.kind,
            pairWith: row.pairWith ?? null, identityNote: q(row.identityNote ?? null),
            aliases: list(row.aliases, a => { sourceKeys(a, ['text', 'sources'], ['profile']); return { text: q(a.text), profile: a.profile ?? null, sources: sources(a.sources) }; }),
            placement: list(row.placement, p => {
                sourceKeys(p, ['profile', 'rule', 'runtimeMatch', 'sources', 'witnessScope'], ['note']);
                return { profile: p.profile, rule: q(p.rule), runtimeMatch: q(p.runtimeMatch), witnessScope: q(p.witnessScope), note: q(p.note ?? null), sources: sources(p.sources) };
            }),
            relations: list(row.relations, r => {
                sourceKeys(r, ['relation', 'definition', 'basis', 'sourceBacked', 'sourceSupport', 'semanticClarity', 'sources', 'witnessBasis'], ['note']);
                return { relation: q(r.relation), definition: q(r.definition), basis: r.basis, sourceBacked: r.sourceBacked, sourceSupport: q(r.sourceSupport),
                    semanticClarity: r.semanticClarity, witnessBasis: r.witnessBasis, note: q(r.note ?? null), sources: sources(r.sources), executableConditions: null };
            }),
            brightnessNote: q(row.brightness), schoolVariation: q.list(row.schoolVariation), unresolved: q.list(row.unresolved), wave2Locators: row.wave2,
            // Interpretive outcome wording stays in the frozen packet: counts and locators only.
            interpretiveContent: {
                representation: NOT_PROJECTED_PROSE,
                modifiers: { count: row.modifiers.length, sources: interpretive(row.modifiers, true).flat() },
                adverse: { count: row.adverse.length, sources: interpretive(row.adverse, true).flat() },
                exclusions: { count: row.exclusions.length, sources: interpretive(row.exclusions, true).flat() },
                majorInteractions: { count: list(row.majorInteractions).length },
                hostPalace: { count: text(row.hostPalace) ? 1 : 0 }
            },
            sourceRef: ref(SUPPORTING_FILES.stars[0], row.id)
        };
    }).sort((a, b) => ascii(a.starId, b.starId));
    const profileKnobs = list(c.knobs, k => {
        sourceKeys(k, ['knob', 'values', 'status', 'consequence', 'sources', 'witnessScope'], ['dependentAgent']);
        return { knob: k.knob, values: k.values, status: k.status, witnessScope: q(k.witnessScope), dependentAgent: k.dependentAgent ?? null,
            consequence: q(k.consequence), sources: list(k.sources, sourceRef), sourceRef: ref(SUPPORTING_FILES.stars[1], k.knob) };
    });
    const section = {
        adapterVersion: SUPPORTING_ADAPTERS.stars, ...SUPPORTING_BOUNDARY,
        inputs: [inputOf(semantics, 'primary'), inputOf(compat, 'cross_check')],
        limitations: [s.meta.witnesses, s.meta.witnessScopeLegend, s.meta.supersedes, c.meta.valueKeyNote].map(v => q(text(v))),
        legends: { knobStatus: q.map(c.meta.statusValues), witnessScope: q.map(c.meta.witnessScopeValues), mixingRules: q.list(c.mixingRules), runtimeComposition: q.list(c.runtimeComposition) },
        supportingStars, profileKnobs
    };
    section.counts = starCounts(section);
    return assertSupportingStarEvidence(section);
}

// ---------------------------------------------------------------- brightness provenance

const ROW_FIELDS = ['runtimeKey', 'zh', 'verdict', 'note', 'possible', 'runtime', 'runtimeCellsInConflict', 'runtimeCellsAtImpossibleBranches',
    'runtimeWave2Check', 'witnesses', 'comparison', 'conflictSplit', 'sourceRef'];
const SPLIT = ['hardVsQuanshuOrT1', 'textClaimOnly', 'v1OrH1Only'];
export const brightnessCounts = section => ({
    majorStars: section.majorTable.t1.length,
    supportingRows: section.supportingRows.length,
    witnessMatrices: section.supportingRows.reduce((n, r) => n + r.witnesses.length, 0),
    wave2CrossChecked: section.supportingRows.reduce((n, r) => n + r.witnesses.filter(w => w.wave2Check === 'matches_wave2').length, 0),
    omittedRows: section.omittedRows.length,
    openQuestions: section.openQuestions.length
});
const splitTotals = rows => Object.fromEntries(SPLIT.map(key => [key, rows.reduce((n, r) => n + [...r.conflictSplit[key]].length, 0)]));

export function assertBrightnessEvidence(section) {
    keys(section, sectionKeys(['polarityRule', 'provenanceLabel', 'majorTable', 'supportingRows', 'conflictSplitTotals', 'omittedRows', 'openQuestions']));
    checkBoundary(section, SUPPORTING_ADAPTERS.brightness);
    checkInputs(section.inputs, SUPPORTING_FILES.brightness);
    list(section.limitations); text(section.polarityRule);
    keys(section.provenanceLabel, ['source', 'finding']); checkSource(section.provenanceLabel.source); text(section.provenanceLabel.finding);
    const m = section.majorTable;
    keys(m, ['verdict', 'equalCells', 'totalCells', 'differingCells', 'method', 't1', 'otherComparisons']);
    if (!MAJOR_VERDICT.has(m.verdict)) fail('unknown major brightness verdict');
    list(m.differingCells); text(m.method);
    if (count(m.equalCells) + m.differingCells.length !== count(m.totalCells)) fail('major brightness cell counts mismatch');
    const majors = list(m.t1, star => {
        keys(star, ['star', 'cells', 'explicitBranches', 'sourceLines']); text(star.star); branchCells(star.cells); text(star.sourceLines);
        if (count(star.explicitBranches) !== Object.keys(star.cells).length) fail('explicit branch count mismatch');
        return star.star;
    });
    uniqueIds(majors, 'major brightness star');
    if (m.t1.reduce((n, star) => n + star.explicitBranches, 0) !== m.totalCells) fail('major brightness total mismatch');
    keys(m.otherComparisons, ['V1', 'QUANSHU']); text(m.otherComparisons.QUANSHU);
    keys(m.otherComparisons.V1, ['compared', 'exactLabel', 'labelDiffer', 'hard', 'note']); list(m.otherComparisons.V1.hard); text(m.otherComparisons.V1.note);
    if (count(m.otherComparisons.V1.exactLabel) + count(m.otherComparisons.V1.labelDiffer) !== count(m.otherComparisons.V1.compared)) fail('V1 comparison counts mismatch');
    const rows = list(section.supportingRows, row => { keys(row, ROW_FIELDS); return row; });
    uniqueIds(rows.map(r => text(r.runtimeKey)), 'brightness row');
    for (const row of rows) {
        text(row.zh); text(row.note); branchCells(row.runtime); branchSet(row.runtimeCellsInConflict);
        if (!BRIGHTNESS_VERDICT.has(row.verdict)) fail(`unknown brightness verdict ${row.verdict}`);
        for (const key of ['possible', 'runtimeCellsAtImpossibleBranches']) if (row[key] !== null) branchSet(row[key]);
        if (!['matches_wave2', 'differs_from_wave2', 'not_in_wave2'].includes(row.runtimeWave2Check)) fail('unknown runtime cross-check state');
        const witnessKeys = list(row.witnesses, w => {
            keys(w, ['key', 'locator', 'cells', 'polarityOverride', 'origin', 'wave2Check']); text(w.key, 40); text(w.locator); branchCells(w.cells);
            if (w.polarityOverride !== null) branchCells(w.polarityOverride);
            if (originCheck(w.origin) === undefined || originCheck(w.origin) !== w.wave2Check) fail('unknown witness origin or cross-check state');
            return w.key;
        });
        uniqueIds(witnessKeys, 'brightness witness');
        const compared = list(row.comparison, cmp => {
            keys(cmp, ['witness', 'compared', 'agree', 'hardConflict', 'textConflict']); count(cmp.compared);
            branchSet(cmp.agree); branchSet(cmp.hardConflict); branchSet(cmp.textConflict);
            return cmp.witness;
        });
        if (!isDeepStrictEqual(compared, witnessKeys)) fail('brightness comparison does not reference its witnesses');
        keys(row.conflictSplit, SPLIT); SPLIT.forEach(key => branchSet(row.conflictSplit[key]));
        checkRef(row, SUPPORTING_FILES.brightness[0], row.runtimeKey);
    }
    if (!isDeepStrictEqual(section.conflictSplitTotals, splitTotals(rows))) fail('conflict split totals mismatch');
    list(section.omittedRows, row => {
        keys(row, ['star', 'witnesses', 'locator', 'source']); text(row.star); text(row.witnesses); text(row.locator);
        if (row.source !== null) checkSource(row.source);
        return row;
    });
    list(section.openQuestions, q => {
        keys(q, ['questionId', 'question', 'disposition', 'findings', 'fieldsNotProjected']);
        text(q.questionId); text(q.question); text(q.disposition); list(q.findings); list(q.fieldsNotProjected);
        return q;
    });
    if (!isDeepStrictEqual(section.counts, brightnessCounts(section))) fail('brightness counts mismatch');
    return section;
}

export function ingestBrightness({ reader, trust, entry, version }) {
    if (entry !== SUPPORTING_FILES.brightness[0]) throw new ProjectionError('UNSAFE_PATH', 'brightness adapter entry is fixed');
    ownVersion(version, 'brightness');
    const [primary, wave2] = SUPPORTING_FILES.brightness.map(file => readPacket(reader, trust, file));
    const q = quoteRedactor(quoteWindows(reader, trust));
    const b = primary.value; const matrix = wave2.value;
    if (!object(b.meta) || !object(b.majorTable) || !Array.isArray(b.supportingRows) || !object(matrix.stars)) fail('missing brightness packet structure');
    sourceKeys(b.majorTable, ['verdict', 'equalCells', 'totalCells', 'differingCells', 'method', 't1', 'otherComparisons']);
    sourceKeys(b.provenanceLabel, ['witness', 'profile', 'locator', 'finding'], ['excerpt']);
    const { finding, ...label } = b.provenanceLabel;
    const supportingRows = list(b.supportingRows, row => {
        sourceKeys(row, ['runtimeKey', 'zh', 'witnesses', 'runtime', 'comparison', 'conflictSplit', 'runtimeCellsInConflict', 'verdict', 'note'],
            ['possible', 'runtimeCellsAtImpossibleBranches']);
        const wave2Star = Object.hasOwn(matrix.stars, row.zh) ? matrix.stars[row.zh] : null;
        const witnesses = list(row.witnesses, w => {
            sourceKeys(w, ['key', 'locator', 'cells', 'origin'], ['polarityOverride']);
            if (w.origin === WAVE2_ORIGIN) {
                // The packet says this value is copied from Wave 2: the referenced matrix must exist and agree.
                const cited = wave2Star && Object.hasOwn(wave2Star.matrices ?? {}, w.key) ? wave2Star.matrices[w.key] : null;
                if (!cited) fail(`missing referenced wave-2 brightness evidence ${row.zh}/${w.key}`);
                if (!isDeepStrictEqual(branchCells(cited.cells), branchCells(w.cells)) || !Array.isArray(cited.loc) || cited.loc.join('; ') !== w.locator) {
                    fail(`wave-2 brightness evidence differs from its citation ${row.zh}/${w.key}`);
                }
            }
            return { key: w.key, locator: w.locator, cells: w.cells, polarityOverride: w.polarityOverride ?? null, origin: w.origin, wave2Check: originCheck(w.origin) ?? 'unknown' };
        });
        const rt = wave2Star?.matrices?.RT?.cells;
        return {
            runtimeKey: row.runtimeKey, zh: row.zh, verdict: row.verdict, note: q(row.note), possible: row.possible ?? null, runtime: row.runtime,
            runtimeCellsInConflict: row.runtimeCellsInConflict, runtimeCellsAtImpossibleBranches: row.runtimeCellsAtImpossibleBranches ?? null,
            runtimeWave2Check: rt === undefined ? 'not_in_wave2' : isDeepStrictEqual(branchCells(rt), branchCells(row.runtime)) ? 'matches_wave2' : 'differs_from_wave2',
            witnesses,
            comparison: list(row.comparison, cmp => { sourceKeys(cmp, ['witness', 'compared', 'agree', 'hardConflict', 'textConflict']); return { ...cmp }; }),
            conflictSplit: row.conflictSplit, sourceRef: ref(SUPPORTING_FILES.brightness[0], row.runtimeKey)
        };
    });
    const fanbei = b.luminaryFanbei;
    if (!object(fanbei) || !object(b.omittedRows)) fail('missing brightness packet structure');
    const section = {
        adapterVersion: SUPPORTING_ADAPTERS.brightness, ...SUPPORTING_BOUNDARY,
        inputs: [inputOf(primary, 'primary'), inputOf(wave2, 'cross_check')],
        limitations: [b.meta.witnessNote, b.omittedRows.note].map(v => q(text(v))),
        polarityRule: q(b.polarityRule),
        provenanceLabel: { source: sourceRef(label), finding: q(finding) },
        majorTable: {
            verdict: b.majorTable.verdict, equalCells: b.majorTable.equalCells, totalCells: b.majorTable.totalCells,
            differingCells: q.list(b.majorTable.differingCells), method: q(b.majorTable.method),
            t1: Object.entries(b.majorTable.t1 ?? {}).map(([star, value]) => {
                sourceKeys(value, ['cells', 'explicitBranches', 'sourceLines']);
                return { star, cells: value.cells, explicitBranches: value.explicitBranches, sourceLines: value.sourceLines };
            }),
            otherComparisons: object(b.majorTable.otherComparisons) ? {
                ...b.majorTable.otherComparisons,
                QUANSHU: q(b.majorTable.otherComparisons.QUANSHU),
                ...(object(b.majorTable.otherComparisons.V1) ? { V1: { ...b.majorTable.otherComparisons.V1,
                    hard: q.list(b.majorTable.otherComparisons.V1.hard), note: q(b.majorTable.otherComparisons.V1.note) } } : {})
            } : b.majorTable.otherComparisons
        },
        supportingRows,
        conflictSplitTotals: b.conflictSplitTotals,
        omittedRows: list(b.omittedRows.rows, row => {
            sourceKeys(row, ['star', 'witnesses', 'locator'], ['witness', 'profile', 'excerpt']);
            return { star: row.star, witnesses: q(row.witnesses), locator: row.locator,
                source: row.witness === undefined ? null : sourceRef({ witness: row.witness, profile: row.profile, locator: row.locator }) };
        }),
        // The 反背 analysis is an open domain question; its lists and table sets stay in the frozen packet.
        openQuestions: [{ questionId: 'luminaryFanbei', question: q(fanbei.question), disposition: q(fanbei.disposition), findings: q.list(fanbei.findings),
            fieldsNotProjected: Object.keys(fanbei).filter(key => !['question', 'disposition', 'findings'].includes(key)).sort() }]
    };
    section.counts = brightnessCounts(section);
    return assertBrightnessEvidence(section);
}

// ---------------------------------------------------------------- Tứ Hóa variants

const PROFILE_IDS = Object.keys(TU_HOA_PROFILES);
const recomputeCell = (slot, values) => ({
    slot, values,
    agreeAll: Object.values(values).every(v => v === values.RUNTIME),
    differFromRuntime: PROFILE_IDS.filter(p => p !== 'RUNTIME' && values[p] !== values.RUNTIME)
});
const differing = stems => stems.flatMap(row => row.cells.filter(c => !c.agreeAll).map(c => ({ stem: row.stem, slot: c.slot, values: c.values })));
const pairCells = (stems, pair) => {
    const [a, b] = pair.split('|');
    return stems.flatMap(row => row.cells.filter(c => c.values[a] !== c.values[b]).map(c => `${row.stem}${c.slot}`));
};
export const tuHoaCounts = section => ({
    stems: section.stems.length,
    cells: section.stems.reduce((n, r) => n + r.cells.length, 0),
    differingCells: section.differingCells.length,
    profilePairs: section.pairwiseDifferences.length,
    layers: section.layers.length
});

export function assertTuHoaEvidence(section) {
    keys(section, sectionKeys(['profiles', 'stems', 'differingCells', 'pairwiseDifferences', 'layers', 'fieldsNotProjected']));
    checkBoundary(section, SUPPORTING_ADAPTERS.tuHoa);
    checkInputs(section.inputs, SUPPORTING_FILES.tuHoa);
    list(section.limitations); list(section.fieldsNotProjected);
    list(section.profiles, p => { keys(p, ['profileId', 'sourceProfile', 'description']); text(p.description); return p; });
    if (!isDeepStrictEqual(section.profiles.map(p => [p.profileId, p.sourceProfile]), Object.entries(TU_HOA_PROFILES))) fail('Tứ Hóa profiles must be exact and ordered');
    const stems = list(section.stems, row => { keys(row, ['stem', 'vi', 'profiles', 'cells', 'flags', 'wave2Comparison', 'sourceRef']); return row; });
    if (!isDeepStrictEqual(stems.map(r => r.stem), STEMS)) fail('Tứ Hóa stems must be exact and ordered');
    for (const row of stems) {
        text(row.vi); list(row.flags);
        keys(row.profiles, PROFILE_IDS);
        for (const [id, p] of Object.entries(row.profiles)) {
            keys(p, ['raw', 'stars', 'source']);
            if (p.raw !== null) text(p.raw, 40);
            if (list(p.stars).length !== 4) fail('Tứ Hóa profile must list four stars');
            if (checkSource(p.source).profile !== TU_HOA_PROFILES[id]) fail(`Tứ Hóa profile ${id} mapped to ${p.source.profile}`);
        }
        if (!isDeepStrictEqual(row.cells, SLOTS.map((slot, i) => recomputeCell(slot, Object.fromEntries(PROFILE_IDS.map(p => [p, row.profiles[p].stars[i]])))))) fail('Tứ Hóa cells do not match their profiles');
        keys(row.wave2Comparison, ['t1Stars', 'runtimeStars', 'mingVerse', 'qingVerse', 'wave2Agreement']);
        for (const key of ['t1Stars', 'runtimeStars', 'mingVerse', 'qingVerse']) if (!['equal', 'differs'].includes(row.wave2Comparison[key])) fail('unknown wave-2 comparison state');
        text(row.wave2Comparison.wave2Agreement);
        checkRef(row, SUPPORTING_FILES.tuHoa[0], row.stem);
    }
    if (!isDeepStrictEqual(section.differingCells, differing(stems))) fail('Tứ Hóa differing cells mismatch');
    const pairs = list(section.pairwiseDifferences, d => { keys(d, ['pair', 'cells']); list(d.cells); return d.pair; });
    const unordered = pairs.map(pair => pair.split('|').sort().join('|'));
    uniqueIds(unordered, 'profile pair');
    const expected = PROFILE_IDS.flatMap((a, i) => PROFILE_IDS.slice(i + 1).map(b => [a, b].sort().join('|')));
    if (!isDeepStrictEqual([...unordered].sort(), expected.sort())) fail('Tứ Hóa profile pairs must be complete');
    for (const d of section.pairwiseDifferences) if (!isDeepStrictEqual(d.cells, pairCells(stems, d.pair))) fail(`Tứ Hóa pairwise difference ${d.pair} mismatch`);
    list(section.layers, l => { keys(l, ['layer', 'status', 'sources']); text(l.layer); text(l.status); list(l.sources, checkSource); return l; });
    if (!isDeepStrictEqual(section.counts, tuHoaCounts(section))) fail('Tứ Hóa counts mismatch');
    return section;
}

export function ingestTuHoa({ reader, trust, entry, version }) {
    if (entry !== SUPPORTING_FILES.tuHoa[0]) throw new ProjectionError('UNSAFE_PATH', 'Tứ Hóa adapter entry is fixed');
    ownVersion(version, 'Tứ Hóa');
    const [primary, wave2] = SUPPORTING_FILES.tuHoa.map(file => readPacket(reader, trust, file));
    const q = quoteRedactor(quoteWindows(reader, trust));
    const t = primary.value; const table = wave2.value;
    if (!object(t.meta) || !Array.isArray(t.rows) || !Array.isArray(table.stems) || !object(t.pairwiseDifferences)) fail('missing Tứ Hóa packet structure');
    if (!isDeepStrictEqual(Object.keys(t.meta.profiles ?? {}).sort(), [...PROFILE_IDS].sort())) fail('unknown Tứ Hóa profile legend');
    const same = (a, b) => (isDeepStrictEqual(a, b) ? 'equal' : 'differs');
    const stems = list(t.rows, row => {
        sourceKeys(row, ['stem', 'vi', 'profiles', 'cells', 'flags']);
        const w2 = table.stems.find(s => s.stem === row.stem);
        if (!w2) fail(`missing referenced wave-2 Tứ Hóa stem ${row.stem}`);
        sourceKeys(row.profiles, PROFILE_IDS);
        const profiles = Object.fromEntries(PROFILE_IDS.map(id => {
            const p = row.profiles[id];
            sourceKeys(p, ['stars', 'source'], ['raw']);
            return [id, { raw: p.raw ?? null, stars: p.stars, source: sourceRef(p.source) }];
        }));
        const cells = list(row.cells, cell => {
            sourceKeys(cell, ['slot', 'values', 'agreeAll', 'differFromRuntime']);
            return { slot: cell.slot, values: cell.values, agreeAll: cell.agreeAll, differFromRuntime: cell.differFromRuntime };
        });
        return {
            stem: row.stem, vi: row.vi, profiles, cells, flags: q.list(row.flags),
            // Recorded, not resolved: Wave 3 may normalise spelling (e.g. Tả Phù) where Wave 2 kept the T1 print.
            wave2Comparison: {
                t1Stars: same(row.profiles.T1_TANBIEN.stars, w2.T1), runtimeStars: same(row.profiles.RUNTIME.stars, w2.runtime),
                mingVerse: same(row.profiles.MING_W1_AI.source.excerpt, w2.W1_jue_raw), qingVerse: same(row.profiles.QING_WS2.source.excerpt, w2.WS2_jue_raw),
                wave2Agreement: q(w2.agreement)
            },
            sourceRef: ref(SUPPORTING_FILES.tuHoa[0], row.stem)
        };
    });
    const section = {
        adapterVersion: SUPPORTING_ADAPTERS.tuHoa, ...SUPPORTING_BOUNDARY,
        inputs: [inputOf(primary, 'primary'), inputOf(wave2, 'cross_check')],
        limitations: [t.meta.independence, t.meta.expansionNote].map(v => q(text(v))),
        profiles: PROFILE_IDS.map(id => ({ profileId: id, sourceProfile: TU_HOA_PROFILES[id], description: q(t.meta.profiles[id]) })),
        stems,
        differingCells: list(t.differingCells, d => { sourceKeys(d, ['stem', 'slot', 'values']); return { stem: d.stem, slot: d.slot, values: d.values }; }),
        pairwiseDifferences: Object.entries(t.pairwiseDifferences).map(([pair, cells]) => ({ pair, cells })),
        layers: list(t.natalVsTemporal, l => { sourceKeys(l, ['layer', 'status', 'sources']); return { layer: q(l.layer), status: q(l.status), sources: list(l.sources, sourceRef) }; }),
        // Interpretation notes about what each transformation means stay in the frozen packet.
        fieldsNotProjected: ['calculationVsMeaning']
    };
    section.counts = tuHoaCounts(section);
    return assertTuHoaEvidence(section);
}

// ---------------------------------------------------------------- projection section

export const SUPPORTING_PACKETS = Object.freeze([
    Object.freeze({ packetType: 'wave3-supporting-star-evidence', version: 1, category: 'structured_supplementary_evidence', entry: SUPPORTING_FILES.stars[0], ingest: ingestSupportingStars, section: 'stars' }),
    Object.freeze({ packetType: 'wave3-brightness-provenance', version: 1, category: 'structured_supplementary_evidence', entry: SUPPORTING_FILES.brightness[0], ingest: ingestBrightness, section: 'brightness' }),
    Object.freeze({ packetType: 'wave3-tu-hoa-variants', version: 1, category: 'structured_supplementary_evidence', entry: SUPPORTING_FILES.tuHoa[0], ingest: ingestTuHoa, section: 'tuHoa' })
]);
const ASSERT = { stars: assertSupportingStarEvidence, brightness: assertBrightnessEvidence, tuHoa: assertTuHoaEvidence };

export const supportingInputManifest = evidence => ['stars', 'brightness', 'tuHoa']
    .flatMap(key => evidence[key].inputs.map(({ path, sha256 }) => ({ path, sha256 })));

/** Recheck the whole extension section: shape, boundaries, identities, profiles and recomputable values. */
export function assertSupportingEvidence(evidence) {
    keys(evidence, ['stars', 'brightness', 'tuHoa']);
    for (const [key, check] of Object.entries(ASSERT)) check(evidence[key]);
    return evidence;
}
