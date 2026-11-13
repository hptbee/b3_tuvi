#!/usr/bin/env node
// Artifact-derived 14 chinh tinh x 12 palace coverage matrix. Documentation only: it reads committed artifacts and writes
// docs/planning/chinhtinh-campaign/COVERAGE_MATRIX.md. It adopts, releases and decides nothing; unsettled facts print UNKNOWN.
//   node scripts/planning/build-chinhtinh-coverage.mjs [--check]
// Inputs: v3-release.v1.json (publication), ai-release-ledger.json (latest AI decision per digest), the newest
// docs/knowledge/research/v3-p2-cell-coverage-ledger-vN snapshot (source located / registered units / dispositions),
// candidates.authored.json files (servedUnder declarations, under docs/knowledge/research and docs/engineering/release-preparation),
// V3_DOMAIN_AUTHORITY_BASE and V3_DOMAIN_AUTHORITY_V2_BASE in v3Runtime.js, and the v1 / AUTHORITY_V2 record pins (adoptionPins*.json).
// A servedUnder that cites AUTHORITY_V2 records (sha pinned in adoptionPins.v2.json, records under docs/planning/adoption/v2/) is
// runtime-served only while V3_DOMAIN_AUTHORITY_V2_BASE is a full SHA; with it null (the lane off) such a released unit is NOT served.
// With the lane on, a v2-cited unit is counted served only when every one of its servedUnder decisions is in the scope.decisionKeys of
// the cited v2 records (records matched to their pinned sha by LF sha256). Limitation: whether those records, their genesis and pins are
// actually on V3_DOMAIN_AUTHORITY_V2_BASE (ancestry, append-only pin history, requires closure) is checked only by the runtime's
// trusted-base loader; this script does not read the repository at that base, so a "yes" there is a static upper bound, labelled as such.
// The derived unserved set is cross-checked against backend/test/fixtures/v3CommittedRelease.mjs V3_COMMITTED_UNSERVED; a mismatch
// fails --check.
// Coverage classes: every cell also gets exactly one class (RELEASED ... NOT_RESEARCHED) computed from the artifact plus the committed
// research input docs/planning/chinhtinh-campaign/coverage-research-input.json (clause matrix, shortlist ranks, Tai Bach configuration
// rows, Menh units, with provenance). A cell takes the BEST class of any non-released clause in it. Impact tables list what each
// undecided ruling would unblock; nothing is counted as released. For unreleased cells listed in
// docs/knowledge/research/chinhtinh-remaining-cells/remaining-cells.json the class comes from that packet (see classifyRemaining);
// unlisted cells fall back to the research input but are never called SOURCE_READY from it alone.
// Runtime-served is DERIVED from declarations and the pin, not executed against a chart: executing needs the backend runtime
// with node_modules and a Git-capable trusted base, which this documentation script does not require.
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { getStarById } from '../../backend/src/engine/starCatalog.js';

const ROOT = new URL('../../', import.meta.url);
const rd = (p) => readFileSync(new URL(p, ROOT), 'utf8').replace(/\r\n/g, '\n');
const js = (p) => JSON.parse(rd(p));
const OUT = 'docs/planning/chinhtinh-campaign/COVERAGE_MATRIX.md';

const dirs = readdirSync(new URL('docs/knowledge/research/', ROOT)).filter((d) => /^v3-p2-cell-coverage-ledger(-v\d+)?$/.test(d));
const ver = (d) => Number(/-v(\d+)$/.exec(d)?.[1] ?? 1);
const ledgerDir = dirs.sort((a, b) => ver(a) - ver(b)).at(-1);
const ledger = js(`docs/knowledge/research/${ledgerDir}/cell-ledger.generated.json`);
const release = js('backend/src/knowledge/v3Release/v3-release.v1.json');
const aiLedger = js('docs/knowledge/releases/v3-interpretation-units/ai-release-ledger.json');
const runtimeSrc = rd('backend/src/knowledge/v3Release/v3Runtime.js');
const pin = /V3_DOMAIN_AUTHORITY_BASE='([0-9a-f]{40})'/.exec(runtimeSrc)?.[1] ?? 'UNKNOWN';
// AUTHORITY_V2 lane pin: null (lane off), a full SHA (lane on, subject to the runtime's trusted-base checks) or UNKNOWN (unparsed).
const v2PinMatch = /export const V3_DOMAIN_AUTHORITY_V2_BASE\s*=\s*(null|'([0-9a-f]{40})')\s*;/.exec(runtimeSrc);
const v2Pin = !v2PinMatch ? 'UNKNOWN' : v2PinMatch[1] === 'null' ? null : v2PinMatch[2];
const V1_PINS = new Set(js('backend/src/knowledge/semantics/domainContracts/adoptionPins.json'));
const V2_PINS = new Set(js('backend/src/knowledge/semantics/domainContracts/adoptionPins.v2.json'));
const laneOf = (sha) => (V2_PINS.has(sha) ? 'V2' : V1_PINS.has(sha) ? 'V1' : null);
// Pinned AUTHORITY_V2 record sha -> its scope.decisionKeys (records under docs/planning/adoption/v2/, LF sha256 as the runtime pins them).
const V2_DIR = 'docs/planning/adoption/v2/';
const V2_SCOPE = new Map();
for (const n of readdirSync(new URL(V2_DIR, ROOT)).filter((x) => x.endsWith('.json'))) {
  const text = rd(`${V2_DIR}${n}`), sha = createHash('sha256').update(text, 'utf8').digest('hex');
  if (!V2_PINS.has(sha)) continue;
  const keys = JSON.parse(text)?.scope?.decisionKeys;
  if (Array.isArray(keys)) V2_SCOPE.set(sha, keys);
}

