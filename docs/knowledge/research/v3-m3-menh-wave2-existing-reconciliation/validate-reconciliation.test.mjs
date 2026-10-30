// node --test: the committed packet passes; tampered copies fail (wrong data must fail).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join } from 'node:path';
import { load, validate, applyPatch, ROOT } from './validate-reconciliation.mjs';

const base = load();
const copy = () => { const d = structuredClone(base); return d; };
const fails = (d, re) => { const p = validate(d); assert.ok(p.some((x) => re.test(x)), `expected a problem matching ${re}, got: ${p.slice(0, 5).join(' | ') || 'none'}`); };
const cand = (d, id) => d.inventory.cells.flatMap((c) => c.candidates).find((c) => c.id === id);
const unit = (d, id) => d.gapUnits.units.find((u) => u.unitId === id);

test('committed packet passes', () => assert.deepEqual(validate(base), []));

test('independent plain-fs re-hash of the J2 lines used by the gap units', () => {
    const lines = readFileSync(join(ROOT, 'docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt'), 'utf8').replace(/\r\n/g, '\n').split('\n');
    for (const u of base.gapUnits.units) assert.equal(createHash('sha256').update(lines[u.locator.line - 1], 'utf8').digest('hex'), u.locator.lfLineSha256, u.unitId);
});

test('plan clause hash off by one character', () => { const d = copy(); d.inventory.cells[0].clauses[3].clauseSha256 = '0' + d.inventory.cells[0].clauses[3].clauseSha256.slice(1); fails(d, /clause text or hash/); });
test('candidate evidence hash changed', () => { const d = copy(); cand(d, 'CSI-v1-tu_vi-menh-05').evidence[0].lfSha256 = 'f'.repeat(64); fails(d, /not recorded with its hash/); });
test('SPECS pointer index shifted', () => { const d = copy(); const p = cand(d, 'CSI-v1-tu_vi-menh-05').pointers.specs; p.pointer = '/candidates/5'; fails(d, /pointer assert failed/); });
test('candidate removed from a cell', () => { const d = copy(); d.inventory.cells[1].candidates.pop(); fails(d, /candidate set differs from SPECS/); });
test('unknown candidate id added to a clause', () => { const d = copy(); d.inventory.cells[2].clauses[5].candidates.push('CSI-v9-thien_phu-menh-99'); fails(d, /unknown candidate id/); });
test('plan row left unmapped', () => { const d = copy(); d.inventory.cells[0].clauses.splice(4, 1); fails(d, /plan rows not mapped exactly once/); });
test('disposition flipped from BLOCKED to MIGRATE_AS_IS', () => { const d = copy(); cand(d, 'CSI-v2-thien_dong-menh-19').disposition = 'MIGRATE_AS_IS'; fails(d, /BLOCKED must equal/); });
test('fix test op pins a different value', () => { const d = copy(); const f = d.inventory.fixes.find((x) => x.id === 'F2'); f.specsPatch[0].value = { op: 'star_present', target: 'menh', starId: 'tu_vi' }; fails(d, /F2: specsPatch: patch test failed/); });
test('fix tree with a 9-child logical node', () => {
    const d = copy(); const f = d.inventory.fixes.find((x) => x.id === 'F1');
    const rep = f.specsPatch.find((o) => o.op === 'replace' && o.path.endsWith('/condition'));
    rep.value.items[1].items[1].items[0].items.push({ op: 'star_present', target: 'menh', starId: 'van_khuc' });
    fails(d, /has 9 children/);
});
test('gap unit clause changed by one character', () => { const d = copy(); const u = unit(d, 'M3W2:menh:tu_vi:18a'); u.clause = u.clause.replace('良', '好'); fails(d, /not a literal substring/); });
test('gap unit node origin removed', () => { const d = copy(); unit(d, 'M3W2:menh:tu_vi:17a').nodes.pop(); fails(d, /origin entries/); });
test('unknown convention id', () => { const d = copy(); unit(d, 'M3W2:menh:thien_phu:16b').alternatives[0].convention = 'M3W2D-NOPE'; fails(d, /unknown convention/); });
test('a NEGATIVE witness removed', () => { const d = copy(); const u = unit(d, 'M3W2:menh:tu_vi:21'); u.witnesses = u.witnesses.filter((w) => w.id !== 'negative_sex'); fails(d, /needs >=1 POSITIVE and >=2 NEGATIVE/); });
test('BOUNDARY_UNCERTAIN witness', () => { const d = copy(); unit(d, 'M3W2:menh:tu_vi:18a').witnesses[0].calendarCertainty = 'BOUNDARY_UNCERTAIN'; fails(d, /COMPUTED certainty/); });
test('second unit on 16b\'s locator without a split', () => { const d = copy(); const u = structuredClone(unit(d, 'M3W2:menh:thien_phu:16b')); u.unitId = 'M3W2:menh:thien_phu:16c'; delete u.splitFrom; d.gapUnits.units.push(u); fails(d, /duplicate gap unit locator/); });
test('LIVE_PEER external condition edited', () => { const d = copy(); const r = d.gapUnits.relations.find((x) => x.peerEffect === 'LIVE_PEER'); r.external.condition = { op: 'star_present', target: 'menh', starId: 'tu_vi' }; fails(d, /external condition differs/); });
test('gap-units.json changed without regenerating the verification', () => { const d = copy(); d.gapText += ' '; fails(d, /not bound to the current gap-units.json/); });
test('7-character CJK run in README', () => { const d = copy(); d.markdown['README.md'] += '\n紫微守命最為良\n'; fails(d, /CJK run longer than six/); });
test('applyPatch refuses a missing remove target', () => assert.throws(() => applyPatch({ a: 1 }, [{ op: 'remove', path: '/b' }]), /remove target missing/));
