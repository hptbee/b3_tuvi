#!/usr/bin/env python3
"""Read-only raw source census. No V2, M6, evaluator, planner, generated DTO or production table imports.
Run from repo root: python3 docs/engineering/release-preparation/menh-wave2f-verification/source-census.py [repo-root]
The external namespace rule and archive dispositions are existing contract mechanics,
not new domain meanings. Outputs pin all read inputs by LF SHA256 for inspection.
"""
import collections, hashlib, json, sys
from pathlib import Path
root=Path(sys.argv[1]).resolve() if len(sys.argv)>1 else Path.cwd()
inputs={}
def read(ref):
 text=(root/ref).read_text().replace('\r\n','\n')
 inputs[ref]=hashlib.sha256(text.encode()).hexdigest()
 return json.loads(text)
P='backend/src/knowledge/semantics/interpretationV3/'
base=read('docs/knowledge/research/v3-domain-rulings-p1/migration-register.json')
contextual={r['unit'] for r in base['rows'] if r['family']=='contextual'}
p2=read('docs/knowledge/research/v3-p2-ref001-star-specs/star-specs.json')
authored={u['unitId'] for u in p2['units'] if u['source']!='SPECS' and u.get('starId') and u['encodeStatus']!='BLOCKED_RESEARCH'}
# Thirteen section-wide records have no host anchor; RB607's two records are BLOCKED_RESEARCH.
ids=contextual|authored
relations=read('docs/knowledge/research/v3-domain-rulings-p1/relations.json')['relations']
fids=set(); frels=[]; archives=set(); families=[]; registry={u:'wave1' for u in ids}
for wave in ['wave1','wave2']:
 for family in read(P+wave+'-registry-pins.v1.json')['families']:
  packet=read(family['packetRef'])
  active={u['unitId'] for u in packet['units'] if u['encodeStatus'] not in ['MIGRATION_PENDING','BLOCKED_RESEARCH']}
  archives.update(u['unitId'] for u in packet['units'] if u['encodeStatus'] in ['MIGRATION_PENDING','BLOCKED_RESEARCH'])
  normalized=[]
  for raw in packet['relations']:
   row=dict(raw)
   if not row.get('right'):
    ext=row['external'];row['right']=('W1' if wave=='wave1' else 'W2')+'-EXTERNAL-'+ext.get('clauseSha256',ext.get('candidateId',''))
   normalized.append(row)
  families.append({'packetRef':family['packetRef'],'units':len(packet['units']),'active':len(active),'relations':len(normalized)})
  registry.update({u:wave for u in active})
  if family.get('id')=='wave2f':fids=active;frels=normalized
  else:ids.update(active);relations+=normalized
successors=read(P+'wave2-relation-successors.v1.json')['successors']
def census(active,rows,apply_successors=False):
 pairs={tuple(sorted((r['left'],r['right']))):r for r in rows if r['left'] in active or r['right'] in active}
 if apply_successors:
  for s in successors:
   key=tuple(sorted((s['left'],s['right'])))
   assert (key in pairs)==(s['op']=='replace'),s['id']
   pairs[key]=s
 adjacency={u:set() for u in active};missing=[];cross=[]
 for a,b in pairs:
  if a in active and b in active:
   adjacency[a].add(b);adjacency[b].add(a)
   if registry[a]!=registry[b]:cross.append((a,b))
  else:missing.append((a if a in active else b,b if a in active else a))
 groups=[];seen=set()
 for u in sorted(active):
  if u in seen:continue
  q=[u];group=set()
  while q:
   x=q.pop()
   if x in group:continue
   group.add(x);q.extend(adjacency[x]-group)
  seen.update(group);groups.append(group)
 external={b for a,b in missing}
 return {'stats':{'units':len(active),'relations':len(pairs),'components':len(groups),'largestComponent':max(map(len,groups)),'crossRegistryEdges':len(cross),'missingPeers':len(missing),'multiRegistryUnits':0},'externalIds':sorted(external),'missing':sorted(missing),'largestMembers':sorted(max(groups,key=len))}
old=census(ids,relations);main=census(ids,relations,True);final=census(ids|fids,relations+frels,True)
assert old['stats']=={'units':635,'relations':554,'components':348,'largestComponent':42,'crossRegistryEdges':0,'missingPeers':117,'multiRegistryUnits':0}
assert main['stats']=={'units':635,'relations':562,'components':347,'largestComponent':43,'crossRegistryEdges':0,'missingPeers':117,'multiRegistryUnits':0}
assert final['stats']=={'units':640,'relations':608,'components':339,'largestComponent':52,'crossRegistryEdges':0,'missingPeers':141,'multiRegistryUnits':0}
assert len(old['externalIds'])==64 and len(final['externalIds'])==75
# 119 historical P2 IDs include 104 shared active corpus members; the remaining 15 are archives.
legacy_ids={u['unitId'] for u in p2['units']}
shared=(ids|fids)&legacy_ids
assert len(legacy_ids)==119 and len(shared)==104
# M3-external active IDs are absent by construction; nine have archive identities.
aliases=set(final['externalIds'])&archives
assert len(aliases)==9
legacy_only='CSI-v1-tu_vi-menh-06'
assert legacy_only in ids and legacy_only not in final['externalIds']
new_missing=[(a,b) for a,b in final['missing'] if a in fids]
output={'scope':'RAW_SOURCE_ENGINEERING_CENSUS_NOT_DOMAIN_OR_RELEASE_AUTHORITY','contextualUnits':len(contextual),'ref001AuthoredActive':len(authored),'families':families,'stages':{'oldFrozenEra':old['stats'],'mainWithSuccessors':main['stats'],'withWave2f':final['stats']},'m3ExternalUnique':len(final['externalIds']),'wave2fMissingByUnit':dict(collections.Counter(a for a,b in new_missing)),'newExternalIds':sorted(set(final['externalIds'])-set(main['externalIds'])),'m3ExternalArchiveAliases':sorted(aliases),'legacyOnlyAlias':legacy_only,'unifiedExternalCount':len(final['externalIds'])+1,'unifiedAliasCount':len(aliases)+1,'sharedHistoricalP2':len(shared),'m3OutsideLegacy':len(ids|fids)-len(shared),'totalUnifiedClaims':len(ids|fids)+25+7+119+5+8,'largestComponentMembers':final['largestMembers'],'inputsLfSha256':inputs}
print(json.dumps(output,ensure_ascii=False,indent=2))
