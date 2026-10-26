/* global Buffer */
// Actual Ref001 engine + evaluator + authenticated HTTP response rendered by the existing selected-star inspector.
import { beforeAll, afterAll, afterEach, it, expect, vi } from 'vitest';
import { fork } from 'node:child_process';
import http from 'node:http';
import { webcrypto } from 'node:crypto';
import { fileURLToPath, URL as NodeURL } from 'node:url';
import { render, screen, waitFor, cleanup } from '@testing-library/react';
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
it('shows source-grounded results for all five requested Ref001 selected-star cases',async()=>{
  vi.stubEnv('MODE','internal-preview');vi.stubGlobal('crypto',webcrypto);
  let providerError;
  const provider=async({selection,committed,signal})=>{
    let request;
    try { request=await createPreviewRequest({selection,committed}); } catch(error) {providerError=error;throw error;}
    return new Promise((resolve,reject)=>{
      const req=http.request(host.url,{method:'POST',headers:{authorization:`Bearer ${host.token}`,'content-type':'application/json'},signal},res=>{
        const parts=[];res.on('data',part=>parts.push(part));res.on('end',()=>{try{if(res.statusCode!==200)throw Error(`Evaluation failed HTTP ${res.statusCode}`);resolve(JSON.parse(Buffer.concat(parts).toString()));}catch(e){reject(e);}});
      });req.on('error',reject);req.end(JSON.stringify(request));
    }).catch(error=>{providerError=error;throw error;});
  };
  const view=render(<TuViChart {...host.chart} userInfo={host.input} internalPreviewContext={{chartData:host.chart,userInfo:host.input,provider}}/>);
  for(const [id,text] of [ ['thien_phu','CSI-v1-thien_phu-menh-12'], ['tu_vi','CSI-v1-tu_vi-phu_the-05'],
    ['vu_khuc','P2:vu_khuc:thien_di:2'], ['thien_dong','CSI-v2-thien_dong-no_boc-04'], ['liem_trinh','P2:liem_trinh:phuc_duc:2'] ]) {
    await userEvent.click(view.container.querySelector(`[data-star-key*=":${id}:"]`));
    await waitFor(()=>{if(providerError)throw providerError;expect(screen.getByRole('heading',{name:new RegExp(text),hidden:true})).toBeInTheDocument();},{timeout:7000});
    const technical=screen.queryByText('Giải thích kỹ thuật: không áp dụng / bị loại trừ');
    if(technical && !technical.parentElement.open) await userEvent.click(technical);
    expect(screen.getByRole('heading',{name:new RegExp(text)})).toBeVisible();
    expect(screen.queryByText('Đánh giá diễn giải thất bại.')).not.toBeInTheDocument();
  }
},45000);
