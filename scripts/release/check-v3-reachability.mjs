#!/usr/bin/env node
// V3 major-star reachability & dual-major co-host symmetry gate (P7A-T002).
// Usage:
//   node scripts/release/check-v3-reachability.mjs --check
//   node scripts/release/check-v3-reachability.mjs --strict
//   node scripts/release/check-v3-reachability.mjs --check --json
//   node scripts/release/check-v3-reachability.mjs --check --release <path>
//
// Pure read-only verification gate. Zero imports from or into aiReleasePolicy.js.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { convertB3 } from '../../backend/src/calendar/b3Calendar.js';
import { PALACE_FUNCTION_ORDER } from '../../backend/src/engine/palaceCatalog.js';
import { getStarById } from '../../backend/src/engine/starCatalog.js';
import { P3_FORMATION_UNIT_IDS, unitIdOf } from '../../backend/src/knowledge/v3Release/v3Content.js';
import { normalizedChartCastOf } from '../../backend/src/routes/contextualRoutes.js';

const SCRIPT_DIR = path.dirname(fileURLToPath(import.meta.url));
export const REPO_ROOT = path.resolve(SCRIPT_DIR, '..', '..');
export const DEFAULT_RELEASE_PATH = path.join(
    REPO_ROOT,
    'backend',
    'src',
    'knowledge',
    'v3Release',
    'v3-release.v1.json'
);
export const DEFAULT_WITNESS_CORPUS_PATH = path.join(
    REPO_ROOT,
    'backend',
    'test',
    'stratifiedWitnessCorpus.test.mjs'
);

export const EXPECTED_LAYOUT_COUNT = 144;
export const EXPECTED_DUAL_MAJOR_PAIR_COUNT = 24;
export const MAX_DEAD_MAJOR_ALLOWLIST = 2;
export const MAX_RULE_E_CONTESTED_HELD_MAJOR_UNITS = 4;

// Shrink-only allowlist of released major-star units with 0 APPLIES hits on the live corpus.
// Never add new unitIds or exceed MAX_DEAD_MAJOR_ALLOWLIST (2 -> 0).
export const DEAD_MAJOR_UNIT_ALLOWLIST = Object.freeze([
    'M3:menh:thai_duong:02a',
    'M3:menh:that_sat:02'
]);

// Shrink-only list of released OD-PP-1 r2 Phá Quân × Mệnh units whose positive conditions
// always collide with an opposing same-chapter J2 LIVE_PEER contradicts verse (Rule E CONTESTED).
// v3Runtime.js holds CONTESTED results in identified.undetermined pending a typed disclosure contract.
// Each unit must empirically record > 0 live undetermined hits on COMPUTED charts or it fails closed as dead.
export const RULE_E_CONTESTED_HELD_MAJOR_UNITS = Object.freeze([
    'P2M3:pha_quan:menh:25',
    'P2M3:pha_quan:menh:26',
    'P2M3:pha_quan:menh:27',
    'P2M3:pha_quan:menh:28'
]);

const FORMATION_UNIT_SET = new Set(P3_FORMATION_UNIT_IDS);
const FALLBACK_DAYS = Object.freeze([2, 8, 14, 20, 26, 28]);
const FALLBACK_YEARS = Object.freeze([1984, 1985, 1986, 1987, 1988, 1989, 1990, 1991, 1992, 1993, 1994, 1995]);

// Compact deterministic set of real COMPUTED birth inputs [year, month, day, hour, gender]
// stratified across the 10-stem cycle (1984..1995), 12 months, 12 hour branches, and both genders.
// Verified live via convertB3 + normalizedChartCastOf on every run; zero unitId hardcoding.
export const STRATIFIED_COVERAGE_SEEDS = Object.freeze([
    [1984, 1, 2, 22, -1], [1985, 1, 2, 8, -1], [1985, 1, 2, 14, 1], [1986, 1, 2, 14, 1],
    [1987, 1, 2, 14, -1], [1988, 1, 2, 2, -1], [1988, 1, 2, 6, -1], [1988, 1, 2, 10, -1],
    [1989, 1, 2, 0, -1], [1989, 1, 2, 2, 1], [1989, 1, 2, 14, 1], [1989, 1, 2, 22, 1],
    [1990, 1, 2, 2, -1], [1990, 1, 2, 20, 1], [1991, 1, 2, 8, -1], [1991, 1, 2, 16, -1],
    [1993, 1, 2, 4, -1], [1993, 1, 2, 10, -1], [1993, 1, 2, 14, -1], [1994, 1, 2, 12, 1],
    [1994, 1, 2, 22, -1], [1995, 1, 2, 0, -1], [1995, 1, 2, 12, -1], [1995, 1, 2, 18, -1],
    [1995, 1, 2, 20, -1], [1984, 2, 2, 4, -1], [1985, 2, 2, 6, -1], [1985, 2, 2, 12, -1],
    [1986, 2, 2, 0, -1], [1986, 2, 2, 12, -1], [1986, 2, 2, 16, -1], [1987, 2, 2, 10, -1],
    [1987, 2, 2, 12, -1], [1987, 2, 2, 20, -1], [1988, 2, 2, 4, -1], [1988, 2, 2, 8, 1],
    [1988, 2, 2, 20, 1], [1989, 2, 2, 0, -1], [1989, 2, 2, 4, -1], [1991, 2, 2, 0, -1],
    [1992, 2, 2, 12, -1], [1993, 2, 2, 20, -1], [1993, 2, 2, 22, 1], [1994, 2, 2, 6, 1],
    [1995, 2, 2, 10, -1], [1986, 3, 2, 6, -1], [1986, 3, 2, 22, -1], [1989, 3, 2, 6, -1],
    [1989, 3, 2, 18, -1], [1990, 3, 2, 0, -1], [1990, 3, 2, 18, -1], [1990, 3, 2, 22, 1],
    [1992, 3, 2, 10, -1], [1993, 3, 2, 4, -1], [1993, 3, 2, 16, -1], [1993, 3, 2, 18, -1],
    [1993, 3, 2, 22, 1], [1995, 3, 2, 10, -1], [1984, 4, 2, 16, -1], [1984, 4, 2, 20, 1],
    [1986, 4, 2, 22, -1], [1988, 4, 2, 20, 1], [1990, 4, 2, 0, -1], [1995, 4, 2, 4, 1],
    [1995, 4, 2, 14, -1], [1987, 5, 2, 16, -1], [1990, 5, 2, 0, -1], [1990, 5, 2, 12, -1],
    [1992, 5, 2, 10, -1], [1995, 5, 2, 22, -1], [1984, 6, 2, 6, -1], [1995, 6, 2, 0, -1],
    [1987, 7, 2, 2, 1], [1989, 8, 2, 20, -1], [1990, 8, 2, 0, -1], [1984, 9, 2, 4, -1],
    [1985, 9, 2, 12, -1], [1992, 9, 2, 22, -1], [1993, 10, 2, 20, -1], [1984, 3, 8, 0, -1],
    [1986, 4, 8, 2, -1], [1991, 8, 8, 12, -1], [1994, 10, 8, 16, -1], [1990, 2, 14, 6, -1],
    [1995, 4, 20, 12, -1], [1992, 10, 20, 20, -1], [1981, 7, 11, 12, 1], [1985, 8, 13, 4, 1]
].map(Object.freeze));

