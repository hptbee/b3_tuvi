// applyV3Revisions returns superseded digests per record (supersededByRecord) next to the legacy flat set.
// All inputs are SYNTHETIC and in memory: the committed V3 packet is only read, nothing is written to the repository.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {V3_LIBRARY,readV3Inputs} from '../scripts/buildV3Release.mjs';
import {V3_LIBRARY_ID,EDITORIAL_FIELDS,digestOf} from '../src/knowledge/v3Release/v3Content.js';
import {applyV3Revisions} from '../src/knowledge/v3Release/v3Revisions.js';
import {fixtureReview} from './fixtures/aiReleaseFixtures.mjs';

const root=fileURLToPath(new URL('../../',import.meta.url));
const real=readV3Inputs(V3_LIBRARY,root),packet=JSON.parse(real.packet);
const records=packet.records;
const clone=x=>structuredClone(x);

/** One synthetic revision of `record`: the base digest is its current digest, motivated by a synthetic rejection. */
function revisionOf(record,n=1,reports){
 const rejected=fixtureReview(V3_LIBRARY_ID,record.starId,record.contentDigest,{decision:'rejected'});reports[rejected.path]=rejected.text;
 const editorial=clone(record.editorialDefinition.editorial);editorial.cautionVi+=' Lời luận cần được đọc cùng nguồn.';
 return {starId:record.starId,baseDigest:record.contentDigest,revision:n,motivatedBy:rejected.path,editorial,
  sentenceMap:EDITORIAL_FIELDS.map(field=>({field,sha256:digestOf(editorial[field]),sourceIds:[]})),rationale:'SYNTHETIC FIXTURE: changed wording after a rejection.'};
}
const fileOf=revisions=>JSON.stringify({schema:'b3.v3-editorial-revisions/1',libraryId:V3_LIBRARY_ID,policy:'b3-release-policy/3',revisions});
const verify=()=>true;
const apply=(targets)=>{
 const reports={},revisions=targets.map(r=>revisionOf(r,1,reports));
 return {applied:applyV3Revisions(packet,[fileOf(revisions)],reports,verify),revisions};
};
const flat=map=>[...map.values()].flatMap(set=>[...set]).sort();

test('the committed packet has several records to separate',()=>{
 assert.ok(records.length>=3);assert.equal(real.revisionProblem,null);
 // Committed revisions supersede digests of exactly thirty-four records (Thien Co / Tu Tuc 7 via REVISIONS-24, Thien Phu / Quan Loc 1 and Tu Vi / Tu Tuc 1 via REVISIONS-23, Pha Quan / Tu Tuc 1 and 2 and Tham Lang / Phu The 1 and 2 via REVISIONS-22, Vu Khuc / Dien Trach 3 and Liem Trinh / Huynh De 3 via REVISIONS-21, Tu Vi / Tai Bach 2 via REVISIONS-10, Thien Co 03a via REVISIONS-12, two Pha Quan, Pha Quan 02 and 03, Cu Mon 08d and Thien Tuong 02 via REVISIONS-11, Vu Khuc 03a, Cu Mon 06, Thien Tuong 04c, Tham Lang/Phuc Duc 2 and Thien Tuong/Quan Loc 5 via REVISIONS-6, Thien Dong 04a and That Sat/Thien Di 5 via REVISIONS-7, Thien Luong 02 via REVISIONS-8, Thien Phu/Tai Bach 1 via REVISIONS-9, That Sat/No Boc 1 via REVISIONS-13, Thien Phu/Tat Ach 1 via REVISIONS-14, Thien Dong/Dien Trach 1, Thien Tuong/Huynh De 1, Thai Duong/Phuc Duc 1 and Thien Phu/Phuc Duc 1 via REVISIONS-16, Thien Tuong/Huynh De 1 again (its REVISIONS-16 digest) via REVISIONS-17, and Thien Tuong/Huynh De 1 a third time (its REVISIONS-17 digest) and Thien Tuong/Tu Tuc 1 via REVISIONS-18, and Thien Dong/Phu The 1 at its same-ID source successor digest (a30ebd31, never the replaced base 145e7882) via REVISIONS-20; the other three REVISIONS-14 entries are correction-motivated and never offered as superseded), each under its own record.
 assert.deepEqual([...real.supersededByRecord].map(([id,set])=>[id,set.size]).sort(),
 [['v3u-TTM6bWVuaDp0aGllbl90dW9uZzowMg',1],['v3u-TTM6bWVuaDp0aGllbl90dW9uZzowNGM',2],['v3u-TTM6bWVuaDp0aGllbl9jbzowM2E',1],['v3u-TTM6bWVuaDp0aGllbl9kb25nOjA0YQ',1],['v3u-TTM6bWVuaDp0aGllbl9sdW9uZzowMg',1],['v3u-TTM6bWVuaDpjdV9tb246MDY',1],['v3u-TTM6bWVuaDpjdV9tb246MDhk',1],['v3u-UDI6bGllbV90cmluaDpodXluaF9kZToz',1],['v3u-UDI6cGhhX3F1YW46dHVfdHVjOjE',1],['v3u-UDI6cGhhX3F1YW46dHVfdHVjOjI',1],['v3u-UDI6dGhhaV9kdW9uZzpwaHVjX2R1Yzox',1],['v3u-UDI6dGhhbV9sYW5nOnBodV90aGU6MQ',1],['v3u-UDI6dGhhbV9sYW5nOnBodV90aGU6Mg',1],['v3u-UDI6dGhhbV9sYW5nOnBodWNfZHVjOjI',1],['v3u-UDI6dGhhdF9zYXQ6bm9fYm9jOjE',1],['v3u-UDI6dGhhdF9zYXQ6dGhpZW5fZGk6NQ',1],['v3u-UDI6dGhpZW5fY286dHVfdHVjOjc',1],['v3u-UDI6dGhpZW5fZG9uZzpkaWVuX3RyYWNoOjE',1],['v3u-UDI6dGhpZW5fZG9uZzpwaHVfdGhlOjE',1],['v3u-UDI6dGhpZW5fcGh1OnBodWNfZHVjOjE',1],['v3u-UDI6dGhpZW5fcGh1OnF1YW5fbG9jOjE',1],['v3u-UDI6dGhpZW5fcGh1OnRhaV9iYWNoOjE',1],['v3u-UDI6dGhpZW5fcGh1OnRhdF9hY2g6MQ',1],['v3u-UDI6dGhpZW5fdHVvbmc6aHV5bmhfZGU6MQ',3],['v3u-UDI6dGhpZW5fdHVvbmc6cXVhbl9sb2M6NQ',1],['v3u-UDI6dGhpZW5fdHVvbmc6dHVfdHVjOjE',1],['v3u-UDI6dHVfdmk6dGFpX2JhY2g6Mg',1],['v3u-UDI6dHVfdmk6dHVfdHVjOjE',1],['v3u-UDI6dnVfa2h1YzpkaWVuX3RyYWNoOjM',1],['v3u-UDJNMzp2dV9raHVjOm1lbmg6MDNh',2],['v3u-UDJNMzpwaGFfcXVhbjptZW5oOjAy',1],['v3u-UDJNMzpwaGFfcXVhbjptZW5oOjAz',1],['v3u-UDJNMzpwaGFfcXVhbjptZW5oOjEwYQ',1],['v3u-UDJNMzpwaGFfcXVhbjptZW5oOjEy',2]]);
 for(const [id,set] of real.supersededByRecord)assert.ok(!set.has(records.find(r=>r.starId===id).contentDigest),'the current digest is never superseded');
});

