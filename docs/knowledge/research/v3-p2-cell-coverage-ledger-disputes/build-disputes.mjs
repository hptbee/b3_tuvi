#!/usr/bin/env node
// Supplementary dispute packet for the frozen 168-cell coverage ledger (LEDGER_REVIEW LR-01..LR-04). Research only:
// it maps recorded disputes, dispositions, unit dispute ids and contextual SPECS candidates to cells and copies their
// evidence pointers; it never writes, infers or summarises a meaning. The frozen ledger is read, never edited.
// Run from anywhere:  node docs/knowledge/research/v3-p2-cell-coverage-ledger-disputes/build-disputes.mjs [--check]
//   (no flag)  regenerate cell-disputes.generated.json and summary.generated.json
//   --check    exit 1 when an input pin changed or a committed generated file differs from a fresh build
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';

export const ROOT = new URL('../../../../', import.meta.url);
export const PACKET = 'docs/knowledge/research/v3-p2-cell-coverage-ledger-disputes';
export const METHOD = `${PACKET}/method.authored.json`;
export const CELLS = `${PACKET}/cell-disputes.generated.json`;
export const SUMMARY = `${PACKET}/summary.generated.json`;
export const CONFIG = 'scripts/research/research-ci.config.json';
export const lfText = (p) => readFileSync(new URL(p, ROOT), 'utf8').replace(/\r\n/g, '\n');
export const readJson = (p) => JSON.parse(lfText(p));
export const sha256 = (s) => createHash('sha256').update(s, 'utf8').digest('hex');
export const serialize = (x) => JSON.stringify(x, null, 1) + '\n';
export const spanSha = (text, a, b) => sha256(text.split('\n').slice(a - 1, b).join('\n'));

const at = (path, pointer, assert) => ({ path, pointer, assert });
const eqv = (path, pointer, equals) => ({ path, pointer, equals });
const sortObj = (o) => Object.fromEntries(Object.entries(o).sort(([a], [b]) => a.localeCompare(b)));
const uniqSorted = (xs) => [...new Set(xs)].sort();
const RANK = { VERIFIED_OWN_ENTRY: 7, VERIFIED_NAMED_UNSECTIONED: 6, VERIFIED_COSTAR_MENTION: 5,
    REJECTED_OTHER_STAR_ENTRY: 4, REJECTED_UNNAMED_UNSECTIONED: 3, REJECTED_OTHER_PALACE_SECTION: 2, REJECTED_BROAD_CITED_SPAN: 1 };
export const VERDICTS = Object.keys(RANK);
export const isVerified = (v) => v.startsWith('VERIFIED_');
/** OWN: the cited line is inside this star's own entry of this palace; NAMED: the line only names the star (a co-host clause of another entry, or an unsectioned text naming star and palace). */
export const tierOf = (v) => (v === 'VERIFIED_OWN_ENTRY' ? 'OWN' : v === 'VERIFIED_COSTAR_MENTION' || v === 'VERIFIED_NAMED_UNSECTIONED' ? 'NAMED' : null);
/** J2 entry key of a line, used to detect a cited span that covers more than one entry (a context span). */
export const entryKey = (h) => (h.region === 'SECTION' ? `${h.palaceId}/${h.entry === 'HEADING' ? 'INTRO' : h.entry}` : h.region);

/** Reads every input; `read`/`text` are injectable so tests can tamper with copies. */
export function loadInputs(read = readJson, text = lfText) {
    const method = read(METHOD), i = method.inputs;
    const kri = read(i.knowledgeRecordIndex);
    const recordFiles = Object.fromEntries(kri.recordFiles.map((f) => [f, read(f)]));
    const specs = read(i.contextualSpecs);
    return { method, kri, recordFiles, specs, frozen: read(i.frozenLedger), frozenMethod: read(i.frozenLedgerMethod),
        review: read(i.ledgerReview), starSpecs: read(i.starSpecs), dispositions: read(i.dispositions), config: read(CONFIG),
        j2Text: text(i.j2), text };
}

export function checkPins(method, text = lfText) {
    const problems = [];
    const want = Object.keys(method.inputs).sort(), have = Object.keys(method.inputSha256LF).sort();
    if (JSON.stringify(want) !== JSON.stringify(have)) problems.push('inputSha256LF keys differ from inputs');
    for (const [k, p] of Object.entries(method.inputs)) if (sha256(text(p)) !== method.inputSha256LF[k]) problems.push(`input pin changed: ${k} ${p}`);
    return problems;
}

