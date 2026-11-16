// Deterministic builder of toan-thu-wave3.authored.json (--check default, --write). Editorials are copied verbatim from the wave 3
// proposals (contextual-wave-3/candidates.generated.json) and must equal their frozen editorialDigest. Never an editorial review.
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
import {digestOf,EDITORIAL_FIELDS,validEditorial} from '../../../../backend/src/knowledge/v3Release/v3Content.js';
import {SECTION_SCOPE_NOTICES,sectionNoticeProblem} from '../../../../backend/src/knowledge/v3Release/sectionScopeNotices.js';

const root=fileURLToPath(new URL('../../../../',import.meta.url));
const read=p=>fs.readFileSync(path.join(root,p),'utf8').replaceAll('\r\n','\n');
const sha=t=>createHash('sha256').update(t,'utf8').digest('hex');
const J2='docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt';
const MAPPING='docs/engineering/supporting-campaign/contextual-wave-3/candidates.generated.json';
const PINS='docs/engineering/supporting-campaign/contextual-wave-3/pins.generated.json';
const DESCRIPTOR='docs/knowledge/research/phutinh-sources-wave3/sources.generated.json';
const UNITS='docs/knowledge/research/v3-p2-supporting-toan-thu-wave3/toan-thu-wave3-units.json';
const J2_SHA='b824c61e1bdec55ecdc7123ff1e79bce9648f07d67d054c43a59ce731572d4a7';
const UNIT_IDS=['P2:da_la:phu_mau:1','P2:da_la:tat_ach:1','P2:linh_tinh:phu_mau:1'];
export const tt3Code=(star,palace)=>`TT3-${star.toUpperCase()}-${palace.toUpperCase()}`;

const j2=read(J2),lines=j2.split('\n');
if(sha(j2)!==J2_SHA)throw Error('J2_CHANGED');
const proposals=JSON.parse(read(MAPPING)),pins=JSON.parse(read(PINS)),units=JSON.parse(read(UNITS));
const span=(id,start,end)=>{const original=lines.slice(start-1,end).join('\n');
 return {id,path:J2,startLine:start,endLine:end,sha256:sha(original),fullFileSha256:J2_SHA,hashMethod:'LF_SPAN_NO_TERMINAL_LF',original,
  sourceAuthentication:'UNRESOLVED',rights:'UNRESOLVED',sourceId:'ziwei-quanshu-iztro-transcription',editionId:'iztro-juan2-2f00e2ab0c80',sourceFamily:'TOAN_THU_J2_IZTRO_TRANSCRIPTION'};};
const whole=(id,p,role)=>({id,path:p,sha256:sha(read(p)),hashMethod:'FULL_FILE_BYTES',role});
const sources=[],candidates=[];
for(const id of UNIT_IDS){
 const u=units.units.find(x=>x.unitId===id),r=proposals.records.filter(x=>x.proposedUnitId===id);
 if(!u||r.length!==1)throw Error('MISSING:'+id);
 const rec=r[0],pin=pins.records.find(x=>x.proposalId===rec.proposalId);
 if(rec.starId!==u.starId||rec.palaceId!==u.palace||rec.clause.source!=='J2'||rec.clause.startLine!==u.locator.line||rec.clause.endLine!==u.locator.line
  ||rec.exclusionProposal!==null||rec.evaluatesOnHostMatch!=='WOULD_APPLY'||rec.cohostStarIds.length||rec.nativeSex!==null
  ||JSON.stringify(rec.predicateProposal)!==JSON.stringify(u.condition)||u.exclusion!==null||!pin||pin.editorialDigest!==digestOf(rec.editorial))throw Error('PROPOSAL_SCOPE:'+id);
 // Every limb is rendered: each limb id is cited by at least one editorial field (OD-INTERP-02).
 const cited=new Set(rec.sentenceMap.flatMap(m=>m.sourceIds));
 if(rec.limbs.some(l=>!cited.has(`J2-L${l.line}#${l.limbId}`)||l.line!==u.locator.line))throw Error('LIMB_NOT_RENDERED:'+id);
 if(rec.context.length!==1||rec.context[0].source!=='J2')throw Error('CONTEXT:'+id);
 // The only change to the frozen proposal editorial: a palace with an OD-H5-SCOPE-01 section notice (Phụ Mẫu, J2:818 P-D) carries it,
 // appended verbatim to relationNoticeVi as the released Phụ Mẫu cohorts do. The notice line lies inside the cited section context.
 const notice=SECTION_SCOPE_NOTICES[u.palace]?.text,editorial=notice?{...rec.editorial,relationNoticeVi:`${rec.editorial.relationNoticeVi} ${notice}`}:rec.editorial;
 if(!validEditorial(editorial)||sectionNoticeProblem({palace:u.palace,relationNoticeVi:editorial.relationNoticeVi}))throw Error('EDITORIAL:'+id);
 const code=tt3Code(u.starId,u.palace),ctx=rec.context[0];
 if(notice&&!(ctx.startLine<=818&&818<=ctx.endLine))throw Error('NOTICE_LINE_OUTSIDE_CONTEXT:'+id);
 const clause=span(code+'-CLAUSE',u.locator.line,u.locator.line),context=span(code+'-CONTEXT',ctx.startLine,ctx.endLine);
 if(clause.original!==u.clause||clause.sha256!==u.locator.lfSpanSha256||context.sha256!==ctx.spanLfSha256)throw Error('SPAN:'+id);
 sources.push(clause,context);
 const ids=[clause.id,context.id,'TT3-MAPPING','TT3-SOURCE-DESCRIPTOR','TT3-UNITS'];
 candidates.push({unitId:id,scope:'STAR_PLACEMENT',anchors:{hostStarId:u.starId,functionPalaceId:u.palace,cohostStarIds:[],cohostMode:'NAMED_IN_CONDITION'},
  editorialVersion:'supporting-toan-thu-wave3-context.1',editorial,
  sentenceMap:EDITORIAL_FIELDS.map(field=>({field,sha256:digestOf(editorial[field]),sourceIds:ids}))});
}
sources.push(whole('TT3-MAPPING',MAPPING,'source_mapping'),whole('TT3-SOURCE-DESCRIPTOR',DESCRIPTOR,'source_descriptor'),whole('TT3-UNITS',UNITS,'source_units'));
const cohort={schema:'b3.v3-wave-editorial-candidates/1',cohortId:'supporting-toan-thu-wave3-context-1',
 about:'Host-only Toàn Thư quyển 2 supporting-star clauses (Đà La × Phụ Mẫu, Đà La × Tật Ách, Linh Tinh × Phụ Mẫu), one exact J2 line each with its palace section as context; no registered editorial review or publication.',
 author:{kind:'ai-agent',agent:'phutinh-wave3-registration',role:'editorial-preparation',registeredEditorialReview:false},
 unitsRef:{path:UNITS,sha256:sha(read(UNITS))},sources,candidates};
const text=JSON.stringify(cohort,null,1)+'\n',target=fileURLToPath(new URL('./toan-thu-wave3.authored.json',import.meta.url));
if(process.argv[2]==='--write'&&process.argv.length===3)fs.writeFileSync(target,text);
else if(process.argv.length>2||!fs.existsSync(target)||fs.readFileSync(target,'utf8').replaceAll('\r\n','\n')!==text)throw Error('STALE_COHORT_OR_ARGUMENT');
console.log(JSON.stringify({cohort:'supporting-toan-thu-wave3-context-1',candidates:candidates.length,sources:sources.length,sha256:sha(text)}));
