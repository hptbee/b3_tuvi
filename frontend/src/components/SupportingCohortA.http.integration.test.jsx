/* global Buffer */
// Actual canonical HTTP -> strict supporting client -> existing React selected-star disclosure.
import {beforeAll,afterAll,it,expect} from 'vitest';
import http from 'node:http';
import {createRequire} from 'node:module';
import {render,screen} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import StarQuickView from './StarQuickView';
import {createStarKnowledgeClient} from '../tuvi/starKnowledge';
const loadApp=createRequire(import.meta.url)('../../../backend/test/fixtures/loadApp.cjs');
let server,url;
beforeAll(async()=>{const {createApp}=await loadApp();server=createApp().listen(0,'127.0.0.1');await new Promise((resolve,reject)=>{server.once('listening',resolve);server.once('error',reject);});url=`http://127.0.0.1:${server.address().port}`;});
afterAll(async()=>{if(server)await new Promise(resolve=>server.close(resolve));});
it.each([['thien_tai','Thiên Tài'],['giai_than','Giải Thần'],['quoc_an','Quốc Ấn'],['thien_tru','Thiên Trù'],['thien_tho','Thiên Thọ']])('keeps canonical %s withheld through real HTTP and React',async(starId,name)=>{
 const responses=[];
 const client=createStarKnowledgeClient({fetcher:(endpoint,options)=>new Promise((resolve,reject)=>{const request=http.request(endpoint,{method:options.method,headers:options.headers,signal:options.signal},response=>{const chunks=[];response.on('data',part=>chunks.push(part));response.on('end',()=>{const text=Buffer.concat(chunks).toString();responses.push(JSON.parse(text));resolve(new Response(text,{status:response.statusCode,headers:response.headers}));});});request.on('error',reject);request.end();}),endpointForSupportingStar:id=>`${url}/api/supporting-stars/${id}`});
 const star={key:'1:'+starId,starId,name,list:'minor',category:'phu_tinh'};
 const view=render(<StarQuickView star={star} palace={{id:1,cungName:'MỆNH',branchName:'Tý'}} client={client}/>);
 await userEvent.click(screen.getByRole('button',{name:/Kiến thức chung về sao/}));
 expect(await screen.findByText('Nội dung ý nghĩa sao này đang được hoàn thiện.')).toBeVisible();
 expect(responses).toHaveLength(1);expect(responses[0].publication.state).toBe('withheld');
 expect(Object.keys(responses[0]).sort()).toEqual(['displayName','publication','schema','scope','starId']);
 expect(view.container.textContent).not.toMatch(/giảm bớt cái hay|giàu có lớn|Tân Biên|reviewer|contentDigest|sourceRevision/);
 view.unmount();
});
