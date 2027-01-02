// End-to-end behaviour of the released supporting-star contextual (function-palace) V3 units (Kiếp Sát ×2 are exercised over HTTP in
// supportingKiepSatV3Registration.test.mjs; the two Toàn Thư Phụ Mẫu units and Đà La × Tật Ách, rejected and withheld, here and in
// supportingToanThuWave3V3Registration.test.mjs), through the real public route with the committed release (defaultV3Release) and real engine casts. No synthetic record,
// approval or ledger write. Matching, non-matching, wrong-sex, cohost-absent, wrong-palace and uncertain-calendar charts come from
// the units' own ENGINE_CAST controls. Phá Toái × Mệnh :1 is released only as its governed r2 successor (supporting-pha-toai-context-2,
// approvals of the successor digest): served only where Lưu Hà, Phá Toái and Phá Quân all sit in Mệnh, not evaluable on the
// Lưu–Phá pair alone, and its never-reviewed base digest is never approved or served.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {fileURLToPath} from 'node:url';
import {createApp} from '../src/app.js';
import {defaultV3Release} from '../src/knowledge/v3Release/v3Runtime.js';
import {readV3Inputs} from '../scripts/buildV3Release.mjs';
import {tokenOf} from '../src/knowledge/v3Release/v3Content.js';
import {castLocalChart} from '../src/knowledge/semantics/interpretationV3/natalCast.js';
import {PROVENANCE_NOTE_VI} from '../src/knowledge/stars/starContent.js';
import {RECORDED_V3_QA_FINDINGS, V3_POST_RELEASE_KIND, qaFindingProblem} from '../src/knowledge/v3Release/v3Revisions.js';
import {V3_COMMITTED_RELEASED_DIGESTS} from './fixtures/v3CommittedRelease.mjs';
import {SUPPORTING_CONTEXTUAL_RELEASED_UNIT_IDS as RELEASED, SUPPORTING_CONTEXTUAL_WITHHELD_UNIT_IDS as WITHHELD, SUPPORTING_CONTEXTUAL_REJECTED_UNIT_IDS as REJECTED, SUPPORTING_CONTEXTUAL_REPLACED_BASE_DIGESTS as REPLACED, HAN, INTERNALS} from './fixtures/supportingContextualRelease.mjs';

const root = fileURLToPath(new URL('../../', import.meta.url));
const json = p => JSON.parse(fs.readFileSync(root + p, 'utf8'));
const artifact = json('backend/src/knowledge/v3Release/v3-release.v1.json');
const ledger = json('docs/knowledge/releases/v3-interpretation-units/ai-release-ledger.json');
const v3Inputs = readV3Inputs();
const records = JSON.parse(v3Inputs.packet).records;
const candidate = unitId => artifact.candidates.find(c => c.candidateId === tokenOf(unitId));
const record = unitId => records.find(r => r.starId === tokenOf(unitId));
const qaReports = Object.fromEntries(Object.values(RECORDED_V3_QA_FINDINGS).map(e => [e.reportPath, fs.readFileSync(root + e.reportPath, 'utf8').replaceAll('\r\n', '\n')]));
// Digests of a record that a governed post-release correction superseded: the effective record's committed revision is motivated
// by a listed QA finding of this record whose committed report verifies, and the finding binds exactly the revision's base digest.
const correctedBases = r => {
    const rev = r.editorialDefinition.revision;
    const verified = new Set(v3Inputs.postReleaseBases?.get(r.starId) ?? []);
    if (rev?.motivatedBy?.kind === V3_POST_RELEASE_KIND) {
        const finding = RECORDED_V3_QA_FINDINGS[rev.motivatedBy.findingId];
        assert.ok(finding && finding.starId === r.starId && finding.reviewedDigest === rev.baseDigest, r.starId);
        assert.equal(qaFindingProblem(rev.motivatedBy.findingId, qaReports), null, r.starId);
        assert.notEqual(rev.baseDigest, r.contentDigest, r.starId);
        verified.add(rev.baseDigest);
    }
    return verified;
};
const SENTINEL = 'PRIVATE_BIRTH_SENTINEL';
const forbidden = new RegExp(`${SENTINEL}|${INTERNALS.source}|reviewer|"year"|"month"|"day"|"hour"|"gender"`, 'u');
// No text of any withheld unit may be served on any chart.
const withheldTexts = (() => {
    const withheld = new Set(artifact.candidates.filter(c => c.publication !== 'released').map(c => c.candidateId));
    return records.filter(r => withheld.has(r.starId)).flatMap(r => [...r.publicContent.paragraphs, r.publicContent.conditionVi]).filter(s => typeof s === 'string' && s.length > 30);
})();

