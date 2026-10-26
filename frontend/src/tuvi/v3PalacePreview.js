import { PALACE_LABELS } from '../components/structuredAnalysisContract.js';
const statuses = new Set(['APPLIES','APPLIES_UNDER_CONVENTION','CONTESTED','UNRESOLVED','NOT_EVALUABLE','DOES_NOT_APPLY','EXCLUDED']);
const sections = ['favourable','unfavourable','mixed','context','contested','unresolved','not_applicable','conditions'];
const rootKeys = ['schemaVersion','selection','state','calculationRevision','chartRef','method','publication','dossier','units','formations','relations','disputes'];
const exact = (o, keys) => o && typeof o === 'object' && !Array.isArray(o) && Object.keys(o).sort().join('|') === [...keys].sort().join('|');
const sectionFor = u => ({CONTESTED:'contested',UNRESOLVED:'unresolved',NOT_EVALUABLE:'unresolved',DOES_NOT_APPLY:'not_applicable',EXCLUDED:'not_applicable'})[u.applicability.result]
  ?? ({FAVOURABLE:'favourable',UNFAVOURABLE:'unfavourable',MIXED:'mixed',NEUTRAL:'context'})[u.statement.valence];
/** Local-only presentation validation; source/evaluator verification remains on the server. No applicability inference. */
export function adaptPalacePreview(input, selection) {
  try {
    let nodes = 0, bytes = 0;
    function copy(v, depth = 0) {
      if (++nodes > 30000 || depth > 48) throw Error();
      if (v === null || typeof v === 'boolean' || (typeof v === 'number' && Number.isFinite(v))) { bytes += 8; return v; }
      if (typeof v === 'string') { bytes += new TextEncoder().encode(JSON.stringify(v)).length; if (bytes > 300000) throw Error(); return v; }
      if (!v || typeof v !== 'object' || ![Object.prototype,Array.prototype,null].includes(Object.getPrototypeOf(v))) throw Error();
      const out = Array.isArray(v) ? [] : Object.create(null);
      for (const key of Reflect.ownKeys(v)) {
        if (Array.isArray(v) && key === 'length') continue;
        if (typeof key !== 'string' || ['__proto__','prototype','constructor','score','weight','rank','prediction','overallVerdict'].includes(key)) throw Error();
        const d = Object.getOwnPropertyDescriptor(v,key); if (!d || !Object.hasOwn(d,'value')) throw Error();
        bytes += key.length + 4; out[key] = copy(d.value,depth+1);
      }
      return out;
    }
    const data = copy(input);
    if (new TextEncoder().encode(JSON.stringify(data)).length > 256*1024 || !exact(data,rootKeys)
      || data.schemaVersion !== 'v3-palace-preview/1' || data.state !== 'ready' || data.method !== 'NONE' || data.publication !== 'WITHHELD'
      || !exact(data.selection,['kind','chartId','palaceId']) || data.selection.kind !== 'palace'
      || !selection || ['kind','chartId','palaceId'].some(k => data.selection[k] !== selection[k])
      || !Object.hasOwn(PALACE_LABELS,selection.palaceId) || typeof data.calculationRevision !== 'string' || !data.calculationRevision
      || data.chartRef?.engineVersion !== 'b3-normalized-natal-v1') throw Error();
    const profile=data.chartRef;
    if (!exact(profile,['engineVersion','schoolId','calendarConvention','brightnessProfile','tuHoaTable','chuMenhBy','hourBranch'])
      || profile.schoolId!=='vn-tam-hop-default' || profile.calendarConvention!=='b3-vietnamese-utc7/v1'
      || profile.brightnessProfile!==null || profile.tuHoaTable!=='RUNTIME_ENGINE' || profile.chuMenhBy!=='yearChi'
      || !Number.isInteger(profile.hourBranch) || profile.hourBranch<1 || profile.hourBranch>12) throw Error();
    const d = data.dossier, ids = d.unitIds;
    if (!exact(d,['palaceId','name','method','facts','unitIds','sections','absentSections','crossRefs','interactionRefs','formationRefs','vcd','gaps','researchGaps','coverage','publication'])) throw Error();
    if (d.palaceId !== selection.palaceId || d.method !== 'NONE' || d.publication !== 'WITHHELD' || !Array.isArray(ids) || ids.length>119
      || new Set(ids).size !== ids.length || Object.keys(data.units).sort().join('|') !== [...ids].sort().join('|')
      || d.vcd.borrowedUnitIds.length || d.vcd.borrowedMainStarIds.length
      || d.vcd.borrowing !== (d.vcd.isVcd ? 'UNRESOLVED_D5' : 'NOT_APPLICABLE') || d.coverage.registeredUnits !== ids.length) throw Error();
    if (!exact(d.facts,['branch','isBodyPalace','stars']) || !exact(d.facts.branch,['id','name','factStatus'])
      || d.facts.branch.factStatus!=='CALCULATED' || !exact(d.facts.isBodyPalace,['value','factStatus'])
      || typeof d.facts.isBodyPalace.value!=='boolean' || d.facts.isBodyPalace.factStatus!=='CALCULATED') throw Error();
    for (const star of d.facts.stars) {
      if (!exact(star,['starId','name','category','placement','brightness']) || !exact(star.placement,['palaceId','branchId','factStatus'])
        || star.placement.palaceId!==d.palaceId || star.placement.branchId!==d.facts.branch.id || star.placement.factStatus!==(star.category==='tu_hoa'?'SCHOOL_SPECIFIC':'CALCULATED')
        || !exact(star.brightness,['value','factStatus','profile','interpretationApproval']) || star.brightness.profile!==profile.schoolId
        || star.brightness.interpretationApproval!=='UNRESOLVED_D1' || !['UNSOURCED','SCHOOL_SPECIFIC'].includes(star.brightness.factStatus)
        || star.brightness.factStatus==='UNSOURCED' && star.brightness.value!==null) throw Error();
    }
    if (typeof d.name!=='string' || !d.name || !Array.isArray(d.facts.stars)) throw Error();
    for (const id of ids) {
      const u = data.units[id];
      if (!exact(u,['id','starId','palaceId','disposition','statement','condition','exclusion','source','applicability','nodeEvidence','cautions','status']) || u.id !== id || u.palaceId !== d.palaceId || !statuses.has(u.applicability.result) || !sectionFor(u)
        || !exact(u.status,['sourceFidelity','editorialRelease','traditionalValidation','sourceAuthentication','rights'])
        || u.status.sourceFidelity!=='NOT_REVIEWED' || u.status.sourceAuthentication!=='UNRESOLVED' || u.status.rights!=='UNRESOLVED'
        || u.status.editorialRelease !== 'WITHHELD' || u.status.traditionalValidation !== 'NONE'
        || ![null,undefined].includes(u.statement.clause) && typeof u.statement.clause!=='string'
        || ![null,undefined].includes(u.statement.gloss) && typeof u.statement.gloss!=='string'
        || typeof u.source.sourceRef?.path !== 'string' || typeof u.source.sourceRef?.pointer !== 'string' || !u.source.evidence.path || !/^[a-f0-9]{64}$/.test(u.source.evidence.lfSha256)) throw Error();
      if (!Object.keys(u.applicability).every(k=>['result','intrinsicResult','conventions','nonDecisiveConventions','errors','determiningNodes','unresolved','maskedUnresolved','alternatives','uncomputableAlternatives','peers','cellDisputeRefs'].includes(k))
        || !exact(u.source,['sourceRef','evidence','statementStatus','nodeProvenance','conditionRef','exclusionRef'])
        || !exact(u.source.evidence,['path','startLine','endLine','lfSha256','hashMethod'])) throw Error();
      if (u.applicability.peers.some(p=>!Object.hasOwn(data.relations,p.relationRef))) throw Error();
      if (u.applicability.cellDisputeRefs.some(ref => !Object.hasOwn(data.disputes,ref))) throw Error();
    }
    if (!Array.isArray(d.sections) || new Set(d.sections.map(s=>s.kind)).size !== d.sections.length) throw Error();
    for (const kind of sections) {
      const expected = ids.filter(id => kind === 'conditions' || sectionFor(data.units[id]) === kind);
      const actual = d.sections.find(s=>s.kind===kind)?.citedUnits ?? [];
      if (JSON.stringify(expected)!==JSON.stringify(actual)) throw Error();
    }
    if (d.sections.some(s=>!sections.includes(s.kind)) || JSON.stringify(d.absentSections)!==JSON.stringify(sections.filter(k=>!d.sections.some(s=>s.kind===k)))) throw Error();
    if (Object.keys(data.formations).sort().join('|') !== [...d.formationRefs].sort().join('|')) throw Error();
    for (const f of Object.values(data.formations)) if (typeof f.label!=='string' || typeof f.text!=='string' || !['UNRESOLVED','DOES_NOT_APPLY','NOT_EVALUABLE','EXCLUDED'].includes(f.applicability.result) || f.publication!=='WITHHELD' || f.sourceAuthentication!=='UNRESOLVED' || f.rights!=='UNRESOLVED'
      || !exact(f.readiness,['research','owner']) || f.readiness.owner!=='UNRESOLVED' || f.readiness.research!=='SOURCE_SCOPED_PROPOSAL') throw Error();
    if (d.crossRefs.some(r=>!Object.hasOwn(PALACE_LABELS,r.palaceId) || r.citedUnits.some(id=>!ids.includes(id)))) throw Error();
    return data;
  } catch { return {state:'invalid_response'}; }
}
