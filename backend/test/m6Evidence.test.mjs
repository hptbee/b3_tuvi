// Source-comparative Ref001 assertions from existing P4/P5 fixtures + canonical engine facts.
// Synthetic tampering/unsupported partial charts are security controls, not natal witnesses.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,mkdtempSync,mkdirSync,writeFileSync,rmSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {join,dirname} from 'node:path';
import {tmpdir} from 'node:os';
import {fingerprintM6Software} from '../src/knowledge/semantics/m6Evidence/fingerprint.js';
import {PALACE_FUNCTION_ORDER} from '../src/engine/palaceCatalog.js';
import {loadM6Evidence,aggregateM6Evidence,projectM6Evidence,validateM6Evidence,prepareM6Chart,M6_STATUSES,M6_LIMITS} from '../src/knowledge/semantics/m6Evidence/index.js';
import {REF001,fixture,digest} from './helpers/m6Fixtures.mjs';
import {loadP2ExecutionCorpus} from '../src/knowledge/semantics/interpretationV3/p2Corpus.js';
import {loadWholeChartRuntime,buildWholeChartDossier} from '../src/knowledge/semantics/interpretationV3/wholeChartDossier.js';
import {prepareV3Chart} from '../src/knowledge/semantics/interpretationV3/applicability.js';
const runtime=loadM6Evidence(),f=fixture(runtime),dto=f.dto;
const palace=id=>dto.palaces.find(p=>p.palaceId===id);

test('12 function palaces in canonical order, branch geometry and 119 distinct identities; empty Huynh Đệ has no reading',()=>{
    assert.deepEqual(dto.palaces.map(p=>p.palaceId),PALACE_FUNCTION_ORDER);
    assert.deepEqual(dto.palaces.map(p=>p.unitIds.length),[20,11,12,7,10,12,9,7,4,15,12,0]); // frozen P4 membership
    assert.equal(new Set(dto.palaces.flatMap(p=>p.unitIds)).size,119);
    for(const p of dto.palaces){
        const raw=f.cast.normalizedChart.palaces.find(r=>r.functionId===p.palaceId);
        assert.equal(p.branchId,raw.branchId);
        const opposite=(raw.branchId+5)%12+1;
        assert.equal(p.vcd.geometry.branchId,opposite);assert.equal(p.vcd.geometry.palaceId,f.cast.normalizedChart.palaces.find(r=>r.branchId===opposite).functionId);
        assert.equal(p.vcd.status,raw.stars.some(s=>s.category==='chinh_tinh')?'OCCUPIED':'EMPTY');
        assert.deepEqual(Object.keys(p.statusGroups),M6_STATUSES);
        assert.equal(Object.values(p.statusGroups).flat().length,p.unitIds.length);
        assert.equal(p.interpretation.content,null);assert.deepEqual(p.interpretation.authorizedUnitIds,[]);
    }
    assert.deepEqual(palace('huynh_de').unitIds,[]);assert.ok(palace('huynh_de').missingInterpretations.includes('NO_UNIT'));
    assert.equal(palace('huynh_de').completeness.evidenceStatus,'NO_UNIT');
});

test('source-comparative status expectations preserve conflicts, exclusions and UNKNOWN versus NOT_EVALUABLE',()=>{
    const units=dto.evidence.units;
    assert.equal(units['CSI-v2-thien_dong-no_boc-04'].applicability.result,'APPLIES');
    assert.equal(units['P2:liem_trinh:phuc_duc:2'].applicability.result,'DOES_NOT_APPLY');
    assert.equal(units['P2:thien_tuong:quan_loc:1a'].applicability.result,'EXCLUDED');
    assert.equal(units['CSI-v1-tu_vi-phu_the-05'].applicability.result,'CONTESTED');
    assert.equal(units['CSI-v1-tu_vi-phu_the-06'].applicability.result,'CONTESTED');
    assert.equal(units['P2:vu_khuc:thien_di:1'].applicability.result,'UNRESOLVED');
    assert.equal(units['CSI-v1-thien_phu-menh-16'].applicability.result,'NOT_EVALUABLE');
    assert.equal(units['P2:tu_tuc:section:borrow'].applicability.result,'NOT_EVALUABLE');
    for(const p of dto.palaces)for(const [status,ids] of Object.entries(p.statusGroups))for(const id of ids)assert.equal(units[id].applicability.result,status);
    assert.ok(palace('phu_the').statusGroups.CONTESTED.includes('CSI-v1-tu_vi-phu_the-05'));
    assert.ok(dto.wholeChart.contestedUnitIds.includes('CSI-v1-tu_vi-phu_the-06'));
    assert.deepEqual(dto.wholeChart.declaredRelationIds,Object.keys(dto.evidence.relations).sort());
    assert.deepEqual(dto.wholeChart.disputeIds,Object.keys(dto.evidence.disputes).sort());
    assert.ok(dto.evidence.units['P2:vu_khuc:thien_di:1'].applicability.uncomputableAlternatives.length);
    assert.ok(palace('menh').completeness.missingSourceUnitIds.includes('CSI-v1-thien_phu-menh-16'));
});

