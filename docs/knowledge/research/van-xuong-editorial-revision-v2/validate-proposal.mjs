// Read-only proposal validation. No source authentication, human approval or publication operation.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { isDeepStrictEqual } from 'node:util';
import { buildSupportingPublicContent, contentDigestOf, supportingPublicContentProblems, SECTION_KEYS } from '../../../../backend/src/knowledge/stars/supportingStarContent.js';
import { sha256Hex, canonicalJson } from '../../../../backend/src/knowledge/stars/starContent.js';
import { parseStrictJson } from '../../../../backend/src/knowledge/stars/starReleaseGates.js';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../..');
export const PROPOSAL_PATH = 'docs/knowledge/research/van-xuong-editorial-revision-v2/EDITORIAL_PROPOSAL.json';
const PACKET = 'docs/knowledge/research/supporting-stars-v1/SUPPORTING_STARS.json';
const readText = relative => fs.readFileSync(path.join(ROOT, relative), 'utf8').replace(/\r\n/g, '\n');
const isObject = value => value !== null && typeof value === 'object' && !Array.isArray(value);
const equal = isDeepStrictEqual;
const BASE_FILES = {
  "docs/knowledge/research/supporting-stars-v1/SUPPORTING_STARS.json": "35400b8339b7b19e7a25b7888e318aed3bd6a15b788b7c8d44b32e245406f959",
  "docs/knowledge/research/supporting-stars-v1/inputs/editorial-vi.json": "ca5a79d4ed31979ab0b0ae6198fef5a58e6ccac3df8ec7a2377cf71d2ebbb877",
  "docs/knowledge/research/supporting-stars-v1/inputs/source-evidence.json": "bbc696b5546679f30abd7bab5ddfff6a92274316cb08cb02c1739dc065891670",
  "docs/knowledge/releases/supporting-stars-v1/review-ledger.json": "e85ffe5bc26d1ba7ce1debdbf1f927016a30f71b6c732b2a4c955b2e3c7ba507",
  "docs/knowledge/releases/star-library-v2/review-ledger.json": "c8d3de27b0ca0fae158578ff5aaea341ccca5a4ec7f882987602134cd833afcf",
  "docs/knowledge/releases/authorized-reviewers.json": "478b01c7ef04177d1114dcd0a5345e15bd57f7178879a1b5b1db75e236d644b3",
  "backend/src/knowledge/stars/supporting-star-release.v1.json": "6dbff3324ea4f2b43c3390744e7854e4abd45f4a5cd7280487c9658ebcb4b0d5",
  "backend/src/knowledge/stars/star-release.v2.json": "90ecbcd531c8646261ec3cb9bfea8aee25bf677d12fc08b1eda63d9324aa7996",
  "docs/knowledge/sources.json": "15749672a8a7781db4ae6c8ccbdf06f58fe0b78f268e71f5eaa396c62b503671"
};
const ORIGINAL = {
  "recordId": "supporting-stars-v1.van_xuong",
  "starId": "van_xuong",
  "contentDigest": "3373bf190a4ef073fd17becb41ec1dd491e7ca3e54172cc09182ee7adf8910b3",
  "sourceRevision": "eafa0040a6a6d0e2cd1d10f2615159645dd5948b0799a6b034b3078d50a4ed5d",
  "editorialVersion": "supporting-stars-v1.editorial.2"
};
// These protect reviewed wording against regression; they do not interpret arbitrary Vietnamese.
const WORDING_PINS = {
  "overviewVi": "995ee97519edfff20a70e1e40286b34efd6f229c7cf33d78dc3c534ad615dee5",
  "favourableVi": "f252de5cb92a83dbc3feecc54aef7a6f7a95f92ed2f0c2e9f322493245889fa0",
  "unfavourableVi": "7321eafe67c0359253053525110f343ad6aecb55b5de1b9c74c1cfc69a7a17d7",
  "limitationsVi": "90f745b63581171a83677caa9d02d0ae42c6af4c1786f1a1b4f36bbc05ac32b0"
};
// Explicit source-scope contract. It describes source commentary, never a runnable astrological rule.
const SCOPES = {
  "illness": {
    "subject": "van_xuong",
    "requirements": [
      "fallen",
      "alone",
      "malefics"
    ],
    "outcome": "illness_with_lifespan_extension_qualification",
    "evidence": [
      "illness"
    ]
  },
  "emptyFame": {
    "subject": "chang_qu_pair",
    "requirements": [
      "fallen_palace",
      "broken_by_yang_tuo_kong_jie"
    ],
    "outcome": "empty_fame",
    "evidence": [
      "empty-fame-qing",
      "empty-fame-ming"
    ]
  },
  "wandering": {
    "subject": "chang_qu_pair",
    "coStar": "pha_quan",
    "qingBranches": [
      "dan",
      "mao"
    ],
    "attack": "sat_yang_xung_pha",
    "mingBranchReading": "[午/寅?]卯",
    "mingBranchState": "UNRESOLVED",
    "outcome": "toil_wandering",
    "evidence": [
      "toil-qing",
      "toil-ming"
    ],
    "attackConjunctionState": "UNRESOLVED_NO_BOOLEAN_RULE"
  },
  "versatility": {
    "subject": "van_xuong",
    "coStar": "vu_khuc",
    "commentaryTerms": [
      "tu_mo",
      "mao",
      "dau",
      "ti",
      "hoi",
      "than_menh",
      "tam_phuong"
    ],
    "qingAdditionalTerms": [
      "khoa",
      "quyen",
      "loc"
    ],
    "mingAdditionalTerms": [],
    "conjunctionState": "UNRESOLVED_NO_BOOLEAN_RULE",
    "outcome": "learned_versatile",
    "evidence": [
      "versatile-qing",
      "versatile-ming"
    ]
  },
  "civilMilitary": {
    "subject": "van_xuong",
    "coStar": "vu_khuc",
    "context": "than_menh",
    "qingReading": "文正兼備",
    "mingReading": "文武兼備",
    "state": "TEXTUAL_VARIANT_NOT_ADJUDICATED",
    "evidence": [
      "civil-military-qing",
      "civil-military-ming"
    ]
  },
  "classification": {
    "value": "cat_tinh",
    "groupAttested": false,
    "groupVi": null,
    "decision": "OMIT_UNSUPPORTED_PUBLIC_GROUP_ASSERTION",
    "notConclusion": "NOT_PROOF_GROUP_IS_FALSE",
    "evidence": [
      "classification-1",
      "classification-2",
      "classification-3",
      "classification-4",
      "classification-5"
    ]
  }
};
const REFERENCES = [["toil-qing", "IZ3", 369, 369, "conditions[key=chang_qu_with_pha_quan_yin_mao]"], ["toil-ming", "W1_D", 178, 178, "conditions[key=chang_qu_with_pha_quan_yin_mao]"], ["illness", "W2", 388, 388, "themes[key=fallen_alone_illness]"], ["empty-fame-qing", "IZ3", 364, 364, "conditions[key=chang_qu_fallen_with_malefics]"], ["empty-fame-ming", "W1_D", 170, 170, "conditions[key=chang_qu_fallen_with_malefics]"], ["versatile-qing", "IZ3", 350, 350, "conditions[key=with_vu_khuc_versatile]"], ["versatile-ming", "W1_D", 155, 155, "conditions[key=with_vu_khuc_versatile]"], ["civil-military-qing", "IZ3", 353, 353, "conditions[key=with_vu_khuc_in_than_menh]"], ["civil-military-ming", "W1_D", 157, 157, "conditions[key=with_vu_khuc_in_than_menh]"], ["classification-1", "IZ3", 539, 539, "classification.evidence"], ["classification-2", "W1_H", 27, 27, "classification.evidence"], ["classification-3", "IZ3", 130, 130, "classification.evidence"], ["classification-4", "W2", 85, 85, "classification.evidence"], ["classification-5", "W1_K", 142, 143, "classification.evidence"]];
const TRACEABILITY = [
  {
    "finding": "V-02",
    "originalJsonPointers": [
      "/records/7/editorial/overviewVi",
      "/records/7/editorial/unfavourableVi"
    ],
    "candidateBindings": [
      "overview:0",
      "unfavourable:0",
      "unfavourable:1",
      "unfavourable:3"
    ],
    "scopeKeys": [
      "illness",
      "emptyFame",
      "wandering"
    ],
    "evidenceIds": [
      "toil-qing",
      "toil-ming",
      "illness",
      "empty-fame-qing",
      "empty-fame-ming"
    ],
    "disputeImpact": "PRESERVED_UNRESOLVED",
    "digestImpact": "CANDIDATE_ONLY_CHANGES",
    "scopeChange": "Remove generic adverse overview; retain illness, empty fame and Phá Quân toil separately. Keep pair/single-star distinctions, Qing Dần/Mão and unverified Ming branch/connective.",
    "sourceRevisionImpact": "NO_CANONICAL_UPDATE; evidence unchanged in this proposal",
    "humanReviewRequirement": "HUMAN_SOURCE_SCOPE_AND_VIETNAMESE_EDITORIAL_ASSESSMENT_REQUIRED; no approval granted",
    "evidenceBindings": {
      "toil-qing": [
        "overview:0",
        "unfavourable:3"
      ],
      "toil-ming": [
        "overview:0",
        "unfavourable:3"
      ],
      "illness": [
        "overview:0",
        "unfavourable:0"
      ],
      "empty-fame-qing": [
        "overview:0",
        "unfavourable:1"
      ],
      "empty-fame-ming": [
        "overview:0",
        "unfavourable:1"
      ]
    }
  },
  {
    "finding": "V-03",
    "originalJsonPointers": [
      "/records/7/editorial/favourableVi"
    ],
    "candidateBindings": [
      "favourable:1",
      "favourable:2"
    ],
    "scopeKeys": [
      "versatility",
      "civilMilitary"
    ],
    "evidenceIds": [
      "versatile-qing",
      "versatile-ming",
      "civil-military-qing",
      "civil-military-ming"
    ],
    "disputeImpact": "PRESERVED_UNRESOLVED",
    "digestImpact": "CANDIDATE_ONLY_CHANGES",
    "scopeChange": "Restore commentary terms, Qing-only Khoa–Quyền–Lộc and unresolved conjunction. Keep the separately attested civil/military variant separate; retain W2 general versatility.",
    "sourceRevisionImpact": "NO_CANONICAL_UPDATE; evidence unchanged in this proposal",
    "humanReviewRequirement": "HUMAN_SOURCE_SCOPE_AND_VIETNAMESE_EDITORIAL_ASSESSMENT_REQUIRED; no approval granted",
    "evidenceBindings": {
      "versatile-qing": [
        "favourable:1"
      ],
      "versatile-ming": [
        "favourable:1"
      ],
      "civil-military-qing": [
        "favourable:2"
      ],
      "civil-military-ming": [
        "favourable:2"
      ]
    }
  },
  {
    "finding": "V-04",
    "originalJsonPointers": [
      "/records/7/editorial/overviewVi",
      "/records/7/editorial/limitationsVi/2"
    ],
    "candidateBindings": [
      "overview:0",
      "limitations:2"
    ],
    "scopeKeys": [
      "classification"
    ],
    "evidenceIds": [
      "classification-1",
      "classification-2",
      "classification-3",
      "classification-4",
      "classification-5"
    ],
    "disputeImpact": "NO_NEW_CLASSIFICATION_OR_ADJUDICATION",
    "digestImpact": "CANDIDATE_ONLY_CHANGES",
    "scopeChange": "Omit unsupported categorical Vietnamese grouping from overview/limitation wording. Preserve cat_tinh, groupAttested:false and groupVi:null; no claim the modern convention is false.",
    "sourceRevisionImpact": "NO_CANONICAL_UPDATE; evidence unchanged in this proposal",
    "humanReviewRequirement": "HUMAN_SOURCE_SCOPE_AND_VIETNAMESE_EDITORIAL_ASSESSMENT_REQUIRED; no approval granted",
    "evidenceBindings": {
      "classification-1": [
        "overview:0",
        "limitations:2"
      ],
      "classification-2": [
        "overview:0",
        "limitations:2"
      ],
      "classification-3": [
        "overview:0",
        "limitations:2"
      ],
      "classification-4": [
        "overview:0",
        "limitations:2"
      ],
      "classification-5": [
        "overview:0",
        "limitations:2"
      ]
    }
  }
];
const BLOCKERS = {
  "V-01": "UNRESOLVED",
  "sourceImages": "NOT_AUTHENTICATED",
  "placementAndQA": "MISSING_EVIDENCE",
  "brightnessBranches": "UNRESOLVED",
  "rights": "HUMAN_CLEARANCE_REQUIRED",
  "humanGates": "NO_APPROVAL_GRANTED",
  "editorialPolicy": "ABSENT_FROM_MAIN_DEPENDS_ON_PR_182",
  "ownerTerminology": "OMISSION_PROPOSED_OWNER_DECISION_REQUIRED",
  "rightsNotes": "Availability, a software license and byte hashes do not clear underlying books, transcriptions, editions or images. Originality and attribution require authorized human assessment.",
  "editorialQuestions": [
    "How should the Qing/Ming commentary punctuation and conjunctions be understood?",
    "Does an authorized Vietnamese editor accept the omission-only terminology decision?",
    "What rights, attribution and historical-image restrictions apply before any successor activation?"
  ]
};
const TOP_KEYS = ["schema", "status", "publication", "canonicalActivation", "baseline", "original", "libraryId", "originalRecordIndex", "candidateEditorialVersion", "proposedEditorial", "scopes", "evidence", "filePins", "traceability", "remainingBlockers", "candidatePublicContent", "candidateContentDigest"];

