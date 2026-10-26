import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { isDeepStrictEqual as equal } from 'node:util';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../..');
const load = p => JSON.parse(fs.readFileSync(path.join(root, p), 'utf8'));
const p2Path = 'docs/knowledge/research/v3-p2-ref001-star-specs/star-specs.json';
const p1Path = 'docs/knowledge/research/v3-domain-rulings-p1/relations.json';
const originPath = 'docs/knowledge/research/v3-domain-rulings-p1/node-origins.json';
const p2 = load(p2Path);
const origins = new Map(load(originPath).units.map(unit => [unit.unit, unit]));
const p1 = load(p1Path).relations;
const sourceLines = fs.readFileSync(path.join(root, p2.inputs.j2), 'utf8').split(/\r?\n/);
const sha = text => crypto.createHash('sha256').update(text).digest('hex');

/** Static lineage validator only. It does not execute predicates or confer approval. */
export function validateInteractions(packet) {
  const errors = [];
  const check = (ok, message) => { if (!ok) errors.push(message); };
  check(packet?.schemaVersion === 'b3.v3-p3-interactions.authored/1', 'invalid interaction schema');
  if (!Array.isArray(packet?.rules) || !packet.rules.length) return [...errors, 'missing interaction rules'];
  const ids = new Set();
  const sourceIds = new Set();
  for (const rule of packet.rules) {
    const id = rule?.id || '?';
    check(typeof rule?.id === 'string' && !ids.has(rule.id), `${id}: duplicate/missing id`);
    ids.add(rule?.id);
    check(!sourceIds.has(rule?.sourceUnitId), `${id}: duplicate P2 projection`);
    sourceIds.add(rule?.sourceUnitId);
    const unit = p2.units.find(u => u.unitId === rule?.sourceUnitId);
    if (!unit) { errors.push(`${id}: unknown source unit`); continue; }
    const origin = origins.get(unit.unitId);
    check(rule.scope === 'STAR_INTERACTION', `${id}: wrong scope`);
    check(rule.sourceSpecification === p2Path, `${id}: wrong source specification`);
    check(typeof rule.label === 'string' && rule.label.length > 10, `${id}: missing readable label`);
    check(typeof rule.explanationVi === 'string' && rule.explanationVi.length > 30, `${id}: missing Vietnamese explanation`);
    // P2_AUTHORED carries these arrays directly. SPECS carries nodeOriginsRef,
    // p1NotComputable and expected; its original P1 node records carry conventions.
    // Missing arrays remain empty, never filled with invented alternatives.
    for (const field of ['condition', 'expected', 'valence', 'domains']) {
      check(equal(rule[field], unit[field]), `${id}: ${field} drift`);
    }
    check(equal(rule.exclusion, unit.exclusion ?? null), `${id}: exclusion drift`);
    check(equal(rule.conventions, unit.conventions ?? []), `${id}: conventions drift`);
    check(equal(rule.alternatives, unit.alternatives ?? []), `${id}: alternatives drift`);
    check(equal(rule.notComputable, unit.notComputable ?? unit.p1NotComputable ?? []), `${id}: notComputable drift`);
    check(equal(rule.witnesses, unit.witnesses ?? []), `${id}: witnesses drift`);
    check(equal(rule.disputes, unit.disputes ?? []), `${id}: disputes drift`);
    check(equal(rule.blockers, unit.blockers ?? []), `${id}: blockers drift`);
    const nodes = unit.nodes ?? origin?.nodes ?? [];
    check(nodes.length > 0 && equal(rule.nodeOrigins, nodes), `${id}: node origins drift/missing`);
    check(equal(rule.nodeEvidence, origin?.evidence ?? {}), `${id}: P1 node evidence drift`);
    for (const evidence of Object.values(origin?.evidence ?? {})) {
      if (evidence.source !== 'J2') { errors.push(`${id}: unsupported node evidence source`); continue; }
      const quote = sourceLines.slice(evidence.startLine - 1, evidence.endLine).join('\n');
      check(sha(quote) === evidence.lfSha256, `${id}: node source hash mismatch`);
    }
    // For authored P2 units the line-located source plus exact node proposal is
    // the inherited evidence boundary, not an absent P1 evidence registry.
    if (!origin) check(rule.nodeEvidencePolicy?.includes('P2-authored'), `${id}: missing authored node evidence disclosure`);
    const loc = unit.locator;
    const end = loc.endLine ?? loc.line;
    const original = sourceLines.slice(loc.line - 1, end).join('\n');
    check(rule.source?.path === (loc.path ?? p2.inputs.j2), `${id}: source path drift`);
    check(rule.source?.startLine === loc.line && rule.source?.endLine === end, `${id}: source range drift`);
    check(rule.source?.original === original && rule.source?.sha256 === sha(original), `${id}: source quote/hash drift`);
    check((loc.lfLineSha256 ?? loc.lfSha256) === sha(original), `${id}: frozen P2 hash mismatch`);
    check(rule.source?.clause === unit.clause && typeof unit.clause === 'string' && original.includes(unit.clause), `${id}: clause drift`);
    check(rule.source?.sourceAuthentication === 'UNRESOLVED' && rule.source?.rights === 'UNRESOLVED', `${id}: source approval invented`);
    check(equal(rule.registryRelations, p1.filter(r => r.left === unit.unitId || r.right === unit.unitId)), `${id}: P1 relation drift`);
    const stars = new Set(unit.starId ? [unit.starId] : []);
    const ops = new Set();
    function scan(node) {
      if (!node || typeof node !== 'object') return;
      if (node.starId) stars.add(node.starId);
      if (node.star) stars.add(node.star);
      for (const star of node.starIds ?? []) stars.add(star);
      if (node.op) ops.add(node.op);
      for (const value of Object.values(node)) {
        if (Array.isArray(value)) value.forEach(scan); else scan(value);
      }
    }
    scan(unit.condition); scan(unit.exclusion);
    check(equal(rule.anchors?.referencedStarIds, [...stars].sort()), `${id}: referenced star anchors drift`);
    check(equal(rule.anchors?.relations, [...ops].filter(op => ['same_palace', 'tam_hop', 'tam_phuong_tu_chinh', 'opposite', 'flank_split'].includes(op)).sort()), `${id}: relationship anchors drift`);
    check(rule.anchors?.functionPalaceId === unit.palace && rule.anchors?.hostStarId === unit.starId, `${id}: host/palace anchor drift`);
    check(rule.status?.publication === 'WITHHELD' && rule.status?.editorialVerification === 'NOT_PERFORMED' && rule.status?.ownerDecision === 'NONE', `${id}: release/approval boundary drift`);
  }
  return errors;
}
