// Mutation tests for the P2 checks: deliberately wrong data must make the relevant check fail, and the convention
// alternative generator is tested node by node. Runs the engine (no third-party dependency).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { build, anchorSegment, HERE, ROOT } from './build-specs.mjs';
import { UNITS } from './units.mjs';
import { verify } from './tools/verify-lib.mjs';
import { validate } from './validate-ref001-specs.mjs';

const clone = (x) => JSON.parse(JSON.stringify(x));
const specs = JSON.parse(readFileSync(join(HERE, 'star-specs.json'), 'utf8'));
const relations = JSON.parse(readFileSync(join(ROOT, 'docs/knowledge/research/v3-domain-rulings-p1/relations.json'), 'utf8')).relations;
const unit = (doc, id) => doc.units.find((u) => u.unitId === id);
const row = (res, id) => res.rows.find((r) => r.unitId === id);

test('baseline: the committed specs verify (positive control)', () => {
    const r = verify(specs, relations);
    assert.equal(r.summary.mismatches, 0);
    assert.equal(r.summary.witnessFailures, 0);
    assert.deepEqual(r.summary.chartDrift, []);
});

test('a wrong expected result fails', () => {
    const s = clone(specs); unit(s, 'P2:tham_lang:phuc_duc:2').expected.result = 'DOES_NOT_APPLY';
    assert.equal(row(verify(s, relations), 'P2:tham_lang:phuc_duc:2').ok, false);
});

test('a wrong decisive convention fails', () => {
    const s = clone(specs); unit(s, 'P2:vu_khuc:thien_di:3').expected.decisive = [];
    assert.equal(row(verify(s, relations), 'P2:vu_khuc:thien_di:3').ok, false);
});

test('a missing exclusion fails (the tail no longer fires)', () => {
    const s = clone(specs); unit(s, 'P2:thien_tuong:quan_loc:1a').exclusion = null;
    const r = row(verify(s, relations), 'P2:thien_tuong:quan_loc:1a');
    assert.equal(r.ok, false); assert.equal(r.observed.result, 'UNRESOLVED');
});

test('a missing alternative fails (decisive EX-1 is lost)', () => {
    const s = clone(specs); const u = unit(s, 'P2S:van_xuong:tat_ach:3');
    u.alternatives = u.alternatives.filter((a) => a.convention !== 'EX-1');
    assert.equal(row(verify(s, relations), 'P2S:van_xuong:tat_ach:3').ok, false);
});

test('an incorrect relation fails (without REL-R-01 the Tử Vi/Phá Quân pair is no longer CONTESTED)', () => {
    const rel = relations.filter((r) => !(r.left === 'CSI-v1-tu_vi-phu_the-05' && r.right === 'CSI-v1-tu_vi-phu_the-06'));
    const r = row(verify(specs, rel), 'CSI-v1-tu_vi-phu_the-05');
    assert.equal(r.ok, false); assert.equal(r.observed.result, 'APPLIES');
});

test('an incorrect branch condition fails its witness', () => {
    const s = clone(specs); unit(s, 'P2:thien_co:tu_tuc:4a').condition.items[2].branchIds = [7];
    const r = row(verify(s, relations), 'P2:thien_co:tu_tuc:4a');
    assert.equal(r.witnesses[0].ok, false); assert.equal(r.witnesses[0].observed, 'APPLIES');
});

test('a missing unresolved operand fails (an open opening becomes determinate)', () => {
    const s = clone(specs); const u = unit(s, 'P2:pha_quan:phu_the:1');
    u.condition = { op: 'and', items: [u.condition.items[0], u.condition.items[1].items[0]] };
    const r = row(verify(s, relations), 'P2:pha_quan:phu_the:1');
    assert.equal(r.ok, false); assert.equal(r.observed.result, 'DOES_NOT_APPLY');
});

test('an engine-cast witness whose chart facts do not hold fails', () => {
    const s = clone(specs); const w = unit(s, 'P2:tham_lang:phuc_duc:1').witnesses.find((x) => x.kind === 'ENGINE_CAST');
    w.requiredFacts[0].branch = 'Tuất';
    const r = row(verify(s, relations), 'P2:tham_lang:phuc_duc:1');
    assert.equal(r.witnesses.find((x) => x.id === w.id).observed, 'FACTS_MISMATCH');
});

test('an incorrect source hash or stale artifact is refused by the validator', () => {
    const v = JSON.parse(readFileSync(join(HERE, 'ref001-verification.json'), 'utf8'));
    v.summary.specsSha256 = 'f'.repeat(64);
    assert.match(validate({ verificationDoc: v }).join('\n'), /produced for other specs/);
});

test('an incorrect node path is a build error', () => {
    const units = clone(UNITS); units.find((u) => u.unitId === 'P2:vu_khuc:thien_di:3').conventions[0].path = '$.items[7]';
    assert.match(build({ units }).errors.join('\n'), /convention B3-ADJ-v1-016 names no node at condition \$\.items\[7\]/);
});

