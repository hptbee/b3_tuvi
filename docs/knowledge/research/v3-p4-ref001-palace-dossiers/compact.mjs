// Lossless reference codec for research artifacts, not a runtime DTO/evaluator.
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { resolve, relative, sep } from 'node:path';
export const COMPACT_SCHEMA = 'b3.v3-p4-palace-dossiers/2';
export const EXPANDED_SCHEMA = 'b3.v3-p4-palace-dossiers/1';
const P4 = 'docs/knowledge/research/v3-p4-ref001-palace-dossiers/';
const P3 = 'docs/knowledge/research/v3-p3-ref001-interactions/';
const hash = value => createHash('sha256').update(value).digest('hex');
const canonical = value => Array.isArray(value) ? value.map(canonical)
  : value && typeof value === 'object' ? Object.fromEntries(Object.keys(value).sort().map(key => [key, canonical(value[key])])) : value;
export const semanticHash = value => hash(JSON.stringify(canonical(value)));
const jsonRef = (path, pointer, value) => ({ kind: 'PINNED_JSON_REF', path, pointer, sha256: semanticHash(value) });
export function compact(expanded) {
  if (expanded.schemaVersion !== EXPANDED_SCHEMA) throw new Error('Unsupported expanded schema');
  const result = structuredClone(expanded);
  result.schemaVersion = COMPACT_SCHEMA;
  result.encoding = 'LOSSLESS_PINNED_REFERENCES/1';
  result.expandedSha256 = semanticHash(expanded);
  for (const entry of Object.values(result.sourceUnits)) {
    entry.sourceUnit = jsonRef(entry.sourceRef.path, entry.sourceRef.pointer, entry.sourceUnit);
    const evidence = entry.sourceEvidence;
    evidence.original = { kind: 'PINNED_LINES_REF', path: evidence.path, startLine: evidence.startLine, endLine: evidence.endLine, lfSha256: evidence.lfSha256 };
  }
  result.p3Interactions = result.p3Interactions.map((value, i) => jsonRef(P3 + 'interactions.authored.json', `/rules/${i}`, value));
  result.formationResearch = result.formationResearch.map((value, i) => jsonRef(P3 + 'formations.authored.json', `/rules/${i}`, value));
  result.methodResearch = jsonRef(P4 + 'methods.authored.json', '', result.methodResearch);
  result.reconciliation = jsonRef(P4 + 'reconciliation.authored.json', '', result.reconciliation);
  result.counterexamples = jsonRef(P4 + 'counterexamples.authored.json', '', result.counterexamples);
  for (const dossier of result.dossiers) for (const ref of dossier.relationRefs) ref.relation = jsonRef(ref.path, ref.pointer, ref.relation);
  return result;
}
export function materialize(encoded, root) {
  if (encoded.schemaVersion !== COMPACT_SCHEMA || encoded.encoding !== 'LOSSLESS_PINNED_REFERENCES/1') throw new Error('Unsupported compact schema/encoding');
  const bytes = new Map(), parsed = new Map();
  for (const input of encoded.inputs) {
    if (bytes.has(input.path)) throw new Error('Duplicate input pin');
    const absolute = resolve(root, input.path), local = relative(root, absolute);
    if (!input.path.startsWith('docs/') || local.startsWith('..' + sep) || local === '..') throw new Error('Reference escapes allowed research paths');
    const data = readFileSync(absolute);
    if (hash(data) !== input.sha256) throw new Error(`Input hash mismatch: ${input.path}`);
    bytes.set(input.path, data);
  }
  const dataFor = path => { if (!bytes.has(path)) throw new Error(`Unpinned reference: ${path}`); return bytes.get(path); };
  const resolveJson = ref => {
    if (ref?.kind !== 'PINNED_JSON_REF' || typeof ref.pointer !== 'string' || (ref.pointer !== '' && !ref.pointer.startsWith('/'))) throw new Error('Invalid JSON reference');
    if (!parsed.has(ref.path)) parsed.set(ref.path, JSON.parse(dataFor(ref.path)));
    let value = parsed.get(ref.path);
    if (ref.pointer) for (const part of ref.pointer.slice(1).split('/')) {
      if (/~(?![01])/u.test(part)) throw new Error('Invalid JSON pointer escape');
      const key = part.replaceAll('~1', '/').replaceAll('~0', '~');
      if (!value || typeof value !== 'object' || !Object.hasOwn(value, key)) throw new Error('Missing reference target');
      value = value[key];
    }
    if (semanticHash(value) !== ref.sha256) throw new Error('Reference target hash mismatch');
    return structuredClone(value);
  };
  const resolveLines = ref => {
    if (ref?.kind !== 'PINNED_LINES_REF') throw new Error('Invalid line reference');
    const lines = dataFor(ref.path).toString('utf8').replaceAll('\r\n', '\n').split('\n');
    if (!Number.isInteger(ref.startLine) || !Number.isInteger(ref.endLine) || ref.startLine < 1 || ref.endLine < ref.startLine || ref.endLine > lines.length) throw new Error('Invalid line range');
    const text = lines.slice(ref.startLine - 1, ref.endLine).join('\n');
    if (hash(text) !== ref.lfSha256) throw new Error('Line hash mismatch');
    return text;
  };
  const result = structuredClone(encoded);
  const expectedHash = result.expandedSha256;
  delete result.encoding; delete result.expandedSha256;
  result.schemaVersion = EXPANDED_SCHEMA;
  for (const entry of Object.values(result.sourceUnits)) {
    entry.sourceUnit = resolveJson(entry.sourceUnit);
    entry.sourceEvidence.original = resolveLines(entry.sourceEvidence.original);
  }
  result.p3Interactions = result.p3Interactions.map(resolveJson);
  result.formationResearch = result.formationResearch.map(resolveJson);
  result.methodResearch = resolveJson(result.methodResearch);
  result.reconciliation = resolveJson(result.reconciliation);
  result.counterexamples = resolveJson(result.counterexamples);
  for (const dossier of result.dossiers) for (const ref of dossier.relationRefs) ref.relation = resolveJson(ref.relation);
  if (semanticHash(result) !== expectedHash) throw new Error('Expanded semantic hash mismatch');
  return result;
}
