import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import claimsDoc from '../../docs/knowledge/interpretation-claims.json' with { type: 'json' };
import { solarToLunar } from '../src/engine/lunar.js';
import { hourBranchIndex } from '../src/engine/hourBranch.js';
import { calculateTuVi } from '../src/engine/tuviRules.mjs';
import { normalizeChart } from '../src/engine/normalizeChart.js';
import { interpretChart } from '../src/interpretation/pipeline.js';
import { evaluateSemanticCondition, factsForChart } from '../src/knowledge/semantics/condition.js';
import { loadScenarios, runClaimDiagnostics } from '../src/knowledge/semantics/diagnostics.js';
import { loadBrightnessProfiles, profileContentSha256 } from '../src/knowledge/semantics/brightnessProfiles.js';
import { cohortInputs, expectedEligibility, predicateContracts } from './fixtures/independentContracts.mjs';
import { evaluateScenario, scenarioContext, semanticScenarios } from './fixtures/semanticScenarioV1.mjs';

// RULE_DERIVED_ORACLE: independent literal predicates on observed placements.
// The stored trees below are evaluation inputs, never the source of expectations.
// This is not an expert chart oracle or approval of any experimental reading.
const baseline = '9d3e1e4ec6c7974bc4b013929f0c3fbb84b7f54b';
const digest = value => createHash('sha256').update(value).digest('hex');
const starNames = { 'Tử Vi': 'tu_vi', 'Thiên Đồng': 'thien_dong', 'Thiên Lương': 'thien_luong',
    'Thiên Cơ': 'thien_co', 'Cự Môn': 'cu_mon', 'Phá Quân': 'pha_quan', 'Thiên Tướng': 'thien_tuong',
    'Kình Dương': 'kinh_duong', 'Đà La': 'da_la', 'Hỏa Tinh': 'hoa_tinh', 'Linh Tinh': 'linh_tinh' };
const branchIds = { 'Mão': 4, 'Dậu': 10 };
function inputTree(node) {
    if (['and', 'or'].includes(node.op)) return { op: node.op, items: node.items.map(inputTree) };
    if (node.op === 'star_present') {
        assert.ok(starNames[node.star], node.star);
        return { op: node.op, target: node.target, starId: starNames[node.star] };
    }
    if (node.op === 'same_palace') {
        assert.ok(node.stars.every(star => starNames[star]));
        return { op: node.op, target: node.target, starIds: node.stars.map(star => starNames[star]) };
    }
    if (node.op === 'branch') {
        assert.ok(node.branches.every(branch => branchIds[branch]));
        return { op: node.op, target: node.target, branchIds: node.branches.map(branch => branchIds[branch]) };
    }
    throw new Error(`Stored condition needs an explicitly reviewed mapping: ${node.op}`);
}
const cast = input => {
    const lunarInfo = solarToLunar(input.day, input.month, input.year);
    const tuviInfo = calculateTuVi(lunarInfo.canIndex, lunarInfo.chiIndex, lunarInfo.lunarDay, lunarInfo.lunarMonth,
        hourBranchIndex(input.hour), input.gender, lunarInfo.isLeapMonth);
    return normalizeChart({ input, lunarInfo, tuviInfo });
};
const scenarios = loadScenarios(), profiles = loadBrightnessProfiles();
const originalProfiles = JSON.stringify(profiles), originalScenarios = JSON.stringify(scenarios);
const inputs = cohortInputs();
assert.equal(inputs.length, 1152);
assert.equal(digest(JSON.stringify(inputs)), '832ede7ac4ad680293365b09c2f4f2861a042802d6014d0eb2ad429bdbfdb630');
assert.equal(claimsDoc.claims.length, 14);
assert.deepEqual(claimsDoc.claims.map(c => c.claimId), predicateContracts.map(c => c[0]));
const mapped = claimsDoc.claims.map(c => c.conditionTree ? inputTree(c.conditionTree) : null);
assert.deepEqual(mapped.flatMap((tree, i) => tree ? [] : [predicateContracts[i][0]]), [predicateContracts[0][0]]);

const independentReadings = semanticScenarios.filter(s => !['REQUIRES_OWNER_DECISION', 'UNRESOLVED_SOURCE'].includes(s.state));
assert.equal(independentReadings.length, 61);
const unrepresentable = new Set(['I7-G', '13G-male', '13G-male+B-host', '14G-male', '14G-male+B-host', '14P-T+male']);
const brightnessGated = new Set(['14L', '14T', '14P-T', '14P-L']);
const six = ['kinh_duong', 'da_la', 'hoa_tinh', 'linh_tinh', 'dia_khong', 'dia_kiep'];
const rows = Object.fromEntries(independentReadings.map(s => [s.id, {
    claimNumber: s.claimNumber, independentFires: 0, diagnosticFires: 0, unresolved: 0,
    gained: 0, lost: 0, independentNoteFires: 0, diagnosticNoteFires: 0,
    witnesses: { positive: null, negative: null }
}]));
const current = Object.fromEntries(predicateContracts.map(([id], i) => [id, {
    claimNumber: i + 1, mapped: Boolean(mapped[i]), expectedEligible: 0, legacyEligible: 0,
    semanticMatch: 0, semanticNoMatch: 0, expectedUnresolved: 0, witnesses: {}
}]));

