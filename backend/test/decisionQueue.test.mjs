// Tests for backend/scripts/decisionQueue.mjs (read-only owner decision queue generator).
// Expected values are read straight from the committed register, adjudication JSON and oracle files, not from the
// generator. Mutation tests run on a temporary copy of exactly the files the generator read.
import test, { after } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { OUT_JSON, OUT_MD, QUEUE_PLAN, crossCheckCounts, extractPacketConfidence, expertiseOf, generate, main, renderJson, renderMarkdown } from '../scripts/decisionQueue.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const SCRIPT = join(ROOT, 'backend', 'scripts', 'decisionQueue.mjs');
const readJson = (rel) => JSON.parse(readFileSync(join(ROOT, rel), 'utf8'));
const readText = (rel) => readFileSync(join(ROOT, rel), 'utf8').replace(/\r\n/g, '\n');
const run = (...args) => spawnSync(process.execPath, [SCRIPT, ...args], { encoding: 'utf8' });

const REGISTER = 'docs/engineering/quality/decision-packets/OWNER_DECISION_REGISTER.md';
const ADJ_A = 'docs/engineering/quality/adjudication/claims_01_02_07.json';
const ADJ_B = 'docs/engineering/quality/adjudication/claims_09_12_13_14.json';
const REPORT = 'docs/engineering/semantic-engine/diagnostics-report.json';
const DOMAIN = 'docs/engineering/quality/semantic-engine-v1-validation/domain-evidence.json';