function inputKey(input) {
    return `${input.year}-${input.month}-${input.day}-${input.hour}-${input.gender}`;
}

function round1(value) {
    return Number(value.toFixed(1));
}

function toHitMap(hitCounts) {
    if (hitCounts instanceof Map) return hitCounts;
    if (hitCounts && typeof hitCounts === 'object') {
        return new Map(Object.entries(hitCounts));
    }
    throw new Error('Invalid hitCounts: expected Map or plain object');
}

/**
 * Read-only extraction of STRATIFIED_WITNESSES inputs from backend/test/stratifiedWitnessCorpus.test.mjs
 * without importing the file (importing would register and execute node:test suites on stdout).
 */
export function loadStratifiedWitnessInputs(witnessFilePath = DEFAULT_WITNESS_CORPUS_PATH) {
    const source = fs.readFileSync(witnessFilePath, 'utf8');
    const startMarker = 'export const STRATIFIED_WITNESSES = deepFreeze([';
    const startIdx = source.indexOf(startMarker);
    if (startIdx === -1) {
        throw new Error(`Could not locate STRATIFIED_WITNESSES in ${witnessFilePath}`);
    }
    const endMarker = '\n]);';
    const endIdx = source.indexOf(endMarker, startIdx);
    if (endIdx === -1) {
        throw new Error(`Could not locate end of STRATIFIED_WITNESSES in ${witnessFilePath}`);
    }
    const block = source.slice(startIdx, endIdx + endMarker.length);
    const inputPattern = /id:\s*'([^']+)'[\s\S]*?input:\s*\{\s*year:\s*(\d+),\s*month:\s*(\d+),\s*day:\s*(\d+),\s*hour:\s*(\d+),\s*gender:\s*(-?\d+)\s*\}/g;
    const witnesses = [];
    for (const match of block.matchAll(inputPattern)) {
        witnesses.push(Object.freeze({
            id: match[1],
            year: Number(match[2]),
            month: Number(match[3]),
            day: Number(match[4]),
            hour: Number(match[5]),
            gender: Number(match[6])
        }));
    }
    if (witnesses.length === 0) {
        throw new Error(`Parsed 0 witness inputs from ${witnessFilePath}`);
    }
    return witnesses;
}

/**
 * Decodes all released major-star (chinh_tinh) units from a V3 release document.
 * Separates base star×palace units from P3 formation records anchored on a major star.
 */
export function extractReleasedMajorUnits(releaseDoc) {
    if (!Array.isArray(releaseDoc?.candidates)) {
        throw new Error('Invalid release document: missing candidates array');
    }
    const baseMajorUnits = [];
    const formationMajorUnits = [];

    for (const candidate of releaseDoc.candidates) {
        if (candidate?.publication !== 'released') continue;
        const unitId = unitIdOf(candidate.candidateId);
        const pc = candidate.publicContent;
        const starId = pc?.starId;
        const palace = pc?.palace;
        if (typeof starId !== 'string' || typeof palace !== 'string') continue;
        if (getStarById(starId)?.category !== 'chinh_tinh') continue;
        const cohostStarIds = Array.isArray(pc.cohostStarIds)
            ? [...new Set(pc.cohostStarIds.filter((s) => typeof s === 'string' && s.length > 0))].sort()
            : [];
        const entry = {
            unitId,
            candidateId: candidate.candidateId,
            starId,
            palace,
            cohostStarIds,
            isFormation: FORMATION_UNIT_SET.has(unitId)
        };
        if (entry.isFormation) {
            formationMajorUnits.push(entry);
        } else {
            baseMajorUnits.push(entry);
        }
    }

    baseMajorUnits.sort((a, b) => a.unitId.localeCompare(b.unitId));
    formationMajorUnits.sort((a, b) => a.unitId.localeCompare(b.unitId));

    return {
        baseMajorUnits,
        formationMajorUnits,
        allMajorUnits: [...baseMajorUnits, ...formationMajorUnits]
    };
}

/**
 * Pure shrink-only gate over dead major-star unit counts.
 * - Fails closed in both check and strict modes if any non-allowlisted unit has 0 hits.
 * - Fails closed in both check and strict modes if allowlist exceeds maxAllowlistSize or contains duplicates.
 * - Reports stale allowlist entries (units that became reachable or are absent from hitCounts);
 *   fails closed in strict mode when any allowlist entry is stale.
 */
