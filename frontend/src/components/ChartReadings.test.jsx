// Synthetic public-presentation fixtures only. No real release/review authority or natal placement claim.
import {afterEach,describe,it,expect,vi} from 'vitest';
import {cleanup,render,screen,within,waitFor,renderHook,act} from '@testing-library/react';
import {StrictMode} from 'react';
import userEvent from '@testing-library/user-event';
import ChartReadings from './ChartReadings';
import {SupportingStarContextualPanel} from './readingHub/StarPalaceLayers.jsx';
import StarQuickView from './StarQuickView';
import {PALACE_LABELS} from './structuredAnalysisContract.js';
import {UNVERIFIED_SOURCE_NOTE} from '../tuvi/publicProvenance.js';
import {normalizeChartReadings} from '../tuvi/chartReadings.js';
import useChartReadings,{loadChartReadings} from '../tuvi/useChartReadings.js';
const hold={availability:'withheld',interpretation:null,method:'NONE'};
const reading=(starId,palace,text)=>({schema:'b3.v3-public-interpretations/2',availability:'released',undetermined:false,selection:{starId,palaceId:palace},interpretations:[{
 starId,palace,cohostStarIds:[],polarity:'unfavourable',paragraphs:[text],conditionVi:'SYNTHETIC đầy đủ điều kiện.',exclusionVi:'SYNTHETIC đầy đủ loại trừ.',
 cautionVi:'SYNTHETIC đầy đủ bất lợi và lưu ý.',sourceExplanationVi:'SYNTHETIC diễn giải nguồn.',relationNoticeVi:'SYNTHETIC còn điểm chưa thống nhất.',
 attributionVi:'SYNTHETIC nguồn riêng.',sourceDisclosureVi:UNVERIFIED_SOURCE_NOTE,applicability:'APPLIES',provenance:{sourceAuthentication:'unverified',noteVi:UNVERIFIED_SOURCE_NOTE}
}]});
const body=()=>({schema:'b3.v3-public-chart-readings/2',availability:'released',formations:{...hold},synthesis:{...hold},palaces:Object.keys(PALACE_LABELS).map(palaceId=>({palaceId,readings:
 palaceId==='quan_loc'?[reading('tu_vi',palaceId,'SYNTHETIC Quan Lộc adverse paragraph.')]:palaceId==='menh'?[reading('thien_co',palaceId,'SYNTHETIC Mệnh-only paragraph.')]:[]}))});
