#!/usr/bin/env node
// Generates backend/src/data/brightness-profiles/*.v1.json from committed data only (no network).
//   node backend/scripts/buildBrightnessProfiles.mjs          write the profile files
//   node backend/scripts/buildBrightnessProfiles.mjs --check  fail (exit 1) if any file differs from a fresh build
// Inputs: backend/src/data/starStatus.json (runtime table), the wave-2 brightness source matrix (W2 column),
// the committed WS2 excerpt and its index (WQC chart, re-derived from the excerpt and cross-checked against the
// matrix), and docs/knowledge/sources.json (edition registration). tuviRules.mjs and starStatus.json are never written.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { resolveStar } from '../src/engine/starCatalog.js';
import { PROFILE_SCHEMA_VERSION, profileContentSha256, validateBrightnessProfile } from '../src/knowledge/semantics/brightnessProfiles.js';

const here = path.dirname(fileURLToPath(import.meta.url));
const repo = path.resolve(here, '../..');
export const OUT_DIR = path.join(repo, 'backend/src/data/brightness-profiles');

const lf = (p) => fs.readFileSync(path.join(repo, p), 'utf8').replace(/\r/g, '');
const sha = (s) => crypto.createHash('sha256').update(s).digest('hex');
const prov = (ref, role) => ({ ref, sha256: sha(lf(ref)), role });

const MATRIX = 'docs/knowledge/research/knowledge-wave-2/BRIGHTNESS_SOURCE_MATRIX.json';
const RTFILE = 'backend/src/data/starStatus.json';
const SOURCES = 'docs/knowledge/sources.json';
const W2TEXT = 'docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt';
const WS2 = 'docs/knowledge/research/source-reproducibility-v3/qing-excerpts/excerpts/ws2-1963110.txt';
const XIDX = 'docs/knowledge/research/source-reproducibility-v3/qing-excerpts/EXCERPT_INDEX.json';
const ADJ = 'docs/engineering/BRIGHTNESS_ADJUDICATION.md';

const BRANCH_CHARS = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥']; // array of single characters: no Han run in source text

function loadInputs() {
    const matrix = JSON.parse(lf(MATRIX));
    const majors = Object.keys(matrix.stars).slice(0, 14); // Han names, matrix order
    const starIdOf = Object.fromEntries(majors.map((z) => {
        const r = resolveStar(matrix.stars[z].vn);
        if (!r.starId) throw new Error(`no starId for ${matrix.stars[z].vn}`);
        return [z, r.starId];
    }));
    return { matrix, majors, starIdOf, runtime: JSON.parse(lf(RTFILE)), sources: JSON.parse(lf(SOURCES)) };
}

const unapproved = (note) => ({ status: 'unapproved', ref: null, decisionRef: null, reviewers: [], version: null, contentSha256: null, covers: [], note });

function finish(profile) {
    profile.contentSha256 = profileContentSha256(profile);
    const errors = validateBrightnessProfile(profile);
    if (errors.length) throw new Error(`generated profile ${profile.profileId} invalid: ${errors.join('; ')}`);
    return profile;
}

// ---- RT: the runtime table, as served today (engine convention, no source binding, no approval)
function buildRuntime({ matrix, majors, starIdOf, runtime }) {
    const cells = {};
    const vocab = new Set();
    for (const z of majors) {
        const row = runtime[matrix.stars[z].vn];
        cells[starIdOf[z]] = {};
        for (let b = 1; b <= 12; b++) {
            const g = row?.[String(b)];
            if (typeof g !== 'string' || !g) throw new Error(`runtime table has no grade for ${z} at ${b}`);
            vocab.add(g);
            cells[starIdOf[z]][String(b)] = { grade: g, status: 'ENGINE_CONVENTION' };
        }
    }
    const order = ['M', 'V', 'Đ', 'B', 'H'];
    return finish({
        schemaVersion: PROFILE_SCHEMA_VERSION,
        profileId: 'rt-engine-convention',
        version: 1,
        kind: 'ENGINE_CONVENTION',
        source: {
            sourceId: null,
            editionId: null,
            registered: false,
            label: 'Runtime star status table (14 major stars x 12 branches), generated from backend/src/data/starStatus.json',
            provenance: [prov(RTFILE, 'runtime table read by getStarStatus in tuviRules.mjs'), prov(ADJ, 'cell classes and the statement that no approval covers the runtime table')]
        },
        approval: unapproved('No approval of this table is recorded in the repository (BRIGHTNESS_ADJUDICATION section 1: HUMAN_APPROVED_CONVENTION is empty for every profile). This profile IS the default engine output; it is not a source and is never a fallback for a source-scoped profile.'),
        gradeVocabulary: order.filter((g) => vocab.has(g)).concat([...vocab].filter((g) => !order.includes(g)).sort()),
        normalisation: { scriptFolds: {}, gradeFolds: {}, dropOverlays: [] },
        cells
    });
}