export function evaluateDeadUnitGate({
    hitCounts,
    allowlist = DEAD_MAJOR_UNIT_ALLOWLIST,
    maxAllowlistSize = MAX_DEAD_MAJOR_ALLOWLIST,
    contestedHeldList = [],
    maxContestedHeldSize = MAX_RULE_E_CONTESTED_HELD_MAJOR_UNITS,
    undeterminedHitCounts = null,
    strict = false
} = {}) {
    const hits = toHitMap(hitCounts);
    const undeterminedHits = undeterminedHitCounts ? toHitMap(undeterminedHitCounts) : new Map();
    if (!Array.isArray(allowlist)) {
        throw new Error('Invalid allowlist: expected array');
    }
    if (!Array.isArray(contestedHeldList)) {
        throw new Error('Invalid contestedHeldList: expected array');
    }

    const allowlistList = [...allowlist];
    const allowlistSet = new Set();
    const duplicateAllowlistEntries = [];
    for (const unitId of allowlistList) {
        if (allowlistSet.has(unitId)) duplicateAllowlistEntries.push(unitId);
        allowlistSet.add(unitId);
    }

    const contestedList = [...contestedHeldList];
    const contestedSet = new Set();
    const duplicateContestedEntries = [];
    const allowlistContestedOverlap = [];
    for (const unitId of contestedList) {
        if (contestedSet.has(unitId)) duplicateContestedEntries.push(unitId);
        if (allowlistSet.has(unitId)) allowlistContestedOverlap.push(unitId);
        contestedSet.add(unitId);
    }

    const allowlistOverflow = allowlistList.length > maxAllowlistSize;
    const contestedHeldOverflow = contestedList.length > maxContestedHeldSize;
    const deadNonAllowlisted = [];
    const deadAllowlisted = [];
    const contestedHeldVerified = [];

    for (const [unitId, rawCount] of hits.entries()) {
        const count = Number(rawCount);
        if (count === 0) {
            if (allowlistSet.has(unitId)) {
                deadAllowlisted.push(unitId);
            } else if (contestedSet.has(unitId) && Number(undeterminedHits.get(unitId) ?? 0) > 0) {
                contestedHeldVerified.push(unitId);
            } else {
                deadNonAllowlisted.push(unitId);
            }
        }
    }

    const staleAllowlist = [];
    const absentAllowlist = [];
    for (const unitId of allowlistSet) {
        if (!hits.has(unitId)) {
            absentAllowlist.push(unitId);
            continue;
        }
        if (Number(hits.get(unitId)) > 0) {
            staleAllowlist.push(unitId);
        }
    }

    const staleContestedHeld = [];
    const absentContestedHeld = [];
    for (const unitId of contestedSet) {
        if (!hits.has(unitId)) {
            absentContestedHeld.push(unitId);
            continue;
        }
        if (Number(hits.get(unitId)) > 0) {
            staleContestedHeld.push(unitId);
        }
    }

    deadNonAllowlisted.sort();
    deadAllowlisted.sort();
    contestedHeldVerified.sort();
    staleAllowlist.sort();
    absentAllowlist.sort();
    duplicateAllowlistEntries.sort();
    staleContestedHeld.sort();
    absentContestedHeld.sort();
    duplicateContestedEntries.sort();
    allowlistContestedOverlap.sort();

    const violations = [];
    if (allowlistOverflow) {
        violations.push(`ALLOWLIST_EXPANDED:${allowlistList.length}>${maxAllowlistSize}`);
    }
    if (duplicateAllowlistEntries.length > 0) {
        violations.push(`ALLOWLIST_DUPLICATES:${duplicateAllowlistEntries.join(',')}`);
    }
    if (contestedHeldOverflow) {
        violations.push(`CONTESTED_HELD_EXPANDED:${contestedList.length}>${maxContestedHeldSize}`);
    }
    if (duplicateContestedEntries.length > 0) {
        violations.push(`CONTESTED_HELD_DUPLICATES:${duplicateContestedEntries.join(',')}`);
    }
    if (allowlistContestedOverlap.length > 0) {
        violations.push(`ALLOWLIST_CONTESTED_OVERLAP:${allowlistContestedOverlap.join(',')}`);
    }
    if (deadNonAllowlisted.length > 0) {
        violations.push(`DEAD_NON_ALLOWLISTED:${deadNonAllowlisted.length}`);
    }
    if (strict && staleAllowlist.length > 0) {
        violations.push(`STALE_ALLOWLIST_REACHABLE:${staleAllowlist.join(',')}`);
    }
    if (strict && absentAllowlist.length > 0) {
        violations.push(`STALE_ALLOWLIST_ABSENT:${absentAllowlist.join(',')}`);
    }
    if (strict && staleContestedHeld.length > 0) {
        violations.push(`STALE_CONTESTED_HELD_REACHABLE:${staleContestedHeld.join(',')}`);
    }
    if (strict && absentContestedHeld.length > 0) {
        violations.push(`STALE_CONTESTED_HELD_ABSENT:${absentContestedHeld.join(',')}`);
    }

    const ok = violations.length === 0;
    return {
        ok,
        exitCode: ok ? 0 : 1,
        strict: Boolean(strict),
        maxAllowlistSize,
        allowlistSize: allowlistList.length,
        allowlistOverflow,
        duplicateAllowlistEntries,
        maxContestedHeldSize,
        contestedHeldSize: contestedList.length,
        contestedHeldOverflow,
        duplicateContestedEntries,
        allowlistContestedOverlap,
        deadNonAllowlisted,
        deadAllowlisted,
        contestedHeldVerified,
        staleAllowlist,
        absentAllowlist,
        staleContestedHeld,
        absentContestedHeld,
        violations
    };
}

/**
 * Classifies canonical dual-major star pairs into symmetric / asymmetric / unreleased
 * based on released non-formation major units declaring each other in cohostStarIds.
 */
