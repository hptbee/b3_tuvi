// Chart-to-runtime and real HTTP POST /api/released-interpretations/v3 integration tests
// for the 5 Wave 7 Anti 1 released Chính Tinh P2 units using committed v3-release.v1.json,
// real engine casts, live AUTHORITY_V2 domain pins, and Layer 4 M6 synthesis inspection.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { createApp } from '../src/app.js';
import { readV3Inputs } from '../scripts/buildV3Release.mjs';
import { tokenOf } from '../src/knowledge/v3Release/v3Content.js';
import {
    createV3ReleaseRuntime,
    defaultV3Release,
    loadPublishedDomainAuthority,
    V3_DOMAIN_AUTHORITY_BASE,
} from '../src/knowledge/v3Release/v3Runtime.js';
import { PROVENANCE_NOTE_VI } from '../src/knowledge/stars/starContent.js';
import { buildReleasedSynthesis } from '../src/interpretation/releasedSynthesis.js';
import { V3_COMMITTED_RELEASED_DIGESTS } from './fixtures/v3CommittedRelease.mjs';

const root = fileURLToPath(new URL('../../', import.meta.url));
const readJson = (rel) => JSON.parse(fs.readFileSync(root + rel, 'utf8'));

const artifactText = fs.readFileSync(
    new URL('../src/knowledge/v3Release/v3-release.v1.json', import.meta.url),
    'utf8',
);
const artifact = JSON.parse(artifactText);
const ledger = readJson('docs/knowledge/releases/v3-interpretation-units/ai-release-ledger.json');
const inputs = readV3Inputs();
const packetRecords = JSON.parse(inputs.packet).records;

const authorityAll = loadPublishedDomainAuthority(root);
const authorityV1Only = loadPublishedDomainAuthority(root, Date.now(), V3_DOMAIN_AUTHORITY_BASE, null);

const runtimeAll = createV3ReleaseRuntime(inputs, artifactText, { root, domainAuthority: () => authorityAll });
const runtimeV1Only = createV3ReleaseRuntime(inputs, artifactText, { root, domainAuthority: () => authorityV1Only });
const runtimeOff = createV3ReleaseRuntime(inputs, artifactText, { root, domainAuthority: () => null });

const HAN = /[\u4e00-\u9fff]/u;
const SENTINEL = 'PRIVATE_BIRTH_SENTINEL';
const FORBIDDEN = new RegExp(`${SENTINEL}|reviewer|"year"|"month"|"day"|"hour"|"gender"`, 'u');

const withheldTexts = (() => {
    const withheldIds = new Set(
        artifact.candidates.filter((c) => c.publication !== 'released').map((c) => c.candidateId),
    );
    return packetRecords
        .filter((r) => withheldIds.has(r.starId))
        .flatMap((r) => [...(r.publicContent?.paragraphs || []), r.publicContent?.conditionVi])
        .filter((s) => typeof s === 'string' && s.length > 30);
})();

const WAVE7_UNITS = Object.freeze([
    {
        unitId: 'P2:thai_am:huynh_de:1',
        starId: 'thai_am',
        palaceId: 'huynh_de',
        wrongPalace: 'menh',
        wrongStar: 'thien_luong',
        hadPriorRejection: true,
        hadPostReleaseCorrection: true,
        positive: { day: 3, month: 3, year: 1982, hour: 0, gender: -1 },
    },
    {
        unitId: 'P2:vu_khuc:phu_the:1',
        starId: 'vu_khuc',
        palaceId: 'phu_the',
        wrongPalace: 'menh',
        wrongStar: 'thai_am',
        hadPriorRejection: true,
        hadPostReleaseCorrection: true,
        positive: { day: 12, month: 8, year: 1981, hour: 6, gender: -1 },
    },
    {
        unitId: 'P2:thien_luong:phu_mau:1',
        starId: 'thien_luong',
        palaceId: 'phu_mau',
        wrongPalace: 'menh',
        wrongStar: 'vu_khuc',
        hadPriorRejection: false,
        hadPostReleaseCorrection: true,
        positive: { day: 21, month: 5, year: 1980, hour: 4, gender: -1 },
    },
    {
        unitId: 'P2:liem_trinh:tat_ach:1',
        starId: 'liem_trinh',
        palaceId: 'tat_ach',
        wrongPalace: 'menh',
        wrongStar: 'tham_lang',
        hadPriorRejection: false,
        hadPostReleaseCorrection: true,
        positive: { day: 3, month: 9, year: 1980, hour: 8, gender: -1 },
    },
    {
        unitId: 'P2:tham_lang:thien_di:1',
        starId: 'tham_lang',
        palaceId: 'thien_di',
        wrongPalace: 'menh',
        wrongStar: 'liem_trinh',
        hadPriorRejection: false,
        hadPostReleaseCorrection: false,
        positive: { day: 3, month: 9, year: 1980, hour: 6, gender: -1 },
    },
]);

