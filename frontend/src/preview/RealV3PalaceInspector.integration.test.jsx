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
  host=await new Promise((resolve,reject)=>{child.once('message',resolve);child.once('error',reject);child.once('exit',code=>reject(new Error(`Host exited ${code}`)));});
},45000);
afterAll(async()=>{if(child?.connected){const exited=new Promise(resolve=>child.once('exit',resolve));child.send('close');await exited;}});
afterEach(()=>{cleanup();vi.unstubAllEnvs();vi.unstubAllGlobals();});
it('renders actual authenticated dossiers for all12 palaces with119 identities and existing star navigation',async()=>{
  vi.stubEnv('MODE','internal-preview');vi.stubGlobal('crypto',webcrypto);
  const seen=[];
  const provider=async({selection,committed,signal})=>{
    const request=await createPreviewRequest({selection,committed});
    return new Promise((resolve,reject)=>{
      const req=http.request(host.url,{method:'POST',headers:{authorization:`Bearer ${host.token}`,'content-type':'application/json'},signal},res=>{
        const parts=[];res.on('data',part=>parts.push(part));res.on('end',()=>{try{if(res.statusCode!==200)throw Error(`HTTP ${res.statusCode}`);const data=JSON.parse(Buffer.concat(parts));seen.push(data);resolve(data);}catch(e){reject(e);}});
      });req.on('error',reject);req.end(JSON.stringify(request));
    });
  };
  const view=render(<TuViChart {...host.chart} userInfo={host.input} internalPreviewContext={{chartData:host.chart,userInfo:host.input,palaceProvider:provider,provider}}/>);
  const buttons=[...view.container.querySelectorAll('.cung-name-group')];expect(buttons).toHaveLength(12);
  for(const button of buttons){
    await userEvent.click(button);
    await waitFor(()=>expect(screen.getByRole('region',{name:'Chứng cứ cung V3 nội bộ'})).toBeInTheDocument(),{timeout:7000});
    expect(seen.at(-1).selection.kind).toBe('palace');expect(seen.at(-1).method).toBe('NONE');
    const panel=screen.getByRole('region',{name:'Chứng cứ cung V3 nội bộ'}),dto=seen.at(-1);
    for(const id of dto.dossier.unitIds){
      const unit=dto.units[id];
      expect(within(panel).getByRole('heading',{name:`${id} — ${unit.applicability.result}`})).toBeVisible();
      if(unit.statement.clause)expect(panel.textContent).toContain(unit.statement.clause);
      expect(panel.textContent).toContain(unit.source.evidence.path);
    }
    if(dto.selection.palaceId==='thien_di'){
      expect(within(panel).getByRole('region',{name:'Thuận lợi'})).toBeVisible();
      expect(within(panel).getByRole('region',{name:'Bất lợi'})).toBeVisible();
    }
    if(dto.selection.palaceId==='phu_the')expect(within(panel).getByRole('region',{name:'Luận điểm tranh chấp'})).toBeVisible();

  }
  expect(new Set(seen.map(r=>r.selection.palaceId)).size).toBe(12);
  expect(seen.reduce((n,r)=>n+r.dossier.unitIds.length,0)).toBe(119);
  const huynh=seen.find(r=>r.selection.palaceId==='huynh_de');expect(huynh.dossier.unitIds).toEqual([]);expect(huynh.dossier.vcd.borrowing).toBe('UNRESOLVED_D5');
  await userEvent.click(buttons[0]);
  await waitFor(()=>expect(screen.queryAllByRole('button',{name:/Xem sao/}).length).toBeGreaterThan(0),{timeout:7000});
  await userEvent.click(screen.getAllByRole('button',{name:/Xem sao/})[0]);
  await waitFor(()=>expect(seen.at(-1).selection.starId).toBeTruthy(),{timeout:7000});
},90000);