// Binding consistency is an engineering/source-profile check, not authentication
// of the source passage. No approved brightness copy is manufactured here.
assert.equal(Object.keys(scenarios).length, 7);
for (const doc of Object.values(scenarios)) {
    const claim = claimsDoc.claims[doc.n - 1];
    assert.equal(doc.claimId, claim.claimId);
    assert.equal(doc.palace, predicateContracts[doc.n - 1][1]);
    assert.equal(doc.sourceProfile, claim.sourceProfile);
    assert.deepEqual(doc.sourceEdition, { sourceId: claim.sourceId, editionId: claim.editionId });
    assert.equal(doc.sourceRef.sourceId, claim.sourceId);
    for (const reading of [...doc.readings, ...doc.unrepresentableReadings]) {
        assert.ok(independentReadings.some(s => s.id === reading.id && s.claimNumber === doc.n), reading.id);
        assert.deepEqual(reading.sourceRef, doc.sourceRef);
    }
}
for (const profile of Object.values(profiles)) assert.equal(profile.approval.status, 'unapproved');

let decisions = 0, semanticDecisions = 0, expectedUnresolved = 0, chartsEligible = 0, claimHits = 0, diagnosticDecisions = 0;
for (const input of inputs) {
    const chart = cast(input), before = JSON.stringify(chart), reading = interpretChart(chart);
    assert.equal(chart.ok, true); assert.equal(reading.ok, true);
    const facts = factsForChart(chart);
    assert.equal(facts.ok, true);
    let any = false;
    for (const [index, contract] of predicateContracts.entries()) {
        const [id, target] = contract, row = current[id], want = expectedEligibility(contract, chart);
        const host = reading.statements.find(s => !s.thanOverlay && s.functionId === target);
        const gates = host.claimApplicability.filter(g => g.claimId === id);
        assert.equal(gates.length, 1, `${id} ${JSON.stringify(input)}`);
        assert.equal(gates[0].eligible, want, `${id} independent legacy predicate ${JSON.stringify(input)}`);
        assert.equal(gates[0].publicRelease, false);
        assert.equal(host.publicInterpretationReleased, false);
        row.expectedEligible += Number(want); row.legacyEligible += Number(gates[0].eligible);
        row.witnesses[want ? 'positive' : 'negative'] ??= input;
        any ||= want; claimHits += Number(want); decisions++;
        if (!mapped[index]) { row.expectedUnresolved++; expectedUnresolved++; continue; }
        const semantic = evaluateSemanticCondition(mapped[index], facts);
        assert.equal(semantic.status, want ? 'MATCH' : 'NO_MATCH', `${id} independent semantic predicate ${JSON.stringify(input)}`);
        row[want ? 'semanticMatch' : 'semanticNoMatch']++; semanticDecisions++;
    }
    chartsEligible += Number(any);
    for (const doc of Object.values(scenarios)) {
        const ctx = scenarioContext(chart, doc.n, input);
        const diagnostic = runClaimDiagnostics(doc.claimId, chart, { enabled: true, scenarios, profiles });
        assert.equal(diagnostic.ok, true, doc.claimId);
        assert.equal(diagnostic.baseline.eligible, ctx.current);
        assert.equal(diagnostic.records.length, independentReadings.filter(s => s.claimNumber === doc.n).length);
        for (const record of diagnostic.records) {
            const oracle = independentReadings.find(s => s.id === record.readingId), row = rows[record.readingId];
            const selection = evaluateScenario(oracle, ctx), want = selection.outcome === 'MATCH';
            row.independentFires += Number(want); row.independentNoteFires += Number(selection.noteSelected);
            row.witnesses[want ? 'positive' : 'negative'] ??= input;
            // No year-stem/owner-sex operand exists. An absent mapping is an
            // EXPECTED_UNRESOLVED result, even for an independently known false.
            let unresolved = unrepresentable.has(record.readingId);
            if (brightnessGated.has(record.readingId) && ctx.current && ctx.host.has('liem_trinh')) {
                const definiteExclusion = record.readingId.startsWith('14P-')
                    && (ctx.host.has('vu_khuc') || six.some(star => ctx.host.has(star)));
                unresolved = !definiteExclusion;
            }
            if (unresolved) {
                assert.equal(record.hypotheticalApplicability, 'UNRESOLVED', `${record.readingId} ${JSON.stringify(input)}`);
                assert.equal(record.comparison, 'UNRESOLVED');
                row.unresolved++; row.witnesses.unresolved ??= input;
                assert.ok(record.reasonCodes.includes(unrepresentable.has(record.readingId) ? 'NOT_REPRESENTABLE' : 'PROFILE_NOT_APPROVED'));
            } else {
                assert.equal(record.hypotheticalApplicability === 'APPLIES', want, `${record.readingId} independent alternative ${JSON.stringify(input)}`);
                assert.notEqual(record.hypotheticalApplicability, 'UNRESOLVED');
                assert.equal(record.comparison, want === ctx.current ? 'SAME' : want ? 'GAINED' : 'LOST');
                row.diagnosticFires += Number(want);
                row.gained += Number(want && !ctx.current); row.lost += Number(!want && ctx.current);
                assert.equal(record.alternativeNotes.length > 0, selection.noteSelected);
                row.diagnosticNoteFires += Number(record.alternativeNotes.length > 0);
            }
            assert.equal(record.label, 'EXPERIMENTAL_NOT_APPROVED');
            diagnosticDecisions++;
        }
    }
    assert.equal(JSON.stringify(chart), before, 'diagnostics changed chart');
    assert.deepEqual(interpretChart(chart), reading, 'diagnostics changed default interpretation');
}
assert.deepEqual([decisions, semanticDecisions, expectedUnresolved, chartsEligible, claimHits, diagnosticDecisions],
    [16128, 14976, 1152, 647, 770, 70272]);
