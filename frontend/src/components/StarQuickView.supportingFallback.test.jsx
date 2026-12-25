// SYNTHETIC contract responses: resource selection, never real release authorization.
import {act,render,screen,waitFor,within} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {afterEach,expect,it,vi} from 'vitest';
import StarQuickView from './StarQuickView';
import useContextualInterpretations from '../tuvi/useContextualInterpretations';
import {item} from '../test/v3PublicFixtures';
const star={key:'supporting',starId:'tuong_quan',name:'Tướng Quân',category:'phu_tinh',list:'good'};
const palace={id:1,functionLabel:'MỆNH',cungName:'MỆNH'};
const birth={day:10,month:3,year:1985,hour:16,gender:-1};
const batch={status:'available',availability:'released',palaces:[{palaceId:'menh',readings:[]}]};
const prose='SYNTHETIC_SUPPORTING_SELECTION';
const interpretation={...item(),starId:'tuong_quan',palace:'menh',cohostStarIds:[],paragraphs:[prose]};
const body=(interpretations=[interpretation])=>({schema:'b3.v3-public-interpretations/2',availability:interpretations.length?'released':'no_applicable',selection:{starId:'tuong_quan',palaceId:'menh'},interpretations,undetermined:false});
const response=value=>new Response(JSON.stringify(value),{status:200});
const props={star,palace,committedChart:{revision:1,calendar:{certainty:'COMPUTED'}},committedBirth:birth,releasedChartResource:batch};
afterEach(()=>vi.unstubAllGlobals());
it('loads a missing supporting selection with committed inputs while general knowledge stays collapsed',async()=>{
 const fetcher=vi.fn(async()=>response(body()));vi.stubGlobal('fetch',fetcher);render(<StarQuickView {...props}/>);
 expect(await screen.findByText(prose)).toBeVisible();expect(fetcher).toHaveBeenCalledTimes(1);
 expect(fetcher.mock.calls[0][0]).toMatch(/\/api\/released-interpretations\/v3$/);
 expect(JSON.parse(fetcher.mock.calls[0][1].body)).toEqual({input:birth,selection:{starId:'tuong_quan',palaceId:'menh'}});
 expect(screen.getByRole('button',{name:/Kiến thức chung về sao/})).toHaveAttribute('aria-expanded','false');
});
it('cancels on chart revision and rejects a late result with identical birth and selection',async()=>{
 let finish;const fetcher=vi.fn().mockImplementationOnce(()=>new Promise(resolve=>{finish=resolve;})).mockResolvedValueOnce(response(body([])));
 vi.stubGlobal('fetch',fetcher);const view=render(<StarQuickView {...props}/>);
 await waitFor(()=>expect(fetcher).toHaveBeenCalledTimes(1));const signal=fetcher.mock.calls[0][1].signal;
 view.rerender(<StarQuickView {...props} committedChart={{revision:2}}/>);expect(signal.aborted).toBe(true);
 await screen.findByText('Chưa có diễn giải theo sách cổ cho sao này tại cung này.');
 await act(async()=>finish(response(body())));expect(screen.queryByText(prose)).not.toBeInTheDocument();expect(fetcher).toHaveBeenCalledTimes(2);
});
it('clears displayed prose when committed birth changes with the same star and palace',async()=>{
 const fetcher=vi.fn().mockResolvedValueOnce(response(body())).mockResolvedValueOnce(response(body([])));
 vi.stubGlobal('fetch',fetcher);const view=render(<StarQuickView {...props}/>);await screen.findByText(prose);
 view.rerender(<StarQuickView {...props} committedBirth={{...birth,gender:1}} committedChart={{revision:2}}/>);
 expect(screen.queryByText(prose)).not.toBeInTheDocument();await screen.findByText('Chưa có diễn giải theo sách cổ cho sao này tại cung này.');
 expect(JSON.parse(fetcher.mock.calls[1][1].body).input.gender).toBe(1);
});
it.each(['loading','unavailable','uncertain','existing','major-category','major-list'])('preserves batch behavior for %s without individual requests',async mode=>{
 const fetcher=vi.fn();vi.stubGlobal('fetch',fetcher);
 const resource=mode==='loading'?{status:'loading'}:mode==='unavailable'?{status:'unavailable'}:mode==='uncertain'?{...batch,availability:'not_evaluable'}:mode==='existing'?{...batch,palaces:[{palaceId:'menh',readings:[body()]}]}:batch;
 const selected=mode==='major-category'?{...star,category:'chinh_tinh'}:mode==='major-list'?{...star,list:'major'}:star;
 const committedChart=mode==='uncertain'?{...props.committedChart,calendar:{certainty:'BOUNDARY_UNCERTAIN'}}:props.committedChart;
 render(<StarQuickView {...props} star={selected} committedChart={committedChart} releasedChartResource={resource}/>);await act(async()=>{});expect(fetcher).not.toHaveBeenCalled();
 if(mode==='existing')expect(screen.getByText(prose)).toBeVisible();else expect(screen.queryByText(prose)).not.toBeInTheDocument();
 if(mode==='uncertain')expect(screen.getByText('Chưa đủ dữ liệu chắc chắn để đánh giá diễn giải cho sao này tại cung này.')).toBeVisible();
});

