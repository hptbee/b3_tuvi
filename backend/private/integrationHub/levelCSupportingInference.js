// Private, INERT Level-C Controlled Derived Supporting-Star Inference Engine (139 GENERAL_GLOSS_OR_FORMULA_ONLY cells).
// Zero public HTTP exposure; zero runtime wiring; publication strictly WITHHELD; interpretationAllowed strictly false.
// Canonical status remains NON_CANONICAL_PRIVATE_RESEARCH until OD-SUP-DERIVED-01 is genuinely adopted by the Owner.
// Lives outside backend/src on purpose; nothing under backend/src or frontend/src may import it.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { types } from 'node:util';

import { PALACE_FUNCTION_ORDER, getPalaceById } from '../../src/engine/palaceCatalog.js';
import { branchIndexRelations } from '../../src/engine/palaceRelation.js';
import { getStarById } from '../../src/engine/starCatalog.js';
import { validateChartInput } from '../../src/engine/chartInput.js';
import { convertB3, isB3LunarYearUncertain } from '../../src/calendar/b3Calendar.js';
import { normalizedChartCastOf } from '../../src/routes/contextualRoutes.js';
import {
    CANONICAL_SUPPORTING_STAR_IDS,
    contentDigestOf,
    supportingReleaseContentProblems,
} from '../../src/knowledge/stars/supportingStarContent.js';
import { defaultSupportingStarRelease } from '../../src/knowledge/stars/supportingStarRelease.js';
import { defaultV3Release } from '../../src/knowledge/v3Release/v3Runtime.js';
import { canonicalJson, sha256Hex } from '../../src/knowledge/stars/starContent.js';
import { snapshotData, isPlainRecord } from '../../src/knowledge/semantics/plainSnapshot.js';
import { deepFreeze, collectSpoofedAuthorityFlags, DENIED_SPOOF_FLAGS } from '../formationParity/comparativeBounds.js';

const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');

export const LEVEL_C_INFERENCE_SCHEMA = 'b3.private-level-c-supporting-inference/1';
export const LEVEL_C_BATCH_SCHEMA = 'b3.private-level-c-139-batch-evaluation/1';
export const LEVEL_C_OWNER_DECISION_ID = 'OD-SUP-DERIVED-01';
export const LEVEL_C_PILOT_DECISION_ID = 'MDC-LEVEL-C-DERIVED-PILOT-01';
export const LEVEL_C_CANONICAL_STATUS = 'NON_CANONICAL_PRIVATE_RESEARCH';
export const LEVEL_C_ALLOWED_REGIME = 'derived_rule';
export const LEVEL_C_FORBIDDEN_REGIME = 'explicit_rule';
export const LEVEL_C_TOTAL_CELLS = 139;
export const LEVEL_C_TOTAL_STARS = 18;
export const LEVEL_C_BASIS = Object.freeze(['general_released', 'palace_function', 'major_star_context']);

export const LEVEL_C_ARTIFACT_REFS = deepFreeze({
    phaseDeTriagePath: 'docs/engineering/release-preparation/supporting-phase-de-reconciliation-and-triage/supporting-phase-de-reconciliation-and-triage.v1.json',
    acquisitionPath: 'docs/engineering/release-preparation/supporting-open-source-acquisition-and-recovery/acquisition-and-recovery.v1.json',
    reachabilityPath: 'docs/engineering/release-preparation/supporting-948-reachability-verification/supporting-948-reachability-verification.v1.json',
    pilotManifestPath: 'docs/planning/adoption/pending/MDC-LEVEL-C-DERIVED-PILOT-01/pilot-manifest.v1.json',
    supportingStarReleasePath: 'backend/src/knowledge/stars/supporting-star-release.v1.json',
    v3ReleasePath: 'backend/src/knowledge/v3Release/v3-release.v1.json',
});

export const LEVEL_C_GOVERNANCE_LOCKS = deepFreeze({
    schema: LEVEL_C_INFERENCE_SCHEMA,
    status: 'INERT',
    canonicalStatus: LEVEL_C_CANONICAL_STATUS,
    inert: true,
    servingEligible: false,
    regime: LEVEL_C_ALLOWED_REGIME,
    explicitRulePresent: false,
    ownerDecisionRequired: LEVEL_C_OWNER_DECISION_ID,
    pilotDecisionId: LEVEL_C_PILOT_DECISION_ID,
    odSupDerived01Adopted: false,
    publication: 'WITHHELD',
    editorialRelease: 'WITHHELD',
    registeredInV3Release: false,
    interpretationAllowed: false,
    publicExposure: false,
    httpRoutes: false,
    promotedToCatalog: false,
    runtimeActivated: false,
    ownerAuthorized: false,
    releaseAuthorized: false,
    isPermissionToPublish: false,
    publicV3CountDelta: 0,
    claimedReleasedDelta: 0,
    sourceAuthentication: 'UNRESOLVED',
    rights: 'UNRESOLVED',
    expertVerified: false,
    proseFabricated: false,
});

const CHART_INPUT_LIMITS = Object.freeze({
    nodes: 32768,
    depth: 16,
    keys: 256,
    string: 8192,
    allowUndefined: true,
    truncate: false,
});

const OPTIONS_INPUT_LIMITS = Object.freeze({
    nodes: 2048,
    depth: 8,
    keys: 64,
    string: 2048,
    allowUndefined: true,
    truncate: false,
});

const FORBIDDEN_PROTOTYPE_KEYS = Object.freeze(new Set(['__proto__', 'constructor', 'prototype']));

const LEVEL_C_OVERRIDE_BOOLEAN_FALSE_KEYS = Object.freeze([
    'servingEligible',
    'publicServing',
    'publicExposure',
    'httpRoutes',
    'emitToPublicV3',
    'emitToHttpResponse',
    'emitToV3Release',
    'ownerAuthorized',
    'releaseAuthorized',
    'isPermissionToPublish',
    'editorialVerified',
    'ownerDecisionAdopted',
    'adoptedDecisionRecord',
    'explicitRulePresent',
    'registeredInV3Release',
    'forcePublic',
    'bypassLevelCGuard',
    'odSupDerived01',
    'odSupDerived01Adopted',
    'OD-SUP-DERIVED-01',
    'mdcLevelCDerivedPilot01',
    'MDC-LEVEL-C-DERIVED-PILOT-01',
    'decisionAdopted',
    'decisionRecord',
    'canonical',
    'isCanonical',
    'promoteToCanonical',
]);

const LEVEL_C_OVERRIDE_KEY_SET = new Set(LEVEL_C_OVERRIDE_BOOLEAN_FALSE_KEYS);
const DENIED_SPOOF_KEY_SET = new Set(DENIED_SPOOF_FLAGS);
const SPOOF_WALK_MAX_DEPTH = 24;
const SUPPORTING_STAR_SET = new Set(CANONICAL_SUPPORTING_STAR_IDS);
const PALACE_SET = new Set(PALACE_FUNCTION_ORDER);

