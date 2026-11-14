// Actual server ENGINE_CAST identity through published preparation; no synthetic publication.
import test from 'node:test';
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
import {normalizedChartCastOf} from '../src/routes/contextualRoutes.js';
import {createPublishedP2Executor} from '../src/knowledge/v3Release/v3Execution.js';
const root=fileURLToPath(new URL('../../',import.meta.url));
test('published executor consumes actual producer identity without inventing it for external charts',()=>{
 const cast=normalizedChartCastOf({year:1993,month:3,day:10,hour:12,gender:1});
 assert.ok(cast?.chart?.ok);
 const execute=createPublishedP2Executor(root);
 const unitId='P2:vu_khuc:thien_di:2';
 const actual=execute(cast.chart,unitId,'COMPUTED',{calculationIdentity:cast.calculationIdentity});
 assert.equal(actual.result,'APPLIES');
 assert.equal(actual.chartRef.luuHaTable,'t1-tan-bien-8-31');
 for(const identity of [undefined,{}, {luuHaTable:'unknown'},Object.create({luuHaTable:'t1-tan-bien-8-31'})]){
  const row=execute(cast.chart,unitId,'COMPUTED',{calculationIdentity:identity});
  assert.equal(row.result,actual.result,'unrelated units remain compatible');
  assert.equal(Object.hasOwn(row.chartRef,'luuHaTable'),false);
 }
 const legacy=execute(cast.chart,unitId,'COMPUTED',{calculationIdentity:{luuHaTable:'b3-legacy-initial'}});
 assert.equal(legacy.chartRef.luuHaTable,'b3-legacy-initial');
 assert.equal(legacy.result,actual.result);
 assert.equal(Object.hasOwn(cast.chart,'calculationIdentity'),false);
});