export function loadProposal() { return parseStrictJson(readText(PROPOSAL_PATH)); }

/** Only four fixed editorial fields may differ, on a detached clone of the one original record. */
export function deriveCandidate(proposal, original) {
    if (!isObject(proposal?.proposedEditorial) || !equal(Object.keys(proposal.proposedEditorial).sort(), Object.keys(WORDING_PINS).sort())) throw new Error('Unexpected editorial field targeting');
    const record = structuredClone(original);
    record.editorial = { ...record.editorial, ...structuredClone(proposal.proposedEditorial) };
    const content = buildSupportingPublicContent(record);
    return { content, digest: contentDigestOf(content) };
}


/** Human-readable local proposal text; never a runtime/public payload or an approval. */
export function renderCandidateWording(proposal) {
    const header = '# Văn Xương — proposed wording for human review\n\n**PROPOSAL_ONLY — NOT PUBLICLY RELEASED.** AI-authored revision, not human source authentication or a publication grant.\n\nCandidate digest (unapproved): ' + proposal.candidateContentDigest + '\n\n';
    return header + proposal.candidatePublicContent.sections.map(section => '## ' + section.titleVi + '\n\n' + section.paragraphs.join('\n\n') + '\n').join('\n');
}

const locators = value => {
    const result = [];
    function visit(item) {
        if (Array.isArray(item)) item.forEach(visit);
        else if (isObject(item)) {
            if (['source', 'startLine', 'endLine', 'lfSha256'].every(key => Object.hasOwn(item, key))) result.push(item);
            Object.values(item).forEach(visit);
        }
    }
    visit(value); return result;
};
const lines = text => text.replace(/\r\n/g, '\n').replace(/\n$/, '').split('\n');

