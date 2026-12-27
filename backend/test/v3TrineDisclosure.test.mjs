// Trine (tam hợp) disclosure lint for P2 palace units (AI review of P2:thien_tuong:huynh_de:1 r2, MEDIUM, and the MDC-P2SETS/1
// record: adverse listed stars reaching the palace only from the opposite palace or the trines are "disclosed or UNRESOLVED, never
// dropped"). In scope: every V3 candidate (released or withheld) of a P2 palace unit whose definition tests an adverse star (Kình
// Dương, Đà La, Hỏa Tinh, Linh Tinh, Địa Không, Địa Kiếp; the 殺 sets are encoded over these ids) by presence in its function palace,
// with no trine operator over an adverse star (a unit that names the zone, tam_phuong_tu_chinh, evaluates it and is exempt).
//  - Units served under MDC-P2SETS/1#P2-KIAN, #P2-SISHA or #P2-SHA: a hard failure unless exclusionVi or conditionVi carries both an
//    opposite-palace sentence and a sentence saying the tam hợp / tam phương palaces are not evaluated.
//  - Every other in-scope unit: compared with the committed baseline of current offenders (fixtures/v3TrineDisclosureBaseline.json);
//    only a NEW offender fails. The baseline may only shrink.
// No Han-character check is added here: the Han-run rule is a supporting-library rule (aiReleasePolicy.test.mjs), and released V3
// units legitimately quote short Han clauses, so it is not a V3 rule to duplicate.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {fileURLToPath} from 'node:url';
import {readV3Inputs,V3_LIBRARY} from '../scripts/buildV3Release.mjs';

const root=fileURLToPath(new URL('../../',import.meta.url));
const BASELINE_PATH=fileURLToPath(new URL('./fixtures/v3TrineDisclosureBaseline.json',import.meta.url));
const ADVERSE=new Set(['kinh_duong','da_la','hoa_tinh','linh_tinh','dia_khong','dia_kiep']);
const HARD_DECISION=/^MDC-P2SETS\/1#P2-(KIAN|SISHA|SHA)$/;
const OPPOSITE=/đối cung|xung chiếu|cung đối diện/iu;
const TRINE=/tam hợp|tam phương/iu;
const NOT_EVALUATED=/không (?:được )?(?:tự động )?(?:xét|đánh giá|tính)|chưa (?:được )?(?:xét|đánh giá|tính)|không loại trừ|không thuộc điều kiện|nằm ngoài phạm vi/iu;

const nodes=n=>!n||typeof n!=='object'?[]:Array.isArray(n)?n.flatMap(nodes):[...(typeof n.op==='string'?[n]:[]),...Object.values(n).flatMap(nodes)];
const sentences=s=>typeof s==='string'?s.split(/(?<=[.;:!?])\s+/u):[];

/** Lint verdict of one packet record: null when out of scope, else {unitId, hard, opposite, trine}. */
export function trineDisclosureOf(record){
 const d=record.definition;if(!/^P2:/.test(d?.unitId??''))return null;
 const palace=d.anchors?.functionPalaceId,all=nodes([d.condition,d.exclusion]);
 if(!all.some(n=>n.op==='star_present'&&n.target===palace&&ADVERSE.has(n.starId)))return null;
 const subjectStar=d.unitId.split(':')[1]??'';
 const exclAdverse=nodes([d.exclusion]).some(n=>n.op==='star_present'&&n.target===palace&&ADVERSE.has(n.starId));
 const condOtherAdverse=nodes([d.condition]).some(n=>n.op==='star_present'&&n.target===palace&&ADVERSE.has(n.starId)&&n.starId!==subjectStar);
 if(ADVERSE.has(subjectStar)&&!exclAdverse&&!condOtherAdverse)return null; // adverse star is the unit's own primary subject star
 if(all.some(n=>n.op==='tam_phuong_tu_chinh'&&(n.starIds??[]).some(s=>ADVERSE.has(s))))return null; // the zone is named and evaluated
 const text=[record.publicContent?.exclusionVi,record.publicContent?.conditionVi].flatMap(sentences);
 return {unitId:d.unitId,hard:(record.editorialDefinition?.servedUnder?.decisions??[]).some(k=>HARD_DECISION.test(k)),
  opposite:text.some(s=>OPPOSITE.test(s)),trine:text.some(s=>TRINE.test(s)&&NOT_EVALUATED.test(s))};
}
/** {hard: [unitId…] failing the hard rule, offenders: [unitId…] of the baseline class, newOffenders: offenders not in baseline}. */
export function trineDisclosureFindings(records,baseline){
 const base=new Set(baseline),hard=[],offenders=[];
 for(const r of records){const v=trineDisclosureOf(r);if(!v||(v.opposite&&v.trine))continue;(v.hard?hard:offenders).push(v.unitId);}
 return {hard:hard.sort(),offenders:offenders.sort(),newOffenders:offenders.filter(u=>!base.has(u)).sort()};
}

