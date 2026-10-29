import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { validate, validatePlan, placements, MAJOR_STARS, BRANCH_VI } from './validate-menh-batch.mjs';

// Independent reads: plain fs + JSON.parse, no validator helpers.
const root = new URL('../../../../', import.meta.url);
const text = (p) => readFileSync(new URL(p, root), 'utf8').replace(/\r\n/g, '\n');
const raw = (p) => JSON.parse(text(p));
const sha = (t) => createHash('sha256').update(t, 'utf8').digest('hex');
const plan = JSON.parse(readFileSync(new URL('./menh-batch.authored.json', import.meta.url), 'utf8'));
const clone = () => JSON.parse(JSON.stringify(plan));
const J2 = 'docs/knowledge/research/juan2-palace/foundational-single-star-packet/derived-juan2.txt';

test('committed plan validates: identity, every pointer, clause recomputation, scores and order', () => {
    const { problems, pointerCount } = validate();
    assert.deepEqual(problems, []);
    assert.ok(pointerCount > 300);
});

test('cell set is exactly the 14 major stars x menh of the frozen ledger', () => {
    const ledger = raw('docs/knowledge/research/v3-p2-cell-coverage-ledger/cell-ledger.generated.json');
    const want = ledger.cells.filter((c) => c.palaceId === 'menh').map((c) => c.cellId);
    assert.equal(want.length, 14);
    assert.deepEqual(plan.cells.map((c) => c.cellId), want);
    assert.equal(new Set(plan.cells.map((c) => c.starId)).size, 14);
    assert.deepEqual([...plan.priorityOrder].sort(), [...want].sort());
});

test('every record span and clause hash resolves in the pinned J2 by plain recomputation', () => {
    const L = text(J2).split('\n');
    let spans = 0, clauses = 0;
    for (const c of plan.cells) {
        for (const r of c.located.records) for (const s of [...r.sourceSpans, ...r.governingContext]) {
            assert.equal(sha(text(s.path).split('\n').slice(s.startLine - 1, s.endLine).join('\n')), s.sha256, `${c.cellId} ${s.startLine}`);
            spans++;
        }
        for (const r of c.clauses) {
            const line = L[r.line - 1];
            assert.equal(sha(line), r.lineSha256);
            const t = r.segments.map(([a, b]) => line.slice(a, b)).join('，');
            assert.equal(sha(t), r.clauseSha256, r.clauseId);
            assert.ok(t.startsWith(r.anchor) && r.anchor.length <= 6, r.clauseId);
            clauses++;
        }
    }
    assert.ok(spans >= 30 && clauses > 250);
});

test('placement formulas reproduce the committed Reference Chart 001 main-star palaces', () => {
    const chart = raw('docs/knowledge/research/v3-p2-ref001-star-specs/star-specs.json').chart.palaces;
    const z = BRANCH_VI.indexOf(Object.values(chart).find((p) => p.main.includes('tu_vi')).branch);
    const p = placements(z);
    for (const s of MAJOR_STARS) {
        const where = Object.values(chart).find((x) => x.main.includes(s));
        assert.equal(BRANCH_VI[p[s]], where.branch, s);
    }
});

test('mutations are rejected', () => {
    const cases = {
        'tampered assertion': (d) => { d.cells[0].ledger.cell.assert.cellId = 'menh:other'; },
        'tampered span hash': (d) => { d.cells[3].located.records[0].sourceSpans[0].sha256 = '0'.repeat(64); },
        'dropped cell': (d) => { d.cells.pop(); d.priorityOrder = d.priorityOrder.filter((id) => d.cells.some((c) => c.cellId === id)); },
        'extra non-menh cell': (d) => { d.cells.push({ ...d.cells[0], cellId: 'tai_bach:tu_vi', palaceId: 'tai_bach' }); },
        'altered clause flag': (d) => { d.cells[5].clauses[2].flags = []; },
        'altered encodability': (d) => { d.cells[8].clauses[9].encodability = 'DETERMINATE'; },
        'inflated score': (d) => { d.cells[2].sourceQuality.witnessBreadth = 3; },
        'reordered priority': (d) => { d.priorityOrder.reverse(); },
        'dropped dispute': (d) => { d.cells[0].disputes.specsDisputes.pop(); },
        'missing existing unit': (d) => { d.cells[1].existing.starSpecsUnits.pop(); },
        'extra first clause': (d) => { d.cells[13].authoringPlan.firstClauses.push(d.cells[13].clauses[0].clauseId); },
        'wrong wave': (d) => { d.cells.find((c) => c.authoringPlan.wave === 1).authoringPlan.wave = 2; },
        'release authority': (d) => { d.releaseAuthority = 'RELEASE'; },
        'finding pointer': (d) => { d.ledgerReview.findings[1].evidence[0].assert.disposition = 'RESOLVED'; },
    };
    for (const [name, mutate] of Object.entries(cases)) {
        const d = clone(); mutate(d);
        assert.ok(validatePlan(d).problems.length > 0, `mutation not rejected: ${name}`);
    }
});
