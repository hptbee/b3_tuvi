# I — J2:616, Tham Lang–Tử Vi Tử Tức

**DRAFT · D01–D08 · source/technical investigation only.** Accepted main `ae23a3541b53ac2646747794ada20e1301861f57`; PR #1212 reference head `c08a61f55a6b1a9b60d77b58730c5fd6443c8f98`. No rule, approval, production, publication, source status or holdout changed.

## D01–D04: prior sample and layers

C2-witness.md documents a 432-case deterministic synthetic grid with years 1970/1984/1987, 12 Gregorian months, 12 even hours, day 15 and gender=1. All valid; no clean pair under the proposed local/opposite/peer filters. The previous retained representatives contain a Mão pair with opposite Kình Dương and a local-malefic pair, plus wrong-host and wrong-palace controls. The prior run retained first representatives, not complete pair-category counts; do not infer a distribution of all 432. The prior search varies year/month/hour but fixes day and gender, misses other birth-day/cục arrangements and other natal stems, does not establish Dậu or clean pair reachability. It was not an eligibility evaluator.

| Layer | Exact boundary and present evidence |
| --- | --- |
| An sao / same palace / Tử Tức | Actual `normalizedChartCastOf` checks target functionId `tu_tuc`, both star IDs in its nodes, branch Mão/Dậu; known J2:274 placement table. Wrong host and pair in other function palace excluded. |
| Configuration source | J2:616 direct pair clause (not composite inference), J2:274 co-location; no explicit additional brightness, gender, stem predicate. Source path and exact hashes in C2-top15.md. Source authentication/rights UNRESOLVED; paraphrase only. Do not equate display brightness with source-grade. |
| CT13 / local group | Existing siblings `P2:tham_lang:tu_tuc:2` (Liêm Trinh) and `:3` (Vũ Khúc) have exact condition `star_present(tham_lang,tu_tuc) AND same_palace(pair,tu_tuc)`. Their exclusions are local six malefics, opposite six malefics with unresolved scope, designated local supporting peers with unresolved relation. :2 additionally holds Thiên Mã because ambiguous phrase after Liêm clause; :3 lacks that special peer. This is a tested search *proxy*, not an adopted guard for new pair. A local group derived by the future unit must remain explicitly bound to source, relation and registered family; no inference from absence of six named malefics alone. |
| Source predicate / admission | Existing packet siblings declare four exact decisions `MDC-CT13/1#OD-CT13-02`, `MDC-P2SETS/1#P2-J2-604`, `MDC-P2SETS/1#P2-KONG`, `MDC-P2SETS/1#P2-SISHA`; digest-bound records  a7cbc6d77ded2a4b3cf93dc58c8a78be368d24b7898f172fe89e887bb307b8d2 and 557dbe290c9ce05522a3e74734a9f13e774afbba904be3db0a6f991c67db0e67. This records **sibling precedent**, not blanket scope for this new pair. P2 compiler's `checkedContext` branch MAJOR_CT13_EXPLICIT verifies exact family, source file edition/hash and clause occurrence at pinned line; `majorCompletionPendingDecisions` validates reachable decision keys. New unit must be independently adjudicated and registered through existing path. |
| Eligibility | Structural and proposed local/opp/peer clear does not satisfy as-yet nonexistent exact source/predicate/authority/editorial/registry unit. No new ID. |
| Authority boot | Ordinary sandbox ran existing runtime but V1 adapter failed creating a private temporary directory; detailed causal evidence below. |
| Runtime evaluation/selection/serving | `backend/src/knowledge/v3Release/v3Runtime.js` derives permission from artifact and digest-bound source/reviews, drops unavailable declared decisions, then evaluates authorized records only. A new prose draft has no runtime evaluation record and can never serve here. |

J2:616 source hash `144c6047050801d165aabec44e92d2823030ffe74b4fedee748da6e0f662b64f`; J2:274 `50b84e67786db0519ce91567ee585ff91b3aa5380e15e4070bf257fd63b6ce23`. Source line ambiguity following Liêm Trinh remains untouched; no transfer of that qualifier to Tử Vi without separate ruling.

## D05–D07: new targeted search (no old 432 replay)

Step A expands day and gender with a small bound. Grid A first 576 of ordered dimensions in JSON; actual A covers 1970 and 1984 only (1987 is declared but not reached by the 576 limit). 576 valid, 4 structural pairs, all 4 local lục sát, 3 opposite lục sát and 2 designated local peer (overlapping counts). 0 clear. This finite exploratory sample cannot prove the configuration unsatisfiable.