// ---- synthetic fixtures (structural; not real charts or reviewed text)
const P='huynh_de';
const present=s=>({op:'star_present',target:P,starId:s});
const record=({unitId='P2:fixture:huynh_de:1',exclusion={op:'or',items:[present('kinh_duong'),present('dia_khong')]},decisions=['MDC-P2SETS/1#P2-KIAN'],exclusionVi,conditionVi='Sao chính đứng một mình ở cung Huynh Đệ.'}={})=>({
 definition:{unitId,anchors:{functionPalaceId:P},condition:{op:'host_stars',target:P,stars:['thien_tuong'],mode:'exact'},exclusion},
 editorialDefinition:decisions?{servedUnder:{decisions}}:{},publicContent:{exclusionVi,conditionVi}});
const OPP_VI='Khi Kình Dương chỉ ở cung xung chiếu (đối cung), lời luận không được đưa ra.';
const TRI_VI='Khi các sao này chỉ ở hai cung tam hợp với cung Huynh Đệ, ứng dụng không xét đến; lời luận vẫn có thể được đưa ra.';

test('fixture: a named-decision unit with both the opposite and the tam hợp sentence passes',()=>{
 assert.deepEqual(trineDisclosureFindings([record({exclusionVi:`${OPP_VI} ${TRI_VI}`})],[]),{hard:[],offenders:[],newOffenders:[]});
 assert.deepEqual(trineDisclosureFindings([record({exclusionVi:OPP_VI,conditionVi:TRI_VI})],[]).hard,[],'either field may carry a sentence');
});

test('fixture: a missing tam hợp non-evaluation sentence is a hard failure, even when the baseline lists the unit',()=>{
 for(const exclusionVi of [OPP_VI,`${OPP_VI} Sách có nói đến tam hợp.`,`${OPP_VI} Ứng dụng không xét đến các sao ấy.`])
  assert.deepEqual(trineDisclosureFindings([record({exclusionVi})],['P2:fixture:huynh_de:1']).hard,['P2:fixture:huynh_de:1'],exclusionVi);
 for(const k of ['MDC-P2SETS/1#P2-SISHA','MDC-P2SETS/1#P2-SHA'])assert.equal(trineDisclosureFindings([record({decisions:[k],exclusionVi:OPP_VI})],[]).hard.length,1,k);
});

test('fixture: a missing opposite-palace sentence is a hard failure',()=>{
 assert.deepEqual(trineDisclosureFindings([record({exclusionVi:TRI_VI})],[]).hard,['P2:fixture:huynh_de:1']);
});

test('fixture: a unit that names the zone (tam_phuong_tu_chinh over an adverse star) or tests no adverse star is exempt',()=>{
 const named={op:'or',items:[present('kinh_duong'),{op:'tam_phuong_tu_chinh',target:P,starIds:['kinh_duong']}]};
 assert.equal(trineDisclosureOf(record({exclusion:named,exclusionVi:''})),null);
 assert.equal(trineDisclosureOf(record({exclusion:{op:'or',items:[present('ta_phu')]},exclusionVi:''})),null);
 assert.equal(trineDisclosureOf(record({exclusion:{op:'or',items:[{op:'star_present',target:'menh',starId:'kinh_duong'}]},exclusionVi:''})),null,'another palace');
 assert.equal(trineDisclosureOf(record({unitId:'M3:menh:fixture:01',exclusionVi:''})),null,'not a P2 palace unit');
 assert.equal(trineDisclosureOf({
  definition:{unitId:'P2:da_la:huynh_de:1',anchors:{functionPalaceId:P},condition:present('da_la'),exclusion:null},
  editorialDefinition:{},publicContent:{exclusionVi:'',conditionVi:''}
 }),null,'adverse star as sole primary subject star with no adverse exclusion');
});

