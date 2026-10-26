import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import {resolve} from 'node:path';
import {HERE,ROOT,DIR,P2,read,authored,build,serialize,materialize,pointer,resolveRef,inventory,ringControls} from './build.mjs';
import {validate,validateAuthored,nodeAt} from './validate.mjs';
const a=authored(),d=build(),copy=x=>structuredClone(x);
test('source and proposal validation retains every priority blocker',()=>assert.deepEqual(validate(d),{sectionUnits:13,rb607Units:2,specOnlyUnits:11,unrecoveredFullAsts:3,rulings:5,contractProposals:5,activatedUnits:0,sourceSpans:12}));
test('deterministic generation and committed matrix',()=>{assert.equal(serialize(build()),readFileSync(resolve(HERE,'unblocking.json'),'utf8'));assert.equal(inventory(d),readFileSync(resolve(HERE,'ISSUE_INVENTORY.md'),'utf8'));});
for(const[name,mutate]of[
 ['publication',x=>x.publication='RELEASED'],
 ['expert claim',x=>x.traditionalValidation='EXPERT_REVIEWED'],
 ['owner hold',x=>x.ownerDecisionsNotTaken.pop()],
 ['source authentication',x=>x.sources[0].sourceAuthentication='AUTHENTICATED'],
 ['source class',x=>x.sources[11].evidenceClass='INDEPENDENT_CLASSICAL_PRIMARY'],
 ['wrong existing source binding',x=>x.rulings[0].sourceEvidence=['J2-577']],
 ['quoted text',x=>x.sources[0].original+=' invented'],
 ['coherent source relocation',x=>{x.sources[0]={...x.sources[1],evidenceId:'J2-147'};}],
 ['section omission',x=>x.sectionAnchors.pop()],
 ['invented section host',x=>x.sectionAnchors[0].proposedAnchor.hostStarId='tu_vi'],
 ['wrong symbolic subject',x=>x.sectionAnchors[3].proposedAnchor.subjectStars=['tu_vi']],
 ['section source rebinding',x=>x.sectionAnchors[0].sourceEvidence=['J2-817']],
 ['changed clause',x=>x.sectionAnchors[0].clause='generic favourable reading'],
 ['changed inherited expectation',x=>x.sectionAnchors[0].ref001Expected='APPLIES'],
 ['section activation',x=>x.sectionAnchors[0].executionReadiness='EXECUTABLE'],
 ['anchor oracle promotion',x=>x.sectionAnchors[0].witnessRequirements.evidenceClass='INDEPENDENT_NATAL_ORACLE'],
 ['amendment adopted',x=>x.amendments[0].status='APPROVED'],
 ['synthesis versus source scope',x=>x.amendments[0].proposal.newUnitScope='PALACE_SYNTHESIS'],
 ['unknown amendment',x=>x.sectionAnchors[0].amendmentRefs=['UNKNOWN']],
 ['wrong-valid node path',x=>x.rulings[0].nodeTargets[0].path='$.items[1]'],
 ['missing D1 hold',x=>x.amendments[2].blockedUntil=['OTHER']],
 ['wrong-valid decision unit',x=>x.decisionPackages[0].impactedUnitIds[0]='P2:thien_co:tu_tuc:4a'],
 ['wrong-valid amendment source',x=>x.amendments[2].sourceEvidence=['J2-577']],
 ['wrong node path',x=>x.rulings[0].nodeTargets[0].path='$.items[99]'],
 ['node target wrong unit',x=>x.rulings[0].nodeTargets[0].unitId='CSI-v1-thien_phu-menh-16'],
 ['fabricated inserted gate',x=>x.rulings[2].nodeTargets[0].sourceToken='invented'],
 ['CSI16 wrong locator',x=>x.rulings[1].recoveredLocator.startLine=249],
 ['CSI16 wrong literal',x=>x.rulings[1].recoveredLocator.literalClause='六親相背'],
 ['CSI16 nonempty contradictory honours gate',x=>x.rulings[1].proposedTextParts[1].conditionRequirement='Only native_sex female and Thiên Phủ present; no Tử Vi relation is required.'],
 ['CSI16 typed honours gate deleted',x=>x.rulings[1].proposedTextParts[1].requiredConditions.pop()],
 ['CSI16 lost honours condition',x=>x.rulings[1].proposedTextParts[1].conditionRequirement=''],
 ['CSI16 old KIN label promoted',x=>x.rulings[1].proposedTextParts[0].proposedDomains=['KIN']],
 ['changes expectations',x=>x.rulings[0].existingExpectations='CHANGED'],
 ['SPEC_ONLY lost',x=>x.specOnly.pop()],
 ['SPEC_ONLY execution',x=>x.specOnly[0].disposition='EXECUTABLE'],
 ['SPEC_ONLY reason changed',x=>x.specOnly[0].recordedReasonCode='READY'],
 ['claims full AST recovered',x=>x.fullAstGaps[0].status='RECOVERED'],
 ['drops full AST gap',x=>x.fullAstGaps.pop()],
 ['invented RB607 positive',x=>x.rulings[0].witnessRequirements.positive='NATAL_CHART_AVAILABLE'],
 ['wrong ring solutions',x=>x.structuralProof.coLuongSolutions.cohostBranchIndices=[2,8]],
 ['ring natal oracle promotion',x=>x.structuralProof.evidenceClass='INDEPENDENT_ORACLE'],
 ['ring formula change',x=>x.structuralProof.equations.thien_luong='z-1'],
 ['decision approval',x=>x.decisionPackages[0].status='APPROVED'],
 ['decision activation',x=>x.decisionPackages[0].activeOption='B'],
 ['unknown impacted unit',x=>x.decisionPackages[0].impactedUnitIds.push('FAKE')],
 ['unseen C2 report claimed',x=>x.reportAvailability.newerC2Report='RECONCILED'],
 ['score',x=>x.score=7]
])test('reject authored mutation: '+name,()=>{const x=copy(a);mutate(x);assert.throws(()=>validateAuthored(x));});
for(const[name,mutate]of[
 ['execution authorization',x=>x.executionAuthorization='GRANTED'],
 ['wrong-valid pointer',x=>x.unitRefs.find(u=>u.p2).p2=x.unitRefs.filter(u=>u.p2)[1].p2],
 ['dropped lineage',x=>x.lineage.pop()],
 ['stale hash',x=>x.inputs[0].sha256='0'.repeat(64)],
 ['duplicate input',x=>x.inputs.push(x.inputs[0])],
 ['dropped unit link',x=>x.unitRefs.pop()],
 ['source issue omitted',x=>x.specOnly.pop()]
])test('reject projection mutation: '+name,()=>{const x=copy(d);mutate(x);assert.throws(()=>validate(x));});
test('ring proof is exhaustive over12 reported Tử Vi positions, not engine output',()=>{
 const rows=ringControls(),pair=rows.filter(r=>r.co===r.luong);assert.deepEqual(pair.map(r=>r.co),[4,10]);assert.equal(rows.some(r=>r.co===r.luong&&[2,8].includes(r.co)),false);assert.equal(rows.some(r=>r.liem===r.dong),false);
});
test('own-property pointers and paths reject prototype/escape/missing nodes',()=>{assert.throws(()=>pointer({},'/constructor'));assert.throws(()=>pointer({},'/toString'));assert.throws(()=>pointer({'a~3':1},'/a~3'));assert.throws(()=>nodeAt({},'$.__proto__'));assert.throws(()=>resolveRef({...d.unitRefs.find(u=>u.p2).p2,path:'docs/../../etc/passwd'},d.inputs));});
test('lossless expansion preserves recorded ASTs, conditions, peers, witnesses and historical corrections',()=>{
 const x=materialize(d),p2=read(P2);for(const u of x.unitRefs)if(u.p2)assert.deepEqual(u.p2.value,p2.units.find(v=>v.unitId===u.unitId));
 assert.equal(x.unitRefs.find(u=>u.unitId==='CSI-v1-thien_phu-menh-16').p2.value.clause,null);
 assert.deepEqual(x.lineage.find(r=>r.reference.path.endsWith('reconciliation.authored.json')).value,read('docs/knowledge/research/v3-p4-ref001-palace-dossiers/reconciliation.authored.json'));
});
test('CLI piped expansion completely drains stdout',()=>{const r=spawnSync(process.execPath,[resolve(HERE,'build.mjs'),'--expanded'],{cwd:ROOT,encoding:'utf8',maxBuffer:24*1024*1024});assert.equal(r.status,0,r.stderr);assert.equal(r.stdout,serialize(materialize(d)));});
