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
  ["conditionVi and exclusionVi omit 12-minor-star SUP_SOLO_OTHER_MINOR_PRESENT UNRESOLVED arm under MDC-SUPCTX/1#SUP-SOLO","exclusionVi uses đơn thủ instead of độc thủ and sourceDisclosureVi misstates limb count"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'}),
 // P2:thai_duong:phuc_duc:1 (approved digest f9503ab0…)
 'V3-QA-104':qaEntry('v3u-UDI6dGhhaV9kdW9uZzpwaHVjX2R1Yzox','f9503ab09fde4552bcccf1564c85f3ad46a921b71f7bff304e85e1acbbb8bf26','80986c86a65de37346bdffc4d64188dd51f17f655232c5aeb432074154065475',
  ["exclusionVi omits/misstates AST disclosure for TRINE_ONLY on P2:thai_duong:phuc_duc:1"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'}),
 // P2:thai_duong:thien_di:1 (approved digest 9ed1eecd…)
 'V3-QA-105':qaEntry('v3u-UDI6dGhhaV9kdW9uZzp0aGllbl9kaTox','9ed1eecd59c6252080086f6be0b706d67a6322f51edc0cd4d9d89126a23d4daa','445397b261867ab5f983433ada2b6e5d43037c5b00d947ecd9a82dd56b1c9f85',
  ["exclusionVi omits/misstates AST disclosure for TRINE_ONLY on P2:thai_duong:thien_di:1"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'}),
 // P2:tu_vi:dien_trach:1 (approved digest 48056e41…)
 'V3-QA-106':qaEntry('v3u-UDI6dHVfdmk6ZGllbl90cmFjaDox','48056e4125315f526d24eec377149d06536d8cd02b6206057038798aa18fa90e','ba0e008d29f1f878f8fd0c6c92e5cf3474bb0e27634085f18bbe5936ebd47bfb',
  ["exclusionVi omits/misstates AST disclosure for TRINE_ONLY on P2:tu_vi:dien_trach:1"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'}),
 // P2:tu_vi:huynh_de:1 (approved digest 0f93f66f…)
 'V3-QA-107':qaEntry('v3u-UDI6dHVfdmk6aHV5bmhfZGU6MQ','0f93f66fecf26f35a1db3e69045092100a3bf9cac7a4906a5cab8a083cf8fd39','43525183282818948026aa3b4e214cd588f13f3e696d5d615240e0b9efba4a7d',
  ["exclusionVi omits/misstates AST disclosure for TRINE_ONLY on P2:tu_vi:huynh_de:1"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'}),
 // P2:tu_vi:no_boc:1 (approved digest 776f40ed…)
 'V3-QA-108':qaEntry('v3u-UDI6dHVfdmk6bm9fYm9jOjE','776f40edc610827891e1335cc8ae4f5b51977c413090990480756df14e9f7a67','c95e37183f4588bede743397ee5be82962ba2bae9e6f6ea191ecbbbf3070deb0',
  ["exclusionVi omits/misstates AST disclosure for TRINE_ONLY on P2:tu_vi:no_boc:1"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'}),
 // P2:tu_vi:phu_mau:1 (approved digest e01e7389…)
 'V3-QA-109':qaEntry('v3u-UDI6dHVfdmk6cGh1X21hdTox','e01e73893b4658fb5e2646942095d76bc26d453b2fb95bc81da3bc185056ddce','43e863749be6c8658eaf25bfa468f22748e7d32b1a13d6563e414ebe8da6fca3',
  ["exclusionVi omits/misstates AST disclosure for TRINE_ONLY on P2:tu_vi:phu_mau:1"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'}),
 // P2:tu_vi:phu_the:1 (approved digest 6b92511d…)
 'V3-QA-110':qaEntry('v3u-UDI6dHVfdmk6cGh1X3RoZTox','6b92511d12200fe8502d651d2a4fc3976433402ccb8d9c61488b708c3d23e317','e5de4d78f74d19298955e3d2c0c36935bc589f0809b0f11ca0a76c85617d20f7',
  ["exclusionVi omits/misstates AST disclosure for TRINE_ONLY on P2:tu_vi:phu_the:1"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'}),
 // P2:tu_vi:phuc_duc:1 (approved digest 847098e1…)
 'V3-QA-111':qaEntry('v3u-UDI6dHVfdmk6cGh1Y19kdWM6MQ','847098e10b3a229f233088293d3bec76b16afa0300ffc89ca30b7798df8b76e4','15d213513c91b056a64e084e94d380b196db667dada327201a489711730ab381',
  ["exclusionVi omits/misstates AST disclosure for TRINE_ONLY on P2:tu_vi:phuc_duc:1"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'}),
 // P2:tu_vi:quan_loc:2 (approved digest 69ac921b…)
 'V3-QA-112':qaEntry('v3u-UDI6dHVfdmk6cXVhbl9sb2M6Mg','69ac921bf415725023e26a0335085cc6e8369464d2754b9e5899d761a8d15bd1','d6a2470cbe0758a0857dfff1d33f4ace3ccd23c9517caf9fda4207232b90ec51',
  ["exclusionVi omits/misstates AST disclosure for TRINE_ONLY on P2:tu_vi:quan_loc:2"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'}),
 // P2:tu_vi:tai_bach:2 (approved digest 19441fa0…)
 'V3-QA-113':qaEntry('v3u-UDI6dHVfdmk6dGFpX2JhY2g6Mg','19441fa07f56ab981e08db8d29d86e1a5d76c1b677fb2bab42d81d9e0b548510','41e61c2fcc88ce7640e832798b8ebf8695afb63aa15f6348ce64ee2eba07279c',
  ["exclusionVi omits/misstates AST disclosure for TRINE_ONLY on P2:tu_vi:tai_bach:2"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'}),
 // P2:tu_vi:tat_ach:1 (approved digest 1ebf5602…)
 'V3-QA-114':qaEntry('v3u-UDI6dHVfdmk6dGF0X2FjaDox','1ebf5602c10670962a6a2c88b32952188bdc6fcd420f4f28104a540629a5e519','a0886cf6d1bc1a74ad7ce06d519b778cdcc16c4eda357b7b0176cbb37a58eacf',
  ["exclusionVi omits/misstates AST disclosure for TRINE_ONLY on P2:tu_vi:tat_ach:1"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'}),
 // P2:tu_vi:thien_di:1 (approved digest 294803bf…)
 'V3-QA-115':qaEntry('v3u-UDI6dHVfdmk6dGhpZW5fZGk6MQ','294803bfd13edb632ab4c8438fdd90152e5a280171a55d460a513c0542f0d97a','db5ab480358ebc7cdf82a2ba07dfe05513bf1ef3df9c66d50e009b6ecfe13745',
  ["exclusionVi omits/misstates AST disclosure for TRINE_ONLY on P2:tu_vi:thien_di:1"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'}),
 // P2:tu_vi:thien_di:2 (approved digest 4d781760…)
 'V3-QA-116':qaEntry('v3u-UDI6dHVfdmk6dGhpZW5fZGk6Mg','4d7817605715525cb32f751bedddbf653cdd3aef6bc7be085807276eee8becbd','84cb9c0c117f8ace19f687b51e1d38f21742b3447bddbceb6507947b9b76a98e',
  ["exclusionVi omits/misstates AST disclosure for TRINE_ONLY on P2:tu_vi:thien_di:2"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'}),
 // P2:vu_khuc:phu_mau:1 (approved digest a09b204f…)
 'V3-QA-117':qaEntry('v3u-UDI6dnVfa2h1YzpwaHVfbWF1OjE','a09b204fff4d1367fc9885021bc4d20995627e568ebcd31a2456ee473a4605b8','3edd378d5b902eabbf9142591b576f5d0490d8a196bce9ec1a006f73322e983e',
  ["exclusionVi omits/misstates AST disclosure for TRINE_ONLY on P2:vu_khuc:phu_mau:1"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'}),
 // P2:vu_khuc:tu_tuc:1 (approved digest d5e99f31…)
 'V3-QA-118':qaEntry('v3u-UDI6dnVfa2h1Yzp0dV90dWM6MQ','d5e99f3195b03738d77c9d0d0deb7221a591a0f490ffc4ec1436cd454a3838c4','da65e9ad9ddd1b42a412de32594a6423f214ed509e12883ce47392694b437eb8',
  ["exclusionVi omits/misstates AST disclosure for TRINE_ONLY on P2:vu_khuc:tu_tuc:1"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'}),
 // P2:thien_co:dien_trach:1 (approved digest f30b62de…)
 'V3-QA-119':qaEntry('v3u-UDI6dGhpZW5fY286ZGllbl90cmFjaDox','f30b62de1bf329a2cab94f76ac27e7e877443bb97e7d6917a851d91329234d34','b7d565d7093c0e2bedc4bbaf8b1fc8578adf390fb2d45f8673b7caf23421a4a3',
  ["exclusionVi omits/misstates AST disclosure for TRINE_ONLY on P2:thien_co:dien_trach:1"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'}),
 // P2:thien_co:phu_the:1 (approved digest c5b0fe3b…)
 'V3-QA-120':qaEntry('v3u-UDI6dGhpZW5fY286cGh1X3RoZTox','c5b0fe3b2a71c464bf66e1b877c8b6c940b5d15b4a5c65cbae775e0ffd86d88b','a15739c16806d68990800773dcba41f8eaf0d9a36688d77961e6d30ecc71a136',
  ["exclusionVi omits/misstates AST disclosure for TRINE_ONLY on P2:thien_co:phu_the:1"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'}),
 // P2:thien_co:phuc_duc:1 (approved digest b88b75f4…)
 'V3-QA-121':qaEntry('v3u-UDI6dGhpZW5fY286cGh1Y19kdWM6MQ','b88b75f42574f874999d0536a04274e9589076c9cc58c3bb5e80e2fb548f09c5','33f90d4cf179003baf01e26ab2eb4a1da33ea665bad2670e614523b100e5c4b1',
  ["exclusionVi omits/misstates AST disclosure for TRINE_ONLY on P2:thien_co:phuc_duc:1"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'}),
 // P2:thien_co:tai_bach:1 (approved digest 487c4b3b…)
 'V3-QA-122':qaEntry('v3u-UDI6dGhpZW5fY286dGFpX2JhY2g6MQ','487c4b3b13c6c22e4ad6200bb70696d3a424b46ee754c204fbba06f682a66b96','aac172ae5a87286565383eb2571391d68fd1a1949061099a80a2bdbba0c16139',
  ["exclusionVi omits/misstates AST disclosure for TRINE_ONLY on P2:thien_co:tai_bach:1"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'}),
 // P2:thien_co:tai_bach:2 (approved digest bd339bc4…)
 'V3-QA-123':qaEntry('v3u-UDI6dGhpZW5fY286dGFpX2JhY2g6Mg','bd339bc44dcfc85506776b2b797cb5bf9afa38fb66d9d9ebcc259a31219229ab','7793813269f9486a8829378f92d0dd5949871f58df56a2248f01de5a729c7591',
  ["exclusionVi omits/misstates AST disclosure for TRINE_ONLY on P2:thien_co:tai_bach:2"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'}),
 // P2:thien_co:thien_di:1 (approved digest 4110461c…)
 'V3-QA-124':qaEntry('v3u-UDI6dGhpZW5fY286dGhpZW5fZGk6MQ','4110461c304f2eab7f336ef1a5010f1748b7ffc0549f4ea36209c9f4bc069693','a6e6022bceb731dd7f53f12e12886935e74c2857a5e4b1c6c47e87f33c6748f5',
  ["exclusionVi omits/misstates AST disclosure for TRINE_ONLY on P2:thien_co:thien_di:1"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'}),
 // P2:thien_phu:dien_trach:1 (approved digest b0fcd0e5…)
 'V3-QA-125':qaEntry('v3u-UDI6dGhpZW5fcGh1OmRpZW5fdHJhY2g6MQ','b0fcd0e5591ff142b8a1985df08a14ee995c51a5ddc72d208f56af22a479494c','c794369ef4faa0796eeeb1637753f67bb25cc41d77606f44a4c029a57139927c',
  ["exclusionVi omits/misstates AST disclosure for TRINE_ONLY on P2:thien_phu:dien_trach:1"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'}),
 // P2:thien_phu:huynh_de:1 (approved digest deccd03e…)
 'V3-QA-126':qaEntry('v3u-UDI6dGhpZW5fcGh1Omh1eW5oX2RlOjE','deccd03e55e81ed67ff3e1f018535451630d3180fcacfdc94bd3f06929fec150','79a17da11220939782174a34def72097c506cfc7295d4387472c1c4eae5a8da8',
  ["exclusionVi omits/misstates AST disclosure for TRINE_ONLY on P2:thien_phu:huynh_de:1"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'}),
 // P2:thien_phu:no_boc:1 (approved digest 4e591434…)
 'V3-QA-127':qaEntry('v3u-UDI6dGhpZW5fcGh1Om5vX2JvYzox','4e5914344a999f2bee88dd4288e4196aaf8b1c352c1525968b03498b7d9a53db','63b67ff73921dad2486413de096ae070ec2c5b18210bd6cbdfdc82fad08e245f',
  ["exclusionVi omits/misstates AST disclosure for TRINE_ONLY on P2:thien_phu:no_boc:1"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'}),
 // P2:thien_phu:no_boc:2 (approved digest 9a02aa1e…)
 'V3-QA-128':qaEntry('v3u-UDI6dGhpZW5fcGh1Om5vX2JvYzoy','9a02aa1e1a9c03ec9afb61bd280e9a12c9721f4edc4b9c48aa3149c5f9eb98a2','d1b9a1e4dec73cc6d411f1b0759ddaa1784b5ef0b45441066fd13584a15c301f',
  ["exclusionVi omits/misstates AST disclosure for TRINE_ONLY on P2:thien_phu:no_boc:2"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'}),
 // P2:thien_phu:phu_mau:1 (approved digest 8612976d…)
 'V3-QA-129':qaEntry('v3u-UDI6dGhpZW5fcGh1OnBodV9tYXU6MQ','8612976d939be7a5578d5f4b88954f77c2ffae4c33ecd93f787e4db6650707e5','263cdee36a1ed757be89f6a8eac715f412ef8962c8b05caf401333e076009290',
  ["exclusionVi omits/misstates AST disclosure for TRINE_ONLY on P2:thien_phu:phu_mau:1"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'}),
 // P2:thien_phu:phuc_duc:1 (approved digest 43b5956e…)
 'V3-QA-130':qaEntry('v3u-UDI6dGhpZW5fcGh1OnBodWNfZHVjOjE','43b5956e19665b1ae574f467b4a1e07eb8986e903e0460f7e79fc2426b75e12a','807c954e1b5c7087782a969cc1edcddd06580a4dc82003a95fa27fbb6d6ab744',
  ["exclusionVi omits/misstates AST disclosure for TRINE_ONLY on P2:thien_phu:phuc_duc:1"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'}),
 // P2:thien_phu:tai_bach:2 (approved digest a6a9315c…)
 'V3-QA-131':qaEntry('v3u-UDI6dGhpZW5fcGh1OnRhaV9iYWNoOjI','a6a9315c88dbeb8d3b666b6227d275f03248cc708f606fe99234959c2ac64be4','733c039c180250f4561241a5cfcc3a5a288830e837859d5ca6b4c378a2e5b898',
  ["exclusionVi omits/misstates AST disclosure for TRINE_ONLY on P2:thien_phu:tai_bach:2"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'}),
 // P2:thien_phu:tat_ach:1 (approved digest b6e503e0…)
 'V3-QA-132':qaEntry('v3u-UDI6dGhpZW5fcGh1OnRhdF9hY2g6MQ','b6e503e09edde6b8bad108d75d79f4332185639719f64bff0c04ddd532c35fa2','2e7de5de000ea1e07404bfaed07233eab010a6758553074a047af3fbaf73784c',
  ["exclusionVi omits/misstates AST disclosure for TRINE_ONLY on P2:thien_phu:tat_ach:1"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'}),
 // P2:thien_phu:tu_tuc:1 (approved digest b369e5b1…)
 'V3-QA-133':qaEntry('v3u-UDI6dGhpZW5fcGh1OnR1X3R1Yzox','b369e5b12b822a3b76a5d02021b98c7bfab0e5a243d49b757f0342a0389f032e','4e103fa5babd5da683eacf409c73d0e08cd8522c4fa6ed5749615770416f0a43',
  ["exclusionVi omits/misstates AST disclosure for TRINE_ONLY on P2:thien_phu:tu_tuc:1"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'}),
 // P2:thien_dong:dien_trach:1 (approved digest 4eb4ea92…)
 'V3-QA-134':qaEntry('v3u-UDI6dGhpZW5fZG9uZzpkaWVuX3RyYWNoOjE','4eb4ea9231f8e34f4e40439f736b20fd6c61aab37afeccf11fa0f34bcf4db4e5','470be57961bfc340e28821e11ccdf10547e3a82e0562665bc23506b0a9c60be1',
  ["exclusionVi omits/misstates AST disclosure for TRINE_ONLY on P2:thien_dong:dien_trach:1"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'}),
 // P2:thien_dong:phuc_duc:1 (approved digest e3589366…)
 'V3-QA-135':qaEntry('v3u-UDI6dGhpZW5fZG9uZzpwaHVjX2R1Yzox','e3589366a7268e1f94dcffdab691ef130b1480c022e437a5e4fe7d5395587266','7c38c48055471560fc1da1d572bebe647050136cb15d581dd60ff87acef99215',
  ["exclusionVi omits/misstates AST disclosure for TRINE_ONLY on P2:thien_dong:phuc_duc:1"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'}),
 // P2:thien_dong:phuc_duc:2 (approved digest cfe6f5c2…)
 'V3-QA-136':qaEntry('v3u-UDI6dGhpZW5fZG9uZzpwaHVjX2R1Yzoy','cfe6f5c2ef9cc51b9e4370d7256beffaca1a58301cb0fedf0a670f131a0f6623','46f0e391b17e8c08a7686854da72b286e75a98385baf7e6e44acc72dc194e65f',
  ["exclusionVi omits/misstates AST disclosure for TRINE_ONLY on P2:thien_dong:phuc_duc:2"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'}),
 // P2:thien_dong:tai_bach:1 (approved digest c0d7c43e…)
 'V3-QA-137':qaEntry('v3u-UDI6dGhpZW5fZG9uZzp0YWlfYmFjaDox','c0d7c43edca7bf49afe6d1979a240fa081396ba958c87165e28e265cfc5f7713','ea9ef8dfcf9ee2b3a2a4fe6ced7f2000406b97fd4298a29b3f8f0a63433ac3a4',
  ["exclusionVi omits/misstates AST disclosure for TRINE_ONLY on P2:thien_dong:tai_bach:1"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'}),
 // P2:thien_dong:tai_bach:2 (approved digest a698f0b3…)
 'V3-QA-138':qaEntry('v3u-UDI6dGhpZW5fZG9uZzp0YWlfYmFjaDoy','a698f0b3eabf82e376e205785a62e11b8bf19203ce91354024a8ba893ed1a69a','fb2c15e9646972ac9f64db14d2b02f965957aa68569c47c9e55b7a2475ecb521',
  ["exclusionVi omits/misstates AST disclosure for TRINE_ONLY on P2:thien_dong:tai_bach:2"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'}),
 // P2:thien_dong:thien_di:1 (approved digest c6aaf61b…)
 'V3-QA-139':qaEntry('v3u-UDI6dGhpZW5fZG9uZzp0aGllbl9kaTox','c6aaf61bec4ecfd763da8133d93265c5b85737ad5bd116140355b04346986ff9','d369c58a26c04854586516a748705c4df7bd46478dd58439591c53b7432fea1f',
  ["exclusionVi omits/misstates AST disclosure for TRINE_ONLY on P2:thien_dong:thien_di:1"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'}),
 // P2:thien_tuong:dien_trach:1 (approved digest b07c011a…)
 'V3-QA-140':qaEntry('v3u-UDI6dGhpZW5fdHVvbmc6ZGllbl90cmFjaDox','b07c011a3316c790668b045baaf26aa8b0eec536eed003c469f2ace886aeee62','ce3e764713ccd110c6073632897afb8f07e9b548b4faa6de7b2e20d9d6253f9b',
  ["exclusionVi omits/misstates AST disclosure for TRINE_ONLY on P2:thien_tuong:dien_trach:1"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'}),
 // P2:thien_tuong:no_boc:1 (approved digest 0e45b323…)
 'V3-QA-141':qaEntry('v3u-UDI6dGhpZW5fdHVvbmc6bm9fYm9jOjE','0e45b323bad1cccbfdf9bc17f8ec2ff07f764dee570bcee5fe2fd06f3656fff3','ad50c2e56ac4e56101d22e725e4b3e298080a5e5dc1a3ce6fe0e81a63387f875',
  ["exclusionVi omits/misstates AST disclosure for TRINE_ONLY on P2:thien_tuong:no_boc:1"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'}),
 // P2:thien_tuong:phu_mau:1 (approved digest 2a7e3837…)
 'V3-QA-142':qaEntry('v3u-UDI6dGhpZW5fdHVvbmc6cGh1X21hdTox','2a7e38374f73c8d08532a4c5d47cd0fa86387cf924342694dc4b81663c9b625c','b9c03f1d6c0e9e1e7791f616fbf535d59fc7e8a156c98ec971d491f4716aa45a',
  ["exclusionVi omits/misstates AST disclosure for TRINE_ONLY on P2:thien_tuong:phu_mau:1"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'}),
 // P2:thien_tuong:phu_the:1 (approved digest 189c6bab…)
 'V3-QA-143':qaEntry('v3u-UDI6dGhpZW5fdHVvbmc6cGh1X3RoZTox','189c6babd091c2af661cc415290be1a47752463c96e1c5cbcefe7c03c638366a','8729ffc321c8a4b7d5d2bb98bee516f246916c65772125be129dc0e97bf25e99',
  ["exclusionVi omits/misstates AST disclosure for TRINE_ONLY on P2:thien_tuong:phu_the:1"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'}),
 // P2:thien_tuong:phuc_duc:1 (approved digest 0b17e84c…)
 'V3-QA-144':qaEntry('v3u-UDI6dGhpZW5fdHVvbmc6cGh1Y19kdWM6MQ','0b17e84c0d98e49917c8db1ce3833da52a0d7a32d1d2029cc3a062dc457ab3cd','0f378139812da54e2adb1ed0e1aff5f4c815127887356a044eb753d7cb2406df',
  ["exclusionVi omits/misstates AST disclosure for TRINE_ONLY on P2:thien_tuong:phuc_duc:1"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'}),
 // P2:thien_tuong:tai_bach:2 (approved digest bcb78003…)
 'V3-QA-145':qaEntry('v3u-UDI6dGhpZW5fdHVvbmc6dGFpX2JhY2g6Mg','bcb78003d7e9e176dcf9c1b6ca089f3678d8736e71e2f716f6eebe269223d405','ba5ac8fceff3cdb94a47419a1596ca1e39197d1ea862db695eb61d64223c6758',
  ["exclusionVi omits/misstates AST disclosure for TRINE_ONLY on P2:thien_tuong:tai_bach:2"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'}),
 // P2:thien_tuong:tai_bach:3 (approved digest 8ba57ec3…)
 'V3-QA-146':qaEntry('v3u-UDI6dGhpZW5fdHVvbmc6dGFpX2JhY2g6Mw','8ba57ec3f5f92bbb3441fbddde10d6d30729db12149f72890bf0435948177653','82b8dc43b2e4c78ef527672653335781cf4cc1a98adc25ef72e336e55b5947fe',
  ["exclusionVi omits/misstates AST disclosure for TRINE_ONLY on P2:thien_tuong:tai_bach:3"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'}),
 // P2:thien_tuong:tat_ach:1 (approved digest 94da3b2f…)
 'V3-QA-147':qaEntry('v3u-UDI6dGhpZW5fdHVvbmc6dGF0X2FjaDox','94da3b2f08882c0dfe6dba8764f790534c8490a37cd72bcbed41e73f22fe59f7','d93bbc75745ef2d783d95660ec4d5d827d545cf135e8ffe687b77e471e912c8e',
  ["exclusionVi omits/misstates AST disclosure for BOTH_OPPOSITE_AND_TRINE on P2:thien_tuong:tat_ach:1"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'}),
 // P2:thien_tuong:thien_di:1 (approved digest fd7eccfa…)
 'V3-QA-148':qaEntry('v3u-UDI6dGhpZW5fdHVvbmc6dGhpZW5fZGk6MQ','fd7eccfa45ac14e429ed1fcdf8ff140e32412d7e7a40c0b9fd166d3487b21565','a6e7a29cd9b37402d406cb6d7c326d7b617a92a89312405e1db9be6cd73c9cfd',
  ["exclusionVi omits/misstates AST disclosure for TRINE_ONLY on P2:thien_tuong:thien_di:1"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'}),
 // P2:cu_mon:phu_the:1 (approved digest 31989b2d…)
 'V3-QA-149':qaEntry('v3u-UDI6Y3VfbW9uOnBodV90aGU6MQ','31989b2d486bc9f4e685bfa042f375baebf55ffa50f85726e889968fe4447a66','a86a01e38ea96a0798ee30b2a371341d413aae3a0ad3031303cf6b49b0d214fa',
  ["exclusionVi omits/misstates AST disclosure for BOTH_OPPOSITE_AND_TRINE on P2:cu_mon:phu_the:1"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'}),
 // P2:cu_mon:phuc_duc:1 (approved digest 70f5c007…)
 'V3-QA-150':qaEntry('v3u-UDI6Y3VfbW9uOnBodWNfZHVjOjE','70f5c007c2db305b31eeb2a4f1994cf7e7383a77a52835b53b9a1caceaef88ce','cc1ddcb9035055014f973be1468462df7ca09cd87518cb0c9d7bbbecd7365d9e',
  ["exclusionVi omits/misstates AST disclosure for TRINE_ONLY on P2:cu_mon:phuc_duc:1"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'}),
 // P2:cu_mon:tai_bach:1 (approved digest 3bebc3dd…)
 'V3-QA-151':qaEntry('v3u-UDI6Y3VfbW9uOnRhaV9iYWNoOjE','3bebc3dd7f31f00027f27a8eb6cff41011801caa2b6db060a8ab275a8cfe6ba3','7cf6c6f375a6536eeb7628c9d7181cea83f785d6438bd11e49679104b42d5226',
  ["exclusionVi omits/misstates AST disclosure for TRINE_ONLY on P2:cu_mon:tai_bach:1"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'}),
 // P2:cu_mon:tai_bach:2 (approved digest 87e1e5eb…)
 'V3-QA-152':qaEntry('v3u-UDI6Y3VfbW9uOnRhaV9iYWNoOjI','87e1e5eb10e2d83192b5b64a6ef950149ffe0a901deb4a1d919c315e784847ec','ad05b72234a05e0fe1c231f6a7fd868ecb166e1cd12b74604511363fd7591c6d',
  ["exclusionVi omits/misstates AST disclosure for TRINE_ONLY on P2:cu_mon:tai_bach:2"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'}),
 // P2:cu_mon:tai_bach:3 (approved digest 05ad1db2…)
 'V3-QA-153':qaEntry('v3u-UDI6Y3VfbW9uOnRhaV9iYWNoOjM','05ad1db22bbb5f7e9ee8799ec67d0b148aa2f20fe93391f2bd64438c91ff2c60','13678c1e374a2876234b629459632f06916847121f397734e44394633f44c1fe',
  ["exclusionVi omits/misstates AST disclosure for TRINE_ONLY on P2:cu_mon:tai_bach:3"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'}),
 // P2:cu_mon:tat_ach:1 (approved digest 5b548814…)
 'V3-QA-154':qaEntry('v3u-UDI6Y3VfbW9uOnRhdF9hY2g6MQ','5b5488145ea279dced32d9ebc2f74ecf7d2531cf238411df880021b8a17bb005','f5adb9355edbf43ac8816f9d1150a4b95db338cad02927309e84317fa7c69253',
  ["exclusionVi omits/misstates AST disclosure for TRINE_ONLY on P2:cu_mon:tat_ach:1"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'}),
 // P2:cu_mon:thien_di:1 (approved digest 111fd141…)
 'V3-QA-155':qaEntry('v3u-UDI6Y3VfbW9uOnRoaWVuX2RpOjE','111fd141f7af72788aebd4e1315244534cac009e47c4b6e27e30426aba6fbe7a','7ebc58f17b1685e1a60920b17d9a17d75ef19b41a4189c2b1c063804b23be8be',
  ["exclusionVi omits/misstates AST disclosure for BOTH_OPPOSITE_AND_TRINE on P2:cu_mon:thien_di:1"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'}),
 // P2:that_sat:huynh_de:1 (approved digest e6ba5eae…)
 'V3-QA-157':qaEntry('v3u-UDI6dGhhdF9zYXQ6aHV5bmhfZGU6MQ','e6ba5eaea7f9dcf44fadd134e9f5a833f4cd39563c9eab61dec7a1b58eca8c75','81ca0b6bfd1622142c792c3a63661b73b66c3e9ff0c85bb4c48e8fa8d23382e6',
  ["exclusionVi omits/misstates AST disclosure for BOTH_OPPOSITE_AND_TRINE on P2:that_sat:huynh_de:1"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'}),
 // P2:that_sat:no_boc:1 (approved digest bfe98744…)
 'V3-QA-158':qaEntry('v3u-UDI6dGhhdF9zYXQ6bm9fYm9jOjE','bfe98744736bd32014f92c94cf0ff1188029a916affa398b6e82ccf52865d104','572da163faeb71ad05e641397670fd655c472f281ead5c557c1c8d308fe71318',
  ["exclusionVi omits/misstates AST disclosure for TRINE_ONLY on P2:that_sat:no_boc:1"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'}),
 // P2:that_sat:phu_mau:1 (approved digest e084f7ee…)
 'V3-QA-159':qaEntry('v3u-UDI6dGhhdF9zYXQ6cGh1X21hdTox','e084f7eeaa82e8da94ca1e0677bcd3e2ea5ed3d9f097489482240175cc8d0fa2','b49cc35dc74ceba2fc454dfff795d9fabcdcba076da34557d5978069ec289ffe',
  ["exclusionVi omits/misstates AST disclosure for TRINE_ONLY on P2:that_sat:phu_mau:1"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'}),
 // P2:that_sat:phu_the:1 (approved digest 8ead6b48…)
 'V3-QA-160':qaEntry('v3u-UDI6dGhhdF9zYXQ6cGh1X3RoZTox','8ead6b48d59d780a014c5d6a4be78287ca9f9818678f3c3299f1be1d50a12100','a9ee2ce32647dba3b59bb2d07b5f33a160c9165bb423de7b641afc17aaa41d5b',
  ["exclusionVi omits/misstates AST disclosure for BOTH_OPPOSITE_AND_TRINE on P2:that_sat:phu_the:1"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'}),
 // P2:that_sat:quan_loc:2 (approved digest 6349d685…)
 'V3-QA-161':qaEntry('v3u-UDI6dGhhdF9zYXQ6cXVhbl9sb2M6Mg','6349d6858c27bd2050a39c4e622fce75f751467ce029af604f8f1f719fcdc59d','79abe89504f46b75463ae3a263ddd91e86b7ac2b163120b151281e58c4725054',
  ["exclusionVi omits/misstates AST disclosure for TRINE_ONLY on P2:that_sat:quan_loc:2"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'}),
 // P2:that_sat:tat_ach:1 (approved digest 0e6e8235…)
 'V3-QA-162':qaEntry('v3u-UDI6dGhhdF9zYXQ6dGF0X2FjaDox','0e6e8235dfe64b157e77025e9e9a4de16c5c9c301deb23525368ed5837db4f3e','0a0440a1d6b0e610fd434b59b191322a627a89897b7332f8f20d013e3667f4b1',
  ["exclusionVi omits/misstates AST disclosure for BOTH_OPPOSITE_AND_TRINE on P2:that_sat:tat_ach:1"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'}),
 // P2:that_sat:thien_di:5 (approved digest d708352c…)
 'V3-QA-163':qaEntry('v3u-UDI6dGhhdF9zYXQ6dGhpZW5fZGk6NQ','d708352c83f481145c62b9ee1a6b403e2852ebc3d5333da2f48699f1ef76707e','348518826fd544281d0ffe535f79cc1db0cd524b8a5f3f9a895e2aa8bed5133e',
  ["exclusionVi omits/misstates AST disclosure for TRINE_ONLY on P2:that_sat:thien_di:5"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'}),
 // P2:liem_trinh:dien_trach:1 (approved digest e0e5f749…)
 'V3-QA-164':qaEntry('v3u-UDI6bGllbV90cmluaDpkaWVuX3RyYWNoOjE','e0e5f749806e6e5b8760e412a1da7ef86c640f43acfce54a7c1a8082ea041f68','7851871070307e1ad6e4fb26293f938a7a47f9280ba93e5489d26a68a450ad8d',
  ["exclusionVi omits/misstates AST disclosure for TRINE_ONLY on P2:liem_trinh:dien_trach:1"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'}),
 // P2:liem_trinh:dien_trach:2 (approved digest a914c2c0…)
 'V3-QA-165':qaEntry('v3u-UDI6bGllbV90cmluaDpkaWVuX3RyYWNoOjI','a914c2c057bcf43ee42e3570698efb5d9081badc4131b5bc8635d402c463af98','532dddc0a4be3fda76cf5d0b8e3eebcfaccba8e0c9927b0809699d5dc86f115d',
  ["exclusionVi omits/misstates AST disclosure for TRINE_ONLY on P2:liem_trinh:dien_trach:2"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'}),
 // P2:liem_trinh:phu_mau:1 (approved digest 93baf081…)
 'V3-QA-166':qaEntry('v3u-UDI6bGllbV90cmluaDpwaHVfbWF1OjE','93baf0811bb8760977d4ec708cc31732bad3933902562de47ce6ddd13f086a9e','9af96f39ff5a32e72b422b1604286d6581fb41c0b580a11f61ddb23897752bfb',
  ["exclusionVi omits/misstates AST disclosure for TRINE_ONLY on P2:liem_trinh:phu_mau:1"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'}),
 // P2:liem_trinh:phu_the:1 (approved digest 8a68aca1…)
 'V3-QA-167':qaEntry('v3u-UDI6bGllbV90cmluaDpwaHVfdGhlOjE','8a68aca129aa45798a57ec5f0d6392849d7beaa35bf64cdc015a7cf6cffee0a3','aa3458952b87f050645f54e0010ab64d3233c788f58be39736b09132f0e6cfcc',
  ["exclusionVi omits/misstates AST disclosure for BOTH_OPPOSITE_AND_TRINE on P2:liem_trinh:phu_the:1"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'}),
 // P2:liem_trinh:tu_tuc:1 (approved digest c62cde61…)
 'V3-QA-168':qaEntry('v3u-UDI6bGllbV90cmluaDp0dV90dWM6MQ','c62cde61d9685ad5de9ac373c8da928f287bacac5711badaba91e82a084d2a6d','32bba0d76024496b1d6bd32b65f1d3c85865b3e24cc39346afc9063a5f5ebcd8',
  ["exclusionVi omits/misstates AST disclosure for TRINE_ONLY on P2:liem_trinh:tu_tuc:1"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'}),
 // P2:pha_quan:dien_trach:1 (approved digest 07ba429d…)
 'V3-QA-169':qaEntry('v3u-UDI6cGhhX3F1YW46ZGllbl90cmFjaDox','07ba429df01917de02b058bb12a36254c08fffb1bf3115cbb60633b4f67451e1','644a755eb400a6a92a8c488c71a139d7dba39ce3a1b6b228765db9f0b2067a56',
  ["exclusionVi omits/misstates AST disclosure for TRINE_ONLY on P2:pha_quan:dien_trach:1"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'}),
 // P2:pha_quan:phu_mau:1 (approved digest cc72efa6…)
 'V3-QA-170':qaEntry('v3u-UDI6cGhhX3F1YW46cGh1X21hdTox','cc72efa68e5afa7b701ac4198aa11fc5d19b04b6d8c57329de67df2c8c281b4f','091cb6a23e4f9732f759e2a58ae8b6ed560e746979715abf251b7ef49df745fd',
  ["exclusionVi omits/misstates AST disclosure for BOTH_OPPOSITE_AND_TRINE on P2:pha_quan:phu_mau:1"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'}),
 // P2:pha_quan:phuc_duc:1 (approved digest c9a3a99f…)
 'V3-QA-171':qaEntry('v3u-UDI6cGhhX3F1YW46cGh1Y19kdWM6MQ','c9a3a99f734a0f7ad944a2ebe37873911a567f0ec229cd1442fb3f399d417fb7','9f5b156d96407ccd7552cb5954d4f1ec7076be57429f1a484c34f6d985afb450',
  ["exclusionVi omits/misstates AST disclosure for TRINE_ONLY on P2:pha_quan:phuc_duc:1"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'}),
 // P2:pha_quan:quan_loc:4 (approved digest 1f9f254a…)
 'V3-QA-172':qaEntry('v3u-UDI6cGhhX3F1YW46cXVhbl9sb2M6NA','1f9f254a737b11772dfc9ca61ed9cbb68ccbf2a2c641ff6898b07c6beaa7e743','4058c048b7f4b78026268a86c33e06a297d9d5b29d0fe4c290dc0bc8139526cb',
  ["exclusionVi omits/misstates AST disclosure for TRINE_ONLY on P2:pha_quan:quan_loc:4"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'}),
 // P2:pha_quan:tat_ach:1 (approved digest f4100f06…)
 'V3-QA-173':qaEntry('v3u-UDI6cGhhX3F1YW46dGF0X2FjaDox','f4100f067ab11dfe6ca8c3244bf14f1cdf4dd6ada4566e73eb21a549d015defe','c6fa9896d0013c843051dd7d3165f34d59c7590113cf9be45e44cba455f87c15',
  ["exclusionVi omits/misstates AST disclosure for BOTH_OPPOSITE_AND_TRINE on P2:pha_quan:tat_ach:1"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'}),
 // P2:thai_am:phuc_duc:1 (approved digest d1b1a6b6…)
 'V3-QA-174':qaEntry('v3u-UDI6dGhhaV9hbTpwaHVjX2R1Yzox','d1b1a6b6582efa9cd22f86422714e1803896026410401763b7553afc25ad1f62','48c6f7ea47bbd5dbb2bab5431aaf4cab21d7165dfe5f784613b5d7ed3461553f',
  ["exclusionVi omits/misstates AST disclosure for TRINE_ONLY on P2:thai_am:phuc_duc:1"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'}),
 // P2:thien_luong:dien_trach:1 (approved digest 6c6b0752…)
 'V3-QA-175':qaEntry('v3u-UDI6dGhpZW5fbHVvbmc6ZGllbl90cmFjaDox','6c6b0752c3066edd9e63fe73ec6299d177dba86d175c5225312cf893e534754f','45b0c4dbff2099151b2c6c9fa8d7860f57900f28b66b16ff693cb753a62f19c3',
  ["exclusionVi omits/misstates AST disclosure for TRINE_ONLY on P2:thien_luong:dien_trach:1"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'}),
 // P2:thien_luong:phu_the:1 (approved digest 74de262e…)
 'V3-QA-176':qaEntry('v3u-UDI6dGhpZW5fbHVvbmc6cGh1X3RoZTox','74de262e354e3ae4a288b39039d6953888575fd91a46a807c0a14bae0e6e4a9b','e346fa2081931f77156264aa547205b2a00843c6a558529d7be69330ee5b132a',
  ["exclusionVi omits/misstates AST disclosure for TRINE_ONLY on P2:thien_luong:phu_the:1"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'}),
 // P2:thien_luong:thien_di:1 (approved digest afceaa4c…)
 'V3-QA-177':qaEntry('v3u-UDI6dGhpZW5fbHVvbmc6dGhpZW5fZGk6MQ','afceaa4c2e5dcac5d644e22625f2e8265b4ff96008b3c6c5fb4a73686a93e5da','d257fa2dcd232593ca40606f27f718ab9fe5f38fa03fa833ed58101accb84d4c',
  ["exclusionVi omits/misstates AST disclosure for BOTH_OPPOSITE_AND_TRINE on P2:thien_luong:thien_di:1"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'}),
 // P2:thien_luong:tu_tuc:1 (approved digest 189101be…)
 'V3-QA-178':qaEntry('v3u-UDI6dGhpZW5fbHVvbmc6dHVfdHVjOjE','189101be16e0352927056cdb9bf44b2cbcd2e030b422fd483c59f95696aa4684','b1311849f54f19e68d14d72563a092ca22f19124fc972a176408e713fd64017c',
  ["exclusionVi omits/misstates AST disclosure for TRINE_ONLY on P2:thien_luong:tu_tuc:1"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'}),
 // P2:tham_lang:phuc_duc:2 (W25-D-03 sentenceMap empty sourceIds; approved digest 28f191a4…)
 'V3-QA-179':qaEntry('v3u-UDI6dGhhbV9sYW5nOnBodWNfZHVjOjI','28f191a4c451444b41f6f22027e770fffc9e07e6e29c868fee2fabdae403ae21','aecf046952e645e12a6dc5583024c7a7cd547f95ece4a3f1f5c477bb8af344fe',
  ["sentenceMap carries empty sourceIds [] on exclusionVi, cautionVi, relationNoticeVi, and sourceDisclosureVi despite citable J2-PALACE-HEADING, J2-800, J2-CONTEXT"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'}),
 // P2:thien_luong:no_boc:2 (W25-D-04 legacy non-array sentenceMap + internal convention/peer leak; approved digest 898a8e21…)
 'V3-QA-180':qaEntry('v3u-UDI6dGhpZW5fbHVvbmc6bm9fYm9jOjI','898a8e2111d2b4475d9a792e2ca6c4d47b55c9f2870d3a9e8c094fea870d2682','2c38725bbcf72345cc5bdaaba42f4114a40c6940e279c020cbdfd807d6aab514',
  ["sentenceMap is a legacy non-array object using paragraphs[0] instead of canonical 8-entry array","relationNoticeVi/detailVi/exclusionVi expose internal convention codes (DIRECTIONAL SCOPE-1/D-8a), unreleased peer quotes, and editor imperatives"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'})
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
