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
import { loadBrightnessProfiles } from '../src/knowledge/semantics/brightnessProfiles.js';
import { buildDiagnosticsReport, parseTuple } from './semanticDiagnosticsReport.mjs';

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
    packagesReadme: 'docs/engineering/quality/source-review-packages/README.md',
    report: 'docs/engineering/semantic-engine/diagnostics-report.json',
    queue: 'docs/engineering/quality/decision-packets/DECISION_QUEUE.json'
};

// Register rows that are deliberately NOT mapped to a candidate reading. A row that is neither mapped by a
// scenario reading (dependsOnDecisions) nor listed here makes --check fail; a row listed here that later gains a
// reading also fails, so the declaration cannot go stale. Reasons are descriptive text, not decisions.
export const CROSS_CUTTING = Object.freeze({
    'Q-BR-02': 'brightness registration (metadata only): changes no served evaluation and no candidate reading',
    'Q-BR-03': 'brightness registration of a second edition: changes no served evaluation and no candidate reading',
    'X-06': 'approved-wording Han-run policy: wording only, independent of every predicate reading',
    'X-07': 'kin-marriage phrase policy: wording and safety only, independent of every predicate reading',
    'X-08': 'delivery route (claim version, decision record, review, pins, sex-gate PR): process, no predicate reading',
    'X-09': 'certainty wording of claim 1: wording review, independent of the predicate readings'
});
const ACTIVE_KEYS = ['approval', 'approved', 'decision', 'status', 'activation', 'grant'];
const CRITERIA = ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7', 'c8', 'c9', 'c10'];
const STATUS_WORDS = ['EVIDENCE_AVAILABLE', 'EVIDENCE_PARTIAL', 'EVIDENCE_MISSING', 'HUMAN_DECISION_REQUIRED'];

const sha256 = (text) => createHash('sha256').update(text).digest('hex');
const pad2 = (n) => String(n).padStart(2, '0');
export const normalize = (text) => text.replace(/^﻿/, '').replace(/\r\n?/g, '\n');
export const uniqueSorted = (items) => [...new Set(items)].sort();

