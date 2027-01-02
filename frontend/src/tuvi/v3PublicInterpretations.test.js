import {it,expect,vi} from 'vitest';
import {normalizeV3PublicInterpretations} from './v3PublicInterpretations.js';
import {normalizeChartReadings} from './chartReadings.js';
import {classifyV3Regime,partitionV3Readings,badgeForV3Reading} from './epistemicBadges.js';
import {PALACE_LABELS} from '../components/structuredAnalysisContract.js';
import {loadV3PublicInterpretations} from './v3PublicClient.js';
import {birth,selection,item,payload} from '../test/v3PublicFixtures.js';
it('accepts only complete selected-star public presentation and empty release states, preserving adverse/source disclosures',()=>{
 const d=normalizeV3PublicInterpretations(payload(),selection);expect(d.status).toBe('available');expect(d.interpretations[0].polarity).toBe('unfavourable');expect(Object.isFrozen(d.interpretations[0])).toBe(true);
 for(const availability of ['none_released','no_applicable','not_evaluable'])expect(normalizeV3PublicInterpretations(payload(availability,[]),selection).status).toBe('available');
});
it('rejects incomplete conditions/cautions, private fields, malformed states/identities, oversized data and getters without fallback',()=>{
 const attacks=[d=>delete d.interpretations[0].conditionVi,d=>delete d.interpretations[0].exclusionVi,d=>delete d.interpretations[0].cautionVi,d=>delete d.interpretations[0].attributionVi,
 d=>d.interpretations[0].rights='CLEARED',d=>d.interpretations[0].unitId='P2:private',d=>d.interpretations[0].peerText='unreleased',d=>d.interpretations[0].paragraphs=['docs/secret'],
 d=>d.interpretations[0].applicability='CONTESTED',d=>d.interpretations[0].cohostStarIds=['fake'],d=>d.selection.palaceId='menh',d=>d.interpretations[0].starId='tu_vi',d=>d.interpretations[0].paragraphs=[],
 d=>d.interpretations[0].paragraphs=['<script>'],d=>d.interpretations[0].paragraphs=['x'.repeat(4097)],d=>d.interpretations.push(item()),d=>d.availability='WITHHELD',d=>d.availability='none_released'];
 for(const attack of attacks){const d=payload();attack(d);expect(normalizeV3PublicInterpretations(d,selection)).toEqual({status:'invalid_response'});}
 const privateTexts=["backend/src/private.js", "scripts/release/private.json", "frontend/src/private.js", "src/private.json", ".b3/review.json", "../private/review.json", "/workspace/review.json", "/etc/private.json", "/private", "C:\\private\\review.json", "C:/private/review.json", "\\\\server\\private\\review.json", "\\private\\review.json", "file:///workspace/review.json", "P3-I-011", "LuậnP3-I-011", "P3-F-PRIVATE", "P5-C-HOUR-PARITY", "P5-G-PRIVATE", "P1:private", "P7:private", "REL-R-03", "CSI-v1-private", "v3u-private"];
 privateTexts.push('P2M3:pha_quan:menh:04a','p2m3:pha_quan:menh:04a','LuậnP2M3:pha_quan:menh:04a','M3:menh:thien_dong:02','m3:menh:thien_dong:02','LuậnM3:menh:thien_dong:02');
 privateTexts.push('CSI-D-056','CSI-v','CSI-v1-','CSI-D-','P2S:foo:bar:1','CLM-01','DE-P2-01','B3-ADJ-v1-016','MDC-SUPCTX/1','MDC-P2SETS/1#P2-JI','MDC-D3/1#L-10','MDC-P2SETS/1.2','CLM-01.2','ai-reviews','FD-V07A','W3-PURE-01-PATTERNS-19','RF-P1-01');
 const publicTextFields=['paragraphs','conditionVi','exclusionVi','cautionVi','sourceExplanationVi','relationNoticeVi','attributionVi','sourceDisclosureVi'];
 for(const privateText of privateTexts)for(const field of publicTextFields){
  const d=payload(),text=`Tham khảo ${privateText} trong hồ sơ.`;d.interpretations[0][field]=field==='paragraphs'?[text]:text;
  expect(normalizeV3PublicInterpretations(d,selection),`${field}: ${privateText}`).toEqual({status:'invalid_response'});
 }
 for(const bareToken of ['CSI-D-056','CSI-v','CSI-v1-','CSI-D-','P2S:foo:bar:1','CLM-01','CLM-01.2','DE-P2-01','B3-ADJ-v1-016','MDC-SUPCTX/1','MDC-P2SETS/1#P2-JI','MDC-D3/1#L-10','MDC-P2SETS/1.2','ai-reviews','FD-V07A','W3-PURE-','RF-P1-'])for(const field of publicTextFields){
  const d=payload();d.interpretations[0][field]=field==='paragraphs'?[bareToken]:bareToken;
  expect(normalizeV3PublicInterpretations(d,selection),`bare ${field}: ${bareToken}`).toEqual({status:'invalid_response'});
 }
 const prose=payload();for(const field of publicTextFields)prose.interpretations[0][field]=field==='paragraphs'?['Theo sách cổ, cát/hung và “phúc mỏng” giữ nguyên sắc thái.']:'Theo sách cổ, cát/hung và “phúc mỏng” giữ nguyên sắc thái.';
 expect(normalizeV3PublicInterpretations(prose,selection).status).toBe('available');
 const adoptedDisclosure=payload();adoptedDisclosure.interpretations[0].cautionVi='Chỉ hiển thị sau khi các quyết định (MDC-P2SETS/1, MDC-D3/1, MDC-P2BR/1.) có hiệu lực.';
 expect(normalizeV3PublicInterpretations(adoptedDisclosure,selection).status).toBe('invalid_response');
 for(const mdcToken of ['MDC-P2SETS/1','MDC-D3/1','MDC-P2BR/1']){
  const d=payload();d.interpretations[0].cautionVi=`Theo quy ước ${mdcToken} đã thông qua.`;
  expect(normalizeV3PublicInterpretations(d,selection).status,mdcToken).toBe('invalid_response');
 }
 let read=false;const bad=payload();Object.defineProperty(bad.interpretations[0],'conditionVi',{enumerable:true,get(){read=true;return 'leak';}});expect(normalizeV3PublicInterpretations(bad,selection).status).toBe('invalid_response');expect(read).toBe(false);
});
it('client sends selected birth inputs as POST only with no-store/omit and enforces response size',async()=>{
 const fetcher=vi.fn(async()=>new Response(JSON.stringify(payload())));expect((await loadV3PublicInterpretations(birth,selection,{fetcher})).status).toBe('available');
 const [url,options]=fetcher.mock.calls[0];expect(url).toMatch(/\/api\/released-interpretations\/v3$/);expect(options).toMatchObject({method:'POST',cache:'no-store',credentials:'omit',redirect:'error'});expect(JSON.parse(options.body)).toEqual({input:birth,selection});
 const over=vi.fn(async()=>new Response('x'.repeat(65537)));expect((await loadV3PublicInterpretations(birth,selection,{fetcher:over})).status).toBe('unavailable');
});
const second=()=>({...item(),paragraphs:['SYN_F3_FIXTURE_ONLY: đoạn thứ hai, giữ nguyên sắc thái.'],conditionVi:'SYN Điều kiện của lời luận thứ hai.'});
it('contract /2 accepts several released items in order and undetermined only beside a released item',()=>{
 const two=normalizeV3PublicInterpretations(payload('released',[item(),second()]),selection);
 expect(two.status).toBe('available');expect(two.undetermined).toBe(false);
 expect(two.interpretations.map(c=>c.paragraphs[0])).toEqual([item().paragraphs[0],second().paragraphs[0]]);
 const reversed=normalizeV3PublicInterpretations(payload('released',[second(),item()]),selection);
 expect(reversed.interpretations.map(c=>c.paragraphs[0])).toEqual([second().paragraphs[0],item().paragraphs[0]]);
 const open=normalizeV3PublicInterpretations(payload('released',[item()],true),selection);
 expect(open.status).toBe('available');expect(open.undetermined).toBe(true);expect(open.interpretations).toHaveLength(1);
 expect(normalizeV3PublicInterpretations(payload('released',[item(),second()],true),selection).undetermined).toBe(true);
 // The same item twice is still a malformed response.
 expect(normalizeV3PublicInterpretations(payload('released',[item(),item()]),selection).status).toBe('invalid_response');
});
it('contract /2 rejects undetermined without a released item, a missing or non-boolean flag and the old /1 schema',()=>{
 for(const availability of ['none_released','no_applicable','not_evaluable'])expect(normalizeV3PublicInterpretations(payload(availability,[],true),selection).status).toBe('invalid_response');
 const missing=payload();delete missing.undetermined;expect(normalizeV3PublicInterpretations(missing,selection).status).toBe('invalid_response');
 for(const value of [undefined,null,0,1,'false','true',[],{}]){const d=payload();d.undetermined=value;expect(normalizeV3PublicInterpretations(d,selection).status).toBe('invalid_response');}
 const old=payload();old.schema='b3.v3-public-interpretations/1';expect(normalizeV3PublicInterpretations(old,selection).status).toBe('invalid_response');
 const oldShape=payload();oldShape.schema='b3.v3-public-interpretations/1';delete oldShape.undetermined;expect(normalizeV3PublicInterpretations(oldShape,selection).status).toBe('invalid_response');
 const extra=payload();extra.reviewer='x';expect(normalizeV3PublicInterpretations(extra,selection).status).toBe('invalid_response');
});
it('accepts optional typed regime (explicit_rule, derived_rule, or derived_fallback) and rejects invalid regime values',()=>{
 const derivedItem={...item(),regime:'derived_rule'};
 const fallbackItem={...item(),regime:'derived_fallback'};
 const explicitItem={...item(),regime:'explicit_rule'};
 const dDerived=normalizeV3PublicInterpretations(payload('released',[derivedItem]),selection);
 expect(dDerived.status).toBe('available');
 expect(dDerived.interpretations[0].regime).toBe('derived_rule');
 const dFallback=normalizeV3PublicInterpretations(payload('released',[fallbackItem]),selection);
 expect(dFallback.status).toBe('available');
 expect(dFallback.interpretations[0].regime).toBe('derived_fallback');
 const dExplicit=normalizeV3PublicInterpretations(payload('released',[explicitItem]),selection);
 expect(dExplicit.status).toBe('available');
 expect(dExplicit.interpretations[0].regime).toBe('explicit_rule');
 const dOmitted=normalizeV3PublicInterpretations(payload('released',[item()]),selection);
 expect(dOmitted.status).toBe('available');
 expect(Object.keys(dOmitted.interpretations[0])).toHaveLength(14);
 for(const badRegime of [null,undefined,'','LEVEL_C','derived_fallbacks','unknown',123,[],{}]){
  const bad=payload('released',[{...item(),regime:badRegime}]);
  expect(normalizeV3PublicInterpretations(bad,selection)).toEqual({status:'invalid_response'});
 }
});
it('NC-10: chart-readings DTO, epistemicBadges, and regime partitioning accept derived_fallback and fail closed on unknown regimes',()=>{
 const hold={availability:'withheld',interpretation:null,method:'NONE'};
 const makeChartDto=(regimes,releasedCount=regimes.length,derivedCount=regimes.filter(r=>r==='derived_rule'||r==='derived_fallback').length,explicitCount=releasedCount-derivedCount)=>({
  schema:'b3.v3-public-chart-readings/2',
  availability:'released',
  formations:{...hold},
  synthesis:{...hold},
  palaces:Object.keys(PALACE_LABELS).map(palaceId=>({
   palaceId,
   readings:palaceId==='phuc_duc'?[payload('released',[{...item(),regime:'derived_fallback'}])]:[],
   supportingSummary:palaceId==='phuc_duc'
    ?{
     releasedCount,
     explicitCount,
     derivedCount,
     favourableCount:0,
     unfavourableCount:releasedCount,
     mixedOrNeutralCount:0,
     notEvaluableCount:0,
     stars:[{starId:'huu_bat',releasedCount,regimes}],
    }
    :{releasedCount:0,explicitCount:0,derivedCount:0,favourableCount:0,unfavourableCount:0,mixedOrNeutralCount:0,notEvaluableCount:0,stars:[]},
  })),
 });
 const okFallback=normalizeChartReadings(makeChartDto(['derived_fallback'],1,1,0));
 expect(okFallback.status).toBe('available');
 expect(okFallback.palaces.find(p=>p.palaceId==='phuc_duc').supportingSummary.stars[0].regimes).toEqual(['derived_fallback']);
 const okAllThree=normalizeChartReadings(makeChartDto(['explicit_rule','derived_rule','derived_fallback'],3,2,1));
 expect(okAllThree.status).toBe('available');
 expect(okAllThree.palaces.find(p=>p.palaceId==='phuc_duc').supportingSummary.stars[0].regimes).toEqual(['explicit_rule','derived_rule','derived_fallback']);
 expect(normalizeChartReadings(makeChartDto(['explicit_rule','derived_rule','derived_fallback','unknown'],4,2,2))).toEqual({status:'invalid_response'});
 expect(normalizeChartReadings(makeChartDto(['unknown'],1,0,1))).toEqual({status:'invalid_response'});
 expect(classifyV3Regime({regime:'derived_fallback'})).toBe('derived_rule');
 expect(badgeForV3Reading({regime:'derived_fallback'}).id).toBe('controlled_derived');
 const partitioned=partitionV3Readings([
  {starId:'huu_bat',regime:'explicit_rule'},
  {starId:'huu_bat',regime:'derived_rule'},
  {starId:'huu_bat',regime:'derived_fallback'},
  {starId:'huu_bat',regime:'formation_peer'},
 ]);
 expect(partitioned.explicit).toHaveLength(1);
 expect(partitioned.derived).toHaveLength(2);
 expect(partitioned.formation).toHaveLength(1);
});
it('accepts formation_peer with valid peerPolicy and optional valid lifecycle, rejecting invalid lifecycle enums or extra keys',()=>{
 const peerPolicy={precedence:'NONE',netting:false,suppression:false,polarityRead:false};
 const baseFormation={...item(),formationName:'Cự Nhật Đồng Cung',regime:'formation_peer',peerPolicy};
 const withoutLifecycle=normalizeV3PublicInterpretations(payload('released',[baseFormation]),selection);
 expect(withoutLifecycle.status).toBe('available');
 expect(withoutLifecycle.interpretations[0].regime).toBe('formation_peer');
 expect(withoutLifecycle.interpretations[0].formationName).toBe('Cự Nhật Đồng Cung');
 expect(Object.isFrozen(withoutLifecycle.interpretations[0].peerPolicy)).toBe(true);
 const validLifecycles=[
  {thanhCach:'SOURCE_BACKED',phaCach:'UNRESOLVED',bienCach:'UNRESOLVED',cuuGiai:'UNRESOLVED'},
  {thanhCach:'UNRESOLVED',phaCach:'QUALIFIER_HELD',bienCach:'UNRESOLVED',cuuGiai:'UNRESOLVED'},
  {thanhCach:'SOURCE_BACKED',phaCach:'DISPUTED_HELD',bienCach:'UNRESOLVED',cuuGiai:'GATED_HELD'},
 ];
 for(const lifecycle of validLifecycles){
  const res=normalizeV3PublicInterpretations(payload('released',[{...baseFormation,lifecycle}]),selection);
  expect(res.status).toBe('available');
  expect({...res.interpretations[0].lifecycle}).toEqual(lifecycle);
  expect(Object.isFrozen(res.interpretations[0].lifecycle)).toBe(true);
 }
 const badLifecycles=[
  null,
  {},
  {thanhCach:'SOURCE_BACKED',phaCach:'UNRESOLVED',bienCach:'UNRESOLVED'},
  {thanhCach:'SOURCE_BACKED',phaCach:'UNRESOLVED',bienCach:'UNRESOLVED',cuuGiai:'UNRESOLVED',extra:'leak'},
  {thanhCach:'FABRICATED',phaCach:'UNRESOLVED',bienCach:'UNRESOLVED',cuuGiai:'UNRESOLVED'},
  {thanhCach:'SOURCE_BACKED',phaCach:'BROKEN',bienCach:'UNRESOLVED',cuuGiai:'UNRESOLVED'},
  {thanhCach:'SOURCE_BACKED',phaCach:'UNRESOLVED',bienCach:'SOURCE_BACKED',cuuGiai:'UNRESOLVED'},
  {thanhCach:'SOURCE_BACKED',phaCach:'UNRESOLVED',bienCach:'UNRESOLVED',cuuGiai:'RECOVERED'},
 ];
 for(const lifecycle of badLifecycles){
  expect(normalizeV3PublicInterpretations(payload('released',[{...baseFormation,lifecycle}]),selection)).toEqual({status:'invalid_response'});
 }
 expect(normalizeV3PublicInterpretations(payload('released',[{...item(),lifecycle:validLifecycles[0]}]),selection)).toEqual({status:'invalid_response'});
 expect(normalizeV3PublicInterpretations(payload('released',[{...baseFormation,peerPolicy:{...peerPolicy,netting:true}}]),selection)).toEqual({status:'invalid_response'});
 expect(normalizeV3PublicInterpretations(payload('released',[{...baseFormation,formationName:'FD-V07A'}]),selection)).toEqual({status:'invalid_response'});
});
it('accepts optional kebab-case formationId on formation_peer only and rejects malformed or internal tokens fail-closed',()=>{
 const peerPolicy={precedence:'NONE',netting:false,suppression:false,polarityRead:false};
 const lifecycle={thanhCach:'SOURCE_BACKED',phaCach:'UNRESOLVED',bienCach:'UNRESOLVED',cuuGiai:'UNRESOLVED'};
 const baseFormation={...item(),formationName:'Phụ Bật Giáp Mệnh',regime:'formation_peer',peerPolicy};
 for(const formationId of ['phu-bat-giap-menh','xuong-khuc-giap-menh','phiem-thuy-dao-hoa','cu-nhat-dong-cung']){
  const withoutLc=normalizeV3PublicInterpretations(payload('released',[{...baseFormation,formationId}]),selection);
  expect(withoutLc.status).toBe('available');
  expect(withoutLc.interpretations[0].formationId).toBe(formationId);
  const withLc=normalizeV3PublicInterpretations(payload('released',[{...baseFormation,formationId,lifecycle}]),selection);
  expect(withLc.status).toBe('available');
  expect(withLc.interpretations[0].formationId).toBe(formationId);
 }
 // Omitted formationId remains accepted for legacy/existing mock fixtures
 expect(normalizeV3PublicInterpretations(payload('released',[baseFormation]),selection).status).toBe('available');
 expect(normalizeV3PublicInterpretations(payload('released',[{...baseFormation,lifecycle}]),selection).status).toBe('available');
 // Invalid formationId values rejected
 const badIds=[
  null,undefined,123,true,[],{},
  '',' ',' phu-bat','phu-bat ',
  '---','-phu-bat','phu-bat-','phu--bat','a'.repeat(65),
  'PHU-BAT-GIAP-MENH','Phu-bat-giap-menh',
  'phu_bat_giap_menh','combo_28','combo_07',
  'P3:formation:phu_bat_giap_menh:1','p3:formation:phu_bat_giap_menh:1',
  'FD-P3-28','fd-p3-28','FD-V07A','fd-v07a','W3-PURE-01','w3-pure-01','RF-P1-01','rf-p1-01',
  'p3-f-private','p3-i-011','v3u-abc','csi-d-056','clm-01','de-p2-01'
 ];
 for(const formationId of badIds){
  expect(normalizeV3PublicInterpretations(payload('released',[{...baseFormation,formationId}]),selection),`formationId=${String(formationId)}`).toEqual({status:'invalid_response'});
 }
 // Non-formation items must not carry formationId
 expect(normalizeV3PublicInterpretations(payload('released',[{...item(),formationId:'phu-bat-giap-menh'}]),selection)).toEqual({status:'invalid_response'});
 // Getter trap on formationId never executes
 let read=false;
 const trapped={...baseFormation};
 Object.defineProperty(trapped,'formationId',{enumerable:true,get(){read=true;return 'phu-bat-giap-menh';}});
 expect(normalizeV3PublicInterpretations(payload('released',[trapped]),selection)).toEqual({status:'invalid_response'});
 expect(read).toBe(false);
});
it('abort and fifteen-second deadline terminate public reads, with no raw response fallback',async()=>{
 const controller=new AbortController(),fetcher=vi.fn(()=>new Promise(()=>{}));const request=loadV3PublicInterpretations(birth,selection,{fetcher,signal:controller.signal});controller.abort();expect((await request).status).toBe('unavailable');
 vi.useFakeTimers();try{const timed=loadV3PublicInterpretations(birth,selection,{fetcher});await vi.advanceTimersByTimeAsync(15001);expect((await timed).status).toBe('unavailable');}finally{vi.useRealTimers();}
});

