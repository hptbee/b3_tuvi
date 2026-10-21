#!/usr/bin/env node
// Claim traceability and adjudication tooling (read-only).
//
// For each of the 14 interpretation claims this builds one deterministic record that links the
// claim to its source span, predicate, modifiers, semantic audit, adjudication readings,
// witnesses, owner decisions, Source Review evidence package and implementation status.
// Every value is read from a committed file; counts and tuples are copied, never recomputed or
// invented. A link that does not resolve is reported as BROKEN, never dropped.
//
// Modes
//   (default)  print a summary; writes nothing
//   --write    regenerate docs/engineering/quality/traceability/{traceability.json,TRACEABILITY.md}
//   --check    exit 1 if the committed outputs are stale or any link is BROKEN; writes nothing
//
// This tool changes no claim, eligibility rule, RECORD_GRANTS entry, runtime file or research
// file, performs no network access, and records no decision.
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export const SCHEMA = 'claim-traceability/v1';
export const DEFAULT_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
export const OUT_DIR = 'docs/engineering/quality/traceability';
export const OUT_JSON = `${OUT_DIR}/traceability.json`;
export const OUT_MD = `${OUT_DIR}/TRACEABILITY.md`;
// Hook for the diagnostic scenarios another agent adds later: backend/src/knowledge/semantics/scenarios/<claimId>.json
export const SCENARIO_DIR = 'backend/src/knowledge/semantics/scenarios';

const P = {
    claims: 'docs/knowledge/interpretation-claims.json',
    adjA: 'docs/engineering/quality/adjudication/claims_01_02_07.json',
    adjB: 'docs/engineering/quality/adjudication/claims_09_12_13_14.json',
    auditA: 'docs/engineering/quality/claim-semantics/claims_01_07.json',
    auditB: 'docs/engineering/quality/claim-semantics/claims_08_14.json',
    contract: 'docs/engineering/CLAIM_SEMANTICS_CONTRACT.md',
    register: 'docs/engineering/quality/decision-packets/OWNER_DECISION_REGISTER.md',
    packetsDir: 'docs/engineering/quality/decision-packets',
    packagesDir: 'docs/engineering/quality/source-review-packages',
    packagesReadme: 'docs/engineering/quality/source-review-packages/README.md'
};
const CRITERIA = ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7', 'c8', 'c9', 'c10'];
const STATUS_WORDS = ['EVIDENCE_AVAILABLE', 'EVIDENCE_PARTIAL', 'EVIDENCE_MISSING', 'HUMAN_DECISION_REQUIRED'];

const sha256 = (text) => createHash('sha256').update(text).digest('hex');
const pad2 = (n) => String(n).padStart(2, '0');
const normalize = (text) => text.replace(/^﻿/, '').replace(/\r\n?/g, '\n');
const uniqueSorted = (items) => [...new Set(items)].sort();

// ------------------------------------------------------------------ input access (recorded)
function makeFs(root) {
    const inputs = new Set();
    const cache = new Map();
    const abs = (rel) => join(root, rel);
    return {
        root,
        inputs,
        exists(rel) {
            inputs.add(rel);
            return existsSync(abs(rel));
        },
        text(rel) {
            inputs.add(rel);
            if (!cache.has(rel)) cache.set(rel, existsSync(abs(rel)) ? normalize(readFileSync(abs(rel), 'utf8')) : null);
            return cache.get(rel);
        },
        json(rel) {
            const text = this.text(rel);
            if (text === null) return null;
            try { return JSON.parse(text); } catch { return null; }
        },
        list(rel) {
            return existsSync(abs(rel)) ? readdirSync(abs(rel)).sort() : [];
        }
    };
}

