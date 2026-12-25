// M5 formationsV3 chart fixtures. Engine casts use the same recipe as formationConsistency.test.mjs.
// Synthetic charts are structural witnesses only: they are never evidence of an achievable natal chart.
import { solarToLunar } from '../../src/engine/lunar.js';
import { calculateTuVi } from '../../src/engine/tuviRules.mjs';
import { hourBranchIndex } from '../../src/engine/hourBranch.js';
import { normalizeChart } from '../../src/engine/normalizeChart.js';
import { CUNG_CHUC, DIA_CHI } from '../../src/engine/constants.js';
import { resolveStar, listCatalogStars } from '../../src/engine/starCatalog.js';
import { fileURLToPath } from 'node:url';
import { mkdtempSync, mkdirSync, copyFileSync, readFileSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname, resolve } from 'node:path';
import { FORMATION_DEFINITIONS_V1 } from '../../src/knowledge/semantics/formationsV3/definitions.js';
import { prepareFormationChart } from '../../src/knowledge/semantics/formationsV3/chartFacts.js';
import { loadFormationSources } from '../../src/knowledge/semantics/formationsV3/sources.js';

export const ENGINE = Object.freeze({ kind: 'ENGINE_CAST' });
export const ALL_STAR_IDS = Object.freeze(listCatalogStars().map(star => star.starId));

export function engineChart(year, month, hour, gender, day = 15) {
    const lunar = solarToLunar(day, month, year);
    const tuviInfo = calculateTuVi(lunar.canIndex, lunar.chiIndex, lunar.lunarDay, lunar.lunarMonth,
        hourBranchIndex(hour), gender, lunar.isLeapMonth);
    return { tuviInfo, chart: normalizeChart({ tuviInfo, lunarInfo: lunar }) };
}

const wrap = n => ((n - 1) % 12 + 12) % 12 + 1;

// Function label CUNG_CHUC[i] sits at branch wrap(menh + i) (engine order: Quan Lộc = Mệnh + 4).
// stars: { [branchId]: { major:['Tử Vi (M)'], good:['Tả Phù'], bad:['Kình Dương'] } }
// omitFunctions: function indexes into CUNG_CHUC whose label is blanked (function palace unknown).
export function syntheticChart({ menh, stars = {}, tuan = [], triet = [], castStarIds, omitFunctions = [], labels = {}, ...unknownOptions }) {
    const unsupportedOption = Object.keys(unknownOptions)[0];
    if (unsupportedOption !== undefined) throw new TypeError(`Unsupported synthetic chart option: ${unsupportedOption}`);
    for (const [branch, spec] of Object.entries(stars)) {
        const unknownBucket = Object.keys(spec ?? {}).find((key) => key !== 'major' && key !== 'good' && key !== 'bad');
        if (unknownBucket !== undefined) throw new TypeError(`Unsupported synthetic star bucket at branch ${branch}: ${unknownBucket}`);
    }
    const boxes = {};
    for (let branch = 1; branch <= 12; branch++) {
        const index = ((branch - menh) % 12 + 12) % 12;
        const spec = stars[branch] || {};
        boxes[branch] = {
            cungName: omitFunctions.includes(index) ? '' : (labels[branch] ?? CUNG_CHUC[index]),
            chiName: DIA_CHI[branch],
            majorStars: [...(spec.major || [])],
            goodStars: [...(spec.good || [])],
            badStars: [...(spec.bad || [])],
            isTuan: tuan.includes(branch),
            isTriet: triet.includes(branch)
        };
    }
    const placed = Object.values(boxes).flatMap(b => [...b.majorStars, ...b.goodStars, ...b.badStars])
        .map(name => resolveStar(name).starId).filter(Boolean);
    const chart = normalizeChart({ tuviInfo: { boxes, menh } });
    return { chart, boxes, provenance: { kind: 'SYNTHETIC_PARTIAL', castStarIds: castStarIds ?? placed } };
}

// Independent oracle helpers: parse raw tuviInfo.boxes with plain string handling, never the evaluator.
export const bare = name => name.replace(/\s*\(.*\)$/, '');
export function rawStars(boxes, branch) {
    const box = boxes[branch];
    return [...box.majorStars, ...box.goodStars, ...box.badStars, ...(box.minorStars || [])].map(bare);
}
export function rawBranchOf(boxes, starName) {
    const hits = [];
    for (let b = 1; b <= 12; b++) if (rawStars(boxes, b).includes(starName)) hits.push(b);
    return hits;
}
export const rawMajors = (boxes, branch) => boxes[branch].majorStars.map(bare);
export const rawBranchOfFunction = (boxes, label) =>
    Object.keys(boxes).map(Number).find(b => boxes[b].cungName.split('/').map(s => s.trim()).includes(label));

// ---- prepared-chart and synthetic-definition helpers (fixtures only; nothing here approves anything) ----
export const ROOT = fileURLToPath(new URL('../../../', import.meta.url));
export const SOURCES = loadFormationSources(ROOT);

export function prepEngine(year, month, hour, gender, day = 15) {
    const built = engineChart(year, month, hour, gender, day);
    return { ...built, prepared: prepareFormationChart({ chart: built.chart, provenance: ENGINE }) };
}
export function prepSynthetic(spec) {
    const built = syntheticChart(spec);
    return { ...built, prepared: prepareFormationChart({ chart: built.chart, provenance: built.provenance }) };
}

// Tampered pinned files: copies exactly the files the loader reads into a temp root and lets the test edit them.
// The loader remains the only producer of trusted evidence, so forged evidence for a real definition cannot be built any other way.
export function makeRoot(edit = () => {}) {
    const dir = mkdtempSync(join(tmpdir(), 'fv3-root-'));
    const rels = ['docs/knowledge/combination-research.json', 'docs/knowledge/combination-passages.json',
        ...FORMATION_DEFINITIONS_V1.flatMap(d => d.source ? [d.source.spanFile, d.source.decisionFile] : [])];
    for (const rel of new Set(rels)) {
        mkdirSync(dirname(join(dir, rel)), { recursive: true });
        copyFileSync(resolve(ROOT, rel), join(dir, rel));
    }
    edit((rel, fn) => writeFileSync(join(dir, rel), fn(readFileSync(join(dir, rel), 'utf8'))));
    return { dir, sources: loadFormationSources(dir), cleanup: () => rmSync(dir, { recursive: true, force: true }) };
}

export const SYNTH = 'synthetic_test_fixture';
// Synthetic definition: condition/exclusion are plain trees; never source-bound, never part of the V1 data.
export function syntheticDefinition({ definitionId, condition, exclusion = null, anchors = ['menh'], qualifiers = [], readings, readingRelation = null }) {
    return Object.freeze({
        definitionId, formationId: `synthetic_${definitionId}`, name: `synthetic_${definitionId}`, usage: SYNTH, source: null, formulaRef: null,
        readings: readings ?? [{ readingId: 'R', origin: 'SYNTHETIC', evidenceRef: 'synthetic', condition, exclusion }],
        readingRelation, qualifiers, grades: [], anchors, unencodedClauses: []
    });
}
export const completeEvidence = ids => new Map(ids.map(id => [id, { state: 'COMPLETE' }]));
