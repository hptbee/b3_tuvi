import {readFileSync,writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {HERE,local,json} from './common.mjs';
// An explicit full-name comparison. No element-only matching or guessed spelling repair.
const fold=s=>s.normalize('NFC').toLocaleLowerCase('vi');
export function compareNames(source,observation){
 if(observation.evidenceClass!=='ENGINE_DATA_OBSERVATION')throw Error('OBSERVATION_CLASS');
 if(observation.captureCommit!=='23fa836f50cee42820526c1bd011b536753ed4bd')throw Error('INCOMPATIBLE_CHART_REVISION');
 if(observation.entries.length!==60||new Set(observation.entries.map(e=>e.cycle)).size!==60)throw Error('OBSERVATION_IDENTITIES');
 const rows=source.napAmRows.map(r=>{const o=observation.entries.find(e=>e.cycle===r.cycleIndex);if(!o||o.stem!==r.cycleIndex%10||o.branch!==r.cycleIndex%12||typeof o.name!=='string')throw Error('INCOMPATIBLE_CHART_REVISION_OR_IDENTITY');const exact=fold(r.fullName)===fold(o.name);return {cycleIndex:r.cycleIndex,can:r.can,chi:r.chi,rawPair:r.rawPair,sourceName:r.fullName,observedName:o.name,identityStatus:r.status,comparison:r.status==='SOURCE_AMBIGUOUS'?'SOURCE_AMBIGUOUS':exact?'EXACT_CASEFOLD_MATCH':'SOURCE_VARIANT_UNRESOLVED'};});
 const counts=rows.reduce((a,r)=>(a[r.comparison]=(a[r.comparison]||0)+1,a),{});
 return {schema:'b3.sprint-q.napam-comparison/1',evidenceClass:'SOURCE_VS_ENGINE_DATA',source:'q3-sources.json',observation:'engine-nap-am-observed.json',observedRevision:observation.captureCommit,normalization:'NFC_AND_VI_CASEFOLD_ONLY_NO_ACCEPTED_VARIANT_CROSSWALK',sourceRows:60,counts,rows};
}
export function build(check=false){const text=json(compareNames(local('q3-sources.json'),local('engine-nap-am-observed.json'))),p=resolve(HERE,'nap-am-comparison.json');if(check){if(readFileSync(p,'utf8')!==text)throw Error('STALE_OUTPUT:nap-am-comparison.json');}else writeFileSync(p,text);return JSON.parse(text).counts;}
if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href)console.log(json(build(process.argv.includes('--check'))));
