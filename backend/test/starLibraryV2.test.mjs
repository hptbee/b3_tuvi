// Star Knowledge V2 packet (docs/knowledge/research/star-library-v2): identity, the frozen V1 predecessor,
// deterministic assembly, digest method, adapter limits of every record's publicContent, and the packet validator.
// A pass is a structural regression check, never a release decision.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { listCatalogStars, getStarById } from '../src/engine/starCatalog.js';
import { MAIN_STAR_IDS } from '../src/knowledge/stars/starLibrary.js';
import {
    CONTENT_VERSION, PARAGRAPH_LIMITS, STAR_IDS, buildPublicContent, canonicalJson, contentDigestOf, publicContentProblems, publicProvenance, sha256Hex
} from '../src/knowledge/stars/starContent.js';
import { checkPacket } from '../../docs/knowledge/research/star-library-v2/validate-star-library-v2.mjs';
import { V1_PATH, assembleLibrary, serializeLibrary } from '../../docs/knowledge/research/star-library-v2/assemble-star-library.mjs';
import { normalizeStarKnowledge } from '../../frontend/src/tuvi/starKnowledge.js';

const root = fileURLToPath(new URL('../..', import.meta.url));
const packetFile = path.join(root, 'docs/knowledge/research/star-library-v2/STAR_LIBRARY.json');
const packetText = fs.readFileSync(packetFile, 'utf8').replace(/\r\n/g, '\n');
const library = JSON.parse(packetText);

test('identity: the 14 chinh_tinh stars of the catalog, in the V1 order', () => {
    assert.deepEqual(STAR_IDS, MAIN_STAR_IDS);
    assert.deepEqual([...STAR_IDS].sort(), listCatalogStars().filter((s) => s.category === 'chinh_tinh').map((s) => s.starId).sort());
    assert.deepEqual(library.records.map((r) => r.starId), STAR_IDS);
    for (const r of library.records) {
        assert.equal(r.recordId, `star-library-v2.${r.starId}`);
        assert.equal(r.derivedFrom, `star-library-v1.${r.starId}`);
        assert.equal(r.nameVi, getStarById(r.starId).displayName, r.starId);
    }
});

test('V1 is an unchanged input: the predecessor hash matches the frozen file', () => {
    const v1Text = fs.readFileSync(path.join(root, V1_PATH), 'utf8').replace(/\r\n/g, '\n');
    assert.equal(library.predecessor.sha256LF, sha256Hex(v1Text));
    assert.equal(JSON.parse(v1Text).schema, 'b3.star-library/1');
});

test('assembly is deterministic and the committed packet is current; absent inputs are reported', () => {
    const first = assembleLibrary();
    const second = assembleLibrary();
    assert.deepEqual(first.problems, []);
    assert.equal(serializeLibrary(first.library), serializeLibrary(second.library));
    assert.equal(serializeLibrary(first.library), packetText);
    for (const [key, file] of [['sourceEvidence', 'source-evidence.json'], ['editorial', 'editorial-vi.json']]) {
        const present = fs.existsSync(path.join(root, 'docs/knowledge/research/star-library-v2/inputs', file));
        assert.equal(library.inputs[key] === null, !present, key);
        if (!present) assert.match(first.report[key], /absent/);
    }
});

test('digest method: sha256 of canonical JSON, independent of key order', () => {
    assert.equal(canonicalJson({ b: [2, { d: 1, c: null }], a: 'x' }), '{"a":"x","b":[2,{"c":null,"d":1}]}');
    assert.throws(() => canonicalJson({ a: undefined }));
    assert.throws(() => canonicalJson({ a: Number.NaN }));
    for (const r of library.records) {
        assert.equal(r.contentDigest, sha256Hex(canonicalJson(r.publicContent)), r.starId);
        const reordered = { facts: { ...r.publicContent.facts }, paragraphs: r.publicContent.paragraphs };
        assert.equal(contentDigestOf(reordered), r.contentDigest);
        assert.deepEqual(buildPublicContent(r), r.publicContent, `${r.starId}: publicContent is derived`);
    }
    assert.equal(new Set(library.records.map((r) => r.contentDigest)).size, 14);
});

test('every publicContent fits the adapter limits and passes normalizeStarKnowledge as a released envelope', () => {
    for (const r of library.records) {
        assert.deepEqual(publicContentProblems(r.publicContent), [], r.starId);
        const { paragraphs } = r.publicContent;
        assert(paragraphs.length >= PARAGRAPH_LIMITS.min && paragraphs.length <= PARAGRAPH_LIMITS.max);
        assert.equal(paragraphs[0], r.editorial.summaryVi);
        assert.deepEqual(paragraphs.slice(-r.limitationsVi.length), r.limitationsVi);
        // Shape check only: this envelope is constructed in memory and never served. A released envelope always carries
        // provenance under release policy V2, and the adapter now requires it.
        const envelope = { schema: 'b3.public-star-knowledge/1', starId: r.starId, displayName: getStarById(r.starId).displayName, scope: 'general',
            publication: { state: 'released', audience: 'public' }, content: r.publicContent, contentVersion: CONTENT_VERSION, provenance: publicProvenance('unverified') };
        const normalized = normalizeStarKnowledge(JSON.parse(JSON.stringify(envelope)), r.starId);
        assert.equal(normalized.status, 'available', r.starId);
        assert.deepEqual([...normalized.record.paragraphs], paragraphs);
    }
});