test('fixture: verified non-evaluation Vietnamese phrasings pass while genuine omissions still fail',()=>{
 for(const tri of [
  'Khi các sao này chỉ ở hai cung tam hợp, phần tam hợp không được tính.',
  'Hai cung tam hợp không tự động đánh giá trong quy ước này.',
  'Khi chỉ ở hai cung tam hợp thì không loại trừ vế nền theo quy ước vùng đã thông qua.',
 ]){
  assert.deepEqual(trineDisclosureFindings([record({exclusionVi:`${OPP_VI} ${tri}`})],[]),{hard:[],offenders:[],newOffenders:[]},tri);
 }
 assert.deepEqual(trineDisclosureFindings([record({exclusionVi:OPP_VI})],[]).hard,['P2:fixture:huynh_de:1']);
});

test('fixture: other units fail only as NEW offenders against the baseline',()=>{
 const soft=record({unitId:'P2:fixture:huynh_de:2',decisions:['MDC-D3/1#L-10'],exclusionVi:OPP_VI}),none=record({unitId:'P2:fixture:huynh_de:3',decisions:null,exclusionVi:''});
 assert.deepEqual(trineDisclosureFindings([soft,none],[]),{hard:[],offenders:['P2:fixture:huynh_de:2','P2:fixture:huynh_de:3'],newOffenders:['P2:fixture:huynh_de:2','P2:fixture:huynh_de:3']});
 assert.deepEqual(trineDisclosureFindings([soft,none],['P2:fixture:huynh_de:2','P2:fixture:huynh_de:3']).newOffenders,[]);
});

// ---- committed candidates
const artifact=JSON.parse(fs.readFileSync(root+'backend/src/knowledge/v3Release/v3-release.v1.json','utf8'));
const packet=JSON.parse(readV3Inputs(V3_LIBRARY,root).packet);
const byStar=new Map(packet.records.map(r=>[r.starId,r]));
const candidates=artifact.candidates.map(c=>{const r=byStar.get(c.candidateId);assert.ok(r,c.candidateId);return r;});
const baseline=JSON.parse(fs.readFileSync(BASELINE_PATH,'utf8'));
// Lower this when entries are removed; never raise it.
const BASELINE_CEILING=1;

test('committed baseline is a sorted, duplicate-free list of in-scope non-decision P2 candidates',()=>{
 assert.equal(baseline.schema,'b3.v3-trine-disclosure-baseline/1');
 const ids=baseline.unitIds;assert.ok(Array.isArray(ids));
 assert.deepEqual(ids,[...new Set(ids)].sort(),'sorted and unique');
 const scope=new Map(candidates.map(trineDisclosureOf).filter(Boolean).map(v=>[v.unitId,v]));
 for(const u of ids){assert.ok(scope.has(u),`${u}: baseline entry is an in-scope P2 candidate`);assert.equal(scope.get(u).hard,false,`${u}: a P2-KIAN/SISHA/SHA unit is never baselined`);}
});

test('every committed P2-KIAN / SISHA / SHA candidate discloses the opposite palace and the unevaluated tam hợp palaces',()=>{
 const served=candidates.map(trineDisclosureOf).filter(v=>v?.hard).map(v=>v.unitId);
 assert.ok(served.includes('P2:thien_tuong:huynh_de:1')&&served.includes('P2:thien_tuong:tu_tuc:1'),'the two REVISIONS-18 units are in scope');
 assert.deepEqual(trineDisclosureFindings(candidates,baseline.unitIds).hard,[]);
});

test('no NEW trine-disclosure offender appears outside the committed baseline (baseline may only shrink)',t=>{
 const {offenders,newOffenders}=trineDisclosureFindings(candidates,baseline.unitIds);
 assert.deepEqual(newOffenders,[],'add the opposite-palace and tam hợp non-evaluation disclosure instead of growing the baseline');
 // The baseline is exact: an entry that no longer offends must be removed, so a fixed unit cannot regress silently.
 const fixed=baseline.unitIds.filter(u=>!offenders.includes(u));
 assert.deepEqual(fixed,[],'remove baseline entries that no longer offend (the baseline may only shrink)');
 // Ceiling: the baseline was 75 when the lint was introduced (2026-11-13); it may never grow past that.
 assert.ok(baseline.unitIds.length<=BASELINE_CEILING,`baseline has ${baseline.unitIds.length} entries; ceiling ${BASELINE_CEILING}`);
});
