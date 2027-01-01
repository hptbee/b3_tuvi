import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {readCampaignInputs, buildSupportingCampaign, serializeCampaign, verifySourceSpan} from './report-supporting-campaign.mjs';
import {SUPPORTING_TOAN_THU_EXPLICIT_P11C_UNIT_IDS, SUPPORTING_J1_SUP_P13F_UNIT_IDS} from '../../backend/src/knowledge/v3Release/v3Content.js';
import {SUPPORTING_TOAN_THU_EXPLICIT_P11C_CONTENT_DIGESTS} from '../../backend/src/knowledge/v3Release/v3Inputs.js';

const input = readCampaignInputs();
const mutate = change => {const copy = structuredClone(input); change(copy); return copy;};
// Supporting contextual units released by genuine committed approvals; Pha Toai :1 is released as its governed r2 successor
// (supporting-pha-toai-context-2), on approvals of the successor digest only; Kiep Sat x2 (#641); the two Toan Thu Phu Mau units on
// the wave-3 reviews (873b85e1). Da La Tat Ach :1 has since been legitimately released on its separately recorded approval.
// The inventory reads publication from the committed V3 artifact; these expectations name the committed release state.
import { SUPPORTING_CONTEXTUAL_RELEASED_UNIT_IDS as RELEASED_CONTEXTUAL } from '../../backend/test/fixtures/supportingContextualRelease.mjs';
const releasedIn = (star, palace) => RELEASED_CONTEXTUAL.filter(id => id.startsWith(`P2:${star}:${palace}:`));

// Accepted main 0f96d3ff: 65 additional canonical supporting units, of which
// 61 are released on existing committed reviews. Six remain withheld.
// Phase13F adds seven exact source-bound registrations, all blank and withheld.
// No change to the released census, source status or runtime authorization.
const P13F_J1_HELD_DIGESTS = Object.freeze({
  'P2:ta_phu:menh:5': '9081c440b0fab4ff709319515e4b3760f149076ddedb33527554a42a5d5e597d',
  'P2:huu_bat:menh:4': 'a5f3bba705cb5015120c54117ef4d6f92b5787762908948c09817dc95714a8c8',
  'P2:huu_bat:menh:5': '7611a2627b380b6edfd60b620e27bb15bb26ae55761508f5f28c9793f9fb9b59',
  'P2:hoa_tinh:thien_di:4': 'a4ee8567e5e29185ff7e3455fe477939678cc4e7467a8f00b89277005b4316ff',
  'P2:linh_tinh:thien_di:3': '490d6ec37ad7f8d59f8e8cb6c8202ea467a0914a2ee3818ad86f136d9fa26526',
  'P2:dia_khong:phuc_duc:2': 'e28fc6a67005cb6d020311871fb56cf652889a3900a79af9daf110d9c6a3bf1e',
  'P2:dia_kiep:phuc_duc:2': '6b79e62aa544d82ead65a1efab75d4010b46d7d34781d33666c4f6df4edf583a',
});
const SUPPORTING_CAMPAIGN_CANONICAL_UNITS = 1091;
const SUPPORTING_CAMPAIGN_RELEASED_UNITS = 1078;
const releasedSupportingInArtifact = input.v3Artifact.candidates.filter(
  c => c.publication === 'released' && input.catalog.some(s => s.starId === c.publicContent?.starId)
).length;
assert.equal(releasedSupportingInArtifact, SUPPORTING_CAMPAIGN_RELEASED_UNITS);

