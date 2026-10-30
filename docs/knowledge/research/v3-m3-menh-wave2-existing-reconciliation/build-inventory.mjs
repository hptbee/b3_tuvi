#!/usr/bin/env node
// Builder for migration-inventory.json (M3 Mệnh wave 2 existing-content reconciliation).
//
// inventory.authored.json holds every authored decision of the packet (coverage, candidates per clause, fixes and
// their replacement values, off-plan notes, D-1 / D-3 notes, owner questions). This script derives everything else
// from the committed inputs: file hashes, line / clause hashes, plan pointers, segments and clause text, SPECS /
// register / node-origins / reconciliation / Ref001 / ledger / Wave 1 / star-library / brightness / Tứ Hóa pointers
// (index found by id, then asserted), default dispositions, patch `test` values, node-origin node lists, dispute and
// blocker indexes, totals and per-cell counts. It makes no domain choice.
//
//   node build-inventory.mjs           write migration-inventory.json
//   node build-inventory.mjs --check   fail unless the committed file is reproduced byte for byte
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { isDeepStrictEqual } from 'node:util';
import assert from 'node:assert/strict';

export const PACKET = dirname(fileURLToPath(import.meta.url));
export const ROOT = resolve(PACKET, '..', '..', '..', '..');
const PACKET_REL = 'docs/knowledge/research/v3-m3-menh-wave2-existing-reconciliation';
const sha = (s) => createHash('sha256').update(s, 'utf8').digest('hex');
const clone = (x) => JSON.parse(JSON.stringify(x));
const readLF = (p) => readFileSync(join(ROOT, p), 'utf8').replace(/\r\n/g, '\n');
const DISPOSITION_NOTE_AS_IS = 'The existing H-P1-3 staging migration already compiles it (MIGRATED_UNRESOLVED); disputes and conventions stay unresolved fields. What was compared against the literal clause is the next reason.';
const REF001_NOTE = 'Same identity: star-specs.json carries the SPECS candidate as a Ref001 unit (source SPECS). Not a second encoding.';
const LOGICAL = new Set(['and', 'or']);

// ---------- RFC 6901 / 6902 helpers ----------
const decode = (t) => t.replace(/~1/g, '/').replace(/~0/g, '~');
function getAt(doc, pointer) {
    let v = doc;
    for (const raw of pointer.split('/').slice(1)) {
        const k = decode(raw);
        assert(v !== null && typeof v === 'object', `pointer ${pointer}: not an object at ${k}`);
        assert(Array.isArray(v) ? Number(k) < v.length : Object.prototype.hasOwnProperty.call(v, k), `pointer ${pointer}: missing ${k}`);
        v = v[Array.isArray(v) ? Number(k) : k];
    }
    return v;
}
function applyOp(doc, op) {
    const parts = op.path.split('/').slice(1).map(decode); const last = parts.pop();
    let parent = doc;
    for (const k of parts) parent = parent[Array.isArray(parent) ? Number(k) : k];
    if (op.op === 'replace') parent[Array.isArray(parent) ? Number(last) : last] = clone(op.value);
    else if (op.op === 'remove') { if (Array.isArray(parent)) parent.splice(Number(last), 1); else delete parent[last]; }
    else if (op.op === 'add') { if (Array.isArray(parent)) parent.splice(last === '-' ? parent.length : Number(last), 0, clone(op.value)); else parent[last] = clone(op.value); }
    else if (op.op !== 'test') throw new Error(`unsupported op ${op.op}`);
}

// ---------- inputs ----------
export function loadInputs(authored) {
    const texts = {}, docs = {};
    for (const [k, p] of Object.entries(authored.inputPaths)) {
        if (k === 'gapUnits') { texts[k] = readFileSync(join(ROOT, p), 'utf8').replace(/\r\n/g, '\n'); docs[k] = JSON.parse(texts[k]); continue; }
        texts[k] = readLF(p);
        if (p.endsWith('.json')) docs[k] = JSON.parse(texts[k]);
    }
    return { texts, docs };
}

