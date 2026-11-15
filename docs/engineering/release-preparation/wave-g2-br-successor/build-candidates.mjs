// Builds the wave-G2 successor cohort drafts: one docs/engineering/release-preparation/wave-g2-br-<palace>/candidates.authored.json per
// CLEAN successor packet (the directory name is the cohort id, as v3Inputs.derivePreparedPalaceCohort reads it), and one pre-registration
// review bundle per clean unit. Same approach as the coordinator's wave-G2 builder (local commit 4c805d56): servedUnder cites the decision
// record of each contract in CONTRACTS order, MDC-P2BR/1 being the owner adoption record on the AUTHORITY_V2 lane
// (docs/planning/adoption/v2/P2-BR.adoption.v2.json, sha256 9311d01e...). The Vietnamese text is revision r2 (./editorials.mjs, revised after the 2026-11-15 editorial reviews),
// copied from the frozen wave-G2 draft (not edited). Drafting only: no review, approval, registration or release.
//   node docs/engineering/release-preparation/wave-g2-br-successor/build-candidates.mjs --write | --check
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { canonicalJson, PROVENANCE_NOTE_VI } from '../../../../backend/src/knowledge/stars/starContent.js';
import { SECTION_SCOPE_NOTICES } from '../../../../backend/src/knowledge/v3Release/sectionScopeNotices.js';
import { CONTRACTS, DECISION_INFO } from '../../../../backend/src/knowledge/semantics/domainContracts/contracts.js';
import { RUBRIC } from '../../../../scripts/release/prepare-ai-review.mjs';
import { PACKETS } from '../../../knowledge/research/v3-p2-wave-g2-br-successor/units.src.mjs';
import { EDITORIALS, SEAT_LINES, EXTRA_LINES } from './editorials.mjs';
import { lint } from '../wave-g2-br-cohorts/build-candidates.mjs';

const ROOT = fileURLToPath(new URL('../../../../', import.meta.url));
const HERE = 'docs/engineering/release-preparation/wave-g2-br-successor/';
const raw = p => readFileSync(ROOT + p, 'utf8');
const lf = p => raw(p).replaceAll('\r\n', '\n');
const sha = t => createHash('sha256').update(t, 'utf8').digest('hex');
const J2 = 'docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt';
const RD = 'docs/knowledge/research/v3-p2-wave-g2-br-successor/';
const lines = lf(J2).split('\n');
const span = n => ({ id: 'J2-' + n, path: J2, startLine: n, endLine: n, sha256: sha(lines[n - 1]), fullFileSha256: sha(lf(J2)), hashMethod: 'LF_SPAN_NO_TERMINAL_LF', original: lines[n - 1], sourceAuthentication: 'UNRESOLVED', rights: 'UNRESOLVED' });
const file = (id, path, role) => ({ id, path, sha256: sha(raw(path)), hashMethod: 'FULL_FILE_BYTES', role });
export const RECORDS = { 'MDC-D3/1': 'docs/planning/adoption/v2/M3-D3.ai-delegated.v2.json', 'MDC-P2SETS/1': 'docs/planning/adoption/v2/P2-SETS.ai-delegated.v2.json', 'MDC-P2BR/1': 'docs/planning/adoption/v2/P2-BR.adoption.v2.json' };
export const P2BR_RECORD_SHA256 = '9311d01e01c1bb05c9c1fa511863680bf9596c469feccdd1f42af7a9e8ee43da';
const RECORD_ROLE = { 'MDC-P2BR/1': 'owner adoption record (b3.owner-adoption/1, AUTHORITY_V2)' };
const FIELDS = ['paragraphs', 'conditionVi', 'exclusionVi', 'cautionVi', 'detailVi', 'relationNoticeVi', 'attributionVi', 'sourceDisclosureVi'];
export const cohortIdOf = palace => `wave-g2-br-${palace.replace('_', '-')}`;
export const CLEAN = Object.entries(PACKETS).filter(([, c]) => c.clean);
if (new Set(CLEAN.map(([, c]) => c.palace)).size !== CLEAN.length) throw Error('G2S_ONE_CLEAN_PACKET_PER_PALACE');

/** J2 lines one unit's public text rests on (r3): its locator and exclusion-arm lines, the Juan 2 position (and 閑) lines of its host
 *  star that state each grade the text names, the other-entry lines the text names, and J2:601 / J2:604 for Tử Tức. */
