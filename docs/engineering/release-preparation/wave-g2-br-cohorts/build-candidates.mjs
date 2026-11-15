// Builds the wave-G2 cohort drafts (one candidates.authored.json per function palace) for the units of
// docs/knowledge/research/v3-p2-wave-g2-br-units, and one pre-registration review bundle per unit. Drafting only: no review, approval,
// registration or release decision is written here. Every source pin is computed from the committed bytes.
// The builder refuses a served string with a Han character, an internal code, a prediction finding, a rights word or over 4000 characters.
//   node docs/engineering/release-preparation/wave-g2-br-cohorts/build-candidates.mjs --write | --check
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { canonicalJson } from '../../../../backend/src/knowledge/stars/starContent.js';
import { releasePredictionFindings } from '../../../../backend/src/knowledge/stars/aiReleasePolicy.js';
import { PUBLIC_RIGHTS_WORDING } from '../../../../backend/src/knowledge/v3Release/v3Content.js';
import { PROVENANCE_NOTE_VI } from '../../../../backend/src/knowledge/stars/starContent.js';
import { SECTION_SCOPE_NOTICES } from '../../../../backend/src/knowledge/v3Release/sectionScopeNotices.js';
import { CONTRACTS, DECISION_INFO } from '../../../../backend/src/knowledge/semantics/domainContracts/contracts.js';
import { RUBRIC } from '../../../../scripts/release/prepare-ai-review.mjs';
import { PALACES } from '../../../knowledge/research/v3-p2-wave-g2-br-units/units.src.mjs';
import { EDITORIALS } from './editorials.mjs';