// ------------------------------------------------------------------ input access (recorded)
export function makeFs(root) {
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
export const plain = (cell) => cell.replace(/\*\*/g, '').replace(/`/g, '').trim();

// Generic markdown table walker: yields { section, header, cells, line } for every body row.
export function* tableRows(text) {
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

// ------------------------------------------------------------------ scenario readings (semantic-scenario/v1)
// Resolve a "#/a/b/c" JSON pointer fragment (RFC 6901) against a parsed document.
export function resolvePointer(doc, pointer) {
    if (typeof pointer !== 'string' || !pointer.startsWith('/')) return { found: false };
    const parts = pointer.slice(1).split('/').map((p) => p.replace(/~1/g, '/').replace(/~0/g, '~'));
    let cur = doc;
    for (const part of parts) {
        if (cur === null || typeof cur !== 'object' || !Object.hasOwn(cur, part)) return { found: false };
        cur = cur[part];
    }
    return { found: true, value: cur, last: parts[parts.length - 1], parentPath: `/${parts.slice(0, 2).join('/')}` };
}

// Every condition node (reading condition and qualifier conditions): the ops used, and whether any node is a
// boolean constant (a boolean node, or an op that is a literal/constant). An unresolved or ambiguous reading must
// be expressed through the `unresolved` placeholder, a SOURCE_AMBIGUITY qualifier or an UNRESOLVED fact, never as true/false.
const CONSTANT_OPS = new Set(['true', 'false', 'literal', 'const', 'constant', 'boolean', 'bool']);
function walkConditions(node, visit, path = '') {
    if (node === null || node === undefined) return;
    visit(node, path);
    if (node && typeof node === 'object') {
        (node.items || []).forEach((item, i) => walkConditions(item, visit, `${path}/items/${i}`));
        if (node.item) walkConditions(node.item, visit, `${path}/item`);
    }
}
export function conditionFacts(root) {
    const ops = new Set();
    const constants = [];
    walkConditions(root, (node, path) => {
        if (typeof node === 'boolean') { constants.push(`${path || '/'}=${node}`); return; }
        if (!node || typeof node !== 'object') return;
        if (typeof node.op === 'string') {
            ops.add(node.op);
            if (CONSTANT_OPS.has(node.op) || typeof node.value === 'boolean') constants.push(`${path || '/'}:${node.op}`);
        }
    });
    return { ops: [...ops].sort(), constants };
}

// Re-run the witness tuples of every reading through the diagnostics report builder (the one script that is allowed
// to run the diagnostics; this file only reads its per-reading counts). A batch of N tuples gives the reading's
// APPLIES / UNRESOLVED counts over exactly those N charts: positive witnesses must all APPLY, negative ones must
// not, an unrepresentable reading must stay UNRESOLVED on every tuple. Brightness-gated readings are decided on an
// in-memory copy of the profile with a fixture approval (the report's own "syntheticApprovalCheck"; it is never
// written and is not a decision) because the real profile is unapproved.
function batchCounts({ claimId, scenario, profiles, root, tuples }) {
    const rep = buildDiagnosticsReport({ scenarios: { [claimId]: scenario }, profiles, inputs: tuples.map(parseTuple), root });
    return new Map(rep.claims[0].readings.map((r) => [r.id, r]));
}
function classify(row) {
    if (row.syntheticApprovalCheck) {
        const s = row.syntheticApprovalCheck;
        return s.fires === 1 ? 'APPLIES' : (s.unresolved === 1 ? 'UNRESOLVED' : 'NOT_APPLICABLE');
    }
    return ['APPLIES', 'UNRESOLVED', 'EXCLUDED', 'NOT_APPLICABLE'].find((k) => row.counts[k] === 1) || 'NO_RECORD';
}
function reproduceWitnesses({ claimId, scenario, profiles, tuplesByReading, root }) {
    const results = new Map();
    const run = (tuples) => batchCounts({ claimId, scenario, profiles, root, tuples });
    for (const reading of [...scenario.readings, ...(scenario.unrepresentableReadings || [])]) {
        const lists = tuplesByReading.get(reading.id) || { positive: [], negative: [] };
        const unrepresentable = reading.representable === false;
        const failures = [];
        let checked = 0;
        for (const polarity of ['positive', 'negative']) {
            const tuples = lists[polarity];
            if (!tuples.length) continue;
            checked += tuples.length;
            const wanted = (row, n) => {
                const fires = row.syntheticApprovalCheck ? row.syntheticApprovalCheck.fires : row.counts.APPLIES;
                if (unrepresentable) return row.counts.UNRESOLVED === n;
                return polarity === 'positive' ? fires === n : fires === 0;
            };
            if (wanted(run(tuples).get(reading.id), tuples.length)) continue;
            // slow path, only on failure: name the tuples
            for (const tuple of tuples) {
                const row = run([tuple]).get(reading.id);
                if (!wanted(row, 1)) failures.push(`${polarity} ${tuple} -> ${classify(row)}`);
            }
        }
        results.set(reading.id, { checked, failures });
    }
    return results;
}

// ------------------------------------------------------------------ builder
export function buildTraceability({ root = DEFAULT_ROOT, profiles = null, witnessCache = null } = {}) {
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

    // ---- scenario analysis (candidate readings of the diagnostic scenario files)
    const report = fsx.json(P.report);
    let profileSet = profiles;
    if (profileSet === null) {
        try { profileSet = loadBrightnessProfiles(); } catch { profileSet = null; }
    }
    const decisionMap = new Map(); // canonical register id -> ["claimId#readingId", ...]
    const nodeOps = (reading) => {
        const ops = new Set();
        const constants = [];
        const take = (root, owner) => {
            const f = conditionFacts(root);
            f.ops.forEach((o) => ops.add(o));
            f.constants.forEach((c) => constants.push(`${owner}${c}`));
        };
        take(reading.condition, 'condition');
        (reading.qualifiers || []).forEach((q) => take(q?.condition, `qualifier ${q?.id}`));
        return { ops, constants };
    };
    function analyseScenario({ scenarioDoc, scenarioRel, claim, claimId, adjDoc, adjFile, readings, ok }) {
        const out = [];
        ok('scenario-label', scenarioRel, scenarioDoc.label === 'EXPERIMENTAL_NOT_APPROVED', `label is ${JSON.stringify(scenarioDoc.label)}, expected EXPERIMENTAL_NOT_APPROVED`);
        ok('scenario-edition', scenarioRel,
            scenarioDoc.sourceEdition?.sourceId === claim.sourceId && scenarioDoc.sourceEdition?.editionId === claim.editionId && scenarioDoc.sourceRef?.locator === claim.section,
            'scenario sourceEdition or sourceRef differs from the claim record');
        const reportClaim = (report?.claims || []).find((c) => c.claimId === claimId) || null;
        const all = [...(Array.isArray(scenarioDoc.readings) ? scenarioDoc.readings : []), ...(Array.isArray(scenarioDoc.unrepresentableReadings) ? scenarioDoc.unrepresentableReadings : [])]
            .filter((r) => r && typeof r === 'object' && typeof r.id === 'string');
        const adjWitness = new Map(readings.map((r) => [r.id, { positive: r.positive, negative: r.negative }]));
        const tuplesByReading = new Map();
        for (const reading of all) {
            const own = reading.witnesses && typeof reading.witnesses === 'object' ? reading.witnesses : {};
            const adjw = adjWitness.get(reading.id);
            const pick = (polarity) => uniqueSorted([...(Array.isArray(own[polarity]) ? own[polarity] : []), ...(adjw ? adjw[polarity] : [])]);
            tuplesByReading.set(reading.id, { positive: pick('positive'), negative: pick('negative') });
        }
        // Validity is decided by the diagnostics builder itself (it validates the scenario before running it): one probe chart.
        // The probe and the witness re-run depend only on the scenario, the witness tuples and the profile approvals, so an
        // injected cache (options.witnessCache, a Map) can share them between builds without changing any output.
        const evaluate = () => {
            let schemaOk = false;
            let probeError = 'no profiles';
            if (profileSet) {
                try {
                    batchCounts({ claimId, scenario: scenarioDoc, profiles: profileSet, root, tuples: ['1984-01-15 h0 g1'] });
                    schemaOk = true;
                } catch (error) {
                    probeError = String(error.message).replace(/\s+/g, ' ').slice(0, 160);
                }
            }
            const run = schemaOk
                ? (() => { try { return reproduceWitnesses({ claimId, scenario: scenarioDoc, profiles: profileSet, tuplesByReading, root }); } catch (error) { return new Map([['*', { checked: 0, failures: [`diagnostics error: ${String(error.message).slice(0, 80)}`] }]]); } })()
                : null;
            return { schemaOk, probeError, run };
        };
        let outcome;
        if (witnessCache) {
            const key = sha256(JSON.stringify([claimId, scenarioDoc, [...tuplesByReading], Object.entries(profileSet || {}).map(([k, v]) => [k, v?.contentSha256, v?.approval?.status])]));
            if (!witnessCache.has(key)) witnessCache.set(key, evaluate());
            outcome = witnessCache.get(key);
        } else {
            outcome = evaluate();
        }
        const { schemaOk, probeError, run: witnessRun } = outcome;
        ok('scenario-valid', scenarioRel, schemaOk, probeError);
        if (witnessRun?.has('*')) ok('witness-reproduce', scenarioRel, false, witnessRun.get('*').failures.join('; '));
        for (const reading of all) {
            const at = `${scenarioRel}#${reading.id}`;
            const representable = reading.representable !== false;
            const entry = { id: reading.id, representable, maps: null, decisions: [], brightnessProfile: reading.brightnessProfile ?? null, determinacy: null, witnesses: { positive: 0, negative: 0, reproduced: null } };

            // 1. maps to an adjudication reading, or carries a proposal label
            const ref = String(reading.adjudicationRef ?? '');
            const hash = ref.indexOf('#');
            const hit = hash >= 0 && ref.slice(0, hash) === adjFile ? resolvePointer(adjDoc, ref.slice(hash + 1)) : { found: false };
            let mapped = false;
            if (hit.found) {
                const parent = resolvePointer(adjDoc, hit.parentPath);
                const idMatches = adjFile === P.adjA ? hit.value?.id === reading.id : hit.last === reading.id;
                mapped = Boolean(parent.found && parent.value?.claimId === claimId && idMatches && readings.some((r) => r.id === reading.id));
            }
            if (mapped) entry.maps = 'ADJUDICATION';
            else if (typeof reading.label === 'string' && /^PROPOSAL/.test(reading.label)) entry.maps = 'PROPOSAL';
            ok('scenario-adjudication-map', at, entry.maps !== null, `adjudicationRef ${JSON.stringify(ref)} does not resolve to an adjudication reading of this claim with the same id, and the reading has no PROPOSAL label`);

            // 2. decisions: every dependency is a register row; a candidate depends on at least one
            const deps = Array.isArray(reading.dependsOnDecisions) ? reading.dependsOnDecisions : [];
            const unknown = deps.filter((id) => !registerById.has(id));
            ok('scenario-decision', at, deps.length > 0 && unknown.length === 0, deps.length === 0 ? 'reading depends on no owner decision' : `unknown register id(s): ${unknown.join(', ')}`);
            entry.decisions = uniqueSorted(deps.filter((id) => registerById.has(id)).map(canonical));
            for (const id of entry.decisions) {
                if (!decisionMap.has(id)) decisionMap.set(id, []);
                decisionMap.get(id).push(`${claimId}#${reading.id}`);
            }

            // 3. brightness / source-specific condition needs an edition and a profile of that edition
            const { ops, constants } = nodeOps(reading);
            if (ops.has('brightness_in') || ops.has('brightness')) {
                const pid = reading.brightnessProfile;
                const profile = pid && profileSet ? profileSet[pid] : null;
                const edition = scenarioDoc.sourceEdition?.editionId;
                let detail = '';
                if (!pid) detail = 'brightness condition without brightnessProfile';
                else if (!edition) detail = 'brightness condition without a scenario sourceEdition.editionId';
                else if (!profile) detail = `brightness profile ${pid} is not a known profile`;
                else if (profile.source?.editionId !== edition) detail = `profile ${pid} is for edition ${profile.source?.editionId ?? 'none'}, scenario edition is ${edition}`;
                ok('brightness-edition-profile', at, detail === '', detail);
            }

            // 4. no candidate carries an approval or an active qualifier
            const activeKeys = ACTIVE_KEYS.filter((k) => Object.hasOwn(reading, k));
            const activeQualifiers = (reading.qualifiers || []).filter((q) => q?.activation !== 'inactive' || Object.hasOwn(q || {}, 'approval')).map((q) => q?.id);
            ok('candidate-status', at, activeKeys.length === 0 && activeQualifiers.length === 0,
                `candidate carries ${activeKeys.concat(activeQualifiers.map((id) => `active qualifier ${id}`)).join(', ')}`);

            // 5. unresolved or ambiguous readings are never recorded as a boolean
            ok('unresolved-not-boolean', at, constants.length === 0, `boolean constant in a condition: ${constants.slice(0, 3).join(', ')}`);
            if (!representable) ok('unresolved-not-boolean', at, !Object.hasOwn(reading, 'condition'), 'unrepresentable reading carries a condition (it would approximate an unsupported operand)');
            const rr = reportClaim?.readings?.find((x) => x.id === reading.id) ?? null;
            ok('diagnostics-report-reading', at, Boolean(rr), 'reading is missing from the committed diagnostics report');
            if (rr) {
                const total = Object.values(rr.counts || {}).reduce((s, n) => s + n, 0);
                if (rr.representable !== representable) ok('unresolved-not-boolean', at, false, 'report and scenario disagree on representable');
                else if (!representable) {
                    entry.determinacy = 'NOT_REPRESENTABLE';
                    ok('unresolved-not-boolean', at, rr.counts.APPLIES === 0 && rr.counts.UNRESOLVED === total && rr.parity === 'NOT_REPRESENTABLE', 'unrepresentable reading is recorded as decided on some chart');
                } else if (rr.counts.UNRESOLVED > 0) {
                    entry.determinacy = 'UNRESOLVED_BOUNDED';
                    entry.firesRange = [rr.fires, rr.fires + rr.counts.UNRESOLVED];
                    ok('unresolved-not-boolean', at, rr.parity === 'BOUNDED_UNRESOLVED', `${rr.counts.UNRESOLVED} charts are UNRESOLVED but the report records parity ${rr.parity}`);
                } else {
                    entry.determinacy = 'DETERMINATE';
                    ok('diagnostics-parity', at, rr.parity === 'MATCH', `parity ${rr.parity}`);
                }
            }

            // 6. witnesses: scenario and adjudication agree, and every tuple reproduces through the runner
            const lists = tuplesByReading.get(reading.id);
            entry.witnesses.positive = lists.positive.length;
            entry.witnesses.negative = lists.negative.length;
            const own = reading.witnesses && typeof reading.witnesses === 'object' ? reading.witnesses : {};
            const adjw = adjWitness.get(reading.id);
            if (adjw) {
                const same = ['positive', 'negative'].every((p) => JSON.stringify(uniqueSorted(own[p] || [])) === JSON.stringify(uniqueSorted(adjw[p])));
                ok('witness-parity', at, same, 'scenario witnesses differ from the adjudication witnesses');
            }
            const run = witnessRun?.get(reading.id);
            if (run) {
                entry.witnesses.reproduced = run.failures.length === 0;
                ok('witness-reproduce', at, run.failures.length === 0, `${run.failures.length} of ${run.checked} witness tuples do not reproduce: ${run.failures.slice(0, 3).join('; ')}`);
            }
            out.push(entry);
        }
        return out;
    }

    const claims = claimsDoc?.claims || [];
    const auditClaims =[...(auditA?.claims || []), ...(auditB?.claims || [])];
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
        let scenarioDoc = null;
        if (fsx.exists(scenarioRel)) {
            scenarioFile = scenarioRel;
            const sj = fsx.json(scenarioRel);
            ok('scenario-file', scenarioRel, sj !== null, 'scenario file is not valid JSON');
            scenarioIds = sj ? scenarioReadings(sj) : [];
            scenarioDoc = sj;
        }
        rec.scenarioFile = scenarioFile;
        rec.scenarioReadings = [];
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
            if (scenarioDoc && typeof scenarioDoc === 'object') {
                rec.scenarioReadings = analyseScenario({ scenarioDoc, scenarioRel, claim, claimId, adjDoc: adjFile === P.adjA ? adjA : adjB, adjFile, readings, ok });
            }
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

    // ---- owner decision rows <-> candidate readings; nothing active, nothing decided
    const decisionMapping = register.distinct.map((row) => {
        const mappedReadings = uniqueSorted(decisionMap.get(row.id) || []);
        const crossCutting = Object.hasOwn(CROSS_CUTTING, row.id) ? CROSS_CUTTING[row.id] : null;
        regOk('decision-reading-map', `${P.register}#${row.id}`, mappedReadings.length > 0 || crossCutting !== null,
            'owner decision row is mapped to no candidate reading and is not declared cross-cutting');
        if (crossCutting !== null) {
            regOk('cross-cutting-declared', `${P.register}#${row.id}`, mappedReadings.length === 0, `declared cross-cutting but readings depend on it: ${mappedReadings.slice(0, 3).join(', ')}`);
        }
        regOk('register-status-open', `${P.register}#${row.id}`, row.status === 'OPEN', `status is ${JSON.stringify(row.status)}, only OPEN is allowed`);
        return { id: row.id, readings: mappedReadings, crossCutting };
    });
    for (const id of Object.keys(CROSS_CUTTING)) {
        regOk('cross-cutting-known', `${P.register}#${id}`, registerById.has(id) && !registerById.get(id).duplicateOf, 'cross-cutting id is not a distinct register row');
    }
    regOk('report-label', P.report, report?.label === 'EXPERIMENTAL_NOT_APPROVED', 'diagnostics report is missing or not labelled EXPERIMENTAL_NOT_APPROVED');
    if (profileSet) {
        for (const [id, profile] of Object.entries(profileSet)) {
            regOk('profile-unapproved', `brightness profile ${id}`, profile?.approval?.status === 'unapproved', `profile approval status is ${JSON.stringify(profile?.approval?.status)}, only unapproved is allowed`);
        }
    } else {
        regOk('profile-unapproved', 'brightness profiles', false, 'brightness profiles could not be loaded');
    }
    const queue = fsx.json(P.queue);
    if (queue) {
        regOk('queue-status-open', P.queue, Array.isArray(queue.entries) && queue.entries.length > 0 && queue.entries.every((e) => e.status === 'OPEN'), 'decision queue has an entry whose status is not OPEN');
    }
    const scenarioReadingTotal = records.reduce((s, r) => s + r.scenarioReadings.length, 0);
    const witnessTotal = records.reduce((s, r) => s + r.scenarioReadings.reduce((t, x) => t + x.witnesses.positive + x.witnesses.negative, 0), 0);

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
                scenarioReadings: scenarioReadingTotal,
                witnessTuples: witnessTotal,
                decisionsMapped: decisionMapping.filter((d) => d.readings.length > 0).length,
                decisionsCrossCutting: decisionMapping.filter((d) => d.crossCutting !== null).length,
                links: records.reduce((s, r) => s + r.links.length, 0) + regRec.links.length,
                broken: broken.length
            },
            register: register.rows.map((r) => ({ id: r.id, aliases: r.aliases, duplicateOf: r.duplicateOf, section: r.section, claim: r.claim, status: r.status, line: r.line })),
            decisionMapping,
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
    w(`Schema \`${doc.schema}\`. ${doc.summary.claims} claims, ${doc.summary.disputed} disputed, ${doc.summary.registerRows} register rows (${doc.summary.registerDistinct} distinct; D-13 = Q-BR-05), ${doc.summary.scenarioReadings} candidate readings and ${doc.summary.witnessTuples} witness tuples re-run, ${doc.summary.links} links checked, **${doc.summary.broken} BROKEN**.`);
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
    w('## 5. Candidate readings (diagnostic scenarios)');
    w();
    w('Each scenario reading must map to an adjudication reading (or carry a PROPOSAL label), depend on register rows, name an edition and brightness profile when it reads brightness, stay inactive and unapproved, and reproduce its witness tuples through the diagnostics runner (positive tuples APPLY, negative tuples do not; unrepresentable readings stay UNRESOLVED). "Determinacy" is `UNRESOLVED_BOUNDED` (a range, never a boolean) while a reading reads an unapproved profile, `NOT_REPRESENTABLE` while it needs an operand the grammar lacks, otherwise `DETERMINATE`. Witness tuples are counted as positive/negative.');
    w();
    w('| # | Reading | Maps to | Decisions | Profile | Determinacy | Fires range | Witnesses (+/-) | Reproduced |');
    w('| --- | --- | --- | --- | --- | --- | --- | --- | --- |');
    for (const c of doc.claims.filter((x) => x.scenarioReadings.length)) {
        for (const r of c.scenarioReadings) {
            const range = r.firesRange ? `${r.firesRange[0]}..${r.firesRange[1]}` : '-';
            const repro = r.witnesses.reproduced === null ? 'n/a' : (r.witnesses.reproduced ? 'yes' : 'NO');
            w(`| ${c.n} | \`${r.id}\` | ${r.maps || 'BROKEN'} | ${r.decisions.join(', ')} | ${r.brightnessProfile ? `\`${r.brightnessProfile}\`` : '-'} | ${r.determinacy || '-'} | ${range} | ${r.witnesses.positive}/${r.witnesses.negative} | ${repro} |`);
        }
    }
    w();
    w('## 6. Owner decision register (as recorded) and its candidate readings');
    w();
    w('Every distinct register row maps to at least one candidate reading, or is declared cross-cutting (no predicate reading depends on it). Status is copied from the register; only `OPEN` is accepted.');
    w();
    w('| ID | Also | Section | Claim | Status | Register line | Candidate readings | Cross-cutting |');
    w('| --- | --- | --- | --- | --- | --- | --- | --- |');
    const mapping = new Map((doc.decisionMapping || []).map((d) => [d.id, d]));
    for (const r of doc.register.filter((x) => x.duplicateOf === null)) {
        const m = mapping.get(r.id);
        const readings = m && m.readings.length ? `${m.readings.length}` : '0';
        w(`| ${r.id} | ${r.aliases.join(', ') || '-'} | ${r.section} | ${r.claim === null ? '-' : `#${r.claim}`} | ${r.status} | ${r.line} | ${readings} | ${m && m.crossCutting ? m.crossCutting : '-'} |`);
    }
    w();
    w('## 7. Links');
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
export function main(argv) {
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
