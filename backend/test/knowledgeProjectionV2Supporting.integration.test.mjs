// V2 supporting-evidence extension over the live frozen corpus, plus CLI isolation. Documentary fidelity is not source verification,
// formula approval or a runtime decision. Counts come from the repository at test time, never hardcoded.
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { buildResearchProjection } from '../src/knowledge/projection/buildProjection.js';
import { QUOTE_WITHHELD, SUPPORTING_FILES } from '../src/knowledge/projection/wave3Supporting.js';
import { publicEligibleEntries, readProjectionArtifact, serializeProjection, validateProjection, writeProjectionAtomic } from '../src/knowledge/projection/projectionArtifact.js';
import { makeSupportingRepo } from './fixtures/wave3SupportingRepo.mjs';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const backendRoot = path.join(repoRoot, 'backend');
const read = file => JSON.parse(fs.readFileSync(path.join(repoRoot, file), 'utf8'));
const sqlite = path.join(backendRoot, 'data', 'tuvi.sqlite');
const sqliteHash = () => (fs.existsSync(sqlite) ? crypto.createHash('sha256').update(fs.readFileSync(sqlite)).digest('hex') : 'absent');
const sqliteBefore = sqliteHash();
const ALL = [...SUPPORTING_FILES.stars, ...SUPPORTING_FILES.brightness, ...SUPPORTING_FILES.tuHoa];

const v1 = buildResearchProjection({ trustBase: 'HEAD' });
const v2 = buildResearchProjection({ version: 2, trustBase: 'HEAD' });
const { projection: p, reads } = buildResearchProjection({ version: 2, withSupportingEvidence: true, trustBase: 'HEAD' });
assert.deepEqual(validateProjection(p), { ok: true, errors: [] });
assert.equal(serializeProjection(p), serializeProjection(buildResearchProjection({ version: 2, withSupportingEvidence: true, trustBase: 'HEAD' }).projection));
assert.deepEqual(reads, [...v2.reads, ...ALL].sort());
// Canonical records, claims, cells and the research index are untouched by the extension.
const index = read('docs/knowledge/research/KNOWLEDGE_RECORD_INDEX.json');
const claimsDoc = read('docs/knowledge/interpretation-claims.json');
for (const key of ['records', 'claims', 'cells', 'counts', 'rejected']) assert.deepEqual(p[key], v1.projection[key], key);
assert.deepEqual(p.formationEvidence, v2.projection.formationEvidence);
assert.deepEqual(p.inputs.index, v1.projection.inputs.index);
assert.equal(p.records.length, index.records.length);
assert.equal(p.claims.length, claimsDoc.claims.length);
assert.equal(p.counts.release.records.publicInterpretation + p.counts.release.claims.publicInterpretation, 0);
assert.deepEqual(publicEligibleEntries(p), { records: [], claims: [] });

