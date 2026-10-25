// Legacy behavior parity, not a V3 evaluator or a source-correctness oracle.
import test from 'node:test';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { loadMigrationInputs, buildMigration, validateMigration } from '../src/knowledge/semantics/interpretationV3/migration.js';
import { compileMigrationUnit } from '../src/knowledge/semantics/interpretationV3/contextualMigration.js';
import { convertB3 } from '../src/calendar/b3Calendar.js';
import { calculateTuVi } from '../src/engine/tuviRules.mjs';
import { normalizeChart } from '../src/engine/normalizeChart.js';
import { hourBranchIndex } from '../src/engine/hourBranch.js';
import { evaluateContextualEntry } from '../src/knowledge/semantics/contextualProfile.js';
import { applyAnchorInvariant, resolveContextualInterpretation } from '../src/knowledge/semantics/contextualResolver.js';
import { CANDIDATE_CORE } from '../src/knowledge/semantics/candidateProfile.js';
import { chartContextOf } from '../src/knowledge/semantics/contextualLeaves.js';
import { evaluateSemanticCondition } from '../src/knowledge/semantics/condition.js';
import { COUNTEREXAMPLES } from './fixtures/reference-chart-001.cohort.mjs';
const inputs = loadMigrationInputs(fileURLToPath(new URL('../../', import.meta.url)));
const options = { compileUnit: compileMigrationUnit };
const output = buildMigration(inputs, options);
const fields = new Set(['origin', 'originRef', 'ruleCode', 'evidence', 'conventions', 'withinConventions']);
const legacy = n => n === null ? null : Object.fromEntries(Object.entries(n).filter(([k]) => !fields.has(k)).map(([k, v]) => [k,
    k === 'items' ? v.map(legacy) : k === 'item' ? legacy(v) : k === 'operand' && n.op === 'unresolved' ? v.operand : v]));
const input = { name: '', day: 10, month: 3, year: 1993, hour: 12, gender: 1 };
function chartOf(input) {
    const l = convertB3(input).lunar;
    return normalizeChart({ input, lunarInfo: l, tuviInfo: calculateTuVi(l.canIndex, l.chiIndex, l.lunarDay, l.lunarMonth, hourBranchIndex(input.hour), input.gender, l.isLeapMonth) });
}
function result(entry, chart) {
    const facts = CANDIDATE_CORE.chartFactsReader(chart);
    const raw = evaluateContextualEntry({ entryId: entry.id, starId: entry.starId, palaceRole: entry.palaceRole, condition: entry.condition, exclusion: entry.exclusion ?? null, enabled: true }, facts, chartContextOf(chart));
    const present = raw.result === 'MATCH' ? evaluateSemanticCondition({ op: 'star_present', target: entry.palaceRole, starId: entry.starId }, facts()).status : null;
    return applyAnchorInvariant(raw, present).result;
}
test('real adapter reconciles 348 rows: 158 unresolved, 187 blocked, three duplicate archives', () => {
    assert.deepEqual(output.report.counts.byDisposition, { MIGRATED_UNRESOLVED: 158, BLOCKED_SOURCE_OR_DOMAIN: 187, DUPLICATE_PROVENANCE: 3 });
    assert.equal(output.units.length, 242);
    assert.ok(output.units.every(u => u.status.editorialRelease.state === 'WITHHELD'));
    assert.ok(output.units.every(u => !u.statement.limitations.some(l => ['not_a_verified_life_event', 'no_public_release'].includes(l))));
    assert.deepEqual(validateMigration(output, inputs, options), { valid: true, errors: [] });
    const treeBlocked = output.report.rows.filter(r => r.blockers.includes('ORIGINAL_FULL_TREE_UNAVAILABLE'));
    assert.equal(treeBlocked.length, 3);
    assert.equal(output.report.rows.filter(r => r.blockers.includes('SPEC_ONLY_NOT_EVALUABLE')).length, 81);
    assert.deepEqual(output.sourceDocuments.ref001, inputs.documents.ref001);
});
test('every candidate projection preserves ASTs and legacy eligibility on reference plus invariant-valid counterexamples', () => {
    const units = new Map(output.units.map(u => [u.unitId, u]));
    const charts = [input, ...COUNTEREXAMPLES.map(c => c.input)].map(chartOf);
    const expected = new Map(inputs.documents.ref001.allResults.map(r => [r.unit, r.baseline]));
    for (const source of inputs.documents.specs.candidates) {
        const unit = units.get(source.id); assert.ok(unit, source.id);
        const projected = { ...source, condition: legacy(unit.condition), exclusion: legacy(unit.exclusion) };
        assert.deepEqual(projected.condition, source.condition); assert.deepEqual(projected.exclusion, source.exclusion ?? null);
        for (const [i, chart] of charts.entries()) {
            assert.equal(result(projected, chart), result(source, chart), `${source.id}/chart${i}`);
            if (i === 0) assert.equal(result(projected, chart), expected.get(source.id), source.id);
        }
    }
    // All 161 evaluable profile rows also cross-check the production resolver on Reference Chart 001.
    const resolver = resolveContextualInterpretation(charts[0], { enabled: true, asIfEnabled: true });
    const resolved = new Map(resolver.contexts.flatMap(c => c.candidates.map(r => [r.id, r.result])));
    const profileRows = inputs.documents.register.rows.filter(r => r.family === 'contextual' && r.inProfile);
    assert.equal(profileRows.length, 161);
    for (const row of profileRows) assert.equal(resolved.get(row.unit), expected.get(row.unit), row.unit);
    assert.equal(inputs.documents.ref001.matches.length, 6);
});