// ---------- J2 line attribution (lineAttribution in the method) ----------
export function parseJ2(method, j2Text) {
    const L = j2Text.split('\n'), head = new RegExp(method.palaceSectionHeading);
    const byHanzi = Object.fromEntries(Object.entries(method.palaceSectionHanzi).map(([id, h]) => [h, id]));
    const tok = Object.fromEntries(method.j2StarOrder.map((s) => [method.starTokens[s][0], s]));
    const headings = {};
    L.forEach((t, n) => { const m = head.exec(t); if (m) { const id = byHanzi[m[1]]; if (id in headings) throw Error(`J2: duplicate heading ${id}`); headings[id] = n + 1; } });
    if (JSON.stringify(headings) !== JSON.stringify(method.j2HeadingLines)) throw Error(`J2 heading lines differ from method: ${JSON.stringify(headings)}`);
    const order = Object.entries(headings).sort(([, a], [, b]) => a - b);
    const home = new Array(L.length + 1).fill(null);
    for (let n = 1; n < order[0][1]; n++) home[n] = { region: 'GENERAL' };
    for (let n = method.j2FooterLine; n <= L.length; n++) home[n] = { region: 'FOOTER' };
    const menhMajor = {}, continuations = [];
    order.forEach(([palaceId, start], k) => {
        const end = k + 1 < order.length ? order[k + 1][1] - 1 : method.j2FooterLine - 1;
        home[start] = { region: 'SECTION', palaceId, entry: 'HEADING' };
        let cur = null, last = -1;
        for (let n = start + 1; n <= end; n++) {
            const t = L[n - 1], trimmed = t.replace(/[\s​]+/g, '');
            if (palaceId === 'menh') {
                if (/^[一-鿿]{2}$/.test(trimmed)) {
                    cur = tok[trimmed] ?? 'NON_MAJOR';
                    if (cur !== 'NON_MAJOR') { const r = method.j2StarOrder.indexOf(cur); if (r <= last) throw Error(`J2 Mệnh heading out of order at ${n}`); last = r; menhMajor[cur] = n; }
                }
            } else {
                const major = method.j2StarOrder.find((s) => t.startsWith(method.starTokens[s][0]));
                if (major && !(cur && t.startsWith(`${method.starTokens[major][0]}同`))) {
                    const r = method.j2StarOrder.indexOf(major);
                    if (r <= last) throw Error(`J2 ${palaceId} entry ${major} out of order at ${n}`);
                    last = r; cur = major;
                } else if (major) {
                    // Pair clause 'X同…' continuing the open entry. Ambiguous when X could still open its own entry (not yet seen in order).
                    continuations.push({ line: n, palaceId, token: method.starTokens[major][0], star: major, continues: cur, ambiguous: method.j2StarOrder.indexOf(major) > last });
                } else if (method.supportingEntryPrefixes.some((p) => t.startsWith(p))) { cur = 'NON_MAJOR'; last = 99; }
            }
            home[n] = { region: 'SECTION', palaceId, entry: cur ?? 'INTRO' };
        }
    });
    if (JSON.stringify(menhMajor) !== JSON.stringify(method.j2MenhMajorHeadingLines)) throw Error(`J2 Mệnh major headings differ from method: ${JSON.stringify(menhMajor)}`);
    // For each continuation: would reading it as an entry instead break the section (a later entry of the same star,
    // or a next entry that is earlier in j2StarOrder)? Recorded so the ambiguous ones can be audited.
    for (const c of continuations) {
        let next = null, dup = false;
        for (let n = c.line + 1; n < L.length && home[n]?.palaceId === c.palaceId; n++) {
            if (home[n].entry !== home[n - 1].entry && home[n].entry !== 'NON_MAJOR') { if (!next) next = home[n].entry; if (home[n].entry === c.star) dup = true; }
        }
        c.nextEntry = next;
        c.entryReadingBreaksOrder = dup || (next !== null && method.j2StarOrder.indexOf(next) < method.j2StarOrder.indexOf(c.star));
    }
    for (const c of continuations) if (c.ambiguous && !c.entryReadingBreaksOrder) throw Error(`J2 ${c.line}: ${c.token}同 could open its own entry without breaking the section order`);
    const ambiguous = continuations.filter((c) => c.ambiguous).map((c) => c.line);
    if (JSON.stringify(ambiguous) !== JSON.stringify(method.j2AmbiguousPairContinuationLines)) throw Error(`J2 ambiguous pair continuations differ from method: ${JSON.stringify(ambiguous)}`);
    return { lines: L, home, continuations };
}

const names = (text, tokens) => tokens.some((t) => text.includes(t));
/** Verdict for one cited line of a file (J2 parsed, or unsectioned) against one cell. */
export function lineVerdict(method, j2, isJ2, lineText, n, palaceId, starId) {
    const star = method.starTokens[starId], palace = method.palaceTokens[palaceId];
    if (isJ2) {
        const h = j2.home[n];
        if (!h) throw Error(`J2 line ${n} outside the file`);
        if (h.region === 'SECTION') {
            if (h.palaceId !== palaceId) return 'REJECTED_OTHER_PALACE_SECTION';
            if (h.entry === starId) return 'VERIFIED_OWN_ENTRY';
            return names(lineText, star) ? 'VERIFIED_COSTAR_MENTION' : 'REJECTED_OTHER_STAR_ENTRY';
        }
    }
    return names(lineText, star) && names(lineText, palace) ? 'VERIFIED_NAMED_UNSECTIONED' : 'REJECTED_UNNAMED_UNSECTIONED';
}

