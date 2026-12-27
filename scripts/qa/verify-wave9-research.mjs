#!/usr/bin/env node
// Standalone deterministic verifier for Wave 9B classical research packets.
// Checks: LF-only bytes, JSON validity, governance locks, 20 required §4 candidate fields,
// live disk SHA-256 verification of all cited files and line spans, clean-room draftPublicProseVi
// (zero raw Han, zero internal line codes), live ENGINE_CAST replay of all positive/negative
// witnesses, temporal datedEventProblems === 0 guard, and TEST_FIXTURES.md expert-golden guard.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath, pathToFileURL } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const REPO_ROOT = path.resolve(path.dirname(__filename), '..', '..');

function parseArgs(argv) {
    let root = REPO_ROOT;
    let baselineRoot = REPO_ROOT;
    for (let i = 0; i < argv.length; i += 1) {
        const arg = argv[i];
        if (arg === '--root') {
            if (i + 1 >= argv.length) throw new Error('--root requires a directory argument');
            root = path.resolve(argv[i + 1]);
            i += 1;
        } else if (arg.startsWith('--root=')) {
            const val = arg.slice('--root='.length);
            if (!val) throw new Error('--root requires a directory argument');
            root = path.resolve(val);
        } else if (arg === '--baseline-root') {
            if (i + 1 >= argv.length) throw new Error('--baseline-root requires a directory argument');
            baselineRoot = path.resolve(argv[i + 1]);
            i += 1;
        } else if (arg.startsWith('--baseline-root=')) {
            const val = arg.slice('--baseline-root='.length);
            if (!val) throw new Error('--baseline-root requires a directory argument');
            baselineRoot = path.resolve(val);
        } else {
            throw new Error(`Unknown CLI argument: ${arg}`);
        }
    }
    return { root, baselineRoot };
}

const { root: ROOT, baselineRoot: BASELINE_ROOT } = parseArgs(process.argv.slice(2));

const REQUIRED_FILES = [
    'docs/knowledge/research/phase6c-tai-bach-quan-loc/packet.v1.json',
    'docs/knowledge/research/phase6c-tai-bach-quan-loc/README.md',
    'docs/knowledge/research/phase6c-menh-phu-the-remaining-palaces/packet.v1.json',
    'docs/knowledge/research/phase6c-menh-phu-the-remaining-palaces/README.md',
    'docs/planning/adoption/pending/Q-BR-01A/mdc-br-complete-1-simulation.v1.json',
    'docs/planning/adoption/pending/Q-BR-01A/MDC_BR_COMPLETE_1_RESEARCH_AND_SIMULATION.md',
    'docs/knowledge/research/phase6e-tuhoa-sup15-ambody/packet.v1.json',
    'docs/knowledge/research/phase6e-tuhoa-sup15-ambody/README.md',
    'docs/knowledge/research/phase6d-a44-temporal/packet.v1.json',
    'docs/knowledge/research/phase6d-a44-temporal/README.md',
    'docs/knowledge/research/phase7a-j1-thien-luong/packet.v1.json',
    'docs/knowledge/research/phase7a-j1-thien-luong/README.md',
    'docs/knowledge/research/phase7a-classical-casebooks/packet.v1.json',
    'docs/knowledge/research/phase7a-classical-casebooks/README.md',
    'docs/knowledge/research/phase7a-classical-casebooks/EXPERT_CHART_PROTOCOL.md',
];

const JSON_PACKETS = REQUIRED_FILES.filter((f) => f.endsWith('.json'));

const REQUIRED_CANDIDATE_FIELDS = [
    'candidateId',
    'target',
    'source',
    'edition',
    'locator',
    'school',
    'originalMeaning',
    'supportedConditions',
    'exclusionConditions',
    'polarity',
    'competingInterpretations',
    'existingEngineSupport',
    'requiredNewCapabilities',
    'positiveWitness',
    'negativeControl',
    'sourceAuthentication',
    'rights',
    'editorialReviewRequirements',
    'authorityRequirements',
    'proposedTaskAndPrBoundary',
];

