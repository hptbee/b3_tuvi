#!/usr/bin/env node
// Read-only contextual candidate diagnostic. No public runtime, promotion, or sealed corpus.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { execFileSync } from 'node:child_process';
import { inspectTetReceipt, canonicalReceiptDigest } from './compareTet2027Phase13.mjs';
import { sha256 } from './phase13TetProtocol.mjs';

const LEDGER='docs/knowledge/releases/v3-interpretation-units/ai-release-ledger.json';
const RELEASE='backend/src/knowledge/v3Release/v3-release.v1.json';
const unique=arr=>new Set(arr).size;
const decode=id=>Buffer.from(id.slice(4),'base64url').toString();
const match=(actual,unitId,declared,capReport,granted)=>{
  if(!actual || actual.unitId!==unitId || !Array.isArray(actual.conventions) || actual.conventions.length) return 'UNKNOWN';
  if(declared){
    const m=actual.domainContracts;
    if(actual.result==='APPLIES_UNDER_CONVENTION' && capReport?.adopted===true && capReport.simulated===false
      && m?.authorityMode===capReport.mode && m.adopted===true && m.simulated===false && m.lifted===true
      && Array.isArray(m.flags)&&!m.flags.length && Array.isArray(m.reasons)&&!m.reasons.length
      && Array.isArray(m.decisions)&&JSON.stringify([...m.decisions].sort())===JSON.stringify([...declared.decisions].sort())
      && declared.decisions.every(x=>granted.has(x)))return 'MATCH';
  }else if(actual.result==='APPLIES')return 'MATCH';
  if(['DOES_NOT_APPLY','EXCLUDED'].includes(actual.result))return 'NEGATIVE';
  return 'UNKNOWN';
};
// Major-only union must apply the same occupancy filter to positives and unknowns.
export function unionWitness(rows,onlyMajor=false){
  assert.ok(rows.length>0&&rows.every(x=>x.key===rows[0].key));
  const eligible=onlyMajor?rows.filter(x=>x.majorHost):rows;
  const matches=eligible.filter(x=>x.status==='MATCH');
  return {...rows[0],status:matches.length?'MATCH':eligible.some(x=>x.status==='UNKNOWN')?'UNKNOWN':'NEGATIVE',
    majorHost:matches.some(x=>x.majorHost)};
}
export async function rank({root, head, tree, predecessor, baselineRaw, baselinePins}){
  root=fs.realpathSync(root);
  const git=(...args)=>execFileSync('git',args,{cwd:root,encoding:'utf8',maxBuffer:64*1024*1024}).trim();
  const clean=()=>{assert.equal(fs.realpathSync(git('rev-parse','--show-toplevel')),root);assert.equal(git('rev-parse','HEAD'),head);assert.equal(git('rev-parse','HEAD^{tree}'),tree);assert.equal(git('status','--porcelain'),'');};
  for(const pin of [head,tree,predecessor])assert.match(pin,/^[a-f0-9]{40}$/);
  clean();git('merge-base','--is-ancestor',predecessor,head);
  const evidence=inspectTetReceipt(baselineRaw,baselinePins);
  const read=rel=>fs.readFileSync(path.join(root,rel),'utf8');
  const old=JSON.parse(git('show',predecessor+':'+LEDGER));
  const previous=new Map(old.entries.map(x=>[x.starId,x]));
  const ledger=JSON.parse(read(LEDGER)).entries, cardRows=JSON.parse(read(RELEASE)).candidates;
  assert.equal(unique(cardRows.map(x=>x.candidateId)),cardRows.length,'duplicate artifact identity');
  const cards=new Map(cardRows.map(c=>[c.candidateId,c]));
  assert.equal(unique(ledger.map(x=>x.starId)),ledger.length);
  const added=ledger.filter(x=>!previous.has(x.starId));
  assert.equal(added.length,224);
  for(const x of old.entries)assert.deepEqual(ledger.find(y=>y.starId===x.starId),x,'historical ledger drift');
  for(const x of added){
    assert.deepEqual(x.aiVerification,[]);assert.deepEqual(x.sourceAuthentication,{status:'UNRESOLVED'});
    assert.deepEqual(x.rights,{status:'UNRESOLVED'});
    assert.deepEqual(cards.get(x.starId),{candidateId:x.starId,publication:'withheld'});
  }
  const imp=rel=>import(pathToFileURL(path.join(root,rel)).href);
  const [inputs,execution,authority,authorityInspect,routes,corpus,calendar]=await Promise.all([
    imp('backend/src/knowledge/v3Release/v3Inputs.js'),imp('backend/src/knowledge/v3Release/v3Execution.js'),
    imp('backend/src/knowledge/semantics/domainContracts/publishedAuthority.js'),
    imp('backend/src/knowledge/semantics/domainContracts/authority.js'),
    imp('backend/src/routes/contextualRoutes.js'),imp('scripts/evaluation/phase8Corpus.mjs'),imp('backend/src/calendar/b3Calendar.js')]);
  const packet=inputs.deriveV3Packet(read);assert.equal(packet.problem,null);
  const recs=new Map(packet.packet.records.map(r=>[r.starId,r]));
  const cap=authority.getCachedPublishedDomainAuthority();assert.ok(cap);
  const granted=authority.grantedAuthorityKeys(cap), capReport=authorityInspect.inspectAuthority(cap);
  assert.equal(granted.size,evidence.metadata.activeAuthorityKeys);
  assert.equal(authority.PUBLISHED_DOMAIN_AUTHORITY_BASE,evidence.metadata.authorityV1Base);
  assert.equal(authority.PUBLISHED_DOMAIN_AUTHORITY_V2_BASE,evidence.metadata.authorityV2Base);
  const execute=execution.createPublishedP2Executor(root,{capability:cap});
  const units=added.map(x=>{
    const r=recs.get(x.starId), id=decode(x.starId), [,star,palace]=id.split(':');
    assert.equal(r.contentDigest,x.contentDigest);assert.equal(r.definition.unitId,id);assert.ok(id.startsWith('P2:'));
    const declared=r.editorialDefinition.servedUnder??null;
    return {id,star,palace,digest:x.contentDigest,declared,results:{priority:[],controls:[]}};
  });
  for(const [label,cohort] of [['priority',evidence.priority],['controls',evidence.controls]]){
    const group=new Map(cohort.census.census.map(r=>[r.groupKey,r]));
    for(const [i,row] of cohort.rows.entries()){
      const cast=routes.normalizedChartCastOf({name:'',...row.input});assert.ok(cast?.chart?.ok);
      assert.equal(calendar.convertB3(row.input).calendar.certainty,'COMPUTED');
      const key=corpus.natalFactGroupKeyOf(cast)+'|lateTy:'+(row.input.hour===23?1:0);
      assert.equal(key,cohort.assignments[row.representativeId]);
      const baseline=cohort.semanticRows[i], g=group.get(key);
      const prepared=execute.prepare(cast.chart,cast.calculationIdentity);assert.ok(prepared.valid);
      for(const u of units){
        const host=cast.chart.palaces.find(p=>p.functionId===u.palace);
        assert.ok(host);
        // Never infer no-match from a missing candidate registry or missing authority.
        let status='NO_HOST';
        if(host.stars.some(s=>s.starId===u.star)){
          status='UNKNOWN';
          if(!u.declared || u.declared.decisions.every(k=>granted.has(k))){
            const actual=execute(cast.chart,u.id,'COMPUTED',{underDecision:!!u.declared,calculationIdentity:cast.calculationIdentity,preparedChart:prepared});
            status=match(actual,u.id,u.declared,capReport,granted);
          }
        }
        u.results[label].push({key,status,gender:row.input.gender,iso:row.inputId.split('|')[0],hour:row.input.hour,
          majorEmpty:g.majorClean===0,tier1Empty:g.tier1Palaces===0,thanHost:baseline.thanCuFunctionId,
          majorHost:host.stars.some(s=>s.starId===u.star && s.category==='chinh_tinh')});
      }
    }
  }
  function aggregate(rows){
    const groups=new Map();
    for(const r of rows){const proof=[r.status,r.majorEmpty,r.tier1Empty,r.majorHost,r.thanHost,r.gender];if(groups.has(r.key))assert.deepEqual(groups.get(r.key),proof);else groups.set(r.key,proof);}
    const summarize=items=>{
      const matches=items.filter(r=>r.status==='MATCH');
      const empty=matches.filter(r=>r.majorEmpty),major=empty.filter(r=>r.majorHost);
      return {inputs:items.length,groups:unique(items.map(r=>r.key)),statuses:Object.fromEntries(['MATCH','NEGATIVE','UNKNOWN','NO_HOST'].map(s=>[s,items.filter(r=>r.status===s).length])),
        matchedGroups:unique(matches.map(r=>r.key)),emptyMajorPotentialGroups:unique(empty.map(r=>r.key)),
        majorHostEmptyPotentialGroups:unique(major.map(r=>r.key)),emptyTier1PotentialGroups:unique(matches.filter(r=>r.tier1Empty).map(r=>r.key))};
    };
    return {...summarize(rows), female:summarize(rows.filter(r=>r.gender===-1)),male:summarize(rows.filter(r=>r.gender===1)),
      days:Object.fromEntries([...new Set(rows.map(r=>r.iso))].map(d=>[d,summarize(rows.filter(r=>r.iso===d))])),
      hours:Object.fromEntries(Array.from({length:24},(_,h)=>[h,summarize(rows.filter(r=>r.hour===h))])),
      thanHosts:Object.fromEntries([...new Set(rows.map(r=>r.thanHost))].map(h=>[h,summarize(rows.filter(r=>r.thanHost===h))]))};
  }
  const inventory=units.map(u=>({unitId:u.id,contentDigest:u.digest,anchor:{star:u.star,palace:u.palace},
    priority:aggregate(u.results.priority),controls:aggregate(u.results.controls),publishedGain:null}));
  // Union by exact input index within each verified cohort, not sum across candidates.
  function union(label,onlyMajor=false){
    return aggregate(units[0].results[label].map((r,i)=>{
      return unionWitness(units.map(u=>u.results[label][i]),onlyMajor);
    }));
  }
  clean();
  const body={status:'PRIVATE_WITHHELD_CONTEXTUAL_WITNESS_ONLY_NOT_PUBLIC_GAIN',candidate:{head,tree,predecessor,ledgerSha256:sha256(read(LEDGER)),releaseSha256:sha256(read(RELEASE))},
    baseline:evidence.metadata,manifest:evidence.manifest.inputManifestDigest,inventory,
    rank:inventory.sort((a,b)=>b.priority.female.majorHostEmptyPotentialGroups-a.priority.female.majorHostEmptyPotentialGroups||b.priority.majorHostEmptyPotentialGroups-a.priority.majorHostEmptyPotentialGroups||b.priority.matchedGroups-a.priority.matchedGroups).map(x=>x.unitId),
    union:{priority:union('priority'),controls:union('controls'),majorPriority:union('priority',true),majorControls:union('controls',true)}};
  return {...body,deterministicDigest:canonicalReceiptDigest(body)};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(path.resolve(process.argv[1])).href){
  try{
    const [root,head,tree,predecessor,file,sha,baseHead,baseTree]=process.argv.slice(2);assert.equal(process.argv.length,10);
    const report=await rank({root,head,tree,predecessor,baselineRaw:fs.readFileSync(file),baselinePins:{sha256:sha,head:baseHead,tree:baseTree}});
    console.log(JSON.stringify(report));
  }catch(e){console.error(e.message);process.exitCode=2;}
}
