// Shared builder for the batch-G3 brightness-gated palace cohorts (*-g3-cohort): Vietnamese editorial drafts for READY_PENDING_DECISION
// units of docs/knowledge/research/v3-p2-batch-g3-br-units, gated by MDC-P2BR/1#P2-BR (owner decision OD-D1D6-P2-01 + OD-D1D6-P2-01a;
// contract NOT ADOPTED, inactive). Drafting and pre-registration bundle preparation only: no review, approval, registration or release
// decision is written here, and nothing is published.
//
// Output 1, candidates.authored.json (schema b3.v3-wave-editorial-candidates/2, same layout as huynh-de-d2-cohort):
//   - sources: the J2 spans of the cohort, the fixed packet/convention/policy files, and one DECISION-RECORD:<adoptionName> per contract
//     the units wait on ONLY when that record file exists. The MDC-P2BR/1 record (P2-BR) does not exist on this branch, so it is listed in
//     `pendingDecisionRecords` instead and servedUnder.adoptionRecordSha256s omits it: v3Inputs.derivePreparedPalaceCohort therefore fails
//     closed (SERVED_UNDER / SOURCE_SCOPE) until the record lands and this file is regenerated (--write). That is intended.
// Output 2, review-bundle.draft.json: the established proposed-bundle shape (scripts/release/prepare-p2-palace-cohort.mjs proposedBundle)
//   with every field that can be computed without canonical registration. contentDigest / sourceRevision / editorialVersion stay null:
//   they are produced only by recordOf() inside derivePreparedPalaceCohort after registration. Never a review, never an approval.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { canonicalJson, RELEASE_POLICY } from '../../../backend/src/knowledge/stars/starContent.js';
import { BUNDLE_SCHEMA, RUBRIC } from '../../../scripts/release/prepare-ai-review.mjs';
import { AI_REVIEW_REPORT_SCHEMA, DIMENSIONS } from '../../../backend/src/knowledge/stars/aiReleasePolicy.js';
import { CONTRACTS, DECISION_INFO } from '../../../backend/src/knowledge/semantics/domainContracts/contracts.js';

export const ROOT = fileURLToPath(new URL('../../../', import.meta.url));
const raw = p => readFileSync(ROOT + p, 'utf8');
const lf = p => raw(p).replaceAll('\r\n', '\n');
const sha = t => createHash('sha256').update(t, 'utf8').digest('hex');
export const J2 = 'docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt';
// r2 successor packets (PR #629): registered convention ids; the two disputed units are split into *-disputed.json packets, never registered here.
export const PACKET_DIR = 'docs/knowledge/research/v3-p2-batch-g3-br-units-r2/';
export const FIELDS = ['paragraphs', 'conditionVi', 'exclusionVi', 'cautionVi', 'detailVi', 'relationNoticeVi', 'attributionVi', 'sourceDisclosureVi'];
// Candidate record paths per contract (owner adoption or AI-delegated, v1 or v2 lane). The first that exists is cited.
const RECORD_PATHS = {
    'MDC-P2SETS/1': ['docs/planning/adoption/v2/P2-SETS.ai-delegated.v2.json'],
    'MDC-P2BR/1': ['docs/planning/adoption/v2/P2-BR.adoption.v2.json', 'docs/planning/adoption/v2/P2-BR.ai-delegated.v2.json',
        'docs/planning/adoption/P2-BR.adoption.json', 'docs/planning/adoption/P2-BR.ai-delegated.json'],
};
const span = (n, lines) => ({ id: 'J2-' + n, path: J2, startLine: n, endLine: n, sha256: sha(lines[n - 1]), fullFileSha256: sha(lf(J2)), hashMethod: 'LF_SPAN_NO_TERMINAL_LF',
    original: lines[n - 1], sourceAuthentication: 'UNRESOLVED', rights: 'UNRESOLVED' });
const file = (id, path, role) => ({ id, path, sha256: sha(raw(path)), hashMethod: 'FULL_FILE_BYTES', role });
export const token = unitId => 'v3u-' + Buffer.from(unitId, 'utf8').toString('base64url');

