import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { scanCandidateProse } from '../../scripts/release/check-v3-prose-hygiene.mjs';
import { defaultV3Release } from '../src/knowledge/v3Release/v3Runtime.js';
import { normalizedChartCastOf } from '../src/routes/contextualRoutes.js';
import { prepareFormationChart } from '../src/knowledge/semantics/formationsV3/chartFacts.js';
import { evaluateExtAstTree } from '../src/knowledge/semantics/formationsV3/catalogW1Ext.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, '../..');
const PACKAGES_PATH = path.join(REPO_ROOT, 'docs/planning/phase15/phase15-inactive-knowledge-packages.v1.json');
const V3_RELEASE_PATH = path.join(REPO_ROOT, 'backend/src/knowledge/v3Release/v3-release.v1.json');

const bundle = JSON.parse(fs.readFileSync(PACKAGES_PATH, 'utf8'));
const v3Release = JSON.parse(fs.readFileSync(V3_RELEASE_PATH, 'utf8'));

function countWords(content) {
    if (!content || typeof content !== 'object') return 0;
    const parts = [];
    for (const v of Object.values(content)) {
        if (typeof v === 'string') parts.push(v);
        else if (Array.isArray(v)) parts.push(...v.filter(x => typeof x === 'string'));
    }
    return parts.join(' ').trim().split(/\s+/).filter(Boolean).length;
}

test('W11-1: all 40 Phase 15 inactive packages (28 Dot + 12 Anti 2) stay isolated, <=599w, and pass strict prose hygiene', () => {
    assert.equal(bundle.schema, 'b3.phase15.inactive-knowledge-packages/1');
    assert.equal(bundle.productionLoaderWired, false);
    assert.equal(bundle.interpretationAllowed, false);
    assert.equal(bundle.dotPackages.length, 28);
    assert.equal(bundle.anti2NewPackages.length, 12);

    const all = [...bundle.dotPackages, ...bundle.anti2NewPackages];
    const seenKeys = new Set();
    for (const pkg of all) {
        const key = pkg.researchKey || pkg.id;
        assert.ok(key && !seenKeys.has(key), `Duplicate or missing key: ${key}`);
        seenKeys.add(key);
        assert.equal(pkg.interpretationAllowed, false, `${key} must stay inactive`);
        assert.ok(pkg.anti2Disposition, `${key} must have anti2Disposition`);

        const raw = pkg.content ?? pkg.editorial;
        assert.ok(raw && typeof raw === 'object', `${key} must have content or editorial prose`);
        const words = countWords(raw);
        assert.ok(words > 0 && words <= 599, `${key} word count ${words} exceeds 599w limit`);
        const scanTarget = {
            ...raw,
            ...(raw.detailVi && !raw.sourceExplanationVi ? { sourceExplanationVi: raw.detailVi } : {}),
            ...(raw.summaryVi ? { paragraphs: [raw.summaryVi, ...(Array.isArray(raw.paragraphs) ? raw.paragraphs : [])] } : {}),
        };
        const report = scanCandidateProse({ candidateId: key, publicContent: scanTarget });
        assert.deepEqual(report.findings, [], `${key} prose hygiene offenders: ${JSON.stringify(report.findings)}`);
    }
});

test('W11-2: canonical v3-release.v1.json preserves 1,879/1,655/224, 0 WITHHELD leaks, and exact #27/#28 live digests', () => {
    const cands = v3Release.candidates;
    assert.equal(cands.length, 1879);
    const released = cands.filter(c => c.publication === 'released');
    const withheld = cands.filter(c => c.publication === 'withheld');
    assert.equal(released.length, 1655);
    assert.equal(withheld.length, 224);
    assert.equal(withheld.filter(c => c.publicContent != null).length, 0, 'Zero WITHHELD publicContent leaks');

    const digests = new Set(released.map(c => c.contentDigest));
    assert.equal(
        digests.has('44d1aede8b17c1864f57f68adc06b05ff0d5710e3aae56a921696303a68ad9d7'),
        true,
        'Live P2:tham_lang:tu_tuc:2 digest must be preserved'
    );
    assert.equal(
        digests.has('a3175dfe81d16e3effe855ea1d6646de9af4f2b0eb9baeefe3c4d5af63063627'),
        true,
        'Live P2:thien_luong:dien_trach:1 digest must be preserved'
    );
});