/** Cell of a SPECS candidate id CSI-v<n>-<starId>-<palaceId>-<nn>; null when it does not parse. */
export function csiCell(candidateId, palaces) {
    const m = /^CSI-v\d+-(.+)-(\d+)$/.exec(candidateId);
    if (!m) return null;
    for (const p of palaces) if (m[1].endsWith(`-${p}`)) return `${p}:${m[1].slice(0, -p.length - 1)}`;
    return null;
}

export function buildPacket(inputs) {
    const { method, kri, recordFiles, specs, frozen, frozenMethod, review, starSpecs, dispositions, config, j2Text, text } = inputs, i = method.inputs;
    const j2 = parseJ2(method, j2Text);
    const fileHash = new Map(), fileLines = new Map(), derivedPins = {};
    const hashOf = (p) => { if (!fileHash.has(p)) { const t = text(p); fileHash.set(p, sha256(t)); fileLines.set(p, t.split('\n')); derivedPins[p] = sha256(t); } return fileHash.get(p); };
    const j2Hash = hashOf(i.j2);
    const problems = [];
    const spanOk = (p, a, b, want, where) => { hashOf(p); const got = sha256(fileLines.get(p).slice(a - 1, b).join('\n')); if (got !== want) problems.push(`${where}: span hash mismatch ${p}:${a}-${b}`); };

    // SPECS witness files: identity by LF hash; every dispute evidence span hash-verifies.
    const witness = {};
    for (const [k, s] of Object.entries(specs.sources)) { const h = hashOf(s.path); if (h !== s.fileLfSha256) problems.push(`SPECS source ${k} file hash differs`); witness[k] = { path: s.path, hash: h }; }
    specs.disputes.forEach((d, n) => (d.evidence || []).forEach((e, k) => {
        if (!witness[e.source]) { problems.push(`SPECS ${d.id} evidence ${k}: unknown source ${e.source}`); return; }
        spanOk(witness[e.source].path, e.startLine, e.endLine, e.lfSha256, `SPECS /disputes/${n}/evidence/${k}`);
    }));
    const specsDisputeIndex = new Map(specs.disputes.map((d, n) => [d.id, n]));
    const verdictFor = (path, line, cell) => lineVerdict(method, j2, hashOf(path) === j2Hash, fileLines.get(path)[line - 1] ?? '', line, cell.palaceId, cell.starId);

    // Cells from the frozen ledger, with their KRI record spans.
    const kriCell = new Map(kri.cells.map((c, n) => [c.cellId, { c, n }]));
    const kriRecord = new Map(kri.records.map((r, n) => [r.recordId, n]));
    const recordCell = new Map();
    const cells = frozen.cells.map((fc, idx) => {
        const cell = { cellId: fc.cellId, palaceId: fc.palaceId, starId: fc.starId, spans: [], idx, fc };
        const k = kriCell.get(fc.cellId);
        if (k) for (const id of k.c.recordIds) {
            recordCell.set(id, cell);
            const r = kri.records[kriRecord.get(id)], j = recordFiles[r.file].records.findIndex((x) => x.recordId === id);
            (recordFiles[r.file].records[j].sourceReferences || []).forEach((s, q) => {
                const l = s.location;
                if (!l || !Number.isInteger(l.startLine) || !Number.isInteger(l.endLine)) return;
                spanOk(l.path, l.startLine, l.endLine, l.sha256, `${id} sourceReferences/${q}`);
                cell.spans.push({ recordId: id, path: l.path, hash: hashOf(l.path), startLine: l.startLine, endLine: l.endLine,
                    evidence: at(r.file, `/records/${j}/sourceReferences/${q}/location`, { path: l.path, startLine: l.startLine, endLine: l.endLine, sha256: l.sha256 }) });
            });
        }
        return cell;
    });

    /** Candidate overlaps of one line span with a cell's record spans, each adjudicated line by line. */
    function overlaps(cell, path, a, b) {
        const h = hashOf(path), out = [];
        const broad = h === j2Hash && new Set(Array.from({ length: b - a + 1 }, (_, q) => entryKey(j2.home[a + q]))).size > 1;
        for (const s of cell.spans) {
            if (s.hash !== h || s.startLine > b || a > s.endLine) continue;
            const lines = {};
            for (let n = Math.max(a, s.startLine); n <= Math.min(b, s.endLine); n++) lines[n] = broad ? 'REJECTED_BROAD_CITED_SPAN' : verdictFor(path, n, cell);
            const best = Object.values(lines).reduce((m, v) => (RANK[v] > RANK[m] ? v : m));
            out.push({ recordId: s.recordId, recordSpan: s.evidence, lines, verdict: best });
        }
        return out;
    }
    const bestOf = (vs) => vs.reduce((m, v) => (m === null || RANK[v] > RANK[m] ? v : m), null);

    // SPECS affects links (review of PR #276): /disputes[].affects names candidate ids CSI-v<n>-<starId>-<palaceId>-<nn>.
    const candIndex = new Map(specs.candidates.map((c, n) => [c.id, n]));
    const affectsByCell = new Map();
    specs.disputes.forEach((d, n) => (d.affects || []).forEach((cid, k) => {
        const cellId = csiCell(cid, frozen.palaceOrder);
        if (!cellId) { problems.push(`SPECS /disputes/${n}/affects/${k}: unparsable candidate id ${cid}`); return; }
        if (!affectsByCell.has(cellId)) affectsByCell.set(cellId, new Map());
        const m = affectsByCell.get(cellId);
        if (!m.has(d.id)) m.set(d.id, { id: d.id, kind: d.kind, state: d.state, evidence: at(i.contextualSpecs, `/disputes/${n}`, { id: d.id, kind: d.kind, state: d.state }), links: [] });
        const c = candIndex.get(cid);
        m.get(d.id).links.push({ candidateId: cid, evidence: eqv(i.contextualSpecs, `/disputes/${n}/affects/${k}`, cid),
            candidate: c === undefined ? null : at(i.contextualSpecs, `/candidates/${c}`, { id: cid }) });
    }));

    const rows = cells.map((cell) => {
        const { fc } = cell;
        // SPECS_DISPUTE (LR-01)
        const verified = [], rejected = [];
        specs.disputes.forEach((d, n) => {
            if (d.state !== 'OPEN') return;
            const ov = [];
            (d.evidence || []).forEach((e, k) => {
                for (const o of overlaps(cell, witness[e.source].path, e.startLine, e.endLine)) ov.push({ evidenceIndex: k,
                    cited: at(i.contextualSpecs, `/disputes/${n}/evidence/${k}`, { source: e.source, startLine: e.startLine, endLine: e.endLine, lfSha256: e.lfSha256 }), ...o });
            });
            if (!ov.length) return;
            const best = bestOf(ov.map((o) => o.verdict));
            const entry = { id: d.id, kind: d.kind, state: d.state, verdict: best, tier: tierOf(best), evidence: at(i.contextualSpecs, `/disputes/${n}`, { id: d.id, kind: d.kind, state: d.state }), overlaps: ov };
            (isVerified(best) ? verified : rejected).push(entry);
        });
        const ownEntryOutside = specs.disputes.filter((d) => d.state === 'OPEN' && !verified.some((v) => v.id === d.id) && (d.evidence || []).some((e) =>
            witness[e.source].hash === j2Hash && Array.from({ length: e.endLine - e.startLine + 1 }, (_, q) => e.startLine + q)
                .some((n) => j2.home[n]?.region === 'SECTION' && j2.home[n].palaceId === cell.palaceId && j2.home[n].entry === cell.starId)))
            .map((d) => ({ id: d.id, kind: d.kind, evidence: at(i.contextualSpecs, `/disputes/${specsDisputeIndex.get(d.id)}`, { id: d.id, kind: d.kind }) }));

        // DISPOSITION (LR-02)
        const disp = [], dispRejected = [];
        const scan = (list, base, kind) => list.forEach((d, n) => {
            const via = [], ev = [kind === 'DISPOSITION' ? at(i.dispositions, `${base}/${n}`, { dispositionId: d.dispositionId, disposition: d.disposition }) : at(i.dispositions, `${base}/${n}`, { topic: d.topic })];
            (d.recordIds || []).forEach((r, k) => { if (recordCell.get(r) === cell) { if (!via.includes('RECORD_ID')) via.push('RECORD_ID'); ev.push(eqv(i.dispositions, `${base}/${n}/recordIds/${k}`, r)); } });
            const spanOv = [];
            for (const key of ['exactSourceSpans', 'evidence']) (Array.isArray(d[key]) ? d[key] : []).forEach((s, k) => {
                if (!s || typeof s.path !== 'string' || !Number.isInteger(s.startLine)) return;
                spanOk(s.path, s.startLine, s.endLine, s.sha256, `dispositions ${base}/${n}/${key}/${k}`);
                for (const o of overlaps(cell, s.path, s.startLine, s.endLine)) spanOv.push({ cited: at(i.dispositions, `${base}/${n}/${key}/${k}`, { path: s.path, startLine: s.startLine, endLine: s.endLine, sha256: s.sha256 }), ...o });
            });
            const spanTier = bestOf(spanOv.map((o) => o.verdict));
            if (spanTier && tierOf(spanTier)) via.push(`SOURCE_SPAN_${tierOf(spanTier)}`);
            const tier = via.includes('RECORD_ID') || via.includes('SOURCE_SPAN_OWN') ? 'OWN' : via.length ? 'NAMED' : null;
            const item = { id: d.dispositionId ?? `p1Followups/${n}`, kind, disposition: d.disposition ?? null, topic: d.topic, via, tier, evidence: ev, spanOverlaps: spanOv };
            if (via.length) disp.push(item); else if (spanOv.length) dispRejected.push(item);
        });
        scan(dispositions.dispositions, '/dispositions', 'DISPOSITION');
        scan(dispositions.p1Followups || [], '/p1Followups', 'P1_FOLLOWUP');

        // UNIT_DISPUTE_IDS (LR-04)
        const unitIds = new Map();
        let units = 0;
        starSpecs.units.forEach((u, n) => {
            if (u.starId !== cell.starId || u.palace !== cell.palaceId) return;
            units++;
            (u.disputes || []).forEach((id, k) => {
                if (!unitIds.has(id)) { const s = specsDisputeIndex.get(id), d = specs.disputes[s];
                    unitIds.set(id, { id, kind: d?.kind ?? null, state: d?.state ?? null, evidence: d ? at(i.contextualSpecs, `/disputes/${s}`, { id, kind: d.kind, state: d.state }) : null, units: [] }); }
                unitIds.get(id).units.push({ unitId: u.unitId, evidence: eqv(i.starSpecs, `/units/${n}/disputes/${k}`, id) });
            });
        });
        for (const v of unitIds.values()) if (!v.evidence) problems.push(`${cell.cellId}: unit dispute id ${v.id} not in SPECS`);

        // CANDIDATE_SPECS (LR-03)
        const cands = [];
        specs.candidates.forEach((c, n) => { if (c.starId === cell.starId && c.palaceRole === cell.palaceId) cands.push({ id: c.id, classification: c.classification,
            evidence: at(i.contextualSpecs, `/candidates/${n}`, { id: c.id, starId: c.starId, palaceRole: c.palaceRole, classification: c.classification }) }); });
        const byClass = sortObj(cands.reduce((o, c) => ((o[c.classification] = (o[c.classification] || 0) + 1), o), {}));

        const sortById = (a, b) => a.id.localeCompare(b.id);
        // SPECS_AFFECTS (advisory; not folded into DISPUTED_CORRECTED)
        const aff = [...(affectsByCell.get(cell.cellId)?.values() ?? [])].sort(sortById);
        const ownIds = new Set(verified.filter((d) => d.tier === 'OWN').map((d) => d.id));
        const beyond = aff.filter((d) => !ownIds.has(d.id) && !unitIds.has(d.id)).map((d) => d.id);
        const affects = { state: !aff.length ? 'NONE' : beyond.length ? 'AFFECTS_LINK_ONLY' : 'CONFIRMED_BY_OVERLAP', ids: aff.map((d) => d.id), affectsOnlyIds: beyond, items: aff };
        verified.sort(sortById); rejected.sort(sortById);
        const own = verified.filter((d) => d.tier === 'OWN'), named = verified.filter((d) => d.tier === 'NAMED');
        const specsState = own.length ? 'VERIFIED_OWN_PASSAGE' : named.length ? 'VERIFIED_NAMED_ONLY' : rejected.length ? 'REJECTED_OVERLAP_ONLY' : 'NO_OVERLAP';
        const dispOwn = disp.filter((d) => d.tier === 'OWN'), dispNamed = disp.filter((d) => d.tier === 'NAMED');
        const unitList = [...unitIds.values()].sort(sortById);
        const families = [], namedFamilies = [];
        if (fc.DISPUTED.state === 'DISPUTED') families.push('FROZEN_LEDGER');
        if (own.length) families.push('SPECS_DISPUTE');
        if (dispOwn.length) families.push('DISPOSITION');
        if (unitList.length) families.push('UNIT_DISPUTE_IDS');
        if (named.length) namedFamilies.push('SPECS_DISPUTE');
        if (dispNamed.length) namedFamilies.push('DISPOSITION');
        const corrected = families.length ? 'DISPUTED' : namedFamilies.length ? 'DISPUTED_NAMED_ONLY' : 'NONE_RECORDED';
        return {
            cellId: cell.cellId, palaceId: cell.palaceId, starId: cell.starId,
            frozenLedger: {
                DISPUTED: { state: fc.DISPUTED.state, tags: fc.DISPUTED.tags, evidence: at(i.frozenLedger, `/cells/${cell.idx}/DISPUTED`, { state: fc.DISPUTED.state }) },
                UNIT_AUTHORED: { state: fc.UNIT_AUTHORED.state, unitCount: fc.UNIT_AUTHORED.unitCount, evidence: at(i.frozenLedger, `/cells/${cell.idx}/UNIT_AUTHORED`, { state: fc.UNIT_AUTHORED.state, unitCount: fc.UNIT_AUTHORED.unitCount }) },
            },
            recordSpans: cell.spans.map((s) => ({ recordId: s.recordId, evidence: s.evidence })),
            SPECS_DISPUTE: { state: specsState, disputeIds: own.map((d) => d.id), namedOnlyIds: named.map((d) => d.id), rejectedIds: rejected.map((d) => d.id), verified, rejected,
                ownEntryOutsideRecordSpans: ownEntryOutside },
            DISPOSITION: { state: dispOwn.length ? 'RECORDED' : dispNamed.length ? 'NAMED_ONLY' : 'NONE_RECORDED', ids: dispOwn.map((d) => d.id), namedOnlyIds: dispNamed.map((d) => d.id),
                items: disp, rejected: dispRejected },
            UNIT_DISPUTE_IDS: { state: !units ? 'NO_UNITS' : unitList.length ? 'PRESENT' : 'NONE', unitCount: units, ids: unitList.map((d) => d.id), items: unitList },
            CANDIDATE_SPECS: { state: cands.length ? 'CANDIDATES' : 'NONE', count: cands.length, byClassification: byClass, candidates: cands },
            SPECS_AFFECTS: affects,
            DISPUTED_CORRECTED: { state: corrected, frozenState: fc.DISPUTED.state, changed: corrected !== fc.DISPUTED.state, signalFamilies: families, namedOnlyFamilies: namedFamilies,
                disputeIds: uniqSorted([...own.map((d) => d.id), ...unitList.map((d) => d.id)]), dispositionIds: dispOwn.map((d) => d.id),
                namedOnlyDisputeIds: named.map((d) => d.id).filter((id) => !unitIds.has(id)), namedOnlyDispositionIds: dispNamed.map((d) => d.id),
                advisory: affects.state === 'AFFECTS_LINK_ONLY' ? 'AFFECTS_LINK_ONLY' : null, affectsOnlyIds: beyond },
        };
    });
    if (problems.length) throw Error(problems.join('\n'));

    const packet = { schema: 'b3.v3-p2-cell-coverage-ledger-disputes/1', scope: 'RESEARCH_ONLY', releaseAuthority: 'NONE', method: 'NONE', meaningAuthored: false,
        baselineCommit: method.baselineCommit, methodRef: METHOD, frozenLedgerRef: i.frozenLedger,
        latestDispositionsRef: eqv(CONFIG, '/latestDispositions/file', i.dispositions),
        frozenInputAgreement: ['knowledgeRecordIndex', 'starSpecs'].map((k) => eqv(i.frozenLedgerMethod, `/inputSha256LF/${k}`, method.inputSha256LF[k])),
        derivedFilePins: sortObj(derivedPins), cells: rows };
    return { packet, summary: summarize(rows, { specs, review, method, j2 }) };
}

