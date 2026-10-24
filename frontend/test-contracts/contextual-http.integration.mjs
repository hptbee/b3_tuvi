import { execFileSync } from 'node:child_process';
import process from 'node:process';
import { resolve, sep } from 'node:path';
import { pathToFileURL } from 'node:url';
import { it } from 'node:test';
import assert from 'node:assert/strict';

it('normalizes real mounted synthetic released responses without altering public content', () => {
  const root = pathToFileURL(resolve(process.cwd(), '..') + sep);
  const module = file => JSON.stringify(new URL(file, root).href);
  const script = `
    import assert from 'node:assert/strict';
    import {createApp} from ${module('backend/src/app.js')};
    import {createContextualReleaseRuntime} from ${module('backend/src/knowledge/contextualRelease/contextualReleaseRuntime.js')};
    import {CONTEXTUAL_CANDIDATE_IDS} from ${module('backend/src/knowledge/contextualRelease/contextualReleasePolicy.js')};
    import {CONTEXTUAL_LIBRARY,deriveContextualRelease,readContextualInputs} from ${module('backend/scripts/buildContextualRelease.mjs')};
    import {aiFixtureTexts} from ${module('backend/test/fixtures/aiReleaseFixtures.mjs')};
    import {normalizeContextualInterpretations} from ${module('frontend/src/tuvi/contextualInterpretations.js')};
    const logs=[]; console.log=(...items)=>logs.push(items.join(' '));
    const committed=readContextualInputs();
    const texts={...committed,...aiFixtureTexts(CONTEXTUAL_LIBRARY,committed.packet,{approve:CONTEXTUAL_CANDIDATE_IDS})};
    const runtime=createContextualReleaseRuntime(deriveContextualRelease(texts,{now:Date.parse('2026-10-01T00:00:00Z')}).artifact);
    const server=await new Promise(resolve=>{const s=createApp({contextualRelease:runtime,publicRateLimit:{limit:1000,windowMs:60000}}).listen(0,'127.0.0.1',()=>resolve(s));});
    let served=0;
    try {
      for(const birth of [{day:14,month:2,year:1975,hour:9,gender:1},{day:3,month:11,year:1988,hour:22,gender:-1},{day:21,month:7,year:1962,hour:0,gender:1},{day:8,month:5,year:1994,hour:15,gender:-1}]) {
        const response=await fetch('http://127.0.0.1:'+server.address().port+'/api/contextual-interpretations',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...birth,name:'SYNTHETIC_BIRTH_SENTINEL'})});
        assert.equal(response.status,200);
        const raw=await response.json();const normalized=normalizeContextualInterpretations(raw);
        assert.equal(normalized.status,'available');
        assert.equal(normalized.interpretations.length,raw.interpretations.length);
        normalized.interpretations.forEach(({starName,...item},i)=>{assert.ok(starName);assert.deepEqual(item,raw.interpretations[i]);});
        served+=raw.interpretations.length;
      }
      assert.ok(served>0); assert.ok(!logs.join(' ').includes('SYNTHETIC_BIRTH_SENTINEL')); process.stdout.write('compatible');
    } finally {await new Promise(resolve=>server.close(resolve));}
  `;
  assert.equal(execFileSync(process.execPath, ['--input-type=module', '-e', script], { cwd: resolve(process.cwd(), '..'), encoding: 'utf8', timeout: 30000 }), 'compatible');
});
