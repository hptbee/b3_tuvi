// Private dry-run evaluator for the integration hub.
// Takes real B3 chart inputs and returns structured results showing what works,
// what's blocked, and what's disputed.
// Zero public HTTP exposure; publication strictly WITHHELD; interpretationAllowed strictly false.
import { types } from 'node:util';
import { createHash } from 'node:crypto';

import {
    evaluatePrivateStructural,
    INTEGRATION_HUB_VERSION,
    INTEGRATION_HUB_GOVERNANCE_LOCKS,
    AUTHORITY_CONTEXT,
    SCHOOL_PROFILES_V3_EXT,
    DEFAULT_V1_SCHOOL_PROFILE_ID,
    castLocalChart,
    LOCAL_PROFILE,
} from './index.js';

import { isPlainRecord, snapshotData } from '../../src/knowledge/semantics/plainSnapshot.js';
import { deepFreeze, hashCanonical } from '../formationParity/comparativeBounds.js';

const FORBIDDEN_PROTOTYPE_KEYS = Object.freeze(new Set(['__proto__', 'constructor', 'prototype']));

const DRY_RUN_VERSION = 'b3.private-integration-hub-dry-run/1';

const INPUT_LIMITS = Object.freeze({
    nodes: 1024,
    depth: 8,
    keys: 64,
    string: 512,
    allowUndefined: false,
    truncate: false,
});

function safeProp(obj, key) {
    if (obj === null || typeof obj !== 'object' || types.isProxy(obj) || FORBIDDEN_PROTOTYPE_KEYS.has(key)) {
        return { ok: false, present: false, value: undefined };
    }
    try {
        const d = Object.getOwnPropertyDescriptor(obj, key);
        if (!d) return { ok: true, present: false, value: undefined };
        if (d.get !== undefined || d.set !== undefined) return { ok: false, present: true, value: undefined };
        return { ok: true, present: true, value: d.value };
    } catch {
        return { ok: false, present: false, value: undefined };
    }
}

/**
 * Dry-run evaluator that takes birth data, casts a natal chart,
 * and runs the full hub pipeline.
 *
 * @param {object} birthInput - Birth data: { day, month, year, hour, gender }
 * @param {object} [options] - Options: { schoolProfileId, authorityContext }
 * @returns {object} Frozen, deterministic structured dry-run result
 */
