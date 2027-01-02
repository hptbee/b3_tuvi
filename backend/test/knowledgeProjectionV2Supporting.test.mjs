// Projection V2 supporting-evidence extension (Phase B): Wave 3 supporting-star, brightness and Tứ Hóa evidence adapters.
// Synthetic structural fixtures only (see fixtures/wave3SupportingRepo.mjs); no value here is a verified source reading.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { buildResearchProjection } from '../src/knowledge/projection/buildProjection.js';
import { PACKET_REGISTRY, PACKET_REGISTRY_V2, PACKET_REGISTRY_V2_SUPPORTING, validateRegistry } from '../src/knowledge/projection/packetRegistry.js';
import { SUPPORTING_FILES, SUPPORTING_BOUNDARY, QUOTE_WITHHELD } from '../src/knowledge/projection/wave3Supporting.js';
import { digestOf, publicEligibleEntries, readProjectionArtifact, serializeProjection, validateProjection, writeProjectionAtomic } from '../src/knowledge/projection/projectionArtifact.js';
import { makeSupportingRepo } from './fixtures/wave3SupportingRepo.mjs';

const repos = [];
const fixture = mutate => { const repo = makeSupportingRepo(mutate); repos.push(repo); return repo; };
const build = (repo, extra = {}) => buildResearchProjection({ repoRoot: repo.root, trustBase: null, version: 2, withSupportingEvidence: true, verifyBinding: () => ({ ok: false }), ...extra });
const ALL_SUPPORTING = [...SUPPORTING_FILES.stars, ...SUPPORTING_FILES.brightness, ...SUPPORTING_FILES.tuHoa];
const redigest = p => { p.contentDigest = digestOf(p); return p; };
const out = fs.mkdtempSync(path.join(os.tmpdir(), 'projection-v2s-'));
try {
    // ------------------------------------------------------------ acceptance, determinism, V1/V2 isolation
    assert.deepEqual(validateRegistry(PACKET_REGISTRY_V2_SUPPORTING), []);
    assert.equal(PACKET_REGISTRY_V2_SUPPORTING.length, PACKET_REGISTRY_V2.length + 3);
    assert.equal(PACKET_REGISTRY_V2.length, PACKET_REGISTRY.length + 1);
    const repo = fixture();
    const { projection: p, reads } = build(repo);
    assert.deepEqual(validateProjection(p), { ok: true, errors: [] });
    assert.equal(p.formatVersion, 'b3.research-projection/2+supporting/1');
    assert.equal(p.builder.version, 2);
    assert.equal(serializeProjection(p), serializeProjection(build(repo).projection));
    const v1 = build(repo, { version: 1, withSupportingEvidence: false }); const v2 = build(repo, { withSupportingEvidence: false });
    assert.deepEqual(reads, [...v2.reads, ...ALL_SUPPORTING].sort());
    assert.ok(!v1.reads.some(file => file.includes('knowledge-wave-')) && !v2.reads.some(file => ALL_SUPPORTING.includes(file)));
    for (const key of ['records', 'claims', 'counts', 'cells', 'rejected', 'formationEvidence']) assert.deepEqual(p[key], v2.projection[key], key);
    for (const key of ['records', 'claims', 'counts', 'cells']) assert.deepEqual(p[key], v1.projection[key], key);
    assert.equal(v1.projection.supportingEvidence, undefined); assert.equal(v2.projection.supportingEvidence, undefined);
    assert.equal(v1.projection.formatVersion, 'b3.research-projection/1'); assert.equal(v2.projection.formatVersion, 'b3.research-projection/2');
    assert.ok(!Object.hasOwn(v2.projection.inputs, 'supportingEvidence'));
    // The extension lists the Wave 2 cross-check files as read; V1/V2 still list them as recognized-but-unadapted.
    const unadapted = q => q.packets.recognizedNotIngested.map(x => x.path);
    assert.ok(unadapted(v2.projection).includes(SUPPORTING_FILES.brightness[1]) && !unadapted(p).includes(SUPPORTING_FILES.brightness[1]));
    assert.ok(unadapted(p).includes('docs/knowledge/research/knowledge-wave-2/SUPPORTING_STAR_INVENTORY.json'));
    // An unregistered packet next to the trusted ones is never read.
    repo.write('docs/knowledge/research/knowledge-wave-3/supporting/EXTRA.json', '{unregistered');
    assert.equal(serializeProjection(build(repo).projection), serializeProjection(p));

    // ------------------------------------------------------------ fidelity and boundaries
    const { stars, brightness, tuHoa } = p.supportingEvidence;
    for (const section of [stars, brightness, tuHoa]) for (const [key, value] of Object.entries(SUPPORTING_BOUNDARY)) assert.equal(section[key], value, key);
    assert.deepEqual(stars.counts, { stars: 2, aliases: 2, placements: 3, relations: 2, profileKnobs: 2, knobsByStatus: { SHARED: 0, CONFLICT: 1, PARTIAL: 0, TEMPORAL_KEYING: 0, NAME_ONLY: 1 } });
    assert.deepEqual(stars.supportingStars.map(s => s.starId), ['tiankong_hour', 'tiankong_year']);
    const hour = stars.supportingStars[0]; const year = stars.supportingStars[1];
    // Disputed identities stay separate and verbatim; nothing maps 天空 to 地空 or to a runtime star ID.
    assert.equal(hour.zh, '天空 (fixture 全書) = 地空 (fixture heading)');
    assert.equal(year.zh, '天空 (fixture year star)');
    assert.equal(hour.pairWith, 'tiankong_year');
    assert.ok(!/runtimeStarId|canonicalStarId|mergedWith|sameAs/.test(serializeProjection(p)));
    assert.deepEqual(hour.aliases.map(a => [a.text, a.profile, a.sources.length]), [['地空 (fixture heading)', 'QING_QUANSHU', 1], ['unsourced fixture alias', null, 0]]);
    assert.deepEqual(hour.placement.map(x => [x.profile, x.rule, x.runtimeMatch, x.witnessScope, x.note]),
        [['MING_W1_AI', 'Fixture hour rule', 'same as runtime Địa Không', 'QUANSHU_MING_AND_QING', 'HW-fixture'], ['ALL', 'Fixture mechanism', 'n/a', 'see fixture', null]]);
    assert.deepEqual(hour.placement[0].sources, [{ witness: 'W1', profile: 'MING_W1_AI', locator: 'W1 fixture:1 (AI)', note: null }]);
    assert.deepEqual(hour.relations.map(r => [r.basis, r.sourceBacked, r.witnessBasis, r.executableConditions]), [['ATTESTED_RULE', true, 'INCLUDES_MING_W1_AI', null], ['DERIVED', false, 'NO_MING', null]]);
    assert.equal(hour.relations[0].definition, 'Fixture flank definition');
    // Quoted Han text inside carried free text is withheld, including a quote recorded in another packet.
    assert.equal(hour.relations[0].note, `Fixture relation note ${QUOTE_WITHHELD} per WS2`);
    assert.equal(p.supportingEvidence.brightness.polarityRule, `Fixture polarity rule; ${QUOTE_WITHHELD} cited across packets`);
    assert.ok(!serializeProjection(p).includes('正月起於'));
    assert.deepEqual(hour.interpretiveContent.modifiers, { count: 1, sources: [{ witness: 'WS1', profile: 'QING_QUANSHU', locator: 'WS1:1', note: null }] });
    assert.equal(hour.interpretiveContent.majorInteractions.count, 1);
    assert.deepEqual(stars.profileKnobs[0].values, { QUANSHU_PER_SCOPE: '天空', T1: 'Địa Không', IZTRO: '地空', RUNTIME: 'Địa Không' });
    assert.deepEqual(stars.profileKnobs.map(k => [k.status, k.dependentAgent]), [['NAME_ONLY', 'A'], ['CONFLICT', null]]);
    assert.deepEqual(brightness.supportingRows[0].witnesses.map(w => [w.key, w.cells, w.polarityOverride, w.wave2Check]),
        [['W1V', { 丑: '廟', 寅: '失陷' }, null, 'matches_wave2'], ['T1_TEXT', { 亥: 'fixture text' }, { 亥: '-text' }, 'not_applicable']]);
    assert.equal(brightness.supportingRows[0].runtimeWave2Check, 'matches_wave2');
    assert.deepEqual(brightness.openQuestions, [{ questionId: 'luminaryFanbei', question: 'Fixture open question', disposition: 'OPEN — fixture', findings: ['Fixture finding'], fieldsNotProjected: ['lists', 'tableSets'] }]);
    assert.deepEqual(brightness.omittedRows[0].source, { witness: 'T1', profile: 'T1_TANBIEN', locator: 'T1 L4', note: null });
    assert.deepEqual(tuHoa.counts, { stems: 10, cells: 40, differingCells: 1, profilePairs: 15, layers: 1 });
    assert.equal(tuHoa.stems[6].profiles.MING_W1_AI.stars[2], 'Fixture Variant');
    assert.equal(tuHoa.stems[6].profiles.RUNTIME.source.note, 'key "6"');
    assert.deepEqual(tuHoa.stems[6].cells[2].differFromRuntime, ['MING_W1_AI']);
    assert.deepEqual(tuHoa.stems.map(s => s.wave2Comparison.t1Stars), STEMS_T1());
    assert.deepEqual(tuHoa.profiles.map(x => x.sourceProfile), ['MING_W1_AI', 'QING_QUANSHU', 'T1_TANBIEN', 'IZTRO_MODERN', 'IZTRO_MODERN', 'RUNTIME']);
    const text = serializeProjection(p);
    assert.ok(!text.includes('MUST-NOT-LEAK'), 'excerpts and interpretive prose are never projected');
    assert.ok(!text.includes('-verse-'), 'Tứ Hóa verse excerpts are compared, never copied');
    assert.deepEqual(publicEligibleEntries(p), { records: [], claims: [], refused: 'trust_not_base_anchored' });
    // A self-declared base_anchored label is not proof; even then the filter exposes no supporting evidence.
    const relabelled = redigest(structuredClone(p)); relabelled.inputs.trust = { mode: 'base_anchored', base: 'forged' }; redigest(relabelled);
    assert.equal(validateProjection(relabelled).ok, true);
    assert.deepEqual(publicEligibleEntries(relabelled), { records: [], claims: [] });

    // ------------------------------------------------------------ source mutations fail closed
    const S = (fn) => docs => fn(docs.stars[0], docs.stars[1]);
    const B = (fn) => docs => fn(docs.brightness[0], docs.brightness[1]);
    const T = (fn) => docs => fn(docs.tuHoa[0], docs.tuHoa[1]);
    const invalid = [
        ['duplicate identity', S(s => { s.stars[0].id = 'tiankong_hour'; })],
        ['collapsed identity via unexpected field', S(s => { s.stars[1].runtimeStarId = 'dia_khong'; })],
        ['broken pair reference', S(s => { s.stars[1].pairWith = 'dikong'; })],
        ['self pair', S(s => { s.stars[1].pairWith = 'tiankong_hour'; })],
        ['unknown depth', S(s => { s.stars[0].depth = 'verified'; })],
        ['invalid stable ID', S(s => { s.stars[0].id = 'Thiên Không'; })],
        ['identity outside the allow-list', S(s => { s.stars[0].id = 'dikong'; s.stars[1].pairWith = 'dikong'; })],
        ['merged zh label', S(s => { s.stars[0].zh = s.stars[1].zh; })],
        ['merged vi label', S(s => { s.stars[0].vi = s.stars[1].vi; })],
        ['merged runtime name', S(s => { s.stars[0].runtimeName = s.stars[1].runtimeName; })],
        ['incorrect witness/profile mapping', S(s => { s.stars[1].placement[0].sources[0].profile = 'QING_QUANSHU'; })],
        ['unknown witness', S(s => { s.stars[1].placement[0].sources[0].witness = 'AI2'; })],
        ['placement profile differs from sources', S(s => { s.stars[1].placement[0].profile = 'T1_TANBIEN'; })],
        ['alias profile differs from sources', S(s => { s.stars[1].aliases[0].profile = 'MING_W1_AI'; })],
        ['forged witness basis', S(s => { s.stars[1].relations[0].witnessBasis = 'NO_MING'; })],
        ['derived but source-backed', S(s => { s.stars[1].relations[1].sourceBacked = true; })],
        ['unknown relation class', S(s => { s.stars[1].relations[0].semanticClarity = 'APPROVED'; })],
        ['unexpected source field', S(s => { s.stars[1].relations[0].sources[0].verified = true; })],
        ['unexpected relation field', S(s => { s.stars[1].relations[0].conditions = [{ stars: ['x'] }]; })],
        ['missing source locator', S(s => { delete s.stars[1].relations[0].sources[0].locator; })],
        ['oversized metadata', S(s => { s.stars[0].vi = 'x'.repeat(10001); })],
        ['unknown knob status', S((s, c) => { c.knobs[0].status = 'APPROVED'; })],
        ['extended status legend', S((s, c) => { c.meta.statusValues.VERIFIED = 'v'; })],
        ['duplicate knob', S((s, c) => { c.knobs[1].knob = c.knobs[0].knob; })],
        ['missing knob value', S((s, c) => { delete c.knobs[0].values.IZTRO; })],
        ['missing referenced wave-2 brightness', B((b, m) => { delete m.stars['文昌'].matrices.W1V; })],
        ['wave-2 value differs from citation', B((b, m) => { m.stars['文昌'].matrices.W1V.cells['丑'] = '旺'; })],
        ['wave-2 locator differs from citation', B((b, m) => { m.stars['文昌'].matrices.W1V.loc = ['W1 L9']; })],
        ['unknown witness origin', B(b => { b.supportingRows[0].witnesses[1].origin = 'expert review'; })],
        ['unknown brightness verdict', B(b => { b.supportingRows[0].verdict = 'SOURCE_VERIFIED'; })],
        ['conflict totals mismatch', B(b => { b.conflictSplitTotals.hardVsQuanshuOrT1 = 9; })],
        ['comparison references unknown witness', B(b => { b.supportingRows[0].comparison[1].witness = 'H1'; })],
        ['invalid branch', B(b => { b.supportingRows[0].runtime.X = 'M'; })],
        ['major cell count mismatch', B(b => { b.majorTable.equalCells = 1; })],
        ['duplicate brightness row', B(b => { b.supportingRows.push(structuredClone(b.supportingRows[0])); b.conflictSplitTotals = { hardVsQuanshuOrT1: 2, textClaimOnly: 2, v1OrH1Only: 0 }; })],
        ['Tứ Hóa cell differs from profile', T(t => { t.rows[0].cells[0].values.RUNTIME = 'Other'; })],
        ['forged agreeAll', T(t => { t.rows[6].cells[2].agreeAll = true; })],
        ['forged differFromRuntime', T(t => { t.rows[6].cells[2].differFromRuntime = []; })],
        ['forged differing cells', T(t => { t.differingCells = []; })],
        ['forged pairwise difference', T(t => { t.pairwiseDifferences['QING_WS2|RUNTIME'] = ['庚科']; })],
        ['incomplete profile pairs', T(t => { delete t.pairwiseDifferences['QING_WS2|RUNTIME']; })],
        ['Tứ Hóa profile remapped', T(t => { t.rows[0].profiles.IZTRO_CODE.source = { witness: 'W1', profile: 'MING_W1_AI', locator: 'x' }; })],
        ['unknown Tứ Hóa profile', T(t => { t.meta.profiles.DEFAULT = 'chosen'; })],
        ['stems out of order', T(t => { t.rows.reverse(); })],
        ['missing referenced wave-2 stem', T((t, w) => { w.stems.pop(); })]
    ];
    for (const [label, mutate] of invalid) assert.throws(() => build(fixture(mutate)), error => error.code === 'INVALID_SUPPORTING_EVIDENCE', label);
    for (const [key, i] of [['stars', 0], ['stars', 1], ['brightness', 0], ['brightness', 1], ['tuHoa', 0], ['tuHoa', 1]]) {
        assert.throws(() => build(fixture(docs => { docs[key][i].schemaVersion = 2; })), error => error.code === 'UNSUPPORTED_SCHEMA', `${key}[${i}] declared schema`);
    }
    for (const options of [{ version: 3 }, { version: 4 }, { version: 1 }, { withSupportingEvidence: 'yes' }]) assert.throws(() => build(repo, options), error => error.code === 'UNSUPPORTED_SCHEMA', JSON.stringify(options));
    const swap = (type, change) => PACKET_REGISTRY_V2_SUPPORTING.map(packet => (packet.packetType === type ? { ...packet, ...change } : packet));
    assert.throws(() => build(repo, { registry: swap('wave3-tu-hoa-variants', { version: 2 }) }), error => error.code === 'UNSUPPORTED_SCHEMA');
    assert.throws(() => build(repo, { registry: swap('wave3-brightness-provenance', { entry: '../secret.json' }) }), error => error.code === 'UNSAFE_PATH');
    assert.throws(() => build(repo, { registry: swap('wave3-supporting-star-evidence', { entry: SUPPORTING_FILES.stars[1] }) }), error => error.code === 'UNSAFE_PATH');
    assert.throws(() => build(repo, { registry: PACKET_REGISTRY_V2_SUPPORTING.filter(packet => packet.packetType !== 'wave3-tu-hoa-variants') }), error => error.code === 'INVALID_REGISTRY');
    assert.throws(() => build(repo, { withSupportingEvidence: false, registry: PACKET_REGISTRY_V2_SUPPORTING }), error => error.code === 'INVALID_REGISTRY');
    assert.throws(() => build(repo, { registry: PACKET_REGISTRY_V2 }), error => error.code === 'INVALID_REGISTRY');
    const substituted = swap('wave3-tu-hoa-variants', { ingest: () => ({}) });
    assert.throws(() => build(repo, { registry: substituted }), error => error.code === 'INVALID_REGISTRY' && /canonical adapters/.test(error.message));
    for (const file of ALL_SUPPORTING) {
        const modified = fixture(); modified.write(file, JSON.stringify({ ...JSON.parse(fs.readFileSync(path.join(modified.root, file), 'utf8')), added: true }));
        assert.throws(() => build(modified), error => error.code === 'UNTRUSTED_FILE', `modified source hash ${file}`);
    }
    const missing = fixture(); fs.unlinkSync(path.join(missing.root, SUPPORTING_FILES.tuHoa[1]));
    assert.throws(() => build(missing), error => error.code === 'MISSING_FILE');
    // Hash before parse: unfrozen malformed bytes are reported as untrusted, never parsed.
    const unfrozen = fixture(); unfrozen.write(SUPPORTING_FILES.brightness[0], '{');
    assert.throws(() => build(unfrozen), error => error.code === 'UNTRUSTED_FILE');
    const malformed = fixture(); malformed.write(SUPPORTING_FILES.brightness[0], '{'); malformed.refreeze(SUPPORTING_FILES.brightness[0]);
    assert.throws(() => build(malformed), error => error.code === 'INVALID_JSON');
    // A planted working-tree manifest cannot vouch for modified bytes under base-anchored trust.
    const anchored = fixture();
    execFileSync('git', ['init', '-q'], { cwd: anchored.root });
    execFileSync('git', ['add', '.'], { cwd: anchored.root });
    execFileSync('git', ['-c', 'commit.gpgsign=false', '-c', 'user.name=Fixture', '-c', 'user.email=fixture@example.invalid', 'commit', '-qm', 'fixture baseline'], { cwd: anchored.root });
    assert.equal(build(anchored, { trustBase: 'HEAD' }).projection.inputs.trust.mode, 'base_anchored');
    anchored.supportingDocs.tuHoa[0].rows[6].flags = [];
    anchored.write(SUPPORTING_FILES.tuHoa[0], JSON.stringify(anchored.supportingDocs.tuHoa[0])); anchored.refreeze(SUPPORTING_FILES.tuHoa[0]);
    assert.doesNotThrow(() => build(anchored));
    assert.throws(() => build(anchored, { trustBase: 'HEAD' }), error => error.code === 'UNTRUSTED_FILE');

    // ------------------------------------------------------------ forged artifacts (redigested) are rejected
    const forgeries = [
        ...Object.entries({ runtimeEligible: true, formulaAuthorization: true, expertVerified: true, publicContent: true, publicApiExposure: 'public',
            usage: 'public', sourceReview: 'AI_CROSS_REVIEWED', profileSelection: 'RUNTIME' }).flatMap(([key, value]) =>
            ['stars', 'brightness', 'tuHoa'].map(section => [`${section}.${key}`, e => { e[section][key] = value; }])),
        ['executable relation', e => { e.stars.supportingStars[0].relations[0].executableConditions = { relation: 'SAME_PALACE' }; }],
        ['unexpected star field', e => { e.stars.supportingStars[0].runtimeStarId = 'dia_khong'; }],
        ['projected prose', e => { e.stars.supportingStars[0].interpretiveContent.representation = 'projected'; }],
        ['duplicate star', e => { e.stars.supportingStars.push(structuredClone(e.stars.supportingStars[0])); e.stars.counts.stars++; }],
        ['star order', e => { e.stars.supportingStars.reverse(); }],
        ['counts', e => { e.tuHoa.counts.differingCells = 0; }],
        ['input path', e => { e.brightness.inputs[1].path = 'docs/knowledge/research/knowledge-wave-2/OTHER.json'; }],
        ['input roles', e => { e.brightness.inputs.reverse(); }],
        ['forged cross-check', e => { e.brightness.supportingRows[0].witnesses[1].wave2Check = 'matches_wave2'; }],
        ['profile remap', e => { e.tuHoa.stems[0].profiles.QING_WS2.source.profile = 'MING_W1_AI'; }],
        ['default profile chosen', e => { e.tuHoa.profiles.pop(); }],
        ['identity collapse', e => { e.stars.supportingStars[1].starId = 'tiankong_hour'; }],
        ['adapter version', e => { e.tuHoa.adapterVersion = 'b3.wave3-tu-hoa-variants/2'; }],
        ['extra section', e => { e.runtimeTables = {}; }],
        ['label merge', e => { const [h, y] = e.stars.supportingStars; Object.assign(y, { zh: h.zh, vi: h.vi, runtimeName: h.runtimeName }); }],
        ['renamed identity', e => { e.stars.supportingStars[1].starId = 'tiankong_zz'; e.stars.supportingStars[1].sourceRef.entryId = 'tiankong_zz'; e.stars.supportingStars[0].pairWith = 'tiankong_zz'; }],
        ['emptied limitations', e => { e.tuHoa.limitations = []; }],
        ['emptied star limitations', e => { e.stars.limitations = []; }]
    ];
    for (const [label, mutate] of forgeries) {
        const forged = structuredClone(p); mutate(forged.supportingEvidence); redigest(forged);
        assert.equal(validateProjection(forged).ok, false, label);
        assert.throws(() => publicEligibleEntries(forged), /invalid research projection/, label);
    }
    const manifest = structuredClone(p); manifest.inputs.supportingEvidence[0].sha256 = 'a'.repeat(64); redigest(manifest);
    assert.ok(validateProjection(manifest).errors.includes('supporting input manifest mismatch'));
    const packet = structuredClone(p); packet.packets.ingested = packet.packets.ingested.filter(x => x.packetType !== 'wave3-brightness-provenance'); redigest(packet);
    assert.ok(validateProjection(packet).errors.some(error => error.startsWith('supporting adapter registry mismatch')));
    const undigested = structuredClone(p); undigested.supportingEvidence.stars.supportingStars[0].vi = 'edited';
    assert.ok(validateProjection(undigested).errors.includes('contentDigest mismatch'));
    const altered = structuredClone(p); altered.contentDigest = 'f'.repeat(64);
    assert.ok(validateProjection(altered).errors.includes('contentDigest mismatch'));
    const disguised = structuredClone(p); disguised.formatVersion = 'b3.research-projection/2'; redigest(disguised);
    assert.ok(validateProjection(disguised).errors.includes('supporting evidence requires the supporting-evidence extension format'));
    const asV1 = structuredClone(v1.projection); asV1.supportingEvidence = structuredClone(p.supportingEvidence); redigest(asV1);
    assert.ok(validateProjection(asV1).errors.includes('supporting evidence requires the supporting-evidence extension format'));
    const stripped = structuredClone(p); delete stripped.supportingEvidence; redigest(stripped);
    assert.equal(validateProjection(stripped).ok, false);
    // Root, inputs and packets keys are closed for the extension format; packet category is checked.
    for (const [label, mutate] of [
        ['root runtimeEligible', x => { x.runtimeEligible = true; }], ['root sourceVerified', x => { x.sourceVerified = true; }],
        ['inputs extra', x => { x.inputs.runtimeTables = []; }], ['packets extra', x => { x.packets.approved = []; }],
        ['category', x => { x.packets.ingested.find(r => r.packetType === 'wave3-tu-hoa-variants').category = 'runtime_table'; }]
    ]) { const forged = structuredClone(p); mutate(forged); redigest(forged); assert.equal(validateProjection(forged).ok, false, label); }
    // Documented limit: build-time cross-check states, free-text descriptions and a consistent input hash are not
    // recomputable by the validator; such a redigested forgery validates, but differs from a fresh build.
    for (const mutate of [
        x => { x.supportingEvidence.tuHoa.stems[8].wave2Comparison.t1Stars = 'equal'; },
        x => { x.supportingEvidence.brightness.supportingRows[0].runtimeWave2Check = 'differs_from_wave2'; },
        x => { x.supportingEvidence.tuHoa.profiles[0].description = 'human verified'; },
        x => { x.supportingEvidence.tuHoa.inputs[0].sha256 = 'a'.repeat(64); x.inputs.supportingEvidence[4].sha256 = 'a'.repeat(64); }
    ]) {
        const forged = structuredClone(p); mutate(forged); redigest(forged);
        assert.equal(validateProjection(forged).ok, true);
        assert.notEqual(forged.contentDigest, build(repo).projection.contentDigest);
    }
    const runtimeRecord = structuredClone(p); runtimeRecord.records[0].release.publicAllowed = true; redigest(runtimeRecord);
    assert.equal(validateProjection(runtimeRecord).ok, false, 'forged release flag');

    // ------------------------------------------------------------ artifact naming guard and round trip
    const extensionFile = path.join(out, 'research-projection.v2-supporting.json');
    writeProjectionAtomic(extensionFile, p);
    assert.deepEqual(readProjectionArtifact(extensionFile), JSON.parse(serializeProjection(p)));
    const v1File = path.join(out, 'research-projection.v1.json');
    writeProjectionAtomic(v1File, v1.projection);
    const v1Bytes = fs.readFileSync(v1File);
    assert.throws(() => writeProjectionAtomic(v1File, p), /refusing to write b3\.research-projection\/2\+supporting\/1 to research-projection\.v1\.json/);
    assert.throws(() => writeProjectionAtomic(path.join(out, 'research-projection.v2.json'), p), /refusing to write/);
    assert.throws(() => writeProjectionAtomic(path.join(out, 'RESEARCH-PROJECTION.V2.JSON'), p), /refusing to write/);
    // Existing formats keep their old naming behaviour (the guard applies to the extension only).
    const legacy = fs.mkdtempSync(path.join(os.tmpdir(), 'projection-v2s-legacy-'));
    try { writeProjectionAtomic(path.join(legacy, 'research-projection.v1.json'), v2.projection); }
    finally { fs.rmSync(legacy, { recursive: true, force: true }); }
    assert.ok(fs.readFileSync(v1File).equals(v1Bytes));
    assert.deepEqual(fs.readdirSync(out).sort(), ['research-projection.v1.json', 'research-projection.v2-supporting.json']);
    console.log(`V2 supporting-evidence extension: ${invalid.length} source mutations, ${forgeries.length} forged artifacts and trust/version/path cases rejected; V1/V2 isolated; deterministic; no public exposure`);
} finally {
    repos.forEach(r => r.cleanup());
    fs.rmSync(out, { recursive: true, force: true });
}

function STEMS_T1() { return ['equal', 'equal', 'equal', 'equal', 'equal', 'equal', 'equal', 'equal', 'differs', 'equal']; }