export function classifyCoHostSymmetry({
    canonicalPairs,
    releasedMajors,
    hitCounts = null
} = {}) {
    if (!Array.isArray(canonicalPairs)) {
        throw new Error('Invalid canonicalPairs: expected array');
    }
    if (!Array.isArray(releasedMajors)) {
        throw new Error('Invalid releasedMajors: expected array');
    }
    const hits = hitCounts ? toHitMap(hitCounts) : null;
    const baseUnits = releasedMajors.filter((u) => !u.isFormation);

    const normalizedPairs = canonicalPairs.map((entry) => {
        if (typeof entry === 'string') {
            const parts = entry.split('+').map((s) => s.trim()).filter(Boolean).sort();
            if (parts.length !== 2) throw new Error(`Invalid dual-major pair key: ${entry}`);
            return parts;
        }
        if (Array.isArray(entry) && entry.length === 2) {
            return [...entry].sort();
        }
        throw new Error(`Invalid dual-major pair entry: ${String(entry)}`);
    });

    const uniqueKeys = new Set();
    const pairs = [];
    const counts = { symmetric: 0, asymmetric: 0, unreleased: 0 };

    for (const [starA, starB] of normalizedPairs) {
        const pairKey = `${starA}+${starB}`;
        if (uniqueKeys.has(pairKey)) continue;
        uniqueKeys.add(pairKey);

        const unitsA = baseUnits.filter((u) => u.starId === starA && Array.isArray(u.cohostStarIds) && u.cohostStarIds.includes(starB));
        const unitsB = baseUnits.filter((u) => u.starId === starB && Array.isArray(u.cohostStarIds) && u.cohostStarIds.includes(starA));
        const releasedA = unitsA.length;
        const releasedB = unitsB.length;
        const hitA = hits ? unitsA.reduce((sum, u) => sum + Number(hits.get(u.unitId) ?? 0), 0) : 0;
        const hitB = hits ? unitsB.reduce((sum, u) => sum + Number(hits.get(u.unitId) ?? 0), 0) : 0;

        let status = 'unreleased';
        if (releasedA > 0 && releasedB > 0) status = 'symmetric';
        else if (releasedA > 0 || releasedB > 0) status = 'asymmetric';

        counts[status] += 1;
        pairs.push({
            pairKey,
            starA,
            starB,
            status,
            releasedA,
            releasedB,
            hitA,
            hitB
        });
    }

    pairs.sort((a, b) => a.pairKey.localeCompare(b.pairKey));

    return {
        totalPairs: pairs.length,
        counts,
        pairs
    };
}

function layoutSignatureOf(cast) {
    const menhPalace = cast.chart.palaces.find((p) => p.functionId === 'menh');
    const tuviLoc = cast.chart.byStarId?.tu_vi?.[0];
    if (!menhPalace || !tuviLoc) return null;
    const menhBranch = menhPalace.id - 1;
    const tuviBranch = tuviLoc.palaceId - 1;
    return { menhBranch, tuviBranch, key: `${menhBranch}:${tuviBranch}` };
}

function recordDualPairsFromCast(cast, dualPairSet) {
    for (const palace of cast.chart.palaces) {
        const majors = palace.stars.filter((s) => s.category === 'chinh_tinh').map((s) => s.starId).sort();
        if (majors.length === 2) {
            dualPairSet.add(`${majors[0]}+${majors[1]}`);
        }
    }
}

/**
 * Deterministically collects real COMPUTED charts covering all 144 unique
 * (menhBranch 0..11, tuviBranch 0..11) layouts, stratified across (yearStem, gender, hourBranch),
 * incorporating COMPUTED entries from STRATIFIED_WITNESSES first.
 */
export function collectStratifiedLayouts({
    witnessInputs = [],
    targetLayouts = EXPECTED_LAYOUT_COUNT
} = {}) {
    const layouts = new Map();
    const dualPairSet = new Set();
    const usedStems = new Set();
    const usedHours = new Set();
    const usedGenders = new Set();
    const witnessInputsUsed = [];
    const seenInputKeys = new Set();

    const tryAdd = (input, source, preConv = null) => {
        const ik = inputKey(input);
        if (seenInputKeys.has(ik)) return false;
        const conv = preConv ?? convertB3({ year: input.year, month: input.month, day: input.day });
        if (!conv.ok || conv.calendar.certainty !== 'COMPUTED') return false;
        const cast = normalizedChartCastOf({
            name: '',
            year: input.year,
            month: input.month,
            day: input.day,
            hour: input.hour,
            gender: input.gender
        });
        if (!cast?.chart?.ok) return false;
        const sig = layoutSignatureOf(cast);
        if (!sig || layouts.has(sig.key)) return false;

        seenInputKeys.add(ik);
        layouts.set(sig.key, {
            key: sig.key,
            menhBranch: sig.menhBranch,
            tuviBranch: sig.tuviBranch,
            input: {
                year: input.year,
                month: input.month,
                day: input.day,
                hour: input.hour,
                gender: input.gender
            },
            yearStem: conv.lunar.canIndex,
            source,
            cast
        });
        usedStems.add(conv.lunar.canIndex);
        usedHours.add(input.hour);
        usedGenders.add(input.gender);
        recordDualPairsFromCast(cast, dualPairSet);
        if (source === 'stratified_witness') witnessInputsUsed.push(input.id ?? ik);
        return true;
    };

    let witnessesTotal = 0;
    let witnessesComputed = 0;
    for (const witness of witnessInputs) {
        witnessesTotal += 1;
        const conv = convertB3({ year: witness.year, month: witness.month, day: witness.day });
        if (!conv.ok || conv.calendar.certainty !== 'COMPUTED') continue;
        witnessesComputed += 1;
        tryAdd(witness, 'stratified_witness', conv);
    }

    let seq = 0;
    for (let month = 1; month <= 12 && layouts.size < targetLayouts; month += 1) {
        for (let year = 1984; year <= 1995 && layouts.size < targetLayouts; year += 1) {
            for (const day of [2, 8, 14, 20, 26]) {
                if (layouts.size >= targetLayouts) break;
                const conv = convertB3({ year, month, day });
                if (!conv.ok || conv.calendar.certainty !== 'COMPUTED') continue;
                for (let h = 0; h < 12 && layouts.size < targetLayouts; h += 1) {
                    const hour = ((year + month + h * 5) % 12) * 2;
                    const gender = (seq % 2 === 0) ? 1 : -1;
                    seq += 1;
                    tryAdd({ year, month, day, hour, gender }, 'stratified_grid', conv);
                }
            }
        }
    }

    return {
        layouts: [...layouts.values()],
        layoutCount: layouts.size,
        canonicalPairs: [...dualPairSet].sort(),
        stratification: {
            witnessesTotal,
            witnessesComputed,
            witnessesAddedAsUniqueLayouts: witnessInputsUsed.length,
            yearStemsCovered: usedStems.size,
            hoursCovered: usedHours.size,
            gendersCovered: usedGenders.size
        }
    };
}

