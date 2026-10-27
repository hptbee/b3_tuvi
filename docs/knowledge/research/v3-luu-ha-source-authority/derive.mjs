import {readFileSync,writeFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {contexts} from '../v3-f01-final-placement-and-boundary-audit/context.mjs';
export const HERE=fileURLToPath(new URL('.',import.meta.url));
export const read=n=>JSON.parse(readFileSync(HERE+n,'utf8'));
export function expected(stem,table=read('contract.json').sourceTable){
 if(!Number.isInteger(stem)||stem<0||stem>9)return {status:'INPUT_NOT_EVALUABLE',branch:null};
 if(!Array.isArray(table)||table.length!==10||table.some(x=>!Number.isInteger(x)||x<0||x>11))throw Error('SOURCE_TABLE_INVALID');
 return {status:'SOURCE_DEFINED',branch:table[stem]};
}
export function fixtures(){const ids=['KV-OPPOSITE','K-YI','K-BING','K-DING','K-WU','K-JI','CANH-PROFILE','KV-GONG-CONTRAST','NHAM-THAN','REF001'];return ids.map(id=>{const f=contexts().find(x=>x.id===id);return {...f,expectation:expected(f.stem),evidenceClass:'SOURCE_DERIVED_EXPECTATION',placementSource:'T1:PDF16:8.31',calendarEvidenceReuse:'N contexts / b3Utc7References / DE441 published event inputs',limitation:'Independent of B3 natal engine; not an independent historical authentication or full natal-placement audit'};});}
export function compare(f,o){
 if(!o||o.fixtureId!==f.id||o.solar!==f.solar||o.civilHour!==f.civilHour||o.sex!==f.sex||o.stem!==f.stem||JSON.stringify(o.lunar)!==JSON.stringify(f.lunar)||o.profile!=='vn-tam-hop-default'||!Number.isInteger(o.branch)||o.branch<0||o.branch>11)return {id:f.id,status:'INPUT_NOT_EVALUABLE'};
 return {id:f.id,stem:f.stem,expected:f.expectation.branch,observed:o.branch,status:f.expectation.branch===o.branch?'MATCH':'SOURCE_PROFILE_DISCREPANCY'};
}
if(process.argv.includes('--build'))writeFileSync(HERE+'fixtures.json',JSON.stringify(fixtures(),null,2)+'\n');
