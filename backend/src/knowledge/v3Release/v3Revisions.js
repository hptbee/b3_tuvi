// Text-only successor revisions. No mutation of a frozen source packet or prior report.
import {parseStrictJson} from '../stars/starReleaseGates.js';
import {readReport,aiReportPath,postPublicationReviewsFor,reportSha256Of,RELEASE_POLICY} from '../stars/aiReleasePolicy.js';
import {V3_LIBRARY_ID,V3_RECORD_IDS,recordOf,exact,equal,validPublicEditorial,EDITORIAL_FIELDS,digestOf} from './v3Content.js';
import {sha256Hex} from '../stars/starContent.js';
export const V3_REVISIONS_SCHEMA='b3.v3-editorial-revisions/1';
/**
 * Pre-publication editorial corrections recorded in code (like RECORDED_DELEGATIONS in aiReleasePolicy.js). A revision may
 * cite one of these instead of a recorded rejection: `motivatedBy: { kind: 'pre_publication_correction', correctionId }`.
 * It exists because the Owner directive of 2026-11-01 (MASTER_ROADMAP §M2 step 2) asks for the minimal source-faithful
 * revision of this unit under a NEW digest with a genuine fresh review, while the only review of the base digest is an
 * unrecorded approval and the former owner correction-path option (M1, OD-3) is deferred by the same directive.
 * Each correction is bound to one record and one base digest, may motivate exactly one revision, and is valid only while
 * the AI ledger records NO decision for that base digest (so no recorded approval or published text is ever replaced,
 * and a rejected digest keeps using the rejection path). It never carries a review: the corrected digest is withheld
 * until its own independent review is recorded. Adding an entry is a code change under CODEOWNERS.
 */
export const V3_CORRECTION_KIND='pre_publication_correction';
export const RECORDED_V3_CORRECTIONS=Object.freeze({
 'V3-CORR-01':Object.freeze({
  starId:'v3u-UDI6dnVfa2h1Yzp0aGllbl9kaToy',
  baseDigest:'8eb8605e1f5c60d61f2319ef2d59843fd557dd63281a641c34c82fde27e9f538',
  basis:'Owner directive 2026-11-01, docs/planning/MASTER_ROADMAP.md M2 step 2: make the minimal source-faithful Vietnamese editorial revision if necessary, register a new digest, and obtain a genuine fresh review; previous approval cannot be reused for changed bytes. M1 (including the owner correction-path option OD-3) is deferred by the same directive.',
  defects:Object.freeze(['relationNoticeVi serves internal vocabulary to readers ("hai đơn vị", "một danh tính")','editor-directive sentences served as reader text (cautionVi "Giữ nguyên…", exclusionVi "Không thêm…; không suy rộng…")','detailVi uses "sao chủ quản" and "Đuôi"; paragraphs narrow the clause to "hoàn cảnh ra ngoài" and do not render 靜守']),
  unrecordedReviewReportSha256:'30a2be6345eca107791fa3785419f3b2c1e78552fa1e47b1ca8ab85a98e2d007',
  statement:'The unrecorded Sprint AB approval of the base digest is history only: it is never recorded as a release decision and never transfers to the corrected digest.',
  recordedBy:Object.freeze({kind:'ai-agent',agent:'claude-code',model:'claude-opus-5-5'})
 }),
 'V3-CORR-02':Object.freeze({
  starId:'v3u-UDI6dHVfdmk6ZGllbl90cmFjaDox',
  baseDigest:'5aa671119646d2f398b2354b5508a1f67b333976329eb87d5ede80d6f07d0360',
  basis:'Bundle serving rule and editorial policy section 7: a relation disclosure must not quote an unreleased peer clause. The base digest was approved, but the approval was not recorded because of this defect (docs/engineering/release-preparation/dien-trach-batch4-cohort/RELEASE_RECORD.md); the ledger holds no decision for it.',
  defects:Object.freeze(['relationNoticeVi quotes the unreleased pair clauses of the Tu Vi entry (with Pha Quan; with Thien Tuong)']),
  unrecordedReviewReportSha256:'eb8c7ac94f9fee127ee6ccba27a8aa4c589faa0d538ee2ec32a0a0b9e0baca90',
  statement:'The unrecorded approval of the base digest is history only: it is never recorded as a release decision and never transfers to the corrected digest.',
  recordedBy:Object.freeze({kind:'ai-agent',agent:'claude-code',model:'claude-opus-5-5'})
 }),
 'V3-CORR-03':Object.freeze({
  starId:'v3u-UDI6dGhpZW5fbHVvbmc6ZGllbl90cmFjaDox',
  baseDigest:'36fbf4f1ec5bd1a9b4724d404a4220854442d0cb0a528bd5d7513e75a332caf0',
  basis:'Bundle serving rule and editorial policy section 7: a relation disclosure must not quote an unreleased peer clause. The base digest was approved, but the approval was not recorded because of this defect (docs/engineering/release-preparation/dien-trach-batch4-cohort/RELEASE_RECORD.md); the ledger holds no decision for it.',
  defects:Object.freeze(['relationNoticeVi quotes the unreleased Thien Co entry clause J2:767 for the same pair']),
  unrecordedReviewReportSha256:'6c09c9f495697297b155ec69d11da63cb71538dd73b208ae894c221b3697c0f3',
  statement:'The unrecorded approval of the base digest is history only: it is never recorded as a release decision and never transfers to the corrected digest.',
  recordedBy:Object.freeze({kind:'ai-agent',agent:'claude-code',model:'claude-opus-5-5'})
 }),
 'V3-CORR-04':Object.freeze({
  starId:'v3u-UDI6dHVfdmk6aHV5bmhfZGU6MQ',
  baseDigest:'e975b5e9f96d8a56612149ece115ccc7faca972f9bc3cedde23c0043729c994b',
  basis:'Open CROSS_TEXT dispute DSP-05 (docs/knowledge/research/contextual-stars-v1/PILOT.md) says the J2 image must not be presented as the only reading. The base digest was approved, but that approval was not recorded (docs/engineering/release-preparation/huynh-de-batch1-cohort/RELEASE_RECORD.md); the ledger holds no decision for it.',
  defects:Object.freeze(['the reading does not disclose that it is not the only reading of this cell (DSP-05)']),
  unrecordedReviewReportSha256:'116441a7dfe97fc215d9ad3668aa2b186680cfe48e2d21514ab4ce0ecd92e1f9',
  statement:'The unrecorded approval of the base digest is history only: it is never recorded as a release decision and never transfers to the corrected digest.',
  recordedBy:Object.freeze({kind:'ai-agent',agent:'claude-code',model:'claude-opus-5-5'})
 })
});
/**
 * Post-release corrections (AI-delegated QA authority, docs/planning/adoption/AI-QA-POST-RELEASE-01.decision.md). A
 * revision may cite `motivatedBy: { kind: 'post_release_correction', findingId }` when the base digest HAS a recorded
 * decision (typically an approval) and an independent, fresh QA review of that exact digest confirmed a defect. Each entry
 * binds one record, the reviewed (base) digest, the committed QA report path and the LF sha256 of its bytes; the report must
 * parse as `b3.v3-qa-finding/1` with verdict `defect_confirmed` for that record and digest, by a registered AI model. A QA
 * finding is not an editorial rejection: it is never written to the AI ledger and never shops a verdict on the approved
 * digest. The base approval stays as history for the base digest only; the corrected digest is withheld until its own
 * fresh editorial review is recorded. While the base digest is current, a listed finding withholds it (V3_QA_FINDING_OPEN,
 * purely subtractive). Adding an entry is a code change under CODEOWNERS.
 */
