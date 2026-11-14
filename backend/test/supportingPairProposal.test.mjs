// Private pair proposal only: strict source/content checks cannot register a star or approve a meaning.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {ROOT,DIR,prepareSupportingPair,writeSupportingPairHandoff} from '../../scripts/release/prepare-supporting-pair-proposal.mjs';
import {SUPPORTING_STAR_IDS,supportingPublicContentProblems,contentDigestOf} from '../src/knowledge/stars/supportingStarContent.js';
import {defaultSupportingStarRelease} from '../src/knowledge/stars/supportingStarRelease.js';
import {readSupportingInputs,deriveSupportingStarRelease} from '../scripts/buildStarRelease.mjs';
const prepared=prepareSupportingPair(),authoredPath=DIR+'/candidate.authored.json';
function copied(t){const root=fs.mkdtempSync(path.join(os.tmpdir(),'supporting-pair-'));t.after(()=>fs.rmSync(root,{recursive:true,force:true}));for(const p of new Set([authoredPath,...Object.values(prepared.proposal.sources).map(s=>s.path)])){const to=path.join(root,p);fs.mkdirSync(path.dirname(to),{recursive:true});fs.copyFileSync(path.join(ROOT,p),to);}return root;}
function change(root,mutate){const p=path.join(root,authoredPath),d=JSON.parse(fs.readFileSync(p));mutate(d);fs.writeFileSync(p,JSON.stringify(d));}

test('one pair-only proposal reuses V1 content derivation; all digests are deterministic and non-granting',()=>{
 assert.deepEqual(prepareSupportingPair(),prepared);assert.deepEqual(supportingPublicContentProblems(prepared.publicContent),[]);assert.equal(contentDigestOf(prepared.publicContent),prepared.handoff.contentDigest);
 assert.deepEqual(prepared.handoff,JSON.parse(fs.readFileSync(path.join(ROOT,DIR,'handoff.generated.json'))));assert.equal(prepared.handoff.publicationIdentity,null);assert.equal(prepared.handoff.contractReadiness,'BLOCKED_PAIR_CONTRACT');assert.equal(prepared.handoff.canonicalVerification,'NOT_REGISTERED');assert.equal(prepared.handoff.releasePermission,'NONE');
 assert.equal(prepared.proposal.record.editorial.sourceTextVisibleToAuthor,true);assert.equal(prepared.handoff.editorialReview,'NOT_PERFORMED');assert.equal(prepared.handoff.publication,'WITHHELD');
});
test('a changed source, wrong source label/line, unavailable source or forged locator fails closed',t=>{
 for(const mutate of [d=>d.sources['Q2-GENERAL'].lfSha256='0'.repeat(64),d=>d.sources['Q2-GENERAL'].startLine=449,d=>d.sources['Q2-CLASS'].path='../../etc/passwd',d=>d.record.themes[0].evidence[0].lfSha256='0'.repeat(64),d=>d.sources['Q3-CONDITIONAL'].family='INDEPENDENT_WITNESS',d=>d.sources['Q2-CLASS'].family='INDEPENDENT_CONFIRMED',d=>d.sources['Q2-CLASS'].witnessKind='human_image_verified',d=>d.sources['M3-CLASS'].witnessKind='human_verified']){const root=copied(t);change(root,mutate);assert.throws(()=>prepareSupportingPair(root),undefined,mutate.toString());}
 const root=copied(t),p=path.join(root,prepared.proposal.sources['Q2-GENERAL'].path);fs.appendFileSync(p,'changed');assert.throws(()=>prepareSupportingPair(root));fs.rmSync(p);assert.throws(()=>prepareSupportingPair(root));
});
test('single-star duplication, invented approval and executable or public identity cannot be smuggled into the proposal',t=>{
 for(const mutate of [d=>d.record.starId='thien_khoi',d=>d.record.condition={op:'true'},d=>d.execute=true,d=>d.record.conditions[0].op='true',d=>d.record.starIds=['thien_khoi'],d=>d.publicationIdentity='supporting-stars-v1.thien_khoi',d=>d.contractReadiness='ADOPTED',d=>d.record.status.publication='RELEASED',d=>d.record.status.editorialApproval='APPROVED',d=>d.record.themes.find(t=>t.key==='learning_limit').polarity='favourable',d=>d.record.excludedScopes=d.record.excludedScopes.filter(s=>s.kind!=='interaction_execution'),d=>d.record.gaps=[],d=>d.record.identity.evidence=[],d=>d.record.themes[0].evidence=[{}],d=>d.record.themes[0].evidence=[null],d=>d.record.themes[0].evidence=['Q2-GENERAL'],d=>delete d.record.themes[0].evidence[0].source,d=>d.record.themes.forEach(t=>delete t.evidence),d=>d.record.disputedReadings[0].evidence=[],d=>d.record.excludedScopes[0].evidence=[],d=>d.record.editorial.sourceTextVisibleToAuthor=false]){const root=copied(t);change(root,mutate);assert.throws(()=>prepareSupportingPair(root),undefined,mutate.toString());}
});
test('editorial revisions change content/proposal digests and source revisions change provenance; no review transfers',t=>{
 const root=copied(t);change(root,d=>{d.record.editorial.limitationsVi.push('Bản nháp này chưa được đăng ký để review phát hành.');d.record.editorial.version='supporting-khoi-viet-proposal/2';});const next=prepareSupportingPair(root);
 assert.notEqual(next.handoff.contentDigest,prepared.handoff.contentDigest);assert.notEqual(next.handoff.proposalDigest,prepared.handoff.proposalDigest);assert.equal(next.handoff.sourceRevision,prepared.handoff.sourceRevision);assert.equal(next.handoff.releasePermission,'NONE');
 const other=copied(t);change(other,d=>d.record.conditions[0].summaryEn+=' Source reading remains unresolved.');const changed=prepareSupportingPair(other);assert.notEqual(changed.handoff.sourceRevision,prepared.handoff.sourceRevision);assert.notEqual(changed.handoff.proposalDigest,prepared.handoff.proposalDigest);
});
test('adverse qualification, source differences and original sex/scope limitations remain in the Vietnamese draft',()=>{
 const e=prepared.proposal.record.editorial;assert.match(e.unfavourableVi[0],/không thành văn chương tú sĩ/);assert.match(e.unfavourableVi[0],/thầy/);assert.match(e.unfavourableVi[1],/cố tật/);assert.match(e.unfavourableVi[1],/không phải chẩn đoán/);assert.match(e.conditionsVi[1],/nữ mệnh/);assert.match(e.conditionsVi[1],/vợ tể tướng/);assert.match(e.conditionsVi[1],/gặp hung sát cũng chủ phú quý/);assert.match(e.conditionsVi[0],/chưa xác định chắc cần một hay cả hai sao/);
 assert.ok(e.disputesVi.some(s=>s.includes('Canh')&&s.includes('Ngọ/Dần')&&s.includes('Sửu/Mùi')));assert.equal(prepared.proposal.sources['Q2-GENERAL'].family,prepared.proposal.sources['Q3-CONDITIONAL'].family);
});
test('proposal cannot expand canonical library, individual meanings or public runtime',()=>{
 assert.equal(SUPPORTING_STAR_IDS.length,12);for(const id of [prepared.handoff.recordId,'khoi_viet']){assert.equal(SUPPORTING_STAR_IDS.includes(id),false);assert.equal(defaultSupportingStarRelease.entry(id),null);}
 // Thiên Khôi / Thiên Việt are canonical only through their own OD-SUP-KV-01 registration (supporting-khoi-viet-joint),
 // never through this pair proposal: the served content is that registration's record, not the proposal's draft.
 const canonicalRecords=JSON.parse(readSupportingInputs().packet).records;
 for(const id of prepared.handoff.starIds){assert.equal(SUPPORTING_STAR_IDS.includes(id),false);const r=canonicalRecords.find(x=>x.recordId==='supporting-stars-v1.'+id);
  assert.match(r.editorialVersion,/^supporting-khoi-viet-joint\./,id);assert.notEqual(r.contentDigest,prepared.handoff.contentDigest,id);}
 // Publication of the canonical records comes only from the release evaluator over committed inputs; the pair proposal adds nothing.
 const eligible=new Set(deriveSupportingStarRelease(readSupportingInputs()).evaluation.records.filter(r=>r.eligible).map(r=>r.starId));
 for(const id of SUPPORTING_STAR_IDS){const entry=defaultSupportingStarRelease.entry(id);assert.equal(entry.publication.state,eligible.has(id)?'released':'withheld',id);assert.equal(Object.hasOwn(entry,'content'),eligible.has(id),id);}
 assert.deepEqual(defaultSupportingStarRelease.releasedStarIds(),defaultSupportingStarRelease.releasedStarIds().filter(id=>eligible.has(id)));assert.equal(defaultSupportingStarRelease.releasedStarIds().length,eligible.size);
});


