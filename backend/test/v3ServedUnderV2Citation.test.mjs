// servedUnder citations of the AUTHORITY_V2 decision records (cohort schema /2). A v2 citation is accepted only at the exact v2 path
// for its contract, with a sha pinned in adoptionPins.v2.json that equals the LF bytes on disk, a contract and keys in the hash-pinned
// genesis scope, and keys in the record's own scope. v1 citations stay valid exactly as before; one record never mixes lanes.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {derivePreparedPalaceCohort} from '../src/knowledge/v3Release/v3Inputs.js';

const ROOT=path.join(path.dirname(fileURLToPath(import.meta.url)),'..','..');
const sha=t=>createHash('sha256').update(t).digest('hex');
const disk=p=>{try{return fs.readFileSync(path.join(ROOT,p),'utf8').replaceAll('\r\n','\n');}catch{return null;}};
const COHORT='dien-trach-d2-cohort',FILE=`docs/engineering/release-preparation/${COHORT}/candidates.authored.json`;
const V1={D3:['docs/planning/adoption/M3-D3.ai-delegated.json','f6ed211f13a1fa787e1f0ba5141440a7e843bdcb622f85fa16633fb1e071f0e2'],
 P2:['docs/planning/adoption/P2-SETS.ai-delegated.json','9ff8acfc8cbc70735b631333bd35c37d9642f9c5fa3866b3a92cdf7da99d29eb']};
const V2={D3:['docs/planning/adoption/v2/M3-D3.ai-delegated.v2.json','8463dc50f55ab351e6e7b75edef3e4f4d03a25a509b2a673faaa1efd3b8a5afc'],
 P2:['docs/planning/adoption/v2/P2-SETS.ai-delegated.v2.json','557dbe290c9ce05522a3e74734a9f13e774afbba904be3db0a6f991c67db0e67']};
const ID={D3:'DECISION-RECORD:M3-D3',P2:'DECISION-RECORD:P2-SETS'};
const PINS_V2='backend/src/knowledge/semantics/domainContracts/adoptionPins.v2.json';

/** Reader over the real checkout with path overrides; the cohort is re-cited per contract as {D3:[path,sha],P2:[path,sha]}. */
function reader(cite,over={}){
 const c=JSON.parse(disk(FILE));
 for(const s of c.sources)for(const k of Object.keys(ID))if(s.id===ID[k]){s.path=cite[k][0];s.sha256=cite[k][1];}
 for(const x of c.candidates)x.servedUnder.adoptionRecordSha256s=[cite.D3[1],cite.P2[1]];
 const files={[FILE]:JSON.stringify(c,null,1)+'\n',...over};
 return p=>Object.hasOwn(files,p)?files[p]:disk(p);
}
const derive=read=>derivePreparedPalaceCohort(read,COHORT);
const rejects=(read,code='P2_COHORT_SERVED_UNDER')=>assert.throws(()=>derive(read),e=>e.message===code||e.message.startsWith(code));

