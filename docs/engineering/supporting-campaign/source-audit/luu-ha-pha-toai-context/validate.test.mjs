import test from 'node:test';
import assert from 'node:assert/strict';
import {validate,read} from './validate.mjs';
import {DIR} from './build-controls.mjs';
const mutate=(file,fn)=>path=>{const text=read(path);if(path!==DIR+'/'+file)return text;const value=JSON.parse(text);fn(value);return JSON.stringify(value);};
test('complete source and eight real natal geometry controls reproduce without interpretation promotion',()=>assert.deepEqual(validate(),{sourceFiles:2,privateProposals:3,preciseCells:2,engineCastControls:8,newCanonicalRegistrations:0,editorialApprovals:0,released:0,formationLabel:'UNRESOLVED_D2_OPEN',requiredTable:'t1-tan-bien-8-31'}));
test('source bytes and physical whitespace stay hash-bound',()=>{for(const suffix of [' ', '\n','changed'])assert.throws(()=>validate(path=>read(path)+(path.endsWith('t1-section-3.54.txt')?suffix:''),{verifyEngine:false}),/SOURCE_HASH/);});
test('male/female distinction, pair geometry, table identity and adverse meaning cannot be silently changed',()=>{
 const changes=[p=>p.records[0].predicateProposal.items[1].sex='female',p=>p.records[2].cohostStarIds=[],p=>delete p.records[0].requiredCalculationIdentity,p=>p.records[1].valenceProposal.value='FAVOURABLE',p=>p.records[1].editorial.textVi='Một lời tốt lành',p=>p.records[2].unresolvedTerms[0].status='RESOLVED'];
 for(const change of changes)assert.throws(()=>validate(mutate('candidates.authored.json',change),{verifyEngine:false}),/DEFINITION_PIN/);
});
test('false source authentication, editorial approval, release and independent-oracle promotions are rejected',()=>{
 for(const [file,change]of [['sources.json',s=>s.sourceAuthentication='AUTHENTICATED'],['sources.json',s=>s.rights='CLEARED'],['candidates.authored.json',p=>p.records[0].status.publication='RELEASED'],['candidates.authored.json',p=>p.records[1].status.editorialReview='APPROVED'],['engine-controls.json',c=>c.observations[0].class='INDEPENDENT_NATAL_ORACLE']])assert.throws(()=>validate(mutate(file,change),{verifyEngine:false}),/DEFINITION_PIN/);
});