const STARS = ledger.starOrder, PALACES = ledger.palaceOrder;
const unitIdOf = (cid) => Buffer.from(cid.slice(4), 'base64url').toString('utf8');
// Normalise "M3:menh:tu_vi:09", "P2M3:pha_quan:menh:02", "P2:tu_vi:tai_bach:1" to star/palace/suffix.
function parseUnit(u) {
  const p = u.split(':');
  if (p[0] === 'M3') return { star: p[2], palace: p[1], key: p[3] };
  if (p[0] === 'P2M3') return { star: p[1], palace: p[2], key: p[3] };
  if (p[0] === 'P2') return { star: p[1], palace: p[2], key: p[3] };
  return null;
}
// servedUnder declarations -> unit id -> { decisions, lanes (of the cited decision records) }
const served = new Map();
const tracked = execFileSync('git', ['ls-files', 'docs/knowledge/research', 'docs/engineering/release-preparation'], { cwd: fileURLToPath(ROOT), encoding: 'utf8' }).split('\n');
for (const f of tracked.filter((x) => x.endsWith('candidates.authored.json'))) {
  const walk = (o) => {
    if (o && typeof o === 'object') {
      if (o.servedUnder && (o.unitId || o.id)) {
        const shas = [...(o.servedUnder.adoptionRecordSha256s ?? []), ...(o.servedUnder.adoptionRecordSha256 ? [o.servedUnder.adoptionRecordSha256] : [])];
        served.set(o.unitId || o.id, { decisions: o.servedUnder.decisions, shas, lanes: [...new Set(shas.map(laneOf))] });
      }
      Object.values(o).forEach(walk);
    }
  };
  walk(js(f));
}
const D8A_ACTIVE = true;  // MDC-D8A/1 adopted in #391; the pin carries it (CURRENT_STATUS).
// MDC-D8/1 (#430) is active only when the pin is an accepted base carrying its adoption record (the #430 merge 57eee207 or a reviewed later one).
const D8_BASES = new Set(['57eee2073cd44fc8c19cfb8aad15f92f2804af3f']);
const D8_ACTIVE = D8_BASES.has(pin);
const decisionActive = (d) => (d.startsWith('MDC-D8A/') ? D8A_ACTIVE : d.startsWith('MDC-D8/') ? D8_ACTIVE : null);
// Runtime-served state of a released unit's servedUnder declaration.
function runtimeOf(decl) {
  if (!decl) return 'yes (derived)';
  if (decl.lanes.includes(null) || decl.lanes.length !== 1) return 'unknown (cited record not in one pinned lane)';
  if (decl.lanes[0] === 'V2') {
    if (v2Pin === null) return 'no (AUTHORITY_V2 lane off: V3_DOMAIN_AUTHORITY_V2_BASE=null)';
    if (v2Pin === 'UNKNOWN') return 'unknown (V3_DOMAIN_AUTHORITY_V2_BASE unparsed)';
    if (!decl.shas.every((sha) => V2_SCOPE.has(sha))) return 'unknown (cited AUTHORITY_V2 record not found under docs/planning/adoption/v2/)';
    const scoped = new Set(decl.shas.flatMap((sha) => V2_SCOPE.get(sha)));
    const decisions = decl.decisions ?? [];
    const outside = decisions.filter((d) => !scoped.has(d));
    if (outside.length || !decisions.length) return `no (decision not in the cited AUTHORITY_V2 record scope: ${outside.join(', ') || 'none declared'})`;
    return 'yes (derived, AUTHORITY_V2 lane; record presence at V3_DOMAIN_AUTHORITY_V2_BASE not checked statically)';
  }
  const act = decl.decisions.map(decisionActive);
  return act.every((x) => x === true) ? 'yes (derived)' : act.some((x) => x === null) ? 'unknown' : 'no (decision after pin)';
}

const lastAi = (id) => {
  const e = aiLedger.entries.find((x) => x.starId === id);
  const a = e?.aiVerification?.at(-1);
  return a ? `${a.decision}@${a.reviewedDigest.slice(0, 8)}${a.reviewedDigest === e.contentDigest ? '' : ' (stale digest)'}` : 'none';
};