const birth={day:10,month:3,year:1993,hour:12,gender:1,name:'NEVER SENT'};
afterEach(()=>{cleanup();vi.unstubAllGlobals();vi.useRealTimers();});
describe('chart reading product presentation',()=>{
 it('preserves whole adverse paragraphs and cautions, switches function palaces without leaking unrelated content',async()=>{
  const user=userEvent.setup();render(<ChartReadings resource={normalizeChartReadings(body())}/>);
  expect(screen.getByText('SYNTHETIC Mệnh-only paragraph.')).toBeVisible();
  await user.selectOptions(screen.getByRole('combobox',{name:'Cung đang đọc'}),'quan_loc');
  expect(screen.getByText('SYNTHETIC Quan Lộc adverse paragraph.')).toBeVisible();
  expect(screen.queryByText('SYNTHETIC Mệnh-only paragraph.')).not.toBeInTheDocument();
  expect(screen.getByText(/Hung/)).toBeVisible();expect(screen.getByText('SYNTHETIC đầy đủ bất lợi và lưu ý.')).toBeVisible();
  expect(screen.getByText(UNVERIFIED_SOURCE_NOTE)).toBeVisible();
  expect(screen.getByRole('combobox')).toHaveFocus();
 });
 it('keeps timed palace context opt-in and explicitly natal, resetting disclosure when the calculated period changes',async()=>{
  const user=userEvent.setup();
  const resource=normalizeChartReadings(body());
  const view=render(<ChartReadings resource={resource} temporalFocus={{label:'Đại hạn',detail:'tuổi mụ 12',functionPalaceId:'quan_loc'}}/>);
  const temporal=screen.getByRole('region',{name:'Diễn giải và bối cảnh vận hạn'});
  expect(within(temporal).getByText('SYNTHETIC Quan Lộc adverse paragraph.')).not.toBeVisible();
  await user.click(within(temporal).getByText('Đối chiếu nguyên cục tại cung Quan lộc'));
  expect(within(temporal).getByText('SYNTHETIC Quan Lộc adverse paragraph.')).toBeVisible();
  expect(within(temporal).getByText(/chỉ nói về sao trong lá số gốc/)).toBeVisible();
  expect(within(temporal).getByText(/Chưa có diễn giải vận hạn đã phát hành/)).toBeVisible();
  view.rerender(<ChartReadings resource={resource} temporalFocus={{label:'Tiểu hạn',detail:'tuổi mụ 13',functionPalaceId:'menh'}}/>);
  expect(within(temporal).queryByText('SYNTHETIC Quan Lộc adverse paragraph.')).not.toBeInTheDocument();
  expect(within(temporal).getByText('SYNTHETIC Mệnh-only paragraph.')).not.toBeVisible();
  await user.click(within(temporal).getByText('Đối chiếu nguyên cục tại cung Mệnh'));
  expect(within(temporal).getByText('SYNTHETIC Mệnh-only paragraph.')).toBeVisible();
  view.rerender(<ChartReadings resource={{status:'loading'}}/>);
  expect(screen.queryByText('SYNTHETIC Mệnh-only paragraph.')).not.toBeInTheDocument();
 });
 it('discovers released palaces from the shared response without treating counts as a synthesis or exposing unknown content',async()=>{
  const user=userEvent.setup(),x=body();
  const menh=x.palaces[0].readings[0];menh.availability='not_evaluable';menh.interpretations=[];
  const resource=normalizeChartReadings(x),view=render(<ChartReadings resource={resource}/>);
  const shortcuts=screen.getByText(/Xem các cung có diễn giải/);
  expect(shortcuts.closest('details')).not.toHaveAttribute('open');
  shortcuts.focus();await user.keyboard('{Enter}');
  const navigation=screen.getByRole('navigation',{name:'Cung có diễn giải đã phát hành'});
  expect(within(navigation).queryByRole('button',{name:/Mệnh/})).not.toBeInTheDocument();
  const button=within(navigation).getByRole('button',{name:'Quan lộc · 1 mục đã phát hành'});
  await user.click(button);expect(button).toHaveAttribute('aria-pressed','true');expect(button).toHaveFocus();
  expect(screen.getByRole('combobox')).toHaveValue('quan_loc');
  expect(screen.getByText('SYNTHETIC Quan Lộc adverse paragraph.')).toBeVisible();
  view.rerender(<ChartReadings resource={{status:'loading'}}/>);
  expect(screen.queryByRole('navigation',{name:'Cung có diễn giải đã phát hành'})).not.toBeInTheDocument();
  expect(screen.queryByText('SYNTHETIC Quan Lộc adverse paragraph.')).not.toBeInTheDocument();
 });
 it('discloses the calculation profile, clears time focus, and refuses unknown function palaces',async()=>{
  const clear=vi.fn(),user=userEvent.setup(),resource=normalizeChartReadings(body());
  const focus={id:'dai_han_modern',label:'Đại hạn',detail:'tuổi mụ 12',profile:'hồ sơ phần mềm iztro',functionPalaceId:'quan_loc'};
  const view=render(<ChartReadings resource={resource} temporalFocus={focus} onClearTimeFocus={clear}/>);
  expect(screen.getByText(/Hồ sơ tính vị trí: hồ sơ phần mềm iztro/)).toBeVisible();
  expect(screen.queryByText('Cách đối chiếu vận hạn')).not.toBeInTheDocument();
  await user.click(screen.getByRole('button',{name:'Bỏ đối chiếu vận hạn'}));expect(clear).toHaveBeenCalledTimes(1);
  expect(screen.getByRole('heading',{name:'Diễn giải vận hạn'})).toHaveFocus();
  view.rerender(<ChartReadings resource={resource} temporalFocus={{...focus,functionPalaceId:'branch_9'}}/>);
  expect(screen.queryByText(/Hồ sơ tính vị trí/)).not.toBeInTheDocument();
  const help=screen.getByText('Cách đối chiếu vận hạn');
  expect(help.closest('details')).not.toHaveAttribute('open');
  expect(screen.getByText(/Chọn hồ sơ và tuổi mụ/)).not.toBeVisible();
  await user.click(help);
  expect(screen.getByText(/Chọn hồ sơ và tuổi mụ/)).toBeVisible();
  expect(screen.queryByText(/Đối chiếu nguyên cục tại cung/)).not.toBeInTheDocument();
 });
 it('rejects forged synthesis, withheld prose, duplicate identities, wrong palace and private content',()=>{
  const variants=[x=>x.synthesis.interpretation='FORGED',x=>x.palaces[0].readings[0].availability='none_released',
   x=>x.palaces[0].readings[0].interpretations[0].paragraphs=['docs/private/source'],x=>x.palaces[0].readings[0].selection.palaceId='quan_loc',
   x=>x.palaces[0].readings.push(x.palaces[0].readings[0])];
  for(const mutate of variants){const x=body();mutate(x);expect(normalizeChartReadings(x).status).toBe('invalid_response');}
 });
 it('preserves UNKNOWN in a selected star even beside another released star, without an extra request',()=>{
  const x=body(),item=x.palaces.find(p=>p.palaceId==='quan_loc').readings[0];
  item.availability='not_evaluable';item.interpretations=[];
  const fetcher=vi.fn();vi.stubGlobal('fetch',fetcher);
  render(<StarQuickView star={{key:'tv',starId:'tu_vi',name:'Tử Vi',list:'major'}} palace={{id:9,cungName:'QUAN LỘC',functionLabel:'QUAN LỘC'}} committedChart={{}} committedBirth={birth} releasedChartResource={normalizeChartReadings(x)}/>);
  expect(screen.getByText(/Chưa đủ dữ liệu chắc chắn để đánh giá diễn giải cho sao/)).toBeVisible();
  expect(screen.queryByText(/Chưa có diễn giải theo sách cổ cho sao này/)).not.toBeInTheDocument();expect(fetcher).not.toHaveBeenCalled();
 });
  it('treats a top-level not_evaluable as chart-wide only when no palace lists a per-star reading',async()=>{
   const focus={label:'Đại hạn',detail:'tuổi mụ 12',functionPalaceId:'quan_loc'};
   const x=body();x.availability='not_evaluable';
   for(const p of x.palaces)p.readings=[];
   const menh=body().palaces[0].readings[0];menh.availability='not_evaluable';menh.interpretations=[];
   x.palaces[0].readings=[menh];
   const resource=normalizeChartReadings(x);
   expect(resource.status).toBe('available');
   render(<ChartReadings resource={resource} temporalFocus={focus}/>);
   await userEvent.click(screen.getByText('Đối chiếu nguyên cục tại cung Quan lộc'));
   const panel=within(screen.getByRole('region',{name:'Diễn giải và bối cảnh vận hạn'}));
   expect(panel.getByText(/Chưa có diễn giải đã phát hành phù hợp/)).toBeVisible();
   expect(panel.queryByText(/Chưa đủ dữ liệu chắc chắn/)).not.toBeInTheDocument();
  });
 it('never calls a pending, failed or uncertain temporal-context reading empty',async()=>{
  const focus={label:'Đại hạn',detail:'tuổi mụ 12',functionPalaceId:'quan_loc'};
  const view=render(<ChartReadings resource={{status:'loading'}} temporalFocus={focus}/>);
  await userEvent.click(screen.getByText('Đối chiếu nguyên cục tại cung Quan lộc'));
  const panel=()=>within(screen.getByRole('region',{name:'Diễn giải và bối cảnh vận hạn'}));
  expect(panel().getByText(/Đang tải diễn giải/)).toBeVisible();
  view.rerender(<ChartReadings resource={{status:'unavailable'}} temporalFocus={focus}/>);
  expect(panel().getByText(/Chưa tải được diễn giải/)).toBeVisible();
  const x=body();x.availability='not_evaluable';for(const p of x.palaces)p.readings=[];
  view.rerender(<ChartReadings resource={normalizeChartReadings(x)} temporalFocus={focus}/>);
  expect(panel().getByText(/Chưa đủ dữ liệu chắc chắn/)).toBeVisible();
  expect(panel().queryByText(/Chưa có diễn giải đã phát hành phù hợp/)).not.toBeInTheDocument();
 });
});
describe('one chart-scoped memory resource',()=>{
 it('deduplicates Strict Mode, strips names, and aborts old charts without stale content',async()=>{
  const requests=[];const loader=vi.fn((input,{signal})=>new Promise(resolve=>requests.push({input,signal,resolve})));
  const chart={};const {result,rerender,unmount}=renderHook(({chart,birth})=>useChartReadings(chart,birth,loader),{initialProps:{chart,birth},wrapper:StrictMode});
  await waitFor(()=>expect(loader).toHaveBeenCalledTimes(1));expect(requests[0].input).not.toHaveProperty('name');
  await act(async()=>requests[0].resolve(normalizeChartReadings(body())));expect(result.current.status).toBe('available');
  rerender({chart:{},birth:{...birth,hour:14}});expect(result.current.status).toBe('loading');
  await waitFor(()=>expect(loader).toHaveBeenCalledTimes(2));expect(requests[0].signal.aborted).toBe(true);
  unmount();await act(async()=>{});expect(requests[1].signal.aborted).toBe(true);
 });
 it('supports an explicit retry after errors without retaining prior released content',async()=>{
  const loader=vi.fn().mockResolvedValueOnce({status:'unavailable'}).mockResolvedValue(normalizeChartReadings(body()));const chart={};
  const {result}=renderHook(()=>useChartReadings(chart,birth,loader));
  await waitFor(()=>expect(result.current.status).toBe('unavailable'));
  act(()=>result.current.retry());expect(result.current.status).toBe('loading');
  await waitFor(()=>expect(result.current.status).toBe('available'));expect(loader).toHaveBeenCalledTimes(2);
 });
 it('bounds a stalled request and aborts it rather than leaving stale content',async()=>{
  vi.useFakeTimers();let signal;
  const loader=vi.fn((input,options)=>{signal=options.signal;return new Promise(()=>{});}),chart={};
  const {result}=renderHook(()=>useChartReadings(chart,birth,loader));
  await act(async()=>{});expect(result.current.status).toBe('loading');
  await act(async()=>vi.advanceTimersByTimeAsync(15001));
  expect(result.current.status).toBe('unavailable');expect(signal.aborted).toBe(true);
 });
 it('fails closed on HTTP, malformed and oversized responses with POST-only memory transport',async()=>{
  const input={...birth};delete input.name;
  for(const status of [404,429,500]){
   const fetcher=vi.fn(async()=>new Response('{}',{status}));vi.stubGlobal('fetch',fetcher);
   expect((await loadChartReadings(input,{})).status).toBe('unavailable');
   expect(fetcher.mock.calls[0][1]).toMatchObject({method:'POST',cache:'no-store',credentials:'omit',redirect:'error'});
  }
  vi.stubGlobal('fetch',vi.fn(async()=>new Response('{"unexpected":"private"}')));expect((await loadChartReadings(input,{})).status).toBe('invalid_response');
  vi.stubGlobal('fetch',vi.fn(async()=>new Response('x'.repeat(256*1024+1))));expect((await loadChartReadings(input,{})).status).toBe('unavailable');
 });
});
describe('ChartReadings retry focus & idle state',()=>{
 it('focuses the section heading when retrying and renders idle neutrally without error text',async()=>{
  const user=userEvent.setup();
  let view;
  const retry=vi.fn(()=>view.rerender(<ChartReadings resource={{status:'loading',retry}}/>));
  view=render(<ChartReadings resource={{status:'unavailable',retry}}/>);
  const btn=screen.getByRole('button',{name:'Tải lại diễn giải'});
  await user.click(btn);
  expect(retry).toHaveBeenCalledOnce();
  expect(screen.getByRole('heading',{name:'Diễn giải theo cung'})).toHaveFocus();
  view.rerender(<ChartReadings resource={normalizeChartReadings(body())}/>);
  expect(screen.queryByRole('button',{name:'Tải lại diễn giải'})).not.toBeInTheDocument();
  expect(screen.getByRole('heading',{name:'Diễn giải theo cung'})).toHaveFocus();
  view.rerender(<ChartReadings resource={{status:'idle'}}/>);
  expect(screen.queryByText(/Chưa tải được diễn giải cho lá số này/)).not.toBeInTheDocument();
  expect(screen.getByRole('status')).toHaveTextContent('Chọn hoặc lập lá số để xem diễn giải theo cung.');
 });

 it('WS10 #3 & #7: checks resource status in formation summary, distinguishes released formation_peer from withheld synthesis, and deduplicates duplicate palace formation_peer entries',async()=>{
  const user=userEvent.setup();
  const peer=(starId)=>({
   ...reading(starId,'menh','SYN_THAM_VU_PEER').interpretations[0],
   formationName:'Tham Vũ Đồng Hành',
   regime:'formation_peer',
   peerPolicy:{precedence:'NONE',netting:false,suppression:false,polarityRead:false},
  });
  const dupBody={
   schema:'b3.v3-public-chart-readings/2',availability:'released',formations:{...hold},synthesis:{...hold},
   palaces:Object.keys(PALACE_LABELS).map(palaceId=>({
    palaceId,
    readings:palaceId==='menh'?[
     {schema:'b3.v3-public-interpretations/2',availability:'released',undetermined:false,selection:{starId:'tham_lang',palaceId:'menh'},interpretations:[reading('tham_lang','menh','SYN_THAM_LANG_SINGLE').interpretations[0],peer('tham_lang')]},
     {schema:'b3.v3-public-interpretations/2',availability:'released',undetermined:false,selection:{starId:'vu_khuc',palaceId:'menh'},interpretations:[peer('vu_khuc')]},
    ]:[]
   }))
  };
  const resource=normalizeChartReadings(dupBody);
  expect(resource.status).toBe('available');
  const view=render(<ChartReadings resource={resource}/>);
  // Deduplicated in palace view: Tham Vũ Đồng Hành renders ONCE, not twice, and shortcut counts 2 unique items (not 3).
  expect(screen.getAllByText('Cách cục · Tham Vũ Đồng Hành')).toHaveLength(1);
  await user.click(screen.getByText(/Xem các cung có diễn giải/));
  expect(screen.getByRole('button',{name:'Mệnh · 2 mục đã phát hành'})).toBeVisible();
  // Formation disclosure accurately reports released formation while keeping whole-chart synthesis withheld.
  const formationSummary=screen.getByText('Cách cục và tổng hợp lá số');
  await user.click(formationSummary);
  const details=formationSummary.closest('details');
  expect(details.textContent).toContain('có 1 cách cục có lời luận đã phát hành');
  expect(details.textContent).toContain('Tham Vũ Đồng Hành');
  expect(details.textContent).toContain('tổng hợp toàn lá số hiện chưa được phát hành');
  expect(details.textContent).not.toContain('Chưa có bản luận cách cục hoặc tổng hợp đã phát hành');
  // Loading & unavailable statuses do not claim static withheld absence.
  view.rerender(<ChartReadings resource={{status:'loading'}}/>);
  expect(screen.getByText('Cách cục và tổng hợp lá số').closest('details').textContent).toContain('Đang tải trạng thái cách cục');
  view.rerender(<ChartReadings resource={{status:'unavailable'}}/>);
  expect(screen.getByText('Cách cục và tổng hợp lá số').closest('details').textContent).toContain('Chưa tải được trạng thái cách cục');
 });

 it('WS10 #1: validates supportingSummary strictly and rejects malformed or inconsistent summaries',()=>{
  const valid=body();
  valid.palaces[0].supportingSummary={
   releasedCount:2,explicitCount:1,derivedCount:1,
   favourableCount:1,unfavourableCount:0,mixedOrNeutralCount:1,notEvaluableCount:0,
   stars:[{starId:'huu_bat',releasedCount:1,regimes:['derived_rule']},{starId:'ta_phu',releasedCount:1,regimes:['explicit_rule']}]
  };
  expect(normalizeChartReadings(valid).status).toBe('available');
  for(const mutate of [
   x=>{x.palaces[0].supportingSummary.derivedCount=9;},
   x=>{x.palaces[0].supportingSummary.stars[0].prose='LEAK';},
   x=>{x.palaces[0].supportingSummary.stars[0].starId='not_a_star';},
   x=>{x.palaces[0].supportingSummary.stars[0].starId='tu_vi';},
   x=>{x.palaces[0].supportingSummary.stars[0].regimes=['formation_peer'];},
   x=>{const sparse=[];sparse.length=1;x.palaces[0].supportingSummary.stars=sparse;x.palaces[0].supportingSummary.releasedCount=0;x.palaces[0].supportingSummary.explicitCount=0;x.palaces[0].supportingSummary.derivedCount=0;x.palaces[0].supportingSummary.favourableCount=0;x.palaces[0].supportingSummary.mixedOrNeutralCount=0;},
   x=>{Object.defineProperty(x.palaces[0].supportingSummary,'releasedCount',{get(){return 2;},enumerable:true});},
   x=>{Object.setPrototypeOf(x.palaces[0].supportingSummary,new Map());},
   x=>{x.availability='none_released';for(const p of x.palaces)p.readings=[];},
  ]){
   const bad=structuredClone(valid);mutate(bad);
   expect(normalizeChartReadings(bad).status).toBe('invalid_response');
  }
  // SEC-03: direct JS call exceeding 256 KiB is rejected fail-closed
  const huge=body();
  huge.palaces[0].readings[0].interpretations[0].paragraphs=Array.from({length:8},()=>'a'.repeat(3900));
  for(let i=1;i<12;i+=1){
   const starIds=['tu_vi','thien_phu','thai_duong','vu_khuc','thien_dong','liem_trinh','thai_am','tham_lang','cu_mon','thien_tuong','thien_luong'];
   const pId=Object.keys(PALACE_LABELS)[i];
   const r=reading(starIds[i-1],pId,'x');
   r.interpretations[0].paragraphs=Array.from({length:8},()=>'b'.repeat(3900));
   huge.palaces[i].readings=[r];
  }
  expect(new TextEncoder().encode(JSON.stringify(huge)).length).toBeGreaterThan(256*1024);
  expect(normalizeChartReadings(huge).status).toBe('invalid_response');
 });

 it('WS10 F3: subtracts already-rendered supporting units from the remaining supporting-star banner and hides it when 0 remain',()=>{
  const hb=reading('huu_bat','menh','SYN_HUU_BAT_RENDERED');
  const payload=body();
  payload.palaces[0].readings=[hb];
  payload.palaces[0].supportingSummary={
   releasedCount:2,explicitCount:1,derivedCount:1,
   favourableCount:1,unfavourableCount:1,mixedOrNeutralCount:0,notEvaluableCount:0,
   stars:[{starId:'huu_bat',releasedCount:1,regimes:['derived_rule']},{starId:'ta_phu',releasedCount:1,regimes:['explicit_rule']}]
  };
  const view=render(<ChartReadings resource={normalizeChartReadings(payload)}/>);
  expect(screen.getByText(/còn có 1 diễn giải phụ tinh đã phát hành/)).toBeVisible();

  const exactOnly=structuredClone(payload);
  exactOnly.palaces[0].supportingSummary={
   releasedCount:1,explicitCount:0,derivedCount:1,
   favourableCount:0,unfavourableCount:1,mixedOrNeutralCount:0,notEvaluableCount:0,
   stars:[{starId:'huu_bat',releasedCount:1,regimes:['derived_rule']}]
  };
  view.rerender(<ChartReadings resource={normalizeChartReadings(exactOnly)}/>);
  expect(screen.queryByText(/còn có \d+ diễn giải phụ tinh/)).not.toBeInTheDocument();
 });

 it('distinguishes empty major readings beside supportingSummary, surfaces supporting notEvaluableCount uncertainty, and clarifies shortcut scope',()=>{
  const payload=body();
  payload.palaces[0].readings=[];
  payload.palaces[0].supportingSummary={
   releasedCount:2,explicitCount:1,derivedCount:1,
   favourableCount:1,unfavourableCount:1,mixedOrNeutralCount:0,notEvaluableCount:0,
   stars:[{starId:'huu_bat',releasedCount:1,regimes:['derived_rule']},{starId:'ta_phu',releasedCount:1,regimes:['explicit_rule']}]
  };
  const view=render(<ChartReadings resource={normalizeChartReadings(payload)}/>);
  expect(screen.getByText('Xem các cung có diễn giải chính tinh / cách cục (1)')).toBeVisible();
  expect(screen.getByText('Chưa có diễn giải chính tinh đã phát hành tại cung Mệnh trong lá số này.')).toBeVisible();
  expect(screen.queryByText(/Chưa có diễn giải đã phát hành phù hợp với cung Mệnh/)).not.toBeInTheDocument();
  expect(screen.getByText(/còn có 2 diễn giải phụ tinh đã phát hành/)).toBeVisible();

  const uncertainSup=structuredClone(payload);
  uncertainSup.palaces[0].supportingSummary={
   releasedCount:0,explicitCount:0,derivedCount:0,
   favourableCount:0,unfavourableCount:0,mixedOrNeutralCount:0,notEvaluableCount:1,
   stars:[]
  };
  view.rerender(<ChartReadings resource={normalizeChartReadings(uncertainSup)}/>);
  expect(screen.getByText('Chưa đủ dữ liệu chắc chắn để đánh giá đầy đủ diễn giải tại cung này.')).toBeVisible();
  expect(screen.queryByText(/Chưa có diễn giải.*tại cung Mệnh/)).not.toBeInTheDocument();
 });

 it('P6C-T004: supports controlled canonical palaceId sync and open-on-chart callback',async()=>{
  const user=userEvent.setup();
  const onPalaceChange=vi.fn();
  const onOpenPalaceOnChart=vi.fn();
  const resource=normalizeChartReadings(body());
  render(<ChartReadings resource={resource} palaceId="quan_loc" onPalaceChange={onPalaceChange} onOpenPalaceOnChart={onOpenPalaceOnChart}/>);
  expect(screen.getByRole('combobox',{name:'Cung đang đọc'})).toHaveValue('quan_loc');
  expect(screen.getByText('SYNTHETIC Quan Lộc adverse paragraph.')).toBeVisible();
  await user.selectOptions(screen.getByRole('combobox',{name:'Cung đang đọc'}),'menh');
  expect(onPalaceChange).toHaveBeenLastCalledWith('menh');
  await user.click(screen.getByRole('button',{name:'Mở cung Quan lộc trên lá số'}));
  expect(onOpenPalaceOnChart).toHaveBeenLastCalledWith('quan_loc');
 });

 it('P6C-T005: auto-fetches explicit_rule supporting stars for Tài Bạch and Quan Lộc, keeps derived_rule-only stars lazy, strips name PII, and avoids duplicate fetches',async()=>{
  const user=userEvent.setup();
  const supDto=(starId,palaceId,polarity,text,regime='explicit_rule')=>({
   schema:'b3.v3-public-interpretations/2',availability:'released',undetermined:false,
   selection:{starId,palaceId},
   interpretations:[{
    starId,palace:palaceId,cohostStarIds:[],polarity,regime,
    paragraphs:[text],
    conditionVi:`SYN điều kiện ${starId} ${palaceId}.`,
    exclusionVi:`SYN loại trừ ${starId} ${palaceId}.`,
    cautionVi:`SYN lưu ý ${starId} ${palaceId}.`,
    sourceExplanationVi:'SYN diễn giải nguồn.',
    relationNoticeVi:'SYN phạm vi chưa thống nhất.',
    attributionVi:`SYN nguồn ${starId}.`,
    sourceDisclosureVi:UNVERIFIED_SOURCE_NOTE,
    applicability:'APPLIES',
    provenance:{sourceAuthentication:'unverified',noteVi:UNVERIFIED_SOURCE_NOTE}
   }]
  });
  const payload=body();
  const taiBach=payload.palaces.find(p=>p.palaceId==='tai_bach');
  taiBach.supportingSummary={
   releasedCount:2,explicitCount:1,derivedCount:1,
   favourableCount:1,unfavourableCount:1,mixedOrNeutralCount:0,notEvaluableCount:0,
   stars:[
    {starId:'ta_phu',releasedCount:1,regimes:['explicit_rule']},
    {starId:'huu_bat',releasedCount:1,regimes:['derived_rule']}
   ]
  };
  const quanLoc=payload.palaces.find(p=>p.palaceId==='quan_loc');
  quanLoc.supportingSummary={
   releasedCount:2,explicitCount:1,derivedCount:1,
   favourableCount:1,unfavourableCount:1,mixedOrNeutralCount:0,notEvaluableCount:0,
   stars:[
    {starId:'van_xuong',releasedCount:1,regimes:['explicit_rule']},
    {starId:'da_la',releasedCount:1,regimes:['derived_rule']}
   ]
  };
  const fetched=[];
  const fetcher=vi.fn(async(url,init)=>{
   const parsed=JSON.parse(init.body);
   fetched.push(parsed);
   const {starId,palaceId}=parsed.selection;
   if(starId==='ta_phu'&&palaceId==='tai_bach')return new Response(JSON.stringify(supDto('ta_phu','tai_bach','favourable','SYN_TA_PHU_TAI_BACH_EXPLICIT')));
   if(starId==='huu_bat'&&palaceId==='tai_bach')return new Response(JSON.stringify(supDto('huu_bat','tai_bach','unfavourable','SYN_HUU_BAT_TAI_BACH_DERIVED','derived_rule')));
   if(starId==='van_xuong'&&palaceId==='quan_loc')return new Response(JSON.stringify(supDto('van_xuong','quan_loc','favourable','SYN_VAN_XUONG_QUAN_LOC_EXPLICIT')));
   if(starId==='da_la'&&palaceId==='quan_loc')return new Response(JSON.stringify(supDto('da_la','quan_loc','unfavourable','SYN_DA_LA_QUAN_LOC_DERIVED','derived_rule')));
   return new Response(JSON.stringify({schema:'b3.v3-public-interpretations/2',availability:'no_applicable',undetermined:false,selection:{starId,palaceId},interpretations:[]}));
  });
  vi.stubGlobal('fetch',fetcher);
  const resource=normalizeChartReadings(payload);
  const view=render(<ChartReadings resource={resource} palaceId="tai_bach" userInfo={{...birth,name:'SECRET_PII_NAME'}}/>);

  // Explicit supporting star auto-fetches at Tài Bạch; derived_rule-only star does NOT.
  expect(await screen.findByText('SYN_TA_PHU_TAI_BACH_EXPLICIT')).toBeVisible();
  expect(screen.getByText('SYN điều kiện ta_phu tai_bach.')).toBeVisible();
  expect(screen.getByText('SYN loại trừ ta_phu tai_bach.')).toBeVisible();
  expect(screen.getByText('SYN lưu ý ta_phu tai_bach.')).toBeVisible();
  expect(screen.getByRole('region',{name:'Phụ tinh suy dẫn có kiểm soát'})).toBeVisible();
  expect(screen.queryByText('SYN_HUU_BAT_TAI_BACH_DERIVED')).not.toBeInTheDocument();
  expect(fetched).toHaveLength(1);
  expect(fetched[0].input).not.toHaveProperty('name');
  expect(fetched[0].selection).toEqual({starId:'ta_phu',palaceId:'tai_bach'});

  // Clicking lazy derived_rule button loads Hữu Bật and surfaces non-netted coexistence banner (fav + unfav).
  await user.click(screen.getByRole('button',{name:'Xem diễn giải suy dẫn: Hữu Bật'}));
  expect(await screen.findByText('SYN_HUU_BAT_TAI_BACH_DERIVED')).toBeVisible();
  expect(screen.getByRole('note')).toHaveTextContent(/Đồng hiện Cát và Hung — không cộng trừ/);
  expect(fetched).toHaveLength(2);
  expect(fetched[1].selection).toEqual({starId:'huu_bat',palaceId:'tai_bach'});

  // Switching to Quan Lộc auto-fetches Văn Xương (favourable) beside Tử Vi (unfavourable) => non-netting banner; Đà La stays lazy.
  view.rerender(<ChartReadings resource={resource} palaceId="quan_loc" userInfo={{...birth,name:'SECRET_PII_NAME'}}/>);
  expect(await screen.findByText('SYN_VAN_XUONG_QUAN_LOC_EXPLICIT')).toBeVisible();
  expect(screen.getByText('SYNTHETIC Quan Lộc adverse paragraph.')).toBeVisible();
  expect(screen.getByRole('note')).toHaveTextContent(/Đồng hiện Cát và Hung — không cộng trừ/);
  expect(screen.queryByText('SYN_DA_LA_QUAN_LOC_DERIVED')).not.toBeInTheDocument();
  expect(fetched).toHaveLength(3);
  expect(fetched[2].selection).toEqual({starId:'van_xuong',palaceId:'quan_loc'});

  // Returning to Tài Bạch reuses loaded state with zero duplicate fetches.
  view.rerender(<ChartReadings resource={resource} palaceId="tai_bach" userInfo={{...birth,name:'SECRET_PII_NAME'}}/>);
  expect(screen.getByText('SYN_TA_PHU_TAI_BACH_EXPLICIT')).toBeVisible();
  expect(fetched).toHaveLength(3);
 });

 it('P6C-T005: renders truthful no_applicable, not_evaluable, VCD zero-borrowing copy, and skips auto-fetch when calendar year is uncertain',async()=>{
  const payload=body();
  const vcdPalace=payload.palaces.find(p=>p.palaceId==='phu_the');
  vcdPalace.supportingSummary={
   releasedCount:2,explicitCount:2,derivedCount:0,
   favourableCount:1,unfavourableCount:1,mixedOrNeutralCount:0,notEvaluableCount:0,
   stars:[
    {starId:'ta_phu',releasedCount:1,regimes:['explicit_rule']},
    {starId:'huu_bat',releasedCount:1,regimes:['explicit_rule']}
   ]
  };
  const vcdChartData={
   calendar:{certainty:'COMPUTED'},
   lunarInfo:{yearCertainty:'CERTAIN'},
   tuviInfo:{menh:1,boxes:Object.fromEntries(Array.from({length:12},(_,i)=>[i+1,{
    cungName:i===0?'MỆNH':i===2?'PHU THÊ':`CUNG ${i+1}`,
    chiName:`Chi ${i+1}`,majorStars:i===0?['Tử Vi']:[],goodStars:[],badStars:[]
   }]))}
  };
  const fetcher=vi.fn(async(_url,init)=>{
   const {starId,palaceId}=JSON.parse(init.body).selection;
   return new Response(JSON.stringify({
    schema:'b3.v3-public-interpretations/2',
    availability:starId==='ta_phu'?'no_applicable':'not_evaluable',
    undetermined:false,selection:{starId,palaceId},interpretations:[]
   }));
  });
  vi.stubGlobal('fetch',fetcher);
  const resource=normalizeChartReadings(payload);
  const view=render(<ChartReadings resource={resource} palaceId="phu_the" chartData={vcdChartData} userInfo={birth}/>);

  expect(screen.getByText(/Cung Phu thê là cung Vô Chính Diệu.*không tự mượn chính tinh đối cung/i)).toBeVisible();
  expect(await screen.findByText(/Không khớp điều kiện áp dụng trong lá số này/)).toBeVisible();
  expect(await screen.findByText(/Chưa đủ dữ liệu chắc chắn để đánh giá diễn giải/)).toBeVisible();
  expect(fetcher).toHaveBeenCalledTimes(2);

  // Uncertain calendar year skips auto-fetch entirely.
  fetcher.mockClear();
  const uncertainChartData={...vcdChartData,calendar:{certainty:'BOUNDARY_UNCERTAIN'}};
  view.rerender(<ChartReadings resource={resource} palaceId="phu_the" chartData={uncertainChartData} userInfo={birth}/>);
  expect(screen.getByText(/Chưa tải diễn giải phụ tinh tại cung Phu thê do năm âm lịch chưa chắc chắn/)).toBeVisible();
  expect(fetcher).not.toHaveBeenCalled();
 });

 it('P6C-T005 review fixes: caps explicit supporting fetches at 4 concurrent requests, resets state on birth change, and hides empty explicit heading after formation dedupe',async()=>{
  const sixStars=['ta_phu','huu_bat','van_xuong','van_khuc','loc_ton','thien_ma'];
  const payload=body();
  const dienTrach=payload.palaces.find(p=>p.palaceId==='dien_trach');
  dienTrach.supportingSummary={
   releasedCount:6,explicitCount:6,derivedCount:0,
   favourableCount:6,unfavourableCount:0,mixedOrNeutralCount:0,notEvaluableCount:0,
   stars:sixStars.map(starId=>({starId,releasedCount:1,regimes:['explicit_rule']}))
  };
  let inFlight=0,maxInFlight=0;
  const pending=[];
  const fetcher=vi.fn((_url,init)=>{
   const {starId,palaceId}=JSON.parse(init.body).selection;
   const year=JSON.parse(init.body).input.year;
   inFlight+=1;
   if(inFlight>maxInFlight)maxInFlight=inFlight;
   return new Promise(resolve=>{
    pending.push(()=>{
     inFlight-=1;
     resolve(new Response(JSON.stringify({
      schema:'b3.v3-public-interpretations/2',availability:'released',undetermined:false,
      selection:{starId,palaceId},
      interpretations:[{
       starId,palace:palaceId,cohostStarIds:[],polarity:'favourable',regime:'explicit_rule',
       paragraphs:[`SYN_${year}_${starId}`],
       conditionVi:'SYN cond.',exclusionVi:'SYN excl.',cautionVi:'SYN caution.',
       sourceExplanationVi:'SYN exp.',relationNoticeVi:'SYN rel.',attributionVi:'SYN attr.',
       sourceDisclosureVi:UNVERIFIED_SOURCE_NOTE,applicability:'APPLIES',
       provenance:{sourceAuthentication:'unverified',noteVi:UNVERIFIED_SOURCE_NOTE}
      }]
     })));
    });
   });
  });
  vi.stubGlobal('fetch',fetcher);
  const resource=normalizeChartReadings(payload);
  const view=render(<ChartReadings resource={resource} palaceId="dien_trach" userInfo={birth}/>);

  await waitFor(()=>expect(fetcher).toHaveBeenCalledTimes(4));
  expect(maxInFlight).toBe(4);

  // Drain all 6 requests for the first birth.
  while(pending.length>0){
   const batch=pending.splice(0,pending.length);
   await act(async()=>{for(const done of batch)done();});
  }
  expect(await screen.findByText('SYN_1993_thien_ma')).toBeVisible();
  expect(maxInFlight).toBe(4);
  expect(fetcher).toHaveBeenCalledTimes(6);

  // Switching birth resets keyed PalaceReadings state cleanly: old birth prose disappears immediately.
  const nextBirth={...birth,year:1994};
  view.rerender(<ChartReadings resource={resource} palaceId="dien_trach" userInfo={nextBirth}/>);
  expect(screen.queryByText('SYN_1993_thien_ma')).not.toBeInTheDocument();
  await waitFor(()=>expect(fetcher).toHaveBeenCalledTimes(10));
  while(pending.length>0){
   const batch=pending.splice(0,pending.length);
   await act(async()=>{for(const done of batch)done();});
  }
  expect(await screen.findByText('SYN_1994_thien_ma')).toBeVisible();
  expect(screen.queryByText('SYN_1993_thien_ma')).not.toBeInTheDocument();
  view.unmount();

  // Deduplicating the only explicit supporting star's formation_peer hides the empty heading.
  const dedupePayload=body();
  const menh=dedupePayload.palaces.find(p=>p.palaceId==='menh');
  const sharedPeer={
   ...reading('thien_co','menh','SYN_SHARED_PEER').interpretations[0],
   formationName:'Tả Hữu Đồng Cung',
   regime:'formation_peer',
   peerPolicy:{precedence:'NONE',netting:false,suppression:false,polarityRead:false},
  };
  menh.readings=[{schema:'b3.v3-public-interpretations/2',availability:'released',undetermined:false,selection:{starId:'thien_co',palaceId:'menh'},interpretations:[sharedPeer]}];
  menh.supportingSummary={
   releasedCount:1,explicitCount:1,derivedCount:0,
   favourableCount:0,unfavourableCount:1,mixedOrNeutralCount:0,notEvaluableCount:0,
   stars:[{starId:'ta_phu',releasedCount:1,regimes:['explicit_rule']}]
  };
  const dedupeResource=normalizeChartReadings(dedupePayload);
  expect(dedupeResource.status).toBe('available');
  const dedupeFetcher=vi.fn(async(_url,init)=>{
   const {starId,palaceId}=JSON.parse(init.body).selection;
   return new Response(JSON.stringify({
    schema:'b3.v3-public-interpretations/2',availability:'released',undetermined:false,
    selection:{starId,palaceId},
    interpretations:[{...sharedPeer,starId,palace:palaceId}]
   }));
  });
  vi.stubGlobal('fetch',dedupeFetcher);
  render(<ChartReadings resource={dedupeResource} palaceId="menh" userInfo={{...birth,year:1995}}/>);
  await waitFor(()=>expect(dedupeFetcher).toHaveBeenCalledTimes(1));
  await act(async()=>{});
  expect(screen.queryByRole('heading',{name:'Phụ tinh có diễn giải sách cổ'})).not.toBeInTheDocument();
 });

 it('SEC-03 VCD Mệnh: allows formation_peer-only anchor on menh alongside same star resident in another palace, while rejecting duplicate resident stars',()=>{
  const payload=body();
  const menh=payload.palaces.find(p=>p.palaceId==='menh');
  const thienDi=payload.palaces.find(p=>p.palaceId==='thien_di');
  const peerItem={
   ...reading('thai_duong','menh','SYN_VCD_MENH_FORMATION').interpretations[0],
   formationId:'nhat-nguyet-dong-lam',
   formationName:'Nhật Nguyệt Đồng Lâm',
   regime:'formation_peer',
   peerPolicy:{precedence:'NONE',netting:false,suppression:false,polarityRead:false},
  };
  menh.readings=[{schema:'b3.v3-public-interpretations/2',availability:'released',undetermined:false,selection:{starId:'thai_duong',palaceId:'menh'},interpretations:[peerItem]}];
  thienDi.readings=[reading('thai_duong','thien_di','SYN_HOST_THIEN_DI')];
  expect(normalizeChartReadings(payload).status).toBe('available');

  // Positive control 2 (F3): a valid VCD Mệnh not_evaluable formation probe alongside resident star in thien_di stays available.
  const menhNotEval=structuredClone(payload);
  menhNotEval.palaces.find(p=>p.palaceId==='menh').readings=[{schema:'b3.v3-public-interpretations/2',availability:'not_evaluable',undetermined:false,selection:{starId:'thai_duong',palaceId:'menh'},interpretations:[]}];
  expect(normalizeChartReadings(menhNotEval).status).toBe('available');

  // Negative control 1: resident reading in menh + resident reading in thien_di for same star still fails closed.
  const dupResident=structuredClone(payload);
  dupResident.palaces.find(p=>p.palaceId==='menh').readings=[reading('thai_duong','menh','SYN_RESIDENT_MENH')];
  expect(normalizeChartReadings(dupResident).status).toBe('invalid_response');

  // Negative control 2: formation_peer-only anchor on a NON-menh palace duplicating a resident star fails closed.
  const nonMenhPeer=structuredClone(payload);
  nonMenhPeer.palaces.find(p=>p.palaceId==='menh').readings=[];
  nonMenhPeer.palaces.find(p=>p.palaceId==='quan_loc').readings=[{
   schema:'b3.v3-public-interpretations/2',availability:'released',undetermined:false,
   selection:{starId:'thai_duong',palaceId:'quan_loc'},
   interpretations:[{...peerItem,palace:'quan_loc'}]
  }];
  expect(normalizeChartReadings(nonMenhPeer).status).toBe('invalid_response');

  // Negative control 3: duplicate starId inside the same palace fails closed.
  const dupSamePalace=structuredClone(payload);
  dupSamePalace.palaces.find(p=>p.palaceId==='menh').readings.push(structuredClone(menh.readings[0]));
  expect(normalizeChartReadings(dupSamePalace).status).toBe('invalid_response');
 });

 it('P14C-2 (P13K-01): hydrates explicitSupportingReadings with zero network round-trips and rejects forged derived_rule items',()=>{
  const mkSupDto=(starId,palaceId,polarity,paragraph,regime='explicit_rule')=>({
   schema:'b3.v3-public-interpretations/2',availability:'released',undetermined:false,
   selection:{starId,palaceId},
   interpretations:[{
    starId,palace:palaceId,cohostStarIds:[],polarity,applicability:'APPLIES',regime,
    paragraphs:[paragraph],
    conditionVi:`SYN điều kiện ${starId} ${palaceId}.`,
    exclusionVi:`SYN loại trừ ${starId} ${palaceId}.`,
    cautionVi:`SYN lưu ý ${starId} ${palaceId}.`,
    sourceExplanationVi:`SYN giải thích ${starId} ${palaceId}.`,
    relationNoticeVi:`SYN phạm vi ${starId} ${palaceId}.`,
    attributionVi:`SYN trích nguồn ${starId} ${palaceId}.`,
    sourceDisclosureVi:UNVERIFIED_SOURCE_NOTE,
    provenance:{sourceAuthentication:'unverified',noteVi:UNVERIFIED_SOURCE_NOTE}
   }]
  });
  const payload=body();
  const taiBach=payload.palaces.find(p=>p.palaceId==='tai_bach');
  const taPhuExplicit=mkSupDto('ta_phu','tai_bach','favourable','SYN_PREHYDRATED_TA_PHU_EXPLICIT');
  taiBach.supportingSummary={
   releasedCount:2,explicitCount:1,derivedCount:1,
   favourableCount:1,unfavourableCount:1,mixedOrNeutralCount:0,notEvaluableCount:0,
   stars:[
    {starId:'ta_phu',releasedCount:1,regimes:['explicit_rule']},
    {starId:'huu_bat',releasedCount:1,regimes:['derived_rule']}
   ],
   explicitStars:[{starId:'ta_phu',releasedCount:1,polarities:['favourable']}]
  };
  taiBach.explicitSupportingReadings=[taPhuExplicit];

  const fetcher=vi.fn();
  vi.stubGlobal('fetch',fetcher);
  const resource=normalizeChartReadings(payload);
  expect(resource.status).toBe('available');
  render(<ChartReadings resource={resource} palaceId="tai_bach" userInfo={birth}/>);

  // Instant rendering without any /api/released-interpretations/v3 fetch; derived_rule stays lazy.
  expect(screen.getByText('SYN_PREHYDRATED_TA_PHU_EXPLICIT')).toBeVisible();
  expect(screen.getByRole('button',{name:'Xem diễn giải suy dẫn: Hữu Bật'})).toBeVisible();
  expect(fetcher).not.toHaveBeenCalled();

  // Negative control: derived_rule item smuggled into explicitSupportingReadings fails closed.
  const forgedDerived=structuredClone(payload);
  forgedDerived.palaces.find(p=>p.palaceId==='tai_bach').explicitSupportingReadings=[
   mkSupDto('huu_bat','tai_bach','unfavourable','SYN_FORGED_DERIVED','derived_rule')
  ];
  expect(normalizeChartReadings(forgedDerived).status).toBe('invalid_response');

  // Negative control: derived_fallback item smuggled into explicitSupportingReadings fails closed.
  const forgedFallback=structuredClone(payload);
  forgedFallback.palaces.find(p=>p.palaceId==='tai_bach').explicitSupportingReadings=[
   mkSupDto('huu_bat','tai_bach','unfavourable','SYN_FORGED_FALLBACK','derived_fallback')
  ];
  expect(normalizeChartReadings(forgedFallback).status).toBe('invalid_response');

  // Negative control: formation_peer item smuggled into explicitSupportingReadings fails closed.
  const forgedPeer=structuredClone(payload);
  forgedPeer.palaces.find(p=>p.palaceId==='tai_bach').explicitSupportingReadings=[{
   ...taPhuExplicit,
   interpretations:[{
    ...taPhuExplicit.interpretations[0],
    regime:'formation_peer',formationName:'SYN Formation',
    peerPolicy:{precedence:'NONE',netting:false,suppression:false,polarityRead:false}
   }]
  }];
  expect(normalizeChartReadings(forgedPeer).status).toBe('invalid_response');

  // Negative control: major star smuggled into explicitSupportingReadings fails closed.
  const forgedMajor=structuredClone(payload);
  forgedMajor.palaces.find(p=>p.palaceId==='tai_bach').explicitSupportingReadings=[
   mkSupDto('tu_vi','tai_bach','favourable','SYN_FORGED_MAJOR')
  ];
  expect(normalizeChartReadings(forgedMajor).status).toBe('invalid_response');

  // Negative control: wrong palaceId inside explicitSupportingReadings fails closed.
  const wrongPalace=structuredClone(payload);
  wrongPalace.palaces.find(p=>p.palaceId==='tai_bach').explicitSupportingReadings=[
   mkSupDto('ta_phu','quan_loc','favourable','SYN_WRONG_PALACE')
  ];
  expect(normalizeChartReadings(wrongPalace).status).toBe('invalid_response');

  // Negative control (F2): cross-palace duplicate between palace A readings and palace B explicitSupportingReadings fails closed.
  const crossDup=structuredClone(payload);
  crossDup.palaces.find(p=>p.palaceId==='menh').readings=[mkSupDto('ta_phu','menh','favourable','SYN_TA_PHU_MENH')];
  expect(normalizeChartReadings(crossDup).status).toBe('invalid_response');

  // Negative control: none_released with non-empty explicitSupportingReadings fails closed.
  const noneWithExp=structuredClone(payload);
  noneWithExp.availability='none_released';
  noneWithExp.palaces.forEach(p=>{p.readings=[];delete p.supportingSummary;delete p.explicitSupportingReadings;});
  noneWithExp.palaces.find(p=>p.palaceId==='tai_bach').explicitSupportingReadings=[taPhuExplicit];
  expect(normalizeChartReadings(noneWithExp).status).toBe('invalid_response');

  // Negative control (F5): chart-wide not_evaluable (unknown===0, all readings:[]) with non-empty explicitSupportingReadings fails closed.
  const chartWideNotEval=structuredClone(payload);
  chartWideNotEval.availability='not_evaluable';
  chartWideNotEval.palaces.forEach(p=>{p.readings=[];delete p.supportingSummary;delete p.explicitSupportingReadings;});
  chartWideNotEval.palaces.find(p=>p.palaceId==='tai_bach').explicitSupportingReadings=[taPhuExplicit];
  expect(normalizeChartReadings(chartWideNotEval).status).toBe('invalid_response');

  // Uncertain calendar suppresses pre-hydrated explicitSupportingReadings rendering and makes zero fetches.
  cleanup();
  fetcher.mockClear();
  const uncertainChart={calendar:{certainty:'BOUNDARY_UNCERTAIN'},lunarInfo:{yearCertainty:'UNCERTAIN'},tuviInfo:{menh:1,boxes:{}}};
  render(<ChartReadings resource={resource} palaceId="tai_bach" chartData={uncertainChart} userInfo={birth}/>);
  expect(screen.queryByText('SYN_PREHYDRATED_TA_PHU_EXPLICIT')).not.toBeInTheDocument();
  expect(fetcher).not.toHaveBeenCalled();

  // Layer 4 SupportingStarContextualPanel also hydrates from explicitSupportingReadings with zero fetches and merges formation_peer items cleanly.
  cleanup();
  fetcher.mockClear();
  const hubPayload=body();
  const hubMenh=hubPayload.palaces.find(p=>p.palaceId==='menh');
  const taPhuMenhExp=mkSupDto('ta_phu','menh','favourable','SYN_LAYER4_PREHYDRATED_TA_PHU');
  hubMenh.supportingSummary={
   releasedCount:1,explicitCount:1,derivedCount:0,
   favourableCount:1,unfavourableCount:0,mixedOrNeutralCount:0,notEvaluableCount:0,
   stars:[{starId:'ta_phu',releasedCount:1,regimes:['explicit_rule']}],
   explicitStars:[{starId:'ta_phu',releasedCount:1,polarities:['favourable']}]
  };
  hubMenh.explicitSupportingReadings=[taPhuMenhExp];
  const hubResource=normalizeChartReadings(hubPayload);
  expect(hubResource.status).toBe('available');
  render(
   <SupportingStarContextualPanel
    star={{key:'good:ta_phu:0',name:'Tả Phù',starId:'ta_phu'}}
    palace={{id:1,cungName:'MỆNH',functionId:'menh',stars:[]}}
    committedChart={{calendar:{certainty:'COMPUTED'},lunarInfo:{yearCertainty:'CERTAIN'}}}
    committedBirth={birth}
    chartReadings={hubResource}
   />
  );
  expect(screen.getByText('SYN_LAYER4_PREHYDRATED_TA_PHU')).toBeVisible();
  expect(fetcher).not.toHaveBeenCalled();
 });
});
