#!/usr/bin/env node
// Validates VERIFICATION.json of the M4 annual Nguyệt Đức page-image verification (see README.md).
//   node docs/knowledge/research/m4-annual-nguyet-duc-verification/validate-m4-annual-nguyet-duc.mjs
// Checks the record's shape, its classification vocabulary, that the transcription states both annual rules in the
// 從X上起子順数至流年太歲 form with an earthly-branch start, that the page-image locators point at the archive's IIIF
// service, and that the decision authorizes no code change. It reads nothing else and writes nothing.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

export const RECORD = path.join(path.dirname(fileURLToPath(import.meta.url)), 'VERIFICATION.json');
export const CLASSIFICATIONS = Object.freeze(['VERIFIED_CORRECT', 'VERIFIED_DEFECT', 'SOURCE_VARIANT', 'UNRESOLVED_SOURCE_AUTHORITY']);
const BRANCHES = [...'子丑寅卯辰巳午未申酉戌亥'];
const RULE = /^(天德|月德)星從(.)上起子順数至流年太歲上是也$/;

/** Problems of a parsed record (empty = valid). */
export function recordProblems(r) {
    const p = [];
    const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
    if (!isObj(r)) return ['record is not an object'];
    if (r.schema !== 'b3.source-verification/1') p.push('schema');
    if (r.subjectId !== 'nguyet-duc-branch-placement') p.push('subjectId');
    if (!CLASSIFICATIONS.includes(r.classification)) p.push('classification outside the vocabulary');
    const w = r.pageImageWitness;
    if (!isObj(w)) return [...p, 'pageImageWitness missing'];
    if (!/内閣文庫/.test(w.holding ?? '') || !/子060-0001/.test(w.holding ?? '')) p.push('holding must name 内閣文庫 子060-0001');
    if (!/^https:\/\/www\.digital\.archives\.go\.jp\/api\/iiif\/\d+\/manifest\.json$/.test(w.iiifManifest ?? '')) p.push('iiifManifest');
    if (!/^https:\/\/www\.digital\.archives\.go\.jp\/api\/content\/item\/.+\.jp2\/\d+,\d+,\d+,\d+\/.+\.jpg$/.test(w.iiifImage ?? '')) p.push('iiifImage must be an IIIF region URL');
    if (!Number.isInteger(w.frame) || w.frame < 1) p.push('frame');
    const lines = Array.isArray(w.transcription) ? w.transcription : [];
    const starts = {};
    for (const line of lines) { const m = RULE.exec(line); if (m) starts[m[1]] = m[2]; }
    for (const star of ['天德', '月德']) {
        if (!starts[star]) p.push(`transcription lacks the ${star} rule in the 從X上起子順数至流年太歲 form`);
        else if (!BRANCHES.includes(starts[star])) p.push(`${star} start is not an earthly branch`);
    }
    if (!lines.some((l) => /^[解觧]神從/.test(l) && l.includes('當生年太歲'))) p.push('transcription lacks the 解神 birth-year line that shows the operand distinction');
    // VERIFIED_CORRECT and SOURCE_VARIANT both keep the code unchanged; the decision states what (if anything) the owner must decide.
    const d = r.decision;
    if (!isObj(d) || typeof d.codeChange !== 'string' || typeof d.missingOwnerDecision !== 'string' || !d.missingOwnerDecision.trim()) p.push('decision');
    else if (['VERIFIED_CORRECT', 'SOURCE_VARIANT'].includes(r.classification) && !d.codeChange.startsWith('NONE')) p.push(`${r.classification} must not authorize a code change`);
    if (['VERIFIED_CORRECT', 'SOURCE_VARIANT'].includes(r.classification) && starts['月德'] !== '子') p.push(`${r.classification} here records the page reading 子`);
    if (!Array.isArray(r.otherWitnesses) || r.otherWitnesses.length < 2) p.push('otherWitnesses');
    if (!isObj(r.ruleDistinction) || !/natal|birth/i.test(JSON.stringify(r.ruleDistinction))) p.push('ruleDistinction must separate natal and annual');
    return p;
}

export function validateFile(file = RECORD) {
    let r;
    try { r = JSON.parse(fs.readFileSync(file, 'utf8')); } catch { return ['VERIFICATION.json is missing or not JSON']; }
    return recordProblems(r);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
    const problems = validateFile();
    if (problems.length) { for (const x of problems) console.error(`FAIL ${x}`); process.exit(1); }
    console.log('m4-annual-nguyet-duc-verification: VERIFICATION.json valid');
}
