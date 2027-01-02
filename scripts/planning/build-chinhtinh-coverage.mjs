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
// Blocker status follows the ACTIVE domain authority, not the dated packet labels: remaining-cells.json was recomputed before
// AUTHORITY_V2 was activated (#600), so each of its blockers is re-derived against the decision keys of the pinned adoption records
// (v1 adoptionPins.json, and adoptionPins.v2.json while V3_DOMAIN_AUTHORITY_V2_BASE is set), closed under `requires` (closeDecisions).
// A blocker is cleared only when every decision key it needs is active AND none of the active records' scope.leftUnresolved items
// is lexically named by its verbatim; anything unmapped stays open (fail closed). Mệnh cells use the registered M3 unit blockers
// (source-dispositions.json) through blockerGroups.unitBlockerCoverage. The cell class then names the decision keys still open.
// "No open domain decision" is the only eligibility claim: authoring, compilation, evaluator checks and editorial review remain.
// Runtime-served is DERIVED from declarations and the pin. Separately, the script executes a deterministic empirical
// evaluation across 144 unique (menhBranch 0..11, tuviBranch 0..11) layouts using defaultV3Release (warm once, prepareCast
// per chart, interpretCast per occupied major-star placement), reported in its own section before Caveats.
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { performance } from 'node:perf_hooks';
import { fileURLToPath } from 'node:url';
import { convertB3 } from '../../backend/src/calendar/b3Calendar.js';
import { getStarById } from '../../backend/src/engine/starCatalog.js';
import { normalizedChartCastOf } from '../../backend/src/routes/contextualRoutes.js';
import { defaultV3Release } from '../../backend/src/knowledge/v3Release/v3Runtime.js';
import { CONTRACTS, DK, closeDecisions } from '../../backend/src/knowledge/semantics/domainContracts/contracts.js';
import { decisionsForStatements } from '../../backend/src/knowledge/semantics/domainContracts/authority.js';
import { unitBlockerCoverage } from '../../backend/src/knowledge/semantics/domainContracts/blockerGroups.js';
import { OP_STATUSES, operationalStatusOf } from './chinhtinh-operational-status.mjs';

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
// ---- active domain authority (static derivation from the pinned records) ----
// v1 lane: records under docs/planning/adoption/ whose LF sha256 is in adoptionPins.json; v2 lane: records under
// docs/planning/adoption/v2/ pinned in adoptionPins.v2.json, counted only while V3_DOMAIN_AUTHORITY_V2_BASE is a full SHA.
// Owner adoption records give the decisions whose statements are all adopted (authority.js decisionsForStatements); AI-delegated
// records give scope.decisionKeys. Any other schema or status adds nothing. Like the runtime-served column this is a static upper
// bound: ancestry and record presence at the trusted bases are checked only by the runtime loader.
const lfSha = (text) => createHash('sha256').update(text, 'utf8').digest('hex');
const AUTH_RECORDS = [];
for (const [dir, lane, pins] of [['docs/planning/adoption/', 'V1', V1_PINS], [V2_DIR, 'V2', V2_PINS]]) {
  for (const n of readdirSync(new URL(dir, ROOT)).filter((x) => x.endsWith('.json')).sort()) {
    const text = rd(`${dir}${n}`), sha = lfSha(text);
    if (!pins.has(sha)) continue;
    const r = JSON.parse(text);
    let keys = [];
    if (r.schema === 'b3.owner-adoption/1' && r.status === 'ADOPTED' && r.decision === 'ADOPT') {
      const c = CONTRACTS.find((x) => x.decisionId === r.decisionRef?.decisionId);
      keys = c ? decisionsForStatements(c, r.statementsAdopted ?? []).map((id) => `${c.id}#${id}`) : [];
    } else if (r.schema === 'b3.ai-delegated-domain-decision/1' && r.status === 'DELEGATED_DECISION_RECORDED' && Array.isArray(r.scope?.decisionKeys)) keys = r.scope.decisionKeys;
    const on = lane === 'V1' || (typeof v2Pin === 'string' && v2Pin !== 'UNKNOWN');
    AUTH_RECORDS.push({ path: `${dir}${n}`, lane, sha, on, keys, leftUnresolved: r.scope?.leftUnresolved ?? [] });
  }
}
// A pinned AUTHORITY_V2 owner adoption (no scope.decisionKeys) scopes the decisions its adopted statements give, as derived above.
for (const r of AUTH_RECORDS) if (r.lane === 'V2' && !V2_SCOPE.has(r.sha) && r.keys.length) V2_SCOPE.set(r.sha, r.keys);
const UNMATCHED_PINS = [...V1_PINS].filter((s) => !AUTH_RECORDS.some((r) => r.lane === 'V1' && r.sha === s)).concat([...V2_PINS].filter((s) => !AUTH_RECORDS.some((r) => r.lane === 'V2' && r.sha === s)));
const ACTIVE = closeDecisions(AUTH_RECORDS.filter((r) => r.on).flatMap((r) => r.keys));
const KNOWN_KEYS = CONTRACTS.flatMap((c) => c.decisions.map((d) => `${c.id}#${d.id}`));
const INACTIVE = KNOWN_KEYS.filter((k) => !ACTIVE.has(k));

