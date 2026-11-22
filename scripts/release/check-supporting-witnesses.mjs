// Non-mutating acceptance replay for the frozen Supporting-Star 150 evidence.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { isDeepStrictEqual } from 'node:util';
import { validateChartInput } from '../../backend/src/engine/chartInput.js';
import { createContextualRoutes, normalizedChartCastOf } from '../../backend/src/routes/contextualRoutes.js';
import { activeDecisions } from '../../backend/src/knowledge/semantics/domainContracts/authority.js';
import { SUPPORTING_REACHABLE_DECISION_KEYS } from '../../backend/src/knowledge/semantics/domainContracts/contracts.js';
import { evaluateSupportingPendingUnit } from '../../backend/src/knowledge/semantics/domainContracts/supportingPendingEval.js';
import { loadPublishedDomainAuthority, V3_DOMAIN_AUTHORITY_BASE, V3_DOMAIN_AUTHORITY_V2_BASE } from '../../backend/src/knowledge/v3Release/v3Runtime.js';

const root = fileURLToPath(new URL('../../', import.meta.url));
const evidenceDir = 'docs/engineering/release-preparation/supporting-150-expansion-anti3';
const historicalBase = 'd539bf6e1f1c0464b448273265ad5457e93b8864';
const qBatches = ['q1-khong-kiep-j2-cohost', 'q2-j2-j3-palace-clauses', 'q3-naj-w1-classical', 'q4-j1-fawei-w1-fixed'];
const simulation = new Set(SUPPORTING_REACHABLE_DECISION_KEYS);
const read = file => JSON.parse(fs.readFileSync(path.join(root, file), 'utf8'));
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
const predicateOf = candidate => candidate?.conditionsAndExceptions?.p2Unit ?? candidate?.p2Unit;
const controlInput = control => control?.input ?? control;

export function checkSupportingWitnesses() {
    const live = loadPublishedDomainAuthority(root, Date.now(), V3_DOMAIN_AUTHORITY_BASE, V3_DOMAIN_AUTHORITY_V2_BASE);
    const historical = loadPublishedDomainAuthority(root, Date.now(), V3_DOMAIN_AUTHORITY_BASE, historicalBase);
    if (!live || !historical) throw new Error('Cannot load current and historical published authority');
    const liveKeys = activeDecisions(live), historicalKeys = activeDecisions(historical);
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
    for (const batchId of qBatches) {
        const batch = read(`${evidenceDir}/batches/batch-${batchId}/batch.v1.json`);
        for (const unit of batch.candidates) {
            for (const [control, witness] of Object.entries(unit.witnesses.engineCastControls)) {
                newBatch++;
                replay(unit, control, witness, { predicate: predicateOf(unit), expectedStatus: witness.expectedStatus,
                    expectedReasons: witness.expectedReasons, historicalStatus: 'UNRESOLVED', liveStatus: unit.witnesses.liveAuthorityStatus });
            }
        }
    }
    const compare = diagnosticsOf(null, null);
    compare('REMEDIATED_COUNT', 419, remediated);
    compare('NEW_BATCH_COUNT', 99, newBatch);
    compare('STATUS_FLIP_INVENTORY', [...flipAudit.keys()].sort(), reproducedFlips.sort());
    compare('SAME_STATUS_SHIFT_INVENTORY', [...shiftAudit.keys()].sort(), reproducedShifts.sort());
    const sha = execFileSync('git', ['rev-parse', 'HEAD'], { cwd: root, encoding: 'utf8' }).trim();
    return { sha, remediated, newBatch, legacyRejected, reproducedFlips, reproducedShifts, statuses, diagnostics };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    const report = checkSupportingWitnesses();
    console.log(JSON.stringify(report, null, 2));
    if (report.diagnostics.length) process.exitCode = 1;
}
