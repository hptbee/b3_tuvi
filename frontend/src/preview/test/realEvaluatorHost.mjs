/* global process */
// Test-only host: real backend HTTP service; no saved chart or research response fixture.
import { fileURLToPath } from 'node:url';
import { startLocalPreview } from '../../../../backend/src/knowledge/semantics/interpretationV3/preview/transport.js';
import { castLocalChart } from '../../../../backend/src/knowledge/semantics/interpretationV3/preview/evaluate.js';
const root=fileURLToPath(new URL('../../../../',import.meta.url));
const service=await startLocalPreview(root);
const input={day:10,month:3,year:1993,hour:12,gender:1};
const alternateInput={...input,hour:2};
const boundaryInput={day:1,month:1,year:1960,hour:12,gender:1};
process.send({url:service.url,token:service.token,chart:castLocalChart(input),input,alternate:{input:alternateInput,chart:castLocalChart(alternateInput)},boundary:{input:boundaryInput,chart:castLocalChart(boundaryInput)}});
process.on('message',async()=>{await service.close();process.exit(0);});
process.on('disconnect',()=>{void service.close().finally(()=>process.exit(0));});
