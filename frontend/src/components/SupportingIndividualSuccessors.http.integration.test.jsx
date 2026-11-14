/* global Buffer */
// Actual canonical HTTP -> strict supporting client -> existing React selected-star disclosure.
import {beforeAll,afterAll,it,expect} from 'vitest';
import http from 'node:http';
import {readFileSync} from 'node:fs';
import {fileURLToPath,URL as NodeURL} from 'node:url';
import {startSupportingHost} from '../test/supportingHost';
import {render,screen} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import StarQuickView from './StarQuickView';
import {createStarKnowledgeClient} from '../tuvi/starKnowledge';
const ARTIFACT=JSON.parse(readFileSync(fileURLToPath(new NodeURL('../../../backend/src/knowledge/stars/supporting-star-release.v1.json',import.meta.url)),'utf8'));
let host,url;
// Cold start of the real backend loads the committed V3 release (~11 s on feature/chinhtinh); same deadline as B19D19Preparation.
beforeAll(async()=>{host=startSupportingHost();url=(await host.ready).url;},35000);
afterAll(async()=>{await host?.close();});
it.each([['dau_quan','Đẩu Quân'],['pha_toai','Phá Toái']])('serves canonical %s exactly as the committed artifact through real HTTP and React',async(starId,name)=>{
 const responses=[];
 const client=createStarKnowledgeClient({fetcher:(endpoint,options)=>new Promise((resolve,reject)=>{const request=http.request(endpoint,{method:options.method,headers:options.headers,signal:options.signal},response=>{const chunks=[];response.on('data',part=>chunks.push(part));response.on('end',()=>{const text=Buffer.concat(chunks).toString();responses.push(JSON.parse(text));resolve(new Response(text,{status:response.statusCode,headers:response.headers}));});});request.on('error',reject);request.end();}),endpointForSupportingStar:id=>`${url}/api/supporting-stars/${id}`});
 const star={key:'1:'+starId,starId,name,list:'minor',category:'phu_tinh'};
 const view=render(<StarQuickView star={star} palace={{id:1,cungName:'MỆNH',branchName:'Tý'}} client={client}/>);
 await userEvent.click(screen.getByRole('button',{name:/Kiến thức chung về sao/}));
 // Publication follows the committed artifact only (released solely through recorded approvals of the current digest).
 const record=ARTIFACT.stars.find(row=>row.starId===starId);expect(record).toBeDefined();
 if(record.publication==='withheld'){
  expect(await screen.findByText('Nội dung ý nghĩa sao này đang được hoàn thiện.')).toBeVisible();
  expect(responses).toHaveLength(1);expect(responses[0].publication.state).toBe('withheld');
  expect(Object.keys(responses[0]).sort()).toEqual(['displayName','publication','schema','scope','starId']);
  expect(view.container.textContent).not.toMatch(/truất giáng|sinh nở|Lưu Hà|Tân Biên|reviewer|contentDigest|sourceRevision/);
 }else{
  expect(record.publication).toBe('released');
  expect(await screen.findByText(record.publicContent.sections[0].paragraphs[0])).toBeVisible();
  expect(responses).toHaveLength(1);
  expect(responses[0]).toEqual({schema:'b3.public-supporting-star-knowledge/1',starId,displayName:name,scope:'general',publication:{state:'released',audience:'public'},contentVersion:ARTIFACT.contentVersion,provenance:record.provenance,content:record.publicContent});
  expect(screen.queryByText('Nội dung ý nghĩa sao này đang được hoàn thiện.')).toBeNull();
  expect(view.container.textContent).not.toMatch(/reviewer|contentDigest|sourceRevision|\p{Script=Han}/u);expect(view.container.textContent).not.toContain(record.contentDigest);
 }
 view.unmount();
});
// OD-SUP-TQ-01: Tướng Quân is served from its separate Toàn Thư record; the Tân Biên §3.67 record stays withheld.
it('serves Tướng Quân from its Toàn Thư record only, with both readings and the Tân Biên disclosure',async()=>{
 const responses=[];
 const client=createStarKnowledgeClient({fetcher:(endpoint,options)=>new Promise((resolve,reject)=>{const request=http.request(endpoint,{method:options.method,headers:options.headers,signal:options.signal},response=>{const chunks=[];response.on('data',part=>chunks.push(part));response.on('end',()=>{const text=Buffer.concat(chunks).toString();responses.push(JSON.parse(text));resolve(new Response(text,{status:response.statusCode,headers:response.headers}));});});request.on('error',reject);request.end();}),endpointForSupportingStar:id=>`${url}/api/supporting-stars/${id}`});
 const star={key:'1:tuong_quan',starId:'tuong_quan',name:'Tướng Quân',list:'minor',category:'phu_tinh'};
 const view=render(<StarQuickView star={star} palace={{id:1,cungName:'MỆNH',branchName:'Tý'}} client={client}/>);
 await userEvent.click(screen.getByRole('button',{name:/Kiến thức chung về sao/}));
 expect(await screen.findByText(/danh sách ngũ hành các sao của Tử Vi Đẩu Số Toàn Thư/)).toBeVisible();
 expect(responses).toHaveLength(1);expect(responses[0].publication.state).toBe('released');
 const text=view.container.textContent;
 expect(text).toMatch(/thiếu hợp/);expect(text).toMatch(/thiếu hòa/);expect(text).toMatch(/không chọn bên nào/);
 expect(text).toMatch(/mục riêng của Tân Biên về Tướng Quân/);
 // None of the withheld Tân Biên readings is served as a reading.
 expect(text).not.toMatch(/truất giáng|ghen tuông|lấn át chồng|hiên ngang|reviewer|contentDigest|sourceRevision|\p{Script=Han}/u);
 view.unmount();
});
// OD-SUP-KV-01: Thiên Khôi and Thiên Việt are each served the same joint Khôi Việt text; no palace line, no own meaning.
it.each([['thien_khoi','Thiên Khôi'],['thien_viet','Thiên Việt']])('serves %s the joint Khôi Việt text through real HTTP and React',async(starId,name)=>{
 const responses=[];
 const client=createStarKnowledgeClient({fetcher:(endpoint,options)=>new Promise((resolve,reject)=>{const request=http.request(endpoint,{method:options.method,headers:options.headers,signal:options.signal},response=>{const chunks=[];response.on('data',part=>chunks.push(part));response.on('end',()=>{const text=Buffer.concat(chunks).toString();responses.push(JSON.parse(text));resolve(new Response(text,{status:response.statusCode,headers:response.headers}));});});request.on('error',reject);request.end();}),endpointForSupportingStar:id=>`${url}/api/supporting-stars/${id}`});
 const star={key:'1:'+starId,starId,name,list:'minor',category:'phu_tinh'};
 const view=render(<StarQuickView star={star} palace={{id:1,cungName:'MỆNH',branchName:'Tý'}} client={client}/>);
 await userEvent.click(screen.getByRole('button',{name:/Kiến thức chung về sao/}));
 expect(await screen.findByText(/luận Thiên Khôi và Thiên Việt chung như một cặp/)).toBeVisible();
 expect(responses).toHaveLength(1);expect(responses[0].publication.state).toBe('released');
 const text=view.container.textContent;
 expect(text).toMatch(/Sách không có câu nào cho Thiên Việt một nghĩa riêng/);
 expect(text).toMatch(/không tránh khỏi chuyện tư tình, dâm dật/);
 expect(text).toMatch(/chưa được trình bày như một lời luận/);
 expect(text).not.toMatch(/reviewer|contentDigest|sourceRevision|\p{Script=Han}/u);
 view.unmount();
});