test('exact source span hashes and inert attribution paths bind conditions, peers, conventions and chart revision',()=>{
    assert.equal(dto.citations.length,124);assert.equal(new Set(dto.citations.map(c=>c.unitId)).size,124);
    const pointer=path=>path.slice(1).split('/').reduce((x,k)=>x[k.replaceAll('~1','/').replaceAll('~0','~')],dto);
    for(const c of dto.citations){
        const row=pointer(c.evidenceRef);assert.ok(row);assert.notEqual(pointer(c.conditionRef),undefined);assert.notEqual(pointer(c.exclusionRef),undefined);
        assert.ok(pointer(c.conditionEvidenceRef));assert.equal(c.chartRevision,dto.context.chart.revision);
        assert.equal(c.claimAuthorization,'EVIDENCE_REFERENCE_ONLY');assert.equal(c.sentenceEligible,false);assert.equal(c.publication,'WITHHELD');
        for(const span of c.sourcePassages){
            const text=readFileSync(new URL(`../../${span.path}`,import.meta.url),'utf8').replaceAll('\r\n','\n');
            const exact=text.split('\n').slice(span.startLine-1,span.endLine).join('\n');
            assert.equal(createHash('sha256').update(exact).digest('hex'),span.lfSha256);
        }
    }
    const missing=dto.citations.find(c=>c.unitId==='CSI-v1-thien_phu-menh-16');assert.equal(missing.sourceCompleteness,'MISSING_CLAUSE');
    assert.equal(dto.evidence.units[missing.unitId].statement.clause,null);
});

test('VCD geometry is calculated, section borrowing is source-stated but never adopted or copied',()=>{
    for(const id of ['tai_bach','huynh_de']){
        const p=palace(id);assert.equal(p.vcd.status,'EMPTY');assert.equal(p.vcd.borrowing,'UNRESOLVED_D5');
        assert.equal(p.vcd.geometry.origin,'PROJECT_CONVENTION');assert.deepEqual(p.vcd.borrowedUnitIds,[]);assert.deepEqual(p.vcd.borrowedMainStarIds,[]);
        assert.deepEqual(p.vcd.sourceStatedBorrowingRefs,[]);
    }
    assert.equal(palace('menh').vcd.status,'OCCUPIED');assert.equal(palace('menh').vcd.borrowing,'NOT_APPLICABLE');
    assert.deepEqual(palace('tu_tuc').vcd.sourceStatedBorrowingRefs,['P2:tu_tuc:section:borrow']);
    assert.equal(palace('tu_tuc').vcd.sourceScope,'TU_TUC_SECTION_ONLY_NOT_ADOPTED');
    assert.equal(dto.evidence.units['P2:tu_tuc:section:borrow'].statement.clause,'如本宮無星曜專看對宮有何星宿主有幾子');
    // No invented real partial cast: absent opposite operands cannot acquire a chart capability.
    assert.equal(prepareM6Chart({chart:{palaces:[]},profile:f.request.profile}).valid,false);
});

test('determinism across repeated and newly prepared canonical contexts, no birth inputs retained in DTO',()=>{
    assert.deepEqual(projectM6Evidence(aggregateM6Evidence(runtime,f.chartHandle)),dto);
    assert.deepEqual(fixture(runtime,REF001).dto,dto,'ephemeral upstream UUIDs are metadata only');
    const walk=x=>{if(!x||typeof x!=='object')return;for(const [k,v] of Object.entries(x)){assert.notEqual(k,'input');assert.notEqual(k,'birthDate');assert.notEqual(k,'name');walk(v);}};
    // Source documents can contain descriptive field names; only the context carries chart identity.
    walk(dto.context);assert.equal(dto.context.chart.chartId,`natal:${f.request.chartDigest}`);
    const {resultDigest,...content}=dto;assert.equal(resultDigest,digest(content));
    assert.ok(Buffer.byteLength(JSON.stringify(dto))<M6_LIMITS.bytes);assert.ok(Object.isFrozen(dto.evidence.units));
    assert.equal(validateM6Evidence(dto,f.evaluation).valid,true);
});

test('three real engine casts preserve own identity and calendar uncertainty; no cross-chart replay',()=>{
    for(const input of [{year:1984,month:4,day:15,hour:18,gender:1},{year:1967,month:7,day:20,hour:12,gender:1}]){
        const other=fixture(runtime,input);assert.notEqual(other.dto.context.chart.revision,dto.context.chart.revision);
        assert.equal(validateM6Evidence(other.dto,f.evaluation).valid,false);assert.equal(validateM6Evidence(dto,other.evaluation).valid,false);
        assert.equal(other.dto.context.chart.calendar.certainty,other.cast.calendar.certainty);
        assert.equal(other.dto.publication,'WITHHELD');assert.equal(other.dto.interpretation,null);
        if(input.year===1967){assert.equal(other.dto.context.chart.calendar.certainty,'BOUNDARY_UNCERTAIN');assert.ok(other.dto.palaces.every(p=>p.reasonCodes.includes('CALENDAR_BOUNDARY_UNCERTAIN')));}
    }
});

