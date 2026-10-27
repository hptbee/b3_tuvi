import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {dirname,resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {checkWitnesses} from './source-witness.mjs';
const HERE=dirname(fileURLToPath(import.meta.url)), ROOT=resolve(HERE,'../../../..');
export const sha=x=>createHash('sha256').update(x).digest('hex');
export const read=p=>JSON.parse(readFileSync(resolve(ROOT,p),'utf8'));
export const local=n=>JSON.parse(readFileSync(resolve(HERE,n),'utf8'));
export const IDS=['P2:vu_khuc:thien_di:2','P2:thien_luong:no_boc:2','P2:thien_tuong:quan_loc:5'];
export function pointer(obj,p){assert.match(p,/^\/(?:[^~]|~[01])+$/u);for(const part of p.slice(1).split('/')) {const k=part.replaceAll('~1','/').replaceAll('~0','~');assert.ok(Object.hasOwn(obj,k));obj=obj[k];}return obj;}
export function inputs(){return {sources:local('sources.authored.json'),identities:local('identity-proposals.authored.json'),governance:local('governance.authored.json'),candidates:local('candidates.authored.json'),witnesses:local('witnesses.authored.json'),statementMap:local('statement-map.authored.json'),selection:local('selection.authored.json'),readiness:local('readiness.authored.json')};}
export function validate(data=inputs()) {
 const {sources,identities,governance,candidates,witnesses,statementMap}=data;
 assert.deepEqual(identities.records.map(x=>x.unitId),IDS);
 assert.equal(identities.status,'PROPOSED');
 const sourceIds=new Set();
 for(const s of sources){assert.ok(!sourceIds.has(s.id));sourceIds.add(s.id);assert.match(s.path,/^docs\//);assert.ok(!s.path.includes('..'));const bytes=readFileSync(resolve(ROOT,s.path));if(s.hashMethod==='FULL_FILE_BYTES')assert.equal(sha(bytes),s.sha256);else {assert.equal(s.hashMethod,'LF_SPAN_NO_TERMINAL_LF');assert.equal(sha(bytes),s.fullFileSha256);const lines=bytes.toString('utf8').replaceAll('\r\n','\n').split('\n');const span=lines.slice(s.startLine-1,s.endLine).join('\n');assert.equal(span,s.original);assert.equal(sha(span),s.sha256);assert.equal(s.sourceAuthentication,'UNRESOLVED');assert.equal(s.rights,'UNRESOLVED');assert.equal(s.editionId,'iztro-juan2-2f00e2ab0c80');}}
 for(const p of governance.inputPins)assert.equal(sha(readFileSync(resolve(ROOT,p.path))),p.sha256);
 for(const p of witnesses.sourceRulePins)assert.equal(sha(readFileSync(resolve(ROOT,p.path))),p.sha256Bytes);
 assert.equal(sha(readFileSync(resolve(ROOT,'docs/knowledge/research/v3-p3-source-fixture-verification/derive.mjs'))),'356a16a9c6138b24e1f50fb4da9247c75ea3e87f9e2406425cb7f0150595bece');
 checkWitnesses(witnesses);
 assert.equal(governance.publicationsAuthorizedByThisPacket,0);assert.equal(governance.existingPilot.publication,'WITHHELD');assert.equal(governance.existingPilot.reason,'AI_NO_DECISION');assert.equal(governance.existingPilot.registeredReviewCompleted,false);
 assert.deepEqual(governance.canonicalLibraries.map(x=>x.released),[1,0,0,0]);assert.ok(governance.registeredProfiles.length);
 for(const i of identities.records){const u=pointer(read(i.sourceUnitRef.path),i.sourceUnitRef.pointer);assert.equal(sha(JSON.stringify(u)),i.sourceUnitRef.sha256);assert.equal(u.unitId,i.unitId);assert.equal(i.sourceDefinitionRef.path,i.sourceUnitRef.path);assert.equal(i.sourceDefinitionRef.pointer,i.sourceUnitRef.pointer);assert.equal(i.anchors.hostStarId,u.starId);assert.equal(i.anchors.functionPalaceId,u.palace);assert.deepEqual(i.condition,u.condition);assert.deepEqual(i.exclusion,u.exclusion);assert.equal(i.valence,u.valence);assert.equal(i.proposedToken,'v3u-'+Buffer.from(i.unitId).toString('base64url'));assert.equal(i.proposedRecordId,'v3-interpretation-units.'+i.proposedToken);assert.equal(i.status,'PROPOSED');assert.equal(i.sourceRevision,null);assert.equal(i.editorialVersion,null);assert.equal(i.contentDigest,null);assert.equal(i.registeredReviewCompleted,false);assert.equal(i.publicationAuthorized,false);assert.notEqual(i.proposedToken,governance.existingPilot.token);assert.equal(i.editorialProposalRef.unitId,i.unitId);assert.ok(i.requiredEditorialVersion);}
 assert.equal(new Set(identities.records.map(x=>x.proposedToken)).size,3);
 assert.deepEqual(candidates.candidates.map(x=>x.unitId),IDS);
 for(const c of candidates.candidates){const i=identities.records.find(x=>x.unitId===c.unitId);const u=pointer(read(i.sourceUnitRef.path),i.sourceUnitRef.pointer);assert.equal(c.sourceDefinitionRef.unitId,u.unitId);assert.equal(c.sourceDefinitionRef.path,i.sourceUnitRef.path);assert.deepEqual(c.sourceLocator,u.locator);assert.equal(c.clause,u.clause);assert.equal(c.clauseSha256,sha(c.clause));assert.equal(c.anchors.hostStarId,u.starId);assert.equal(c.anchors.functionPalaceId,u.palace);assert.deepEqual(c.condition,u.condition);assert.deepEqual(c.exclusion,u.exclusion);assert.equal(c.attributes.valence,u.valence);assert.equal(c.publication,'WITHHELD');assert.equal(c.identityState,'PROPOSED');assert.equal(c.registeredReviewCompleted,false);assert.equal(c.publicationAuthorized,false);assert.equal(c.relationships.policy,'NO_UNAPPROVED_PEER_OVERRIDE');assert.equal(c.editorial.relationNoticeVi,c.relationships.disclosureVi);assert.equal(c.editorialVersion,'cohort-vi/1');}

 // All authored material is explicitly reviewed and pinned, including relation disclosures,
 // prose, statement mappings, witness expectations, version and digest recipe. The builder
 // never writes this contract; changing it requires a separate reviewable edit.
 const contract=local('fixed-contract.json');for(const [name,value] of Object.entries(data))assert.equal(sha(JSON.stringify(value)),contract[name],`fixed contract mismatch: ${name}`);
 return {candidates:3,published:false};
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url))console.log(JSON.stringify(validate()));