// Windows junctions exercise real reparse-point rejection without requiring file-symlink privilege.
const linkForFixture=(target,link,directory=false,dangling=false)=>fs.symlinkSync(!dangling&&process.platform==='win32'&&!directory?path.dirname(target):target,link,process.platform==='win32'?'junction':directory?'dir':'file');
test('handoff regeneration is repeatable and refuses symlink, dangling-link, hardlink and ancestor redirection',t=>{
 const root=copied(t),target=path.join(root,DIR,'handoff.generated.json');writeSupportingPairHandoff(root);const before=fs.readFileSync(target,'utf8');writeSupportingPairHandoff(root);assert.equal(fs.readFileSync(target,'utf8'),before);
 const external=path.join(root,'external.json');fs.writeFileSync(external,'untouched');fs.unlinkSync(target);linkForFixture(external,target);assert.throws(()=>writeSupportingPairHandoff(root));assert.equal(fs.readFileSync(external,'utf8'),'untouched');
 fs.unlinkSync(target);const missing=path.join(root,'must-not-be-created.json');linkForFixture(missing,target,false,true);assert.ok(fs.lstatSync(target).isSymbolicLink());assert.equal(fs.existsSync(target),false);assert.throws(()=>writeSupportingPairHandoff(root));assert.equal(fs.existsSync(missing),false);
 fs.unlinkSync(target);fs.linkSync(external,target);assert.throws(()=>writeSupportingPairHandoff(root));assert.equal(fs.readFileSync(external,'utf8'),'untouched');fs.unlinkSync(target);
 const dir=path.dirname(target),moved=dir+'-moved';fs.renameSync(dir,moved);linkForFixture(moved,dir,true);assert.throws(()=>writeSupportingPairHandoff(root));
});
