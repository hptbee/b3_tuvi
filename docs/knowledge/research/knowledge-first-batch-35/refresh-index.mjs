// Research-only index extension; no empty-batch files or runtime status changes.
import fs from 'node:fs';import {pathToFileURL} from 'node:url';import {buildIndex as previousBuild} from '../knowledge-first-batch-31/refresh-index.mjs';
const root='docs/knowledge/research',file=`${root}/knowledge-first-batch-35/knowledge-records.json`;
export function buildIndex(loaded,previous){
 const oldFiles=JSON.parse(fs.readFileSync(`${root}/knowledge-first-batch-34/index-snapshot.json`,'utf8')).recordFiles;
 const index=previousBuild(loaded,previous,31);index.recordFiles=[...oldFiles,file];index.updatedAt='2026-10-18';index.refreshToolRef=`${root}/knowledge-first-batch-35/refresh-index.mjs`;
 const added=loaded.filter(x=>x.file===file),prior=new Set(loaded.filter(x=>x.file!==file&&x.record.subject.starId&&x.record.subject.palaceId).map(x=>`${x.record.subject.palaceId}:${x.record.subject.starId}`));index.metrics.newBatch35Records=added.length;index.metrics.newBatch35Cells=new Set(added.map(x=>`${x.record.subject.palaceId}:${x.record.subject.starId}`).filter(x=>!prior.has(x))).size;return index;
}
export function refresh(){const p=`${root}/KNOWLEDGE_RECORD_INDEX.json`,old=JSON.parse(fs.readFileSync(p,'utf8')),files=[...JSON.parse(fs.readFileSync(`${root}/knowledge-first-batch-34/index-snapshot.json`,'utf8')).recordFiles,file],loaded=files.flatMap(file=>JSON.parse(fs.readFileSync(file,'utf8')).records.map(record=>({file,record}))),index=buildIndex(loaded,old);for(const p of [`${root}/KNOWLEDGE_RECORD_INDEX.json`,`${root}/knowledge-first-batch-35/index-snapshot.json`])fs.writeFileSync(p,JSON.stringify(index,null,2)+'\n');return index.metrics;}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)console.log(JSON.stringify(refresh()));