const aiState = (id) => {
  const e = aiLedger.entries.find((x) => x.starId === id);
  const a = e?.aiVerification?.at(-1);
  return a ? { decision: a.decision, current: a.reviewedDigest === e.contentDigest } : null;
};
// Host-star category from the same catalog the release audit uses. Only chinh_tinh hosts enter the 168 major-star cells;
// supporting-star (phu tinh) units are reported as a separate count and never inflate a major-star cell.
const allUnits = release.candidates.map((c) => {
  const unitId = unitIdOf(c.candidateId), p = parseUnit(unitId);
  const decl = served.get(unitId);
  const runtime = c.publication === 'released' ? runtimeOf(decl) : 'no';
  const category = p?.star ? getStarById(p.star)?.category ?? null : null;
  return { unitId, candidateId: c.candidateId, ...p, category, publication: c.publication, runtime, decisions: decl?.decisions ?? [], ai: lastAi(c.candidateId), aiState: aiState(c.candidateId) };
});
const isMajor = (u) => u.category === 'chinh_tinh';
const units = allUnits.filter(isMajor);
const supportingUnits = allUnits.filter((u) => !isMajor(u));
// Every candidate must decode to a major-star cell, or to a known supporting star with a known function palace.
const undecoded = allUnits.filter((u) => !u.star || !PALACES.includes(u.palace) || (isMajor(u) ? !STARS.includes(u.star) : !u.category || u.category === 'unknown'));
const decoded = undecoded.length === 0;
const SUP = {
  released: supportingUnits.filter((u) => u.publication === 'released').length,
  withheld: supportingUnits.filter((u) => u.publication !== 'released').length,
  stars: [...new Set(supportingUnits.map((u) => u.star))].sort(),
};
const supportingLine = `Supporting-star units, outside the 168 major-star cells: ${SUP.released} released, ${SUP.withheld} withheld (${supportingUnits.length} of ${allUnits.length} artifact candidates; hosts ${SUP.stars.map((s) => `\`${s}\``).join(', ') || 'none'}). They are not counted in any cell, class or metric below.`;

const cells = new Map(ledger.cells.map((c) => [`${c.palaceId}:${c.starId}`, c]));
const rows = [];
for (const palace of PALACES) for (const star of STARS) {
  const L = cells.get(`${palace}:${star}`);
  const us = units.filter((u) => u.star === star && u.palace === palace);
  const rel = us.filter((u) => u.publication === 'released'), wh = us.filter((u) => u.publication !== 'released');
  const art = rel.length && wh.length ? 'RELEASED+WITHHELD' : rel.length ? 'RELEASED' : wh.length ? 'WITHHELD' : 'NONE';
  const runtimeUnits = rel.filter((u) => u.runtime.startsWith('yes'));
  const runtime = !rel.length ? 'n/a (nothing released)' : runtimeUnits.length === rel.length ? 'yes' : runtimeUnits.length ? 'partial' : 'no';
  const runtimeServed = !rel.length ? '-' : `${runtimeUnits.length}/${rel.length}`;
  const source = !L ? 'UNKNOWN' : L.sourceLocated === 'LOCATED' ? 'LOCATED' : 'SOURCE_LIMITED';
  const disp = {};
  for (const u of L?.units ?? []) disp[u.disposition] = (disp[u.disposition] ?? 0) + 1;
  const registered = L?.units?.length ?? 0;
  const artIds = new Set(us.map((u) => u.unitId));
  const unreleasedRegistered = (L?.units ?? []).filter((u) => !artIds.has(u.unitId) && !u.released);
  const notes = [];
  for (const u of wh) notes.push(`${u.unitId}: withheld, last AI decision ${u.ai}`);
  for (const u of rel.filter((x) => !x.runtime.startsWith('yes'))) notes.push(`${u.unitId}: ${u.runtime} (${u.decisions.join(', ')})`);
  if (L?.disputed === 'DISPUTED') notes.push('school/source dispute recorded in ledger');
  const dispTxt = Object.entries(disp).map(([k, v]) => `${k}:${v}`).join(' ');
  let next;
  if (source === 'SOURCE_LIMITED') next = 'Source search only; author nothing beyond what a located source supports (stays SOURCE_LIMITED until evidence changes)';
  else if (wh.length) next = 'Resolve withheld reason (revision via next free REVISIONS-n, or fresh editorial review); never re-run an unchanged rejected digest';
  else if (rel.length && unreleasedRegistered.length) next = `Review ${unreleasedRegistered.length} registered unreleased unit(s) (${dispTxt || 'no disposition'}); unadopted owner decisions keep them UNRESOLVED`;
  else if (rel.length) next = 'Released; further units only on new source or decision';
  else if (registered) next = `Registered, not released (${dispTxt}); needs predicate/decision/research per disposition, then editorial review`;
  else next = palace === 'menh' ? 'Author units (agent chinhtinh/menh)' : palace === 'tai_bach' ? 'Author units (agent chinhtinh/tai-bach)' : 'Palace research in progress; no units yet';
  rows.push({ palace, star, cell: `${palace}:${star}`, rel, wh, art, runtime, runtimeServed, source, registered, dispTxt, notes, next, ledgerState: L?.state ?? 'UNKNOWN', disputed: L?.disputed ?? 'UNKNOWN' });
}

// ---- metrics (reported separately) ----
const cellsWith = (f) => rows.filter(f);
const M = {
  cells: rows.length,
  located: cellsWith((r) => r.source === 'LOCATED').length,
  sourceLimited: cellsWith((r) => r.source === 'SOURCE_LIMITED').map((r) => r.cell),
  releasedUnits: units.filter((u) => u.publication === 'released').length,
  withheldUnits: units.filter((u) => u.publication !== 'released').length,
  registeredCandidates: units.length,
  releasedCells: cellsWith((r) => r.rel.length).length,
  withheldCells: cellsWith((r) => r.wh.length).length,
  withheldOnlyCells: cellsWith((r) => r.wh.length && !r.rel.length).length,
  runtimeUnits: units.filter((u) => u.runtime.startsWith('yes')).length,
  runtimeCells: cellsWith((r) => r.runtime === 'yes' || r.runtime === 'partial').length,
  releasedUnservedUnits: units.filter((u) => u.publication === 'released' && !u.runtime.startsWith('yes')),
  releasedUnservedCells: cellsWith((r) => r.rel.length && r.runtime !== 'yes' && r.runtime !== 'partial').map((r) => r.cell),
  partialCells: cellsWith((r) => r.runtime === 'partial').map((r) => r.cell),
  menhReleasedStars: cellsWith((r) => r.palace === 'menh' && r.rel.length).length,
  menhRuntimeStars: cellsWith((r) => r.palace === 'menh' && (r.runtime === 'yes' || r.runtime === 'partial')).length,
  disputedCells: cellsWith((r) => r.disputed === 'DISPUTED').length,
};

// ---- coverage classes ----
const input = js('docs/planning/chinhtinh-campaign/coverage-research-input.json');
const CLASSES = ['RELEASED', 'READY_TO_RELEASE', 'SOURCE_READY_NEEDS_IMPLEMENTATION', 'NEEDS_EDITORIAL_REVIEW', 'BLOCKED_D1', 'BLOCKED_D3', 'BLOCKED_H5', 'BLOCKED_OTHER_DOMAIN', 'SOURCE_LIMITED', 'NO_SOURCE', 'NOT_RESEARCHED'];
const CODE = { RELEASED: 'REL', READY_TO_RELEASE: 'RTR', SOURCE_READY_NEEDS_IMPLEMENTATION: 'SRI', NEEDS_EDITORIAL_REVIEW: 'NER', BLOCKED_D1: 'BD1', BLOCKED_D3: 'BD3', BLOCKED_H5: 'BH5', BLOCKED_OTHER_DOMAIN: 'BOD', SOURCE_LIMITED: 'SL', NO_SOURCE: 'NS', NOT_RESEARCHED: 'NR' };
const DEF = {
  RELEASED: 'The artifact has at least one released unit in the cell (canonical).',
  READY_TO_RELEASE: 'A withheld unit has an AI approval on its current digest and no recorded blocker; only artifact regeneration remains.',
  SOURCE_READY_NEEDS_IMPLEMENTATION: 'A clause is computable under adopted decisions (no blocker) but no unit is authored yet.',
  NEEDS_EDITORIAL_REVIEW: 'A unit exists (artifact withheld, or a registered unit with only adopted blockers) and needs a fresh AI editorial review or revision.',
  BLOCKED_D1: 'Best clause is blocked only by D-1/D-6 (brightness), not adopted.',
  BLOCKED_D3: 'Best clause is blocked only by D-3 (Tu Hoa), not adopted.',
  BLOCKED_H5: 'Best clause is blocked only by H5 (SECTION_SCOPE: whether a section-level adverse clause acts as an exclusion), no ruling.',
  BLOCKED_OTHER_DOMAIN: 'Every clause needs something beyond one of D-1/D-3/H5 alone: CO-1, EX-1, SOLO-DEF, an identity or undefined set, a predicate, an owner gate, or two or more decisions.',
  SOURCE_LIMITED: 'Source located but gives no computable condition for the cell (ledger SOURCE_LIMITED, or a SOURCE-LIMITED configuration).',
  NO_SOURCE: 'No J2 entry or clause for the star in this palace.',
  NOT_RESEARCHED: 'No research input covers the cell.',
};
const GAIN_NOW = new Set(['READY_TO_RELEASE', 'SOURCE_READY_NEEDS_IMPLEMENTATION', 'NEEDS_EDITORIAL_REVIEW']);
const famOf = (c) => (c === 'D-1' ? 'D1' : c === 'D-3' ? 'D3' : c === 'SECTION_SCOPE' ? 'H5' : null);
const PURE = { 'D-1': 'BLOCKED_D1', 'D-3': 'BLOCKED_D3', SECTION_SCOPE: 'BLOCKED_H5' };
const DEC = { D1: ['D-1'], D3: ['D-3'], H5: ['SECTION_SCOPE'] };
function classOfCodes(codes) {
  const set = new Set(codes);
  return set.size === 1 && PURE[[...set][0]] ? PURE[[...set][0]] : 'BLOCKED_OTHER_DOMAIN';
}
const ORDER = (k) => CLASSES.indexOf(k);
const kebab = (p) => p.replace(/_/g, '-');
const clauseMap = new Map(); // cell -> clauses
const addClause = (cell, c) => { if (!clauseMap.has(cell)) clauseMap.set(cell, []); clauseMap.get(cell).push(c); };
const byId = new Map(units.map((u) => [u.unitId, u]));
const drift = { inputWithheldNowReleased: 0, inputReleasedNotInArtifact: [], releasedCellsWithStaleSourceReady: 0 };
const MENH_ADOPTED = new Set(['D8A', 'D8_REG']);
const palaceHasInput = (p) => p === 'menh' || p === 'tai_bach' || !!input.palaces[p];
const withheldBlockers = (u) => input.unitOverrides[u.unitId];
function withheldClause(u, cell, extra = {}) {
  const ov = withheldBlockers(u);
  const base = { cell, unitId: u.unitId, ref: u.unitId, kind: 'unit', rank: null, ...extra };
  if (ov) return { ...base, cls: classOfCodes(ov.blockers), codes: ov.blockers, text: ov.evidence, owner: ov.owner };
  if (u.aiState?.decision === 'approved' && u.aiState.current) return { ...base, cls: 'READY_TO_RELEASE', codes: [], text: `approved on current digest, publication ${u.publication}` };
  return { ...base, cls: 'NEEDS_EDITORIAL_REVIEW', codes: [], text: `withheld; last AI decision ${u.ai}` };
}
const covered = new Set(rows.filter((r) => r.rel.length).map((r) => r.cell));
for (const palace of PALACES) for (const star of STARS) {
  const cell = `${palace}:${star}`;
  if (covered.has(cell)) continue;
  const matchedUnits = new Set();
  if (input.palaces[palace]) {
    for (const c of input.palaces[palace].clauses.filter((x) => x.host === star)) {
      if (c.status === 'ALREADY_RELEASED') { drift.inputReleasedNotInArtifact.push(`${palace}:${star}:L${c.j2}`); continue; }
      const ref = `L${c.j2} ${c.text}${c.cohost ? ` (with ${c.cohost})` : ''}`;
      const wu = (c.existing ?? []).map((id) => byId.get(id)).filter((u) => u && u.publication !== 'released');
      if (wu.length) { for (const u of wu) { matchedUnits.add(u.unitId); addClause(cell, { ...withheldClause(u, cell, { j2: c.j2 }), ref: `${u.unitId} = ${ref}` }); } continue; }
      const rank = c.shortlist ? c.shortlist[0] * 100 + c.shortlist[1] : null;
      if (c.status === 'SHIPPABLE_CANDIDATE') addClause(cell, { cell, cls: 'SOURCE_READY_NEEDS_IMPLEMENTATION', codes: [], ref, j2: c.j2, text: c.text, rank, kind: 'clause', sensitivity: c.sensitivity });
      else if (c.status === 'BLOCKED') addClause(cell, { cell, cls: classOfCodes(c.blockers), codes: c.blockers, ref, j2: c.j2, text: c.text, rank: null, kind: 'clause', sensitivity: c.sensitivity });
      else addClause(cell, { cell, cls: 'NEEDS_EDITORIAL_REVIEW', codes: [], ref, j2: c.j2, text: c.text, rank: null, kind: 'clause', sensitivity: c.sensitivity });
    }
  }
  if (palace === 'tai_bach') {
    for (const t of input.taiBachConfigs.filter((x) => x.stars.includes(star) && x.status !== 'RELEASED')) {
      const ref = `config ${t.row} ${t.config}: ${t.clauses}`;
      if (t.status === 'BLOCKED') addClause(cell, { cell, cls: classOfCodes(t.blockers), codes: t.blockers, ref, text: t.note, rank: null, kind: 'config' });
      else addClause(cell, { cell, cls: t.status, codes: [], ref, text: t.note, rank: null, kind: 'config' });
    }
  }
  if (palace === 'menh') {
    for (const m of input.menhUnits.filter((x) => x.star === star && !byId.has(x.unitId))) {
      const codes = [...m.groups.filter((g) => !MENH_ADOPTED.has(g)).map((g) => (g === 'D1' ? 'D-1' : g === 'D3' ? 'D-3' : `G:${g}`)), ...(m.extraBlockers ?? [])];
      addClause(cell, { cell, cls: codes.length ? classOfCodes(codes) : 'NEEDS_EDITORIAL_REVIEW', codes, ref: `${m.unitId} (${m.encodeStatus})`, text: m.blockers.join('; '), rank: null, kind: 'unit' });
    }
  }
  for (const u of units.filter((x) => x.star === star && x.palace === palace && x.publication !== 'released' && !matchedUnits.has(x.unitId))) addClause(cell, withheldClause(u, cell));
  const co = input.cellOverrides?.[cell];
  if (co) {
    const n = (clauseMap.get(cell) ?? []).length;
    clauseMap.set(cell, [{ cell, cls: classOfCodes(co.blockers), codes: co.blockers, ref: `cell override (${n} registered unit(s) informational)`, text: co.evidence, owner: co.owner, rank: null, kind: 'unit' }]);
  }
}

// ---- remaining-cells packet (authoritative for unreleased cells it covers) ----
// docs/knowledge/research/chinhtinh-remaining-cells/remaining-cells.json is a per-cell J2 re-read that supersedes the older
// coverage-research-input.json for every unreleased cell it lists. Precedence (first match wins; artifact RELEASED always wins first):
//   1. NO_ENTRY present                                   -> NO_SOURCE
//   2. blockers exactly {D-1}                             -> BLOCKED_D1
//   3. D-3 present, every other blocker is D-1            -> BLOCKED_D3   (D-3 outranks D-1 because it is the rarer, named gate)
//   4. H5_J2_604 present, every other blocker is D-1      -> BLOCKED_H5
//   5. every blocker other than D-1 is a source-shape type (SOURCE_SHAPE) -> SOURCE_LIMITED (no decision can clear the shape)
//   6. anything else (undefined sets, 耗/空亡 identity, Kien zone, Tat Ach J2:664, OTHER:*, mixed decisions) -> BLOCKED_OTHER_DOMAIN
const RC_PATH = 'docs/knowledge/research/chinhtinh-remaining-cells/remaining-cells.json';
const rcData = js(RC_PATH);
const rcByCell = new Map(rcData.cells.map((c) => [c.cell, c]));
const SOURCE_SHAPE = new Set(['MID_ENTRY_TAIL', 'RECIPROCAL_CONTRADICTION', 'OTHER:SOURCE_LIMITED', 'OTHER:CLAUSE_BOUNDARY']);
function classifyRemaining(types) {
  const t = new Set(types);
  const rest = (x) => [...t].filter((k) => k !== x && k !== 'D-1');
  if (!t.size) return null;
  if (t.has('NO_ENTRY')) return 'NO_SOURCE';
  if (t.size === 1 && t.has('D-1')) return 'BLOCKED_D1';
  if (t.has('D-3') && !rest('D-3').length) return 'BLOCKED_D3';
  if (t.has('H5_J2_604') && !rest('H5_J2_604').length) return 'BLOCKED_H5';
  if ([...t].every((k) => k === 'D-1' || SOURCE_SHAPE.has(k))) return 'SOURCE_LIMITED';
  return 'BLOCKED_OTHER_DOMAIN';
}
// Blocker type -> owner decision that would clear it. Types not listed (NO_ENTRY, OTHER:*, source-shape) are never cleared.
const CLEARED_BY = { 'D-1': 'D-1', 'D-3': 'D-3', UNDEFINED_SET: 'UNDEF', KIEN_ZONE: 'UNDEF', HAO_KHONGVONG_IDENTITY: 'HAO', H5_J2_604: 'H5', TAT_ACH_J2_664: 'TATACH' };
const rcTypes = (c) => [...new Set((c.blockers || []).map((b) => b.type))];
const cellInfo = new Map();
const L15 = (cell) => cells.get(cell);
for (const palace of PALACES) for (const star of STARS) {
  const cell = `${palace}:${star}`, row = rows.find((r) => r.cell === cell);
  const cl = clauseMap.get(cell) ?? [];
  let cls, reason = '';
  if (covered.has(cell)) cls = 'RELEASED';
  else if (cl.length) {
    cls = cl.map((c) => c.cls).sort((a, b) => ORDER(a) - ORDER(b))[0];
    if (ORDER(cls) > ORDER('NEEDS_EDITORIAL_REVIEW') && L15(cell)?.state === 'SOURCE_LIMITED') { cls = 'SOURCE_LIMITED'; reason = 'ledger SOURCE_LIMITED outranks the blocked pair configurations (they are listed, not decided)'; }
  } else if (!palaceHasInput(palace)) cls = 'NOT_RESEARCHED';
  else if (L15(cell)?.state === 'SOURCE_LIMITED') cls = 'SOURCE_LIMITED';
  else { cls = 'NO_SOURCE'; reason = input.palaces[palace]?.missingHostEntries.includes(star) ? 'no J2 entry for this star in this palace (research input missingHostEntries)' : 'no clause for the star in this palace'; if (L15(cell)?.sourceLocated === 'LOCATED') reason += '; ledger snapshot says LOCATED (ledger scope differs)'; }
  const rcRow = rcByCell.get(cell);
  let rcSrc = null;
  if (cls !== 'RELEASED' && rcRow?.outcome === 'BLOCKED' && classifyRemaining(rcTypes(rcRow))) {
    cls = classifyRemaining(rcTypes(rcRow)); rcSrc = rcRow; reason = 'class from remaining-cells.json (supersedes coverage-research-input.json)';
  } else if (cls !== 'RELEASED') {
    if (rcRow) reason = [reason, `remaining-cells.json row says ${rcRow.outcome} but the artifact does not release the cell; fallback class`].filter(Boolean).join('; ');
    if (cls === 'SOURCE_READY_NEEDS_IMPLEMENTATION') { cls = 'NOT_RESEARCHED'; reason = [reason, 'stale research input claims source-ready; not re-verified by remaining-cells.json, so not called SOURCE_READY'].filter(Boolean).join('; '); }
  }
  const ready = cls === 'SOURCE_READY_NEEDS_IMPLEMENTATION' ? cl.filter((c) => c.cls === 'SOURCE_READY_NEEDS_IMPLEMENTATION') : [];
  const rev = cl.filter((c) => c.cls === 'NEEDS_EDITORIAL_REVIEW' || c.cls === 'READY_TO_RELEASE');
  const blocked = cl.filter((c) => c.cls.startsWith('BLOCKED'));
  const sufficient = Object.keys(DEC).filter((f) => blocked.some((c) => c.codes.length && c.codes.every((x) => DEC[f].includes(x))));
  const hist = {};
  for (const c of blocked) for (const x of new Set(c.codes)) hist[x] = (hist[x] ?? 0) + 1;
  const same = cl.filter((c) => c.cls === cls);
  const best = [...(same.length ? same : cl)].sort((a, b) => ORDER(a.cls) - ORDER(b.cls) || (a.rank ?? 1e9) - (b.rank ?? 1e9) || (a.j2 ?? 0) - (b.j2 ?? 0))[0];
  const minRank = Math.min(Infinity, ...ready.map((c) => c.rank ?? Infinity));
  cellInfo.set(cell, { palace, star, cls, reason, cl, rcSrc, ready, rev, blocked, sufficient, hist, best, minRank, row });
}

// owner / next action / gain
const OWNER = {
  READY_TO_RELEASE: 'Lead (regenerate artifact with buildV3Release.mjs)',
  NEEDS_EDITORIAL_REVIEW: 'fresh Opus editorial reviewer via prepare-ai-review / record-ai-review.mjs',
  SOURCE_LIMITED: 'Claude domain owner (source search only)',
  NO_SOURCE: 'Claude domain owner (source search only)',
  NOT_RESEARCHED: 'palace research agent',
};
for (const ci of cellInfo.values()) {
  const codes = [...new Set(ci.blocked.flatMap((c) => c.codes))];
  const nonFam = codes.filter((c) => !famOf(c));
  const ov = ci.cl.find((c) => c.owner)?.owner;
  ci.owner = ci.cls === 'RELEASED' ? '-' : ci.cls === 'SOURCE_READY_NEEDS_IMPLEMENTATION' ? `palace agent chinhtinh/${kebab(ci.palace)}` : ci.cls === 'BLOCKED_D1' ? 'project owner: D-1/D-6 decision' : ci.cls === 'BLOCKED_D3' ? 'project owner: D-3 decision' : ci.cls === 'BLOCKED_H5' ? 'project owner: H5 SECTION_SCOPE ruling' : ci.cls === 'BLOCKED_OTHER_DOMAIN' ? (ov ?? `project owner: ${(ci.sufficient.length ? `${ci.sufficient.map((f) => DEC[f][0]).join('/')} alone unlocks a clause; otherwise ` : '') + (nonFam.slice(0, 4).join(', ') || 'multiple decisions')}`) : OWNER[ci.cls];
  const wh = ci.cl.filter((c) => c.kind === 'unit' && c.cls === 'NEEDS_EDITORIAL_REVIEW').length;
  ci.next = {
    RELEASED: 'Released; further units only on new source or decision',
    READY_TO_RELEASE: 'Regenerate the artifact; no new content',
    SOURCE_READY_NEEDS_IMPLEMENTATION: `Author the top shortlisted unit (${ci.ready.length} computable clause(s)); then fresh editorial review${wh ? `; ${wh} withheld unit(s) also await review` : ''}`,
    NEEDS_EDITORIAL_REVIEW: 'Fresh editorial review of the withheld unit(s); never re-run an unchanged rejected digest (REVISIONS-n)',
    BLOCKED_D1: 'Evidence packet only; owner decision on D-1/D-6, then author',
    BLOCKED_D3: 'Evidence packet only; owner decision on D-3, then author',
    BLOCKED_H5: 'Evidence packet only; owner ruling on SECTION_SCOPE, then author',
    BLOCKED_OTHER_DOMAIN: ci.sufficient.length ? `Evidence packet only; ${ci.sufficient.map((f) => DEC[f][0]).join(' or ')} alone would unblock a clause, the rest need other decisions` : 'Evidence packet only; see blocker codes',
    SOURCE_LIMITED: 'Source search only; author nothing beyond what a located source supports',
    NO_SOURCE: 'Source search only; show the neutral unavailable message until a source is located',
    NOT_RESEARCHED: 'Run palace research',
  }[ci.cls];
  ci.gainNow = GAIN_NOW.has(ci.cls) ? 1 : 0;
  ci.gainIfUnblocked = ci.cls.startsWith('BLOCKED') ? 1 : 0;
}
const countsByClass = Object.fromEntries(CLASSES.map((k) => [k, [...cellInfo.values()].filter((c) => c.cls === k).length]));
// validation against the artifact
const problems = [];
if (cellInfo.size !== 168) problems.push(`expected 168 cells, got ${cellInfo.size}`);
if (Object.values(countsByClass).reduce((a, b) => a + b, 0) !== 168) problems.push('class counts do not sum to 168');
if (countsByClass.RELEASED !== M.releasedCells) problems.push(`RELEASED class ${countsByClass.RELEASED} != artifact released cells ${M.releasedCells}`);
if (!decoded) problems.push(`some artifact candidate ids did not decode to a known major-star cell or a known supporting star and function palace: ${undecoded.map((u) => u.unitId).join(', ')}`);
for (const [p, v] of Object.entries(input.palaces)) {
  if (!PALACES.includes(p)) problems.push(`research input palace ${p} unknown`);
  for (const c of v.clauses) if (!STARS.includes(c.host)) problems.push(`research input host ${c.host} unknown`);
}
for (const t of input.taiBachConfigs) for (const s of t.stars) if (!STARS.includes(s)) problems.push(`Tai Bach config ${t.row} star ${s} unknown`);
for (const [id, u] of byId) if (u.publication === 'released' && !covered.has(`${u.palace}:${u.star}`)) problems.push(`released unit ${id} not counted in a RELEASED cell`);
for (const [p, v] of Object.entries(input.palaces)) for (const c of v.clauses) {
  if (c.status === 'SHIPPABLE_CANDIDATE' && covered.has(`${p}:${c.host}`)) drift.releasedCellsWithStaleSourceReady++;
  for (const id of c.existing ?? []) if (c.status === 'WITHHELD_BUT_COMPUTABLE' && byId.get(id)?.publication === 'released') drift.inputWithheldNowReleased++;
}
if (problems.length) { console.error(`COVERAGE CLASS VALIDATION FAILED:\n- ${problems.join('\n- ')}`); process.exit(1); }

// impact of one undecided ruling (or a set): nothing here counts as released
const uncovered = [...cellInfo.values()].filter((c) => c.cls !== 'RELEASED');
function impact(label, ruling) {
  const codes = new Set(ruling);
  const touching = uncovered.map((c) => ({ c, cl: c.cl.filter((x) => x.codes.some((k) => codes.has(k) || (ruling.includes('D-3') && k === 'D-3/FAIL_CLOSED'))) })).filter((x) => x.cl.length);
  const sufficient = uncovered.map((c) => ({ c, cl: c.cl.filter((x) => x.codes.length && x.codes.every((k) => codes.has(k))) })).filter((x) => x.cl.length);
  const newCells = sufficient.filter((x) => !GAIN_NOW.has(x.c.cls));
  return {
    label,
    units: touching.reduce((n, x) => n + x.cl.length, 0),
    byKind: ['clause', 'config', 'unit'].map((k) => `${touching.reduce((n, x) => n + x.cl.filter((y) => y.kind === k).length, 0)} ${k === 'unit' ? 'Menh/other units' : `${k}s`}`).join(', '),
    cells: touching.length,
    sufficientUnits: sufficient.reduce((n, x) => n + x.cl.length, 0),
    sufficientCells: sufficient.length,
    newCells: newCells.length,
    newCellList: newCells.map((x) => x.c),
    already: sufficient.length - newCells.length,
  };
}
const IMPACT = [impact('D-1/D-6 (brightness)', ['D-1']), impact('H5 (SECTION_SCOPE)', ['SECTION_SCOPE']), impact('D-3 (Tu Hoa), for context', ['D-3']), impact('D-1 + H5 together', ['D-1', 'SECTION_SCOPE'])];

const esc = (s) => String(s).replace(/\|/g, '\\|');
const ids = (us) => (us.length ? us.map((u) => `\`${u.unitId}\``).join('<br>') : '-');
const sym = (r) => (r.art === 'RELEASED' ? (r.runtime === 'yes' ? 'R' : 'r') : r.art === 'RELEASED+WITHHELD' ? 'R+W' : r.art === 'WITHHELD' ? 'W' : r.source === 'SOURCE_LIMITED' ? 'SL' : r.registered ? 'c' : '.');