test('the committed d2 cohort cites the v2 records and derives', ()=>{
 const c=JSON.parse(disk(FILE));
 assert.deepEqual(c.sources.filter(s=>s.id.startsWith('DECISION-RECORD:')).map(s=>[s.path,s.sha256]),[V2.D3,V2.P2]);
 for(const [p,h] of Object.values(V2))assert.equal(sha(disk(p).replaceAll('\r\n','\n')),h);
 assert.equal(derive(reader(V2)).records.length,2);
});
test('v1 citations remain valid (existing released records are unchanged)', ()=>{
 assert.equal(derive(reader(V1)).records.length,2);
});
test('mixing v1 and v2 citations in one record is rejected', ()=>{
 rejects(reader({D3:V1.D3,P2:V2.P2}),'P2_COHORT_SERVED_UNDER_MIXED_LANES');
 rejects(reader({D3:V2.D3,P2:V1.P2}),'P2_COHORT_SERVED_UNDER_MIXED_LANES');
});
test('a v2 path with a v1 sha, or a v1 path with a v2 sha, is rejected', ()=>{
 rejects(reader({D3:[V2.D3[0],V1.D3[1]],P2:V2.P2}),'P2_COHORT_SOURCE_PIN');
 rejects(reader({D3:[V1.D3[0],V2.D3[1]],P2:V1.P2}),'P2_COHORT_SOURCE_PIN');
});
test('a v2 citation at any path other than the contract\'s v2 path is rejected', ()=>{
 // The other contract's v2 record, and a look-alike path outside docs/planning/adoption/v2/.
 rejects(reader({D3:V2.P2,P2:V2.P2}),'P2_COHORT_SOURCE_SCOPE');
 const alias='docs/planning/adoption/M3-D3.ai-delegated.v2.json';
 rejects(reader({D3:[alias,V2.D3[1]],P2:V2.P2},{[alias]:disk(V2.D3[0])}),'P2_COHORT_SOURCE_SCOPE');
});
test('a v2 record whose sha is not pinned in adoptionPins.v2.json is rejected', ()=>{
 const pins=JSON.parse(disk(PINS_V2)).filter(h=>h!==V2.D3[1]);
 rejects(reader(V2,{[PINS_V2]:JSON.stringify(pins)}));
 rejects(reader(V2,{[PINS_V2]:null}));
});
test('edited v2 record bytes are rejected even when their new sha is pinned', ()=>{
 const rec=JSON.parse(disk(V2.D3[0]));rec.scope.decisionKeys=[];const text=JSON.stringify(rec,null,2)+'\n',h=sha(text);
 const pins=[...JSON.parse(disk(PINS_V2)),h];
 // Key not in the record's own scope.
 rejects(reader({D3:[V2.D3[0],h],P2:V2.P2},{[V2.D3[0]]:text,[PINS_V2]:JSON.stringify(pins)}));
});
test('a missing or edited genesis closes v2 citations', ()=>{
 const g='docs/planning/adoption/v2/AUTHORITY_V2.genesis.json';
 rejects(reader(V2,{[g]:null}));
 const edited=JSON.parse(disk(g));edited.contracts=edited.contracts.filter(c=>c.contractId!=='MDC-D3/1');
 rejects(reader(V2,{[g]:JSON.stringify(edited,null,2)+'\n'}));
});
test('v3Inputs v2 citation identity equals the AUTHORITY_V2 lane constants (v3Inputs imports no domain-contract code)', async ()=>{
 const v2=await import('../src/knowledge/semantics/domainContracts/authorityV2.js');
 const {CONTRACTS}=await import('../src/knowledge/semantics/domainContracts/contracts.js');
 const {V3_V2_CITATION,v3V2AdoptionPathFor,v3V2DelegatedPathFor}=await import('../src/knowledge/v3Release/v3Inputs.js');
 assert.deepEqual({...V3_V2_CITATION},{genesisPath:v2.V2_GENESIS_PATH,genesisSha256:v2.V2_GENESIS_SHA256,pinsPath:v2.V2_PINS_PATH});
 for(const c of CONTRACTS){assert.equal(v3V2AdoptionPathFor(c.id),v2.v2AdoptionPathFor(c.id));assert.equal(v3V2DelegatedPathFor(c.id),v2.v2DelegatedPathFor(c.id));}
});

test('genesis coverage is checked per decision key, not only per contract', async ()=>{
 const {v3GenesisCoversKeys}=await import('../src/knowledge/v3Release/v3Inputs.js');
 const scope={contractId:'MDC-D3/1',decisions:['L-10']};
 assert.equal(v3GenesisCoversKeys(scope,'MDC-D3/1',['MDC-D3/1#L-10']),true);
 assert.equal(v3GenesisCoversKeys(scope,'MDC-D3/1',['MDC-D3/1#L-10','MDC-D3/1#L-11']),false,'a key outside the genesis decisions is refused');
 assert.equal(v3GenesisCoversKeys(scope,'MDC-D3/1',['MDC-D1/1#L-10']),false,'a key of another contract is refused');
 assert.equal(v3GenesisCoversKeys({contractId:'MDC-D3/1',decisions:'L-10'},'MDC-D3/1',['MDC-D3/1#L-10']),false,'non-array decisions is refused, not thrown');
 assert.equal(v3GenesisCoversKeys(undefined,'MDC-D3/1',['MDC-D3/1#L-10']),false);
 assert.equal(v3GenesisCoversKeys({contractId:'MDC-D1/1',decisions:['L-10']},'MDC-D3/1',['MDC-D3/1#L-10']),false);
});
