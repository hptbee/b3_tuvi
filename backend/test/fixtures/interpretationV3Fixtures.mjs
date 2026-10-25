// Manually authored SYNTHETIC contract data. No real review, release, domain mapping or human attestation.
export const LINE_HASH = 'edeaaff3f1774ad2888673770c6d64097e391bc362d7d6fb34982ddf0efd18cb'; // sha256('abc\n')
export const SPAN_HASH = 'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad'; // sha256('abc')
export const FILE = 'docs/knowledge/SYNTHETIC/source.txt';
export const locator = () => ({ file: FILE, startLine: 1, endLine: 1, hash: LINE_HASH, hashMethod: 'LF_LINE_SHA256' });
export const chartRef = () => ({ engineVersion: 'SYN.engine', schoolId: 'SYN.calc-school', calendarConvention: 'b3-vietnamese-utc7/v1', brightnessProfile: null, tuHoaTable: 'SYN.calc-table', chuMenhBy: 'yearChi', hourBranch: 7 });
export const context = () => ({
    sources: [{ sourceId: 'SYN.source', editionId: 'SYN.edition', witnessFamily: 'SYN.family' }, { sourceId: 'SYN.other', editionId: 'SYN.edition', witnessFamily: 'SYN.other-family' }],
    schools: [{ schoolId: 'SYN.school', schoolStatus: 'RESEARCH_ONLY' }, { schoolId: 'SYN.calc-school', schoolStatus: 'CALCULATING' }],
    schoolProfiles: [{ schoolId: 'SYN.school', profileId: 'SYN.table' }, { schoolId: 'SYN.calc-school', profileId: 'SYN.calc-table' }],
    engines: [{ engineVersion: 'SYN.engine', calendarConvention: 'b3-vietnamese-utc7/v1' }],
    nodeOrigins: [{ ruleCode: 'STAR_PRESENT', origin: 'SOURCE_STATED' }, { ruleCode: 'AND', origin: 'SOURCE_STATED' }, { ruleCode: 'OR', origin: 'SOURCE_STATED' }, { ruleCode: 'NOT', origin: 'SOURCE_STATED' },
        { ruleCode: 'OPPOSITE', origin: 'SOURCE_STATED' }, { ruleCode: 'SYN.school-rule', origin: 'SCHOOL_RULE', decisionRef: 'SYN.D1' },
        { ruleCode: 'SYN.convention', origin: 'PROJECT_CONVENTION', decisionRef: 'SYN.D2', alternativeRefs: [] }, { ruleCode: 'SYN.split', origin: 'EDITORIAL_SPLIT', decisionRef: 'SYN.split-decision' }],
    unitIds: ['SYN.peer'], relations: [{ fromUnitId: 'SYN.placement', type: 'qualifies', targetUnitId: 'SYN.peer', decisionRef: 'SYN.relation' }],
    decisions: [], applicability: [], units: [], temporalContexts: []
});
export const node = (patch = {}) => ({ op: 'star_present', target: 'menh', starId: 'tu_vi', origin: 'SOURCE_STATED', ruleCode: 'STAR_PRESENT', evidence: [locator()], ...patch });
export function placement() {
    return {
        unitId: 'SYN.placement', scope: 'STAR_PLACEMENT', anchors: { stars: [{ starId: 'tu_vi', role: 'host' }], palace: { functionPalaceId: 'menh' } },
        binding: { school: { schoolId: 'SYN.school', schoolStatus: 'RESEARCH_ONLY' }, sources: [{ sourceId: 'SYN.source', editionId: 'SYN.edition', locator: locator(), role: 'primary', witnessFamily: 'SYN.family' }], witnessIndependence: 'UNKNOWN' },
        statement: { valence: 'FAVOURABLE', domains: ['CHARACTER'], sourceStrength: { wording: 'SYN quoted qualifier', gloss: 'SYN literal gloss' }, timing: 'UNSPECIFIED', nature: 'TRADITIONAL_SYMBOLIC', editorialRefs: ['SYN.text'] },
        condition: node(), exclusion: null, relations: [], disputes: [],
        status: { sourceFidelity: 'NOT_REVIEWED', editorialRelease: { state: 'WITHHELD' }, traditionalValidation: 'NONE', sourceAuthentication: 'UNRESOLVED', rights: 'UNRESOLVED' },
        provenance: { packetRef: 'docs/knowledge/SYNTHETIC', recordId: 'SYN.record', contentDigest: 'a'.repeat(64) }
    };
}
export function identity() { const u = placement(); u.scope = 'STAR_IDENTITY'; u.unitId = 'SYN.identity'; delete u.anchors.palace; u.condition = null; return u; }
export function synthesis() { return { synthesisId: 'SYN.synthesis', scope: 'PALACE_SYNTHESIS', anchor: { palace: { functionPalaceId: 'menh' } }, chartRef: chartRef(), method: { methodId: 'NONE', sourceRefs: [] }, sections: [{ kind: 'favourable', citedUnits: ['SYN.placement'] }], crossRefs: [], gaps: [] }; }
export function synthesisContext(units = [placement()]) { return { ...context(), units, applicability: units.map(u => ({ unitId: u.unitId, result: 'APPLIES', chartRef: chartRef() })) }; }
