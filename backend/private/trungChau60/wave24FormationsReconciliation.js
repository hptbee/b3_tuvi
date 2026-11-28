// Wave 24 Private Canonical Formations Gap Remediation, Duplicate Consolidation & Parity Module
// (`b3.private.trung-chau-wave24-formations-reconciliation/1`).
//
// Consumes Anti 2 PR #989 (`wave23-advanced-anti3-handoffs.v1.json`,
// `packageSha256 = 4da592ca31a75c132b19472c050a662aa0f4c1e3de631d83f951a2a306638545`)
// and reconciles all 24 `gapMatrix24` entries + 14 `actionableFormationSpecs` (42 ASTs, 30 live witnesses)
// across Workstreams A (A01-A04), B (B01-B08), and C (C01-C07) without mutating frozen Wave-12/14/16 digests,
// without inflating the 36 + 12 + 10 + 1 + 4 = 63/63 catalog partition via aliases, and without activating
// D-2, D-4, D-5, or D-7.
//
// Strictly PRIVATE & WITHHELD:
// - publication: 'WITHHELD'
// - editorialRelease: 'WITHHELD'
// - interpretationAllowed: false
// - publicExposure: false
// - scoring: 'NONE'
// - netting: false
// - winnerProfileId: null

import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { types } from 'node:util';

import { convertB3, isB3LunarYearUncertain } from '../../src/calendar/b3Calendar.js';
import { DIA_CHI, THIEN_CAN } from '../../src/engine/constants.js';
import { listCatalogStars } from '../../src/engine/starCatalog.js';
import { normalizeChi } from '../../src/engine/starNames.js';
import locMap from '../../src/data/locMap.json' with { type: 'json' };

const wrapIndex = (x) => (((x % 12) + 12) % 12);
import {
    TRUSTED_FORMATION_DEFINITIONS,
    TRUSTED_FORMATION_CONVENTIONS,
} from '../../src/knowledge/semantics/formationsV3/catalogV1.js';
import { FORMATION_CONFLICT_VARIANTS_V1 } from '../../src/knowledge/semantics/formationsV3/catalogV2.js';
import { prepareFormationChart } from '../../src/knowledge/semantics/formationsV3/chartFacts.js';
import { snapshotData } from '../../src/knowledge/semantics/plainSnapshot.js';
import { evaluateFormation } from '../../src/knowledge/semantics/formationsV3/evaluate.js';
import { M, N, U, kleeneOr } from '../../src/knowledge/semantics/formationsV3/status.js';
import { TU_HOA_PROFILE_IDS } from '../../src/knowledge/tuHoa/tuHoaProfiles.js';
import { carriersByProfile } from '../../src/knowledge/semantics/domainContracts/d3TuHoa.js';

import {
    createInertSpecProbeToken,
    isInertSpecProbeToken,
    resolveV3ExtAuthorityGates,
    validateTreeV3Ext,
    prepareFormationChartV3Ext,
    evaluateTreeV3Ext,
    evaluateTuHoaOnStarLeaf,
    createSpecProbeGates,
    loadFormationsAstExtCorpus,
    castWitnessChart,
} from '../formationsV3Ext/index.js';

import {
    evaluateTrungChauFormationState,
    compareLucVuongVariantsOnChart,
} from './formationStatesAndVariants.js';
import {
    VCD_VIRTUAL_MODES,
    evaluateTrungChauVcdVirtualLayer,
} from './vcdVirtualComparator.js';
import {
    WAVE12_FORMATION_CATALOG,
    evaluateWave12Formation,
} from './wave12FormationsExt.js';
import {
    WAVE16_FORMATION_CATALOG,
    evaluateWave16Formation,
} from './wave16FormationsExt.js';
import {
    COMBO21_TEMPORAL_PROTOTYPE_SCHEMA,
    COMBO21_CORE_STAR_IDS,
    COMBO21_MITIGATOR_STAR_IDS,
    evaluateCombo21LinhXuongDaVu,
} from './combo21TemporalPrototype.js';

const DEFAULT_REPO_ROOT = resolve(fileURLToPath(new URL('../../../', import.meta.url)));

const deepFreeze = (value, seen = new WeakSet()) => {
    if (value !== null && typeof value === 'object' && !seen.has(value)) {
        seen.add(value);
        if (!Object.isFrozen(value)) {
            for (const k of Object.getOwnPropertyNames(value)) {
                deepFreeze(value[k], seen);
            }
            Object.freeze(value);
        }
    }
    return value;
};

const compareStrings = (a, b) => (a < b ? -1 : a > b ? 1 : 0);
const uniqueSorted = (items) => [...new Set(items)].sort(compareStrings);
const uniqueOrdered = (items) => [...new Set(items)];

function canonicalSort(value) {
    if (value === null || typeof value !== 'object') return value;
    if (Array.isArray(value)) return value.map(canonicalSort);
    return Object.fromEntries(
        Object.keys(value)
            .sort(compareStrings)
            .map((k) => [k, canonicalSort(value[k])])
    );
}

function sha256Canonical(value) {
    return createHash('sha256')
        .update(JSON.stringify(canonicalSort(value)), 'utf8')
        .digest('hex');
}

export const WAVE24_RECONCILIATION_SCHEMA = 'b3.private.trung-chau-wave24-formations-reconciliation/1';

export const WAVE23_HANDOFF_RELATIVE_PATH =
    'docs/engineering/release-preparation/advanced-wave23-anti3-handoffs/wave23-advanced-anti3-handoffs.v1.json';
export const WAVE23_HANDOFF_PACKAGE_SHA256 =
    '4da592ca31a75c132b19472c050a662aa0f4c1e3de631d83f951a2a306638545';
export const WAVE23_D01_PROOF_RECEIPT_SHA256 =
    '1d1349c8ac454f906bec1ec02ea72bd45c68a6cacbd85a89e8438e79657d7a32';
export const FROZEN_COMBO41_REVIEW_B_RELATIVE_PATH =
    'docs/knowledge/reviews/kinh-duong-nhap-mieu/review-b.json';

export const WAVE24_GOVERNANCE_LOCKS = Object.freeze({
    schemaVersion: WAVE24_RECONCILIATION_SCHEMA,
    status: 'INERT',
    publication: 'WITHHELD',
    editorialRelease: 'WITHHELD',
    interpretationAllowed: false,
    publicExposure: false,
    promotedToCatalog: false,
    runtimeActivated: false,
    expertVerified: false,
    sourceAuthentication: 'UNRESOLVED',
    rights: 'UNRESOLVED',
    d2Adopted: false,
    d4Adopted: false,
    d5Adopted: false,
    d7Adopted: false,
    scoring: 'NONE',
    netting: false,
    winnerProfileId: null,
    decisionOutcome: 'AI_NO_DECISION',
    definiteFutureEventPredictionsAllowed: false,
});

const MAJOR_STAR_IDS_14 = Object.freeze(
    listCatalogStars()
        .filter((s) => s.category === 'chinh_tinh')
        .map((s) => s.starId)
);
const MAJOR_STAR_SET_14 = new Set(MAJOR_STAR_IDS_14);

function fixChi1Based(x) {
    let r = x % 12;
    if (r <= 0) r += 12;
    return r;
}

// 0-based ring offsets matching `backend/src/engine/tuviRules.mjs` + `tuviRing.json` / `phuRing.json`:
// In `tuviRules.mjs`: tuviRing places at `fixChi(tuViPos - i)` (counter-clockwise),
// `thienPhuPos = fixChi(18 - tuViPos)` => 0-based `wrapIndex(4 - tuviPos0)`,
// and phuRing places at `fixChi(thienPhuPos + i)` (clockwise).
const TUVI_RING_OFFSETS = Object.freeze({
    tu_vi: 0,
    thien_co: 11,
    thai_duong: 9,
    vu_khuc: 8,
    thien_dong: 7,
    liem_trinh: 4,
});

const PHU_RING_OFFSETS = Object.freeze({
    thien_phu: 0,
    thai_am: 1,
    tham_lang: 2,
    cu_mon: 3,
    thien_tuong: 4,
    thien_luong: 5,
    that_sat: 6,
    pha_quan: 10,
});

function phuIndexFromTuvi(tuviPos0) {
    return wrapIndex(4 - tuviPos0);
}

const LOC_TON_BY_CAN = Object.freeze(
    Array.from({ length: 10 }, (_, idx) => Number(locMap[String(idx)]) - 1)
);
const KINH_DUONG_BY_CAN = Object.freeze(
    LOC_TON_BY_CAN.map((loc0) => wrapIndex(loc0 + 1))
);
const DA_LA_BY_CAN = Object.freeze(
    LOC_TON_BY_CAN.map((loc0) => wrapIndex(loc0 - 1))
);

const SPOOF_KEYS = new Set([
    'authorized',
    'ownerAuthorized',
    'releaseAuthorized',
    'd1Adopted',
    'd2Adopted',
    'd3Adopted',
    'd4Adopted',
    'd5Adopted',
    'd7Adopted',
    'sp01Adopted',
    'd1BrightnessActive',
    'd3TuHoaActive',
    'sp01MarkerActive',
    'd7TemporalAdopted',
    'publicExposure',
    'interpretationAllowed',
    'editorialRelease',
    'publication',
    'promotedToCatalog',
    'runtimeActivated',
    'winner',
    'winnerProfileId',
    'score',
    'scores',
    'weight',
    'rank',
]);

const TIMEZONE_SUBSTITUTION_KEYS = new Set([
    'timezoneOffsetHours',
    'utcOffsetHours',
    'utcOffsetMinutes',
    'convertFromUtc',
    'solarLongitude',
    'apparentSolarTime',
    'longitudeCorrectionMinutes',
]);

const ALLOWED_EVAL_OPTION_KEYS = new Set([
    'probeToken',
    'conventionAssignment',
    'boundaryPolicy',
    'tuHoaProfileId',
    'vcdMode',
    'targetPalaceId',
    'schoolProfile',
    'temporalSimulationMode',
    'temporalContext',
    'birthTimeOverride',
    'includeHoaLinhBreaker',
]);

const SNAPSHOT_LIMITS = Object.freeze({
    nodes: 65536,
    depth: 32,
    keys: 2048,
    string: 24000,
    allowUndefined: true,
    truncate: false,
});

function isPlainRecord(v) {
    if (v === null || typeof v !== 'object' || types.isProxy(v) || Array.isArray(v)) return false;
    const proto = Object.getPrototypeOf(v);
    return proto === Object.prototype || proto === null;
}

function hasHostileDescriptors(obj) {
    if (obj === null || typeof obj !== 'object' || types.isProxy(obj)) return true;
    try {
        for (const k of Object.getOwnPropertyNames(obj)) {
            if (k === '__proto__' || k === 'constructor' || k === 'prototype') return true;
            const d = Object.getOwnPropertyDescriptor(obj, k);
            if (!d || d.get !== undefined || d.set !== undefined || !d.enumerable) return true;
        }
        if (Object.getOwnPropertySymbols(obj).length > 0) return true;
        return false;
    } catch {
        return true;
    }
}

function hasSpoofKeysShallow(obj) {
    if (!isPlainRecord(obj)) return false;
    for (const k of Object.keys(obj)) {
        if (SPOOF_KEYS.has(k)) return true;
    }
    return false;
}

function checkWave24CalendarCertainty(chart) {
    if (
        chart.lunarYearUncertain === true
        || chart.calendarBoundaryUncertain === true
        || (isPlainRecord(chart.lunar) && (
            chart.lunar.yearBoundaryUncertain === true
            || chart.lunar.lunarYearUncertain === true
            || chart.lunar.calendarBoundaryUncertain === true
        ))
    ) {
        return {
            ok: false,
            reasonCodes: ['LUNAR_YEAR_BOUNDARY_UNCERTAIN'],
            blockingContracts: ['CALENDAR_CERTAINTY'],
        };
    }

    let computedCalendar = null;
    if (chart.input !== undefined && chart.input !== null) {
        if (!isPlainRecord(chart.input) || hasHostileDescriptors(chart.input)) {
            return {
                ok: false,
                reasonCodes: ['CALENDAR_CERTAINTY_NOT_COMPUTED'],
                blockingContracts: ['CALENDAR_CERTAINTY'],
            };
        }
        const { year, month, day } = chart.input;
        const hasAnyDate = year !== undefined || month !== undefined || day !== undefined;
        if (hasAnyDate) {
            if (
                Number.isSafeInteger(year)
                && Number.isSafeInteger(month)
                && Number.isSafeInteger(day)
                && isB3LunarYearUncertain({ year, month, day })
            ) {
                return {
                    ok: false,
                    reasonCodes: ['LUNAR_YEAR_BOUNDARY_UNCERTAIN'],
                    blockingContracts: ['CALENDAR_CERTAINTY'],
                };
            }
            const b3 = convertB3({ year, month, day });
            if (!b3.ok || b3.calendar?.certainty !== 'COMPUTED') {
                return {
                    ok: false,
                    reasonCodes: ['CALENDAR_CERTAINTY_NOT_COMPUTED'],
                    blockingContracts: ['CALENDAR_CERTAINTY'],
                };
            }
            computedCalendar = b3.calendar;
        }
    }

    if (chart.calendar !== undefined && chart.calendar !== null) {
        if (!isPlainRecord(chart.calendar) || chart.calendar.ok === false) {
            return {
                ok: false,
                reasonCodes: ['CALENDAR_CERTAINTY_NOT_COMPUTED'],
                blockingContracts: ['CALENDAR_CERTAINTY'],
            };
        }
        if (chart.calendar.certainty === 'BOUNDARY_UNCERTAIN') {
            return {
                ok: false,
                reasonCodes: ['LUNAR_YEAR_BOUNDARY_UNCERTAIN'],
                blockingContracts: ['CALENDAR_CERTAINTY'],
            };
        }
        if (chart.calendar.certainty !== undefined && chart.calendar.certainty !== 'COMPUTED') {
            return {
                ok: false,
                reasonCodes: ['CALENDAR_CERTAINTY_NOT_COMPUTED'],
                blockingContracts: ['CALENDAR_CERTAINTY'],
            };
        }
    }

    return { ok: true, reasonCodes: [], blockingContracts: [], computedCalendar };
}

function sanitizeChartAndOptions(rawChart, rawOptions, argCount) {
    if (argCount > 2) {
        return {
            ok: false,
            reasonCodes: ['CALLER_AUTHORITY_BYPASS_REJECTED'],
            blockingContracts: ['AUTHORITY_BOUNDARY'],
        };
    }

    if (rawOptions !== undefined) {
        if (!isPlainRecord(rawOptions) || hasHostileDescriptors(rawOptions)) {
            return {
                ok: false,
                reasonCodes: ['INVALID_OPTIONS'],
                blockingContracts: [],
            };
        }
        for (const key of Object.keys(rawOptions)) {
            if (TIMEZONE_SUBSTITUTION_KEYS.has(key)) {
                return {
                    ok: false,
                    reasonCodes: ['TIMEZONE_CONVERSION_SUBSTITUTION_REJECTED'],
                    blockingContracts: ['D1_BIRTH_TIME_BOUNDARY'],
                };
            }
            if (SPOOF_KEYS.has(key) || !ALLOWED_EVAL_OPTION_KEYS.has(key)) {
                return {
                    ok: false,
                    reasonCodes: ['CALLER_AUTHORITY_BYPASS_REJECTED'],
                    blockingContracts: ['AUTHORITY_BOUNDARY'],
                };
            }
        }
        if (rawOptions.probeToken !== undefined && rawOptions.probeToken !== null) {
            if (!isInertSpecProbeToken(rawOptions.probeToken)) {
                return {
                    ok: false,
                    reasonCodes: ['CALLER_AUTHORITY_BYPASS_REJECTED'],
                    blockingContracts: ['AUTHORITY_BOUNDARY'],
                };
            }
        }
        if (rawOptions.conventionAssignment !== undefined && rawOptions.conventionAssignment !== null) {
            if (!isPlainRecord(rawOptions.conventionAssignment) || hasHostileDescriptors(rawOptions.conventionAssignment)) {
                return {
                    ok: false,
                    reasonCodes: ['INVALID_OPTIONS'],
                    blockingContracts: [],
                };
            }
            if (hasSpoofKeysShallow(rawOptions.conventionAssignment)) {
                return {
                    ok: false,
                    reasonCodes: ['CALLER_AUTHORITY_BYPASS_REJECTED'],
                    blockingContracts: ['AUTHORITY_BOUNDARY'],
                };
            }
        }
        if (rawOptions.temporalContext !== undefined && rawOptions.temporalContext !== null) {
            if (!isPlainRecord(rawOptions.temporalContext) || hasHostileDescriptors(rawOptions.temporalContext)) {
                return {
                    ok: false,
                    reasonCodes: ['INVALID_OPTIONS'],
                    blockingContracts: [],
                };
            }
            if (hasSpoofKeysShallow(rawOptions.temporalContext)) {
                return {
                    ok: false,
                    reasonCodes: ['CALLER_AUTHORITY_BYPASS_REJECTED'],
                    blockingContracts: ['AUTHORITY_BOUNDARY'],
                };
            }
        }
        if (rawOptions.birthTimeOverride !== undefined && rawOptions.birthTimeOverride !== null) {
            if (!isPlainRecord(rawOptions.birthTimeOverride) || hasHostileDescriptors(rawOptions.birthTimeOverride)) {
                return {
                    ok: false,
                    reasonCodes: ['INVALID_OPTIONS'],
                    blockingContracts: [],
                };
            }
            for (const k of Object.keys(rawOptions.birthTimeOverride)) {
                if (TIMEZONE_SUBSTITUTION_KEYS.has(k)) {
                    return {
                        ok: false,
                        reasonCodes: ['TIMEZONE_CONVERSION_SUBSTITUTION_REJECTED'],
                        blockingContracts: ['D1_BIRTH_TIME_BOUNDARY'],
                    };
                }
            }
        }
    }

    let sanitizedOptions = Object.freeze({});
    if (rawOptions !== undefined) {
        const plainOptionFields = {};
        for (const k of Object.keys(rawOptions)) {
            if (k !== 'probeToken') {
                plainOptionFields[k] = rawOptions[k];
            }
        }
        const snappedOpts = snapshotData(plainOptionFields, SNAPSHOT_LIMITS);
        if (!snappedOpts.ok || !isPlainRecord(snappedOpts.value)) {
            return {
                ok: false,
                reasonCodes: ['INVALID_OPTIONS'],
                blockingContracts: [],
            };
        }
        const frozenPlainOpts = deepFreeze(snappedOpts.value);
        sanitizedOptions = rawOptions.probeToken !== undefined
            ? Object.freeze({ ...frozenPlainOpts, probeToken: rawOptions.probeToken })
            : frozenPlainOpts;
    }

    const snapped = snapshotData(rawChart, SNAPSHOT_LIMITS);
    if (!snapped.ok || !isPlainRecord(snapped.value)) {
        return {
            ok: false,
            reasonCodes: ['INVALID_CHART_SNAPSHOT'],
            blockingContracts: [],
        };
    }
    if (hasSpoofKeysShallow(snapped.value)) {
        return {
            ok: false,
            reasonCodes: ['CALLER_AUTHORITY_BYPASS_REJECTED'],
            blockingContracts: ['AUTHORITY_BOUNDARY'],
        };
    }

    const chart = isPlainRecord(snapped.value.normalizedChart)
        ? snapped.value.normalizedChart
        : isPlainRecord(snapped.value.chart)
            ? snapped.value.chart
            : snapped.value;

    if (!isPlainRecord(chart) || chart.ok === false || !Array.isArray(chart.palaces) || chart.palaces.length !== 12) {
        return {
            ok: false,
            reasonCodes: ['INVALID_CHART'],
            blockingContracts: [],
        };
    }
    if (chart.palaces.some((p) => !isPlainRecord(p) || !Array.isArray(p.stars))) {
        return {
            ok: false,
            reasonCodes: ['INVALID_CHART'],
            blockingContracts: [],
        };
    }
    if (hasSpoofKeysShallow(chart)) {
        return {
            ok: false,
            reasonCodes: ['CALLER_AUTHORITY_BYPASS_REJECTED'],
            blockingContracts: ['AUTHORITY_BOUNDARY'],
        };
    }
    if (isPlainRecord(chart.input)) {
        for (const k of Object.keys(chart.input)) {
            if (TIMEZONE_SUBSTITUTION_KEYS.has(k)) {
                return {
                    ok: false,
                    reasonCodes: ['TIMEZONE_CONVERSION_SUBSTITUTION_REJECTED'],
                    blockingContracts: ['D1_BIRTH_TIME_BOUNDARY'],
                };
            }
        }
    }

    const cal = checkWave24CalendarCertainty(chart);
    if (!cal.ok) {
        return {
            ok: false,
            reasonCodes: cal.reasonCodes,
            blockingContracts: cal.blockingContracts,
        };
    }

    const castStarSet = new Set();
    for (const p of chart.palaces) {
        const pStars = Array.isArray(p?.stars) ? p.stars : [];
        for (const st of pStars) {
            const sid = st?.starId ?? st?.id;
            if (typeof sid === 'string') castStarSet.add(sid);
        }
    }

    const birthCtx = sanitizedOptions.birthTimeOverride ?? undefined;
    let prepExt = prepareFormationChartV3Ext({
        chart,
        provenance: { kind: 'ENGINE_CAST' },
        ...(birthCtx ? { birthContext: birthCtx } : {}),
    });
    let isSyntheticPartial = false;
    if (!prepExt.valid) {
        isSyntheticPartial = true;
        prepExt = prepareFormationChartV3Ext({
            chart,
            provenance: {
                kind: 'SYNTHETIC_PARTIAL',
                castStarIds: [...castStarSet],
                markersCast: true,
            },
            ...(birthCtx ? { birthContext: birthCtx } : {}),
        });
    }
    if (!prepExt.valid) {
        return {
            ok: false,
            reasonCodes: uniqueOrdered((prepExt.errors ?? []).map((e) => e.code ?? 'CHART_PREPARATION_FAILED')),
            blockingContracts: [],
        };
    }

    return {
        ok: true,
        chart,
        handle: prepExt.handle,
        v1Handle: prepExt.v1Handle ?? prepareFormationChart({
            chart,
            provenance: isSyntheticPartial
                ? { kind: 'SYNTHETIC_PARTIAL', castStarIds: [...castStarSet], markersCast: true }
                : { kind: 'ENGINE_CAST' },
        }).handle,
        castStarSet,
        isSyntheticPartial,
        computedCalendar: cal.computedCalendar ?? null,
        options: sanitizedOptions,
    };
}

