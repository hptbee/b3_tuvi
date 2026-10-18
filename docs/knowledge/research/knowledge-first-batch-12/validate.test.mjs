import '../knowledge-first-batch-11/validate.test.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {checkHistory} from '../knowledge-first-batch-11/validate.mjs';
import {validateStandaloneEntries} from './validate.mjs';
import crypto from 'node:crypto';
test('Batch12 cannot omit the committed Batch11 checkpoint',()=>{
 const e=JSON.parse(fs.readFileSync('docs/knowledge/research/knowledge-first-batch-12/evidence.json','utf8'));checkHistory(e,12);
 const bad=structuredClone(e);delete bad.historicalSnapshots['docs/knowledge/research/knowledge-first-batch-11/index-snapshot.json'];assert.throws(()=>checkHistory(bad,12));
});
test('a cohost-only Sát/Tài continuation is not a standalone Sát entry',()=>{
 const r=structuredClone(JSON.parse(fs.readFileSync('docs/knowledge/research/knowledge-first-batch-12/knowledge-records.json','utf8')).records.find(r=>r.recordId==='KRB12-DI-SAT'));
 r.sourceReferences[0].location.startLine=639;r.sourceReferences[0].location.endLine=639;
 const s=r.sourceReferences[0].location;s.sha256=crypto.createHash('sha256').update(fs.readFileSync(s.path,'utf8').split(/\r?\n/)[638]).digest('hex');
 r.subject.palaceId='tai_bach';r.recordId='synthetic-cohost-as-standalone';
 const full=fs.readFileSync(s.path,'utf8').split(/\r?\n/).slice(632,662).join('\n');
 r.governingContext.location={...s,startLine:633,endLine:662,sha256:crypto.createHash('sha256').update(full).digest('hex')};
 assert.throws(()=>validateStandaloneEntries([r]),/Cohost continuation is not standalone/);
});
