#!/usr/bin/env node
// Static research-CI validator for wave2e-units.json (M3 Mệnh wave 2e, Thiên Đồng). No engine, no network.
// Re-hashes every source-bound field with plain fs/crypto, checks plan coverage of menh:thien_dong, the status rules,
// the legacy-successor bindings against SPECS, the W2 brightness projection, witness shape and the binding of
// witness-verification.json to the exact units file (corpus-evaluation.json is checked for coverage only: it is evidence, not a binding).
//   node validate-wave2e.mjs
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, '..', '..', '..', '..');
const lf = (t) => t.replace(/\r\n/g, '\n');
const sha = (t) => createHash('sha256').update(t, 'utf8').digest('hex');
const readRoot = (p) => lf(readFileSync(join(ROOT, p), 'utf8'));
const J2_PATH = 'docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt';
const J2_SHA = 'b824c61e1bdec55ecdc7123ff1e79bce9648f07d67d054c43a59ce731572d4a7';
const PLAN = 'docs/knowledge/research/v3-m3-menh-batch-1/menh-batch.authored.json';
const SPECS = 'docs/knowledge/research/contextual-stars-v2/SPECS.json';
const BRS = ['Tí', 'Sửu', 'Dần', 'Mão', 'Thìn', 'Tị', 'Ngọ', 'Mùi', 'Thân', 'Dậu', 'Tuất', 'Hợi'];
export const EXPECTED = Object.freeze({
    units: 25, encodeStatus: { READY_PENDING_DECISION: 17, ENCODABLE_PENDING_RESEARCH: 8 },
    // No unit is READY: thien_dong:04a (the only all-SOURCE_STATED unit) is held by the open disposition B19D19 on its seat operand.
    ready: [], relations: 22, livePeers: 6,
    // W2 source-bound seat sets (w2-iztro-juan2 v1, Thiên Đồng row = J2:202-207).
    w2: { '入廟': ['Tị', 'Hợi'], '廟|旺': ['Tí', 'Tị', 'Thân', 'Hợi'] },
    // SPECS candidates of menh:thien_dong whose primary locator is a J2 line of the Thiên Đồng entry (J2:201-214).
    // -24 (J2:338, Thiên Lương entry) is reserved for thien_luong:13; -25 to -32 are J3 candidates (not this packet).
    succeeded: [...Array.from({ length: 23 }, (_, i) => `CSI-v2-thien_dong-menh-${String(i + 1).padStart(2, '0')}`), 'CSI-v2-thien_dong-menh-33'],
});

