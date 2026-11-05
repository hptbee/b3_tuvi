// SYNTHETIC fixtures for Supporting Star Knowledge V1 tests. The packet text below is invented placeholder prose (not
// research, not editorial, not a source reading); the reviewers and approvals are in-memory TEST FIXTURES with fixture
// ids. Nothing here is written to the repository, and none of it is a review decision.
import { GATES } from '../../src/knowledge/stars/starReleaseGates.js';
import {
    SUPPORTING_LIBRARY_ID, SUPPORTING_LIBRARY_SCHEMA, CANONICAL_SUPPORTING_STAR_IDS as SUPPORTING_STAR_IDS, buildSupportingPublicContent, contentDigestOf
} from '../../src/knowledge/stars/supportingStarContent.js';
import { getStarById } from '../../src/engine/starCatalog.js';
import { serialize, syncSupportingLedger } from '../../scripts/buildStarRelease.mjs';

export const AT = '2026-06-01T00:00:00Z';
export const ADDED = '2026-01-01T00:00:00Z';
export const ROLE_HOLDER = Object.freeze({ research_evidence: 'fixture-research', vietnamese_editorial: 'fixture-editor', rights_clearance: 'fixture-rights', owner_publication: 'fixture-owner' });
export const FIXTURE_REVIEWERS = Object.freeze([
    { reviewerId: 'fixture-research', displayName: 'Fixture research reviewer', roles: ['research_evidence'], kind: 'human' },
    { reviewerId: 'fixture-editor', displayName: 'Fixture editor', roles: ['vietnamese_editorial'], kind: 'human' },
    { reviewerId: 'fixture-rights', displayName: 'Fixture rights reviewer', roles: ['rights_clearance'], kind: 'human' },
    { reviewerId: 'fixture-owner', displayName: 'Fixture product owner', roles: ['product_owner'], kind: 'human' },
    { reviewerId: 'fixture-bot', displayName: 'Fixture AI agent', roles: ['research_evidence', 'vietnamese_editorial', 'rights_clearance', 'product_owner'], kind: 'ai_agent' }
].map((r) => Object.freeze({ ...r, githubLogin: r.reviewerId, addedBy: 'hptbee', addedAt: ADDED })));
export const reviewersText = (list = FIXTURE_REVIEWERS) => serialize({ schema: 'b3.authorized-reviewers/1', policy: 'TEST FIXTURE ONLY', reviewers: list });

const hex = (seed) => seed.repeat(64).slice(0, 64);

/** One synthetic record; `disputed` adds a flagging dispute on the classification and the first theme. */
export function syntheticRecord(starId, { disputed = starId === 'kinh_duong' } = {}) {
    const name = getStarById(starId).displayName;
    const record = {
        recordId: `${SUPPORTING_LIBRARY_ID}.${starId}`,
        starId,
        nameVi: name,
        nameHan: '星',
        aliases: starId === 'loc_ton' ? [{ name: `${name} (biến thể chính tả)`, kind: 'spelling', note: 'synthetic' }] : [],
        classification: { value: starId === 'thien_ma' ? 'trung_tinh' : 'sat_tinh', groupVi: starId === 'thien_ma' ? null : 'Nhóm thử nghiệm', evidence: [], confidence: 'LOW', disputed: false },
        sourceFamilies: ['fixture-source'],
        attributes: starId === 'loc_ton'
            ? { element: { values: ['Thổ'] }, dipper: { value: 'bac_dau' } }
            : starId === 'hoa_tinh' ? { transformation: { termVi: 'Biến thể thử nghiệm' } } : {},
        themes: [
            { key: 'fixture_favourable', labelVi: `Chủ đề cát thử nghiệm của ${name}`, polarity: 'favourable', conditional: true, evidence: [], confidence: 'LOW' },
            { key: 'fixture_unfavourable', labelVi: `Chủ đề hung thử nghiệm của ${name}`, polarity: 'unfavourable', conditional: false, evidence: [], confidence: 'MEDIUM' }
        ],
        conditions: [],
        disputedReadings: disputed ? [{ affects: ['classification'], editorialAffects: ['theme:fixture_unfavourable'], summaryEn: 'synthetic dispute' }] : [],
        excludedScopes: [],
        gaps: [],
        editorial: {
            overviewVi: `Đoạn tổng quan thử nghiệm về ${name}.`,
            favourableVi: [`Đoạn cát thử nghiệm về ${name}.`],
            unfavourableVi: [`Đoạn hung thử nghiệm về ${name}, giữ nguyên mức độ.`],
            conditionsVi: `Đoạn điều kiện thử nghiệm về ${name}.`,
            disputesVi: disputed ? [`Đoạn khác biệt nguồn thử nghiệm về ${name}.`] : [],
            limitationsVi: ['Đoạn giới hạn thử nghiệm: không phải luận giải lá số cá nhân.'],
            method: 'synthetic', sourceTextVisibleToAuthor: false, version: 'fixture-1'
        },
        status: { research: 'synthetic', secondReview: 'pending' },
        sourceRevision: hex('ab'),
        editorialVersion: 'fixture-editorial-1'
    };
    return withDerived(record);
}

/** Re-derives publicContent and contentDigest after an edit (what the packet assembler does). */
export function withDerived(record) {
    record.publicContent = buildSupportingPublicContent(record);
    record.contentDigest = contentDigestOf(record.publicContent);
    return record;
}

export const syntheticPacket = (records = SUPPORTING_STAR_IDS.map((starId) => syntheticRecord(starId))) => ({
    schema: SUPPORTING_LIBRARY_SCHEMA, libraryId: SUPPORTING_LIBRARY_ID, records
});
export const packetText = (packet = syntheticPacket()) => serialize(packet);

/** Ledger text synced to `packet` (text) where `edit({ ledger, entry, digestOf })` appends fixture decisions. */
export function ledgerText(packet, edit = () => {}) {
    const ledger = syncSupportingLedger(packet, null);
    const entry = (starId) => ledger.entries.find((e) => e.starId === starId);
    edit({ ledger, entry, digestOf: (starId) => JSON.parse(packet).records.find((r) => r.starId === starId).contentDigest });
    return serialize(ledger);
}
export const approval = (gate, digest, extra = {}) => ({ decision: 'approved', reviewerId: ROLE_HOLDER[gate], reviewedAt: AT, reviewedDigest: digest, note: 'test fixture', ...extra });
export const approveAll = (starIds) => ({ entry, digestOf }) => {
    for (const starId of starIds) for (const gate of GATES) entry(starId).gates[gate].push(approval(gate, digestOf(starId)));
};
