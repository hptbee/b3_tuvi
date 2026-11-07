// Reproduce parsed-text hashes from a private full-context observation. This is
// text integrity only: neither a raw PDF hash nor source/image authentication.
import fs from 'node:fs';
import {fileURLToPath} from 'node:url';
import {sha256Hex} from '../../backend/src/knowledge/stars/starContent.js';
import {SUPPORTING_D_COMPLETION as descriptor} from '../../backend/src/knowledge/stars/supportingRegistrations.js';
const root=fileURLToPath(new URL('../../',import.meta.url));
const read=p=>fs.readFileSync(root+p,'utf8').replace(/\r\n/g,'\n');
export function verifyObservation(observation, registration, readSource=read) {
 const require=(ok,code)=>{if(!ok)throw Error(code);};
 require(observation.schema==='b3.parsed-source-observation/1'&&observation.rawPdfSha256Verified===false,'OBSERVATION_KIND');
 require(JSON.stringify(observation.records?.map(r=>r.id))===JSON.stringify(descriptor.ids),'OBSERVATION_COHORT');
 for(const record of observation.records){
  const expected=registration.records.find(r=>r.starId===record.id);
  require(observation.sourceUrl===expected.sourceEvidence.url,'OBSERVATION_URL');
  const lines=record.originalLines;
  require(lines.length===record.range[1]-record.range[0]+1&&lines.every((l,i)=>l.line===record.range[0]+i&&typeof l.text==='string'),'OBSERVATION_LINES');
  const extract=([start,end])=>lines.filter(l=>l.line>=start&&l.line<=end).map(l=>l.text).join('\n');
  const sources=Object.values(registration.sources).filter(s=>s.path===expected.sourceEvidence.localSourcePath);
  require(sources.length>0,'OBSERVATION_SOURCES');
  for(const source of sources){
   const c=source.originalContext,local=readSource(source.path);
   require(source.rawPdfBytesIndependentlyRehashed===false&&source.imageVerification==='NOT_PERFORMED'&&source.sourceAuthentication==='UNRESOLVED'&&source.rights==='UNRESOLVED','EVIDENCE_LIMITS');
   require(sha256Hex(local)===source.fileLfSha256,'LOCAL_PIN');
   require(c.section===record.section&&c.pdfPage1Based===record.pdfPage1Based&&JSON.stringify(c.parserLinesInclusive)===JSON.stringify(record.range),'CONTEXT_IDENTITY');
   require(sha256Hex(extract(c.parserLinesInclusive))===c.parsedSectionLfSha256,'CONTEXT_HASH');
   const clause=extract(c.clauseParserLinesInclusive);
   require(sha256Hex(clause)===c.parsedClauseLfSha256,'CLAUSE_HASH');
   const anchor=Buffer.from(clause).subarray(c.anchorUtf8Offset,c.anchorUtf8Offset+c.anchorUtf8Length).toString('utf8');
   require(Number.isInteger(c.anchorUtf8Offset)&&c.anchorUtf8Offset>=0&&Number.isInteger(c.anchorUtf8Length)&&c.anchorUtf8Length>0&&Buffer.byteLength(anchor)===c.anchorUtf8Length&&local.trimEnd().includes(anchor),'ANCHOR_MAPPING');
  }
 }
 return {records:observation.records.length,verification:'PARSED_TEXT_INTEGRITY_ONLY',rawPdfVerified:false,imageVerified:false};
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
 if(process.argv.length!==3)throw Error('Usage: node scripts/research/verify-supporting-d-capture.mjs PRIVATE_OBSERVATION.json');
 const raw=read(descriptor.path);if(sha256Hex(raw)!==descriptor.sha256)throw Error('REGISTRATION_PIN');
 console.log(JSON.stringify(verifyObservation(JSON.parse(fs.readFileSync(process.argv[2],'utf8')),JSON.parse(raw))));
}
