// Non-mutating acceptance replay for the frozen Supporting-Star 150 evidence.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { isDeepStrictEqual } from 'node:util';
import { validateChartInput } from '../../backend/src/engine/chartInput.js';
import { createContextualRoutes, normalizedChartCastOf } from '../../backend/src/routes/contextualRoutes.js';
import { activeDecisions, inspectAuthority } from '../../backend/src/knowledge/semantics/domainContracts/authority.js';
import { SUPPORTING_REACHABLE_DECISION_KEYS } from '../../backend/src/knowledge/semantics/domainContracts/contracts.js';
import { evaluateSupportingPendingUnit } from '../../backend/src/knowledge/semantics/domainContracts/supportingPendingEval.js';
import { loadPublishedDomainAuthority, V3_DOMAIN_AUTHORITY_BASE, V3_DOMAIN_AUTHORITY_V2_BASE } from '../../backend/src/knowledge/v3Release/v3Runtime.js';

import {
    buildSupportingQLiveExpectations, readSupportingQBatches, supportingPredicateOf as predicateOf,
    Q_EXPECTATIONS_PATH, SUPPORTING_EVIDENCE_DIR as evidenceDir
} from './supporting-q-live-expectations.mjs';

const root = fileURLToPath(new URL('../../', import.meta.url));
const historicalBase = 'd539bf6e1f1c0464b448273265ad5457e93b8864';
const simulation = new Set(SUPPORTING_REACHABLE_DECISION_KEYS);
const readFrom = (baseRoot, file) => JSON.parse(fs.readFileSync(path.join(baseRoot, file), 'utf8'));
const runRoute = createContextualRoutes({ releasedCount: () => 1, interpret: chart => chart });

function routeChart(input) {
    let result;
    const response = {
        statusCode: 200,
        status(code) { this.statusCode = code; return this; },
        json(body) { result = { code: this.statusCode, body }; }
    };
    runRoute({ method: 'POST', path: '/', body: input }, response, () => {});
    return result;
}
const controlInput = control => control?.input ?? control;