test('current 79-identity and 948-cell census is deterministic and preserves general/contextual separation', () => {
  const result = buildSupportingCampaign(input);
  assert.equal(result.totals.identities, 79);
  assert.equal(result.totals.contextualPotentialCells, 948);
  assert.equal(result.totals.canonical, input.canonicalIds.length);
  assert.equal(result.totals.generalReleased, input.artifact.stars.filter(row => row.publication === 'released').length);
  assert.equal(result.totals.generalRuntimeProjectedReleased, result.totals.generalReleased);
  assert.equal(result.totals.contextualCanonicalUnits, input.v3Packet.records.filter(r=>input.catalog.some(s=>s.starId===r.publicContent.starId)).length);
  assert.equal(result.totals.contextualCanonicalUnits, SUPPORTING_CAMPAIGN_CANONICAL_UNITS);
  assert.equal(result.totals.contextualReleasedUnits, SUPPORTING_CAMPAIGN_RELEASED_UNITS);
  const withheld = result.cells.flatMap(cell=>cell.canonicalUnitIds.filter(id=>!cell.releasedUnitIds.includes(id))).sort();
  assert.deepEqual(withheld, [...Object.keys(P13F_J1_HELD_DIGESTS), 'P2:linh_tinh:phuc_duc:3', 'P2:loc_ton:dien_trach:1', 'P2:loc_ton:tu_tuc:2',
    'P2:van_khuc:tai_bach:3', 'P2:van_khuc:tai_bach:4', 'P3:formation:tai_loc_giap_ma:1'].sort());
  for(const id of withheld){
    const record=input.v3Packet.records.find(r=>r.definition.unitId===id);
    assert.ok(record,id);
    assert.equal(input.v3Artifact.candidates.find(c=>c.candidateId===record.starId)?.publication,'withheld',id);
  }
  assert.deepEqual(SUPPORTING_J1_SUP_P13F_UNIT_IDS, Object.keys(P13F_J1_HELD_DIGESTS));
  const ledger = JSON.parse(fs.readFileSync(new URL('../../docs/knowledge/releases/v3-interpretation-units/ai-release-ledger.json', import.meta.url), 'utf8'));
  for (const [id,digest] of Object.entries(P13F_J1_HELD_DIGESTS)) {
    const record = input.v3Packet.records.find(r=>r.definition.unitId===id);
    assert.equal(record.contentDigest,digest,id);
    assert.equal(record.definition.sourceAuthentication,'UNRESOLVED',id);
    assert.equal(record.definition.rights,'UNRESOLVED',id);
    assert.deepEqual(input.v3Artifact.candidates.find(c=>c.candidateId===record.starId),{candidateId:record.starId,publication:'withheld'},id);
    const entry = ledger.entries.find(e=>e.starId===record.starId);
    assert.equal(entry.contentDigest,digest,id);
    assert.equal(entry.sourceRevision,record.sourceRevision,id);
    assert.equal(entry.editorialVersion,record.editorialVersion,id);
    assert.deepEqual(entry.aiVerification,[],id);
    assert.deepEqual(entry.sourceAuthentication,{status:'UNRESOLVED'},id);
    assert.deepEqual(entry.rights,{status:'UNRESOLVED'},id);
  }
  assert.equal(new Set(result.cells.map(cell => `${cell.starId}:${cell.palaceId}`)).size, 948);
  assert.equal(serializeCampaign(result), serializeCampaign(buildSupportingCampaign(input)));
  const target = fileURLToPath(new URL('../../docs/engineering/supporting-campaign/inventory.generated.json', import.meta.url));
  assert.equal(fs.readFileSync(target, 'utf8'), serializeCampaign(result), 'Explicitly regenerate after inspecting changes');
});