/** Informational: how the cells that SPECS candidates link to a dispute (candidates[].disputes) fall under the overlap method. */
function crossCheck(disputeIndex) {
    const counts = {}, notOwn = [];
    for (const d of disputeIndex) for (const c of d.candidateLinkedCells) {
        const k = d.ownPassageCells.includes(c) ? 'OWN_PASSAGE' : d.namedOnlyCells.includes(c) ? 'NAMED_ONLY' : d.rejectedOverlapCells.includes(c) ? 'REJECTED_OVERLAP' : 'NO_OVERLAP_WITH_RECORD_SPANS';
        counts[k] = (counts[k] || 0) + 1;
        if (k !== 'OWN_PASSAGE') notOwn.push({ disputeId: d.id, cellId: c, result: k });
    }
    return { note: 'Not a signal of this packet; candidate links are a second, independent cell mapping kept for comparison.', counts: sortObj(counts), notOwnPassage: notOwn };
}

const AXES = ['SPECS_DISPUTE', 'DISPOSITION', 'UNIT_DISPUTE_IDS', 'CANDIDATE_SPECS', 'SPECS_AFFECTS', 'DISPUTED_CORRECTED'];
const tally = (rows, axis) => sortObj(rows.reduce((o, r) => ((o[r[axis].state] = (o[r[axis].state] || 0) + 1), o), {}));
/** Advisory affects links: each (dispute, cell) link classified by what the overlap method found for that cell. */
function affectsSummary(rows) {
    const counts = {}, cellsOut = [];
    for (const r of rows) {
        const per = {};
        for (const d of r.SPECS_AFFECTS.items) {
            const k = r.SPECS_DISPUTE.disputeIds.includes(d.id) ? 'OWN_PASSAGE' : r.UNIT_DISPUTE_IDS.ids.includes(d.id) ? 'UNIT_DISPUTE_ID'
                : r.SPECS_DISPUTE.namedOnlyIds.includes(d.id) ? 'NAMED_ONLY' : r.SPECS_DISPUTE.rejectedIds.includes(d.id) ? 'REJECTED_OVERLAP' : 'NO_OVERLAP_WITH_RECORD_SPANS';
            counts[k] = (counts[k] || 0) + 1;
            if (k !== 'OWN_PASSAGE' && k !== 'UNIT_DISPUTE_ID') per[d.id] = k;
        }
        if (r.SPECS_AFFECTS.state === 'AFFECTS_LINK_ONLY') cellsOut.push({ cellId: r.cellId, corrected: r.DISPUTED_CORRECTED.state, affectsOnly: per });
    }
    return { note: 'Advisory. SPECS /disputes[].affects names the candidates a dispute bears on; a cell is AFFECTS_LINK_ONLY when such a dispute is not already an OWN-tier or unit signal of the cell. Not folded into DISPUTED_CORRECTED.',
        links: rows.reduce((n, r) => n + r.SPECS_AFFECTS.items.length, 0), linksByOverlapResult: sortObj(counts), affectsLinkOnlyCells: cellsOut };
}