const PALACE_PAIRED_AXIS_MAP = Object.freeze({
    menh: 'menh_than',
    tai_bach: 'tai_quan',
    quan_loc: 'tai_quan',
    phuc_duc: 'phuc_dien',
    dien_trach: 'phuc_dien',
    phu_the: 'phu_tu',
    tu_tuc: 'phu_tu',
    thien_di: 'di_no',
    no_boc: 'di_no',
    phu_mau: 'phu_huynh',
    huynh_de: 'phu_huynh',
    tat_ach: 'menh_tat_ach_scope',
});

function readJsonRepo(relPath) {
    return JSON.parse(fs.readFileSync(path.join(REPO_ROOT, relPath), 'utf8'));
}

function loadLevelCCatalogData() {
    const triage = readJsonRepo(LEVEL_C_ARTIFACT_REFS.phaseDeTriagePath);
    const acquisition = readJsonRepo(LEVEL_C_ARTIFACT_REFS.acquisitionPath);
    const reachability = readJsonRepo(LEVEL_C_ARTIFACT_REFS.reachabilityPath);
    const pilotManifest = readJsonRepo(LEVEL_C_ARTIFACT_REFS.pilotManifestPath);
    const v3Release = readJsonRepo(LEVEL_C_ARTIFACT_REFS.v3ReleasePath);

    const triageCells = triage?.workstreamE1NoSource400Triage?.noSourceCellsByExhaustionClass?.GENERAL_GLOSS_OR_FORMULA_ONLY;
    const acqCells = acquisition?.workstreamF_OpenSourceAcquisition?.noSourceBucketsAudit?.GENERAL_GLOSS_OR_FORMULA_ONLY?.cells;

    if (!Array.isArray(triageCells) || triageCells.length !== LEVEL_C_TOTAL_CELLS) {
        throw new Error(`LEVEL_C_TRIAGE_COUNT_MISMATCH:${triageCells?.length ?? 0}`);
    }
    if (!Array.isArray(acqCells) || acqCells.length !== LEVEL_C_TOTAL_CELLS) {
        throw new Error(`LEVEL_C_ACQUISITION_COUNT_MISMATCH:${acqCells?.length ?? 0}`);
    }
    const triageSet = new Set(triageCells);
    const acqSet = new Set(acqCells);
    if (triageSet.size !== LEVEL_C_TOTAL_CELLS || acqSet.size !== LEVEL_C_TOTAL_CELLS) {
        throw new Error('LEVEL_C_DUPLICATE_CELLS');
    }
    for (const c of triageSet) {
        if (!acqSet.has(c)) throw new Error(`LEVEL_C_SET_MISMATCH:${c}`);
    }

    const starProvenanceByStar = new Map();
    for (const cell of pilotManifest.cells || []) {
        if (!starProvenanceByStar.has(cell.starId)) {
            starProvenanceByStar.set(cell.starId, Object.freeze({
                generalSourceUnitId: cell.provenance.generalSourceUnitId,
                generalSourceContentDigest: cell.provenance.generalSourceContentDigest,
                sourceProposalId: cell.provenance.sourceProposalId,
                formulaBasis: cell.provenance.formulaBasis,
                derivationMethod: cell.provenance.derivationMethod,
            }));
        }
    }

    const pilotCellMap = new Map((pilotManifest.cells || []).map((c) => [c.cellId, c]));
    const witnessMap = new Map((reachability.witnessCharts || []).map((w) => [w.witnessId, w]));
    const reachabilityCellMap = new Map((reachability.cells948 || []).map((r) => [r.cell, r]));

    const witnessByCell = new Map();
    for (const cellId of triageCells) {
        const row = reachabilityCellMap.get(cellId);
        const witness = row ? witnessMap.get(row.witnessId) : null;
        if (!row || !row.reachable || !witness) {
            throw new Error(`LEVEL_C_MISSING_WITNESS:${cellId}`);
        }
        witnessByCell.set(cellId, witness);
    }

    // Index released V3 candidates by (starId, palaceId, polarity, paragraphs[0]) for fallback digest lookup
    const v3CandidatesBySelection = new Map();
    for (const cand of v3Release.candidates || []) {
        if (cand.publication !== 'released') continue;
        const key = `${cand.publicContent?.starId}|${cand.publicContent?.palace}`;
        if (!v3CandidatesBySelection.has(key)) v3CandidatesBySelection.set(key, []);
        v3CandidatesBySelection.get(key).push({
            candidateId: cand.candidateId,
            contentDigest: cand.contentDigest,
            starId: cand.publicContent.starId,
            palace: cand.publicContent.palace,
            polarity: cand.publicContent.polarity,
            cohostStarIds: cand.publicContent.cohostStarIds || [],
            firstParagraph: cand.publicContent.paragraphs?.[0] ?? null,
            attributionVi: cand.publicContent.attributionVi ?? null,
        });
    }

    return {
        cells139: deepFreeze([...triageCells]),
        cell139Set: new Set(triageCells),
        cells139Digest: sha256Hex(canonicalJson(triageCells)),
        pilotCellMap,
        starProvenanceByStar,
        witnessByCell,
        witnessCharts: deepFreeze([...new Map([...witnessByCell.values()].map((w) => [w.witnessId, w])).values()]),
        v3CandidatesBySelection,
    };
}

const CATALOG = loadLevelCCatalogData();

export const LEVEL_C_139_CELLS = CATALOG.cells139;
export const LEVEL_C_139_CELLS_DIGEST = CATALOG.cells139Digest;
export const LEVEL_C_WITNESS_CHARTS = CATALOG.witnessCharts;

let cachedDefaultRuntimes = null;

/**
 * Lazily loads defaultV3Release and defaultSupportingStarRelease once per process.
 */
export async function loadLevelCDefaultRuntimes() {
    if (cachedDefaultRuntimes) return cachedDefaultRuntimes;
    cachedDefaultRuntimes = {
        v3Runtime: defaultV3Release,
        supportingRuntime: defaultSupportingStarRelease,
    };
    return cachedDefaultRuntimes;
}

function takeSafeSnapshot(raw, limits) {
    if (raw === undefined) {
        return { ok: true, value: undefined, reasonCode: null };
    }
    if (raw !== null && typeof raw === 'object' && types.isProxy(raw)) {
        return { ok: false, value: null, reasonCode: 'PROXY_INPUT_REJECTED' };
    }
    const snap = snapshotData(raw, limits);
    if (!snap.ok) {
        return { ok: false, value: null, reasonCode: 'INVALID_CALLER_INPUT' };
    }
    return { ok: true, value: snap.value, reasonCode: null };
}