const NEGATIVE_CONTROL = Object.freeze({ day: 3, month: 1, year: 1980, hour: 0, gender: 1 });
const UNCERTAIN_CONTROL = Object.freeze({ year: 1967, month: 7, day: 20, hour: 12, gender: 1 });

async function startPublicHost(t) {
    const server = createApp({ v3Release: defaultV3Release, publicRateLimit: { limit: 1000 } }).listen(0, '127.0.0.1');
    await new Promise((resolve) => server.once('listening', resolve));
    t.after(() => new Promise((resolve) => server.close(resolve)));
    return async (input, selection, query = '?approved=1&includeDraft=1&source=1') => {
        const res = await fetch(
            `http://127.0.0.1:${server.address().port}/api/released-interpretations/v3${query}`,
            {
                method: 'POST',
                headers: { 'content-type': 'application/json' },
                body: JSON.stringify({ input: { ...input, name: SENTINEL }, selection }),
            },
        );
        assert.equal(res.status, 200);
        assert.equal(res.headers.get('cache-control'), 'no-store');
        const text = await res.text();
        assert.doesNotMatch(text, FORBIDDEN);
        for (const s of withheldTexts) {
            assert.ok(!text.includes(s), 'no withheld unit prose may leak in HTTP response');
        }
        return { text, dto: JSON.parse(text) };
    };
}

test('Wave 7 Anti 1 five Chính Tinh units are released with exact digest-bound carbon-high-editorial approvals', () => {
    for (const spec of WAVE7_UNITS) {
        const token = tokenOf(spec.unitId);
        const cand = artifact.candidates.find((c) => c.candidateId === token);
        const rec = packetRecords.find((r) => r.starId === token);
        const entry = ledger.entries.find((e) => e.starId === token);

        assert.ok(cand, `${spec.unitId} present in v3-release.v1.json`);
        assert.equal(cand.publication, 'released', spec.unitId);
        assert.ok(rec, `${spec.unitId} present in V3 packet`);
        assert.equal(cand.contentDigest, rec.contentDigest, spec.unitId);
        assert.equal(V3_COMMITTED_RELEASED_DIGESTS[token], cand.contentDigest, spec.unitId);
        assert.deepEqual(cand.publicContent, rec.publicContent, spec.unitId);
        assert.equal(cand.provenance.noteVi, PROVENANCE_NOTE_VI, spec.unitId);
        assert.doesNotMatch(JSON.stringify(cand.publicContent), HAN, spec.unitId);

        assert.ok(entry && Array.isArray(entry.aiVerification), spec.unitId);
        const latest = entry.aiVerification.at(-1);
        assert.equal(latest.decision, 'approved', spec.unitId);
        assert.equal(latest.reviewedDigest, cand.contentDigest, spec.unitId);
        assert.equal(latest.profileId, 'carbon-high-editorial', spec.unitId);
        // W12-2 P7A-T004B (V3-QA-413..417) appended one post-release hygiene-cleanup approval to each Wave 7 unit.
        const expectedDecisions = 2 + (spec.hadPriorRejection ? 1 : 0) + (spec.hadPostReleaseCorrection ? 1 : 0);
        assert.equal(entry.aiVerification.length, expectedDecisions, spec.unitId);
        if (spec.hadPriorRejection) {
            assert.equal(entry.aiVerification[0].decision, 'rejected', spec.unitId);
            assert.notEqual(entry.aiVerification[0].reviewedDigest, cand.contentDigest, spec.unitId);
        }
        if (spec.hadPostReleaseCorrection) {
            const priorApproval = entry.aiVerification[spec.hadPriorRejection ? 1 : 0];
            assert.equal(priorApproval.decision, 'approved', spec.unitId);
            assert.notEqual(priorApproval.reviewedDigest, cand.contentDigest, spec.unitId);
        }
    }
});