// Shared Vietnamese sentences (no Han characters, no review / rights / activation status text).
export const BRIGHT_NOTE = 'Độ sáng (miếu, vượng, đắc, hãm) ở đây được đọc theo bảng độ sáng riêng của Toàn Thư tại cung chứa sao, không theo bảng Tân Biên hiển thị trên lá số; hai bảng có thể khác nhau. Ở những cung mà bảng của Toàn Thư không ghi rõ, chỉ ghi chữ “nhàn”, hoặc có ghi chép mâu thuẫn, lời luận không được hiển thị.';
// -vi/2 (editorial fix after second reviews): every grade claim is tied to a cited Juan 2 Mệnh-section position line (J2:334-338/341 Thiên
// Lương, J2:350-355 Thất Sát, J2:369-374 Phá Quân, J2:58-60 the 閑 lines), quoted in Hán-Việt; the tam hợp scope is stated publicly.
export const TABLE_NOTE = 'Độ sáng (miếu, vượng, đắc, hãm) ở đây được đọc theo các dòng vị trí của sao trong phần cung Mệnh của quyển 2 Toàn Thư (bản chép iztro), xét tại cung mà sao đang đóng, không theo bảng Tân Biên hiển thị trên lá số; hai nguồn có thể khác nhau. Ở cung mà các dòng ấy không ghi độ sáng, ghi là “nhàn cung”, hoặc ghi khác nhau, lời luận không được đưa ra.';
export const TAMHOP = 'Các sao ở hai cung tam hợp không được xét cho câu này; chỉ cung đang xét và cung xung chiếu được xét.';
// Phá Quân position lines (J2:369, 371, 373, 60), shared by the Nô Bộc and Thiên Di readings.
export const PQ_SEATS = 'Các dòng vị trí của Phá Quân trong phần cung Mệnh ghi “Tý Ngọ cung nhập miếu”, nên khi Phá Quân đứng một mình, chỉ cung Tý và Ngọ là nhập miếu.';
export const PQ_OTHER = 'Các dòng ấy cũng ghi Phá Quân “Thìn Tuất cung vượng địa” và “Dần Thân cung đắc địa”: ở Dần, Thìn và Tuất, Phá Quân không nhập miếu nên câu này không áp dụng. Cung Thân được ghi là đắc địa, nhưng phần cung Mệnh cũng ghi “Phá Quân tại Tỵ Thân vi nhàn cung”, nên độ sáng ở Thân chưa xác định và lời luận không được đưa ra.';
export const PQ_HAM = 'Các dòng vị trí ấy ghi “Mão Dậu cung hãm địa, dữ Liêm Trinh đồng độ”: Phá Quân hãm ở Mão và Dậu, nơi Phá Quân đồng cung Liêm Trinh.';
export const CAUTION = 'Đây là lời luận của sách cổ, không phải lời đoán chắc chắn. Câu này không xóa bỏ các lời luận khác, kể cả lời luận bất lợi, trong lá số.';
export const CAUTION_KIN = 'Đây là lời luận của sách cổ, không phải lời đoán chắc chắn về gia đình thực tế. Câu này không xóa bỏ các lời luận khác, kể cả lời luận bất lợi, trong lá số.';
export const NO_COND = 'Câu gốc không nêu điều kiện về tuổi, giới tính hay Tứ Hóa.';
export const disclosure = palaceVi => `Diễn giải theo sách cổ Tử Vi Đẩu Số Toàn Thư (quyển 2, phần cung ${palaceVi}), dựa trên bản chép iztro.`;