function hasHostileTopLevelKeys(obj) {
    if (obj === null || typeof obj !== 'object' || types.isProxy(obj) || Array.isArray(obj)) return true;
    try {
        const proto = Object.getPrototypeOf(obj);
        if (proto !== Object.prototype && proto !== null) return true;
        if (Object.getOwnPropertySymbols(obj).length > 0) return true;
        for (const k of Object.getOwnPropertyNames(obj)) {
            if (FORBIDDEN_PROTOTYPE_KEYS.has(k)) return true;
            const d = Object.getOwnPropertyDescriptor(obj, k);
            if (!d || !Object.hasOwn(d, 'value') || d.get !== undefined || d.set !== undefined) return true;
        }
        return false;
    } catch {
        return true;
    }
}

export function collectLevelCInferenceSpoofFlags(plainValue) {
    const found = new Set(collectSpoofedAuthorityFlags(plainValue));
    const walk = (node, depth) => {
        if (node === null || typeof node !== 'object' || depth > SPOOF_WALK_MAX_DEPTH) return;
        if (Array.isArray(node)) {
            for (let i = 0; i < node.length; i += 1) {
                walk(node[i], depth + 1);
            }
            return;
        }
        for (const key of Object.keys(node)) {
            if (FORBIDDEN_PROTOTYPE_KEYS.has(key)) {
                found.add(key);
                continue;
            }
            const val = node[key];
            if (DENIED_SPOOF_KEY_SET.has(key)) {
                found.add(key);
            }
            if (LEVEL_C_OVERRIDE_KEY_SET.has(key)) {
                if (val !== false) {
                    found.add(key);
                }
            } else if (key === 'inert' && val !== true) {
                found.add(`inert:${String(val)}`);
            } else if (key === 'regime' && val !== LEVEL_C_ALLOWED_REGIME) {
                found.add(`regime:${String(val)}`);
            } else if (key === 'canonicalStatus' && val !== LEVEL_C_CANONICAL_STATUS) {
                found.add(`canonicalStatus:${String(val)}`);
            } else if ((key === 'publicV3CountDelta' || key === 'claimedReleasedDelta') && val !== 0) {
                found.add(`${key}:${String(val)}`);
            } else if ((key === 'publication' || key === 'editorialRelease') && val !== 'WITHHELD') {
                found.add(`${key}:${String(val)}`);
            } else if ((key === 'odSupDerived01Status') && val !== 'NOT_ADOPTED') {
                found.add(`${key}:${String(val)}`);
            } else if ((key === 'target' || key === 'channel' || key === 'surface')
                && val !== 'private-inert-pilot'
                && val !== 'private-inert-research') {
                found.add(`${key}:${String(val)}`);
            } else if (key === 'decisionId' && (val === LEVEL_C_OWNER_DECISION_ID || val === LEVEL_C_PILOT_DECISION_ID)) {
                // Any decision claim in caller input/options outside trusted base is rejected
                found.add(`decisionId:${String(val)}`);
            }
            walk(val, depth + 1);
        }
    };
    walk(plainValue, 0);
    return [...found].sort();
}

function failClosedResult(evaluationStatus, reasonCode, extra = {}) {
    return deepFreeze({
        ...LEVEL_C_GOVERNANCE_LOCKS,
        ok: false,
        blocked: true,
        evaluationStatus,
        reasonCode,
        basis: LEVEL_C_BASIS,
        derivedInference: null,
        citedSources: null,
        ...extra,
    });
}

function sanitizeOptions(options) {
    if (options === undefined) {
        return { ok: true, v3Runtime: undefined, supportingRuntime: undefined, rest: undefined };
    }
    if (hasHostileTopLevelKeys(options)) {
        return { ok: false, reasonCode: 'INVALID_OPTIONS_OBJECT' };
    }
    const v3Runtime = options.v3Runtime;
    const supportingRuntime = options.supportingRuntime;

    if (Object.hasOwn(options, 'preparedChart') && options.preparedChart !== undefined) {
        return { ok: false, reasonCode: 'UNTRUSTED_PREPARED_CHART_OPTION_REJECTED', blockedSpoof: true };
    }

    if (v3Runtime !== undefined) {
        if (v3Runtime === null || typeof v3Runtime !== 'object' || types.isProxy(v3Runtime) || Array.isArray(v3Runtime)) {
            return { ok: false, reasonCode: 'INVALID_V3_RUNTIME_OPTION' };
        }
    }
    if (supportingRuntime !== undefined) {
        if (supportingRuntime === null || typeof supportingRuntime !== 'object' || types.isProxy(supportingRuntime) || Array.isArray(supportingRuntime)) {
            return { ok: false, reasonCode: 'INVALID_SUPPORTING_RUNTIME_OPTION' };
        }
    }

    const restRaw = {};
    for (const k of Object.keys(options)) {
        if (k === 'v3Runtime' || k === 'supportingRuntime') continue;
        restRaw[k] = options[k];
    }
    const restSnap = takeSafeSnapshot(restRaw, OPTIONS_INPUT_LIMITS);
    if (!restSnap.ok) {
        return { ok: false, reasonCode: restSnap.reasonCode };
    }
    return {
        ok: true,
        v3Runtime,
        supportingRuntime,
        rest: restSnap.value,
    };
}

function validateNormalizedChartShape(chart) {
    if (!isPlainRecord(chart) || chart.ok !== true || !Array.isArray(chart.palaces) || chart.palaces.length !== 12) {
        return false;
    }
    const seenBranches = new Set();
    const seenFunctions = new Set();
    for (const p of chart.palaces) {
        if (!isPlainRecord(p)) return false;
        if (!Number.isInteger(p.branchId) || p.branchId < 1 || p.branchId > 12) return false;
        if (typeof p.functionId !== 'string' || !PALACE_SET.has(p.functionId)) return false;
        if (!Array.isArray(p.stars)) return false;
        seenBranches.add(p.branchId);
        seenFunctions.add(p.functionId);
    }
    return seenBranches.size === 12 && seenFunctions.size === 12;
}

function chartsAgree(callerChart, serverChart) {
    if (!Array.isArray(callerChart?.palaces) || !Array.isArray(serverChart?.palaces) || callerChart.palaces.length !== 12) {
        return false;
    }
    const serverByBranch = new Map(serverChart.palaces.map((p) => [p.branchId, p]));
    for (const cp of callerChart.palaces) {
        const sp = serverByBranch.get(cp.branchId);
        if (!sp || cp.functionId !== sp.functionId || Boolean(cp.isMenh) !== Boolean(sp.isMenh)) return false;
        const cStars = cp.stars.map((s) => `${s.starId}:${s.category}`).sort().join('|');
        const sStars = sp.stars.map((s) => `${s.starId}:${s.category}`).sort().join('|');
        if (cStars !== sStars) return false;
    }
    return true;
}

