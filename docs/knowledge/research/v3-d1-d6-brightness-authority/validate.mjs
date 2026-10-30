// Validates the D-1/D-6 brightness authority packet: committed outputs are exactly regenerated from the pinned inputs,
// the re-reads agree with the frozen records, and no disposition promotes a disputed or runtime-derived value.
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {DIR, FAMILY, INPUTS, MATRIX, OUTPUT, build, render, serialize, sha, text} from './build.mjs';

const DISPOSITIONS = ['SOURCE_CONFIRMED', 'SOURCE_VARIANT', 'TRANSCRIPTION_ERROR_CONFIRMED', 'INSUFFICIENT_EVIDENCE', 'OWNER_DECISION_REQUIRED'];
// The frozen wave-2 claim this packet re-derives: T1 against the Qing chart (BRIGHTNESS_SOURCE_MATRIX.md §A).
const FROZEN_WQC_CONFLICTS = ['天機丑', '天機寅', '天機未', '太陽申', '太陰寅', '貪狼子', '貪狼午', '巨門巳', '天梁申', '天梁酉', '七殺卯', '七殺辰', '七殺酉', '七殺戌', '破軍寅', '破軍申'];

// The validator's own copy of the same-source rule, written separately from build.mjs so that a change to the builder
// cannot silently redefine what the committed handoff means.
const BRANCHES_HAN = [...'子丑寅卯辰巳午未申酉戌亥'];
const BRANCHES_VN = ['Tí', 'Sửu', 'Dần', 'Mão', 'Thìn', 'Tị', 'Ngọ', 'Mùi', 'Thân', 'Dậu', 'Tuất', 'Hợi'];
const WORD = {M: '廟', V: '旺', Đ: '得地', B: '平和', H: '陷'};
const FOLDED = {入廟: '廟', 庙: '廟', 旺地: '旺', 旺宮: '旺', 陷地: '陷', 陷宮: '陷', 和平: '平和'};
export function expectedJ2(label, letters) {
    if (typeof label !== 'string' || /[?]|無標/.test(label)) return 'UNKNOWN';
    const parts = label.replace(/\([^)]*\)/g, '').split(/[\/;]/).map((s) => s.trim()).filter((s) => s && s !== '閑').map((p) => FOLDED[p] ?? p);
    if (!parts.length) return 'UNKNOWN';
    const negated = letters.length >= 3;
    const words = new Set(Object.keys(WORD).filter((g) => letters.includes(g) !== negated).map((g) => WORD[g]));
    if (label.includes('閑') && (words.has('陷') || parts.some((p) => words.has(p)))) return 'OVERLAY';
    const inWords = parts.map((p) => words.has(p) !== negated);
    return inWords.every(Boolean) ? 'MATCH' : inWords.some(Boolean) ? 'CONTESTED' : 'NO_MATCH';
}
const SET_OF = {MATCH: 'match', NO_MATCH: 'noMatch', UNKNOWN: 'unknown', CONTESTED: 'contested', OVERLAY: 'overlayPendingQbr01A'};

