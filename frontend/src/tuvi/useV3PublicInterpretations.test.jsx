import {it,expect,vi} from 'vitest';
import {renderHook,act,waitFor} from '@testing-library/react';
import useV3PublicInterpretations from './useV3PublicInterpretations.js';
import {birth,selection,payload} from '../test/v3PublicFixtures.js';
const result=()=>({status:'available',...payload()});
it('keeps late results out of a changed chart/selection and strips names; request lifetime has no shared result cache',async()=>{
 const calls=[],loader=vi.fn((input,selection,options)=>new Promise(resolve=>calls.push({input,selection,...options,resolve})));
 const a={},b={};const view=renderHook(({chart,birth,selection})=>useV3PublicInterpretations(chart,birth,selection,loader),{initialProps:{chart:a,birth:{...birth,name:'SYN private name'},selection}});
 await waitFor(()=>expect(calls).toHaveLength(1));expect(calls[0].input).not.toHaveProperty('name');
 view.rerender({chart:b,birth:{...birth,hour:2},selection});expect(view.result.current.interpretations).toEqual([]);
 await waitFor(()=>expect(calls).toHaveLength(2));expect(calls[0].signal.aborted).toBe(true);
 await act(async()=>calls[0].resolve(result()));expect(view.result.current.status).toBe('loading');
 await act(async()=>calls[1].resolve(result()));expect(view.result.current.interpretations).toHaveLength(1);
 view.rerender({chart:b,birth:{...birth,hour:2},selection:{starId:'tu_vi',palaceId:'phu_the'}});expect(view.result.current.interpretations).toEqual([]);view.unmount();
 expect(calls[1].signal.aborted).toBe(true);
});
it('missing input makes no request, empty state stays empty and failures remain distinct',async()=>{
 const loader=vi.fn(async()=>({status:'available',...payload('none_released',[])}));const chart={};
 const view=renderHook(({input})=>useV3PublicInterpretations(chart,input,selection,loader),{initialProps:{input:null}});expect(loader).not.toHaveBeenCalled();expect(view.result.current.status).toBe('ready');
 view.rerender({input:birth});await waitFor(()=>expect(view.result.current.status).toBe('ready'));expect(view.result.current.interpretations).toEqual([]);
 loader.mockResolvedValue({status:'invalid_response'});view.rerender({input:{...birth,hour:2}});await waitFor(()=>expect(view.result.current.status).toBe('error'));
});
it('keeps a valid not_evaluable result distinct from transport failure and no matching released unit',async()=>{
 const loader=vi.fn(async()=>({status:'available',...payload('not_evaluable',[])}));const chart={};
 const view=renderHook(({input})=>useV3PublicInterpretations(chart,input,selection,loader),{initialProps:{input:birth}});
 await waitFor(()=>expect(view.result.current.status).toBe('uncertain'));expect(view.result.current.interpretations).toEqual([]);
 loader.mockResolvedValue({status:'available',...payload('no_applicable',[])});view.rerender({input:{...birth,hour:2}});
 expect(view.result.current.status).toBe('loading');await waitFor(()=>expect(view.result.current.status).toBe('ready'));
 expect(view.result.current.interpretations).toEqual([]);
 loader.mockResolvedValue({status:'unavailable'});view.rerender({input:{...birth,hour:4}});
 await waitFor(()=>expect(view.result.current.status).toBe('error'));expect(view.result.current.interpretations).toEqual([]);
});
it('retry() after an error refetches and recovers without retaining stale error state',async()=>{
 const loader=vi.fn().mockResolvedValueOnce({status:'unavailable'}).mockResolvedValueOnce(result());
 const chart={};const view=renderHook(()=>useV3PublicInterpretations(chart,birth,selection,loader));
 await waitFor(()=>expect(view.result.current.status).toBe('error'));
 expect(view.result.current.interpretations).toEqual([]);
 expect(typeof view.result.current.retry).toBe('function');
 act(()=>view.result.current.retry());
 expect(view.result.current.status).toBe('loading');
 await waitFor(()=>expect(view.result.current.status).toBe('ready'));
 expect(view.result.current.interpretations).toHaveLength(1);
 expect(loader).toHaveBeenCalledTimes(2);
});