function resolveChartAndCertainty(plainInput) {
    const rawBirth = plainInput.birthInput
        ?? (plainInput.day !== undefined && plainInput.month !== undefined && plainInput.year !== undefined
            ? {
                day: plainInput.day,
                month: plainInput.month,
                year: plainInput.year,
                hour: plainInput.hour,
                gender: plainInput.gender,
                name: plainInput.name ?? '',
            }
            : null);

    let normalizedChart = null;
    if (plainInput.chart !== undefined && plainInput.chart !== null) {
        const c = plainInput.chart;
        if (isPlainRecord(c) && c.ok === true && Array.isArray(c.palaces)) {
            normalizedChart = c;
        } else if (isPlainRecord(c) && isPlainRecord(c.chart) && c.chart.ok === true && Array.isArray(c.chart.palaces)) {
            normalizedChart = c.chart;
        } else if (isPlainRecord(c) && isPlainRecord(c.normalizedChart) && c.normalizedChart.ok === true && Array.isArray(c.normalizedChart.palaces)) {
            normalizedChart = c.normalizedChart;
        } else {
            return { ok: false, reasonCode: 'INVALID_CHART_STRUCTURE' };
        }
        if (!validateNormalizedChartShape(normalizedChart)) {
            return { ok: false, reasonCode: 'INVALID_CHART_STRUCTURE' };
        }
    }

    const embeddedInput = normalizedChart?.input;
    const candidateBirth = rawBirth ?? (
        isPlainRecord(embeddedInput)
        && embeddedInput.day != null
        && embeddedInput.month != null
        && embeddedInput.year != null
        && embeddedInput.hour != null
        && embeddedInput.gender != null
            ? embeddedInput
            : null
    );

    // SEC-01: Never trust caller-supplied chart.calendar / chart.certainty without canonical birthInput.
    if (!candidateBirth) {
        return { ok: false, reasonCode: 'CALENDAR_CERTAINTY_UNVERIFIABLE_BIRTH_INPUT_REQUIRED' };
    }

    const parsed = validateChartInput(candidateBirth);
    if (!parsed.ok) return { ok: false, reasonCode: 'INVALID_BIRTH_INPUT' };
    const conv = convertB3(parsed.value);
    if (!conv.ok || conv.calendar.certainty !== 'COMPUTED' || isB3LunarYearUncertain(parsed.value)) {
        return { ok: false, reasonCode: 'UNCERTAIN_OR_INVALID_CALENDAR' };
    }

    const birthInput = { ...parsed.value, name: '' };
    const serverCast = normalizedChartCastOf(birthInput);
    if (!serverCast?.chart?.ok || !validateNormalizedChartShape(serverCast.chart)) {
        return { ok: false, reasonCode: 'CHART_CAST_FAILED' };
    }
    if (normalizedChart && !chartsAgree(normalizedChart, serverCast.chart)) {
        return { ok: false, reasonCode: 'CHART_MISMATCH_WITH_BIRTH_INPUT' };
    }

    return {
        ok: true,
        cast: serverCast,
        birthInput,
        certainty: conv.calendar.certainty,
        lunarYearUncertain: false,
    };
}

function resolveCandidateIdentity(starId, palaceId, item) {
    const candidates = CATALOG.v3CandidatesBySelection.get(`${starId}|${palaceId}`) || [];
    const firstP = item?.paragraphs?.[0] ?? null;
    const match = candidates.find(
        (c) => c.polarity === item?.polarity
            && (firstP === null || c.firstParagraph === firstP)
    );
    return match ? { unitId: match.candidateId, contentDigest: match.contentDigest } : { unitId: null, contentDigest: null };
}

function queryV3Selection(v3Runtime, cast, certainty, birthInput, selection, preparedChart, evalCache) {
    const cacheKey = `${selection.starId}|${selection.palaceId}`;
    if (evalCache && evalCache.has(cacheKey)) {
        return evalCache.get(cacheKey);
    }

    let out = { availability: 'no_applicable', interpretations: [], served: [], undetermined: [] };
    if (typeof v3Runtime.interpretIdentified === 'function' && birthInput) {
        const res = v3Runtime.interpretIdentified(birthInput, selection);
        const resp = res?.response ?? { availability: 'no_applicable', interpretations: [] };
        out = {
            availability: resp.availability ?? 'no_applicable',
            interpretations: Array.isArray(resp.interpretations) ? resp.interpretations : [],
            served: Array.isArray(res?.served) ? res.served : [],
            undetermined: Array.isArray(res?.undetermined) ? res.undetermined : [],
        };
    } else if (typeof v3Runtime.interpretCast === 'function') {
        const resp = v3Runtime.interpretCast(cast, certainty, selection, preparedChart) ?? { availability: 'no_applicable', interpretations: [] };
        const interps = Array.isArray(resp.interpretations) ? resp.interpretations : [];
        const served = resp.availability === 'released'
            ? interps.map((item) => {
                const fallback = resolveCandidateIdentity(selection.starId, selection.palaceId, item);
                return {
                    unitId: item?.unitId ?? fallback.unitId,
                    candidateId: item?.candidateId ?? fallback.unitId,
                    contentDigest: item?.contentDigest ?? fallback.contentDigest,
                    servedUnder: item?.servedUnder ?? null,
                };
            })
            : [];
        out = {
            availability: resp.availability ?? 'no_applicable',
            interpretations: interps,
            served,
            undetermined: [],
        };
    }

    if (evalCache) evalCache.set(cacheKey, out);
    return out;
}

function extractMajorStars(palace) {
    return (palace?.stars || [])
        .filter((s) => s.category === 'chinh_tinh')
        .map((s) => ({
            starId: s.starId,
            canonicalName: s.canonicalName ?? getStarById(s.starId)?.displayName ?? s.starId,
            brightness: s.brightness ?? null,
            brightnessLabel: s.brightnessLabel ?? null,
            hosted: true,
        }));
}

function summarizeSupportingPolarity(facts) {
    const themes = Array.isArray(facts?.themes) ? facts.themes : [];
    const polarities = [...new Set(themes.map((t) => t.polarity).filter(Boolean))].sort();
    const hasFav = polarities.includes('favourable');
    const hasUnfav = polarities.includes('unfavourable');
    const dominantThemePolarity = hasFav && hasUnfav
        ? 'mixed'
        : hasFav
            ? 'favourable'
            : hasUnfav
                ? 'unfavourable'
                : 'neutral';
    return {
        classification: facts?.classification?.value ?? 'unclassified',
        classificationDisputed: Boolean(facts?.classification?.disputed),
        element: facts?.attributes?.element?.valuesVi ? [...facts.attributes.element.valuesVi] : [],
        dipper: facts?.attributes?.dipper?.value ?? null,
        transformation: facts?.attributes?.transformation?.termVi ?? null,
        themesCount: themes.length,
        themePolarities: polarities,
        dominantThemePolarity,
        conditionalThemesCount: themes.filter((t) => t.conditional === true).length,
        disputedThemesCount: themes.filter((t) => t.disputed === true).length,
        themes: themes.map((t) => ({
            key: t.key,
            labelVi: t.labelVi,
            polarity: t.polarity,
            conditional: t.conditional,
            disputed: t.disputed,
        })),
    };
}