export function unitLines(u, palace) {
    const s = new Set([u.locator.line, ...u.exclusionArms.flatMap(a => a.lines.map(l => l.line)), ...(SEAT_LINES[u.starId] ?? []), ...(EXTRA_LINES[u.unitId] ?? [])]);
    if (palace === 'tu_tuc') { s.add(601); s.add(604); }
    return [...s].sort((a, b) => a - b);
}
/** J2 lines a cohort cites: the union of its units' lines. Equals the PREPARED_PALACE_SOURCES lines of the cohort. */
export function cohortLines(packet, palace) {
    return [...new Set(packet.units.flatMap(u => unitLines(u, palace)))].sort((a, b) => a - b);
}
export function build(fileName) {
    const cfg = PACKETS[fileName], pkt = RD + fileName, packet = JSON.parse(lf(pkt));
    if (sha(raw(RECORDS['MDC-P2BR/1'])) !== P2BR_RECORD_SHA256) throw Error('G2S_P2BR_RECORD_PIN');
    const contracts = CONTRACTS.filter(x => packet.units.some(u => u.blockers.some(k => DECISION_INFO[k]?.contractId === x.id)));
    const sources = [...cohortLines(packet, cfg.palace).map(span),
        file('P2-PACKET', pkt, 'frozen successor unit packet (research only)'),
        file('P1-RELATIONS', 'docs/knowledge/research/v3-domain-rulings-p1/relations.json', 'runtime relations and separate cell-dispute signals'),
        file('P1-CONVENTIONS', 'docs/knowledge/research/v3-domain-rulings-p1/conventions.json', 'source convention registry'),
        file('P2-CONVENTIONS', 'docs/knowledge/research/v3-p2-ref001-star-specs/p2-conventions.json', 'frozen P2 alternatives'),
        file('EDITORIAL-POLICY', 'docs/tuvi/INTERPRETATION_EDITORIAL_POLICY.md', 'editorial qualifications'),
        file('P6-PRESENTATION', 'docs/knowledge/research/v3-p6-editorial-presentation/contract.authored.json', 'presentation contract'),
        ...contracts.map(x => file(`DECISION-RECORD:${x.adoptionName}`, RECORDS[x.id], RECORD_ROLE[x.id] ?? 'AI_DELEGATED_DOMAIN_DECISION record (AUTHORITY_V2)'))];
    const FILES = sources.filter(x => !x.id.startsWith('J2-')).map(x => x.id);
    return { schema: 'b3.v3-wave-editorial-candidates/2', cohortId: cohortIdOf(cfg.palace),
        about: `Private draft editorial preparation for the wave-G2 successor ${cfg.palace} unit(s) (research packet ${pkt}). READY_PENDING_DECISION; servedUnder cites the decision record of each contract (MDC-P2BR/1: owner adoption record, AUTHORITY_V2). NOT registered by this file. No editorial approval, registration or release decision.`,
        author: { kind: 'ai-agent', agent: 'claude', role: 'editorial-preparation', registeredEditorialReview: false },
        unitsRef: { path: pkt, sha256: sha(lf(pkt)) }, sources,
        candidates: packet.units.map(u => {
            const e = EDITORIALS[u.unitId];
            if (!e) throw Error('G2S_NO_EDITORIAL ' + u.unitId);
            const bad = lint(e.editorial); if (bad.length) throw Error(`G2S_TEXT ${u.unitId}: ${bad.join('; ')}`);
            if (e.polarity !== u.valence.toLowerCase()) throw Error('G2S_POLARITY ' + u.unitId);
            if (cfg.palace === 'tu_tuc' && !e.editorial.relationNoticeVi.includes(SECTION_SCOPE_NOTICES.tu_tuc.text)) throw Error('G2S_TU_TUC_NOTICE ' + u.unitId);
            const unitContracts = CONTRACTS.filter(x => u.blockers.some(k => DECISION_INFO[k]?.contractId === x.id));
            // r3: each unit maps only the J2 lines its text rests on (no cohort-wide citation that supports nothing in this unit).
            const ids = [...unitLines(u, cfg.palace).map(n => 'J2-' + n), ...FILES.filter(id => !id.startsWith('DECISION-RECORD:') || unitContracts.some(x => id === `DECISION-RECORD:${x.adoptionName}`))];
            return { unitId: u.unitId, editorialVersion: 'wave-g2-br-vi/3',
                servedUnder: { decisions: [...u.blockers], adoptionRecordSha256s: unitContracts.map(x => sha(raw(RECORDS[x.id]))) },
                editorial: e.editorial, scope: 'STAR_PLACEMENT',
                anchors: { hostStarId: u.starId, functionPalaceId: u.palace, cohostStarIds: [], cohostMode: 'NAMED_IN_CONDITION' },
                sentenceMap: FIELDS.map(field => ({ field, sha256: sha(canonicalJson(e.editorial[field])), sourceIds: ids })) };
        }) };
}
/** Pre-registration review bundle (b3.ai-review-bundle/1 field set; null digests until registration). Not a review. */
export function bundle(fileName, cand) {
    const cfg = PACKETS[fileName], packet = JSON.parse(lf(RD + fileName)), u = packet.units.find(x => x.unitId === cand.unitId), e = cand.editorial;
    const publicContent = { starId: u.starId, palace: u.palace, cohostStarIds: [], polarity: u.valence.toLowerCase(), paragraphs: e.paragraphs, conditionVi: e.conditionVi,
        exclusionVi: e.exclusionVi, cautionVi: e.cautionVi, sourceExplanationVi: e.detailVi, relationNoticeVi: e.relationNoticeVi, attributionVi: e.attributionVi, sourceDisclosureVi: e.sourceDisclosureVi };
    return { schema: 'b3.ai-review-bundle/1', preRegistration: true,
        notice: 'INTERNAL REVIEW MATERIAL - NOT PUBLICLY RELEASED. Pre-registration preparation only: the unit is not registered, so no content digest exists. No review was executed and no decision recorded. Do not review this file: regenerate the canonical bundle after registration.',
        policy: 'b3-release-policy/3', libraryId: 'v3-interpretation-units', unitId: u.unitId, contentDigest: null, sourceRevision: null, editorialVersion: null,
        currentEvaluation: { reasons: ['NOT_REGISTERED'], checks: { integrity: null, regression: null, aiVerification: false } },
        publicContent, provenanceDisclosureVi: PROVENANCE_NOTE_VI,
        definition: { unitId: u.unitId, scope: 'STAR_PLACEMENT', clause: u.clause, clauseSha256: sha(u.clause), anchors: cand.anchors, condition: u.condition, exclusion: u.exclusion,
            conventions: u.conventions, alternatives: u.alternatives, attributes: { valence: u.valence, domains: u.domains, sourceTiming: u.timing }, notComputable: u.notComputable, notes: u.notes,
            servedUnder: cand.servedUnder, sourceAuthentication: 'UNRESOLVED', rights: 'UNRESOLVED' },
        citations: unitLines(u, cfg.palace).map(n => ({ ...span(n), sourceId: 'ziwei-quanshu-iztro-transcription', editionId: 'iztro-juan2-2f00e2ab0c80', witnessFamily: 'QING_IZTRO' })),
        rubric: RUBRIC,
        servingRules: ['Only the exact registered unit and digest may be served, with complete conditions, exclusions, adverse polarity and all disclosures.',
            'Brightness is evaluated only by MDC-P2BR/1#P2-BR at the trusted base.',
            'The server adds the canonical unverified-source disclosure; rights and reviewer provenance remain internal.'],
        next: 'Register the packet (coordinator), rebuild, then run scripts/release/prepare-ai-review.mjs --library v3 and obtain a separately authorized independent registered review. This file is not a review.' };
}
const cohortPath = palace => `docs/engineering/release-preparation/${cohortIdOf(palace)}/candidates.authored.json`;
const bundlePath = id => `${HERE}review-bundles/${id.replaceAll(':', '_')}.prebundle.json`;
export function outputs() {
    const out = {};
    for (const [f, cfg] of CLEAN) {
        const c = build(f);
        out[cohortPath(cfg.palace)] = JSON.stringify(c, null, 1) + '\n';
        for (const cand of c.candidates) out[bundlePath(cand.unitId)] = JSON.stringify(bundle(f, cand), null, 1) + '\n';
    }
    return out;
}
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
    const mode = process.argv[2]; if (!['--write', '--check'].includes(mode)) { console.error('Use --write or --check'); process.exit(2); }
    let stale = 0;
    for (const [p, t] of Object.entries(outputs())) {
        if (mode === '--write') {
            if (existsSync(ROOT + p) && lf(p) !== t && process.env.G2S_ALLOW_REWRITE !== '1') { console.error('G2S_FROZEN ' + p); stale++; continue; }
            mkdirSync(ROOT + p.slice(0, p.lastIndexOf('/')), { recursive: true }); writeFileSync(ROOT + p, t);
        } else { let cur = null; try { cur = lf(p); } catch {} if (cur !== t) { console.error('G2S_STALE ' + p); stale++; } }
    }
    console.log(`wave-G2 successor cohort drafts and pre-registration bundles ${mode === '--write' ? 'written' : 'checked'}`);
    if (stale) process.exit(1);
}