test('structured source clauses locate a bounded source scope without executable/published promotion', () => {
  const result = buildSupportingCampaign(input);
  const cell = (star, palace) => result.cells.find(row => row.starId === star && row.palaceId === palace);
  for (const [star, palace] of [['tue_pha','menh'], ['thai_tue','menh'], ['tuong_quan','menh'], ['dau_quan','quan_loc'],
    ['pha_toai','menh'], ['luu_ha','menh'], ['thien_khong','menh'], ['giai_than','dien_trach'], ['giai_than','tai_bach']]) {
    assert.equal(cell(star,palace).sourceStatus, 'LOCATED');
    assert.equal(result.cellStatusDefinitions.execution[cell(star,palace).executionStatus].predicate,cell(star,palace).canonicalUnitIds.length?'REQUIRES_EXECUTOR_VERIFICATION':'NO_REGISTERED_SUPPORTING_UNIT');
    assert.deepEqual(cell(star,palace).releasedUnitIds, releasedIn(star,palace));
    assert.equal(result.cellStatusDefinitions.execution[cell(star,palace).executionStatus].runtimeAuthorization,cell(star,palace).canonicalUnitIds.length?'NOT_EVALUATED_BY_INVENTORY':'NO_REGISTERED_SUPPORTING_UNIT');
  }
  assert.equal(result.totals.contextualSourceLocatedCells, 11);
  assert.equal(result.totals.contextualAuthoredPrivateProposals,9);
  for(const star of ['thien_khoc','thien_hu']){
    assert.equal(cell(star,'tat_ach').sourceStatus,'LOCATED');
    assert.equal(cell(star,'tat_ach').executionStatus,'REGISTERED_UNVERIFIED');
    assert.deepEqual(cell(star,'tat_ach').releasedUnitIds,[`P2:${star}:tat_ach:1`]);
    const claim=result.contextualClaims.find(c=>c.scope==='PRIVATE_SOURCE_PROPOSAL_NOT_REGISTERED'&&c.starIds.includes(star));
    assert.equal(claim.operandBinding,'SOURCE_CONTEXT_UNRESOLVED');assert.equal(claim.evidence.length,3);
  }
  assert.ok(result.cells.every(row => row.palaceId !== 'than'));
  assert.ok(result.cells.filter(row => row.starId === 'thien_phuc' || row.starId === 'dao_hoa').every(row => row.sourceClaimIds.length === 0), 'Physical branches are not functional palaces');
  const pair = result.contextualClaims.find(claim => claim.id.startsWith('pha_toai:'));
  assert.deepEqual(pair.starIds, ['pha_toai','luu_ha']);
  assert.equal(pair.scope, 'PAIR_ONLY');
  assert.equal(pair.operandBinding, 'LUU_HA_PROFILE_UNRESOLVED_NOT_EXECUTABLE'); // Original claim retained, not a current profile decision.
});

test('unknown corpus scope and historical triage never become absence or current source authority', () => {
  const result = buildSupportingCampaign(input);
  const absent = result.cells.find(row => row.starId === 'loc_ton' && row.palaceId === 'phu_mau');
  assert.equal(absent.sourceStatus, 'UNASSESSED');
  const luu = result.rows.find(row => row.starId === 'luu_ha');
  assert.equal(luu.priorTriage.authority, 'HISTORICAL_LEAD_NOT_CURRENT_DOMAIN_DECISION');
  assert.equal(luu.placement.scope, 'EXISTING_PROFILE_SPECIFIC_REPOSITORY_REFERENCES_NOT_NEW_GLOBAL_VERIFICATION');
  assert.ok(result.rows.every(row => row.general.realChartHttpReact === 'NOT_EXECUTED_BY_INVENTORY'));
  assert.ok(result.rows.every(row=>row.placement.successor.pointer!=='/rows/-1'));
  assert.equal(result.rows.find(r=>r.starId==='thien_quy').placement.successor.scope,'FINITE_SOURCE_PROFILE_EVIDENCE_NOT_GLOBAL_VERIFICATION');
});

test('duplicate and cross-library identity substitutions are rejected', () => {
  assert.throws(() => buildSupportingCampaign(mutate(x => x.catalog[1].starId = x.catalog[0].starId)), /Duplicate catalog/);
  assert.throws(() => buildSupportingCampaign(mutate(x => x.artifact.stars[0].starId = 'tu_vi')), /Canonical identity mismatch/);
  assert.throws(() => buildSupportingCampaign(mutate(x => x.canonicalIds.push(x.canonicalIds[0]))), /Duplicate canonical/);
  assert.throws(() => buildSupportingCampaign(mutate(x => x.completion.rows.pop())), /Prior triage catalog mismatch/);
});