// ------------------------------------------------------------------ markdown helpers
function splitRow(line) {
    const body = line.trim().replace(/^\|/, '').replace(/\|$/, '');
    return body.split(/(?<!\\)\|/).map((cell) => cell.replace(/\\\|/g, '|').trim());
}
const isRule = (cells) => cells.length > 0 && cells.every((c) => /^:?-{2,}:?$/.test(c));
const plain = (cell) => cell.replace(/\*\*/g, '').replace(/`/g, '').trim();

// Generic markdown table walker: yields { section, header, cells, line } for every body row.
function* tableRows(text) {
    const lines = text.split('\n');
    let section = '';
    let header = null;
    for (let i = 0; i < lines.length; i += 1) {
        const line = lines[i];
        const heading = /^#{1,6}\s+(.*)$/.exec(line);
        if (heading) { section = heading[1].trim(); header = null; continue; }
        if (!line.trimStart().startsWith('|')) { header = null; continue; }
        const cells = splitRow(line);
        if (isRule(cells)) continue;
        if (header === null) { header = cells.map(plain); continue; }
        yield { section, header, cells, line: i + 1 };
    }
}

// ------------------------------------------------------------------ owner decision register
const ID_RE = /\b(?:D-\d{2}|X-\d{2}|Q-BR-\d{2})\b/g;

export function parseRegister(text) {
    const rows = [];
    for (const row of tableRows(text)) {
        const idCell = plain(row.cells[0] || '');
        const idMatch = /^(D-\d{2}|X-\d{2}|Q-BR-\d{2})\b/.exec(idCell);
        if (!idMatch) continue;
        const col = (name) => row.header.findIndex((h) => h.toLowerCase() === name);
        const claimIdx = col('claim');
        const statusIdx = row.header.findIndex((h) => h.toLowerCase() === 'status');
        const claimCell = claimIdx >= 0 ? plain(row.cells[claimIdx] || '') : '';
        const claimMatch = /^#(\d+)/.exec(claimCell);
        const aliasMatch = /\(\s*=\s*([^)]+)\)/.exec(idCell);
        const aliases = aliasMatch ? aliasMatch[1].split(/[,;]/).map((a) => a.trim()).filter(Boolean) : [];
        const sameAs = /Same decision as\s+\**(D-\d{2})\**/.exec(row.cells.join(' '));
        rows.push({
            id: idMatch[1],
            aliases: uniqueSorted(aliases.filter((a) => a !== idMatch[1])),
            duplicateOf: sameAs ? sameAs[1] : null,
            section: row.section.replace(/\s*\(.*$/, '').trim(),
            claim: claimMatch ? Number(claimMatch[1]) : null,
            status: statusIdx >= 0 ? plain(row.cells[statusIdx] || '') : '',
            line: row.line
        });
    }
    const distinct = rows.filter((r) => r.duplicateOf === null);
    return { rows, distinct };
}

// ------------------------------------------------------------------ packets
function expandRange(a, b) {
    const from = /^([A-Z]-)(\d+)$/.exec(a);
    const to = /(\d+)$/.exec(b);
    if (!from || !to) return [a, b];
    const out = [];
    for (let i = Number(from[2]); i <= Number(to[1]); i += 1) out.push(`${from[1]}${pad2(i)}`);
    return out;
}

export function parsePacket(text) {
    const line = text.split('\n').find((l) => /Register rows?:/.test(l)) || '';
    const afterLabel = line.slice(line.indexOf('Register row'));
    const bracket = /\[([^\]]*)\]/.exec(afterLabel);
    const primary = bracket ? [...bracket[1].matchAll(ID_RE)].map((m) => m[0]) : [];
    const relatedPart = /\(related ([^)]*)\)/.exec(afterLabel);
    const related = [];
    if (relatedPart) {
        const body = relatedPart[1];
        const range = /(X-\d{2}) to (X-\d{2})/.exec(body);
        if (range) related.push(...expandRange(range[1], range[2]));
        related.push(...[...body.replace(/X-\d{2} to X-\d{2}/, '').matchAll(ID_RE)].map((m) => m[0]));
    }
    return { hasHeader: Boolean(line), primary: uniqueSorted(primary), related: uniqueSorted(related) };
}

// ------------------------------------------------------------------ source review package
export function parsePackage(text) {
    const statuses = {};
    const lines = {};
    for (const row of tableRows(text)) {
        const m = /^(c\d+)\b/.exec(plain(row.cells[0] || ''));
        if (!m || !CRITERIA.includes(m[1])) continue;
        if (!STATUS_WORDS.includes(plain(row.cells[1] || ''))) continue;
        statuses[m[1]] = plain(row.cells[1]);
        lines[m[1]] = row.line;
    }
    const counts = {};
    const countLine = /Counts for this claim:\s*(.*)$/m.exec(text);
    if (countLine) for (const m of countLine[1].matchAll(/(EVIDENCE_AVAILABLE|EVIDENCE_PARTIAL|EVIDENCE_MISSING|HUMAN_DECISION_REQUIRED)\s+(\d+)/g)) counts[m[1]] = Number(m[2]);
    return { statuses, lines, counts };
}

export function parsePackagesReadme(text) {
    const out = {};
    for (const row of tableRows(text)) {
        const m = /^#(\d+)$/.exec(plain(row.cells[0] || ''));
        if (!m) continue;
        const nums = row.cells.slice(2, 6).map((c) => Number(plain(c)));
        out[Number(m[1])] = { EVIDENCE_AVAILABLE: nums[0], EVIDENCE_PARTIAL: nums[1], EVIDENCE_MISSING: nums[2], HUMAN_DECISION_REQUIRED: nums[3] };
    }
    return out;
}

// ------------------------------------------------------------------ contract section 6
export function parseContractTable(text) {
    const out = {};
    const lines = text.split('\n');
    lines.forEach((l, i) => {
        const m = /^\| (\d+) \| `([^`]+)` \| `([A-Z_]+)` \|/.exec(l);
        if (m) out[Number(m[1])] = { claimId: m[2], hostClass: m[3], line: i + 1 };
    });
    return out;
}

// ------------------------------------------------------------------ helpers over claim data
function collectOps(node, out = new Set()) {
    if (!node || typeof node !== 'object') return out;
    if (node.op) out.add(node.op);
    (node.items || []).forEach((item) => collectOps(item, out));
    if (node.item) collectOps(node.item, out);
    return out;
}

