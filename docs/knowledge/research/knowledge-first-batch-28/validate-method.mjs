// Bounded documentation guard; no runtime schema or semantic approval.
import assert from 'node:assert/strict';import fs from 'node:fs';
import {checkEmbeddedSpans} from '../knowledge-first-batch-18/validate.mjs';
export function checkMethod(data,n){
 assert.ok([28,29].includes(n));assert.equal(data.indexedRecordsAdded,0);assert.equal(data.majorStarDenominator,168);assert.ok(data.findings.length);assert.equal(new Set(data.findings.map(x=>x.findingId)).size,data.findings.length);
 const registry=JSON.parse(fs.readFileSync('docs/knowledge/sources.json','utf8'));
 for(const f of data.findings){
  assert.match(f.findingId,new RegExp(`^B${n}M\\d+$`));for(const k of ['topic','meaningVi','operands','relations','modifiers','exceptions','unknowns','natalTemporal','rights'])assert.ok(typeof f[k]==='string'&&f[k].trim(),`${f.findingId}:${k}`);
  assert.equal(f.sourceRelationship,'SAME_SOURCE_FAMILY');assert.equal(f.sourceReview,'not_executed');assert.equal(f.runtimeApproval,'not_requested');assert.equal(f.publicRelease,'withheld_closed');
  assert.ok(registry.editions.some(e=>e.editionId===f.editionId&&e.sourceId===f.sourceId));checkEmbeddedSpans(f);
  assert.equal(f.selected.path,f.governing.path);assert.ok(f.selected.startLine>=f.governing.startLine&&f.selected.endLine<=f.governing.endLine,'Selected evidence outside governing section');
 }
}