test('stale content digests and false release claims cannot inflate the census', () => {
  assert.throws(() => buildSupportingCampaign(mutate(x => x.records[0].contentDigest = '0'.repeat(64))), /Current content digest mismatch/);
  // A release claim the evaluator does not support is refused: a withheld row promoted to released (when one exists), and a
  // released row whose records the evaluator finds ineligible (always exercised, since every canonical row may be released).
  const withheldRow = input.artifact.stars.find(row => row.publication === 'withheld');
  if (withheldRow) assert.throws(() => buildSupportingCampaign(mutate(x => x.artifact.stars.find(row => row.starId === withheldRow.starId).publication = 'released')), /Release evaluation mismatch/);
  const releasedRow = input.artifact.stars.find(row => row.publication === 'released');
  assert.throws(() => buildSupportingCampaign(mutate(x => x.evaluation.records.filter(result => result.starId === releasedRow.starId).forEach(result => { result.eligible = false; }))), /Release evaluation mismatch/);
  assert.throws(() => buildSupportingCampaign(mutate(x => x.artifact.stars.find(row => row.publication === 'released').contentDigest = '0'.repeat(64))), /Artifact digest mismatch/);
  assert.throws(() => buildSupportingCampaign(mutate(x => x.evaluation.fileReasons.push('BROKEN_SOURCE'))), /Invalid source\/review inputs/);
});

test('contextual evidence cannot substitute a physical branch, unregistered identity or missing source hash', () => {
  assert.throws(() => buildSupportingCampaign(mutate(x => x.contextualClaims[0].palaceIds = ['than'])), /not a functional palace/);
  assert.throws(() => buildSupportingCampaign(mutate(x => x.contextualClaims[0].starIds = ['tu_vi'])), /outside catalog/);
  assert.throws(() => buildSupportingCampaign(mutate(x => x.contextualClaims[0].evidence[0].lfSha256 = 'missing')), /lacks pinned/);
});

test('V3 registry mismatch is rejected instead of silently reporting zero contextual units', () => {
  assert.throws(() => buildSupportingCampaign(mutate(x => x.v3Artifact.candidates.pop())), /V3 identity mismatch/);
});


test('exact source spans preserve LF conventions and reject changed bytes, locators and plausible wrong hashes', () => {
  const source = {path:'bounded-source.txt', family:'SOURCE_FAMILY', editionId:'EDITION'};
  const evidence = {source:'SOURCE',startLine:2,endLine:2,lfSha256:createHash('sha256').update('Original clause').digest('hex')};
  const before = 'Header\r\nOriginal clause\r\nTail\r\n';
  assert.equal(verifySourceSpan(before,source,evidence).lfSha256,evidence.lfSha256);
  assert.equal(before,'Header\r\nOriginal clause\r\nTail\r\n');
  assert.throws(()=>verifySourceSpan(before.replace('Original','Changed'),source,evidence),/Source span mismatch/);
  assert.throws(()=>verifySourceSpan(before,source,{...evidence,startLine:1}),/Source span mismatch/);
  assert.throws(()=>verifySourceSpan(before,source,{...evidence,lfSha256:'0'.repeat(64)}),/Source span mismatch/);
  assert.throws(()=>verifySourceSpan(before,source,{...evidence,endLine:999}),/Invalid source span/);
});


test('bounded heading discoveries preserve groups, precise clauses and unassessed corpus scope',()=>{
 const r=buildSupportingCampaign(input),cell=(s,p)=>r.cells.find(c=>c.starId===s&&c.palaceId===p);
 assert.deepEqual(r.totals.contextualHeadingDiscovery,{individualCells:54,groupOnlyCells:27,boundedHeadingAbsences:867});
 assert.equal(cell('giai_than','tat_ach').headingDiscovery.status,'GROUP_ONLY');
 assert.equal(cell('giai_than','dien_trach').headingDiscovery.status,'NO_EXPLICIT_ACCEPTED_HEADING_LOCATED_IN_THIS_EDITION');
 assert.equal(cell('giai_than','dien_trach').sourceStatus,'LOCATED');
 assert.equal(r.cells.length,948);assert.equal(r.totals.contextualReleasedUnits,SUPPORTING_CAMPAIGN_RELEASED_UNITS);
 assert.throws(()=>buildSupportingCampaign(mutate(x=>x.headingIndex.locatedCells.push(x.headingIndex.locatedCells[0]))),/Duplicate heading cell/);
 assert.throws(()=>buildSupportingCampaign(mutate(x=>x.headingIndex.locatedCells[0][0]='tu_vi')),/Heading identity/);
 assert.throws(()=>buildSupportingCampaign(mutate(x=>x.headingIndex.headings.find(h=>h.kind==='GROUP').kind='INDIVIDUAL')),/heading scope/);
 assert.throws(()=>buildSupportingCampaign(mutate(x=>x.headingIndex.scope.sourceConditionsExecutable=true)));
});


