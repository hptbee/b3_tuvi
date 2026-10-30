import test from 'node:test';
import assert from 'node:assert/strict';
import {DIR, INPUTS, MATRIX, OUTPUT, build, components, hard, j2Result, parseW1c, parseWqc, polarity, render, serialize, text} from './build.mjs';
import {validate} from './validate.mjs';

const d = build(), committed = text(DIR + '/' + OUTPUT), matrixMd = text(DIR + '/' + MATRIX);
const clone = (x) => structuredClone(x);
const cell = (x, id) => x.cells.find((c) => c.cellId === id);

test('committed outputs regenerate exactly and validate', () => {
    assert.equal(serialize(build()), committed);
    assert.equal(render(d), matrixMd);
    assert.deepEqual(validate(d, {committed, matrixMd}).wqcConflicts, 16);
});
test('frozen headline claims are re-derived, not copied', () => {
    assert.equal(d.counts.runtimeEqualsT1, 168);
    assert.equal(d.counts.hardT1vsWqc, 16);
    assert.equal(d.counts.hardT1vsW1c, 13);
    assert.equal(d.counts.w1cVsWqcPolarityReversal, 1);
    assert.equal(d.supportingRows.length, 8);
});
test('WQC re-read: each of the 14 majors is printed exactly once in each of the 12 rows', () => {
    const {rows} = parseWqc(text(INPUTS.ws2));
    for (const r of Object.values(rows)) for (const zh of ['紫微', '天機', '太陽', '武曲', '天同', '廉貞', '天府', '太陰', '貪狼', '巨門', '天相', '天梁', '七殺', '破軍']) assert.equal(r.grades[zh].length, 1);
});
test('a changed character in the Qing chart is caught by the frozen-record cross-check', () => {
    const src = text(INPUTS.ws2).replace('|子 |梁破禄   |杀       |', '|子 |梁禄     |杀破     |');
    assert.notEqual(parseWqc(src).rows['子'].grades['破軍'][0], parseWqc(text(INPUTS.ws2)).rows['子'].grades['破軍'][0]);
});
test('W1C ambiguous token [日/月] leaves both candidate cells ambiguous; elimination is only a suggestion', () => {
    const {rows, ambiguities} = parseW1c(text(INPUTS.w1c));
    assert.deepEqual(ambiguities.map((a) => [a.branch, a.eliminationSuggests, a.usedAsReading]), [['亥', '太陽', false]]);
    assert.equal(rows['亥'].ambiguous['太陽'], '落陷');
    assert.equal(cell(d, 'thai_duong:Hợi').witnesses.W1C.status, 'AMBIGUOUS_TOKEN');
    assert.equal(cell(d, 'thai_am:Hợi').witnesses.W1C.label, null);
});
test('W1C duplicate 破 at 未 is not read as a grade', () => {
    assert.equal(cell(d, 'pha_quan:Mùi').witnesses.W1C.status, 'DUPLICATE_IN_ROW');
    assert.deepEqual(cell(d, 'pha_quan:Mùi').witnesses.W1C.candidates, ['廟', '旺']);
});
test('crosswalk: only + against − is a hard conflict; 不得地, 利益, 平和 never make one', () => {
    assert.equal(hard(polarity('落陷'), polarity('miếu')), true);
    for (const w of ['不得地', '利益', '平和']) assert.equal(hard(polarity(w), polarity('hãm')), false);
    assert.equal(components('得地;閑').join(), '得地');
    assert.equal(components('(無標);閑'), null);
    assert.equal(components('落陷?'), null);
});
test('J2 same-source evaluation uses the clause word family, a negated word as its complement, unknown when unmarked', () => {
    assert.equal(j2Result('陷地', ['H']), 'MATCH');
    assert.equal(j2Result('不得地', ['H']), 'NO_MATCH');
    assert.equal(j2Result('不得地', ['V', 'Đ', 'B', 'H']), 'MATCH', '不入廟 is satisfied by 不得地');
    assert.equal(j2Result('入廟', ['V', 'Đ', 'B', 'H']), 'NO_MATCH');
    assert.equal(j2Result('(無標)', ['H']), 'UNKNOWN');
    assert.equal(j2Result('入廟;閑', ['M']), 'OVERLAY', 'the printed grade is the word: a 閑 reading could change it');
    assert.equal(j2Result('得地;閑', ['H']), 'OVERLAY', 'reading A3 (閑 = 陷) would make it a 陷 seat');
    assert.equal(j2Result('得地;閑', ['M']), 'NO_MATCH', 'no reading of 閑 makes a 廟 seat');
});
test('dispositions: tradition differences need two conflicting witnesses; splits and single witnesses stay insufficient', () => {
    assert.equal(cell(d, 'that_sat:Tuất').disposition, 'OWNER_DECISION_REQUIRED');
    assert.equal(cell(d, 'thai_am:Dần').dispositionReason, 'QUANSHU_FAMILY_SPLIT');
    assert.equal(cell(d, 'pha_quan:Dần').dispositionReason, 'QUANSHU_FAMILY_SPLIT');
    assert.equal(cell(d, 'cu_mon:Sửu').dispositionReason, 'SINGLE_WITNESS_CONFLICT');
    assert.equal(cell(d, 'cu_mon:Tị').dispositionReason, 'SINGLE_FAMILY_CONFLICT_QING', 'WQC, W2 and WS3 are one Qing family');
    assert.equal(cell(d, 'tu_vi:Dần').confirmationScope, 'T1_VALUE_AND_CROSS_TRADITION_POLARITY_ONLY');
});
test('Wave 1 handoff: Phá Quân 陷 differs between T1 and its own J2 table; Vũ Khúc 廟 does not', () => {
    const pq = d.wave1Handoff.find((u) => u.unitId === 'P2M3:pha_quan:menh:08').leaves[0];
    assert.deepEqual(pq.t1.match, ['Dần', 'Mão', 'Tị', 'Thân', 'Dậu', 'Hợi']);
    assert.deepEqual(pq.j2SeatTable.match, ['Mão', 'Dậu']);
    assert.deepEqual(pq.j2SeatTable.unknown, ['Tị', 'Hợi']);
    assert.deepEqual(pq.j2SeatTable.overlayPendingQbr01A, ['Thân'], '得地;閑 is not decided as NO_MATCH: that would answer Q-BR-01 part A');
    const vk = d.wave1Handoff.find((u) => u.unitId === 'P2M3:vu_khuc:menh:03b').leaves[0];
    assert.deepEqual(vk.decisiveBranches, []);
});
for (const [name, mutate, code] of [
    ['status promoted to adopted', (x) => { x.status.decision = 'ADOPTED'; }, /STATUS_PROMOTED/],
    ['owner cell with one witness', (x) => { const c = cell(x, 'cu_mon:Sửu'); c.disposition = 'OWNER_DECISION_REQUIRED'; }, /OWNER_WITHOUT_TRADITION_CONFLICT/],
    ['confirmed cell with a conflict', (x) => { cell(x, 'that_sat:Tuất').disposition = 'SOURCE_CONFIRMED'; }, /CONFIRMED_WITH_CONFLICT/],
    ['T1 filled from runtime', (x) => { cell(x, 'tu_vi:Tí').witnesses.T1.label = 'miếu'; }, /T1_NOT_FROM_RECORD/],
    ['ambiguous W1C cell promoted', (x) => { cell(x, 'thai_duong:Hợi').witnesses.W1C.label = '落陷'; }, /AMBIGUOUS_PROMOTED/],
    ['dropped D-1 unit', (x) => { x.wave1Handoff.pop(); }, /D1_UNIT_MISSING/],
    ['wrong input pin', (x) => { x.inputs[0].sha256 = '0'.repeat(64); }, /INPUT_PIN/],
    ['unknown disposition', (x) => { x.cells[0].disposition = 'APPROVED'; }, /DISPOSITION/],
    ['supporting row promoted', (x) => { x.supportingRows[0].disposition = 'SOURCE_CONFIRMED'; }, /SUPPORTING_ROWS/],
    ['owner cell resting on one family', (x) => { cell(x, 'cu_mon:Tị').disposition = 'OWNER_DECISION_REQUIRED'; }, /OWNER_WITHOUT_TRADITION_CONFLICT/],
    ['confirmed without scope', (x) => { cell(x, 'tu_vi:Dần').confirmationScope = null; }, /CONFIRMED_WITH_CONFLICT/],
    ['transcription error without a failed re-read', (x) => { cell(x, 'tu_vi:Tí').disposition = 'TRANSCRIPTION_ERROR_CONFIRMED'; }, /TRANSCRIPTION_WITHOUT_REREAD/],
    ['extra handoff unit', (x) => { x.wave1Handoff.push({...clone(x.wave1Handoff[0]), unitId: 'P2M3:x:menh:99'}); }, /HANDOFF_UNIT_SET/],
    ['implementable despite overlay', (x) => { x.wave1Handoff.find((u) => u.unitId === 'P2M3:pha_quan:menh:24b').implementableAfterD1 = true; }, /IMPLEMENTABLE/],
    ['overlay seat decided as no match', (x) => { const j = x.wave1Handoff.find((u) => u.unitId === 'P2M3:pha_quan:menh:24b').leaves[0].j2SeatTable; j.overlayPendingQbr01A = []; j.noMatch.push('Thân'); }, /J2_REDERIVED|DECISIVE|READING_FLAGS/],
    ['consistent edit that decides the 閑 seat (the original HIGH regression)', (x) => {
        const u = x.wave1Handoff.find((y) => y.unitId === 'P2M3:pha_quan:menh:24b'), j = u.leaves[0].j2SeatTable;
        j.overlayPendingQbr01A = []; j.noMatch.push('Thân'); u.leaves[0].decisiveBranches = u.leaves[0].decisiveBranches.filter((b) => b.branch !== 'Thân').concat([{branch: 'Thân', t1: 'MATCH', j2: 'NO_MATCH'}]);
        u.overlayDependent = false; u.implementableAfterD1 = true; x.counts.wave1ImplementableAfterD1 += 1;
    }, /J2_REDERIVED/],
    ['count edited', (x) => { x.counts.wave1DecisiveUnits -= 1; }, /COUNT/],
    ['decisive branch dropped', (x) => { x.wave1Handoff.find((u) => u.unitId === 'M3:menh:cu_mon:02a').leaves[0].decisiveBranches = []; }, /DECISIVE/],
    ['blockers edited', (x) => { x.wave1Handoff[0].blockers = []; }, /BLOCKERS/],
    ['ambiguity used as reading', (x) => { x.w1cAmbiguities[0].usedAsReading = true; }, /AMBIGUITY_USED/]
]) test(`validator rejects: ${name}`, () => { const x = clone(d); mutate(x); assert.throws(() => validate(x), code); });
test('a word the host table grades at no seat has no referent: such units are not implementable after D-1 alone', () => {
    const cm = d.wave1Handoff.find((u) => u.unitId === 'M3:menh:cu_mon:22');
    assert.equal(cm.leaves[0].ownTableHasWord, false);
    assert.equal(cm.referentRulingRequired, true);
    assert.equal(cm.implementableAfterD1, false);
    const pq24 = d.wave1Handoff.find((u) => u.unitId === 'P2M3:pha_quan:menh:24b');
    assert.equal(pq24.overlayDependent, true);
    assert.equal(pq24.implementableAfterD1, false);
    assert.equal(d.wave1Handoff.find((u) => u.unitId === 'P2M3:pha_quan:menh:19').implementableAfterD1, true, 'no 閑 reading makes 得地;閑 a 廟 seat');
    assert.equal(d.counts.wave1ImplementableAfterD1, 6);
});
test('validator rejects an edited committed file', () => assert.throws(() => validate(d, {committed: committed.replace('"OWNER_DECISION_REQUIRED"', '"SOURCE_CONFIRMED"')}), /STALE_OR_EDITED_OUTPUT/));