// ---- the alternative generator, node by node ----
const sp = (t, s) => ({ op: 'star_present', target: t, starId: s });
const any = (t, ids) => ({ op: 'or', items: ids.map((s) => sp(t, s)) });
const synthetic = (over) => ({ unitId: 'TEST:x', starId: 'ta_phu', palace: 'tai_bach', line: 655, clause: '左輔右弼', kind: 'OPENING', supporting: true,
    valence: 'FAVOURABLE', domains: ['WEALTH'], gloss: 'test', exclusion: null, alternatives: [], expected: { result: 'DOES_NOT_APPLY', decisive: [] }, witnesses: [], ...over });
const gen = (over) => unit(build({ units: [synthetic(over)], sections: [] }).doc, 'TEST:x');

test('generator: every node tagged with the same convention gets its own alternative', () => {
    const u = gen({ condition: { op: 'and', items: [any('tai_bach', ['ta_phu', 'huu_bat']), any('tai_bach', ['dia_khong', 'dia_kiep'])] },
        conventions: [{ id: 'DSP-12', side: 'condition', path: '$.items[0]' }, { id: 'DSP-12', side: 'condition', path: '$.items[1]' }] });
    assert.deepEqual(u.alternatives.filter((a) => a.convention === 'DSP-12').map((a) => a.path).sort(), ['$.items[0]', '$.items[1]']);
});

test('generator: a hand alternative covers only its own node; the other node is still generated', () => {
    const u = gen({ condition: { op: 'and', items: [any('tai_bach', ['ta_phu', 'huu_bat']), any('tai_bach', ['dia_khong', 'dia_kiep'])] },
        conventions: [{ id: 'DSP-12', side: 'condition', path: '$.items[0]' }, { id: 'DSP-12', side: 'condition', path: '$.items[1]' }],
        alternatives: [{ convention: 'DSP-12', alternative: 'PAIR_CONJUNCTIVE (hand)', path: '$.items[0]', condition: { op: 'and', items: [{ op: 'same_palace', target: 'tai_bach', starIds: ['ta_phu', 'huu_bat'] }, any('tai_bach', ['dia_khong', 'dia_kiep'])] } }] });
    const d = u.alternatives.filter((a) => a.convention === 'DSP-12');
    assert.equal(d.length, 2); assert.ok(d.some((a) => a.path === '$.items[1]' && a.alternative.includes('generated')));
});

test('generator: PAIR_CONJUNCTIVE is never generated on the exclusion side', () => {
    const u = gen({ condition: sp('tai_bach', 'ta_phu'), exclusion: any('tai_bach', ['dia_khong', 'dia_kiep']), conventions: [{ id: 'DSP-12', side: 'exclusion', path: '$' }] });
    assert.equal(u.alternatives.filter((a) => a.convention === 'DSP-12').length, 0);
});

test('generator: side-aware NEUTRALIZE (exclusion root stops firing; a child of not is neutralised at the not)', () => {
    const root = gen({ condition: sp('tai_bach', 'ta_phu'), exclusion: any('tai_bach', ['dia_khong', 'dia_kiep']), conventions: [{ id: 'EX-1', side: 'exclusion', path: '$' }] });
    assert.equal(root.alternatives.find((a) => a.convention === 'EX-1').exclusion, null);
    const notChild = gen({ condition: sp('tai_bach', 'ta_phu'), exclusion: { op: 'and', items: [sp('tai_bach', 'ta_phu'), { op: 'not', item: any('tai_bach', ['dia_khong', 'dia_kiep']) }] },
        conventions: [{ id: 'EX-1', side: 'exclusion', path: '$.items[1].item' }] });
    const alt = notChild.alternatives.find((a) => a.convention === 'EX-1').exclusion;
    assert.equal(alt.items[1].op, 'and'); // the `not` itself was replaced by FALSE (and(p, not p)), not its child
    assert.equal(alt.items[1].items[1].op, 'not');
});

test('generator: EX-1 NO_TAIL is not generated for a tail\'s own condition; B3-ADJ is generated per tagged node', () => {
    const u = gen({ condition: { op: 'and', items: [sp('tai_bach', 'ta_phu'), any('tai_bach', ['kinh_duong', 'da_la'])] },
        conventions: [{ id: 'EX-1', side: 'condition', path: '$' }, { id: 'B3-ADJ-v1-016', side: 'condition', path: '$.items[1]' }] });
    assert.equal(u.alternatives.filter((a) => a.convention === 'EX-1').length, 0);
    assert.equal(u.alternatives.filter((a) => a.convention === 'B3-ADJ-v1-016').length, 1);
});

test('an ambiguous SPECS anchor is always disclosed: resolved by the co-host, or no clause shown', () => {
    const cand = (pairStars) => ({ starId: 'tu_vi', pairStars, evidence: [{ role: 'primary', startLine: 577 }] });
    const line = '紫微晚聘諧老性剛，天府同諧老，天相同年少';
    const resolved = anchorSegment(line, '諧老', cand(['thien_phu', 'tu_vi']));
    assert.equal(resolved.clause, '天府同諧老'); assert.match(resolved.finding, /2 segments/);
    const open = anchorSegment(line, '諧老', cand(['tu_vi']));
    assert.equal(open.clause, null); assert.match(open.finding, /does not decide/);
    assert.deepEqual(anchorSegment(line, '年少', cand(['thien_tuong', 'tu_vi'])), { clause: '天相同年少' });
});