it.each(['COMPUTED',undefined])('evaluates a supporting selection independently of unresolved main readings with calendar %s',async certainty=>{
 const fetcher=vi.fn(async()=>response(body()));vi.stubGlobal('fetch',fetcher);
 render(<StarQuickView {...props} committedChart={{revision:1,...(certainty?{calendar:{certainty}}:{})}}
  releasedChartResource={{...batch,availability:'not_evaluable'}}/>);
 expect(await screen.findByText(prose)).toBeVisible();expect(fetcher).toHaveBeenCalledTimes(1);
 expect(screen.queryByText('Chưa đủ dữ liệu chắc chắn để đánh giá diễn giải cho sao này tại cung này.')).not.toBeInTheDocument();
});
it('reuses an existing supporting verdict despite unresolved main readings',async()=>{
 const fetcher=vi.fn();vi.stubGlobal('fetch',fetcher);
 render(<StarQuickView {...props} releasedChartResource={{...batch,availability:'not_evaluable',palaces:[{palaceId:'menh',readings:[body()]}]}}/>);
 expect(screen.getByText(prose)).toBeVisible();await act(async()=>{});expect(fetcher).not.toHaveBeenCalled();
});
it('keeps a genuinely uncertain natal date closed even when the main batch has released readings',async()=>{
 const fetcher=vi.fn();vi.stubGlobal('fetch',fetcher);
 render(<StarQuickView {...props} committedChart={{calendar:{certainty:'BOUNDARY_UNCERTAIN'}}}/>);
 expect(screen.getByText('Chưa đủ dữ liệu chắc chắn để đánh giá diễn giải cho sao này tại cung này.')).toBeVisible();
 await act(async()=>{});expect(fetcher).not.toHaveBeenCalled();
});
it('keeps a main selection on its unresolved batch verdict',async()=>{
 const fetcher=vi.fn();vi.stubGlobal('fetch',fetcher);
 render(<StarQuickView {...props} star={{...star,list:'major'}} releasedChartResource={{...batch,availability:'not_evaluable'}}/>);
 expect(screen.getByText('Chưa đủ dữ liệu chắc chắn để đánh giá diễn giải cho sao này tại cung này.')).toBeVisible();
 await act(async()=>{});expect(fetcher).not.toHaveBeenCalled();
});
it('reuses an unresolved supporting batch verdict without another request',async()=>{
 const fetcher=vi.fn();vi.stubGlobal('fetch',fetcher);
 render(<StarQuickView {...props} releasedChartResource={{...batch,palaces:[{palaceId:'menh',readings:[{...body([]),availability:'not_evaluable'}]}]}}/>);
 expect(screen.getByText('Chưa đủ dữ liệu chắc chắn để đánh giá diễn giải cho sao này tại cung này.')).toBeVisible();
 await act(async()=>{});expect(fetcher).not.toHaveBeenCalled();
});
it('renders error status and invokes releasedChartResource.retry for a main star when the batch resource fails',async()=>{
 const user=userEvent.setup();
 const fetcher=vi.fn();vi.stubGlobal('fetch',fetcher);
 const retry=vi.fn();
 const mainStar={key:'major',starId:'tu_vi',name:'Tử Vi',category:'chinh_tinh',list:'major'};
 render(<StarQuickView {...props} star={mainStar} releasedChartResource={{status:'unavailable',retry}}/>);
 expect(screen.getByRole('alert')).toHaveTextContent('Chưa tải được diễn giải theo sách cổ cho lá số này.');
 await user.click(screen.getByRole('button',{name:'Thử lại'}));
 expect(retry).toHaveBeenCalledTimes(1);
 expect(fetcher).not.toHaveBeenCalled();
});
it.each([
 ['HTTP 500',async()=>new Response('{}',{status:500})],
 ['network failure',()=>Promise.reject(new Error('network failure'))]
])('retries supporting-star fallback after %s and displays the recovered reading while keeping general knowledge collapsed',async(_,firstCall)=>{
 const user=userEvent.setup();
 const fetcher=vi.fn().mockImplementationOnce(firstCall).mockImplementationOnce(async()=>response(body()));
 vi.stubGlobal('fetch',fetcher);
 render(<StarQuickView {...props}/>);
 expect(await screen.findByRole('alert')).toHaveTextContent('Chưa tải được diễn giải theo sách cổ cho lá số này.');
 expect(fetcher).toHaveBeenCalledTimes(1);
 expect(screen.getByRole('button',{name:/Kiến thức chung về sao/})).toHaveAttribute('aria-expanded','false');
 await user.click(screen.getByRole('button',{name:'Thử lại'}));
 expect(await screen.findByText(prose)).toBeVisible();
 expect(screen.getByRole('heading',{name:'Tướng Quân tại cung MỆNH',level:3})).toHaveFocus();
 expect(fetcher).toHaveBeenCalledTimes(2);
 expect(fetcher.mock.calls[1][0]).toMatch(/\/api\/released-interpretations\/v3$/);
 expect(screen.getByRole('button',{name:/Kiến thức chung về sao/})).toHaveAttribute('aria-expanded','false');
});

