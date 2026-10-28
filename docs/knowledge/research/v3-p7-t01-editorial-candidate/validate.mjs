import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {dirname, resolve} from 'node:path';
import {fileURLToPath, pathToFileURL} from 'node:url';
import {expectedOn} from '../../../../backend/test/fixtures/b3Utc7References.mjs';
const here=dirname(fileURLToPath(import.meta.url)), root=resolve(here,'../../../..');
const read=(p)=>JSON.parse(readFileSync(resolve(here,p),'utf8'));
export const sha=b=>createHash('sha256').update(b).digest('hex');
const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const fixed=[['REF001-2029','REF001','2029-07-01',2029,9,9,'MATCH'],['REF001-2024','REF001','2024-07-01',2024,9,4,'NO_MATCH'],['PT-2022','F02-F03-PT','2022-07-01',2022,2,2,'MATCH'],['PT-2023','F02-F03-PT','2023-07-01',2023,2,3,'NO_MATCH']];
// Compact evidence gate, not a temporal interpretation evaluator. Returns failures.
export function validate({controls=read('controls.authored.json'), editorialBytes=readFileSync(resolve(here,'editorial.authored.json')), attestation=read('semantic-attestation.authored.json'), sourceBinding=read('source-binding.authored.json'), fileReader=p=>readFileSync(resolve(root,p))}={}) {
 const errors=[]; const require=(ok,msg)=>{if(!ok)errors.push(msg)};
 const actual=controls.controls.map(x=>[x.id,x.chart,x.date,x.lunarYear,x.menh,x.pointer,x.expected]);
 require(eq(actual,fixed),'fixture identity, year, physical Mệnh, pointer or expected result drift');
 require(controls.controls.every(x=>x.expected===(x.menh===x.pointer?'MATCH':'NO_MATCH')),'predicate expectation inconsistent');
 require(eq(controls.boundary,[{date:'2024-02-09',lunarYear:2023,pointer:3},{date:'2024-02-10',lunarYear:2024,pointer:4}]),'Tết boundary drift');
 for(const row of controls.boundary) {const reference=expectedOn(row.date); require(reference.certainty==='DECIDED' && reference.lunar.year===row.lunarYear, 'DE441 Tết year disagreement');}
 require(eq(controls.profile,{source:'QUANSHU_MING_QING',calculation:'quanshu-ming-qing-year-branch-palace-v1',periodKind:'LUU_THAI_TUE',branchConvention:'TY_ZERO_BASED'}),'profile drift');
 require(eq(controls.exclusion,{op:'none_stated',truth:'NO_MATCH'}),'exclusion must be known false');
 const rows=JSON.parse(fileReader('docs/knowledge/research/v3-p7-contract-and-source-hardening/status-contract.authored.json')).rows;
 require(eq(controls.statusRows,rows) && rows.length===8,'status precedence drift');
 require(eq(controls.counterfactual,{authoredAlternatives:[],missingAlternative:'SIDE_AWARE_NEUTRALIZE',sourceStatedRewritesAllowed:false}),'counterfactual policy drift');
 require(eq(controls.ruleE,{peerEffect:'DECLARED',functionOverlap:'EXPLICIT',unknownOverlap:'UNRESOLVED',crossLayerPeersPreserved:true}),'Rule E drift');
 require(eq(controls.authorization,{status:'PROPOSED',ownerDecision:'OPEN',method:'NONE',publication:'WITHHELD',releaseDigest:null}),'unauthorized release');
 require(controls.engineObservations.length===0,'engine observations require a separate evidence artifact');
 const pins=[['docs/knowledge/research/v3-p7-temporal-domain/sources.authored.json','af9763f5f0e2c032aeb55b82c0895ad969eb4c5d3f5ecd2f213f003ed2a06627'],['docs/knowledge/research/juan3-palace/tai-ziwei-fubi-candidate/derived-juan3.txt','bc1a8d8f3d124c06c3845b6a687149bd9900f06b97d86db202b6016dfeffe35b'],['docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_juan5a_I.txt','5d76db4cf5f4bd57b6dcb47d9dcdbbe94c35691d7af7c70c07e5e75841b26198'],['docs/knowledge/research/fortune/ziwei-quanshu-juan2-annual-stars.txt','402e471c4329b5119831c84ccf40e8e6694d07d607d148d85c338a348991d24c'],['docs/knowledge/research/v3-p7-contract-and-source-hardening/status-contract.authored.json','5309251a113db6a8fd5170a8f4858cc11dc5a50bd32df6a7ffe1137adfad9990'],['docs/knowledge/research/v3-p7-contract-and-source-hardening/source-refs.json','e52868f7ca3b12268d13f1e4d75a2da717b4dd6331d35d1ce3c18075a38a3d93'],['docs/knowledge/research/v3-p7-d7-annual-ma-readiness/t01.authored.json','f58011cb5581260eeb1631e75eb8ae7113b22ec38fd7890b040bae3c3e2d7111']];
 require(eq(controls.sourcePins.map(x=>[x.path,x.sha256]),pins),'baseline source pins drift');
 for(const [p,h] of pins) {try {require(sha(fileReader(p))===h,`source bytes drift: ${p}`)} catch {errors.push(`missing source: ${p}`)}}
 const inherited=JSON.parse(fileReader(pins[0][0])), references=JSON.parse(fileReader(pins[5][0]));
 require(sourceBinding.clause==='太歲在命宮行者禍福尤緊','source clause drift');
 const t01=JSON.parse(fileReader(pins[6][0]));
 for(const field of ['predicate','exclusion','binding','meaning']) require(eq(sourceBinding[field],t01[field]),`frozen T01 ${field} drift`);
 const q=sourceBinding.qualifications;
 require(q?.precedingInstruction==='凡太歲看三方對照星辰吉兇何如以定禍福' && q?.followingQingExample==='如命在子宮太歲到子，又癸生人逢吉則吉逢兇則兇。' && q?.attachmentUncertainty==='GENERAL_CLAUSE_VS_GUI_EXAMPLE_ATTACHMENT_DISCLOSED','source qualifications or example drift');
 require(q?.retainedReading==='General emphasis clause; following Zi/Gui example is not encoded as a birth-stem restriction.' && q?.unresolvedBehavior==='If the attachment/operand meaning cannot be resolved under future adopted semantics, retain an UNRESOLVED semantic leaf; never invent a Gui-only gate.' && q?.threeDirections==='Required context for judging good/bad fortune, not a hidden auspicious-star gate on the narrow equality; no roster/grade is defined here.','qualified reading drift; manual reassessment required');

 require(eq(sourceBinding.sourceRecords.map(r=>r.id),['Q-TAISUI','W1-TAISUI','Q-HEADINGS','Q-ANNUAL']),'source record list drift');
 for(const rec of sourceBinding.sourceRecords) {
   const original=inherited.find(r=>r.id===rec.id), ref=references.find(r=>r.id===rec.id);
   require(!!original && Object.entries(original).every(([k,v])=>eq(rec[k],v)),`inherited source metadata drift: ${rec.id}`);
   require(eq(rec.inheritedReference,ref),`inherited reference drift: ${rec.id}`);
   const pin=pins.find(([p])=>p===rec.path);
   require(!!pin && rec.fileSha256===pin[1],`source file pin drift: ${rec.id}`);
   if(pin) {try {const raw=fileReader(rec.path).toString('utf8').replace(/\r\n/g,'\n'); const lines=raw.split('\n'); const span=lines.slice(rec.startLine-1,rec.endLine).join('\n'); require(span===rec.retainedText && sha(Buffer.from(span))===rec.lfSha256,`source LF span drift: ${rec.id}`);} catch {errors.push(`source LF span unavailable: ${rec.id}`)}}
 }
 require(sha(editorialBytes)===attestation.researchInputSha256,'editorial bytes changed; manual semantic reassessment required');
 require(attestation.kind==='MANUAL_SEMANTIC_RESEARCH_ATTESTATION' && attestation.releaseApproval===false,'semantic attestation invalid');
 let editorial; try {editorial=JSON.parse(editorialBytes)} catch {errors.push('editorial JSON invalid'); return errors}
 require(eq(editorial.meaning,{valence:'MIXED',claimKind:'EMPHASIS_ONLY',legacyPolarity:'MIXED_EMPHASIS',eventTiming:null,fortuneVerdict:null}),'meaning scope changed');
 require(editorial.authorization?.publication==='WITHHELD' && editorial.authorization?.method==='NONE' && editorial.authorization?.execution==='NONE' && editorial.authorization?.ownerDecision==='OPEN' && editorial.authorization?.releaseDigest===null,'editorial authorization drift');
 for(const m of editorial.sentenceMappings ?? []) require(sha(Buffer.from(m.textVi,'utf8'))===m.sha256,`sentence mapping digest drift: ${m.id}`);
 require((editorial.sentenceMappings ?? []).length>0,'missing sentence mappings');
 for(const [field,value] of Object.entries(editorial.editorial ?? {})) {const mapped=editorial.sentenceMappings.filter(m=>m.field===field).sort((a,b)=>a.index-b.index).map(m=>m.textVi); require(eq(Array.isArray(value)?value:[value],Array.isArray(value)?mapped:[mapped.join(' ')]),`sentence mapping coverage drift: ${field}`);}
 try {require(sha(fileReader(editorial.sourceBindingPath))===editorial.sourceBindingFileSha256,'source binding bytes drift')} catch {errors.push('source binding missing')}
 return errors;
}
if(process.argv[1] && import.meta.url===pathToFileURL(resolve(process.argv[1])).href){const e=validate(); if(e.length){console.error(e.join('\n'));process.exitCode=1}else console.log('PASS: authored research controls and input pins (no release authorization)');}

// Synthetic attack probe for a trusted observation envelope; no general calendar or IU evaluator.
// Caller supplies separately established trusted facts, never values asserted by the observation.
export function checkObservation(trusted, observed) {
 if (observed.yearCertainty!=='DECIDED' || observed.lunarYear==null || observed.menh==null || observed.pointer==null) return 'NOT_EVALUABLE';
 for(const key of ['chartId','revision','contextId','periodId','source','calculation','periodKind','branchConvention','lunarYear','menh','pointer']) if(observed[key]!==trusted[key]) return 'REJECT_BINDING';
 if (observed.pointer!==observed.menh) return 'NO_MATCH';
 if (observed.sourceAttachment==='UNRESOLVED') return 'UNRESOLVED';
 return 'MATCH';
}
