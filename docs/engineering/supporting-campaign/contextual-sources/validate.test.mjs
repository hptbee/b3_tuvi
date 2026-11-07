import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {validateContextualSources,DIR,root} from './validate.mjs';
const read=path=>fs.readFileSync(root+path,'utf8').replace(/\r\n/g,'\n');
const mutated=(name,edit)=>path=>{const text=read(path);if(path!==DIR+'/'+name)return text;const value=JSON.parse(text);edit(value);return JSON.stringify(value);};
test('exact source spans, all28 baseline dispositions and five real engine casts validate',()=>{
 assert.deepEqual(validateContextualSources(),{sourceCaptures:3,privateContextualProposals:2,baselineUnregisteredAudited:28,engineCastControls:5,newCanonical:0,newApprovals:0,newReleased:0});
});
test('changed original source bytes fail even when the source JSON is untouched',()=>{
 assert.throws(()=>validateContextualSources(path=>path.endsWith('/evidence/t1-khoc-hu.txt')?read(path).replace('Thận suy','Thận tốt'):read(path)),/SOURCE_HASH/);
});
test('wrong-record source substitution cannot turn the Hư passage into Khốc evidence',()=>{
 assert.throws(()=>validateContextualSources(mutated('candidates.authored.json',p=>p.records[0].sourceEvidence=p.records[1].sourceEvidence)),/DEFINITION_PIN/);
});
test('dropping context, inventing true operands or promoting to runtime/release are rejected',()=>{
 const edits=[p=>p.records[0].sourceContextEvidence=[],p=>p.records[0].predicateProposal.children.pop(),p=>p.records[0].predicateProposal.children[1].kind='TRUE',p=>p.records[0].status.publication='RELEASED',p=>p.records[0].status.editorialReview='APPROVED',p=>p.newCanonicalRecords=2];
 for(const edit of edits)assert.throws(()=>validateContextualSources(mutated('candidates.authored.json',edit)),/DEFINITION_PIN/);
});
test('digest changes or unqualified medical claims require a reviewed successor',()=>{
 for(const edit of[p=>p.records[0].editorial.textVi='Bạn bị bệnh phổi.',p=>p.records[0].editorialDigest='0'.repeat(64)])assert.throws(()=>validateContextualSources(mutated('candidates.authored.json',edit)),/DEFINITION_PIN/);
});
test('missing baseline identity, false canonical registration and invented engine truth fail',()=>{
 assert.throws(()=>validateContextualSources(mutated('unregistered-audit.json',p=>p.rows.pop())),/DEFINITION_PIN/);
 assert.throws(()=>validateContextualSources(mutated('unregistered-audit.json',p=>p.rows[0].baselineCanonical='REGISTERED')),/DEFINITION_PIN/);
 assert.throws(()=>validateContextualSources(mutated('engine-controls.json',p=>p.observations[0].structuralMatch=false)),/DEFINITION_PIN/);
});
