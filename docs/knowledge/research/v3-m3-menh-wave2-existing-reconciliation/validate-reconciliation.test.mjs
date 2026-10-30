// node --test: the committed packet passes; tampered copies fail (wrong data must fail).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join } from 'node:path';
import { execFileSync } from 'node:child_process';
import { load, validate, applyPatch, ROOT, PACKET } from './validate-reconciliation.mjs';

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

// ---- builder (authored / derived split)
const acand = (d, id) => d.authored.cells.flatMap((c) => c.candidates).find((c) => c.id === id);
test('build-inventory --check reproduces the committed file byte for byte', () => {
    const out = execFileSync(process.execPath, [join(PACKET, 'build-inventory.mjs'), '--check'], { encoding: 'utf8' });
    assert.match(out, /PASS/);
});
test('derived inventory field edited without the authored file', () => { const d = copy(); d.inventory.totals.clauses += 1; fails(d, /not reproduced by build-inventory/); });
test('authored coverage edited without regenerating the inventory', () => { const d = copy(); d.authored.cells[0].clauses[0].coverage = 'ENCODED'; fails(d, /not reproduced by build-inventory/); });
test('authored clause carries a derived hash', () => { const d = copy(); d.authored.cells[0].clauses[0].clauseSha256 = 'a'.repeat(64); fails(d, /carries derived field clauseSha256/); });
test('authored candidate carries derived pointers', () => { const d = copy(); acand(d, 'CSI-v1-tu_vi-menh-05').pointers = {}; fails(d, /carries derived field pointers/); });
test('authored test op pins a value itself', () => { const d = copy(); d.authored.fixes[1].specsPatch[0].value = {}; fails(d, /test op must not carry a value/); });
test('authored file gains a derived top-level section', () => { const d = copy(); d.authored.totals = {}; fails(d, /derived top-level section/); });
test('builder refuses an unknown candidate on a plan row', () => { const d = copy(); d.authored.cells[2].clauses[5].candidates.push('CSI-v9-thien_phu-menh-99'); fails(d, /build-inventory.mjs failed/); });
test('builder refuses a clause id that is not a plan row', () => { const d = copy(); d.authored.cells[0].clauses[0].clauseId = 'M3B1-tu_vi-99'; fails(d, /build-inventory.mjs failed/); });
test('builder refuses node-origin rules that do not match the patched tree', () => {
    const d = copy(); const op = d.authored.fixes.find((f) => f.id === 'F4').nodeOriginsPatch.find((o) => o.nodesFromCondition); op.nodesFromCondition.pop(); fails(d, /build-inventory.mjs failed.*node-origin rules/);
});
test('builder refuses a fix attached to the wrong candidate', () => { const d = copy(); acand(d, 'CSI-v1-tu_vi-menh-05').fix = 'F2'; fails(d, /build-inventory.mjs failed.*belongs to/); });
test('builder refuses a patch whose pinned record id is unknown', () => { const d = copy(); d.authored.fixes[3].registerPatch[0].path = '/rows/@CSI-v9-none/anchors'; fails(d, /build-inventory.mjs failed/); });
test('builder refuses a star-identity theme that does not exist', () => { const d = copy(); d.authored.cells[0].clauses[0].starIdentity[3].field = 'themes.no_such_theme'; fails(d, /build-inventory.mjs failed/); });
test('builder refuses a gap unit that gap-units.json does not have', () => { const d = copy(); d.authored.cells[0].clauses.find((c) => c.gapUnits.length).gapUnits[0] = 'M3W2:menh:tu_vi:99'; fails(d, /build-inventory.mjs failed/); });

// ---- review round (M1-M4)
const dropFix = (d, fid) => {
    d.inventory.fixes = d.inventory.fixes.filter((f) => f.id !== fid);
    for (const c of d.inventory.cells) for (const k of c.candidates) if (k.fix === fid) k.fix = null;
};
test('F5 removed: the 男命 verse candidate -17 has no male gate (DSP-58 Rule C)', () => { const d = copy(); dropFix(d, 'F5'); fails(d, /CSI-v1-tu_vi-menh-17: primary J2:137 is in a VERSE_MALE block/); });
test('F5 patched tree without the sex gate', () => {
    const d = copy(); const f = d.inventory.fixes.find((x) => x.id === 'F5');
    const rep = f.specsPatch.find((o) => o.op === 'replace' && o.path.endsWith('/condition')); rep.value = { ...rep.value, items: rep.value.items.slice(1) };
    fails(d, /no top-level native_sex male gate/);
});
test('F1 without its D-8 gate', () => { const d = copy(); d.inventory.fixes.find((x) => x.id === 'F1').requiresDecision = []; fails(d, /F1: introduces unruled convention\(s\) .*M3W2D-SANHE-OWN.* without requiresDecision/); });
test('F1 decision gate not mirrored on the candidate', () => { const d = copy(); cand(d, 'CSI-v1-tu_vi-menh-13').requiresDecision = []; fails(d, /F1: requiresDecision not mirrored/); });
test('F4 decision gate not mirrored on the candidate', () => { const d = copy(); cand(d, 'CSI-v2-tu_vi-menh-01').requiresDecision = []; fails(d, /F4: requiresDecision not mirrored/); });
test('authored comparison removed from a record', () => { const d = copy(); delete acand(d, 'CSI-v2-thien_dong-menh-24').comparison; fails(d, /build-inventory.mjs failed.*comparison/); });
test('gap unit 21: the positive is the 命身同宮 chart and the co-host node is a hosting convention', () => {
    const u = unit(base, 'M3W2:menh:tu_vi:21'); const p = u.witnesses.find((w) => w.role === 'POSITIVE');
    assert.equal(p.observed.thanPalace, 'menh');
    assert.deepEqual(u.nodes.find((n) => n.path === '$.items[1]').conventions, ['M3W2D-SHEN-HOST']);
});
