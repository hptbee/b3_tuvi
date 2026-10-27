import {it,expect,vi} from 'vitest';
import {normalizeV3PublicInterpretations} from './v3PublicInterpretations.js';
import {loadV3PublicInterpretations} from './v3PublicClient.js';
import {birth,selection,item,payload} from '../test/v3PublicFixtures.js';
it('accepts only complete selected-star public presentation and empty release states, preserving adverse/source disclosures',()=>{
 const d=normalizeV3PublicInterpretations(payload(),selection);expect(d.status).toBe('available');expect(d.interpretations[0].polarity).toBe('unfavourable');expect(Object.isFrozen(d.interpretations[0])).toBe(true);
 for(const availability of ['none_released','no_applicable','not_evaluable'])expect(normalizeV3PublicInterpretations(payload(availability,[]),selection).status).toBe('available');
});
it('rejects incomplete conditions/cautions, private fields, malformed states/identities, oversized data and getters without fallback',()=>{
 const attacks=[d=>delete d.interpretations[0].conditionVi,d=>delete d.interpretations[0].exclusionVi,d=>delete d.interpretations[0].cautionVi,d=>delete d.interpretations[0].attributionVi,
 d=>d.interpretations[0].rights='CLEARED',d=>d.interpretations[0].unitId='P2:private',d=>d.interpretations[0].peerText='unreleased',d=>d.interpretations[0].paragraphs=['docs/secret'],
 d=>d.interpretations[0].applicability='CONTESTED',d=>d.interpretations[0].cohostStarIds=['fake'],d=>d.selection.palaceId='menh',d=>d.interpretations[0].starId='tu_vi',d=>d.interpretations[0].paragraphs=[],
 d=>d.interpretations[0].paragraphs=['<script>'],d=>d.interpretations[0].paragraphs=['x'.repeat(4097)],d=>d.interpretations.push(item()),d=>d.availability='WITHHELD',d=>d.availability='none_released'];
 for(const attack of attacks){const d=payload();attack(d);expect(normalizeV3PublicInterpretations(d,selection)).toEqual({status:'invalid_response'});}
 const privateTexts=["backend/src/private.js", "scripts/release/private.json", "frontend/src/private.js", "src/private.json", ".b3/review.json", "../private/review.json", "/workspace/review.json", "/etc/private.json", "/private", "C:\\private\\review.json", "C:/private/review.json", "\\\\server\\private\\review.json", "\\private\\review.json", "file:///workspace/review.json", "P3-I-011", "LuậnP3-I-011", "P3-F-PRIVATE", "P5-C-HOUR-PARITY", "P5-G-PRIVATE", "P1:private", "P7:private", "REL-R-03", "CSI-v1-private", "v3u-private"];
 const publicTextFields=['paragraphs','conditionVi','exclusionVi','cautionVi','sourceExplanationVi','relationNoticeVi','attributionVi','sourceDisclosureVi'];
 for(const privateText of privateTexts)for(const field of publicTextFields){
  const d=payload(),text=`Tham khảo ${privateText} trong hồ sơ.`;d.interpretations[0][field]=field==='paragraphs'?[text]:text;
  expect(normalizeV3PublicInterpretations(d,selection),`${field}: ${privateText}`).toEqual({status:'invalid_response'});
 }
 const prose=payload();for(const field of publicTextFields)prose.interpretations[0][field]=field==='paragraphs'?['Theo sách cổ, cát/hung và “phúc mỏng” giữ nguyên sắc thái.']:'Theo sách cổ, cát/hung và “phúc mỏng” giữ nguyên sắc thái.';
 expect(normalizeV3PublicInterpretations(prose,selection).status).toBe('available');
 let read=false;const bad=payload();Object.defineProperty(bad.interpretations[0],'conditionVi',{enumerable:true,get(){read=true;return 'leak';}});expect(normalizeV3PublicInterpretations(bad,selection).status).toBe('invalid_response');expect(read).toBe(false);
});
it('client sends selected birth inputs as POST only with no-store/omit and enforces response size',async()=>{
 const fetcher=vi.fn(async()=>new Response(JSON.stringify(payload())));expect((await loadV3PublicInterpretations(birth,selection,{fetcher})).status).toBe('available');
 const [url,options]=fetcher.mock.calls[0];expect(url).toMatch(/\/api\/released-interpretations\/v3$/);expect(options).toMatchObject({method:'POST',cache:'no-store',credentials:'omit',redirect:'error'});expect(JSON.parse(options.body)).toEqual({input:birth,selection});
 const over=vi.fn(async()=>new Response('x'.repeat(65537)));expect((await loadV3PublicInterpretations(birth,selection,{fetcher:over})).status).toBe('unavailable');
});
it('abort and eight-second deadline terminate public reads, with no raw response fallback',async()=>{
 const controller=new AbortController(),fetcher=vi.fn(()=>new Promise(()=>{}));const request=loadV3PublicInterpretations(birth,selection,{fetcher,signal:controller.signal});controller.abort();expect((await request).status).toBe('unavailable');
 vi.useFakeTimers();try{const timed=loadV3PublicInterpretations(birth,selection,{fetcher});await vi.advanceTimersByTimeAsync(8001);expect((await timed).status).toBe('unavailable');}finally{vi.useRealTimers();}
});
