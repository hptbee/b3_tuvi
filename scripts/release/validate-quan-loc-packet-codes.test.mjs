// node --test scripts/release/validate-quan-loc-packet-codes.test.mjs
// Specific-code tamper tests for the frozen Quan Lộc units packet. The packet's own test file is pinned in the frozen research
// manifest and only asserts `length > 0` for two cases; this file asserts the exact codes without touching a pinned file.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {fileURLToPath} from 'node:url';
import {validate} from '../../docs/knowledge/research/v3-p2-quan-loc-units/validate-quan-loc.mjs';
import {compileP2Placement} from '../../backend/src/knowledge/semantics/interpretationV3/p2Encoding.js';
import {loadQuanLocSources} from '../../backend/src/knowledge/semantics/interpretationV3/p2QuanLoc.js';
import {run} from './prepare-p2-palace-cohort.mjs';

const ROOT=fileURLToPath(new URL('../../',import.meta.url));
const packet=()=>JSON.parse(fs.readFileSync(ROOT+'docs/knowledge/research/v3-p2-quan-loc-units/quan-loc-units.json','utf8').replaceAll('\r\n','\n'));
const codes=fn=>{const p=packet();fn(p);return validate({packet:p}).map(e=>e.code);};

test('a duplicated source identity is reported as DUPLICATE_SOURCE_IDENTITY', () => {
    const c=codes(p=>{p.units[1]={...p.units[1],clause:p.units[0].clause};});
    assert.ok(c.includes('DUPLICATE_SOURCE_IDENTITY'),c.join());
});
test('the withheld Thiên Cơ clause cannot be smuggled in: CLAUSE_IS_NOT_AUTHORED_RECORD', () => {
    const c=codes(p=>{Object.assign(p.units[0],{clause:'天梁同文武之材',cohostStarId:'thien_luong',locator:{...p.units[0].locator,line:739}});});
    assert.ok(c.includes('CLAUSE_IS_NOT_AUTHORED_RECORD'),c.join());
});
test('a foreign-palace anchor is rejected by the registry pin first; QUAN_LOC_INVALID_ANCHOR is defence in depth', () => {
    // checkedContext() verifies the unit digest against the registration pin before it checks the anchor, so any mutated unit
    // (including a changed palace) fails P2_REGISTRY_MISMATCH and QUAN_LOC_INVALID_ANCHOR cannot be reached by mutation: it
    // only guards a registration whose pinned digest was itself changed to cover a non-Quan-Lộc unit.
    const s=loadQuanLocSources(ROOT),raw=s.packets[0].units[0];
    const r=compileP2Placement({...s.context,raw:{...raw,palace:'menh'}});
    assert.equal(r.valid,false);
    assert.equal(r.errors[0].code,'P2_REGISTRY_MISMATCH');
});
test('verification is limited to the two named cohorts: VERIFICATION_SCOPE for a real cohort, UNKNOWN_COHORT for an unknown one', () => {
    assert.throws(()=>run(['--check-verification','--cohort=p2-palaces-cohort-1']),/^Error: P2_COHORT_VERIFICATION_SCOPE$/);
    assert.throws(()=>run(['--write-verification','--cohort=p2-palaces-cohort-1']),/^Error: P2_COHORT_VERIFICATION_SCOPE$/);
    assert.throws(()=>run(['--check-verification','--cohort=nope']),/^Error: P2_COHORT_UNKNOWN_COHORT$/);
});