const STARS = ledger.starOrder, PALACES = ledger.palaceOrder;
const unitIdOf = (cid) => Buffer.from(cid.slice(4), 'base64url').toString('utf8');
// Normalise "M3:menh:tu_vi:09", "P2M3:pha_quan:menh:02", "P2:tu_vi:tai_bach:1" to star/palace/suffix.
function parseUnit(u) {
  const p = u.split(':');
  if (p[0] === 'M3') return { star: p[2], palace: p[1], key: p[3] };
  if (p[0] === 'P2M3') return { star: p[1], palace: p[2], key: p[3] };
  if (p[0] === 'P2') return { star: p[1], palace: p[2], key: p[3] };
  if (p[0] === 'P3' && p[1] === 'formation' && p[2] && p[3]) return { scope: 'formation', formation: p[2], key: p[3] };
  return null;
}
// servedUnder declarations -> unit id -> { decisions, lanes (of the cited decision records) }
const served = new Map();
const tracked = execFileSync('git', ['ls-files', 'docs/knowledge/research', 'docs/engineering/release-preparation'], { cwd: fileURLToPath(ROOT), encoding: 'utf8' }).split('\n');
for (const f of tracked.filter((x) => x.endsWith('candidates.authored.json') || x.endsWith('candidate.authored.json'))) {
  const walk = (o) => {
    if (o && typeof o === 'object') {
      if (o.servedUnder && (o.unitId || o.id)) {
        const id = o.unitId || o.id;
        const shas = [...(o.servedUnder.adoptionRecordSha256s ?? []), ...(o.servedUnder.adoptionRecordSha256 ? [o.servedUnder.adoptionRecordSha256] : []), ...(o.servedUnder.d2AdoptionRecordSha256 ? [o.servedUnder.d2AdoptionRecordSha256] : []), ...(o.servedUnder.d8aAdoptionRecordSha256 ? [o.servedUnder.d8aAdoptionRecordSha256] : [])];
        const next = { decisions: o.servedUnder.decisions, shas, lanes: [...new Set(shas.map(laneOf))] };
        const prev = served.get(id);
        if (!prev || (!next.lanes.includes(null) && next.lanes.length > 0)) served.set(id, next);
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
// Runtime-served state of a released unit's servedUnder declaration (supports single-lane V1/V2 and dual-lane V1 + AUTHORITY_V2).
function runtimeOf(decl) {
  if (!decl) return 'yes (derived)';
  if (decl.lanes.includes(null) || !decl.lanes.length) return 'unknown (cited record not in one pinned lane)';
  const decisions = decl.decisions ?? [];
  if (decl.lanes.includes('V1') && decisions.some((d) => decisionActive(d) === false)) return 'no (decision after pin)';
  if (decl.lanes.includes('V2')) {
    if (v2Pin === null) return 'no (AUTHORITY_V2 lane off: V3_DOMAIN_AUTHORITY_V2_BASE=null)';
    if (v2Pin === 'UNKNOWN') return 'unknown (V3_DOMAIN_AUTHORITY_V2_BASE unparsed)';
    const v2Shas = decl.shas.filter((sha) => laneOf(sha) === 'V2');
    if (!v2Shas.every((sha) => V2_SCOPE.has(sha))) return 'unknown (cited AUTHORITY_V2 record not found under docs/planning/adoption/v2/)';
    const scoped = new Set(v2Shas.flatMap((sha) => V2_SCOPE.get(sha)));
    const outside = decisions.filter((d) => !scoped.has(d) && !(decl.lanes.includes('V1') && decisionActive(d) === true));
    if (outside.length || !decisions.length) return `no (decision not in the cited AUTHORITY_V2 record scope: ${outside.join(', ') || 'none declared'})`;
    return decl.lanes.includes('V1')
      ? 'yes (derived, V1 + AUTHORITY_V2 lanes; record presence at V3_DOMAIN_AUTHORITY_V2_BASE not checked statically)'
      : 'yes (derived, AUTHORITY_V2 lane; record presence at V3_DOMAIN_AUTHORITY_V2_BASE not checked statically)';
  }
  const act = decisions.map(decisionActive);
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
const isFormation = (u) => u.scope === 'formation';
const units = allUnits.filter(isMajor);
const supportingUnits = allUnits.filter((u) => !isMajor(u) && !isFormation(u));
const formationUnits = allUnits.filter(isFormation);
// Every candidate must decode to a major-star cell, a known supporting star with a known function palace, or a P3 formation unit.
const undecoded = allUnits.filter((u) => isFormation(u) ? (!u.formation || !u.key) : (!u.star || !PALACES.includes(u.palace) || (isMajor(u) ? !STARS.includes(u.star) : !u.category || u.category === 'unknown')));
const decoded = undecoded.length === 0;
const SUP = {
  released: supportingUnits.filter((u) => u.publication === 'released').length,
  withheld: supportingUnits.filter((u) => u.publication !== 'released').length,
  stars: [...new Set(supportingUnits.map((u) => u.star))].sort(),
};
const supportingLine = `Supporting-star units, outside the 168 major-star cells: ${SUP.released} released, ${SUP.withheld} withheld (${supportingUnits.length} of ${allUnits.length} artifact candidates; hosts ${SUP.stars.map((s) => `\`${s}\``).join(', ') || 'none'}; plus ${formationUnits.length} P3 formation unit(s)). They are not counted in any cell, class or metric below.`;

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
const CLASSES = ['RELEASED', 'READY_TO_RELEASE', 'SOURCE_READY_NEEDS_IMPLEMENTATION', 'NEEDS_EDITORIAL_REVIEW', 'NO_OPEN_DOMAIN_DECISION', 'BLOCKED_D1', 'BLOCKED_D3', 'BLOCKED_H5', 'BLOCKED_OTHER_DOMAIN', 'SOURCE_LIMITED', 'NO_SOURCE', 'NOT_RESEARCHED'];
const CODE = { RELEASED: 'REL', READY_TO_RELEASE: 'RTR', SOURCE_READY_NEEDS_IMPLEMENTATION: 'SRI', NEEDS_EDITORIAL_REVIEW: 'NER', NO_OPEN_DOMAIN_DECISION: 'NOD', BLOCKED_D1: 'BD1', BLOCKED_D3: 'BD3', BLOCKED_H5: 'BH5', BLOCKED_OTHER_DOMAIN: 'BOD', SOURCE_LIMITED: 'SL', NO_SOURCE: 'NS', NOT_RESEARCHED: 'NR' };
const DEF = {
  RELEASED: 'The artifact has at least one released unit in the cell (canonical).',
  READY_TO_RELEASE: 'A withheld unit has an AI approval on its current digest and no recorded blocker; only artifact regeneration remains.',
  SOURCE_READY_NEEDS_IMPLEMENTATION: 'A clause is computable under adopted decisions (no blocker) but no unit is authored yet.',
  NEEDS_EDITORIAL_REVIEW: 'A unit exists (artifact withheld, or a registered unit with only adopted blockers) and needs a fresh AI editorial review or revision.',
  NO_OPEN_DOMAIN_DECISION: 'Every blocker the remaining-cells packet records is covered by an active decision key (static reading; Mệnh via registered M3 units). Not a source-ready, computability or eligibility claim: a unit must still be authored or revised, compiled, evaluated and pass a fresh editorial review.',
  // Key status is derived from the active authority, never hard-coded (the wording went stale when MDC-P2BR/1 was adopted, #606/#621).
  BLOCKED_D1: `Every open item is brightness: ${[DK.P2_BR, DK.P2_BR_DN].map((k) => `${k} (${ACTIVE.has(k) ? 'active' : 'not active'})`).join(', ')}, or the Thái Dương P2 grade outside Nô Bộc / Tài Bạch (no contract key). The Mệnh key ${DK.D1} is ${ACTIVE.has(DK.D1) ? 'active and is never an open item here' : 'not active'}.`,
  BLOCKED_D3: 'An open Tứ Hóa key (MDC-D3/1 other than the active L-10) and nothing else except brightness.',
  BLOCKED_H5: 'MDC-P2SETS/1#P2-J2-604 open and nothing else except brightness.',
  BLOCKED_OTHER_DOMAIN: 'Some open item has no single decision key: a leftUnresolved operand of an active record (耗忌, 兇殺, 空亡 lines, 相生 beyond 寅, 三方, J2:833 scope), SOLO-DEF outside Mệnh, a Mệnh set/identity, an editorial gate (R-PP1), an unmapped packet type, or a mix.',
  SOURCE_LIMITED: 'Source located but gives no computable condition for the cell (ledger SOURCE_LIMITED, or a SOURCE-LIMITED configuration).',
  NO_SOURCE: 'No J2 entry or clause for the star in this palace.',
  NOT_RESEARCHED: 'No research input covers the cell.',
};
const GAIN_NOW = new Set(['READY_TO_RELEASE', 'SOURCE_READY_NEEDS_IMPLEMENTATION', 'NEEDS_EDITORIAL_REVIEW']);
// NO_OPEN_DOMAIN_DECISION is reported separately and is NOT counted as gain-now: the static reading is not a verified computable clause.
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
const rcTypes = (c) => [...new Set((c.blockers || []).map((b) => b.type))];

// ---- blocker -> decision keys still open, under the ACTIVE authority ----
// Open items that no contract key covers (named after the record's scope.leftUnresolved entry, or the packet type). Fail closed.
const OPEN_ITEMS = {
  'OPEN:TD-DN-GRADE-P2': 'Thái Dương P2 grade outside Nô Bộc / Tài Bạch (P2-BR-DN covers only those two palaces; DN_GRADE_OPEN)',
  'OPEN:HAOJI-COMPOUND': '耗忌 / 家忌 compound (MDC-D3/1 leftUnresolved)',
  'OPEN:D3-HUAJI': '化吉 is not a Hóa operand (MDC-D3/1 leftUnresolved)',
  'OPEN:D3-HOA-ZONE-NO-VERB': 'Hóa operand in a clause segment that names no zone verb (加/見/會/逢/遇/臨/照/夾/拱/沖/坐/守) (MDC-D3/1 leftUnresolved "zone of a Hóa operand where the clause names no verb")',
  'OPEN:TEMPORAL': '限 / 流年 clause in a natal entry (MDC-D3/1 leftUnresolved "natal only"; temporal layer owner-deferred)',
  'OPEN:SHA-UNDEFINED': '兇 / 兇殺 / 惡殺 / 諸殺 / 耗殺 / 劫殺 / 刑殺 operand (no member set)',
  'OPEN:SHA-LEFT': 'SHA arm left open: 七殺, 地空, 地劫, 劫殺, the J2:601 殺 item, 兇殺 / 惡殺 / 諸殺 / 耗殺, or a bare 殺 not after 加/見/無/有/逢 (MDC-P2SETS/1 leftUnresolved SHA)',
  'OPEN:SET-OUTSIDE-PALACE': 'member reaching the palace only from the opposite palace or 三方 (三方 / 對 / 照 / 拱 / 沖) (MDC-P2SETS/1 leftUnresolved SISHA / SHA and KIAN)',
  'OPEN:JI-WIDER': '祿存 / 諸吉星 wider arm (MDC-P2SETS/1 leftUnresolved JI)',
  'OPEN:GUI': '貴 / 貴人 operand (MDC-P2SETS/1 leftUnresolved GUI, not adopted)',
  'OPEN:XIANGSHENG-LEFT': '相生 at every branch except 寅, two-element stars, 無製 (MDC-P2SETS/1 leftUnresolved XIANGSHENG-ZHI)',
  'OPEN:KONG-LISTED': '落空亡 J2:349, 劫殺空亡 J2:671, 陷空 J2:714, 截路空亡 / 旬空 (MDC-P2SETS/1 leftUnresolved KONG)',
  'OPEN:J2-604-LEFT': 'J2:604 conditions: 刑殺 membership, 無製化相生, day/night birth boundary (日生 / 夜生), 照 zone, antecedent of 此星 (MDC-P2SETS/1 leftUnresolved J2-604)',
  'OPEN:RECIPROCAL-SCOPE': 'scope of 加四殺空劫亦克早 at J2:833 and every conditional 加殺 clause (MDC-P2SETS/1 leftUnresolved RECIPROCAL)',
  'OPEN:D1-NOT-P2': 'MDC-D1-D6/1#D1 used outside Mệnh (MDC-D1-D6/1 leftUnresolved "DK.D1 extension to P2 palace units")',
  'OPEN:SOLO-DEF-P2': '單居 / 獨守 outside Mệnh (MDC-D8A/1#D8A-SOLO is Mệnh SCOPE-1 only)',
  'OPEN:MENH-SET-IDENTITY': 'set or identity operand in a Mệnh cell (MDC-P2SETS/1 keys reach P2 palaces only)',
  'OPEN:MAJ-NAJ-PLATE-HOLD': 'GATE-PLATE-NAJ-03 human woodblock verification hold on explicit candidates (quan_loc:thien_dong, thien_di:thien_phu, phu_the:thien_phu)',
  'OPEN:HAO-IDENTITY-AMBIGUITY': 'Hao Shi (J2:528) and dual Thien Khong vs Dia Khong school ambiguity on J2:642 unless explicitly bound',
  'OPEN:COSTAR-UNRESOLVED-TOKENS': 'J2:807 solo-stay, Triet Lo Khong Vong, scribal tokens, and birth geography (MDC-COSTAR/1 leftUnresolved)',
  'OPEN:QUANTITY-THRESHOLD': 'Zhong-Ji-Xing / Ji-Xing-Duo numeric star-count thresholds (OD-SUP-QUANTITY-01 Option A UNRESOLVED)',
  'OPEN:SUPBR-NON-J2-GRADE': 'Non-J2-table supporting star brightness and Xian-Di/Xian-Gong (MDC-SUPBR-EXT/1 leftUnresolved)',
  'OPEN:SUPCTX-S4-FORBIDDEN': 'FORBIDDEN_BRIGHTNESS_5, Xian-Gong (J2:459), Shen-Ming, birth-region, quantity thresholds, VH-1..3, Xian-Chong (J2:395)',
  'EDITORIAL:R-PP1': 'OD-PP-1 co-live contrary-clause test and a REVISIONS-n successor (editorial, not a domain decision)',
};
// RECIPROCAL_CONTRADICTION was a source shape in the dated packet; MDC-P2SETS/1#P2-RECIPROCAL (RC-B) now decides it.
const SOURCE_SHAPE_TYPES = new Set([...SOURCE_SHAPE].filter((t) => t !== 'RECIPROCAL_CONTRADICTION'));
const BRIGHTNESS = new Set([DK.P2_BR, DK.P2_BR_DN, 'OPEN:TD-DN-GRADE-P2']);
const isD3Family = (k) => k.startsWith('MDC-D3/');
const isH5Family = (k) => k === DK.P2_J2_604;
const HOA = /化[祿權科忌]|科權|權祿|科祿|祿權|忌/;
const ZONE_VERB = /[加見會逢遇臨照夾拱沖坐守]/;
// True when some clause segment of the verbatim carries a Hóa operand but no zone verb (compounds and 化吉 removed first).
const hoaWithoutVerb = (s) => s.replace(/耗忌|家忌|化吉/g, '').split(/[，,。；;：:]/).some((seg) => HOA.test(seg) && !ZONE_VERB.test(seg));
// A bare 殺 (after removing 四殺 / 七殺 / named compounds) not preceded by 加/見/無/有/逢: outside the adopted SHA-A reading.
const bareShaOutsideVerbs = (s) => [...s.replace(/四殺|七殺|生殺|兇殺|惡殺|諸殺|耗殺|劫殺|刑殺/g, '')].some((ch, i, a) => ch === '殺' && !'加見無有逢'.includes(a[i - 1] ?? ''));
// Every recorded scope.leftUnresolved item, keyed by its exact recorded text, and how a packet blocker is checked against it.
//   LEXICAL    -> test(verbatim, blocker, palace) true adds `open`: the blocker is not cleared by that record;
//   RUNTIME    -> an evaluator reason code that makes the affected CHART evaluate UNRESOLVED; it gates no clause (evidence cited);
//   NOT_CLAUSE -> binds no clause condition (display labels, an unbound profile);
//   OWN_KEYS   -> names operands that need their own keys, which blockerNeeds adds (grade words -> brightness, Hóa -> L-10).
// A recorded item with no rule here matches every blocker its record would clear (OPEN:LEFT-UNMAPPED, fail closed), and the build
// fails (problems list) while a counted record carries one. Ambiguous items are LEXICAL with a broad test, so they stay open.
const LEFT_RULES = {
  'Q-BR-01a overlay (OVERLAY_PENDING_QBR01A)': { kind: 'RUNTIME', why: 'd1Brightness.js reason OVERLAY_PENDING_QBR01A (per seat)' },
  'cross-line contest preference (BR-CONTEST cells stay CONTESTED on disagreement)': { kind: 'RUNTIME', why: 'd1Brightness.js CONTESTED cells (per seat)' },
  NO_REFERENT: { kind: 'RUNTIME', why: 'd1Brightness.js reason NO_REFERENT' },
  UNKNOWN_CELL: { kind: 'RUNTIME', why: 'd1Brightness.js reason UNKNOWN_CELL' },
  'LI_LIYI_OPEN (li vs li-yi)': { kind: 'RUNTIME', why: 'd1Brightness.js reason LI_LIYI_OPEN (LABEL_EQUIVALENCE_PENDING)' },
  'WQC registration (Q-BR-03, INF-WQC-01)': { kind: 'NOT_CLAUSE', why: 'no current claim binds the WQC profile (docs/engineering/BRIGHTNESS_ADJUDICATION.md option 03-B)' },
  'DK.D1 extension to P2 palace units': { kind: 'LEXICAL', open: 'OPEN:D1-NOT-P2', test: (s, b, palace) => palace !== 'menh' },
  'D6 display labels (S3)': { kind: 'NOT_CLAUSE', why: 'display labels only' },
  // S3 gates the clause, not the chart: d8Conventions.js refuses a Hóa unit (TU_HOA_HUA_AGREE_NOT_ADOPTED; CONVENTION_NOT_ADOPTED while
  // MDC-D8/1#D8-L-AGREE/2 is inactive). Any Hóa token therefore keeps the inactive key MDC-D3/1#D3-HUA-AGREE open (broad test).
  'S3 / D3-HUA-AGREE (not selected)': { kind: 'LEXICAL', open: DK.D3_HUA_AGREE, test: (s) => /化[祿權科忌]|[祿權科忌]|化/.test(s) },
  'disputed cells 庚 Khoa, 庚 Kỵ, 辛 Quyền, 壬 Khoa where they decide the result': { kind: 'RUNTIME', why: 'per chart stem: the profile merge raises TU_HOA_PROFILE_DEPENDENT (interpretationV3/domainContractBatch.js:219, :345)' },
  '化吉 (not a Hóa operand; J2:147, 183, 308, 638)': { kind: 'LEXICAL', open: 'OPEN:D3-HUAJI', test: (s) => /化吉/.test(s) },
  '限 (decadal / annual) Hóa; natal only': { kind: 'LEXICAL', open: 'OPEN:TEMPORAL', test: (s) => /限|流年/.test(s) },
  'zone of a Hóa operand where the clause names no verb': { kind: 'LEXICAL', open: 'OPEN:D3-HOA-ZONE-NO-VERB', test: (s) => hoaWithoutVerb(s) },
  '耗忌 and 家忌 compounds (also need the 耗 identity)': { kind: 'LEXICAL', open: 'OPEN:HAOJI-COMPOUND', test: (s) => /耗忌|家忌/.test(s) },
  'unknown stem, non-COMPUTED calendar, profile hash mismatch, unassigned cells': { kind: 'RUNTIME', why: 'chart / profile conditions (d3TuHoa.js profilePinsProblem, unassignedCellGuard)' },
  'GUI (貴): not adopted (GUI-B, deferred)': { kind: 'LEXICAL', open: 'OPEN:GUI', test: (s) => /貴人|貴星|[遇加見會逢]貴/.test(s) },
  'JI wider arm: 祿存 and main stars named in a 諸吉星 list': { kind: 'LEXICAL', open: 'OPEN:JI-WIDER', test: (s) => /諸吉|祿存/.test(s) },
  'SISHA / SHA: members reaching the palace only from the opposite palace or 三方': { kind: 'LEXICAL', open: 'OPEN:SET-OUTSIDE-PALACE', test: (s) => /三方|對|照|拱|沖/.test(s) },
  'SHA: 七殺, 地空, 地劫, 劫殺 arm; J2:601 殺 item; 兇殺, 惡殺, 諸殺, 耗殺': { kind: 'LEXICAL', open: 'OPEN:SHA-LEFT', test: (s, b) => /七殺|地空|地劫|劫殺|兇殺|惡殺|諸殺|耗殺/.test(s) || b.j2Line === 601 || bareShaOutsideVerbs(s) },
  'XIANGSHENG-ZHI: 相生 at every branch except 寅; two-element stars; 無製': { kind: 'LEXICAL', open: 'OPEN:XIANGSHENG-LEFT', test: (s) => /相生|無製/.test(s) },
  'KONG: J2:349 落空亡, J2:671 劫殺空亡, J2:714 陷空; 截路空亡 and 旬空 (refused markers)': { kind: 'LEXICAL', open: 'OPEN:KONG-LISTED', test: (s, b) => /空亡|陷空|截路|旬空/.test(s) || [349, 671, 714].includes(b.j2Line) },
  'KIAN: an adverse listed star only in the opposite palace or 三方 (disclosed or UNRESOLVED, never dropped)': { kind: 'LEXICAL', open: 'OPEN:SET-OUTSIDE-PALACE', test: (s) => /三方|對|照|拱|沖/.test(s) },
  'J2-604: 刑殺 membership, 無製化相生, day/night birth boundary, 照 zone and the antecedent of 此星': { kind: 'LEXICAL', open: 'OPEN:J2-604-LEFT', test: (s, b) => /刑殺|無製|化相生|日生|夜生|照|此星/.test(s) || b.j2Line === 604 },
  'RECIPROCAL: the scope of 加四殺空劫亦克早 at J2:833 and every conditional 加殺 clause': { kind: 'LEXICAL', open: 'OPEN:RECIPROCAL-SCOPE', test: (s) => /加四殺空劫亦克早|加殺/.test(s) },
  'Tứ Hóa operands (MDC-D3/1#L-10) and brightness (MDC-D1-D6/1#D1) are outside this contract': { kind: 'OWN_KEYS', why: 'Hóa operands add MDC-D3/1#L-10 and grade words add the brightness key in blockerNeeds' },
  // ---- Scope-004 and Scope-005 AUTHORITY_V2 records ----
  'OD-CT13-03 and OD-CT13-05 (held on GATE-PLATE-NAJ-03 human plate review of v2_f0005/0006, v2_f0012, v2_f0015, v2_f0019, W1 R09-R10)': { kind: 'NOT_CLAUSE', why: 'separate deferred decisions OD-CT13-03 / OD-CT13-05 held on GATE-PLATE-NAJ-03 human plate review' },
  'Corrupt Fu-Tong-Tong token on J2:585, non-Ty/Ngo birth hours, tu_tuc J2:604 outside-palace Zhao scope, and unlisted-malefic Xiong-Sha abstention cases': { kind: 'LEXICAL', open: 'OPEN:J2-604-LEFT', test: (s, b) => /兇殺|惡殺|諸殺|照|太陽/.test(s) || [585, 604].includes(b.j2Line) },
  'Secondary blockers on 5 P2M3:pha_quan:menh successors (H-P2-1 body_palace, DSP-61/64, R-P1-2, D-1/D-3/Sha), P2:{that_sat,thai_am,tu_vi}:quan_loc:1 hard-blocks, and b3-release-policy/3 editorial reviews': { kind: 'OWN_KEYS', why: 'separate M3/P2 hard-blocks (D-1/D-3/Sha, H-P2-1, DSP-61/64, R-P1-2) and b3-release-policy/3 editorial review gates' },
  'D2P-3 conflict variant groups in catalogV2.js (combo_05 FD-V05A/B 0/518,400 Sửu/Tý/Hợi impossibility vs W1 PS-A-03; combo_38 FD-V38A 0/518,400 Sửu/Tý/Hợi impossibility vs FD-V38B PS-A-29; combo_48 FD-V48A/B double 0/518,400 literal flank impossibility across Thiên Tướng and Quốc Ấn vs W1 PS-A-35; combo_12 FD-V12B conjunctive Sửu-only bug vs FD-V12A and PS-A-10 Alt B; combo_55 FD-V55B redundant Ngọ brightness gate vs FD-V55A; combo_07, combo_11, combo_26, combo_34 source/contract tie-breaks; and W1 dingpin-07 0/518,400 Sexagenary parity impossibility)': { kind: 'NOT_CLAUSE', why: 'P3 formation catalogV2.js variant groups; binds no P2 star-palace clause' },
  'D2P-5 unapproved zone conventions (CONV-HOI-HOP-ZONE, CONV-HOP-CHIEU-ZONE, CONV-CHIEU-ZONE)': { kind: 'NOT_CLAUSE', why: 'P3 formation zone conventions; P2 zones use MDC-P2SETS/1' },
  'D2P-6 qualifier effects (Q-19.5 DIMINISHES, exemption list 19.2.9/19.2.16/19.2.22, and 19.5 bần tiện mitigation stay NOT_AUTHORIZED)': { kind: 'NOT_CLAUSE', why: 'P3 formation qualifier effects; binds no P2 star-palace clause' },
  'D2P-7 undefined source sets (Sát tinh, Bại tinh, Tứ Sát, Tam Không, nhiều sao sáng sủa tốt đẹp, nhiều sao xấu xa ác độc stay UNRESOLVED)': { kind: 'NOT_CLAUSE', why: 'P3 formation undefined sets; P2 sets use MDC-P2SETS/1' },
  'D2P-8 formation operand contracts (brightness MDC-P2BR/1 not adopted for formations; Tứ Hóa, Tuần/Triệt marker scope SP-01, birth stem, and remaining AST extensions EXT-02..EXT-10 stay blocked)': { kind: 'OWN_KEYS', why: 'P3 formation operand contracts; P2/M3 brightness and Tứ Hóa operands require their own keys' },
  'D2P-11 runtime formula changes in formulaV1.mjs and combinations.json (loc_ma_tan_bien_xung and combo_54 re-review stay separate)': { kind: 'NOT_CLAUSE', why: 'P3 formation runtime formula changes; binds no P2 star-palace clause' },
  'FD-02 (Mệnh Vô Chính Diệu) interpretation unit eligibility remains gated on D-5 (DEPENDS_ON_D5 per D4-R7); FD-P3-28 (Phiếm Thủy Đào Hoa, candidate P3C-28-02, definitionDigestV1 3bfde274f0571f11f7dacf17f8fa0729f87b1abdcbd990ecdde49b3067a4e8cd) still requires independent default-tier editorial review on carbon-high-editorial and release governance V2 before any public serving': { kind: 'OWN_KEYS', why: 'gated on MDC-D5/1 and b3-release-policy/3 editorial review; binds no P2 star-palace clause' },
  'Siblings FD-V07B, FD-V12B, FD-V55B and impossible/blocked groups combo_05, combo_11, combo_26, combo_34, combo_38, combo_48, dingpin-07': { kind: 'NOT_CLAUSE', why: 'P3 formation siblings and impossible groups in catalogV2.js' },
  'All 12 capture_bound definitions (FD-C*) and every formulaComparison CONFLICT record (D2-R2)': { kind: 'NOT_CLAUSE', why: 'P3 formation capture_bound and D2-R2 conflict records' },
  'D2P-5 unapproved zone conventions, D2P-6..D2P-8, D2P-11, Tier-2 pureGeometrySpecs7, and independent b3-release-policy/3 carbon-high-editorial approval for P3C-07/12/55 candidates': { kind: 'NOT_CLAUSE', why: 'P3 formation scope and editorial review gates; binds no P2 star-palace clause' },
  '4 B3 disputed Tu Hoa slots (Canh Khoa/Ky, Tan Quyen, Nham Khoa), 2 extended splits (Mau Khoa, Quy Khoa), 9/9 unattested folk swaps, and 19/40 Kham Thien Class-D slots': { kind: 'RUNTIME', why: 'per-chart stem disputed cells raise TU_HOA_PROFILE_DEPENDENT / UNRESOLVED in d3TuHoa.js and sharedTuHoaPhiTinhRuntime.js' },
  'Non-natal Tu Hoa layers (TH-1 annual, TH-2 Dai Van), Phi Tinh semantic claims, Lai Nhan semantic claims, and multi-plate Song Ky / TRUNG_DIEP': { kind: 'LEXICAL', open: 'OPEN:TEMPORAL', test: (s) => /限|流年|大運|太歲|飛星|來因/.test(s) },
  'DV-1 vs DV-4 human collation (HW-06, HW3-B-03), 11 CAT3E Dau Quan (132/144 diverge), NGUYET_HAN, E-4b year boundary, and b3-release-policy/3 review of the 4 fenced J2:520-552 general essays': { kind: 'NOT_CLAUSE', why: 'temporal collation, Dau Quan, Nguyet Han, and fenced J2:520-552 general essays; binds no P2 star-palace clause' },
  'Downstream public synthesis contract D4-TRACEABLE-SUMMARY/v1 (kept strictly separate pending D4-R7 per-claim digest-bound review, traceStatus COMPLETE gate, and 256 KiB public cap)': { kind: 'NOT_CLAUSE', why: 'D4 synthesis contract boundary; binds no P2 star-palace clause' },
  '5/18 abstaining entailment axis rules (R-AX03-02, R-AX03-03, R-AX06-01, R-AX07-02, R-AX07-03) and open partial holds on 8/18 axis rules': { kind: 'NOT_CLAUSE', why: 'D4 entailment axis rules; binds no P2 star-palace clause' },
  'D4-B non-precedence presentation and D4-C cross-section synthesis weighting': { kind: 'NOT_CLAUSE', why: 'D4 presentation/synthesis weighting; binds no P2 star-palace clause' },
  'Any synthesis prose or public synthesis publication (remains WITHHELD under D4-R7)': { kind: 'NOT_CLAUSE', why: 'D4 synthesis prose remains WITHHELD; binds no P2 star-palace clause' },
  'Claim entailment successor contract and per-claim digest-bound editorial review (D4-R7)': { kind: 'NOT_CLAUSE', why: 'D4 entailment/editorial review gate; binds no P2 star-palace clause' },
  'D4-B as a combination or precedence rule (admitted as presentationOrder metadata only)': { kind: 'NOT_CLAUSE', why: 'D4 presentation metadata only; binds no P2 star-palace clause' },
  'D4-C cross-section synthesis formulas, polarity netting, numeric scoring, and natal-vs-hạn precedence': { kind: 'NOT_CLAUSE', why: 'D4 cross-section synthesis formulas; binds no P2 star-palace clause' },
  'D5-S1b (J2:605-631 child-count prose applied to borrowed stars), D5-S2 (menh), D5-S3 (other 10 palaces), and FD-02 P3 prose (D4-R7)': { kind: 'NOT_CLAUSE', why: 'Vô Chính Diệu (D5) scope outside D5-1A; binds no star-occupied P2 clause' },
  'All 5,090 Tuan/Triet tu_tuc marker states (D5_MARKER_READING_OPEN / SP-01)': { kind: 'RUNTIME', why: 'd5VoChinhDieu.js evaluates Tuần/Triệt marker states as UNRESOLVED (D5_MARKER_READING_OPEN) per chart' },
  'GATE-PLATE-NAJ-03 human paleographic collation of v2_f0007.jpg (W3-W1-F06 vs W23-C01-J4-04 conflict; expertVerified false, sourceAuthentication UNRESOLVED)': { kind: 'NOT_CLAUSE', why: 'human paleographic collation / provenance status on v2_f0007.jpg; binds no clause condition' },
  'DV-1..DV-5 (Đại Vận profiles): NAJ W1 v1_f0080 R c8-10 box prints only adjacent-palace anchor (Phụ Mẫu / Huynh Đệ) without direction or startAge, whereas 9 worked W1 卷之六 Ming charts (v2_f0064 L - v2_f0068 L, 孔仲尼..蘇丞相) actively apply startAge = Cục (3, 4, 5) + DV-1 adjacent palace (6/9 diagrams + prose, 2/9 prose with diagram shifts, 1/9 age-64 boundary) and run 長生 by 陽男陰女順 / 陰男陽女逆 contradicting v1_f0078 L c6 〔男命順 / 女命逆〕 (HW-06, HW3-C-01, HW3-C-03, HW3-C-06, HW3-B-03 pending human sign-off); DV-1 adjacent vs DV-4 Mệnh-start (10-year shift) kept parallel as DV-5': { kind: 'NOT_CLAUSE', why: 'decadal Đại Vận profiles; D7-LN1 binds no natal P2 star-palace clause' },
  'TV-1..TV-3 (Tiểu Vận profiles) and childhood handover (安童限訣 v1_f0080 L c4-6, U-12)': { kind: 'NOT_CLAUSE', why: 'Tiểu Vận / childhood handover profiles; binds no natal P2 star-palace clause' },
  'LN-2 (T1 §10.3 lưu niên tiểu hạn conflation, rejected), LN-3 (Lưu Niên Mệnh 12-palace functional rotation, TSV-03 unsourced), and LN-4 (Trung Châu 3-plate Thiên/Địa/Nhân & Lưu Niên variant, TSV-02 secondary-only blocked); LUU_NIEN generic palace remains BLOCKED (LUU_THAI_TUE_POINTER_IS_NOT_GENERIC_LUU_NIEN)': { kind: 'LEXICAL', open: 'OPEN:TEMPORAL', test: (s) => /流年|小限|大限|太歲/.test(s) },
  'P7-T01 canonical temporal clause contract and execution: OD-P7-T01-SCOPE-01/v1 confirms scope only (QUANSHU_MING_QING / P7-C-TAISUI / quanshu-ming-qing-year-branch-palace-v1 / LUU_THAI_TUE, MIXED / EMPHASIS_ONLY at Thái Tuế == Natal Mệnh); canonical contract adoption, E-4b Tết vs Lập Xuân year boundary (~2% civil days), E-3b, E-6 / D-T01-4, and P7-T05 (Annual Thiên Mã) remain unapproved and WITHHELD': { kind: 'LEXICAL', open: 'OPEN:TEMPORAL', test: (s) => /太歲|流年|小限|大限/.test(s) },
  'Calendar and leap-month boundary sensitivity: leapDay15 (B3 lunarDay >= 15 vs external split lunarDay > 15 diverges on 72/72 day-15 leap rows across 1960 6L-15, 1984 10L-15, 1990 5L-15; classicalMajor.js refuses natal leap days 1-14; LEAP_MONTH_FORTUNE A9-04/A9-05 BLOCKED) and 1984 UTC+7 vs UTC+8 divergence (69 civil days / 1,210 chart diffs across 1984-05-30..1984-06-28 and 1984-11-23..1984-12-31, with UTC+8 1984-10L UNRESOLVED)': { kind: 'RUNTIME', why: 'per-chart calendar and leap-month boundary sensitivity in b3Calendar.js / classicalMajor.js / temporalStructure.js' },
  'TH-1 (ANNUAL_TU_HOA BLOCKED; W1 v1_f0076 L c7 heading ○安祿權科忌四星變化訣〔論生年干挨次而化〕 and audited W1 temporal passages treat Tứ Hóa strictly as birth-year stem stars encountered by moving pointers), TH-2 (DAI_VAN_TU_HOA_MODERN_IZTRO NOT_ADOPTED), and D-3 non-natal gate (MDC-D3/1#L-10 is strictly NATAL-only; createD3Hook fails closed with TU_HOA_DECADAL_OUT_OF_SCOPE)': { kind: 'LEXICAL', open: 'OPEN:TEMPORAL', test: (s) => /限|流年|大運/.test(s) },
  'D-3 disputed stems Canh (W1 v1_f0076 L c10 庚日武同相為首 + 卷之六 孔仲尼/孟軻 charts GYWTX vs W1 w1_juan5b_J.txt:177-181 戌-list 天同庚 & WS2/T1/iztro GYWYT, plus secondary Trung Châu GYWFT/GYWTY; HW-01 / HW31-B-03 pending), Tân (W1 v1_f0076 L c10 辛巨陽曲昌至臨 + 卷之六 顏亞聖/蘇丞相 charts Thái Dương Quyền vs T1 t1-tan-bien-8-23 Thiên Lương Quyền; HW-09 pending), and Nhâm (W1 v1_f0076 L c10 壬梁紫府武宿是 + 卷之六 子羔 chart & WS2 Thiên Phủ Khoa vs T1/iztro/runtime Tả Phù Khoa)': { kind: 'RUNTIME', why: 'per-chart stem disputed Tứ Hóa cells raise TU_HOA_PROFILE_DEPENDENT in domainContractBatch.js' },
  'Bắc Phái Phi Tinh / Tự Hóa (Hướng Tâm 1-7 vs Ly Tâm) / Lai Nhân Cung (unique in Dần(3)..Hợi(12), colliding on Tân [2,4] and Nhâm [1,3] under naive 12-branch scan) and normalizeChart() palace stem representation gaps (missing integer palace.canIndex 0..9 and un-abbreviated palace.stemName) remain OUT_OF_P0_SCOPE and INERT': { kind: 'NOT_CLAUSE', why: 'Phi Tinh / Tự Hóa / Lai Nhân mechanisms remain OUT_OF_P0_SCOPE and INERT; binds no J2 clause' },
  'Annual stars (ANNUAL_THIEN_MA_T1 PROPOSED, ANNUAL_THIEN_DUC_NGUYET_DUC NOT_ADOPTED pending direction ruling, LUU_TINH_LOC_KINH_DA and LUU_TINH_TANG_MON_GROUP BLOCKED), NGUYET_HAN BLOCKED, and all period prose / dated-event claims (DATED_EVENT_CLAIM_REFUSED)': { kind: 'LEXICAL', open: 'OPEN:TEMPORAL', test: (s) => /流年|月限|限/.test(s) },
  '11 CAT3E Dau Quan non-Menh cells and 29 TEMPORAL_D7_GATED supporting cells remain INERT': { kind: 'NOT_CLAUSE', why: 'Dau Quan and supporting temporal cells outside natal Chính Tinh P2 scope' },
  'GATE-PLATE-NAJ-03 human woodblock verification for explicit candidates on quan_loc:thien_dong, thien_di:thien_phu, and phu_the:thien_phu': { kind: 'LEXICAL', open: 'OPEN:MAJ-NAJ-PLATE-HOLD', test: (s, b, palace) => ['quan_loc', 'thien_di', 'phu_the'].includes(palace) },
  'WS1 / J1 Vol. 1 Lop van dap leads (strictly excluded from clean-room Major derived basis)': { kind: 'NOT_CLAUSE', why: 'input exclusion boundary for clean-room Major derived basis' },
  'Dedicated J1-stripped structural basis extraction, candidate authoring, and independent b3-release-policy/3 carbon-high-editorial review for each derived Major unit': { kind: 'NOT_CLAUSE', why: 'authoring and editorial review workflow gate for derived Major units' },
  '7 wholly impossible Hao cells (dai_hao:no_boc, dai_hao:phu_mau, dai_hao:quan_loc, dai_hao:tat_ach, tieu_hao:no_boc, tieu_hao:phu_mau, tieu_hao:tat_ach) locked at 0 explicit units': { kind: 'NOT_CLAUSE', why: 'wholly impossible supporting-star Hao cells; outside Chính Tinh cells' },
  '2 separable tu_tuc Hao cells (dai_hao:tu_tuc, tieu_hao:tu_tuc) held behind non-delegable OD-RIGHTS-WIKISOURCE-02, undefined E-Xing (OD-SUP-EXING-EX-01), and MDC-D3/1': { kind: 'OWN_KEYS', why: 'separable supporting-star Hao cells in tu_tuc; MDC-D3/1 carries its own key' },
  'HAO-B alternative school ring (tue_pha / Pha Quan Hoa Hao) disclosed on served units and never silently substituted': { kind: 'RUNTIME', why: 'school disclosure rule on served Hao units' },
  'Hao Shi (J2:528) and dual Thien Khong vs Dia Khong school ambiguity on J2:642 unless explicitly bound': { kind: 'LEXICAL', open: 'OPEN:HAO-IDENTITY-AMBIGUITY', test: (s, b) => /耗使|天空|地空/.test(s) || [528, 642].includes(b.j2Line) },
  'S2 (GATE-EDITION-VARIANT-04: 6 R1C female polarity inversions and Fawei San-Gong / Zi-Gong homographs kept UNRESOLVED under Option A)': { kind: 'RUNTIME', why: 'unresolved edition polarity inversions and homographs stay UNRESOLVED when evaluated' },
  'NAJ W1 woodblock plate collation (GATE-PLATE-NAJ-03) on Ming female-chart limbs': { kind: 'NOT_CLAUSE', why: 'human woodblock plate collation gate on Ming female-chart limbs' },
  'S7 (OD-SUP-J3-COMPOUND-PALACE-01: 0-chart Tai-Phuc couplet kept UNRESOLVED under Option A)': { kind: 'NOT_CLAUSE', why: '0-chart J3 Tai-Phuc couplet; binds no J2 Chính Tinh clause' },
  'J2:807 solo-stay, Triet Lo Khong Vong, Mei-Tuo / Luo-Tuo / Pha-Sat / Hao-Shi scribal tokens, and Dong-Nam/Tay-Bac birth geography': { kind: 'LEXICAL', open: 'OPEN:COSTAR-UNRESOLVED-TOKENS', test: (s, b) => /截路|空亡|眉陀|落陀|破殺|耗使|東南|西北/.test(s) || b.j2Line === 807 },
  'Tan Bien (OD-SRC-TB-01) Q1a/Q2 witnesses and Wikisource (OD-RIGHTS-WIKISOURCE-02) Q1b Menh-Than clauses remain held': { kind: 'NOT_CLAUSE', why: 'held Tan Bien and Wikisource supporting-star witness clauses' },
  '22 mathematically unreachable thien_thuong/thien_su cells permanently excluded': { kind: 'NOT_CLAUSE', why: 'unreachable supporting-star thien_thuong/thien_su cells' },
  'Barred Tan Bien 171, Wikisource, NAJ plates, QUARANTINED, and Wanli 1607 texts strictly excluded from Level C inputs': { kind: 'NOT_CLAUSE', why: 'source exclusion boundary for clean-room Level C supporting derivation' },
  'Canonical explicit_rule precedence suppresses derived_rule whenever any explicit_rule is authorized for (starId, palaceId)': { kind: 'NOT_CLAUSE', why: 'serving precedence rule between explicit_rule and derived_rule' },
  'S2 (OD-SUP-QUANTITY-01: Zhong-Ji-Xing / Ji-Xing-Duo numeric star-count thresholds kept UNRESOLVED under Option A)': { kind: 'LEXICAL', open: 'OPEN:QUANTITY-THRESHOLD', test: (s) => /眾吉|吉星多|諸吉/.test(s) },
  'Qing WQC/WS3 vs Ming NAJ W1V Linh Tinh 7-branch brightness inversion': { kind: 'RUNTIME', why: 'disputed Linh Tinh supporting-star brightness branches stay UNRESOLVED' },
  'Non-J2-table supporting star brightness (hoa_tinh, linh_tinh, ta_phu, huu_bat, van_xuong), loc_ton:menh Xian-Di, and kinh_duong:menh Xian-Gong remain UNRESOLVED': { kind: 'LEXICAL', open: 'OPEN:SUPBR-NON-J2-GRADE', test: (s) => GRADE.test(s) || /陷地|陷宮/.test(s) },
  'Non-Yin Xiang-Sheng branches (J2:571 loc_ton:huynh_de:1), Wu-Ke base separation, and Triet Lo Khong Vong (J2:594)': { kind: 'LEXICAL', open: 'OPEN:XIANGSHENG-LEFT', test: (s, b) => /相生|無克|截路/.test(s) || [571, 594].includes(b.j2Line) },
  'FORBIDDEN_BRIGHTNESS_5 non-J2 supporting brightness tables, Xian-Gong (J2:459), Shen-Ming (OD-SUP-THAN-01#Q1b), birth-region, quantity thresholds, VH-1..3, and Xian-Chong (J2:395)': { kind: 'LEXICAL', open: 'OPEN:SUPCTX-S4-FORBIDDEN', test: (s, b) => /陷宮|陷沖|身命|生處|眾吉/.test(s) || [395, 459].includes(b.j2Line) },
  'Independent b3-release-policy/3 carbon-high-editorial approval and exact non-overlap with released P2:dia_kiep:menh:2 for every future pre-J2:553 Menh unit': { kind: 'NOT_CLAUSE', why: 'editorial review and pre-J2:553 Menh non-overlap gate' },
  'Human print-edition verification of Vuong Dinh Chi and Luc Ban Trieu Trung Chau editions (DR-T20 / TSV-02; explicitTrungChauPrintVerified remains false)': { kind: 'NOT_CLAUSE', why: 'human print-edition verification status for 60 Tinh Hệ' },
  'Quarantined SB_ZZ software data, 0/12 geometrically impossible axis verses (SYS_22, SYS_49, C:29, C:110, D:27, and explicit SYS_05/SYS_60 audits), and unvarianted secondary palaces phu_mau/no_boc/huynh_de (0/60)': { kind: 'NOT_CLAUSE', why: '60 Tinh Hệ system exclusions; binds no single-star P2 clause' },
  'Machine-verified Regime D-A (systemId, lineSpan) manifest authoring and independent b3-release-policy/3 carbon-high-editorial reviews for any Regime D-A or D-B unit': { kind: 'NOT_CLAUSE', why: '60 Tinh Hệ manifest authoring and editorial review gate' },
  // ---- Scope-006 AUTHORITY_V2 records (PR #1150) ----
  'sourceAuthentication and rights stay UNRESOLVED; expertVerified stays false': { kind: 'NOT_CLAUSE', why: 'non-delegable provenance/rights status; binds no P2 star-palace clause' },
  'D4 static templates remain gated on independent b3-release-policy/3 AI review before public serving in P6E-T007': { kind: 'NOT_CLAUSE', why: 'D4 public serving editorial gate in P6E-T007; binds no P2 star-palace clause' },
  'D5-S2 universal VCD borrowing, borrowedStarsMutateOccupancy, and brightnessAtEmptyBranch remain BLOCKED/WITHHELD': { kind: 'NOT_CLAUSE', why: 'D5 VCD borrowing remains blocked/withheld; binds no star-occupied P2 clause' },
  'Public structural route mounting and parity fixes across readingLayers.js remain gated in P6E-T007': { kind: 'NOT_CLAUSE', why: 'public structural route mounting/parity work in P6E-T007; binds no P2 star-palace clause' },
  '3 temporal parity gaps (viewConv leapDay15, e4bTetVsLapXuan, 1984 UTC+7/UTC+8) must be aligned in P6E-T007': { kind: 'NOT_CLAUSE', why: 'temporal parity alignment tracked in P6E-T007; binds no natal P2 star-palace clause' },
  'A-44 temporal prose remains inert pending MDC-D7/2; sourceAuthentication and rights stay UNRESOLVED': { kind: 'NOT_CLAUSE', why: 'A-44 temporal prose remains inert pending MDC-D7/2; binds no natal P2 star-palace clause' },
  'scope006FormationReadiness.js FORMATION_READINESS_ROSTER 5-ID mismatch must be reconciled before Gate-2 wiring': { kind: 'NOT_CLAUSE', why: 'P3 formation readiness roster reconciliation prerequisite; binds no P2 star-palace clause' },
  'dinggui-08 CW-62 AST and pin prerequisite remains gated prior to activation': { kind: 'NOT_CLAUSE', why: 'P3 formation dinggui-08 AST/pin prerequisite; binds no P2 star-palace clause' },
  'combo_25 remains CONTESTED/UNRESOLVED keeping ceiling at most 38 formations': { kind: 'NOT_CLAUSE', why: 'P3 formation combo_25 remains CONTESTED/UNRESOLVED; binds no P2 star-palace clause' },
  '39 overlapping :1 cards require concise clean-room re-authoring and fresh b3-release-policy/3 reviews in P6C-T007B': { kind: 'NOT_CLAUSE', why: 'Level-C supporting-star complement re-authoring and review gate in P6C-T007B; binds no P2 Chính Tinh clause' },
  '9 consumers including ChartPrintSummary.jsx, ChartReadings.jsx, and supportingExp4Prepared.js must update atomically in P6C-T007B': { kind: 'NOT_CLAUSE', why: 'Level-C consumer migration gate in P6C-T007B; binds no P2 Chính Tinh clause' },
  // ---- Scope-007 AUTHORITY_V2 records (W11-4A) ----
  'DEAD_MAJOR_UNIT_ALLOWLIST stays size 2 because M3:menh:that_sat:02 remains CONTESTED under Rule E against M3:menh:that_sat:03a': { kind: 'NOT_CLAUSE', why: 'Mệnh Rule-E contest boundary note; binds no P2 star-palace clause' },
  'BR-CONTEST 8 cells, OVERLAY_PENDING_QBR01A 15 seats, 10 open Q3 hours, and LI_LIYI 13 cells remain fail-closed': { kind: 'NOT_CLAUSE', why: 'brightness open-boundary summary note; existing D-1/P2-BR rules handle cells fail-closed' },
  'Historical W3-DISP-22-DINGGUI_08 and candidates/loc-ma-boi-an/* remain byte-identical; any future V2 candidate requires fresh b3-release-policy/3 editorial review': { kind: 'NOT_CLAUSE', why: 'P3 formation immutability and editorial review gate; binds no P2 Chính Tinh clause' },
  // ---- Scope-008 AUTHORITY_V2 records (P10B-04) ----
  'All 35 NM-S1-B unlisted co-host units remain UNRESOLVED; Menh solo openings remain isolated under MDC-D8A/1#D8A-SOLO': { kind: 'RUNTIME', why: 'unlisted co-host arms evaluate UNRESOLVED and Menh solo stays isolated under AUTHORITY_V1' },
  'B3-ADJ-v1-016 opposite-palace malefics remain fail-closed (REJECT) across Regimes A and B': { kind: 'RUNTIME', why: 'opposite-palace malefic conventions stay fail-closed' },
  'Competing-count ENTRY_LEVEL unit P2:cu_mon:tu_tuc:2 (J2:617) remains excluded and fail-closed; P2:cu_mon:tu_tuc:1 remains WITHHELD': { kind: 'RUNTIME', why: 'P2:cu_mon:tu_tuc:2 ENTRY_LEVEL dual-alternative stays fail-closed; :1 remains withheld' },
  'Unknown/unapproved tail operands (D-04 Thien Khong, RU.UNDEFINED_SET, unapproved brightness, disputed Tu Hoa) and M3 Menh P2M3:vu_khuc:menh:04a remain untouched': { kind: 'RUNTIME', why: 'unknown/unapproved tail operands and Menh EX-1 remain governed by existing rules' },
  'Zero in-place runtime waiver on the 162 frozen single-star released CO-1 units; future CO1-NONNET units require clean-slate ordinal :N, atomic retirement of superseded frozen bases, and fresh b3-release-policy/3 editorial review': { kind: 'NOT_CLAUSE', why: 'CO1-NONNET release governance and anti-peer-shift discipline; binds no new P2 clause until authored' },
  'Q-BR-01a, DN_BOUNDARY_OPEN, and MDC-SUPBR-EXT/1#OD-SUPBR-EXT-01 (reject /2) remain DEFERRED/fail-closed; huynh_de UNCOMPUTABLE sibling-count reconciliation stays UNRESOLVED': { kind: 'RUNTIME', why: 'deferred Scope-008 groups remain fail-closed under existing runtime rules' },
  // ---- Scope-009 AUTHORITY_V2 records (P13B-07, PR #1200) ----
  'phase5d1-ws4-j1-contracts/j1-contract-proposal.v1.json (MDC-CT13-06-J1/1) stays byte-identical and INERT; 0 authority for major stars or locally absent J1 問天梁 (that_sat:dien_trach, tham_lang:tat_ach, thien_luong:tat_ach)': { kind: 'NOT_CLAUSE', why: 'supporting-star J1 Q&A/Fawei contract boundary; 0 authority for major stars or absent J1 問天梁' },
  '羊陀守疾厄 (dist=2), 紫府祿權, 紫府吉星同垣, qa-assistants:8-11 joint 歌曰, 左右會於紫府, 紅鸞差逢貪宿, 玄媼三宮, 刑殺守子宮, OD-SUPBR-EXT-01, OD-SUP-QUANTITY-01, D-7 行限/流年, Rule G child-sex, and 守身命->Than stay strictly UNRESOLVED': { kind: 'NOT_CLAUSE', why: 'supporting-star J1 Q&A/Fawei unresolved clauses and non-delegable holds; binds no P2 Chính Tinh clause' },
  'Unrevised major Level-C :1 cards still carrying frozen pre-fallback digests or absence-claim prose remain ineligible to lift MAJOR_LEVELC_OVERLAP_HELD; P2:thien_phu:phu_the:2 stays WITHHELD across PR A and Base-Move PR B': { kind: 'NOT_CLAUSE', why: 'major Level-C complement revision and editorial release gate; binds no P2 clause condition' },
  'EXCLUDED, undetermined (including EX-1/CO-1), CONTESTED, UNRESOLVED, and not_evaluable outcomes unconditionally block derived_fallback; all 9 non-delegable external holds stay fail-closed': { kind: 'RUNTIME', why: 'MDC-LEVELC-MAJOR/2 NC-06 fail-closed runtime guard on derived_fallback' },
  'P2M3:pha_quan:menh:25 stays fail-closed (0/518,400 unlockable under DSP-64/D8A-SOLO); OD-PP-1 permanently rejected units (P2M3:pha_quan:menh:{04a,05,07,12,14}) remain WITHHELD': { kind: 'NOT_CLAUSE', why: 'Mệnh Rule-E permanent holds and OD-PP-1 rejected units; binds no new P2 clause' },
  'Any chart with an UNRESOLVED/unproven EXTERNAL_ABSENCE_GUARD LIVE_PEER or an unreleased positive opposing peer stays fail-closed (CO_RELEASED_PEERS_REQUIRED; zero dual-disclosure-only bypass); Menh MDC-D8A/1#D8A-SOLO stays isolated in AUTHORITY_V1': { kind: 'RUNTIME', why: 'Mệnh Rule-E non-netting runtime guard (CO_RELEASED_PEERS_REQUIRED) and AUTHORITY_V1 D8A-SOLO isolation' },
  'All 10 intermediate birth hours (2..6, 8..12) remain strictly UNRESOLVED under DN_BOUNDARY_OPEN; quan_loc (J2:740 single-letter [M]) is explicitly excluded and [M] -> [M,V] inflation is forbidden': { kind: 'LEXICAL', open: 'OPEN:TD-DN-GRADE-P2', test: (s, b, palace) => palace === 'quan_loc' || b.j2Line === 740 },
  'Single-letter 入廟 [M] limbs on dien_trach (J2:768 Limb 1) and phu_mau (J2:822 Limb 1) plus the cross-palace two-luminary J2:818 反背 preamble remain UNRESOLVED/unevaluated': { kind: 'LEXICAL', open: 'OPEN:TD-DN-GRADE-P2', test: (s, b) => [768, 818, 822].includes(b.j2Line) || /反背/.test(s) },
  'FD-01 (combo_01), FD-P3-27 (combo_27), W3-GATED-04-DINGGUI-01 (dinggui-01), FD-P3-25 (combo_25), and W3-DISP-24-DINGFU_02 (dingfu-02) remain strictly fail-closed UNRESOLVED/CONTESTED/WITHHELD (zero 7-star fabrication; zero FD-01_V2 from span.txt)': { kind: 'NOT_CLAUSE', why: 'P3 formation Scope-009 held definitions; binds no P2 star-palace clause' },
  'quan_loc branches of FD-V05A (combo_05) and FD-V38B (combo_38) stay WITHHELD; CONV-CHIEU-ZONE, CONV-HOP-CHIEU-ZONE, D-5 borrowing, and all 9 non-delegable external holds (Q-BR-01a, DN_BOUNDARY_OPEN, OD-SUPBR-EXT-01, OD-SUP-KV-01, OD-SUP-QUANTITY-01, B3-ADJ-v1-016, GATE-PLATE-NAJ-03, OD-RIGHTS-WIKISOURCE-02, OD-SRC-TB-01) stay fail-closed': { kind: 'NOT_CLAUSE', why: 'P3 formation Scope-009 zone/hold boundaries; existing P2/D-1/D-3 rules enforce non-delegable holds fail-closed' },
};
const LEFT_UNMAPPED = AUTH_RECORDS.filter((r) => r.on).flatMap((r) => r.leftUnresolved.filter((x) => !LEFT_RULES[x]).map((x) => `${r.path}: ${x}`));
// Lexical operand scan of one verbatim (J2 text) -> decision keys / open items it needs. Compounds are matched first and removed,
// so a compound is never read as its parts alone. 七殺 adds no key here (a star name); LEFT_RULES keeps the SHA 七殺 arm open.
function operandNeeds(verbatim) {
  let s = String(verbatim ?? '');
  const need = new Set();
  const take = (re, ...items) => { if (re.test(s)) { items.forEach((x) => need.add(x)); s = s.replace(new RegExp(re.source, 'g'), ''); } };
  take(/耗忌|家忌/, 'OPEN:HAOJI-COMPOUND', DK.L10, DK.P2_HAO);
  take(/流年|大限|小限/, 'OPEN:TEMPORAL');
  take(/劫殺空亡/, 'OPEN:SHA-UNDEFINED', 'OPEN:KONG-LISTED');
  take(/兇殺|惡殺|諸殺|耗殺|劫殺|刑殺|兇/, 'OPEN:SHA-UNDEFINED');
  take(/截路|旬空|空亡/, 'OPEN:KONG-LISTED');
  take(/諸吉/, 'OPEN:JI-WIDER');
  take(/相生/, DK.P2_XIANGSHENG_ZHI);
  take(/單居|獨守/, 'OPEN:SOLO-DEF-P2');
  take(/三方/, DK.P2_KIAN, 'OPEN:SET-OUTSIDE-PALACE');
  take(/化吉/, 'OPEN:D3-HUAJI');
  take(/化[祿權科忌]|科權|權祿|科祿|祿權|忌/, DK.L10);
  take(/四殺/, DK.P2_SISHA);
  take(/七殺|生殺/);
  take(/殺/, DK.P2_SHA);
  take(/吉/, DK.P2_JI);
  take(/耗/, DK.P2_HAO);
  take(/空/, DK.P2_KONG);
  take(/見/, DK.P2_KIAN);
  return need;
}
const GRADE = /廟|旺|陷|閑|閒|得地|平和|利益/;
// One packet blocker -> the decision keys and open items it needs (before the leftUnresolved check).
function blockerNeeds(b, palace, star) {
  const t = b.type, needs = new Set(), v = b.verbatim ?? '';
  const isMenh = palace === 'menh';
  if (t === 'NO_ENTRY') { needs.add('SOURCE:NO_ENTRY'); return needs; }
  if (SOURCE_SHAPE_TYPES.has(t)) { needs.add(`SOURCE:${t}`); return needs; }
  if (t === 'OTHER:R-PP1_RELATION') { needs.add('EDITORIAL:R-PP1'); return needs; }
  const brightness = () => {
    if (isMenh) { needs.add(DK.D1); if (star === 'thai_duong') needs.add(DK.DN_COMBINED); return; }
    needs.add(DK.P2_BR);
    if (star === 'thai_duong' || /太陽/.test(v)) needs.add(palace === 'no_boc' || palace === 'tai_bach' ? DK.P2_BR_DN : 'OPEN:TD-DN-GRADE-P2');
  };
  if (t === 'D-1') brightness();
  else if (t === 'D-3') needs.add(DK.L10);
  else if (t === 'H5_J2_604') needs.add(DK.P2_J2_604);
  else if (t === 'KIEN_ZONE') needs.add(DK.P2_KIAN);
  else if (t === 'RECIPROCAL_CONTRADICTION') needs.add(DK.P2_RECIPROCAL);
  else if (t === 'OTHER:SOLO-DEF') needs.add(isMenh ? DK.D8A : 'OPEN:SOLO-DEF-P2');
  else if (t === 'UNDEFINED_SET' || t === 'HAO_KHONGVONG_IDENTITY') { /* operands come from the verbatim scan below */ }
  else needs.add(`UNMAPPED:${t}`);
  // Grade words in any blocker need the brightness key (P2-SETS leaves brightness outside its contract).
  if (t !== 'D-1' && GRADE.test(v)) brightness();
  const ops = operandNeeds(v);
  if (isMenh) {
    // Mệnh: P2-SETS keys do not reach; any set / identity operand stays open. Tứ Hóa (L-10) and brightness keys are M3 keys.
    for (const k of ops) needs.add(k.startsWith('MDC-P2SETS/') ? 'OPEN:MENH-SET-IDENTITY' : k === 'OPEN:SOLO-DEF-P2' ? DK.D8A : k);
  } else ops.forEach((k) => needs.add(k));
  // An identity / set blocker whose verbatim names no recognised operand cannot be cleared.
  if ((t === 'UNDEFINED_SET' || t === 'HAO_KHONGVONG_IDENTITY') && !ops.size) needs.add(`UNMAPPED:${t}`);
  if ([349, 671, 714].includes(b.j2Line) && t === 'HAO_KHONGVONG_IDENTITY') needs.add('OPEN:KONG-LISTED');
  return needs;
}
const openOf = (needs) => [...needs].filter((k) => !ACTIVE.has(k)).sort();
// Records that would clear a blocker: counted records whose decision keys include an active key the blocker needs.
const clearingRecords = (needs) => AUTH_RECORDS.filter((r) => r.on && r.keys.some((k) => needs.has(k) && ACTIVE.has(k)));
// A blocker clears only if no recorded leftUnresolved item of a clearing record matches its verbatim (unmapped items always match).
function leftUnresolvedHits(b, needs, palace) {
  const s = b.verbatim ?? '', hits = new Set();
  for (const r of clearingRecords(needs)) for (const item of r.leftUnresolved) {
    const rule = LEFT_RULES[item];
    if (!rule) hits.add(`OPEN:LEFT-UNMAPPED:${r.path.split('/').pop()}`);
    else if (rule.kind === 'LEXICAL' && rule.test(s, b, palace)) hits.add(rule.open);
  }
  return hits;
}
function blockerOpen(b, palace, star) {
  const needs = blockerNeeds(b, palace, star);
  for (const h of leftUnresolvedHits(b, needs, palace)) needs.add(h);
  return { needs, open: openOf(needs) };
}
// Mệnh: registered M3 units (engineering dispositions) checked by blockerGroups.unitBlockerCoverage under ACTIVE. A cell has no open
// unit-level decision when one READY_PENDING_DECISION unit is fully covered; otherwise the fewest uncovered groups of any such unit.
const MENH_DISP_PATH = 'docs/engineering/release-preparation/remaining-menh-five/source-dispositions.json';
const menhDisp = js(MENH_DISP_PATH);
function menhUnitOpen(star) {
  const us = menhDisp.units.filter((u) => u.unitId.split(':')[2] === star && u.encodeStatus === 'READY_PENDING_DECISION');
  if (!us.length) return { units: 0, covered: [], open: ['UNMAPPED:NO_READY_M3_UNIT'] };
  const cov = us.map((u) => ({ u, c: unitBlockerCoverage(u.blockers, ACTIVE, { starId: star }) }));
  const covered = cov.filter((x) => x.c.covered).map((x) => x.u.unitId);
  if (covered.length) return { units: us.length, covered, open: [] };
  const best = cov.sort((a, b) => a.c.uncovered.length - b.c.uncovered.length || a.u.unitId.localeCompare(b.u.unitId))[0];
  return { units: us.length, covered, open: best.c.uncovered.map((g) => `M3-GROUP:${g}`).sort() };
}
// Cell open set: union over the cell's packet blockers (fail closed: a clause free of one blocker is not credited separately).
// Mệnh: the decision keys of D-1 / D-3 rows come from the registered-unit check, but every other open item those rows raise
// (leftUnresolved hits, undefined operands) still applies.
function activeOpen(rcRow, palace, star) {
  const perBlocker = (rcRow.blockers || []).map((b) => ({ b, ...blockerOpen(b, palace, star) }));
  let open = new Set(perBlocker.flatMap((x) => x.open));
  let menh = null;
  if (palace === 'menh') {
    menh = menhUnitOpen(star);
    const unitKeys = new Set([DK.D1, DK.DN_COMBINED, DK.L10]);
    open = new Set(perBlocker.flatMap((x) => (x.b.type === 'D-1' || x.b.type === 'D-3' ? x.open.filter((k) => !unitKeys.has(k)) : x.open)).concat(menh.open));
  }
  return { open: [...open].sort(), perBlocker, menh };
}
function classifyOpen(open) {
  if (open.includes('SOURCE:NO_ENTRY')) return 'NO_SOURCE';
  if (!open.length) return 'NO_OPEN_DOMAIN_DECISION';
  const rest = (pred) => open.filter((k) => !pred(k) && !BRIGHTNESS.has(k));
  if (open.every((k) => BRIGHTNESS.has(k))) return 'BLOCKED_D1';
  if (open.some(isD3Family) && !rest(isD3Family).length) return 'BLOCKED_D3';
  if (open.some(isH5Family) && !rest(isH5Family).length) return 'BLOCKED_H5';
  if (open.some((k) => k.startsWith('SOURCE:')) && !rest((k) => k.startsWith('SOURCE:')).length) return 'SOURCE_LIMITED';
  return 'BLOCKED_OTHER_DOMAIN';
}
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
  let rcSrc = null, act = null, datedCls = null;
  if (cls !== 'RELEASED' && rcRow?.outcome === 'BLOCKED' && classifyRemaining(rcTypes(rcRow))) {
    datedCls = classifyRemaining(rcTypes(rcRow));
    act = activeOpen(rcRow, palace, star);
    cls = classifyOpen(act.open); rcSrc = rcRow;
    reason = `class from remaining-cells.json blockers re-derived against the active authority (dated packet class ${datedCls})`;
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
  cellInfo.set(cell, { palace, star, cls, reason, cl, rcSrc, act, datedCls, ready, rev, blocked, sufficient, hist, best, minRank, row });
}

// owner / next action / gain
const OWNER = {
  READY_TO_RELEASE: 'Lead (regenerate artifact with buildV3Release.mjs)',
  NEEDS_EDITORIAL_REVIEW: 'fresh Opus editorial reviewer via prepare-ai-review / record-ai-review.mjs',
  NO_OPEN_DOMAIN_DECISION: 'palace / Mệnh author agent (static reading only; verify clause scope before authoring)',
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
  if (ci.act) {
    // Active-authority derived cells: owner and next action name the keys / items still open.
    const open = ci.act.open.filter((k) => !k.startsWith('SOURCE:'));
    if (ci.cls.startsWith('BLOCKED')) {
      ci.owner = `project owner: ${open.join(', ')}`;
      ci.next = `Evidence packet only; open: ${open.join(', ')}; then author and fresh editorial review`;
    } else if (ci.cls === 'NO_OPEN_DOMAIN_DECISION') {
      ci.owner = OWNER.NO_OPEN_DOMAIN_DECISION;
      ci.next = ci.palace === 'menh'
        ? `Prepare a V3 candidate from a blocker-covered M3 unit (${ci.act.menh.covered.slice(0, 3).join(', ')}${ci.act.menh.covered.length > 3 ? ', ...' : ''}); compile, evaluate, fresh editorial review`
        : 'Author a unit for a clause the cleared blockers cover; verify clause scope, compile, evaluate, fresh editorial review';
    }
  }
  ci.gainNow = GAIN_NOW.has(ci.cls) ? 1 : 0;
  ci.gainIfUnblocked = ci.cls.startsWith('BLOCKED') ? 1 : 0;
}
const countsByClass = Object.fromEntries(CLASSES.map((k) => [k, [...cellInfo.values()].filter((c) => c.cls === k).length]));
// validation against the artifact
const problems = [];
if (cellInfo.size !== 168) problems.push(`expected 168 cells, got ${cellInfo.size}`);
if (LEFT_UNMAPPED.length) problems.push(`recorded scope.leftUnresolved items with no LEFT_RULES entry (they block every blocker their record would clear; add a rule): ${LEFT_UNMAPPED.join('; ')}`);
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

// Active-authority view of the unreleased cells classified from remaining-cells.json (nothing here is decided or released).
const rcOpen = [...cellInfo.values()].filter((c) => c.act);
const nonSource = (c) => c.act.open.filter((k) => !k.startsWith('SOURCE:'));
const clearedBy = (c) => [...new Set(c.act.perBlocker.flatMap((x) => [...x.needs].filter((k) => ACTIVE.has(k))).concat(c.palace === 'menh' && c.act.menh.covered.length ? ['(M3 units covered)'] : []))].sort();
const OPEN_ALL = [...new Set(rcOpen.flatMap(nonSource))].sort();
const openLabel = (k) => OPEN_ITEMS[k] ?? (k.startsWith('MDC-') ? 'contract decision key, not active' : k.startsWith('M3-GROUP:') ? 'M3 blocker group uncovered by every READY_PENDING_DECISION unit' : k.startsWith('UNMAPPED:') ? 'packet blocker type no decision maps (fail closed)' : '');
const OPEN_IMPACT = OPEN_ALL.map((k) => ({ k, touched: rcOpen.filter((c) => nonSource(c).includes(k)), alone: rcOpen.filter((c) => !c.act.open.some((x) => x.startsWith('SOURCE:')) && nonSource(c).length === 1 && nonSource(c)[0] === k) }))
  .sort((x, y) => y.alone.length - x.alone.length || y.touched.length - x.touched.length || x.k.localeCompare(y.k));
// Decision sets are built from the keys / items still open (an active key gains nothing and is not listed).
const BR_OPEN = [...BRIGHTNESS].filter((k) => !ACTIVE.has(k));
const GAIN_SETS = [
  ...[DK.P2_BR, DK.P2_BR_DN].filter((k) => !ACTIVE.has(k)).map((k) => [`${k} alone`, [k]]),
  ...(BR_OPEN.length ? [[`All open brightness items (${BR_OPEN.join(', ')})`, BR_OPEN]] : []),
  ...(OPEN_ALL.includes(DK.D3_HUA_AGREE) ? [[`${DK.D3_HUA_AGREE} + open brightness items`, [DK.D3_HUA_AGREE, ...BR_OPEN]]] : []),
  ['Every open item', OPEN_ALL],
].map(([label, ds]) => { const hit = rcOpen.filter((c) => !c.act.open.some((x) => x.startsWith('SOURCE:')) && nonSource(c).length && nonSource(c).every((k) => ds.includes(k))); return { label, n: hit.length, list: hit.map((c) => `${c.palace}:${c.star}`) }; });
// NO_OPEN_DOMAIN_DECISION cells and the brightness keys that cleared them (a cell is "cleared by MDC-P2BR/1" when one of its
// blockers needs an MDC-P2BR/1 key, which is now active). These cells are NOT released and NOT claimed releasable.
const P2BR_KEYS = [DK.P2_BR, DK.P2_BR_DN, DK.P2_D6_LABELS];
const NOD_CELLS = rcOpen.filter((c) => c.cls === 'NO_OPEN_DOMAIN_DECISION').map((c) => ({ c, p2br: [...new Set(c.act.perBlocker.flatMap((x) => [...x.needs].filter((k) => P2BR_KEYS.includes(k) && ACTIVE.has(k))))].sort() }));
// Author reclassification proposals relayed by the integration coordinator (2026-11-15). ANNOTATIONS ONLY: they never change a
// class; the mechanical class above stands until the packet evidence itself changes. Not verified by this generator.
const PROPOSED = [
  { cell: 'quan_loc:thien_dong', from: 'SOURCE_LIMITED', to: 'BLOCKED_D1', basis: 'J2:743 locator missed by the packet (MID_ENTRY_TAIL reading)' },
  { cell: 'huynh_de:pha_quan', from: 'SOURCE_LIMITED', to: 'BLOCKED_D1', basis: 'J2:567' },
  { cell: 'tat_ach:tham_lang', from: 'NO_SOURCE', to: 'SOURCE_LIMITED', basis: 'KRB37 Q&A clause' },
];
const DATED_CMP = CLASSES.map((k) => ({ k, dated: rcOpen.filter((c) => c.datedCls === k).length, now: rcOpen.filter((c) => c.cls === k).length })).filter((x) => x.dated || x.now);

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
  if (ci.rcSrc) return `${ci.rcSrc.blockers.map((b) => `${b.type}${b.j2Line ? ` J2:${b.j2Line}` : ''} ${short(b.verbatim, 60)}`).join('; ')}; open: ${ci.act.open.join(', ') || 'none'}; ${ci.reason}`;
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
out.push('Method: a cell takes the BEST class of any non-released clause in it (best-first order below). A cell is `BLOCKED_D1` only when no clause is better and every clause is gated by D-1, and so on. `BLOCKED_OTHER_DOMAIN` means no clause is blocked by exactly one of D-1/D-3/H5 alone (see "also unlocks alone" in the cell table for cells whose best clause is not a single-decision one). Clause units are J2 clauses (10 palaces), Tai Bach host configurations (STATUS.md rows), or registered Menh M3 units. RELEASED is taken from the artifact and validated against it; the research input only supplies the non-released clauses. Every unreleased cell listed in `remaining-cells.json` is instead classed by the decision keys still OPEN under the active domain authority (see "Active domain authority" and "Per-cell open items" below): the dated packet blocker labels are re-derived, unmapped blockers stay open (fail closed), and `NO_OPEN_DOMAIN_DECISION` claims only that no recorded blocker needs an inactive decision.', '');
out.push('| Code | Class | Cells | Definition |', '|---|---|--:|---|');
for (const k of CLASSES) out.push(`| ${CODE[k]} | ${k} | ${countsByClass[k]} | ${DEF[k]} |`);
out.push(`| | **Total** | **${ciList.length}** | |`, '');
out.push(`Validation against the artifact: RELEASED class cells ${countsByClass.RELEASED} = artifact released cells ${M.releasedCells}; class counts sum to ${ciList.length}; all ${allUnits.length} candidate ids decoded (${M.registeredCandidates} to a major-star cell, ${supportingUnits.length} to a supporting star and function palace). Research-input drift (information only, the artifact wins): ${drift.releasedCellsWithStaleSourceReady} input SHIPPABLE_CANDIDATE clauses sit in cells the artifact now shows released; ${drift.inputReleasedNotInArtifact.length} input ALREADY_RELEASED clauses are not in a released artifact cell${drift.inputReleasedNotInArtifact.length ? ` (${drift.inputReleasedNotInArtifact.join(', ')})` : ''}.`, '');
out.push('### Class grid (14 stars x 12 palaces)', '');
out.push(`Codes: ${CLASSES.map((k) => `${CODE[k]} ${k}`).join('; ')}.`, '');
out.push(`| Palace \\ Star | ${STARS.join(' | ')} |`, `|---|${STARS.map(() => ':-:').join('|')}|`);
for (const p of PALACES) out.push(`| ${p} | ${STARS.map((s) => CODE[cellInfo.get(`${p}:${s}`).cls]).join(' | ')} |`);
out.push('');
const opStatusOf = (ci) => operationalStatusOf(ci, units);
const opCounts = Object.fromEntries(OP_STATUSES.map((k) => [k, 0]));
for (const ci of ciList) opCounts[opStatusOf(ci)] += 1;
out.push('### Operational execution status (14 stars x 12 palaces, non-authoritative)', '');
out.push('Maps each of the 168 cells to the highest stage supported by these inputs. Static runtime eligibility is an upper bound and does not prove pinned records exist at the accepted base; chart service, review readiness and authoring are not inferred. Review labels refer to any matching withheld unit’s last current-digest decision, with rejection taking precedence, not agreement among all decisions. Source/domain classifications above are unchanged.', '');
out.push('| Operational Status | Cells |', '|---|--:|');
for (const k of OP_STATUSES) out.push(`| ${k} | ${opCounts[k]} |`);
out.push(`| **Total** | **${ciList.length}** |`, '');
const ranked = ciList.filter((c) => c.gainNow).sort((a, b) => ORDER(a.cls) - ORDER(b.cls) || a.minRank - b.minRank || b.ready.length - a.ready.length || PALACES.indexOf(a.palace) - PALACES.indexOf(b.palace) || STARS.indexOf(a.star) - STARS.indexOf(b.star));
out.push(`### Next new cells (${ranked.length} cells could be newly covered without a new owner decision)`, '');
out.push('Order: class (READY_TO_RELEASE, SOURCE_READY_NEEDS_IMPLEMENTATION, NEEDS_EDITORIAL_REVIEW), then the research shortlist order of the best computable clause (batch, rank; the shortlist favours Phuc Duc, Thien Di, Dien Trach, No Boc first), then the number of computable clauses. This is a work-ordering aid, not a release decision. Gain is 1 only if a unit passes the full gate (fresh editorial review, regression validation) and the cell would then be newly covered. Top 40:', '');
out.push('| # | Cell | Class | Computable clauses | Best clause (J2 line) | Owner |', '|--:|---|---|--:|---|---|');
ranked.slice(0, 40).forEach((c, i) => out.push(`| ${i + 1} | ${c.palace}:${c.star} | ${CODE[c.cls]} | ${c.ready.length} | ${esc(short(c.best?.ref ?? '-', 130))} | ${esc(c.owner)} |`));
out.push('', '### Active domain authority (static derivation)', '');
out.push(`Decision keys counted active: the pinned records below (LF sha256 in \`adoptionPins.json\` for v1, \`adoptionPins.v2.json\` for v2; the v2 lane counts only while \`V3_DOMAIN_AUTHORITY_V2_BASE\` is set, now ${v2Pin === null ? 'null, lane off' : v2Pin === 'UNKNOWN' ? 'UNKNOWN, lane treated as off' : `\`${v2Pin.slice(0, 8)}\``}), closed under \`requires\`. Static upper bound: record presence, ancestry and pin history at the trusted bases are checked only by the runtime loader. Pins with no matching record file: ${UNMATCHED_PINS.length ? UNMATCHED_PINS.map((x) => `\`${x.slice(0, 12)}\``).join(', ') : 'none'}.`, '');
out.push('| Record | Lane | sha256 | Counted | Decision keys |', '|---|---|---|---|---|');
for (const r of AUTH_RECORDS) out.push(`| \`${r.path}\` | ${r.lane} | \`${r.sha.slice(0, 12)}\` | ${r.on ? 'yes' : 'no (lane off)'} | ${r.keys.map((k) => `\`${k}\``).join(', ') || '-'} |`);
out.push('', `Active (${ACTIVE.size}): ${[...ACTIVE].sort().map((k) => `\`${k}\``).join(', ')}. Not active (${INACTIVE.length}): ${INACTIVE.map((k) => `\`${k}\``).join(', ') || 'none'}.`, '');
out.push('Recorded `scope.leftUnresolved` items of the counted records and how each is checked. A blocker is cleared by a record only when none of the LEXICAL items of that record matches the blocker verbatim; an item without a rule would match every blocker (and fails the build). RUNTIME items are evaluator reason codes that make the affected chart UNRESOLVED; NOT_CLAUSE items bind no clause condition; OWN_KEYS items are handled by requiring the named key.', '');
out.push('| Record | Item (as recorded) | Check | Open item / reason |', '|---|---|---|---|');
for (const r of AUTH_RECORDS.filter((x) => x.on && x.lane === 'V2')) for (const item of r.leftUnresolved) { const rule = LEFT_RULES[item]; out.push(`| \`${r.path.split('/').pop()}\` | ${esc(item)} | ${rule?.kind ?? 'UNMAPPED (blocks)'} | ${esc(rule ? (rule.open ? `\`${rule.open}\`` : rule.why) : 'OPEN:LEFT-UNMAPPED')} |`); }
out.push('', 'The v1-lane copies of these records carry identical items and are checked the same way.', '');
out.push(`### Dated packet labels vs active authority (${rcOpen.length} unreleased cells of ${ciList.length})`, '');
out.push(`\`remaining-cells.json\` was recomputed against \`${rcData.recomputedAgainst}\`, before AUTHORITY_V2 was activated. Its blocker rows are kept as dated evidence; each is re-derived here. A blocker clears only when every key it needs is active and no recorded leftUnresolved item of a record that would clear it matches its verbatim (table above); unmapped types and unmapped items stay open. Blockers of one cell are unioned (a clause free of one blocker is not credited separately). Mệnh cells use the registered M3 units of \`${MENH_DISP_PATH}\` (READY_PENDING_DECISION only) via \`unitBlockerCoverage\` for the decision keys of their D-1 / D-3 rows; every other open item those rows raise (leftUnresolved hits, undefined operands) still applies, as do the other rows.`, '');
out.push('| Class | Dated packet label | Active authority |', '|---|--:|--:|');
for (const x of DATED_CMP) out.push(`| ${x.k} | ${x.dated} | ${x.now} |`);
out.push(`| **Total** | **${rcOpen.length}** | **${rcOpen.length}** |`, '');
out.push('### Open items (nothing here is decided or released)', '');
out.push('"Only open item" counts cells whose single remaining non-source item is this one (no source-shape blocker); deciding it would leave the cell with no open domain decision on this static reading, still to be authored and reviewed.', '');
out.push('| Open item | Meaning | Cells touched | Only open item | Cells |', '|---|---|--:|--:|---|');
for (const x of OPEN_IMPACT) out.push(`| \`${x.k}\` | ${esc(openLabel(x.k))} | ${x.touched.length} | ${x.alone.length} | ${x.touched.map((c) => `${c.palace}:${c.star}`).join(', ')} |`);
out.push('', `### Cells with no open domain decision (${NOD_CELLS.length}; NOT released, NOT claimed releasable)`, '');
out.push(`These ${NOD_CELLS.length} unreleased cells have no recorded blocker that needs an inactive key on this static reading. They are distinct from the ${countsByClass.RELEASED} RELEASED cells: none has a released unit, and none is releasable on this basis. Each still needs a unit authored (or revised) for a clause the cleared blockers cover, compiled, evaluated on real charts, and a fresh AI editorial review before any release. ${NOD_CELLS.filter((x) => x.p2br.length).length} of them were cleared by a ${'`MDC-P2BR/1`'} key (brightness of J2 palace clauses); the rest by other active keys.`, '');
out.push('| Cell | Dated label | Cleared by MDC-P2BR/1 | All clearing keys |', '|---|---|---|---|');
for (const { c, p2br } of NOD_CELLS) out.push(`| ${c.palace}:${c.star} | ${CODE[c.datedCls]} | ${p2br.map((k) => `\`${k}\``).join(', ') || 'no'} | ${clearedBy(c).map((k) => `\`${k}\``).join(', ')} |`);
out.push('', '### Gain if adopted (static; nothing here is decided or released)', '');
out.push('| Decision set | Cells with no open item left | Cells |', '|---|--:|---|');
for (const g of GAIN_SETS) out.push(`| ${g.label} | ${g.n} | ${g.list.join(', ') || '-'} |`);
out.push('', '### Proposed reclassifications (annotations only; not applied)', '');
out.push('Author proposals relayed by the integration coordinator. They are not applied: the class column stays the mechanical result, and a proposal takes effect only when the committed packet evidence changes and this generator is re-run. "Mechanical class" shows where the active-authority derivation already agrees.', '');
out.push('| Cell | Proposed | Basis (as proposed) | Mechanical class now | Agrees |', '|---|---|---|---|---|');
for (const x of PROPOSED) { const now = cellInfo.get(x.cell)?.cls ?? 'UNKNOWN'; out.push(`| ${x.cell} | ${x.from} -> ${x.to} | ${esc(x.basis)} | ${now} | ${now === x.to ? 'yes (already derived)' : 'no (proposal pending evidence)'} |`); }
out.push('', `### Per-cell open items (${rcOpen.length})`, '');
out.push('| Cell | Dated label | Class | Cleared by active keys | Still open |', '|---|---|---|---|---|');
for (const c of rcOpen) out.push(`| ${c.palace}:${c.star} | ${CODE[c.datedCls]} | ${CODE[c.cls]} | ${clearedBy(c).map((k) => `\`${k}\``).join(', ') || '-'} | ${c.act.open.map((k) => `\`${k}\``).join(', ') || 'none'} |`);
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
for (const c of ciList) out.push(`| ${c.palace} | ${c.star} | ${CODE[c.cls]} | ${esc(c.cls === 'RELEASED' ? '-' : evid(c))} | ${esc(c.owner)} | ${esc(c.next)} | ${c.gainNow} | ${c.gainIfUnblocked} | ${c.cls === 'RELEASED' || GAIN_NOW.has(c.cls) || c.cls === 'NO_OPEN_DOMAIN_DECISION' ? '-' : c.act ? (nonSource(c).length === 1 && !c.act.open.some((x) => x.startsWith('SOURCE:')) ? nonSource(c)[0] : '-') : c.sufficient.map((f) => DEC[f][0]).join(', ') || '-'} |`);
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
  out.push(`Per-cell re-read of the J2 host, co-host and supporting-star lines (AI research, not a decision), dated: recomputed against \`${rc.recomputedAgainst}\`, before AUTHORITY_V2; the blocker types below are the packet labels, and the class above re-derives them against the active authority. ${sup} packet row(s) superseded because the artifact now shows the cell released. Unreleased cells with no packet row: ${missing.join(', ') || 'none'}.`, '');
  out.push('| Blocker type | Cells |', '|---|--:|');
  for (const [k, v] of Object.entries(byType).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))) out.push(`| ${esc(k)} | ${v} |`);
  out.push('', '| Cell | Outcome | Blockers (type, J2 line, verbatim) |', '|---|---|---|');
  for (const c of open) out.push(`| ${c.cell} | ${c.outcome}${c.pr ? ` (${c.pr})` : ''} | ${esc((c.blockers || []).map((b) => `${b.type}${b.j2Line ? ` J2:${b.j2Line}` : ''} ${b.verbatim || ''}`).join('; ') || '-')} |`);
}
// ---- empirical 144-layout serving evaluation (real COMPUTED charts via defaultV3Release) ----
function evaluateEmpirical144Layouts() {
  const tStart = performance.now();
  const HOURS = [0, 2, 4, 6, 8, 10, 12, 14, 16, 18, 20, 22];
  const GENDER = 1;
  const START_DATE = '1960-01-01';
  const startUtc = Date.UTC(1960, 0, 1);
  const maxDays = 3660;
  const isoDate = (dt) => `${dt.getUTCFullYear()}-${String(dt.getUTCMonth() + 1).padStart(2, '0')}-${String(dt.getUTCDate()).padStart(2, '0')}`;
  const layouts = new Map();
  let scannedDates = 0;
  let scannedCandidates = 0;
  let lastDate = START_DATE;
  for (let d = 0; d < maxDays && layouts.size < 144; d++) {
    const dt = new Date(startUtc + d * 86400000);
    const year = dt.getUTCFullYear(), month = dt.getUTCMonth() + 1, day = dt.getUTCDate();
    const conv = convertB3({ day, month, year });
    if (!conv.ok || conv.calendar.certainty !== 'COMPUTED') continue;
    scannedDates += 1;
    const dateStr = isoDate(dt);
    for (const hour of HOURS) {
      scannedCandidates += 1;
      const cast = normalizedChartCastOf({ name: '', day, month, year, hour, gender: GENDER });
      if (!cast?.chart?.ok) continue;
      if (!cast.chart.amDuong?.endsWith('Nam')) {
        throw new Error(`Expected male chart (amDuong ending 'Nam') for gender=${GENDER}, got '${cast.chart.amDuong}' on ${dateStr} h=${hour}`);
      }
      const menhPal = cast.chart.palaces.find((p) => p.isMenh);
      const tuviPal = cast.chart.palaces.find((p) => p.stars.some((s) => s.starId === 'tu_vi'));
      if (!menhPal || !tuviPal) continue;
      const menhBranch = menhPal.branchId - 1;
      const tuviBranch = tuviPal.branchId - 1;
      if (menhBranch < 0 || menhBranch > 11 || tuviBranch < 0 || tuviBranch > 11) continue;
      const key = menhBranch * 12 + tuviBranch;
      if (!layouts.has(key)) {
        layouts.set(key, {
          key, menhBranch, tuviBranch, date: dateStr, hour, gender: GENDER,
          certainty: conv.calendar.certainty, lunar: cast.chart.lunar, cast,
        });
        lastDate = dateStr;
        if (layouts.size === 144) break;
      }
    }
  }
  const tScan = performance.now();
  const warmOk = defaultV3Release.warm();
  const runtimeReleasedCount = defaultV3Release.releasedCount();
  const tWarm = performance.now();
  if (layouts.size !== 144) throw new Error(`Expected 144 unique (menhBranch, tuviBranch) layouts, collected ${layouts.size}`);
  if (!warmOk) throw new Error('defaultV3Release.warm() returned false');

  const perCell = new Map();
  for (const palace of PALACES) for (const star of STARS) {
    perCell.set(`${palace}:${star}`, { palace, star, occupied: 0, applies: 0, noApplicable: 0, notEvaluable: 0, other: 0 });
  }
  const perPalace = new Map(PALACES.map((palace) => [palace, { palace, occupied: 0, applies: 0, noApplicable: 0, notEvaluable: 0, cellsWithApplies: 0 }]));
  const yearStems = new Set();
  const lunarMonths = new Set();
  const totals = { occupied: 0, applies: 0, noApplicable: 0, notEvaluable: 0, other: 0 };

  for (const entry of layouts.values()) {
    yearStems.add(`${entry.lunar.canName} ${entry.lunar.chiName} (${entry.lunar.lunarYear})`);
    lunarMonths.add(`${entry.lunar.lunarYear}-${String(entry.lunar.lunarMonth).padStart(2, '0')}${entry.lunar.isLeapMonth ? 'L' : ''}`);
    const prepared = defaultV3Release.prepareCast(entry.cast);
    for (const pal of entry.cast.chart.palaces) {
      for (const s of pal.stars) {
        if (s.category !== 'chinh_tinh') continue;
        const cellKey = `${pal.functionId}:${s.starId}`;
        const st = perCell.get(cellKey);
        const pst = perPalace.get(pal.functionId);
        if (!st || !pst) throw new Error(`Unexpected major-star cell ${cellKey}`);
        st.occupied += 1;
        pst.occupied += 1;
        totals.occupied += 1;
        const res = defaultV3Release.interpretCast(entry.cast, entry.certainty, { starId: s.starId, palaceId: pal.functionId }, prepared);
        if (res.availability === 'released') {
          st.applies += 1; pst.applies += 1; totals.applies += 1;
        } else if (res.availability === 'no_applicable') {
          st.noApplicable += 1; pst.noApplicable += 1; totals.noApplicable += 1;
        } else if (res.availability === 'not_evaluable') {
          st.notEvaluable += 1; pst.notEvaluable += 1; totals.notEvaluable += 1;
        } else {
          st.other += 1; totals.other += 1;
          throw new Error(`Unexpected availability '${res.availability}' for ${cellKey} on ${entry.date} h=${entry.hour}`);
        }
      }
    }
  }
  const tEval = performance.now();
  let fullCells = 0, partialCells = 0, zeroCells = 0;
  for (const st of perCell.values()) {
    if (st.applies === st.occupied && st.occupied > 0) fullCells += 1;
    else if (st.applies > 0) partialCells += 1;
    else zeroCells += 1;
    if (st.applies > 0) perPalace.get(st.palace).cellsWithApplies += 1;
  }
  const occupiedPerCellValues = [...new Set([...perCell.values()].map((x) => x.occupied))].sort((a, b) => a - b);
  return {
    layoutCount: layouts.size,
    startDate: START_DATE,
    lastDate,
    gender: GENDER,
    hours: HOURS,
    scannedDates,
    scannedCandidates,
    warmOk,
    runtimeReleasedCount,
    yearStems: [...yearStems].sort(),
    lunarMonths: [...lunarMonths].sort(),
    totals,
    perCell,
    perPalace,
    fullCells,
    partialCells,
    zeroCells,
    cellsWithApplies: fullCells + partialCells,
    occupiedPerCellValues,
    timingsMs: {
      scan: Math.round(tScan - tStart),
      warm: Math.round(tWarm - tScan),
      eval: Math.round(tEval - tWarm),
      total: Math.round(tEval - tStart),
    },
  };
}
const EMP = evaluateEmpirical144Layouts();
const pct = (num, den) => (den > 0 ? `${((num / den) * 100).toFixed(1)}%` : '-');