Step B conditions further on month/hour neighborhoods from prior pair geometry (Mão-target pair observed previously in grid). Vary nearby year, day and gender, while fixing two candidate month/hour settings; 120 valid, 6 structural pairs, 4 local lục sát, 1 opposite lục sát, zero designated local peer; **2 clear structure under proposed named filters**. First clear witness B:84, female, Mão target, exact Tham Lang+Tử Vi, no local six malefics, no designated local peers, no opposite six malefics; additional selected-case check confirmed no Thiên Mã in target. First negative B:10, female, Mão pair with local Địa Không, no opposite six malefics or designated local peers. Both can be reproduced by JSON recipe ordinals, no individual raw chart payloads saved. No new Dậu representative in these searches; this remains an additional desired seat control, not a claim of impossibility. Combined new search = 696 valid (0 errors), 10 structural pairs, 2 search-proxy-clear; old 432 remains separate historical reference, not a pooled benchmark. Any subsequent targeted rerun should use only the exact fixture ordinals, not a census.

### Reproduction (Node 22.24.0, existing caster, no test dependencies changed)

Run from the worktree rooted at accepted code bytes, with Node 22; input arrays below are generated synthetic grids, not stored birth records. No saved chart JSON.

```bash
node --input-type=module - <<'JS'
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {normalizedChartCastOf} from './backend/src/routes/contextualRoutes.js';
const j=JSON.parse(fs.readFileSync('docs/planning/phase14/dot-prep/I-j2616-witnesses.json','utf8'));
const ids=p=>p.stars.map(s=>s.starId), pair=p=>ids(p).includes('tham_lang')&&ids(p).includes('tu_vi');
for(const [key,g] of Object.entries(j.grids)){
 let rows=[];
 if(key==='A'){
  for(const year of g.years)for(const gender of g.genders)for(const day of g.days)
    for(const month of g.months)for(const hour of g.hours)rows.push({year,gender,day,month,hour});
  rows=rows.slice(0,g.limit);
 }else{
  for(const year of g.years)for(const gender of g.genders)for(const {month,hour} of g.monthHours)
    for(const day of g.days)rows.push({year,gender,day,month,hour});
 }
 let count={scanned:0,errors:0,pairs:0,clear:0,satLocal:0,satOpp:0,peerLocal:0}, first={};
 for(const input of rows){
  count.scanned++;
  const c=normalizedChartCastOf({...input,name:''}); if(!c?.chart?.ok){count.errors++;continue}
  const p=c.chart.palaces.find(p=>p.functionId==='tu_tuc'); if(!pair(p))continue;
  count.pairs++;assert.ok(['Mão','Dậu'].includes(p.branchName));
  const o=c.chart.palaces.find(q=>q.branchId===((p.branchId+5)%12)+1);
  const localSat=ids(p).filter(x=>j.filters.localSat.includes(x));
  const localPeer=ids(p).filter(x=>j.filters.localPeer.includes(x));
  const oppositeSat=ids(o).filter(x=>j.filters.localSat.includes(x));
  count.satLocal+=+!!localSat.length; count.satOpp+=+!!oppositeSat.length;count.peerLocal+=+!!localPeer.length;
  const k=localSat.length?'LOCAL_SAT':localPeer.length||oppositeSat.length?'UNRESOLVED_PEER_OR_OPPOSITE':'CLEAR_STRUCTURE';
  if(k==='CLEAR_STRUCTURE')count.clear++;
  first[k+':'+p.branchName]??={ordinal:count.scanned,branch:p.branchName,gender:input.gender,localSat,localPeer,oppositeSat};
 }
 assert.deepEqual(count,g.actual);assert.deepEqual(first,g.examples);console.log(key,count,first);
}
JS
```

This is the reproduction command for the independently executed search algorithm, not a separate claimed replay. Source-semantic evaluation still NOT_RUN.

## D08: authority boot diagnosis