// Expected applicability per control: cast certainty first (an uncertain cast never serves), then the control's own source expectation.
const giai = json('docs/knowledge/research/v3-p2-supporting-giai-than/engine-controls.json').cases.map(c => ({id: c.id, input: c.input, expect: {
    'P2:giai_than:dien_trach:1': c.expected['P2:giai_than:dien_trach:1'] === 'APPLIES', 'P2:giai_than:tai_bach:1': c.expected['P2:giai_than:tai_bach:1'] === 'APPLIES'}}));
const khong = json('docs/engineering/supporting-campaign/thien-khong-menh/engine-controls.json').observations.map(c => ({id: c.id, input: c.input, expect: {
    'P2:thien_khong:menh:1': c.expectedStructuralMatch.dao_hoa}}));
const tue = json('docs/engineering/supporting-campaign/tue-cai-tuong-menh/engine-controls.json').observations.map(c => ({id: c.id, input: c.input, expect: {
    'P2:thai_tue:menh:1': c.expectedNominalConjunction.tue_cai, 'P2:tuong_quan:menh:1': c.expectedNominalConjunction.tuong_female}}));
const luu = json('docs/engineering/supporting-campaign/source-audit/luu-ha-pha-toai-context/engine-controls.json').observations.map(c => ({id: c.id, input: c.input, expect: {
    'P2:luu_ha:menh:1': c.expectedNominalConjunction.luu_male, 'P2:luu_ha:menh:2': c.expectedNominalConjunction.luu_female}}));