export function validate(doc, { verification, corpus, unitsText } = {}) {
    const errors = [];
    const err = (m) => errors.push(m);
    const j2 = readRoot(J2_PATH);
    if (sha(j2) !== J2_SHA) err('J2 pin differs');
    if (doc.inputs?.j2?.fileLfSha256 !== J2_SHA) err('inputs.j2 pin differs');
    const L = j2.split('\n');
    for (const k of ['method', 'releaseAuthority']) if (doc[k] !== 'NONE') err(`${k} must be NONE`);
    if (doc.scope !== 'RESEARCH_ONLY') err('scope must be RESEARCH_ONLY');
    const plan = JSON.parse(readRoot(PLAN)).cells.find((c) => c.starId === 'thien_dong');
    const specs = JSON.parse(readRoot(SPECS));
    const ids = new Set();
    for (const u of doc.units) {
        const e = (m) => err(`${u.unitId}: ${m}`);
        if (ids.has(u.unitId)) e('duplicate id'); ids.add(u.unitId);
        if (!/^M3:menh:thien_dong:\d\d[a-c]?$/.test(u.unitId) || u.starId !== 'thien_dong' || u.palace !== 'menh' || u.cellId !== 'menh:thien_dong') e('identity');
        const text = L[u.locator.line - 1];
        if (u.locator.path !== J2_PATH || u.locator.source !== 'J2' || sha(text) !== u.locator.lfLineSha256) e('locator hash');
        if (!text.includes(u.clause) || sha(u.clause) !== u.clauseSha256) e('clause is not a hashed literal substring of its line');
        if (u.planClause && sha(u.planClause.text) !== u.planClause.clauseSha256) e('plan clause hash');
        if (u.publication !== 'WITHHELD' || u.status.editorialRelease !== 'WITHHELD' || u.status.sourceFidelity !== 'NOT_REVIEWED' || u.status.sourceAuthentication !== 'UNRESOLVED' || u.status.rights !== 'UNRESOLVED') e('status must stay WITHHELD / NOT_REVIEWED / UNRESOLVED');
        if (u.encodeStatus === 'MIGRATION_PENDING' || u.existingEncoding) e('no unit of this packet is a migration (successor encodings only)');
        if (u.encodeStatus === 'READY' && u.blockers.length) e('READY with blockers');
        if (u.encodeStatus === 'READY' && (u.conventions.length || u.nodes.some((n) => n.origin !== 'SOURCE_STATED') || u.alternatives.length)) e('READY must be SOURCE_STATED only, without conventions or alternatives');
        if (u.blockers.some((b) => /^D-/.test(b)) && u.encodeStatus === 'READY') e('READY depends on an owner decision');
        // legacy successor: every named SPECS candidate is a Thiên Đồng Mệnh candidate primary on this line
        for (const id of u.legacySuccessorOf?.candidateIds ?? []) {
            const c = specs.candidates.find((x) => x.id === id);
            if (!c || c.starId !== 'thien_dong' || c.palaceRole !== 'menh' || !(c.evidence || []).some((v) => v.source === 'J2' && v.role === 'primary' && v.startLine === u.locator.line)) e(`legacy ${id} is not a primary Thiên Đồng Mệnh candidate on J2:${u.locator.line}`);
        }
        if (!u.legacySuccessorOf?.candidateIds?.length) e('every unit names the legacy candidate it succeeds');
        // brightness
        for (const n of u.nodes.filter((x) => x.op === 'brightness')) if (!n.sourceWords?.length) e('brightness leaf without source words');
        if (u.nodes.some((n) => n.op === 'brightness') && !u.alternatives.some((a) => a.alternative.startsWith('SOURCE_BOUND_W2'))) e('brightness unit without SOURCE_BOUND_W2');
        if (u.alternatives.some((a) => a.alternative.startsWith('SEAT_LABEL_OWN_TABLE'))) e('SEAT_LABEL_OWN_TABLE is forbidden (OD-D1-D6 R17)');
        for (const p of u.brightnessProjection ?? []) {
            const want = EXPECTED.w2[p.words.join('|')];
            if (!want || JSON.stringify(p.match) !== JSON.stringify(want) || p.pending.length) e(`W2 projection for ${p.words.join('|')} is ${p.match}`);
        }
        // placeholders
        for (const n of u.nodes.filter((x) => x.op === 'unresolved')) if (n.unresolvedReason !== 'CONVENTION_OPEN' && !n.placeholderFor) e(`placeholder ${n.side} ${n.path} without placeholderFor`);
        if (u.nodes.some((n) => n.predicateNeed)) e('no Thiên Đồng clause needs a missing predicate');
        // witnesses
        const ws = u.witnesses;
        if (!ws.some((w) => w.role === 'POSITIVE')) e('no POSITIVE witness');
        if (ws.filter((w) => w.role === 'NEGATIVE').length < 2) e('fewer than 2 NEGATIVE witnesses');
        if (!ws.some((w) => w.role === 'NEGATIVE' && !w.requiredFacts.palaces[0].main.includes('thien_dong'))) e('no host-absent NEGATIVE');
        for (const w of ws) if (w.kind !== 'ENGINE_CAST' || ![w.cast.day, w.cast.month, w.cast.year, w.cast.hour].every(Number.isInteger) || ![1, -1].includes(w.cast.gender)) e(`witness ${w.id} shape`);
        if (new Set(ws.map((w) => w.id)).size !== ws.length) e('witness ids not unique');
        if (u.tuHoa && ws.some((w) => Object.keys(w.tuHoaProfileResults ?? {}).length !== 5)) e('a D-3 unit witness lacks five profile results');
    }
    // plan coverage: every plan row of menh:thien_dong is a unit or the identity record
    const covered = new Set([...doc.units.map((u) => u.planClauseId), ...doc.identityClauses.map((c) => c.plan)]);
    for (const r of plan.clauses) if (!covered.has(r.clauseId)) err(`plan row ${r.clauseId} not covered`);
    for (const c of doc.identityClauses) if (sha(L[c.line - 1]) !== c.lfLineSha256) err(`identity ${c.plan} line hash`);
    for (const n of doc.notAuthored) if (sha(L.slice(n.startLine - 1, n.endLine).join('\n')) !== n.lfSpanSha256) err(`notAuthored ${n.startLine}-${n.endLine} span hash`);
    for (const d of doc.packetDisputes) for (const l of d.lines) if (sha(L[l.line - 1]) !== l.lfLineSha256) err(`packet dispute ${d.id} line hash`);
    for (const r of doc.relations) if (r.external && (sha(L[r.external.line - 1]) !== r.external.lfLineSha256 || !L[r.external.line - 1].includes(r.external.clause))) err(`external relation of ${r.left} line hash or clause`);
    // legacy coverage: every J2-entry SPECS candidate of the cell is succeeded; J3 and J2:338 candidates are not
    const succ = new Set(doc.units.flatMap((u) => u.legacySuccessorOf?.candidateIds ?? []));
    const want = new Set(EXPECTED.succeeded);
    for (const id of want) if (!succ.has(id)) err(`legacy ${id} has no successor unit`);
    for (const id of succ) if (!want.has(id)) err(`legacy ${id} must not be succeeded here (J3 or J2:338)`);
    // counts and status rules
    const tally = (xs) => xs.reduce((m, k) => ((m[k] = (m[k] || 0) + 1), m), {});
    if (doc.units.length !== EXPECTED.units) err(`units ${doc.units.length}`);
    if (JSON.stringify(Object.entries(tally(doc.units.map((u) => u.encodeStatus))).sort()) !== JSON.stringify(Object.entries(EXPECTED.encodeStatus).sort())) err('encodeStatus counts');
    const ready = doc.units.filter((u) => u.encodeStatus === 'READY').map((u) => u.unitId);
    if (JSON.stringify(ready) !== JSON.stringify(EXPECTED.ready)) err(`READY units ${ready}`);
    if (doc.relations.length !== EXPECTED.relations || doc.relations.filter((r) => r.peerEffect === 'LIVE_PEER').length !== EXPECTED.livePeers) err('relation counts');
    // wave 2a relation consistency: a clause (c) LIVE_PEER carries ENTAILED_AS_ARM (dropsRelations) and the D-8 blocker on both units
    for (const r of doc.relations.filter((x) => x.convention)) {
        if (r.peerEffect !== 'LIVE_PEER' || !r.right) err(`relation ${r.left}: convention only on an internal LIVE_PEER`);
        for (const [x, y] of [[r.left, r.right], [r.right, r.left]]) {
            const u = doc.units.find((v) => v.unitId === x);
            if (!u) { err(`relation ${x}: unknown unit`); continue; }
            const short = y.replace('M3:menh:', '');
            const want = r.convention === 'M3W2A-EX-DOMAIN' ? `D-8 (M3W2A-EX-DOMAIN clause c via LIVE_PEER ${short})` : `${r.convention} (LIVE_PEER ${short})`;
            if (!u.blockers.includes(want)) err(`relation blocker missing on ${x}: ${want}`);
            if (r.convention === 'M3W2A-EX-DOMAIN' && !u.alternatives.some((a) => a.convention === 'M3W2A-EX-DOMAIN' && a.alternative.startsWith('ENTAILED_AS_ARM') && (a.dropsRelations || []).includes(y))) err(`relation ${x}~${y}: ENTAILED_AS_ARM alternative with dropsRelations missing`);
        }
    }
    // binding of the generated evidence to these exact units bytes
    if (verification) {
        if (verification.summary.failures !== 0) err('witness verification has failures');
        if (verification.rows.some((r) => !r.ok || r.witnesses.some((w) => !w.ok))) err('witness verification has a failing row');
        if (unitsText && verification.summary.unitsSha256 !== sha(unitsText)) err('witness-verification.json is not bound to wave2e-units.json');
        if (verification.summary.witnesses !== doc.units.reduce((n, u) => n + u.witnesses.length, 0)) err('verification witness count');
        const rels = doc.relations.filter((r) => r.peerEffect === 'LIVE_PEER');
        if ((verification.summary.livePeerReachability ?? []).filter((r) => r.reachable).length !== rels.length) err('a LIVE_PEER is not reachable');
    }
    if (corpus && (corpus.casts !== 496 || Object.keys(corpus.resultsByUnit).length !== doc.units.length)) err('corpus evaluation must cover the 496 wave witness casts and every unit');
    return errors;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    const unitsText = lf(readFileSync(join(HERE, 'wave2e-units.json'), 'utf8'));
    const doc = JSON.parse(unitsText);
    const verification = JSON.parse(lf(readFileSync(join(HERE, 'witness-verification.json'), 'utf8')));
    const corpus = JSON.parse(lf(readFileSync(join(HERE, 'corpus-evaluation.json'), 'utf8')));
    const { build, serialize } = await import('./build-units.mjs');
    const { doc: fresh, errors: buildErrors } = build();
    const errors = [...buildErrors, ...(serialize(fresh) !== unitsText ? ['wave2e-units.json is stale (node build-units.mjs)'] : []), ...validate(doc, { verification, corpus, unitsText })];
    if (errors.length) { console.error(errors.join('\n')); process.exit(1); }
    console.log(`v3-m3-menh-wave2e-thien-dong-units: OK (${doc.units.length} units, ${doc.units.reduce((n, u) => n + u.witnesses.length, 0)} witnesses, ${doc.relations.length} relations)`);
}
