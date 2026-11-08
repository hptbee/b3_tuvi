// Huynh Đệ batch 1 (palace family, wave 5): source preparation and real engine-cast applicability through the canonical executor.
// Engineering evidence only; never a registered publication review.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {ROOT,preparePalaceCohort} from './prepare-p2-palace-cohort.mjs';
import {HUYNH_DE_BATCH1_UNIT_IDS,PALACE_FAMILY_UNIT_IDS,V3_UNIT_IDS,tokenOf} from '../../backend/src/knowledge/v3Release/v3Content.js';
import {createPublishedP2Executor} from '../../backend/src/knowledge/v3Release/v3Execution.js';
import {normalizedChartOf} from '../../backend/src/routes/contextualRoutes.js';
const PACKET='docs/knowledge/research/v3-p2-huynh-de-units/';
const read=p=>fs.readFileSync(path.join(ROOT,p),'utf8').replaceAll('\r\n','\n');
const witnesses=JSON.parse(read(PACKET+'witness-inputs.json')).cases.filter(w=>w.unitId);
const artifact=JSON.parse(read('backend/src/knowledge/v3Release/v3-release.v1.json'));
const pub=id=>artifact.candidates.find(c=>c.candidateId===tokenOf(id)).publication;

test('preparation: two registered solo openings, executable as palace-family units',()=>{
 assert.deepEqual(preparePalaceCohort(ROOT,'huynh-de-batch1-cohort').records.map(r=>r.definition.unitId),[...HUYNH_DE_BATCH1_UNIT_IDS]);
 for(const id of HUYNH_DE_BATCH1_UNIT_IDS){assert.ok(V3_UNIT_IDS.includes(id));assert.ok(PALACE_FAMILY_UNIT_IDS.includes(id));}
});
test('publication: Thiên Phủ :1 released; Tử Vi :1 released as its REVISIONS-14 (V3-CORR-04) successor',()=>{
 assert.equal(pub('P2:thien_phu:huynh_de:1'),'released');
 assert.equal(pub('P2:tu_vi:huynh_de:1'),'released');
});
test('the canonical executor reproduces every engine-cast witness outcome',()=>{
 const execute=createPublishedP2Executor(ROOT);
 for(const id of HUYNH_DE_BATCH1_UNIT_IDS)for(const role of ['positive','excluded_malefic','opposite_only_malefic','unresolved_support','listed_cohost','open_cohost','wrong_host'])
  assert.ok(witnesses.some(w=>w.unitId===id&&w.role===role),id+' '+role);
 for(const w of witnesses){const a=execute(normalizedChartOf(w.input),w.unitId,'COMPUTED');assert.ok(a,w.id);assert.equal(a.result,w.expected,w.id);}
});