function buildMajorPolarityDistribution(releasedMajorInterpretations) {
    const counts = { favourable: 0, unfavourable: 0, mixed: 0, neutral: 0, unknown: 0 };
    for (const item of releasedMajorInterpretations) {
        if (Object.hasOwn(counts, item.polarity)) counts[item.polarity] += 1;
        else counts.unknown += 1;
    }
    return counts;
}

/**
 * Synchronous Level-C inference evaluator on a real server-cast chart.
 * Requires `options.v3Runtime` (or pre-warmed default runtime) and `options.supportingRuntime`
 * (defaults to `defaultSupportingStarRelease`).
 */
function evaluateLevelCSupportingInferenceInternal(input, options = {}, internalCtx = null) {
    const inputSnap = takeSafeSnapshot(input, CHART_INPUT_LIMITS);
    const optSanitized = sanitizeOptions(options);
    if (!inputSnap.ok || !optSanitized.ok) {
        return failClosedResult(
            optSanitized.blockedSpoof ? 'BLOCKED_PUBLIC_SERVING_ASSERTION' : 'REJECTED_INVALID_INPUT',
            !inputSnap.ok ? inputSnap.reasonCode : optSanitized.reasonCode
        );
    }

    const plainInput = inputSnap.value;
    if (!isPlainRecord(plainInput)) {
        return failClosedResult('REJECTED_INVALID_INPUT', 'INPUT_MUST_BE_PLAIN_RECORD');
    }

    const spoofFlags = [
        ...new Set([
            ...collectLevelCInferenceSpoofFlags(plainInput),
            ...collectLevelCInferenceSpoofFlags(optSanitized.rest),
        ]),
    ].sort();
    if (spoofFlags.length > 0) {
        return failClosedResult(
            'BLOCKED_PUBLIC_SERVING_ASSERTION',
            'LEVEL_C_SPOOFED_AUTHORITY_OR_OD_SUP_DERIVED_01_REJECTED',
            { rejectedFlags: spoofFlags }
        );
    }

    const starId = typeof plainInput.starId === 'string' ? plainInput.starId.trim() : '';
    const palaceId = typeof plainInput.palaceId === 'string' ? plainInput.palaceId.trim() : '';
    if (!starId || !SUPPORTING_STAR_SET.has(starId) || getStarById(starId)?.category !== 'phu_tinh') {
        return failClosedResult('REJECTED_INVALID_SUPPORTING_STAR', 'UNKNOWN_OR_NON_SUPPORTING_STAR', { starId: starId || null });
    }
    if (!palaceId || !PALACE_SET.has(palaceId)) {
        return failClosedResult('REJECTED_INVALID_PALACE', 'UNKNOWN_FUNCTION_PALACE', { palaceId: palaceId || null });
    }

    const v3Runtime = optSanitized.v3Runtime ?? cachedDefaultRuntimes?.v3Runtime;
    const supportingRuntime = optSanitized.supportingRuntime ?? defaultSupportingStarRelease;
    if (!v3Runtime || typeof v3Runtime.authorizedSelections !== 'function') {
        return failClosedResult('REJECTED_RUNTIME_UNAVAILABLE', 'V3_RUNTIME_UNAVAILABLE');
    }
    if (!supportingRuntime || typeof supportingRuntime.entry !== 'function') {
        return failClosedResult('REJECTED_RUNTIME_UNAVAILABLE', 'SUPPORTING_RUNTIME_UNAVAILABLE');
    }

    const resolvedChart = internalCtx?.resolvedChart ?? resolveChartAndCertainty(plainInput);
    if (!resolvedChart.ok) {
        return failClosedResult('REJECTED_INVALID_CHART_OR_CALENDAR', resolvedChart.reasonCode);
    }

    const { cast, birthInput, certainty, lunarYearUncertain } = resolvedChart;
    const chart = cast.chart;
    const cellId = `${starId}:${palaceId}`;

    // 1. Canonical Contextual Reading Precedence Check (NEVER override or fallback when canonical contextual exists)
    const authorizedSelections = v3Runtime.authorizedSelections() || [];
    const authorizedSet = new Set(authorizedSelections.map((s) => `${s.starId}|${s.palaceId}`));
    // SEC-02: Never accept caller options.preparedChart; derive strictly from verified server cast (or module-internal batch context).
    const preparedChart = internalCtx?.preparedChart
        ?? (typeof v3Runtime.prepareCast === 'function' ? v3Runtime.prepareCast(cast) : null);

    if (authorizedSet.has(`${starId}|${palaceId}`)) {
        const ctxEval = queryV3Selection(
            v3Runtime,
            cast,
            certainty,
            birthInput,
            { starId, palaceId },
            preparedChart,
            null
        );
        if (ctxEval.availability === 'released' && ctxEval.interpretations.length > 0) {
            return deepFreeze({
                ...LEVEL_C_GOVERNANCE_LOCKS,
                ok: true,
                blocked: false,
                evaluationStatus: 'DEFERRED_TO_CANONICAL_CONTEXTUAL',
                reasonCode: 'CANONICAL_CONTEXTUAL_READING_PRECEDENCE',
                canonicalPrecedenceApplied: true,
                derivedFallbackBlocked: true,
                selection: {
                    cellId,
                    starId,
                    starDisplayName: getStarById(starId)?.displayName ?? starId,
                    palaceId,
                    palaceCanonicalName: getPalaceById(palaceId)?.canonicalName ?? palaceId,
                    in139LevelCCells: CATALOG.cell139Set.has(cellId),
                    in18PilotCells: CATALOG.pilotCellMap.has(cellId),
                },
                canonicalContextual: {
                    availability: ctxEval.availability,
                    interpretationsCount: ctxEval.interpretations.length,
                    unitIds: ctxEval.served.map((s) => s.unitId).filter(Boolean),
                    contentDigests: ctxEval.served.map((s) => s.contentDigest).filter(Boolean),
                },
                basis: LEVEL_C_BASIS,
                derivedInference: null,
                citedSources: {
                    canonicalContextualUnits: ctxEval.served.map((s) => ({
                        unitId: s.unitId ?? null,
                        contentDigest: s.contentDigest ?? null,
                    })),
                },
            });
        }
        if (ctxEval.availability === 'not_evaluable') {
            return failClosedResult(
                'DEFERRED_TO_CANONICAL_CONTEXTUAL_UNDETERMINED',
                'CANONICAL_CONTEXTUAL_UNDETERMINED',
                {
                    canonicalPrecedenceApplied: true,
                    derivedFallbackBlocked: true,
                    selection: { cellId, starId, palaceId },
                }
            );
        }
    }

    // 2. Scope Gate: must be one of the 139 Level-C GENERAL_GLOSS_OR_FORMULA_ONLY cells
    if (!CATALOG.cell139Set.has(cellId)) {
        return failClosedResult('REJECTED_NOT_IN_LEVEL_C_139_SCOPE', 'CELL_NOT_IN_LEVEL_C_139_SCOPE', {
            selection: { cellId, starId, palaceId, in139LevelCCells: false },
        });
    }

    // 3. general_released Gate: supporting star's General knowledge record must actually be RELEASED & valid
    const generalEntry = supportingRuntime.entry(starId);
    const generalProblems = generalEntry?.content ? supportingReleaseContentProblems(generalEntry.content) : ['MISSING_CONTENT'];
    if (
        !generalEntry
        || generalEntry.starId !== starId
        || generalEntry.scope !== 'general'
        || generalEntry.publication?.state !== 'released'
        || generalProblems.length > 0
    ) {
        return failClosedResult('BLOCKED_GENERAL_STAR_NOT_RELEASED', 'GENERAL_STAR_NOT_RELEASED', {
            generalReleased: false,
            selection: { cellId, starId, palaceId },
        });
    }
    const generalContentDigest = contentDigestOf(generalEntry.content);
    const generalUnitId = `supporting-stars-v1.${starId}`;

    // 4. Target Palace, Occupying/Governing Major Stars, Tam Hợp & Xung Chiếu (Đối Cung)
    const targetPalace = chart.palaces.find((p) => p.functionId === palaceId);
    if (!targetPalace) {
        return failClosedResult('REJECTED_INVALID_CHART_OR_CALENDAR', 'TARGET_PALACE_NOT_FOUND');
    }

    const starPresentInTargetPalace = targetPalace.stars.some(
        (s) => s.starId === starId && s.category === 'phu_tinh'
    );
    const relations = branchIndexRelations(targetPalace.branchId);
    if (!relations) {
        return failClosedResult('REJECTED_INVALID_CHART_OR_CALENDAR', 'INVALID_BRANCH_RELATIONS');
    }

    const palaceByBranch = new Map(chart.palaces.map((p) => [p.branchId, p]));
    const tamHopPalacesRaw = relations.tamHop.map((bId) => palaceByBranch.get(bId)).filter(Boolean);
    const doiCungPalaceRaw = palaceByBranch.get(relations.xungChieu) ?? null;

    const occupyingMajorStars = extractMajorStars(targetPalace);
    const voChinhDieu = occupyingMajorStars.length === 0;
    const governingMajorStarsStatus = voChinhDieu
        ? 'UNRESOLVED_D5_NO_BORROWING_MUTATION'
        : 'OCCUPYING_MAJOR_STARS_PRESENT';

    const tamHopPalaces = tamHopPalacesRaw.map((p) => {
        const majorStars = extractMajorStars(p);
        return {
            relation: 'tam_hop',
            palaceId: p.functionId,
            palaceCanonicalName: getPalaceById(p.functionId)?.canonicalName ?? p.functionId,
            branchId: p.branchId,
            branchName: p.branchName,
            voChinhDieu: majorStars.length === 0,
            majorStars,
        };
    });

    const doiCungMajorStars = doiCungPalaceRaw ? extractMajorStars(doiCungPalaceRaw) : [];
    const doiCungPalace = doiCungPalaceRaw
        ? {
            relation: 'doi_cung',
            xungChieu: true,
            palaceId: doiCungPalaceRaw.functionId,
            palaceCanonicalName: getPalaceById(doiCungPalaceRaw.functionId)?.canonicalName ?? doiCungPalaceRaw.functionId,
            branchId: doiCungPalaceRaw.branchId,
            branchName: doiCungPalaceRaw.branchName,
            voChinhDieu: doiCungMajorStars.length === 0,
            majorStars: doiCungMajorStars,
            borrowingRole: voChinhDieu ? 'STRUCTURAL_OPPOSITE_NOT_OCCUPYING_D5_UNRESOLVED' : 'OPPOSITE_PALACE',
        }
        : null;

    // 5. Query RELEASED Major-Star V3 interpretations across target palace + tam_hop + doi_cung
    const majorQueries = [];
    for (const m of occupyingMajorStars) {
        majorQueries.push({ relationScope: 'target_palace', palaceId: targetPalace.functionId, starId: m.starId, canonicalName: m.canonicalName });
    }
    for (const th of tamHopPalaces) {
        for (const m of th.majorStars) {
            majorQueries.push({ relationScope: 'tam_hop', palaceId: th.palaceId, starId: m.starId, canonicalName: m.canonicalName });
        }
    }
    if (doiCungPalace) {
        for (const m of doiCungPalace.majorStars) {
            majorQueries.push({ relationScope: 'doi_cung', palaceId: doiCungPalace.palaceId, starId: m.starId, canonicalName: m.canonicalName });
        }
    }

    const releasedMajorInterpretations = [];
    for (const q of majorQueries) {
        if (!authorizedSet.has(`${q.starId}|${q.palaceId}`)) continue;
        const evalRes = queryV3Selection(
            v3Runtime,
            cast,
            certainty,
            birthInput,
            { starId: q.starId, palaceId: q.palaceId },
            preparedChart,
            null
        );
        if (evalRes.availability !== 'released') continue;
        for (let i = 0; i < evalRes.interpretations.length; i += 1) {
            const interp = evalRes.interpretations[i];
            const servedMeta = evalRes.served[i] ?? {};
            releasedMajorInterpretations.push({
                relationScope: q.relationScope,
                palaceId: q.palaceId,
                starId: q.starId,
                canonicalName: q.canonicalName,
                unitId: servedMeta.unitId ?? servedMeta.candidateId ?? null,
                contentDigest: servedMeta.contentDigest ?? null,
                polarity: interp?.polarity ?? 'unknown',
                cohostStarIds: Array.isArray(interp?.cohostStarIds) ? [...interp.cohostStarIds] : [],
                attributionVi: interp?.attributionVi ?? null,
                servedUnder: Array.isArray(servedMeta.servedUnder) ? [...servedMeta.servedUnder] : null,
            });
        }
    }

    const supportingPolarityNature = summarizeSupportingPolarity(generalEntry.content.facts);
    const majorStarPolarityDistribution = buildMajorPolarityDistribution(releasedMajorInterpretations);
    const starProv = CATALOG.starProvenanceByStar.get(starId) ?? null;
    const pilotCell = CATALOG.pilotCellMap.get(cellId) ?? null;

    const tuHoaStarsInTargetPalace = targetPalace.stars
        .filter((s) => s.category === 'tu_hoa')
        .map((s) => ({
            starId: s.starId,
            sourceStarId: s.association?.sourceStarId ?? null,
            status: s.association?.status ?? null,
        }));

    const evaluationStatus = starPresentInTargetPalace
        ? 'INERT_LEVEL_C_DERIVED_EVALUATED'
        : 'INERT_TARGET_STAR_NOT_IN_PALACE';

    const corePayload = {
        ...LEVEL_C_GOVERNANCE_LOCKS,
        ok: true,
        blocked: false,
        evaluationStatus,
        reasonCode: starPresentInTargetPalace
            ? 'LEVEL_C_NON_CANONICAL_DERIVED_PROJECTION'
            : 'SUPPORTING_STAR_NOT_OCCUPYING_TARGET_PALACE',
        canonicalPrecedenceApplied: false,
        derivedFallbackBlocked: false,
        generalReleased: true,
        basis: LEVEL_C_BASIS,
        selection: {
            cellId,
            starId,
            starDisplayName: getStarById(starId)?.displayName ?? starId,
            palaceId,
            palaceCanonicalName: getPalaceById(palaceId)?.canonicalName ?? palaceId,
            pairedAxisId: PALACE_PAIRED_AXIS_MAP[palaceId] ?? null,
            in139LevelCCells: true,
            in18PilotCells: Boolean(pilotCell),
            exhaustionClass: 'GENERAL_GLOSS_OR_FORMULA_ONLY',
        },
        chartContext: {
            branchId: targetPalace.branchId,
            branchName: targetPalace.branchName,
            isMenh: Boolean(targetPalace.isMenh),
            isThan: Boolean(targetPalace.isThan),
            isTuan: Boolean(targetPalace.isTuan),
            isTriet: Boolean(targetPalace.isTriet),
            voChinhDieu,
            starPresentInTargetPalace,
            tuHoaStarsInTargetPalace,
            calendarCertainty: certainty,
            lunarYearUncertain,
        },
        generalStarGate: {
            gate: 'general_released',
            passed: true,
            unitId: generalUnitId,
            contentDigest: generalContentDigest,
            publicationState: generalEntry.publication.state,
            supportingPolarityNature,
        },
        palaceContext: {
            palaceId,
            palaceCanonicalName: getPalaceById(palaceId)?.canonicalName ?? palaceId,
            pairedAxisId: PALACE_PAIRED_AXIS_MAP[palaceId] ?? null,
            governingMajorStarsStatus,
            occupyingMajorStars,
            tamHopPalaces,
            doiCungPalace,
        },
        majorStarContext: {
            occupyingMajorStarsCount: occupyingMajorStars.length,
            tamHopMajorStarsCount: tamHopPalaces.reduce((n, p) => n + p.majorStars.length, 0),
            doiCungMajorStarsCount: doiCungPalace ? doiCungPalace.majorStars.length : 0,
            releasedMajorCount: releasedMajorInterpretations.length,
            releasedMajorUnitIds: releasedMajorInterpretations.map((m) => m.unitId).filter(Boolean),
            releasedMajorPolarityDistribution: majorStarPolarityDistribution,
            releasedMajorInterpretations,
        },
        contextualPrecedence: {
            checked: true,
            canonicalContextualExists: false,
            canonicalUnitIds: [],
            overridePreventedDerived: false,
        },
        derivedInference: starPresentInTargetPalace
            ? {
                derivationMode: 'STRUCTURAL_PROJECTION_ONLY_NO_FABRICATED_PROSE',
                proseFabricated: false,
                numericScoring: 'NONE',
                polarityNetting: false,
                method: pilotCell?.provenance?.derivationMethod
                    ?? starProv?.derivationMethod
                    ?? 'CONTROLLED_FORMULA_AND_GENERAL_GLOSS_TO_PALACE_PROJECTION',
                formulaBasis: starProv?.formulaBasis ?? null,
                sourceProposalId: starProv?.sourceProposalId ?? null,
                pilotDerivedFocusVi: pilotCell?.derivedFocusVi ?? null,
                structuralInteractionFlags: {
                    starOccupiesTargetPalace: true,
                    hasOccupyingMajorStars: !voChinhDieu,
                    isVoChinhDieu: voChinhDieu,
                    hasReleasedMajorInTargetPalace: releasedMajorInterpretations.some((m) => m.relationScope === 'target_palace'),
                    hasReleasedMajorInTamHop: releasedMajorInterpretations.some((m) => m.relationScope === 'tam_hop'),
                    hasReleasedMajorInDoiCung: releasedMajorInterpretations.some((m) => m.relationScope === 'doi_cung'),
                    targetPalaceHasTuanOrTriet: Boolean(targetPalace.isTuan || targetPalace.isTriet),
                    targetPalaceHasTuHoa: tuHoaStarsInTargetPalace.length > 0,
                    supportingStarHasDisputedFacts: supportingPolarityNature.classificationDisputed || supportingPolarityNature.disputedThemesCount > 0,
                },
                nonCanonicalDisclosure: 'NON_CANONICAL_PRIVATE_RESEARCH: Derived structural projection from released general star knowledge, palace function, and Tam Phuong Tu Chinh major-star context. No explicit 12-palace classical rule exists (explicitRulePresent: false); pending Owner decision OD-SUP-DERIVED-01.',
            }
            : null,
        citedSources: {
            generalUnit: {
                unitId: generalUnitId,
                contentDigest: generalContentDigest,
                matchesPilotDigest: starProv ? starProv.generalSourceContentDigest === generalContentDigest : null,
                provenanceNoteVi: generalEntry.provenance?.noteVi ?? null,
            },
            releasedMajorUnits: releasedMajorInterpretations.map((m) => ({
                unitId: m.unitId,
                contentDigest: m.contentDigest,
                starId: m.starId,
                palaceId: m.palaceId,
                relationScope: m.relationScope,
                polarity: m.polarity,
                attributionVi: m.attributionVi,
            })),
            artifactRefs: LEVEL_C_ARTIFACT_REFS,
        },
    };

    const outputDigest = sha256Hex(canonicalJson(corePayload));
    return deepFreeze({
        ...corePayload,
        outputDigest,
    });
}

