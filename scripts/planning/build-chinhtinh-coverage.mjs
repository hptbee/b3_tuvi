#!/usr/bin/env node
// Artifact-derived 14 chinh tinh x 12 palace coverage matrix. Documentation only: it reads committed artifacts and writes
// docs/planning/chinhtinh-campaign/COVERAGE_MATRIX.md. It adopts, releases and decides nothing; unsettled facts print UNKNOWN.
//   node scripts/planning/build-chinhtinh-coverage.mjs [--check]
// Inputs: v3-release.v1.json (publication), ai-release-ledger.json (latest AI decision per digest), the newest
// docs/knowledge/research/v3-p2-cell-coverage-ledger-vN snapshot (source located / registered units / dispositions),
// candidates.authored.json files (servedUnder declarations), and V3_DOMAIN_AUTHORITY_BASE in v3Runtime.js.
// Runtime-served is DERIVED from declarations and the pin, not executed against a chart: executing needs the backend runtime
// with node_modules and a Git-capable trusted base, which this documentation script does not require.
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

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
const pin = /V3_DOMAIN_AUTHORITY_BASE='([0-9a-f]{40})'/.exec(rd('backend/src/knowledge/v3Release/v3Runtime.js'))?.[1] ?? 'UNKNOWN';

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
// servedUnder declarations -> unit id -> decisions
const served = new Map();
const tracked = execFileSync('git', ['ls-files', 'docs/knowledge/research'], { cwd: fileURLToPath(ROOT), encoding: 'utf8' }).split('\n');
for (const f of tracked.filter((x) => x.endsWith('candidates.authored.json'))) {
  const walk = (o) => {
    if (o && typeof o === 'object') {
      if (o.servedUnder && (o.unitId || o.id)) served.set(o.unitId || o.id, o.servedUnder.decisions);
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

const lastAi = (id) => {
  const e = aiLedger.entries.find((x) => x.starId === id);
  const a = e?.aiVerification?.at(-1);
  return a ? `${a.decision}@${a.reviewedDigest.slice(0, 8)}${a.reviewedDigest === e.contentDigest ? '' : ' (stale digest)'}` : 'none';
};

const units = release.candidates.map((c) => {
  const unitId = unitIdOf(c.candidateId), p = parseUnit(unitId);
  const decs = served.get(unitId);
  let runtime = 'no';
  if (c.publication === 'released') {
    if (!decs) runtime = 'yes (derived)';
    else {
      const act = decs.map(decisionActive);
      runtime = act.every((x) => x === true) ? 'yes (derived)' : act.some((x) => x === null) ? 'unknown' : 'no (decision after pin)';
    }
  }
  return { unitId, ...p, publication: c.publication, runtime, decisions: decs ?? [], ai: lastAi(c.candidateId) };
});
const decoded = units.every((u) => u.star && STARS.includes(u.star) && PALACES.includes(u.palace));

const cells = new Map(ledger.cells.map((c) => [`${c.palaceId}:${c.starId}`, c]));
const rows = [];
for (const palace of PALACES) for (const star of STARS) {
  const L = cells.get(`${palace}:${star}`);
  const us = units.filter((u) => u.star === star && u.palace === palace);
  const rel = us.filter((u) => u.publication === 'released'), wh = us.filter((u) => u.publication !== 'released');
  const art = rel.length && wh.length ? 'RELEASED+WITHHELD' : rel.length ? 'RELEASED' : wh.length ? 'WITHHELD' : 'NONE';
  const runtimeUnits = rel.filter((u) => u.runtime.startsWith('yes'));
  const runtime = !rel.length ? 'n/a (nothing released)' : runtimeUnits.length === rel.length ? 'yes' : runtimeUnits.length ? 'partial' : 'no';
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
  rows.push({ palace, star, cell: `${palace}:${star}`, rel, wh, art, runtime, source, registered, dispTxt, notes, next, ledgerState: L?.state ?? 'UNKNOWN', disputed: L?.disputed ?? 'UNKNOWN' });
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
  menhReleasedStars: cellsWith((r) => r.palace === 'menh' && r.rel.length).length,
  menhRuntimeStars: cellsWith((r) => r.palace === 'menh' && (r.runtime === 'yes' || r.runtime === 'partial')).length,
  disputedCells: cellsWith((r) => r.disputed === 'DISPUTED').length,
};

const esc = (s) => String(s).replace(/\|/g, '\\|');
const ids = (us) => (us.length ? us.map((u) => `\`${u.unitId}\``).join('<br>') : '-');
const sym = (r) => (r.art === 'RELEASED' ? (r.runtime === 'yes' ? 'R' : 'r') : r.art === 'RELEASED+WITHHELD' ? 'R+W' : r.art === 'WITHHELD' ? 'W' : r.source === 'SOURCE_LIMITED' ? 'SL' : r.registered ? 'c' : '.');

const out = [];
out.push('# Chinh tinh coverage matrix (14 stars x 12 functional palaces)', '');
out.push('> GENERATED by `node scripts/planning/build-chinhtinh-coverage.mjs`; do not hand-edit. Documentation only: it adopts, releases and decides nothing.', '');
out.push(`Inputs: \`v3-release.v1.json\` (${M.registeredCandidates} candidates), \`ai-release-ledger.json\`, \`${ledgerDir}\` (source status and registered units; a point-in-time snapshot, baseline \`${ledger.baselineCommit}\`), \`candidates.authored.json\` servedUnder declarations, runtime pin \`V3_DOMAIN_AUTHORITY_BASE=${pin.slice(0, 8)}\`.`, '');
out.push('## Metrics (separate; none is a completion percentage)', '');
out.push('| Metric | Value | Source and caveat |', '|---|---|---|');
out.push(`| Cells with located source | ${M.located} / ${M.cells} | ${ledgerDir}; research stage only, not approval or release. SOURCE_LIMITED: ${M.sourceLimited.map((c) => `\`${c}\``).join(', ') || 'none'} |`);
out.push(`| Artifact RELEASED units | ${M.releasedUnits} / ${M.registeredCandidates} candidates | \`v3-release.v1.json\` |`);
out.push(`| Artifact RELEASED cells | ${M.releasedCells} / ${M.cells} | distinct star x palace with at least one released unit |`);
out.push(`| Artifact WITHHELD units | ${M.withheldUnits} | in ${M.withheldCells} cells (${M.withheldOnlyCells} with nothing released) |`);
out.push(`| Runtime-authorized units | ${M.runtimeUnits} | DERIVED (released, and any servedUnder decision is active at the pin); not executed. CURRENT_STATUS states 45 units / 23 cells / 11 of 14 Menh stars |`);
out.push(`| Runtime-authorized cells | ${M.runtimeCells} | derived as above |`);
out.push(`| Menh stars with a released reading | ${M.menhReleasedStars} / 14 | artifact |`);
out.push(`| Menh stars runtime-authorized | ${M.menhRuntimeStars} / 14 | derived as above |`);
out.push(`| Cells with a recorded school/source dispute | ${M.disputedCells} | ledger snapshot |`, '');
const dm = M.runtimeUnits !== 45 || M.runtimeCells !== 23 || M.menhRuntimeStars !== 11;
out.push(dm
  ? `> MISMATCH: derived runtime figures (${M.runtimeUnits} units / ${M.runtimeCells} cells / ${M.menhRuntimeStars} Menh stars) differ from the CURRENT_STATUS statement (45/23/11). Treat the runtime columns as UNKNOWN until reconciled.`
  : '> Derived runtime figures agree with the CURRENT_STATUS statement (45 units, 23 cells, 11 of 14 Menh stars). Every released unit is served; Thien Co 03a (`MDC-D8/1#D8-REG`) is active from the #430 base.');
out.push('', '`runtime-served` is `yes` only for released units whose servedUnder decisions are active at the pin; it also needs an evaluable real chart. It is not a deployment claim.', '');
out.push('## Grid', '', 'R released and runtime-served (derived); r released, not runtime-served; R+W released plus a withheld sibling; W withheld only; c registered units in the snapshot, none in the artifact; SL source limited; . no unit and nothing registered.', '');
out.push(`| Palace \\ Star | ${STARS.join(' | ')} |`, `|---|${STARS.map(() => ':-:').join('|')}|`);
for (const p of PALACES) out.push(`| ${p} | ${STARS.map((s) => sym(rows.find((r) => r.palace === p && r.star === s))).join(' | ')} |`);
out.push('', '## Cells (168)', '');
out.push('| Palace | Star | Artifact units | Artifact status | Runtime-served | Source | Registered (snapshot) | Blockers / notes | Next action |', '|---|---|---|---|---|---|---|---|---|');
for (const r of rows) {
  out.push(`| ${r.palace} | ${r.star} | ${ids([...r.rel, ...r.wh])} | ${r.art} | ${r.runtime} | ${r.source}${r.disputed === 'DISPUTED' ? ' (disputed)' : ''} | ${r.registered ? esc(`${r.registered} (${r.ledgerState}; ${r.dispTxt})`) : '0'} | ${r.notes.length ? esc(r.notes.join('; ')) : '-'} | ${esc(r.next)} |`);
}
out.push('', '## Caveats', '');
out.push('- UNKNOWN or derived values are labelled; nothing here is an owner decision, editorial verification or authentication of a source.');
out.push(`- The registered-units column is the ${ledgerDir} snapshot and can lag the artifact (it was built from an earlier artifact); the artifact columns are current.`);
out.push('- Decisions not adopted (D-1/D-6 brightness, D-3 Tu Hoa, D-5 S3, CO-1, EX-1, source variants) are not listed per cell because the artifacts do not name them per unit; dispositions such as READY_PENDING_DECISION mark where a decision gates a unit.');
out.push(`- ${decoded ? 'All candidate ids decoded to a known star and palace.' : 'WARNING: some candidate ids did not decode to a known star/palace.'}`, '');
const text = out.join('\n');
if (process.argv.includes('--check')) {
  if (rd(OUT) !== text) { console.error(`${OUT} is stale; run node scripts/planning/build-chinhtinh-coverage.mjs`); process.exit(1); }
  console.log('coverage matrix up to date');
} else {
  writeFileSync(new URL(OUT, ROOT), text);
  console.log(JSON.stringify(M, null, 1));
}