const indexBy = (arr, pred, what) => { const i = arr.findIndex(pred); assert(i >= 0, `not found: ${what}`); return i; };
const ptr = (path, pointer, a) => ({ path, pointer, assert: a });

export function build(authored, inputs) {
    const { texts, docs } = inputs;
    const P = authored.inputPaths;
    const J2 = texts.j2.split('\n'), J3 = texts.j3.split('\n');
    const specs = docs.specs, recon = docs.reconciliation, reg = docs.register, nodeOrigins = docs.nodeOrigins;
    const gap = docs.gapUnits;
    const lineOf = (src, n) => (src === 'J2' ? J2 : J3)[n - 1];
    const segText = (line, segs) => segs.map(([a, b]) => line.slice(a, b)).join('，');

    const inputsOut = {};
    for (const [k, p] of Object.entries(P)) inputsOut[k] = { path: p, fileLfSha256: sha(texts[k]) };

    // ---- gap-unit index (derived from gap-units.json)
    const gapUnitRows = gap.units.map((u, i) => ({
        unitId: u.unitId, cellId: u.cellId, line: u.locator.line, encodeStatus: u.encodeStatus,
        positiveResult: u.witnesses.find((w) => w.role === 'POSITIVE').expected,
        ...ptr(P.gapUnits, `/units/${i}`, { unitId: u.unitId }),
    }));
    const gapRow = (id) => { const r = gapUnitRows.find((x) => x.unitId === id); assert(r, `unknown gap unit ${id}`); return r; };

    // ---- fixes
    const fixesOut = authored.fixes.map((f) => buildFix(f, { specs, nodeOrigins, register: reg }, P));

    // ---- cells
    const clauseOwners = new Map(); // candidate id -> plan clause ids (derived)
    const cells = authored.cells.map((ac) => {
        const planIdx = indexBy(docs.plan.cells, (c) => c.cellId === ac.cellId, `plan cell ${ac.cellId}`);
        const ledIdx = indexBy(docs.ledger.cells, (c) => c.cellId === ac.cellId, `ledger cell ${ac.cellId}`);
        const ledDIdx = indexBy(docs.ledgerDisputes.cells, (c) => c.cellId === ac.cellId, `ledger-disputes cell ${ac.cellId}`);
        const planCell = docs.plan.cells[planIdx];
        const star = ac.cellId.split(':')[1];
        const libIdx = indexBy(docs.starLibrary.records, (r) => r.starId === star, `star library ${star}`);
        const lib = docs.starLibrary.records[libIdx];
        const clauses = ac.clauses.map((a) => {
            const pj = indexBy(planCell.clauses, (r) => r.clauseId === a.clauseId, a.clauseId);
            const row = planCell.clauses[pj];
            const text = lineOf('J2', row.line);
            assert(sha(text) === row.lineSha256, `${a.clauseId}: plan line hash`);
            const clause = segText(text, row.segments);
            assert(sha(clause) === row.clauseSha256, `${a.clauseId}: plan clause hash`);
            for (const id of a.candidates) assert(ac.candidates.some((k) => k.id === id) && specs.candidates.some((k) => k.id === id), `${a.clauseId}: candidate ${id} is not a SPECS candidate of ${ac.cellId}`);
            for (const id of a.candidates) { if (!clauseOwners.has(id)) clauseOwners.set(id, []); clauseOwners.get(id).push(a.clauseId); }
            return {
                clauseId: a.clauseId,
                plan: ptr(P.plan, `/cells/${planIdx}/clauses/${pj}`, { clauseId: row.clauseId, lineSha256: row.lineSha256 }),
                line: row.line, lineSha256: row.lineSha256, layer: row.layer, segments: row.segments,
                clause, clauseSha256: row.clauseSha256, encodability: row.encodability, planDependencies: row.dependencies,
                coverage: a.coverage, candidates: a.candidates,
                gapUnits: a.gapUnits.map((u) => { const r = gapRow(u); return { unitId: u, ...ptr(r.path, r.pointer, r.assert) }; }),
                starIdentity: a.starIdentity.map((s) => starIdentity(s, lib, libIdx, P.starLibrary)),
                route: a.route, note: a.note,
                conditionFixes: authored.fixes.filter((f) => a.candidates.includes(f.candidate)).map((f) => f.id),
            };
        });
        return { ac, planIdx, ledIdx, ledDIdx, clauses };
    });

    const specIdx = (id) => indexBy(specs.candidates, (c) => c.id === id, `SPECS ${id}`);
    const disputeIdx = (id) => indexBy(specs.disputes, (d) => d.id === id, `SPECS dispute ${id}`);
    const fixById = Object.fromEntries(fixesOut.map((f) => [f.id, f]));

    const cellsOut = cells.map(({ ac, planIdx, ledIdx, ledDIdx, clauses }) => {
        const cands = ac.candidates.map((a) => {
            const si = specIdx(a.id), spec = specs.candidates[si];
            const ri = indexBy(reg.rows, (r) => r.unit === a.id, `register ${a.id}`);
            const ni = indexBy(nodeOrigins.units, (u) => u.unit === a.id, `node-origins ${a.id}`);
            const ci = indexBy(recon.rows, (r) => r.sourceId === a.id, `reconciliation ${a.id}`);
            const rr = recon.rows[ci], rg = reg.rows[ri];
            assert(spec.palaceRole === 'menh' && `menh:${spec.starId}` === ac.cellId, `${a.id}: wrong cell`);
            const refIdx = docs.ref001.units.findIndex((u) => u.unitId === a.id && u.source === 'SPECS');
            const ref = refIdx >= 0 ? docs.ref001.units[refIdx] : null;
            const evidence = spec.evidence.map((e) => {
                const t = lineOf(e.source, e.startLine);
                const o = { id: e.id, role: e.role, lfSha256: e.lfSha256, verified: t !== undefined && sha(t) === e.lfSha256 };
                if (e.anchor) { o.anchor = e.anchor; o.anchorInLine = t.includes(e.anchor); }
                return o;
            });
            const fix = a.fix ? fixById[a.fix] : null;
            if (a.fix) assert(fix.candidate === a.id, `${a.id}: fix ${a.fix} belongs to ${fix.candidate}`);
            let disposition = a.disposition;
            if (!disposition) {
                if (rr.disposition === 'BLOCKED_SOURCE_OR_DOMAIN') disposition = 'BLOCKED';
                else { assert(rr.disposition === 'MIGRATED_UNRESOLVED', `${a.id}: reconciliation disposition ${rr.disposition}`); disposition = fix ? 'MIGRATE_WITH_CONDITION_FIX' : 'MIGRATE_AS_IS'; }
            }
            const reasons = [];
            assert(typeof a.comparison === 'string' && a.comparison.startsWith(`Compared ${spec.evidence.find((e) => e.role === 'primary').id}`), `${a.id}: authored comparison missing or not about its primary locator`);
            if (disposition === 'BLOCKED') reasons.push(`The existing migration adapter blocks it: SPEC_ONLY_NOT_EVALUABLE (register researchStatus "${rg.researchStatus}"). Migrating it now would only re-stage a blocked record.`);
            else if (disposition === 'MIGRATE_AS_IS') reasons.push(DISPOSITION_NOTE_AS_IS);
            reasons.push(a.comparison);
            if (fix) reasons.push(`${fix.id}: ${fix.missing}`);
            const dataNotes = [];
            const ms = spec.statement?.meaningSummary;
            if (ms === undefined || ms === null || ms === '') dataNotes.push('statement.meaningSummary is absent (not used by the migration adapter; editorial follow-up)');
            else if (typeof ms === 'string' && ms.startsWith('undefined')) dataNotes.push('statement.meaningSummary starts with the literal text "undefined" (string-concatenation defect in SPECS; editorial follow-up, not a migration blocker)');
            for (const e of evidence) if (e.anchorInLine === false) dataNotes.push(`evidence ${e.id} anchor ${e.anchor} is not in that line`);
            let d1 = null;
            if (a.d1) {
                const bi = indexBy(docs.brightness.cells, (c) => c.starId === spec.starId, `brightness ${spec.starId}`);
                const { evidence: _ignored, alternative, ...rest } = a.d1;
                d1 = { ...rest, evidence: ptr(P.brightness, `/cells/${bi}`, { starId: spec.starId }), alternative };
            }
            return {
                id: a.id, cellId: ac.cellId, starId: spec.starId, sourceEntry: spec.sourceEntry, pairStars: spec.pairStars,
                classification: spec.classification, encodingStatus: spec.encodingStatus, origin: spec.origin,
                pointers: {
                    specs: ptr(P.specs, `/candidates/${si}`, { id: a.id, classification: spec.classification }),
                    register: ptr(P.register, `/rows/${ri}`, { unit: a.id }),
                    nodeOrigins: ptr(P.nodeOrigins, `/units/${ni}`, { unit: a.id }),
                    reconciliation: ptr(P.reconciliation, `/rows/${ci}`, { sourceId: a.id, disposition: rr.disposition }),
                    ...(ref ? { ref001: ptr(P.ref001, `/units/${refIdx}`, { unitId: a.id }) } : {}),
                },
                ref001Unit: ref ? { unitId: ref.unitId, expectedOnRef001: ref.expected.result, note: REF001_NOTE } : null,
                evidence,
                planClauseIds: clauseOwners.get(a.id) || [],
                offPlan: a.offPlan,
                currentMigration: { disposition: rr.disposition, blockers: rr.blockers, unresolvedFields: rr.unresolvedFields },
                register: {
                    researchStatus: rg.researchStatus, valence: rg.valence, domains: rg.domains, conventions: rg.conventions,
                    ownerDecisions: rg.ownerDecisions, anchors: rg.anchors, inProfile: rg.inProfile,
                },
                disputes: (rg.disputes || []).map((id) => { const di = disputeIdx(id); return { id, ...ptr(P.specs, `/disputes/${di}`, { id }) }; }),
                disposition, reasons, fix: a.fix || null, requiresDecision: a.requiresDecision, d1, d3: a.d3, dataNotes,
            };
        });
        const counts = { clauses: clauses.length, existingCandidates: cands.length, byDisposition: {}, gapUnits: gapUnitRows.filter((g) => g.cellId === ac.cellId).length, byCoverage: {}, withFixRecorded: cands.filter((c) => c.fix).length };
        for (const c of cands) counts.byDisposition[c.disposition] = (counts.byDisposition[c.disposition] || 0) + 1;
        for (const c of clauses) counts.byCoverage[c.coverage] = (counts.byCoverage[c.coverage] || 0) + 1;
        return {
            cellId: ac.cellId, lane: ac.lane,
            pointers: {
                planCell: ptr(P.plan, `/cells/${planIdx}`, { cellId: ac.cellId }),
                ledgerCell: ptr(P.ledger, `/cells/${ledIdx}`, { cellId: ac.cellId }),
                ledgerDisputesCell: ptr(P.ledgerDisputes, `/cells/${ledDIdx}`, { cellId: ac.cellId }),
            },
            ledgerAdvisories: ac.ledgerAdvisories,
            counts, clauses, candidates: cands,
        };
    });

    const allCands = cellsOut.flatMap((c) => c.candidates);
    const totals = { clauses: cellsOut.reduce((s, c) => s + c.clauses.length, 0), existingCandidates: allCands.length, byDisposition: {}, gapUnits: gapUnitRows.length, fixesRecorded: fixesOut.length };
    for (const c of allCands) totals.byDisposition[c.disposition] = (totals.byDisposition[c.disposition] || 0) + 1;

    // ---- disputes index
    const dispIds = [];
    for (const c of allCands) for (const d of c.disputes) if (!dispIds.includes(d.id)) dispIds.push(d.id);
    dispIds.sort();
    const disputes = dispIds.map((id) => {
        const di = disputeIdx(id), d = specs.disputes[di];
        return { id, ...ptr(P.specs, `/disputes/${di}`, { id }), kind: d.kind, state: d.state, candidates: allCands.filter((c) => c.disputes.some((x) => x.id === id)).map((c) => c.id) };
    });

    // ---- blockers index
    const blockers = {};
    for (const k of ['D-1', 'D-3', 'D-8']) blockers[k] = allCands.filter((c) => c.register.ownerDecisions.includes(k)).map((c) => c.id);
    blockers.SPEC_ONLY_NOT_EVALUABLE = allCands.filter((c) => c.disposition === 'BLOCKED').map((c) => c.id);

    // ---- Wave 1 pointers
    const wave1 = (u) => {
        const doc = u.file === 'wave1b' ? docs.wave1b : docs.wave1a;
        const i = indexBy(doc.units, (x) => x.unitId === u.unitId, `wave1 unit ${u.unitId}`);
        return { unitId: u.unitId, ...ptr(P[u.file], `/units/${i}`, { unitId: u.unitId, encodeStatus: doc.units[i].encodeStatus }) };
    };
    const inbound = authored.inboundWave1Anchors.map((a) => ({ wave1Unit: wave1(a.wave1Unit), cell: a.cell, line: a.line, clause: a.clause, rule: a.rule }));

    const profiles = docs.tuhoa.profiles.map((p, i) => ({ profileId: p.profileId, status: p.status, ...ptr(P.tuhoa, `/profiles/${i}`, { profileId: p.profileId }) }));

    const h = authored.header;
    return {
        schema: h.schema, about: h.about, author: h.author, method: h.method, releaseAuthority: h.releaseAuthority, scope: h.scope, baselineCommit: h.baselineCommit,
        inputs: inputsOut,
        vocabulary: authored.vocabulary,
        totals,
        fixes: fixesOut,
        cells: cellsOut,
        crossCellAnchors: authored.crossCellAnchors,
        inboundWave1Anchors: inbound,
        duplicates: authored.duplicates,
        disputes,
        blockers,
        d3PerProfile: { profiles, entries: authored.d3PerProfile.entries, rule: authored.d3PerProfile.rule },
        gapUnits: gapUnitRows,
        notAuthored: authored.notAuthored,
        ownerQuestions: authored.ownerQuestions,
    };
}

