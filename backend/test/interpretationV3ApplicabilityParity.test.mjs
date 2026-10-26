// Legacy behavior comparison, not an independent source-meaning or chart-placement oracle.
import test from 'node:test';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { writeFileSync, mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { buildApplicabilityReport } from '../src/knowledge/semantics/interpretationV3/applicabilityReport.js';
import { evaluateV3Applicability } from '../src/knowledge/semantics/interpretationV3/applicability.js';
import { CANDIDATE_CORE } from '../src/knowledge/semantics/candidateProfile.js';
import { evaluateContextualEntry } from '../src/knowledge/semantics/contextualProfile.js';
import { chartContextOf, makeLeafContext } from '../src/knowledge/semantics/contextualLeaves.js';
import { evaluateSemanticCondition } from '../src/knowledge/semantics/condition.js';
import { cohortInputs } from './fixtures/independentContracts.mjs';
import { inputs, prepared, cast, chartContext } from './fixtures/v3Applicability.mjs';
const root = fileURLToPath(new URL('../../', import.meta.url));
test('all P1 Ref001 rows and 119 P2 expectations are accounted for without borrowing expected results', () => {
    const report = buildApplicabilityReport(root);
    assert.deepEqual(report.p1, { total: 242, matches: 158, differences: 84 });
    assert.ok(report.rows.filter(r => !r.matchesP1).every(r => r.difference === 'MIGRATION_BLOCKER_PRESERVED'));
    assert.equal(report.p2.total, 119); assert.equal(report.p2.rows.filter(r => r.difference === 'P2_ENCODING_PENDING_SPRINT_C').length, 80);
    assert.ok(report.p2.rows.every(r => [null, 'P2_ENCODING_PENDING_SPRINT_C', 'RULE_E_PENDING_SPRINT_B', 'MIGRATION_BLOCKER_PRESERVED'].includes(r.difference)));
    assert.deepEqual(report.p2.witnesses.byKind, { SYNTHETIC_MUTATION: 72, ENGINE_CAST: 6 });
    assert.equal(report.p2.verification.hashBoundToSpecs, true);
    const first = report.rows.find(r => r.unitId === 'CSI-v1-thien_phu-menh-12'); assert.deepEqual(first.conventions, ['DSP-59']);
});
test('158 evaluable contextual units on fixed1152civil-input cohort preserve legacy behavior except explicit7.1/anchor changes', () => {
    const candidates = inputs.documents.specs.candidates.filter(source => {
        const row = inputs.documents.register.rows.find(r => r.unit === source.id), origins = inputs.documents.nodeOrigins.units.find(r => r.unit === source.id);
        return row.inProfile && !origins.nodes.some(n => n.conventions.includes('TREE-LIMIT') || n.withinConventions?.includes('TREE-LIMIT'));
    });
    assert.equal(candidates.length, 158);
    const handles = new Map(candidates.map(source => [source.id, prepared(source.id).handle]));
    const cohort = cohortInputs(); assert.equal(cohort.length, 1152);
    const differences = []; let decisions = 0;
    for (const [chartIndex, input] of cohort.entries()) {
        const chart = cast(input), context = chartContext(chart); assert.equal(context.valid, true);
        const facts = CANDIDATE_CORE.chartFactsReader(chart), leafContext = chartContextOf(chart);
        for (const source of candidates) {
            const actual = evaluateV3Applicability(handles.get(source.id), context.handle);
            assert.notEqual(actual.result, 'NOT_EVALUABLE', source.id);
            const old = evaluateContextualEntry({ entryId: source.id, condition: source.condition, exclusion: source.exclusion ?? null, enabled: true }, facts, leafContext);
            const projected = ({ APPLIES: 'MATCH', APPLIES_UNDER_CONVENTION: 'MATCH', DOES_NOT_APPLY: 'NO_MATCH', EXCLUDED: 'EXCLUDED', UNRESOLVED: 'UNRESOLVED' })[actual.result];
            if (projected !== old.result) {
                let reason;
                const present = chart.palaces.find(p => p.functionId === source.palaceRole).stars.some(s => s.starId === source.starId);
                if (!present && actual.result === 'DOES_NOT_APPLY') reason = 'EXPLICIT_ANCHOR_ABSENCE';
                else if (old.result === 'UNRESOLVED' && actual.result === 'EXCLUDED' && old.parts.condition.status === 'UNRESOLVED' && source.exclusion) {
                    const exclusion = evaluateSemanticCondition(source.exclusion, facts(), makeLeafContext(leafContext).ctx);
                    assert.equal(exclusion.status, 'MATCH'); reason = 'CONTRACT_7_1_EXCLUSION_WINS_OVER_UNRESOLVED_CONDITION';
                }
                assert.ok(reason, `unexpected:${source.id}:cohortIndex${chartIndex}:${old.result}->${actual.result}`);
                differences.push({ unitId: source.id, chartIndex, legacy: old.result, actual: actual.result, reason });
            }
            decisions++;
        }
    }
    assert.equal(decisions, 182016);
    // Exact per-case differences are a local engineering artifact; no birth input is logged or persisted.
    const folder = resolve(root, '.b3/autodev/v3-applicability'); mkdirSync(folder, { recursive: true });
    writeFileSync(resolve(folder, 'cohort-parity.json'), JSON.stringify({ schema: 'b3.v3-applicability-cohort/1', charts: 1152, units: 158, decisions,
        calendar: 'b3-vietnamese-utc7/v1', differences }, null, 2) + '\n');
    console.log(JSON.stringify({ charts: cohort.length, units: candidates.length, decisions, intentionalDifferences: differences.length }));
});
