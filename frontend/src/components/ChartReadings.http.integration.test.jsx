/* global Buffer */
// Actual mounted HTTP -> strict public client -> chart/selected-star/time UI.
// Canonical committed release, without synthetic approvals or publication changes.
import {beforeAll,afterAll,afterEach,it,expect,vi} from 'vitest';
import {cleanup,render,screen,within,waitFor} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {fork} from 'node:child_process';
import http from 'node:http';
import {fileURLToPath,URL as NodeURL} from 'node:url';
import {readFileSync} from 'node:fs';
import {supportingPublishedWitnesses} from '../../../backend/test/fixtures/supportingPublishedWitnesses.mjs';
import {HISTORICAL,LIVE,NEW_UNIT_IDS,priorCheckpointRows,assertWithheldOnlySuccessor} from '../../../backend/scripts/testSupport/phase13ReleaseCheckpoint.mjs';
import TuViWorkspace from './TuViWorkspace';
import {committedReleasedCount,committedUnservedIds} from '../test/v3CommittedArtifact';
import {openAdvancedTools} from '../test/uxControls';
import {TIME_TEXT} from '../tuvi/vocabulary';
import {UNDETERMINED_NOTE} from './ReleasedV3Readings';
import {CONTEXT_STAR_NAMES} from '../tuvi/publicStarIdentities.js';
import {PALACE_LABELS} from './structuredAnalysisContract.js';
import {formationPeerDedupeKey} from '../tuvi/readingLayers.js';
let child,host;
const artifact=JSON.parse(readFileSync(new NodeURL('../../../backend/src/knowledge/v3Release/v3-release.v1.json',import.meta.url),'utf8'));
const remote=(pathname,options={})=>new Promise((resolve,reject)=>{
 const request=http.request(host.url+pathname,{method:options.method??'GET',headers:options.headers,signal:options.signal},response=>{
  const chunks=[];response.on('data',part=>chunks.push(part));response.on('end',()=>resolve(new Response(Buffer.concat(chunks),{status:response.statusCode,headers:{'content-type':'application/json'}})));
 });request.on('error',reject);request.end(options.body);
});
beforeAll(async()=>{
 host=await new Promise((resolve,reject)=>{
  child=fork(fileURLToPath(new NodeURL('../test/m2PrerequisiteHost.mjs',import.meta.url)),[],{stdio:['ignore','ignore','pipe','ipc'],execArgv:[]});
  const timer=setTimeout(()=>{child.kill();reject(Error('Public fixture host deadline'));},90000);
  child.once('message',value=>{clearTimeout(timer);resolve(value);});child.once('exit',code=>{clearTimeout(timer);reject(Error(`Fixture host exit ${code}`));});
 });
},95000);
afterAll(async()=>{cleanup();vi.unstubAllGlobals();if(child&&!child.killed&&child.connected){try{const exited=new Promise(resolve=>child.once('exit',resolve));child.send('close');await exited;}catch{ /* IPC already closed */ }}});
afterEach(()=>{cleanup();vi.unstubAllGlobals();});
it('shows real source-bound chart readings, reuses them in the inspector and keeps computed periods separate from temporal prose',async()=>{
 const calls=[];let batch;
 vi.stubGlobal('fetch',async(url,options={})=>{
  const pathname=new URL(url,'http://localhost').pathname;
  calls.push({pathname,body:JSON.parse(options.body??'null')});
  const result=await remote(pathname,options);
  if(pathname.endsWith('/v3/chart'))batch=await result.clone().json();
  return result;
 });
 expect(host.realReleased).toBe(committedReleasedCount-committedUnservedIds.length);
 const input=host.cases.find(c=>c.id==='positive-that-sat').input;
 const user=userEvent.setup(),view=render(<TuViWorkspace chartData={host.charts['positive-that-sat']} userInfo={{...input,name:'SYN_PRIVATE_NAME'}}/>);
 const panel=screen.getByRole('region',{name:'Diễn giải theo cung'});
 await waitFor(()=>expect(within(panel).queryByText(/Đang tải diễn giải/)).not.toBeInTheDocument(),{timeout:15000});
 await user.click(within(panel).getByText(/Xem các cung có diễn giải/));
 await user.click(within(panel).getByRole('button',{name:'Thiên di · 1 mục đã phát hành'}));
 expect(within(panel).getByRole('combobox',{name:'Cung đang đọc'})).toHaveValue('thien_di');
 const released=await within(panel).findByRole('region',{name:/Vũ Khúc tại cung.*diễn giải đã phát hành/},{timeout:15000});
 expect(within(released).getByText(/Hung/)).toBeVisible();expect(within(released).getByText(/Thất Sát hoặc với Phá Quân/)).toBeVisible();
 for(const label of ['Điều kiện:','Loại trừ:','Lưu ý:'])expect(within(released).getByText(label)).toBeVisible();
 expect(released.textContent).not.toMatch(/P2:|CSI-v|docs\/|reviewer|sourceRevision/u);
 await user.click(view.container.querySelector('[data-star-key*=":vu_khuc:"]'));
 const dialog=screen.getByRole('dialog');expect(within(dialog).getByRole('region',{name:/Vũ Khúc tại cung.*diễn giải đã phát hành/})).toBeVisible();
 expect(calls.filter(c=>c.pathname==='/api/released-interpretations/v3/chart')).toHaveLength(1);
 const v3SingleCalls=calls.filter(c=>c.pathname==='/api/released-interpretations/v3');
 const visitedPalaces=new Set(['menh','thien_di']);
 const seenSelections=new Set();
 for(const c of v3SingleCalls){
  expect(c.body.input).not.toHaveProperty('name');
  const {palaceId:pId,starId:sId}=c.body.selection;
  expect(visitedPalaces.has(pId)).toBe(true);
  const palaceSlot=batch.palaces.find(p=>p.palaceId===pId);
  const supEntry=palaceSlot?.supportingSummary?.stars?.find(s=>s.starId===sId);
  expect(supEntry?.regimes).toContain('explicit_rule');
  expect((palaceSlot?.readings??[]).some(r=>r.availability==='released'&&r.selection.starId===sId&&r.interpretations.some(it=>it.regime!=='formation_peer'))).toBe(false);
  const key=`${pId}|${sId}`;
  expect(seenSelections.has(key)).toBe(false);
  seenSelections.add(key);
 }
 expect(calls.find(c=>c.pathname.endsWith('/v3/chart')).body.input).not.toHaveProperty('name');
 await user.keyboard('{Escape}');
 await openAdvancedTools(user);
 await user.selectOptions(screen.getByRole('combobox',{name:'Hồ sơ Đại hạn'}),'iztro-pinned-menh-cuc-decadal');
 await user.type(screen.getByRole('spinbutton',{name:'Tuổi mụ cho Đại hạn'}),'12');
 await user.click(screen.getByRole('button',{name:'Áp dụng tuổi mụ Đại hạn'}));
 await user.click(await screen.findByRole('button',{name:TIME_TEXT.focusMajor}));
 const temporal=within(panel).getByRole('region',{name:'Diễn giải và bối cảnh vận hạn'});
 expect(within(temporal).getByText(/tuổi mụ 12/)).toBeVisible();
 expect(within(temporal).getByText(/không áp dụng thành lời luận cho thời kỳ/)).not.toBeVisible();
 expect(within(temporal).getByText(/Hồ sơ tính vị trí: hồ sơ phần mềm iztro/)).toBeVisible();
 await user.click(within(temporal).getByText(/Đối chiếu nguyên cục tại cung/));
 expect(within(temporal).getByText(/không áp dụng thành lời luận cho thời kỳ/)).toBeVisible();
 expect(within(temporal).queryByRole('region',{name:/diễn giải đã phát hành/})).not.toBeInTheDocument();
 // Ref001: Mộc tam cục; the sixth decade (63–72) points to physical branch 4 / Thiên Di.
 // Observed engine regression geometry, not a classical temporal interpretation oracle.
 await user.clear(screen.getByRole('spinbutton',{name:'Tuổi mụ cho Đại hạn'}));
 await user.type(screen.getByRole('spinbutton',{name:'Tuổi mụ cho Đại hạn'}),'63');
 await user.click(screen.getByRole('button',{name:'Áp dụng tuổi mụ Đại hạn'}));
 await screen.findByText(/Đại hạn tuổi mụ 63:.*khoảng tuổi mụ 63–72/);
 await user.click(await screen.findByRole('button',{name:TIME_TEXT.focusMajor}));
 expect(within(temporal).getByText(/tuổi mụ 63/)).toBeVisible();
 const natal=within(temporal).getByText('Vũ Khúc tại cung Thiên di').closest('section');
 expect(natal).not.toBeVisible();
 await user.click(within(temporal).getByText('Đối chiếu nguyên cục tại cung Thiên di'));
 expect(natal).toBeVisible();
 expect(within(natal).getByText(/Thất Sát hoặc với Phá Quân/)).toBeVisible();
 expect(within(temporal).getByText(/Chưa có diễn giải vận hạn đã phát hành/)).toBeVisible();
 expect(calls.filter(c=>c.pathname.endsWith('/v3/chart'))).toHaveLength(1);
 await user.click(within(temporal).getByRole('button',{name:'Bỏ đối chiếu vận hạn'}));
 await waitFor(()=>expect(within(temporal).queryByText(/tuổi mụ 63/)).not.toBeInTheDocument());
 expect(within(temporal).getByRole('heading',{name:'Diễn giải vận hạn'})).toHaveFocus();
 view.unmount();
},25000);

