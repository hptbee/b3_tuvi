// Read-only engine observation of one scenario through the CURRENT private T01 path. Imported by the node:test file.
// It calls only existing exported preparation functions; it compares nothing against meaning and grants nothing.
// Requires backend dependencies (ajv); callers must check `runtimeAvailable()` first.
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { ROOT } from './validate-t01-contract-readiness.mjs';

export function runtimeAvailable() {
    try { createRequire(resolve(ROOT, 'backend/package.json')).resolve('ajv'); return true; } catch { return false; }
}

const load = p => import(pathToFileURL(resolve(ROOT, p)).href);

export async function observe(s) {
    const { convertB3 } = await load('backend/src/calendar/b3Calendar.js');
    const { castLocalChart, chartDigest, LOCAL_PROFILE } = await load('backend/src/knowledge/semantics/interpretationV3/preview/evaluate.js');
    const { prepareTemporalNatal, buildTemporalContext } = await load('backend/src/knowledge/semantics/interpretationV3/temporalContext.js');
    const { buildTemporalClauseReadiness } = await load('backend/src/knowledge/semantics/interpretationV3/temporalClauseReadiness.js');
    const { buildTemporalCanonicalBinding, validateTemporalCanonicalBinding } = await load('backend/src/knowledge/semantics/interpretationV3/temporalCanonicalProposal.js');
    const o = { natalCertainty: null, natalMenhBranch: null, natalRejection: null, contextRejection: null, contextCalculationStatus: null,
        viewLunarYear: null, pointerBranch: null, readinessCalculationReadiness: null, readinessOperands: {}, readinessReasons: [],
        bindingAvailability: null, bindingOperands: {}, bindingRejection: null, reasonCodes: [] };
    const c = convertB3({ year: s.natal.year, month: s.natal.month, day: s.natal.day });
    if (c.ok) o.natalCertainty = c.calendar.certainty;
    let chart;
    try { chart = castLocalChart(s.natal).normalizedChart; } catch (e) { o.natalRejection = e.message; return o; }
    const menh = chart.palaces.filter(p => p.isMenh && p.functionId === 'menh');
    o.natalMenhBranch = menh.length === 1 ? menh[0].branchId - 1 : null;
    const digest = s.mutation === 'STALE_CHART_DIGEST' ? '0'.repeat(64) : chartDigest(chart);
    const natal = prepareTemporalNatal({ input: s.natal, chartDigest: digest, profile: LOCAL_PROFILE });
    if (!natal.valid) { o.natalRejection = natal.reasonCodes[0]; return o; }
    let ctx;
    try { ctx = buildTemporalContext(natal.handle, s.request); } catch (e) { o.contextRejection = e.message; return o; }
    o.contextCalculationStatus = ctx.calculationStatus;
    o.viewLunarYear = ctx.periodIdentity.viewingLunarYear;
    o.pointerBranch = ctx.physicalBranch?.index ?? null;
    o.reasonCodes = [...ctx.reasonCodes];
    const r = buildTemporalClauseReadiness(natal.handle, s.request, 'P7-T01');
    o.readinessCalculationReadiness = r.calculationReadiness;
    for (const x of r.operands) o.readinessOperands[x.kind] = x.value;
    o.readinessReasons = [...r.reasons];
    let b;
    try { b = buildTemporalCanonicalBinding(natal.handle, s.request); } catch (e) { o.bindingRejection = e.message; return o; }
    o.bindingAvailability = b.availability;
    for (const x of b.operands) o.bindingOperands[x.kind] = x.value;
    o.reasonCodes = [...b.reasonCodes];
    o.governance = { executionAuthorization: b.executionAuthorization, interpretation: b.interpretation, publication: b.publication, method: b.method };
    if (s.mutation === 'FOREIGN_BINDING') {
        const foreign = buildTemporalCanonicalBinding(natal.handle, s.foreignRequest);
        o.mutationAccepted = validateTemporalCanonicalBinding(foreign, natal.handle, s.request).valid;
    } else if (s.mutation === 'FORGED_AVAILABILITY') {
        const forged = structuredClone(b); forged.availability = 'AVAILABLE';
        o.mutationAccepted = validateTemporalCanonicalBinding(forged, natal.handle, s.request).valid;
    } else if (s.mutation === 'FORGED_OPERAND') {
        const forged = structuredClone(b); const m = forged.operands.find(x => x.kind === 'NATAL_MENH_BRANCH');
        m.value = (m.value + 1) % 12;
        o.mutationAccepted = validateTemporalCanonicalBinding(forged, natal.handle, s.request).valid;
    }
    return o;
}
