#!/usr/bin/env node
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { materialize } from './compact.mjs';
import { isDeepStrictEqual as equal } from 'node:util';
import { HERE, ROOT, P1, P2, P3, read, local, sha, excerpt, build, outputs, sectionFor, crossRefs } from './build.mjs';
export const PALACES = ['menh', 'phu_mau', 'phuc_duc', 'dien_trach', 'quan_loc', 'no_boc', 'thien_di', 'tat_ach', 'tai_bach', 'tu_tuc', 'phu_the', 'huynh_de'];
const KINDS = ['favourable', 'unfavourable', 'mixed', 'conditions', 'contested', 'unresolved', 'not_applicable', 'context'];
const RESULTS = new Set(['APPLIES', 'APPLIES_UNDER_CONVENTION', 'CONTESTED', 'UNRESOLVED', 'NOT_EVALUABLE', 'DOES_NOT_APPLY', 'EXCLUDED']);
export function validate(doc = build()) {
  const errors = [];
  const check = (ok, why) => { if (!ok) errors.push(why); };
  const byteCache = new Map(), jsonCache = new Map(), lineCache = new Map();
  const bytesFor = path => { if (!byteCache.has(path)) byteCache.set(path, readFileSync(resolve(ROOT, path))); return byteCache.get(path); };
  const jsonFor = path => { if (!jsonCache.has(path)) jsonCache.set(path, JSON.parse(bytesFor(path))); return jsonCache.get(path); };
  const linesFor = path => { if (!lineCache.has(path)) lineCache.set(path, bytesFor(path).toString('utf8').replaceAll('\r\n', '\n').split('\n')); return lineCache.get(path); };
  const p2 = read(P2), p3 = read(P3 + 'interactions.authored.json'), formations = read(P3 + 'formations.authored.json');
  const origins = read(P1 + 'node-origins.json'), p1Relations = read(P1 + 'relations.json');
  const byId = new Map(p2.units.map(unit => [unit.unitId, unit]));
  const idSet = new Set(byId.keys());
  function resolveRef(ref, label) {
    try {
      check(typeof ref.path === 'string' && ref.path.startsWith('docs/'), `${label}: invalid reference path`);
      const bytes = bytesFor(ref.path);
      if (ref.fileSha256) check(sha(bytes) === ref.fileSha256, `${label}: stale file hash`);
      if (ref.pointer !== undefined) {
        let value = jsonFor(ref.path);
        for (const key of ref.pointer.split('/').slice(1)) value = value[key.replaceAll('~1', '/').replaceAll('~0', '~')];
        check(value !== undefined, `${label}: broken pointer`); return value;
      }
    } catch { errors.push(`${label}: broken source reference`); }
    return undefined;
  }
  function verifyExcerpt(source, label) {
    try {
      check(Number.isInteger(source.startLine) && Number.isInteger(source.endLine) && source.startLine > 0 && source.endLine >= source.startLine, `${label}: invalid line range`);
      const lines = linesFor(source.path);
      check(source.endLine <= lines.length, `${label}: source range outside file`);
      const text = lines.slice(source.startLine - 1, source.endLine).join('\n');
      check(sha(text) === source.lfSha256, `${label}: stale source hash`);
      if (source.original !== undefined) check(text === source.original, `${label}: altered source quotation`);
    } catch { errors.push(`${label}: broken source reference`); }
  }
  function forbid(value, path = '$') {
    if (!value || typeof value !== 'object') return;
    for (const [key, child] of Object.entries(value)) {
      if (/^(score|scores|weight|weights|rank|ranking|points|probability|confidence|percentage|netPolarity)$/i.test(key)) errors.push(`${path}.${key}: prohibited scoring/weighting`);
      if (key === 'overallVerdict' && child !== null && child !== 'NONE') errors.push(`${path}: overall verdict forbidden with method NONE`);
      if (child && typeof child === 'object') forbid(child, `${path}.${key}`);
    }
  }
  forbid(doc);
  check(doc.schemaVersion === 'b3.v3-p4-palace-dossiers/1', 'invalid P4 schema');
  check(doc.method === 'NONE' && doc.publication === 'WITHHELD', 'method/release activated without owner decision');
  check(equal(Object.keys(doc.sourceUnits).sort(), [...idSet].sort()), 'source-unit inventory differs from all119 P2 IDs');
  for (const [id, entry] of Object.entries(doc.sourceUnits)) {
    const unit = byId.get(id);
    if (!unit) { errors.push(`${id}: unknown/new executable unit`); continue; }
    check(equal(entry.sourceUnit, unit), `${id}: original polarity/conditions/exclusion/status/disputes changed`);
    check(equal(resolveRef(entry.sourceRef, id + ' lineage'), unit), `${id}: broken P2 lineage`);
    verifyExcerpt(entry.sourceEvidence, id);
    check(entry.sourceEvidence.path === (unit.locator.path || p2.inputs.j2) && entry.sourceEvidence.startLine === unit.locator.line
      && entry.sourceEvidence.endLine === (unit.locator.endLine || unit.locator.line), `${id}: source locator drift`);
    check(entry.sourceEvidence.lfSha256 === (unit.locator.lfLineSha256 || unit.locator.lfSha256), `${id}: source hash differs from P2`);
    if (unit.clause === null) check(entry.statementStatus === 'SOURCE_CLAUSE_UNRESOLVED', `${id}: missing source statement silently filled`);
    else check(entry.statementStatus === 'INHERITED_EXACT_CLAUSE' && entry.sourceEvidence.original.includes(unit.clause), `${id}: source clause boundary mismatch`);
    const origin = resolveRef(entry.nodeProvenance, id + ' nodes');
    check(unit.nodes ? equal(origin, unit.nodes) : equal(origin, origins.units.find(row => row.unit === id)), `${id}: node provenance mismatch`);
    check(equal(resolveRef(entry.conditionRef, id + ' condition'), unit.condition), `${id}: broken condition ref`);
    check(equal(resolveRef(entry.exclusionRef, id + ' exclusion'), unit.exclusion ?? null), `${id}: broken exclusion ref`);
  }
  check(doc.chartRef.schoolId === 'vn-tam-hop-default' && doc.chartRef.calendarConvention === p2.chart.input.calendar
    && doc.chartRef.bodyFunctionPalaceId === 'menh' && doc.chartRef.brightnessProfile === 'NONE_APPROVED_D1', 'chart profile/convention/body identity mismatch');
  const dossierIds = doc.dossiers.map(p => p.palaceId);
  check(equal(dossierIds, PALACES) && new Set(dossierIds).size === 12, 'not exactly12 distinct function palaces in specified order');
  const allUnitIds = doc.dossiers.flatMap(p => p.unitIds);
  check(allUnitIds.length === 119 && new Set(allUnitIds).size === 119 && allUnitIds.every(id => idSet.has(id)), 'missing/duplicate executable unit across palaces');
  check(equal(doc.p3Interactions, p3.rules), 'P3 projections modified or additional executable units created');
  check(equal(doc.formationResearch, formations.rules), 'formation structure promoted or source variant changed');
  for (const palace of doc.dossiers) {
    const id = palace.palaceId, fact = p2.chart.palaces[id];
    if (!fact) { errors.push(`${id}: unknown palace`); continue; }
    const units = p2.units.filter(unit => unit.palace === id);
    const expectedIds = units.map(unit => unit.unitId);
    check(equal(palace.identity, fact), `${id}: Ref001 physical/function/main/supporting identity changed`);
    check(palace.isBodyPalace === (id === 'menh'), `${id}: physical Thân confused with body palace`);
    check(palace.method === 'NONE' && palace.publication === 'WITHHELD' && palace.runtimeStatus === 'NOT_INTEGRATED', `${id}: unsupported method/release/runtime claim`);
    check(equal(palace.unitIds, expectedIds), `${id}: omitted or misplaced source unit`);
    const expectedSections = Object.fromEntries(KINDS.map(kind => [kind, []]));
    for (const unit of units) { expectedSections[sectionFor(unit)].push(unit.unitId); expectedSections.conditions.push(unit.unitId); }
    check(new Set(palace.sections.map(s => s.kind)).size === palace.sections.length, `${id}: duplicate sections`);
    for (const section of palace.sections) {
      check(KINDS.includes(section.kind) && section.citedUnits.length > 0, `${id}: empty/invalid synthesis section`);
      check(equal(section.citedUnits, expectedSections[section.kind]), `${id}/${section.kind}: missing citation, status promotion or polarity netting`);
      check(section.text === undefined, `${id}: unreviewed synthesis prose`);
    }
    check(equal(palace.sections.map(s => s.kind), KINDS.filter(k => expectedSections[k].length)), `${id}: required section omitted`);
    check(equal(palace.emptySections, KINDS.filter(k => !expectedSections[k].length)), `${id}: empty section absence not disclosed`);
    check(equal(palace.p3ProjectionRefs, p3.rules.filter(r => r.anchors.functionPalaceId === id).map(r => ({ projectionId: r.id, unitId: r.sourceUnitId }))), `${id}: P3 identity lineage/count drift`);
    check(equal(palace.formationResearchRefs, formations.rules.filter(r => r.anchors.functionPalaces.includes(id)).map(r => r.id)), `${id}: missing/incorrect formation research context`);
    check(equal(palace.crossRefs, crossRefs(units, id, p2.chart)), `${id}: implicit/uncited cross-palace influence`);
    const relations = p1Relations.relations.flatMap((r, index) => expectedIds.includes(r.left) || expectedIds.includes(r.right) ? [index] : []);
    check(equal(palace.relationRefs.map(ref => ref.pointer), relations.map(index => `/relations/${index}`)), `${id}: Rule E peers omitted or duplicated`);
    for (const ref of palace.relationRefs) check(equal(resolveRef(ref, id + ' relation'), ref.relation), `${id}: relation/peerEffect/dispute changed`);
    check(palace.vcd.isVcd === !fact.main.length && palace.vcd.borrowedUnitIds.length === 0 && palace.vcd.borrowedMainStarIds.length === 0, `${id}: VCD borrowing activated`);
    if (!fact.main.length) check(palace.vcd.borrowing === 'UNRESOLVED_PENDING_D5' && palace.gaps.some(g => g.ownerDecision === 'D-5' && g.status === 'UNRESOLVED'), `${id}: missing explicit D5 borrowing gap`);
    for (const gap of p2.gaps.filter(g => g.palace === id)) check(palace.gaps.some(g => g.topic === gap.topic && g.status === gap.status && g.reason === gap.reason), `${id}: inherited source gap omitted`);
    check(palace.provenance.sourceAuthentication === 'UNRESOLVED' && palace.provenance.rights === 'UNRESOLVED' && palace.provenance.humanExpertApproval === 'NOT_CLAIMED', `${id}: false provenance approval`);
    check(palace.gaps.some(g => g.ownerDecision === 'D-4' && g.status === 'UNRESOLVED'), `${id}: D4 method gap dropped`);
  }
  check(doc.dossiers.find(p => p.palaceId === 'menh')?.gaps.some(g => g.id === 'P4-SOURCE-CLAUSE-CSI16'), 'missing CSI16 source clause gap');
  for (const input of doc.inputs) {
    try { check(sha(bytesFor(input.path)) === input.sha256, `${input.path}: stale input hash`); }
    catch { errors.push(`${input.path}: missing input`); }
  }
  const methods = doc.methodResearch;
  check(methods.activeMethod === 'NONE' && methods.ownerDecisions['D-4'] === 'OPEN' && methods.ownerDecisions['D-5'] === 'OPEN', 'D4/D5 method selected');
  check(methods.publication === 'WITHHELD' && methods.sourceAuthentication === 'UNRESOLVED' && methods.rights === 'UNRESOLVED' && methods.numericAggregation === 'FORBIDDEN', 'method research provenance/release lock violated');
  const sourceIds = new Set(methods.sources.map(s => s.id));
  check(sourceIds.size === methods.sources.length, 'duplicate method source ID');
  function methodReferences(value, path = 'methodResearch') {
    if (!value || typeof value !== 'object') return;
    for (const [key, child] of Object.entries(value)) {
      if (key === 'sourceRefs') check(Array.isArray(child) && child.length > 0 && child.every(id => sourceIds.has(id)), `${path}: broken nested method source`);
      if (key === 'sourceRef') check(typeof child === 'string' && sourceIds.has(child), `${path}: broken nested method source`);
      if (child && typeof child === 'object') methodReferences(child, `${path}.${key}`);
    }
  }
  methodReferences(methods);

  for (const source of methods.sources) {
    check(source.sourceAuthentication === 'UNRESOLVED' && source.rights === 'UNRESOLVED', `${source.id}: source provenance approval invented`);
    verifyExcerpt(source, source.id);
    verifyExcerpt({ path: source.path, ...source.context }, source.id + ' surrounding context');
    if (source.evidenceLevel === 'SECONDARY_REPORT_ONLY') check(source.original === undefined && source.context.original === undefined, `${source.id}: secondary report promoted to primary quote`);
    else check(typeof source.original === 'string' && typeof source.context.original === 'string', `${source.id}: missing primary source/context`);
  }
  for (const method of methods.methods) {
    check(method.activation === 'NOT_SELECTED' && method.ownerDecision === 'D-4' && method.newExecutableUnits.length === 0, `${method.id}: synthesis candidate activated`);
    check(method.sourceRefs.length > 0 && method.sourceRefs.every(id => sourceIds.has(id)), `${method.id}: broken method source`);
    check(method.affectedUnitIds.every(id => idSet.has(id)) && method.affectedPalaces.every(id => PALACES.includes(id)), `${method.id}: unknown affected unit/palace`);
  }
  check(methods.vcd.activeBorrowing === 'NONE' && methods.vcd.status === 'UNRESOLVED' && methods.vcd.noBorrowedUnitCreation === true, 'VCD research activated without D5');
  for (const row of methods.vcd.cases) {
    check(row.sourceRefs.length > 0 && row.sourceRefs.every(id => sourceIds.has(id)), `${row.id}: broken VCD source`);
    if (row.existingUnitId) check(row.ref001Expected === byId.get(row.existingUnitId)?.expected.result, `${row.id}: VCD expectation promotion`);
  }
  const reconciliation = doc.reconciliation;
  check(equal(reconciliation.rows.map(r => r.palaceId).sort(), [...PALACES].sort()), 'reconciliation omits a palace');
  for (const row of reconciliation.rows) {
    verifyExcerpt(row.original, row.palaceId + ' historical §6');
    check(equal(row.latest.unitIds, p2.units.filter(u => u.palace === row.palaceId).map(u => u.unitId)), `${row.palaceId}: reconciliation unit omissions`);
    check(equal(row.latest.units.map(u => u.unitId), row.latest.unitIds), `${row.palaceId}: reconciliation detail coverage mismatch`);
    for (const unit of row.latest.units) {
      const original = byId.get(unit.unitId);
      check(original && equal(unit.expected, original.expected) && unit.traditionalPolarity === original.valence, `${unit.unitId}: reconciliation expected/polarity drift`);
      check(equal(resolveRef(unit.sourceRef, unit.unitId + ' reconciliation'), original), `${unit.unitId}: reconciliation pointer targets wrong source unit`);
    }
    for (const difference of row.differences) for (const ref of difference.evidenceRefs) {
      if (ref.pointer !== undefined || ref.fileSha256) resolveRef(ref, difference.id);
      if (ref.startLine) verifyExcerpt(ref, difference.id);
    }
    check(row.treatment.method === 'NONE' && row.treatment.overallVerdict === null && row.treatment.newExecutableUnits.length === 0, `${row.palaceId}: unsupported reconciliation synthesis`);
  }
  for (const fixture of doc.counterexamples.fixtures) {
    const unit = byId.get(fixture.sourceUnitId);
    check(unit && unit.palace === fixture.palaceId && equal(fixture.witness, unit.witnesses.find(w => w.id === fixture.sourceWitnessId)), `${fixture.id}: invented counterexample witness`);
    check(fixture.baseExpected.result === unit?.expected.result && fixture.baseExpected.section === sectionFor(unit), `${fixture.id}: wrong base expectation`);
    check(fixture.counterexampleSection === sectionFor(unit, fixture.witness.expected) && RESULTS.has(fixture.witness.expected) && fixture.runtimeExecuted === false, `${fixture.id}: wrong counterexample classification/runtime claim`);
  }
  check(doc.counterexamples.fixtures.length >= 2, 'missing two counterexample palace fixtures');
  return errors;
}
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const doc = build(), errors = validate(doc);
  const expanded = materialize(read(local('palace-dossiers.json')), ROOT);
  {
    if (!equal(expanded, doc)) errors.push('Compact artifact does not reconstruct the full research projection');
    errors.push(...validate(expanded));
  }
  for (const [name, text] of Object.entries(outputs(doc))) {
    if (readFileSync(resolve(HERE, name), 'utf8') !== text) errors.push(`${name}: stale regeneration`);
  }
  if (errors.length) { console.error(errors.join('\n')); process.exit(1); }
  console.log('P4 research validation passed:12 palaces,119 unique P2 units,25 identity-preserving P3 projections; no runtime evaluation.');
}