function emptyPalaceBucket(palaceId) {
    return {
        palaceId,
        occupied: 0,
        released: 0,
        no_applicable: 0,
        not_evaluable: 0,
        none_released: 0,
        releasedPct: 0,
        noApplicablePct: 0,
        notEvaluablePct: 0
    };
}

function rebuildUnhitCellMap(allMajorUnits, hitCounts, excludeAllowlistSet = null) {
    const map = new Map();
    for (const unit of allMajorUnits) {
        if (hitCounts.get(unit.unitId) > 0) continue;
        if (excludeAllowlistSet && excludeAllowlistSet.has(unit.unitId)) continue;
        const cellKey = `${unit.starId}|${unit.palace}`;
        map.set(cellKey, (map.get(cellKey) ?? 0) + 1);
    }
    return map;
}

export async function runReachabilityCheck({
    releasePath = DEFAULT_RELEASE_PATH,
    witnessFilePath = DEFAULT_WITNESS_CORPUS_PATH,
    strict = false,
    runtime = null,
    allowlist = DEAD_MAJOR_UNIT_ALLOWLIST,
    maxAllowlistSize = MAX_DEAD_MAJOR_ALLOWLIST,
    contestedHeldList = RULE_E_CONTESTED_HELD_MAJOR_UNITS,
    maxContestedHeldSize = MAX_RULE_E_CONTESTED_HELD_MAJOR_UNITS,
    enableFallbackSweep = true
} = {}) {
    const startedAt = performance.now();
    const releaseDoc = JSON.parse(fs.readFileSync(releasePath, 'utf8'));
    const { baseMajorUnits, formationMajorUnits, allMajorUnits } = extractReleasedMajorUnits(releaseDoc);
    const releaseCellSet = new Set(allMajorUnits.map((u) => `${u.starId}|${u.palace}`));

    let activeRuntime = runtime;
    let importMs = 0;
    if (!activeRuntime) {
        const importStart = performance.now();
        ({ defaultV3Release: activeRuntime } = await import('../../backend/src/knowledge/v3Release/v3Runtime.js'));
        importMs = Math.round(performance.now() - importStart);
    }

    const warmStart = performance.now();
    const warmed = activeRuntime.warm();
    const warmMs = Math.round(performance.now() - warmStart);

    const collectStart = performance.now();
    const witnessInputs = loadStratifiedWitnessInputs(witnessFilePath);
    const collected = collectStratifiedLayouts({
        witnessInputs,
        targetLayouts: EXPECTED_LAYOUT_COUNT
    });
    const collectMs = Math.round(performance.now() - collectStart);

    const hitCounts = new Map(allMajorUnits.map((u) => [u.unitId, 0]));
    const allUndeterminedHits = new Map(allMajorUnits.map((u) => [u.unitId, 0]));
    const palaceStats = Object.fromEntries(PALACE_FUNCTION_ORDER.map((id) => [id, emptyPalaceBucket(id)]));
    const undeterminedUnitCounts = new Map();

    const diagnostics = {
        totalEvaluations: 0,
        availability: {
            released: 0,
            no_applicable: 0,
            not_evaluable: 0,
            none_released: 0
        },
        released: {
            clean: 0,
            withUndetermined: 0
        },
        no_applicable: {
            noAuthorizedUnit: 0,
            allUnitsDidNotApplyOrExcluded: 0,
            soloPalace: 0,
            dualPalace: 0,
            note: 'interpretCastIdentified aggregates convention-free DOES_NOT_APPLY and EXCLUDED into no_applicable.'
        },
        not_evaluable: {
            undeterminedComplete: 0,
            responseBudgetExceeded: 0,
            evaluationFailed: 0,
            servedTraceDiscarded: 0,
            other: 0,
            undeterminedUnitHitCount: 0,
            topUndeterminedUnits: []
        }
    };

    const recordServedHits = (servedList) => {
        let newlyHit = false;
        for (const item of servedList) {
            if (!hitCounts.has(item.unitId)) continue;
            const prev = hitCounts.get(item.unitId);
            if (prev === 0) newlyHit = true;
            hitCounts.set(item.unitId, prev + 1);
        }
        return newlyHit;
    };

    const recordUndeterminedHits = (undeterminedList) => {
        let newlyHit = false;
        for (const item of undeterminedList) {
            if (!allUndeterminedHits.has(item.unitId)) continue;
            const prev = allUndeterminedHits.get(item.unitId);
            if (prev === 0) newlyHit = true;
            allUndeterminedHits.set(item.unitId, prev + 1);
        }
        return newlyHit;
    };

    // Pass 1: Evaluate every occupied major star across all 144 unique (menhBranch, tuviBranch) layouts.
    const evalStart = performance.now();
    for (const layout of collected.layouts) {
        const prepared = activeRuntime.prepareCast(layout.cast);
        for (const palace of layout.cast.chart.palaces) {
            const majorStars = palace.stars.filter((s) => s.category === 'chinh_tinh');
            const isDual = majorStars.length === 2;
            const bucket = palaceStats[palace.functionId];

            for (const star of majorStars) {
                const selection = { starId: star.starId, palaceId: palace.functionId };
                const cellKey = `${star.starId}|${palace.functionId}`;
                const identified = activeRuntime.interpretCastIdentified(layout.cast, 'COMPUTED', selection, prepared);
                const avail = identified.response.availability;

                diagnostics.totalEvaluations += 1;
                diagnostics.availability[avail] = (diagnostics.availability[avail] ?? 0) + 1;

                if (bucket) {
                    bucket.occupied += 1;
                    bucket[avail] = (bucket[avail] ?? 0) + 1;
                }

                if (avail === 'released') {
                    if (identified.response.undetermined) diagnostics.released.withUndetermined += 1;
                    else diagnostics.released.clean += 1;
                } else if (avail === 'no_applicable') {
                    if (!releaseCellSet.has(cellKey)) diagnostics.no_applicable.noAuthorizedUnit += 1;
                    else diagnostics.no_applicable.allUnitsDidNotApplyOrExcluded += 1;
                    if (isDual) diagnostics.no_applicable.dualPalace += 1;
                    else diagnostics.no_applicable.soloPalace += 1;
                } else if (avail === 'not_evaluable') {
                    if (identified.traceStatus === 'RESPONSE_BUDGET_EXCEEDED') {
                        diagnostics.not_evaluable.responseBudgetExceeded += 1;
                    } else if (identified.traceStatus === 'EVALUATION_FAILED') {
                        diagnostics.not_evaluable.evaluationFailed += 1;
                    } else if (identified.traceStatus === 'SERVED_TRACE_DISCARDED') {
                        diagnostics.not_evaluable.servedTraceDiscarded += 1;
                    } else if (identified.undetermined.length > 0) {
                        diagnostics.not_evaluable.undeterminedComplete += 1;
                    } else {
                        diagnostics.not_evaluable.other += 1;
                    }
                    diagnostics.not_evaluable.undeterminedUnitHitCount += identified.undetermined.length;
                    for (const ud of identified.undetermined) {
                        undeterminedUnitCounts.set(ud.unitId, (undeterminedUnitCounts.get(ud.unitId) ?? 0) + 1);
                    }
                }

                recordServedHits(identified.served);
                recordUndeterminedHits(identified.undetermined);
            }

            // SEC-03 VCD Mệnh parity with v3ChartReadings.js: probe authorized VCD-Mệnh formation anchor stars
            // when Mệnh has no chinh_tinh, recording formation hits without altering occupied-major palace stats.
            if (
                palace.functionId === 'menh'
                && majorStars.length === 0
                && typeof activeRuntime.authorizedVcdFlankingMenhStars === 'function'
            ) {
                for (const anchorStarId of activeRuntime.authorizedVcdFlankingMenhStars()) {
                    const identified = activeRuntime.interpretCastIdentified(
                        layout.cast,
                        'COMPUTED',
                        { starId: anchorStarId, palaceId: 'menh' },
                        prepared
                    );
                    recordServedHits(identified.served);
                    recordUndeterminedHits(identified.undetermined);
                }
            }
        }
    }

    for (const bucket of Object.values(palaceStats)) {
        if (bucket.occupied > 0) {
            bucket.releasedPct = round1((bucket.released / bucket.occupied) * 100);
            bucket.noApplicablePct = round1((bucket.no_applicable / bucket.occupied) * 100);
            bucket.notEvaluablePct = round1((bucket.not_evaluable / bucket.occupied) * 100);
        }
    }

    diagnostics.not_evaluable.topUndeterminedUnits = [...undeterminedUnitCounts.entries()]
        .sort((a, b) => (b[1] - a[1]) || a[0].localeCompare(b[0]))
        .slice(0, 10)
        .map(([unitId, count]) => ({ unitId, count }));

    // Pass 2: Evaluate matching cells in the compact stratified coverage seeds (including allowlisted cells
    // so any allowlisted unit that becomes reachable is detected immediately).
    const seenSeedKeys = new Set(collected.layouts.map((l) => inputKey(l.input)));
    let unhitCells = rebuildUnhitCellMap(allMajorUnits, hitCounts);
    let extraChartsEvaluated = 0;
    let extraSelectionsEvaluated = 0;

    const evalTargetedChart = (input) => {
        const ik = inputKey(input);
        if (seenSeedKeys.has(ik)) return;
        const conv = convertB3({ year: input.year, month: input.month, day: input.day });
        if (!conv.ok || conv.calendar.certainty !== 'COMPUTED') return;
        const cast = normalizedChartCastOf({
            name: '',
            year: input.year,
            month: input.month,
            day: input.day,
            hour: input.hour,
            gender: input.gender
        });
        if (!cast?.chart?.ok) return;

        const matchingSelections = [];
        for (const palace of cast.chart.palaces) {
            let hasChinhTinh = false;
            for (const star of palace.stars) {
                if (star.category !== 'chinh_tinh') continue;
                hasChinhTinh = true;
                const cellKey = `${star.starId}|${palace.functionId}`;
                if (unhitCells.has(cellKey)) {
                    matchingSelections.push({ starId: star.starId, palaceId: palace.functionId });
                }
            }
            if (
                palace.functionId === 'menh'
                && !hasChinhTinh
                && typeof activeRuntime.authorizedVcdFlankingMenhStars === 'function'
            ) {
                for (const anchorStarId of activeRuntime.authorizedVcdFlankingMenhStars()) {
                    const cellKey = `${anchorStarId}|menh`;
                    if (unhitCells.has(cellKey)) {
                        matchingSelections.push({ starId: anchorStarId, palaceId: 'menh' });
                    }
                }
            }
        }
        if (matchingSelections.length === 0) return;

        seenSeedKeys.add(ik);
        extraChartsEvaluated += 1;
        const prepared = activeRuntime.prepareCast(cast);
        let foundNew = false;
        for (const selection of matchingSelections) {
            extraSelectionsEvaluated += 1;
            const identified = activeRuntime.interpretCastIdentified(cast, 'COMPUTED', selection, prepared);
            if (recordServedHits(identified.served)) foundNew = true;
            if (recordUndeterminedHits(identified.undetermined)) foundNew = true;
        }
        return foundNew;
    };

    for (const [year, month, day, hour, gender] of STRATIFIED_COVERAGE_SEEDS) {
        if (unhitCells.size === 0) break;
        if (evalTargetedChart({ year, month, day, hour, gender })) {
            unhitCells = rebuildUnhitCellMap(allMajorUnits, hitCounts);
        }
    }

    // Pass 3 (safety fallback): Only executes if a non-allowlisted released major unit is STILL unhit
    // after Pass 1 + Pass 2 (e.g. when a future PR adds a new rare major unit).
    const allowlistSet = new Set(allowlist);
    const contestedSet = new Set(contestedHeldList);
    const rebuildNonAllowUnhit = () => {
        const map = new Map();
        for (const unit of allMajorUnits) {
            if (hitCounts.get(unit.unitId) > 0) continue;
            if (allowlistSet.has(unit.unitId)) continue;
            if (contestedSet.has(unit.unitId) && (allUndeterminedHits.get(unit.unitId) ?? 0) > 0) continue;
            const cellKey = `${unit.starId}|${unit.palace}`;
            map.set(cellKey, (map.get(cellKey) ?? 0) + 1);
        }
        return map;
    };
    let fallbackChartsEvaluated = 0;
    let fallbackSelectionsEvaluated = 0;
    if (enableFallbackSweep) {
        let nonAllowUnhitCells = rebuildNonAllowUnhit();
        if (nonAllowUnhitCells.size > 0) {
            unhitCells = nonAllowUnhitCells;
            const beforeCharts = extraChartsEvaluated;
            const beforeSelections = extraSelectionsEvaluated;
            for (let di = 0; di < FALLBACK_DAYS.length && nonAllowUnhitCells.size > 0; di += 1) {
                const day = FALLBACK_DAYS[di];
                for (let month = 1; month <= 12 && nonAllowUnhitCells.size > 0; month += 1) {
                    for (const year of FALLBACK_YEARS) {
                        if (nonAllowUnhitCells.size === 0) break;
                        const conv = convertB3({ year, month, day });
                        if (!conv.ok || conv.calendar.certainty !== 'COMPUTED') continue;
                        for (let hour = 0; hour < 24 && nonAllowUnhitCells.size > 0; hour += 2) {
                            for (const gender of [-1, 1]) {
                                if (nonAllowUnhitCells.size === 0) break;
                                if (evalTargetedChart({ year, month, day, hour, gender })) {
                                    nonAllowUnhitCells = rebuildNonAllowUnhit();
                                    unhitCells = nonAllowUnhitCells;
                                }
                            }
                        }
                    }
                }
            }
            fallbackChartsEvaluated = extraChartsEvaluated - beforeCharts;
            fallbackSelectionsEvaluated = extraSelectionsEvaluated - beforeSelections;
        }
    }

    const evalMs = Math.round(performance.now() - evalStart);
    const deadUnitGate = evaluateDeadUnitGate({
        hitCounts,
        allowlist,
        maxAllowlistSize,
        contestedHeldList,
        maxContestedHeldSize,
        undeterminedHitCounts: allUndeterminedHits,
        strict
    });
    const dualMajorSymmetry = classifyCoHostSymmetry({
        canonicalPairs: collected.canonicalPairs,
        releasedMajors: baseMajorUnits,
        hitCounts
    });

    const layoutOk = collected.layoutCount === EXPECTED_LAYOUT_COUNT;
    const dualPairOk = dualMajorSymmetry.totalPairs === EXPECTED_DUAL_MAJOR_PAIR_COUNT;
    const ok = warmed && layoutOk && dualPairOk && deadUnitGate.ok;
    const elapsedMs = Math.round(performance.now() - startedAt);

    return {
        ok,
        exitCode: ok ? 0 : 1,
        mode: strict ? 'strict' : 'check',
        warmed,
        timing: {
            importMs,
            warmMs,
            collectMs,
            evalMs,
            elapsedMs
        },
        layoutCoverage: {
            covered: collected.layoutCount,
            expected: EXPECTED_LAYOUT_COUNT,
            ok: layoutOk,
            sampleSize: {
                layoutCharts: collected.layoutCount,
                targetedSeedCharts: extraChartsEvaluated - fallbackChartsEvaluated,
                fallbackCharts: fallbackChartsEvaluated,
                totalChartsEvaluated: collected.layoutCount + extraChartsEvaluated,
                layoutSelectionsEvaluated: diagnostics.totalEvaluations,
                targetedSelectionsEvaluated: extraSelectionsEvaluated - fallbackSelectionsEvaluated,
                fallbackSelectionsEvaluated
            },
            stratification: collected.stratification
        },
        units: {
            baseMajorTotal: baseMajorUnits.length,
            formationMajorTotal: formationMajorUnits.length,
            totalTracked: allMajorUnits.length,
            reachable: allMajorUnits.filter((u) => (hitCounts.get(u.unitId) ?? 0) > 0).length,
            deadTotal: allMajorUnits.filter((u) => (hitCounts.get(u.unitId) ?? 0) === 0).length,
            deadNonAllowlisted: deadUnitGate.deadNonAllowlisted,
            deadAllowlisted: deadUnitGate.deadAllowlisted
        },
        deadUnitGate,
        palaceStats: PALACE_FUNCTION_ORDER.map((id) => palaceStats[id]),
        dualMajorSymmetry: {
            ...dualMajorSymmetry,
            expectedPairs: EXPECTED_DUAL_MAJOR_PAIR_COUNT,
            ok: dualPairOk
        },
        diagnostics
    };
}