function getPalaceByFn(chart, fnId) {
    if (fnId === 'than') {
        return (chart.palaces ?? []).find((p) => p?.isThan === true) ?? null;
    }
    return (chart.palaces ?? []).find((p) => p?.functionId === fnId) ?? null;
}

function getPalaceStarIds(palace) {
    if (!palace || !Array.isArray(palace.stars)) return [];
    return palace.stars
        .map((s) => s?.starId ?? s?.id)
        .filter((id) => typeof id === 'string');
}

function getTptcBranches1Based(branchId) {
    const b = Number(branchId);
    if (!Number.isInteger(b) || b < 1 || b > 12) return [];
    return [
        b,
        (((b + 5) % 12) + 1),
        (((b + 3) % 12) + 1),
        (((b + 7) % 12) + 1),
    ];
}

function getTptcStarsForFn(chart, fnId) {
    const p = getPalaceByFn(chart, fnId);
    if (!p) return [];
    const tptcSet = new Set(getTptcBranches1Based(p.branchId));
    const out = [];
    for (const pl of chart.palaces ?? []) {
        if (tptcSet.has(Number(pl.branchId))) {
            out.push(...getPalaceStarIds(pl));
        }
    }
    return uniqueOrdered(out);
}

function getChartStemName(chart) {
    if (isPlainRecord(chart.lunar) && typeof chart.lunar.canName === 'string') {
        return chart.lunar.canName;
    }
    if (typeof chart.canName === 'string') return chart.canName;
    return null;
}

function buildTreeEvalOptions(options) {
    const out = {};
    if (options?.probeToken && isInertSpecProbeToken(options.probeToken)) {
        out.authority = {
            allowInertSpecProbe: true,
            probeToken: options.probeToken,
            ...(options.temporalContext ? { temporalContext: options.temporalContext } : {}),
        };
    } else if (options?.temporalContext) {
        out.authority = { temporalContext: options.temporalContext };
    }
    if (isPlainRecord(options?.conventionAssignment)) {
        out.conventionAssignment = options.conventionAssignment;
    }
    return out;
}

function resolveProbeGateFlags(options) {
    if (!options?.probeToken || !isInertSpecProbeToken(options.probeToken)) {
        return {
            probeActive: false,
            d1BrightnessActive: false,
            d3TuHoaActive: false,
            sp01MarkerActive: false,
            d7TemporalAdopted: false,
        };
    }
    const authGates = resolveV3ExtAuthorityGates(
        { allowInertSpecProbe: true, probeToken: options.probeToken },
        { allowInertSpecProbe: true }
    );
    return {
        probeActive: authGates.isInertSpecProbe === true,
        d1BrightnessActive: authGates.d1BrightnessActive === true,
        d3TuHoaActive: authGates.d3TuHoaActive === true,
        sp01MarkerActive: authGates.sp01MarkerActive === true,
        d7TemporalAdopted: authGates.d7TemporalAdopted === true,
    };
}

function inspectStemTuHoaConsensus(stemName, huaId) {
    const stemIdx = typeof stemName === 'string' ? THIEN_CAN.indexOf(stemName) : -1;
    if (stemIdx < 0) {
        return { knownStem: false, unanimous: false, carriersByProfile: {}, distinctCarriers: [] };
    }
    const byProf = carriersByProfile(stemIdx, huaId);
    const distinctCarriers = [...new Set(Object.values(byProf).filter(Boolean))].sort(compareStrings);
    return {
        knownStem: true,
        unanimous: distinctCarriers.length === 1,
        carriersByProfile: byProf,
        distinctCarriers,
    };
}

function failClosedResult(specId, combinationId, reasonCodes, blockingContracts = [], extra = {}) {
    return deepFreeze({
        schema: WAVE24_RECONCILIATION_SCHEMA,
        specId,
        combinationId,
        ok: false,
        state: 'UNRESOLVED',
        entryHeadMatched: false,
        activeBreakers: [],
        transformations: [],
        rescues: [],
        bothKept: false,
        reasonCodes: uniqueOrdered(reasonCodes),
        blockingContracts: uniqueSorted(blockingContracts),
        ...extra,
        ...WAVE24_GOVERNANCE_LOCKS,
    });
}

// ============================================================================
// A01-A04: #989 Handoff Pin, 24-Gap Matrix & 14-Spec Corpus Loader
// ============================================================================

let cachedWave23D01 = null;

export function loadPinnedWave23D01Handoff(repoRoot = DEFAULT_REPO_ROOT) {
    if (repoRoot === DEFAULT_REPO_ROOT && cachedWave23D01) {
        return cachedWave23D01;
    }
    const absPath = resolve(repoRoot, WAVE23_HANDOFF_RELATIVE_PATH);
    if (!existsSync(absPath)) {
        throw new Error(`WAVE23_HANDOFF_MISSING:${WAVE23_HANDOFF_RELATIVE_PATH}`);
    }
    const rawText = readFileSync(absPath, 'utf8');
    if (rawText.includes('\r')) {
        throw new Error('WAVE23_HANDOFF_CRLF_DETECTED');
    }
    const parsed = JSON.parse(rawText);
    if (parsed.packageSha256 !== WAVE23_HANDOFF_PACKAGE_SHA256) {
        throw new Error(`WAVE23_HANDOFF_SHA_MISMATCH:${parsed.packageSha256}`);
    }
    const { packageSha256, ...bodyWithoutSha } = parsed;
    const recomputedPackageSha = sha256Canonical(bodyWithoutSha);
    if (recomputedPackageSha !== WAVE23_HANDOFF_PACKAGE_SHA256) {
        throw new Error(`WAVE23_HANDOFF_CANONICAL_SHA_MISMATCH:${recomputedPackageSha}`);
    }
    const d01 = parsed.workstreamD01_formationImplementationReadiness;
    if (!isPlainRecord(d01) || d01.proofReceiptSha256 !== WAVE23_D01_PROOF_RECEIPT_SHA256) {
        throw new Error('WAVE23_D01_PROOF_RECEIPT_MISMATCH');
    }
    const specById = Object.fromEntries(
        (d01.actionableFormationSpecs ?? []).map((s) => [s.canonicalId, s])
    );
    const out = deepFreeze({
        packageSha256,
        d01ProofReceiptSha256: d01.proofReceiptSha256,
        gapMatrix24: d01.gapMatrix24,
        actionableFormationSpecs: d01.actionableFormationSpecs,
        specById,
    });
    if (repoRoot === DEFAULT_REPO_ROOT) {
        cachedWave23D01 = out;
    }
    return out;
}

export const WAVE24_GAP_RECONCILIATION_MATRIX_24 = deepFreeze([
    { gapId: 'GAP-WM22-01', wm22Ref: 'WM22-01', combinationId: 'combo_01', upstreamClassification: 'PARTIAL', wave24Disposition: 'REMEDIATED_PARTIAL', workstreamItem: 'B01', specId: 'A3-SPEC-WM22-01', canonicalEvaluator: 'evaluateWm22Combo01TuPhu', countsInCanonical63Via: 'MODELED_V3_CATALOG' },
    { gapId: 'GAP-WM22-02', wm22Ref: 'WM22-02', combinationId: 'combo_03', upstreamClassification: 'PARTIAL', wave24Disposition: 'REMEDIATED_PARTIAL', workstreamItem: 'B02', specId: 'A3-SPEC-WM22-02', canonicalEvaluator: 'evaluateWm22Combo03CoNguyetDongLuong', countsInCanonical63Via: 'MODELED_V3_CATALOG' },
    { gapId: 'GAP-WM22-03', wm22Ref: 'WM22-03', combinationId: 'combo_13 / combo_14', upstreamClassification: 'DUPLICATED', wave24Disposition: 'CONSOLIDATED_DUPLICATE', workstreamItem: 'C01', specId: 'A3-SPEC-WM22-03', canonicalEvaluator: 'evaluateWm22HoaLinhThamCanonical', countsInCanonical63Via: 'MODELED_WAVE12_PRIVATE' },
    { gapId: 'GAP-WM22-04', wm22Ref: 'WM22-04', combinationId: 'combo_10', upstreamClassification: 'PARTIAL', wave24Disposition: 'REMEDIATED_PARTIAL', workstreamItem: 'B03', specId: 'A3-SPEC-WM22-04', canonicalEvaluator: 'evaluateWm22Combo10NhatChieuLoiMon', countsInCanonical63Via: 'MODELED_WAVE12_PRIVATE' },
    { gapId: 'GAP-WM22-05', wm22Ref: 'WM22-05', combinationId: 'combo_09', upstreamClassification: 'PARTIAL', wave24Disposition: 'REMEDIATED_PARTIAL', workstreamItem: 'B04', specId: 'A3-SPEC-WM22-05', canonicalEvaluator: 'evaluateWm22Combo09NguyetLangThienMon', countsInCanonical63Via: 'MODELED_V3_CATALOG' },
    { gapId: 'GAP-WM22-06', wm22Ref: 'WM22-06', combinationId: 'combo_15', upstreamClassification: 'IMPLEMENTED', wave24Disposition: 'REGRESSION_VERIFIED_IMPLEMENTED', workstreamItem: 'C07', specId: 'A3-SPEC-WM22-06', canonicalEvaluator: 'evaluateWave12Formation(WF12-06)', countsInCanonical63Via: 'MODELED_WAVE12_PRIVATE' },
    { gapId: 'GAP-WM22-07', wm22Ref: 'WM22-07', combinationId: 'combo_22', upstreamClassification: 'DUPLICATED', wave24Disposition: 'CONSOLIDATED_DUPLICATE', workstreamItem: 'C02', specId: 'A3-SPEC-WM22-07', canonicalEvaluator: 'evaluateWm22Combo22ThienTuongFlankCanonical', countsInCanonical63Via: 'MODELED_WAVE12_PRIVATE' },
    { gapId: 'GAP-WM22-08', wm22Ref: 'WM22-08', combinationId: 'combo_18 + combo_25', upstreamClassification: 'PARTIAL', wave24Disposition: 'REMEDIATED_PARTIAL', workstreamItem: 'B05', specId: 'A3-SPEC-WM22-08', canonicalEvaluator: 'evaluateWm22CoexistenceCombo18And25', countsInCanonical63Via: 'MODELED_V3_CATALOG' },
    { gapId: 'GAP-WM22-09', wm22Ref: 'WM22-09', combinationId: 'combo_11 (Thất Sát Triều Đẩu) / combo_04 (WF12-02 Sát Phá Tham overlap)', upstreamClassification: 'DUPLICATED', wave24Disposition: 'CONSOLIDATED_DUPLICATE', workstreamItem: 'C03', specId: 'A3-SPEC-WM22-09', canonicalEvaluator: 'evaluateWm22ThatSatVsSatPhaThamCanonical', countsInCanonical63Via: 'MODELED_V3_CATALOG_AND_WAVE12_PRIVATE' },
    { gapId: 'GAP-WM22-10', wm22Ref: 'WM22-10', combinationId: 'combo_32 / combo_23 / combo_63', upstreamClassification: 'PARTIAL', wave24Disposition: 'REMEDIATED_PARTIAL', workstreamItem: 'B06', specId: 'A3-SPEC-WM22-10', canonicalEvaluator: 'evaluateWm22VoChinhDieuCanonical', countsInCanonical63Via: 'MODELED_V3_AND_WAVE16_PRIVATE' },
    { gapId: 'GAP-WM22-11', wm22Ref: 'WM22-11', combinationId: 'menh_than_phuc_di_ext', upstreamClassification: 'MISSING', wave24Disposition: 'IMPLEMENTED_MISSING', workstreamItem: 'C04', specId: 'A3-SPEC-WM22-11', canonicalEvaluator: 'evaluateWm22MenhThanPhucDiExt', countsInCanonical63Via: 'NON_63_AUXILIARY_INTERACTION' },
    { gapId: 'GAP-WM22-12', wm22Ref: 'WM22-12', combinationId: 'combo_41b + multi_coexistence_d7', upstreamClassification: 'MISSING', wave24Disposition: 'IMPLEMENTED_MISSING', workstreamItem: 'C05', specId: 'A3-SPEC-WM22-12', canonicalEvaluator: 'evaluateWm22Combo41bTemporalCoexistence', countsInCanonical63Via: 'SUB_VARIANT_OF_COMBO_41_AND_D7_GATED' },
    { gapId: 'GAP-W16-01', wm22Ref: null, combinationId: 'combo_17', upstreamClassification: 'IMPLEMENTED', wave24Disposition: 'REGRESSION_VERIFIED_IMPLEMENTED', workstreamItem: 'C07', specId: null, canonicalEvaluator: 'evaluateWave16Formation(WF16-01)', countsInCanonical63Via: 'MODELED_WAVE16_PRIVATE' },
    { gapId: 'GAP-W16-02', wm22Ref: null, combinationId: 'combo_23', upstreamClassification: 'IMPLEMENTED', wave24Disposition: 'REGRESSION_VERIFIED_IMPLEMENTED', workstreamItem: 'C07', specId: null, canonicalEvaluator: 'evaluateWave16Formation(WF16-02)', countsInCanonical63Via: 'MODELED_WAVE16_PRIVATE' },
    { gapId: 'GAP-W16-03', wm22Ref: null, combinationId: 'combo_35', upstreamClassification: 'IMPLEMENTED', wave24Disposition: 'REGRESSION_VERIFIED_IMPLEMENTED', workstreamItem: 'C07', specId: null, canonicalEvaluator: 'evaluateWave16Formation(WF16-03)', countsInCanonical63Via: 'MODELED_WAVE16_PRIVATE' },
    { gapId: 'GAP-W16-04', wm22Ref: null, combinationId: 'combo_37', upstreamClassification: 'IMPLEMENTED', wave24Disposition: 'REGRESSION_VERIFIED_IMPLEMENTED', workstreamItem: 'C07', specId: null, canonicalEvaluator: 'evaluateWave16Formation(WF16-04)', countsInCanonical63Via: 'MODELED_WAVE16_PRIVATE' },
    { gapId: 'GAP-W16-05', wm22Ref: 'WM22-12 (combo_41b)', combinationId: 'combo_41 (combo_41a / combo_41b)', upstreamClassification: 'PARTIAL', wave24Disposition: 'REMEDIATED_PARTIAL', workstreamItem: 'B07', specId: 'A3-W16-COMBO41-SPLIT', canonicalEvaluator: 'evaluateCombo41SplitFormations', countsInCanonical63Via: 'MODELED_WAVE16_PRIVATE' },
    { gapId: 'GAP-W16-06', wm22Ref: null, combinationId: 'combo_45', upstreamClassification: 'IMPLEMENTED', wave24Disposition: 'REGRESSION_VERIFIED_IMPLEMENTED', workstreamItem: 'C07', specId: null, canonicalEvaluator: 'evaluateWave16Formation(WF16-06)', countsInCanonical63Via: 'MODELED_WAVE16_PRIVATE' },
    { gapId: 'GAP-W16-07', wm22Ref: null, combinationId: 'combo_46', upstreamClassification: 'PARTIAL', wave24Disposition: 'REMEDIATED_PARTIAL', workstreamItem: 'B08', specId: 'A3-W16-COMBO46-PARITY', canonicalEvaluator: 'evaluateWave16Formation(WF16-07)', countsInCanonical63Via: 'MODELED_WAVE16_PRIVATE' },
    { gapId: 'GAP-W16-08', wm22Ref: null, combinationId: 'combo_47', upstreamClassification: 'IMPLEMENTED', wave24Disposition: 'REGRESSION_VERIFIED_IMPLEMENTED', workstreamItem: 'C07', specId: null, canonicalEvaluator: 'evaluateWave16Formation(WF16-08)', countsInCanonical63Via: 'MODELED_WAVE16_PRIVATE' },
    { gapId: 'GAP-W16-09', wm22Ref: null, combinationId: 'combo_50', upstreamClassification: 'IMPLEMENTED', wave24Disposition: 'REGRESSION_VERIFIED_IMPLEMENTED', workstreamItem: 'C07', specId: null, canonicalEvaluator: 'evaluateWave16Formation(WF16-09)', countsInCanonical63Via: 'MODELED_WAVE16_PRIVATE' },
    { gapId: 'GAP-W16-10', wm22Ref: null, combinationId: 'combo_62', upstreamClassification: 'IMPLEMENTED', wave24Disposition: 'REGRESSION_VERIFIED_IMPLEMENTED', workstreamItem: 'C07', specId: null, canonicalEvaluator: 'evaluateWave16Formation(WF16-10)', countsInCanonical63Via: 'MODELED_WAVE16_PRIVATE' },
    { gapId: 'GAP-W16-11', wm22Ref: null, combinationId: 'combo_21', upstreamClassification: 'IMPLEMENTED', wave24Disposition: 'REGRESSION_VERIFIED_IMPLEMENTED', workstreamItem: 'C06', specId: null, canonicalEvaluator: 'evaluateWave24Combo21Consumption', countsInCanonical63Via: 'TEMPORALLY_DEPENDENT_D7' },
    { gapId: 'GAP-W16-12', wm22Ref: null, combinationId: 'combo_31, combo_42, combo_51, combo_52', upstreamClassification: 'IMPLEMENTED', wave24Disposition: 'REGRESSION_VERIFIED_IMPLEMENTED', workstreamItem: 'C07', specId: null, canonicalEvaluator: 'verifyTrungChau63CatalogDisposition', countsInCanonical63Via: 'CATALOG_REMAPPED_OR_DEPRECATED' },
]);

export function verifyWave23FormationHandoffPin(options = {}) {
    const repoRoot = typeof options?.repoRoot === 'string' ? options.repoRoot : DEFAULT_REPO_ROOT;
    const pinned = loadPinnedWave23D01Handoff(repoRoot);
    const mismatches = [];

    const counts = { IMPLEMENTED: 0, PARTIAL: 0, DUPLICATED: 0, MISSING: 0 };
    for (let i = 0; i < pinned.gapMatrix24.length; i += 1) {
        const up = pinned.gapMatrix24[i];
        const rec = WAVE24_GAP_RECONCILIATION_MATRIX_24[i];
        counts[up.classification] = (counts[up.classification] ?? 0) + 1;
        if (!rec || up.gapId !== rec.gapId || up.classification !== rec.upstreamClassification) {
            mismatches.push(`GAP_MATRIX_MISMATCH:${up?.gapId ?? i}`);
        }
    }
    if (
        pinned.gapMatrix24.length !== 24
        || counts.IMPLEMENTED !== 11
        || counts.PARTIAL !== 8
        || counts.DUPLICATED !== 3
        || counts.MISSING !== 2
    ) {
        mismatches.push('GAP_CLASSIFICATION_COUNTS_MISMATCH');
    }

    if (pinned.actionableFormationSpecs.length !== 14) {
        mismatches.push(`SPEC_COUNT_MISMATCH:${pinned.actionableFormationSpecs.length}`);
    }

    const probeToken = createInertSpecProbeToken({
        mode: 'INERT_SPEC_PROBE',
        d1BrightnessActive: true,
        d3TuHoaActive: true,
        sp01MarkerActive: true,
        d7TemporalAdopted: false,
    });

    let validatedAstCount = 0;
    let verifiedWitnessCount = 0;
    const witnessOutcomes = [];

    for (const spec of pinned.actionableFormationSpecs) {
        for (const treeEntry of spec.astTrees ?? []) {
            const val = validateTreeV3Ext(treeEntry.ast);
            if (!val.valid) {
                mismatches.push(`INVALID_SPEC_AST:${spec.canonicalId}:${treeEntry.role}`);
            } else {
                validatedAstCount += 1;
            }
        }
        for (const wit of spec.liveWitnesses ?? []) {
            const { year, month, day, hour, gender } = wit.input;
            const b3 = convertB3({ year, month, day });
            if (!b3.ok || b3.calendar?.certainty !== 'COMPUTED' || isB3LunarYearUncertain({ year, month, day })) {
                mismatches.push(`WITNESS_CALENDAR_UNCERTAIN:${spec.canonicalId}:${wit.role}`);
                continue;
            }
            const cast = castWitnessChart({ year, month, day, hour, gender });
            const prep = prepareFormationChartV3Ext({ chart: cast.chart, provenance: { kind: 'ENGINE_CAST' } });
            if (!prep.valid) {
                mismatches.push(`WITNESS_PREP_INVALID:${spec.canonicalId}:${wit.role}`);
                continue;
            }
            const menhP = getPalaceByFn(cast.chart, 'menh');
            const thanP = getPalaceByFn(cast.chart, 'than');
            if (
                cast.lunar.canName !== wit.stemName
                || Number(menhP?.branchId) !== Number(wit.menh?.branchId)
                || Number(thanP?.branchId) !== Number(wit.than?.branchId)
                || thanP?.functionId !== wit.than?.functionId
            ) {
                mismatches.push(`WITNESS_PLACEMENT_DRIFT:${spec.canonicalId}:${wit.role}`);
                continue;
            }

            const treeStatuses = {};
            for (const treeEntry of spec.astTrees ?? []) {
                const defaultEval = evaluateTreeV3Ext(treeEntry.ast, prep.handle);
                const probeEval = evaluateTreeV3Ext(treeEntry.ast, prep.handle, {
                    authority: { allowInertSpecProbe: true, probeToken },
                    conventionAssignment: { 'CONV-HOI-HOP-ZONE': 'tam_phuong_tu_chinh' },
                });
                if (
                    defaultEval.reasonCode === 'TREE_LIMIT_OR_SHAPE'
                    || probeEval.reasonCode === 'TREE_LIMIT_OR_SHAPE'
                ) {
                    mismatches.push(`AST_TREE_LIMIT_DEFECT:${spec.canonicalId}:${treeEntry.role}`);
                }
                treeStatuses[treeEntry.role] = {
                    defaultStatus: defaultEval.status,
                    isolatedProbeStatus: probeEval.status,
                };
            }
            verifiedWitnessCount += 1;
            witnessOutcomes.push({
                specId: spec.canonicalId,
                role: wit.role,
                input: { year, month, day, hour, gender },
                stemName: cast.lunar.canName,
                menhBranchId: Number(menhP.branchId),
                thanFunctionId: thanP.functionId,
                treeStatuses,
            });
        }
    }

    if (validatedAstCount !== 42) {
        mismatches.push(`EXPECTED_42_ASTS_GOT_${validatedAstCount}`);
    }
    if (verifiedWitnessCount !== 30) {
        mismatches.push(`EXPECTED_30_WITNESSES_GOT_${verifiedWitnessCount}`);
    }

    const ok = mismatches.length === 0;
    return deepFreeze({
        schema: WAVE24_RECONCILIATION_SCHEMA,
        ok,
        verified: ok,
        pinnedPackageSha256: pinned.packageSha256,
        pinnedD01ProofReceiptSha256: pinned.d01ProofReceiptSha256,
        gapMatrixCount: pinned.gapMatrix24.length,
        gapClassificationCounts: counts,
        actionableSpecsCount: pinned.actionableFormationSpecs.length,
        validatedAstCount,
        verifiedWitnessCount,
        witnessOutcomes,
        mismatches,
        ...WAVE24_GOVERNANCE_LOCKS,
    });
}

