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
 // Committed revisions REVISIONS-1..60 supersede digests of 149 records, each under its own record.
 assert.deepEqual([...real.supersededByRecord].map(([id,set])=>[id,set.size]).sort(),
 [["v3u-TTM6bWVuaDp0aGFpX2R1b25nOjA2YQ",2],["v3u-TTM6bWVuaDp0aGllbl90dW9uZzowMg",1],["v3u-TTM6bWVuaDp0aGllbl90dW9uZzowNGM",2],["v3u-TTM6bWVuaDp0aGllbl9jbzowM2E",1],["v3u-TTM6bWVuaDp0aGllbl9kb25nOjA0YQ",1],["v3u-TTM6bWVuaDp0aGllbl9sdW9uZzowMg",1],["v3u-TTM6bWVuaDpjdV9tb246MDY",1],["v3u-TTM6bWVuaDpjdV9tb246MDhk",1],["v3u-UDI6Y3VfbW9uOnBodV9tYXU6MQ",1],["v3u-UDI6Y3VfbW9uOnF1YW5fbG9jOjE",1],["v3u-UDI6ZGFfbGE6ZGllbl90cmFjaDox",1],["v3u-UDI6ZGFfbGE6bWVuaDox",1],["v3u-UDI6ZGFfbGE6bm9fYm9jOjE",1],["v3u-UDI6ZGFfbGE6cGh1Y19kdWM6MQ",2],["v3u-UDI6ZGFfbGE6cGh1Y19kdWM6NA",2],["v3u-UDI6ZGFfbGE6dGF0X2FjaDox",1],["v3u-UDI6ZGFfbGE6dGFpX2JhY2g6MQ",2],["v3u-UDI6ZGFfbGE6dGhpZW5fZGk6MQ",1],["v3u-UDI6ZGFfbGE6dHVfdHVjOjE",1],["v3u-UDI6ZGlhX2tob25nOm1lbmg6MQ",1],["v3u-UDI6a2luaF9kdW9uZzp0YWlfYmFjaDox",1],["v3u-UDI6a2luaF9kdW9uZzp0YXRfYWNoOjE",1],["v3u-UDI6a2luaF9kdW9uZzp0aGllbl9kaToy",2],["v3u-UDI6a2luaF9kdW9uZzp0aGllbl9kaToz",1],["v3u-UDI6a2luaF9kdW9uZzp0dV90dWM6MQ",1],["v3u-UDI6a2luaF9kdW9uZzpkaWVuX3RyYWNoOjE",1],["v3u-UDI6a2luaF9kdW9uZzptZW5oOjE",1],["v3u-UDI6a2luaF9kdW9uZzpub19ib2M6MQ",1],["v3u-UDI6a2luaF9kdW9uZzpwaHVfbWF1OjE",1],["v3u-UDI6a2luaF9kdW9uZzpwaHVjX2R1Yzo0",1],["v3u-UDI6a2luaF9kdW9uZzpwaHVjX2R1Yzoz",1],["v3u-UDI6a2luaF9kdW9uZzpxdWFuX2xvYzox",1],["v3u-UDI6aG9hX3Rpbmg6ZGllbl90cmFjaDox",2],["v3u-UDI6aG9hX3Rpbmg6aHV5bmhfZGU6MQ",1],["v3u-UDI6aG9hX3Rpbmg6bWVuaDox",1],["v3u-UDI6aG9hX3Rpbmg6bm9fYm9jOjE",1],["v3u-UDI6aG9hX3Rpbmg6cGh1X21hdTox",2],["v3u-UDI6aG9hX3Rpbmg6cXVhbl9sb2M6MQ",1],["v3u-UDI6aG9hX3Rpbmg6dGFpX2JhY2g6MQ",1],["v3u-UDI6aG9hX3Rpbmg6dGhpZW5fZGk6MQ",2],["v3u-UDI6aG9hX3Rpbmg6dHVfdHVjOjE",1],["v3u-UDI6aHV1X2JhdDp0YWlfYmFjaDox",1],["v3u-UDI6aHV1X2JhdDp0YWlfYmFjaDoy",1],["v3u-UDI6aHV1X2JhdDp0YXRfYWNoOjE",1],["v3u-UDI6aHV1X2JhdDp0aGllbl9kaTox",1],["v3u-UDI6aHV1X2JhdDpodXluaF9kZTox",1],["v3u-UDI6aHV1X2JhdDptZW5oOjE",1],["v3u-UDI6aHV1X2JhdDptZW5oOjM",1],["v3u-UDI6aHV1X2JhdDpub19ib2M6MQ",1],["v3u-UDI6aHV1X2JhdDpwaHVfbWF1OjE",1],["v3u-UDI6aHV1X2JhdDpwaHVfdGhlOjE",1],["v3u-UDI6aHV1X2JhdDpwaHVjX2R1Yzox",1],["v3u-UDI6bG9jX3Rvbjp0YXRfYWNoOjE",2],["v3u-UDI6bG9jX3Rvbjp0dV90dWM6MQ",1],["v3u-UDI6bG9jX3RvbjpkaWVuX3RyYWNoOjI",1],["v3u-UDI6bG9jX3RvbjpodXluaF9kZTox",1],["v3u-UDI6bG9jX3RvbjptZW5oOjE",1],["v3u-UDI6bG9jX3RvbjpwaHVfbWF1OjE",1],["v3u-UDI6bG9jX3RvbjpwaHVjX2R1Yzox",1],["v3u-UDI6bG9jX3RvbjpxdWFuX2xvYzox",1],["v3u-UDI6bGllbV90cmluaDp0YWlfYmFjaDox",1],["v3u-UDI6bGllbV90cmluaDpodXluaF9kZToz",1],["v3u-UDI6bGllbV90cmluaDpub19ib2M6MQ",1],["v3u-UDI6bGluaF90aW5oOm1lbmg6MQ",1],["v3u-UDI6bGluaF90aW5oOm5vX2JvYzox",1],["v3u-UDI6bGluaF90aW5oOmRpZW5fdHJhY2g6MQ",1],["v3u-UDI6bGluaF90aW5oOmh1eW5oX2RlOjE",1],["v3u-UDI6bGluaF90aW5oOnBodWNfZHVjOjE",1],["v3u-UDI6bGluaF90aW5oOnF1YW5fbG9jOjE",1],["v3u-UDI6bGluaF90aW5oOnR1X3R1Yzox",1],["v3u-UDI6bGluaF90aW5oOnRoaWVuX2RpOjE",1],["v3u-UDI6bGluaF90aW5oOnRoaWVuX2RpOjI",1],["v3u-UDI6cGhhX3F1YW46aHV5bmhfZGU6MQ",1],["v3u-UDI6cGhhX3F1YW46dHVfdHVjOjE",1],["v3u-UDI6cGhhX3F1YW46dHVfdHVjOjI",1],["v3u-UDI6dGFfcGh1OmRpZW5fdHJhY2g6MQ",1],["v3u-UDI6dGFfcGh1Omh1eW5oX2RlOjE",1],["v3u-UDI6dGFfcGh1OnBodV9tYXU6MQ",1],["v3u-UDI6dGFfcGh1OnRhaV9iYWNoOjE",1],["v3u-UDI6dGFfcGh1OnRhaV9iYWNoOjI",1],["v3u-UDI6dGFfcGh1OnRhdF9hY2g6MQ",1],["v3u-UDI6dGFfcGh1OnRoaWVuX2RpOjE",1],["v3u-UDI6dGhhaV9hbTp0dV90dWM6MQ",1],["v3u-UDI6dGhhaV9hbTpodXluaF9kZTox",1],["v3u-UDI6dGhhaV9hbTpub19ib2M6MQ",1],["v3u-UDI6dGhhaV9hbTpwaHVfdGhlOjE",1],["v3u-UDI6dGhhaV9kdW9uZzp0YWlfYmFjaDox",1],["v3u-UDI6dGhhaV9kdW9uZzpub19ib2M6MQ",1],["v3u-UDI6dGhhaV9kdW9uZzpub19ib2M6Mg",1],["v3u-UDI6dGhhaV9kdW9uZzpwaHVfbWF1OjE",1],["v3u-UDI6dGhhaV9kdW9uZzpwaHVjX2R1Yzox",1],["v3u-UDI6dGhhbV9sYW5nOnBodV90aGU6MQ",1],["v3u-UDI6dGhhbV9sYW5nOnBodV90aGU6Mg",1],["v3u-UDI6dGhhbV9sYW5nOnBodV9tYXU6MQ",1],["v3u-UDI6dGhhbV9sYW5nOnBodWNfZHVjOjI",1],["v3u-UDI6dGhhbV9sYW5nOnF1YW5fbG9jOjE",1],["v3u-UDI6dGhhdF9zYXQ6bm9fYm9jOjE",1],["v3u-UDI6dGhhdF9zYXQ6dGhpZW5fZGk6NQ",1],["v3u-UDI6dGhpZW5fY286ZGllbl90cmFjaDox",1],["v3u-UDI6dGhpZW5fY286cXVhbl9sb2M6MQ",1],["v3u-UDI6dGhpZW5fY286cXVhbl9sb2M6Mg",1],["v3u-UDI6dGhpZW5fY286dHVfdHVjOjc",1],["v3u-UDI6dGhpZW5fZG9uZzp0dV90dWM6MQ",1],["v3u-UDI6dGhpZW5fZG9uZzpkaWVuX3RyYWNoOjE",1],["v3u-UDI6dGhpZW5fZG9uZzpub19ib2M6Mg",1],["v3u-UDI6dGhpZW5fZG9uZzpwaHVfdGhlOjE",1],["v3u-UDI6dGhpZW5fZG9uZzpwaHVjX2R1Yzox",1],["v3u-UDI6dGhpZW5fcGh1OnBodWNfZHVjOjE",1],["v3u-UDI6dGhpZW5fcGh1OnF1YW5fbG9jOjE",1],["v3u-UDI6dGhpZW5fcGh1OnRhaV9iYWNoOjE",1],["v3u-UDI6dGhpZW5fcGh1OnRhdF9hY2g6MQ",1],["v3u-UDI6dGhpZW5fdHVvbmc6aHV5bmhfZGU6MQ",3],["v3u-UDI6dGhpZW5fdHVvbmc6cXVhbl9sb2M6NQ",1],["v3u-UDI6dGhpZW5fdHVvbmc6dHVfdHVjOjE",1],["v3u-UDI6dGlldV9oYW86ZGllbl90cmFjaDox",1],["v3u-UDI6dHVfdmk6dGFpX2JhY2g6Mg",1],["v3u-UDI6dHVfdmk6dHVfdHVjOjE",1],["v3u-UDI6dmFuX2todWM6ZGllbl90cmFjaDox",2],["v3u-UDI6dmFuX2todWM6aHV5bmhfZGU6MQ",1],["v3u-UDI6dmFuX2todWM6bWVuaDox",2],["v3u-UDI6dmFuX2todWM6bm9fYm9jOjE",2],["v3u-UDI6dmFuX2todWM6cGh1X21hdTox",1],["v3u-UDI6dmFuX2todWM6cGh1X3RoZTox",2],["v3u-UDI6dmFuX2todWM6cXVhbl9sb2M6MQ",1],["v3u-UDI6dmFuX2todWM6cXVhbl9sb2M6Mg",1],["v3u-UDI6dmFuX2todWM6dGF0X2FjaDox",2],["v3u-UDI6dmFuX2todWM6dGFpX2JhY2g6MQ",2],["v3u-UDI6dmFuX2todWM6dHVfdHVjOjE",1],["v3u-UDI6dmFuX3h1b25nOm5vX2JvYzox",1],["v3u-UDI6dmFuX3h1b25nOmRpZW5fdHJhY2g6MQ",1],["v3u-UDI6dmFuX3h1b25nOmh1eW5oX2RlOjE",1],["v3u-UDI6dmFuX3h1b25nOnBodV90aGU6MQ",1],["v3u-UDI6dmFuX3h1b25nOnBodV9tYXU6MQ",1],["v3u-UDI6dmFuX3h1b25nOnF1YW5fbG9jOjE",1],["v3u-UDI6dmFuX3h1b25nOnR1X3R1Yzox",1],["v3u-UDI6dmFuX3h1b25nOnRhaV9iYWNoOjE",1],["v3u-UDI6dmFuX3h1b25nOnRhdF9hY2g6MQ",1],["v3u-UDI6dmFuX3h1b25nOnRoaWVuX2RpOjE",1],["v3u-UDI6dnVfa2h1Yzp0YWlfYmFjaDoz",1],["v3u-UDI6dnVfa2h1YzpkaWVuX3RyYWNoOjM",1],["v3u-UDI6dnVfa2h1YzpwaHVfdGhlOjE",1],["v3u-UDJNMzp2dV9raHVjOm1lbmg6MDNh",2],["v3u-UDJNMzpwaGFfcXVhbjptZW5oOjAy",1],["v3u-UDJNMzpwaGFfcXVhbjptZW5oOjAz",1],["v3u-UDJNMzpwaGFfcXVhbjptZW5oOjEwYQ",1],["v3u-UDJNMzpwaGFfcXVhbjptZW5oOjEy",2],["v3u-UDJNMzpwaGFfcXVhbjptZW5oOjI4",1],["v3u-UDM6Zm9ybWF0aW9uOm5oYXRfbmd1eWV0X3RhdF9hY2g6MQ",1],["v3u-UDM6Zm9ybWF0aW9uOmtob25nX2tpZXBfZ2lhcF9tZW5oOjE",1]]);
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
