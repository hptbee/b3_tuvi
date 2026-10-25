#!/usr/bin/env node
import { readFileSync } from 'node:fs';
import { resolve, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { validateInteractions } from './validate-interactions.mjs';
import { HERE, ROOT, read, hash, build, serialize, markdown } from './build.mjs';
const local = name => relative(ROOT, resolve(HERE, name));
const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const results = new Set(['APPLIES', 'APPLIES_UNDER_CONVENTION', 'CONTESTED', 'UNRESOLVED', 'NOT_EVALUABLE', 'EXCLUDED', 'DOES_NOT_APPLY']);
export function validate({ interactions = read(local('interactions.authored.json')), formations = read(local('formations.authored.json')) } = {}) {
  const errors = [];
  const fail = (id, message) => errors.push(`${id}: ${message}`);
  const all = [...interactions.rules, ...formations.rules];
  if (new Set(all.map(rule => rule.id)).size !== all.length) fail('rules', 'duplicate id');
  for (const rule of all) {
    if (!rule.id || !rule.label || !results.has(rule.expected?.result)) fail(rule.id, 'missing identity, label or invalid expected result');
    if (!['STAR_INTERACTION', 'FORMATION'].includes(rule.scope)) fail(rule.id, 'invalid scope');
    if (!rule.condition || !Object.hasOwn(rule, 'exclusion')) fail(rule.id, 'missing condition/exclusion');
    if (!Array.isArray(rule.blockers)) fail(rule.id, 'missing explicit blockers array');
  }
  errors.push(...validateInteractions(interactions));
  const research = read('docs/knowledge/combination-research.json').entries;
  const integration = read('docs/knowledge/formation-engineering-integration.json').rows;
  const adjudication = read('docs/knowledge/research/knowledge-wave-3/formation/FORMATION_ADJUDICATION.json').entries;
  const ids = formations.inventory.map(row => row.formationId);
  if (ids.length !== 63 || new Set(ids).size !== 63 || research.some(row => !ids.includes(row.combinationId))) fail('inventory', 'not exact 63 formation identities');
  for (const row of formations.inventory) {
    const prior = research.find(r => r.combinationId === row.formationId);
    const runtime = integration.find(r => r.formationId === row.formationId);
    const source = adjudication.find(r => r.combinationId === row.formationId);
    if (!prior || !runtime || !source) { fail(row.formationId, 'unknown inventory identity'); continue; }
    if (row.name !== prior.combinationName || row.historicalRuleId !== runtime.historicalRuleId) fail(row.formationId, 'inventory identity drift');
    if (!eq(row.runtimeSnapshot, runtime.runtime)) fail(row.formationId, 'runtime snapshot drift');
    if (!eq(row.historicalEvidence, {decision: prior.decision, formulaComparison: prior.formulaComparison, sourceStatus: prior.sourceStatus, evidence: prior.evidence})) fail(row.formationId, 'historical evidence drift');
    if (row.sourceScopedAssessment.title !== source.evidenceClass.title || row.sourceScopedAssessment.predicate !== source.evidenceClass.runtimePredicate
      || row.sourceScopedAssessment.semanticClarity !== source.semanticClarity) fail(row.formationId, 'source assessment drift');
    if (row.structuralMatchDoesNotGrantInterpretation !== true || !row.blockers.length) fail(row.formationId, 'missing interpretation boundary');
    for (const ref of row.sourceRefs || []) {
      try {
        let target = read(ref.path);
        for (const key of ref.pointer.split('/').slice(1)) target = target[key];
        if (target.formationId !== row.formationId && target.combinationId !== row.formationId) fail(row.formationId, 'wrong source pointer');
      } catch { fail(row.formationId, 'unresolvable inventory source pointer'); }
    }
    if (row.sourceRefs?.length !== 3) fail(row.formationId, 'missing inventory lineage');
  }
  for (const rule of formations.rules) {
    if (!rule.explanationVi || !rule.anchors || !rule.sources?.length) fail(rule.id, 'missing explanation, anchors or sources');
    if (rule.publication !== 'WITHHELD' || rule.sourceAuthentication !== 'UNRESOLVED' || rule.rights !== 'UNRESOLVED') fail(rule.id, 'unauthorized provenance/release claim');
    if (['APPLIES', 'APPLIES_UNDER_CONVENTION'].includes(rule.expected.result) && rule.blockers.length) fail(rule.id, 'blocked formation promoted to applicable');
    const nodePaths = [];
    const nodeOps = new Map();
    function nodes(value, path) {
      if (Array.isArray(value)) return value.forEach((item, i) => nodes(item, `${path}[${i}]`));
      if (!value || typeof value !== 'object') return;
      if (value.op) { nodePaths.push(path); nodeOps.set(path, value.op); }
      for (const [key, child] of Object.entries(value)) if (child && typeof child === 'object') nodes(child, `${path}.${key}`);
    }
    nodes(rule.condition, '$.condition'); nodes(rule.exclusion, '$.exclusion');
    if (!eq(nodePaths.slice().sort(), (rule.nodeOrigins || []).map(node => node.nodePath).sort())) fail(rule.id, 'formation node evidence coverage mismatch');
    for (const node of rule.nodeOrigins || []) {
      if (node.op !== nodeOps.get(node.nodePath) || !['SOURCE_STATED', 'RESEARCH_PLACEHOLDER', 'SCHOOL_RULE_PENDING_D1'].includes(node.origin)
        || !node.sourceIndexes?.length || node.sourceIndexes.some(i => !Number.isInteger(i) || !rule.sources[i])) fail(rule.id, 'invalid formation node source/origin');
    }
    for (const witness of rule.witnesses || []) {
      for (const field of ['expected', 'expectedApplicability']) if (witness[field] && !results.has(witness[field])) fail(rule.id, 'invalid witness applicability');
      if (!witness.kind || !witness.why) fail(rule.id, 'unclassified/unjustified witness');
    }
    for (const source of rule.sources || []) {
      try {
        const lines = readFileSync(resolve(ROOT, source.path), 'utf8').replaceAll('\r\n', '\n').split('\n');
        if (!Number.isInteger(source.startLine) || !Number.isInteger(source.endLine) || source.startLine < 1 || source.endLine < source.startLine || source.endLine > lines.length) { fail(rule.id, 'invalid source range'); continue; }
        const original = lines.slice(source.startLine - 1, source.endLine).join('\n');
        if (original !== source.original || hash(original) !== source.lfSha256) fail(rule.id, 'formation source quotation/hash mismatch');
      } catch { fail(rule.id, 'unreadable formation source'); }
    }
  }
  for (const id of ['P3-F-PT-REGISTRY', 'P3-F-TA-REGISTRY']) {
    if (formations.rules.find(rule => rule.id === id)?.expected.result !== 'UNRESOLVED') fail(id, 'Ref001 unresolved identity/definition guard violated');
  }
  return errors;
}
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const errors = validate();
  const doc = build();
  for (const [name, contents] of Object.entries({ 'research-index.json': serialize(doc), 'REF001_MATRIX.md': markdown(doc) })) {
    if (readFileSync(resolve(HERE, name), 'utf8') !== contents) errors.push(`${name}: stale regeneration`);
  }
  if (errors.length) { console.error(errors.join('\n')); process.exit(1); }
  console.log('P3 research validation passed (source/lineage/inventory/static expectations; no runtime evaluation).');
}
