import {appendPreparedSupportingCohort} from './supportingPreparedCohort.js';
import {SUPPORTING_FIVE_CORE,SUPPORTING_LOC_RING_1,SUPPORTING_LOC_RING_2,SUPPORTING_LOC_RING_3,SUPPORTING_Y_KIEP,SUPPORTING_VAN_TINH,SUPPORTING_COHORT_A,SUPPORTING_D_COMPLETION,SUPPORTING_INDIVIDUAL_SUCCESSORS,SUPPORTING_SOURCE_CLOSURE_1,SUPPORTING_SOURCE_CLOSURE_2,SUPPORTING_LUU_HA,SUPPORTING_KHOI_VIET_JOINT,SUPPORTING_TANBIEN_PAIRS_1,SUPPORTING_QUAN_PHU_1,SUPPORTING_TOAN_THU_TUONG_QUAN} from './supportingRegistrations.js';
import {appendPreparedCohortD} from './supportingCohortDAddition.js';
import {appendPreparedDaiHao} from './supportingDaiHaoAddition.js';
import {appendPreparedTruTho,appendPreparedCohortC} from './supportingPreparedAdditions.js';
// Shared by canonical build/review tools and trusted-base ledger validation.
// This adds a record; it never revises a historical record or grants a review.
import {parseStrictJson} from './starReleaseGates.js';
import {canonicalJson, sha256Hex} from './starContent.js';
import {buildSupportingPublicContent, contentDigestOf, supportingPublicContentProblems, SUPPORTING_STAR_IDS} from './supportingStarContent.js';
import {SUPPORTING_ADDITION_IDS, SUPPORTING_ADDITION_PATH, SUPPORTING_ADDITION_SHA256, SUPPORTING_ADDITION_SOURCE, SUPPORTING_C2_PATH, SUPPORTING_C2_SHA256, SUPPORTING_C2_SOURCE_IDS} from './supportingRegistrations.js';

import {C2_IDS, deriveC2Records} from './supportingAdditionContent.js';