const REQUIRED_LOCKS = {
    status: 'INERT',
    publication: 'WITHHELD',
    editorialRelease: 'WITHHELD',
    sourceAuthentication: 'UNRESOLVED',
    rights: 'UNRESOLVED',
    expertVerified: false,
    claimedReleasedDelta: 0,
    scoring: 'NONE',
    netting: false,
    winner: null,
    tanBienPolicyEnforced: 'OD-SRC-TB-01_ZERO_NEW_TAN_BIEN_TEXT',
};

const lf = (s) => s.replace(/\r\n/g, '\n').replace(/\r/g, '\n');
const sha256Lf = (s) => crypto.createHash('sha256').update(lf(s), 'utf8').digest('hex');

const errors = [];
const fail = (msg) => errors.push(msg);

const { castLocalChart } = await import(
    pathToFileURL(path.join(BASELINE_ROOT, 'backend/src/knowledge/semantics/interpretationV3/natalCast.js')).href
);

// File cache for SHA-256 checks (reads cited baseline files from BASELINE_ROOT)
const fileCache = new Map();
function readSourceFile(rel) {
    if (!fileCache.has(rel)) {
        const full = path.join(BASELINE_ROOT, rel);
        if (!fs.existsSync(full)) return null;
        const text = lf(fs.readFileSync(full, 'utf8'));
        fileCache.set(rel, { text, lines: text.split('\n'), lfSha256: sha256Lf(text) });
    }
    return fileCache.get(rel);
}

let fileHashChecks = 0;
let spanHashChecks = 0;
let proseChecks = 0;
let witnessChecks = 0;
let candidateChecks = 0;

function walkCheck(node, trail) {
    if (node === null || typeof node !== 'object') return;
    if (Array.isArray(node)) {
        node.forEach((item, idx) => walkCheck(item, `${trail}[${idx}]`));
        return;
    }

    // 1. Source file hash check
    if (typeof node.path === 'string' && typeof node.lfSha256 === 'string') {
        const f = readSourceFile(node.path);
        fileHashChecks += 1;
        if (!f) fail(`${trail}: missing source file ${node.path}`);
        else if (f.lfSha256 !== node.lfSha256) {
            fail(`${trail}: file lfSha256 mismatch for ${node.path}: expected ${node.lfSha256}, actual ${f.lfSha256}`);
        }
    }

    // 2. Span hash check (any span locator object must carry fileLfSha256 and lfSpanSha256)
    const isSpanLocator =
        typeof node.path === 'string' &&
        (Object.hasOwn(node, 'startLine') ||
            Object.hasOwn(node, 'endLine') ||
            Object.hasOwn(node, 'lfSpanSha256') ||
            Object.hasOwn(node, 'fileLfSha256'));
    if (isSpanLocator) {
        const hasFileHash = typeof node.fileLfSha256 === 'string' && node.fileLfSha256.length > 0;
        const hasSpanHash = typeof node.lfSpanSha256 === 'string' && node.lfSpanSha256.length > 0;
        if (!hasFileHash || !hasSpanHash) {
            fail(`${trail}: span locator for ${node.path} lacks fileLfSha256 or lfSpanSha256`);
        } else if (!Number.isInteger(node.startLine) || !Number.isInteger(node.endLine)) {
            fail(`${trail}: span locator for ${node.path} lacks integer startLine/endLine`);
        } else {
            const f = readSourceFile(node.path);
            spanHashChecks += 1;
            if (!f) fail(`${trail}: missing span file ${node.path}`);
            else {
                if (f.lfSha256 !== node.fileLfSha256) {
                    fail(`${trail}: fileLfSha256 mismatch for ${node.path}`);
                }
                if (node.startLine < 1 || node.endLine < node.startLine || node.endLine > f.lines.length) {
                    fail(`${trail}: invalid line range ${node.startLine}-${node.endLine} in ${node.path}`);
                } else {
                    const spanText = f.lines.slice(node.startLine - 1, node.endLine).join('\n');
                    const actualSpanSha = sha256Lf(spanText);
                    if (actualSpanSha !== node.lfSpanSha256) {
                        fail(`${trail}: lfSpanSha256 mismatch for ${node.path}:${node.startLine}-${node.endLine}`);
                    }
                    if (typeof node.excerpt === 'string' && lf(node.excerpt) !== spanText) {
                        fail(`${trail}: excerpt mismatch for ${node.path}:${node.startLine}-${node.endLine}`);
                    }
                }
            }
        }
    }

    // 3. draftPublicProseVi cleanliness
    if (typeof node.draftPublicProseVi === 'string') {
        proseChecks += 1;
        if (/[\u3400-\u9fff\uf900-\ufaff]/.test(node.draftPublicProseVi)) {
            fail(`${trail}: draftPublicProseVi contains raw Han characters`);
        }
        if (/\bJ[123]:\d+\b|\bL\d+\b/.test(node.draftPublicProseVi)) {
            fail(`${trail}: draftPublicProseVi contains internal line/source code`);
        }
        if (/\btuHoaMap\b/.test(node.draftPublicProseVi)) {
            fail(`${trail}: draftPublicProseVi contains internal tuHoaMap code token`);
        }
    }

    for (const [k, v] of Object.entries(node)) {
        walkCheck(v, `${trail}.${k}`);
    }
}