function starIdentity(s, lib, libIdx, path) {
    const [group, key] = s.field.split('.');
    assert(s.record === `star-library-v2.${lib.starId}`, `star identity record ${s.record}`);
    if (group === 'attributes') {
        assert(Object.prototype.hasOwnProperty.call(lib.attributes, key), `no attribute ${key}`);
        return { record: s.record, field: s.field, ...ptr(path, `/records/${libIdx}/attributes/${key}`, {}) };
    }
    assert(group === 'themes', `star identity group ${group}`);
    const ti = indexBy(lib.themes, (t) => t.key === key, `theme ${key}`);
    return { record: s.record, field: s.field, ...ptr(path, `/records/${libIdx}/themes/${ti}`, { key }) };
}

// ---------- fixes ----------
// Authored paths may name a record by id: /candidates/@ID/..., /rows/@ID/..., /units/@ID/... (index resolved here).
function resolvePath(path, docs) {
    return path.replace(/^\/(candidates|rows|units)\/@([^/]+)/, (m, coll, id) => {
        const key = coll === 'candidates' ? 'id' : 'unit';
        const arr = docs[coll];
        const i = indexBy(arr, (x) => x[key] === id, `${coll} ${id}`);
        return `/${coll}/${i}`;
    });
}
function nodesFromTree(tree, side, rules) {
    // rules: [{path, rule, classId, origin, conventions, withinConventions?, evidence}] in tree order
    const found = [];
    const walk = (n, path) => {
        found.push([path, n]);
        if (LOGICAL.has(n.op)) n.items.forEach((c, i) => walk(c, `${path}.items[${i}]`));
        else if (n.op === 'not') walk(n.item, `${path}.item`);
    };
    walk(tree, '$');
    assert(found.length === rules.length && found.every(([p], i) => p === rules[i].path), 'node-origin rules do not match the patched tree');
    return found.map(([path, n], i) => {
        const r = rules[i];
        const { op, items, item, ...params } = n;
        const out = { side, path, op };
        if (!LOGICAL.has(op) && Object.keys(params).length) out.params = params;
        out.rule = r.rule; out.classId = r.classId; out.origin = r.origin; out.conventions = r.conventions;
        if (r.withinConventions) out.withinConventions = r.withinConventions;
        out.evidence = r.evidence;
        return out;
    });
}
function buildFix(f, docs, P) {
    // The patched SPECS tree (needed to derive node-origin params) comes from this fix's own condition replacement.
    const condOp = f.specsPatch.find((o) => /\/condition$/.test(o.path) && o.op === 'replace' && !/nodeLocators/.test(o.path));
    const out = {};
    const work = { specs: clone(docs.specs), nodeOrigins: clone(docs.nodeOrigins), register: clone(docs.register) };
    const expand = (key, docKey) => {
        const ops = [];
        for (const raw of f[key]) {
            const path = resolvePath(raw.path, work[docKey]);
            let op;
            if (raw.op === 'test') op = { op: 'test', path, value: clone(getAt(work[docKey], path)) };
            else if (raw.op === 'remove') op = { op: 'remove', path };
            else {
                let value = raw.value;
                if (raw.nodesFromCondition) value = nodesFromTree(condOp.value, 'condition', raw.nodesFromCondition);
                op = { op: raw.op, path, value };
            }
            ops.push(op);
            applyOp(work[docKey], op);
        }
        return ops;
    };
    for (const k of ['id', 'candidate', 'kind', 'missing', 'literal']) out[k] = f[k];
    out.specsPatch = expand('specsPatch', 'specs');
    out.nodeOriginsPatch = expand('nodeOriginsPatch', 'nodeOrigins');
    out.registerPatch = expand('registerPatch', 'register');
    for (const k of ['retiredLocators', 'splitTo', 'secondaryCellAnchor', 'effect', 'requiresDecision', 'stillBlocked', 'evidence']) if (k in f) out[k] = f[k];
    out.targets = { specs: P.specs, nodeOrigins: P.nodeOrigins, register: P.register };
    return out;
}

// ---------- CLI ----------
export const serialize = (doc) => JSON.stringify(doc, null, 1) + '\n';
export function buildFromDisk() {
    const authored = JSON.parse(readFileSync(join(PACKET, 'inventory.authored.json'), 'utf8'));
    return build(authored, loadInputs(authored));
}
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    const text = serialize(buildFromDisk());
    const target = join(PACKET, 'migration-inventory.json');
    if (process.argv.includes('--check')) {
        const have = readFileSync(target, 'utf8').replace(/\r\n/g, '\n');
        if (have !== text) {
            let i = 0; while (i < have.length && have[i] === text[i]) i++;
            console.error(`build-inventory --check FAILED: migration-inventory.json differs from the rebuilt file at offset ${i}`);
            console.error('  committed: ' + JSON.stringify(have.slice(Math.max(0, i - 60), i + 80)));
            console.error('  rebuilt:   ' + JSON.stringify(text.slice(Math.max(0, i - 60), i + 80)));
            process.exit(1);
        }
        console.log(`build-inventory --check: PASS (${text.length} bytes reproduced)`);
    } else {
        writeFileSync(target, text);
        console.log(`wrote migration-inventory.json (${text.length} bytes)`);
    }
}