it('P13 public boundary: accepts and freezes exact nonNetting metadata with optional standard regime',()=>{
 const nonNetting={netting:false,scoring:'NONE',winner:null};
 for(const regime of [undefined,'explicit_rule','derived_rule','derived_fallback']){
  const c={...item(),nonNetting:{...nonNetting},...(regime===undefined?{}:{regime})};
  const result=normalizeV3PublicInterpretations(payload('released',[c]),selection);
  expect(result.status, String(regime)).toBe('available');
  const normalized=result.interpretations[0];
  expect(normalized.nonNetting).toEqual(nonNetting);
  expect(Object.keys(normalized.nonNetting).sort()).toEqual(['netting','scoring','winner']);
  expect(Object.isFrozen(normalized.nonNetting)).toBe(true);
  expect(Object.isFrozen(normalized)).toBe(true);
  expect(normalized.nonNetting).not.toBe(c.nonNetting);
  expect(Object.hasOwn(normalized,'regime')).toBe(regime!==undefined);
  if(regime!==undefined)expect(normalized.regime).toBe(regime);
  c.nonNetting.netting=true;
  expect(normalized.nonNetting).toEqual(nonNetting);
 }
});

it('P13 public boundary: rejects malformed nonNetting and formation peers carrying extra nonNetting',()=>{
 const nonNetting={netting:false,scoring:'NONE',winner:null};
 const invalid=[
  undefined,null,[],false,'NONE',{},
  {scoring:'NONE',winner:null},{netting:false,winner:null},{netting:false,scoring:'NONE'},
  {...nonNetting,netting:true},{...nonNetting,netting:'false'},{...nonNetting,netting:0},
  {...nonNetting,scoring:'SCORE'},{...nonNetting,scoring:'none'},{...nonNetting,scoring:0},{...nonNetting,scoring:null},
  {...nonNetting,winner:'positive'},{...nonNetting,winner:false},{...nonNetting,winner:0},
  {...nonNetting,score:0},{...nonNetting,extra:'leak'},
 ];
 for(const value of invalid){
  const c={...item(),nonNetting:value};
  expect(normalizeV3PublicInterpretations(payload('released',[c]),selection),JSON.stringify(value)).toEqual({status:'invalid_response'});
 }
 const peer={...item(),formationName:'Cự Nhật Đồng Cung',regime:'formation_peer',peerPolicy:{precedence:'NONE',netting:false,suppression:false,polarityRead:false}};
 expect(normalizeV3PublicInterpretations(payload('released',[peer]),selection).status).toBe('available');
 expect(normalizeV3PublicInterpretations(payload('released',[{...peer,nonNetting}]),selection)).toEqual({status:'invalid_response'});
 expect(normalizeV3PublicInterpretations(payload('released',[{...item(),regime:'formation_peer',nonNetting}]),selection)).toEqual({status:'invalid_response'});
});