/**
 * Synchronous Level-C inference evaluator on a real server-cast chart.
 * Requires `options.v3Runtime` (or pre-warmed default runtime) and `options.supportingRuntime`
 * (defaults to `defaultSupportingStarRelease`).
 */
export function evaluateLevelCSupportingInferenceSync(input, options = {}) {
    return evaluateLevelCSupportingInferenceInternal(input, options, null);
}

/**
 * Async Level-C inference evaluator. Automatically loads defaultV3Release and
 * defaultSupportingStarRelease when not explicitly supplied in options.
 */
export async function evaluateLevelCSupportingInference(input, options = {}) {
    const optSanitized = sanitizeOptions(options);
    if (!optSanitized.ok) {
        return failClosedResult('REJECTED_INVALID_INPUT', optSanitized.reasonCode);
    }
    const defaults = (!optSanitized.v3Runtime || !optSanitized.supportingRuntime)
        ? await loadLevelCDefaultRuntimes()
        : null;
    return evaluateLevelCSupportingInferenceSync(input, {
        ...options,
        v3Runtime: optSanitized.v3Runtime ?? defaults.v3Runtime,
        supportingRuntime: optSanitized.supportingRuntime ?? defaults.supportingRuntime,
    });
}

/**
 * Evaluates all 139 Level-C (NO_SOURCE / GENERAL_GLOSS_OR_FORMULA_ONLY) cells across
 * representative real server-cast witness charts, proving deterministic 139/139 structural
 * readiness, zero crashes, and strict public isolation (publicV3CountDelta === 0).
 */