it('treats top-level not_evaluable with per-star entries as localized rather than tainting an unaffected major star',()=>{
 const fetcher=vi.fn();vi.stubGlobal('fetch',fetcher);
 const mainStar={key:'quan_loc:tu_vi',starId:'tu_vi',name:'Tử Vi',category:'chinh_tinh',list:'major'};
 const quanLoc={id:9,functionLabel:'QUAN LỘC',cungName:'QUAN LỘC'};
 const localizedBatch={status:'available',availability:'not_evaluable',palaces:[{palaceId:'menh',readings:[{schema:'b3.v3-public-interpretations/2',availability:'not_evaluable',selection:{starId:'thai_duong',palaceId:'menh'},interpretations:[],undetermined:false}]}]};
 render(<StarQuickView star={mainStar} palace={quanLoc} committedChart={{revision:1,calendar:{certainty:'COMPUTED'}}} committedBirth={birth} releasedChartResource={localizedBatch}/>);
 expect(screen.getByText('Chưa có diễn giải theo sách cổ cho sao này tại cung này.')).toBeVisible();
 expect(screen.queryByText('Chưa đủ dữ liệu chắc chắn để đánh giá diễn giải cho sao này tại cung này.')).not.toBeInTheDocument();
 expect(fetcher).not.toHaveBeenCalled();
});

it('retains focus inside StarQuickView on contextual retry and recovers from legacy contextual failure',async()=>{
 const user=userEvent.setup();
 let call=0;
 vi.stubGlobal('fetch',vi.fn(async()=>{
  call+=1;
  return call===1?new Response('{}',{status:500}):new Response(JSON.stringify({schema:'b3.public-contextual/1',availability:'none_released',interpretations:[]}),{status:200});
 }));
 const stableChart={revision:1,calendar:{certainty:'COMPUTED'}};
 const birthWithName={...birth,name:''};
 function Harness(){
  const byPalace=useContextualInterpretations(stableChart,birthWithName);
  return <StarQuickView star={{key:'major',starId:'tu_vi',name:'Tử Vi',category:'chinh_tinh',list:'major'}}
   palace={palace} committedChart={stableChart} committedBirth={birthWithName}
   contextualByPalace={byPalace} releasedChartResource={batch}/>;
 }
 render(<Harness/>);
 const retryButton=await screen.findByRole('button',{name:'Thử lại'});
 await user.click(retryButton);
 const region=screen.getByRole('region',{name:/Thông tin nhanh sao Tử Vi/});
 expect(region.contains(document.activeElement)).toBe(true);
 expect(document.activeElement).not.toBe(document.body);
 await waitFor(()=>expect(within(region).getByText('Chưa có diễn giải theo sách cổ cho sao này tại cung này.')).toBeVisible());
 expect(screen.queryByRole('button',{name:'Thử lại'})).not.toBeInTheDocument();
});