// Fidelity against the frozen packets.
const [semantics, compat] = SUPPORTING_FILES.stars.map(read);
const [bright, matrix] = SUPPORTING_FILES.brightness.map(read);
const [tuHoa] = SUPPORTING_FILES.tuHoa.map(read);
const { stars, brightness, tuHoa: th } = p.supportingEvidence;
const refOf = s => ({ witness: s.witness, profile: s.profile, locator: s.locator, note: s.note ?? null });
// Exact equality, except that a QUOTE_WITHHELD marker may stand for one Han run of the frozen text. The pattern is
// built from the projected value and tested against the raw packet, so withheld text cannot hide other changes.
const escape = value => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
function faithful(actual, expected, label) {
    if (typeof actual === 'string' && typeof expected === 'string' && actual.includes(QUOTE_WITHHELD)) {
        const pattern = new RegExp(`^${actual.split(QUOTE_WITHHELD).map(escape).join('\\p{Script=Han}+')}$`, 'u');
        return assert.ok(pattern.test(expected), label ?? actual);
    }
    if (Array.isArray(actual) && Array.isArray(expected)) { assert.equal(actual.length, expected.length, label); return actual.forEach((v, i) => faithful(v, expected[i], label)); }
    if (actual && expected && typeof actual === 'object' && typeof expected === 'object') {
        assert.deepEqual(Object.keys(actual).sort(), Object.keys(expected).sort(), label);
        return Object.keys(actual).forEach(k => faithful(actual[k], expected[k], label));
    }
    return assert.deepEqual(actual, expected, label);
}
assert.deepEqual(stars.supportingStars.map(s => s.starId), semantics.stars.map(s => s.id).sort());
for (const raw of semantics.stars) {
    const row = stars.supportingStars.find(s => s.starId === raw.id);
    for (const [key, from] of [['zh', 'zh'], ['vi', 'vi'], ['runtimeName', 'runtimeName'], ['depth', 'depth'], ['kind', 'kind'], ['brightnessNote', 'brightness'], ['schoolVariation', 'schoolVariation'], ['unresolved', 'unresolved'], ['wave2Locators', 'wave2']]) faithful(row[key], raw[from], `${raw.id}.${key}`);
    faithful(row.identityNote, raw.identityNote ?? null);
    assert.equal(row.pairWith, raw.pairWith ?? null);
    faithful(row.aliases, raw.aliases.map(a => ({ text: a.text, profile: a.profile ?? null, sources: a.sources.map(refOf) })));
    faithful(row.placement, raw.placement.map(x => ({ profile: x.profile, rule: x.rule, runtimeMatch: x.runtimeMatch, witnessScope: x.witnessScope, note: x.note ?? null, sources: x.sources.map(refOf) })));
    faithful(row.relations.map(r => [r.relation, r.definition, r.basis, r.semanticClarity, r.witnessBasis, r.sources]),
        raw.relations.map(r => [r.relation, r.definition, r.basis, r.semanticClarity, r.witnessBasis, r.sources.map(refOf)]));
    for (const key of ['modifiers', 'adverse', 'exclusions']) assert.equal(row.interpretiveContent[key].count, raw[key].length);
}
// The hour-placed and year-placed 天空 records stay two identities, each with its recorded label.
const hour = stars.supportingStars.find(s => s.starId === 'tiankong_hour');
const year = stars.supportingStars.find(s => s.starId === 'tiankong_year');
assert.ok(hour && year && hour.zh !== year.zh && hour.runtimeName !== year.runtimeName);
faithful(stars.profileKnobs.map(k => [k.knob, k.values, k.status, k.witnessScope, k.consequence]), compat.knobs.map(k => [k.knob, k.values, k.status, k.witnessScope, k.consequence]));
assert.deepEqual(brightness.majorTable.t1.map(s => [s.star, s.cells]), Object.entries(bright.majorTable.t1).map(([star, v]) => [star, v.cells]));
for (const raw of bright.supportingRows) {
    const row = brightness.supportingRows.find(r => r.runtimeKey === raw.runtimeKey);
    faithful([row.verdict, row.runtime, row.conflictSplit, row.note], [raw.verdict, raw.runtime, raw.conflictSplit, raw.note]);
    assert.deepEqual(row.witnesses.map(w => [w.key, w.locator, w.cells, w.origin]), raw.witnesses.map(w => [w.key, w.locator, w.cells, w.origin]));
    for (const w of row.witnesses.filter(x => x.wave2Check === 'matches_wave2')) assert.deepEqual(w.cells, matrix.stars[row.zh].matrices[w.key].cells);
}
assert.ok(brightness.openQuestions[0].disposition.startsWith('OPEN'));
for (const raw of tuHoa.rows) {
    const row = th.stems.find(r => r.stem === raw.stem);
    for (const [id, prof] of Object.entries(raw.profiles)) assert.deepEqual([row.profiles[id].raw, row.profiles[id].stars, row.profiles[id].source], [prof.raw ?? null, prof.stars, refOf(prof.source)]);
    assert.deepEqual(row.cells, raw.cells);
    faithful(row.flags, raw.flags);
}
assert.deepEqual(th.differingCells, tuHoa.differingCells);
assert.deepEqual(Object.fromEntries(th.pairwiseDifferences.map(d => [d.pair, d.cells])), tuHoa.pairwiseDifferences);
// Source quotations and interpretive wording stay in the frozen packets.
const sectionText = JSON.stringify(p.supportingEvidence);
// Substring check: every Han run of 4+ characters in any frozen excerpt of the six inputs is absent from the
// section, wherever it might appear (free text, labels, values or locators).
const quoteRuns = new Set(); const prose = [];
for (const doc of [...SUPPORTING_FILES.stars, ...SUPPORTING_FILES.brightness, ...SUPPORTING_FILES.tuHoa].map(read)) (function walk(x) {
    if (Array.isArray(x)) return x.forEach(walk);
    if (x && typeof x === 'object') {
        if (typeof x.excerpt === 'string') for (const run of x.excerpt.match(/\p{Script=Han}+/gu) ?? []) if ([...run].length >= 4) quoteRuns.add(run);
        Object.values(x).forEach(walk);
    }
})(doc);
for (const s of semantics.stars) { for (const key of ['modifiers', 'adverse', 'exclusions']) prose.push(...s[key].map(e => e.text)); prose.push(s.hostPalace, ...s.majorInteractions); }
prose.push(tuHoa.calculationVsMeaning.meaning);
assert.ok(quoteRuns.size > 250);
assert.deepEqual([...quoteRuns].filter(run => sectionText.includes(run)), []);
assert.ok(sectionText.includes(QUOTE_WITHHELD), 'quoted free text is withheld, not silently dropped');
assert.deepEqual(prose.filter(e => e.length >= 4 && sectionText.includes(JSON.stringify(e))), []);

