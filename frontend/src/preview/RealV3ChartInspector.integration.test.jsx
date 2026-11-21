/* global Buffer */
// Actual Ref001 engine + evaluator + authenticated HTTP response rendered by the existing selected-star inspector.
import { beforeAll, afterAll, afterEach, it, expect, vi } from 'vitest';
import { fork } from 'node:child_process';
import http from 'node:http';
import { webcrypto } from 'node:crypto';
import { fileURLToPath, URL as NodeURL } from 'node:url';
import { render, screen, waitFor, cleanup, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import TuViChart from '../components/TuViChart';
import { createPreviewRequest } from './localProvider';
let child,host;
beforeAll(async()=>{
  child=fork(fileURLToPath(new NodeURL('./test/realEvaluatorHost.mjs',import.meta.url)),[],{stdio:['ignore','ignore','pipe','ipc'],execArgv:[]});
  host=await new Promise((resolve,reject)=>{const timer=setTimeout(()=>{child.kill();reject(new Error('Real evaluator host startup deadline'));},90000);child.once('message',v=>{clearTimeout(timer);resolve(v);});child.once('error',e=>{clearTimeout(timer);reject(e);});child.once('exit',code=>{clearTimeout(timer);reject(new Error(`Host exited ${code}`));});});
},95000);
afterAll(async()=>{if(child&&!child.killed&&child.connected){try{const exited=new Promise(resolve=>child.once('exit',resolve));child.disconnect();await exited;}catch{ /* IPC already closed */ }}});
afterEach(()=>{cleanup();vi.unstubAllEnvs();vi.unstubAllGlobals();});
it('real whole chart → palace → star → back, all119 clauses, both polarities, disputed pair, NO_UNIT and cross-chart isolation',async()=>{
 vi.stubEnv('MODE','internal-preview');vi.stubGlobal('crypto',webcrypto);
 const seen=[];let failure;
 const provider=async({selection,committed,signal})=>{
  const request=await createPreviewRequest({selection,committed});
  return new Promise((resolve,reject)=>{
   const req=http.request(host.url,{method:'POST',headers:{authorization:`Bearer ${host.token}`,'content-type':'application/json'},signal},res=>{
    const parts=[];res.on('data',p=>parts.push(p));res.on('end',()=>{try{if(res.statusCode!==200)throw Error(`HTTP ${res.statusCode}`);const data=JSON.parse(Buffer.concat(parts));seen.push(data);resolve(data);}catch(e){reject(e);}});
   });req.on('error',reject);req.end(JSON.stringify(request));
  }).catch(error=>{failure=error;throw error;});
 };
 const props=record=>({...record.chart,userInfo:record.input,internalPreviewContext:{chartData:record.chart,userInfo:record.input,chartProvider:provider,palaceProvider:provider,provider}});
 const view=render(<TuViChart {...props(host)} />);
 await userEvent.click(screen.getByRole('button',{name:'Tổng quan lá số'}));
 await waitFor(()=>{if(failure)throw failure;expect(screen.getByRole('region',{name:'Tổng quan chứng cứ V3'})).toBeInTheDocument();},{timeout:7000});
 let panel=screen.getByRole('region',{name:'Tổng quan chứng cứ V3'});const initial=seen.at(-1);
 expect(initial.selection.kind).toBe('chart');expect(Object.keys(initial.units)).toHaveLength(119);
 expect(panel.querySelectorAll('[data-unit-id]')).toHaveLength(119);
 expect(panel.querySelectorAll('[data-natal-unit-id]')).toHaveLength(5);
 const natal=within(panel).getByRole('region',{name:'Quan hệ nguyên cục theo nguồn'});
 expect(within(natal).getByRole('heading',{name:'H-MC-03 — APPLIES'})).toBeVisible();
 expect(within(natal).getByRole('heading',{name:'H-HOUR-02 — APPLIES'})).toBeVisible();
 expect(natal.textContent).toContain('độ số cũng bị chiết giảm một phần');
 expect(natal.textContent).toContain('T1_TANBIEN');expect(natal.textContent).toContain('QING_QUANSHU');
 expect(natal.textContent).toContain('OVERCOME_BY');expect(natal.textContent).toContain('[己/巳]');
 expect(within(panel).getByRole('region',{name:'Luận điểm thuận lợi'})).toBeVisible();expect(within(panel).getByRole('region',{name:'Luận điểm bất lợi'})).toBeVisible();
 for(const id of ['CSI-v1-tu_vi-phu_the-05','CSI-v1-tu_vi-phu_the-06'])expect(within(panel).getByRole('heading',{name:`${id} — CONTESTED`})).toBeVisible();
 expect(panel.textContent).toContain('P5-G-THAN');expect(panel.textContent).toContain('NO_UNIT');expect(panel.textContent).toContain('UNRESOLVED_D5');
 const nav=within(panel).getByRole('navigation',{name:'Mười hai cung'});expect(within(nav).getAllByRole('button')).toHaveLength(12);
 await userEvent.click(within(nav).getByRole('button',{name:'Phu Thê'}));
 await waitFor(()=>expect(screen.getByRole('region',{name:'Chứng cứ cung V3 nội bộ'})).toBeInTheDocument(),{timeout:7000});
 await userEvent.click(screen.getAllByRole('button',{name:'Xem sao Tử Vi'})[0]);
 await waitFor(()=>expect(seen.at(-1).selection.starId).toBe('tu_vi'),{timeout:7000});
 expect(screen.queryByRole('region',{name:'Chứng cứ cung V3 nội bộ'})).not.toBeInTheDocument();
 await userEvent.click(screen.getByRole('button',{name:'Về cung'}));
 await waitFor(()=>expect(screen.getByRole('region',{name:'Chứng cứ cung V3 nội bộ'})).toBeInTheDocument(),{timeout:7000});
 await userEvent.click(screen.getByRole('button',{name:'Về tổng quan'}));
 await waitFor(()=>expect(screen.getByRole('region',{name:'Tổng quan chứng cứ V3'})).toBeInTheDocument(),{timeout:7000});
 expect(seen.at(-1).selection.chartId).toBe(initial.selection.chartId);expect(seen.at(-1).calculationRevision).not.toBe(initial.calculationRevision);
 view.rerender(<TuViChart {...props(host.alternate)} />);
 expect(screen.queryByRole('region',{name:'Tổng quan chứng cứ V3'})).not.toBeInTheDocument();
 await userEvent.click(screen.getByRole('button',{name:'Tổng quan lá số'}));
 await waitFor(()=>{if(failure)throw failure;expect(screen.getByRole('region',{name:'Tổng quan chứng cứ V3'})).toBeInTheDocument();},{timeout:7000});
 panel=screen.getByRole('region',{name:'Tổng quan chứng cứ V3'});
 expect(seen.at(-1).selection.chartId).not.toBe(initial.selection.chartId);expect(seen.at(-1).chartRef.hourBranch).toBe(2);
 expect(within(panel).getByRole('heading',{name:'H-MC-01 — APPLIES'})).toBeVisible();
 expect(within(panel).getByRole('heading',{name:'H-MC-03 — DOES_NOT_APPLY'})).toBeVisible();
 expect(panel.textContent).toContain('NO_UNIT_FOR_BODY_PALACE_MEANING');expect(panel.querySelectorAll('[data-unit-id]')).toHaveLength(119);
},90000);