function verifyWitness(cand, w, kind) {
    witnessChecks += 1;
    if (!w || w.evidenceClass !== 'ENGINE_CAST') {
        fail(`${cand.candidateId}.${kind}: evidenceClass must be ENGINE_CAST`);
        return;
    }
    const cast = castLocalChart(w.input);
    if (cast.calendar.certainty !== 'COMPUTED' || !cast.normalizedChart?.ok) {
        fail(`${cand.candidateId}.${kind}: castLocalChart did not return COMPUTED/ok`);
        return;
    }
    const pal = cast.normalizedChart.palaces.find((p) => p.functionId === w.palace?.functionId);
    if (!pal) {
        fail(`${cand.candidateId}.${kind}: missing palace ${w.palace?.functionId}`);
        return;
    }
    if (pal.branchId !== w.palace.branchId || pal.branchName !== w.palace.branchName) {
        fail(`${cand.candidateId}.${kind}: branch mismatch (${pal.branchId}/${pal.branchName} vs ${w.palace.branchId}/${w.palace.branchName})`);
    }
    const actualStars = new Set(pal.stars.map((s) => s.starId));
    const actualMajors = pal.stars
        .filter((s) => s.category === 'chinh_tinh' || s.list === 'major')
        .map((s) => s.starId);
    const expectedMajors = w.palace.majorStars || [];
    for (const ms of expectedMajors) {
        if (!actualStars.has(ms)) fail(`${cand.candidateId}.${kind}: expected major star ${ms} missing at ${pal.functionId}`);
    }
    const isSoloWitness =
        w.expectedSolo === true ||
        (expectedMajors.length === 1 && typeof w.verificationNote === 'string' && /\bsolo\b/i.test(w.verificationNote));
    if (isSoloWitness) {
        const expectedSorted = [...new Set(expectedMajors)].sort();
        const actualSorted = [...new Set(actualMajors)].sort();
        if (
            actualSorted.length !== expectedSorted.length ||
            !expectedSorted.every((ms, i) => actualSorted[i] === ms)
        ) {
            fail(`${cand.candidateId}.${kind}: solo major mismatch (expected [${expectedSorted.join(',')}], actual [${actualSorted.join(',')}])`);
        }
    }
    if (!actualStars.has(cand.target.starId)) {
        fail(`${cand.candidateId}.${kind}: target star ${cand.target.starId} absent at ${pal.functionId}`);
    }
    const cohosts = cand.target.cohostStarIds || [];
    if (kind === 'positiveWitness') {
        for (const ch of cohosts) {
            if (!actualStars.has(ch)) fail(`${cand.candidateId}.positiveWitness: required cohost ${ch} missing`);
        }
        if (cand.target.requiredAuxSet) {
            const auxPresent = cand.target.requiredAuxSet.filter((s) => actualStars.has(s)).length;
            if (auxPresent < 1) fail(`${cand.candidateId}.positiveWitness: expected >=1 requiredAuxSet star`);
        }
    } else if (kind === 'negativeControl') {
        for (const ch of cohosts) {
            if (actualStars.has(ch)) fail(`${cand.candidateId}.negativeControl: cohost ${ch} should be absent`);
        }
        if (cand.target.requiredAuxSet) {
            const auxPresent = cand.target.requiredAuxSet.filter((s) => actualStars.has(s)).length;
            if (auxPresent !== 0) fail(`${cand.candidateId}.negativeControl: expected 0 requiredAuxSet stars, found ${auxPresent}`);
        }
    }
}