const fail = message => {throw new Error(`SUPPORTING_ADDITION_${message}`);};
const same = (a,b) => canonicalJson(a) === canonicalJson(b);
export function composeSupportingPacket(rawPacket, read) {
    if (rawPacket === null) return null;
    const base = parseStrictJson(rawPacket);
    if (base.libraryId !== 'supporting-stars-v1' || !same(base.records?.map(r=>r.starId), SUPPORTING_STAR_IDS)) fail('BASE_COHORT');
    const text = read(SUPPORTING_ADDITION_PATH)?.replace(/\r\n/g,'\n');
    if (typeof text !== 'string' || sha256Hex(text) !== SUPPORTING_ADDITION_SHA256) fail('REGISTRATION_PIN');
    const addition = parseStrictJson(text);
    if (addition.schema !== 'b3.supporting-addition/1' || !same(addition.records?.map(r=>r.starId),SUPPORTING_ADDITION_IDS.slice(0,1))
        || !same(Object.keys(addition.sourceFiles ?? {}),['T1_QA']) || Object.hasOwn(base.sourceFiles ?? {},'T1_QA')) fail('COHORT');
    const source = addition.sourceFiles.T1_QA;
    // Check the whitelist before requesting any source read.
    if (source.path !== SUPPORTING_ADDITION_SOURCE) fail('SOURCE_PATH');
    const original = read(source.path)?.replace(/\r\n/g,'\n');
    if (typeof original !== 'string' || sha256Hex(original) !== source.fileLfSha256) fail('SOURCE_PIN');
    const visit = value => {
        if (!value || typeof value !== 'object') return;
        if (Object.hasOwn(value,'source')) {
            if (value.source !== 'T1_QA' || !Number.isInteger(value.startLine) || !Number.isInteger(value.endLine)
                || value.startLine < 1 || value.endLine < value.startLine || value.endLine > original.trimEnd().split('\n').length
                || sha256Hex(original.split('\n').slice(value.startLine-1,value.endLine).join('\n')) !== value.lfSha256) fail('LOCATOR');
        }
        Object.values(value).forEach(visit);
    };
    const records = addition.records.map(record => {
        if (record.recordId !== `supporting-stars-v1.${record.starId}` || base.records.some(r=>r.starId===record.starId)) fail('IDENTITY');
        visit(record);
        const publicContent = buildSupportingPublicContent(record);
        if (supportingPublicContentProblems(publicContent).length) fail('CONTENT');
        const {editorial,...claims} = record;
        const sourceRevision = sha256Hex(canonicalJson({record: {...claims,themes: claims.themes.map(({labelVi,...t})=>t)},sourceFiles:addition.sourceFiles}));
        return {...record,sourceFamilies:[source.family],sourceRevision,editorialVersion:editorial.version,
            publicContent,contentDigest:contentDigestOf(publicContent)};
    });
    const c2Text = read(SUPPORTING_C2_PATH)?.replace(/\r\n/g,'\n');
    if (typeof c2Text !== 'string' || sha256Hex(c2Text) !== SUPPORTING_C2_SHA256) fail('C2_REGISTRATION_PIN');
    const c2 = parseStrictJson(c2Text);
    if (c2.schema !== 'b3.supporting-star-additions/1' || c2.libraryId !== base.libraryId || c2.version !== 1
        || c2.basePacketLfSha256 !== sha256Hex(rawPacket.replace(/\r\n/g,'\n'))
        || !same(c2.records?.map(r=>r.starId), C2_IDS) || !same(Object.keys(c2.sourceFiles ?? {}), SUPPORTING_C2_SOURCE_IDS)
        || Object.keys(c2.sourceFiles).some(id=>Object.hasOwn(base.sourceFiles ?? {},id)||Object.hasOwn(addition.sourceFiles,id))) fail('C2_COHORT');
    const authored = c2.records.map(({publicContent,contentDigest,editorialVersion,sourceRevision,...record})=>record);
    const c2Records = deriveC2Records(authored,c2.sourceFiles,read);
    if (!same(c2.records,c2Records)) fail('C2_DERIVATION');
    const prepared = appendPreparedTruTho({...base,sourceFiles:{...base.sourceFiles,...addition.sourceFiles,...c2.sourceFiles},records:[...base.records,...records,...c2Records]},read);
    const withDaiHao = appendPreparedDaiHao(JSON.parse(prepared),read);
    const withCohortC = appendPreparedCohortC(JSON.parse(withDaiHao),read);
    const withFive = appendPreparedSupportingCohort(JSON.parse(appendPreparedCohortD(JSON.parse(withCohortC),read)),read,SUPPORTING_FIVE_CORE);
    const withRing1 = appendPreparedSupportingCohort(JSON.parse(withFive),read,SUPPORTING_LOC_RING_1);
    const withRing2 = appendPreparedSupportingCohort(JSON.parse(withRing1),read,SUPPORTING_LOC_RING_2);
    const withRing3 = appendPreparedSupportingCohort(JSON.parse(withRing2),read,SUPPORTING_LOC_RING_3);
    const withYKiep = appendPreparedSupportingCohort(JSON.parse(withRing3),read,SUPPORTING_Y_KIEP);
    const withVanTinh = appendPreparedSupportingCohort(JSON.parse(withYKiep),read,SUPPORTING_VAN_TINH);
    const withA = appendPreparedSupportingCohort(JSON.parse(withVanTinh),read,SUPPORTING_COHORT_A);
    const withD = appendPreparedSupportingCohort(JSON.parse(withA),read,SUPPORTING_D_COMPLETION);
    const withIndividuals = appendPreparedSupportingCohort(JSON.parse(withD),read,SUPPORTING_INDIVIDUAL_SUCCESSORS);
    const withClosure1 = appendPreparedSupportingCohort(JSON.parse(withIndividuals),read,SUPPORTING_SOURCE_CLOSURE_1);
    const withClosure2 = appendPreparedSupportingCohort(JSON.parse(withClosure1),read,SUPPORTING_SOURCE_CLOSURE_2);
    const withLuuHa = appendPreparedSupportingCohort(JSON.parse(withClosure2),read,SUPPORTING_LUU_HA);
    const withKhoiViet = appendPreparedSupportingCohort(JSON.parse(withLuuHa),read,SUPPORTING_KHOI_VIET_JOINT);
    const withPairs = appendPreparedSupportingCohort(JSON.parse(withKhoiViet),read,SUPPORTING_TANBIEN_PAIRS_1);
    const withQuanPhu = appendPreparedSupportingCohort(JSON.parse(withPairs),read,SUPPORTING_QUAN_PHU_1);
    return appendPreparedSupportingCohort(JSON.parse(withQuanPhu),read,SUPPORTING_TOAN_THU_TUONG_QUAN);
}