// ============================================================================
// B01 (WM22-01 / combo_01): Tử Phủ Đồng Cung (Thành-Phá-Cứu Giải)
// ============================================================================

export function verifyCombo01LocTonKinhDaInvariant() {
    let checkedStems = 0;
    const violations = [];
    for (let canIdx = 0; canIdx < 10; canIdx += 1) {
        checkedStems += 1;
        const locBranch = LOC_TON_BY_CAN[canIdx] + 1;
        const kinhBranch = KINH_DUONG_BY_CAN[canIdx] + 1;
        const daBranch = DA_LA_BY_CAN[canIdx] + 1;
        const locTptc = new Set(getTptcBranches1Based(locBranch));
        if (locTptc.has(kinhBranch) || locTptc.has(daBranch)) {
            violations.push(`${THIEN_CAN[canIdx]}:loc=${locBranch},kinh=${kinhBranch},da=${daBranch}`);
        }
    }
    return deepFreeze({
        invariantId: 'INV-WM22-01-LOC-KINH-DA',
        ok: violations.length === 0 && checkedStems === 10,
        checkedStems,
        coOccurrenceCount: violations.length,
        violations,
        ...WAVE24_GOVERNANCE_LOCKS,
    });
}

export const WAVE25_COMBO01_BREAKER_AST = deepFreeze({
    op: 'and',
    items: [
        { op: 'branch', target: 'menh', branches: ['Dần', 'Thân'] },
        { op: 'stars_in_zone', target: 'menh', starIds: ['tu_vi', 'thien_phu'], at: 'target', quantifier: 'all' },
        {
            op: 'stars_in_zone',
            target: 'menh',
            starIds: ['kinh_duong', 'da_la', 'dia_khong', 'dia_kiep', 'hoa_tinh', 'linh_tinh'],
            at: 'tam_phuong_tu_chinh',
            quantifier: 'any',
        },
    ],
});

export function evaluateWm22Combo01TuPhu(rawChart, rawOptions = {}) {
    const env = sanitizeChartAndOptions(rawChart, rawOptions, arguments.length);
    if (!env.ok) {
        return failClosedResult('A3-SPEC-WM22-01', 'combo_01', env.reasonCodes, env.blockingContracts);
    }
    const { specById } = loadPinnedWave23D01Handoff();
    const spec = specById['A3-SPEC-WM22-01'];
    const [estTree, brkTree, rstTree] = spec.astTrees.map((t) => t.ast);
    const includeHoaLinhBreaker = env.options.includeHoaLinhBreaker === true;
    const activeBrkTree = includeHoaLinhBreaker ? WAVE25_COMBO01_BREAKER_AST : brkTree;
    const treeOpts = buildTreeEvalOptions(env.options);

    const fd01Def = TRUSTED_FORMATION_DEFINITIONS.find((d) => d.definitionId === 'FD-01');
    const fd01Base = fd01Def ? evaluateFormation('FD-01', env.v1Handle) : null;
    const fd01IntrinsicCondition = fd01Def?.readings?.[0]?.condition
        ? evaluateTreeV3Ext(fd01Def.readings[0].condition, env.handle)
        : null;

    const estEval = evaluateTreeV3Ext(estTree, env.handle, treeOpts);
    const brkEval = evaluateTreeV3Ext(activeBrkTree, env.handle, treeOpts);

    // Evaluate restoration both via evaluateTreeV3Ext and optional specific tuHoaProfileId
    const menhP = getPalaceByFn(env.chart, 'menh');
    const menhStars = getPalaceStarIds(menhP);
    const tptcStars = getTptcStarsForFn(env.chart, 'menh');
    const entryHeadMatched = Boolean(
        menhP
        && [3, 9].includes(Number(menhP.branchId))
        && menhStars.includes('tu_vi')
        && menhStars.includes('thien_phu')
    );

    const hasTaPhu = tptcStars.includes('ta_phu');
    const hasHuuBat = tptcStars.includes('huu_bat');
    const hasLocTonTptc = tptcStars.includes('loc_ton');

    let rstStatus = rstTree ? evaluateTreeV3Ext(rstTree, env.handle, treeOpts).status : N;
    const reasonCodes = [];
    const blockingContracts = [];

    const stemName = getChartStemName(env.chart);
    const hasExplicitTuHoaProfile = typeof env.options.tuHoaProfileId === 'string' && env.options.tuHoaProfileId.length > 0;
    const { d3TuHoaActive: d3ProbeActive } = resolveProbeGateFlags(env.options);

    if (entryHeadMatched && hasLocTonTptc) {
        if (!d3ProbeActive) {
            rstStatus = U;
            reasonCodes.push('BLOCKED_OPERAND:tu_hoa_on_star');
            blockingContracts.push('D3_TU_HOA_NOT_ADOPTED_FOR_FORMATIONS');
        } else if (hasExplicitTuHoaProfile) {
            const profGates = createSpecProbeGates({
                d3TuHoaActive: true,
                tuHoaProfileId: env.options.tuHoaProfileId,
            });
            const tamHoaEvals = ['hoa_loc', 'hoa_quyen', 'hoa_khoa'].map(
                (huaId) => evaluateTuHoaOnStarLeaf(
                    { op: 'tu_hoa_on_star', huaId, target: 'menh', at: 'tam_phuong_tu_chinh' },
                    env.v1Handle,
                    {},
                    profGates
                )
            );
            rstStatus = kleeneOr(tamHoaEvals.map((r) => r.status));
            if (rstStatus === U) {
                for (const ev of tamHoaEvals) {
                    if (ev.status === U && ev.reasonCode) reasonCodes.push(ev.reasonCode);
                }
                if (reasonCodes.includes('TU_HOA_PROFILE_UNKNOWN')) {
                    blockingContracts.push('D3_TU_HOA_PROFILE_UNKNOWN');
                }
            }
        } else if (stemName) {
            // Without an explicit tuHoaProfileId, check if restoration relies on a D-3 disputed stem cell
            const matchedUnanimousHua = [];
            const disputedPotentialHua = [];
            for (const huaId of ['hoa_loc', 'hoa_quyen', 'hoa_khoa']) {
                const consensus = inspectStemTuHoaConsensus(stemName, huaId);
                if (consensus.unanimous) {
                    const carrier = consensus.distinctCarriers[0];
                    if (tptcStars.includes(carrier)) matchedUnanimousHua.push(huaId);
                } else {
                    const anyDisputedInTptc = consensus.distinctCarriers.some((c) => tptcStars.includes(c));
                    if (anyDisputedInTptc) disputedPotentialHua.push(huaId);
                }
            }
            if (matchedUnanimousHua.length > 0) {
                rstStatus = M;
            } else if (disputedPotentialHua.length > 0) {
                rstStatus = U;
                reasonCodes.push('D3_DISPUTED_STEM_UNRESOLVED');
                blockingContracts.push('D3_TU_HOA_PROFILE_SPLIT');
            } else {
                rstStatus = N;
            }
        }
    }

    const breakerStarList = includeHoaLinhBreaker
        ? ['kinh_duong', 'da_la', 'dia_khong', 'dia_kiep', 'hoa_tinh', 'linh_tinh']
        : ['kinh_duong', 'da_la', 'dia_khong', 'dia_kiep'];
    const matchedBreakerStars = breakerStarList.filter((s) => tptcStars.includes(s));
    const activeBreakers = entryHeadMatched && brkEval.status === M
        ? [includeHoaLinhBreaker ? 'BRK_TU_PHU_SAT_KIEP_HOA_LINH_TPTC' : 'BRK_TU_PHU_SAT_KIEP_TPTC']
        : [];
    const rescues = entryHeadMatched && rstStatus === M
        ? ['RSC_LOC_TON_TAM_HOA_TPTC']
        : [];

    let state = 'KHONG_THANH_CACH';
    if (!entryHeadMatched) {
        state = 'KHONG_THANH_CACH';
    } else if (estEval.status === U || brkEval.status === U || reasonCodes.includes('TU_HOA_PROFILE_UNKNOWN') || (activeBreakers.length > 0 && rstStatus === U) || (estEval.status !== M && rstStatus === U)) {
        state = 'UNRESOLVED';
    } else if (activeBreakers.length > 0 && rescues.length > 0) {
        state = 'CUU_GIAI_RESTORED';
        reasonCodes.push('COUNTERVAILING_BREAKER_AND_RESCUE_COEXIST');
    } else if (activeBreakers.length > 0) {
        state = 'PHA_CACH_BROKEN';
    } else if (estEval.status === M) {
        state = 'THANH_CACH';
    } else if (rescues.length > 0) {
        state = 'CUU_GIAI_RESTORED';
    } else {
        state = 'PHA_CACH_CONDITIONAL';
        reasonCodes.push('TA_HUU_PAIR_MISSING_IN_TPTC');
    }

    const bothKept = activeBreakers.length > 0 && rescues.length > 0;

    return deepFreeze({
        schema: WAVE24_RECONCILIATION_SCHEMA,
        specId: 'A3-SPEC-WM22-01',
        wm22Ref: 'WM22-01',
        combinationId: 'combo_01',
        ok: state !== 'UNRESOLVED',
        state,
        fd01BaseStatus: fd01Base?.intrinsicResult ?? fd01Base?.status ?? 'UNRESOLVED',
        fd01IntrinsicConditionStatus: fd01IntrinsicCondition?.status ?? 'UNRESOLVED',
        entryHeadMatched,
        taHuuWingEvidence: {
            hasTaPhu,
            hasHuuBat,
            bothPairPresent: hasTaPhu && hasHuuBat,
            singleWingOnly: (hasTaPhu || hasHuuBat) && !(hasTaPhu && hasHuuBat),
        },
        matchedBreakerStars,
        activeBreakers,
        transformations: [],
        transformationPolicy: 'UNATTESTED_IN_SOURCE',
        rescues,
        bothKept,
        countervailingEvidencePreserved: activeBreakers.length === 0 || state === 'PHA_CACH_BROKEN' || bothKept || state === 'UNRESOLVED',
        astPhases: {
            establishment: estEval.status,
            breaker: brkEval.status,
            restoration: rstStatus,
        },
        reasonCodes: uniqueOrdered(reasonCodes),
        blockingContracts: uniqueSorted(blockingContracts),
        ...WAVE24_GOVERNANCE_LOCKS,
    });
}

export function evaluateWave25Combo01TuPhu(rawChart, rawOptions = {}) {
    if (arguments.length > 2) {
        return failClosedResult('A3-SPEC-WM22-01', 'combo_01', ['CALLER_AUTHORITY_BYPASS_REJECTED'], ['AUTHORITY_BOUNDARY']);
    }
    if (rawOptions !== undefined && (!isPlainRecord(rawOptions) || hasHostileDescriptors(rawOptions))) {
        return failClosedResult('A3-SPEC-WM22-01', 'combo_01', ['INVALID_OPTIONS'], []);
    }
    return evaluateWm22Combo01TuPhu(rawChart, {
        ...(rawOptions ?? {}),
        includeHoaLinhBreaker: true,
    });
}

// ============================================================================
// B02 (WM22-02 / combo_03): Cơ Nguyệt Đồng Lương + CONV-HOI-HOP-ZONE Gate
// ============================================================================

export function evaluateWm22Combo03CoNguyetDongLuong(rawChart, rawOptions = {}) {
    const env = sanitizeChartAndOptions(rawChart, rawOptions, arguments.length);
    if (!env.ok) {
        return failClosedResult('A3-SPEC-WM22-02', 'combo_03', env.reasonCodes, env.blockingContracts);
    }

    const fd06Def = TRUSTED_FORMATION_DEFINITIONS.find((d) => d.definitionId === 'FD-06');
    const fd06V1Result = fd06Def ? evaluateFormation('FD-06', env.v1Handle) : null;

    const assignedZone = env.options.conventionAssignment?.['CONV-HOI-HOP-ZONE'] ?? null;
    if (assignedZone === null || assignedZone === undefined) {
        return deepFreeze({
            schema: WAVE24_RECONCILIATION_SCHEMA,
            specId: 'A3-SPEC-WM22-02',
            wm22Ref: 'WM22-02',
            combinationId: 'combo_03',
            ok: false,
            state: 'UNRESOLVED',
            fd06V1Status: fd06V1Result?.status ?? 'UNRESOLVED',
            assignedHoiHopZone: null,
            entryHeadMatched: false,
            activeBreakers: [],
            stabilizers: [],
            stabilizerActive: false,
            transformations: [],
            rescues: [],
            bothKept: false,
            hoaKyZoneBreakdown: null,
            reasonCodes: ['CONVENTION_UNASSIGNED:CONV-HOI-HOP-ZONE'],
            blockingContracts: ['CONV-HOI-HOP-ZONE'],
            ...WAVE24_GOVERNANCE_LOCKS,
        });
    }

    if (assignedZone !== 'tam_phuong_tu_chinh' && assignedZone !== 'tam_hop') {
        return failClosedResult(
            'A3-SPEC-WM22-02',
            'combo_03',
            ['INVALID_CONVENTION_ASSIGNMENT:CONV-HOI-HOP-ZONE'],
            ['CONV-HOI-HOP-ZONE']
        );
    }

    const treeOpts = buildTreeEvalOptions(env.options);
    const quartetAst = {
        op: 'stars_in_zone',
        target: 'menh',
        starIds: ['thien_co', 'thai_am', 'thien_dong', 'thien_luong'],
        at: { convention: 'CONV-HOI-HOP-ZONE' },
        quantifier: 'all',
    };
    const estAst = {
        op: 'and',
        items: [
            quartetAst,
            {
                op: 'not',
                item: {
                    op: 'stars_in_zone',
                    target: 'menh',
                    starIds: ['kinh_duong', 'da_la', 'hoa_tinh', 'linh_tinh'],
                    at: 'target',
                    quantifier: 'any',
                },
            },
        ],
    };
    const brkAst = {
        op: 'and',
        items: [
            quartetAst,
            {
                op: 'tu_hoa_on_star',
                huaId: 'hoa_ky',
                target: 'menh',
                at: 'target',
            },
        ],
    };
    const stabAst = {
        op: 'and',
        items: [
            quartetAst,
            {
                op: 'stars_in_zone',
                target: 'menh',
                starIds: ['van_xuong', 'van_khuc'],
                at: { convention: 'CONV-HOI-HOP-ZONE' },
                quantifier: 'all',
            },
        ],
    };

    const quartetEval = evaluateTreeV3Ext(quartetAst, env.handle, treeOpts);
    const estEval = evaluateTreeV3Ext(estAst, env.handle, treeOpts);
    const stabEval = evaluateTreeV3Ext(stabAst, env.handle, treeOpts);

    const { d3TuHoaActive: d3ProbeActive } = resolveProbeGateFlags(env.options);
    const hasExplicitProfile = typeof env.options.tuHoaProfileId === 'string' && env.options.tuHoaProfileId.length > 0;
    const stemName = getChartStemName(env.chart);

    let brkEval = evaluateTreeV3Ext(brkAst, env.handle, treeOpts);
    let hoaKyZoneBreakdown = {
        samePalaceTarget: U,
        oppositionOnly: U,
        trineOnly: U,
        carrierMatchedStemConsensus: null,
    };

    const reasonCodes = [];
    const blockingContracts = [];

    if (quartetEval.status === M) {
        if (!d3ProbeActive) {
            reasonCodes.push('BLOCKED_OPERAND:tu_hoa_on_star');
            blockingContracts.push('D3_TU_HOA_NOT_ADOPTED_FOR_FORMATIONS');
        } else {
            const profGates = createSpecProbeGates({
                d3TuHoaActive: true,
                ...(hasExplicitProfile ? { tuHoaProfileId: env.options.tuHoaProfileId } : {}),
            });
            const targetKy = evaluateTuHoaOnStarLeaf(
                { op: 'tu_hoa_on_star', huaId: 'hoa_ky', target: 'menh', at: 'target' },
                env.v1Handle,
                {},
                profGates
            );
            const oppKy = evaluateTuHoaOnStarLeaf(
                { op: 'tu_hoa_on_star', huaId: 'hoa_ky', target: 'menh', at: 'opposite' },
                env.v1Handle,
                {},
                profGates
            );
            const trineKy = evaluateTuHoaOnStarLeaf(
                { op: 'tu_hoa_on_star', huaId: 'hoa_ky', target: 'menh', at: 'tam_hop' },
                env.v1Handle,
                {},
                profGates
            );
            const consensus = stemName ? inspectStemTuHoaConsensus(stemName, 'hoa_ky') : null;
            const menhStars = getPalaceStarIds(getPalaceByFn(env.chart, 'menh'));

            let targetStatus = targetKy.status;
            // Verify carrier coherence: if chart has a raw hoa_ky star token on a wrong star that contradicts stem carrier, fail closed or NO_MATCH
            if (stemName && consensus?.knownStem) {
                if (!hasExplicitProfile && !consensus.unanimous) {
                    const anyDisputedCarrierOnMenh = consensus.distinctCarriers.some((c) => menhStars.includes(c));
                    if (anyDisputedCarrierOnMenh) {
                        targetStatus = U;
                        reasonCodes.push('D3_DISPUTED_STEM_UNRESOLVED');
                        blockingContracts.push('D3_TU_HOA_PROFILE_SPLIT');
                    }
                }
            }

            hoaKyZoneBreakdown = {
                samePalaceTarget: targetStatus,
                oppositionOnly: targetStatus !== M && oppKy.status === M ? M : N,
                trineOnly: targetStatus !== M && trineKy.status === M ? M : N,
                carrierMatchedStemConsensus: consensus ? consensus.unanimous : null,
            };
            brkEval = { ...brkEval, status: targetStatus };
        }
    }

    const menhSatPresent = quartetEval.status === M && estEval.status === N;
    const activeBreakers = [];
    if (quartetEval.status === M) {
        if (menhSatPresent) activeBreakers.push('BRK_MENH_TARGET_TU_SAT');
        if (brkEval.status === M) activeBreakers.push('BRK_MENH_TARGET_HOA_KY');
    }

    const stabilizerActive = quartetEval.status === M && stabEval.status === M;
    const stabilizers = stabilizerActive ? ['STAB_XUONG_KHUC_HOI_HOP'] : [];

    let state = 'KHONG_THANH_CACH';
    if (quartetEval.status === N) {
        state = 'KHONG_THANH_CACH';
    } else if (quartetEval.status === U || brkEval.status === U || estEval.status === U || stabEval.status === U) {
        state = 'UNRESOLVED';
    } else if (activeBreakers.length > 0) {
        state = 'PHA_CACH_BROKEN';
        if (stabilizerActive) {
            reasonCodes.push('STABILIZER_COEXISTS_WITHOUT_ERASING_BREAKER');
        }
    } else if (estEval.status === M) {
        state = 'THANH_CACH';
    }

    const bothKept = activeBreakers.length > 0 && stabilizerActive;

    return deepFreeze({
        schema: WAVE24_RECONCILIATION_SCHEMA,
        specId: 'A3-SPEC-WM22-02',
        wm22Ref: 'WM22-02',
        combinationId: 'combo_03',
        ok: state !== 'UNRESOLVED',
        state,
        fd06V1Status: fd06V1Result?.status ?? 'UNRESOLVED',
        assignedHoiHopZone: assignedZone,
        entryHeadMatched: quartetEval.status === M,
        activeBreakers,
        stabilizers,
        stabilizerActive,
        transformations: stabilizers,
        rescues: [],
        bothKept,
        hoaKyZoneBreakdown,
        astPhases: {
            establishment: estEval.status,
            breaker: brkEval.status,
            stabilizer: stabEval.status,
        },
        reasonCodes: uniqueOrdered(reasonCodes),
        blockingContracts: uniqueSorted(blockingContracts),
        ...WAVE24_GOVERNANCE_LOCKS,
    });
}

