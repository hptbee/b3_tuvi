// Synthetic public-presentation fixtures only. No real release/review authority or natal placement claim.
import {afterEach,describe,it,expect,vi} from 'vitest';
import {cleanup,render,screen,within,waitFor,renderHook,act} from '@testing-library/react';
import {StrictMode} from 'react';
import userEvent from '@testing-library/user-event';
import ChartReadings from './ChartReadings';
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
});