// ---- W2: iztro Juan2 position lines (the claims' edition), from the matrix W2 column
const FOLD = { '入廟': '廟', '庙': '廟', '旺地': '旺', '旺宮': '旺', '陷地': '陷', '陷宮': '陷', '和平': '平和' };
function parseW2(raw) {
    if (raw == null || raw === '') return { state: 'blank' };
    const parts = String(raw).split(/[/;]/).map((s) => s.trim()).filter(Boolean);
    const overlay = parts.includes('閑');
    const g = parts.filter((s) => s !== '閑');
    if (!g.length) return { state: 'listOnly', overlay };
    if (g.some((s) => s.includes('無標'))) return { state: 'unmarked', overlay };
    if (g.some((s) => s.includes('?'))) return { state: 'uncertain', overlay };
    const rawL = g.map((s) => s.replace(/\(.*?\)|（.*?）/g, '').trim());
    const set = [...new Set(rawL.map((s) => FOLD[s] ?? s))];
    if (set.length > 1) return { state: 'multi', overlay };
    return { state: 'single', raw: rawL[0], grade: set[0], overlay };
}
const W2_GAP = { blank: 'NOT_LISTED', listOnly: 'OVERLAY_ONLY', unmarked: 'UNMARKED_IN_SOURCE', uncertain: 'UNCERTAIN_READ', multi: 'MULTI_LABEL' };

function buildW2({ matrix, majors, starIdOf, sources }) {
    const edition = sources.editions.find((e) => e.editionId === 'iztro-juan2-2f00e2ab0c80');
    const registered = Boolean(edition);
    const cells = {};
    const vocab = new Set();
    for (const z of majors) {
        cells[starIdOf[z]] = {};
        BRANCH_CHARS.forEach((bc, i) => {
            const x = parseW2(matrix.stars[z].matrices.W2?.cells?.[bc]);
            let cell;
            if (x.state !== 'single') cell = { grade: null, status: 'UNRESOLVED', reason: W2_GAP[x.state] };
            else if (x.raw !== x.grade) {
                // Folded cell: grade is the printed label; the folded grade is served only when INF-W2-FOLD-01 is approved.
                cell = { grade: x.raw, status: 'DOCUMENTED', rawLabel: x.raw, foldedGrade: x.grade, inferenceIds: ['INF-W2-FOLD-01'] };
                vocab.add(x.grade);
            } else cell = { grade: x.grade, status: 'DOCUMENTED', rawLabel: x.raw };
            if (x.overlay) cell.overlay = ['閑'];
            if (cell.grade) vocab.add(cell.grade);
            cells[starIdOf[z]][String(i + 1)] = cell;
        });
    }
    return finish({
        schemaVersion: PROFILE_SCHEMA_VERSION,
        profileId: 'w2-iztro-juan2',
        version: 1,
        kind: 'SOURCE_TABLE',
        source: {
            sourceId: edition?.sourceId ?? null,
            editionId: edition?.editionId ?? null,
            registered,
            label: 'Position lines of the iztro Juan2 transcription (the edition the claims cite); AI-read into the wave-2 matrix, not human-verified',
            provenance: [
                prov(MATRIX, 'W2 column of the wave-2 brightness source matrix'),
                prov(W2TEXT, 'derived Juan2 text the matrix cells were read from'),
                prov(SOURCES, 'edition registration (iztro-juan2-2f00e2ab0c80, authenticated false)'),
                prov(ADJ, 'cell classes, fold list and the 9 gaps')
            ]
        },
        approval: unapproved('Preparation data only. No owner or qualified-reader approval of this table, its fold list or its use for any claim qualifier is recorded (Q-BR-04 is an open draft decision).'),
        gradeVocabulary: [...vocab].sort(),
        normalisation: {
            scriptFolds: { '庙': '廟' },
            gradeFolds: FOLD,
            dropOverlays: ['閑']
        },
        inferences: [{
            id: 'INF-W2-FOLD-01',
            kind: 'GRADE_FOLD',
            statement: 'Long printed labels are treated as the same grade as the short label (fold list in normalisation.gradeFolds). No witness glosses this; A folded cell keeps its printed label as grade and rawLabel, and foldedGrade is served only when an approval covers this id.',
            affectedCells: majors.reduce((n, z) => n + BRANCH_CHARS.filter((bc) => { const x = parseW2(matrix.stars[z].matrices.W2?.cells?.[bc]); return x.state === 'single' && x.raw !== x.grade; }).length, 0)
        }],
        cells
    });
}