const ROOT = fileURLToPath(new URL('../../../../', import.meta.url));
const HERE = 'docs/engineering/release-preparation/wave-g2-br-cohorts/';
const raw = p => readFileSync(ROOT + p, 'utf8');
const lf = p => raw(p).replaceAll('\r\n', '\n');
const sha = t => createHash('sha256').update(t, 'utf8').digest('hex');
const J2 = 'docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt';
const RD = 'docs/knowledge/research/v3-p2-wave-g2-br-units/';
const lines = lf(J2).split('\n');
const span = n => ({ id: 'J2-' + n, path: J2, startLine: n, endLine: n, sha256: sha(lines[n - 1]), fullFileSha256: sha(lf(J2)), hashMethod: 'LF_SPAN_NO_TERMINAL_LF', original: lines[n - 1], sourceAuthentication: 'UNRESOLVED', rights: 'UNRESOLVED' });
const file = (id, path, role) => ({ id, path, sha256: sha(raw(path)), hashMethod: 'FULL_FILE_BYTES', role });
// Decision records (AUTHORITY_V2 lane). MDC-P2BR/1 has no record yet: its slot stays null until one is adopted and pinned.
const RECORDS = { 'MDC-D3/1': 'docs/planning/adoption/v2/M3-D3.ai-delegated.v2.json', 'MDC-P2SETS/1': 'docs/planning/adoption/v2/P2-SETS.ai-delegated.v2.json', 'MDC-P2BR/1': null };
const FIELDS = ['paragraphs', 'conditionVi', 'exclusionVi', 'cautionVi', 'detailVi', 'relationNoticeVi', 'attributionVi', 'sourceDisclosureVi'];
const HAN = /[㐀-鿿豈-﫿]/u, CODES = /\b(?:J2|MDC|P2|CO-1|EX-1|SCOPE-1|R-GRADE|KIAN|SISHA|KONG|HAO|B3-ADJ|D-1|D-3|D-8a?|L-10|W2|T1|CSI)\b/u;
export function lint(e) {
    const out = [];
    for (const f of FIELDS) for (const t of [e[f]].flat()) {
        if (typeof t !== 'string' || !t.trim()) out.push(`${f}: empty`);
        else {
            if (t.length > 4000) out.push(`${f}: ${t.length} characters`);
            if (HAN.test(t)) out.push(`${f}: Han character`);
            if (CODES.test(t)) out.push(`${f}: internal code`);
            if (PUBLIC_RIGHTS_WORDING.test(t.normalize('NFC'))) out.push(`${f}: rights wording`);
            const p = releasePredictionFindings(t); if (p.length) out.push(`${f}: prediction ${JSON.stringify(p)}`);
        }
    }
    return out;
}
const packetOf = palace => RD + PALACES[palace].file;
export function build(palace) {
    const pkt = packetOf(palace), packet = JSON.parse(lf(pkt));
    const lineSet = new Set();
    for (const u of packet.units) { lineSet.add(u.locator.line); u.exclusionArms.forEach(a => a.lines.forEach(l => lineSet.add(l.line))); }
    if (palace === 'tu_tuc') { lineSet.add(601); lineSet.add(604); }
    const contracts = [...new Set(packet.units.flatMap(u => u.blockers.map(k => DECISION_INFO[k].contractId)))];
    const sources = [...[...lineSet].sort((a, b) => a - b).map(span),
        file('P2-PACKET', pkt, 'frozen source unit packet (research only)'),
        file('P1-RELATIONS', 'docs/knowledge/research/v3-domain-rulings-p1/relations.json', 'runtime relations and separate cell-dispute signals'),
        file('P1-CONVENTIONS', 'docs/knowledge/research/v3-domain-rulings-p1/conventions.json', 'source convention registry'),
        file('P2-CONVENTIONS', 'docs/knowledge/research/v3-p2-ref001-star-specs/p2-conventions.json', 'frozen P2 alternatives'),
        file('EDITORIAL-POLICY', 'docs/tuvi/INTERPRETATION_EDITORIAL_POLICY.md', 'editorial qualifications'),
        file('P6-PRESENTATION', 'docs/knowledge/research/v3-p6-editorial-presentation/contract.authored.json', 'presentation contract'),
        file('BRIGHTNESS-CONTRACT', 'backend/src/knowledge/semantics/domainContracts/P2_DECISION_CONTRACT_BRIGHTNESS.md', 'MDC-P2BR/1 contract text (inactive: no adoption record)'),
        file('BRIGHTNESS-PROFILE', 'backend/src/data/brightness-profiles/w2-iztro-juan2.v1.json', 'J2 own brightness table'),
        file('BRIGHTNESS-IMPACT', 'docs/knowledge/research/d1-d6-brightness-decision/p2-impact.json', 'per-clause W2_FOLD_P2 seat analysis'),
        ...contracts.filter(c => RECORDS[c]).map(c => file(`DECISION-RECORD:${CONTRACTS.find(x => x.id === c).adoptionName}`, RECORDS[c], 'AI_DELEGATED_DOMAIN_DECISION record (AUTHORITY_V2)'))];
    const ALL = sources.map(s => s.id);
    return { schema: 'b3.v3-wave-editorial-candidates/2', cohortId: `wave-g2-br-${palace.replace('_', '-')}`,
        about: `Private draft editorial preparation for the wave-G2 ${palace} unit(s) (research packet ${pkt}). READY_PENDING_DECISION; a MDC-P2BR/1 key has no adoption record yet, so its adoptionRecordSha256s slot is null and the cohort cannot be built into the release until a record exists and the slot is filled (the editorial digest then changes). No editorial approval, registration or release decision.`,
        author: { kind: 'ai-agent', agent: 'claude', role: 'editorial-preparation', registeredEditorialReview: false },
        unitsRef: { path: pkt, sha256: sha(lf(pkt)) }, sources,
        candidates: packet.units.map(u => {
            const e = EDITORIALS[u.unitId];
            if (!e) throw Error('WAVE_G2_NO_EDITORIAL ' + u.unitId);
            const bad = lint(e.editorial); if (bad.length) throw Error(`WAVE_G2_TEXT ${u.unitId}: ${bad.join('; ')}`);
            if (e.polarity !== u.valence.toLowerCase()) throw Error('WAVE_G2_POLARITY ' + u.unitId);
            if (palace === 'tu_tuc' && !e.editorial.relationNoticeVi.includes(SECTION_SCOPE_NOTICES.tu_tuc.text)) throw Error('WAVE_G2_TU_TUC_NOTICE ' + u.unitId);
            const unitContracts = CONTRACTS.filter(x => u.blockers.some(k => DECISION_INFO[k]?.contractId === x.id));
            return { unitId: u.unitId, editorialVersion: `wave-g2-br-vi/1`,
                servedUnder: { decisions: [...u.blockers], adoptionRecordSha256s: unitContracts.map(x => RECORDS[x.id] ? sha(raw(RECORDS[x.id])) : null) },
                editorial: e.editorial, scope: 'STAR_PLACEMENT',
                anchors: { hostStarId: u.starId, functionPalaceId: u.palace, cohostStarIds: [], cohostMode: 'NAMED_IN_CONDITION' },
                sentenceMap: FIELDS.map(field => ({ field, sha256: sha(canonicalJson(e.editorial[field])), sourceIds: ALL })) };
        }) };
}
/** Pre-registration review bundle (b3.ai-review-bundle/1 field set). No digest exists before registration: the digest fields are null,
 *  so no review can bind to it; the canonical bundle is regenerated with scripts/release/prepare-ai-review.mjs --library v3 after
 *  registration and adoption. No review is executed here. */