test('source manifests, P3 identity and missing integrations never become synthesis or release authority',()=>{
    for(const pin of [...dto.context.sourceManifest.registries]){
        const text=readFileSync(new URL(`../../${pin.path}`,import.meta.url),'utf8').replaceAll('\r\n','\n');
        assert.equal(createHash('sha256').update(text).digest('hex'),pin.lfSha256);
    }
    assert.equal(Object.keys(dto.evidence.formations).length,8);assert.equal(dto.evidence.interactions.length,25);
    assert.equal(dto.evidence.formations['P3-F-PT-REGISTRY'].applicability.result,'UNRESOLVED');
    assert.equal(dto.compatibility.m5,'MISSING_TRUSTED_INPUT');assert.equal(dto.compatibility.crossWave,'MISSING_APPROVED_CONTRACT');
    assert.equal(dto.context.dependencies.wave2,'NOT_INTEGRATED_CROSS_WAVE_CONTRACT_PENDING');
    assert.equal(dto.wholeChart.synthesisAuthorization,'OWNER_DECISION_BLOCKED_D4');assert.equal(dto.method,'NONE');
    assert.equal(dto.context.authority.releasedInterpretation,'NONE');assert.equal(dto.context.authority.borrowing,'OWNER_DECISION_BLOCKED_D5');
    assert.equal(Object.hasOwn(dto,'score'),false);assert.equal(Object.hasOwn(dto,'sentences'),false);
    assert.throws(()=>loadM6Evidence({root:'/tmp'}),/OVERRIDES/);
});

// Synthetic software identity control, not a changed or independently verified domain implementation.
test('M6-R001: changing a non-entrypoint evaluator dependency changes the bound software/source/context identity',async()=>{
    assert.deepEqual(dto.context.sourceManifest.software,fingerprintM6Software());
    assert.equal(dto.context.sourceRevision,digest(dto.context.sourceManifest));
    assert.equal(dto.contextId,`m6:${digest({schemaVersion:dto.schemaVersion,...dto.context})}`);
    const temporary=mkdtempSync(join(tmpdir(),'m6-software-'));
    try{
        const helper='backend/src/knowledge/semantics/m6Evidence/fingerprint.js';
        const files={
            [helper]:readFileSync(new URL('../src/knowledge/semantics/m6Evidence/fingerprint.js',import.meta.url),'utf8'),
            'backend/src/knowledge/semantics/interpretationV3/natalRelationUnit.js':'// synthetic dependency v1\n',
            'backend/package.json':'{"type":"module"}','backend/package-lock.json':'{}',
            'docs/knowledge/research/v3-p4-ref001-palace-dossiers/compact.mjs':'// helper\n',
            'docs/knowledge/research/v3-p5-ref001-whole-chart/build.mjs':'// helper\n'
        };
        for(const [path,text] of Object.entries(files)){mkdirSync(dirname(join(temporary,path)),{recursive:true});writeFileSync(join(temporary,path),text);}
        const {fingerprintM6Software:scan}=await import(pathToFileURL(join(temporary,helper)));
        const before=scan();
        const path=join(temporary,'backend/src/knowledge/semantics/interpretationV3/natalRelationUnit.js');
        writeFileSync(path,'// synthetic dependency v2\n');const changed=scan();assert.notEqual(changed.lfSha256,before.lfSha256);
        const makeContext=software=>{const sourceManifest={...dto.context.sourceManifest,software};return {...dto.context,sourceManifest,sourceRevision:digest(sourceManifest)};};
        const first=makeContext(before),second=makeContext(changed);
        assert.notEqual(first.sourceRevision,second.sourceRevision);
        assert.notEqual(digest({schemaVersion:dto.schemaVersion,...first}),digest({schemaVersion:dto.schemaVersion,...second}));
        writeFileSync(path,'// synthetic dependency v2\r\n');assert.deepEqual(scan(),changed,'LF/CRLF checkouts retain the same identity');
    }finally{rmSync(temporary,{recursive:true,force:true});}
});

test('entire P5 source/evaluation library is preserved, changing only ephemeral revision metadata',()=>{
    const root=fileURLToPath(new URL('../../',import.meta.url));
    const baselineRuntime=loadWholeChartRuntime(root,loadP2ExecutionCorpus(root));
    const prepared=prepareV3Chart(f.cast.normalizedChart,{...f.request.profile,hourBranch:7});assert.equal(prepared.valid,true);
    const original=buildWholeChartDossier(baselineRuntime,prepared.handle),expected=structuredClone(original),old=original.calculationRevision;
    const rebind=x=>{if(!x||typeof x!=='object')return;for(const [k,v] of Object.entries(x)){if(k==='calculationRevision'&&v===old)x[k]=f.request.chartDigest;else rebind(v);}};
    rebind(expected);expected.synthesisId=`P5:${f.request.chartDigest}`;
    assert.deepEqual(dto.evidence,expected,'source clauses,conditions,exclusions,disputes,peer metadata and natal evidence unchanged');
    assert.notEqual(original.calculationRevision,dto.evidence.calculationRevision,'original P5 behavior not changed');
});
