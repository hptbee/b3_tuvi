import {describe,it,expect} from 'vitest';
import {validPreviewChartRef} from './v3PreviewData.js';
const old=()=>({engineVersion:'b3-normalized-natal-v1',schoolId:'vn-tam-hop-default',calendarConvention:'b3-vietnamese-utc7/v1',brightnessProfile:null,tuHoaTable:'RUNTIME_ENGINE',chuMenhBy:'yearChi',hourBranch:7});
describe('internal preview calculation identity',()=>{
 it('accepts old unidentified references and both explicit producer table identities',()=>{
  expect(validPreviewChartRef(old())).toBe(true);
  for(const table of ['t1-tan-bien-8-31','b3-legacy-initial'])expect(validPreviewChartRef({...old(),luuHaTable:table})).toBe(true);
 });
 it('rejects unsupported or extra metadata without making the optional field a client selector',()=>{
  for(const table of [null,undefined,1,'','unknown','__proto__'])expect(validPreviewChartRef({...old(),luuHaTable:table})).toBe(false);
  expect(validPreviewChartRef({...old(),luuHaTable:'t1-tan-bien-8-31',clientTable:'t1-tan-bien-8-31'})).toBe(false);
  const missing={...old(),luuHaTable:'t1-tan-bien-8-31'};delete missing.schoolId;expect(validPreviewChartRef(missing)).toBe(false);
 });
});