// Toàn Thư quyển 2 host-only units: the family's own ENGINE_CAST controls (supportingToanThuWave3P2.test.mjs).
// Phase 11C ff76641d added two approved J2:842 readings to Đà La / Phụ Mẫu.
// The cát-tinh :3 reading also matches the original positive (Thiên Khôi at the
// host); :2's Sun/Moon condition does not match these existing controls.
const DA_LA_PARENT_CELL = ['P2:da_la:phu_mau:1', 'P2:da_la:phu_mau:2', 'P2:da_la:phu_mau:3'];
// The exact Phase 11C reviewed :3 editorial sourceDisclosureVi equals the
// mandatory provenance.noteVi. The wire retains both distinct fields; the
// reading and print components already suppress equal duplicate display text.
const DA_LA_DISCLOSURE_UNIT = 'P2:da_la:phu_mau:3';
const DA_LA_DISCLOSURE_DIGEST = '3a999c51e1bf9aed4f7779e74809c752cc0d24f292818833908efdfd9d525a48';
const provenanceNoteCount = text => text.split(PROVENANCE_NOTE_VI).length - 1;
function assertProvenanceFields(item, unitId, digest, label = unitId) {
    const {provenance, sourceDisclosureVi, ...otherFields} = item;
    assert.deepEqual(provenance, {sourceAuthentication: 'unverified', noteVi: PROVENANCE_NOTE_VI}, label);
    assert.equal(provenanceNoteCount(JSON.stringify(provenance)), 1, label);
    assert.equal(provenanceNoteCount(JSON.stringify(otherFields)), 0, label);
    if (unitId === DA_LA_DISCLOSURE_UNIT) {
        assert.equal(digest, DA_LA_DISCLOSURE_DIGEST, unitId);
        assert.equal(sourceDisclosureVi, PROVENANCE_NOTE_VI, label);
    } else {
        assert.equal(provenanceNoteCount(sourceDisclosureVi), 0, label);
    }
}
const toan = [
    {id: 'da-la-phu-mau-positive', input: {year: 1984, month: 3, day: 10, hour: 6, gender: 1}, expect: {'P2:da_la:phu_mau:1': true, 'P2:da_la:phu_mau:3': true, 'P2:linh_tinh:phu_mau:1': false}},
    {id: 'da-la-tat-ach-positive', input: {year: 1984, month: 3, day: 10, hour: 18, gender: 1}, expect: {'P2:da_la:phu_mau:1': false, 'P2:da_la:phu_mau:3': false, 'P2:linh_tinh:phu_mau:1': false}},
    {id: 'linh-tinh-phu-mau-positive', input: {year: 1985, month: 3, day: 10, hour: 6, gender: 1}, expect: {'P2:da_la:phu_mau:1': false, 'P2:da_la:phu_mau:3': false, 'P2:linh_tinh:phu_mau:1': true}},
    {id: 'hosts-absent', input: {year: 1984, month: 3, day: 10, hour: 12, gender: 1}, expect: {'P2:da_la:phu_mau:1': false, 'P2:da_la:phu_mau:3': false, 'P2:linh_tinh:phu_mau:1': false}},
    {id: 'uncertain-calendar', input: {year: 1967, month: 7, day: 20, hour: 12, gender: 1}, expect: {'P2:da_la:phu_mau:1': false, 'P2:da_la:phu_mau:3': false, 'P2:linh_tinh:phu_mau:1': false}},
];
const FAMILIES = [
    ['Giải Thần', giai, [['P2:giai_than:dien_trach:1', 'giai_than', 'dien_trach'], ['P2:giai_than:tai_bach:1', 'giai_than', 'tai_bach']]],
    ['Thiên Không', khong, [['P2:thien_khong:menh:1', 'thien_khong', 'menh']]],
    ['Thái Tuế / Tướng Quân', tue, [['P2:thai_tue:menh:1', 'thai_tue', 'menh'], ['P2:tuong_quan:menh:1', 'tuong_quan', 'menh']]],
    ['Lưu Hà', luu, [['P2:luu_ha:menh:1', 'luu_ha', 'menh'], ['P2:luu_ha:menh:2', 'luu_ha', 'menh']]],
    ['Toàn Thư Phụ Mẫu', toan, [['P2:da_la:phu_mau:1', 'da_la', 'phu_mau'], ['P2:da_la:phu_mau:3', 'da_la', 'phu_mau'], ['P2:linh_tinh:phu_mau:1', 'linh_tinh', 'phu_mau']]],
];

async function host(t) {
    const server = createApp({v3Release: defaultV3Release, publicRateLimit: {limit: 1000}}).listen(0, '127.0.0.1');
    await new Promise(resolve => server.once('listening', resolve)); t.after(() => new Promise(resolve => server.close(resolve)));
    return async (input, selection, suffix = '') => {
        const res = await fetch(`http://127.0.0.1:${server.address().port}/api/released-interpretations/v3${suffix}`, {method: 'POST', headers: {'content-type': 'application/json'}, body: JSON.stringify({input: {...input, name: SENTINEL}, selection})});
        assert.equal(res.status, 200); assert.equal(res.headers.get('cache-control'), 'no-store');
        const text = await res.text(); assert.doesNotMatch(text, forbidden);
        for (const s of withheldTexts) assert.ok(!text.includes(s), 'no text of a withheld unit');
        return {text, dto: JSON.parse(text)};
    };
}

