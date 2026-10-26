import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { build, outputs, HERE, sectionFor } from './build.mjs';
import { validate, PALACES } from './validate.mjs';
const source = build();
const bad = (change, match) => { const doc = structuredClone(source); change(doc); assert.match(validate(doc).join('\n'), match); };
test('twelve source-bound dossiers validate without runtime evaluation', () => {
  assert.deepEqual(validate(source), []);
  assert.equal(source.dossiers.length, 12);
  assert.equal(Object.keys(source.sourceUnits).length, 119);
});
test('deterministic artifacts match the committed authored research', () => {
  for (const [name, text] of Object.entries(outputs(build()))) assert.equal(readFileSync(resolve(HERE, name), 'utf8'), text);
});
test('exact source-derived unit coverage for all12 palaces', () => {
  assert.deepEqual(source.dossiers.map(p => p.palaceId), PALACES);
  assert.deepEqual(source.dossiers.map(p => p.unitIds.length), [20,11,12,7,10,12,9,7,4,15,12,0]);
  bad(d => d.dossiers.pop(), /not exactly12|missing\/duplicate/);
});
test('physical Thân is distinct from the body palace', () => {
  const brothers = source.dossiers.find(p => p.palaceId === 'huynh_de');
  assert.equal(brothers.identity.branch, 'Thân'); assert.equal(brothers.isBodyPalace, false);
  bad(d => d.dossiers.find(p => p.palaceId === 'huynh_de').isBodyPalace = true, /confused with body/);
});
test('wrong branch, actual stars or calculation convention fails', () => {
  bad(d => d.dossiers[0].identity.branch = 'Thân', /identity changed/);
  bad(d => d.chartRef.calendarConvention = 'other', /profile\/convention/);
});
test('unit removal and duplicate executable counting both fail', () => {
  bad(d => delete d.sourceUnits[d.dossiers[0].unitIds[0]], /inventory differs/);
  bad(d => d.dossiers[0].unitIds.pop(), /missing\/duplicate|omitted or misplaced/);
  bad(d => d.dossiers[1].unitIds.push(d.dossiers[0].unitIds[0]), /missing\/duplicate|omitted or misplaced/);
});
test('P3 projection keeps P2 identity instead of becoming another executable unit', () => {
  assert.equal(source.p3Interactions.length, 25);
  bad(d => d.p3Interactions[0].sourceUnitId = 'invented', /P3 projections modified/);
});
test('all synthesis sections need complete valid citations', () => {
  bad(d => d.dossiers[0].sections[0].citedUnits.pop(), /missing citation/);
  bad(d => d.dossiers[0].sections.push({kind:'context',citedUnits:[]}), /empty\/invalid|required section/);
});
test('source polarity, full conditions and exclusions remain immutable', () => {
  const id = source.dossiers[0].unitIds[0];
  bad(d => d.sourceUnits[id].sourceUnit.valence = 'NEUTRAL', /original polarity/);
  bad(d => d.sourceUnits[id].sourceUnit.condition = {op:'always'}, /original polarity/);
  bad(d => d.sourceUnits[id].sourceUnit.exclusion = null, /original polarity/);
});
test('CONTESTED peers cannot be dropped or silently selected', () => {
  const palace = source.dossiers.find(p => p.palaceId === 'phu_the');
  assert.equal(palace.sections.find(s => s.kind === 'contested').citedUnits.length, 2);
  bad(d => d.dossiers.find(p => p.palaceId === 'phu_the').relationRefs.pop(), /peers omitted/);
  bad(d => d.sourceUnits['CSI-v1-tu_vi-phu_the-05'].sourceUnit.expected.result = 'APPLIES', /original polarity/);
});
test('UNRESOLVED source results are not promoted', () => {
  const unit = Object.values(source.sourceUnits).find(e => e.sourceUnit.expected.result === 'UNRESOLVED');
  bad(d => d.sourceUnits[unit.sourceUnit.unitId].sourceUnit.expected.result = 'APPLIES', /original polarity/);
});
test('NOT_EVALUABLE has its own code even when displayed in unresolved evidence', () => {
  const input = { valence:'FAVOURABLE', expected:{result:'NOT_EVALUABLE'} };
  assert.equal(sectionFor(input), 'unresolved'); assert.equal(input.expected.result, 'NOT_EVALUABLE');
  assert.throws(() => sectionFor({valence:'FAVOURABLE',expected:{result:'UNKNOWN'}}), /Unknown applicability/);
});
test('source-derived cross-palace geometry remains explicit context only', () => {
  const menh = source.dossiers[0];
  assert.deepEqual([...new Set(menh.crossRefs.filter(r => r.relation === 'tam_hop').map(r => r.palaceId))].sort(), ['quan_loc','tai_bach']);
  assert.ok(menh.crossRefs.some(r => r.relation === 'tam_phuong_tu_chinh' && r.palaceId === 'thien_di'));
  bad(d => d.dossiers.at(-1).crossRefs.push({palaceId:'no_boc',relation:'xung_chieu',citedUnits:[]}), /implicit\/uncited/);
});
test('a structural formation hit never makes blocked interpretation APPLIES', () => bad(d => d.formationResearch.find(r => r.id === 'P3-F-PT-REGISTRY').expected.result = 'APPLIES', /formation structure promoted/));
test('VCD borrowing remains unresolved without D5', () => {
  for (const id of ['huynh_de','tai_bach']) bad(d => d.dossiers.find(p => p.palaceId === id).vcd.borrowedMainStarIds.push('tu_vi'), /VCD borrowing activated/);
  bad(d => d.methodResearch.vcd.activeBorrowing = 'OPPOSITE', /VCD research activated/);
});
test('NONE method cannot carry an overall verdict or candidate activation', () => {
  bad(d => d.dossiers[0].overallVerdict = 'favourable', /overall verdict forbidden/);
  bad(d => d.methodResearch.methods[0].activation = 'SELECTED', /candidate activated/);
});
test('arbitrary scores, weights and rankings are rejected at any level', () => {
  for (const key of ['score','weight','rank','confidence','percentage']) bad(d => d.dossiers[0][key] = 1, /prohibited scoring/);
});
test('source quotation and stale hash mutations fail', () => {
  const id = source.dossiers[0].unitIds[0];
  bad(d => d.sourceUnits[id].sourceEvidence.original += ' invented', /altered source/);
  bad(d => d.methodResearch.sources[0].lfSha256 = '0'.repeat(64), /stale source hash/);
  bad(d => d.inputs[0].sha256 = '0'.repeat(64), /stale input hash/);
});
test('broken source references and valid-but-wrong reconciliation pointers fail', () => {
  bad(d => d.methodResearch.sources[0].path = 'docs/nonexistent-source.txt', /broken source reference/);
  bad(d => d.reconciliation.rows[0].latest.units[0].sourceRef.pointer = '/units/0', /pointer targets wrong source/);
});
test('reconciliation details may not omit an existing unit', () => bad(d => d.reconciliation.rows[0].latest.units.pop(), /detail coverage mismatch/));
test('source clause gaps stay explicit instead of being filled from model knowledge', () => {
  assert.equal(source.sourceUnits['CSI-v1-thien_phu-menh-16'].sourceUnit.clause, null);
  bad(d => d.sourceUnits['CSI-v1-thien_phu-menh-16'].statementStatus = 'INHERITED_EXACT_CLAUSE', /silently filled/);
});
test('D4 and source gaps cannot disappear to make a dossier look complete', () => {
  bad(d => d.dossiers[0].gaps = [], /method gap dropped|source gap omitted|source clause gap/);
});
test('two counterexample palace witnesses are inherited, not evaluator-generated', () => {
  assert.equal(source.counterexamples.fixtures.length, 2);
  assert.deepEqual(source.counterexamples.fixtures.map(f => f.witness.expected), ['APPLIES_UNDER_CONVENTION','DOES_NOT_APPLY']);
  bad(d => d.counterexamples.fixtures[0].witness.expected = 'APPLIES', /invented counterexample/);
});
test('method research and every source retain unresolved provenance and withheld publication', () => {
  for (const [key, value] of [['publication','RELEASED'],['sourceAuthentication','VERIFIED'],['rights','CLEARED']]) bad(d => d.methodResearch[key] = value, /provenance\/release lock/);
  bad(d => d.methodResearch.sources[0].sourceAuthentication = 'VERIFIED', /source provenance approval/);
});

test('dimension, survey and source-branch evidence citations are all checked', () => {
  bad(d => d.methodResearch.dimensionFindings[0].sourceRefs[0] = 'MISSING', /broken nested method source/);
  bad(d => d.methodResearch.surveyGaps[0].sourceRefs[0] = 'MISSING', /broken nested method source/);
  bad(d => d.methodResearch.methods.find(m => m.branchEvidence).branchEvidence[0].sourceRef = 'MISSING', /broken nested method source/);
});
