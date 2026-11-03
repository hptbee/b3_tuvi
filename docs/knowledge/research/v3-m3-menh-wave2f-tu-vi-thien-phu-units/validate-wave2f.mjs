#!/usr/bin/env node
// Static research-CI validator for wave2f-units.json (M3 Mệnh wave 2f, Tử Vi and Thiên Phủ). No engine, no network.
// Re-hashes every source-bound field with plain fs/crypto, checks plan coverage of the two cells (authored rows + NOT_AUTHORED),
// the status rules, the legacy-successor bindings against SPECS, the relation bindings (SPECS pointer and literal condition,
// wave 2d unit ids), witness shape and the binding of witness-verification.json to the exact units file.
//   node validate-wave2f.mjs
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { isDeepStrictEqual } from 'node:util';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, '..', '..', '..', '..');
const lf = (t) => t.replace(/\r\n/g, '\n');
const sha = (t) => createHash('sha256').update(t, 'utf8').digest('hex');
const readRoot = (p) => lf(readFileSync(join(ROOT, p), 'utf8'));
const J2_PATH = 'docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt';
const J2_SHA = 'b824c61e1bdec55ecdc7123ff1e79bce9648f07d67d054c43a59ce731572d4a7';
const PLAN = 'docs/knowledge/research/v3-m3-menh-batch-1/menh-batch.authored.json';
const SPECS = 'docs/knowledge/research/contextual-stars-v2/SPECS.json';
const GAP = 'docs/knowledge/research/v3-m3-menh-wave2-existing-reconciliation/gap-units.json';
const OTHER_WAVE2 = ['v3-m3-menh-wave2a-units/wave2a-units.json', 'v3-m3-menh-wave2b-units/wave2b-units.json', 'v3-m3-menh-wave2c-units/wave2c-units.json', 'v3-m3-menh-wave2e-thien-dong-units/wave2e-units.json'].map((f) => 'docs/knowledge/research/' + f);
export const EXPECTED = Object.freeze({
    units: 5, cells: ['menh:tu_vi', 'menh:thien_phu'],
    ready: ['M3:menh:tu_vi:09', 'M3:menh:tu_vi:19b', 'M3:menh:thien_phu:05', 'M3:menh:thien_phu:06a', 'M3:menh:thien_phu:06b'],
    relations: 46, livePeers: 30,
    // The SPECS candidate each unit re-encodes (V3_SUCCESSOR_ENCODING).
    legacy: { 'M3:menh:tu_vi:09': ['CSI-v1-tu_vi-menh-02'], 'M3:menh:tu_vi:19b': ['CSI-v1-tu_vi-menh-19'], 'M3:menh:thien_phu:05': ['CSI-v1-thien_phu-menh-01'], 'M3:menh:thien_phu:06a': ['CSI-v1-thien_phu-menh-02'], 'M3:menh:thien_phu:06b': ['CSI-v1-thien_phu-menh-03'] },
    // Witness ids every unit must carry (the minimum set; extra witnesses are allowed).
    witnessIds: {
        'M3:menh:tu_vi:09': ['positive', 'contested_quy', 'contested_male', 'negative_stem', 'negative_seat', 'negative_absent'],
        'M3:menh:tu_vi:19b': ['positive', 'positive_dau', 'negative_female', 'negative_seat', 'negative_absent'],
        'M3:menh:thien_phu:05': ['positive', 'contested_zone', 'contested_kongkie_female', 'contested_seat', 'contested_r5_vu_khuc', 'contested_r5_liem_trinh', 'contested_r5_tu_vi', 'negative_stem', 'negative_seat', 'negative_absent'],
        'M3:menh:thien_phu:06a': ['positive', 'contested_zone', 'contested_kongkie_female', 'negative_stem', 'negative_seat', 'negative_absent'],
        'M3:menh:thien_phu:06b': ['positive', 'contested_thin', 'contested_female', 'contested_mui', ...['03a', '04', '10a', '14a', '14b', '15a', '22', '24', '27'].map((i) => `contested_r5_liem_trinh_${i}`), 'negative_stem', 'negative_seat', 'negative_absent'],
    },
});