it('WS10 #2: allows single-star fallback when a supporting-star batch entry carries only formation_peer items so individual readings are never suppressed',async()=>{
 const huuBat={key:'supporting:hb',starId:'huu_bat',name:'Hữu Bật',category:'phu_tinh',list:'good'};
 const peerItem={
  ...item(),starId:'huu_bat',palace:'menh',cohostStarIds:['tu_vi'],polarity:'favourable',
  formationName:'Phụ Bật Củng Chủ',regime:'formation_peer',
  peerPolicy:{precedence:'NONE',netting:false,suppression:false,polarityRead:false},
  paragraphs:['SYN_PHU_BAT_CUNG_CHU_ONLY_IN_BATCH'],
 };
 const individualItem={
  ...item(),starId:'huu_bat',palace:'menh',cohostStarIds:[],polarity:'mixed',
  regime:'derived_rule',paragraphs:['SYN_HUU_BAT_INDIVIDUAL_DERIVED_READING'],
 };
 const batchPeerOnly={
  status:'available',availability:'released',
  palaces:[{
   palaceId:'menh',
   readings:[{
    schema:'b3.v3-public-interpretations/2',availability:'released',
    selection:{starId:'huu_bat',palaceId:'menh'},interpretations:[peerItem],undetermined:false
   }]
  }]
 };
 const fetcher=vi.fn(async()=>response({
  schema:'b3.v3-public-interpretations/2',availability:'released',
  selection:{starId:'huu_bat',palaceId:'menh'},interpretations:[individualItem,peerItem],undetermined:false
 }));
 vi.stubGlobal('fetch',fetcher);
 render(<StarQuickView star={huuBat} palace={palace} committedChart={{revision:1,calendar:{certainty:'COMPUTED'}}} committedBirth={{day:22,month:9,year:1980,hour:12,gender:1}} releasedChartResource={batchPeerOnly}/>);
 expect(await screen.findByText('SYN_HUU_BAT_INDIVIDUAL_DERIVED_READING')).toBeVisible();
 expect(screen.getByText('Cách cục · Phụ Bật Củng Chủ')).toBeVisible();
 expect(fetcher).toHaveBeenCalledTimes(1);
});

it.each([
 ['non-COMPUTED certainty',{calendar:{certainty:'UNKNOWN'}}],
 ['lunarInfo yearCertainty UNCERTAIN',{calendar:{certainty:'COMPUTED'},lunarInfo:{yearCertainty:'UNCERTAIN'}}],
])('WS10 SEC-01: uncertain chart (%s) never renders stale batch prose or fires supporting single POST',async(_label,chartPatch)=>{
 const fetcher=vi.fn();
 vi.stubGlobal('fetch',fetcher);
 const staleBatch={status:'available',availability:'released',palaces:[{palaceId:'menh',readings:[body()]}]};
 const view=render(<StarQuickView {...props} committedChart={{revision:1,...chartPatch}} releasedChartResource={staleBatch}/>);
 expect(screen.queryByText(prose)).not.toBeInTheDocument();
 expect(screen.getByText('Chưa đủ dữ liệu chắc chắn để đánh giá diễn giải cho sao này tại cung này.')).toBeVisible();
 // Also when the supporting star is missing from the batch (would otherwise trigger supportingFallback POST)
 view.rerender(<StarQuickView {...props} committedChart={{revision:2,...chartPatch}} releasedChartResource={batch}/>);
 await act(async()=>{});
 expect(fetcher).not.toHaveBeenCalled();
 expect(screen.queryByText(prose)).not.toBeInTheDocument();
 expect(screen.getByText('Chưa đủ dữ liệu chắc chắn để đánh giá diễn giải cho sao này tại cung này.')).toBeVisible();
});

it('S4: suppresses legacy contextualByPalace prose when natal calendar is uncertain', () => {
 const fetcher = vi.fn();
 vi.stubGlobal('fetch', fetcher);
 const legacyByPalace = {
  menh: [{
   starId: 'tuong_quan',
   palace: 'menh',
   polarity: 'favourable',
   paragraphs: ['SYN_LEGACY_MUST_NOT_LEAK_ON_UNCERTAIN'],
   conditionVi: 'SYN cond',
   provenance: { sourceAuthentication: 'authenticated' },
  }],
 };
 render(
  <StarQuickView
   {...props}
   committedChart={{ revision: 1, calendar: { certainty: 'BOUNDARY_UNCERTAIN' } }}
   contextualByPalace={legacyByPalace}
   releasedChartResource={batch}
  />,
 );
 expect(screen.queryByText('SYN_LEGACY_MUST_NOT_LEAK_ON_UNCERTAIN')).not.toBeInTheDocument();
 expect(screen.getByText('Chưa đủ dữ liệu chắc chắn để đánh giá diễn giải cho sao này tại cung này.')).toBeVisible();
 expect(fetcher).not.toHaveBeenCalled();
});