it('P13 public boundary: rejects nonNetting getters without reading either parent or nested metadata',()=>{
 const nonNetting={netting:false,scoring:'NONE',winner:null};
 let reads=0;
 const parent=item();
 Object.defineProperty(parent,'nonNetting',{enumerable:true,get(){reads++;return nonNetting;}});
 expect(normalizeV3PublicInterpretations(payload('released',[parent]),selection)).toEqual({status:'invalid_response'});
 for(const key of Object.keys(nonNetting)){
  const trapped={...nonNetting};
  Object.defineProperty(trapped,key,{enumerable:true,get(){reads++;return nonNetting[key];}});
  expect(normalizeV3PublicInterpretations(payload('released',[{...item(),nonNetting:trapped}]),selection),key).toEqual({status:'invalid_response'});
 }
 expect(reads).toBe(0);
});

it('P13 public boundary: blocks every expanded private token family in all served prose fields',()=>{
 const tokens=[
  'W3-GATED-04-DINGGUI-01','W3-DISP-24-DINGFU_02','W3-W1-01',
  'OD-S6-PRIVATE-01','W1_QUANSHU','T1_TAN_BIEN','tu_hoa_on_star','S6-D3-NATAL',
  ...Array.from({length:9},(_,i)=>`EXT-0${i+1}`),
 ];
 const fields=['paragraphs','conditionVi','exclusionVi','cautionVi','sourceExplanationVi','relationNoticeVi','attributionVi','sourceDisclosureVi'];
 for(const token of tokens)for(const field of fields)for(const text of [token,`Theo hồ sơ (${token.toLowerCase()}) đã ghi.`]){
  const d=payload();
  d.interpretations[0][field]=field==='paragraphs'?[text]:text;
  expect(normalizeV3PublicInterpretations(d,selection),`${field}: ${text}`).toEqual({status:'invalid_response'});
 }
 const valid=payload();
 for(const field of fields)valid.interpretations[0][field]=field==='paragraphs'?['Tứ Hóa, cát/hung và “phúc mỏng” là lời luận truyền thống.']:'Tứ Hóa, cát/hung và “phúc mỏng” là lời luận truyền thống.';
 expect(normalizeV3PublicInterpretations(valid,selection).status).toBe('available');
});