const out = [];
out.push('# Chinh tinh coverage matrix (14 stars x 12 functional palaces)', '');
out.push('> GENERATED by `node scripts/planning/build-chinhtinh-coverage.mjs`; do not hand-edit. Documentation only: it adopts, releases and decides nothing.', '');
out.push(`Inputs: \`v3-release.v1.json\` (${M.registeredCandidates} major-star candidates of ${allUnits.length}), \`ai-release-ledger.json\`, \`${ledgerDir}\` (source status and registered units; a point-in-time snapshot, baseline \`${ledger.baselineCommit}\`), \`candidates.authored.json\` servedUnder declarations, \`coverage-research-input.json\` (committed AI research input with provenance: clause matrix, shortlist, Tai Bach and Menh blocker evidence; not a decision or approval), runtime pins \`V3_DOMAIN_AUTHORITY_BASE=${pin.slice(0, 8)}\` and \`V3_DOMAIN_AUTHORITY_V2_BASE=${v2Pin === null ? 'null' : v2Pin.slice(0, 8)}\`${v2Pin === null ? ' (AUTHORITY_V2 lane off)' : ''}. Candidate counts below are major-star (chinh tinh) candidates only.`, '');
out.push(supportingLine, '');
const short = (s, n = 110) => { const t = String(s ?? ''); return t.length > n ? `${t.slice(0, n)}...` : t; };
const evid = (ci) => {
  if (ci.rcSrc) return `${ci.rcSrc.blockers.map((b) => `${b.type}${b.j2Line ? ` J2:${b.j2Line}` : ''} ${short(b.verbatim, 60)}`).join('; ')}; ${ci.reason}`;
  const b = ci.best;
  const parts = [];
  if (b) parts.push(`${short(b.ref, 140)}${b.codes.length ? ` [${b.codes.join(' + ')}]` : ''}${b.kind !== 'clause' && b.text ? `: ${short(b.text, 100)}` : ''}`);
  const h = Object.entries(ci.hist).sort((x, y) => y[1] - x[1] || x[0].localeCompare(y[0])).slice(0, 4).map(([k, v]) => `${k} x${v}`);
  if (ci.blocked.length > 1 || (ci.blocked.length && ci.cls.startsWith('BLOCKED') === false)) parts.push(`blockers over ${ci.blocked.length}: ${h.join(', ')}`);
  if (ci.reason) parts.push(ci.reason);
  return parts.join('; ') || '-';
};
const ciList = [...cellInfo.values()];
out.push('## Coverage classes (every cell has exactly one)', '');
out.push('Method: a cell takes the BEST class of any non-released clause in it (best-first order below). A cell is `BLOCKED_D1` only when no clause is better and every clause is gated by D-1, and so on. `BLOCKED_OTHER_DOMAIN` means no clause is blocked by exactly one of D-1/D-3/H5 alone (see "also unlocks alone" in the cell table for cells whose best clause is not a single-decision one). Clause units are J2 clauses (10 palaces), Tai Bach host configurations (STATUS.md rows), or registered Menh M3 units. RELEASED is taken from the artifact and validated against it; the research input only supplies the non-released clauses.', '');
out.push('| Code | Class | Cells | Definition |', '|---|---|--:|---|');
for (const k of CLASSES) out.push(`| ${CODE[k]} | ${k} | ${countsByClass[k]} | ${DEF[k]} |`);
out.push(`| | **Total** | **${ciList.length}** | |`, '');
out.push(`Validation against the artifact: RELEASED class cells ${countsByClass.RELEASED} = artifact released cells ${M.releasedCells}; class counts sum to ${ciList.length}; all ${allUnits.length} candidate ids decoded (${M.registeredCandidates} to a major-star cell, ${supportingUnits.length} to a supporting star and function palace). Research-input drift (information only, the artifact wins): ${drift.releasedCellsWithStaleSourceReady} input SHIPPABLE_CANDIDATE clauses sit in cells the artifact now shows released; ${drift.inputReleasedNotInArtifact.length} input ALREADY_RELEASED clauses are not in a released artifact cell${drift.inputReleasedNotInArtifact.length ? ` (${drift.inputReleasedNotInArtifact.join(', ')})` : ''}.`, '');
out.push('### Class grid (14 stars x 12 palaces)', '');
out.push(`Codes: ${CLASSES.map((k) => `${CODE[k]} ${k}`).join('; ')}.`, '');
out.push(`| Palace \\ Star | ${STARS.join(' | ')} |`, `|---|${STARS.map(() => ':-:').join('|')}|`);
for (const p of PALACES) out.push(`| ${p} | ${STARS.map((s) => CODE[cellInfo.get(`${p}:${s}`).cls]).join(' | ')} |`);
out.push('');
const ranked = ciList.filter((c) => c.gainNow).sort((a, b) => ORDER(a.cls) - ORDER(b.cls) || a.minRank - b.minRank || b.ready.length - a.ready.length || PALACES.indexOf(a.palace) - PALACES.indexOf(b.palace) || STARS.indexOf(a.star) - STARS.indexOf(b.star));
out.push(`### Next new cells (${ranked.length} cells could be newly covered without a new owner decision)`, '');
out.push('Order: class (READY_TO_RELEASE, SOURCE_READY_NEEDS_IMPLEMENTATION, NEEDS_EDITORIAL_REVIEW), then the research shortlist order of the best computable clause (batch, rank; the shortlist favours Phuc Duc, Thien Di, Dien Trach, No Boc first), then the number of computable clauses. This is a work-ordering aid, not a release decision. Gain is 1 only if a unit passes the full gate (fresh editorial review, regression validation) and the cell would then be newly covered. Top 40:', '');
out.push('| # | Cell | Class | Computable clauses | Best clause (J2 line) | Owner |', '|--:|---|---|--:|---|---|');
ranked.slice(0, 40).forEach((c, i) => out.push(`| ${i + 1} | ${c.palace}:${c.star} | ${CODE[c.cls]} | ${c.ready.length} | ${esc(short(c.best?.ref ?? '-', 130))} | ${esc(c.owner)} |`));
out.push('', '### D-1 and H5 impact (nothing here is counted as released or decided)', '');
out.push('"Blocked units" counts non-released clauses (10 palaces), configurations (Tai Bach) and registered units (Menh) whose blocker set includes the ruling. "Sufficient" units are blocked by that ruling and nothing else. "New source-ready cells" are uncovered cells that have at least one sufficient unit and are not already in a gain-now class (READY, SOURCE_READY, NEEDS_EDITORIAL_REVIEW): they would become source-ready, with a unit still to author and review. H5 assumes the ruling that a section-level adverse clause does not scope onto star entries (as the P2 star-specs already encode); the opposite ruling keeps those units blocked, because the section clause carries undefined 殺 and 忌 operands. `D-3/FAIL_CLOSED` blockers count as touching D-3 but are never sufficient (the same tail also has an open 空 identity).', '');
out.push('| Ruling | Blocked units (by kind) | Uncovered cells affected | Sufficient units | New source-ready cells | Sufficient cells already source-ready | New cells |', '|---|---|--:|--:|--:|--:|---|');
for (const x of IMPACT) out.push(`| ${x.label} | ${x.units} (${x.byKind}) | ${x.cells} | ${x.sufficientUnits} | ${x.newCells} | ${x.already} | ${x.newCellList.map((c) => `${c.palace}:${c.star}`).join(', ') || '-'} |`);
out.push('');
const DLABEL = { 'D-1': 'D-1/D-6 brightness', 'D-3': 'D-3 Tu Hoa', UNDEF: 'undefined-set and Kien-zone definitions', HAO: '耗/空亡 identity', H5: 'H5 J2:604 section scope', TATACH: 'Tat Ach J2:664 ruling' };
const rcOpen = ciList.filter((c) => c.rcSrc);
const GAIN = [['D-1 alone', ['D-1']], ['D-1 + undefined-set definitions', ['D-1', 'UNDEF']], ['D-1 + D-3', ['D-1', 'D-3']], ['D-1 + 耗/空亡 identity', ['D-1', 'HAO']], ['All decisions (D-1, D-3, UNDEF, HAO, H5, TATACH)', Object.keys(DLABEL)]]
  .map(([label, ds]) => { const hit = rcOpen.filter((c) => rcTypes(c.rcSrc).every((t) => ds.includes(CLEARED_BY[t]))); return { label, n: hit.length, list: hit.map((c) => `${c.palace}:${c.star}`) }; });