test('private Thien Khong cohost proposals enrich one existing cell without promoting cohosts or profile readiness',()=>{
 const r=buildSupportingCampaign(input),claims=r.contextualClaims.filter(c=>c.id.startsWith('SUP-CONTEXT:thien_khong:'));
 assert.equal(claims.length,2);assert.equal(r.totals.contextualSourceLocatedCells,11);assert.equal(r.totals.contextualAuthoredPrivateProposals,9);
 for(const c of claims){assert.deepEqual(c.starIds,['thien_khong']);assert.deepEqual(c.palaceIds,['menh']);assert.equal(c.scope,'PRIVATE_SOURCE_PROPOSAL_NOT_REGISTERED');assert.equal(c.evidence.length,3);}
 assert.equal(claims.find(c=>c.cohostStarIds[0]==='dao_hoa').operandBinding,'SCOPED_SOURCE_READING_NOT_REGISTERED');
 assert.equal(claims.find(c=>c.cohostStarIds[0]==='hong_loan').operandBinding,'SOURCE_PROFILE_AMBIGUOUS');
 assert.throws(()=>buildSupportingCampaign(mutate(x=>x.contextualClaims.find(c=>c.cohostStarIds).cohostStarIds=['nonexistent'])),/cohost identity/);
 assert.equal(r.totals.contextualReleasedUnits,SUPPORTING_CAMPAIGN_RELEASED_UNITS);assert.equal(r.totals.contextualCanonicalUnits,SUPPORTING_CAMPAIGN_CANONICAL_UNITS);
});


