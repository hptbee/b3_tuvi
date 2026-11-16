// Author-side check: does each listed RELEASED V3 record cite the Hỏa Tinh / Linh Tinh lines of its J2 section
// for the served sentence that says those stars' own sentences fall under the six-malefic case?
// Reads the committed artifact, the derived V3 packet (definition lineage and sentence maps) and the J2 text.
// Writes ONLY AUTHOR_VERIFICATION.json in this folder. It records no QA finding, review or approval.
//   node docs/engineering/release-preparation/hoa-linh-correction/verify-hoa-linh-citations.mjs --write | --check
import fs from 'node:fs';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {fileURLToPath,pathToFileURL} from 'node:url';
const ROOT=fileURLToPath(new URL('../../../../',import.meta.url));
const HERE=fileURLToPath(new URL('./',import.meta.url));
const imp=p=>import(pathToFileURL(path.join(ROOT,p)).href);
const {readV3Inputs,V3_LIBRARY}=await imp('backend/scripts/buildV3Release.mjs');
const {tokenOf}=await imp('backend/src/knowledge/v3Release/v3Content.js');

const lf=p=>fs.readFileSync(path.join(ROOT,p),'utf8').replaceAll('\r\n','\n');
const sha=t=>createHash('sha256').update(t,'utf8').digest('hex');
const fail=m=>{throw Error(m);};
const J2='docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt';
const ARTIFACT='backend/src/knowledge/v3Release/v3-release.v1.json';
const j2=lf(J2).split('\n');
// Section heads and the Hỏa Tinh / Linh Tinh entry of each section, asserted against the committed bytes.
const SECTIONS={
 tu_tuc:{head:600,headStart:'子女宮',hoa:629,linh:630,claim:'Hỏa Tinh và Linh Tinh trong cùng phần Tử Tức đều nằm trong'},
 no_boc:{head:712,headStart:'奴仆宮',hoa:734,linh:735,claim:'Hỏa Tinh và Linh Tinh trong cùng phần Nô Bộc đều nằm trong'}};
for(const [k,s] of Object.entries(SECTIONS)){
 if(!j2[s.head-1].startsWith(s.headStart))fail(`${k}: J2:${s.head} is not ${s.headStart}`);
 if(!j2[s.hoa-1].startsWith('火星'))fail(`${k}: J2:${s.hoa} is not 火星`);
 if(!j2[s.linh-1].startsWith('鈴星'))fail(`${k}: J2:${s.linh} is not 鈴星`);}
export const LISTED=['P2:thien_tuong:tu_tuc:1','P2:that_sat:tu_tuc:1','P2:that_sat:tu_tuc:2',
 'P2:vu_khuc:no_boc:1','P2:vu_khuc:no_boc:2','P2:vu_khuc:no_boc:3','P2:vu_khuc:no_boc:4','P2:vu_khuc:no_boc:5',
 'P2:thien_dong:no_boc:1','P2:thien_dong:no_boc:3'];
// Every other record in the artifact whose served text makes the same claim is scanned too.
const inputs=readV3Inputs(V3_LIBRARY,ROOT);
if(inputs.revisionProblem)fail(inputs.revisionProblem);
const records=JSON.parse(inputs.packet).records;
const served=new Map(JSON.parse(lf(ARTIFACT)).candidates.map(c=>[c.candidateId,c]));
const SERVED_FIELDS=['paragraphs','conditionVi','exclusionVi','cautionVi','sourceExplanationVi','relationNoticeVi','attributionVi','sourceDisclosureVi'];
const fieldOf=(pc,claim)=>SERVED_FIELDS.find(f=>[pc[f]].flat().some(t=>(t??'').normalize('NFC').includes(claim.normalize('NFC'))));
const editorialFieldOf=f=>f==='sourceExplanationVi'?'detailVi':f;
const rows=[];
for(const r of records){
 const palace=r.publicContent.palace,s=SECTIONS[palace];if(!s)continue;
 const unitId=r.definition.unitId,c=served.get(r.starId);
 const field=fieldOf(c?.publicContent??r.publicContent,s.claim);
 if(!field&&!LISTED.includes(unitId))continue;
 const refs=r.definition.lineage.sourceRefs;
 const refFor=n=>refs.find(x=>x.path===J2&&x.startLine===n&&x.endLine===n);
 const bound=n=>{const x=refFor(n);return x?{id:x.id,originalMatches:x.original===j2[n-1],sha256Matches:x.sha256===sha(j2[n-1])}:null;};
 const map=field?r.editorialDefinition.sentenceMap.find(m=>m.field===editorialFieldOf(field)):null;
 const hoa=bound(s.hoa),linh=bound(s.linh);
 const exclusionText=JSON.stringify(r.definition.exclusion);
 rows.push({unitId,starId:r.starId,listed:LISTED.includes(unitId),publication:c?.publication??'absent',contentDigest:c?.contentDigest??r.contentDigest,
  candidateVersion:r.editorialDefinition.candidateVersion,claimField:field??null,
  hoaLine:`J2:${s.hoa}`,linhLine:`J2:${s.linh}`,hoaBound:hoa,linhBound:linh,
  claimSentenceMapCites:map?{hoa:!!hoa&&map.sourceIds.includes(hoa.id),linh:!!linh&&map.sourceIds.includes(linh.id)}:null,
  exclusionPredicateHasHoaLinh:exclusionText.includes('"hoa_tinh"')&&exclusionText.includes('"linh_tinh"'),
  j2LineRefsInLineage:refs.filter(x=>x.path===J2).map(x=>x.id)});
}
for(const u of LISTED)if(!rows.some(x=>x.unitId===u))fail(`${u} missing from the packet`);
const out={schema:'b3.hoa-linh-citation-check/1',status:'AUTHOR_CHECK_NOT_A_QA_FINDING',
 note:'Author-side mechanical check of bound citations. Not a QA finding, review or approval. Do not hand this file to a QA reviewer.',
 inputs:{artifact:{path:ARTIFACT,lfSha256:sha(lf(ARTIFACT))},j2:{path:J2,lfSha256:sha(j2.join('\n'))}},
 sectionLines:Object.fromEntries(Object.entries(SECTIONS).map(([k,s])=>[k,{head:`J2:${s.head}`,hoa:{line:`J2:${s.hoa}`,original:j2[s.hoa-1],lfLineSha256:sha(j2[s.hoa-1])},linh:{line:`J2:${s.linh}`,original:j2[s.linh-1],lfLineSha256:sha(j2[s.linh-1])}}])),
 records:rows};
const text=`${JSON.stringify(out,null,1)}\n`;
if(process.argv[1]&&fileURLToPath(import.meta.url)===path.resolve(process.argv[1])){
 const mode=process.argv[2],p=path.join(HERE,'AUTHOR_VERIFICATION.json');
 if(mode==='--write')fs.writeFileSync(p,text);
 else if(mode==='--check'){if(!fs.existsSync(p)||fs.readFileSync(p,'utf8').replaceAll('\r\n','\n')!==text){console.error('STALE: AUTHOR_VERIFICATION.json');process.exit(1);}}
 else{console.error('Use --write or --check');process.exit(2);}
 for(const x of rows)console.log(`${x.listed?'L':' '} ${x.unitId.padEnd(26)} ${x.publication.padEnd(9)} hoa=${x.hoaBound?.id??'-'} linh=${x.linhBound?.id??'-'} map=${JSON.stringify(x.claimSentenceMapCites)}`);
}