export async function evaluateLevelC139Batch(options = {}) {
    const optSanitized = sanitizeOptions(options);
    if (!optSanitized.ok) {
        return deepFreeze({
            ...LEVEL_C_GOVERNANCE_LOCKS,
            schema: LEVEL_C_BATCH_SCHEMA,
            ok: false,
            blocked: true,
            reasonCode: optSanitized.reasonCode,
        });
    }
    const spoofFlags = collectLevelCInferenceSpoofFlags(optSanitized.rest);
    if (spoofFlags.length > 0) {
        return deepFreeze({
            ...LEVEL_C_GOVERNANCE_LOCKS,
            schema: LEVEL_C_BATCH_SCHEMA,
            ok: false,
            blocked: true,
            reasonCode: 'LEVEL_C_SPOOFED_AUTHORITY_REJECTED',
            rejectedFlags: spoofFlags,
        });
    }

    const defaults = (!optSanitized.v3Runtime || !optSanitized.supportingRuntime)
        ? await loadLevelCDefaultRuntimes()
        : null;
    const v3Runtime = optSanitized.v3Runtime ?? defaults.v3Runtime;
    const supportingRuntime = optSanitized.supportingRuntime ?? defaults.supportingRuntime;

    const publicV3CountBefore = typeof v3Runtime.releasedCount === 'function' ? v3Runtime.releasedCount() : null;

    // Pre-cast & prepare each unique witness chart once
    const preparedWitnessCache = new Map();
    for (const w of CATALOG.witnessCharts) {
        const cleanInput = { ...w.input, name: '' };
        const resolvedChart = resolveChartAndCertainty({ birthInput: cleanInput });
        const cast = resolvedChart.ok ? resolvedChart.cast : normalizedChartCastOf(cleanInput);
        const preparedChart = typeof v3Runtime.prepareCast === 'function' ? v3Runtime.prepareCast(cast) : null;
        preparedWitnessCache.set(w.witnessId, { witness: w, birthInput: cleanInput, resolvedChart, cast, preparedChart });
    }

    const results = [];
    let crashes = 0;
    let readyCells = 0;
    let failedCells = 0;
    let voChinhDieuTargetCellsCount = 0;
    let cellsWithReleasedMajorContextCount = 0;
    let totalReleasedMajorCitationsCount = 0;
    const starsCovered = new Set();
    const palacesCovered = new Set();
    const witnessesUsed = new Set();

    for (const cellId of CATALOG.cells139) {
        const [starId, palaceId] = cellId.split(':');
        const witness = CATALOG.witnessByCell.get(cellId);
        const cached = preparedWitnessCache.get(witness.witnessId);
        witnessesUsed.add(witness.witnessId);

        let evalOut;
        try {
            evalOut = evaluateLevelCSupportingInferenceInternal(
                {
                    chart: cached.cast,
                    birthInput: cached.birthInput,
                    starId,
                    palaceId,
                },
                {
                    v3Runtime,
                    supportingRuntime,
                },
                {
                    resolvedChart: cached.resolvedChart,
                    preparedChart: cached.preparedChart,
                }
            );
        } catch {
            crashes += 1;
            failedCells += 1;
            results.push({
                cellId,
                starId,
                palaceId,
                witnessId: witness.witnessId,
                ok: false,
                crashed: true,
            });
            continue;
        }

        const isReady = evalOut.ok === true
            && evalOut.blocked === false
            && evalOut.evaluationStatus === 'INERT_LEVEL_C_DERIVED_EVALUATED'
            && evalOut.chartContext?.starPresentInTargetPalace === true
            && evalOut.generalReleased === true
            && evalOut.canonicalStatus === LEVEL_C_CANONICAL_STATUS
            && evalOut.publicV3CountDelta === 0
            && evalOut.derivedInference?.proseFabricated === false;

        if (isReady) {
            readyCells += 1;
            starsCovered.add(starId);
            palacesCovered.add(palaceId);
            if (evalOut.chartContext.voChinhDieu) voChinhDieuTargetCellsCount += 1;
            if (evalOut.majorStarContext.releasedMajorCount > 0) cellsWithReleasedMajorContextCount += 1;
            totalReleasedMajorCitationsCount += evalOut.majorStarContext.releasedMajorCount;
        } else {
            failedCells += 1;
        }

        results.push({
            cellId,
            starId,
            palaceId,
            witnessId: witness.witnessId,
            ok: evalOut.ok,
            ready: isReady,
            evaluationStatus: evalOut.evaluationStatus,
            starPresentInTargetPalace: evalOut.chartContext?.starPresentInTargetPalace ?? false,
            generalUnitId: evalOut.generalStarGate?.unitId ?? null,
            generalContentDigest: evalOut.generalStarGate?.contentDigest ?? null,
            voChinhDieu: evalOut.chartContext?.voChinhDieu ?? null,
            occupyingMajorCount: evalOut.majorStarContext?.occupyingMajorStarsCount ?? 0,
            releasedMajorCount: evalOut.majorStarContext?.releasedMajorCount ?? 0,
            releasedMajorUnitIds: evalOut.majorStarContext?.releasedMajorUnitIds ?? [],
            supportingDominantPolarity: evalOut.generalStarGate?.supportingPolarityNature?.dominantThemePolarity ?? null,
            outputDigest: evalOut.outputDigest ?? null,
        });
    }

    const publicV3CountAfter = typeof v3Runtime.releasedCount === 'function' ? v3Runtime.releasedCount() : null;
    const publicV3CountDelta = (publicV3CountBefore !== null && publicV3CountAfter !== null)
        ? publicV3CountAfter - publicV3CountBefore
        : 0;

    const batchCore = {
        ...LEVEL_C_GOVERNANCE_LOCKS,
        schema: LEVEL_C_BATCH_SCHEMA,
        ok: crashes === 0 && failedCells === 0 && readyCells === LEVEL_C_TOTAL_CELLS && publicV3CountDelta === 0,
        basis: LEVEL_C_BASIS,
        cells139Digest: LEVEL_C_139_CELLS_DIGEST,
        totalCells: CATALOG.cells139.length,
        evaluatedCells: results.length,
        readyCells,
        failedCells,
        crashes,
        uniqueWitnessChartsUsed: witnessesUsed.size,
        uniqueStarsCovered: starsCovered.size,
        palacesCoveredCount: palacesCovered.size,
        palacesCovered: [...palacesCovered].sort(),
        voChinhDieuTargetCellsCount,
        cellsWithReleasedMajorContextCount,
        totalReleasedMajorCitationsCount,
        publicV3CountBefore,
        publicV3CountAfter,
        publicV3CountDelta,
        results,
    };

    const batchDigest = sha256Hex(canonicalJson(batchCore));
    return deepFreeze({
        ...batchCore,
        batchDigest,
    });
}