test('canonical provenance is unique per field; only the exact reviewed :3 disclosure can repeat it on the wire', () => {
    const ordinaryId = DA_LA_PARENT_CELL[0], ordinary = candidate(ordinaryId), reviewed = candidate(DA_LA_DISCLOSURE_UNIT);
    const dtoOf = c => ({...c.publicContent, applicability: 'APPLIES', provenance: c.provenance});
    const normal = dtoOf(ordinary), special = dtoOf(reviewed);
    assertProvenanceFields(normal, ordinaryId, ordinary.contentDigest);
    assertProvenanceFields(special, DA_LA_DISCLOSURE_UNIT, reviewed.contentDigest);
    for (const invalid of [
        {...special, sourceDisclosureVi: PROVENANCE_NOTE_VI + ' ' + PROVENANCE_NOTE_VI},
        {...special, paragraphs: [...special.paragraphs, PROVENANCE_NOTE_VI]},
        {...special, provenance: {...special.provenance, noteVi: PROVENANCE_NOTE_VI + ' ' + PROVENANCE_NOTE_VI}},
        {...special, provenance: {...special.provenance, duplicate: PROVENANCE_NOTE_VI}},
        {...special, sourceDisclosureVi: 'A different disclosure'},
    ]) assert.throws(() => assertProvenanceFields(invalid, DA_LA_DISCLOSURE_UNIT, reviewed.contentDigest), assert.AssertionError);
    assert.throws(() => assertProvenanceFields(special, DA_LA_DISCLOSURE_UNIT, ordinary.contentDigest), assert.AssertionError);
    assert.throws(() => assertProvenanceFields({...normal, sourceDisclosureVi: PROVENANCE_NOTE_VI}, ordinaryId, ordinary.contentDigest), assert.AssertionError);
});

test('committed state: one hundred eight supporting contextual units are released at their approved digests (including Wave 7.6 SUPCTX, 33 Tier-1 W26, and 41 Explicit S004); zero rejected/withheld', () => {
    assert.equal(RELEASED.length, 947);
    for (const unitId of RELEASED) {
        const c = candidate(unitId), r = record(unitId), entry = ledger.entries.find(e => e.starId === tokenOf(unitId));
        assert.equal(c.publication, 'released', unitId); assert.equal(c.contentDigest, r.contentDigest, unitId);
        assert.equal(V3_COMMITTED_RELEASED_DIGESTS[tokenOf(unitId)], c.contentDigest, unitId);
        // The latest decision approves exactly the current effective digest; any earlier approval is of a verified
        // post-release-correction base, and any earlier rejection is only of a superseded pre-fix digest.
        const history = correctedBases(r);
        assert.ok(entry.aiVerification.length >= 1, unitId);
        assert.equal(entry.aiVerification.at(-1).decision, 'approved', unitId); assert.equal(entry.aiVerification.at(-1).reviewedDigest, c.contentDigest, unitId);
        assert.ok(entry.aiVerification.every(v => (v.decision === 'approved' && (v.reviewedDigest === c.contentDigest || history.has(v.reviewedDigest))) || (v.decision === 'rejected' && v.reviewedDigest !== c.contentDigest)), unitId);
        assert.deepEqual(c.publicContent, r.publicContent, unitId); assert.deepEqual(c.provenance.noteVi, PROVENANCE_NOTE_VI, unitId);
        assert.doesNotMatch(JSON.stringify(c.publicContent), HAN, unitId);
    }
    // No registered supporting contextual unit is withheld without a decision at the committed state.
    assert.deepEqual(WITHHELD, []);
    for (const unitId of WITHHELD) {
        assert.deepEqual(candidate(unitId), {candidateId: tokenOf(unitId), publication: 'withheld'}, unitId);
        assert.deepEqual(ledger.entries.find(e => e.starId === tokenOf(unitId)).aiVerification, [], unitId);
        assert.equal(V3_COMMITTED_RELEASED_DIGESTS[tokenOf(unitId)], undefined, unitId);
        assert.ok(record(unitId), unitId);
    }
    // No supporting contextual unit remains rejected at the committed state after Wave A approval of Đà La × Tật Ách :1.
    assert.deepEqual(REJECTED, []);
    for (const unitId of REJECTED) {
        const r = record(unitId), entry = ledger.entries.find(e => e.starId === tokenOf(unitId));
        assert.ok(r, unitId); assert.ok(!RELEASED.includes(unitId), unitId);
        assert.deepEqual(candidate(unitId), {candidateId: tokenOf(unitId), publication: 'withheld'}, unitId);
        assert.equal(entry.contentDigest, r.contentDigest, unitId);
        assert.deepEqual(entry.aiVerification.map(v => [v.decision, v.reviewedDigest]), [['rejected', r.contentDigest]], unitId);
        assert.equal(V3_COMMITTED_RELEASED_DIGESTS[tokenOf(unitId)], undefined, unitId);
        const text = JSON.stringify(artifact);
        assert.equal(text.includes(r.contentDigest), false, unitId);
        for (const p of [...r.publicContent.paragraphs, r.publicContent.conditionVi]) assert.equal(text.includes(p), false, unitId);
    }
    // A base replaced in place by a governed successor before any review: never the released digest and never approved.
    for (const [unitId, base] of Object.entries(REPLACED)) {
        const entry = ledger.entries.find(e => e.starId === tokenOf(unitId));
        assert.notEqual(candidate(unitId).contentDigest, base, unitId);
        assert.ok(entry.aiVerification.every(v => v.reviewedDigest !== base), unitId);
        assert.equal(JSON.stringify(artifact).includes(base), false, `${unitId}: the base digest is not in the artifact`);
    }
});