const adjA = readJson(ADJ_A);
const adjB = readJson(ADJ_B);
const report = readJson(REPORT);
const domain = readJson(DOMAIN);
const registerText = readText(REGISTER);
const plainRegister = registerText.replace(/\*\*/g, '').replace(/`/g, '');

const built = generate();
const entryOf = (key) => built.doc.entries.find((e) => e.key === key);
const readingOf = (claimN, id) => built.doc.entries.flatMap((e) => e.hypotheticalCohortDelta).find((r) => r.n === claimN && r.readingId === id);

const tmpRoots = [];
after(() => { for (const dir of tmpRoots) rmSync(dir, { recursive: true, force: true }); });
function fixture() {
    const dir = mkdtempSync(join(tmpdir(), 'decision-queue-'));
    tmpRoots.push(dir);
    for (const rel of built.inputs) {
        if (!existsSync(join(ROOT, rel))) continue;
        mkdirSync(dirname(join(dir, rel)), { recursive: true });
        copyFileSync(join(ROOT, rel), join(dir, rel));
    }
    return dir;
}
const mutateJson = (dir, rel, fn) => {
    const file = join(dir, rel);
    const j = JSON.parse(readFileSync(file, 'utf8'));
    fn(j);
    writeFileSync(file, JSON.stringify(j));
};
const mutateText = (dir, rel, fn) => {
    const file = join(dir, rel);
    writeFileSync(file, fn(readFileSync(file, 'utf8')));
};
// Run main() on a temporary tree and capture its exit code and console output.
function runMain(dir, ...args) {
    const logs = [];
    const errs = [];
    const { log, error } = console;
    console.log = (...a) => logs.push(a.join(' '));
    console.error = (...a) => errs.push(a.join(' '));
    try {
        return { code: main(args, dir), out: logs.join('\n'), err: errs.join('\n') };
    } finally {
        console.log = log;
        console.error = error;
    }
}

test('the committed fixtures are clean: no problem, cross-check agrees', () => {
    assert.deepEqual(built.problems, []);
    assert.equal(built.doc.crossCheck.status, 'AGREE');
    assert.equal(built.doc.crossCheck.readings, 61);
});

test('--check passes on the committed outputs and they equal a fresh generation', () => {
    const result = run('--check');
    assert.equal(result.status, 0, result.stderr + result.stdout);
    assert.match(result.stdout, /cross-check AGREE/);
    assert.equal(readText(OUT_JSON), renderJson(built.doc));
    assert.equal(readText(OUT_MD), renderMarkdown(built.doc));
});

test('priority order and coverage: every distinct register decision is queued exactly once', () => {
    const wanted = [['X-01'], ['X-02'], ['D-04', 'D-05'], ['D-06'], ['D-07'], ['D-08', 'D-09', 'D-11', 'D-12', 'D-10', 'D-14'], ['D-01', 'D-02', 'D-03', 'X-09'], ['D-13'], ['Q-BR-02', 'Q-BR-03', 'Q-BR-04']];
    wanted.forEach((ids, i) => assert.deepEqual(built.doc.entries[i].registerIds, ids, `entry ${i + 1}`));
    assert.deepEqual(built.doc.entries.map((e) => e.rank), built.doc.entries.map((_, i) => i + 1));
    // independent read of the register: ids of the first column, Q-BR-05 repeats D-13
    const ids = [...registerText.matchAll(/^\| (D-\d{2}|X-\d{2}|Q-BR-\d{2})\b/gm)].map((m) => m[1]);
    assert.equal(ids.length, 27);
    const distinct = ids.filter((id) => id !== 'Q-BR-05');
    assert.equal(distinct.length, 26);
    const queued = built.doc.entries.flatMap((e) => e.registerIds);
    assert.deepEqual([...queued].sort(), [...distinct].sort());
    assert.equal(new Set(queued).size, queued.length);
    assert.deepEqual(entryOf('DQ-08').aliases, ['Q-BR-05']);
    assert.equal(QUEUE_PLAN.flatMap((q) => q.ids).length, 26);
});

test('ordering rule: every claim-specific decision for claims 12 to 14 sits in DQ-06, whatever it depends on (D-13 has its own slot)', () => {
    const ids = [];
    for (const m of registerText.matchAll(/^\| (D-\d{2})[^|]*\| #(\d+)/gm)) if (Number(m[2]) >= 12 && Number(m[2]) <= 14) ids.push(m[1]);
    assert.deepEqual(ids.sort(), ['D-08', 'D-09', 'D-10', 'D-11', 'D-12', 'D-13', 'D-14']);
    const group = entryOf('DQ-06').registerIds;
    for (const id of ids.filter((x) => x !== 'D-13')) assert.ok(group.includes(id), id + ' belongs in DQ-06');
    assert.ok(!group.includes('D-13'));
    assert.deepEqual(entryOf('DQ-08').registerIds, ['D-13']);
    // no #12-#14 decision may rank behind the #1 entry (DQ-07) except D-13
    const behind = built.doc.entries.filter((e) => e.rank > 7).flatMap((e) => e.registerIds);
    for (const id of ids.filter((x) => x !== 'D-13')) assert.ok(!behind.includes(id), id + ' ranked after #1');
});

test('every entry is OPEN; the queue records no decision, approval or release', () => {
    for (const e of built.doc.entries) {
        assert.equal(e.status, 'OPEN');
        for (const item of e.items) assert.equal(item.status, 'OPEN');
    }
    const text = readText(OUT_MD) + readText(OUT_JSON);
    assert.equal(/\bMET\b/.test(text.replace(/nothing is MET/g, '')), false);
    assert.equal(/RECORD_GRANTS/.test(text), false);
    const statuses = [...JSON.stringify(built.doc.entries).matchAll(/"status":"([^"]*)"/g)].map((m) => m[1]);
    assert.ok(statuses.length >= 15 + 26);
    assert.ok(statuses.every((v) => v === 'OPEN'), 'no other status value');
    assert.equal(/\b(APPROVED|ADOPTED|DECIDED|ACCEPTED)\b/.test(text), false);
    assert.equal(built.doc.label, 'AI_PREPARED_NOT_A_DECISION');
    assert.match(readText(OUT_MD), /AI recommendation \(not a decision\)/);
});

test('questions, options, AI recommendations, dependencies and deciders are copied from the register', () => {
    for (const e of built.doc.entries) {
        for (const item of e.items) {
            for (const field of ['question', 'options', 'aiRecommendation', 'dependsOn', 'whoDecides']) {
                assert.ok(item[field] && plainRegister.includes(item[field]), `${item.id} ${field} is not register text`);
            }
        }
    }
    assert.deepEqual(entryOf('DQ-03').requiredExpertise, ['c7 panel', 'classical reader', 'owner']);
    assert.deepEqual(expertiseOf('reader; owner records'), ['owner', 'classical reader']);
    assert.deepEqual(expertiseOf('owner (safety)'), ['owner']);
});

test('hypothetical cohort deltas are the adjudication numbers, equal to the oracle and the diagnostics report', () => {
    const adjById = new Map();
    for (const c of adjA.claims) c.interpretations.forEach((i) => adjById.set(i.id, [i.cohort.firesBefore, i.cohort.firesAfter]));
    for (const c of Object.values(adjB.claims)) for (const [id, i] of Object.entries(c.interpretations)) adjById.set(id, [i.firesBefore, i.firesAfter]);
    let seen = 0;
    for (const e of built.doc.entries) {
        for (const r of e.hypotheticalCohortDelta) {
            seen += 1;
            const [before, after] = adjById.get(r.readingId);
            assert.equal(r.firesBefore, before, r.readingId);
            assert.equal(r.firesAfter, after, r.readingId);
            assert.equal(r.firesBefore, domain.scenarios[r.readingId].before);
            assert.equal(r.firesAfter, domain.scenarios[r.readingId].after);
            assert.equal(r.delta, after - before);
            assert.equal(r.representable, report.claims.flatMap((c) => c.readings).find((x) => x.id === r.readingId).representable);
        }
    }
    assert.ok(seen > 100, `${seen} reading rows`);
    // values the register states in words
    assert.deepEqual([readingOf(9, '9B').firesBefore, readingOf(9, '9B').firesAfter], [92, 74]);
    assert.deepEqual([readingOf(12, '12B-host').firesBefore, readingOf(12, '12B-host').firesAfter], [88, 45]);
    assert.deepEqual([readingOf(13, '13G-male+B-host').firesBefore, readingOf(13, '13G-male+B-host').firesAfter], [96, 30]);
    assert.deepEqual([readingOf(14, '14P-T').firesBefore, readingOf(14, '14P-T').firesAfter], [114, 56]);
    assert.deepEqual([readingOf(2, 'I2-B').firesBefore, readingOf(2, 'I2-B').firesAfter], [22, 28]);
    assert.deepEqual([readingOf(7, 'I7-B6').firesBefore, readingOf(7, 'I7-B6').firesAfter], [18, 14]);
    assert.equal(readingOf(9, '9C').noteFires, 18);
});

test('unresolved and unrepresentable readings are never shown as a plain boolean', () => {
    const all = built.doc.entries.flatMap((e) => e.hypotheticalCohortDelta);
    for (const id of ['14L', '14T', '14P-T', '14P-L']) {
        const r = all.find((x) => x.readingId === id);
        assert.equal(r.determinacy, 'UNRESOLVED_BOUNDED', id);
        assert.ok(r.runnerRange[0] < r.runnerRange[1], id);
        assert.ok(r.runnerRange[0] <= r.firesAfter && r.firesAfter <= r.runnerRange[1], id);
    }
    for (const id of ['13G-male', '13G-male+B-host', '14G-male', '14G-male+B-host', '14P-T+male', 'I7-G']) {
        assert.equal(all.find((x) => x.readingId === id).determinacy, 'NOT_REPRESENTABLE', id);
    }
    assert.match(readText(OUT_MD), /UNRESOLVED_BOUNDED, runner 96\.\.114/);
});

test('evidence strength and risks are copied from the adjudication JSON; UNSTATED where it records none', () => {
    const dq01 = entryOf('DQ-01');
    const c9 = dq01.evidenceStrength.find((v) => v.n === 9);
    assert.equal(c9.sourceConfidence, adjB.claims['9'].sourceConfidence);
    assert.equal(dq01.risks.find((v) => v.n === 9).safety, adjB.claims['9'].safety);
    const c7 = dq01.evidenceStrength.find((v) => v.n === 7);
    assert.equal(c7.sourceConfidence, adjA.claims.find((c) => c.n === 7).notes.sourceConfidence);
    // claims 4 and 6 have no adjudication entry: honest UNSTATED, never invented
    const dq09 = entryOf('DQ-09');
    for (const n of [4, 6]) {
        assert.equal(dq09.evidenceStrength.find((v) => v.n === n).sourceConfidence, 'UNSTATED');
        assert.equal(dq09.risks.find((v) => v.n === n).safety, 'UNSTATED');
    }
    // a row with no affected claim at all
    assert.equal(entryOf('DQ-15').evidenceStrength, 'UNSTATED');
    assert.equal(entryOf('DQ-15').risks, 'UNSTATED');
    assert.equal(extractPacketConfidence('no such sentence'), 'UNSTATED');
    assert.equal(extractPacketConfidence('x\nConfidence: medium for A; low for B. Next sentence.'), 'medium for A; low for B.');
});

test('rows without a candidate reading are declared cross-cutting, with the reason, not dropped', () => {
    for (const key of ['DQ-13', 'DQ-14', 'DQ-15']) {
        const e = entryOf(key);
        assert.equal(e.hypotheticalCohortDelta.length, 0, key);
        assert.ok(Array.isArray(e.noCandidateReading) && e.noCandidateReading[0].reason.length > 10, key);
    }
    assert.ok(entryOf('DQ-01').hypotheticalCohortDelta.length > 0);
    assert.ok(entryOf('DQ-07').noCandidateReading === null || entryOf('DQ-07').hypotheticalCohortDelta.length > 0);
});

test('a count disagreement between the three sources makes the generator fail with a message', () => {
    // oracle (domain-evidence) disagrees with the adjudication
    let dir = fixture();
    mutateJson(dir, DOMAIN, (j) => { j.scenarios['9B'].after = 75; });
    let result = generate({ root: dir });
    assert.ok(result.problems.some((p) => /MISMATCH 9B firesAfter/.test(p) && /adjudication=74/.test(p) && /domainEvidence=75/.test(p)), result.problems.join('\n'));
    let r = runMain(dir, '--write');
    assert.equal(r.code, 1);
    assert.match(r.err, /cannot be generated/);
    assert.match(r.err, /MISMATCH 9B firesAfter/);
    assert.equal(existsSync(join(dir, OUT_JSON)) || existsSync(join(dir, OUT_MD)), false, 'nothing written on failure');
    assert.equal(runMain(dir, '--check').code, 1);

    // adjudication JSON disagrees with the oracle and with the report it was copied into
    dir = fixture();
    mutateJson(dir, ADJ_B, (j) => { j.claims['12'].interpretations['12B-host'].firesAfter = 46; });
    result = generate({ root: dir });
    assert.ok(result.problems.some((p) => /MISMATCH 12B-host firesAfter/.test(p)));
    assert.ok(result.problems.some((p) => /sha256 of the adjudication file/.test(p)), 'oracle pins the adjudication digest');

    // the runner's own count disagrees with both
    dir = fixture();
    mutateJson(dir, REPORT, (j) => { j.claims.find((c) => c.n === 9).readings.find((x) => x.id === '9B').fires += 1; });
    result = generate({ root: dir });
    assert.ok(result.problems.some((p) => /MISMATCH 9B firesAfter \(runner\)/.test(p)), result.problems.join('\n'));

    // a bounded reading whose recorded value leaves the runner's bound
    dir = fixture();
    mutateJson(dir, REPORT, (j) => { j.claims.find((c) => c.n === 14).readings.find((x) => x.id === '14L').fires = 0; });
    result = generate({ root: dir });
    assert.ok(result.problems.some((p) => /14L firesAfter \(runner bound\)/.test(p)));

    // a reading present in one source and absent in another
    dir = fixture();
    mutateJson(dir, DOMAIN, (j) => { delete j.scenarios['14V']; });
    result = generate({ root: dir });
    assert.ok(result.problems.some((p) => /id set \(domainEvidence vs adjudication\)/.test(p) && /14V/.test(p)));

    // cohort size
    dir = fixture();
    mutateJson(dir, DOMAIN, (j) => { j.current.charts = 1151; });
    assert.ok(generate({ root: dir }).problems.some((p) => /MISMATCH cohort charts/.test(p)));

    // note count and gained/lost
    dir = fixture();
    mutateJson(dir, DOMAIN, (j) => { j.scenarios['9C'].noteFires = 17; j.scenarios['I2-B'].gained = 5; });
    result = generate({ root: dir });
    assert.ok(result.problems.some((p) => /MISMATCH 9C noteFires/.test(p)));
    assert.ok(result.problems.some((p) => /MISMATCH I2-B gained/.test(p)));
});

test('crossCheckCounts is silent on the committed data and exact about what it compares', () => {
    const adjDigests = {};
    for (const rel of [ADJ_A, ADJ_B]) adjDigests[rel] = createHash('sha256').update(readText(rel)).digest('hex');
    const result = crossCheckCounts({ adjA, adjB, report, domain, adjDigests });
    assert.deepEqual(result.problems, []);
    assert.equal(result.readings, 61);
    assert.ok(result.compared >= 61);
});

test('a register status other than OPEN, or a register row left out of the queue, is a failure', () => {
    let dir = fixture();
    mutateText(dir, REGISTER, (t) => t.replace(/(\| D-07 .*\| )OPEN( \|)/, '$1APPROVED$2'));
    let result = generate({ root: dir });
    assert.ok(result.problems.some((p) => /D-07 has status "APPROVED"/.test(p)), result.problems.join('\n'));
    assert.equal(runMain(dir, '--write').code, 1);

    // a new register row that the plan does not queue
    dir = fixture();
    mutateText(dir, REGISTER, (t) => t.replace('| X-09 |', '| X-10 | Extra question | none | none | none | owner | OPEN |\n| X-09 |'));
    result = generate({ root: dir });
    assert.ok(result.problems.some((p) => /X-10 must appear in exactly one queue entry/.test(p) || /27 rows/.test(p)), result.problems.join('\n'));
});

test('output is deterministic and --write and --check refuse to be combined', () => {
    const a = generate();
    const b = generate();
    assert.equal(renderJson(a.doc), renderJson(b.doc));
    assert.equal(renderMarkdown(a.doc), renderMarkdown(b.doc));
    const first = run();
    const second = run();
    assert.equal(first.status, 0);
    assert.equal(first.stdout, second.stdout);
    assert.ok(!/\d{4}-\d{2}-\d{2}T\d{2}:/.test(renderJson(a.doc)), 'no timestamps');
    assert.equal(run('--write', '--check').status, 2);
});

test('default and --check write nothing; the script has no network or process access', () => {
    const files = [OUT_JSON, OUT_MD].map((rel) => join(ROOT, rel));
    const before = files.map((f) => [statSync(f).mtimeMs, readFileSync(f, 'utf8')]);
    run();
    run('--check');
    assert.deepEqual(files.map((f) => [statSync(f).mtimeMs, readFileSync(f, 'utf8')]), before);
    const source = readFileSync(SCRIPT, 'utf8');
    for (const forbidden of ['node:http', 'node:https', 'node:net', 'node:dgram', 'node:child_process', 'fetch(', 'XMLHttpRequest', 'WebSocket']) {
        assert.equal(source.includes(forbidden), false, forbidden);
    }
    assert.equal((source.match(/writeFileSync\(/g) || []).length, 2);
    assert.ok(!/\b(import|from)\b.*src\/(engine|knowledge)/.test(source), 'reads committed data only, imports no runtime module');
});

test('generated text keeps Han runs to 4 characters or fewer', () => {
    const longest = Math.max(0, ...(readText(OUT_MD) + readText(OUT_JSON)).match(/\p{Script=Han}+/gu).map((r) => [...r].length));
    assert.ok(longest <= 4, `longest Han run ${longest}`);
});