test('a revision of the first record puts its digest only under that record',()=>{
 const {applied}=apply([records[0]]);
 assert.deepEqual([...applied.supersededByRecord.keys()],[records[0].starId]);
 assert.deepEqual([...applied.supersededByRecord.get(records[0].starId)],[records[0].contentDigest]);
 for(const r of records.slice(1))assert.equal(applied.supersededByRecord.has(r.starId),false);
 assert.deepEqual([...applied.superseded],[records[0].contentDigest],'the flat set is unchanged');
});

test('a revision of a non-first record puts its digest only under that record',()=>{
 const target=records[1],{applied}=apply([target]);
 assert.deepEqual([...applied.supersededByRecord.keys()],[target.starId]);
 assert.deepEqual([...applied.supersededByRecord.get(target.starId)],[target.contentDigest]);
 assert.equal(applied.supersededByRecord.has(records[0].starId),false);
 assert.equal(applied.supersededByRecord.get(target.starId).has(records[0].contentDigest),false);
 assert.deepEqual([...applied.superseded],[target.contentDigest]);
});

test('two concurrent revisions of different records stay separate',()=>{
 const a=records[0],b=records[2],{applied}=apply([a,b]);
 assert.deepEqual([...applied.supersededByRecord.keys()].sort(),[a.starId,b.starId].sort());
 assert.deepEqual([...applied.supersededByRecord.get(a.starId)],[a.contentDigest]);
 assert.deepEqual([...applied.supersededByRecord.get(b.starId)],[b.contentDigest]);
 assert.equal(applied.supersededByRecord.get(a.starId).has(b.contentDigest),false);
 assert.equal(applied.supersededByRecord.get(b.starId).has(a.contentDigest),false);
 assert.deepEqual([...applied.superseded].sort(),flat(applied.supersededByRecord),'the flat set is the union of the per-record sets');
});

test('a chain on one record collects each superseded digest under that record only',()=>{
 const reports={},first=revisionOf(records[1],1,reports),afterFirst=applyV3Revisions(packet,[fileOf([first])],reports,verify).packet.records[1];
 const second=revisionOf(afterFirst,2,reports);
 const applied=applyV3Revisions(packet,[fileOf([first]),fileOf([second])],reports,verify);
 assert.deepEqual([...applied.supersededByRecord.get(records[1].starId)].sort(),[records[1].contentDigest,afterFirst.contentDigest].sort());
 assert.equal(applied.supersededByRecord.size,1);
});

test('no revision leaves the map empty, and a refused chain is not partially reported',()=>{
 assert.equal(applyV3Revisions(packet,[],{},verify).supersededByRecord.size,0);
 const reports={},revision=revisionOf(records[0],1,reports);
 assert.throws(()=>applyV3Revisions(packet,[fileOf([revision])],reports,()=>false),/V3_REVISION_UNREGISTERED_REPORT/);
});

test('the build inputs carry supersededByRecord through (empty without revisions)',()=>{
 assert.ok(real.supersededByRecord instanceof Map);
 const bad=readV3Inputs(V3_LIBRARY,root,{revisions:{'x/not-a-revision.json':'{}'}});
 assert.ok(bad.revisionProblem);assert.ok(bad.supersededByRecord instanceof Map);assert.equal(bad.supersededByRecord.size,0);
});