// No public route, controller, engine, interpretation, AI or DB module imports the projection or its new adapter.
const srcRoot = path.join(backendRoot, 'src');
const scan = dir => fs.readdirSync(dir, { withFileTypes: true }).flatMap(e => (e.isDirectory() ? scan(path.join(dir, e.name)) : [path.join(dir, e.name)]));
const projectionDir = path.join(srcRoot, 'knowledge', 'projection');
for (const file of [...scan(srcRoot), path.join(backendRoot, 'server.js')].filter(f => /\.(m?js)$/.test(f) && !f.startsWith(projectionDir))) {
    const text = fs.readFileSync(file, 'utf8');
    assert.ok(!text.includes('knowledge/projection') && !text.includes('wave3Supporting') && !text.includes('research-projection.v2-supporting') && !text.includes('2+supporting'), `${path.relative(backendRoot, file)} must not consume the research projection`);
}
for (const file of fs.readdirSync(projectionDir)) assert.ok(!/node:sqlite|db\/sqlite|DatabaseSync/.test(fs.readFileSync(path.join(projectionDir, file), 'utf8')), `${file} must not touch SQLite`);

// CLI (unchanged, outside this track): V1/V2 still build, --version 3 still fails, and an extension artifact can never
// replace a conventionally named V1/V2 artifact.
const fixture = makeSupportingRepo();
const output = fs.mkdtempSync(path.join(os.tmpdir(), 'projection-v2s-cli-'));
// These CLI tests exercise self-attested non-Git fixture roots, not the outer CI checkout.
const fixtureEnv = { ...process.env };
delete fixtureEnv.RESEARCH_CI_BASE;
const cli = (...args) => spawnSync(process.execPath, ['scripts/knowledgeProject.mjs', '--repo-root', fixture.root, ...args], { cwd: backendRoot, encoding: 'utf8', env: fixtureEnv });
try {
    const v1Out = path.join(output, 'research-projection.v1.json');
    const v2Out = path.join(output, 'research-projection.v2.json');
    assert.equal(cli('--out', v1Out).status, 0);
    assert.equal(cli('--version', '2', '--out', v2Out).status, 0);
    const before = [fs.readFileSync(v1Out), fs.readFileSync(v2Out)];
    assert.equal(readProjectionArtifact(v2Out).supportingEvidence, undefined);
    assert.equal(cli('--version', '3', '--out', v1Out).status, 1);
    const extension = buildResearchProjection({ repoRoot: fixture.root, trustBase: null, version: 2, withSupportingEvidence: true }).projection;
    for (const file of [v1Out, v2Out]) assert.throws(() => writeProjectionAtomic(file, extension), /refusing to write/);
    assert.ok(fs.readFileSync(v1Out).equals(before[0]) && fs.readFileSync(v2Out).equals(before[1]), 'the extension must not overwrite V1/V2 artifacts');
    const extensionOut = path.join(output, 'research-projection.v2-supporting.json');
    writeProjectionAtomic(extensionOut, extension);
    assert.equal(readProjectionArtifact(extensionOut).formatVersion, 'b3.research-projection/2+supporting/1');
    // The unchanged CLI rebuilds plain V2, so checking it against an extension artifact reports drift, not success.
    assert.equal(cli('--version', '2', '--out', extensionOut, '--check').status, 1);
    assert.deepEqual(fs.readdirSync(output).sort(), ['research-projection.v1.json', 'research-projection.v2-supporting.json', 'research-projection.v2.json']);
} finally { fixture.cleanup(); fs.rmSync(output, { recursive: true, force: true }); }
assert.equal(sqliteHash(), sqliteBefore, 'SQLite is unchanged');
console.log(`V2 supporting extension live/CLI: ${p.records.length} records, ${p.claims.length} claims unchanged; ${stars.counts.stars} supporting stars, ${stars.counts.profileKnobs} profile knobs, ${brightness.counts.supportingRows} brightness rows (${brightness.counts.wave2CrossChecked} Wave 2 cross-checks), ${th.counts.stems} Tứ Hóa stems (${th.counts.differingCells} differing cells); no public exposure; deterministic`);