// ---- WQC: Qing 12-palace chart (WS2 rev 1963110), re-derived from the committed excerpt
const TOK = { '紫': '紫微', '机': '天機', '日': '太陽', '武': '武曲', '同': '天同', '廉': '廉貞', '府': '天府', '月': '太陰', '贪': '貪狼', '巨': '巨門', '相': '天相', '梁': '天梁', '杀': '七殺', '破': '破軍' };
const SIMP = ['紫微', '天机', '太阳', '武曲', '天同', '廉贞', '天府', '太阴', '贪狼', '巨门', '天相', '天梁', '七杀', '破军'];
const MINOR_TOKENS = ['禄', '羊', '陀', '火', '铃', '昌', '曲'];

function deriveWqc() {
    const X = lf(WS2).split('\n');
    const hdr = X.findIndex((l) => l.startsWith('@@ rev=1963110 lines=517-565'));
    if (hdr < 0) throw new Error('WS2 excerpt header not found');
    const block = X.slice(hdr + 1, hdr + 1 + 49);
    const idx = JSON.parse(lf(XIDX));
    const rng = idx.revisions.WS2.ranges.find((r) => r.lines === '517-565');
    if (sha(block.join('\n')) !== rng.sha256) throw new Error('WQC excerpt range hash differs from EXCERPT_INDEX');
    const cols = block[0].split('|').slice(2, 9).map((s) => s.trim());
    const rows = {};
    let acc = null;
    let br = null;
    for (const l of block.slice(2)) {
        if (l.trim().startsWith('-')) { if (acc) rows[br] = acc; acc = null; br = null; continue; }
        const c = l.split('|');
        if (!acc) acc = cols.map(() => '');
        if (c[1].trim()) br = c[1].trim();
        c.slice(2, 9).forEach((s, k) => { acc[k] += s.trim(); });
    }
    if (acc) rows[br] = acc;
    const cells = {}; // Han star name + branch char -> printed label
    for (const bc of BRANCH_CHARS) {
        const seen = {};
        rows[bc].forEach((s, k) => {
            for (const ch of s) {
                if (TOK[ch]) { seen[ch] = (seen[ch] || 0) + 1; cells[TOK[ch] + bc] = cols[k]; }
                else if (!MINOR_TOKENS.includes(ch)) throw new Error(`unknown WQC token ${ch}`);
            }
        });
        if (!Object.keys(TOK).every((t) => seen[t] === 1)) throw new Error(`WQC row ${bc} does not hold each major token once`);
    }
    return { cells, cols, excerptRangeSha256: rng.sha256 };
}