out.push('### Gain if adopted (remaining-cells.json; nothing here is decided or released)', '');
out.push(`Counts unreleased cells (of ${rcOpen.length} classified from remaining-cells.json) whose blockers would ALL be cleared. Blocker type -> decision: ${Object.entries(CLEARED_BY).map(([t, d]) => `${t} -> ${DLABEL[d]}`).join('; ')}. NO_ENTRY, OTHER:*, MID_ENTRY_TAIL and RECIPROCAL_CONTRADICTION are never cleared by a decision. A cleared cell still needs authoring and editorial review.`, '');
out.push('| Decision set | Cells fully cleared | Cells |', '|---|--:|---|');
for (const g of GAIN) out.push(`| ${g.label} | ${g.n} | ${g.list.join(', ') || '-'} |`);
out.push('');
out.push('## Metrics (separate; none is a completion percentage)', '');
out.push('| Metric | Value | Source and caveat |', '|---|---|---|');
out.push(`| Cells with located source | ${M.located} / ${M.cells} | ${ledgerDir}; research stage only, not approval or release. SOURCE_LIMITED: ${M.sourceLimited.map((c) => `\`${c}\``).join(', ') || 'none'} |`);
out.push(`| Artifact RELEASED units | ${M.releasedUnits} / ${M.registeredCandidates} candidates | \`v3-release.v1.json\` |`);
out.push(`| Artifact RELEASED cells | ${M.releasedCells} / ${M.cells} | distinct star x palace with at least one released unit |`);
out.push(`| Artifact WITHHELD units | ${M.withheldUnits} | in ${M.withheldCells} cells (${M.withheldOnlyCells} with nothing released) |`);
out.push(`| Runtime-served units | ${M.runtimeUnits} / ${M.releasedUnits} released | DERIVED (released, and every servedUnder decision is active at the pins: v1 decisions at \`V3_DOMAIN_AUTHORITY_BASE\`, AUTHORITY_V2-cited decisions only while \`V3_DOMAIN_AUTHORITY_V2_BASE\` is set); not executed |`);
out.push(`| Runtime-served cells | ${M.runtimeCells} / ${M.releasedCells} artifact-released cells | cells with at least one runtime-served unit (${M.partialCells.length} partial: ${M.partialCells.map((c) => `\`${c}\``).join(', ') || 'none'}) |`);
out.push(`| Artifact-released, not runtime-served | ${M.releasedUnservedUnits.length} units; ${M.releasedUnservedCells.length} cells with nothing served | ${M.releasedUnservedUnits.map((u) => `\`${u.unitId}\` ${u.runtime}`).join('; ') || 'none'}${M.releasedUnservedCells.length ? `. Cells: ${M.releasedUnservedCells.map((c) => `\`${c}\``).join(', ')}` : ''} |`);
out.push(`| Menh stars with a released reading | ${M.menhReleasedStars} / 14 | artifact |`);
out.push(`| Menh stars runtime-served | ${M.menhRuntimeStars} / 14 | derived as above |`);
out.push(`| Cells with a recorded school/source dispute | ${M.disputedCells} | ledger snapshot |`, '');
// Cross-check: the derived unserved set equals the engineering regression fixture of released-but-unserved records.
const fixtureSrc = rd('backend/test/fixtures/v3CommittedRelease.mjs');
const fixtureMatch = /export const V3_COMMITTED_UNSERVED = Object\.freeze\((\[[^\]]*\])\);/.exec(fixtureSrc);
const fixtureUnserved = fixtureMatch ? JSON.parse(fixtureMatch[1]).sort() : null;
const derivedUnserved = M.releasedUnservedUnits.map((u) => u.candidateId).sort();
out.push(fixtureUnserved && JSON.stringify(fixtureUnserved) === JSON.stringify(derivedUnserved)
  ? `> Derived runtime-served figures agree with \`backend/test/fixtures/v3CommittedRelease.mjs\` \`V3_COMMITTED_UNSERVED\` (${fixtureUnserved.length} released records not served).`
  : `> MISMATCH: the derived unserved set (${derivedUnserved.length}) differs from \`V3_COMMITTED_UNSERVED\` (${fixtureUnserved ? fixtureUnserved.length : 'unparsed'}). Treat the runtime columns as UNKNOWN until reconciled.`);
