// Read-only recount for the Agent B (supporting) packet. Writes nothing.
// Usage (from repo root): node docs/knowledge/research/knowledge-wave-3/supporting/counts.mjs
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '../../../../..');
const J = f => JSON.parse(fs.readFileSync(path.join(HERE, f), 'utf8'));
const BR = '子丑寅卯辰巳午未申酉戌亥'.split('');

const sem = J('SUPPORTING_STAR_SEMANTICS.json');
const starRecs = sem.stars.filter(s => s.kind !== 'operand-class');
const rels = sem.stars.flatMap(s => s.relations.map(r => ({ ...r, star: s.id })));
const byBasis = rels.reduce((a, r) => (a[r.basis] = (a[r.basis] || 0) + 1, a), {});
const placements = sem.stars.flatMap(s => s.placement);
const quoted = JSON.stringify(sem).match(/"excerpt":/g)?.length || 0;

const bri = J('BRIGHTNESS_PROVENANCE.json');
const status = JSON.parse(fs.readFileSync(path.join(ROOT, 'backend/src/data/starStatus.json'), 'utf8'));
let eq = 0, tot = 0;
for (const [s, v] of Object.entries(bri.majorTable.t1)) BR.forEach((b, i) => { tot++; if (status[s]?.[i + 1] === v.cells[b]) eq++; });
const supConflict = bri.supportingRows.map(r => ({ row: r.runtimeKey, conflictCells: r.runtimeCellsInConflict.length, impossible: (r.runtimeCellsAtImpossibleBranches || '').length, verdict: r.verdict }));

const th = J('TU_HOA_VARIANT_MATRIX.json');
const tuHoaMap = JSON.parse(fs.readFileSync(path.join(ROOT, 'backend/src/data/tuHoaMap.json'), 'utf8'));
const rtMismatch = th.rows.filter((r, i) => JSON.stringify(r.profiles.RUNTIME.stars) !== JSON.stringify(tuHoaMap[String(i)])).length;

const prof = J('PROFILE_COMPATIBILITY.json');
const knobStatus = prof.knobs.reduce((a, k) => (a[k.status] = (a[k.status] || 0) + 1, a), {});
const hw = fs.readFileSync(path.join(HERE, 'HUMAN_REVIEW_REQUESTS.md'), 'utf8');
const hwIds = [...new Set(hw.match(/HW3-B-\d\d/g) || [])];
const cov = J('coverage-model.example.json');

console.log(JSON.stringify({
  starIdentityRecords: starRecs.length,
  operandClassRecords: sem.stars.length - starRecs.length,
  fullDepthRecords: starRecs.filter(s => s.depth === 'full').length,
  relationDefinitions: rels.length,
  sourceBackedRelationDefinitions: rels.filter(r => r.sourceBacked).length,
  relationsByBasis: byBasis,
  relationsBySemanticClarity: rels.reduce((a, r) => (a[r.semanticClarity] = (a[r.semanticClarity] || 0) + 1, a), {}),
  placementStatements: placements.length,
  placementDiffersFromRuntime: placements.filter(p => /differs/.test(p.runtimeMatch)).map(p => p.profile + ': ' + p.rule.slice(0, 40)),
  verbatimExcerptsInSemantics: quoted,
  brightness14MajorsRuntimeEqualsT1: `${eq}/${tot}`,
  supportingRowsAudited: supConflict,
  supportingRuntimeCellsInConflict: supConflict.reduce((a, r) => a + r.conflictCells, 0),
  supportingRuntimeCellsAtImpossibleBranches: supConflict.reduce((a, r) => a + r.impossible, 0),
  tuHoaCellsDifferingByProfile: th.differingCells.length,
  tuHoaDifferingCells: th.differingCells.map(c => c.stem + c.slot),
  tuHoaRuntimeColumnMismatchesWithRepo: rtMismatch,
  profileKnobs: prof.knobs.length, profileKnobStatus: knobStatus,
  hw3bRequests: hwIds.length,
  coverageExampleRows: cov.rows.length, coverageExampleFlag: cov.EXAMPLE_ONLY === true,
}, null, 2));