test('private typed-source compilation remains separate from canonical registration and public release',()=>{
 const r=buildSupportingCampaign(input);assert.equal(r.totals.contextualCompiledSourceUnits,13);
 const tk=r.cells.find(c=>c.starId==='thien_khong'&&c.palaceId==='menh');
 assert.deepEqual(tk.privateCompiledUnitIds,['P2:thien_khong:menh:1']);assert.deepEqual(tk.canonicalUnitIds,['P2:thien_khong:menh:1']);assert.deepEqual(tk.releasedUnitIds,['P2:thien_khong:menh:1']);
 const ksMenh=r.cells.find(c=>c.starId==='kiep_sat'&&c.palaceId==='menh');
 const ksTat=r.cells.find(c=>c.starId==='kiep_sat'&&c.palaceId==='tat_ach');
 assert.deepEqual(ksMenh.privateCompiledUnitIds,['P2:kiep_sat:menh:1']);assert.deepEqual(ksMenh.canonicalUnitIds,['P2:kiep_sat:menh:1']);assert.deepEqual(ksMenh.releasedUnitIds,['P2:kiep_sat:menh:1']);
 assert.deepEqual(ksTat.privateCompiledUnitIds,['P2:kiep_sat:tat_ach:1']);assert.deepEqual(ksTat.canonicalUnitIds,['P2:kiep_sat:tat_ach:1']);assert.deepEqual(ksTat.releasedUnitIds,['P2:kiep_sat:tat_ach:1']);
 // SUPPORTING_TOAN_THU (J2) wave 3: its three original host-only private compiled :1 units stay distinct
 // from the later Phase 11C explicit registrations (ff76641d). Registration alone never releases.
 const laterDaLaPhuMau=[
  ['P2:da_la:phu_mau:2','42412c041a8cbe5c08c514aa37a2e65a7a6ac885998d5bd2fecb5461e3b700f0','d106152c96edb5f7f0b0944e085dd518e9a0896c816d190c269586116feafb39'],
  ['P2:da_la:phu_mau:3','3a999c51e1bf9aed4f7779e74809c752cc0d24f292818833908efdfd9d525a48','c10a301694d65523d88eb946cb8621a97688abee2aa75e9e7dc930568b7ea902'],
 ];
 const root=new URL('../../',import.meta.url);
 const ledger=JSON.parse(fs.readFileSync(new URL('docs/knowledge/releases/v3-interpretation-units/ai-release-ledger.json',root),'utf8'));
 for(const [id,digest,reportDigest] of laterDaLaPhuMau){
  assert.ok(SUPPORTING_TOAN_THU_EXPLICIT_P11C_UNIT_IDS.includes(id),id);
  assert.equal(SUPPORTING_TOAN_THU_EXPLICIT_P11C_CONTENT_DIGESTS[id],digest,id);
  const record=input.v3Packet.records.find(row=>row.definition.unitId===id);
  assert.ok(record,id);assert.equal(record.contentDigest,digest,id);
  const artifact=input.v3Artifact.candidates.find(row=>row.candidateId===record.starId);
  assert.equal(artifact?.publication,'released',id);assert.equal(artifact.contentDigest,digest,id);
  const entry=ledger.entries.find(row=>row.starId===record.starId);
  assert.equal(entry?.contentDigest,digest,id);
  const approval=entry.aiVerification.at(-1);
  assert.equal(approval?.decision,'approved',id);assert.equal(approval.reviewedDigest,digest,id);
  assert.equal(approval.reportSha256,reportDigest,id);
  const reportText=fs.readFileSync(new URL(approval.reportPath,root),'utf8').replaceAll('\r\n','\n');
  assert.equal(createHash('sha256').update(reportText).digest('hex'),reportDigest,id);
  const report=JSON.parse(reportText);
  assert.equal(report.starId,record.starId,id);assert.equal(report.reviewedDigest,digest,id);assert.equal(report.decision,'approved',id);
  assert.equal(report.profileId,approval.profileId,id);assert.equal(report.model,approval.model,id);
 }
 for(const [star,palace,released] of [['da_la','phu_mau',true],['da_la','tat_ach',true],['linh_tinh','phu_mau',true]]){
  const cell=r.cells.find(c=>c.starId===star&&c.palaceId===palace),id=`P2:${star}:${palace}:1`;
  const later=star==='da_la'&&palace==='phu_mau'?laterDaLaPhuMau.map(([unitId])=>unitId):[];
  assert.equal(RELEASED_CONTEXTUAL.includes(id),released,id);
  assert.deepEqual(cell.privateCompiledUnitIds,[id]);assert.deepEqual(cell.canonicalUnitIds,[id,...later]);assert.deepEqual(cell.releasedUnitIds,[...(released?[id]:[]),...later]);
  assert.equal(cell.executionStatus,'REGISTERED_UNVERIFIED');
 }
 assert.deepEqual(r.cells.find(c=>c.starId==='hoa_tinh'&&c.palaceId==='phuc_duc').canonicalUnitIds,['P2:hoa_tinh:phuc_duc:1']);assert.deepEqual(r.cells.find(c=>c.starId==='hoa_tinh'&&c.palaceId==='phuc_duc').releasedUnitIds,['P2:hoa_tinh:phuc_duc:1']);
 assert.equal(r.totals.contextualCanonicalUnits,SUPPORTING_CAMPAIGN_CANONICAL_UNITS);assert.equal(r.totals.contextualReleasedUnits,SUPPORTING_CAMPAIGN_RELEASED_UNITS);
 assert.throws(()=>buildSupportingCampaign(mutate(x=>x.compiledSourceUnits.push(x.compiledSourceUnits[0]))),/Duplicate compiled source unit/);
 assert.throws(()=>buildSupportingCampaign(mutate(x=>x.compiledSourceUnits[0].starId='unknown')),/Compiled source identity/);
});