export function formatReport(result) {
    const lines = [];
    lines.push(
        `V3 reachability (${result.mode}): ${result.ok ? 'PASS' : 'FAIL'} ` +
        `— layouts=${result.layoutCoverage.covered}/${result.layoutCoverage.expected}, ` +
        `samples=${result.layoutCoverage.sampleSize.totalChartsEvaluated} charts ` +
        `(144-layout=${result.layoutCoverage.sampleSize.layoutCharts}, seed=${result.layoutCoverage.sampleSize.targetedSeedCharts}, fallback=${result.layoutCoverage.sampleSize.fallbackCharts}), ` +
        `units=${result.units.reachable}/${result.units.totalTracked} reachable ` +
        `(base=${result.units.baseMajorTotal}, formation=${result.units.formationMajorTotal}), ` +
        `elapsed=${result.timing.elapsedMs}ms (import=${result.timing.importMs}ms, warm=${result.timing.warmMs}ms, collect=${result.timing.collectMs}ms, eval=${result.timing.evalMs}ms)`
    );

    const d = result.diagnostics;
    lines.push(
        `144-layout evaluations=${d.totalEvaluations}: ` +
        `released=${d.availability.released} (clean=${d.released.clean}, undetermined=${d.released.withUndetermined}), ` +
        `no_applicable=${d.availability.no_applicable} (no_auth=${d.no_applicable.noAuthorizedUnit}, does_not_apply_or_excluded=${d.no_applicable.allUnitsDidNotApplyOrExcluded}, solo=${d.no_applicable.soloPalace}, dual=${d.no_applicable.dualPalace}), ` +
        `not_evaluable=${d.availability.not_evaluable} (undetermined=${d.not_evaluable.undeterminedComplete}, budget=${d.not_evaluable.responseBudgetExceeded}, failed=${d.not_evaluable.evaluationFailed}, trace_discarded=${d.not_evaluable.servedTraceDiscarded}, unit_hits=${d.not_evaluable.undeterminedUnitHitCount})`
    );

    const sym = result.dualMajorSymmetry;
    lines.push(
        `Dual-major co-host symmetry: ${sym.totalPairs}/${sym.expectedPairs} pairs — ` +
        `symmetric=${sym.counts.symmetric}, asymmetric=${sym.counts.asymmetric}, unreleased=${sym.counts.unreleased}`
    );

    lines.push('Per-palace major-star applicability (144 layouts):');
    for (const p of result.palaceStats) {
        lines.push(
            `  - ${p.palaceId.padEnd(10)} occupied=${String(p.occupied).padStart(3)} ` +
            `released=${String(p.released).padStart(3)} (${p.releasedPct.toFixed(1)}%) ` +
            `no_applicable=${String(p.no_applicable).padStart(3)} (${p.noApplicablePct.toFixed(1)}%) ` +
            `not_evaluable=${String(p.not_evaluable).padStart(3)} (${p.notEvaluablePct.toFixed(1)}%)`
        );
    }

    const gate = result.deadUnitGate;
    lines.push(
        `Dead major units: ${gate.deadAllowlisted.length} allowlisted (max=${gate.maxAllowlistSize}), ` +
        `${gate.contestedHeldVerified.length} Rule-E CONTESTED-held (max=${gate.maxContestedHeldSize}), ` +
        `${gate.deadNonAllowlisted.length} non-allowlisted`
    );
    if (gate.deadAllowlisted.length > 0) {
        lines.push(`  Allowlisted dead: ${gate.deadAllowlisted.join(', ')}`);
    }
    if (gate.contestedHeldVerified.length > 0) {
        lines.push(`  Rule-E CONTESTED-held verified: ${gate.contestedHeldVerified.join(', ')}`);
    }
    if (gate.staleContestedHeld.length > 0) {
        lines.push(`  SHRINK PROMPT (reachable Rule-E CONTESTED-held): ${gate.staleContestedHeld.join(', ')}`);
    }
    if (gate.deadNonAllowlisted.length > 0) {
        lines.push(`  DEAD NON-ALLOWLISTED: ${gate.deadNonAllowlisted.join(', ')}`);
    }
    if (gate.staleAllowlist.length > 0) {
        lines.push(`  SHRINK PROMPT (reachable allowlisted): ${gate.staleAllowlist.join(', ')}`);
    }
    if (gate.absentAllowlist.length > 0) {
        lines.push(`  SHRINK PROMPT (absent allowlisted): ${gate.absentAllowlist.join(', ')}`);
    }
    if (gate.violations.length > 0) {
        lines.push(`Violations: ${gate.violations.join('; ')}`);
    }

    return `${lines.join('\n')}\n`;
}

export function parseArgs(argv) {
    const args = {
        mode: 'check',
        strict: false,
        json: false,
        releasePath: DEFAULT_RELEASE_PATH
    };

    for (let i = 0; i < argv.length; i += 1) {
        const arg = argv[i];
        if (arg === '--check') {
            args.mode = 'check';
            args.strict = false;
        } else if (arg === '--strict') {
            args.mode = 'strict';
            args.strict = true;
        } else if (arg === '--json') {
            args.json = true;
        } else if (arg === '--release') {
            const next = argv[i + 1];
            if (!next) throw new Error('Missing value for --release');
            args.releasePath = path.resolve(next);
            i += 1;
        } else {
            throw new Error(`Unknown argument: ${arg}`);
        }
    }

    return args;
}

export async function main(argv = process.argv.slice(2)) {
    const args = parseArgs(argv);
    const result = await runReachabilityCheck({
        releasePath: args.releasePath,
        strict: args.strict
    });

    if (args.json) {
        process.stdout.write(`${JSON.stringify(result, null, 2)}\n`);
    } else {
        process.stdout.write(formatReport(result));
    }

    return result.exitCode;
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
    try {
        process.exitCode = await main();
    } catch (error) {
        process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`);
        process.exitCode = 1;
    }
}