out.push('', '`runtime-served` is `yes` only for released units whose servedUnder decisions are active at the pins; it also needs an evaluable real chart and a Git-capable trusted runtime. It is not a deployment claim. Artifact RELEASED and runtime-served are reported separately: a released unit whose servedUnder cites AUTHORITY_V2 records is not served while the v2 lane is off.', '');
out.push('## Grid (artifact publication view)', '', 'R released and runtime-served (derived); r released, not runtime-served; R+W released plus a withheld sibling; W withheld only; c registered units in the snapshot, none in the artifact; SL source limited; . no unit and nothing registered.', '');
out.push(`| Palace \\ Star | ${STARS.join(' | ')} |`, `|---|${STARS.map(() => ':-:').join('|')}|`);
for (const p of PALACES) out.push(`| ${p} | ${STARS.map((s) => sym(rows.find((r) => r.palace === p && r.star === s))).join(' | ')} |`);
out.push('', '## Cell classes (168)', '');
out.push('Evidence is the best clause (J2 line and text, or the unit or configuration) with its blocker codes, then a histogram of blocker codes over the cell\'s blocked clauses. "Gain now" is 1 when a new unit or review could newly cover the cell without a new owner decision; "Gain if unblocked" is 1 for blocked cells (conditional on the named decision, not counted as coverage). "Also unlocks alone" lists a single ruling that would make at least one clause of a worse-classed cell computable.', '');
out.push('| Palace | Star | Class | Blocker / source evidence (J2 line + clause) | Owner | Next action | Gain now | Gain if unblocked | Also unlocks alone |', '|---|---|---|---|---|---|--:|--:|---|');
for (const c of ciList) out.push(`| ${c.palace} | ${c.star} | ${CODE[c.cls]} | ${esc(c.cls === 'RELEASED' ? '-' : evid(c))} | ${esc(c.owner)} | ${esc(c.next)} | ${c.gainNow} | ${c.gainIfUnblocked} | ${c.cls === 'RELEASED' || GAIN_NOW.has(c.cls) ? '-' : c.sufficient.map((f) => DEC[f][0]).join(', ') || '-'} |`);
out.push('', '## Artifact detail per cell (168)', '');
out.push('| Palace | Star | Artifact units | Artifact status | Runtime-served | Runtime-served units | Source | Registered (snapshot) | Blockers / notes | Next action |', '|---|---|---|---|---|--:|---|---|---|---|');
for (const r of rows) {
  out.push(`| ${r.palace} | ${r.star} | ${ids([...r.rel, ...r.wh])} | ${r.art} | ${r.runtime} | ${r.runtimeServed} | ${r.source}${r.disputed === 'DISPUTED' ? ' (disputed)' : ''} | ${r.registered ? esc(`${r.registered} (${r.ledgerState}; ${r.dispTxt})`) : '0'} | ${r.notes.length ? esc(r.notes.join('; ')) : '-'} | ${esc(r.next)} |`);
}
// Remaining-cell evidence: the committed research packet docs/knowledge/research/chinhtinh-remaining-cells (per-cell J2 re-read).
// Only cells the artifact does not show released are listed; a packet row for a now-released cell is counted as superseded.
const RC = 'docs/knowledge/research/chinhtinh-remaining-cells/remaining-cells.json';
let rc = null;
try { rc = js(RC); } catch { rc = null; }
if (rc) {
  const relCells = new Set(rows.filter((r) => r.art === 'RELEASED' || r.art === 'RELEASED+WITHHELD').map((r) => `${r.palace}:${r.star}`));
  const open = rc.cells.filter((c) => !relCells.has(c.cell));
  const sup = rc.cells.length - open.length;
  const missing = rows.map((r) => `${r.palace}:${r.star}`).filter((k) => !relCells.has(k) && !rc.cells.some((c) => c.cell === k));
  const byType = {};
  for (const c of open) for (const t of new Set((c.blockers || []).map((b) => b.type))) byType[t] = (byType[t] || 0) + 1;
  out.push('', `## Remaining-cell evidence (${open.length} cells not released; from \`${RC}\`)`, '');
  out.push(`Per-cell re-read of the J2 host, co-host and supporting-star lines (AI research, not a decision). ${sup} packet row(s) superseded because the artifact now shows the cell released. Unreleased cells with no packet row: ${missing.join(', ') || 'none'}.`, '');
  out.push('| Blocker type | Cells |', '|---|--:|');
  for (const [k, v] of Object.entries(byType).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))) out.push(`| ${esc(k)} | ${v} |`);
  out.push('', '| Cell | Outcome | Blockers (type, J2 line, verbatim) |', '|---|---|---|');
  for (const c of open) out.push(`| ${c.cell} | ${c.outcome}${c.pr ? ` (${c.pr})` : ''} | ${esc((c.blockers || []).map((b) => `${b.type}${b.j2Line ? ` J2:${b.j2Line}` : ''} ${b.verbatim || ''}`).join('; ') || '-')} |`);
}
out.push('', '## Caveats', '');
out.push('- UNKNOWN or derived values are labelled; nothing here is an owner decision, editorial verification or authentication of a source.');
out.push(`- The registered-units column is the ${ledgerDir} snapshot and can lag the artifact (it was built from an earlier artifact); the artifact columns are current.`);
out.push('- Decisions not adopted (D-1/D-6 brightness, D-3 Tu Hoa, D-5 S3, CO-1, EX-1, source variants) are not listed per cell because the artifacts do not name them per unit; dispositions such as READY_PENDING_DECISION mark where a decision gates a unit.');
out.push(`- ${decoded ? 'All candidate ids decoded to a known major-star cell or a known supporting star and function palace.' : 'WARNING: some candidate ids did not decode to a known star/palace.'}`);
out.push(`- Supporting-star (phu tinh) units are classified by host-star category (\`starCatalog.js\` \`getStarById(...).category\`), validated separately and kept out of the 168 major-star cells: ${SUP.released} released, ${SUP.withheld} withheld.`, '');
const text = out.join('\n');
const fixtureAgrees = !!fixtureUnserved && JSON.stringify(fixtureUnserved) === JSON.stringify(derivedUnserved);
if (process.argv.includes('--check')) {
  if (!fixtureAgrees) { console.error(`derived unserved set differs from backend/test/fixtures/v3CommittedRelease.mjs V3_COMMITTED_UNSERVED (${derivedUnserved.join(', ')})`); process.exit(1); }
  if (rd(OUT) !== text) { console.error(`${OUT} is stale; run node scripts/planning/build-chinhtinh-coverage.mjs`); process.exit(1); }
  console.log('coverage matrix up to date');
} else {
  writeFileSync(new URL(OUT, ROOT), text);
  console.log(JSON.stringify({ ...M, classes: countsByClass, supporting: SUP }, null, 1));
}