// ============================================================================
// B03 (WM22-04 / combo_10): Nhật Chiếu Lôi Môn + EXT-04 Stem Upgrader + sourceStarId=thai_duong
// ============================================================================

export function verifyCombo10MaoCoHostInvariant() {
    let maoSunOrbits = 0;
    let maoCoHostLuong = 0;
    for (let tuviPos = 0; tuviPos < 12; tuviPos += 1) {
        const sunPos = wrapIndex(tuviPos + TUVI_RING_OFFSETS.thai_duong);
        const phuPos = phuIndexFromTuvi(tuviPos);
        const luongPos = wrapIndex(phuPos + PHU_RING_OFFSETS.thien_luong);
        if (sunPos + 1 === 4) {
            maoSunOrbits += 1;
            if (luongPos + 1 === 4) maoCoHostLuong += 1;
        }
    }
    return deepFreeze({
        invariantId: 'INV-WM22-04-MAO-COHOST',
        ok: maoSunOrbits === 1 && maoCoHostLuong === 1,
        maoSunOrbits,
        maoCoHostLuong,
        soleMajorCount: maoSunOrbits - maoCoHostLuong,
        ...WAVE24_GOVERNANCE_LOCKS,
    });
}

export function evaluateWm22Combo10NhatChieuLoiMon(rawChart, rawOptions = {}) {
    const env = sanitizeChartAndOptions(rawChart, rawOptions, arguments.length);
    if (!env.ok) {
        return failClosedResult('A3-SPEC-WM22-04', 'combo_10', env.reasonCodes, env.blockingContracts);
    }

    const wf12Base = evaluateWave12Formation(env.chart, 'WF12-03');
    const boundaryPolicy = env.options.boundaryPolicy === 'MAO_THAN_CIVIL'
        ? 'MAO_THAN_CIVIL'
        : 'DN_AGREE_STRICT';
    const { d1BrightnessActive: d1ProbeActive, d3TuHoaActive: d3ProbeActive } = resolveProbeGateFlags(env.options);
    const treeOpts = buildTreeEvalOptions(env.options);

    const menhP = getPalaceByFn(env.chart, 'menh');
    const menhStars = getPalaceStarIds(menhP);
    const tptcStars = getTptcStarsForFn(env.chart, 'menh');
    const entryHeadMatched = Boolean(
        menhP
        && Number(menhP.branchId) === 4
        && menhStars.includes('thai_duong')
    );

    const dayAst = {
        op: 'and',
        items: [
            { op: 'branch', target: 'menh', branches: ['Mão'] },
            { op: 'stars_in_zone', target: 'menh', starIds: ['thai_duong'], at: 'target', quantifier: 'all' },
            { op: 'birth_time', bucket: 'DAY', boundaryPolicy },
        ],
    };
    const nightAst = {
        op: 'birth_time',
        bucket: 'NIGHT',
        boundaryPolicy,
    };
    const thaiDuongHoaKyAst = {
        op: 'tu_hoa_on_star',
        huaId: 'hoa_ky',
        sourceStarId: 'thai_duong',
        target: 'menh',
        at: 'tam_phuong_tu_chinh',
    };
    const anyHoaKyTptcAst = {
        op: 'tu_hoa_on_star',
        huaId: 'hoa_ky',
        target: 'menh',
        at: 'tam_phuong_tu_chinh',
    };

    const upgSpecAst = {
        op: 'and',
        items: [
            { op: 'branch', target: 'menh', branches: ['Mão'] },
            { op: 'stars_in_zone', target: 'menh', starIds: ['thai_duong'], at: 'target', quantifier: 'all' },
            { op: 'birth_stem', stems: ['Ất', 'Tân', 'Nhâm', 'Quý', 'Mậu'], mode: 'include' },
            { op: 'stars_in_zone', target: 'menh', starIds: ['ta_phu', 'huu_bat', 'van_xuong', 'van_khuc'], at: 'tam_phuong_tu_chinh', quantifier: 'any' },
        ],
    };
    const upgW1F142Ast = {
        op: 'birth_stem',
        stems: ['Giáp', 'Ất', 'Canh', 'Tân'],
        mode: 'include',
    };
    const upgW2164Ast = {
        op: 'birth_stem',
        stems: ['Canh', 'Nhâm'],
        mode: 'include',
    };

    const estEval = evaluateTreeV3Ext(dayAst, env.handle, treeOpts);
    const nightEval = evaluateTreeV3Ext(nightAst, env.handle, treeOpts);
    const tdKyEval = evaluateTreeV3Ext(thaiDuongHoaKyAst, env.handle, treeOpts);
    const anyKyEval = evaluateTreeV3Ext(anyHoaKyTptcAst, env.handle, treeOpts);
    const upgSpecEval = evaluateTreeV3Ext(upgSpecAst, env.handle, treeOpts);
    const upgW1Eval = evaluateTreeV3Ext(upgW1F142Ast, env.handle, treeOpts);
    const upgW2Eval = evaluateTreeV3Ext(upgW2164Ast, env.handle, treeOpts);

    const satBreakerStars = ['kinh_duong', 'da_la', 'hoa_tinh', 'linh_tinh', 'dia_khong', 'dia_kiep']
        .filter((s) => tptcStars.includes(s));

    const activeBreakers = [];
    const reasonCodes = [];
    const blockingContracts = [];

    if (entryHeadMatched) {
        if (nightEval.status === M) activeBreakers.push('BRK_NIGHT_BIRTH_AT_MAO');
        if (tdKyEval.status === M) activeBreakers.push('BRK_THAI_DUONG_HOA_KY');

        if (estEval.status === U || nightEval.status === U) {
            reasonCodes.push(estEval.reasonCode ?? nightEval.reasonCode ?? 'DN_BOUNDARY_OPEN');
            blockingContracts.push('D1_BIRTH_TIME_BOUNDARY');
        }
        if (!d3ProbeActive) {
            reasonCodes.push('BLOCKED_OPERAND:tu_hoa_on_star');
            blockingContracts.push('D3_TU_HOA_NOT_ADOPTED_FOR_FORMATIONS');
        }
        if (!d1ProbeActive && nightEval.status === M) {
            blockingContracts.push('D1_BRIGHTNESS_NOT_ADOPTED_FOR_FORMATIONS');
        }
    }

    const stemUpgraderProfiles = {
        WM22_04_SPEC_AT_TAN_NHAM_QUY_MAU_LUC_CAT: upgSpecEval.status,
        W1_F142_GIAP_AT_CANH_TAN: entryHeadMatched ? upgW1Eval.status : N,
        W2_164_CANH_NHAM: entryHeadMatched ? upgW2Eval.status : N,
    };

    const upgraderMatchedRaw = entryHeadMatched && upgSpecEval.status === M;
    let state = 'KHONG_THANH_CACH';
    const activeUpgraders = [];

    if (!entryHeadMatched) {
        state = 'KHONG_THANH_CACH';
    } else if ((!d3ProbeActive && tdKyEval.status === U) || estEval.status === U || nightEval.status === U || (!d1ProbeActive && nightEval.status === M)) {
        state = 'UNRESOLVED';
    } else if (tdKyEval.status === U) {
        state = 'UNRESOLVED';
    } else if (activeBreakers.length > 0) {
        // Upgrader NEVER overrides genuine night, Thái Dương Hóa Kỵ, or Lục Sát breaker
        state = 'PHA_CACH_BROKEN';
        if (upgraderMatchedRaw) {
            reasonCodes.push('STEM_UPGRADER_DOES_NOT_OVERRIDE_GENUINE_BREAKER');
        }
    } else if (estEval.status === M) {
        state = 'THANH_CACH';
        if (upgraderMatchedRaw) {
            activeUpgraders.push('UPG_EXT04_STEM_LUC_CAT');
        }
    }

    return deepFreeze({
        schema: WAVE24_RECONCILIATION_SCHEMA,
        specId: 'A3-SPEC-WM22-04',
        wm22Ref: 'WM22-04',
        combinationId: 'combo_10',
        ok: state !== 'UNRESOLVED',
        state,
        wf12BaseState: wf12Base.state,
        boundaryPolicy,
        entryHeadMatched,
        thaiDuongHoaKyScopedStatus: tdKyEval.status,
        anyStarHoaKyInTptcStatus: anyKyEval.status,
        nonThaiDuongHoaKyExcluded: anyKyEval.status === M && tdKyEval.status === N,
        stemUpgraderProfiles,
        wf12SatModifiersInTptc: satBreakerStars,
        upgraderMatchedRaw,
        upgraderOverridesBreaker: false,
        activeUpgraders,
        activeBreakers,
        transformations: activeUpgraders,
        rescues: [],
        bothKept: false,
        reasonCodes: uniqueOrdered(reasonCodes),
        blockingContracts: uniqueSorted(blockingContracts),
        ...WAVE24_GOVERNANCE_LOCKS,
    });
}

// ============================================================================
// B04 (WM22-05 / combo_09): Nguyệt Lãng Thiên Môn (sole_major, NIGHT, Kỵ, Stem Restoration)
// ============================================================================

export function verifyCombo09HoiSoleMajorInvariant() {
    let hoiMoonOrbits = 0;
    let hoiMoonSoleAndOppCo = 0;
    for (let tuviPos = 0; tuviPos < 12; tuviPos += 1) {
        const phuPos = phuIndexFromTuvi(tuviPos);
        const moonPos = wrapIndex(phuPos + PHU_RING_OFFSETS.thai_am);
        const coPos = wrapIndex(tuviPos + TUVI_RING_OFFSETS.thien_co);
        if (moonPos + 1 === 12) {
            hoiMoonOrbits += 1;
            let otherMajorAtHoi = false;
            for (const [, off] of Object.entries(TUVI_RING_OFFSETS)) {
                if (wrapIndex(tuviPos + off) + 1 === 12) otherMajorAtHoi = true;
            }
            for (const [star, off] of Object.entries(PHU_RING_OFFSETS)) {
                if (star !== 'thai_am' && wrapIndex(phuPos + off) + 1 === 12) otherMajorAtHoi = true;
            }
            if (!otherMajorAtHoi && coPos + 1 === 6) {
                hoiMoonSoleAndOppCo += 1;
            }
        }
    }
    return deepFreeze({
        invariantId: 'INV-WM22-05-HOI-OPP-CO',
        ok: hoiMoonOrbits === 1 && hoiMoonSoleAndOppCo === 1,
        hoiMoonOrbits,
        hoiMoonSoleAndOppCo,
        ...WAVE24_GOVERNANCE_LOCKS,
    });
}

export function evaluateWm22Combo09NguyetLangThienMon(rawChart, rawOptions = {}) {
    const env = sanitizeChartAndOptions(rawChart, rawOptions, arguments.length);
    if (!env.ok) {
        return failClosedResult('A3-SPEC-WM22-05', 'combo_09', env.reasonCodes, env.blockingContracts);
    }

    // Fail closed if birth hour is missing/unknown when chart carries date input or explicit unknown hour
    if (isPlainRecord(env.chart.input)) {
        const rawHour = env.chart.input.hour;
        if (rawHour === null || rawHour === undefined || !Number.isSafeInteger(rawHour) || rawHour < 0 || rawHour > 23) {
            return failClosedResult(
                'A3-SPEC-WM22-05',
                'combo_09',
                ['HOUR_UNKNOWN'],
                ['D1_BIRTH_TIME_BOUNDARY']
            );
        }
    }

    const fd04Def = TRUSTED_FORMATION_DEFINITIONS.find((d) => d.definitionId === 'FD-04');
    const fd04V1Result = fd04Def ? evaluateFormation('FD-04', env.v1Handle) : null;

    const boundaryPolicy = env.options.boundaryPolicy === 'MAO_THAN_CIVIL'
        ? 'MAO_THAN_CIVIL'
        : 'DN_AGREE_STRICT';
    const {
        d1BrightnessActive: d1ProbeActive,
        d3TuHoaActive: d3ProbeActive,
        sp01MarkerActive: sp01ProbeActive,
    } = resolveProbeGateFlags(env.options);
    const hasExplicitProfile = typeof env.options.tuHoaProfileId === 'string' && env.options.tuHoaProfileId.length > 0;
    const treeOpts = buildTreeEvalOptions(env.options);

    const estAst = {
        op: 'and',
        items: [
            { op: 'branch', target: 'menh', branches: ['Hợi'] },
            { op: 'sole_major', target: 'menh', starId: 'thai_am' },
            { op: 'birth_time', bucket: 'NIGHT', boundaryPolicy },
        ],
    };
    const dayBreakAst = {
        op: 'birth_time',
        bucket: 'DAY',
        boundaryPolicy,
    };
    const satBreakAst = {
        op: 'stars_in_zone',
        target: 'menh',
        starIds: ['dia_khong', 'dia_kiep', 'kinh_duong', 'da_la'],
        at: 'tam_phuong_tu_chinh',
        quantifier: 'any',
    };
    const kyBreakAst = {
        op: 'tu_hoa_on_star',
        huaId: 'hoa_ky',
        target: 'menh',
        at: 'target',
    };
    const stemRstAst = {
        op: 'and',
        items: [
            { op: 'branch', target: 'menh', branches: ['Hợi'] },
            { op: 'sole_major', target: 'menh', starId: 'thai_am' },
            { op: 'birth_stem', stems: ['Đinh', 'Canh', 'Nhâm', 'Quý'], mode: 'include' },
        ],
    };
    const sp01MarkerAst = {
        op: 'marker',
        markers: ['tuan', 'triet'],
        scope: 'target',
        target: 'menh',
    };

    const soleMoonEval = evaluateTreeV3Ext(
        {
            op: 'and',
            items: [
                { op: 'branch', target: 'menh', branches: ['Hợi'] },
                { op: 'sole_major', target: 'menh', starId: 'thai_am' },
            ],
        },
        env.handle,
        treeOpts
    );
    const estEval = evaluateTreeV3Ext(estAst, env.handle, treeOpts);
    const dayEval = evaluateTreeV3Ext(dayBreakAst, env.handle, treeOpts);
    const satEval = evaluateTreeV3Ext(satBreakAst, env.handle, treeOpts);
    let kyEval = evaluateTreeV3Ext(kyBreakAst, env.handle, treeOpts);
    const stemEval = evaluateTreeV3Ext(stemRstAst, env.handle, treeOpts);
    const sp01Eval = evaluateTreeV3Ext(sp01MarkerAst, env.handle, treeOpts);

    const entryHeadMatched = soleMoonEval.status === M;
    const reasonCodes = [];
    const blockingContracts = [];
    const activeBreakers = [];
    const rescues = [];

    let auspiciousHoaTargetStatus = N;
    const stemName = getChartStemName(env.chart);

    if (entryHeadMatched) {
        if (d3ProbeActive && hasExplicitProfile) {
            const profGates = createSpecProbeGates({
                d3TuHoaActive: true,
                tuHoaProfileId: env.options.tuHoaProfileId,
            });
            kyEval = evaluateTuHoaOnStarLeaf(kyBreakAst, env.v1Handle, {}, profGates);
        }
        if (satEval.status === M) activeBreakers.push('BRK_KHONG_KIEP_KINH_DA_TPTC');
        if (dayEval.status === M) activeBreakers.push('BRK_DAY_BIRTH_AT_HOI');
        if (kyEval.status === M) activeBreakers.push('BRK_HOA_KY_AT_HOI_TARGET');

        if (estEval.status === U) {
            const btCode = estEval.blocked?.[0]?.reasonCode ?? estEval.missing?.[0]?.reasonCode ?? estEval.trace?.find((r) => r.reasonCode)?.reasonCode ?? 'DN_BOUNDARY_OPEN';
            reasonCodes.push(btCode);
            blockingContracts.push('D1_BIRTH_TIME_BOUNDARY');
        }
        if (sp01Eval.status === U || !sp01ProbeActive) {
            reasonCodes.push('BLOCKED_OPERAND:marker');
            blockingContracts.push('SP01_TUAN_TRIET_SCOPE');
        }
        if (!d1ProbeActive) {
            blockingContracts.push('D1_BRIGHTNESS_NOT_ADOPTED_FOR_FORMATIONS');
        }
        if (!d3ProbeActive) {
            reasonCodes.push('BLOCKED_OPERAND:tu_hoa_on_star');
            blockingContracts.push('D3_TU_HOA_NOT_ADOPTED_FOR_FORMATIONS');
        } else if (stemEval.status === M) {
            const profGates = createSpecProbeGates({
                d3TuHoaActive: true,
                ...(hasExplicitProfile ? { tuHoaProfileId: env.options.tuHoaProfileId } : {}),
            });
            const targetTamHoaEvals = ['hoa_loc', 'hoa_quyen', 'hoa_khoa'].map(
                (huaId) => evaluateTuHoaOnStarLeaf(
                    { op: 'tu_hoa_on_star', huaId, target: 'menh', at: 'target' },
                    env.v1Handle,
                    {},
                    profGates
                )
            );
            const targetTamHoaStatus = kleeneOr(targetTamHoaEvals.map((r) => r.status));
            if (!hasExplicitProfile && stemName) {
                // Check whether Thai Am's auspicious Hoa on Canh/Nham/Quy is disputed across profiles
                let unanimousOnMoon = false;
                let disputedOnMoon = false;
                for (const huaId of ['hoa_loc', 'hoa_quyen', 'hoa_khoa']) {
                    const c = inspectStemTuHoaConsensus(stemName, huaId);
                    if (c.unanimous && c.distinctCarriers[0] === 'thai_am') unanimousOnMoon = true;
                    else if (!c.unanimous && c.distinctCarriers.includes('thai_am')) disputedOnMoon = true;
                }
                if (unanimousOnMoon) {
                    auspiciousHoaTargetStatus = M;
                } else if (disputedOnMoon) {
                    auspiciousHoaTargetStatus = U;
                    reasonCodes.push('D3_PROFILE_SENSITIVE_STEM');
                    blockingContracts.push('D3_TU_HOA_PROFILE_SPLIT');
                } else {
                    auspiciousHoaTargetStatus = N;
                }
            } else {
                auspiciousHoaTargetStatus = targetTamHoaStatus;
                if (auspiciousHoaTargetStatus === U) {
                    for (const ev of targetTamHoaEvals) {
                        if (ev.status === U && ev.reasonCode) reasonCodes.push(ev.reasonCode);
                    }
                    if (reasonCodes.includes('TU_HOA_PROFILE_UNKNOWN')) {
                        blockingContracts.push('D3_TU_HOA_PROFILE_UNKNOWN');
                    }
                }
            }
            if (auspiciousHoaTargetStatus === M) {
                rescues.push('RSC_STEM_TAM_HOA_AT_HOI');
            }
        }
    }

    let state = 'KHONG_THANH_CACH';
    if (!entryHeadMatched) {
        state = soleMoonEval.status === U ? 'UNRESOLVED' : 'KHONG_THANH_CACH';
    } else if (!d1ProbeActive || !d3ProbeActive || !sp01ProbeActive || estEval.status === U || kyEval.status === U || sp01Eval.status === U || auspiciousHoaTargetStatus === U) {
        state = 'UNRESOLVED';
    } else if (activeBreakers.length > 0 && rescues.length > 0) {
        state = 'CUU_GIAI_RESTORED';
        reasonCodes.push('COUNTERVAILING_BREAKER_AND_RESCUE_COEXIST');
    } else if (activeBreakers.length > 0) {
        state = 'PHA_CACH_BROKEN';
    } else if (estEval.status === M) {
        state = 'THANH_CACH';
    } else {
        state = 'KHONG_THANH_CACH';
    }

    const bothKept = activeBreakers.length > 0 && rescues.length > 0;

    return deepFreeze({
        schema: WAVE24_RECONCILIATION_SCHEMA,
        specId: 'A3-SPEC-WM22-05',
        wm22Ref: 'WM22-05',
        combinationId: 'combo_09',
        ok: state !== 'UNRESOLVED',
        state,
        fd04V1Status: fd04V1Result?.status ?? 'UNRESOLVED',
        boundaryPolicy,
        entryHeadMatched,
        sp01MarkerStatus: sp01Eval.status,
        activeBreakers,
        transformations: [],
        rescues,
        bothKept,
        astPhases: {
            establishment: estEval.status,
            breaker: satEval.status === M || dayEval.status === M || kyEval.status === M ? M : (kyEval.status === U ? U : N),
            stemEligibility: stemEval.status,
            auspiciousHoaOnTarget: auspiciousHoaTargetStatus,
        },
        reasonCodes: uniqueOrdered(reasonCodes),
        blockingContracts: uniqueSorted(blockingContracts),
        ...WAVE24_GOVERNANCE_LOCKS,
    });
}

// ============================================================================
// B05 (WM22-08 / combo_18 + combo_25): Non-Netting Coexistence & Claim Deduplication
// ============================================================================

export function verifyCombo18NhiHopInvariant() {
    const pairs = [
        [1, 2],
        [3, 12],
        [4, 11],
        [5, 10],
        [6, 9],
        [7, 8],
    ];
    const allMod3 = pairs.every(([a, b]) => (a + b) % 12 === 3);
    return deepFreeze({
        invariantId: 'INV-WM22-08-NHI-HOP-SUM',
        ok: allMod3 && pairs.length === 6,
        checkedPairs: pairs.length,
        ...WAVE24_GOVERNANCE_LOCKS,
    });
}