/** read is injectable only for isolated unit mutations; CLI has no input/output/root overrides. */
export function validateProposal(proposal, { read = readText } = {}) {
    const problems = [];
    const check = (condition, message) => { if (!condition) problems.push(message); };
    if (!isObject(proposal)) return ['Proposal must be an object'];
    try {
        check(equal(Object.keys(proposal).sort(), [...TOP_KEYS].sort()), 'Unsupported proposal fields');
        check(proposal.schema === 'b3.van-xuong-editorial-proposal/1', 'Unsupported proposal schema');
        check(proposal.status === 'PROPOSAL_ONLY' && proposal.publication === 'WITHHELD' && proposal.canonicalActivation === false, 'Proposal isolation must remain closed');
        check(proposal.baseline === '17740e17732b999b3690896dc0cf03f659fee72c', 'Unexpected baseline');
        check(proposal.libraryId === 'supporting-stars-v1' && equal(proposal.original, ORIGINAL) && proposal.originalRecordIndex === 7, 'Wrong original identity/digest/version');
        check(proposal.candidateEditorialVersion === 'van-xuong-editorial-proposal-v2.1', 'Unexpected proposal version');
        check(equal(proposal.filePins, BASE_FILES), 'Protected-input pins changed');
        for (const [file, hash] of Object.entries(BASE_FILES)) check(sha256Hex(read(file).replace(/\r\n/g, '\n')) === hash, 'Frozen/governance input changed: ' + file);
        const packet = parseStrictJson(read(PACKET));
        check(packet.schema === 'b3.supporting-star-library/1' && packet.libraryId === 'supporting-stars-v1' && packet.records.length === 12, 'Canonical library boundary changed');
        const original = packet.records[7];
        check(original.starId === 'van_xuong' && Object.entries(ORIGINAL).every(([key, value]) => original[key] === value), 'Canonical original record changed');
        check(original.classification.groupAttested === false && original.classification.groupVi === null, 'Classification uncertainty lost');
        check(equal(proposal.scopes, SCOPES), 'Source-specific scope/qualification contract changed');
        check(equal(proposal.traceability, TRACEABILITY), 'Finding/field/evidence traceability changed');
        check(equal(proposal.remainingBlockers, BLOCKERS), 'Unresolved human/source/policy blockers changed');
        const derivation = deriveCandidate(proposal, original);
        for (const [field, hash] of Object.entries(WORDING_PINS)) check(contentDigestOf(proposal.proposedEditorial[field]) === hash, 'Reviewed wording binding changed: ' + field);
        check(supportingPublicContentProblems(derivation.content).length === 0, 'Candidate content violates canonical schema/text limits');
        check(equal(derivation.content.sections.map(section => section.key), SECTION_KEYS), 'Required content section missing');
        check(equal(derivation.content.facts, original.publicContent.facts), 'Candidate structured facts changed');
        check(equal(proposal.proposedEditorial.limitationsVi.slice(0, 2), original.editorial.limitationsVi.slice(0, 2)), 'Unrelated limitations changed');
        check(equal(proposal.candidatePublicContent, derivation.content), 'Stored candidate content differs from canonical derivation');
        check(read(PROPOSAL_PATH.replace('EDITORIAL_PROPOSAL.json', 'PROPOSED_WORDING.md')) === renderCandidateWording(proposal), 'Human-readable wording differs from candidate');
        check(proposal.candidateContentDigest === derivation.digest && derivation.digest !== original.contentDigest, 'Candidate digest invalid or unchanged');
        const wording = canonicalJson(derivation.content).normalize('NFC').toLocaleLowerCase('vi');
        check(!/lục\s*cát|luc\s*cat/u.test(wording), 'Unsupported public group assertion returned');
        const evidence = proposal.evidence;
        check(Array.isArray(evidence) && evidence.length === REFERENCES.length && new Set(evidence.map(item => item.id)).size === REFERENCES.length, 'Required evidence set changed');
        const cited = locators(original);
        const registry = parseStrictJson(read('docs/knowledge/sources.json'));
        const sourceCache = new Map();
        for (const [id, source, startLine, endLine, recordReference] of REFERENCES) {
            const actual = evidence.find(item => item.id === id);
            const canonical = cited.find(item => item.source === source && item.startLine === startLine && item.endLine === endLine);
            const sourceFile = packet.sourceFiles[source];
            check(Boolean(actual && canonical && sourceFile), 'Missing existing evidence: ' + id);
            if (!actual || !canonical || !sourceFile) continue;
            const expected = { id, recordReference, ...canonical, path: sourceFile.path, sourceId: sourceFile.sourceId,
                editionId: sourceFile.editionId, family: sourceFile.family, witnessKind: sourceFile.witnessKind, fileLfSha256: sourceFile.fileLfSha256 };
            check(equal(actual, expected), 'Evidence binding changed: ' + id);
            if (!sourceCache.has(source)) sourceCache.set(source, lines(read(sourceFile.path)));
            const sourceLines = sourceCache.get(source);
            check(sha256Hex(sourceLines.join('\n')) === sourceFile.fileLfSha256, 'Source file hash mismatch: ' + source);
            check(sha256Hex(sourceLines.slice(startLine - 1, endLine).join('\n')) === canonical.lfSha256, 'Source span hash mismatch: ' + id);
            check(registry.sources.some(item => item.sourceId === sourceFile.sourceId), 'Unregistered source: ' + id);
        }
    } catch { problems.push('Malformed or unreadable proposal/canonical inputs'); }
    return [...new Set(problems)];
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
    try {
        if (process.argv.length !== 2) throw new Error('No CLI flags supported');
        const proposal = loadProposal();
        const problems = validateProposal(proposal);
        if (problems.length) { for (const problem of problems) console.error(problem); process.exitCode = 1; }
        else console.log(JSON.stringify({ status: 'PROPOSAL_ONLY', target: 'van_xuong', sourceLocatorsMatched: REFERENCES.length,
            candidateDigest: proposal.candidateContentDigest, canonicalDigestUnchanged: ORIGINAL.contentDigest, publication: 'WITHHELD', historicalAuthentication: 'NOT_EXECUTED' }));
    } catch { console.error('Proposal validation failed; no files were written.'); process.exitCode = 1; }
}
