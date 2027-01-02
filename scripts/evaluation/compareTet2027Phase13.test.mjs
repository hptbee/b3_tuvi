import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { deflateSync } from 'node:zlib';
import { PALACE_FUNCTION_ORDER } from '../../backend/src/engine/palaceCatalog.js';
import { MAJOR_STAR_ORDER } from './phase13MeaningfulCoverage.mjs';
import { verifyTetArchiveAndPrepare, summarizeTetReportingGroups, sha256 } from './phase13TetProtocol.mjs';
import { compareTetReceipts, canonicalReceiptDigest, parseArgs } from './compareTet2027Phase13.mjs';

const archive = fs.readFileSync(new URL('../../docs/engineering/release-preparation/phase13a-baseline-and-measurement/phase13a-tet2027-624-baseline.v1.json', import.meta.url));
const manifest = verifyTetArchiveAndPrepare(archive);
const emptyKeys = JSON.parse(archive).all338NormalizedGroupSummaries.filter(g => g.isEmptyMajor).map(g => g.groupKey);
const keys = ['clean_explicit','clean_derived_rule','clean_derived_fallback','clean_formation_only',
  'released_with_undetermined_peers','no_applicable','not_evaluable','none_released'];

function syntheticReceipt(head = 'a', modify = () => {}, reverse = false) {
  const body = {
    schema: 'b3.phase13d-tet-only-diagnostic-draft/1', status: 'NON_HOLDOUT_DIAGNOSTIC_ONLY_NOT_POST13C_GATE',
    provenance: { head: head.repeat(40), tree: 'b'.repeat(40), releaseSha256Raw: 'c'.repeat(64),
      ledgerSha256Raw: 'd'.repeat(64), authorityV1Base: 'e'.repeat(40), authorityV2Base: 'f'.repeat(40),
      activeAuthorityKeys: 86, registered: 1616, released: 1593, withheld: 23 },
    inputManifestDigest: manifest.inputManifestDigest, dateMatrix: manifest.dateMatrix,
    majorStarOrder: MAJOR_STAR_ORDER, palaceFunctionOrder: PALACE_FUNCTION_ORDER
  };
  for (const control of [false, true]) {
    const rows = [...(control ? manifest.controls : manifest.priority)];
    if (reverse) rows.reverse();
    const assignments = Object.fromEntries(rows.map(row => {
      const canonicalRep = row.representativeId.replace('|h=23|', '|h=0|');
      return [row.representativeId, row.expectedReportingKey ?? (sha256(canonicalRep) + '|lateTy:' + (row.input.hour === 23 ? 1 : 0))];
    }));
    const outcomeBytes = Buffer.alloc(rows.length * 14, 6), palaceIndexBytes = Buffer.alloc(rows.length * 14);
    rows.forEach((r,i) => {
      if (control || !emptyKeys.includes(r.expectedReportingKey)) outcomeBytes[i*14] = 0;
      for (let s=0; s<14; s++) palaceIndexBytes[i*14+s]=s % 12;
      modify({ control, row: r, outcomes: outcomeBytes.subarray(i*14,(i+1)*14), palaces: palaceIndexBytes.subarray(i*14,(i+1)*14) });
    });
    const perChartRows = rows.map((r,i) => ({ index: i, majorCleanCount: [...outcomeBytes.subarray(i*14,(i+1)*14)].filter(c=>c<=3).length,
      tier1PalaceCount: 1, tier1Bitmask: 1, thanCuFunctionId:'menh' }));
    const census = summarizeTetReportingGroups(rows, assignments, { outcomeBytes, palaceIndexBytes, perChartRows },
      control ? { reportingGroups:52, canonicalKeys:48 } : { reportingGroups:338, canonicalKeys:312 });
    const count = Object.fromEntries(keys.map((k,i) => [k,outcomeBytes.filter(c=>c===i).length]));
    body[control ? 'controlReportingGroups' : 'priorityReportingGroups'] = assignments;
    body[control ? 'tet96Controls' : 'tet624'] = {
      inputIds: rows.map(r=>r.inputId), outcomeBytesBase64: outcomeBytes.toString('base64'),
      palaceIndexBytesBase64: palaceIndexBytes.toString('base64'), perChartRows,
      summary: { charts:rows.length, majorSlots:outcomeBytes.length,
        outcomeVectorSha256: sha256(deflateSync(outcomeBytes, {level:9}).toString('base64')),
        majorOverall: { ...count, attempted:outcomeBytes.length,
          clean_released:keys.slice(0,4).reduce((sum,k)=>sum+count[k],0),error:0 },
        supporting:{errorSelections:0}, traceStatusCounts:{COMPLETE:outcomeBytes.length}, majorChartsSummary: {
          emptyMajorCharts:census.emptyMajorInputs,emptyTier1Charts:census.emptyTier1Inputs,
          chartsWithAtLeastOneCleanHit:rows.length-census.emptyMajorInputs } },
      reportingGroupSummary:census
    };
  }
  return body;
}