/** LOW review item: occurrences of forms the literal token matcher does not read, in J2 lines cited by SPECS disputes, and
 *  the rejected (cell, line) verdicts whose line holds an alias form of that cell's star. */
function literalMisses(rows, method, j2) {
    const forms = method.literalMatcherUnmatchedForms;
    const cited = new Set();
    for (const r of rows) for (const d of [...r.SPECS_DISPUTE.verified, ...r.SPECS_DISPUTE.rejected]) for (const o of d.overlaps) if (o.cited.assert.source === 'J2') for (const n of Object.keys(o.lines)) cited.add(Number(n));
    const occurrences = {};
    for (const [form, stars] of Object.entries(forms)) {
        let occ = 0; const lines = [];
        for (const n of [...cited].sort((a, b) => a - b)) { const c = j2.lines[n - 1].split(form).length - 1; if (c) { occ += c; lines.push(n); } }
        occurrences[form] = { stars, citedLinesWithForm: lines.length, occurrences: occ, lines };
    }
    const rejectedWithAlias = [];
    for (const r of rows) for (const d of r.SPECS_DISPUTE.rejected) for (const o of d.overlaps) {
        if (o.cited.assert.source !== 'J2') continue;
        for (const [n, v] of Object.entries(o.lines)) {
            if (v !== 'REJECTED_OTHER_STAR_ENTRY') continue;
            const hit = Object.entries(forms).filter(([f, s]) => s.includes(r.starId) && j2.lines[Number(n) - 1].includes(f)).map(([f]) => f);
            if (hit.length) rejectedWithAlias.push({ cellId: r.cellId, disputeId: d.id, line: Number(n), forms: hit });
        }
    }
    return { note: 'Counts over distinct J2 lines that are candidate-overlap lines of SPECS disputes. 日 and 月 are single characters that also occur in non-star words (日生, 月 as month), so their counts are upper bounds.',
        citedLines: cited.size, occurrences, rejectedLinesWithAliasOfCellStar: rejectedWithAlias.length,
        rejectedCellDisputePairsWithAlias: [...new Set(rejectedWithAlias.map((x) => `${x.cellId}|${x.disputeId}`))].length, rejectedWithAlias };
}