function buildWqc({ matrix, majors, starIdOf }) {
    const { cells: printed, cols, excerptRangeSha256 } = deriveWqc();
    const gradeFolds = { '庙': '廟' };
    const starIdentity = {};
    for (const [tok, name] of Object.entries(TOK)) {
        const n = SIMP.filter((s) => s.includes(tok)).length;
        starIdentity[tok] = { starId: starIdOf[name], basis: n === 1 ? 'UNIQUE_CHARACTER_OF_NAME' : 'INFERRED' };
    }
    const inferredTokens = Object.entries(starIdentity).filter(([, v]) => v.basis === 'INFERRED').map(([t]) => t).sort();
    const tokenOf = Object.fromEntries(Object.entries(TOK).map(([t, n]) => [n, t]));
    const cells = {};
    const vocab = new Set();
    for (const z of majors) {
        cells[starIdOf[z]] = {};
        BRANCH_CHARS.forEach((bc, i) => {
            const label = printed[z + bc];
            const grade = gradeFolds[label] ?? label;
            const matrixLabel = matrix.stars[z].matrices.WQC?.cells?.[bc];
            if ((gradeFolds[matrixLabel] ?? matrixLabel) !== grade) throw new Error(`WQC re-derivation differs from matrix at ${z}${bc}`);
            vocab.add(grade);
            const cell = { grade, status: 'DOCUMENTED', rawLabel: label };
            if (starIdentity[tokenOf[z]].basis === 'INFERRED') { cell.status = 'INFERRED'; cell.inferenceIds = ['INF-WQC-01']; }
            cells[starIdOf[z]][String(i + 1)] = cell;
        });
    }
    const affectedCells = Object.values(cells).flatMap((r) => Object.values(r)).filter((c) => c.status === 'INFERRED').length;
    return finish({
        schemaVersion: PROFILE_SCHEMA_VERSION,
        profileId: 'wqc-qing-ws2',
        version: 1,
        kind: 'SOURCE_TABLE',
        source: {
            sourceId: null,
            editionId: null,
            registered: false,
            proposedEditionId: 'wikisource-quanshu-juan2-1963110',
            label: 'Qing 12-palace brightness chart, Wikisource revision 1963110 lines 517-565; no sources.json edition exists (BRIGHTNESS_ADJUDICATION 4.2). Not a substitute for the W2 profile.',
            provenance: [
                prov(WS2, `committed bounded excerpt; chart range sha256 ${excerptRangeSha256}`),
                prov(XIDX, 'excerpt index (revision id, range hash)'),
                prov(MATRIX, 'WQC column cross-checked against the re-derivation'),
                prov(ADJ, 'cell classes and INF-WQC-01')
            ]
        },
        approval: unapproved('The edition is not registered and INF-WQC-01 is not approved. Q-BR-03 is an open draft decision.'),
        gradeVocabulary: [...vocab].sort(),
        normalisation: { scriptFolds: { ...gradeFolds }, gradeFolds, dropOverlays: [] },
        starIdentity,
        inferences: [{
            id: 'INF-WQC-01',
            kind: 'STAR_IDENTITY',
            statement: `The chart prints ${inferredTokens.join(' and ')} as one-character star tokens that are a character of no major-star name. They are read as the two remaining majors (太陽 and 太陰) by elimination; the pairing (not swapped) is corroborated by star-named witnesses but not glossed in the excerpt.`,
            affectedCells,
            evidence: ['Each of the 14 major tokens occurs exactly once in each of the 12 branch rows.', 'Swapping the two tokens gives hard conflicts against star-named witnesses; the as-read pairing gives none against the W2 table.'],
            gradeColumns: cols
        }],
        cells
    });
}

export function buildProfiles() {
    const inputs = loadInputs();
    return {
        'rt-engine-convention.v1.json': buildRuntime(inputs),
        'w2-iztro-juan2.v1.json': buildW2(inputs),
        'wqc-qing-ws2.v1.json': buildWqc(inputs)
    };
}

export const serialize = (profile) => `${JSON.stringify(profile, null, 2)}\n`;

function main(argv) {
    const check = argv.includes('--check');
    const built = buildProfiles();
    const expected = new Set(Object.keys(built));
    let bad = 0;
    for (const [file, profile] of Object.entries(built)) {
        const target = path.join(OUT_DIR, file);
        const text = serialize(profile);
        if (check) {
            const have = fs.existsSync(target) ? fs.readFileSync(target, 'utf8').replace(/\r/g, '') : null;
            if (have !== text) { bad++; console.error(`DIFFERS: ${file}${have === null ? ' (missing)' : ''}`); }
        } else {
            fs.mkdirSync(OUT_DIR, { recursive: true });
            fs.writeFileSync(target, text);
            console.log(`wrote ${file} ${profile.contentSha256.slice(0, 12)}`);
        }
    }
    if (check) {
        for (const f of fs.existsSync(OUT_DIR) ? fs.readdirSync(OUT_DIR) : []) if (f.endsWith('.json') && !expected.has(f)) { bad++; console.error(`UNEXPECTED: ${f}`); }
        console.log(bad ? `brightness profiles out of date (${bad})` : `brightness profiles up to date (${expected.size} files)`);
        process.exitCode = bad ? 1 : 0;
    }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main(process.argv.slice(2));