export function validate(d, {committed, matrixMd, readText = text} = {}) {
    const fail = (code) => { throw Error(code); };
    if (committed !== undefined && committed !== serialize(d)) fail('STALE_OR_EDITED_OUTPUT');
    if (matrixMd !== undefined && matrixMd !== render(d)) fail('STALE_OR_EDITED_MATRIX');
    if (d.status?.decision !== 'PROPOSAL_NOT_ADOPTED' || d.status.runtimeChange !== 'NONE' || d.status.expertReview !== 'NONE') fail('STATUS_PROMOTED');
    for (const pin of d.inputs) if (INPUTS[pin.key] !== pin.path || sha(readText(pin.path)) !== pin.sha256) fail('INPUT_PIN ' + pin.key);
    if (d.inputs.length !== Object.keys(INPUTS).length) fail('INPUT_SET');
    if (d.findings.length) fail('UNEXPLAINED_FINDINGS');
    if (d.cells.length !== 168 || new Set(d.cells.map((c) => c.cellId)).size !== 168) fail('CELL_COUNT');
    const frozen = JSON.parse(readText(INPUTS.matrix));
    for (const c of d.cells) {
        if (!DISPOSITIONS.includes(c.disposition)) fail('DISPOSITION ' + c.cellId);
        // Source columns come from source records, never from the runtime table.
        if (c.witnesses.T1.label !== (frozen.stars[c.star].matrices.T1?.cells[c.branchHan] ?? null)) fail('T1_NOT_FROM_RECORD ' + c.cellId);
        for (const k of ['WQC', 'W1C']) if (c.witnesses[k].status !== 'READ' && c.witnesses[k].label !== null) fail('AMBIGUOUS_PROMOTED ' + c.cellId);
        const {hardConflictWith: h, samePolarityAs: s} = c.comparison;
        if (c.disposition === 'OWNER_DECISION_REQUIRED' && (h.length < 2 || s.length || new Set(h.map((k) => FAMILY[k])).size < 2)) fail('OWNER_WITHOUT_TRADITION_CONFLICT ' + c.cellId);
        if (c.disposition === 'SOURCE_CONFIRMED' && (h.length || !s.length || c.comparison.otherPolarityAs.length || c.confirmationScope !== 'T1_VALUE_AND_CROSS_TRADITION_POLARITY_ONLY')) fail('CONFIRMED_WITH_CONFLICT ' + c.cellId);
        if (c.disposition === 'TRANSCRIPTION_ERROR_CONFIRMED' && c.checks.wqcReparseEqualsFrozen !== false && c.checks.w1cReparseEqualsFrozen !== false) fail('TRANSCRIPTION_WITHOUT_REREAD ' + c.cellId);
        if (c.disposition === 'SOURCE_VARIANT' && h.length) fail('VARIANT_WITH_HARD_CONFLICT ' + c.cellId);
        if (!Object.values(c.checks).every((v) => v !== false)) fail('CHECK ' + c.cellId);
    }
    const wqc = d.cells.filter((c) => c.comparison.hardConflictWith.includes('WQC')).map((c) => c.star + c.branchHan);
    if (JSON.stringify(wqc) !== JSON.stringify(FROZEN_WQC_CONFLICTS)) fail('WQC_CONFLICTS_NOT_REPRODUCED');
    if (d.counts.runtimeEqualsT1 !== 168) fail('RUNTIME_T1');
    if (d.w1cAmbiguities.some((a) => a.usedAsReading !== false)) fail('AMBIGUITY_USED');
    if (d.supportingRows.length !== 8 || d.supportingRows.some((r) => r.disposition !== 'INSUFFICIENT_EVIDENCE')) fail('SUPPORTING_ROWS');
    // Every unit the frozen Wave 1 packets block on D-1 is in the handoff, and every leaf has both evaluations.
    const units = [...JSON.parse(readText(INPUTS.wave1a)).units, ...JSON.parse(readText(INPUTS.wave1b)).units];
    const blocked = units.filter((u) => (u.blockers || []).some((x) => /^D-1\b/.test(x))).map((u) => u.unitId).sort();
    const hasLeaf = (t) => JSON.stringify(t ?? null).includes('"op":"brightness"');
    const expected = units.filter((u) => blocked.includes(u.unitId) || hasLeaf(u.condition) || hasLeaf(u.exclusion)).map((u) => u.unitId).sort();
    const listed = d.wave1Handoff.map((u) => u.unitId);
    if (blocked.some((id) => !listed.includes(id))) fail('D1_UNIT_MISSING');
    if (JSON.stringify([...listed].sort()) !== JSON.stringify(expected)) fail('HANDOFF_UNIT_SET');
    for (const u of d.wave1Handoff) {
        const frozenUnit = units.find((x) => x.unitId === u.unitId);
        if (JSON.stringify(u.blockers) !== JSON.stringify(frozenUnit.blockers)) fail('BLOCKERS ' + u.unitId);
        for (const l of u.leaves) {
            // Re-derive every branch from the frozen W2 label and the runtime table.
            const zh = d.cells.find((c) => c.starId === l.star).star, rt = JSON.parse(readText(INPUTS.runtime))[frozen.stars[zh].vn];
            BRANCHES_HAN.forEach((b, i) => {
                const want = expectedJ2(frozen.stars[zh].matrices.W2?.cells[b] ?? null, l.grades);
                if (!l.j2SeatTable[SET_OF[want]].includes(BRANCHES_VN[i])) fail(`J2_REDERIVED ${u.unitId} ${BRANCHES_VN[i]} ${want}`);
                if (l.t1[l.grades.includes(rt[String(i + 1)]) ? 'match' : 'noMatch'].indexOf(BRANCHES_VN[i]) < 0) fail(`T1_REDERIVED ${u.unitId} ${BRANCHES_VN[i]}`);
            });
            const j = l.j2SeatTable, all = [...j.match, ...j.noMatch, ...j.unknown, ...j.contested, ...j.overlayPendingQbr01A];
            if (l.t1.match.length + l.t1.noMatch.length !== 12 || all.length !== 12 || new Set(all).size !== 12) fail('LEAF_EVALUATION ' + u.unitId);
            // Decisive branches are exactly where the T1 result and the J2 result differ.
            const j2Of = (b) => j.match.includes(b) ? 'MATCH' : j.noMatch.includes(b) ? 'NO_MATCH' : 'OTHER';
            const diff = all.filter((b) => (l.t1.match.includes(b) ? 'MATCH' : 'NO_MATCH') !== j2Of(b)).sort();
            if (JSON.stringify(diff) !== JSON.stringify(l.decisiveBranches.map((x) => x.branch).sort())) fail('DECISIVE ' + u.unitId);
            if (l.ownTableHasWord !== (j.match.length + j.contested.length > 0)) fail('REFERENT ' + u.unitId);
        }
        const referent = u.leaves.some((l) => !l.ownTableHasWord), overlay = u.leaves.some((l) => l.j2SeatTable.overlayPendingQbr01A.length > 0);
        if (u.referentRulingRequired !== referent || u.overlayDependent !== overlay) fail('READING_FLAGS ' + u.unitId);
        if (u.implementableAfterD1 !== (!u.otherBlockers.length && !u.otherNotComputable.length && !referent && !overlay)) fail('IMPLEMENTABLE ' + u.unitId);
        if (u.otherBlockers.some((x) => /^D-1\b/.test(x)) || u.otherBlockers.length !== (frozenUnit.blockers || []).filter((x) => !/^D-1\b/.test(x)).length) fail('OTHER_BLOCKERS ' + u.unitId);
    }
    // Counts are derived, never asserted: they must equal what the cells and the handoff say.
    const h = d.wave1Handoff, n = (f) => h.filter(f).length;
    const want = {wave1D1OrBrightnessUnits: h.length, wave1BrightnessLeafUnits: n((u) => u.leaves.length), wave1SeatLabelRowUnits: n((u) => !u.leaves.length),
        wave1DecisiveUnits: n((u) => u.decisive), wave1ImplementableAfterD1: n((u) => u.implementableAfterD1), wave1ReferentRulingRequired: n((u) => u.referentRulingRequired),
        runtimeEqualsT1: d.cells.filter((c) => c.checks.runtimeEqualsT1).length, hardT1vsWqc: wqc.length};
    for (const [k, v] of Object.entries(want)) if (d.counts[k] !== v) fail('COUNT ' + k);
    for (const disp of DISPOSITIONS) if (d.counts.dispositions[disp] !== d.cells.filter((c) => c.disposition === disp).length) fail('COUNT disposition ' + disp);
    for (const u of h) if (u.decisive !== u.leaves.some((l) => l.decisiveBranches.length > 0)) fail('DECISIVE_FLAG ' + u.unitId);
    return {cells: d.cells.length, dispositions: d.counts.dispositions, wqcConflicts: wqc.length, wave1Units: listed.length, d1Blocked: blocked.length};
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    const d = build();
    console.log(JSON.stringify(validate(d, {committed: text(DIR + '/' + OUTPUT), matrixMd: text(DIR + '/' + MATRIX)})));
}
