// Only the explicit local preview worker imports this module. Never mount on the public app.
import { createHash } from 'node:crypto';
import { isDeepStrictEqual } from 'node:util';
import { snapshotData } from '../../plainSnapshot.js';
import { convertB3 } from '../../../../calendar/b3Calendar.js';
import { calculateTuVi } from '../../../../engine/tuviRules.mjs';
import { normalizeChart } from '../../../../engine/normalizeChart.js';
import { validateChartInput } from '../../../../engine/chartInput.js';
import { DEFAULT_SCHOOL } from '../../../../engine/schoolProfile.js';
import { hourBranchIndex } from '../../../../engine/hourBranch.js';
import { loadWholeChartRuntime, buildWholeChartDossier } from '../wholeChartDossier.js';
import { createChartPreview } from './chartDto.js';
import { loadPalaceDossierRuntime, buildPalaceDossiers, validatePalaceDossiers, selectPalaceDossier } from '../palaceDossiers.js';
import { loadP2ExecutionCorpus } from '../p2Corpus.js';
import { prepareV3Chart, evaluateV3Batch } from '../applicability.js';
export const LOCAL_PROFILE = Object.freeze({ engineVersion: 'b3-normalized-natal-v1', schoolId: DEFAULT_SCHOOL.id,
    calendarConvention: 'b3-vietnamese-utc7/v1', brightnessProfile: null, tuHoaTable: 'RUNTIME_ENGINE', chuMenhBy: 'yearChi' });
const canonical = value => value && typeof value === 'object' ? Array.isArray(value) ? value.map(canonical)
    : Object.fromEntries(Object.keys(value).sort().map(k => [k, canonical(value[k])])) : value;
export function chartDigest(chart) {
    return createHash('sha256').update(JSON.stringify(canonical({ ...chart, input: { ...chart.input, name: '' } }))).digest('hex');
}
export function castLocalChart(input) {
    const parsed = validateChartInput(input); if (!parsed.ok) throw Error('INVALID_BIRTH_INPUT');
    const { day, month, year, hour, gender } = parsed.value, conversion = convertB3({day,month,year});
    if (!conversion.ok) throw Error('INVALID_CALENDAR_INPUT');
    const l = conversion.lunar;
    const tuviInfo = calculateTuVi(l.canIndex,l.chiIndex,l.lunarDay,l.lunarMonth,hourBranchIndex(hour),gender,l.isLeapMonth);
    return { lunarInfo:l, calendar:conversion.calendar, tuviInfo,
        normalizedChart: normalizeChart({tuviInfo,lunarInfo:l,input:{name:'',day,month,year,hour,gender}}) };
}
const metadata = new Set(['origin','originRef','ruleCode','evidence','conventions','withinConventions']);
const plain = node => node === null ? null : Object.fromEntries(Object.entries(node).filter(([k])=>!metadata.has(k)).map(([k,v]) =>
    [k,k==='items' ? v.map(plain) : k==='item' ? plain(v) : v]));