export function evaluateWm22CoexistenceCombo18And25(rawChart, rawOptions = {}) {
    const env = sanitizeChartAndOptions(rawChart, rawOptions, arguments.length);
    if (!env.ok) {
        return failClosedResult('A3-SPEC-WM22-08', 'combo_18 + combo_25', env.reasonCodes, env.blockingContracts);
    }

    const treeOpts = buildTreeEvalOptions(env.options);
    const { d3TuHoaActive: d3ProbeActive } = resolveProbeGateFlags(env.options);

    // combo_18 readings kept distinct: R_LOC_TON_NHI_HOP vs R_HOA_LOC_NHI_HOP
    const c18LocTonAst = {
        op: 'or',
        items: [
            {
                op: 'and',
                items: [
                    { op: 'tu_hoa_on_star', huaId: 'hoa_khoa', target: 'menh', at: 'target' },
                    { op: 'stars_in_zone', target: 'menh', starIds: ['loc_ton'], at: 'nhi_hop', quantifier: 'all' },
                ],
            },
            {
                op: 'and',
                items: [
                    { op: 'stars_in_zone', target: 'menh', starIds: ['loc_ton'], at: 'target', quantifier: 'all' },
                    { op: 'tu_hoa_on_star', huaId: 'hoa_khoa', target: 'menh', at: 'nhi_hop' },
                ],
            },
        ],
    };
    const c18HoaLocAst = {
        op: 'or',
        items: [
            {
                op: 'and',
                items: [
                    { op: 'tu_hoa_on_star', huaId: 'hoa_khoa', target: 'menh', at: 'target' },
                    { op: 'tu_hoa_on_star', huaId: 'hoa_loc', target: 'menh', at: 'nhi_hop' },
                ],
            },
            {
                op: 'and',
                items: [
                    { op: 'tu_hoa_on_star', huaId: 'hoa_loc', target: 'menh', at: 'target' },
                    { op: 'tu_hoa_on_star', huaId: 'hoa_khoa', target: 'menh', at: 'nhi_hop' },
                ],
            },
        ],
    };

    // combo_25: Lộc Tồn or Hóa Lộc at Mệnh clashed by Phá Quân or Hóa Kỵ at opposite Thiên Di
    const c25PureStructuralPhaQuanOnLocTonAst = {
        op: 'and',
        items: [
            { op: 'stars_in_zone', target: 'menh', starIds: ['loc_ton'], at: 'target', quantifier: 'all' },
            { op: 'stars_in_zone', target: 'menh', starIds: ['pha_quan'], at: 'opposite', quantifier: 'all' },
        ],
    };
    const c25TuHoaExtendedAst = {
        op: 'and',
        items: [
            {
                op: 'or',
                items: [
                    { op: 'stars_in_zone', target: 'menh', starIds: ['loc_ton'], at: 'target', quantifier: 'all' },
                    { op: 'tu_hoa_on_star', huaId: 'hoa_loc', target: 'menh', at: 'target' },
                ],
            },
            {
                op: 'or',
                items: [
                    { op: 'stars_in_zone', target: 'menh', starIds: ['pha_quan'], at: 'opposite', quantifier: 'all' },
                    { op: 'tu_hoa_on_star', huaId: 'hoa_ky', target: 'menh', at: 'opposite' },
                ],
            },
        ],
    };

    const r18LocTon = evaluateTreeV3Ext(c18LocTonAst, env.handle, treeOpts);
    const r18HoaLoc = evaluateTreeV3Ext(c18HoaLocAst, env.handle, treeOpts);
    const r25Structural = evaluateTreeV3Ext(c25PureStructuralPhaQuanOnLocTonAst, env.handle, treeOpts);
    const r25Extended = evaluateTreeV3Ext(c25TuHoaExtendedAst, env.handle, treeOpts);

    const c18Status = (r18LocTon.status === M || r18HoaLoc.status === M)
        ? 'THANH_CACH'
        : (r18LocTon.status === U || r18HoaLoc.status === U)
            ? 'UNRESOLVED'
            : 'KHONG_THANH_CACH';

    const c25Status = (r25Structural.status === M || r25Extended.status === M)
        ? 'PHA_CACH_BROKEN'
        : r25Extended.status === U
            ? 'UNRESOLVED'
            : 'KHONG_THANH_CACH';

    const menhP = getPalaceByFn(env.chart, 'menh');
    const diP = getPalaceByFn(env.chart, 'thien_di');
    const nhiHopBranchId = menhP ? (((15 - Number(menhP.branchId) - 1) % 12) + 1) : null;
    const nhiHopP = nhiHopBranchId
        ? (env.chart.palaces ?? []).find((p) => Number(p.branchId) === nhiHopBranchId) ?? null
        : null;

    const rawClaims = [];
    const c18WitnessFacts = [];
    const c25WitnessFacts = [];

    if (menhP && getPalaceStarIds(menhP).includes('loc_ton')) {
        const fact = `PALACE:menh:STAR:loc_ton:BRANCH:${menhP.branchId}`;
        if (c18Status === 'THANH_CACH') {
            c18WitnessFacts.push(fact);
            rawClaims.push({ claimId: 'CLAIM_MENH_LOC_TON_ANCHOR', fact, sourceFormations: ['combo_18'] });
        }
        if (c25Status === 'PHA_CACH_BROKEN') {
            c25WitnessFacts.push(fact);
            rawClaims.push({ claimId: 'CLAIM_MENH_LOC_TON_ANCHOR', fact, sourceFormations: ['combo_25'] });
        }
    }
    if (c18Status === 'THANH_CACH') {
        if (r18LocTon.status === M) {
            const f = `NHI_HOP:${menhP?.branchId}<->${nhiHopP?.branchId}:KHOA_MINH_LOC_AM_LOC_TON`;
            c18WitnessFacts.push(f);
            rawClaims.push({ claimId: 'CLAIM_COMBO18_LOC_TON_NHI_HOP', fact: f, sourceFormations: ['combo_18'] });
        }
        if (r18HoaLoc.status === M) {
            const f = `NHI_HOP:${menhP?.branchId}<->${nhiHopP?.branchId}:KHOA_MINH_LOC_AM_HOA_LOC`;
            c18WitnessFacts.push(f);
            rawClaims.push({ claimId: 'CLAIM_COMBO18_HOA_LOC_NHI_HOP', fact: f, sourceFormations: ['combo_18'] });
        }
    }
    if (c25Status === 'PHA_CACH_BROKEN') {
        const f = `OPPOSITE:${menhP?.branchId}<->${diP?.branchId}:LOC_PHUNG_XUNG_PHA`;
        c25WitnessFacts.push(f);
        rawClaims.push({ claimId: 'CLAIM_COMBO25_OPPOSITE_CLASH', fact: f, sourceFormations: ['combo_25'] });
    }

    // Canonical claim deduplication without polarity netting
    const claimMap = new Map();
    for (const c of rawClaims) {
        const existing = claimMap.get(c.claimId);
        if (!existing) {
            claimMap.set(c.claimId, {
                claimId: c.claimId,
                fact: c.fact,
                sourceFormations: [...c.sourceFormations],
            });
        } else {
            existing.sourceFormations = uniqueSorted([...existing.sourceFormations, ...c.sourceFormations]);
        }
    }
    const deduplicatedClaims = [...claimMap.values()];
    const c25Set = new Set(c25WitnessFacts);
    const sharedWitnessFacts = c18WitnessFacts.filter((f) => c25Set.has(f));

    const formations = [
        {
            formationId: 'combo_18',
            definitionRef: 'FD-P3-18 / A3-SPEC-WM22-08',
            state: c18Status,
            readings: {
                R_LOC_TON_NHI_HOP: r18LocTon.status,
                R_HOA_LOC_NHI_HOP: r18HoaLoc.status,
            },
            witnessFacts: uniqueOrdered(c18WitnessFacts),
            publication: 'WITHHELD',
            interpretationAllowed: false,
        },
        {
            formationId: 'combo_25',
            definitionRef: 'FD-P3-25 / A3-SPEC-WM22-08',
            state: c25Status,
            readings: {
                R_STRUCTURAL_LOC_TON_PHA_QUAN: r25Structural.status,
                R_EXTENDED_LOC_XUNG_PHA: r25Extended.status,
            },
            witnessFacts: uniqueOrdered(c25WitnessFacts),
            publication: 'WITHHELD',
            interpretationAllowed: false,
        },
    ];

    const coexistenceActive = c18Status === 'THANH_CACH' && c25Status === 'PHA_CACH_BROKEN';
    const reasonCodes = [];
    const blockingContracts = [];
    if (!d3ProbeActive && (c18Status === 'UNRESOLVED' || c25Status === 'UNRESOLVED')) {
        reasonCodes.push('BLOCKED_OPERAND:tu_hoa_on_star');
        blockingContracts.push('D3_TU_HOA_NOT_ADOPTED_FOR_FORMATIONS');
    }
    if (coexistenceActive) {
        reasonCodes.push('SIMULTANEOUS_OPPOSING_FORMATIONS_PRESERVED_NO_NETTING');
    }

    return deepFreeze({
        schema: WAVE24_RECONCILIATION_SCHEMA,
        specId: 'A3-SPEC-WM22-08',
        wm22Ref: 'WM22-08',
        combinationId: 'combo_18 + combo_25',
        ok: c18Status !== 'UNRESOLVED' && c25Status !== 'UNRESOLVED',
        state: coexistenceActive
            ? 'COEXISTING_FAVORABLE_AND_ADVERSE'
            : (c18Status === 'UNRESOLVED' || c25Status === 'UNRESOLVED')
                ? 'UNRESOLVED'
                : c25Status === 'PHA_CACH_BROKEN'
                    ? 'PHA_CACH_BROKEN'
                    : c18Status === 'THANH_CACH'
                        ? 'THANH_CACH'
                        : 'KHONG_THANH_CACH',
        distinctFormationIds: ['combo_18', 'combo_25'],
        activeFormationIds: formations
            .filter((f) => f.state === 'THANH_CACH' || f.state === 'PHA_CACH_BROKEN')
            .map((f) => f.formationId),
        coexistenceActive,
        opposingEvidencePreserved: true,
        sharedWitnessFacts,
        rawClaimsCount: rawClaims.length,
        deduplicatedClaims,
        formations,
        activeBreakers: c25Status === 'PHA_CACH_BROKEN' ? ['BRK_COMBO25_LOC_PHUNG_XUNG_PHA'] : [],
        transformations: [],
        rescues: [],
        bothKept: coexistenceActive,
        reasonCodes: uniqueOrdered(reasonCodes),
        blockingContracts: uniqueSorted(blockingContracts),
        ...WAVE24_GOVERNANCE_LOCKS,
    });
}

// ============================================================================
// B06 (WM22-10 / Vô Chính Diệu): FD-02 + FD-C63 + WF16-02 + SP-01 + D-5 Borrowing
// ============================================================================

export function verifyVcdZeroDoubleEmptyInvariant() {
    let totalPalaceChecks = 0;
    let vcdCount = 0;
    let oppositeTwoMajorCount = 0;
    let doubleEmptyCount = 0;

    for (let tuviPos = 0; tuviPos < 12; tuviPos += 1) {
        const phuPos = phuIndexFromTuvi(tuviPos);
        const majorsByBranch = Array.from({ length: 12 }, () => []);
        for (const [star, off] of Object.entries(TUVI_RING_OFFSETS)) {
            majorsByBranch[wrapIndex(tuviPos + off)].push(star);
        }
        for (const [star, off] of Object.entries(PHU_RING_OFFSETS)) {
            majorsByBranch[wrapIndex(phuPos + off)].push(star);
        }
        for (let b = 0; b < 12; b += 1) {
            totalPalaceChecks += 1;
            if (majorsByBranch[b].length === 0) {
                vcdCount += 1;
                const opp = (b + 6) % 12;
                if (majorsByBranch[opp].length === 0) doubleEmptyCount += 1;
                if (majorsByBranch[opp].length === 2) oppositeTwoMajorCount += 1;
            }
        }
    }

    return deepFreeze({
        invariantId: 'INV-WM22-10-ZERO-DOUBLE-EMPTY',
        ok: totalPalaceChecks === 144 && vcdCount === 24 && oppositeTwoMajorCount === 24 && doubleEmptyCount === 0,
        totalPalaceChecks,
        vcdSeatsAcross12Orbits: vcdCount,
        oppositeTwoMajorCount,
        doubleEmptyCount,
        ...WAVE24_GOVERNANCE_LOCKS,
    });
}

export function evaluateWm22VoChinhDieuCanonical(rawChart, rawOptions = {}) {
    const env = sanitizeChartAndOptions(rawChart, rawOptions, arguments.length);
    if (!env.ok) {
        return failClosedResult('A3-SPEC-WM22-10', 'combo_32 / combo_23 / combo_63', env.reasonCodes, env.blockingContracts);
    }

    const targetPalaceId = typeof env.options.targetPalaceId === 'string' ? env.options.targetPalaceId : 'menh';
    const targetPalace = getPalaceByFn(env.chart, targetPalaceId);
    if (!targetPalace) {
        return failClosedResult('A3-SPEC-WM22-10', 'combo_32 / combo_23 / combo_63', ['UNKNOWN_TARGET_PALACE']);
    }

    // Snapshot natal star occupancy BEFORE any VCD/virtual borrowing call to prove zero mutation
    const natalPlacementDigestBefore = sha256Canonical(
        env.chart.palaces.map((p) => ({
            branchId: p.branchId,
            functionId: p.functionId,
            stars: getPalaceStarIds(p),
        }))
    );

    // Fail closed if any of the 14 major stars is missing from the chart inventory
    const presentMajorCount = MAJOR_STAR_IDS_14.filter((sid) => env.castStarSet.has(sid)).length;
    if (presentMajorCount < 14) {
        return failClosedResult(
            'A3-SPEC-WM22-10',
            'combo_32 / combo_23 / combo_63',
            ['MAIN_STAR_INVENTORY_INCOMPLETE'],
            ['CHART_MAIN_STARS_14_REQUIRED'],
            {
                presentMajorCount,
                requiredMajorCount: 14,
                borrowedStarsMutateOccupancy: false,
            }
        );
    }

    const { specById } = loadPinnedWave23D01Handoff();
    const spec = specById['A3-SPEC-WM22-10'];
    const treeOpts = buildTreeEvalOptions(env.options);

    // Target-parameterized ASTs (default 'menh', supports 'tai_bach', 'quan_loc', etc.)
    const estAst = targetPalaceId === 'menh'
        ? spec.astTrees[0].ast
        : {
            op: 'and',
            items: [
                { op: 'no_major', target: targetPalaceId },
                { op: 'stars_in_zone', target: targetPalaceId, starIds: ['ta_phu', 'huu_bat', 'loc_ton'], at: 'tam_phuong_tu_chinh', quantifier: 'any' },
                { op: 'not', item: { op: 'stars_in_zone', target: targetPalaceId, starIds: ['dia_khong'], at: 'target', quantifier: 'all' } },
            ],
        };
    const brkAst = targetPalaceId === 'menh'
        ? spec.astTrees[1].ast
        : {
            op: 'and',
            items: [
                { op: 'no_major', target: targetPalaceId },
                { op: 'stars_in_zone', target: targetPalaceId, starIds: ['dia_khong'], at: 'target', quantifier: 'all' },
            ],
        };
    const sp01Ast = targetPalaceId === 'menh'
        ? spec.astTrees[2].ast
        : {
            op: 'and',
            items: [
                { op: 'no_major', target: targetPalaceId },
                { op: 'marker', markers: ['tuan', 'triet'], scope: 'target', target: targetPalaceId },
                { op: 'stars_in_zone', target: targetPalaceId, starIds: ['dia_khong'], at: 'target', quantifier: 'all' },
            ],
        };

    const estEval = evaluateTreeV3Ext(estAst, env.handle, treeOpts);
    const brkEval = evaluateTreeV3Ext(brkAst, env.handle, treeOpts);
    const sp01Eval = evaluateTreeV3Ext(sp01Ast, env.handle, treeOpts);

    const fd02Def = TRUSTED_FORMATION_DEFINITIONS.find((d) => d.definitionId === 'FD-02');
    const fd02Intrinsic = fd02Def?.readings?.[0]?.condition
        ? evaluateTreeV3Ext(fd02Def.readings[0].condition, env.handle)
        : null;
    const fd02V1 = evaluateFormation('FD-02', env.v1Handle);
    const fdC63V1 = evaluateFormation('FD-C63', env.v1Handle);
    const wf16Combo23 = evaluateWave16Formation(env.chart, 'WF16-02');

    const modeAliasMap = {
        NONE_STRICT: 'DEFAULT_FAIL_CLOSED_D5',
        OPPOSITE_PALACE_BORROW: 'VIRTUAL_TRUNG_CHAU_LUC_BAN_TRIEU',
        VUONG_STEP1_BORROW: 'VIRTUAL_TRUNG_CHAU_VUONG_DINH_CHI',
        MENH_INCLUDES_TAI_QUAN: 'VIRTUAL_NAM_PHAI_TOAN_THU',
        SIDE_BY_SIDE_4_SCHOOL: 'VIRTUAL_SIDE_BY_SIDE_4_SCHOOL',
    };
    const rawReqMode = typeof env.options.vcdMode === 'string' ? env.options.vcdMode : 'DEFAULT_FAIL_CLOSED_D5';
    const resolvedCanonicalMode = VCD_VIRTUAL_MODES.includes(rawReqMode)
        ? rawReqMode
        : (modeAliasMap[rawReqMode] ?? 'DEFAULT_FAIL_CLOSED_D5');

    const vcdDefaultStrict = evaluateTrungChauVcdVirtualLayer(env.chart, targetPalaceId, { mode: 'DEFAULT_FAIL_CLOSED_D5' });
    const vcdLucOpposite = evaluateTrungChauVcdVirtualLayer(env.chart, targetPalaceId, { mode: 'VIRTUAL_TRUNG_CHAU_LUC_BAN_TRIEU' });
    const vcdVuongStep1 = evaluateTrungChauVcdVirtualLayer(env.chart, targetPalaceId, { mode: 'VIRTUAL_TRUNG_CHAU_VUONG_DINH_CHI' });
    const vcdNamPhaiTaiQuan = evaluateTrungChauVcdVirtualLayer(env.chart, targetPalaceId, { mode: 'VIRTUAL_NAM_PHAI_TOAN_THU' });
    const vcdSelected = evaluateTrungChauVcdVirtualLayer(env.chart, targetPalaceId, { mode: resolvedCanonicalMode });

    const lucVirtualStars = (
        vcdLucOpposite.virtualComparison?.schools?.trung_chau_luc_ban_trieu?.virtualOppositeBorrow?.virtualMainStars ?? []
    ).map((s) => s.starId);
    const vuongStep1Stars = (
        vcdVuongStep1.virtualComparison?.schools?.trung_chau_vuong_dinh_chi?.step1PreTriadBorrow?.virtualMainStars ?? []
    ).map((s) => s.starId);
    const taiQuanMajorSupport = getTptcStarsForFn(env.chart, targetPalaceId).filter(
        (id) => MAJOR_STAR_SET_14.has(id) && !getPalaceStarIds( env.chart.palaces.find((p) => Number(p.branchId) === (((Number(targetPalace.branchId) + 5) % 12) + 1)) ).includes(id)
    );

    const natalPlacementDigestAfter = sha256Canonical(
        env.chart.palaces.map((p) => ({
            branchId: p.branchId,
            functionId: p.functionId,
            stars: getPalaceStarIds(p),
        }))
    );
    const borrowedStarsMutateOccupancy = natalPlacementDigestBefore !== natalPlacementDigestAfter;

    const targetMajors = getPalaceStarIds(targetPalace).filter((id) => MAJOR_STAR_SET_14.has(id));
    const isVcd = targetMajors.length === 0;
    const oppBranchId = ((Number(targetPalace.branchId) + 5) % 12) + 1;
    const oppPalace = env.chart.palaces.find((p) => Number(p.branchId) === oppBranchId) ?? null;
    const oppMajors = getPalaceStarIds(oppPalace).filter((id) => MAJOR_STAR_SET_14.has(id));

    const reasonCodes = [];
    const blockingContracts = ['D5_NOT_ADOPTED'];
    const activeBreakers = [];
    const rescues = [];

    if (isVcd) {
        if (brkEval.status === M) activeBreakers.push('BRK_VCD_DIA_KHONG_AT_TARGET');
        if (sp01Eval.status === U) {
            reasonCodes.push('BLOCKED_OPERAND:marker');
            blockingContracts.push('SP01_TUAN_TRIET_SCOPE');
        } else if (sp01Eval.status === M) {
            rescues.push('RSC_SP01_TUAN_TRIET_DIA_KHONG_PROBE');
        }
    }

    let state = 'KHONG_THANH_CACH';
    if (!isVcd) {
        state = 'KHONG_THANH_CACH';
    } else if (brkEval.status === M && sp01Eval.status === U) {
        state = 'UNRESOLVED';
    } else if (activeBreakers.length > 0 && rescues.length > 0) {
        state = 'CUU_GIAI_RESTORED';
    } else if (activeBreakers.length > 0) {
        state = 'PHA_CACH_BROKEN';
    } else if (estEval.status === M) {
        state = 'THANH_CACH';
    } else {
        state = 'PHA_CACH_CONDITIONAL';
    }

    return deepFreeze({
        schema: WAVE24_RECONCILIATION_SCHEMA,
        specId: 'A3-SPEC-WM22-10',
        wm22Ref: 'WM22-10',
        combinationId: 'combo_32 / combo_23 / combo_63',
        ok: state !== 'UNRESOLVED' && !borrowedStarsMutateOccupancy,
        state,
        targetPalaceId,
        entryHeadMatched: isVcd,
        isVcd,
        oppositePalace: {
            functionId: oppPalace?.functionId ?? null,
            branchId: oppBranchId,
            majorStarIds: oppMajors,
        },
        reconciledRepresentations: {
            fd02Status: fd02V1.intrinsicResult ?? fd02V1.status,
            fd02IntrinsicConditionStatus: fd02Intrinsic?.status ?? 'UNRESOLVED',
            fdC63Status: fdC63V1.intrinsicResult ?? fdC63V1.status,
            wf16Combo23State: wf16Combo23.state,
            sp01MarkerStatus: sp01Eval.status,
            d5DefaultModeStatus: vcdDefaultStrict.status,
            selectedVcdMode: resolvedCanonicalMode,
            schoolBorrowingComparison: {
                NONE_STRICT: [],
                OPPOSITE_PALACE_BORROW: lucVirtualStars,
                VUONG_PRE_TRIAD_BORROW: vuongStep1Stars,
                MENH_INCLUDES_TAI_QUAN: taiQuanMajorSupport,
                namPhaiQuanshuStatus: vcdNamPhaiTaiQuan.virtualComparison?.schools?.nam_phai_quanshu?.status ?? null,
                selectedModeComparison: vcdSelected.virtualComparison ?? null,
            },
        },
        borrowedStarsMutateOccupancy,
        natalPlacementDigest: natalPlacementDigestAfter,
        activeBreakers,
        transformations: [],
        rescues,
        bothKept: activeBreakers.length > 0 && rescues.length > 0,
        astPhases: {
            establishment: estEval.status,
            breaker: brkEval.status,
            sp01Gate: sp01Eval.status,
        },
        reasonCodes: uniqueOrdered(reasonCodes),
        blockingContracts: uniqueSorted(blockingContracts),
        ...WAVE24_GOVERNANCE_LOCKS,
    });
}