export function validate(doc, { verification, unitsText } = {}) {
    const errors = [];
    const err = (m) => errors.push(m);
    const j2 = readRoot(J2_PATH);
    if (sha(j2) !== J2_SHA) err('J2 pin differs');
    if (doc.inputs?.j2?.fileLfSha256 !== J2_SHA) err('inputs.j2 pin differs');
    const L = j2.split('\n');
    for (const k of ['method', 'releaseAuthority']) if (doc[k] !== 'NONE') err(`${k} must be NONE`);
    if (doc.scope !== 'RESEARCH_ONLY') err('scope must be RESEARCH_ONLY');
    const plan = JSON.parse(readRoot(PLAN));
    const specs = JSON.parse(readRoot(SPECS));
    const gapIds = new Set(JSON.parse(readRoot(GAP)).units.map((u) => u.unitId));
    const otherWave2Ids = new Set(OTHER_WAVE2.flatMap((p) => JSON.parse(readRoot(p)).units.map((u) => u.unitId)));
    const ids = new Set();
    for (const u of doc.units) {
        const e = (m) => err(`${u.unitId}: ${m}`);
        if (ids.has(u.unitId)) e('duplicate id'); ids.add(u.unitId);
        const m = /^M3:menh:(tu_vi|thien_phu):\d\d[a-c]?$/.exec(u.unitId);
        if (!m || u.starId !== m[1] || u.palace !== 'menh' || u.cellId !== `menh:${m[1]}`) e('identity');
        const text = L[u.locator.line - 1];
        if (u.locator.path !== J2_PATH || u.locator.source !== 'J2' || sha(text) !== u.locator.lfLineSha256) e('locator hash');
        if (!text.includes(u.clause) || sha(u.clause) !== u.clauseSha256) e('clause is not a hashed literal substring of its line');
        if (!u.planClause || sha(u.planClause.text) !== u.planClause.clauseSha256 || !u.planClause.text.includes(u.clause)) e('plan clause hash or containment');
        const row = plan.cells.find((c) => c.starId === u.starId)?.clauses.find((r) => r.clauseId === u.planClauseId);
        if (!row || row.line !== u.locator.line || row.lineSha256 !== u.locator.lfLineSha256 || row.clauseSha256 !== u.planClause?.clauseSha256) e('plan row binding (line, line hash, clause hash)');
        if (u.publication !== 'WITHHELD' || u.status.editorialRelease !== 'WITHHELD' || u.status.sourceFidelity !== 'NOT_REVIEWED' || u.status.traditionalValidation !== 'NONE' || u.status.sourceAuthentication !== 'UNRESOLVED' || u.status.rights !== 'UNRESOLVED') e('status must stay WITHHELD / NOT_REVIEWED / NONE / UNRESOLVED');
        if (u.encodeStatus === 'MIGRATION_PENDING' || u.existingEncoding) e('no unit of this packet is a migration (successor encodings only)');
        if (u.encodeStatus === 'READY' && u.blockers.length) e('READY with blockers');
        if (u.encodeStatus === 'READY' && (u.conventions.length || u.nodes.some((n) => n.origin !== 'SOURCE_STATED') || u.alternatives.length)) e('READY must be SOURCE_STATED only, without conventions or alternatives');
        if (u.conventions.length || u.alternatives.length || u.exclusion) e('no unit of this packet carries a convention, an alternative or an exclusion');
        if (u.nodes.some((n) => n.op === 'unresolved' || n.op === 'brightness' || n.op === 'tu_hoa')) e('no unit of this packet carries a placeholder, a brightness leaf or a Tứ Hóa operand');
        if (u.nodes.length === 0 || u.nodes.some((n) => !n.origin)) e('every node carries an explicit origin');
        // legacy successor: exactly the SPECS candidate(s) of this unit, primary on this line, same star and cell
        const want = EXPECTED.legacy[u.unitId];
        if (!want || !isDeepStrictEqual(u.legacySuccessorOf?.candidateIds, want) || u.legacySuccessorOf?.relation !== 'V3_SUCCESSOR_ENCODING') e('legacy successor binding');
        for (const id of u.legacySuccessorOf?.candidateIds ?? []) {
            const c = specs.candidates.find((x) => x.id === id);
            if (!c || c.starId !== u.starId || c.palaceRole !== 'menh' || !(c.evidence || []).some((v) => v.source === 'J2' && v.role === 'primary' && v.startLine === u.locator.line)) e(`legacy ${id} is not a primary ${u.starId} Mệnh candidate on J2:${u.locator.line}`);
        }
        // witnesses
        const ws = u.witnesses;
        if (!ws.some((w) => w.role === 'POSITIVE')) e('no POSITIVE witness');
        if (u.expected?.result !== 'APPLIES' || u.expected.witness !== ws.find((w) => w.role === 'POSITIVE')?.id) e('expected must be the first POSITIVE witness (APPLIES)');
        if (ws.filter((w) => w.role === 'NEGATIVE').length < 3) e('fewer than 3 NEGATIVE witnesses');
        if (!ws.some((w) => w.role === 'NEGATIVE' && !w.requiredFacts.palaces[0].main.includes(u.starId))) e('no host-absent NEGATIVE');
        for (const id of EXPECTED.witnessIds[u.unitId] ?? []) if (!ws.some((w) => w.id === id)) e(`required witness ${id} missing`);
        for (const w of ws) {
            if (w.kind !== 'ENGINE_CAST' || ![w.cast.day, w.cast.month, w.cast.year, w.cast.hour].every(Number.isInteger) || ![1, -1].includes(w.cast.gender)) e(`witness ${w.id} shape`);
            if (!w.why || !w.requiredFacts?.palaces?.length || !w.observed) e(`witness ${w.id}: why, requiredFacts and observed are required`);
            if ((w.role === 'NEGATIVE') !== (w.expected === 'DOES_NOT_APPLY') || (w.role === 'CONTESTED') !== (w.expected === 'CONTESTED') || (w.role === 'POSITIVE') !== (w.expected === 'APPLIES')) e(`witness ${w.id}: role and expected result disagree`);
            if (w.expected === 'CONTESTED' && !(w.livePeers || []).length) e(`witness ${w.id}: CONTESTED without live peers`);
            if (w.expected !== 'CONTESTED' && (w.livePeers || []).length) e(`witness ${w.id}: live peers on a ${w.expected} witness`);
        }
        if (new Set(ws.map((w) => w.id)).size !== ws.length) e('witness ids not unique');
        if (u.unitId.includes('thien_phu:05') || u.unitId.includes('thien_phu:06a')) { if (!isDeepStrictEqual(u.disputes, ['DSP-58', 'DSP-59', 'DSP-64', 'DSP-12']) || !u.disputesNote) e('disputes and disputesNote of the DSP-58 guard units'); }
    }
    // plan coverage: authored rows + whole-cell NOT_AUTHORED records cover every plan row of both cells, exactly
    if (!isDeepStrictEqual(doc.planCoverage?.map((c) => c.cellId), EXPECTED.cells)) err('planCoverage cells');
    for (const c of doc.planCoverage ?? []) {
        const star = c.cellId.replace('menh:', '');
        const rows = plan.cells.find((x) => x.starId === star).clauses.map((r) => r.clauseId);
        const authored = [...new Set(doc.units.filter((u) => u.starId === star).map((u) => u.planClauseId))];
        if (!isDeepStrictEqual([...c.authored].sort(), authored.sort())) err(`${c.cellId}: planCoverage.authored differs from the units`);
        if (!isDeepStrictEqual([...c.authored, ...c.notAuthored].sort(), [...rows].sort()) || c.authored.some((a) => c.notAuthored.includes(a))) err(`${c.cellId}: authored + notAuthored must be exactly the plan rows`);
        if (c.planRows !== rows.length) err(`${c.cellId}: planRows`);
        if (c.notAuthored.length && !doc.notAuthored.some((n) => n.cell === c.cellId && n.startLine === undefined)) err(`${c.cellId}: plan rows not authored need a whole-cell NOT_AUTHORED record`);
    }
    for (const n of doc.notAuthored) {
        if (!EXPECTED.cells.includes(n.cell) || !n.reason) err(`notAuthored ${n.cell}: cell or reason`);
        if (n.startLine !== undefined && sha(L.slice(n.startLine - 1, n.endLine).join('\n')) !== n.lfSpanSha256) err(`notAuthored ${n.startLine}-${n.endLine} span hash`);
    }
    for (const d of doc.packetDisputes) for (const l of d.lines) if (sha(L[l.line - 1]) !== l.lfLineSha256) err(`packet dispute ${d.id} line hash`);
    // relations: rule + basis; external = SPECS candidate of the same cell with the literal condition; right = this packet or a wave 2d unit
    const seen = new Set();
    for (const r of doc.relations) {
        const rid = `${r.left} ~ ${r.right ?? r.external?.candidateId ?? r.external?.clauseSha256}`;
        if (!ids.has(r.left)) err(`relation ${rid}: unknown left`);
        if (!!r.right === !!r.external) err(`relation ${rid}: exactly one of right and external`);
        if (r.right && !(ids.has(r.right) || gapIds.has(r.right) || otherWave2Ids.has(r.right))) err(`relation ${rid}: unknown right`);
        if (!/^R[1-5]$/.test(r.rule) || !r.basis) err(`relation ${rid}: rule and basis`);
        if (seen.has(rid)) err(`relation ${rid}: duplicate`); seen.add(rid);
        if (r.external && !r.external.candidateId) {
            // clause-identified external with a packet-authored literal guard
            const x = r.external;
            if (!(L[x.line - 1] || '').includes(x.clause) || sha(L[x.line - 1]) !== x.lfLineSha256 || sha(x.clause) !== x.clauseSha256) err(`relation ${rid}: external clause, line hash or clause hash`);
            if (!x.condition) err(`relation ${rid}: clause external needs its literal condition`);
        } else if (r.external) {
            const c = specs.candidates[Number(/^\/candidates\/(\d+)$/.exec(r.external.specsPointer ?? '')?.[1])];
            if (!c || c.id !== r.external.candidateId) err(`relation ${rid}: SPECS pointer`);
            else {
                if (!isDeepStrictEqual(c.condition, r.external.condition)) err(`relation ${rid}: external condition differs from SPECS`);
                if ((r.rule !== 'R5' && c.starId !== r.left.split(':')[2]) || r.external.cellId !== `menh:${c.starId}`) err(`relation ${rid}: external candidate is not of the same cell`);
            }
        }
        if (r.peerEffect === 'LIVE_PEER' && (r.relationStatus !== 'UNRESOLVED' || (r.type !== 'contradicts' && !(r.external && !r.external.candidateId && r.type === null) && !(r.rule === 'R5' && r.type === null)))) err(`relation ${rid}: a LIVE_PEER is unresolved and a contradiction (or an untyped packet-authored guard or R5 co-host peer)`);
    }
    // counts and status rules
    if (doc.units.length !== EXPECTED.units) err(`units ${doc.units.length}`);
    const ready = doc.units.filter((u) => u.encodeStatus === 'READY').map((u) => u.unitId);
    if (!isDeepStrictEqual(ready, EXPECTED.ready)) err(`READY units ${ready}`);
    if (doc.relations.length !== EXPECTED.relations || doc.relations.filter((r) => r.peerEffect === 'LIVE_PEER').length !== EXPECTED.livePeers) err('relation counts');
    // binding of the generated evidence to these exact units bytes
    if (verification) {
        if (verification.summary.failures !== 0) err('witness verification has failures');
        if (verification.rows.some((r) => !r.ok || r.witnesses.some((w) => !w.ok))) err('witness verification has a failing row');
        if (unitsText && verification.summary.unitsSha256 !== sha(unitsText)) err('witness-verification.json is not bound to wave2f-units.json');
        if (verification.summary.witnesses !== doc.units.reduce((n, u) => n + u.witnesses.length, 0)) err('verification witness count');
        const rels = doc.relations.filter((r) => r.peerEffect === 'LIVE_PEER');
        if ((verification.summary.livePeerReachability ?? []).filter((r) => r.reachable).length !== rels.length) err('a LIVE_PEER is not reachable');
    }
    return errors;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    const unitsText = lf(readFileSync(join(HERE, 'wave2f-units.json'), 'utf8'));
    const doc = JSON.parse(unitsText);
    const verification = JSON.parse(lf(readFileSync(join(HERE, 'witness-verification.json'), 'utf8')));
    const { build, serialize } = await import('./build-units.mjs');
    const { doc: fresh, errors: buildErrors } = build();
    const errors = [...buildErrors, ...(serialize(fresh) !== unitsText ? ['wave2f-units.json is stale (node build-units.mjs)'] : []), ...validate(doc, { verification, unitsText })];
    if (errors.length) { console.error(errors.join('\n')); process.exit(1); }
    console.log(`v3-m3-menh-wave2f-tu-vi-thien-phu-units: OK (${doc.units.length} units, ${doc.units.reduce((n, u) => n + u.witnesses.length, 0)} witnesses, ${doc.relations.length} relations)`);
}