for (const row of Object.values(current)) assert.ok(row.witnesses.positive && row.witnesses.negative);

// Recorded packet counts are comparison targets, not expected-value generators.
const packetFiles = ['claims_01_02_07', 'claims_09_12_13_14'].map(n => `docs/engineering/quality/adjudication/${n}.json`);
const packetRows = new Map();
for (const file of packetFiles) {
    const packet = JSON.parse(readFileSync(new URL(`../../${file}`, import.meta.url)));
    for (const claim of Array.isArray(packet.claims) ? packet.claims : Object.values(packet.claims))
        for (const [id, value] of Array.isArray(claim.interpretations) ? claim.interpretations.map(r => [r.id, r]) : Object.entries(claim.interpretations)) packetRows.set(id, value);
}
assert.deepEqual([...packetRows.keys()].sort(), Object.keys(rows).sort());
for (const [id, row] of Object.entries(rows)) {
    const packet = packetRows.get(id);
    assert.equal(row.independentFires, packet.cohort?.firesAfter ?? packet.firesAfter, id);
    if (packet.alternativeCaseNoteFires !== undefined) assert.equal(row.independentNoteFires, packet.alternativeCaseNoteFires, id);
    if (unrepresentable.has(id)) {
        assert.equal(row.unresolved, 1152); row.classification = 'EXPECTED_UNRESOLVED';
    } else if (brightnessGated.has(id)) {
        assert.equal(row.unresolved, id.startsWith('14P-') ? 15 : 18);
        assert.ok(row.diagnosticFires <= row.independentFires && row.independentFires <= row.diagnosticFires + row.unresolved);
        row.classification = 'BOUNDED_UNRESOLVED';
    } else {
        assert.equal(row.unresolved, 0); assert.equal(row.diagnosticFires, row.independentFires);
        assert.equal(row.diagnosticNoteFires, row.independentNoteFires); row.classification = 'EXACT_INDEPENDENT_PARITY';
    }
    assert.ok(row.witnesses.negative, id);
    if (row.independentFires > 0) assert.ok(row.witnesses.positive, id);
    else assert.equal(row.witnesses.positive, null, `${id}: no positive exists in this cohort; do not invent one`);
}
assert.equal(JSON.stringify(profiles), originalProfiles);
assert.equal(JSON.stringify(scenarios), originalScenarios);
const evidence = { schemaVersion: 1, baseline,
    oracle: 'independent literal source-contract and selection mathematics on observed placements; not expert/source approval',
    mapping: 'test-only explicit conversion of current stored trees; no production shadow adapter exists at this baseline',
    cohort: { charts: inputs.length, decisions, semanticMappedDecisions: semanticDecisions, expectedUnresolvedMappings: expectedUnresolved,
        eligibleCharts: chartsEligible, claimHits, withheldClaims: 14, publicClaims: 0, diagnosticDecisions },
    scenarios: { exact: 51, brightnessBounded: 4, expectedUnresolved: 6, countDiscrepancies: 0 },
    sourceDigests: packetFiles.map(file => ({ file, sha256: digest(readFileSync(new URL(`../../${file}`, import.meta.url))) })),
    sourceProfiles: Object.values(profiles).map(p => ({ id: p.profileId, version: p.version, status: p.approval.status, contentSha256: profileContentSha256(p) })),
    current, readings: rows };
if (process.argv.includes('--report')) {
    const dir = new URL('../../docs/engineering/quality/semantic-shadow-validation/', import.meta.url);
    mkdirSync(dir, { recursive: true });
    writeFileSync(new URL('differential-evidence.json', dir), `${JSON.stringify(evidence, null, 2)}\n`);
}
console.log('Independent shadow differential: 16128 legacy decisions, 14976 mapped semantic decisions, 1152 EXPECTED_UNRESOLVED mappings; 51 exact/4 bounded/6 unrepresentable readings, zero count discrepancies');