// Literal engine-cast witnesses shared with the backend contract regression, never synthetic approvals.
const birth=(day,month,year,hour,gender)=>({day,month,year,hour,gender});
const phaCases=[
 // Phá Quân Mệnh 02/03/24a are served under D-8a only when Phá Quân is the sole main star in Mệnh; a co-hosted chart leaves them UNRESOLVED.
 // 04a, 05, 07, 12 and 14 are withheld by their OD-PP-1 commissioned rejections and never served.
 ['04a only, withheld (Tử Vi co-hosts: 02/03 UNRESOLVED)',birth(17,11,1995,18,-1),[],false,'not_evaluable'],
 ['04a then 07, both withheld (Tử Vi co-hosts: 02/03 UNRESOLVED)',birth(22,11,1996,20,-1),[],false,'not_evaluable'],
 // Historical 05/12 remain withheld and unserved; their Wave-10 Stage-1A clean-slate r2 successors (P2M3:pha_quan:menh:26/:28)
 // are RELEASED and evaluate Rule-E CONTESTED, setting selection.undetermined = true and displaying UNDETERMINED_NOTE.
 ['05 withheld, then 10a (Phá Quân sole: D-8a 02 and 03 also served)',birth(6,1,1974,14,1),['10a','02','03'],true,'released'],
 ['10a then 12 withheld (Phá Quân sole: D-8a 02 and 03 also served)',birth(27,3,1996,6,1),['10a','02','03'],true,'released'],
 ['14 withheld, with convention-dependent sibling',birth(26,8,1964,21,1),[],false,'not_evaluable'],
 ['10a with its sibling 05 withheld (Phá Quân sole: D-8a 02 and 03 also served)',birth(12,9,1974,16,1),['10a','02','03'],true,'released'],
 ['only convention-dependent',birth(21,8,1993,17,1),[],false,'not_evaluable'],
 ['star outside Menh',birth(10,3,1993,12,1),[],false,'no_applicable'],
 ['uncertain calendar',birth(7,7,1967,18,1),[],false,'not_evaluable'],
 // Literal D-8a witnesses (units files, ENGINE_CAST): solo-host positives and a co-hosted UNRESOLVED.
 ['D-8a 02 and 03 solo (24a contested keeps the chart undetermined)',birth(3,6,1964,22,-1),['10a','02','03'],true,'released'],
 // D-8a 02, 03 and 24a solo female: P2M3:pha_quan:menh:25..28 (Rule-E CONTESTED, released in Wave 10 #1152) set selection.undetermined = true.
 ['D-8a 02, 03 and 24a solo female',birth(17,2,2003,12,-1),['02','03','24a'],true,'released'],
 ['D-8a 02 and 03 co-hosted: UNRESOLVED',birth(24,4,1986,22,1),[],false,'not_evaluable']
].map(row=>[...row,'pha_quan']);
// Literal source-scoped outcomes independently checked by the backend wave regression.
const otherCases=[
 // Tham Lang co-hosts, so the D-8a Vũ Khúc 02 is UNRESOLVED and the chart is undetermined.
 ['Vũ Khúc two readings',birth(19,3,1969,16,1),['03a','04a'],true,'released','vu_khuc'],
 ['Vũ Khúc convention sibling',birth(10,1,1960,4,1),['03a'],true,'released','vu_khuc'],
 // Vũ Khúc sole in Mệnh: only the D-8a 02 is served; 03a stays contested, so the chart is undetermined (was not_evaluable).
 ['Vũ Khúc contested',birth(24,5,2004,14,-1),['02'],true,'released','vu_khuc'],
 // The D-8a 02 is UNRESOLVED here (SCOPE-1), so never a settled negative.
 ['Vũ Khúc conditions absent',birth(17,3,1998,4,-1),[],false,'not_evaluable','vu_khuc'],
 ['Vũ Khúc 02 solo (D-8a)',birth(10,9,2015,8,-1),['02'],false,'released','vu_khuc'],
 ['Cự Môn 04',birth(14,5,1987,2,1),['04'],false,'released','cu_mon'],
 ['Cự Môn 05 adverse',birth(13,12,1978,0,1),['05'],false,'released','cu_mon'],
 // Thiên Cơ co-hosts, so the D-8a Cự Môn 08d is UNRESOLVED and the chart is undetermined.
 ['Cự Môn 06 cohost',birth(23,12,2024,18,-1),['06'],true,'released','cu_mon'],
 ['Cự Môn 08d solo female (D-8a)',birth(1,6,1975,10,-1),['08d'],false,'released','cu_mon'],
 ['Cự Môn near miss',birth(15,2,1960,22,1),[],false,'no_applicable','cu_mon'],
 // Liêm Trinh co-hosts, so the D-8a Thiên Tướng 02 is UNRESOLVED and the chart is undetermined.
 ['Thiên Tướng 04c',birth(18,6,1987,12,-1),['04c'],true,'released','thien_tuong'],
 ['Thiên Tướng 02 solo (D-8a)',birth(3,9,1961,18,-1),['02'],false,'released','thien_tuong'],
 ['Thiên Tướng conditions absent',birth(10,2,1997,20,-1),[],false,'not_evaluable','thien_tuong'],
 ['Liêm Trinh 08a',birth(12,9,1964,14,1),['08a'],false,'released','liem_trinh'],
 ['Liêm Trinh 09 conditions absent',birth(12,2,1966,3,1),[],false,'no_applicable','liem_trinh'],
 ['Liêm Trinh 09',birth(3,9,1976,0,1),['09'],false,'released','liem_trinh'],
 // Thái Âm sole in Mệnh: the D-8a 02 is also served.
 ['Thái Âm two readings',birth(27,1,1969,4,1),['05a','05b','02'],false,'released','thai_am'],
 // Thái Âm sole: only the D-8a 02 is served; 05 stays contested (was not_evaluable).
 ['Thái Âm contested',birth(13,4,1988,0,1),['02'],true,'released','thai_am'],
 // Thái Âm sole: only the D-8a 02 applies (was no_applicable).
 ['Thái Âm conditions absent',birth(10,9,1991,12,-1),['02'],false,'released','thai_am'],
 ['Thái Âm 02 solo (D-8a)',birth(22,4,2018,22,-1),['02'],false,'released','thai_am'],
 // Thiên Đồng 04a is served again at its post-release-corrected digest (V3-QA-02, REVISIONS-15).
 ['Thiên Đồng 04a Hợi Canh',birth(23,2,2000,5,-1),['04a'],false,'released','thien_dong'],
 ['Thiên Đồng 04a male peer',birth(23,2,2000,5,1),['04a'],false,'released','thien_dong'],
 ['Thiên Đồng 04a wrong stem',birth(11,9,2016,20,-1),[],false,'no_applicable','thien_dong'],
 ['Thiên Đồng Dậu Canh Q&A context only',birth(14,9,2020,21,1),[],false,'no_applicable','thien_dong'],
 ['Tử Vi 09',birth(5,2,2013,2,-1),['09'],false,'released','tu_vi'],
 ['Tử Vi 19b',birth(3,3,1973,22,1),['19b'],false,'released','tu_vi'],
 ['Tử Vi contested (Quý stem)',birth(16,1,1994,2,-1),[],false,'not_evaluable','tu_vi'],
 ['Tử Vi contested (male chart)',birth(3,8,2002,14,1),[],false,'not_evaluable','tu_vi'],
 ['Tử Vi conditions absent',birth(24,3,2000,6,-1),[],false,'no_applicable','tu_vi'],
 ['Thiên Phủ 05',birth(23,12,1999,4,-1),['05'],false,'released','thien_phu'],
 ['Thiên Phủ 06a',birth(17,10,1986,18,1),['06a'],false,'released','thien_phu'],
 ['Thiên Phủ 06b',birth(3,9,1980,18,1),['06b'],false,'released','thien_phu'],
 ['Thiên Phủ 05 contested (female 空劫, DSP-58 guard)',birth(22,9,1979,22,-1),[],false,'not_evaluable','thien_phu'],
 ['Thiên Phủ 06a contested (female 空劫, DSP-58 guard)',birth(22,7,2011,20,-1),[],false,'not_evaluable','thien_phu'],
 ['Thiên Phủ 06b contested at Thìn',birth(15,1,1985,18,1),[],false,'not_evaluable','thien_phu'],
 ['Thiên Phủ 06b contested at Mùi',birth(11,9,2020,2,1),[],false,'not_evaluable','thien_phu'],
 ['Thiên Phủ 06b contested (female)',birth(15,12,2024,18,-1),[],false,'not_evaluable','thien_phu'],
 ['Thiên Phủ conditions absent',birth(10,12,2001,10,-1),[],false,'no_applicable','thien_phu'],
 // Served under the owner-adopted D-8a decision: only on a chart where the host is the only main star in Mệnh.
 ['Tham Lang 05a solo female',birth(18,9,2011,22,-1),['05a'],false,'released','tham_lang'],
 ['Tham Lang 05a co-hosted',birth(9,5,1963,16,-1),[],false,'not_evaluable','tham_lang'],
 ['Tham Lang 05a male',birth(21,12,1975,8,1),[],false,'no_applicable','tham_lang'],
 ['Thiên Lương 02 and 07a solo female',birth(18,9,2020,8,-1),['02','07a'],false,'released','thien_luong'],
 ['Thiên Lương 02 solo male',birth(21,9,2017,4,1),['02'],false,'released','thien_luong'],
 ['Thiên Lương co-hosted',birth(12,10,1981,14,-1),[],false,'not_evaluable','thien_luong'],
 // M3:menh:that_sat:19 was activated in PR #1054 (solo female Thất Sát at Mệnh); co-hosted stays unresolved and male does not apply.
 ['Thất Sát 19 solo female (released)',birth(28,12,1978,16,-1),['19'],true,'released','that_sat'],
 ['Thất Sát 19 co-hosted',birth(20,12,1988,18,-1),[],false,'not_evaluable','that_sat'],
 ['Thất Sát 19 male',birth(18,9,1982,9,1),[],false,'no_applicable','that_sat'],
 // Served under the owner-adopted D-8 S1/S2 (D8-REG) decision, active from the #430 accepted base: literal engine-cast witnesses of Thiên Cơ 03a.
 ['Thiên Cơ 03a positive (D-8)',birth(9,4,1989,0,1),['03a'],false,'released','thien_co'],
 ['Thiên Cơ 03a UNRESOLVED',birth(9,5,1970,10,-1),[],false,'not_evaluable','thien_co'],
 ['Thiên Cơ 03a negative',birth(17,11,1975,16,1),[],false,'no_applicable','thien_co'],
 ['Thiên Cơ 03a negative (female)',birth(12,10,1981,14,-1),[],false,'no_applicable','thien_co']
];
// Released Ref001 co-host units outside Mệnh, engine casts checked by the backend wave regression
// (Tham Lang / Phúc Đức :2 and Liêm Trinh / Mệnh 09 above are engine casts found against the committed runtime).
const palaceCases=[
 ['Tham Lang + Liêm Trinh at Phúc Đức',birth(17,5,1970,16,1),['P2:tham_lang:phuc_duc:2'],false,'released','tham_lang','phuc_duc'],
 ['Tham Lang + Tử Vi at Phúc Đức',birth(25,5,1980,8,1),['P2:tham_lang:phuc_duc:3'],false,'released','tham_lang','phuc_duc'],
 ['Liêm Trinh + Phá Quân at Phúc Đức',birth(25,1,1980,12,1),['P2:liem_trinh:phuc_duc:5'],false,'released','liem_trinh','phuc_duc'],
 ['Phá Quân + Vũ Khúc at Phu Thê',birth(25,5,1980,8,1),['P2:pha_quan:phu_the:2'],false,'released','pha_quan','phu_the'],
 ['Thiên Lương + Thiên Cơ at Nô Bộc',birth(5,4,1980,8,1),['P2:thien_luong:no_boc:2'],false,'released','thien_luong','no_boc'],
 ['Thiên Tướng + Vũ Khúc at Quan Lộc',birth(17,1,1980,4,1),['P2:thien_tuong:quan_loc:5'],false,'released','thien_tuong','quan_loc'],
 ['Thất Sát + Tử Vi at Thiên Di',birth(1,6,1960,14,1),['P2:that_sat:thien_di:5'],false,'released','that_sat','thien_di'],
 // Scope-008 (#1185) settled the solo opening P2:tu_vi:tai_bach:2 / P2:thien_phu:tai_bach:2 listed-pair DOES_NOT_APPLY, resolving undetermined -> false.
 ['Tử Vi + Thiên Phủ at Tài Bạch',birth(7,1,1960,14,-1),['P2:tu_vi:tai_bach:1'],false,'released','tu_vi','tai_bach'],
 ['Thiên Phủ + Tử Vi at Tài Bạch (REVISIONS-9 successor; Scope-008 resolved SCOPE-1 peer)',birth(7,1,1960,14,-1),['P2:thien_phu:tai_bach:1'],false,'released','thien_phu','tai_bach'],
 // Tài Bạch batch 2 (solo openings; engine-cast witnesses of docs/knowledge/research/v3-p2-tai-bach-units-2).
 ['Tử Vi alone at Tài Bạch',birth(28,6,1960,6,1),['P2:tu_vi:tai_bach:2'],false,'released','tu_vi','tai_bach'],
 ['Thiên Cơ alone at Tài Bạch',birth(4,4,1960,0,1),['P2:thien_co:tai_bach:1'],false,'released','thien_co','tai_bach'],
 ['Thiên Đồng alone at Tài Bạch',birth(10,4,1960,2,1),['P2:thien_dong:tai_bach:1'],false,'released','thien_dong','tai_bach'],
 ['Cự Môn alone at Tài Bạch',birth(28,3,1960,14,1),['P2:cu_mon:tai_bach:1'],false,'released','cu_mon','tai_bach'],
 // Tài Bạch batch 4 (engine-cast witnesses of docs/knowledge/research/v3-p2-tai-bach-units-4); Scope-008 (#1185) settled solo-opening SCOPE-1 peers -> undetermined=false.
 ['Thiên Cơ + Cự Môn at Tài Bạch',birth(16,4,1961,18,1),['P2:thien_co:tai_bach:2'],false,'released','thien_co','tai_bach'],
 ['Cự Môn + Thiên Cơ at Tài Bạch',birth(16,4,1961,18,1),['P2:cu_mon:tai_bach:2'],false,'released','cu_mon','tai_bach'],
 ['Thiên Đồng + Cự Môn at Tài Bạch',birth(25,4,1961,22,1),['P2:thien_dong:tai_bach:2'],false,'released','thien_dong','tai_bach'],
 ['Cự Môn + Thiên Đồng at Tài Bạch',birth(25,4,1961,22,1),['P2:cu_mon:tai_bach:3'],false,'released','cu_mon','tai_bach'],
 // Tài Bạch batch 5 (engine-cast witness of docs/knowledge/research/v3-p2-tai-bach-units-5).
 ['Thiên Phủ alone at Tài Bạch',birth(16,4,1960,14,1),['P2:thien_phu:tai_bach:2'],false,'released','thien_phu','tai_bach'],
 // Thiên Di batch 1 (engine-cast witnesses of docs/knowledge/research/v3-p2-thien-di-units).
 ['Tử Vi + Thiên Phủ at Thiên Di',birth(28,2,1960,14,1),['P2:tu_vi:thien_di:1'],false,'released','tu_vi','thien_di'],
 ['Tử Vi + Thiên Tướng at Thiên Di',birth(16,1,1960,6,1),['P2:tu_vi:thien_di:2'],false,'released','tu_vi','thien_di'],
 ['Thái Dương alone at Thiên Di',birth(1,3,1960,20,1),['P2:thai_duong:thien_di:1'],false,'released','thai_duong','thien_di'],
 ['Thiên Đồng alone at Thiên Di',birth(4,1,1960,18,1),['P2:thien_dong:thien_di:1'],false,'released','thien_dong','thien_di'],
 // Quan Lộc Thất Sát:2 / Liêm Trinh:2 pair (r2 packet positive_a: clean of CO-1 supporting-star arms).
 ['Thất Sát + Liêm Trinh at Quan Lộc',birth(13,2,1960,10,1),['P2:that_sat:quan_loc:2'],false,'released','that_sat','quan_loc'],
 ['Liêm Trinh + Thất Sát at Quan Lộc',birth(13,2,1960,10,1),['P2:liem_trinh:quan_loc:2'],false,'released','liem_trinh','quan_loc'],
 // Nô Bộc batch 1 (engine-cast witnesses of docs/knowledge/research/v3-p2-no-boc-units).
 ['Tử Vi + Thiên Tướng at Nô Bộc',birth(16,1,1960,4,1),['P2:tu_vi:no_boc:1'],false,'released','tu_vi','no_boc'],
 ['Thiên Phủ alone at Nô Bộc',birth(16,1,1960,18,1),['P2:thien_phu:no_boc:1'],false,'released','thien_phu','no_boc'],
 // Scope-008 (#1185) settled solo opening P2:thien_phu:no_boc:1 listed-pair DOES_NOT_APPLY -> undetermined=false.
 ['Thiên Phủ + Tử Vi at Nô Bộc',birth(22,2,1960,10,1),['P2:thien_phu:no_boc:2'],false,'released','thien_phu','no_boc'],
 ['Thiên Tướng + Tử Vi at Nô Bộc',birth(16,1,1960,4,1),['P2:thien_tuong:no_boc:1'],false,'released','thien_tuong','no_boc'],
 // Phúc Đức batch 1 (engine-cast positives of docs/knowledge/research/v3-p2-phuc-duc-units).
 ['Thiên Cơ + Thiên Lương at Phúc Đức',birth(16,4,1960,16,-1),['P2:thien_co:phuc_duc:1'],false,'released','thien_co','phuc_duc'],
 ['Thiên Đồng + Thiên Lương at Phúc Đức',birth(10,1,1960,2,-1),['P2:thien_dong:phuc_duc:1'],false,'released','thien_dong','phuc_duc'],
 ['Thiên Đồng + Thái Âm at Phúc Đức',birth(28,1,1960,20,-1),['P2:thien_dong:phuc_duc:2'],false,'released','thien_dong','phuc_duc'],
 ['Thái Âm + Thiên Đồng at Phúc Đức',birth(28,1,1960,20,-1),['P2:thai_am:phuc_duc:1'],false,'released','thai_am','phuc_duc'],
 // Phu Thê batch 1 (engine-cast positives of docs/knowledge/research/v3-p2-phu-the-units).
 ['Liêm Trinh + Thất Sát at Phu Thê',birth(10,3,1961,22,1),['P2:liem_trinh:phu_the:1'],false,'released','liem_trinh','phu_the'],
 ['Thất Sát + Liêm Trinh at Phu Thê',birth(10,3,1961,22,1),['P2:that_sat:phu_the:1'],false,'released','that_sat','phu_the'],
 ['Thiên Cơ + Thiên Lương at Phu Thê',birth(1,3,1960,18,1),['P2:thien_co:phu_the:1'],false,'released','thien_co','phu_the'],
 ['Thiên Lương + Thiên Cơ at Phu Thê',birth(1,3,1960,18,1),['P2:thien_luong:phu_the:1'],false,'released','thien_luong','phu_the'],
 // Phúc Đức batch 2 (engine-cast positives of docs/knowledge/research/v3-p2-phuc-duc-units-2).
 ['Tử Vi + Phá Quân at Phúc Đức',birth(16,4,1961,10,1),['P2:tu_vi:phuc_duc:1'],false,'released','tu_vi','phuc_duc'],
 ['Cự Môn + Thiên Cơ at Phúc Đức',birth(1,3,1961,2,1),['P2:cu_mon:phuc_duc:1'],false,'released','cu_mon','phuc_duc'],
 ['Thiên Tướng + Tử Vi at Phúc Đức',birth(10,4,1960,4,-1),['P2:thien_tuong:phuc_duc:1'],false,'released','thien_tuong','phuc_duc'],
 ['Phá Quân + Liêm Trinh at Phúc Đức',birth(16,2,1961,2,1),['P2:pha_quan:phuc_duc:1'],false,'released','pha_quan','phuc_duc'],
 // Điền Trạch batch 1 (engine-cast positives of docs/knowledge/research/v3-p2-dien-trach-units).
 ['Liêm Trinh + Thất Sát at Điền Trạch',birth(1,4,1961,10,1),['P2:liem_trinh:dien_trach:1'],false,'released','liem_trinh','dien_trach'],
 ['Liêm Trinh + Thiên Tướng at Điền Trạch',birth(16,1,1960,8,1),['P2:liem_trinh:dien_trach:2'],false,'released','liem_trinh','dien_trach'],
 // Tử Tức / Phụ Mẫu batch 1 (engine-cast positives; OD-H5-SCOPE-01 section notice).
 ['Vũ Khúc + Tham Lang at Tử Tức',birth(25,3,1961,22,1),['P2:vu_khuc:tu_tuc:1'],false,'released','vu_khuc','tu_tuc'],
 ['Liêm Trinh + Thiên Phủ at Tử Tức',birth(28,2,1960,4,-1),['P2:liem_trinh:tu_tuc:1'],false,'released','liem_trinh','tu_tuc'],
 ['Thiên Phủ + Vũ Khúc at Tử Tức',birth(16,1,1960,20,1),['P2:thien_phu:tu_tuc:1'],false,'released','thien_phu','tu_tuc'],
 ['Cự Môn + Thiên Cơ at Tử Tức (successor :2)',birth(18,3,1961,18,1),['P2:cu_mon:tu_tuc:2'],false,'released','cu_mon','tu_tuc'],
 ['Thiên Lương + Thiên Cơ at Tử Tức',birth(1,3,1960,16,-1),['P2:thien_luong:tu_tuc:1'],false,'released','thien_luong','tu_tuc'],
 ['Tử Vi + Thiên Tướng at Phụ Mẫu',birth(16,1,1960,20,1),['P2:tu_vi:phu_mau:1'],false,'released','tu_vi','phu_mau'],
 ['Liêm Trinh + Thiên Phủ at Phụ Mẫu',birth(7,1,1960,20,1),['P2:liem_trinh:phu_mau:1'],false,'released','liem_trinh','phu_mau'],
 ['Thiên Phủ + Tử Vi at Phụ Mẫu',birth(1,1,1960,0,1),['P2:thien_phu:phu_mau:1'],false,'released','thien_phu','phu_mau'],
 ['Thiên Tướng + Tử Vi at Phụ Mẫu',birth(16,1,1960,20,1),['P2:thien_tuong:phu_mau:1'],false,'released','thien_tuong','phu_mau'],
 // Phụ Mẫu batch 2 solo openings (engine-cast positives; OD-H5-SCOPE-01 section notice).
 ['Vũ Khúc alone at Phụ Mẫu',birth(28,4,1960,16,-1),['P2:vu_khuc:phu_mau:1'],false,'released','vu_khuc','phu_mau'],
 ['Thất Sát alone at Phụ Mẫu',birth(13,1,1960,0,1),['P2:that_sat:phu_mau:1'],false,'released','that_sat','phu_mau'],
 ['Phá Quân alone at Phụ Mẫu',birth(10,1,1960,8,1),['P2:pha_quan:phu_mau:1'],false,'released','pha_quan','phu_mau'],
 // Điền Trạch batch 3 (engine-cast positive of docs/knowledge/research/v3-p2-dien-trach-units-3).
 ['Thiên Tướng + Tử Vi at Điền Trạch',birth(1,3,1960,4,-1),['P2:thien_tuong:dien_trach:1'],false,'released','thien_tuong','dien_trach'],
 // Huynh Đệ batch 1 (engine-cast positives of docs/knowledge/research/v3-p2-huynh-de-units).
 ['Thiên Phủ alone at Huynh Đệ',birth(25,2,1960,4,1),['P2:thien_phu:huynh_de:1'],false,'released','thien_phu','huynh_de'],
 // Huynh Đệ batch 2 (engine-cast positive of docs/knowledge/research/v3-p2-huynh-de-units-2).
 ['Thất Sát at Huynh Đệ (Tý/Ngọ/Dần/Thân)',birth(16,1,1960,0,1),['P2:that_sat:huynh_de:1'],false,'released','that_sat','huynh_de'],
 // Tật Ách batch 1 (engine-cast positives of docs/knowledge/research/v3-p2-tat-ach-units); Thiên Phủ :1 is released below as its REVISIONS-14 successor.
 ['Tử Vi alone at Tật Ách',birth(28,1,1960,6,1),['P2:tu_vi:tat_ach:1'],false,'released','tu_vi','tat_ach'],
 ['Thiên Tướng alone at Tật Ách',birth(1,1,1960,22,-1),['P2:thien_tuong:tat_ach:1'],false,'released','thien_tuong','tat_ach'],
 ['Thất Sát alone at Tật Ách',birth(1,1,1960,0,1),['P2:that_sat:tat_ach:1'],false,'released','that_sat','tat_ach'],
 ['Phá Quân alone at Tật Ách',birth(16,1,1960,20,1),['P2:pha_quan:tat_ach:1'],false,'released','pha_quan','tat_ach'],
 // Thiên Di batch 2 (engine-cast positives of docs/knowledge/research/v3-p2-thien-di-units-2).
 ['Thiên Cơ alone at Thiên Di',birth(10,1,1960,14,1),['P2:thien_co:thien_di:1'],false,'released','thien_co','thien_di'],
 ['Cự Môn alone at Thiên Di',birth(10,1,1960,6,1),['P2:cu_mon:thien_di:1'],false,'released','cu_mon','thien_di'],
 ['Thiên Tướng alone at Thiên Di',birth(19,3,1960,20,1),['P2:thien_tuong:thien_di:1'],false,'released','thien_tuong','thien_di'],
 ['Thiên Lương alone at Thiên Di',birth(13,3,1960,18,1),['P2:thien_luong:thien_di:1'],false,'released','thien_luong','thien_di'],
 // Quan Lộc batch 3 (engine-cast positive of docs/knowledge/research/v3-p2-quan-loc-units-3).
 ['Tử Vi + Phá Quân at Quan Lộc',birth(19,2,1961,10,1),['P2:tu_vi:quan_loc:2'],false,'released','tu_vi','quan_loc'],
 ['Phá Quân + Tử Vi at Quan Lộc',birth(19,2,1961,10,1),['P2:pha_quan:quan_loc:4'],false,'released','pha_quan','quan_loc'],
 // Nô Bộc batch 2 (engine-cast positive of docs/knowledge/research/v3-p2-no-boc-units-2).
 ['Thất Sát alone at Nô Bộc',birth(4,1,1960,20,-1),['P2:that_sat:no_boc:1'],false,'released','that_sat','no_boc'],
 // Phu Thê batch 2 (engine-cast positives of docs/knowledge/research/v3-p2-phu-the-units-2).
 ['Tử Vi alone at Phu Thê',birth(7,2,1960,12,1),['P2:tu_vi:phu_the:1'],false,'released','tu_vi','phu_the'],
 ['Cự Môn alone at Phu Thê',birth(28,1,1960,12,1),['P2:cu_mon:phu_the:1'],false,'released','cu_mon','phu_the'],
 ['Thiên Tướng alone at Phu Thê',birth(28,1,1960,2,1),['P2:thien_tuong:phu_the:1'],false,'released','thien_tuong','phu_the'],
 // Điền Trạch batch 4 (engine-cast positives of docs/knowledge/research/v3-p2-dien-trach-units-4).
 ['Thiên Cơ alone at Điền Trạch',birth(1,1,1960,8,1),['P2:thien_co:dien_trach:1'],false,'released','thien_co','dien_trach'],
 ['Thiên Phủ alone at Điền Trạch',birth(4,1,1960,14,1),['P2:thien_phu:dien_trach:1'],false,'released','thien_phu','dien_trach'],
 // Withheld-unit fixes (REVISIONS-14; engine-cast positives of the units' own witness files).
 ['Tử Vi alone at Điền Trạch',birth(10,3,1960,0,1),['P2:tu_vi:dien_trach:1'],false,'released','tu_vi','dien_trach'],
 ['Thiên Lương + Thiên Cơ at Điền Trạch',birth(7,3,1960,4,-1),['P2:thien_luong:dien_trach:1'],false,'released','thien_luong','dien_trach'],
 ['Tử Vi alone at Huynh Đệ',birth(4,3,1960,16,1),['P2:tu_vi:huynh_de:1'],false,'released','tu_vi','huynh_de'],
 ['Thiên Phủ alone at Tật Ách',birth(22,2,1960,8,1),['P2:thien_phu:tat_ach:1'],false,'released','thien_phu','tat_ach'],
 // AUTHORITY_V2-cited palace units, served since V3_DOMAIN_AUTHORITY_V2_BASE was first set to the reviewed main merge (8bb26890, #530; #606 d539bf6e; now #854 048371b3): the first
 // engine-cast APPLIES witness of each unit's research packet (a *-r2 successor packet replaces its base), with the served set and the
 // undetermined flag the committed runtime returns for that selection.
 ['AUTHORITY_V2-cited P2:pha_quan:dien_trach:1 (positive)',birth(10,3,1963,0,1),['P2:pha_quan:dien_trach:1'],false,'released','pha_quan','dien_trach'],
 ['AUTHORITY_V2-cited P2:thien_tuong:tai_bach:2 (positive)',birth(1,1,1962,10,-1),['P2:thien_tuong:tai_bach:2'],false,'released','thien_tuong','tai_bach'],
 ['AUTHORITY_V2-cited P2:thien_tuong:tai_bach:3 (positive)',birth(25,3,1963,16,1),['P2:thien_tuong:tai_bach:3'],false,'released','thien_tuong','tai_bach'],
 ['AUTHORITY_V2-cited P2:cu_mon:tat_ach:1 (positive)',birth(1,2,1960,8,1),['P2:cu_mon:tat_ach:1'],false,'released','cu_mon','tat_ach'],
 ['AUTHORITY_V2-cited P2:thien_dong:dien_trach:1 (positive)',birth(7,3,1962,18,1),['P2:thien_dong:dien_trach:1'],false,'released','thien_dong','dien_trach'],
 ['AUTHORITY_V2-cited P2:thai_duong:phuc_duc:1 (positive)',birth(10,2,1960,8,-1),['P2:thai_duong:phuc_duc:1'],false,'released','thai_duong','phuc_duc'],
 ['AUTHORITY_V2-cited P2:thien_phu:phuc_duc:1 (positive)',birth(22,4,1961,10,1),['P2:thien_phu:phuc_duc:1'],false,'released','thien_phu','phuc_duc'],
 ['AUTHORITY_V2-cited P2:thien_tuong:huynh_de:1 (positive)',birth(1,1,1960,6,1),['P2:thien_tuong:huynh_de:1'],false,'released','thien_tuong','huynh_de'],
 ['AUTHORITY_V2-cited P2:thien_tuong:tu_tuc:1 (positive)',birth(19,1,1960,2,1),['P2:thien_tuong:tu_tuc:1'],false,'released','thien_tuong','tu_tuc'],
 ['AUTHORITY_V2-cited P2:that_sat:tu_tuc:1 (positive)',birth(3,3,1960,12,1),['P2:that_sat:tu_tuc:1'],false,'released','that_sat','tu_tuc'],
 ['AUTHORITY_V2-cited P2:that_sat:tu_tuc:2 (positive)',birth(7,4,1961,2,-1),['P2:that_sat:tu_tuc:2'],false,'released','that_sat','tu_tuc'],
 ['AUTHORITY_V2-cited P2:vu_khuc:no_boc:3 (positive)',birth(7,1,1960,20,-1),['P2:vu_khuc:no_boc:3'],false,'released','vu_khuc','no_boc'],
 ['AUTHORITY_V2-cited P2:thien_dong:no_boc:1 (positive)',birth(16,2,1961,12,1),['P2:thien_dong:no_boc:1'],false,'released','thien_dong','no_boc'],
 ['AUTHORITY_V2-cited P2:vu_khuc:dien_trach:1 (positive)',birth(2,1,1960,14,1),['P2:vu_khuc:dien_trach:1'],false,'released','vu_khuc','dien_trach'],
 ['AUTHORITY_V2-cited P2:vu_khuc:dien_trach:2 (positive)',birth(10,1,1960,8,1),['P2:vu_khuc:dien_trach:2'],false,'released','vu_khuc','dien_trach'],
 ['AUTHORITY_V2-cited P2:liem_trinh:huynh_de:1 (positive)',birth(4,2,1960,4,1),['P2:liem_trinh:huynh_de:1'],false,'released','liem_trinh','huynh_de'],
 ['AUTHORITY_V2-cited P2:liem_trinh:huynh_de:2 (positive)',birth(26,2,1961,12,1),['P2:liem_trinh:huynh_de:2'],false,'released','liem_trinh','huynh_de'],
 ['AUTHORITY_V2-cited P2:thien_dong:phu_the:1 (positive)',birth(13,3,1960,18,1),['P2:thien_dong:phu_the:1'],false,'released','thien_dong','phu_the'],
 ['AUTHORITY_V2-cited P2:thien_dong:no_boc:3 (positive)',birth(3,1,1960,20,-1),['P2:thien_dong:no_boc:3'],false,'released','thien_dong','no_boc'],
 ['AUTHORITY_V2-cited P2:vu_khuc:dien_trach:3 (positive)',birth(20,3,1961,10,1),['P2:vu_khuc:dien_trach:3'],false,'released','vu_khuc','dien_trach'],
 ['AUTHORITY_V2-cited P2:liem_trinh:huynh_de:3 (positive)',birth(1,2,1960,18,1),['P2:liem_trinh:huynh_de:3'],false,'released','liem_trinh','huynh_de'],
 ['AUTHORITY_V2-cited P2:thien_dong:phu_mau:1 (positive)',birth(28,1,1960,18,1),['P2:thien_dong:phu_mau:1'],false,'released','thien_dong','phu_mau'],
 ['AUTHORITY_V2-cited P2:thien_dong:phu_mau:2 (positive)',birth(10,1,1960,0,1),['P2:thien_dong:phu_mau:2'],false,'released','thien_dong','phu_mau'],
 ['AUTHORITY_V2-cited P2:vu_khuc:phuc_duc:1 (positive)',birth(1,2,1960,10,-1),['P2:vu_khuc:phuc_duc:1'],false,'released','vu_khuc','phuc_duc'],
 ['AUTHORITY_V2-cited P2:vu_khuc:phuc_duc:2 (positive)',birth(8,1,1960,2,-1),['P2:vu_khuc:phuc_duc:2'],false,'released','vu_khuc','phuc_duc'],
 ['AUTHORITY_V2-cited P2:vu_khuc:tai_bach:1 (positive)',birth(28,4,1961,18,1),['P2:vu_khuc:tai_bach:1'],false,'released','vu_khuc','tai_bach'],
 ['AUTHORITY_V2-cited P2:vu_khuc:tai_bach:2 (positive)',birth(22,4,1961,22,1),['P2:vu_khuc:tai_bach:2'],false,'released','vu_khuc','tai_bach'],
 ['AUTHORITY_V2-cited P2:pha_quan:tu_tuc:1 (positive)',birth(17,3,1961,22,1),['P2:pha_quan:tu_tuc:1'],false,'released','pha_quan','tu_tuc'],
 ['AUTHORITY_V2-cited P2:pha_quan:tu_tuc:2 (positive)',birth(17,3,1961,18,1),['P2:pha_quan:tu_tuc:2'],false,'released','pha_quan','tu_tuc'],
 ['AUTHORITY_V2-cited P2:thien_phu:quan_loc:1 (positive)',birth(1,2,1960,8,1),['P2:thien_phu:quan_loc:1'],false,'released','thien_phu','quan_loc'],
 ['AUTHORITY_V2-cited P2:tu_vi:tu_tuc:1 (positive)',birth(17,3,1961,22,1),['P2:tu_vi:tu_tuc:1'],false,'released','tu_vi','tu_tuc'],
 ['AUTHORITY_V2-cited P2:thai_am:phu_mau:6 (positive)',birth(4,2,1960,6,1),['P2:thai_am:phu_mau:6'],false,'released','thai_am','phu_mau'],
 ['AUTHORITY_V2-cited P2:thien_co:tu_tuc:7 (positive)',birth(25,5,1962,12,1),['P2:thien_co:tu_tuc:7'],false,'released','thien_co','tu_tuc'],
 // Presence-only batch E/F/G units (no servedUnder) released on main without a literal witness here (the coverage check failed on main
 // 9c85cdc3 for these eight): the same first engine-cast APPLIES witness of their research packet, served set as the runtime returns it.
 ['presence-only P2:vu_khuc:no_boc:1 (positive)',birth(1,1,1960,12,1),['P2:vu_khuc:no_boc:1'],false,'released','vu_khuc','no_boc'],
 ['presence-only P2:vu_khuc:no_boc:2 (positive)',birth(28,1,1960,4,1),['P2:vu_khuc:no_boc:2'],false,'released','vu_khuc','no_boc'],
 ['presence-only P2:vu_khuc:no_boc:4 (positive)',birth(26,1,1960,18,1),['P2:vu_khuc:no_boc:4'],false,'released','vu_khuc','no_boc'],
 ['presence-only P2:vu_khuc:no_boc:5 (positive)',birth(24,2,1961,12,1),['P2:vu_khuc:no_boc:5'],false,'released','vu_khuc','no_boc'],
 ['presence-only P2:tham_lang:phu_the:1 (positive)',birth(28,1,1960,0,1),['P2:tham_lang:phu_the:1'],false,'released','tham_lang','phu_the'],
 ['presence-only P2:tham_lang:phu_the:2 (positive)',birth(4,2,1960,2,1),['P2:tham_lang:phu_the:2'],false,'released','tham_lang','phu_the'],
 ['presence-only P2:thien_luong:quan_loc:1 (positive)',birth(7,3,1960,6,1),['P2:thien_luong:quan_loc:1'],false,'released','thien_luong','quan_loc'],
 ['presence-only P2:thien_luong:quan_loc:2 (positive)',birth(2,2,1960,8,1),['P2:thien_luong:quan_loc:2'],false,'released','thien_luong','quan_loc'],
 // Released Wave 4-7.2 AUTHORITY_V2 non-Mệnh Chính Tinh rendering witnesses (auto-located from live runtime):
 ['Wave 4-7.2 P2:pha_quan:tai_bach:2 (positive)',birth(20,6,1985,7,-1),["P2:pha_quan:tai_bach:2"],false,'released','pha_quan','tai_bach'],
 ['Wave 4-7.2 P2:thien_dong:tu_tuc:1 (positive)',birth(20,6,1985,7,-1),["P2:thien_dong:tu_tuc:1"],false,'released','thien_dong','tu_tuc'],
 ['Wave 4-7.2 P2:thai_am:tai_bach:3 (positive)',birth(15,6,1990,18,1),["P2:thai_am:tai_bach:3"],false,'released','thai_am','tai_bach'],
 ['Wave 4-7.2 P2:tham_lang:quan_loc:1 (positive)',birth(15,8,1991,18,1),["P2:tham_lang:quan_loc:1"],false,'released','tham_lang','quan_loc'],
 ['Wave 4-7.2 P2:vu_khuc:phu_the:1 (positive)',birth(3,11,1992,0,-1),["P2:vu_khuc:phu_the:1"],false,'released','vu_khuc','phu_the'],
 ['Wave 4-7.2 P2:thai_am:huynh_de:1 (positive)',birth(19,2,1996,9,-1),["P2:thai_am:huynh_de:1"],false,'released','thai_am','huynh_de'],
 ['Wave 4-7.2 P2:that_sat:phuc_duc:1 (positive)',birth(6,7,1990,12,1),["P2:that_sat:phuc_duc:1"],false,'released','that_sat','phuc_duc'],
 ['Wave 4-7.2 P2:thai_duong:no_boc:1 (positive)',birth(6,7,1990,12,1),["P2:thai_duong:no_boc:1"],false,'released','thai_duong','no_boc'],
 ['Wave 4-7.2 P2:thien_co:huynh_de:1 (positive)',birth(7,7,1990,12,1),["P2:thien_co:huynh_de:1"],false,'released','thien_co','huynh_de'],
 ['Wave 4-7.2 P2:tham_lang:tai_bach:2 (positive)',birth(12,8,1988,7,-1),["P2:tham_lang:tai_bach:2"],false,'released','tham_lang','tai_bach'],
 ['Wave 4-7.2 P2:cu_mon:phu_mau:1 (positive)',birth(21,7,1962,0,1),["P2:cu_mon:phu_mau:1"],false,'released','cu_mon','phu_mau'],
 ['Wave 4-7.2 P2:liem_trinh:tai_bach:1 (positive)',birth(15,7,1993,0,-1),["P2:liem_trinh:tai_bach:1"],false,'released','liem_trinh','tai_bach'],
 ['Wave 4-7.2 P2:pha_quan:tai_bach:1 (positive)',birth(15,7,1990,18,-1),["P2:pha_quan:tai_bach:1"],false,'released','pha_quan','tai_bach'],
 ['Wave 4-7.2 P2:thien_luong:huynh_de:1 (positive)',birth(15,2,1985,12,-1),["P2:thien_luong:huynh_de:1"],false,'released','thien_luong','huynh_de'],
 ['Wave 4-7.2 P2:pha_quan:no_boc:1 (positive)',birth(15,7,1984,0,-1),["P2:pha_quan:no_boc:1"],false,'released','pha_quan','no_boc'],
 ['Wave 4-7.2 P2:cu_mon:quan_loc:1 (positive)',birth(15,8,1987,18,-1),["P2:cu_mon:quan_loc:1"],false,'released','cu_mon','quan_loc'],
 ['Wave 4-7.2 P2:thai_duong:dien_trach:1 (positive)',birth(15,12,1987,0,-1),["P2:thai_duong:dien_trach:1"],false,'released','thai_duong','dien_trach'],
 ['Wave 4-7.2 P2:thien_co:phu_mau:1 (positive)',birth(15,5,1984,12,-1),["P2:thien_co:phu_mau:1"],false,'released','thien_co','phu_mau'],
 ['Wave 4-7.2 P2:thien_co:tat_ach:1 (positive)',birth(15,7,1985,12,-1),["P2:thien_co:tat_ach:1"],false,'released','thien_co','tat_ach'],
 ['Wave 4-7.2 P2:thai_am:quan_loc:2 (positive)',birth(1,3,1968,8,1),["P2:thai_am:quan_loc:2"],false,'released','thai_am','quan_loc'],
 ['Wave 4-7.2 P2:thai_duong:no_boc:2 (positive)',birth(15,6,1984,0,1),["P2:thai_duong:no_boc:2"],false,'released','thai_duong','no_boc'],
 ['Wave 4-7.2 P2:pha_quan:thien_di:1 (positive)',birth(15,6,1984,0,1),["P2:pha_quan:thien_di:1"],false,'released','pha_quan','thien_di'],
 ['Wave 4-7.2 P2:thien_dong:tat_ach:1 (positive)',birth(1,1,2000,12,1),["P2:thien_dong:tat_ach:1"],false,'released','thien_dong','tat_ach'],
 ['Wave 4-7.2 P2:cu_mon:dien_trach:5 (positive)',birth(22,3,2023,0,-1),["P2:cu_mon:dien_trach:5"],false,'released','cu_mon','dien_trach'],
 ['Wave 4-7.2 P2:tham_lang:dien_trach:1 (positive)',birth(10,3,2004,12,1),["P2:tham_lang:dien_trach:1"],false,'released','tham_lang','dien_trach'],
 ['Wave 4-7.2 P2:tham_lang:huynh_de:1 (positive)',birth(1,1,1985,0,1),["P2:tham_lang:huynh_de:1"],false,'released','tham_lang','huynh_de'],
 ['Wave 4-7.2 P2:thai_am:no_boc:1 (positive)',birth(15,3,1962,12,1),["P2:thai_am:no_boc:1"],false,'released','thai_am','no_boc'],
 ['Wave 4-7.2 P2:thien_luong:phu_mau:1 (positive)',birth(21,5,1980,4,-1),["P2:thien_luong:phu_mau:1"],false,'released','thien_luong','phu_mau'],
 ['Wave 4-7.2 P2:thai_duong:phu_the:1 (positive)',birth(10,4,1979,0,1),["P2:thai_duong:phu_the:1"],false,'released','thai_duong','phu_the'],
 ['Wave 4-7.2 P2:thai_duong:phu_mau:1 (positive)',birth(15,1,1981,0,1),["P2:thai_duong:phu_mau:1"],false,'released','thai_duong','phu_mau'],
 ['Wave 4-7.2 P2:liem_trinh:tat_ach:1 (positive)',birth(3,9,1980,8,-1),["P2:liem_trinh:tat_ach:1"],false,'released','liem_trinh','tat_ach'],
 ['Wave 4-7.2 P2:tham_lang:thien_di:1 (positive)',birth(3,9,1980,6,-1),["P2:tham_lang:thien_di:1"],false,'released','tham_lang','thien_di'],
 ['Wave 4-7.2 P2:thai_am:thien_di:1 (positive)',birth(3,1,1984,6,-1),["P2:thai_am:thien_di:1"],false,'released','thai_am','thien_di'],
 ['Wave 4-7.2 P2:thien_dong:no_boc:2 (positive)',birth(6,1,1960,12,1),["P2:thien_dong:no_boc:2"],false,'released','thien_dong','no_boc'],
 ['Wave 4-7.2 P2:cu_mon:huynh_de:1 (positive)',birth(1,2,1960,16,1),["P2:cu_mon:huynh_de:1"],false,'released','cu_mon','huynh_de'],
 ['Wave 4-7.2 P2:thai_duong:tai_bach:1 (positive)',birth(19,4,1961,0,1),["P2:thai_duong:tai_bach:1"],false,'released','thai_duong','tai_bach'],
 ['Wave 4-7.2 P2:pha_quan:huynh_de:1 (positive)',birth(22,2,1961,12,1),["P2:pha_quan:huynh_de:1"],false,'released','pha_quan','huynh_de'],
 ['Wave 4-7.2 P2:thien_co:quan_loc:1 (positive)',birth(28,1,1960,12,1),["P2:thien_co:quan_loc:1"],false,'released','thien_co','quan_loc'],
 ['Wave 4-7.2 P2:thien_co:quan_loc:2 (positive)',birth(25,2,1961,10,1),["P2:thien_co:quan_loc:2"],false,'released','thien_co','quan_loc'],
 ['Wave 4-7.2 P2:tham_lang:phu_mau:1 (positive)',birth(25,10,1960,0,1),["P2:tham_lang:phu_mau:1"],false,'released','tham_lang','phu_mau'],
 ['Wave 4-7.2 P2:thai_am:tat_ach:1 (positive)',birth(23,6,1973,16,-1),["P2:thai_am:tat_ach:1"],false,'released','thai_am','tat_ach'],
 ['Wave 4-7.2 P2:thien_luong:tai_bach:1 (positive)',birth(15,7,1984,18,-1),["P2:thien_luong:tai_bach:1"],false,'released','thien_luong','tai_bach'],
 ['Wave 4-7.2 P2:tham_lang:tu_tuc:1 (positive)',birth(15,9,1985,12,-1),["P2:tham_lang:tu_tuc:1"],false,'released','tham_lang','tu_tuc'],
 ['Wave 4-7.2 P2:vu_khuc:huynh_de:1 (positive)',birth(15,4,1980,2,-1),["P2:vu_khuc:huynh_de:1"],false,'released','vu_khuc','huynh_de'],
 ['Wave 4-7.2 P2:thai_am:tu_tuc:1 (positive)',birth(1,6,1986,12,1),["P2:thai_am:tu_tuc:1"],false,'released','thai_am','tu_tuc'],
 ['Wave 4-7.2 P2:thien_dong:huynh_de:1 (positive)',birth(15,3,1989,0,-1),["P2:thien_dong:huynh_de:1"],false,'released','thien_dong','huynh_de'],
 ['Wave 4-7.2 P2:thai_am:dien_trach:1 (positive)',birth(24,4,1986,22,1),["P2:thai_am:dien_trach:1"],false,'released','thai_am','dien_trach'],
 ['Wave 4-7.2 P2:cu_mon:no_boc:1 (positive)',birth(3,4,1996,14,1),["P2:cu_mon:no_boc:1"],false,'released','cu_mon','no_boc'],
 ['Wave 4-7.2 P2:vu_khuc:quan_loc:1 (positive)',birth(2,10,1965,5,-1),["P2:vu_khuc:quan_loc:1"],false,'released','vu_khuc','quan_loc'],
 ['Wave 4-7.2 P2:thien_co:no_boc:1 (positive)',birth(10,1,1960,12,1),["P2:thien_co:no_boc:1"],false,'released','thien_co','no_boc'],
 ['Wave 4-7.2 P2:thai_duong:quan_loc:1 (positive)',birth(10,1,1960,8,1),["P2:thai_duong:quan_loc:1"],false,'released','thai_duong','quan_loc'],
 ['Wave 4-7.2 P2:tham_lang:no_boc:1 (positive)',birth(1,3,1980,4,1),["P2:tham_lang:no_boc:1"],false,'released','tham_lang','no_boc'],
 ['Wave 4-7.2 P2:liem_trinh:no_boc:1 (positive)',birth(1,3,1980,4,1),["P2:liem_trinh:no_boc:1"],false,'released','liem_trinh','no_boc'],
 // Activated under OD-QBR01A-01 (PR #1053), resolving the prior OVERLAY_PENDING_QBR01A hold.
 ['P2:vu_khuc:tat_ach:1 (positive)',birth(5,1,1970,6,1),['P2:vu_khuc:tat_ach:1'],false,'released','vu_khuc','tat_ach'],
];
// Supporting selections use the single-selection route. The chart batch
// intentionally carries only major-star selections.
const wave9=JSON.parse(readFileSync(new NodeURL('../../../docs/engineering/release-preparation/supporting-wave9-supctx-evidence/wave9-supctx-evidence.v1.json',import.meta.url),'utf8'));
const supportingCases=[...supportingPublishedWitnesses(artifact,wave9)].map(([id,input])=>{
 const [,starId,palaceId]=id.split(':');
 return [id,birth(input.day,input.month,input.year,input.hour,input.gender),id,starId,palaceId];
});
// Released & authority-authorized units that intentionally fail closed (`not_evaluable`) on every real cast chart under current rules:
// - M3:menh:that_sat:02: stays UNRESOLVED due to LIVE_PEER M3:menh:that_sat:03a (W2-2-027; v3WaveABCServed.integration.test.mjs).
// - M3:menh:thai_duong:02a: D-1 (M/入廟) and D8A-SOLO never co-satisfy on real casts (v3DualAuthorityThaiDuong.test.mjs).
const failClosedRuntimeCases=[
 ['M3:menh:that_sat:02',birth(23,6,1973,16,-1),'that_sat','menh'],
 ['M3:menh:thai_duong:02a',birth(5,1,1970,12,1),'thai_duong','menh'],
];
const unitId=(starId,id)=>id.includes(':')?id:['pha_quan','vu_khuc'].includes(starId)?`P2M3:${starId}:menh:${id}`:`M3:menh:${starId}:${id}`;
it('covers every actually released record with a literal real-chart rendering witness',()=>{
 const witnessed=['P2:vu_khuc:thien_di:2',...[...phaCases,...otherCases,...palaceCases].flatMap(row=>row[2].map(id=>unitId(row[5],id))),...supportingCases.map(row=>row[2])];
 failClosedRuntimeCases.forEach(row=>expect(witnessed).not.toContain(row[0]));
 const releasedIds=new Set(artifact.candidates.filter(c=>c.publication==='released'&&!committedUnservedIds.includes(c.candidateId)).map(c=>c.candidateId));
 for(const id of [...witnessed,...failClosedRuntimeCases.map(row=>row[0])]){
  expect(releasedIds.has('v3u-'+Buffer.from(id).toString('base64url')),id).toBe(true);
 }
 // 23 canonical withheld units: 5 P2M3 pha_quan menh historical,
 // retired P2:cu_mon:tu_tuc:1 (superseded by :2), supporting P2:loc_ton:dien_trach:1 (AI_NO_DECISION),
 // P3:formation:tai_loc_giap_ma:1 (held on bare 祿 ambiguity),
 // P2:thien_phu:phu_the:2 (subtractively held MAJOR_LEVELC_OVERLAP_HELD), P2:cu_mon:tat_ach:2 (rejected in P10E-M2 #1188),
 // P2:loc_ton:tu_tuc:2 and P2:linh_tinh:phuc_duc:3 (honestly AI_REJECTED in Phase 11C #1191),
 // 9 honestly AI_REJECTED units in Phase 11B #1192 (major-p11b-p4),
 // plus 2 honestly AI_REJECTED units in Phase 12C #1195 (P2:van_khuc:tai_bach:3..4 on VH-B2-04 家忌).
 const withheld=['P2M3:pha_quan:menh:04a','P2M3:pha_quan:menh:05','P2M3:pha_quan:menh:07','P2M3:pha_quan:menh:12','P2M3:pha_quan:menh:14','P2:cu_mon:tu_tuc:1','P2:loc_ton:dien_trach:1','P3:formation:tai_loc_giap_ma:1','P2:thien_phu:phu_the:2','P2:cu_mon:tat_ach:2','P2:liem_trinh:tai_bach:4','P2:liem_trinh:tai_bach:6','P2:thien_co:quan_loc:5','P2:cu_mon:quan_loc:5','P2:thai_duong:phu_the:3','P2:thien_phu:phuc_duc:3','P2:thai_duong:phuc_duc:6','P2:cu_mon:phuc_duc:4','P2:thien_co:phuc_duc:4','P2:loc_ton:tu_tuc:2','P2:linh_tinh:phuc_duc:3','P2:van_khuc:tai_bach:3','P2:van_khuc:tai_bach:4'];
 // Independently pinned prior checkpoint + exact Phase13 additive source roster.
 // New registrations are blank WITHHELD rows, not units requiring rendering.
 const ledger=JSON.parse(readFileSync(new NodeURL('../../../docs/knowledge/releases/v3-interpretation-units/ai-release-ledger.json',import.meta.url),'utf8'));
 assertWithheldOnlySuccessor(artifact,ledger);
 const idOf=c=>Buffer.from(c.candidateId.slice(4),'base64url').toString();
 const prior=priorCheckpointRows(artifact.candidates,'candidateId');
 expect(prior.filter(c=>c.publication!=='released').map(idOf)).toEqual(withheld);
 expect(withheld).toHaveLength(HISTORICAL.withheld);
 const newIds=new Set(NEW_UNIT_IDS);
 const added=artifact.candidates.filter(c=>newIds.has(idOf(c)));
 expect(added.map(idOf).sort()).toEqual([...NEW_UNIT_IDS].sort());
 expect(added).toHaveLength(LIVE.withheld-HISTORICAL.withheld);
 expect(artifact.candidates.filter(c=>c.publication!=='released').map(idOf).sort()).toEqual([...withheld,...NEW_UNIT_IDS].sort());
 expect(committedReleasedCount).toBe(artifact.candidates.length-withheld.length-NEW_UNIT_IDS.length);
 expect(committedReleasedCount).toBe(HISTORICAL.released);
 expect(committedReleasedCount).toBe(LIVE.released);
});
it.each(failClosedRuntimeCases)('fail-closed released unit %s: runtime never serves its unverified/contract-held text',async(id,input,starId,palaceId)=>{
 const post=async(path,body)=>{const response=await remote(path,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(body)});expect(response.status).toBe(200);return response.json();};
 const heldCandidate=artifact.candidates.find(c=>c.candidateId==='v3u-'+Buffer.from(id).toString('base64url'));
 expect(heldCandidate).toBeDefined();
 const single=await post('/api/released-interpretations/v3',{input,selection:{starId,palaceId}});
 for(const paragraph of heldCandidate.publicContent.paragraphs)expect(JSON.stringify(single)).not.toContain(paragraph);
 const batch=await post('/api/released-interpretations/v3/chart',{input});
 const reading=batch.palaces.find(p=>p.palaceId===palaceId)?.readings.find(r=>r.selection.starId===starId);
 if(reading){for(const paragraph of heldCandidate.publicContent.paragraphs)expect(JSON.stringify(reading)).not.toContain(paragraph);}
},20000);
it.each(supportingCases)('supporting %s: the batch has no standalone supporting selection; the single-selection route serves the released unit',async(label,input,id,starId,palaceId)=>{
 const post=async(path,body)=>{const response=await remote(path,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(body)});expect(response.status).toBe(200);return response.json();};
 const releasedCellContents=artifact.candidates.filter(c=>c.publication==='released'&&c.publicContent.starId===starId&&c.publicContent.palace===palaceId).map(c=>({...c.publicContent,applicability:'APPLIES',provenance:c.provenance}));
 const releasedFormationPeers=artifact.candidates.filter(c=>c.publication==='released'&&Buffer.from(c.candidateId.slice(4),'base64url').toString().startsWith('P3:formation:'));
 const assertAllowedSupportingItem=servedItem=>{
  if(servedItem.regime==='formation_peer'){
   const matched=releasedFormationPeers.find(c=>
    c.publicContent.formationName===servedItem.formationName&&
    c.publicContent.attributionVi===servedItem.attributionVi&&
    JSON.stringify(c.publicContent.paragraphs)===JSON.stringify(servedItem.paragraphs)&&
    JSON.stringify(c.provenance)===JSON.stringify(servedItem.provenance)
   );
   expect(matched,`unreleased or unexpected formation_peer: ${servedItem.formationId}`).toBeDefined();
   return;
  }
  expect(releasedCellContents).toContainEqual(servedItem);
 };
 const batch=await post('/api/released-interpretations/v3/chart',{input});
 // Phase 9E-04 (#1179): v3ChartReadings.js includes a supporting star in /v3/chart ONLY when a released
 // P3 formation peer anchors on it (e.g. P3:formation:ta_huu_dong_cung:1 on huu_bat at menh).
 const batchStarReadings=batch.palaces.flatMap(p=>p.readings).filter(r=>r.selection.starId===starId);
 for(const reading of batchStarReadings){
  expect(reading.interpretations.some(item=>item.regime==='formation_peer')).toBe(true);
  for(const item of reading.interpretations)assertAllowedSupportingItem(item);
 }
 const single=await post('/api/released-interpretations/v3',{input,selection:{starId,palaceId}});
 const candidate=artifact.candidates.find(c=>c.candidateId==='v3u-'+Buffer.from(id).toString('base64url'));
 expect(single.availability).toBe('released');
 expect(single.interpretations).toContainEqual({...candidate.publicContent,applicability:'APPLIES',provenance:candidate.provenance});
 for(const servedItem of single.interpretations)assertAllowedSupportingItem(servedItem);
 expect(JSON.stringify(single)).not.toMatch(/P2M3:|M3:|P2:|CSI|v3u-|ai-reviews|docs\/|contentDigest|reviewer|\p{Script=Han}/u);
},20000);
// Post-release corrections (REVISIONS-15): the corrected text is served on real charts, the defective text is not.
it.each([
 ['Thiên Đồng 04a Hợi Canh','thien_dong',birth(23,2,2000,5,-1),'Việc đối chiếu với bản in khắc chưa được chuyên gia thẩm định.','quyền sử dụng'],
 ['Thiên Đồng 04a male peer','thien_dong',birth(23,2,2000,5,1),'Việc đối chiếu với bản in khắc chưa được chuyên gia thẩm định.','quyền sử dụng'],
 ['Thiên Tướng + Tử Vi at Điền Trạch','thien_tuong',birth(1,3,1960,4,-1),'với cách nói khác','hữu kiến thành gia nghiệp'],
 ['Thái Dương + Thái Âm at Quan Lộc (V3-QA-10 / REVISIONS-30)','thai_duong',birth(10,1,1960,8,1),'khi đối chiếu các bản chép khác nhau','CSI-D-056']
])('post-release correction %s: corrected text served, defective text absent',async(label,starId,input,present,absent)=>{
 const response=await remote('/api/released-interpretations/v3/chart',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({input})});
 expect(response.status).toBe(200);const text=JSON.stringify(await response.json());
 expect(text).toContain(present);expect(text).not.toContain(absent);
});
it.each([...phaCases,...otherCases,...palaceCases])('canonical /2 Workspace: %s',async(label,input,ids,undetermined,availability,starId,palaceId='menh')=>{
 const options={method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(input)};
 const response=await remote('/api/charts/generate',options);expect(response.status).toBe(200);
 const chart=await response.json(),calls=[];let batch,analysisBody;
 vi.stubGlobal('fetch',async(url,request={})=>{
  const pathname=new URL(url,'http://localhost').pathname;calls.push({pathname,body:JSON.parse(request.body??'null')});
  const result=await remote(pathname,request);
  if(pathname.endsWith('/v3/chart'))batch=await result.clone().json();
  if(pathname==='/api/interpretations/analyze')analysisBody=await result.clone().json();
  return result;
 });
 const view=render(<TuViWorkspace chartData={chart} userInfo={{...input,name:'SYN_PRIVATE_NAME'}}/>);
 const panel=screen.getByRole('region',{name:'Diễn giải theo cung'});
 await waitFor(()=>expect(batch?.schema).toBe('b3.v3-public-chart-readings/2'),{timeout:10000});
 const selection=batch.palaces.find(p=>p.palaceId===palaceId).readings.find(r=>r.selection.starId===starId);
 const regionName=new RegExp(`^${CONTEXT_STAR_NAMES[starId]} tại cung ${PALACE_LABELS[palaceId]} — diễn giải đã phát hành$`,'iu');
 if(palaceId!=='menh'){
  await waitFor(()=>expect(within(panel).queryByText(/Đang tải diễn giải/)).not.toBeInTheDocument(),{timeout:15000});
  await userEvent.click(within(panel).getByText(/Xem các cung có diễn giải/));
  await userEvent.click(within(panel).getByRole('button',{name:n=>n.startsWith(`${PALACE_LABELS[palaceId]} · `)&&n.endsWith(' mục đã phát hành')}));
 }
 const singleStarItems=(selection?.interpretations??[]).filter(item=>item.regime!=='formation_peer');
 const formationPeerItems=(selection?.interpretations??[]).filter(item=>item.regime==='formation_peer');
 if(ids.length){
  expect(selection.availability).toBe(availability);expect(selection.undetermined).toBe(undetermined);
  expect(singleStarItems).toHaveLength(ids.length);
  const expected=ids.map(id=>artifact.candidates.find(c=>c.candidateId==='v3u-'+Buffer.from(unitId(starId,id)).toString('base64url')).publicContent);
  const priorFormations=new Set();
  for(const r of batch.palaces.find(p=>p.palaceId===palaceId).readings){
   if(r.selection.starId===starId)break;
   if(r.availability!=='released')continue;
   for(const it of r.interpretations??[])if(it.regime==='formation_peer'&&it.formationName)priorFormations.add(formationPeerDedupeKey(palaceId,it,it.starId??''));
  }
  const uniqueFormationPeersForStar=formationPeerItems.filter(it=>!priorFormations.has(formationPeerDedupeKey(palaceId,it,it.starId??'')));
  const released=await within(panel).findByRole('region',{name:regionName});
  const articles=within(released).getAllByRole('article');expect(articles).toHaveLength(expected.length+uniqueFormationPeersForStar.length);
  for(const fp of formationPeerItems)expect(within(panel).getAllByText(`Cách cục · ${fp.formationName}`)).toHaveLength(1);
  expected.forEach((c,i)=>{for(const text of [...c.paragraphs,c.conditionVi,c.exclusionVi,c.cautionVi,c.attributionVi,c.sourceDisclosureVi])expect(articles[i].textContent).toContain(text);});
  expect(Boolean(within(released).queryByText(UNDETERMINED_NOTE))).toBe(undetermined);
  await userEvent.click(view.container.querySelector(`[data-star-key*=":${starId}:"]`));
  const inspector=within(screen.getByRole('dialog')).getByRole('region',{name:regionName});
  expect(within(inspector).getAllByRole('article')).toHaveLength(expected.length+formationPeerItems.length);
  expect(Boolean(within(inspector).queryByText(UNDETERMINED_NOTE))).toBe(undetermined);
 }else{
  expect(singleStarItems).toEqual([]);
  if(formationPeerItems.length===0){
   if(selection)expect(selection.availability).toBe('not_evaluable');
   expect(within(panel).queryByRole('region',{name:regionName})).not.toBeInTheDocument();
  }
 }
 expect(batch.formations).toEqual({availability:'withheld',interpretation:null,method:'NONE'});
 expect(batch.synthesis).toEqual({availability:'withheld',interpretation:null,method:'NONE'});
 expect(calls.filter(c=>c.pathname.endsWith('/v3/chart'))).toHaveLength(1);
 const v3SingleCalls=calls.filter(c=>c.pathname==='/api/released-interpretations/v3');
 const visitedPalaces=new Set(['menh',palaceId]);
 if(label==='uncertain calendar'){
  expect(v3SingleCalls).toHaveLength(0);
 }else{
  const seenSelections=new Set();
  for(const c of v3SingleCalls){
   expect(c.body.input).not.toHaveProperty('name');
   const {palaceId:pId,starId:sId}=c.body.selection;
   expect(visitedPalaces.has(pId)).toBe(true);
   const palaceSlot=batch.palaces.find(p=>p.palaceId===pId);
   const supEntry=palaceSlot?.supportingSummary?.stars?.find(s=>s.starId===sId);
   expect(supEntry?.regimes).toContain('explicit_rule');
   expect((palaceSlot?.readings??[]).some(r=>r.availability==='released'&&r.selection.starId===sId&&r.interpretations.some(it=>it.regime!=='formation_peer'))).toBe(false);
   const key=`${pId}|${sId}`;
   expect(seenSelections.has(key)).toBe(false);
   seenSelections.add(key);
  }
 }
 expect(calls.find(c=>c.pathname.endsWith('/v3/chart')).body.input).not.toHaveProperty('name');
 expect(panel.textContent).not.toMatch(/P2M3:|M3:|CSI|v3u-|ai-reviews|docs\/|SYN_PRIVATE_NAME/);
 expect(JSON.stringify(batch)).not.toMatch(/P2M3:|M3:|CSI|v3u-|ai-reviews|docs\/|SYN_PRIVATE_NAME/);
 if(label==='uncertain calendar'){
  const user=userEvent.setup();await openAdvancedTools(user);
  await user.selectOptions(screen.getByRole('combobox',{name:'Hồ sơ Đại hạn'}),'iztro-pinned-menh-cuc-decadal');
  await user.type(screen.getByRole('spinbutton',{name:'Tuổi mụ cho Đại hạn'}),'63');
  await user.click(screen.getByRole('button',{name:'Áp dụng tuổi mụ Đại hạn'}));
  await waitFor(()=>expect(analysisBody?.time?.capabilities?.dai_han_modern?.nominalAge).toBe(63));
  expect(analysisBody.time.capabilities.dai_han_modern.status).toBe('blocked');
  expect(analysisBody.time.capabilities.dai_han_modern.interpretation).toBeNull();
  expect(screen.queryByRole('button',{name:TIME_TEXT.focusMajor})).not.toBeInTheDocument();
  const temporal=within(panel).getByRole('region',{name:'Diễn giải và bối cảnh vận hạn'});
  expect(within(temporal).getByText(/Chưa có diễn giải vận hạn đã phát hành/)).toBeVisible();
  expect(within(temporal).queryByText(/Đối chiếu nguyên cục tại cung/)).not.toBeInTheDocument();
 }
 view.unmount();
},25000);