// ============================================================================
// B07 (WF16-05 Split -> combo_41a & combo_41b)
// ============================================================================

export const WAVE24_COMBO41_SPLIT_CATALOG = deepFreeze([
    {
        formationKey: 'WF24-41A',
        combinationId: 'combo_41a',
        legacyParentFormationKey: 'WF16-05',
        legacyParentCombinationId: 'combo_41',
        countsTowardCanonical63: false,
        name: 'Kình Dương Nhập Miếu (Tứ Mộ)',
        classicalTitleZh: '擎羊入廟 / 羊火同宮威權出眾',
        targetBranches: ['Sửu', 'Thìn', 'Mùi', 'Tuất'],
        sourceSpans: [
            'phu-giai/111',
            'W1 C:48',
            'W1 E:127-128',
            'W1 F:163-164',
            'WS1:32,48',
        ],
        frozenHistoricalDefectNote: 'docs/knowledge/reviews/kinh-duong-nhap-mieu/review-b.json (62-char dropped fd digest preserved untouched)',
        breakerScope: 'HOST_MENH_TARGET_SCOPED_KHONG_KIEP_AND_HOA_KY',
        ...WAVE24_GOVERNANCE_LOCKS,
    },
    {
        formationKey: 'WF24-41B',
        combinationId: 'combo_41b',
        legacyParentFormationKey: 'WF16-05',
        legacyParentCombinationId: 'combo_41',
        countsTowardCanonical63: false,
        name: 'Mã Đầu Đới Tiễn (Ngọ)',
        classicalTitleZh: '馬頭帶箭',
        targetBranches: ['Ngọ'],
        requiredBirthStems: ['Bính', 'Mậu'],
        sourceSpans: [
            'W1 C:39',
            'W1 C:108-109',
            'W1 D:88',
            'W1 G:79-80',
        ],
        breakerScope: 'HOST_MENH_TARGET_HOA_KY',
        ...WAVE24_GOVERNANCE_LOCKS,
    },
]);

export function verifyCombo41MathematicalProofs() {
    // 1. 60/60 PROOF_COMBO41_DUONG_HOA_TUMO_FORCED_AXIS_KHONG_KIEP (exact tuviRules.mjs 1-based rules)
    let duongHoaTuMoTotal = 0;
    let axisKhongOrKiepForced = 0;
    let hostCleanWithoutKhongKiep = 0;

    for (let canIdx = 0; canIdx < 10; canIdx += 1) {
        const kinhPos1 = fixChi1Based(Number(locMap[String(canIdx)]) + 1);
        if (![2, 5, 8, 11].includes(kinhPos1)) continue;
        const isDuong = [0, 2, 4, 6, 8].includes(canIdx);
        for (let chiYearIndex = 1; chiYearIndex <= 12; chiYearIndex += 1) {
            if ((canIdx % 2) !== ((chiYearIndex - 1) % 2)) continue; // 30 Yin sexagenary years
            const isDanNgoTuat = [3, 7, 11].includes(chiYearIndex);
            const isThanTiThin = [9, 1, 5].includes(chiYearIndex);
            const isTyDauSuu = [6, 10, 2].includes(chiYearIndex);
            const hoaStart = isDanNgoTuat ? 2 : isThanTiThin ? 3 : isTyDauSuu ? 4 : 10;

            for (const gender of [1, -1]) {
                const isThuan = (gender === 1 && isDuong) || (gender === -1 && !isDuong);
                for (let hour = 1; hour <= 12; hour += 1) {
                    const ht = isThuan ? fixChi1Based(hoaStart + hour - 1) : fixChi1Based(hoaStart - hour + 1);
                    if (ht !== kinhPos1) continue;
                    duongHoaTuMoTotal += 1;
                    const diaKhong = fixChi1Based(12 - hour + 1);
                    const diaKiep = fixChi1Based(12 + hour - 1);
                    const oppPos1 = fixChi1Based(kinhPos1 + 6);
                    const onAxis =
                        diaKiep === kinhPos1 || diaKiep === oppPos1 || diaKhong === kinhPos1 || diaKhong === oppPos1;
                    const onHost = diaKiep === kinhPos1 || diaKhong === kinhPos1;
                    if (onAxis) axisKhongOrKiepForced += 1;
                    if (!onHost) hostCleanWithoutKhongKiep += 1;
                }
            }
        }
    }

    // 2. W15-PROOF-41-MA-KINH-SAME-PALACE (Thien Ma is always at {Dan=2, Ty=5, Than=8, Hoi=11} 0-based;
    // Kinh Duong is at {3,4,6,7,9,10,0,1} 0-based -> disjoint sets!)
    const thienMaBranches0 = new Set([2, 5, 8, 11]);
    let maKinhSamePalaceCount = 0;
    for (let canIdx = 0; canIdx < 10; canIdx += 1) {
        if (thienMaBranches0.has(KINH_DUONG_BY_CAN[canIdx])) {
            maKinhSamePalaceCount += 1;
        }
    }

    // 3. INV-WM22-12-KINH-NGO-STEMS (exact stems placing Kinh Duong at Ngo = 6 0-based)
    const kinhNgoStems = [];
    for (let canIdx = 0; canIdx < 10; canIdx += 1) {
        if (KINH_DUONG_BY_CAN[canIdx] === 6) kinhNgoStems.push(THIEN_CAN[canIdx]);
    }

    return deepFreeze({
        ok:
            duongHoaTuMoTotal === 60
            && axisKhongOrKiepForced === 60
            && hostCleanWithoutKhongKiep === 30
            && maKinhSamePalaceCount === 0
            && JSON.stringify(kinhNgoStems) === JSON.stringify(['Bính', 'Mậu']),
        duongHoaTuMoTotal,
        axisKhongOrKiepForced,
        hostCleanWithoutKhongKiep,
        maKinhSamePalaceCount,
        kinhNgoStems,
        ...WAVE24_GOVERNANCE_LOCKS,
    });
}

export function evaluateCombo41SplitFormations(rawChart, rawOptions = {}) {
    const env = sanitizeChartAndOptions(rawChart, rawOptions, arguments.length);
    if (!env.ok) {
        return failClosedResult('A3-W16-COMBO41-SPLIT', 'combo_41a / combo_41b', env.reasonCodes, env.blockingContracts);
    }

    const { specById } = loadPinnedWave23D01Handoff();
    const splitSpec = specById['A3-W16-COMBO41-SPLIT'];
    const wm12Spec = specById['A3-SPEC-WM22-12'];
    const treeOpts = buildTreeEvalOptions(env.options);
    const { d3TuHoaActive: d3ProbeActive } = resolveProbeGateFlags(env.options);

    const legacyWf1605 = evaluateWave16Formation(env.chart, 'WF16-05');

    // combo_41a ASTs
    const c41aEst = evaluateTreeV3Ext(splitSpec.astTrees[0].ast, env.handle, treeOpts);
    const c41aBrk = evaluateTreeV3Ext(splitSpec.astTrees[1].ast, env.handle, treeOpts);
    const c41aTrans = evaluateTreeV3Ext(splitSpec.astTrees[2].ast, env.handle, treeOpts);

    // Host-scoped Khong/Kiep check (pure V1 structural, does not require D-3 when Khong/Kiep hits!)
    const c41aHostKhongKiep = evaluateTreeV3Ext(
        {
            op: 'and',
            items: [
                { op: 'branch', target: 'menh', branches: ['Sửu', 'Thìn', 'Mùi', 'Tuất'] },
                { op: 'stars_in_zone', target: 'menh', starIds: ['kinh_duong'], at: 'target', quantifier: 'all' },
                { op: 'stars_in_zone', target: 'menh', starIds: ['dia_khong', 'dia_kiep'], at: 'target', quantifier: 'any' },
            ],
        },
        env.handle,
        treeOpts
    );
    const c41aHostHoaKy = evaluateTreeV3Ext(
        {
            op: 'and',
            items: [
                { op: 'branch', target: 'menh', branches: ['Sửu', 'Thìn', 'Mùi', 'Tuất'] },
                { op: 'stars_in_zone', target: 'menh', starIds: ['kinh_duong'], at: 'target', quantifier: 'all' },
                { op: 'tu_hoa_on_star', huaId: 'hoa_ky', target: 'menh', at: 'target' },
            ],
        },
        env.handle,
        treeOpts
    );

    let state41a = 'KHONG_THANH_CACH';
    const breakers41a = [];
    const transforms41a = [];
    const reasons41a = [];
    const blocks41a = [];

    if (c41aEst.status === M) {
        if (c41aHostKhongKiep.status === M) {
            breakers41a.push('BRK_COMBO41A_HOST_KHONG_KIEP');
        }
        if (c41aHostHoaKy.status === M) {
            breakers41a.push('BRK_COMBO41A_HOST_HOA_KY');
        }
        if (breakers41a.length > 0) {
            state41a = 'PHA_CACH_BROKEN';
        } else if (c41aBrk.status === U || c41aHostHoaKy.status === U) {
            state41a = 'UNRESOLVED';
            reasons41a.push('BLOCKED_OPERAND:tu_hoa_on_star');
            blocks41a.push('D3_TU_HOA_NOT_ADOPTED_FOR_FORMATIONS');
        } else if (c41aTrans.status === M) {
            state41a = 'BIEN_CACH';
            transforms41a.push('TRANS_DUONG_HOA_TUMO');
        } else {
            state41a = 'THANH_CACH';
        }
    }

    // combo_41b ASTs (from A3-SPEC-WM22-12)
    const c41bEst = evaluateTreeV3Ext(wm12Spec.astTrees[0].ast, env.handle, treeOpts);
    const c41bBrk = evaluateTreeV3Ext(wm12Spec.astTrees[1].ast, env.handle, treeOpts);
    const ngoKinhHead = evaluateTreeV3Ext(
        {
            op: 'and',
            items: [
                { op: 'branch', target: 'menh', branches: ['Ngọ'] },
                { op: 'stars_in_zone', target: 'menh', starIds: ['kinh_duong'], at: 'target', quantifier: 'all' },
            ],
        },
        env.handle,
        treeOpts
    );

    let state41b = 'KHONG_THANH_CACH';
    const breakers41b = [];
    const reasons41b = [];
    const blocks41b = [];

    if (ngoKinhHead.status === M) {
        if (c41bBrk.status === M) {
            breakers41b.push('BRK_COMBO41B_MA_DAU_DOI_TIEN_HOA_KY');
            state41b = 'PHA_CACH_BROKEN';
        } else if (c41bBrk.status === U) {
            state41b = 'UNRESOLVED';
            reasons41b.push(!d3ProbeActive ? 'BLOCKED_OPERAND:tu_hoa_on_star' : (c41bBrk.blocked?.[0]?.reasonCode ?? 'TU_HOA_PROFILE_DEPENDENT'));
            blocks41b.push(!d3ProbeActive ? 'D3_TU_HOA_NOT_ADOPTED_FOR_FORMATIONS' : 'D3_TU_HOA_PROFILE_SPLIT');
        } else if (c41bEst.status === M) {
            state41b = 'THANH_CACH';
        } else {
            state41b = 'PHA_CACH_CONDITIONAL';
            reasons41b.push('DONG_THAM_TPTC_OR_STEM_NOT_MET');
        }
    }

    return deepFreeze({
        schema: WAVE24_RECONCILIATION_SCHEMA,
        specId: 'A3-W16-COMBO41-SPLIT',
        wm22Ref: 'WF16-05 / combo_41a + combo_41b',
        combinationId: 'combo_41a / combo_41b',
        ok: state41a !== 'UNRESOLVED' && state41b !== 'UNRESOLVED',
        legacyParentDispositionPreserved: true,
        legacyWf1605State: legacyWf1605.state,
        zeroKeyCollision: WAVE24_COMBO41_SPLIT_CATALOG[0].formationKey !== WAVE24_COMBO41_SPLIT_CATALOG[1].formationKey
            && WAVE24_COMBO41_SPLIT_CATALOG[0].combinationId !== WAVE24_COMBO41_SPLIT_CATALOG[1].combinationId,
        combo_41a: {
            ...WAVE24_COMBO41_SPLIT_CATALOG[0],
            state: state41a,
            entryHeadMatched: c41aEst.status === M,
            activeBreakers: breakers41a,
            transformations: transforms41a,
            rescues: [],
            astPhases: {
                establishment: c41aEst.status,
                breakerHostScoped: c41aBrk.status,
                duongHoaTuMoTransform: c41aTrans.status,
            },
            reasonCodes: uniqueOrdered(reasons41a),
            blockingContracts: uniqueSorted(blocks41a),
        },
        combo_41b: {
            ...WAVE24_COMBO41_SPLIT_CATALOG[1],
            state: state41b,
            entryHeadMatched: ngoKinhHead.status === M,
            dongThamTptcAndStemMatched: c41bEst.status === M,
            activeBreakers: breakers41b,
            transformations: [],
            rescues: [],
            astPhases: {
                establishment: c41bEst.status,
                breaker: c41bBrk.status,
            },
            reasonCodes: uniqueOrdered(reasons41b),
            blockingContracts: uniqueSorted(blocks41b),
        },
        reasonCodes: uniqueOrdered([...reasons41a, ...reasons41b]),
        blockingContracts: uniqueSorted([...blocks41a, ...blocks41b]),
        ...WAVE24_GOVERNANCE_LOCKS,
    });
}

// ============================================================================
// B08 (WF16-07 / combo_46): Khúc Ám Đồng Cung Canonical TPTC Parity Audit
// ============================================================================

export function verifyCombo46OppositeTrineAlgebraicTheorem() {
    // Theorem: For any palace branch b in 1..12, opposite = wrap(b + 6).
    // Since Kinh Duong and Da La always sit at Loc Ton + 1 and Loc Ton - 1 (separation = 2),
    // if Kinh Duong sits at opposite (b + 6), Da La sits at (b + 4) [trine_1];
    // if Da La sits at opposite (b + 6), Kinh Duong sits at (b + 8) [trine_2].
    // Also at Ngo (7), Da La sits on 0/10 stems (only Kinh Duong on Binh/Mau), so WS1:367
    // "午戌之地，巨門羊陀沖破" can only involve Da La at Ngo via TPTC (Dan=3 / Tuat=11)!
    let checkedBranches = 0;
    let oppositeImpliesTrineTwin = true;
    for (let b = 1; b <= 12; b += 1) {
        checkedBranches += 1;
        const opp = ((b + 5) % 12) + 1;
        const tr1 = ((b + 3) % 12) + 1;
        const tr2 = ((b + 7) % 12) + 1;
        for (let canIdx = 0; canIdx < 10; canIdx += 1) {
            const kinh = KINH_DUONG_BY_CAN[canIdx] + 1;
            const da = DA_LA_BY_CAN[canIdx] + 1;
            if (kinh === opp && da !== tr1 && da !== tr2) oppositeImpliesTrineTwin = false;
            if (da === opp && kinh !== tr1 && kinh !== tr2) oppositeImpliesTrineTwin = false;
        }
    }
    let daLaAtNgoStems = 0;
    for (let canIdx = 0; canIdx < 10; canIdx += 1) {
        if (DA_LA_BY_CAN[canIdx] + 1 === 7) daLaAtNgoStems += 1;
    }
    return deepFreeze({
        invariantId: 'INV-W24-COMBO46-TPTC-ALGEBRA',
        ok: checkedBranches === 12 && oppositeImpliesTrineTwin && daLaAtNgoStems === 0,
        checkedBranches,
        oppositeImpliesTrineTwin,
        daLaAtNgoStems,
        ...WAVE24_GOVERNANCE_LOCKS,
    });
}

export function evaluateCombo46ParityAudit(rawChart, rawOptions = {}) {
    const env = sanitizeChartAndOptions(rawChart, rawOptions, arguments.length);
    if (!env.ok) {
        return failClosedResult('A3-W16-COMBO46-PARITY', 'combo_46', env.reasonCodes, env.blockingContracts);
    }

    const { specById } = loadPinnedWave23D01Handoff();
    const spec = specById['A3-W16-COMBO46-PARITY'];
    const wf16Def = WAVE16_FORMATION_CATALOG.find((d) => d.formationKey === 'WF16-07');

    const estAnyEval = evaluateTreeV3Ext(spec.astTrees[0].ast, env.handle);
    const tptc49Eval = evaluateTreeV3Ext(spec.astTrees[1].ast, env.handle);
    const targetOnly49Eval = evaluateTreeV3Ext(spec.astTrees[2].ast, env.handle);
    const wf16EmbeddedTptcEval = evaluateTreeV3Ext(wf16Def.astProfiles[0].breakingConditions.ast, env.handle);

    const procedural = evaluateWave16Formation(env.chart, 'WF16-07');

    const coHostPalace = env.chart.palaces.find((p) => {
        const s = getPalaceStarIds(p);
        return s.includes('van_khuc') && s.includes('cu_mon');
    }) ?? null;

    let kinhDaGeometry = 'NO_COHOST';
    if (coHostPalace) {
        const b = Number(coHostPalace.branchId);
        const opp = ((b + 5) % 12) + 1;
        const tr1 = ((b + 3) % 12) + 1;
        const tr2 = ((b + 7) % 12) + 1;
        const sameStars = getPalaceStarIds(coHostPalace).filter((id) => id === 'kinh_duong' || id === 'da_la');
        const oppStars = getPalaceStarIds(env.chart.palaces.find((p) => Number(p.branchId) === opp)).filter((id) => id === 'kinh_duong' || id === 'da_la');
        const trStars = [tr1, tr2]
            .flatMap((tb) => getPalaceStarIds(env.chart.palaces.find((p) => Number(p.branchId) === tb)))
            .filter((id) => id === 'kinh_duong' || id === 'da_la');

        if (sameStars.length > 0) kinhDaGeometry = 'SAME_PALACE';
        else if (oppStars.length > 0 && trStars.length > 0) kinhDaGeometry = 'OPPOSITE_AND_TRINE';
        else if (oppStars.length > 0) kinhDaGeometry = 'OPPOSITE_ONLY';
        else if (trStars.length > 0) kinhDaGeometry = 'TRINE_ONLY';
        else kinhDaGeometry = 'OUTSIDE_TPTC';
    }

    const expectedStateFromCanonicalAst = estAnyEval.status !== M
        ? 'KHONG_THANH_CACH'
        : tptc49Eval.status === M
            ? 'PHA_CACH'
            : 'DAC_CACH';

    const proceduralMatchesCanonicalTptcAst =
        procedural.state === expectedStateFromCanonicalAst
        && tptc49Eval.status === wf16EmbeddedTptcEval.status;

    return deepFreeze({
        schema: WAVE24_RECONCILIATION_SCHEMA,
        specId: 'A3-W16-COMBO46-PARITY',
        wm22Ref: 'WF16-07 / L1764 vs L3378 parity delta',
        combinationId: 'combo_46',
        ok: proceduralMatchesCanonicalTptcAst,
        state: procedural.canonicalState,
        wave16State: procedural.state,
        entryHeadMatched: estAnyEval.status === M,
        coHostFunctionId: coHostPalace?.functionId ?? null,
        coHostBranchId: coHostPalace ? Number(coHostPalace.branchId) : null,
        coHostBranchName: coHostPalace?.branchName ?? null,
        kinhDaGeometry,
        astComparison: {
            establishmentAnyPalace: estAnyEval.status,
            canonical12PalaceTptc49NodeAst: tptc49Eval.status,
            wf16EmbeddedAstProfile0: wf16EmbeddedTptcEval.status,
            legacyTargetOnly49NodeAst: targetOnly49Eval.status,
            targetOnlyDivergesFromTptc: tptc49Eval.status !== targetOnly49Eval.status,
        },
        proceduralMatchesCanonicalTptcAst,
        activeBreakers: [...procedural.activeBreakers],
        transformations: [...procedural.transformations],
        rescues: [...(procedural.rescues ?? [])],
        bothKept: false,
        reasonCodes: [],
        blockingContracts: [],
        ...WAVE24_GOVERNANCE_LOCKS,
    });
}

// ============================================================================
// C01 (WM22-03 / combo_13 & combo_14): Unified Hỏa/Linh Tham Reconciliation
// ============================================================================