function encode(body) {
  const raw = Buffer.from(JSON.stringify({ ...body, deterministicDigest:canonicalReceiptDigest(body) }));
  return { raw, pins:{ sha256:sha256(raw), head:body.provenance.head, tree:body.provenance.tree } };
}
function compare(before,after) {
  const a=encode(before),b=encode(after);
  return compareTetReceipts(a.raw,a.pins,b.raw,b.pins);
}

test('equal aggregate totals cannot conceal a paired clean loss and gain', () => {
  const empty = manifest.priority.find(r=>r.input.hour===23 && emptyKeys.includes(r.expectedReportingKey))?.expectedReportingKey
    ?? manifest.priority.find(r=>r.input.hour===0 && emptyKeys.includes(r.expectedReportingKey))?.expectedReportingKey;
  // Historical empties need not include singleton Tý in every future schema.
  const target = empty ?? emptyKeys[0];
  const a=syntheticReceipt('a');
  // Strict equality in a single input: use an exchange within the same cohort
  // (pair group member count is part of the fixture).
  const members=manifest.priority.filter(r=>r.expectedReportingKey===target).length;
  const replacement=manifest.priority.find(r=>!emptyKeys.includes(r.expectedReportingKey) &&
    manifest.priority.filter(x=>x.expectedReportingKey===r.expectedReportingKey).length===members).expectedReportingKey;
  const candidate=syntheticReceipt('b',({control,row,outcomes})=>{
    if(!control && row.expectedReportingKey===replacement) outcomes[0]=6;
    if(!control && row.expectedReportingKey===target) outcomes[0]=1;
  });
  const result=compare(a,candidate);
  assert.equal(result.priority.cleanBefore,result.priority.cleanAfter);
  assert.equal(result.priority.netCleanChange,0);
  assert.equal(result.priority.lossCount,members);assert.equal(result.priority.gainCount,members);
  assert.equal(result.zeroCleanLossesBothCohorts,false);
  assert.equal(result.controls.zeroCleanLosses,true);
  assert.ok(result.priority.losses.every(r=>r.starId==='tu_vi' && r.palaceId==='menh' && r.oldCode===0 && r.newCode===6));
  assert.ok(result.priority.gains.every(r=>r.groupKey===target && r.newCode===1));
  assert.equal(result.historicalLiftCount,1);
  assert.equal(result.historicalLiftTargetMet,false);
  assert.equal(result.referenceEligibility,'REQUIRES_SEPARATE_ACCEPTED_BASE_AND_EVIDENCE_VALIDATION');
  assert.equal(result.status,'NON_HOLDOUT_COMPARISON_ONLY_NOT_RELEASE_OR_POST13C_ACCEPTANCE');
});

test('reordered rows are joined by exact ID; independent head/digest changes do not alter vectors', () => {
  const r=compare(syntheticReceipt('a'),syntheticReceipt('b',()=>{},true));
  assert.notEqual(r.reference.head,r.candidate.head);assert.notEqual(r.reference.deterministicDigest,r.candidate.deterministicDigest);
  assert.equal(r.priority.lossCount,0);assert.equal(r.priority.gainCount,0);
  assert.equal(r.controls.lossCount,0);assert.equal(r.controls.gainCount,0);
  assert.equal(r.priority.slots,8736);assert.equal(r.controls.slots,1344);
  assert.equal(r.priority.reportingGroups,338);assert.equal(r.controls.reportingGroups,52);
  assert.equal(r.historicalLiftCount,0);
});

test('historical lifts count groups, not raw inputs, with zero losses assessed separately for controls', () => {
  const selected=emptyKeys.slice(0,8);
  const candidate=syntheticReceipt('b',({control,row,outcomes})=>{
    if(!control && selected.includes(row.expectedReportingKey)) outcomes[0]=3;
    if(control && row.representativeId===manifest.controls[0].representativeId) outcomes[0]=4;
  });
  const r=compare(syntheticReceipt(),candidate);
  assert.equal(r.historicalLiftCount,8);assert.equal(r.liftedFromReferenceCount,8);
  assert.equal(r.priority.emptyGroupLifts.length,8);
  assert.equal(r.historicalLiftTargetMet,true);
  assert.equal(r.priority.zeroCleanLosses,true);
  assert.equal(r.controls.lossCount,1);
  assert.equal(r.zeroCleanLossesBothCohorts,false);
});