export function checkSupportingWitnesses({ repoRoot = root } = {}) {
    const read = file => readFrom(repoRoot, file);
    const live = loadPublishedDomainAuthority(repoRoot, Date.now(), V3_DOMAIN_AUTHORITY_BASE, V3_DOMAIN_AUTHORITY_V2_BASE);
    const historical = loadPublishedDomainAuthority(repoRoot, Date.now(), V3_DOMAIN_AUTHORITY_BASE, historicalBase);
    if (inspectAuthority(live)?.trustedBaseRevisionV2 !== V3_DOMAIN_AUTHORITY_V2_BASE ||
        inspectAuthority(historical)?.trustedBaseRevisionV2 !== historicalBase) {
        throw new Error('Cannot load exact current and historical published authority');
    }
    const liveKeys = activeDecisions(live), historicalKeys = activeDecisions(historical);
    const qBatches = readSupportingQBatches(repoRoot);
    const qExpectations = read(Q_EXPECTATIONS_PATH);
    const effectiveSupportingKeys = [...simulation].filter(key => liveKeys.has(key)).sort();
    if (!isDeepStrictEqual(qExpectations, buildSupportingQLiveExpectations(qBatches)) ||
        qExpectations.authorityV1Base !== V3_DOMAIN_AUTHORITY_BASE ||
        qExpectations.authorityV2Base !== V3_DOMAIN_AUTHORITY_V2_BASE ||
        !isDeepStrictEqual(qExpectations.activeSupportingDecisions, effectiveSupportingKeys)) {
        throw new Error('Q live control expectations do not match the frozen batches or published authority');
    }
    const qOverrides = new Map(qExpectations.overrides.map(row => [`${row.unitId}::${row.control}`, row]));
    const legacy = read(`${evidenceDir}/remaining-110-canonical-witnesses-and-remediation.v1.json`);
    const diagnostics = [];
    const diagnosticsOf = (unitId, control) => (code, expected, actual) => {
        if (!isDeepStrictEqual(actual, expected)) diagnostics.push({ unitId, control, code, expected: expected ?? null, actual: actual ?? null });
    };
    const geometry = (chart, unit) => {
        const palace = chart.palaces.find(p => p.functionId === unit.palace);
        return {
            branchId: palace?.branchId,
            branchName: palace?.branchName,
            hostPresent: palace?.stars?.some(star => star.starId === unit.starId)
        };
    };
    const statuses = {};
    let remediated = 0, newBatch = 0, legacyRejected = 0;
    const flipAudit = new Map(legacy.flippedControlsAudit.map(row => [`${row.unitId}::${row.controlKey}`, row]));
    const shiftAudit = new Map(legacy.geometryOrReasonShiftedAudit.map(row => [`${row.unitId}::${row.controlKey}`, row]));
    const reproducedFlips = [], reproducedShifts = [];
    const witnessStatus = (predicate, cast) => evaluateSupportingPendingUnit({ p2Unit: predicate, chart: cast.chart, active: simulation });
    const legacyBatchCache = new Map();
    const replay = (unit, control, witness, options) => {
        const compare = diagnosticsOf(unit.unitId, control);
        const { input } = witness;
        compare('NON_NUMERIC_GENDER', true, input?.gender === 1 || input?.gender === -1);
        const parsed = validateChartInput(input);
        compare('PUBLIC_INPUT_REJECTED', true, parsed.ok);
        const routed = routeChart(input);
        compare('PUBLIC_ROUTE_STATUS', 200, routed?.code);
        if (!parsed.ok) return;
        const cast = normalizedChartCastOf(parsed.value);
        compare('CHART_CAST_FAILED', true, cast?.chart?.ok === true);
        if (!cast?.chart?.ok) return;
        const actual = geometry(cast.chart, unit);
        compare('PUBLIC_ROUTE_GEOMETRY', actual, routed?.body?.ok ? geometry(routed.body, unit) : null);
        compare('WITNESS_GEOMETRY', { branchId: witness.branchId, branchName: witness.branchName, hostPresent: witness.hostPresent }, actual);
        if (witness.calculationIdentity) compare('CALCULATION_IDENTITY', witness.calculationIdentity, cast.calculationIdentity);
        const p2Unit = options.predicate;
        if (!p2Unit) { compare('PREDICATE_MISSING', true, false); return; }
        const run = active => evaluateSupportingPendingUnit({ p2Unit, chart: cast.chart, active });
        const simulated = run(simulation);
        statuses[simulated.status] = (statuses[simulated.status] ?? 0) + 1;
        compare('SIMULATED_STATUS', options.expectedStatus, simulated.status);
        compare('SIMULATED_REASONS', options.expectedReasons, simulated.reasons);
        compare('HISTORICAL_STATUS', options.historicalStatus, run(historicalKeys).status);
        const live = run(liveKeys);
        const liveStatus = live.status;
        if (options.liveStatus !== liveStatus) {
            const { day, month, year, hour, gender } = input;
            diagnostics.push({ unitId: unit.unitId, control, code: 'LIVE_STATUS',
                expected: options.liveStatus, actual: liveStatus, reasons: live.reasons,
                input: { day, month, year, hour, gender } });
        }
        if (options.liveReasons) compare('LIVE_REASONS', options.liveReasons, live.reasons);
        if (p2Unit.requiredDecisions?.some(key => !liveKeys.has(key))) compare('UNAUTHORIZED_LIVE_STATUS', 'UNRESOLVED', liveStatus);
    };
    for (const unit of legacy.units) {
        if (!legacyBatchCache.has(unit.sourceBatchPath)) legacyBatchCache.set(unit.sourceBatchPath, read(unit.sourceBatchPath));
        const batch = legacyBatchCache.get(unit.sourceBatchPath);
        const candidates = batch.candidates ?? batch.group1AuthoredToanThuQaQ1bCandidates ?? [];
        const original = candidates.find(candidate => candidate.unitId === unit.unitId);
        for (const [control, witness] of Object.entries(unit.canonicalEngineCastControls)) {
            remediated++;
            const predicate = predicateOf(original);
            const originalControl = original?.witnesses?.engineCastControls?.[control]
                ?? original?.witnesses?.controls?.[control] ?? original?.engineCastControls?.[control];
            const originalInput = controlInput(originalControl);
            const compareControl = diagnosticsOf(unit.unitId, control);
            const key = `${unit.unitId}::${control}`;
            const originalResponse = routeChart(originalInput);
            if (originalResponse?.code === 400) legacyRejected++;
            compareControl('LEGACY_PUBLIC_ROUTE_SHOULD_REJECT', 400, originalResponse?.code);
            if (originalInput && predicate) {
                const gender = ['nu', 'nữ', -1, 0].includes(originalInput.gender) ? -1 : 1;
                const direct = normalizedChartCastOf({ ...originalInput, gender });
                const unchecked = normalizedChartCastOf(originalInput);
                if (direct?.chart && unchecked?.chart) {
                    const directEval = witnessStatus(predicate, direct);
                    const uncheckedEval = witnessStatus(predicate, unchecked);
                    const flip = flipAudit.get(key);
                    const shift = shiftAudit.get(key);
                    const directGeometry = geometry(direct.chart, unit);
                    const oldGeometry = geometry(unchecked.chart, unit);
                    if (directEval.status !== witness.expectedStatusUnderTargetSupporting) {
                        reproducedFlips.push(key);
                        compareControl('DOCUMENTED_FLIP_PRESENT', true, Boolean(flip));
                        if (flip) {
                            compareControl('DOCUMENTED_FLIP_STATUS', flip.directNumericStatus, directEval.status);
                            compareControl('DOCUMENTED_FLIP_REASONS', flip.directNumericReasons, directEval.reasons);
                        }
                    }
                    if (shift) {
                        compareControl('DOCUMENTED_SHIFT_STATUS', shift.expectedStatus, directEval.status);
                        const changed = !isDeepStrictEqual(directGeometry, oldGeometry)
                            || !isDeepStrictEqual(directEval.reasons, uncheckedEval.reasons);
                        compareControl('DOCUMENTED_SHIFT_REPRODUCED', true, changed);
                        if (changed) reproducedShifts.push(key);
                    }
                } else compareControl('LEGACY_REPLAY_CAST_FAILED', true, false);
            } else compareControl('LEGACY_CONTROL_MISSING', true, false);
            replay(unit, control, witness, { predicate: predicateOf(original), expectedStatus: witness.expectedStatusUnderTargetSupporting,
                expectedReasons: witness.expectedReasonsUnderTargetSupporting, historicalStatus: witness.pre859AuthorityStatus, liveStatus: witness.live859AuthorityStatus });
        }
    }
    for (const { batch } of qBatches) {
        for (const unit of batch.candidates) {
            const p2Unit = predicateOf(unit);
            const reqKeys = p2Unit?.requiredDecisions ?? [];
            const allReqActive = reqKeys.length > 0 && reqKeys.every(key => liveKeys.has(key));
            for (const [control, witness] of Object.entries(unit.witnesses.engineCastControls)) {
                newBatch++;
                const override = qOverrides.get(`${unit.unitId}::${control}`);
                replay(unit, control, witness, { predicate: p2Unit, expectedStatus: witness.expectedStatus,
                    expectedReasons: witness.expectedReasons, historicalStatus: 'UNRESOLVED',
                    liveStatus: override?.status ?? unit.witnesses.liveAuthorityStatus,
                    liveReasons: override?.reasons ?? (allReqActive ? witness.expectedReasons : undefined) });
            }
        }
    }
    const compare = diagnosticsOf(null, null);
    compare('REMEDIATED_COUNT', 419, remediated);
    compare('NEW_BATCH_COUNT', 99, newBatch);
    compare('STATUS_FLIP_INVENTORY', [...flipAudit.keys()].sort(), reproducedFlips.sort());
    compare('SAME_STATUS_SHIFT_INVENTORY', [...shiftAudit.keys()].sort(), reproducedShifts.sort());
    const sha = execFileSync('git', ['rev-parse', 'HEAD'], { cwd: repoRoot, encoding: 'utf8' }).trim();
    return { sha, remediated, newBatch, legacyRejected, reproducedFlips, reproducedShifts,
        qLiveOverrides: qExpectations.overrides.length, statuses, diagnostics };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    const report = checkSupportingWitnesses();
    console.log(JSON.stringify(report, null, 2));
    if (report.diagnostics.length) process.exitCode = 1;
}