for (const [family, controls, units] of FAMILIES) {
    test(`real POST /api/released-interpretations/v3: ${family} is served exactly on matching computed charts and nowhere else`, async t => {
        const post = await host(t);
        const served = new Set(), notServed = new Set();
        for (const control of controls) {
            const cast = castLocalChart(control.input), certainty = cast.calendar.certainty;
            // One selection per distinct (star, palace) cell; both Lưu Hà units share one cell and are split by sex.
            for (const [starId, palaceId] of [...new Map(units.map(([, s, p]) => [`${s}:${p}`, [s, p]])).values()]) {
                // Query flags never widen what is served.
                const {text, dto} = await post(control.input, {starId, palaceId}, '?approved=1&includeDraft=1&source=1');
                const cellUnits = units.filter(([, s, p]) => s === starId && p === palaceId).map(([u]) => u);
                const matching = certainty === 'COMPUTED' ? cellUnits.filter(u => control.expect[u]) : [];
                const label = `${control.id} ${starId}@${palaceId}`;
                if (certainty !== 'COMPUTED') assert.equal(dto.availability, 'not_evaluable', label);
                else assert.equal(dto.availability, matching.length ? 'released' : 'no_applicable', label);
                assert.equal(dto.interpretations.length, matching.length, label);
                if (starId === 'da_la' && palaceId === 'phu_mau') {
                    // Pin the complete approved sibling cell and the observed, exact served
                    // identities, without deriving the expected applicability from this trace.
                    const cell = artifact.candidates.filter(c => c.publication === 'released' && c.publicContent?.starId === starId && c.publicContent?.palace === palaceId);
                    assert.deepEqual(cell.map(c => c.candidateId), DA_LA_PARENT_CELL.map(tokenOf), label);
                    for (const unitId of DA_LA_PARENT_CELL) {
                        const c = candidate(unitId), r = record(unitId), entry = ledger.entries.find(e => e.starId === c.candidateId);
                        assert.equal(c.contentDigest, V3_COMMITTED_RELEASED_DIGESTS[c.candidateId], unitId);
                        assert.equal(c.contentDigest, r.contentDigest, unitId);
                        assert.deepEqual(c.publicContent, r.publicContent, unitId);
                        assert.equal(entry.contentDigest, c.contentDigest, unitId);
                        assert.equal(entry.aiVerification.at(-1).decision, 'approved', unitId);
                        assert.equal(entry.aiVerification.at(-1).reviewedDigest, c.contentDigest, unitId);
                    }
                    if (control.id === 'da-la-phu-mau-positive') {
                        const palace = cast.normalizedChart.palaces.find(p => p.functionId === palaceId);
                        assert.equal(palace.branchId, 2);
                        assert.ok(['da_la', 'thien_khoi'].every(id => palace.stars.some(s => s.starId === id)));
                        for (const [id, branch] of [['thai_am', 1], ['thai_duong', 3]]) {
                            assert.equal(cast.normalizedChart.palaces.find(p => p.stars.some(s => s.starId === id)).branchId, branch);
                        }
                    }
                    const trace = defaultV3Release.interpretIdentified({...control.input, name: ''}, {starId, palaceId});
                    assert.equal(trace.traceStatus, 'COMPLETE', label);
                    assert.deepEqual(trace.response, dto, label);
                    assert.deepEqual(trace.served.map(s => ({unitId: s.unitId, contentDigest: s.contentDigest})),
                        matching.map(unitId => ({unitId, contentDigest: candidate(unitId).contentDigest})), label);
                    assert.deepEqual(trace.undetermined, [], label);
                    if (control.id === 'da-la-phu-mau-positive') {
                        assert.deepEqual(trace.served[1].servedUnder, ['MDC-SUPCTX/1#SUP-ZONE', 'MDC-SUPSET/1#SUP-JI']);
                    }
                    for (const p of candidate(DA_LA_PARENT_CELL[1]).publicContent.paragraphs) assert.ok(!text.includes(p), label);
                }
                for (const [i, unitId] of matching.entries()) {
                    const c = candidate(unitId), item = dto.interpretations[i];
                    // Exactly the released public content plus applicability and the canonical provenance; nothing else.
                    assert.deepEqual(item, {...c.publicContent, applicability: 'APPLIES', provenance: c.provenance}, label);
                    assert.doesNotMatch([...item.paragraphs, item.conditionVi, item.cautionVi].join(' '), HAN, label);
                    if (unitId === DA_LA_DISCLOSURE_UNIT) assert.equal(c.publicContent.sourceDisclosureVi, PROVENANCE_NOTE_VI, unitId);
                    assertProvenanceFields(item, unitId, c.contentDigest, label);
                    served.add(unitId);
                }
                const exactAuthoredDisclosure = matching.includes(DA_LA_DISCLOSURE_UNIT) ? 1 : 0;
                assert.equal(provenanceNoteCount(text), matching.length + exactAuthoredDisclosure,
                    `${label}: one canonical provenance field per reading, plus only the digest-pinned :3 source disclosure`);
                for (const unitId of cellUnits.filter(u => !matching.includes(u))) {
                    for (const p of candidate(unitId).publicContent.paragraphs) assert.ok(!text.includes(p), `${label}: ${unitId} not served`);
                    notServed.add(unitId);
                }
            }
        }
        // Every unit of the family was observed both served (a matching chart) and not served (a non-matching or uncertain chart).
        for (const [unitId] of units) { assert.ok(served.has(unitId), `${unitId} served on a matching chart`); assert.ok(notServed.has(unitId), `${unitId} withheld on a non-matching chart`); }
    });
}

