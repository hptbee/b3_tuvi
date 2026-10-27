// Observation only. Run --capture only after the authored source controls are committed.
import {writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {execFileSync} from 'node:child_process';
import {ROOT,HERE,file,sha,json} from './common.mjs';
const mapPath='backend/src/data/NAP_AM_MAP.json';
export function capture(){
 const commit=execFileSync('git',['rev-parse','HEAD'],{cwd:ROOT,encoding:'utf8'}).trim();
 const map=JSON.parse(file(mapPath));
 const entries=Array.from({length:60},(_,i)=>({cycle:i,stem:i%10,branch:i%12,name:map[`${i%10}-${i%12+1}`]}));
 if(entries.some(e=>typeof e.name!=='string'))throw Error('MISSING_OBSERVED_NAME');
 return {evidenceClass:'ENGINE_DATA_OBSERVATION',captureCommit:commit,path:mapPath,sha256:sha(file(mapPath)),entries};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href){if(!process.argv.includes('--capture'))throw Error('CAPTURE_FLAG_REQUIRED');writeFileSync(resolve(HERE,'engine-nap-am-observed.json'),json(capture()));}