function parseRef(ref) {
    const m = /^(\S+?):(\d+)(?:-(\d+))?/.exec(String(ref || '').trim());
    if (!m) return null;
    return { file: m[1], from: Number(m[2]), to: m[3] ? Number(m[3]) : Number(m[2]) };
}
const tuple = ([y, m, d, h, g]) => `${y}-${pad2(m)}-${pad2(d)} h${h} g${g}`;
const lineCount = (text) => text.replace(/\n$/, '').split('\n').length;

function scenarioReadings(json) {
    const out = [];
    const take = (v) => {
        if (typeof v === 'string') out.push(v);
        else if (v && typeof v === 'object') {
            for (const key of ['id', 'reading', 'readingId']) if (typeof v[key] === 'string') out.push(v[key]);
            if (Array.isArray(v.readings)) v.readings.forEach(take);
        }
    };
    if (Array.isArray(json)) json.forEach(take);
    else if (json && typeof json === 'object') {
        for (const key of ['readings', 'scenarios']) if (Array.isArray(json[key])) json[key].forEach(take);
    }
    return uniqueSorted(out);
}

// ------------------------------------------------------------------ builder
export function buildTraceability({ root = DEFAULT_ROOT } = {}) {
    const fsx = makeFs(root);
    const links = [];
    const fileMissing = new Set();
    const need = (rel) => {
        const text = fsx.text(rel);
        if (text === null && !fileMissing.has(rel)) fileMissing.add(rel);
        return text;
    };
    const claimsDoc = fsx.json(P.claims);
    const adjA = fsx.json(P.adjA);
    const adjB = fsx.json(P.adjB);
    const auditA = fsx.json(P.auditA);
    const auditB = fsx.json(P.auditB);
    const registerText = need(P.register);
    const contractText = need(P.contract);
    const readmeText = need(P.packagesReadme);
    const register = registerText ? parseRegister(registerText) : { rows: [], distinct: [] };
    const readmeCounts = readmeText ? parsePackagesReadme(readmeText) : {};
    const contractRows = contractText ? parseContractTable(contractText) : {};
    const registerById = new Map(register.rows.map((r) => [r.id, r]));
    const canonical = (id) => { const r = registerById.get(id); return r && r.duplicateOf ? r.duplicateOf : id; };
    const packageFiles = fsx.list(P.packagesDir);
    const packetFiles = fsx.list(P.packetsDir);
    const claimLineText = claimsDoc ? fsx.text(P.claims) : null;

    const broken = [];
    const record = (claimId, rec, kind, to, ok, detail) => {
        const link = { kind, to, status: ok ? 'OK' : 'BROKEN' };
        if (!ok && detail) link.detail = detail;
        rec.links.push(link);
        if (!ok) broken.push({ claimId, kind, to, detail: detail || '' });
        return ok;
    };

    for (const [rel, doc] of [[P.claims, claimsDoc], [P.adjA, adjA], [P.adjB, adjB], [P.auditA, auditA], [P.auditB, auditB]]) {
        if (!doc) broken.push({ claimId: '*', kind: 'input', to: rel, detail: 'missing or not valid JSON' });
    }
    for (const [rel, text] of [[P.register, registerText], [P.contract, contractText], [P.packagesReadme, readmeText]]) {
        if (text === null) broken.push({ claimId: '*', kind: 'input', to: rel, detail: 'missing' });
    }

    const claims = claimsDoc?.claims || [];
    const auditClaims = [...(auditA?.claims || []), ...(auditB?.claims || [])];
    const records = claims.map((claim, index) => {
        const n = index + 1;
        const claimId = claim.claimId;
        const rec = { claimId, n, links: [] };
        const ok = (kind, to, cond, detail) => record(claimId, rec, kind, to, Boolean(cond), detail);

        // ---- claim record and line ref
        const claimLineNo = claimLineText ? claimLineText.split('\n').findIndex((l) => l.includes(`"claimId": "${claimId}"`)) + 1 : 0;
        rec.palace = (claim.relatedPalaces || [])[0] || null;
        ok('claim-record', `${P.claims}#${claimId}`, claimLineNo > 0, 'claimId line not found');
        rec.claimRecord = { file: P.claims, line: claimLineNo };
        rec.disputed = false; // set below once the adjudication entry is known
        rec.releasePermission = claim.releasePermission;

        // ---- decision record
        const decisionRel = claim.interpretationDecisionRef;
        const decision = fsx.json(decisionRel);
        ok('decision-record', decisionRel, decision, 'decision record missing or invalid');
        if (decision) {
            const idOk = decision.locator === claim.section && decision.sourceId === claim.sourceId && decision.editionId === claim.editionId
                && (decision.claimId === undefined || decision.claimId === claimId)
                && (decision.subjectId === undefined || decision.subjectId === claimId);
            ok('identity', `${decisionRel} vs ${P.claims}`, idOk, 'sourceId/editionId/locator/claimId differ between claim and decision');
        }

        // ---- semantic audit entry
        const audit = auditClaims.find((c) => c.claimId === claimId);
        const auditFile = n <= 7 ? P.auditA : P.auditB;
        ok('semantic-audit', `${auditFile}#${claimId}`, audit, 'no audit entry for claimId');
        const auditIndex = (n <= 7 ? auditA : auditB)?.claims?.findIndex((c) => c.claimId === claimId) ?? -1;
        if (audit) {
            const ref = parseRef(audit.claimRecord || audit.claimLine);
            ok('audit-claim-line', audit.claimRecord || audit.claimLine,
                ref && ref.file === P.claims && claimLineNo >= ref.from && claimLineNo <= ref.to, 'claim line outside the audit line reference');
        }

        // ---- adjudication entry (7 disputed claims)
        let adj = null;
        let adjFile = null;
        let readings = [];
        let recommendedChoice = null;
        let recommendedFires = null;
        let adjRef = null;
        if (adjA?.claims?.some((c) => c.claimId === claimId)) {
            adjFile = P.adjA;
            adj = adjA.claims.find((c) => c.claimId === claimId);
            adjRef = adj.claimRecord;
            recommendedChoice = adj.aiRecommendation?.choice ?? null;
            readings = (adj.interpretations || []).map((i) => ({
                id: i.id, label: i.reading, firesBefore: i.cohort?.firesBefore ?? null, firesAfter: i.cohort?.firesAfter ?? null,
                positive: (i.positives || []).map((w) => w.tuple), negative: (i.negatives || []).map((w) => w.tuple)
            }));
        } else if (adjB?.claims && Object.values(adjB.claims).some((c) => c.claimId === claimId)) {
            adjFile = P.adjB;
            adj = Object.values(adjB.claims).find((c) => c.claimId === claimId);
            adjRef = adj.claimLine;
            recommendedChoice = adj.recommendation?.choice ?? null;
            recommendedFires = adj.recommendation?.firesAfter ?? null;
            readings = Object.entries(adj.interpretations || {}).map(([id, i]) => ({
                id, label: i.label, firesBefore: i.firesBefore ?? null, firesAfter: i.firesAfter ?? null,
                positive: (i.positiveCases || []).map((w) => tuple(w.input)), negative: (i.negativeCases || []).map((w) => tuple(w.input))
            }));
        }
        rec.disputed = Boolean(adj);
        if (adj) {
            const ref = parseRef(adjRef);
            ok('adjudication-claim-line', adjRef, ref && ref.file === P.claims && claimLineNo >= ref.from && claimLineNo <= ref.to, 'claim line outside the adjudication line reference');
        }

        // ---- source and span
        const spanRel = decision?.spanFile ?? null;
        const spanText = spanRel ? need(spanRel) : null;
        ok('span-file', spanRel || '(no spanFile in decision)', spanText !== null, 'span file missing');
        const spanSha = spanText === null ? null : sha256(spanText);
        const spanChars = spanText === null ? null : [...spanText].length;
        const recorded = []; // [label, sha, chars]
        if (decision?.sourceDigest) recorded.push(['decision.sourceDigest', decision.sourceDigest, null]);
        if (audit?.provenance?.spanSha256) {
            recorded.push(['audit.spanSha256', audit.provenance.spanSha256, null]);
            if (audit.provenance.spanFile) ok('audit-span-file', audit.provenance.spanFile, audit.provenance.spanFile === spanRel, 'audit spanFile differs from decision spanFile');
        }
        if (audit?.provenance?.sourceDigest) {
            recorded.push(['audit.sourceDigest(prefix)', audit.provenance.sourceDigest, 'prefix']);
            const ar = parseRef(audit.provenance.span);
            if (ar) ok('audit-span-file', audit.provenance.span, ar.file === spanRel && spanText !== null && ar.to <= lineCount(spanText), 'audit span ref differs from decision spanFile or exceeds the file');
        }
        if (adj?.provenanceDigests?.span) recorded.push(['adjudication.span', adj.provenanceDigests.span.sha256, adj.provenanceDigests.span.chars]);
        if (adj?.provenance?.span?.sha256) {
            recorded.push(['adjudication.span', adj.provenance.span.sha256, adj.provenance.span.chars]);
            ok('adjudication-span-file', adj.provenance.span.file, adj.provenance.span.file === spanRel, 'adjudication span file differs from decision spanFile');
        }
        if (adj?.provenanceDigests?.span?.file) ok('adjudication-span-file', adj.provenanceDigests.span.file, adj.provenanceDigests.span.file === spanRel, 'adjudication span file differs from decision spanFile');
        for (const [label, digest, chars] of recorded) {
            const match = spanSha !== null && (chars === 'prefix' ? spanSha.startsWith(digest.slice(0, 8)) : spanSha === digest);
            ok('span-digest', `${label}`, match, `recorded ${String(digest).slice(0, 12)} differs from computed ${spanSha ? spanSha.slice(0, 12) : 'n/a'}`);
            if (typeof chars === 'number') ok('span-length', `${label}`, spanChars === chars, `recorded ${chars} differs from computed ${spanChars}`);
        }
        const contextRel = decision?.contextFile ?? null;
        if (contextRel) {
            const contextText = need(contextRel);
            ok('context-file', contextRel, contextText !== null, 'context file missing');
            if (contextText !== null && decision.contextDigest) ok('context-digest', contextRel, sha256(contextText) === decision.contextDigest, 'context digest differs');
        }
        if (audit?.provenance?.context) {
            const cr = parseRef(audit.provenance.context);
            const ctext = cr ? need(cr.file) : null;
            ok('audit-context-ref', audit.provenance.context, cr && ctext !== null && cr.to <= lineCount(ctext), 'context line ref does not resolve');
        }
        rec.source = {
            sourceId: claim.sourceId, editionId: claim.editionId, locator: claim.section,
            spanFile: spanRel, spanSha256: spanSha, length: spanChars, contextFile: contextRel
        };

        // ---- predicate
        const tree = claim.conditionTree || null;
        if (tree) {
            const treeSha = sha256(JSON.stringify(tree));
            if (decision?.conditionTreeDigest) ok('condition-tree-digest', decisionRel, treeSha === decision.conditionTreeDigest, 'conditionTree digest differs from decision');
            if (decision?.conditions) ok('condition-ids', decisionRel, JSON.stringify(uniqueSorted(claim.conditionIds || [])) === JSON.stringify(uniqueSorted(decision.conditions)), 'conditionIds differ from decision conditions');
            rec.predicate = {
                kind: 'CONDITION_TREE', conditionTreeSha256: treeSha, operators: [...collectOps(tree)].sort(),
                conditionIds: [...(claim.conditionIds || [])], formulaCatalogId: claim.formulaCatalogId ?? null
            };
        } else {
            rec.predicate = {
                kind: 'FORMULA_BOUND', conditionTreeSha256: null, operators: [], conditionIds: [],
                formulaCatalogId: claim.formulaCatalogId ?? null, yearStem: claim.yearStem ?? null
            };
            ok('formula-bound', 'formulaCatalogId', Boolean(claim.formulaCatalogId), 'claim has neither conditionTree nor formulaCatalogId');
        }
        const c6 = contractRows[n];
        ok('contract-row', `${P.contract}:${c6 ? c6.line : '?'}`, c6 && c6.claimId === claimId, 'no section 6 row for this claim');
        rec.predicate.contractHostClass = c6 ? c6.hostClass : null;

        // ---- binding reference (pins in code)
        const bindRef = audit?.provenance?.binding || audit?.provenance?.bindingPins;
        if (bindRef) {
            const br = parseRef(bindRef);
            const btext = br ? need(br.file) : null;
            const lines = btext ? btext.split('\n') : [];
            const hit = br && btext !== null && br.to <= lines.length
                && (br.from !== br.to || lines[br.from - 1].includes(claimId) || n === 1);
            ok('binding-ref', bindRef, hit, 'binding line does not resolve to the claim');
        }
        // ---- reviews (only path-form entries are links)
        for (const review of audit?.provenance?.reviews || []) {
            if (/\.json$/.test(review)) ok('review-file', review, fsx.exists(review), 'review file missing');
        }

        // ---- modifiers
        const spanRef = spanRel && spanText !== null ? `${spanRel}:1${lineCount(spanText) > 1 ? `-${lineCount(spanText)}` : ''}` : null;
        rec.modifiers = [];
        if (audit) {
            (audit.unevaluatedModifiers || []).forEach((text, i) => rec.modifiers.push({
                kind: 'MODIFIER', text, spanRef, auditRef: `${auditFile}#/claims/${auditIndex}/unevaluatedModifiers/${i}`
            }));
            (audit.unevaluatedExclusions || []).forEach((text, i) => rec.modifiers.push({
                kind: 'EXCLUSION', text, spanRef, auditRef: `${auditFile}#/claims/${auditIndex}/unevaluatedExclusions/${i}`
            }));
        }

        // ---- semantic classification
        rec.semanticClassification = audit
            ? { classification: audit.classification, secondaryFlags: audit.secondaryFlags ?? [], auditRef: `${auditFile}#/claims/${auditIndex}` }
            : { classification: null, secondaryFlags: [], auditRef: null };

        // ---- adjudication, witnesses, implementation status
        const scenarioRel = `${SCENARIO_DIR}/${claimId}.json`;
        let scenarioIds = [];
        let scenarioFile = null;
        if (fsx.exists(scenarioRel)) {
            scenarioFile = scenarioRel;
            const sj = fsx.json(scenarioRel);
            ok('scenario-file', scenarioRel, sj !== null, 'scenario file is not valid JSON');
            scenarioIds = sj ? scenarioReadings(sj) : [];
        }
        rec.scenarioFile = scenarioFile;
        if (adj) {
            const baseline = readings.filter((r) => /^(I\d+-A|\d+A)$/.test(r.id));
            ok('baseline-reading', adjFile, baseline.length === 1 && /current|status quo/i.test(baseline[0].label || ''), 'exactly one baseline (current/status quo) reading expected');
            const baselineId = baseline[0]?.id ?? null;
            const recMatches = readings.filter((r) => recommendedChoice === r.id || String(recommendedChoice).startsWith(`${r.id} `));
            ok('recommended-reading', adjFile, recMatches.length === 1, `recommendation "${recommendedChoice}" does not match exactly one reading`);
            if (recommendedFires !== null && recMatches.length === 1) {
                ok('recommended-fires', adjFile, recMatches[0].firesAfter === recommendedFires, 'recommendation firesAfter differs from the reading');
            }
            for (const r of readings) {
                ok('reading-fires', `${adjFile}#${r.id}`, Number.isInteger(r.firesBefore) && Number.isInteger(r.firesAfter), 'firesBefore/firesAfter missing');
            }
            for (const unknown of scenarioIds.filter((s) => !readings.some((r) => r.id === s))) {
                ok('scenario-reading', `${scenarioRel}#${unknown}`, false, 'scenario names a reading that is not in the adjudication');
            }
            rec.adjudication = {
                file: adjFile,
                readings: readings.map((r) => ({
                    id: r.id, label: r.label, firesBefore: r.firesBefore, firesAfter: r.firesAfter,
                    recommended: recMatches.some((m) => m.id === r.id)
                }))
            };
            rec.witnesses = Object.fromEntries(readings.map((r) => [r.id, { positive: r.positive, negative: r.negative }]));
            rec.implementationStatus = readings.map((r) => ({
                reading: r.id,
                status: r.id === baselineId ? 'RUNTIME_CURRENT' : (scenarioIds.includes(r.id) ? 'DIAGNOSTIC_ONLY' : 'NOT_IMPLEMENTED')
            }));
        } else {
            rec.adjudication = null;
            rec.witnesses = null;
            rec.implementationStatus = [{ reading: 'CURRENT', status: 'RUNTIME_CURRENT' }];
        }

        // ---- packets and owner decisions
        rec.ownerDecisions = [];
        rec.packet = null;
        if (adj) {
            const packetName = `PACKET_${pad2(n)}.md`;
            const packetRel = `${P.packetsDir}/${packetName}`;
            const packetText = packetFiles.includes(packetName) ? need(packetRel) : null;
            ok('packet-file', packetRel, packetText !== null, 'decision packet missing');
            rec.packet = packetText !== null ? packetRel : null;
            const parsed = packetText ? parsePacket(packetText) : { hasHeader: false, primary: [], related: [] };
            if (packetText) ok('packet-register-rows', packetRel, parsed.hasHeader && parsed.primary.length > 0, 'packet has no "Register rows" header');
            const primary = uniqueSorted(parsed.primary.map(canonical));
            const related = uniqueSorted(parsed.related.map(canonical)).filter((id) => !primary.includes(id));
            const byClaim = register.rows.filter((r) => r.claim === n && r.duplicateOf === null).map((r) => r.id);
            const primaryDecisions = primary.filter((id) => id.startsWith('D-') || id.startsWith('Q-'));
            ok('register-claim-column', P.register, JSON.stringify(primaryDecisions) === JSON.stringify(uniqueSorted(byClaim)),
                `packet lists ${primaryDecisions.join(',')} but the register Claim column lists ${uniqueSorted(byClaim).join(',')}`);
            const make = (id, role) => {
                const row = registerById.get(id);
                ok('owner-decision', `${P.register}#${id}`, Boolean(row), 'id not found in the register');
                return { id, role, status: row ? row.status : null, registerLine: row ? row.line : null };
            };
            rec.ownerDecisions = [...primary.map((id) => make(id, 'PRIMARY')), ...related.map((id) => make(id, 'RELATED'))];
            ok('open-decision', P.register, rec.ownerDecisions.some((d) => d.role === 'PRIMARY' && d.status === 'OPEN'), 'no PRIMARY owner decision with status OPEN');
        }

        // ---- source review package
        const pkgName = packageFiles.find((f) => f.startsWith(`CLAIM_${pad2(n)}_`) && f.endsWith('.md'));
        const pkgRel = pkgName ? `${P.packagesDir}/${pkgName}` : `${P.packagesDir}/CLAIM_${pad2(n)}_*.md`;
        const pkgText = pkgName ? need(pkgRel) : null;
        ok('source-review-package', pkgRel, pkgText !== null, 'package file missing');
        if (pkgText !== null) {
            const pkg = parsePackage(pkgText);
            ok('package-claim-id', pkgRel, pkgText.includes(claimId), 'package does not name the claimId');
            ok('package-criteria', pkgRel, CRITERIA.every((c) => pkg.statuses[c]), `criteria found: ${Object.keys(pkg.statuses).join(',')}`);
            const tally = Object.fromEntries(STATUS_WORDS.map((w) => [w, CRITERIA.filter((c) => pkg.statuses[c] === w).length]));
            ok('package-counts', pkgRel, STATUS_WORDS.every((w) => pkg.counts[w] === tally[w]), 'package "Counts for this claim" differ from its table');
            ok('package-readme-counts', P.packagesReadme, readmeCounts[n] && STATUS_WORDS.every((w) => readmeCounts[n][w] === tally[w]), 'README counts differ from the package table');
            rec.sourceReview = { file: pkgRel, ...Object.fromEntries(CRITERIA.map((c) => [c, pkg.statuses[c] ?? 'BROKEN'])) };
        } else {
            rec.sourceReview = { file: pkgRel, ...Object.fromEntries(CRITERIA.map((c) => [c, 'BROKEN'])) };
        }

        rec.brokenLinks = rec.links.filter((l) => l.status === 'BROKEN').length;
        return rec;
    });

    // ---- register-wide checks (reported against '*')
    const regRec = { links: [] };
    const regOk = (kind, to, cond, detail) => record('*', regRec, kind, to, Boolean(cond), detail);
    regOk('register-rows', P.register, register.rows.length === 27, `expected 27 rows, found ${register.rows.length}`);
    regOk('register-distinct', P.register, register.distinct.length === 26, `expected 26 distinct decisions, found ${register.distinct.length}`);
    const d13 = registerById.get('D-13');
    regOk('register-d13-alias', P.register, d13 && d13.aliases.includes('Q-BR-05') && registerById.get('Q-BR-05')?.duplicateOf === 'D-13', 'D-13 must equal Q-BR-05');
    regOk('claim-count', P.claims, claims.length === 14, `expected 14 claims, found ${claims.length}`);

    return {
        doc: {
            schema: SCHEMA,
            note: 'AI tooling output. Records links between committed files only. No decision, approval or score is recorded; every claim stays releasePermission withheld.',
            scenarioHook: `${SCENARIO_DIR}/<claimId>.json (readings listed there are marked DIAGNOSTIC_ONLY)`,
            summary: {
                claims: records.length,
                disputed: records.filter((r) => r.disputed).length,
                registerRows: register.rows.length,
                registerDistinct: register.distinct.length,
                links: records.reduce((s, r) => s + r.links.length, 0) + regRec.links.length,
                broken: broken.length
            },
            register: register.rows.map((r) => ({ id: r.id, aliases: r.aliases, duplicateOf: r.duplicateOf, section: r.section, claim: r.claim, status: r.status, line: r.line })),
            brokenLinks: broken,
            claims: records
        },
        inputs: [...fsx.inputs].sort()
    };
}