test('historical lift already present in reference is not counted as newly lifted', () => {
  const before=syntheticReceipt('a',({control,row,outcomes})=>{if(!control && emptyKeys.slice(0,4).includes(row.expectedReportingKey)) outcomes[0]=0;});
  const after=syntheticReceipt('b',({control,row,outcomes})=>{if(!control && emptyKeys.slice(0,8).includes(row.expectedReportingKey)) outcomes[0]=0;});
  const result=compare(before,after);
  assert.equal(result.referencePreviouslyLiftedCount,4);assert.equal(result.liftedFromReferenceCount,4);
  assert.equal(result.historicalLiftCount,8);assert.equal(result.zeroCleanLossesBothCohorts,true);
});

test('rejects duplicate/missing IDs, axis drift, manifest/date drift, corrupt vectors and forged summary', () => {
  for (const mutate of [
    d=>{d.tet624.inputIds[1]=d.tet624.inputIds[0];},
    d=>{d.tet96Controls.inputIds[1]='not-in-manifest';},
    d=>{d.majorStarOrder=[...d.majorStarOrder].reverse();},
    d=>{d.palaceFunctionOrder=[...d.palaceFunctionOrder].reverse();},
    d=>{d.inputManifestDigest='0'.repeat(64);},
    d=>{d.dateMatrix=[{...d.dateMatrix[0],lunarDate:'wrong'},...d.dateMatrix.slice(1)];},
    d=>{d.tet624.outcomeBytesBase64=Buffer.alloc(8736,8).toString('base64');},
    d=>{d.tet624.palaceIndexBytesBase64=Buffer.alloc(8736,12).toString('base64');},
    d=>{d.tet624.outcomeBytesBase64=d.tet624.outcomeBytesBase64.slice(4);},
    d=>{d.tet624.summary.majorOverall.clean_released++;},
    d=>{d.tet624.reportingGroupSummary.census[0].majorClean++;},
    d=>{d.tet624.summary.supporting.errorSelections=1;},
    d=>{d.tet624.summary.traceStatusCounts={COMPLETE:8735,INCOMPLETE:1};},
    d=>{d.tet624.summary.outcomeVectorSha256='0'.repeat(64);},
    d=>{d.tet624.perChartRows[0].majorCleanCount++;},
    d=>{d.provenance.registered++;},
    d=>{d.status='FINAL_PASS';}
  ]) {
    const c=syntheticReceipt('b');mutate(c);
    assert.throws(()=>compare(syntheticReceipt(),c));
  }
});

test('palace assignment drift and paired member disagreement fail closed',()=>{
  const rep=manifest.priority.find(r=>r.input.hour===1).representativeId;
  const both=syntheticReceipt('b',({control,row,palaces})=>{if(!control && row.representativeId===rep) palaces[0]=1;});
  assert.throws(()=>compare(syntheticReceipt(),both),/unexplained palace drift/);
  const altered=syntheticReceipt('b');
  const ix=manifest.priority.findIndex(r=>r.input.hour===2);
  altered.tet624.perChartRows[ix].thanCuFunctionId='tai_bach';
  assert.throws(()=>compare(syntheticReceipt(),altered),/member disagreement/);
});

test('raw hash and canonical digest and exact external head/tree pins are independent',()=>{
  const a=encode(syntheticReceipt());
  for(const bad of [{...a.pins,sha256:'0'.repeat(64)},{...a.pins,head:'0'.repeat(40)},{...a.pins,tree:'0'.repeat(40)}])
    assert.throws(()=>compareTetReceipts(a.raw,bad,a.raw,a.pins));
  const d=JSON.parse(a.raw);d.deterministicDigest='0'.repeat(64);
  const raw=Buffer.from(JSON.stringify(d));
  assert.throws(()=>compareTetReceipts(raw,{...a.pins,sha256:sha256(raw)},a.raw,a.pins),/canonical digest/);
});

test('explicit paths and external identities required; no mode that can evaluate or write data',()=>{
  const args=['--reference','r','--reference-sha256','s','--reference-head','h','--reference-tree','t','--candidate','c','--candidate-sha256','s','--candidate-head','h','--candidate-tree','t'];
  assert.equal(parseArgs(args).reference,'r');
  for(const argv of [[],['--holdout'],[...args,'--write','x'],[...args,'--candidate','extra'],args.slice(0,-1)])
    assert.throws(()=>parseArgs(argv));
});
