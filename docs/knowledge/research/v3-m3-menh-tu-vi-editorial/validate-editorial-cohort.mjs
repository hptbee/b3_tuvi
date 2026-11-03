#!/usr/bin/env node
// Validator for a V3 wave editorial cohort packet (b3.v3-wave-editorial-candidates/1). Research-side check only: it
// grants no release. It re-verifies, from the repository bytes, every cited span, every full-file pin, the frozen units
// file pin and each per-field sentence digest, and that every candidate names an existing READY unit whose own clause
// line is cited. The release-side derivation (backend/src/knowledge/v3Release/v3Inputs.js) repeats these checks.
//   node docs/knowledge/research/<packet>/validate-editorial-cohort.mjs
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath, pathToFileURL} from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '../../../..');
const FIELDS = ['paragraphs', 'conditionVi', 'exclusionVi', 'cautionVi', 'detailVi', 'relationNoticeVi', 'attributionVi', 'sourceDisclosureVi'];
const sha = t => crypto.createHash('sha256').update(t, 'utf8').digest('hex');
const canonical = v => Array.isArray(v) ? `[${v.map(canonical).join(',')}]`
    : v && typeof v === 'object' ? `{${Object.keys(v).sort().map(k => `${JSON.stringify(k)}:${canonical(v[k])}`).join(',')}}` : JSON.stringify(v);

/** problems(read, cohortText): read(p) returns the repository file p (relative) as text or null. */
export function cohortProblems(read, cohortText) {
    const problems = [], lf = p => {const t = read(p); return typeof t === 'string' ? t.replaceAll('\r\n', '\n') : null;};
    let c;
    try {c = JSON.parse(cohortText);} catch {return ['cohort is not JSON'];}
    if (c.schema !== 'b3.v3-wave-editorial-candidates/1') problems.push('schema');
    if (c.author?.kind !== 'ai-agent') problems.push('author must be an AI agent record');
    const unitsText = lf(c.unitsRef?.path ?? '');
    if (!unitsText || sha(unitsText) !== c.unitsRef.sha256) return [...problems, 'unitsRef pin mismatch'];
    const units = JSON.parse(unitsText).units;
    const sources = new Map();
    for (const s of c.sources ?? []) {
        if (sources.has(s.id)) problems.push(`duplicate source ${s.id}`);
        sources.set(s.id, s);
        const text = lf(s.path);
        if (text === null) {problems.push(`missing source file ${s.path}`); continue;}
        if (s.hashMethod === 'FULL_FILE_BYTES') {if (sha(text) !== s.sha256) problems.push(`full-file pin ${s.id}`);}
        else if (s.hashMethod === 'LF_SPAN_NO_TERMINAL_LF') {
            const span = text.split('\n').slice(s.startLine - 1, s.endLine).join('\n');
            if (sha(text) !== s.fullFileSha256 || span !== s.original || sha(span) !== s.sha256) problems.push(`span ${s.id}`);
            if (s.sourceAuthentication !== 'UNRESOLVED' || s.rights !== 'UNRESOLVED') problems.push(`span ${s.id} claims a resolved status`);
        } else problems.push(`hash method ${s.id}`);
    }
    for (const k of c.candidates ?? []) {
        const u = units.filter(x => x.unitId === k.unitId);
        if (u.length !== 1) {problems.push(`unit ${k.unitId} not found once`); continue;}
        if (u[0].encodeStatus !== 'READY' || u[0].blockers.length) problems.push(`unit ${k.unitId} is not READY`);
        if (k.anchors?.hostStarId !== u[0].starId || k.anchors?.functionPalaceId !== u[0].palace) problems.push(`anchors ${k.unitId}`);
        const map = k.sentenceMap ?? [];
        if (map.length !== FIELDS.length || !FIELDS.every(f => map.some(m => m.field === f))) problems.push(`sentence map fields ${k.unitId}`);
        for (const m of map) {
            if (m.sha256 !== sha(canonical(k.editorial?.[m.field]))) problems.push(`sentence digest ${k.unitId} ${m.field}`);
            if (!m.sourceIds?.length || !m.sourceIds.every(id => sources.has(id))) problems.push(`sentence sources ${k.unitId} ${m.field}`);
        }
        const cited = [...new Set(map.flatMap(m => m.sourceIds ?? []))].map(id => sources.get(id)).filter(Boolean);
        if (!cited.some(s => s.path === u[0].locator.path && s.startLine === u[0].locator.line && s.endLine === u[0].locator.line && s.original.includes(u[0].clause)))
            problems.push(`clause line not cited ${k.unitId}`);
        if (!cited.some(s => s.path === c.unitsRef.path && s.sha256 === c.unitsRef.sha256)) problems.push(`units file not cited ${k.unitId}`);
    }
    if (!(c.candidates ?? []).length) problems.push('no candidates');
    return problems;
}

export const repoRead = p => {try {return fs.readFileSync(path.join(ROOT, p), 'utf8');} catch {return null;}};
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
    const problems = cohortProblems(repoRead, fs.readFileSync(path.join(HERE, 'candidates.authored.json'), 'utf8'));
    if (problems.length) {for (const p of problems) console.error(`FAIL ${p}`); process.exit(1);}
    console.log(`${path.basename(HERE)}: OK`);
}