test('real POST: wrong palace or wrong star on a matching chart serves nothing of the unit', async t => {
    const post = await host(t);
    const cases = [
        ['Giải Thần positive_dien at Mệnh', giai.find(c => c.id === 'positive_dien').input, {starId: 'giai_than', palaceId: 'menh'}, 'P2:giai_than:dien_trach:1'],
        ['Giải Thần positive_dien at Tài Bạch', giai.find(c => c.id === 'positive_dien').input, {starId: 'giai_than', palaceId: 'tai_bach'}, 'P2:giai_than:dien_trach:1'],
        ['Thiên Không dao-positive at Phụ Mẫu', khong.find(c => c.id === 'dao-positive').input, {starId: 'thien_khong', palaceId: 'phu_mau'}, 'P2:thien_khong:menh:1'],
        ['Đào Hoa (cohost) selection on dao-positive', khong.find(c => c.id === 'dao-positive').input, {starId: 'dao_hoa', palaceId: 'menh'}, 'P2:thien_khong:menh:1'],
        ['Hoa Cái (cohost) selection on tue-cai-positive', tue.find(c => c.id === 'tue-cai-positive').input, {starId: 'hoa_cai', palaceId: 'menh'}, 'P2:thai_tue:menh:1'],
        ['Lưu Hà luu-male-host at Phúc Đức', luu.find(c => c.id === 'luu-male-host').input, {starId: 'luu_ha', palaceId: 'phuc_duc'}, 'P2:luu_ha:menh:1'],
        ['Đà La da-la-phu-mau-positive at Tật Ách', toan.find(c => c.id === 'da-la-phu-mau-positive').input, {starId: 'da_la', palaceId: 'tat_ach'}, 'P2:da_la:phu_mau:1'],
        ['Linh Tinh (other host) selection on da-la-phu-mau-positive', toan.find(c => c.id === 'da-la-phu-mau-positive').input, {starId: 'linh_tinh', palaceId: 'phu_mau'}, 'P2:da_la:phu_mau:1'],
        ['Đà La (other host) selection on linh-tinh-phu-mau-positive', toan.find(c => c.id === 'linh-tinh-phu-mau-positive').input, {starId: 'da_la', palaceId: 'phu_mau'}, 'P2:linh_tinh:phu_mau:1'],
    ];
    for (const [label, input, selection, unitId] of cases) {
        const {text, dto} = await post(input, selection);
        if (dto.availability === 'released') {
            assert.ok(dto.interpretations.every(i => i.regime === 'derived_rule' && i.unitId !== unitId), label);
        }
        for (const p of candidate(unitId).publicContent.paragraphs) assert.ok(!text.includes(p), label);
    }
});

