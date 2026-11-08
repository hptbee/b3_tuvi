import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const f=JSON.parse(readFileSync(new URL('./witnesses/fixtures.json',import.meta.url),'utf8'));
const by=id=>f.fixtures.find(x=>x.id==='h5-'+id);
test('L601 fires on a computable adverse star and stays UNRESOLVED otherwise',()=>{
 assert.equal(by('tu_tuc-thien_phu-solo-six-present').evaluation.T_B,'CONDITION_FIRES');
 assert.match(by('tu_tuc-thien_phu-solo-six-absent-ky-absent').evaluation.T_B,/^UNRESOLVED/);
 assert.match(by('tu_tuc-any-host-six-absent-ky-present').evaluation.T_D,/D-3/);
});
test('L818 option B binds only when Sun/Moon sit in Phụ Mẫu; option A always UNRESOLVED',()=>{
 assert.equal(by('phu_mau-tu_vi-solo-sun-moon-outside').evaluation.P_B,'NOT_APPLICABLE');
 assert.match(by('phu_mau-thai_am+thien_dong-moon-in-palace').evaluation.P_B,/^UNRESOLVED/);
 for(const x of f.fixtures.filter(x=>x.palace==='phu_mau'))assert.match(x.evaluation.P_A,/^UNRESOLVED/);
});
test('all witnesses reachable on the frozen grid',()=>assert(f.fixtures.every(x=>!x.unreachableInFrozenGrid)));