Ordinary read-only execution of unchanged `makeTrustedBase({repoRoot:process.cwd(),revision:'57eee2073cd44fc8c19cfb8aad15f92f2804af3f'})` directly reproduced `EROFS: read-only file system, mkdtemp <temporary-directory>`. `scripts/trust/oa1-adapter.mjs` `configDir()` calls `mkdtempSync(join(tmpdir(),'b3-decision-base-'))`; hardened `makeGit` in `scripts/trust/verify-owner-range.mjs` writes an empty private Git config inside that temp directory. Repository inspection: not shallow; pinned V1 commit exists and is ancestor of both HEAD and origin/main. `v3Runtime.js` `loadDomainAuthorityInternal` catches loader failure, emits AUTHORITY_V1_UNAVAILABLE, fails closed; `createV3ReleaseRuntime` drops declared records rather than imposing spurious not_evaluable. The exact error from direct adapter explains why prior read-only probe's four no_applicable responses cannot be interpreted as a functioning base. This is an execution-permission failure, not evidence of a production algorithm defect. Environment remediation: run genuine existing loader with permission for its normal temporary directory (no trust override, no pin change, no fake provider, no skip); ensure accepted ancestor and intact history remain checked. Do not weaken fail-closed behavior. The existing test `backend/test/v3RuntimeSelection.test.mjs` named “missing V1 authority records AUTHORITY_V1_UNAVAILABLE and reports degraded readiness” already specifies expected degraded result; if integration changes host behavior, retain that negative, corrupt artifact and degraded V2 controls plus real boot and exact release census.

### Actual recovered boot and existing-runtime query

Unchanged runtime process with normal temporary directory permission (no change to trusted pins, config, loader or gate) completed exit 0: `releasedCount:1593, readinessStatus:ready, bootDiagnostics:[]`. Readiness with no diagnostic establishes that neither V1-unavailable nor V2-degraded path fired; separate active decision identities/count not recounted. Same main code bytes, docs-only draft HEAD. Two re-created selected fixtures, Grid B ordinals 84 and 10, both valid. Existing-runtime query returned `no_applicable`, zero served for each. This is a functioning accepted-base result for **existing** released units only; the new pair card is absent, so no inference of new semantic MATCH or EXCLUDED. It supersedes prior failed-boot availability observations only for the two newly queried cases; old four queries not rerun.

Repro command (same Node 22, legitimate private temporary-directory write permission, no authority override):

```bash
node --input-type=module - <<'JS'
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {normalizedChartCastOf} from './backend/src/routes/contextualRoutes.js';
import {defaultV3Release} from './backend/src/knowledge/v3Release/v3Runtime.js';
const g=JSON.parse(fs.readFileSync('docs/planning/phase14/dot-prep/I-j2616-witnesses.json','utf8')).grids.B;
const rows=[];
for(const year of g.years)for(const gender of g.genders)
 for(const {month,hour} of g.monthHours)for(const day of g.days)rows.push({year,gender,month,hour,day});
const boot={releasedCount:defaultV3Release.releasedCount(),status:defaultV3Release.readinessStatus(),diagnostics:defaultV3Release.bootDiagnostics()};
assert.deepEqual(boot,{releasedCount:1593,status:'ready',diagnostics:[]});console.log('BOOT',boot);
for(const ordinal of [84,10]){
 const c=normalizedChartCastOf({...rows[ordinal-1],name:''});
 const t=defaultV3Release.interpretCastIdentified(c,'COMPUTED',{starId:'tham_lang',palaceId:'tu_tuc'},defaultV3Release.prepareCast(c));
 assert.equal(c.chart.ok,true);assert.equal(t.response.availability,'no_applicable');assert.equal(t.served.length,0);
 console.log('B:'+ordinal,t.response.availability,t.served.map(x=>x.unitId));
}
JS
```

Future acceptance (after independent domain/source and editorial/registry adoption): use B:84 as first structural-positive **candidate**; require exact accepted predicate, no unapproved local group inference, exact decision keys/digests, source line and edition checks, actual positive semantic evaluation and served identity only once legitimately released. B:10 local Địa Không negative, prior:34 opposite Kình unresolved, prior:5 pair-other-palace, prior:12 wrong host; if scope differs, update expected result with approved source rationale rather than forcing these proxies. Seek Dậu control separately when necessary; no arbitrary broadening. Retain no release from drafted/withheld/unauthorized, known-source conflicts, missing-input and no authority boot controls; never leak new prose until admitted. Preserve existing :1–:3 exact release digests. Main runtime fix is **not required** on demonstrated evidence; environment needed its normal temp allocation; regression protection must remain unchanged.

No official QA/editorial review or publication, no verified new eligibility, no measured gain.