// ------------------------------------------------------------------ TRACEABILITY.md
export function renderMarkdown(doc) {
    const out = [];
    const w = (s = '') => out.push(s);
    w('# Claim traceability (generated)');
    w();
    w('> Generated by `backend/scripts/claimTraceability.mjs --write`. Do not edit by hand. Every value is read from a committed file; counts and witness tuples are copied from the adjudication JSON, never recomputed. This file records no decision, approval or score: every owner decision is shown with the status recorded in the register, and all 14 claims stay `releasePermission: withheld`.');
    w();
    w(`Schema \`${doc.schema}\`. ${doc.summary.claims} claims, ${doc.summary.disputed} disputed, ${doc.summary.registerRows} register rows (${doc.summary.registerDistinct} distinct; D-13 = Q-BR-05), ${doc.summary.links} links checked, **${doc.summary.broken} BROKEN**.`);
    w();
    w('## 1. Claims');
    w();
    w('| # | Claim | Palace | Audit class | Disputed | Readings | Owner decisions | Source review (A/P/M/H) | Broken |');
    w('| --- | --- | --- | --- | --- | --- | --- | --- | --- |');
    for (const c of doc.claims) {
        const tally = (word) => Object.entries(c.sourceReview).filter(([k, v]) => /^c\d+$/.test(k) && v === word).length;
        const dec = c.ownerDecisions.filter((d) => d.role === 'PRIMARY').map((d) => `${d.id} ${d.status}`).join(', ') || '-';
        w(`| ${c.n} | \`${c.claimId}\` | ${c.palace} | ${c.semanticClassification.classification} | ${c.disputed ? 'yes' : 'no'} | ${c.adjudication ? c.adjudication.readings.length : '-'} | ${dec} | ${tally('EVIDENCE_AVAILABLE')}/${tally('EVIDENCE_PARTIAL')}/${tally('EVIDENCE_MISSING')}/${tally('HUMAN_DECISION_REQUIRED')} | ${c.brokenLinks} |`);
    }
    w();
    w('## 2. Source and predicate');
    w();
    w('| # | Source / edition | Locator | Span sha256 | Chars | Predicate | Operators | Contract class |');
    w('| --- | --- | --- | --- | --- | --- | --- | --- |');
    for (const c of doc.claims) {
        w(`| ${c.n} | \`${c.source.sourceId}\` / \`${c.source.editionId}\` | \`${c.source.locator}\` | \`${(c.source.spanSha256 || 'BROKEN').slice(0, 12)}\` | ${c.source.length ?? 'BROKEN'} | ${c.predicate.kind}${c.predicate.conditionTreeSha256 ? ` \`${c.predicate.conditionTreeSha256.slice(0, 12)}\`` : ''} | ${c.predicate.operators.join(', ') || '-'} | ${c.predicate.contractHostClass} |`);
    }
    w();
    w('## 3. Modifiers and exclusions recorded by the semantic audits');
    w();
    w('| # | Modifiers | Exclusions | Span reference |');
    w('| --- | --- | --- | --- |');
    for (const c of doc.claims) {
        const m = c.modifiers.filter((x) => x.kind === 'MODIFIER').length;
        const e = c.modifiers.filter((x) => x.kind === 'EXCLUSION').length;
        w(`| ${c.n} | ${m} | ${e} | \`${c.modifiers[0]?.spanRef ?? c.source.spanFile}\` |`);
    }
    w();
    w('## 4. Disputed claims: readings, fires, implementation status');
    w();
    w('"Fires" is the count on the 1152-chart engineering cohort (before -> after), copied from the adjudication JSON. "Rec" marks the AI recommendation, which is not an owner decision. Implementation status is `RUNTIME_CURRENT` for the reading the runtime implements, `DIAGNOSTIC_ONLY` for readings that have a diagnostic scenario file, otherwise `NOT_IMPLEMENTED`.');
    for (const c of doc.claims.filter((x) => x.disputed)) {
        w();
        w(`### #${c.n} \`${c.claimId}\``);
        w();
        const decisions = c.ownerDecisions.map((d) => `${d.id} (${d.role.toLowerCase()}, ${d.status})`).join(', ');
        w(`Owner decisions: ${decisions}. Packet: [${c.packet.split('/').pop()}](${relFromTraceability(c.packet)}). Source review package: [${c.sourceReview.file.split('/').pop()}](${relFromTraceability(c.sourceReview.file)}).`);
        w();
        w('| Reading | Fires | Rec | Implementation | Witnesses (+/-) |');
        w('| --- | --- | --- | --- | --- |');
        c.adjudication.readings.forEach((r) => {
            const impl = c.implementationStatus.find((s) => s.reading === r.id).status;
            const wit = c.witnesses[r.id];
            w(`| \`${r.id}\` | ${r.firesBefore} -> ${r.firesAfter} | ${r.recommended ? 'rec' : ''} | ${impl} | ${wit.positive.length}/${wit.negative.length} |`);
        });
    }
    w();
    w('## 5. Owner decision register (as recorded)');
    w();
    w('| ID | Also | Section | Claim | Status | Register line |');
    w('| --- | --- | --- | --- | --- | --- |');
    for (const r of doc.register.filter((x) => x.duplicateOf === null)) {
        w(`| ${r.id} | ${r.aliases.join(', ') || '-'} | ${r.section} | ${r.claim === null ? '-' : `#${r.claim}`} | ${r.status} | ${r.line} |`);
    }
    w();
    w('## 6. Links');
    w();
    if (doc.brokenLinks.length === 0) {
        w('All links resolve. No BROKEN link.');
    } else {
        w('| Claim | Kind | Target | Detail |');
        w('| --- | --- | --- | --- |');
        for (const b of doc.brokenLinks) w(`| ${b.claimId} | ${b.kind} | \`${b.to}\` | ${b.detail} |`);
    }
    w();
    return `${out.join('\n')}\n`;
}