export const V3_POST_RELEASE_KIND='post_release_correction';
export const V3_QA_FINDING_SCHEMA='b3.v3-qa-finding/1';
export const V3_QA_FINDING_BASIS='docs/planning/adoption/AI-QA-POST-RELEASE-01.decision.md';
export const qaFindingReportPath=(starId,digest)=>`docs/knowledge/releases/${V3_LIBRARY_ID}/qa-findings/${starId}-${digest.slice(0,12)}-qa1.json`;
// decisionKey (optional): the adopted decision whose required source a correction under this finding may add (OD-REL-HD-01).
// It is stored only when given, so the existing entries are unchanged.
const DEFAULT_QA_RECORDER=Object.freeze({kind:'ai-agent',agent:'claude-code',model:'claude-opus-5-5'});
const qaEntry=(starId,reviewedDigest,reportSha256,defects,decisionKey,recordedBy=DEFAULT_QA_RECORDER)=>Object.freeze({starId,reviewedDigest,reportPath:qaFindingReportPath(starId,reviewedDigest),reportSha256,
 defects:Object.freeze(defects),basis:V3_QA_FINDING_BASIS,recordedBy:Object.freeze(recordedBy),...(decisionKey===undefined?{}:{decisionKey})});
export const RECORDED_V3_QA_FINDINGS=Object.freeze({
 // P2:thien_tuong:dien_trach:1 (released, approved digest 31e58f5b…)
 'V3-QA-01':qaEntry('v3u-UDI6dGhpZW5fdHVvbmc6ZGllbl90cmFjaDox','31e58f5bd0e43b223cf7344c521b006dd8cbc8f15bdf7fd36a0e0803c0dcb0b5','1fd2b2e2cc141ee94118b5b24a15f3ca52b32a275b0c2507d4ed6f9ec0b5970b',
  ['relationNoticeVi quotes and glosses the unreleased Tu Vi entry pair clause J2:766 (with Thien Tuong)']),
 // M3:menh:thien_dong:04a (approved digest ffd4ac61…, already withheld by V3_PUBLIC_RIGHTS_WORDING)
 'V3-QA-02':qaEntry('v3u-TTM6bWVuaDp0aGllbl9kb25nOjA0YQ','ffd4ac612b206402bc3e7bc686dc950b637ff85bb57c2bbb1e966e51549bb22b','ed203795a79606160c73154138506531c7a6a93bd818e8c5d6fa965caf65e879',
  ['sourceDisclosureVi serves internal rights status to readers (V3_PUBLIC_RIGHTS_WORDING)']),
 // P2:luu_ha:menh:1 (released, approved digest 7347ad93…). One earlier QA review refuted the defect; its report is kept
 // at docs/engineering/release-preparation/supporting-contextual-qa/ (not listed). This tie-break review confirmed it.
 'V3-QA-03':qaEntry('v3u-UDI6bHV1X2hhOm1lbmg6MQ','7347ad93e6bde088611d8dcf1ffe16cb80611e4e7ee73cc5553f06c8efef9b00','dad49fb356cc21ed929a2afbd4ec9e0f75042aaf2d62ba10587a5cbf40d4d4ec',
  ['relationNoticeVi is byte-identical to the withheld P2:pha_toai:menh:1 notice and implies the unreleased favourable §3.55 Lưu Hà–Phá Toái reading (release audit leak-static)']),
 // P2:luu_ha:menh:2 (released, approved digest a17f4f21…)
 'V3-QA-04':qaEntry('v3u-UDI6bHV1X2hhOm1lbmg6Mg','a17f4f219f6dccfad0826ecb1aaba3b9466a6a3112c9abfd861c303135014322','37fc78f4e622b5ed0af601ece3a28953b6dfa8e1b8e5ecf7678ef5a2f6af260e',
  ['relationNoticeVi is byte-identical to the withheld P2:pha_toai:menh:1 notice and implies the unreleased favourable §3.55 Lưu Hà–Phá Toái reading (release audit leak-static)']),
 // Tử Tức batch-1 cohort, released before MDC-P2SETS/1 S8 (P2-J2-604) without the J2:604 notice. Fresh per-bundle QA reviews
 // (first proposed on PR #620). Corrected under OD-REL-HD-01 option A (addedSourceRefs J2-604).
 'V3-QA-05':qaEntry('v3u-UDI6dnVfa2h1Yzp0dV90dWM6MQ','272899f654a6cc93a137b576d6754fb7de8a92653234b362d4f064a51b0c433d','e318ed4e9660f65339aa863988c4f935daffdcbca7123b93acdad95344b13d89',
  ['no served field renders the J2:604 notice required by MDC-P2SETS/1 S8 (P2-J2-604)'],'MDC-P2SETS/1#P2-J2-604'),
 'V3-QA-06':qaEntry('v3u-UDI6bGllbV90cmluaDp0dV90dWM6MQ','b197e47257aba73bf5944b77a8e7b9484e7cfe5d2779316b40c0af4fbd4cca7c','4f4b6ddda38fe6dca5a57964d30cb63776ba92df0cedeb1741e49a2c23a1f35a',
  ['no served field renders the J2:604 notice required by MDC-P2SETS/1 S8 (P2-J2-604)'],'MDC-P2SETS/1#P2-J2-604'),
 'V3-QA-07':qaEntry('v3u-UDI6dGhpZW5fcGh1OnR1X3R1Yzox','a760081b9a2811321fc7d6bf7c506b26355e6ea27aa1abf299906df69414932a','63622050738e915c6e4852d237c6ce36a0ab528d350d4b7962de2390f742d17b',
  ['no served field renders the J2:604 notice required by MDC-P2SETS/1 S8 (P2-J2-604); the report marks it servingUnsafe (an adverse section reading that may apply is absent)'],'MDC-P2SETS/1#P2-J2-604'),
 // V3-QA-08 (P2:cu_mon:tu_tuc:1) is not listed: its correction failed editorial round 4 (definition gap, J2:617 吉星); the
 // report stays committed as evidence and the released base digest keeps its J2_604_PENDING_CORRECTION exemption.
 'V3-QA-09':qaEntry('v3u-UDI6dGhpZW5fbHVvbmc6dHVfdHVjOjE','1fd1fc71bd42089adfe48656e14b9879101144159e1feaf5dc4697b68f2d6bc9','8a1118ee0ef4144aba81f98e0924fbd099738b311e4bdcc1188f48de2d527f5e',
  ['no served field renders the J2:604 notice required by MDC-P2SETS/1 S8 (P2-J2-604)'],'MDC-P2SETS/1#P2-J2-604'),
 // P2:thai_duong:quan_loc:1 (released, approved digest 62559d2d…)
 'V3-QA-10':qaEntry('v3u-UDI6dGhhaV9kdW9uZzpxdWFuX2xvYzox','62559d2d693c531daa2f6b50deb4ff4b7db76c6bd9cdfec0c87130c61d174ec4','ca9281372da5d94986d52b643f633eabf4429419fe3225cd2f1f69f5134dd4be',
  ['sourceExplanationVi and relationNoticeVi expose internal dispute identifier CSI-D-056 and internal technical-table vocabulary to public readers (REGRESSION_RAW_ID)'],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-pro-orchestrator-argon'}),
 // P2:thai_duong:quan_loc:1 (released, approved digest 79e3efd2…)
 'V3-QA-11':qaEntry('v3u-UDI6dGhhaV9kdW9uZzpxdWFuX2xvYzox','79e3efd2eea03e883a6c2c350c98572bb21dfe718bd4c55ad63ff4ca09f18be8','72f67de103bb3c78932bf81d2395ffa7ab5c55df28feb8e9cc1305cc6a7e35ff',
  ["exclusionVi omits tam hợp non-evaluation disclosure for adverse/supporting stars checked at quan_loc","exclusionVi misidentifies the opposite palace of Quan Lộc as (Thiên Di) instead of (Phu Thê) and misstates B3-ADJ-v1-016"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'}),
 // P2:liem_trinh:no_boc:1 (released, approved digest f791aada…)
 'V3-QA-12':qaEntry('v3u-UDI6bGllbV90cmluaDpub19ib2M6MQ','f791aada9a0047d9c7f7a38e2dcf172c2ec8fb512a6eaec0e425522628f7e6ac','96ea53baf601c91421de2f7bf0195ce13929d33e568c969b5e042b8ef6edf076',
  ["exclusionVi omits tam hợp non-evaluation disclosure required under MDC-P2SETS/1#P2-KIAN and #P2-SISHA"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'}),
 // P2:pha_quan:huynh_de:1 (released, approved digest 26c5bc61…)
 'V3-QA-13':qaEntry('v3u-UDI6cGhhX3F1YW46aHV5bmhfZGU6MQ','26c5bc61d5bbcf7c53979224c3271cbfe241041303adebb834b266b85f696889','113ea0b74a6ee6218e8723a42e6e5744af95e0f937b5f50549e56f08e86cbc84',
  ["exclusionVi omits tam hợp non-evaluation disclosure required under MDC-P2SETS/1#P2-SISHA"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'}),
 // P2:vu_khuc:huynh_de:1 (released, approved digest 029b6cca…)
 'V3-QA-14':qaEntry('v3u-UDI6dnVfa2h1YzpodXluaF9kZTox','029b6cca9a106063cd82057f74985b2e2009571e3f91702d411c6f4fab030138','b39ebe52e65bfc2eb16735b8e67d9d5ed0e57d9ae7f525484bbac9a0f588ef39',
  ["exclusionVi omits tam hợp non-evaluation disclosure required under MDC-P2SETS/1#P2-KIAN and #P2-SISHA"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'}),
 // P2:thien_dong:huynh_de:1 (released, approved digest 363d63d3…)
 'V3-QA-15':qaEntry('v3u-UDI6dGhpZW5fZG9uZzpodXluaF9kZTox','363d63d3c1209b5e8b47ae1f08eaedb820a2ab10758258de208288d8dcc8e84e','790f4196d2bc2bd4f8f8be532ebd781565f48d368523b8168497af9ef5c10766',
  ["exclusionVi omits tam hợp non-evaluation disclosure required under MDC-P2SETS/1#P2-KIAN and #P2-SISHA","detailVi transliterates J2:565 陷宮全無 as \"hanh cung toàn vô\" instead of \"hãm cung toàn vô\""],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'}),
 // P2:vu_khuc:quan_loc:1 (released, approved digest 8d0fe371…)
 'V3-QA-16':qaEntry('v3u-UDI6dnVfa2h1YzpxdWFuX2xvYzox','8d0fe371de53b1f89bb3e517bae0c3e32d5e99cda396380a3633f94dad879b56','9ecea780d355f2ae90c5f47fc9677f548f99ee7a312005d3d70ec397f1895deb',
  ["exclusionVi omits tam hợp non-evaluation disclosure required under MDC-P2SETS/1#P2-SISHA"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'}),
 // P2:thai_am:tu_tuc:1 (released, approved digest a05b1838…)
 'V3-QA-17':qaEntry('v3u-UDI6dGhhaV9hbTp0dV90dWM6MQ','a05b1838d62b72271c6bc5730f11b7208350d41face03aa7cf7b2bffe17779f4','ecc4591bd57fb5cc2e0abbc5089838de4ca6b57dbae69fc06707c863f6721047',
  ["exclusionVi omits tam hợp non-evaluation disclosure required under MDC-P2SETS/1#P2-SISHA"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'}),
 // P2:thai_am:dien_trach:1 (released, approved digest d99c56b7…)
 'V3-QA-18':qaEntry('v3u-UDI6dGhhaV9hbTpkaWVuX3RyYWNoOjE','d99c56b7daa31d8683a0e399905577c40a5e7bc291dc16a7f5f88bec7fb787f0','e64f54210e368a402f653f313cf0f1c3e70901c6aa783820a8a82f295bdfc5f5',
  ["exclusionVi omits tam hợp non-evaluation disclosure required under MDC-P2SETS/1#P2-SISHA"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'}),
 // P2:thai_am:huynh_de:1 (released, approved digest 8b768156…)
 'V3-QA-19':qaEntry('v3u-UDI6dGhhaV9hbTpodXluaF9kZTox','8b7681569c2831a56d9dfbb9d174f595ae17394019d95014ffa7a6a78604901a','354a6dca641e7ac145b4ffcba2e64e34289cb075d4bf41f0c13ab6e30f03251a',
  ["exclusionVi omits tam hợp non-evaluation disclosure required under MDC-P2SETS/1#P2-KIAN and #P2-SISHA"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'}),
 // P2:vu_khuc:phu_the:1 (released, approved digest 6505cefb…)
 'V3-QA-20':qaEntry('v3u-UDI6dnVfa2h1YzpwaHVfdGhlOjE','6505cefb8f77b509eaed88664864881cfc973eb9e0829e09550f8de83f13ee22','e1a85ccad06240ff1566d62e25003221db298896803bfa86a1b84b62fc1edf27',
  ["exclusionVi omits tam hợp non-evaluation disclosure required under MDC-P2SETS/1#P2-KIAN"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'}),
 // P2:thien_luong:phu_mau:1 (released, approved digest ec83b1ee…)
 'V3-QA-21':qaEntry('v3u-UDI6dGhpZW5fbHVvbmc6cGh1X21hdTox','ec83b1ee8f744f1770c54614e1f3e759fa57a191f51f484ea444e2f6a347a685','9f74429682cdf48e682c6eb59dbae9646f8a6e0d29e43e8b3acafd0a765afa73',
  ["exclusionVi omits tam hợp non-evaluation disclosure required under MDC-P2SETS/1#P2-SHA and #P2-SISHA"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'}),
 // P2:liem_trinh:tat_ach:1 (released, approved digest 64cdbdbc…)
 'V3-QA-22':qaEntry('v3u-UDI6bGllbV90cmluaDp0YXRfYWNoOjE','64cdbdbc432f48b749134fb3f69770fe576529479258f40ae270ec4f144b1c03','1beba6fa5cb148e5bc61c7e6e279fe6fc2724b2fa8aa010631a30eb10dcd276c',
  ["exclusionVi omits opposite-palace non-evaluation disclosure for CO-1 stars checked at tat_ach","exclusionVi omits tam hợp non-evaluation disclosure for adverse CO-1 stars checked at tat_ach"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'}),
 // P2:thai_duong:phu_the:1 (released, approved digest d4f1083c…)
 'V3-QA-23':qaEntry('v3u-UDI6dGhhaV9kdW9uZzpwaHVfdGhlOjE','d4f1083cfe3f1bdb4f923cd5f9fb98f46de1c771cc16c0d5f94ce0952f1a7fe2','1be7384afc1f6545ade3dc5f2595c1db909710bf6306bcbe3c5e64e7a049ea2c',
  ["exclusionVi omits tam hợp non-evaluation disclosure required under MDC-P2SETS/1#P2-SISHA"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'}),
 // P2:thai_duong:dien_trach:1 (released, approved digest be228e76…)
 'V3-QA-24':qaEntry('v3u-UDI6dGhhaV9kdW9uZzpkaWVuX3RyYWNoOjE','be228e7633fabb585fa3378116b900941ff62b8075a2e0c672ae45a053894180','e0a1a239bd7584b80b684f77784f9fca22834d314db621af6ee63295d7802fd5',
  ["exclusionVi omits tam hợp non-evaluation disclosure required under MDC-P2SETS/1#P2-SISHA"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'}),
 // P2:huu_bat:tu_tuc:1 (released, approved digest cf994f1d…)
 'V3-QA-25':qaEntry('v3u-UDI6aHV1X2JhdDp0dV90dWM6MQ','cf994f1d8cb697e3f6bced9936444e1e3e8c7f67fca47cb7454a17e13bd67f8d','a2967c4ebb77faaca5fb05e26e2118da83c9de4a3d1a68679879584f4b578e62',
  ["exclusionVi and cautionVi omit opposite-palace UNRESOLVED arm under MDC-SUPCTX/1#SUP-ZONE","exclusionVi omits tam hợp non-evaluation disclosure under MDC-SUPCTX/1#SUP-ZONE"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'}),
 // P2:van_khuc:thien_di:1 (released, approved digest f01556f1…)
 'V3-QA-26':qaEntry('v3u-UDI6dmFuX2todWM6dGhpZW5fZGk6MQ','f01556f16900fb32121709094d39bd140f60d4311e5b6b0e2ef51306419d48c3','dd2fb04aa9952427b87a74cddf284485014627868b217c6d5250e3cca72f7f0b',
  ["exclusionVi and cautionVi omit opposite-palace UNRESOLVED arm under MDC-SUPCTX/1#SUP-ZONE","exclusionVi omits tam hợp non-evaluation disclosure under MDC-SUPCTX/1#SUP-ZONE"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'}),
 // W25-D-01: P2:loc_ton:thien_di:1 (released, approved digest 548610ff…; V3-QA-27..101 reserved in wave25 75-cohort plan)
 'V3-QA-102':qaEntry('v3u-UDI6bG9jX3Rvbjp0aGllbl9kaTox','548610ff40ec2433a4f5b477e6020ffd9e5879d98097352db54e98328008b0ba','12b84dd5f83c7caf05c2b24a1f613b136e70677696a4f0e99c3bfeb73233860a',
  ["conditionVi folds six-malefic exclusion predicate across bản cung and tam phương tứ chính","exclusionVi and cautionVi omit host-palace base exclusion and SUP-EX1/SUP-ZONE disclosures"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'}),
 // W25-D-02: P2:da_la:quan_loc:1 (released, approved digest 255c5c1da3b7…)
 'V3-QA-103':qaEntry('v3u-UDI6ZGFfbGE6cXVhbl9sb2M6MQ','255c5c1da3b71b2b3a8117dd2a77c77dce31ef758bb59e9edf01a57d7cd49fc3','80b2a791d667482c122360a48393a6603c94c26e3d8cdb0c8412e09b690a4b30',
  ["conditionVi and exclusionVi omit 12-minor-star SUP_SOLO_OTHER_MINOR_PRESENT UNRESOLVED arm under MDC-SUPCTX/1#SUP-SOLO","exclusionVi uses đơn thủ instead of độc thủ and sourceDisclosureVi misstates limb count"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'})
});
const QA_MODELS=['claude-opus-5-5','claude-fable-5-1','gemini-4-carbon-high','gemini-4-hydrogen-high','gemini-4-carbon-medium'];
/** The listed QA findings of (starId, digest). Listing alone withholds that digest (fail closed). */
export const qaFindingsFor=(starId,digest)=>Object.entries(RECORDED_V3_QA_FINDINGS).filter(([,e])=>e.starId===starId&&e.reviewedDigest===digest).map(([id])=>id);
/** null when finding `id` is listed and its committed report (reports[path]) confirms the defect for its record and digest; else a reason. */
export function qaFindingProblem(id,reports){
 if(typeof id!=='string'||!Object.hasOwn(RECORDED_V3_QA_FINDINGS,id))return 'V3_QA_FINDING_UNKNOWN';
 const e=RECORDED_V3_QA_FINDINGS[id];const text=reports&&Object.hasOwn(reports,e.reportPath)?reports[e.reportPath]:undefined;
 if(typeof text!=='string')return 'V3_QA_FINDING_REPORT_MISSING';
 if(reportSha256Of(text)!==e.reportSha256)return 'V3_QA_FINDING_REPORT_MISMATCH';
 let r;try{r=parseStrictJson(text);}catch{return 'V3_QA_FINDING_REPORT_MISMATCH';}
 if(r?.schema!==V3_QA_FINDING_SCHEMA||r.libraryId!==V3_LIBRARY_ID||r.starId!==e.starId||r.reviewedDigest!==e.reviewedDigest||r.verdict!=='defect_confirmed'
  ||!Array.isArray(r.findings)||!r.findings.length||r.reviewer?.kind!=='ai-agent'||!QA_MODELS.includes(r.reviewer?.model)||typeof r.reviewer?.agentId!=='string'||!r.reviewer.agentId
  ||!(Date.parse(r.reviewedAt)>0)||Date.parse(r.reviewedAt)>Date.now())return 'V3_QA_FINDING_REPORT_MISMATCH';
 return null;
}
const isPostRelease=m=>exact(m,['kind','findingId'])&&m.kind===V3_POST_RELEASE_KIND&&typeof m.findingId==='string';
const isCorrection=m=>exact(m,['kind','correctionId'])&&m.kind===V3_CORRECTION_KIND&&typeof m.correctionId==='string'&&Object.hasOwn(RECORDED_V3_CORRECTIONS,m.correctionId);
const REVISION_KEYS=Object.freeze(['starId','baseDigest','revision','motivatedBy','editorial','sentenceMap','rationale']);
/**
 * Decision-required source addition (H-D, option A of OD-REL-HD-01, docs/planning/adoption/OD-REL-HD-01.decision.md;
 * docs/tuvi/RELEASE_GOVERNANCE_V2.md "V3 post-release correction: decision-required source addition").
 * A `post_release_correction` revision may carry `addedSourceRefs` only when ALL of these hold:
 *  1. its listed finding declares a `decisionKey` that DECISION_REQUIRED_SOURCE_REFS lists, and every added ref id is one of
 *     that key's required refs (a code-owned map; adding an entry is a reviewed change);
 *  2. the decision key is a decision of a contract in the committed AUTHORITY_V2 genesis (a static check; whether the key is
 *     active on the trusted base stays a property of the runtime authority loader);
 *  3. each ref is a J2 single-line ref in the exact shape of the record's own J2 refs (`J2-<n>`, LF_SPAN_NO_TERMINAL_LF, same
 *     path and fullFileSha256, recomputed line sha256 and original text, sourceAuthentication/rights UNRESOLVED);
 *  4. strict report binding: the finding's sha-bound report names the ref in a structured `requiredSourceRefs` array, or as an
 *     exact token (J2:<n> or J2-<n>) in the `defect` text of a finding of severity MEDIUM or above (case-insensitive medium,
 *     high, major, critical, blocking). A mention anywhere else (evidence, recommendedFix, allegedDefect, an observation or a
 *     lower-severity finding) does not count.
 *     A negated mention inside a qualifying defect text still binds (negation is not parsed); this is contained by the
 *     one-entry map and the code-owned decisionKey.
 * The refs are stored under the record's revision (cumulative over its chain), never in its definition, and emitted only when
 * present, so a revision without them keeps its digest byte-identical.
 */
export const J2_REF_KEYS=Object.freeze(['id','path','startLine','endLine','sha256','fullFileSha256','hashMethod','original','sourceAuthentication','rights']);
export const MAX_ADDED_SOURCE_REFS=8;
export const DECISION_REQUIRED_SOURCE_REFS=Object.freeze({
 // MDC-P2SETS/1 S8: the attributed J2:604 notice on every Tử Tức reading.
 'MDC-P2SETS/1#P2-J2-604':Object.freeze(['J2-604'])
});
export const AUTHORITY_V2_GENESIS_PATH='docs/planning/adoption/v2/AUTHORITY_V2.genesis.json';
export const MEDIUM_OR_ABOVE=Object.freeze(['medium','high','major','critical','blocking']);
const tokenRe=n=>new RegExp(`(?<![0-9A-Za-z])J2[:-]${n}(?![0-9])`,'u');
/** true when the report (parsed JSON) binds locator J2-<n> under the strict rule; false otherwise. */
export function reportBindsSourceRef(report,n){
 if(!report||typeof report!=='object')return false;
 if(Array.isArray(report.requiredSourceRefs)&&report.requiredSourceRefs.includes(`J2-${n}`))return true;
 return Array.isArray(report.findings)&&report.findings.some(f=>f&&typeof f.defect==='string'&&typeof f.severity==='string'
  &&MEDIUM_OR_ABOVE.includes(f.severity.trim().toLowerCase())&&tokenRe(n).test(f.defect));
}
/** true when decisionKey 'CONTRACT#DECISION' is a decision of a contract in the AUTHORITY_V2 genesis text. */
export function genesisListsDecision(genesisText,decisionKey){
 if(typeof genesisText!=='string'||typeof decisionKey!=='string')return false;
 const i=decisionKey.lastIndexOf('#');if(i<1)return false;
 let g;try{g=parseStrictJson(genesisText);}catch{return false;}
 return Array.isArray(g?.contracts)&&g.contracts.some(c=>c?.contractId===decisionKey.slice(0,i)&&Array.isArray(c.decisions)&&c.decisions.includes(decisionKey.slice(i+1)));
}
function addedSourceRefsOf(refs,record,priorAdded,finding,reportText,readSource){
 const bad=()=>{throw Error('V3_REVISION_SOURCE_ADDITION_INVALID');};
 if(!Array.isArray(refs)||!refs.length||refs.length>MAX_ADDED_SOURCE_REFS||typeof readSource!=='function'||typeof reportText!=='string')bad();
 const key=finding?.decisionKey,required=typeof key==='string'&&Object.hasOwn(DECISION_REQUIRED_SOURCE_REFS,key)?DECISION_REQUIRED_SOURCE_REFS[key]:null;
 if(!required||!genesisListsDecision(readSource(AUTHORITY_V2_GENESIS_PATH),key))bad();
 let report=null;try{report=parseStrictJson(reportText);}catch{bad();}
 const own=record.definition.lineage.sourceRefs.filter(s=>/^J2-[1-9][0-9]*$/.test(s?.id)&&s.hashMethod==='LF_SPAN_NO_TERMINAL_LF');
 if(!own.length||new Set(own.map(s=>s.path)).size!==1||new Set(own.map(s=>s.fullFileSha256)).size!==1)bad();
 const {path,fullFileSha256}=own[0];
 const text=readSource(path);if(typeof text!=='string')bad();
 const lf=text.replaceAll('\r\n','\n');if(sha256Hex(lf)!==fullFileSha256)bad();
 const lines=lf.split('\n'),taken=new Set([...record.definition.lineage.sourceRefs.map(s=>s.id),...priorAdded.map(s=>s.id)]);
 for(const ref of refs){
  if(!exact(ref,J2_REF_KEYS)||!Number.isInteger(ref.startLine)||ref.startLine<1||ref.endLine!==ref.startLine||ref.id!==`J2-${ref.startLine}`
   ||!required.includes(ref.id)||ref.path!==path||ref.fullFileSha256!==fullFileSha256||ref.hashMethod!=='LF_SPAN_NO_TERMINAL_LF'
   ||ref.sourceAuthentication!=='UNRESOLVED'||ref.rights!=='UNRESOLVED'||taken.has(ref.id))bad();
  const line=lines[ref.startLine-1];
  if(typeof line!=='string'||!line||ref.original!==line||ref.sha256!==sha256Hex(line))bad();
  if(!reportBindsSourceRef(report,ref.startLine))bad();
  taken.add(ref.id);
 }
 return refs.map(r=>({...r}));
}
/**
 * `verifyMotivation(reportPath, digest, starId)` confirms a recorded rejection (for a listed `-pp` path: a recorded
 * commissioned post-publication rejection, OD-PP-1); `verifyCorrection(digest, starId)` confirms
 * that the AI ledger records no decision for `digest`. Both default to refusal. `readSource(path)` returns the committed
 * text of a source file; it is needed only to verify `addedSourceRefs` (absent: such a revision is refused).
 */
export function applyV3Revisions(packet,files,reports,verifyMotivation,verifyCorrection,hasDecision,readSource){
 const records=new Map(packet.records.map(r=>[r.starId,r])),counts=new Map();const superseded=new Set(),supersededByRecord=new Map(),usedCorrections=new Set(),usedFindings=new Set(),postReleaseBases=new Map();
 for(const text of files){
  const f=parseStrictJson(text);
  if(!exact(f,['schema','libraryId','policy','revisions'])||f.schema!==V3_REVISIONS_SCHEMA||f.libraryId!==V3_LIBRARY_ID||f.policy!==RELEASE_POLICY||!Array.isArray(f.revisions)||!f.revisions.length)throw Error('V3_REVISION_MALFORMED');
  for(const rev of f.revisions){
   let record=records.get(rev.starId);
   const hasAdded=rev!==null&&typeof rev==='object'&&Object.hasOwn(rev,'addedSourceRefs');
   if(!exact(rev,hasAdded?[...REVISION_KEYS,'addedSourceRefs']:REVISION_KEYS)||!V3_RECORD_IDS.includes(rev.starId)||!record||rev.baseDigest!==record.contentDigest
    ||!Number.isInteger(rev.revision)||rev.revision!==(counts.get(rev.starId)??0)+1||typeof rev.rationale!=='string'||!rev.rationale.trim()||!validPublicEditorial(rev.editorial))throw Error('V3_REVISION_BASE_OR_PATCH_INVALID');
   const correction=typeof rev.motivatedBy==='object'&&rev.motivatedBy!==null;
   if(correction&&isPostRelease(rev.motivatedBy)){
    const id=rev.motivatedBy.findingId,problem=qaFindingProblem(id,reports);if(problem)throw Error(problem);
    const e=RECORDED_V3_QA_FINDINGS[id];
    if(e.starId!==rev.starId||e.reviewedDigest!==record.contentDigest||usedFindings.has(id))throw Error('V3_QA_FINDING_MISMATCH');
    // Only a digest with a recorded ledger decision takes this path (an unreviewed one uses pre_publication_correction).
    if(typeof hasDecision!=='function'||hasDecision(record.contentDigest,rev.starId)!==true)throw Error('V3_QA_FINDING_BASE_UNREVIEWED');
    usedFindings.add(id);
    // The verified base of a post-release correction keeps its recorded decision as history (check-star-ledger).
    if(!postReleaseBases.has(rev.starId))postReleaseBases.set(rev.starId,new Set());postReleaseBases.get(rev.starId).add(record.contentDigest);
   }else if(correction){
    if(!isCorrection(rev.motivatedBy))throw Error('V3_REVISION_CORRECTION_UNKNOWN');
    const c=RECORDED_V3_CORRECTIONS[rev.motivatedBy.correctionId];
    if(c.starId!==rev.starId||c.baseDigest!==record.contentDigest||usedCorrections.has(rev.motivatedBy.correctionId))throw Error('V3_REVISION_CORRECTION_MISMATCH');
    if(typeof verifyCorrection!=='function'||verifyCorrection(record.contentDigest,rev.starId)!==true)throw Error('V3_REVISION_CORRECTION_BASE_REVIEWED');
    usedCorrections.add(rev.motivatedBy.correctionId);
   }else{
    // The rejection of the base digest at its ordinary report path, or a commissioned post-publication rejection
    // (OD-PP-1) at its listed -pp path, whose committed bytes must hash to the listed sha256.
    const commissioned=postPublicationReviewsFor(V3_LIBRARY_ID,rev.starId,record.contentDigest).find(e=>e.reportPath===rev.motivatedBy)??null;
    if(rev.motivatedBy!==aiReportPath(V3_LIBRARY_ID,rev.starId,record.contentDigest)&&!commissioned)throw Error('V3_REVISION_REPORT_MISMATCH');
    const reportText=reports&&typeof rev.motivatedBy==='string'&&Object.hasOwn(reports,rev.motivatedBy)?reports[rev.motivatedBy]:undefined;
    if(commissioned&&(typeof reportText!=='string'||reportSha256Of(reportText)!==commissioned.reportSha256))throw Error('V3_REVISION_REPORT_MISMATCH');
    const parsed=readReport(reportText);const report=parsed.value;
    if(parsed.reason||report.libraryId!==V3_LIBRARY_ID||report.starId!==rev.starId||report.reviewedDigest!==record.contentDigest||report.decision!=='rejected')throw Error('V3_REVISION_REPORT_MISMATCH');
    if(typeof verifyMotivation!=='function'||!verifyMotivation(rev.motivatedBy,record.contentDigest,rev.starId))throw Error('V3_REVISION_UNREGISTERED_REPORT');
   }
   // Source additions: only on a post-release correction, verified against the source bytes and the finding's report.
   const priorAdded=record.editorialDefinition.revision?.addedSourceRefs??[];
   let added=[];
   if(hasAdded){
    if(!(correction&&isPostRelease(rev.motivatedBy)))throw Error('V3_REVISION_SOURCE_ADDITION_NOT_ALLOWED');
    const finding=RECORDED_V3_QA_FINDINGS[rev.motivatedBy.findingId];
    added=addedSourceRefsOf(rev.addedSourceRefs,record,priorAdded,finding,reports?.[finding.reportPath],readSource);
   }
   const addedRefs=[...priorAdded,...added],citable=new Set([...record.definition.lineage.sourceRefs.map(s=>s.id),...addedRefs.map(s=>s.id)]);
   if(!Array.isArray(rev.sentenceMap)||rev.sentenceMap.length!==EDITORIAL_FIELDS.length||new Set(rev.sentenceMap.map(m=>m.field)).size!==EDITORIAL_FIELDS.length
    ||!rev.sentenceMap.every(m=>exact(m,['field','sha256','sourceIds'])&&EDITORIAL_FIELDS.includes(m.field)&&m.sha256===digestOf(rev.editorial[m.field])
     &&Array.isArray(m.sourceIds)&&m.sourceIds.every(id=>citable.has(id))))throw Error('V3_REVISION_SENTENCE_MAP_INVALID');
   // Only a rejection-motivated base may later carry a chained rejection (check-star-ledger); a corrected base never
   // receives a decision, so it is not offered as a superseded digest.
   if(!correction){
    superseded.add(record.contentDigest);
    if(!supersededByRecord.has(rev.starId))supersededByRecord.set(rev.starId,new Set());supersededByRecord.get(rev.starId).add(record.contentDigest);
   }
   record=recordOf(record.definition,{candidateVersion:`${record.editorialDefinition.candidateVersion}+r${rev.revision}`,editorial:rev.editorial,
    // addedSourceRefs (cumulative over the record's chain) is emitted only when present: other revisions keep their bytes.
    sentenceMap:rev.sentenceMap,revision:{revision:rev.revision,baseDigest:rev.baseDigest,motivatedBy:rev.motivatedBy,rationale:rev.rationale,...(addedRefs.length?{addedSourceRefs:addedRefs}:{})},
    // A text revision never adds, drops or changes a reviewed domain-decision declaration.
    ...(record.editorialDefinition.servedUnder?{servedUnder:record.editorialDefinition.servedUnder}:{})});
   records.set(rev.starId,record);counts.set(rev.starId,rev.revision);
  }
 }
 return {packet:{...packet,records:packet.records.map(r=>records.get(r.starId))},superseded,supersededByRecord,postReleaseBases};
}