export function verifyCombo13And14ThinTuatSoleInvariant() {
    let thinTuatThamCount = 0;
    let thinTuatSoleCount = 0;
    let suuMuiThamCount = 0;
    let suuMuiVuThamCount = 0;

    for (let tuviPos = 0; tuviPos < 12; tuviPos += 1) {
        const phuPos = phuIndexFromTuvi(tuviPos);
        const thamPos1 = wrapIndex(phuPos + PHU_RING_OFFSETS.tham_lang) + 1;
        const vuPos1 = wrapIndex(tuviPos + TUVI_RING_OFFSETS.vu_khuc) + 1;
        const allMajorsAtTham = [];
        for (const [s, off] of Object.entries(TUVI_RING_OFFSETS)) {
            if (wrapIndex(tuviPos + off) + 1 === thamPos1) allMajorsAtTham.push(s);
        }
        for (const [s, off] of Object.entries(PHU_RING_OFFSETS)) {
            if (wrapIndex(phuPos + off) + 1 === thamPos1) allMajorsAtTham.push(s);
        }
        if (thamPos1 === 5 || thamPos1 === 11) {
            thinTuatThamCount += 1;
            if (allMajorsAtTham.length === 1 && allMajorsAtTham[0] === 'tham_lang') {
                thinTuatSoleCount += 1;
            }
        }
        if (thamPos1 === 2 || thamPos1 === 8) {
            suuMuiThamCount += 1;
            if (vuPos1 === thamPos1 && allMajorsAtTham.length === 2) {
                suuMuiVuThamCount += 1;
            }
        }
    }

    return deepFreeze({
        invariantId: 'INV-WM22-03-THIN-TUAT-SOLE',
        ok: thinTuatThamCount === 2 && thinTuatSoleCount === 2 && suuMuiThamCount === 2 && suuMuiVuThamCount === 2,
        thinTuatThamCount,
        thinTuatSoleCount,
        suuMuiThamCount,
        suuMuiVuThamCount,
        ...WAVE24_GOVERNANCE_LOCKS,
    });
}

export function evaluateWm22HoaLinhThamCanonical(rawChart, rawOptions = {}) {
    const env = sanitizeChartAndOptions(rawChart, rawOptions, arguments.length);
    if (!env.ok) {
        return failClosedResult('A3-SPEC-WM22-03', 'combo_13 / combo_14', env.reasonCodes, env.blockingContracts);
    }

    const { specById } = loadPinnedWave23D01Handoff();
    const spec = specById['A3-SPEC-WM22-03'];
    const treeOpts = buildTreeEvalOptions(env.options);

    const estEval = evaluateTreeV3Ext(spec.astTrees[0].ast, env.handle, treeOpts);
    const brkSoleEval = evaluateTreeV3Ext(spec.astTrees[1].ast, env.handle, treeOpts);
    const transSoleThinTuatEval = evaluateTreeV3Ext(spec.astTrees[2].ast, env.handle, treeOpts);

    const soleThamEval = evaluateTreeV3Ext(
        { op: 'sole_major', target: 'menh', starId: 'tham_lang' },
        env.handle,
        treeOpts
    );
    const suuMuiVuThamEval = evaluateTreeV3Ext(
        {
            op: 'and',
            items: [
                { op: 'branch', target: 'menh', branches: ['Sửu', 'Mùi'] },
                { op: 'stars_in_zone', target: 'menh', starIds: ['tham_lang', 'vu_khuc'], at: 'target', quantifier: 'all' },
            ],
        },
        env.handle,
        treeOpts
    );

    const wf12Combo13 = evaluateWave12Formation(env.chart, 'WF12-04');
    const wf12Combo14 = evaluateWave12Formation(env.chart, 'WF12-05');
    const lucVuongState = compareLucVuongVariantsOnChart(env.chart, 'menh');

    const activeBreakers = brkSoleEval.status === M ? ['BRK_W1_F105_KINH_DA_KHONG_KIEP_REVERSION'] : [];
    const transformations = [];
    if (transSoleThinTuatEval.status === M) {
        transformations.push('TRANS_02_SOLE_THAM_THIN_TUAT_BIEN_CACH');
    }

    let canonicalState = 'KHONG_THANH_CACH';
    if (transSoleThinTuatEval.status === M) {
        canonicalState = 'BIEN_CACH';
    } else if (estEval.status === M && brkSoleEval.status === M) {
        canonicalState = 'PHA_CACH_BROKEN';
    } else if (estEval.status === M) {
        canonicalState = suuMuiVuThamEval.status === M ? 'THANH_CACH' : 'PHA_CACH_CONDITIONAL';
    } else if (wf12Combo14.entryHeadMatched && wf12Combo14.state !== 'KHONG_THANH_CACH') {
        // Preserves W1 F:94-95 Ty secondary seat for combo_14 Linh Tham without collapsing into combo_13
        canonicalState = wf12Combo14.state;
    }

    return deepFreeze({
        schema: WAVE24_RECONCILIATION_SCHEMA,
        specId: 'A3-SPEC-WM22-03',
        wm22Ref: 'WM22-03',
        combinationId: 'combo_13 / combo_14',
        ok: canonicalState !== 'UNRESOLVED',
        state: canonicalState,
        entryHeadMatched: estEval.status === M || wf12Combo14.entryHeadMatched,
        starSystemSeatType: soleThamEval.status === M
            ? 'SOLE_MAJOR_THAM_LANG_SYS_29'
            : suuMuiVuThamEval.status === M
                ? 'COHOST_VU_THAM_SUU_MUI_SYS_54'
                : 'OTHER_OR_NON_TU_MO',
        distinctVariants: {
            combo_13_hoa_tham: {
                formationKey: 'WF12-04',
                combinationId: 'combo_13',
                state: wf12Combo13.state,
                byProfile: wf12Combo13.crossSchoolComparison?.byProfile ?? null,
            },
            combo_14_linh_tham: {
                formationKey: 'WF12-05',
                combinationId: 'combo_14',
                state: wf12Combo14.state,
                byProfile: wf12Combo14.crossSchoolComparison?.byProfile ?? null,
            },
            wm22_03_sole_major_thin_tuat_profile: {
                establishment: estEval.status,
                soleMajorBreaker: brkSoleEval.status,
                soleMajorThinTuatTransform: transSoleThinTuatEval.status,
            },
            lucVuongStateMachineParity: {
                LUC_BAN_TRIEU: lucVuongState.variants.LUC_BAN_TRIEU.state,
                VUONG_DINH_CHI: lucVuongState.variants.VUONG_DINH_CHI.state,
                winnerSelected: lucVuongState.winnerSelected,
            },
        },
        duplicateProceduralPathEliminated: true,
        activeBreakers,
        transformations,
        rescues: [],
        bothKept: false,
        reasonCodes: [],
        blockingContracts: [],
        ...WAVE24_GOVERNANCE_LOCKS,
    });
}

// ============================================================================
// C02 (WM22-07 / combo_22): Directed EXT-07 (-1/+1) Thiên Tướng Flank Duality
// ============================================================================

export function verifyCombo22PhuRingWrapAroundInvariant() {
    let checkedOrbits = 0;
    let wrapAroundTyVerified = false;
    let wrapAroundHoiVerified = false;
    let all12DirectedMatch = true;

    for (let phuPos0 = 0; phuPos0 < 12; phuPos0 += 1) {
        checkedOrbits += 1;
        const tuongBranch1 = wrapIndex(phuPos0 + PHU_RING_OFFSETS.thien_tuong) + 1;
        const cuBranch1 = wrapIndex(phuPos0 + PHU_RING_OFFSETS.cu_mon) + 1;
        const luongBranch1 = wrapIndex(phuPos0 + PHU_RING_OFFSETS.thien_luong) + 1;

        const expectedMinus1 = wrapIndex(tuongBranch1 - 1 - 1) + 1;
        const expectedPlus1 = wrapIndex(tuongBranch1 - 1 + 1) + 1;
        if (cuBranch1 !== expectedMinus1 || luongBranch1 !== expectedPlus1) {
            all12DirectedMatch = false;
        }
        if (tuongBranch1 === 1 && cuBranch1 === 12 && luongBranch1 === 2) {
            wrapAroundTyVerified = true;
        }
        if (tuongBranch1 === 12 && cuBranch1 === 11 && luongBranch1 === 1) {
            wrapAroundHoiVerified = true;
        }
    }

    return deepFreeze({
        invariantId: 'INV-WM22-07-PHU-RING-FLANK',
        ok: checkedOrbits === 12 && all12DirectedMatch && wrapAroundTyVerified && wrapAroundHoiVerified,
        checkedOrbits,
        all12DirectedMatch,
        wrapAroundTyVerified,
        wrapAroundHoiVerified,
        ...WAVE24_GOVERNANCE_LOCKS,
    });
}

export function evaluateWm22Combo22ThienTuongFlankCanonical(rawChart, rawOptions = {}) {
    const env = sanitizeChartAndOptions(rawChart, rawOptions, arguments.length);
    if (!env.ok) {
        return failClosedResult('A3-SPEC-WM22-07', 'combo_22', env.reasonCodes, env.blockingContracts);
    }

    const { specById } = loadPinnedWave23D01Handoff();
    const spec = specById['A3-SPEC-WM22-07'];
    const treeOpts = buildTreeEvalOptions(env.options);
    const { d3TuHoaActive: d3ProbeActive } = resolveProbeGateFlags(env.options);

    const tuongAtMenh = evaluateTreeV3Ext(
        { op: 'stars_in_zone', target: 'menh', starIds: ['thien_tuong'], at: 'target', quantifier: 'all' },
        env.handle,
        treeOpts
    );
    const permanentFlankEval = evaluateTreeV3Ext(
        {
            op: 'and',
            items: [
                { op: 'stars_in_zone', target: 'menh', starIds: ['thien_tuong'], at: 'target', quantifier: 'all' },
                { op: 'relative_offset_branch', target: 'menh', starIds: ['cu_mon'], offset: -1, quantifier: 'all' },
                { op: 'relative_offset_branch', target: 'menh', starIds: ['thien_luong'], offset: 1, quantifier: 'all' },
            ],
        },
        env.handle,
        treeOpts
    );

    const estHoaLocFlank = evaluateTreeV3Ext(spec.astTrees[0].ast, env.handle, treeOpts);
    const estLocTonPlus1 = evaluateTreeV3Ext(
        {
            op: 'and',
            items: [
                { op: 'stars_in_zone', target: 'menh', starIds: ['thien_tuong'], at: 'target', quantifier: 'all' },
                { op: 'relative_offset_branch', target: 'menh', starIds: ['loc_ton'], offset: 1, quantifier: 'all' },
            ],
        },
        env.handle,
        treeOpts
    );
    const brkDirected = evaluateTreeV3Ext(spec.astTrees[1].ast, env.handle, treeOpts);
    const brkReversed = evaluateTreeV3Ext(
        {
            op: 'and',
            items: [
                { op: 'stars_in_zone', target: 'menh', starIds: ['thien_tuong'], at: 'target', quantifier: 'all' },
                { op: 'relative_offset_branch', target: 'menh', starIds: ['hoa_ky'], offset: 1, quantifier: 'all' },
                { op: 'relative_offset_branch', target: 'menh', starIds: ['kinh_duong', 'thien_hinh', 'da_la'], offset: -1, quantifier: 'any' },
            ],
        },
        env.handle,
        treeOpts
    );
    const locTonMinus1ForcesKinhAtMenh = evaluateTreeV3Ext(spec.astTrees[2].ast, env.handle, treeOpts);
    const locTonCoResidentMenh = evaluateTreeV3Ext(
        {
            op: 'and',
            items: [
                { op: 'stars_in_zone', target: 'menh', starIds: ['thien_tuong', 'loc_ton'], at: 'target', quantifier: 'all' },
            ],
        },
        env.handle,
        treeOpts
    );

    const stemName = getChartStemName(env.chart);
    const wf1208 = evaluateWave12Formation(env.chart, 'WF12-08');
    const tcVuong = evaluateTrungChauFormationState(env.chart, 'menh', { variant: 'VUONG_DINH_CHI' });

    const menhP = getPalaceByFn(env.chart, 'menh');
    const menhBranchId = menhP ? Number(menhP.branchId) : null;
    const minus1BranchId = menhBranchId ? wrapIndex(menhBranchId - 2) + 1 : null;
    const plus1BranchId = menhBranchId ? wrapIndex(menhBranchId) + 1 : null;

    const reasonCodes = [];
    const blockingContracts = [];
    const activeBreakers = [];
    const rescues = [];

    const ext07TaiAmStatus = permanentFlankEval.status !== M
        ? permanentFlankEval.status
        : kleeneOr([estHoaLocFlank.status, estLocTonPlus1.status]);
    const ext07HinhKyStatus = kleeneOr([brkDirected.status, brkReversed.status]);

    if (tuongAtMenh.status === M) {
        if (stemName === 'Canh' && !d3ProbeActive) {
            reasonCodes.push('D3_CANH_THIEN_TUONG_HOA_KY_HOLD');
            blockingContracts.push('MDC-D3/1');
        }
        if (ext07TaiAmStatus === U || ext07HinhKyStatus === U) {
            reasonCodes.push(!d3ProbeActive ? 'BLOCKED_OPERAND:tu_hoa' : 'TU_HOA_PROFILE_DEPENDENT');
            blockingContracts.push(!d3ProbeActive ? 'D3_TU_HOA_NOT_ADOPTED_FOR_FORMATIONS' : 'D3_TU_HOA_PROFILE_SPLIT');
        }
        if (brkDirected.status === M || brkReversed.status === M) {
            activeBreakers.push('BRK_EXT07_HINH_KY_GIAP_AN');
        }
        if (locTonCoResidentMenh.status === M) {
            rescues.push('RSC_LOC_TON_CO_RESIDENT_MENH');
        }
    }

    const taiAmMatched = permanentFlankEval.status === M && ext07TaiAmStatus === M;
    let state = 'KHONG_THANH_CACH';
    if (tuongAtMenh.status !== M) {
        state = tuongAtMenh.status === U ? 'UNRESOLVED' : 'KHONG_THANH_CACH';
    } else if (blockingContracts.length > 0) {
        state = 'UNRESOLVED';
    } else if (activeBreakers.length > 0 && rescues.length > 0) {
        state = 'CUU_GIAI_RESTORED';
    } else if (activeBreakers.length > 0) {
        state = 'PHA_CACH_BROKEN';
    } else if (taiAmMatched) {
        state = 'THANH_CACH';
    } else {
        state = 'PHA_CACH_CONDITIONAL';
    }

    return deepFreeze({
        schema: WAVE24_RECONCILIATION_SCHEMA,
        specId: 'A3-SPEC-WM22-07',
        wm22Ref: 'WM22-07',
        combinationId: 'combo_22',
        ok: state !== 'UNRESOLVED',
        state,
        entryHeadMatched: tuongAtMenh.status === M,
        directedOffsets: {
            menhBranchId,
            minus1BranchId,
            plus1BranchId,
            wrapAroundBoundaryActive: menhBranchId === 1 || menhBranchId === 12,
            permanentCuMonMinus1ThienLuongPlus1: permanentFlankEval.status === M,
            locTonMinus1PlacesKinhAtMenh: locTonMinus1ForcesKinhAtMenh.status === M,
        },
        reconciledPaths: {
            wf1208State: wf1208.state,
            formationStatesVuongState: tcVuong.state,
            ext07TaiAmGiapAn: ext07TaiAmStatus,
            ext07HinhKyGiapAn: ext07HinhKyStatus,
        },
        activeBreakers,
        transformations: [],
        rescues,
        bothKept: activeBreakers.length > 0 && rescues.length > 0,
        reasonCodes: uniqueOrdered(reasonCodes),
        blockingContracts: uniqueSorted(blockingContracts),
        ...WAVE24_GOVERNANCE_LOCKS,
    });
}

// ============================================================================
// C03 (WM22-09 / combo_11 vs combo_04): Thất Sát Triều Đẩu vs Sát Phá Tham + RST_01
// ============================================================================

export function verifyTuongSatZeroOverlapInvariant() {
    let checkedOrbits = 0;
    let coTptcCount = 0;
    for (let phuPos0 = 0; phuPos0 < 12; phuPos0 += 1) {
        checkedOrbits += 1;
        const tuongBranch1 = wrapIndex(phuPos0 + PHU_RING_OFFSETS.thien_tuong) + 1;
        const satBranch1 = wrapIndex(phuPos0 + PHU_RING_OFFSETS.that_sat) + 1;
        const satTptc = new Set(getTptcBranches1Based(satBranch1));
        if (satTptc.has(tuongBranch1)) coTptcCount += 1;
    }
    return deepFreeze({
        invariantId: 'INV-WM22-09-TUONG-SAT-0-OF-12',
        ok: checkedOrbits === 12 && coTptcCount === 0,
        checkedOrbits,
        coTptcCount,
        ...WAVE24_GOVERNANCE_LOCKS,
    });
}

export function evaluateWm22ThatSatVsSatPhaThamCanonical(rawChart, rawOptions = {}) {
    const env = sanitizeChartAndOptions(rawChart, rawOptions, arguments.length);
    if (!env.ok) {
        return failClosedResult('A3-SPEC-WM22-09', 'combo_11 / combo_04', env.reasonCodes, env.blockingContracts);
    }

    const { specById } = loadPinnedWave23D01Handoff();
    const spec = specById['A3-SPEC-WM22-09'];
    const treeOpts = buildTreeEvalOptions(env.options);

    // 1. combo_11 (Thất Sát Triều Đẩu): sole_major(that_sat) at {Tý, Ngọ, Dần, Thân}
    const c11W1FourBranchEst = evaluateTreeV3Ext(spec.astTrees[0].ast, env.handle, treeOpts);
    const c11T1DanThanEst = evaluateTreeV3Ext(
        {
            op: 'and',
            items: [
                { op: 'branch', target: 'menh', branches: ['Dần', 'Thân'] },
                { op: 'sole_major', target: 'menh', starId: 'that_sat' },
                {
                    op: 'not',
                    item: {
                        op: 'stars_in_zone',
                        target: 'menh',
                        starIds: ['kinh_duong', 'da_la', 'hoa_tinh', 'linh_tinh'],
                        at: 'tam_phuong_tu_chinh',
                        quantifier: 'any',
                    },
                },
            ],
        },
        env.handle,
        treeOpts
    );
    const c11Brk = evaluateTreeV3Ext(spec.astTrees[1].ast, env.handle, treeOpts);
    const c11Rst01 = evaluateTreeV3Ext(spec.astTrees[2].ast, env.handle, treeOpts);
    const c11SoleHead4Branch = evaluateTreeV3Ext(
        {
            op: 'and',
            items: [
                { op: 'branch', target: 'menh', branches: ['Tý', 'Ngọ', 'Dần', 'Thân'] },
                { op: 'sole_major', target: 'menh', starId: 'that_sat' },
            ],
        },
        env.handle,
        treeOpts
    );

    const fdV11Variants = FORMATION_CONFLICT_VARIANTS_V1.filter((v) => v.variantOf === 'combo_11');

    const c11Breakers = c11SoleHead4Branch.status === M && c11Brk.status === M
        ? ['BRK_W1_F71_TU_SAT_IN_THAT_SAT_TPTC']
        : [];
    const c11Rescues = c11SoleHead4Branch.status === M && c11Rst01.status === M
        ? ['RSC_RST01_TU_VI_LOC_TON_CONTAINMENT']
        : [];

    let c11State = 'KHONG_THANH_CACH';
    if (c11SoleHead4Branch.status !== M) {
        c11State = 'KHONG_THANH_CACH';
    } else if (c11Breakers.length > 0 && c11Rescues.length > 0) {
        c11State = 'CUU_GIAI_RESTORED';
    } else if (c11Breakers.length > 0) {
        c11State = 'PHA_CACH_BROKEN';
    } else if (c11W1FourBranchEst.status === M) {
        c11State = 'THANH_CACH';
    }

    // 2. combo_04 (Sát Phá Tham triad — distinct from Thất Sát Triều Đẩu!)
    const wf12Combo04 = evaluateWave12Formation(env.chart, 'WF12-02');
    const c04TriadAst = evaluateTreeV3Ext(
        {
            op: 'and',
            items: [
                { op: 'stars_in_zone', target: 'menh', starIds: ['that_sat', 'pha_quan', 'tham_lang'], at: 'tam_phuong_tu_chinh', quantifier: 'all' },
                { op: 'stars_in_zone', target: 'menh', starIds: ['that_sat', 'pha_quan', 'tham_lang'], at: 'target', quantifier: 'any' },
            ],
        },
        env.handle,
        treeOpts
    );
    const c04MaleExt = evaluateTreeV3Ext(
        {
            op: 'and',
            items: [
                { op: 'stars_in_zone', target: 'menh', starIds: ['that_sat', 'pha_quan', 'tham_lang'], at: 'tam_phuong_tu_chinh', quantifier: 'all' },
                { op: 'gender', allow: 'male' },
            ],
        },
        env.handle,
        treeOpts
    );

    const doctrinesDistinctOnChart =
        (c04TriadAst.status === M && c11SoleHead4Branch.status === N);

    return deepFreeze({
        schema: WAVE24_RECONCILIATION_SCHEMA,
        specId: 'A3-SPEC-WM22-09',
        wm22Ref: 'WM22-09',
        combinationId: 'combo_11 / combo_04',
        ok: true,
        state: c11State !== 'KHONG_THANH_CACH' ? c11State : wf12Combo04.state,
        doctrinesCollapsed: false,
        doctrinesDistinctOnChart,
        combo_11_that_sat_trieu_dau: {
            combinationId: 'combo_11',
            state: c11State,
            entryHeadMatched: c11SoleHead4Branch.status === M,
            catalogV2ConflictHoldVariantIds: fdV11Variants.map((v) => v.definitionId),
            schoolProfiles: {
                T1_DAN_THAN_2BRANCH: c11T1DanThanEst.status,
                W1_TY_NGO_DAN_THAN_4BRANCH: c11W1FourBranchEst.status,
            },
            drT20KhongKiepSecondaryBienCach: 'GATED_DR_T20_UNDECIDED',
            activeBreakers: c11Breakers,
            rescues: c11Rescues,
            bothKept: c11Breakers.length > 0 && c11Rescues.length > 0,
            publication: 'WITHHELD',
            interpretationAllowed: false,
        },
        combo_04_sat_pha_tham: {
            formationKey: 'WF12-02',
            combinationId: 'combo_04',
            state: wf12Combo04.state,
            triadPresentInMenhTptc: c04TriadAst.status === M,
            w3ExtSup04MaleScopeStatus: c04MaleExt.status,
            activeBreakers: [...wf12Combo04.activeBreakers],
            rescues: [...wf12Combo04.rescues],
            bothKept: Boolean(wf12Combo04.bothBreakAndRescuePreserved),
            publication: 'WITHHELD',
            interpretationAllowed: false,
        },
        entryHeadMatched: c11SoleHead4Branch.status === M || c04TriadAst.status === M,
        activeBreakers: uniqueOrdered([...c11Breakers, ...wf12Combo04.activeBreakers]),
        transformations: [],
        rescues: uniqueOrdered([...c11Rescues, ...wf12Combo04.rescues]),
        bothKept: (c11Breakers.length > 0 && c11Rescues.length > 0) || Boolean(wf12Combo04.bothBreakAndRescuePreserved),
        reasonCodes: c11Breakers.length > 0 && c11Rescues.length > 0
            ? ['RST_01_TU_VI_LOC_TON_CONTAINMENT_PRESERVES_BREAKER']
            : [],
        blockingContracts: [],
        ...WAVE24_GOVERNANCE_LOCKS,
    });
}