test('W11-3: J2:546 Thai Am / Hoa Ky boundary & Canh-year D3_PROFILE_DISAGREEMENT vs At-year unanimity controls', () => {
    const prep = (year, month, day, hour) => {
        const cast = normalizedChartCastOf({ year, month, day, hour, gender: 1, name: '' });
        assert.equal(cast.chart.ok, true);
        return prepareFormationChart({
            chart: cast.chart,
            provenance: { kind: 'ENGINE_CAST', calculationIdentity: cast.calculationIdentity },
        });
    };
    const atPrepared = prep(1985, 8, 14, 1); // Ất year (unanimous Hóa Kỵ = Thái Âm)
    const canhPrepared = prep(1990, 8, 14, 1); // Canh year (disputed Hóa Kỵ: W1 Thiên Tướng vs 4-profile Thiên Đồng)
    assert.equal(atPrepared.valid, true);
    assert.equal(canhPrepared.valid, true);

    const tuHoaNode = { op: 'tu_hoa', starIds: ['hoa_ky'], target: 'menh', at: 'target' };
    // Closed by default without D-3 opt-in
    const blocked = evaluateExtAstTree(tuHoaNode, atPrepared.handle);
    assert.equal(blocked.status, 'UNRESOLVED');
    assert.equal(blocked.reasonCode, 'BLOCKED_OPERAND:tu_hoa');

    // Even with d3TuHoaActive: true (hoa_loc-only), non-Lộc Hóa Kỵ remains fail-closed (D3_NON_LOC_NOT_AUTHORIZED)
    const canhLocOnly = evaluateExtAstTree(tuHoaNode, canhPrepared.handle, { d3TuHoaActive: true });
    assert.equal(canhLocOnly.status, 'UNRESOLVED');
    assert.equal(canhLocOnly.reasonCode, 'D3_NON_LOC_NOT_AUTHORIZED');

    // With d3AllTuHoaUnanimousActive: true, Canh year hits D3_PROFILE_DISAGREEMENT while Ất year resolves cleanly (MATCH/NO_MATCH)
    const canhAll = evaluateExtAstTree(tuHoaNode, canhPrepared.handle, { d3AllTuHoaUnanimousActive: true });
    assert.equal(canhAll.status, 'UNRESOLVED');
    assert.equal(canhAll.reasonCode, 'D3_PROFILE_DISAGREEMENT');
    const atAll = evaluateExtAstTree(tuHoaNode, atPrepared.handle, { d3AllTuHoaUnanimousActive: true });
    assert.ok(['MATCH', 'NO_MATCH'].includes(atAll.status), `At year should resolve unanimously, got ${atAll.status}`);
});

test('W11-4: algebraic impossibility controls (J3:280 Loc Ton vs Suu/Mui; Quanji V5/024b 12/12 Phu-Sat opposition)', () => {
    // 1. Check across 120 stem x hour casts that Lộc Tồn never occupies Sửu (2) or Mùi (8), while Xương+Khúc only co-occupy Sửu/Mùi
    for (let y = 1984; y <= 1993; y += 1) {
        for (let h = 0; h < 24; h += 2) {
            const cast = normalizedChartCastOf({ year: y, month: 6, day: 15, hour: h, gender: 1, name: '' });
            assert.equal(cast.chart.ok, true);
            const locBranch = Number(cast.chart.byStarId.loc_ton[0].palaceId);
            assert.ok(![2, 8, 5, 11].includes(locBranch), `Loc Ton must never land at Tu Mo branch ${locBranch}`);
            const xuongBranch = Number(cast.chart.byStarId.van_xuong[0].palaceId);
            const khucBranch = Number(cast.chart.byStarId.van_khuc[0].palaceId);
            if (xuongBranch === khucBranch) {
                assert.ok([2, 8].includes(xuongBranch), `Xuong+Khuc co-residence must be Suu(2) or Mui(8), got ${xuongBranch}`);
            }
            // 2. Thiên Phủ and Thất Sát always sit opposite (+6 mod 12) on 12/12 charts
            const phuBranch = Number(cast.chart.byStarId.thien_phu[0].palaceId);
            const satBranch = Number(cast.chart.byStarId.that_sat[0].palaceId);
            assert.equal(((satBranch - phuBranch) % 12 + 12) % 12, 6, 'That Sat always opposes Thien Phu');
        }
    }
});

test('W11-5: end-to-end served identity trace (Input -> prepareCast -> interpretCast) with zero WITHHELD leaks', () => {
    const cast = normalizedChartCastOf({ year: 1990, month: 5, day: 15, hour: 10, gender: 1, name: '' });
    assert.equal(cast.chart.ok, true);
    const prepared = defaultV3Release.prepareCast(cast);
    assert.ok(prepared !== null);

    let servedCount = 0;
    const servedIds = new Set();
    for (const palace of cast.chart.palaces) {
        for (const star of palace.stars) {
            const trace = defaultV3Release.interpretCastIdentified(
                cast,
                'COMPUTED',
                { starId: star.starId, palaceId: palace.functionId },
                prepared
            );
            const res = trace.response;
            assert.ok(['released', 'no_applicable', 'not_evaluable', 'none_released'].includes(res.availability));
            if (res.availability === 'released') {
                assert.ok(Array.isArray(res.interpretations) && res.interpretations.length > 0);
                assert.equal(trace.served.length, res.interpretations.length);
                for (const entry of trace.served) {
                    const cid = typeof entry === 'string' ? entry : entry?.candidateId;
                    assert.equal(typeof cid, 'string', 'trace.served entry must carry string candidateId');
                    servedIds.add(cid);
                }
                servedCount += res.interpretations.length;
            }
        }
    }
    assert.ok(servedCount > 0, 'Real ENGINE_CAST chart must serve canonical released interpretations');
    const releasedSet = new Set(v3Release.candidates.filter(c => c.publication === 'released').map(c => c.candidateId));
    const withheldSet = new Set(v3Release.candidates.filter(c => c.publication === 'withheld').map(c => c.candidateId));
    for (const cid of servedIds) {
        assert.equal(withheldSet.has(cid), false, `WITHHELD unit leaked into served trace: ${cid}`);
        assert.equal(releasedSet.has(cid), true, `Served candidateId must exist in released set: ${cid}`);
    }
});