export function bundle(palace, cohort, cand) {
    const packet = JSON.parse(lf(packetOf(palace))), u = packet.units.find(x => x.unitId === cand.unitId), e = cand.editorial;
    const publicContent = { starId: u.starId, palace: u.palace, cohostStarIds: [], polarity: u.valence.toLowerCase(), paragraphs: e.paragraphs, conditionVi: e.conditionVi,
        exclusionVi: e.exclusionVi, cautionVi: e.cautionVi, sourceExplanationVi: e.detailVi, relationNoticeVi: e.relationNoticeVi, attributionVi: e.attributionVi, sourceDisclosureVi: e.sourceDisclosureVi };
    const cited = [...new Set([u.locator.line, ...u.exclusionArms.flatMap(a => a.lines.map(l => l.line)), ...(palace === 'tu_tuc' ? [601, 604] : [])])].sort((a, b) => a - b);
    return { schema: 'b3.ai-review-bundle/1', preRegistration: true,
        notice: 'INTERNAL REVIEW MATERIAL - NOT PUBLICLY RELEASED. Pre-registration preparation only: the unit is not registered and its decision key(s) are not all adopted, so no content digest exists. No review was executed and no decision recorded. Do not review this file: regenerate the canonical bundle after registration.',
        policy: 'b3-release-policy/3', libraryId: 'v3-interpretation-units', unitId: u.unitId, contentDigest: null, sourceRevision: null, editorialVersion: null,
        currentEvaluation: { reasons: ['NOT_REGISTERED', ...u.blockers.filter(k => !RECORDS[DECISION_INFO[k].contractId]).map(k => `DECISION_NOT_ADOPTED:${k}`)], checks: { integrity: null, regression: null, aiVerification: false } },
        publicContent, provenanceDisclosureVi: PROVENANCE_NOTE_VI,
        definition: { unitId: u.unitId, scope: 'STAR_PLACEMENT', clause: u.clause, clauseSha256: sha(u.clause), anchors: cand.anchors, condition: u.condition, exclusion: u.exclusion,
            conventions: u.conventions, alternatives: u.alternatives, attributes: { valence: u.valence, domains: u.domains, sourceTiming: u.timing }, notComputable: u.notComputable, notes: u.notes,
            servedUnder: cand.servedUnder, sourceAuthentication: 'UNRESOLVED', rights: 'UNRESOLVED' },
        citations: cited.map(n => ({ ...span(n), sourceId: 'ziwei-quanshu-iztro-transcription', editionId: 'iztro-juan2-2f00e2ab0c80', witnessFamily: 'QING_IZTRO' })),
        rubric: RUBRIC,
        servingRules: ['Only the exact registered unit and digest may be served, with complete conditions, exclusions, adverse polarity and all disclosures.',
            'Brightness is evaluated only by MDC-P2BR/1 once adopted and pinned; until then the unit is UNRESOLVED.',
            'The server adds the canonical unverified-source disclosure; rights and reviewer provenance remain internal.'],
        next: 'Register the packet (coordinator), adopt and pin the decision record(s), rebuild, then run scripts/release/prepare-ai-review.mjs --library v3 and obtain a separately authorized independent registered review. This file is not a review.' };
}
const cohortPath = p => `${HERE}${p.replace('_', '-')}.candidates.authored.json`;
const bundlePath = id => `${HERE}review-bundles/${id.replaceAll(':', '_')}.prebundle.json`;
export function outputs() {
    const out = {};
    for (const palace of Object.keys(PALACES)) {
        const c = build(palace);
        out[cohortPath(palace)] = JSON.stringify(c, null, 1) + '\n';
        for (const cand of c.candidates) out[bundlePath(cand.unitId)] = JSON.stringify(bundle(palace, c, cand), null, 1) + '\n';
    }
    return out;
}
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
    const mode = process.argv[2]; if (!['--write', '--check'].includes(mode)) { console.error('Use --write or --check'); process.exit(2); }
    let stale = 0;
    mkdirSync(ROOT + HERE + 'review-bundles', { recursive: true });
    for (const [p, t] of Object.entries(outputs())) {
        if (mode === '--write') writeFileSync(ROOT + p, t);
        else { let cur = null; try { cur = lf(p); } catch {} if (cur !== t) { console.error('WAVE_G2_STALE ' + p); stale++; } }
    }
    console.log(`wave-G2 cohort drafts and pre-registration bundles ${mode === '--write' ? 'written' : 'checked'}`);
    if (stale) process.exit(1);
}