out.push('', '## Empirical 144-layout serving breakdown (14 stars x 12 functional palaces)', '');
out.push(`Deterministic empirical evaluation over all **${EMP.layoutCount}/144** unique \`(menhBranch 0..11, tuviBranch 0..11)\` major-star x function-palace layouts (distinct from \`(yearChi, hour)\`). Scan method: chronological UTC day-by-day scan starting \`${EMP.startDate}\` (male-only \`gender: ${EMP.gender}\`; female \`-1\` not sampled; hour branch anchors \`${EMP.hours.join(', ')}\`) via \`convertB3\` (\`ok && certainty === 'COMPUTED'\`) and \`normalizedChartCastOf\`, asserting \`amDuong.endsWith('Nam')\` and keeping the **first** \`COMPUTED\` real chart per unique \`(menhBranch, tuviBranch)\` layout until all 144/144 are collected (\`${EMP.scannedDates}\` dates, \`${EMP.scannedCandidates}\` cast candidates, \`${EMP.startDate}\`..\`${EMP.lastDate}\`). Every occupied major-star placement (\`star.category === 'chinh_tinh'\`) is evaluated via \`defaultV3Release.warm()\` (once; \`releasedCount()\` = \`${EMP.runtimeReleasedCount}\` total including major, supporting, and P3 formation records) + \`prepareCast\` (once per chart) + \`interpretCast\`.`, '');
out.push(`> Sampling honesty: this measures **1 representative \`COMPUTED\` chart per layout** (\`${EMP.totals.occupied}\` occupied placements; \`${EMP.occupiedPerCellValues.join(', ')}\` per cell across all 168 cells). Because the earliest 144 layouts fall within \`${EMP.startDate}\`..\`${EMP.lastDate}\` (male-only (\`gender: ${EMP.gender}\`); female (\`-1\`) not sampled; lunar year-stems: ${EMP.yearStems.map((s) => `\`${s}\``).join(', ')}; lunar months: ${EMP.lunarMonths.map((m) => `\`${m}\``).join(', ')}), stem-dependent Tứ Hóa, gender-specific, and multi-month conditions are NOT exhaustively sampled here. Wall-clock timings are omitted from this file to keep \`--check\` byte-deterministic.`, '');
out.push('| Metric | Value | Note |', '|---|--:|---|');
out.push(`| Unique \`(menhBranch, tuviBranch)\` layouts | ${EMP.layoutCount} / 144 | 1 canonical \`COMPUTED\` chart per layout |`);
out.push(`| Scan window (deterministic) | \`${EMP.startDate}\`..\`${EMP.lastDate}\` | ${EMP.scannedDates} dates, ${EMP.scannedCandidates} cast candidates, male-only (\`gender: ${EMP.gender}\`); female (\`-1\`) not sampled |`);
out.push(`| Runtime \`defaultV3Release.releasedCount()\` | ${EMP.runtimeReleasedCount} | \`warm()\` = \`${EMP.warmOk}\`; includes major (${M.releasedUnits}), supporting (${SUP.released}), and released P3 formations |`);
out.push(`| Occupied major-star placements (\`occupiedCount\`) | ${EMP.totals.occupied} | ${EMP.occupiedPerCellValues.join(', ')} per cell across ${EMP.perCell.size} cells |`);
out.push(`| \`appliesCount\` (\`availability === 'released'\`) | ${EMP.totals.applies} (${pct(EMP.totals.applies, EMP.totals.occupied)}) | empirical serving % = \`appliesCount / occupiedCount\` |`);
out.push(`| \`noApplicableCount\` (\`no_applicable\`) | ${EMP.totals.noApplicable} (${pct(EMP.totals.noApplicable, EMP.totals.occupied)}) | chart evaluated cleanly, no released unit matched this placement |`);
out.push(`| \`notEvaluableCount\` (\`not_evaluable\`) | ${EMP.totals.notEvaluable} (${pct(EMP.totals.notEvaluable, EMP.totals.occupied)}) | undecided/unresolved domain or runtime condition on this chart |`);
out.push(`| Cells with \`appliesCount > 0\` | ${EMP.cellsWithApplies} / 168 | ${EMP.fullCells} full (12/12), ${EMP.partialCells} partial (1..11/12), ${EMP.zeroCells} zero (0/12) |`, '');
out.push('### Empirical serving grid (`appliesCount/occupiedCount` per cell)', '');
out.push(`| Palace \\ Star | ${STARS.join(' | ')} |`, `|---|${STARS.map(() => ':-:').join('|')}|`);
for (const p of PALACES) out.push(`| ${p} | ${STARS.map((s) => { const st = EMP.perCell.get(`${p}:${s}`); return `${st.applies}/${st.occupied}`; }).join(' | ')} |`);
out.push('', '### Empirical serving by function palace', '');
out.push('| Palace | Occupied | Applies (`released`) | `no_applicable` | `not_evaluable` | Serving `%` | Cells > 0 |', '|---|--:|--:|--:|--:|--:|--:|');
for (const p of PALACES) {
  const pst = EMP.perPalace.get(p);
  out.push(`| ${p} | ${pst.occupied} | ${pst.applies} | ${pst.noApplicable} | ${pst.notEvaluable} | ${pct(pst.applies, pst.occupied)} | ${pst.cellsWithApplies} / 14 |`);
}
out.push(`| **Total** | **${EMP.totals.occupied}** | **${EMP.totals.applies}** | **${EMP.totals.noApplicable}** | **${EMP.totals.notEvaluable}** | **${pct(EMP.totals.applies, EMP.totals.occupied)}** | **${EMP.cellsWithApplies} / 168** |`);
out.push('', '### Empirical serving per cell (168)', '');
out.push('| Palace | Star | Occupied | Applies (`released`) | `no_applicable` | `not_evaluable` | Serving `%` |', '|---|---|--:|--:|--:|--:|--:|');
for (const p of PALACES) for (const s of STARS) {
  const st = EMP.perCell.get(`${p}:${s}`);
  out.push(`| ${p} | ${s} | ${st.occupied} | ${st.applies} | ${st.noApplicable} | ${st.notEvaluable} | ${pct(st.applies, st.occupied)} |`);
}
out.push('', '## Caveats', '');
out.push('- UNKNOWN or derived values are labelled; nothing here is an owner decision, editorial verification or authentication of a source.');
out.push(`- The registered-units column is the ${ledgerDir} snapshot and can lag the artifact (it was built from an earlier artifact); the artifact columns are current.`);
out.push(`- Open decision keys per unreleased cell come from the active-authority derivation (pinned records, static upper bound) applied to the dated \`remaining-cells.json\` blockers; inactive keys: ${INACTIVE.join(', ') || 'none'}. Decisions outside the contract registry (D-5 S3, CO-1, EX-1, source variants) are not keys and appear only as packet types or OPEN items. A cleared blocker is not a computed clause: nothing here compiles or evaluates a unit.`);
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
  console.log(JSON.stringify({
    ...M,
    classes: countsByClass,
    supporting: SUP,
    empirical144: {
      layouts: EMP.layoutCount,
      runtimeReleasedCount: EMP.runtimeReleasedCount,
      scannedDates: EMP.scannedDates,
      scannedCandidates: EMP.scannedCandidates,
      window: `${EMP.startDate}..${EMP.lastDate}`,
      occupied: EMP.totals.occupied,
      applies: EMP.totals.applies,
      noApplicable: EMP.totals.noApplicable,
      notEvaluable: EMP.totals.notEvaluable,
      servingPct: pct(EMP.totals.applies, EMP.totals.occupied),
      fullCells: EMP.fullCells,
      partialCells: EMP.partialCells,
      zeroCells: EMP.zeroCells,
      timingsMs: EMP.timingsMs,
    },
  }, null, 1));
}