// Real casts of the Phá Toái r2 successor witnesses (all three stars in Mệnh) plus the Lưu–Phá ENGINE_CAST controls. Expected
// availability follows the source condition on the cast Mệnh content: all three → released; Lưu Hà + Phá Toái without Phá Quân →
// not evaluable (the reading of "Phá" is UNRESOLVED); otherwise no applicable reading; an uncertain calendar is never evaluated.
const PHA_ALL_THREE = [{year: 2004, month: 3, day: 15, hour: 12, gender: 1}, {year: 2004, month: 3, day: 15, hour: 12, gender: -1},
    {year: 1974, month: 5, day: 10, hour: 16, gender: 1}, {year: 2008, month: 9, day: 15, hour: 8, gender: 1}];
test('real POST: Phá Toái is served only with Lưu Hà and Phá Quân also in Mệnh, not evaluable on the pair alone', async t => {
    const post = await host(t), c = candidate('P2:pha_toai:menh:1'), seen = new Set();
    for (const [id, input] of [...PHA_ALL_THREE.map((input, i) => ['all-three-' + i, input]), ...luu.map(control => [control.id, control.input])]) {
        const cast = castLocalChart(input), menh = new Set(cast.normalizedChart.palaces.find(p => p.functionId === 'menh').stars.map(s => s.starId));
        const expected = cast.calendar.certainty !== 'COMPUTED' ? 'not_evaluable'
            : menh.has('pha_toai') && menh.has('luu_ha') ? (menh.has('pha_quan') ? 'released' : 'not_evaluable') : 'no_applicable';
        seen.add(expected);
        const {text, dto} = await post(input, {starId: 'pha_toai', palaceId: 'menh'}, '?approved=1&includeDraft=1&source=1');
        assert.equal(dto.availability, expected, id);
        if (expected === 'released') {
            assert.deepEqual(dto.interpretations, [{...c.publicContent, applicability: 'APPLIES', provenance: c.provenance}], id);
            assert.equal(text.split(PROVENANCE_NOTE_VI).length - 1, 1, id);
        } else {
            assert.deepEqual(dto.interpretations, [], id);
            for (const p of c.publicContent.paragraphs) assert.ok(!text.includes(p), `${id}: no Phá Toái prose`);
        }
        // Never served under another host star on the same chart.
        for (const starId of ['luu_ha', 'pha_quan']) {
            const other = await post(input, {starId, palaceId: 'menh'});
            for (const p of c.publicContent.paragraphs) assert.ok(!other.text.includes(p), `${id}: ${starId}`);
        }
    }
    assert.deepEqual([...seen].sort(), ['no_applicable', 'not_evaluable', 'released']);
    // On the pair chart the released Lưu Hà male reading is still served for Lưu Hà itself.
    const pair = luu.find(c => c.id === 'luu-pha-pair-host');
    const {dto} = await post(pair.input, {starId: 'luu_ha', palaceId: 'menh'});
    assert.equal(dto.availability, 'released'); assert.deepEqual(dto.interpretations.map(i => i.paragraphs), [candidate('P2:luu_ha:menh:1').publicContent.paragraphs]);
});