// Check all required files exist & are LF-only
for (const rel of REQUIRED_FILES) {
    const full = path.join(ROOT, rel);
    if (!fs.existsSync(full)) {
        fail(`Missing required file: ${rel}`);
        continue;
    }
    const raw = fs.readFileSync(full);
    if (raw.includes(0x0d)) {
        fail(`CRLF/CR byte detected in ${rel}`);
    }
}

// Check own file is LF-only
if (fs.readFileSync(__filename).includes(0x0d)) {
    fail('CRLF/CR byte detected in scripts/qa/verify-wave9-research.mjs');
}

// Validate each JSON packet
const loaded = {};
for (const rel of JSON_PACKETS) {
    const full = path.join(ROOT, rel);
    if (!fs.existsSync(full)) continue;
    let doc;
    try {
        doc = JSON.parse(fs.readFileSync(full, 'utf8'));
    } catch (err) {
        fail(`Invalid JSON in ${rel}: ${err.message}`);
        continue;
    }
    loaded[rel] = doc;

    // Governance locks
    for (const [k, expected] of Object.entries(REQUIRED_LOCKS)) {
        if (doc[k] !== expected) {
            fail(`${rel}: governance lock ${k} mismatch (expected ${JSON.stringify(expected)}, got ${JSON.stringify(doc[k])})`);
        }
    }

    // Recursive hash & prose checks
    walkCheck(doc, rel);

    // §4 candidates
    if (Array.isArray(doc.candidates)) {
        for (const c of doc.candidates) {
            candidateChecks += 1;
            for (const f of REQUIRED_CANDIDATE_FIELDS) {
                if (!Object.hasOwn(c, f)) fail(`${rel} [${c.candidateId}]: missing §4 field ${f}`);
            }
            if (c.sourceAuthentication !== 'UNRESOLVED' || c.rights !== 'UNRESOLVED') {
                fail(`${rel} [${c.candidateId}]: sourceAuthentication/rights must be UNRESOLVED`);
            }
            verifyWitness(c, c.positiveWitness, 'positiveWitness');
            verifyWitness(c, c.negativeControl, 'negativeControl');
        }
    }
}

