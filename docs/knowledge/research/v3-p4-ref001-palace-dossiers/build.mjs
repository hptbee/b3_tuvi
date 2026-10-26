#!/usr/bin/env node
// Research projection only. No chart casting, predicate evaluation or runtime builder.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, resolve, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { compact, materialize } from './compact.mjs';
export const HERE = dirname(fileURLToPath(import.meta.url));
export const ROOT = resolve(HERE, '../../../..');
export const P2 = 'docs/knowledge/research/v3-p2-ref001-star-specs/star-specs.json';
export const P3 = 'docs/knowledge/research/v3-p3-ref001-interactions/';
export const P1 = 'docs/knowledge/research/v3-domain-rulings-p1/';
export const read = path => JSON.parse(readFileSync(resolve(ROOT, path), 'utf8'));
export const local = name => relative(ROOT, resolve(HERE, name));
export const sha = value => createHash('sha256').update(value).digest('hex');
export const serialize = doc => JSON.stringify(doc, null, 2) + '\n';
export function excerpt(path, startLine, endLine = startLine) {
  const lines = readFileSync(resolve(ROOT, path), 'utf8').replaceAll('\r\n', '\n').split('\n');
  const original = lines.slice(startLine - 1, endLine).join('\n');
  return { path, startLine, endLine, original, lfSha256: sha(original), hashMethod: 'UTF8 LF-normalized inclusive lines; no terminal LF' };
}
export function sectionFor(unit, result = unit.expected.result) {
  if (['DOES_NOT_APPLY', 'EXCLUDED'].includes(result)) return 'not_applicable';
  if (['UNRESOLVED', 'NOT_EVALUABLE'].includes(result)) return 'unresolved';
  if (result === 'CONTESTED') return 'contested';
  if (!['APPLIES', 'APPLIES_UNDER_CONVENTION'].includes(result)) throw new Error(`Unknown applicability: ${result}`);
  const kind = { FAVOURABLE: 'favourable', UNFAVOURABLE: 'unfavourable', MIXED: 'mixed', NEUTRAL: 'context' }[unit.valence];
  if (!kind) throw new Error(`Unknown polarity: ${unit.valence}`);
  return kind;
}
export function walkNodes(tree, path = '$', result = []) {
  if (!tree || typeof tree !== 'object') return result;
  if (tree.op) result.push({ path, node: tree });
  if (Array.isArray(tree)) tree.forEach((item, i) => walkNodes(item, `${path}[${i}]`, result));
  else for (const [key, child] of Object.entries(tree)) if (child && typeof child === 'object') walkNodes(child, `${path}.${key}`, result);
  return result;
}
const BRANCHES = ['Tí', 'Sửu', 'Dần', 'Mão', 'Thìn', 'Tị', 'Ngọ', 'Mùi', 'Thân', 'Dậu', 'Tuất', 'Hợi'];
export function crossRefs(units, palaceId, chart) {
  const refs = [];
  const index = BRANCHES.indexOf(chart.palaces[palaceId].branch);
  const byBranch = Object.fromEntries(Object.entries(chart.palaces).map(([id, p]) => [p.branch, id]));
  const offsets = { opposite: [6], tam_hop: [4, 8], tam_phuong_tu_chinh: [4, 6, 8] };
  for (const unit of units) for (const side of ['condition', 'exclusion']) for (const { path, node } of walkNodes(unit[side])) {
    if (!offsets[node.op] || node.target !== palaceId) continue;
    for (const offset of offsets[node.op]) refs.push({
      palaceId: byBranch[BRANCHES[(index + offset) % 12]],
      relation: node.op === 'opposite' ? 'xung_chieu' : node.op,
      citedUnits: [unit.unitId], nodeRef: { side, path, op: node.op },
      purpose: 'EXPLICIT_OPERAND_ZONE_NOT_AN_ADDED_INTERPRETATION'
    });
  }
  return refs;
}
export function build() {
  const authored = read(local('palaces.authored.json'));
  const methods = read(local('methods.authored.json'));
  const reconciliation = read(local('reconciliation.authored.json'));
  const fixtures = read(local('counterexamples.authored.json'));
  const p2 = read(P2);
  const interactions = read(P3 + 'interactions.authored.json');
  const formations = read(P3 + 'formations.authored.json');
  const p1Origins = read(P1 + 'node-origins.json');
  const relations = read(P1 + 'relations.json');
  const sourceUnits = Object.fromEntries(p2.units.map((unit, index) => {
    const path = unit.locator.path || p2.inputs.j2;
    const sourceEvidence = excerpt(path, unit.locator.line, unit.locator.endLine || unit.locator.line);
    const originIndex = p1Origins.units.findIndex(row => row.unit === unit.unitId);
    return [unit.unitId, {
      sourceUnit: unit, sourceRef: { path: P2, pointer: `/units/${index}` }, sourceEvidence,
      statementStatus: unit.clause === null ? 'SOURCE_CLAUSE_UNRESOLVED' : 'INHERITED_EXACT_CLAUSE',
      nodeProvenance: unit.nodes ? { path: P2, pointer: `/units/${index}/nodes`, kind: 'INHERITED_P2_PROPOSAL' }
        : { path: P1 + 'node-origins.json', pointer: `/units/${originIndex}`, kind: 'INHERITED_P1_NODE_REGISTRY' },
      unresolvedPredicates: ['condition', 'exclusion'].flatMap(side => walkNodes(unit[side]).filter(r => r.node.op === 'unresolved').map(r => ({ side, path: r.path, node: r.node }))),
      notComputable: unit.notComputable ?? unit.p1NotComputable ?? [],
      conditionRef: { path: P2, pointer: `/units/${index}/condition` },
      exclusionRef: { path: P2, pointer: `/units/${index}/exclusion` }
    }];
  }));
  const dossiers = authored.palaces.map(palace => {
    const units = palace.unitIds.map(id => sourceUnits[id].sourceUnit);
    const ids = new Set(palace.unitIds);
    return { ...palace,
      crossRefs: crossRefs(units, palace.palaceId, p2.chart),
      relationRefs: relations.relations.flatMap((relation, index) => ids.has(relation.left) || ids.has(relation.right) ? [{
        path: P1 + 'relations.json', pointer: `/relations/${index}`, relation,
        endpointCoverage: { left: sourceUnits[relation.left] ? 'IN_P2_DOSSIERS' : 'REGISTRY_CONTEXT_ONLY', right: sourceUnits[relation.right] ? 'IN_P2_DOSSIERS' : 'REGISTRY_CONTEXT_ONLY' }
      }] : []),
      provenance: { chartSnapshotRef: { path: P2, pointer: `/chart/palaces/${palace.palaceId}` },
        interpretationResults: 'INHERITED_AUTHORED_P2_EXPECTATIONS_NOT_P4_RUNTIME_EVALUATION',
        sourceAuthentication: 'UNRESOLVED', rights: 'UNRESOLVED', humanExpertApproval: 'NOT_CLAIMED',
        chartFactStatus: 'ENGINE_SNAPSHOT_NOT_INDEPENDENT_DOMAIN_ORACLE' }
    };
  });
  const paths = new Set([P2, P1 + 'relations.json', P1 + 'node-origins.json', P1 + 'conventions.json', P1 + 'OWNER_DECISION_OPTIONS.md',
    P3 + 'interactions.authored.json', P3 + 'formations.authored.json', P3 + 'research-index.json',
    'docs/tuvi/INTERPRETATION_DOMAIN_CONTRACT.md', 'docs/tuvi/REFERENCE_CHART_001.md',
    'docs/tuvi/INTERPRETATION_DOMAIN_AUDIT_V3.md', 'docs/planning/TUVI_INTERPRETATION_ROADMAP_V3.md',
    'docs/engineering/INTERPRETATION_V3_CODEX_HANDOFF.md', 'docs/knowledge/research/v3-p2-ref001-star-specs/ref001-verification.json',
    ...['palaces.authored.json', 'methods.authored.json', 'reconciliation.authored.json', 'counterexamples.authored.json'].map(local)]);
  function collect(value) {
    if (typeof value === 'string' && /^(docs|backend)\//.test(value) && existsSync(resolve(ROOT, value))) paths.add(value);
    else if (Array.isArray(value)) value.forEach(collect);
    else if (value && typeof value === 'object') Object.values(value).forEach(collect);
  }
  collect([sourceUnits, methods, reconciliation]);
  return {
    schemaVersion: 'b3.v3-p4-palace-dossiers/1', evidenceClass: authored.evidenceClass, method: 'NONE', publication: 'WITHHELD',
    chartRef: { fixtureId: 'Reference Chart 001', snapshot: { path: P2, pointer: '/chart' },
      engineVersion: 'UNVERIFIED_INHERITED_SNAPSHOT_NOT_CURRENT_MAIN', schoolId: 'vn-tam-hop-default',
      calendarConvention: p2.chart.input.calendar, hourBranch: 'Ngọ', brightnessProfile: 'NONE_APPROVED_D1',
      tuHoaTable: 'INHERITED_ENGINE_SNAPSHOT_NOT_PROFILE_AUTHORIZATION', bodyFunctionPalaceId: 'menh' },
    sourceUnits, p3Interactions: interactions.rules, formationResearch: formations.rules,
    methodResearch: methods, reconciliation, counterexamples: fixtures,
    inputs: [...paths].sort().map(path => ({ path, sha256: sha(readFileSync(resolve(ROOT, path))) })),
    dossiers
  };
}
const cell = text => String(text ?? '—').replaceAll('|', '／').replaceAll('\n', ' ');
export function render(doc) {
  const out = ['# Reference Chart 001 — twelve palace evidence dossiers', '', 'Generated research view. `method: NONE`; no overall verdict or borrowed main-star interpretation. All applicability expectations are inherited authored evidence, not a P4 runtime run. P3 projections cite existing P2 identities; formation research references are not executable units. Classical clauses retain their polarity and conditions and are not scientifically verified personal predictions.', ''];
  for (const palace of doc.dossiers) {
    const fact = palace.identity;
    out.push(`## ${palace.nameVi} — ${palace.palaceId}`, '', `Branch: **${fact.branch}**. Actual main stars: ${fact.main.join(', ') || 'none (VCD)'}. Supporting stars: ${fact.supporting.join(', ') || 'none in the inherited snapshot'}. Body palace: ${palace.isBodyPalace ? 'Thân cư Mệnh (fact only; no synthesis unit)' : 'no; physical Thân branch is not the body-palace marker'}.`, '', `Coverage: ${palace.coverageStatus}. Method: NONE. Borrowing: ${palace.vcd.borrowing}. Profile: ${doc.chartRef.schoolId}; ${doc.chartRef.calendarConvention}; engine snapshot, not an independent oracle.`, '', '### Source-unit ledger', '', '| Existing unit ID | Star / section | Source clause | Polarity | Expected | Decisive conventions | Locator |', '|---|---|---|---|---|---|---|');
    for (const id of palace.unitIds) {
      const entry = doc.sourceUnits[id]; const u = entry.sourceUnit;
      out.push(`| ${id} | ${u.starId || 'source section'} | ${cell(u.clause || 'SOURCE_CLAUSE_UNRESOLVED; preserve frozen metadata, no invented clause')} | ${u.valence} | ${u.expected.result} | ${u.expected.decisive.join(', ')} | ${entry.sourceEvidence.path}:${entry.sourceEvidence.startLine} |`);
    }
    if (!palace.unitIds.length) out.push('', 'No local P2 unit exists. No empty synthesis section or substitute borrowed text is manufactured.');
    out.push('', '### Cited sections', '');
    for (const section of palace.sections) out.push(`- **${section.kind}**: ${section.citedUnits.map(id => `\`${id}\``).join(', ')}.`);
    out.push('', `Sections with no eligible citations (omitted): ${palace.emptySections.join(', ')}. Conditions references retain all trees, exclusions and alternatives in the source-unit ledger; they are not additional applicable readings.`, '', `P3 identity-preserving projections: ${palace.p3ProjectionRefs.map(r => `${r.projectionId} → ${r.unitId}`).join('; ') || 'none'}.`, '', `Formation research context: ${palace.formationResearchRefs.join(', ') || 'none; no implicit formation inference'}.`, '', '### Cross-palace evidence', '');
    for (const ref of palace.crossRefs) out.push(`- ${ref.relation} → ${ref.palaceId}: ${ref.citedUnits.join(', ')} (${ref.nodeRef.side} ${ref.nodeRef.path}); explicit operand zone only, not an added prediction.`);
    if (!palace.crossRefs.length) out.push('No P2 relation-named cross-palace operand is inserted. Source-defined giáp/opposition formation evidence, where relevant, remains in the separately cited P3 research records.');
    out.push('', `P1 relationship records preserved: ${palace.relationRefs.length}; registry-only endpoints are context, not newly executable units. Full records, dispute status, peerEffect and evidence are recoverable through hash-checked references in palace-dossiers.json.`, '', '### Gaps and limitations', '');
    for (const gap of palace.gaps) out.push(`- **${gap.topic}** — ${gap.status}: ${gap.reason}`);
    out.push('', 'Classical kinship, health, longevity, children and fate statements remain source-attributed and conditional. No source authentication, rights clearance, expert approval or release permission is asserted.', '');
  }
  return out.join('\n').trimEnd() + '\n';
}
export function outputs(doc) { return { 'palace-dossiers.json': serialize(compact(doc)), 'PALACE_DOSSIERS.md': render(doc) }; }
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  // Natural process shutdown drains piped stdout; process.exit() can truncate it.
  if (process.argv.includes('--materialize')) {
    process.stdout.write(serialize(materialize(read(local('palace-dossiers.json')), ROOT)));
  } else {
    const doc = build();
    if (process.argv.includes('--expanded')) {
      process.stdout.write(serialize(doc));
    } else {
      for (const [name, contents] of Object.entries(outputs(doc))) {
        const file = resolve(HERE, name);
        if (process.argv.includes('--check')) {
          if (!existsSync(file) || readFileSync(file, 'utf8') !== contents) throw new Error(`${name} stale; run node build.mjs`);
        } else writeFileSync(file, contents);
      }
      console.log(`P4 research projection: ${doc.dossiers.length} palaces; ${Object.keys(doc.sourceUnits).length} unique inherited units; ${doc.p3Interactions.length} P3 identity projections.`);
    }
  }
}