test('disputed facts follow the disputed readings', () => {
    for (const r of library.records) {
        // A dispute the editor classed as a textual variant or conditional exception flags nothing (content review M3).
        const flagging = r.disputedReadings.filter((d) => !['textual_variant', 'conditional_exception'].includes(d.editorialKind));
        const affected = new Set(flagging.flatMap((d) => d.affects));
        const themeLinks = new Set(flagging.flatMap((d) => d.editorialAffects ?? []));
        for (const key of ['element', 'dipper', 'transformation', 'governs']) assert.equal(r.publicContent.facts[key].disputed, affected.has(key), `${r.starId}.${key}`);
        for (const theme of r.publicContent.facts.themes) assert.equal(theme.disputed, affected.has(`theme:${theme.key}`) || themeLinks.has(`theme:${theme.key}`));
        // A withdrawn dispute flags nothing.
        for (const w of r.withdrawnDisputes ?? []) for (const key of w.affects) if (!affected.has(key)) assert.equal(r.publicContent.facts[key].disputed, false, `${r.starId}.${key}`);
    }
    const byId = Object.fromEntries(library.records.map((r) => [r.starId, r.publicContent.facts]));
    assert.equal(byId.thien_phu.governs.disputed, true);
    assert.equal(byId.thien_phu.transformation.disputed, true);
    assert.equal(byId.that_sat.transformation.termVi, null);
    assert.deepEqual(byId.cu_mon.governs.palaceIds, []);
    if (library.inputs.sourceEvidence) {
        // Worker A withdrew the Thất Sát element dispute (SKV2-A-17) and added a Thiên Lương governs dispute (SKV2-A-16).
        assert.equal(byId.that_sat.element.disputed, false);
        assert.equal(byId.thien_luong.governs.disputed, true);
    }
    if (library.inputs.editorial) {
        const record = (id) => library.records.find((r) => r.starId === id);
        // M3: the Thất Sát star-title note is a textual variant; the Thiên Đồng resilience note a conditional exception.
        assert.equal(byId.that_sat.transformation.disputed, false);
        assert(record('that_sat').disputedReadings.some((d) => d.editorialKind === 'textual_variant'));
        assert(record('thien_dong').disputedReadings.some((d) => d.editorialKind === 'conditional_exception'));
        assert.equal(byId.thien_dong.themes.find((t) => t.key === 'resilience_to_malefics').disputed, false);
        // M2: Thiên Cơ themes flagged through theme.<key> notes.
        for (const key of ['resourceful_changeable_mind', 'impatient_temper', 'kind_hearted']) assert.equal(byId.thien_co.themes.find((t) => t.key === key).disputed, true, key);
        // M1: every served theme label and otherVi comes from the editorial revision.
        for (const r of library.records) {
            for (const t of r.publicContent.facts.themes) assert.equal(t.labelVi, r.editorial.themeLabelsVi[t.key], `${r.starId}.${t.key}`);
            assert.equal(r.publicContent.facts.governs.otherVi, r.editorial.otherVi, r.starId);
        }
        assert(library.records.find((r) => r.starId === 'that_sat').withdrawnDisputes.some((w) => w.affects.includes('element')));
    }
});

test('internal provenance stays in the packet: publicContent carries only paragraphs and facts', () => {
    for (const r of library.records) {
        const served = JSON.stringify(r.publicContent);
        for (const note of Object.values(r.editorial.disputeNotes ?? {})) assert(!served.includes(note.textVi), `${r.starId}: dispute note served`);
        for (const entry of r.editorial.changeLog ?? []) assert(!served.includes(entry), `${r.starId}: changeLog served`);
        assert.doesNotMatch(served, /changeLog|disputeNotes|sourceCheck|editorialAffects|witnessAgreement|SKV2-A-|lfSha256/);
    }
});

test('non-granting: status vocabulary, pending second review, and the packet validator passes', () => {
    for (const r of library.records) {
        assert.deepEqual(r.status, { researchStorage: 'accepted_for_bounded_research_with_uncertainty', sourceReview: 'not_executed', runtimeApproval: 'not_requested', publicRelease: 'withheld_closed', interpretationStatus: 'unreviewed' });
        assert.equal(r.editorial.secondReview, 'pending');
    }
    assert.deepEqual(checkPacket(undefined, { root }), []);
});