export function summarize(rows, { specs, review, method, j2 }) {
    const i = method.inputs;
    const pairVerdicts = {}, lineVerdicts = {};
    for (const r of rows) for (const d of [...r.SPECS_DISPUTE.verified, ...r.SPECS_DISPUTE.rejected]) {
        pairVerdicts[d.verdict] = (pairVerdicts[d.verdict] || 0) + 1;
        for (const o of d.overlaps) for (const v of Object.values(o.lines)) lineVerdicts[v] = (lineVerdicts[v] || 0) + 1;
    }
    const raw = rows.filter((r) => r.SPECS_DISPUTE.state !== 'NO_OVERLAP');
    const candidateLinked = {};
    specs.candidates.forEach((c) => (c.disputes || []).forEach((id) => { (candidateLinked[id] ||= new Set()).add(`${c.palaceRole}:${c.starId}`); }));
    const disputeIndex = specs.disputes.map((d, n) => ({ id: d.id, kind: d.kind, state: d.state, evidence: at(i.contextualSpecs, `/disputes/${n}`, { id: d.id, kind: d.kind, state: d.state }),
        ownPassageCells: rows.filter((r) => r.SPECS_DISPUTE.disputeIds.includes(d.id)).map((r) => r.cellId),
        namedOnlyCells: rows.filter((r) => r.SPECS_DISPUTE.namedOnlyIds.includes(d.id)).map((r) => r.cellId),
        rejectedOverlapCells: rows.filter((r) => r.SPECS_DISPUTE.rejectedIds.includes(d.id)).map((r) => r.cellId),
        unitCells: rows.filter((r) => r.UNIT_DISPUTE_IDS.ids.includes(d.id)).map((r) => r.cellId),
        candidateLinkedCells: [...(candidateLinked[d.id] || [])].sort() }));
    const reviewCells = new Map(review.cells.map((c, n) => [c.cellId, { c, n }]));
    const menh = rows.filter((r) => r.palaceId === 'menh').map((r) => {
        const rc = reviewCells.get(r.cellId), reviewIds = rc ? rc.c.disputes.specsDisputes.map((d) => d.id) : null;
        return { cellId: r.cellId, frozenDisputed: r.frozenLedger.DISPUTED.state, correctedDisputed: r.DISPUTED_CORRECTED.state, specsDisputeIds: r.SPECS_DISPUTE.disputeIds,
            namedOnlyIds: r.SPECS_DISPUTE.namedOnlyIds, rejectedOverlapIds: r.SPECS_DISPUTE.rejectedIds, dispositionIds: r.DISPOSITION.ids, unitDisputeIds: r.UNIT_DISPUTE_IDS.ids, affectsOnlyIds: r.SPECS_AFFECTS.affectsOnlyIds, candidateSpecs: r.CANDIDATE_SPECS.count,
            unitAuthored: r.frozenLedger.UNIT_AUTHORED.state,
            reviewPacketSpecsDisputes: rc ? { ids: reviewIds, sameSetAsThisPacket: JSON.stringify([...reviewIds].sort()) === JSON.stringify(r.SPECS_DISPUTE.disputeIds),
                evidence: at(i.ledgerReview, `/cells/${rc.n}`, { cellId: r.cellId }) } : null };
    });
    return {
        schema: 'b3.v3-p2-cell-coverage-ledger-disputes.summary/1', scope: 'RESEARCH_ONLY', releaseAuthority: 'NONE', baselineCommit: method.baselineCommit,
        cells: rows.length,
        perAxis: Object.fromEntries(AXES.map((a) => [a, tally(rows, a)])),
        frozenDisputed: tally(rows.map((r) => ({ x: { state: r.frozenLedger.DISPUTED.state } })), 'x'),
        overlapAdjudication: {
            rawOverlapCells: raw.length,
            rawOverlapCellsFrozenNoneRecorded: raw.filter((r) => r.frozenLedger.DISPUTED.state === 'NONE_RECORDED').length,
            ownPassageCells: rows.filter((r) => r.SPECS_DISPUTE.state === 'VERIFIED_OWN_PASSAGE').length,
            ownPassageCellsFrozenNoneRecorded: rows.filter((r) => r.SPECS_DISPUTE.state === 'VERIFIED_OWN_PASSAGE' && r.frozenLedger.DISPUTED.state === 'NONE_RECORDED').length,
            namedOnlyCells: rows.filter((r) => r.SPECS_DISPUTE.state === 'VERIFIED_NAMED_ONLY').map((r) => r.cellId),
            rejectedOnlyCells: rows.filter((r) => r.SPECS_DISPUTE.state === 'REJECTED_OVERLAP_ONLY').map((r) => r.cellId),
            cellDisputePairsByBestVerdict: sortObj(pairVerdicts),
            citedLinesByVerdict: sortObj(lineVerdicts),
            verifiedCellDisputePairs: rows.reduce((n, r) => n + r.SPECS_DISPUTE.verified.length, 0),
            rejectedCellDisputePairs: rows.reduce((n, r) => n + r.SPECS_DISPUTE.rejected.length, 0),
        },
        changedCells: rows.filter((r) => r.DISPUTED_CORRECTED.changed).map((r) => ({ cellId: r.cellId, frozen: r.frozenLedger.DISPUTED.state, corrected: r.DISPUTED_CORRECTED.state,
            signalFamilies: r.DISPUTED_CORRECTED.signalFamilies, namedOnlyFamilies: r.DISPUTED_CORRECTED.namedOnlyFamilies, specsDisputeIds: r.SPECS_DISPUTE.disputeIds,
            namedOnlyDisputeIds: r.SPECS_DISPUTE.namedOnlyIds, dispositionIds: r.DISPOSITION.ids, namedOnlyDispositionIds: r.DISPOSITION.namedOnlyIds, unitDisputeIds: r.UNIT_DISPUTE_IDS.ids,
            affectsOnlyIds: r.SPECS_AFFECTS.affectsOnlyIds })),
        unitAuthoredNoneWithCandidates: rows.filter((r) => r.frozenLedger.UNIT_AUTHORED.state === 'NONE' && r.CANDIDATE_SPECS.state === 'CANDIDATES').map((r) => ({ cellId: r.cellId, candidates: r.CANDIDATE_SPECS.count })),
        candidateTotals: { candidates: rows.reduce((n, r) => n + r.CANDIDATE_SPECS.count, 0), specsCandidates: specs.candidates.length, cells: rows.filter((r) => r.CANDIDATE_SPECS.count).length },
        dispositionCells: rows.filter((r) => r.DISPOSITION.state === 'RECORDED').map((r) => ({ cellId: r.cellId, ids: r.DISPOSITION.ids, via: Object.fromEntries(r.DISPOSITION.items.map((d) => [d.id, d.via])) })),
        candidateLinkCrossCheck: crossCheck(disputeIndex),
        affectsLinks: affectsSummary(rows),
        literalMatcherMisses: literalMisses(rows, method, j2),
        j2PairContinuations: j2.continuations,
        unattributedOpenDisputes: disputeIndex.filter((d) => d.state === 'OPEN' && !d.ownPassageCells.length && !d.namedOnlyCells.length && !d.unitCells.length).map((d) => d.id),
        disputeIndex,
        menh,
    };
}

export function check() {
    const inputs = loadInputs(), problems = checkPins(inputs.method);
    let built;
    try { built = buildPacket(inputs); } catch (e) { return [...problems, `build failed: ${e.message}`]; }
    if (serialize(built.packet) !== lfText(CELLS)) problems.push(`${CELLS} is stale (node build-disputes.mjs)`);
    if (serialize(built.summary) !== lfText(SUMMARY)) problems.push(`${SUMMARY} is stale (node build-disputes.mjs)`);
    return problems;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    if (process.argv.includes('--check')) {
        const problems = check();
        if (problems.length) { console.error(problems.join('\n')); process.exit(1); }
        console.log('cell coverage ledger disputes: up to date');
    } else {
        const inputs = loadInputs(), problems = checkPins(inputs.method);
        if (problems.length) { console.error(problems.join('\n')); process.exit(1); }
        const { packet, summary } = buildPacket(inputs);
        writeFileSync(new URL(CELLS, ROOT), serialize(packet));
        writeFileSync(new URL(SUMMARY, ROOT), serialize(summary));
        console.log(JSON.stringify(summary.perAxis));
    }
}
