// Reuse frozen source-authored expectations, not computed applicability outputs.
export function p2IntegrationWitnesses(corpus) {
    const cases = corpus.packet.units.flatMap(u=>(u.witnesses??[]).filter(w=>w.kind==='ENGINE_CAST' && w.cast).map(w=>({
        caseId:`${u.unitId}:${w.id}`,unitId:u.unitId,evidenceClass:'ENGINE_CAST',input:w.cast,
        expected:w.expected,requiredFacts:w.requiredFacts,why:w.why,
        source:{file:u.locator.path,startLine:u.locator.line,endLine:u.locator.line,hash:u.locator.lfLineSha256,hashMethod:'LF_SPAN_SHA256'}
    })));
    const unitId = 'P2:vu_khuc:thien_di:2', source = cases.find(c=>c.unitId===unitId).source;
    cases.push({caseId:'vu-sat-ref001',unitId,evidenceClass:'ENGINE_CAST',source,
        input:{year:1993,month:3,day:10,hour:12,gender:1},expected:'APPLIES',
        requiredFacts:[{palace:'thien_di',branch:'Mão',main:['vu_khuc','that_sat']}],
        why:'J2:691 lists 七殺 OR 破軍; both cohosts are separate positive arms. No SCOPE-1 opening/tail condition is added.'},
    {caseId:'vu-solo-negative',unitId,evidenceClass:'ENGINE_CAST',source,
        input:{year:1993,month:3,day:1,hour:22,gender:1},expected:'DOES_NOT_APPLY',
        requiredFacts:[{palace:'thien_di',branch:'Tuất',main:['vu_khuc']}],
        why:'J2:691 pair clause: neither 七殺 nor 破軍 is present with 武曲. Host presence alone is insufficient.'});
    return cases;
}