export function dryRunEvaluate(birthInput, options) {
    // ---- Input validation ----
    const inputSnap = snapshotData(birthInput, INPUT_LIMITS);
    if (!inputSnap.ok || !isPlainRecord(inputSnap.value)) {
        return deepFreeze({
            ok: false,
            version: DRY_RUN_VERSION,
            ...INTEGRATION_HUB_GOVERNANCE_LOCKS,
            status: 'NOT_EVALUABLE',
            reasonCode: 'INVALID_BIRTH_INPUT',
            reasonCodes: Object.freeze(['INVALID_BIRTH_INPUT']),
            birthInput: null,
            chart: null,
            hubResult: null,
            summary: null,
        });
    }

    const safeInput = inputSnap.value;

    // Validate required birth fields
    const dayProp = safeProp(safeInput, 'day');
    const monthProp = safeProp(safeInput, 'month');
    const yearProp = safeProp(safeInput, 'year');
    const hourProp = safeProp(safeInput, 'hour');
    const genderProp = safeProp(safeInput, 'gender');

    if (
        !dayProp.ok || !dayProp.present
        || !monthProp.ok || !monthProp.present
        || !yearProp.ok || !yearProp.present
        || !hourProp.ok || !hourProp.present
        || !genderProp.ok || !genderProp.present
    ) {
        return deepFreeze({
            ok: false,
            version: DRY_RUN_VERSION,
            ...INTEGRATION_HUB_GOVERNANCE_LOCKS,
            status: 'NOT_EVALUABLE',
            reasonCode: 'MISSING_BIRTH_FIELDS',
            reasonCodes: Object.freeze(['MISSING_BIRTH_FIELDS']),
            birthInput: Object.freeze({ ...safeInput }),
            chart: null,
            hubResult: null,
            summary: null,
        });
    }

    // ---- Cast natal chart ----
    let castResult;
    try {
        castResult = castLocalChart({
            day: dayProp.value,
            month: monthProp.value,
            year: yearProp.value,
            hour: hourProp.value,
            gender: genderProp.value,
        });
    } catch (err) {
        return deepFreeze({
            ok: false,
            version: DRY_RUN_VERSION,
            ...INTEGRATION_HUB_GOVERNANCE_LOCKS,
            status: 'NOT_EVALUABLE',
            reasonCode: err.message || 'CHART_CAST_FAILED',
            reasonCodes: Object.freeze([err.message || 'CHART_CAST_FAILED']),
            birthInput: Object.freeze({ ...safeInput }),
            chart: null,
            hubResult: null,
            summary: null,
        });
    }

    // ---- Resolve options ----
    const optSnap = snapshotData(options ?? {}, INPUT_LIMITS);
    const opts = optSnap.ok && isPlainRecord(optSnap.value) ? optSnap.value : {};

    const schoolProp = safeProp(opts, 'schoolProfileId');
    const schoolProfileId = schoolProp.ok && schoolProp.present
        ? schoolProp.value
        : DEFAULT_V1_SCHOOL_PROFILE_ID;

    const authProp = safeProp(opts, 'authorityContext');
    const authorityContext = authProp.ok && authProp.present && isPlainRecord(authProp.value)
        ? authProp.value
        : {};

    // ---- Run hub pipeline ----
    const hubResult = evaluatePrivateStructural(castResult.normalizedChart, {
        schoolProfileId,
        authorityContext,
    });

    // ---- Build summary ----
    const sectionSummaries = {};
    if (hubResult.sections) {
        for (const [key, section] of Object.entries(hubResult.sections)) {
            sectionSummaries[key] = {
                ok: section.ok,
                status: section.status,
                reasonCode: section.reasonCode,
                authorityStatus: section.authorityStatus || 'UNKNOWN',
                blocked: section.status === 'UNRESOLVED' || section.status === 'BLOCKED',
                disputed: section.status === 'PARTIAL',
            };
        }
    }

    const blockedSections = Object.entries(sectionSummaries)
        .filter(([, s]) => s.blocked)
        .map(([k]) => k);

    const evaluatedSections = Object.entries(sectionSummaries)
        .filter(([, s]) => s.ok)
        .map(([k]) => k);

    const disputedSections = Object.entries(sectionSummaries)
        .filter(([, s]) => s.disputed)
        .map(([k]) => k);

    return deepFreeze({
        ok: hubResult.ok,
        version: DRY_RUN_VERSION,
        ...INTEGRATION_HUB_GOVERNANCE_LOCKS,
        status: hubResult.ok ? 'EVALUATED' : 'PARTIAL',
        reasonCode: hubResult.reasonCode,
        reasonCodes: hubResult.reasonCodes,
        birthInput: Object.freeze({
            day: dayProp.value,
            month: monthProp.value,
            year: yearProp.value,
            hour: hourProp.value,
            gender: genderProp.value,
        }),
        chart: Object.freeze({
            profile: LOCAL_PROFILE,
            schoolProfileId,
        }),
        hubResult,
        summary: Object.freeze({
            totalSections: Object.keys(sectionSummaries).length,
            evaluatedCount: evaluatedSections.length,
            blockedCount: blockedSections.length,
            disputedCount: disputedSections.length,
            evaluatedSections: Object.freeze([...evaluatedSections]),
            blockedSections: Object.freeze([...blockedSections]),
            disputedSections: Object.freeze([...disputedSections]),
            sectionSummaries: Object.freeze(sectionSummaries),
            authorityContext: hubResult.authorityContext,
        }),
    });
}

export { DRY_RUN_VERSION };