// AST inspection strings are lossless JSON chunks; never truncate source clauses to meet render budgets.
const treeText = tree => { if (!tree) return []; const text=JSON.stringify(plain(tree)); return Array.from({length:Math.ceil(text.length/1800)},(_,i)=>`AST ${i+1}: ${text.slice(i*1800,(i+1)*1800)}`); };
function dto(entry, result, present) {
    const u=entry.unit, source=entry.source, raw=entry.raw;
    const relations=result.peers;
    const text = raw ? `${u.statement.clause}\n${u.statement.gloss}` : source?.statement.meaningSummary ?? source?.evidence.filter(e=>e.role==='primary').map(e=>e.anchor).filter(Boolean).join('\n');
    if (!text) throw Error('MISSING_SOURCE_STATEMENT');
    const relatedUnitIds= [...new Set(relations.filter(p=>present.has(p.unitId)).map(p=>p.unitId))];
    const reasons=[...result.errors.map(e=>e.code), ...result.unresolved.map(n=>`${n.side}:${n.path}: ${n.blocker ?? n.reasonCode ?? 'UNRESOLVED'}`),
        ...relations.filter(p=>!present.has(p.unitId)).map(p=>`MISSING_ENCODING: ${p.unitId}`)];
    if (['NOT_EVALUABLE','UNRESOLVED','EXCLUDED','DOES_NOT_APPLY'].includes(result.result) && !reasons.length) reasons.push(`INTRINSIC_${result.intrinsicResult}`);
    return { id:u.unitId,status:result.result,text,polarity:u.statement.valence.toLowerCase(),
        conditions:treeText(u.condition),exclusions:treeText(u.exclusion),conventions:result.conventions,
        cautions:['Nội dung nghiên cứu nội bộ, chưa phát hành. Phát biểu truyền thống có điều kiện, không phải dự đoán chắc chắn.',
            'Nguồn chưa được xác thực; quyền sử dụng và thẩm định truyền thống chưa được xác nhận.',
            ...result.maskedUnresolved.map(n=>`MASKED ${n.side}:${n.path}: ${n.blocker ?? n.reasonCode ?? 'UNRESOLVED'}`),
            ...(!raw && !source?.statement.meaningSummary ? ['NO_ATOMIC_SUMMARY: chỉ hiển thị nguyên văn mốc dẫn nguồn, không tự bổ sung diễn giải.'] : []),
            ...(raw?.notes ? [raw.notes] : []), ...(source?.limitations ?? []),
            `statement.timing:${u.statement.timing}; kinRole:${u.statement.kinRole ?? 'UNSPECIFIED'}; nature:${u.statement.nature}`,
            ...(result.nonDecisiveConventions.length ? [`NON_DECISIVE_CONVENTIONS: ${result.nonDecisiveConventions.join(', ')}`] : []),
            ...(raw?.blockers ?? []), ...result.uncomputableAlternatives.map(a=>`${a.convention}: ${a.reasonCode}`)].filter((v,i,a)=>a.indexOf(v)===i),
        reasons,relatedUnitIds,...(relatedUnitIds.length ? {relationLabel:relations.map(p=>`${p.relationId}: ${p.relationType}/${p.relationStatus}/${p.peerEffect}/${p.availability}`).join('; ')} : {}),
        sources:u.binding.sources.map((s,i)=>({id:`${s.sourceId}:${i}`,label:`${s.sourceId} / ${s.editionId}`,citation:`${s.locator.file}:${s.locator.startLine}-${s.locator.endLine}`,
            locator:`${s.locator.hashMethod}:${s.locator.hash}`,evidence:[`witnessFamily:${s.witnessFamily}; independence:${u.binding.witnessIndependence}`,s.role]})) };
}
export function createLocalEvaluator(root) {
    const corpus=loadP2ExecutionCorpus(root), palaceRuntime=loadPalaceDossierRuntime(root,corpus), wholeRuntime=loadWholeChartRuntime(root,corpus,palaceRuntime), entries=new Map(corpus.entries.map(e=>[e.id,e]));
    return input => {
        const snap=snapshotData(input,{nodes:128,depth:5,keys:12,string:256});
        if (!snap.ok) throw Error('INVALID_REQUEST');
        const request=snap.value;
        if (!request || Object.keys(request).sort().join()!=='chartDigest,input,profile,selection') throw Error('INVALID_REQUEST');
        const {selection,profile}=request;
        const palaceRequest=selection?.kind==='palace',chartRequest=selection?.kind==='chart';
        if (!selection || Object.keys(selection).sort().join()!==(chartRequest?'chartId,kind':palaceRequest?'chartId,kind,palaceId':'chartId,palaceId,starId')
            || !Object.values(selection).every(v=>typeof v==='string'&&/^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/.test(v))
            || !isDeepStrictEqual(profile,LOCAL_PROFILE) || !/^[a-f0-9]{64}$/.test(request.chartDigest)) throw Error('IDENTITY_OR_PROFILE_MISMATCH');
        if (!request.input || Object.keys(request.input).sort().join()!=='day,gender,hour,month,year') throw Error('INVALID_BIRTH_INPUT');
        const cast=castLocalChart(request.input), chart=cast.normalizedChart;
        if (chartDigest(chart)!==request.chartDigest || chart.schoolId!==profile.schoolId) throw Error('CHART_IDENTITY_MISMATCH');
        const palace=chart.palaces.find(p=>p.functionId===selection.palaceId);
        if (!chartRequest&&(!palace || !palaceRequest&&!palace.stars.some(s=>s.starId===selection.starId && ['chinh_tinh','phu_tinh'].includes(s.category)&&corpus.packet.units.some(u=>u.starId===s.starId)))) throw Error('SELECTION_MISMATCH');
        const prepared=prepareV3Chart(chart,{...LOCAL_PROFILE,hourBranch:hourBranchIndex(chart.input.hour)});
        if (!prepared.valid) throw Error('CHART_PREPARATION_FAILED');
        if(chartRequest)return createChartPreview(buildWholeChartDossier(wholeRuntime,prepared.handle),selection,prepared.handle);
        if(palaceRequest){
            const bundle=buildPalaceDossiers(palaceRuntime,prepared.handle);
            if(!validatePalaceDossiers(bundle,palaceRuntime,prepared.handle).valid)throw Error('P4_DOSSIER_VALIDATION_FAILED');
            return selectPalaceDossier(bundle,selection);
        }
        const batch=evaluateV3Batch(corpus.entries.map(e=>e.handle),prepared.handle);
        if (!batch.valid) throw Error('BATCH_FAILED');
        const results=new Map(batch.results.map(r=>[r.unitId,r]));
        const selected=new Set(corpus.entries.filter(e=>e.unit.anchors.palace.functionPalaceId===selection.palaceId
            && e.unit.anchors.stars.some(s=>s.starId===selection.starId && s.role==='host')).map(e=>e.id));
        // Include explicit peer closure, never infer relationships from valence, adjectives or shared placement.
        for (const id of selected) for (const peer of results.get(id).peers) if (entries.has(peer.unitId)) selected.add(peer.unitId);
        const missing=new Map();
        for (const id of selected) for (const peer of results.get(id).peers) if (!entries.has(peer.unitId)) {
            if (!missing.has(peer.unitId)) missing.set(peer.unitId,[]);
            missing.get(peer.unitId).push({id,peer});
        }
        const present=new Set([...selected,...missing.keys()]);
        const units=[...selected].map(id=>dto(entries.get(id),results.get(id),present));
        for (const [id,refs] of missing) units.push({id,status:'NOT_EVALUABLE',polarity:'neutral',
            text:'Chưa có mã hóa thực thi cho đơn vị được nguồn quan hệ tham chiếu. Không có diễn giải thay thế.',
            conditions:[],exclusions:[],conventions:[],sources:[],
            cautions:['Đây là chẩn đoán thiếu mã hóa, không phải một đơn vị đã được đánh giá hay diễn giải mới.'],
            reasons:['MISSING_ENCODING_OR_BATCH_MEMBER','Rule E giữ trạng thái peer UNRESOLVED; không suy ra DOES_NOT_APPLY.'],
            relatedUnitIds:[...new Set(refs.map(r=>r.id))],relationLabel:refs.map(r=>`${r.peer.relationId}: ${r.peer.relationStatus}/${r.peer.peerEffect}`).join('; ')});

        const envelope={schemaVersion:'v3-preview/1',selection:{...selection},state:'ready',units};
        if (units.length>64 || units.some(u=>u.text.length>8000 || u.sources.length>8 || ['conditions','exclusions','conventions','cautions','reasons','relatedUnitIds'].some(k=>u[k].length>24||u[k].some(t=>t.length>2000)))
            || Buffer.byteLength(JSON.stringify(envelope))>256*1024) throw Error('RESPONSE_BUDGET_EXCEEDED');
        return envelope;
    };
}