test('Wave 7 units serve under AUTHORITY_V2 and fail closed without V2 lane or domain authority', () => {
    for (const spec of WAVE7_UNITS) {
        const sel = { starId: spec.starId, palaceId: spec.palaceId };
        const posInput = { ...spec.positive, name: '' };

        const pos = runtimeAll.interpretIdentified(posInput, sel);
        assert.equal(pos.response.availability, 'released', spec.unitId);
        assert.ok(pos.served.some((s) => s.unitId === spec.unitId), `${spec.unitId} served with AUTHORITY_V2`);

        assert.ok(
            !runtimeV1Only.interpretIdentified(posInput, sel).served.some((s) => s.unitId === spec.unitId),
            `${spec.unitId} fails closed on V1-only lane`,
        );
        assert.ok(
            !runtimeOff.interpretIdentified(posInput, sel).served.some((s) => s.unitId === spec.unitId),
            `${spec.unitId} fails closed with authority null`,
        );

        const neg = runtimeAll.interpretIdentified({ ...NEGATIVE_CONTROL, name: '' }, sel);
        assert.ok(!neg.served.some((s) => s.unitId === spec.unitId), `${spec.unitId} absent on negative control`);
    }
});

test('real POST /api/released-interpretations/v3 serves each Wave 7 unit on its matching chart and enforces OD-UX-01 + fail-closed controls', async (t) => {
    const post = await startPublicHost(t);
    for (const spec of WAVE7_UNITS) {
        const cand = artifact.candidates.find((c) => c.candidateId === tokenOf(spec.unitId));
        const sel = { starId: spec.starId, palaceId: spec.palaceId };

        const pos = await post(spec.positive, sel);
        assert.equal(pos.dto.availability, 'released', spec.unitId);
        const match = pos.dto.interpretations.find(
            (i) => i.paragraphs?.[0] === cand.publicContent.paragraphs[0],
        );
        assert.ok(match, `${spec.unitId} served verbatim over real HTTP route`);
        assert.deepEqual(
            match,
            { ...cand.publicContent, applicability: 'APPLIES', provenance: cand.provenance },
            spec.unitId,
        );

        // OD-UX-01: wrong palace or wrong star never returns this unit's prose
        const wrongPalace = await post(spec.positive, { starId: spec.starId, palaceId: spec.wrongPalace });
        assert.ok(
            !wrongPalace.text.includes(cand.publicContent.paragraphs[0]),
            `${spec.unitId} withheld on ${spec.wrongPalace}`,
        );
        const wrongStar = await post(spec.positive, { starId: spec.wrongStar, palaceId: spec.palaceId });
        assert.ok(
            !wrongStar.text.includes(cand.publicContent.paragraphs[0]),
            `${spec.unitId} withheld on ${spec.wrongStar}`,
        );

        // Negative control never serves this unit
        const neg = await post(NEGATIVE_CONTROL, sel);
        assert.ok(!neg.text.includes(cand.publicContent.paragraphs[0]), `${spec.unitId} absent on negative HTTP cast`);

        // Uncertain calendar stays not_evaluable with zero interpretations
        const unr = await post(UNCERTAIN_CONTROL, sel);
        assert.equal(unr.dto.availability, 'not_evaluable', `${spec.unitId} uncertain calendar`);
        assert.deepEqual(unr.dto.interpretations, [], `${spec.unitId} uncertain calendar empty`);
    }
});

test('Layer 4 M6 private synthesis receives Wave 7 served readings while staying WITHHELD and score-free', async () => {
    const synthesis = await buildReleasedSynthesis(
        { day: 21, month: 5, year: 1980, hour: 4, gender: -1 },
        { v3Runtime: runtimeAll },
    );
    assert.equal(synthesis.ok, true);
    assert.equal(synthesis.publication, 'WITHHELD');
    const phuMau = synthesis.palaces.find((p) => p.functionId === 'phu_mau');
    assert.ok(phuMau.evidence.some((e) => e.unitId === 'P2:thien_luong:phu_mau:1'));
    assert.ok(!/"score"|"verdict"|"rank"/.test(JSON.stringify(synthesis)));
});
