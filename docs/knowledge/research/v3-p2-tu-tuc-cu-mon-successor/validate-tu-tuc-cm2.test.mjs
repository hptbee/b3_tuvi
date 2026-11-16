// node:test for the Tử Tức Cự Môn successor packet (P2:cu_mon:tu_tuc:2): validator pass, decision gate, the 吉星 three-way rule in the
// exclusion, verified line labels, intrinsic Kleene outcomes, the defect demonstration against the released :1 tree, the in-memory
// cohort shape check, and tamper rejection.
import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { build } from './build-units.mjs';
import { UNITS, FILE, JI, LINE_CHECKS } from './units.src.mjs';
import { validate, defectDemo } from './validate-tu-tuc-cm2.mjs';
const here = p => fileURLToPath(new URL(p, import.meta.url));
const unit = () => build()[FILE].units[0];

test('the validator passes on the committed files', () => {
    assert.deepEqual(validate(), []);
    assert.match(execFileSync(process.execPath, [here('validate-tu-tuc-cm2.mjs')], { encoding: 'utf8' }), /OK/);
});
test('decision gate: READY_PENDING_DECISION on the four MDC-P2SETS/1 keys', () => {
    const u = unit();
    assert.equal(u.encodeStatus, 'READY_PENDING_DECISION');
    assert.deepEqual(u.blockers, ['MDC-P2SETS/1#P2-J2-604', 'MDC-P2SETS/1#P2-JI', 'MDC-P2SETS/1#P2-KIAN', 'MDC-P2SETS/1#P2-KONG']);
});
test('吉星 three-way rule: core members EXCLUDE, Lộc Tồn UNRESOLVED, host and co-host never count', () => {
    const x = unit().exclusion;
    assert.deepEqual(x.items[2].items.map(n => n.starId), JI);
    assert.equal(x.items[3].items[0].items[0].starId, 'loc_ton');
    assert.equal(x.items[3].items[0].items[1].op, 'unresolved');
    assert.ok(!JSON.stringify(x).includes('"thien_co"') && !JSON.stringify(x).includes('"cu_mon"'));
});
test('verified line labels: 左輔 J2:623, 祿存 J2:627 (no off-by-two)', () => {
    assert.ok(LINE_CHECKS[623].startsWith('左輔') && LINE_CHECKS[627].startsWith('祿存'));
    assert.deepEqual(unit().exclusionArms.map(a => a.lines.map(l => l.line)), [[607, 617, 628, 629, 630], [601, 617], [617, 623, 624, 625, 626], [627]]);
});
test('witness expectations cover every outcome class', () => {
    const w = Object.fromEntries(unit().witnesses.map(x => [x.role, x.expected]));
    assert.deepEqual(w, { positive: 'APPLIES', tail_excluded: 'EXCLUDED', kong_kiep_excluded: 'EXCLUDED', opposite_only: 'UNRESOLVED', ji_core_two_children: 'EXCLUDED', ji_core_without_ta_phu: 'EXCLUDED', ji_wider_loc_ton: 'UNRESOLVED', wrong_host: 'DOES_NOT_APPLY', other_seat: 'DOES_NOT_APPLY' });
});
test('defect demonstration: the released :1 tree APPLIES with a core 吉星, :2 EXCLUDES', async () => {
    const d = await defectDemo();
    assert.equal(d.v1, 'APPLIES'); assert.equal(d.cm2, 'EXCLUDED'); assert.ok(d.jiStars.length > 0);
});
test('in-memory cohort shape: compile, derivePreparedPalaceCohort and loadPublishedP2Palaces pass', () => {
    const out = execFileSync(process.execPath, [here('tools/dry-run.mjs'), '--json'], { encoding: 'utf8' });
    const r = JSON.parse(out);
    assert.equal(r.failed, 0);
    assert.equal(r.prepare.length, 1);
    assert.deepEqual(r.prepare[0].anchors, { hostStarId: 'cu_mon', functionPalaceId: 'tu_tuc', cohostStarIds: ['thien_co'], cohostMode: 'ALL_OF' });
    assert.ok(r.load.publishedIncludesCm2);
});
test('tamper: dropping the 吉星 arm is rejected', () => {
    const u = UNITS[0], saved = u.exclusion;
    try {
        u.exclusion = { ...saved, items: saved.items.filter((_, i) => i !== 2) };
        assert.ok(validate().some(p => /exclusion layout|stale/.test(p)));
    } finally { u.exclusion = saved; }
});