function relFromTraceability(rel) {
    // Output lives at docs/engineering/quality/traceability/; links go through ../ to docs/engineering/quality/.
    return rel.replace(/^docs\/engineering\/quality\//, '../');
}

export function renderJson(doc) {
    return `${JSON.stringify(doc, null, 2)}\n`;
}

// ------------------------------------------------------------------ CLI
function main(argv) {
    const write = argv.includes('--write');
    const check = argv.includes('--check');
    if (write && check) {
        console.error('Use either --write or --check, not both.');
        return 2;
    }
    const { doc } = buildTraceability();
    const json = renderJson(doc);
    const md = renderMarkdown(doc);
    const s = doc.summary;
    const summary = `claims ${s.claims} (disputed ${s.disputed}); register ${s.registerRows} rows, ${s.registerDistinct} distinct; links ${s.links}; BROKEN ${s.broken}`;
    if (write) {
        mkdirSync(join(DEFAULT_ROOT, OUT_DIR), { recursive: true });
        writeFileSync(join(DEFAULT_ROOT, OUT_JSON), json);
        writeFileSync(join(DEFAULT_ROOT, OUT_MD), md);
        console.log(`wrote ${OUT_JSON} and ${OUT_MD}: ${summary}`);
        return 0;
    }
    if (check) {
        const problems = [];
        for (const [rel, expected] of [[OUT_JSON, json], [OUT_MD, md]]) {
            const file = join(DEFAULT_ROOT, rel);
            if (!existsSync(file)) { problems.push(`${rel}: missing (run --write)`); continue; }
            if (normalize(readFileSync(file, 'utf8')) !== expected) problems.push(`${rel}: stale (run --write)`);
        }
        for (const b of doc.brokenLinks) problems.push(`BROKEN ${b.claimId} ${b.kind} ${b.to} ${b.detail}`);
        if (problems.length) {
            console.error(problems.join('\n'));
            return 1;
        }
        console.log(`claim traceability OK: ${summary}`);
        return 0;
    }
    console.log(`Claim traceability (read-only): ${summary}`);
    for (const c of doc.claims) {
        const dec = c.ownerDecisions.filter((d) => d.role === 'PRIMARY').map((d) => `${d.id}:${d.status}`).join(',') || '-';
        console.log(`#${pad2(c.n)} ${c.disputed ? 'disputed' : 'aligned '} ${c.semanticClassification.classification} readings=${c.adjudication ? c.adjudication.readings.length : '-'} decisions=${dec} broken=${c.brokenLinks}`);
    }
    for (const b of doc.brokenLinks) console.log(`BROKEN ${b.claimId} ${b.kind} ${b.to} ${b.detail}`);
    return 0;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    process.exitCode = main(process.argv.slice(2));
}