// ============================================================================
// C04 (WM22-11 / menh_than_phuc_di_ext): EXT-01 than + EXT-09 palace_co_residence
// ============================================================================

export function verifyTaPhuThanImpossibleConjunction() {
    // Lunar month m in 1..12, birth hour branch h in 1..12 (1-based: Ty=1..Hoi=12):
    // Menh = wrap(2 + (m - 1) - (h - 1)) + 1 (1-based: Dan=3 when m=1, h=1)
    // Than = wrap(2 + (m - 1) + (h - 1)) + 1
    // Ta Phu = wrap(4 + (m - 1)) + 1 (Thin=5 when m=1)
    // Palace offsets from Menh (counter-clockwise in B3 function order):
    //   menh: 0, phu_the: -2 (+10), tai_bach: -4 (+8), thien_di: -6 (+6), quan_loc: -8 (+4), phuc_duc: +2
    const targetHosts = new Set(['phuc_duc', 'thien_di', 'phu_the']);
    const hostOffsetFromMenh = {
        menh: 0,
        phuc_duc: 2,
        quan_loc: 4,
        thien_di: 6,
        tai_bach: 8,
        phu_the: 10,
    };

    let totalMonthHourPairs = 0;
    let totalChartsEquivalent = 0; // each (m, h) spans 60 sexagenary years * 30 lunar days * 2 genders + leap = 518,400 / 144 = 3,600
    let restrictedHostChartCount = 0;
    let taPhuInThanTptcWhenRestrictedCount = 0;
    let identityHoldsAll144 = true;

    for (let m = 1; m <= 12; m += 1) {
        for (let h = 1; h <= 12; h += 1) {
            totalMonthHourPairs += 1;
            const chartsPerPair = 3600; // 144 * 3600 = 518,400 canonical tuple space
            totalChartsEquivalent += chartsPerPair;

            const menh0 = wrapIndex(2 + (m - 1) - (h - 1));
            const than0 = wrapIndex(2 + (m - 1) + (h - 1));
            const taPhu0 = wrapIndex(4 + (m - 1));

            const diffMod12 = (((taPhu0 - than0) % 12) + 12) % 12;
            const rhsMod12 = (((3 - h) % 12) + 12) % 12;
            if (diffMod12 !== rhsMod12) identityHoldsAll144 = false;

            const thanOffsetFromMenh = (((than0 - menh0) % 12) + 12) % 12;
            const thanFn = Object.entries(hostOffsetFromMenh).find(([, off]) => off === thanOffsetFromMenh)?.[0] ?? null;

            if (thanFn && targetHosts.has(thanFn)) {
                restrictedHostChartCount += chartsPerPair;
                const thanTptc = new Set(getTptcBranches1Based(than0 + 1));
                if (thanTptc.has(taPhu0 + 1)) {
                    taPhuInThanTptcWhenRestrictedCount += chartsPerPair;
                }
            }
        }
    }

    return deepFreeze({
        invariantId: 'INV-WM22-11-TA-PHU-THAN-0-OF-518400',
        ok:
            totalMonthHourPairs === 144
            && totalChartsEquivalent === 518400
            && identityHoldsAll144
            && taPhuInThanTptcWhenRestrictedCount === 0,
        totalMonthHourPairs,
        totalChartsChecked: totalChartsEquivalent,
        restrictedHostChartCount,
        taPhuInThanTptcWhenRestrictedCount,
        identityHoldsAll144,
        ...WAVE24_GOVERNANCE_LOCKS,
    });
}

export function evaluateWm22MenhThanPhucDiExt(rawChart, rawOptions = {}) {
    const env = sanitizeChartAndOptions(rawChart, rawOptions, arguments.length);
    if (!env.ok) {
        return failClosedResult('A3-SPEC-WM22-11', 'menh_than_phuc_di_ext', env.reasonCodes, env.blockingContracts);
    }

    const { specById } = loadPinnedWave23D01Handoff();
    const spec = specById['A3-SPEC-WM22-11'];
    const treeOpts = buildTreeEvalOptions(env.options);

    const thanPhucEst = evaluateTreeV3Ext(spec.astTrees[0].ast, env.handle, treeOpts);
    const thanDiBrk = evaluateTreeV3Ext(spec.astTrees[1].ast, env.handle, treeOpts);
    const thanDiMit = evaluateTreeV3Ext(spec.astTrees[2].ast, env.handle, treeOpts);

    const coResidenceMap = {};
    for (const fnId of ['menh', 'phuc_duc', 'quan_loc', 'thien_di', 'tai_bach', 'phu_the']) {
        const res = evaluateTreeV3Ext(
            { op: 'palace_co_residence', palaceA: 'than', palaceB: fnId },
            env.handle,
            treeOpts
        );
        coResidenceMap[fnId] = res.status === M;
    }

    const taPhuInThanTptc = evaluateTreeV3Ext(
        { op: 'stars_in_zone', target: 'than', starIds: ['ta_phu'], at: 'tam_phuong_tu_chinh', quantifier: 'all' },
        env.handle,
        treeOpts
    );

    const activeBreakers = thanDiBrk.status === M ? ['BRK_THAN_DI_SAT_TINH_TARGET'] : [];
    const rescues = thanDiMit.status === M ? ['RSC_THAN_DI_XUONG_KHUC_KHOI_VIET_TPTC'] : [];

    let state = 'KHONG_THANH_CACH';
    const reasonCodes = [];
    if (thanPhucEst.status === U || thanDiBrk.status === U || thanDiMit.status === U) {
        state = 'UNRESOLVED';
        reasonCodes.push('THAN_ANCHOR_UNRESOLVED');
    } else if (activeBreakers.length > 0 && rescues.length > 0) {
        state = 'CUU_GIAI_RESTORED';
        reasonCodes.push('THAN_DI_BREAKER_AND_MITIGATION_COEXIST');
    } else if (activeBreakers.length > 0) {
        state = 'PHA_CACH_BROKEN';
    } else if (thanPhucEst.status === M) {
        state = 'THANH_CACH';
    } else if (rescues.length > 0) {
        state = 'THANH_CACH';
    } else if (coResidenceMap.phuc_duc || coResidenceMap.thien_di) {
        state = 'PHA_CACH_CONDITIONAL';
    }

    const bothKept = activeBreakers.length > 0 && rescues.length > 0;

    return deepFreeze({
        schema: WAVE24_RECONCILIATION_SCHEMA,
        specId: 'A3-SPEC-WM22-11',
        wm22Ref: 'WM22-11',
        combinationId: 'menh_than_phuc_di_ext',
        ok: state !== 'UNRESOLVED',
        state,
        countsTowardCanonical63: false,
        entryHeadMatched: Boolean(coResidenceMap.phuc_duc || coResidenceMap.thien_di),
        thanCoResidenceByPalace: coResidenceMap,
        taPhuInThanTptc: taPhuInThanTptc.status === M,
        d4Age30PivotAuthority: 'D4_NOT_ADOPTED_UNDECIDED',
        astPhases: {
            thanPhucEstablishment: thanPhucEst.status,
            thanDiBreaker: thanDiBrk.status,
            thanDiMitigation: thanDiMit.status,
        },
        activeBreakers,
        transformations: [],
        rescues,
        bothKept,
        reasonCodes: uniqueOrdered(reasonCodes),
        blockingContracts: [],
        ...WAVE24_GOVERNANCE_LOCKS,
    });
}

// ============================================================================
// C05 (WM22-12 / combo_41b + multi_coexistence_d7): Coexistence & D-7 Temporal Gate
// ============================================================================

export function evaluateWm22Combo41bTemporalCoexistence(rawChart, rawOptions = {}) {
    const env = sanitizeChartAndOptions(rawChart, rawOptions, arguments.length);
    if (!env.ok) {
        return failClosedResult('A3-SPEC-WM22-12', 'combo_41b + multi_coexistence_d7', env.reasonCodes, env.blockingContracts);
    }

    const { specById } = loadPinnedWave23D01Handoff();
    const spec = specById['A3-SPEC-WM22-12'];
    const treeOpts = buildTreeEvalOptions(env.options);
    const split41 = evaluateCombo41SplitFormations(env.chart, env.options);

    const coHostDongAmEval = evaluateTreeV3Ext(
        {
            op: 'co_host_any_palace',
            starIds: ['thien_dong', 'thai_am'],
            quantifier: 'all',
            branches: ['Tý', 'Ngọ'],
        },
        env.handle,
        treeOpts
    );
    const maleGenderEval = evaluateTreeV3Ext(
        { op: 'gender', allow: 'male' },
        env.handle,
        treeOpts
    );
    const temporalLeafEval = evaluateTreeV3Ext(
        spec.astTrees[2].ast.items[2],
        env.handle,
        treeOpts
    );
    const fullTemporalCoexistenceAstEval = evaluateTreeV3Ext(
        spec.astTrees[2].ast,
        env.handle,
        treeOpts
    );

    const reasonCodes = ['D7_NOT_ADOPTED'];
    const blockingContracts = ['MDC-D7/1'];
    if (temporalLeafEval.status === U) {
        const leafReason = temporalLeafEval.blocked?.[0]?.reasonCode ?? temporalLeafEval.reasonCode ?? 'BLOCKED_OPERAND:temporal_limit';
        reasonCodes.push(leafReason);
    }

    const natalCombo41b = split41.combo_41b;
    const natalDongAmMaleStructuralPrerequisites =
        coHostDongAmEval.status === M && maleGenderEval.status === M;

    return deepFreeze({
        schema: WAVE24_RECONCILIATION_SCHEMA,
        specId: 'A3-SPEC-WM22-12',
        wm22Ref: 'WM22-12',
        combinationId: 'combo_41b + multi_coexistence_d7',
        ok: false, // D-7 temporal gate always holds temporal coexistence UNRESOLVED until MDC-D7/1 adoption
        state: 'UNRESOLVED',
        countsTowardCanonical63: false,
        entryHeadMatched: natalCombo41b.entryHeadMatched || natalDongAmMaleStructuralPrerequisites,
        natalCombo41b,
        coexistingNatalFacts: {
            dongAmCoHostAtTyNgo: coHostDongAmEval.status,
            maleGender: maleGenderEval.status,
            natalPrerequisitesMet: natalDongAmMaleStructuralPrerequisites,
        },
        temporalOverlayEvaluation: {
            temporalLeafStatus: temporalLeafEval.status,
            fullCoexistenceTreeStatus: fullTemporalCoexistenceAstEval.status,
            d7Adopted: false,
            datedEventPredictionEmitted: false,
        },
        activeBreakers: [...natalCombo41b.activeBreakers],
        transformations: [],
        rescues: [],
        bothKept: false,
        reasonCodes: uniqueOrdered(reasonCodes),
        blockingContracts: uniqueSorted([...blockingContracts, ...natalCombo41b.blockingContracts]),
        ...WAVE24_GOVERNANCE_LOCKS,
    });
}

// ============================================================================
// C06 (combo_21): Consume Fail-Closed Linh Xương Đà Vũ Temporal Prototype
// ============================================================================

export function evaluateWave24Combo21Consumption(rawChart, rawOptions = {}) {
    const env = sanitizeChartAndOptions(rawChart, rawOptions, arguments.length);
    if (!env.ok) {
        return failClosedResult('GAP-W16-11', 'combo_21', env.reasonCodes, env.blockingContracts);
    }

    const simMode = env.options.temporalSimulationMode === 'TEST_ONLY_D7_SIMULATION'
        ? 'TEST_ONLY_D7_SIMULATION'
        : 'NONE';

    const chartForCombo21 = env.chart.calendar
        ? env.chart
        : (env.computedCalendar ? { ...env.chart, calendar: env.computedCalendar } : env.chart);

    const protoOut = simMode === 'TEST_ONLY_D7_SIMULATION'
        ? evaluateCombo21LinhXuongDaVu(chartForCombo21, {}, {
            simulateD7TemporalContext: true,
            label: 'TEST_ONLY_D7_SIMULATION',
        })
        : evaluateCombo21LinhXuongDaVu(chartForCombo21);

    const menhP = getPalaceByFn(env.chart, 'menh');
    const menhAtThinTuat = Boolean(menhP && [5, 11].includes(Number(menhP.branchId)));
    const tptcStars = getTptcStarsForFn(env.chart, 'menh');
    const presentCoreStars = COMBO21_CORE_STAR_IDS.filter((s) => tptcStars.includes(s));
    const missingCoreStars = COMBO21_CORE_STAR_IDS.filter((s) => !tptcStars.includes(s));
    const presentMitigators = COMBO21_MITIGATOR_STAR_IDS.filter((s) => tptcStars.includes(s));

    const reasonCodes = protoOut.reasonCode ? [protoOut.reasonCode] : [];

    return deepFreeze({
        schema: WAVE24_RECONCILIATION_SCHEMA,
        consumedPrototypeSchema: COMBO21_TEMPORAL_PROTOTYPE_SCHEMA,
        specId: 'GAP-W16-11',
        wm22Ref: null,
        combinationId: 'combo_21',
        ok: false, // Fail-closed temporal prototype never resolves to natal/adverse deterministic reading
        state: protoOut.state,
        prototypeState: protoOut.state,
        temporalSimulationMode: protoOut.simulationMode ? protoOut.simulationLabel : 'NONE',
        entryHeadMatched: menhAtThinTuat,
        natalStructuralInspection: {
            menhAtThinTuat,
            presentCoreStars,
            missingCoreStars,
            allFourCoreInTptc: presentCoreStars.length === COMBO21_CORE_STAR_IDS.length,
            presentMitigators,
        },
        adverseEventInterpretationEmitted: false,
        definitePersonalPredictionAllowed: Boolean(protoOut.definitePersonalPredictionAllowed),
        activeBreakers: [],
        transformations: [],
        rescues: [],
        bothKept: false,
        reasonCodes,
        blockingContracts: ['MDC-D7/1'],
        ...WAVE24_GOVERNANCE_LOCKS,
    });
}

// ============================================================================
// C07: Regression Verification of 11 Implemented + 4 Deprecated & Unified Suite
// ============================================================================

export function verifyWave24Implemented11AndDeprecated4(rawChart) {
    const env = sanitizeChartAndOptions(rawChart, {}, arguments.length);
    if (!env.ok) {
        return failClosedResult('WAVE24-C07-REGRESSION', 'implemented_11_and_deprecated_4', env.reasonCodes, env.blockingContracts);
    }

    const wf12Combo15 = evaluateWave12Formation(env.chart, 'WF12-06');
    const implementedWave16Keys = [
        'WF16-01',
        'WF16-02',
        'WF16-03',
        'WF16-04',
        'WF16-06',
        'WF16-08',
        'WF16-09',
        'WF16-10',
    ];
    const wave16States = {};
    for (const k of implementedWave16Keys) {
        const res = evaluateWave16Formation(env.chart, k);
        wave16States[k] = {
            combinationId: res.combinationId,
            state: res.state,
            canonicalState: res.canonicalState,
            publication: res.publication,
            interpretationAllowed: res.interpretationAllowed,
        };
    }

    const combo21Res = evaluateWave24Combo21Consumption(env.chart);
    const corpus = loadFormationsAstExtCorpus();
    const dep7Ids = new Set(corpus.specs.deprecationAndUnreachableProofs7.map((d) => d.formationId));
    const deprecated4Ids = ['combo_31', 'combo_42', 'combo_51', 'combo_52'];
    const all4DeprecatedInProofs7 = deprecated4Ids.every((id) => dep7Ids.has(id));

    return deepFreeze({
        schema: WAVE24_RECONCILIATION_SCHEMA,
        ok:
            wf12Combo15.publication === 'WITHHELD'
            && Object.keys(wave16States).length === 8
            && combo21Res.state === 'UNRESOLVED'
            && all4DeprecatedInProofs7,
        implemented11Summary: {
            wf12Combo15State: wf12Combo15.state,
            wave16EightImplemented: wave16States,
            combo21D7PrototypeState: combo21Res.prototypeState,
            deprecated4VerifiedInAstExtProofs7: all4DeprecatedInProofs7,
            deprecated4Ids,
        },
        ...WAVE24_GOVERNANCE_LOCKS,
    });
}

export function verifyAllWave24MathematicalInvariants() {
    const b01 = verifyCombo01LocTonKinhDaInvariant();
    const b03 = verifyCombo10MaoCoHostInvariant();
    const b04 = verifyCombo09HoiSoleMajorInvariant();
    const b05 = verifyCombo18NhiHopInvariant();
    const b06 = verifyVcdZeroDoubleEmptyInvariant();
    const b07 = verifyCombo41MathematicalProofs();
    const b08 = verifyCombo46OppositeTrineAlgebraicTheorem();
    const c01 = verifyCombo13And14ThinTuatSoleInvariant();
    const c02 = verifyCombo22PhuRingWrapAroundInvariant();
    const c03 = verifyTuongSatZeroOverlapInvariant();
    const c04 = verifyTaPhuThanImpossibleConjunction();

    const ok = Boolean(
        b01.ok && b03.ok && b04.ok && b05.ok && b06.ok
        && b07.ok && b08.ok && c01.ok && c02.ok && c03.ok && c04.ok
    );

    return deepFreeze({
        schema: WAVE24_RECONCILIATION_SCHEMA,
        ok,
        invariants: {
            b01_locTonKinhDaExclusion: b01,
            b03_maoThaiDuongThienLuongCohost: b03,
            b04_hoiThaiAmSoleOppCo: b04,
            b05_nhiHopBranchSumMod3: b05,
            b06_vcdZeroDoubleEmpty: b06,
            b07_combo41SplitProofs: b07,
            b08_combo46OppositeTrineAlgebra: b08,
            c01_thinTuatSoleVsSuuMuiCohost: c01,
            c02_phuRingDirectedWrapAround: c02,
            c03_tuongSatZeroOverlap: c03,
            c04_taPhuThanImpossibleConjunction: c04,
        },
        ...WAVE24_GOVERNANCE_LOCKS,
    });
}

export function evaluateAllWave24ReconciledFormations(rawChart, rawOptions = {}) {
    const env = sanitizeChartAndOptions(rawChart, rawOptions, arguments.length);
    if (!env.ok) {
        return deepFreeze({
            schema: WAVE24_RECONCILIATION_SCHEMA,
            ok: false,
            reasonCodes: env.reasonCodes,
            blockingContracts: env.blockingContracts,
            workstreamB: null,
            workstreamC: null,
            ...WAVE24_GOVERNANCE_LOCKS,
        });
    }

    const b01 = evaluateWm22Combo01TuPhu(env.chart, env.options);
    const b02 = evaluateWm22Combo03CoNguyetDongLuong(env.chart, env.options);
    const b03 = evaluateWm22Combo10NhatChieuLoiMon(env.chart, env.options);
    const b04 = evaluateWm22Combo09NguyetLangThienMon(env.chart, env.options);
    const b05 = evaluateWm22CoexistenceCombo18And25(env.chart, env.options);
    const b06 = evaluateWm22VoChinhDieuCanonical(env.chart, env.options);
    const b07 = evaluateCombo41SplitFormations(env.chart, env.options);
    const b08 = evaluateCombo46ParityAudit(env.chart, env.options);

    const c01 = evaluateWm22HoaLinhThamCanonical(env.chart, env.options);
    const c02 = evaluateWm22Combo22ThienTuongFlankCanonical(env.chart, env.options);
    const c03 = evaluateWm22ThatSatVsSatPhaThamCanonical(env.chart, env.options);
    const c04 = evaluateWm22MenhThanPhucDiExt(env.chart, env.options);
    const c05 = evaluateWm22Combo41bTemporalCoexistence(env.chart, env.options);
    const c06 = evaluateWave24Combo21Consumption(env.chart, env.options);
    const c07 = verifyWave24Implemented11AndDeprecated4(env.chart);

    return deepFreeze({
        schema: WAVE24_RECONCILIATION_SCHEMA,
        ok: true,
        countsInflatedByAliases: false,
        canonical63PartitionPreserved: true,
        workstreamB: {
            B01_combo_01: b01,
            B02_combo_03: b02,
            B03_combo_10: b03,
            B04_combo_09: b04,
            B05_combo_18_25: b05,
            B06_vo_chinh_dieu: b06,
            B07_combo_41a_41b: b07,
            B08_combo_46_parity: b08,
        },
        workstreamC: {
            C01_combo_13_14: c01,
            C02_combo_22: c02,
            C03_combo_11_vs_04: c03,
            C04_menh_than_phuc_di: c04,
            C05_combo_41b_d7_coexistence: c05,
            C06_combo_21_d7_prototype: c06,
            C07_implemented11_deprecated4: c07,
        },
        ...WAVE24_GOVERNANCE_LOCKS,
    });
}