// Targeted quantitative invariants
const p1 = loaded['docs/knowledge/research/phase6c-tai-bach-quan-loc/packet.v1.json'];
if (p1) {
    if (p1.candidates?.length !== 7) fail(`phase6c-tai-bach-quan-loc: expected 7 candidates, got ${p1.candidates?.length}`);
    if (p1.palaceSnapshotFromBaseline?.quanLoc?.majorWithheldCount !== 3) fail('Quan Loc withheld count !== 3');
}
const p2 = loaded['docs/knowledge/research/phase6c-menh-phu-the-remaining-palaces/packet.v1.json'];
if (p2) {
    if (p2.candidates?.length !== 4) fail(`phase6c-menh-phu-the-remaining-palaces: expected 4 candidates, got ${p2.candidates?.length}`);
    if (p2.derivedMajorCells8?.totalCount !== 8) fail('Derived major cells !== 8');
    if (p2.phuTheAudit?.symmetry24Pairs?.sumCheck !== 24) fail('Phu The 24-pair symmetry sum !== 24');
}
const p3 = loaded['docs/planning/adoption/pending/Q-BR-01A/mdc-br-complete-1-simulation.v1.json'];
if (p3) {
    if (p3.xianOverlaySeats15?.total !== 15) fail('閑 overlay seats !== 15');
    if (p3.xianOverlaySeats15?.documented !== 12 || p3.xianOverlaySeats15?.unresolved !== 3) fail('閑 overlay split !== 12/3');
    if (p3.mvBlockedUnits?.liveCount !== 5 || p3.mvBlockedUnits?.researchOnlyCount !== 1) fail('["M","V"] unit counts !== 5 live + 1 research-only');
    if (p3.brContestCells8?.count !== 8) fail('BR-CONTEST count !== 8');
}
const p4 = loaded['docs/knowledge/research/phase6e-tuhoa-sup15-ambody/packet.v1.json'];
if (p4) {
    if (p4.sup15Audit?.totalCells !== 15) fail('sup15 totalCells !== 15');
    if (p4.sup15Audit?.zeroDecisionAuthorableToday !== 0) fail('sup15 zeroDecisionAuthorableToday !== 0');
    if (p4.tuHoaGeneralEssays?.length !== 4) fail('Tứ Hóa general essays !== 4');
    if (p4.amBodyAudit?.reachableBodyPalacesCount !== 6) fail('AM-BODY reachable palaces !== 6');
}
const p5 = loaded['docs/knowledge/research/phase6d-a44-temporal/packet.v1.json'];
if (p5) {
    if (p5.datedEventProblemsCount !== 0) fail('temporal datedEventProblemsCount !== 0');
    if (p5.predictiveClaimsAllowed !== false) fail('temporal predictiveClaimsAllowed must be false');
    if (p5.periodTraitCandidates6?.length !== 6) fail('TEMP-TRAIT count !== 6');
    for (const t of p5.periodTraitCandidates6 || []) {
        if (t.scoring !== 'NONE' || t.predictiveClaim !== false) fail(`TEMP-TRAIT ${t.id} violates non-predictive lock`);
    }
    if (p5.liveTemporalAsymmetries4?.length !== 4) fail('temporal asymmetries count !== 4');
}
const p6 = loaded['docs/knowledge/research/phase7a-j1-thien-luong/packet.v1.json'];
if (p6) {
    if (p6.derivedMajor5Classification?.j1GatedCount !== 3 || p6.derivedMajor5Classification?.noStandaloneClauseCount !== 2) {
        fail('phase7a-j1-thien-luong classification split !== 3/2');
    }
}
const p7 = loaded['docs/knowledge/research/phase7a-classical-casebooks/packet.v1.json'];
if (p7) {
    if (p7.expertGoldenGate?.stratifiedWitnessCorpusCount !== 23) fail('STRATIFIED_WITNESSES count !== 23');
    if (p7.expertGoldenGate?.allFixturesExpertVerified !== false) fail('allFixturesExpertVerified must be false');
}

// Guard non-zero check counts (prevents vacuous pass)
if (!(fileHashChecks > 0 && spanHashChecks > 0 && witnessChecks > 0)) {
    fail(
        `Non-zero check count guard failed: fileHashChecks=${fileHashChecks}, spanHashChecks=${spanHashChecks}, witnessChecks=${witnessChecks}`
    );
}

// Guard TEST_FIXTURES.md ## Expert-verified golden case remains empty
const tf = readSourceFile('docs/engineering/TEST_FIXTURES.md');
if (!tf || !tf.text.includes('Không có file expert-verified golden.')) {
    fail('TEST_FIXTURES.md expert-verified golden guard text missing or modified');
}

if (errors.length > 0) {
    console.error(`WAVE9_RESEARCH_VERIFY_FAILED (${errors.length} error(s)):`);
    for (const e of errors) console.error(`  - ${e}`);
    process.exit(1);
}

console.log(JSON.stringify({
    ok: true,
    verifier: 'scripts/qa/verify-wave9-research.mjs',
    filesChecked: REQUIRED_FILES.length,
    jsonPackets: JSON_PACKETS.length,
    candidateChecks,
    witnessChecks,
    fileHashChecks,
    spanHashChecks,
    proseChecks,
    datedEventProblemsCount: 0,
    crBytesFound: 0,
}, null, 2));