export function buildCohort({ cohortId, packetFile, palace, lines: cohortLines, candidates, about, editorialVersion }) {
    const UNITS = PACKET_DIR + packetFile;
    const packet = JSON.parse(lf(UNITS));
    const lines = lf(J2).split('\n');
    const keysOf = id => [...packet.units.find(u => u.unitId === id).blockers].sort();
    const used = CONTRACTS.filter(c => candidates.some(x => keysOf(x.unitId).some(k => DECISION_INFO[k]?.contractId === c.id)));
    const present = [], pending = [];
    for (const c of used) {
        const path = (RECORD_PATHS[c.id] ?? []).find(p => existsSync(ROOT + p));
        if (path) present.push({ contract: c, src: file(`DECISION-RECORD:${c.adoptionName}`, path, `Decision record for ${c.id} (pinned; active only on the trusted base)`) });
        else pending.push({ contract: c.id, id: `DECISION-RECORD:${c.adoptionName}`, candidatePaths: RECORD_PATHS[c.id] ?? [], status: 'NOT_PRESENT_ON_THIS_BRANCH' });
    }
    const sources = [...cohortLines.map(n => span(n, lines)),
        file('P2-PACKET', UNITS, 'frozen source unit'),
        file('P1-RELATIONS', 'docs/knowledge/research/v3-domain-rulings-p1/relations.json', 'runtime relations and separate cell-dispute signals'),
        file('P1-CONVENTIONS', 'docs/knowledge/research/v3-domain-rulings-p1/conventions.json', 'source convention registry'),
        file('P2-CONVENTIONS', 'docs/knowledge/research/v3-p2-ref001-star-specs/p2-conventions.json', 'frozen P2 alternatives'),
        file('EDITORIAL-POLICY', 'docs/tuvi/INTERPRETATION_EDITORIAL_POLICY.md', 'editorial qualifications'),
        file('P6-PRESENTATION', 'docs/knowledge/research/v3-p6-editorial-presentation/contract.authored.json', 'presentation contract'),
        ...present.map(p => p.src)];
    const ALL = sources.map(s => s.id);
    const out = candidates.map(c => {
        const keys = keysOf(c.unitId);
        const recs = used.filter(x => keys.some(k => DECISION_INFO[k]?.contractId === x.id)).map(x => present.find(p => p.contract.id === x.id)).filter(Boolean);
        return { unitId: c.unitId, editorialVersion, editorial: c.editorial, scope: 'STAR_PLACEMENT',
            servedUnder: { decisions: keys, adoptionRecordSha256s: recs.map(r => r.src.sha256) },
            anchors: { hostStarId: c.host, functionPalaceId: palace, cohostStarIds: [], cohostMode: 'NAMED_IN_CONDITION' },
            sentenceMap: FIELDS.map(field => ({ field, sha256: sha(canonicalJson(c.editorial[field])), sourceIds: ALL })) };
    });
    const authored = { schema: 'b3.v3-wave-editorial-candidates/2', cohortId, about,
        author: { kind: 'ai-agent', agent: 'claude', role: 'editorial-preparation', registeredEditorialReview: false },
        unitsRef: { path: UNITS, sha256: sha(lf(UNITS)) }, sources, pendingDecisionRecords: pending, candidates: out };
    const bundles = out.map(c => {
        const u = packet.units.find(x => x.unitId === c.unitId);
        const refs = sources.filter(s => s.id === 'P2-PACKET' || /^J2-\d+$/.test(s.id));
        return { schema: BUNDLE_SCHEMA,
            notice: 'DRAFT PRE-REGISTRATION PROPOSAL ONLY. Not a canonical current-content review bundle and not publication permission. The canonical digests do not exist yet (no registration, no MDC-P2BR/1 decision record). After both land, regenerate with scripts/release/prepare-p2-palace-cohort.mjs --write-bundles --cohort=' + cohortId + ', compare every field, and review only the canonical bundle.',
            policy: RELEASE_POLICY, libraryId: 'v3-interpretation-units', starId: token(c.unitId), recordId: 'v3-interpretation-units.' + token(c.unitId),
            contentDigest: null, sourceRevision: null, editorialVersion: null, editorialDraftSha256: sha(canonicalJson(c.editorial)),
            definitionPreview: { schema: 'b3.v3-publication-definition/1', unitId: u.unitId, scope: 'STAR_PLACEMENT', clause: u.clause, clauseSha256: sha(u.clause),
                anchors: c.anchors, condition: u.condition, exclusion: u.exclusion, conventions: u.conventions, alternatives: u.alternatives,
                attributes: { valence: u.valence, domains: u.domains, sourceTiming: u.timing }, encodeStatus: u.encodeStatus, blockers: u.blockers,
                notComputable: u.notComputable, exclusionArms: u.exclusionArms, notes: u.notes, sourceAuthentication: 'UNRESOLVED', rights: 'UNRESOLVED' },
            editorial: c.editorial, servedUnder: c.servedUnder, pendingDecisionRecords: pending, citations: refs, rubric: RUBRIC,
            witnesses: u.witnesses.map(w => ({ role: w.role, cast: w.cast, expectedDecided: w.expected, todayTree: w.todayTree, registeredToday: w.registeredToday, gradeLeaves: w.gradeLeaves })),
            currentEvaluation: { registered: false, canonicalEvaluation: null, releasePermission: 'NONE' },
            blockers: ['CANONICAL_REGISTRATION_PENDING', ...pending.map(p => `DECISION_RECORD_PENDING:${p.contract}`), 'W2_PROFILE_APPROVAL_PENDING (Q1f)', 'REGISTERED_EDITORIAL_REVIEWER_REQUIRED'],
            reportTemplate: { schema: AI_REVIEW_REPORT_SCHEMA, libraryId: 'v3-interpretation-units', starId: token(c.unitId), reviewedDigest: '<canonical contentDigest after registration>',
                profileId: '<actual registered reviewer>', model: '<actual registered model>', rubricVersion: RUBRIC.version, reviewedAt: '<actual review time>', decision: '<actual approved|rejected>',
                dimensions: Object.fromEntries(DIMENSIONS.map(k => [k, { verdict: '<actual verdict>', findings: [] }])), summary: '<actual review>', provenanceEvidence: '<actual independent session evidence>',
                unresolved: { sourceAuthentication: 'UNRESOLVED', rights: 'UNRESOLVED' } },
            next: 'Coordinator: register the packet (proposed patch in docs/engineering/release-preparation/g3-br-cohorts.PROPOSED_PATCHES.md), land the MDC-P2BR/1 decision record through the existing authority path, regenerate candidates.authored.json, run the canonical preparation, then obtain a genuine independent registered review of the canonical digest. A changed definition requires a fresh review. No release decision is provided here.' };
    });
    return { authored, bundles: { schema: 'b3.v3-g3-draft-review-bundles/1', cohortId, publication: 'WITHHELD', releaseDecisionsWritten: 0, reviewsWritten: 0, bundles } };
}
export function run(dir, cfg) {
    const mode = process.argv[2];
    if (!['--write', '--check'].includes(mode)) { console.error('Use --write or --check'); process.exit(2); }
    const { authored, bundles } = buildCohort(cfg);
    const outs = { 'candidates.authored.json': JSON.stringify(authored, null, 1) + '\n', 'review-bundle.draft.json': JSON.stringify(bundles, null, 1) + '\n' };
    let stale = 0;
    for (const [f, t] of Object.entries(outs)) {
        const target = fileURLToPath(new URL(f, dir));
        if (mode === '--write') writeFileSync(target, t);
        else if (!existsSync(target) || readFileSync(target, 'utf8').replaceAll('\r\n', '\n') !== t) { console.error(`G3_COHORT_STALE ${cfg.cohortId}/${f}`); stale++; }
    }
    const han = /[㐀-鿿豈-﫿]/u;
    for (const c of authored.candidates) for (const f of FIELDS) if (han.test(JSON.stringify(c.editorial[f]))) { console.error(`HAN_IN_PUBLIC_TEXT ${c.unitId} ${f}`); stale++; }
    console.log(`${cfg.cohortId} ${mode === '--write' ? 'written' : 'checked'}: ${authored.candidates.length} candidate(s); pending decision records: ${authored.pendingDecisionRecords.map(p => p.id).join(', ') || 'none'}`);
    if (stale) process.exit(1);
}