test('Tue Cai and female Tuong source successors keep original proposal scope, typed readiness and host identities separate',()=>{
 const r=buildSupportingCampaign(input),cell=star=>r.cells.find(c=>c.starId===star&&c.palaceId==='menh');
 const claims=r.contextualClaims.filter(c=>['SUP-CONTEXT:thai_tue:menh:T1-3.58-14','SUP-CONTEXT:tuong_quan:menh:T1-3.67-9'].includes(c.id));
 assert.equal(claims.length,2);assert.equal(r.totals.contextualAuthoredPrivateProposals,9);
 assert.equal(r.totals.contextualCompiledSourceUnits,13);assert.equal(r.totals.contextualSourceLocatedCells,11);
 for(const star of ['thai_tue','tuong_quan']){
  const claim=claims.find(c=>c.starIds.includes(star));
  assert.deepEqual(claim.starIds,[star]);assert.deepEqual(claim.palaceIds,['menh']);
  assert.equal(claim.scope,'PRIVATE_SOURCE_PROPOSAL_NOT_REGISTERED');assert.equal(claim.operandBinding,'SOURCE_SCOPED_PROPOSAL_NOT_REGISTERED');
  assert.ok(claim.evidence.length>=2);assert.deepEqual(cell(star).privateCompiledUnitIds,[`P2:${star}:menh:1`]);
  assert.deepEqual(cell(star).canonicalUnitIds,[`P2:${star}:menh:1`]);assert.deepEqual(cell(star).releasedUnitIds,[`P2:${star}:menh:1`]);
 }
 assert.deepEqual(claims.find(c=>c.starIds[0]==='thai_tue').cohostStarIds,['hoa_cai']);
 assert.deepEqual(claims.find(c=>c.starIds[0]==='tuong_quan').cohostStarIds,[]);
 assert.deepEqual(cell('hoa_cai').sourceClaimIds,[],'Hoa Cai context/cohost does not become a host-cell claim');
});


test('Luu Ha sex clauses and Luu Pha primitive share existing cells without profile or formation promotion',()=>{
 const r=buildSupportingCampaign(input),cell=star=>r.cells.find(c=>c.starId===star&&c.palaceId==='menh');
 const claims=r.contextualClaims.filter(c=>c.privateProposalPointer?.file.includes('/luu-ha-pha-toai-context/'));
 assert.equal(claims.length,3);assert.equal(r.totals.contextualAuthoredPrivateProposals,9);
 assert.equal(r.totals.contextualCompiledSourceUnits,13);assert.equal(r.totals.contextualSourceLocatedCells,11);
 assert.deepEqual(claims.map(c=>c.starIds),[['luu_ha'],['luu_ha'],['pha_toai']]);
 assert.deepEqual(claims.map(c=>c.cohostStarIds),[[],[],['luu_ha']]);
 for(const c of claims){
  assert.deepEqual(c.palaceIds,['menh']);assert.equal(c.scope,'PRIVATE_SOURCE_PROPOSAL_NOT_REGISTERED');
  assert.equal(c.operandBinding,'SOURCE_SCOPED_PROPOSAL_NOT_REGISTERED');
  assert.deepEqual(c.requiredCalculationIdentity,{luuHaTable:'t1-tan-bien-8-31'});assert.equal(c.evidence.length,3);
 }
 assert.deepEqual(cell('luu_ha').privateCompiledUnitIds,['P2:luu_ha:menh:1','P2:luu_ha:menh:2']);
 assert.deepEqual(cell('pha_toai').privateCompiledUnitIds,['P2:pha_toai:menh:1']);
 for(const star of ['luu_ha','pha_toai']){
  assert.deepEqual(cell(star).canonicalUnitIds,star==='luu_ha'?['P2:luu_ha:menh:1','P2:luu_ha:menh:2']:['P2:pha_toai:menh:1']);assert.deepEqual(cell(star).releasedUnitIds,star==='luu_ha'?['P2:luu_ha:menh:1','P2:luu_ha:menh:2']:['P2:pha_toai:menh:1']);
  assert.equal(cell(star).executionStatus,'REGISTERED_UNVERIFIED');
 }
 assert.equal(r.totals.contextualRuntimeAuthorized,'NOT_EVALUATED');assert.equal(r.totals.contextualReleasedUnits,SUPPORTING_CAMPAIGN_RELEASED_UNITS);
});
