import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {validate,validateWitnesses,validateContracts,validateCoverage,deriveSummary,validateNegativeControls} from './validate.mjs';
const read=p=>JSON.parse(readFileSync(new URL(p,import.meta.url)));
const hd=read('huynh-de.authored.json'),tb=read('tai-bach.authored.json'),w=read('witnesses.authored.json');
const copy=structuredClone,sha=s=>createHash('sha256').update(s).digest('hex');
test('pinned source, independent traces and authored contracts',()=>assert.equal(validate(),true));
for(const [name,change] of [
 ['wrong cohost',x=>x[0].main.tham_lang=0],['wrong palace',x=>x[0].palaces.huynh_de=0],['missing operand',x=>delete x[0].main.liem_trinh],['profile change',x=>x[0].trace.profile='T1_P11'],['VCD borrowing',x=>{x[0].palaces.huynh_de=5}],['invented chart',x=>x[0].solar='1993-02-16']
]) test('SYNTHETIC_MUTATION fixture: '+name,()=>{let x=copy(w);change(x);assert.throws(()=>validateWitnesses(x));});
for(const [name,change] of [
 ['wrong cohost',x=>x.candidates[0].condition.args[2].starId='cu_mon'],['wrong palace',x=>x.candidates[0].condition.args[1].palaceId='tai_bach'],['missing operand',x=>x.candidates[0].condition.args.pop()],['wrong profile',x=>x.candidates[0].condition.args[0].edition='other'],['polarity inversion',x=>x.candidates[0].valence='FAVOURABLE'],['invented exclusion',x=>x.candidates[0].exclusion={op:'STAR_ABSENT'}],['source reference',x=>x.candidates[0].source.path='other'],['source clause and refreshed hash',x=>{let s=x.candidates[0].source;s.clause='廉貞同和';s.spanSha256=sha(s.clause)}]
]) test('SYNTHETIC_MUTATION HD: '+name,()=>{let x=copy(hd);change(x);assert.throws(()=>validateContracts(x,tb));});
for(const [name,change] of [
 ['wrong cohost',x=>x.candidates[0].condition.starIds[1]='thien_luong'],['wrong palace',x=>x.candidates[0].condition.target='quan_loc'],['missing unresolved exclusion',x=>x.candidates[0].exclusion=null],['invented tail resolution',x=>x.candidates[2].condition.items[1]={op:'star_present',starId:'dia_khong',target:'tai_bach'}],['polarity inversion',x=>x.candidates[2].valence='FAVOURABLE'],['source reference',x=>x.candidates[0].source.startLine=635],['source clause and refreshed hash',x=>{x.candidates[0].clause='巨門同富足';x.candidates[0].clauseSha256=sha(x.candidates[0].clause)}]
]) test('SYNTHETIC_MUTATION TB: '+name,()=>{let x=copy(tb);change(x);assert.throws(()=>validateContracts(hd,x));});

test('HD full section reference mutation',()=>{let x=copy(hd);x.candidates[0].source.fullPalaceContextPath='other';assert.throws(()=>validateContracts(x,tb));});
test('TB coherently rehashed context mutation',()=>{let x=copy(tb),s=x.candidates[0].source;s.context=s.context.replace('財帛宮','兄弟宮');s.contextSha256=sha(s.context);assert.throws(()=>validateContracts(hd,x));});
test('TB line alias with coherently refreshed hash',()=>{let x=copy(tb),s=x.candidates[0].source;s.lineText='changed';s.lineSha256=sha(s.lineText);s.lineWithLfSha256=sha(s.lineText+'\n');s.spanSha256=s.lineWithLfSha256;assert.throws(()=>validateContracts(hd,x));});
test('TB edition and path aliases mutation',()=>{let x=copy(tb),s=x.candidates[0].source;s.path='other';s.edition='other';assert.throws(()=>validateContracts(hd,x));});

const cov=read('coverage.authored.json');
for(const [name,change] of [['roster',x=>x.palaces[0].actualStarIds.pop()],['crosswalk',x=>x.units[0].unitId='other'],['result',x=>x.units[0].currentRuntimeResult='APPLIES'],['source pin',x=>x.sourcePins[0].sha256='bad'],['palace missing',x=>x.palaces.pop()],['counter',x=>x.currentRuntimeCounts.registeredUnits++]] ) test('coverage mutation: '+name,()=>{let x=copy(cov);change(x);assert.throws(()=>validateCoverage(x));});
test('generated summary matches derived counts',()=>assert.deepEqual(read('summary.generated.json'),deriveSummary(hd,tb,w)));

test('four real negative control geometries and source expectations',()=>assert.equal(validateNegativeControls(read('negative-controls.authored.json'),w),true));
test('negative expectation cannot be promoted',()=>{let n=read('negative-controls.authored.json');n[0].expectedCore='MATCH';assert.throws(()=>validateNegativeControls(n,w));});
