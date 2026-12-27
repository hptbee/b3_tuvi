// Text-only successor revisions. No mutation of a frozen source packet or prior report.
import {parseStrictJson} from '../stars/starReleaseGates.js';
import {readReport,aiReportPath,postPublicationReviewsFor,reportSha256Of,RELEASE_POLICY} from '../stars/aiReleasePolicy.js';
import {V3_LIBRARY_ID,V3_RECORD_IDS,V3_LEVELC_POLARITY_CORRECTIONS,recordOf,exact,equal,validEditorial,validPublicEditorial,EDITORIAL_FIELDS,digestOf} from './v3Content.js';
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
const qaEntry=(starId,reviewedDigest,reportSha256,defects,decisionKey,recordedBy=DEFAULT_QA_RECORDER,polarityCorrection)=>Object.freeze({starId,reviewedDigest,reportPath:qaFindingReportPath(starId,reviewedDigest),reportSha256,
 defects:Object.freeze(defects),basis:V3_QA_FINDING_BASIS,recordedBy:Object.freeze(recordedBy),...(decisionKey===undefined?{}:{decisionKey}),...(polarityCorrection===undefined?{}:{polarityCorrection})});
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
  ["sentenceMap is a legacy non-array object using paragraphs[0] instead of canonical 8-entry array","relationNoticeVi/detailVi/exclusionVi expose internal convention codes (DIRECTIONAL SCOPE-1/D-8a), unreleased peer quotes, and editor imperatives"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'}),
 // P2:duong_phu:menh:1 (critical Level-C QA, digest 76a68cac…)
 'V3-QA-181':qaEntry('v3u-UDI6ZHVvbmdfcGh1Om1lbmg6MQ','76a68cacaf007be33f356049accbef8c7591babd30e4bb2aeb42ee361ea18065','3efb5d4ae7779fa1f0c489539cc92bf176deb3c19299d4715842f722fe499f38',["conditionVi falsely lists Loc Ton 8 branches (Ty, Dan, Mao, Ty, Ngo, Than, Dau, Hoi) instead of Duong Phu empirical 8 branches (Suu, Dan, Thin, Ty, Mui, Than, Tuat, Hoi) per tuviRules.mjs:216 (locPos - 7)"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'}),
 // P2:duong_phu:phu_mau:1 (critical Level-C QA, digest e6c74b16…)
 'V3-QA-182':qaEntry('v3u-UDI6ZHVvbmdfcGh1OnBodV9tYXU6MQ','e6c74b1646098af5568298476f953b0c4a6790eae566c9a1d0de6cc833b4c752','5f39873c06eb6c224605986ad6de84788fd97dead0d8caaf5bcd95c061118fcf',["conditionVi falsely lists Loc Ton 8 branches (Ty, Dan, Mao, Ty, Ngo, Than, Dau, Hoi) instead of Duong Phu empirical 8 branches (Suu, Dan, Thin, Ty, Mui, Than, Tuat, Hoi) per tuviRules.mjs:216 (locPos - 7)"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'}),
 // P2:duong_phu:phuc_duc:1 (critical Level-C QA, digest 4d8aede5…)
 'V3-QA-183':qaEntry('v3u-UDI6ZHVvbmdfcGh1OnBodWNfZHVjOjE','4d8aede5ca52621df14dcde57a9b39f2d0ac2891f20ab556465ac5a4b0e83053','a9e6184e116fea08eec6fa9355b96da9f394020a6f0fe574590803cc0992f34b',["conditionVi falsely lists Loc Ton 8 branches (Ty, Dan, Mao, Ty, Ngo, Than, Dau, Hoi) instead of Duong Phu empirical 8 branches (Suu, Dan, Thin, Ty, Mui, Than, Tuat, Hoi) per tuviRules.mjs:216 (locPos - 7)"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'}),
 // P2:duong_phu:dien_trach:1 (critical Level-C QA, digest 45d43047…)
 'V3-QA-184':qaEntry('v3u-UDI6ZHVvbmdfcGh1OmRpZW5fdHJhY2g6MQ','45d430472745447a31cc8b04b7a59c0473a2d165a796cafbc9c9e9987ffb0ca5','15935554c6048cc49edbfc6ef59e9412abdec9bec1417adfdb91d1db81e5daa3',["conditionVi falsely lists Loc Ton 8 branches (Ty, Dan, Mao, Ty, Ngo, Than, Dau, Hoi) instead of Duong Phu empirical 8 branches (Suu, Dan, Thin, Ty, Mui, Than, Tuat, Hoi) per tuviRules.mjs:216 (locPos - 7)"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'}),
 // P2:duong_phu:quan_loc:1 (critical Level-C QA, digest 56f282c0…)
 'V3-QA-185':qaEntry('v3u-UDI6ZHVvbmdfcGh1OnF1YW5fbG9jOjE','56f282c0bef74e736b71857fe34a8902af62729d74a5616667c9cd2ed60bfdec','87e874e83f77566498a4f480e941bdc76f023872ecbc62bc2a22f4ce9114976c',["conditionVi falsely lists Loc Ton 8 branches (Ty, Dan, Mao, Ty, Ngo, Than, Dau, Hoi) instead of Duong Phu empirical 8 branches (Suu, Dan, Thin, Ty, Mui, Than, Tuat, Hoi) per tuviRules.mjs:216 (locPos - 7)"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'}),
 // P2:duong_phu:no_boc:1 (critical Level-C QA, digest 815992d4…)
 'V3-QA-186':qaEntry('v3u-UDI6ZHVvbmdfcGh1Om5vX2JvYzox','815992d432fa68d92c4519972b3d63d01a93d31d47fdebc82500ade2d73e0dbc','8cc6e36138fba229ebaa8aaacde8959bc60494a36e3e0085a9d7f9d09299011b',["conditionVi falsely lists Loc Ton 8 branches (Ty, Dan, Mao, Ty, Ngo, Than, Dau, Hoi) instead of Duong Phu empirical 8 branches (Suu, Dan, Thin, Ty, Mui, Than, Tuat, Hoi) per tuviRules.mjs:216 (locPos - 7)"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'}),
 // P2:duong_phu:thien_di:1 (critical Level-C QA, digest 00081256…)
 'V3-QA-187':qaEntry('v3u-UDI6ZHVvbmdfcGh1OnRoaWVuX2RpOjE','0008125668ae18925d08fa8360eaf55bed2d27bbb7a474f78bf316c2ab088a9b','88d5f5941b26226932c7ead17adfbb5903fa4033f3495b9654413bd5076d96cb',["conditionVi falsely lists Loc Ton 8 branches (Ty, Dan, Mao, Ty, Ngo, Than, Dau, Hoi) instead of Duong Phu empirical 8 branches (Suu, Dan, Thin, Ty, Mui, Than, Tuat, Hoi) per tuviRules.mjs:216 (locPos - 7)"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'}),
 // P2:duong_phu:tat_ach:1 (critical Level-C QA, digest e65f45b5…)
 'V3-QA-188':qaEntry('v3u-UDI6ZHVvbmdfcGh1OnRhdF9hY2g6MQ','e65f45b5435d6a2b1fb39b696345ab7a2dbae53cc6987d560b05f7f020b4fe3e','286942ab62b0f7ff928cf2098bdf4b7b719a2f1c658b122148b0a6e6cdb57bba',["conditionVi falsely lists Loc Ton 8 branches (Ty, Dan, Mao, Ty, Ngo, Than, Dau, Hoi) instead of Duong Phu empirical 8 branches (Suu, Dan, Thin, Ty, Mui, Than, Tuat, Hoi) per tuviRules.mjs:216 (locPos - 7)"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'}),
 // P2:duong_phu:tai_bach:1 (critical Level-C QA, digest fde8cfa6…)
 'V3-QA-189':qaEntry('v3u-UDI6ZHVvbmdfcGh1OnRhaV9iYWNoOjE','fde8cfa69d4a225d0770cce50738259c4e94eb2d85e6c184d83ffdc64f4d08ef','93173f67244b09fa240e9ec7eb6ba716a8ea3e35334ccef7574d483924761b8f',["conditionVi falsely lists Loc Ton 8 branches (Ty, Dan, Mao, Ty, Ngo, Than, Dau, Hoi) instead of Duong Phu empirical 8 branches (Suu, Dan, Thin, Ty, Mui, Than, Tuat, Hoi) per tuviRules.mjs:216 (locPos - 7)"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'}),
 // P2:duong_phu:tu_tuc:1 (critical Level-C QA, digest 241c996f…)
 'V3-QA-190':qaEntry('v3u-UDI6ZHVvbmdfcGh1OnR1X3R1Yzox','241c996fe0d655404745005982c99f485b9a60d89652e64d337b8c208f1d32be','7c0dea00cf26984ca8c5ca89656c4d096e8859ee8745fdc89df7d173109c76e3',["conditionVi falsely lists Loc Ton 8 branches (Ty, Dan, Mao, Ty, Ngo, Than, Dau, Hoi) instead of Duong Phu empirical 8 branches (Suu, Dan, Thin, Ty, Mui, Than, Tuat, Hoi) per tuviRules.mjs:216 (locPos - 7)"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'}),
 // P2:duong_phu:phu_the:1 (critical Level-C QA, digest 28c82866…)
 'V3-QA-191':qaEntry('v3u-UDI6ZHVvbmdfcGh1OnBodV90aGU6MQ','28c82866c75067ffe4c31f14efa018a26f7c04e985c5e9a191f09ddabb2aed32','610074f3e647870bb835b33ebd25e4a9feca05c5d18891fa47914f28a99de652',["conditionVi falsely lists Loc Ton 8 branches (Ty, Dan, Mao, Ty, Ngo, Than, Dau, Hoi) instead of Duong Phu empirical 8 branches (Suu, Dan, Thin, Ty, Mui, Than, Tuat, Hoi) per tuviRules.mjs:216 (locPos - 7)"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'}),
 // P2:duong_phu:huynh_de:1 (critical Level-C QA, digest 9fd7bbd5…)
 'V3-QA-192':qaEntry('v3u-UDI6ZHVvbmdfcGh1Omh1eW5oX2RlOjE','9fd7bbd59cc19a744a7cc53d41ed76019b71df2c0090bf17d4608022f320919e','d6912fb99fa65905f46373a0ec3df57d5bca62ad3524b9e27b2c3a8ffaffa52f',["conditionVi falsely lists Loc Ton 8 branches (Ty, Dan, Mao, Ty, Ngo, Than, Dau, Hoi) instead of Duong Phu empirical 8 branches (Suu, Dan, Thin, Ty, Mui, Than, Tuat, Hoi) per tuviRules.mjs:216 (locPos - 7)"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'}),
 // P2:long_tri:menh:1 (critical Level-C QA, digest b4a4c19b…)
 'V3-QA-193':qaEntry('v3u-UDI6bG9uZ190cmk6bWVuaDox','b4a4c19b35876e7c97cca8b83da5a884b4723060320bf1ea73fbedeef2304715','491e2ee309a4783b87309949f2c7833ec7f329152a3885d7329c763c65b7a541',["paragraphs[0], detailVi, and attributionVi falsely cite Tu Vi Dau So Toan Thu quyen 2 dong 120 (J2:120 is actually Van Xuong/Van Khuc); supporting-star-release.v1.json grounds Long Tri solely in Toan Tap quyen 3"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'}),
 // P2:long_tri:phu_mau:1 (critical Level-C QA, digest aa7c0fa9…)
 'V3-QA-194':qaEntry('v3u-UDI6bG9uZ190cmk6cGh1X21hdTox','aa7c0fa9a290d0788c84c6a294f9ad05d9e0045cb45342ff332f196afed1196c','5f6b3d705c25e150db85995d245d0dffda8da5463c1a157ac3b3af8c6d834150',["paragraphs[0], detailVi, and attributionVi falsely cite Tu Vi Dau So Toan Thu quyen 2 dong 120 (J2:120 is actually Van Xuong/Van Khuc); supporting-star-release.v1.json grounds Long Tri solely in Toan Tap quyen 3"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'}),
 // P2:long_tri:phuc_duc:1 (critical Level-C QA, digest bdaf31be…)
 'V3-QA-195':qaEntry('v3u-UDI6bG9uZ190cmk6cGh1Y19kdWM6MQ','bdaf31be1d72f62765679ba5cf917830a9844d8efc10544607ccbfa4d9955c99','bc9dd1e8cdcce19d92ad88a7caa2ca0aa4c19c64b88da36c8d89c96ac62f8371',["paragraphs[0], detailVi, and attributionVi falsely cite Tu Vi Dau So Toan Thu quyen 2 dong 120 (J2:120 is actually Van Xuong/Van Khuc); supporting-star-release.v1.json grounds Long Tri solely in Toan Tap quyen 3"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'}),
 // P2:long_tri:dien_trach:1 (critical Level-C QA, digest c5b4a32c…)
 'V3-QA-196':qaEntry('v3u-UDI6bG9uZ190cmk6ZGllbl90cmFjaDox','c5b4a32c9beba1dae8d23f92f922c982c3e10212658e25ccd5616bf6119fbfac','9803eb369b8ee75867a5e6dad3b6981fa97fe45fc60f68128c468d929c3b3609',["paragraphs[0], detailVi, and attributionVi falsely cite Tu Vi Dau So Toan Thu quyen 2 dong 120 (J2:120 is actually Van Xuong/Van Khuc); supporting-star-release.v1.json grounds Long Tri solely in Toan Tap quyen 3"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'}),
 // P2:long_tri:quan_loc:1 (critical Level-C QA, digest 5fe215fc…)
 'V3-QA-197':qaEntry('v3u-UDI6bG9uZ190cmk6cXVhbl9sb2M6MQ','5fe215fc24f9d4dbaa0483a31af59b969123f938338de7edb3e9364500ea013e','8a1baead450da8c0e4d0a38ce0075d926acb8418d497b4e30727a6b98da650e7',["paragraphs[0], detailVi, and attributionVi falsely cite Tu Vi Dau So Toan Thu quyen 2 dong 120 (J2:120 is actually Van Xuong/Van Khuc); supporting-star-release.v1.json grounds Long Tri solely in Toan Tap quyen 3"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'}),
 // P2:long_tri:no_boc:1 (critical Level-C QA, digest c70ba08b…)
 'V3-QA-198':qaEntry('v3u-UDI6bG9uZ190cmk6bm9fYm9jOjE','c70ba08b2afd4378afe38ccf81f57acc2c86f0b7c240af510e389afd161edd2d','2102ed4af3f8a26f002c9b826dcf29291c23b0aa0e73bc3a9032384d1ae0f5d9',["paragraphs[0], detailVi, and attributionVi falsely cite Tu Vi Dau So Toan Thu quyen 2 dong 120 (J2:120 is actually Van Xuong/Van Khuc); supporting-star-release.v1.json grounds Long Tri solely in Toan Tap quyen 3"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'}),
 // P2:long_tri:thien_di:1 (critical Level-C QA, digest 99396fbd…)
 'V3-QA-199':qaEntry('v3u-UDI6bG9uZ190cmk6dGhpZW5fZGk6MQ','99396fbd63d5ae90408d46d6049669f48bea4771e932db808d87ca5525934175','f39fda7a48275f79a6158df81aa46db2ddf7bf6860c337153f88712a8903447a',["paragraphs[0], detailVi, and attributionVi falsely cite Tu Vi Dau So Toan Thu quyen 2 dong 120 (J2:120 is actually Van Xuong/Van Khuc); supporting-star-release.v1.json grounds Long Tri solely in Toan Tap quyen 3"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'}),
 // P2:long_tri:tat_ach:1 (critical Level-C QA, digest 19821c92…)
 'V3-QA-200':qaEntry('v3u-UDI6bG9uZ190cmk6dGF0X2FjaDox','19821c92b0e65494be909d032b0279896fec02da4eace779a0a19fe41bf8eadc','46b631367e16ca92a7dbdacc7e598aa4c88731e1c7ad5f99417bd9bc9ceb6fd1',["paragraphs[0], detailVi, and attributionVi falsely cite Tu Vi Dau So Toan Thu quyen 2 dong 120 (J2:120 is actually Van Xuong/Van Khuc); supporting-star-release.v1.json grounds Long Tri solely in Toan Tap quyen 3"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'}),
 // P2:long_tri:tai_bach:1 (critical Level-C QA, digest 20530d7d…)
 'V3-QA-201':qaEntry('v3u-UDI6bG9uZ190cmk6dGFpX2JhY2g6MQ','20530d7d7b26fa7e62010a4bf4324eba5eaeaf8dc7769c0529e8608a150cb7e2','53443a4d5f30fc0607a8c6d149759bbbbca65a3649b72460d6b7525b791154ea',["paragraphs[0], detailVi, and attributionVi falsely cite Tu Vi Dau So Toan Thu quyen 2 dong 120 (J2:120 is actually Van Xuong/Van Khuc); supporting-star-release.v1.json grounds Long Tri solely in Toan Tap quyen 3"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'}),
 // P2:long_tri:tu_tuc:1 (critical Level-C QA, digest 5ac4f7a6…)
 'V3-QA-202':qaEntry('v3u-UDI6bG9uZ190cmk6dHVfdHVjOjE','5ac4f7a6fbfc5375b9ca3139ef246b6ecbdb6cdc1e7d0e11daeaa1a8d474c89e','a1f2903216c3389d580b70d0aedb97ea203f8283a96d10e24356f1e100aa77be',["paragraphs[0], detailVi, and attributionVi falsely cite Tu Vi Dau So Toan Thu quyen 2 dong 120 (J2:120 is actually Van Xuong/Van Khuc); supporting-star-release.v1.json grounds Long Tri solely in Toan Tap quyen 3"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'}),
 // P2:long_tri:phu_the:1 (critical Level-C QA, digest 7df928a1…)
 'V3-QA-203':qaEntry('v3u-UDI6bG9uZ190cmk6cGh1X3RoZTox','7df928a186011441b2fd99d82414288ea1b9b07e323fc0cdff94b627f9da35bc','64a57c6471e2354b8a90786d85e08bd81c2bab5584323a03522ad5f077758d6b',["paragraphs[0], detailVi, and attributionVi falsely cite Tu Vi Dau So Toan Thu quyen 2 dong 120 (J2:120 is actually Van Xuong/Van Khuc); supporting-star-release.v1.json grounds Long Tri solely in Toan Tap quyen 3"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'}),
 // P2:long_tri:huynh_de:1 (critical Level-C QA, digest cd68eac8…)
 'V3-QA-204':qaEntry('v3u-UDI6bG9uZ190cmk6aHV5bmhfZGU6MQ','cd68eac8ee8589165cfd8cebdbbce72fdfa027b8a66cba559b093220d7882f16','5457767d45a7c846a46c4ce378f0e701e906c200dbee4313c3eb764b7b630c5c',["paragraphs[0], detailVi, and attributionVi falsely cite Tu Vi Dau So Toan Thu quyen 2 dong 120 (J2:120 is actually Van Xuong/Van Khuc); supporting-star-release.v1.json grounds Long Tri solely in Toan Tap quyen 3"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'}),
 // P2:phuong_cac:menh:1 (critical Level-C QA, digest aaa7ac0d…)
 'V3-QA-205':qaEntry('v3u-UDI6cGh1b25nX2NhYzptZW5oOjE','aaa7ac0d49a7f478099920cb66304f74b0771e20a120aed98dcbf3e5d0f9811f','ee2cb4e1fec554206287d467dceebecff7ea0677a8b73a4f1276aefe3e40db51',["paragraphs[0], detailVi, and attributionVi falsely cite Tu Vi Dau So Toan Thu quyen 2 dong 120 (J2:120 is actually Van Xuong/Van Khuc); supporting-star-release.v1.json grounds Phuong Cac solely in Toan Tap quyen 3"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'}),
 // P2:phuong_cac:phu_mau:1 (critical Level-C QA, digest c087ffea…)
 'V3-QA-206':qaEntry('v3u-UDI6cGh1b25nX2NhYzpwaHVfbWF1OjE','c087ffeab15d8de010526a90d5791edc00c684059bc3e916c45603fce1042720','7cffdc6d13770761417f46d861148e6765500715becbd3ac4820994847b630cb',["paragraphs[0], detailVi, and attributionVi falsely cite Tu Vi Dau So Toan Thu quyen 2 dong 120 (J2:120 is actually Van Xuong/Van Khuc); supporting-star-release.v1.json grounds Phuong Cac solely in Toan Tap quyen 3"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'}),
 // P2:phuong_cac:phuc_duc:1 (critical Level-C QA, digest a24f66a9…)
 'V3-QA-207':qaEntry('v3u-UDI6cGh1b25nX2NhYzpwaHVjX2R1Yzox','a24f66a91fad7b2a25f99c3bf57b101930e962753baf711f978ba421cab960e5','043d1869a526ec8af6ca12bd6c8929ab9c967b1d56615ca71aab9b1929d69c4e',["paragraphs[0], detailVi, and attributionVi falsely cite Tu Vi Dau So Toan Thu quyen 2 dong 120 (J2:120 is actually Van Xuong/Van Khuc); supporting-star-release.v1.json grounds Phuong Cac solely in Toan Tap quyen 3"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'}),
 // P2:phuong_cac:dien_trach:1 (critical Level-C QA, digest a2a8f189…)
 'V3-QA-208':qaEntry('v3u-UDI6cGh1b25nX2NhYzpkaWVuX3RyYWNoOjE','a2a8f189ebbd591eb4d36fd47fb34db80443f29eae7b62dd730f002780021512','9c6a3cd746146cc0c1d1397f5d1dbf8830d08ff4c0a893e0dfcfb10546630218',["paragraphs[0], detailVi, and attributionVi falsely cite Tu Vi Dau So Toan Thu quyen 2 dong 120 (J2:120 is actually Van Xuong/Van Khuc); supporting-star-release.v1.json grounds Phuong Cac solely in Toan Tap quyen 3"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'}),
 // P2:phuong_cac:quan_loc:1 (critical Level-C QA, digest 52d5c07b…)
 'V3-QA-209':qaEntry('v3u-UDI6cGh1b25nX2NhYzpxdWFuX2xvYzox','52d5c07b23d73419ef71ccf76acd3c6861979555ea7b96fb8b2a7985a61176bd','b118d39f005fb39ce1c17af0fe3522ad2a7feb2d24b1cc4f581ca4cbf873f670',["paragraphs[0], detailVi, and attributionVi falsely cite Tu Vi Dau So Toan Thu quyen 2 dong 120 (J2:120 is actually Van Xuong/Van Khuc); supporting-star-release.v1.json grounds Phuong Cac solely in Toan Tap quyen 3"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'}),
 // P2:phuong_cac:no_boc:1 (critical Level-C QA, digest f4a1dcf8…)
 'V3-QA-210':qaEntry('v3u-UDI6cGh1b25nX2NhYzpub19ib2M6MQ','f4a1dcf853d7f5e21d609ca7a0e2b335cf7bfa5ed0b7902c5d9d4345252faf75','ef88955e801131cf5a37afee9faa9b59426c27fcb648e6ec58e8bdd21adb375f',["paragraphs[0], detailVi, and attributionVi falsely cite Tu Vi Dau So Toan Thu quyen 2 dong 120 (J2:120 is actually Van Xuong/Van Khuc); supporting-star-release.v1.json grounds Phuong Cac solely in Toan Tap quyen 3"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'}),
 // P2:phuong_cac:thien_di:1 (critical Level-C QA, digest bf36aec7…)
 'V3-QA-211':qaEntry('v3u-UDI6cGh1b25nX2NhYzp0aGllbl9kaTox','bf36aec7bba16cbf59e57917486dbbb20c084eb69cc2a16db7614b2c184ad990','7cf4e0b9743655d96498e0084f18c01c19cd08954492a85866f2f0977b55b941',["paragraphs[0], detailVi, and attributionVi falsely cite Tu Vi Dau So Toan Thu quyen 2 dong 120 (J2:120 is actually Van Xuong/Van Khuc); supporting-star-release.v1.json grounds Phuong Cac solely in Toan Tap quyen 3"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'}),
 // P2:phuong_cac:tat_ach:1 (critical Level-C QA, digest 6ab4daed…)
 'V3-QA-212':qaEntry('v3u-UDI6cGh1b25nX2NhYzp0YXRfYWNoOjE','6ab4daed92e23dccc47b51565ede9fe65d108c589ff971f359e73ebefe82c903','543416facf36fa9e43c353ee1bcbd1ca7e67a3913d4d80a79f00f9b3a7bb95ba',["paragraphs[0], detailVi, and attributionVi falsely cite Tu Vi Dau So Toan Thu quyen 2 dong 120 (J2:120 is actually Van Xuong/Van Khuc); supporting-star-release.v1.json grounds Phuong Cac solely in Toan Tap quyen 3"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'}),
 // P2:phuong_cac:tai_bach:1 (critical Level-C QA, digest 567ae947…)
 'V3-QA-213':qaEntry('v3u-UDI6cGh1b25nX2NhYzp0YWlfYmFjaDox','567ae947f8f96cf2eae24479fc1fb7c8ed557fc0109f5157174f83e4c089764c','fadc6df541a4413c2f73b4365d299fb2fa184dc731769b73bed5b0b87be386bc',["paragraphs[0], detailVi, and attributionVi falsely cite Tu Vi Dau So Toan Thu quyen 2 dong 120 (J2:120 is actually Van Xuong/Van Khuc); supporting-star-release.v1.json grounds Phuong Cac solely in Toan Tap quyen 3"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'}),
 // P2:phuong_cac:tu_tuc:1 (critical Level-C QA, digest 795057f7…)
 'V3-QA-214':qaEntry('v3u-UDI6cGh1b25nX2NhYzp0dV90dWM6MQ','795057f7fafc472ac7acd0fd2764b95cc822dd6f8adb707b4bd0872f93c7ddd9','653d103c6fbcd88b5324e112279b5b5b832aa61c52f20006d3de04a25f6b4da1',["paragraphs[0], detailVi, and attributionVi falsely cite Tu Vi Dau So Toan Thu quyen 2 dong 120 (J2:120 is actually Van Xuong/Van Khuc); supporting-star-release.v1.json grounds Phuong Cac solely in Toan Tap quyen 3"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'}),
 // P2:phuong_cac:phu_the:1 (critical Level-C QA, digest f86460ef…)
 'V3-QA-215':qaEntry('v3u-UDI6cGh1b25nX2NhYzpwaHVfdGhlOjE','f86460efb7ac80c1b403fa54f6c5b8184ab66bd7e8e13ddc6e3c9272dbcfa778','65d28a21b06e92587d0fd3b4cccf8a16477f579a19b80025778117ad13d5bbee',["paragraphs[0], detailVi, and attributionVi falsely cite Tu Vi Dau So Toan Thu quyen 2 dong 120 (J2:120 is actually Van Xuong/Van Khuc); supporting-star-release.v1.json grounds Phuong Cac solely in Toan Tap quyen 3"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'}),
 // P2:phuong_cac:huynh_de:1 (critical Level-C QA, digest ffa0a1d0…)
 'V3-QA-216':qaEntry('v3u-UDI6cGh1b25nX2NhYzpodXluaF9kZTox','ffa0a1d06a91039766b57de8721311cb793c1d0fa60695a39a26ab85a9ac5a40','467660ce7e5b3c4ab4923785ec58f490acb532db0d9b10ef19d3cf07966d98d5',["paragraphs[0], detailVi, and attributionVi falsely cite Tu Vi Dau So Toan Thu quyen 2 dong 120 (J2:120 is actually Van Xuong/Van Khuc); supporting-star-release.v1.json grounds Phuong Cac solely in Toan Tap quyen 3"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'}),
 // P2:tau_thu:menh:1 (critical Level-C QA, digest 71234a8d…)
 'V3-QA-217':qaEntry('v3u-UDI6dGF1X3RodTptZW5oOjE','71234a8d777f1c2dac5396b52f349429d9033b61268aab5bbc734af1a6f0dbae','a24e4e0f43a4eee474a85a50d35526ac153cf46fce6a50080e3bbdb294bceb65',["paragraphs[2] and detailVi falsely cite Toan Thu quyen 2 dong 162 for Phi thien tam sat (J2:162 is actually Thien Co temporal; Phi thien tam sat is in Toan Thu quyen 3 per w1_juan3_f79_C.txt)"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'}),
 // P2:tau_thu:phu_mau:1 (critical Level-C QA, digest 8df98d5b…)
 'V3-QA-218':qaEntry('v3u-UDI6dGF1X3RodTpwaHVfbWF1OjE','8df98d5bac34bf8310b1e2db6bf6bb76855ac2e612d2266a682f62b6bdeb9fe7','df52d9f3cb58cc0491418fd4cca519a0d53d44e3611936793a38c952297a3978',["paragraphs[2] and detailVi falsely cite Toan Thu quyen 2 dong 162 for Phi thien tam sat (J2:162 is actually Thien Co temporal; Phi thien tam sat is in Toan Thu quyen 3 per w1_juan3_f79_C.txt)"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'}),
 // P2:tau_thu:phuc_duc:1 (critical Level-C QA, digest d3563459…)
 'V3-QA-219':qaEntry('v3u-UDI6dGF1X3RodTpwaHVjX2R1Yzox','d356345955d804e6a83c3ae6888d53702a5c9b5b5f6d88e513c5b645cbd72118','c3e838bef021afad5dd67ffc4aba6dccdd70be27531e7eb4ce0682583185cec1',["paragraphs[2] and detailVi falsely cite Toan Thu quyen 2 dong 162 for Phi thien tam sat (J2:162 is actually Thien Co temporal; Phi thien tam sat is in Toan Thu quyen 3 per w1_juan3_f79_C.txt)"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'}),
 // P2:tau_thu:dien_trach:1 (critical Level-C QA, digest c5f1120d…)
 'V3-QA-220':qaEntry('v3u-UDI6dGF1X3RodTpkaWVuX3RyYWNoOjE','c5f1120d07a48ca1e9c79d403a507911889cf19f3929794fb62d29e4fdaaab20','2eec18799a32243ffc2a0882f512048371957b512c161edee8ca87122fa6dc9e',["paragraphs[2] and detailVi falsely cite Toan Thu quyen 2 dong 162 for Phi thien tam sat (J2:162 is actually Thien Co temporal; Phi thien tam sat is in Toan Thu quyen 3 per w1_juan3_f79_C.txt)"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'}),
 // P2:tau_thu:quan_loc:1 (critical Level-C QA, digest fed27906…)
 'V3-QA-221':qaEntry('v3u-UDI6dGF1X3RodTpxdWFuX2xvYzox','fed27906569bfb70da0ef9ab115062663bd044e79d812552ddafbb95dc68e2c8','c4397ad03b67e7489a3d774ae734c7be111bbaecbe9b3ed8ed70abd0fd20de9b',["paragraphs[2] and detailVi falsely cite Toan Thu quyen 2 dong 162 for Phi thien tam sat (J2:162 is actually Thien Co temporal; Phi thien tam sat is in Toan Thu quyen 3 per w1_juan3_f79_C.txt)"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'}),
 // P2:tau_thu:no_boc:1 (critical Level-C QA, digest 2b241362…)
 'V3-QA-222':qaEntry('v3u-UDI6dGF1X3RodTpub19ib2M6MQ','2b241362cdcff6f9cb0f8cf32f017526d83d3025a9a87b630e957799ac41b99e','65c1a173038642d535ac4954e0cd8a5c60814c952779c310ec33801c78925f22',["paragraphs[2] and detailVi falsely cite Toan Thu quyen 2 dong 162 for Phi thien tam sat (J2:162 is actually Thien Co temporal; Phi thien tam sat is in Toan Thu quyen 3 per w1_juan3_f79_C.txt)"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'}),
 // P2:tau_thu:thien_di:1 (critical Level-C QA, digest a12a91b4…)
 'V3-QA-223':qaEntry('v3u-UDI6dGF1X3RodTp0aGllbl9kaTox','a12a91b4ec3bf413d635c25b0ac51d937f7ce1aa6db040e156e8811c77791c94','f306f5fc29b607f7723ce19d1d95a6df17c93261e87fdc6f014c34e2606f6755',["paragraphs[2] and detailVi falsely cite Toan Thu quyen 2 dong 162 for Phi thien tam sat (J2:162 is actually Thien Co temporal; Phi thien tam sat is in Toan Thu quyen 3 per w1_juan3_f79_C.txt)"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'}),
 // P2:tau_thu:tat_ach:1 (critical Level-C QA, digest ef3e5008…)
 'V3-QA-224':qaEntry('v3u-UDI6dGF1X3RodTp0YXRfYWNoOjE','ef3e5008da6872744b42042970066421443b020e9377ca0122a42de695de4600','739f02236f5ba462dc3e06a41da013bab0f7cb5293532403f4bc303a3c9e54b4',["paragraphs[2] and detailVi falsely cite Toan Thu quyen 2 dong 162 for Phi thien tam sat (J2:162 is actually Thien Co temporal; Phi thien tam sat is in Toan Thu quyen 3 per w1_juan3_f79_C.txt)"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'}),
 // P2:tau_thu:tai_bach:1 (critical Level-C QA, digest c0dbbaf3…)
 'V3-QA-225':qaEntry('v3u-UDI6dGF1X3RodTp0YWlfYmFjaDox','c0dbbaf39313504f462918cfa785c089fb97b4c93de9b111b8d244811483941f','7cbe59292f8d797bb93a7ec07395440f2c682cf7183b15328a322add318ba85b',["paragraphs[2] and detailVi falsely cite Toan Thu quyen 2 dong 162 for Phi thien tam sat (J2:162 is actually Thien Co temporal; Phi thien tam sat is in Toan Thu quyen 3 per w1_juan3_f79_C.txt)"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'}),
 // P2:tau_thu:tu_tuc:1 (critical Level-C QA, digest 49452675…)
 'V3-QA-226':qaEntry('v3u-UDI6dGF1X3RodTp0dV90dWM6MQ','494526759f23ac213eb17dc26092a6b360aca50393ff7806edc58ada626b84b2','1ff7d41ff364dccf25c1a39df48bad068276f93808c9a600daabd988b31864d5',["paragraphs[2] and detailVi falsely cite Toan Thu quyen 2 dong 162 for Phi thien tam sat (J2:162 is actually Thien Co temporal; Phi thien tam sat is in Toan Thu quyen 3 per w1_juan3_f79_C.txt)"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'}),
 // P2:tau_thu:phu_the:1 (critical Level-C QA, digest 14fbe1cb…)
 'V3-QA-227':qaEntry('v3u-UDI6dGF1X3RodTpwaHVfdGhlOjE','14fbe1cb1034429c7048125aa2dbe702033b87381617f5cf5be743720ddd800f','48cd3c0b99302210ffc12ca1c1d0a16cf3c51a14563512c17eca2b4bc903862a',["paragraphs[2] and detailVi falsely cite Toan Thu quyen 2 dong 162 for Phi thien tam sat (J2:162 is actually Thien Co temporal; Phi thien tam sat is in Toan Thu quyen 3 per w1_juan3_f79_C.txt)"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'}),
 // P2:tau_thu:huynh_de:1 (critical Level-C QA, digest 97d8aa7f…)
 'V3-QA-228':qaEntry('v3u-UDI6dGF1X3RodTpodXluaF9kZTox','97d8aa7ff14cf38b9534c73767382ee9fe51c0c099c66455ab44235f66295146','2f22ae01e657de564fd23ff7a7bad9f0ecabb76de31706328dfd0b06ffc6016e',["paragraphs[2] and detailVi falsely cite Toan Thu quyen 2 dong 162 for Phi thien tam sat (J2:162 is actually Thien Co temporal; Phi thien tam sat is in Toan Thu quyen 3 per w1_juan3_f79_C.txt)"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'}),
 // P2:truc_phu:menh:1 (critical Level-C QA, digest c013b98d…)
 'V3-QA-229':qaEntry('v3u-UDI6dHJ1Y19waHU6bWVuaDox','c013b98d4f2f46754497f321a493a593b729fe6098c18d1d843ddcac40800f6b','f664e03ee8be0ccacdbfe94a041a4ea2295bda36bdf2a65358a3dcfcf1a91cfa',["paragraphs[2], detailVi, and attributionVi falsely cite Toan Thu quyen 2 dong 162 for Phi thien tam sat (actually in Toan Thu quyen 3 per w1_juan3_f79_C.txt)","conditionVi clockwise wording lacks unambiguous -1 offset and concrete example matching tuviRules.mjs (tueArray[11] = fixChi(thaiTuePos - 1))"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'}),
 // P2:truc_phu:phu_mau:1 (critical Level-C QA, digest e9fe0a7a…)
 'V3-QA-230':qaEntry('v3u-UDI6dHJ1Y19waHU6cGh1X21hdTox','e9fe0a7ae554f67a9e566525e1046e88adfe968758c58c8e277b22dac2fff4ce','ff3085ccdc79f4bb10748b895101d4dc04971de2cb1c6218836a633b77ce1c65',["paragraphs[2], detailVi, and attributionVi falsely cite Toan Thu quyen 2 dong 162 for Phi thien tam sat (actually in Toan Thu quyen 3 per w1_juan3_f79_C.txt)","conditionVi clockwise wording lacks unambiguous -1 offset and concrete example matching tuviRules.mjs (tueArray[11] = fixChi(thaiTuePos - 1))"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'}),
 // P2:truc_phu:phuc_duc:1 (critical Level-C QA, digest 7abd7ee2…)
 'V3-QA-231':qaEntry('v3u-UDI6dHJ1Y19waHU6cGh1Y19kdWM6MQ','7abd7ee2a623f31d3601d384df2ead614ede0c04e9a51118352dd1388bedb61c','ba4219f333733e5670916341b57030234ab117a6c6e3df2c62ef79d44687357f',["paragraphs[2], detailVi, and attributionVi falsely cite Toan Thu quyen 2 dong 162 for Phi thien tam sat (actually in Toan Thu quyen 3 per w1_juan3_f79_C.txt)","conditionVi clockwise wording lacks unambiguous -1 offset and concrete example matching tuviRules.mjs (tueArray[11] = fixChi(thaiTuePos - 1))"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'}),
 // P2:truc_phu:dien_trach:1 (critical Level-C QA, digest 5d98b4d7…)
 'V3-QA-232':qaEntry('v3u-UDI6dHJ1Y19waHU6ZGllbl90cmFjaDox','5d98b4d7b5eca6d035d69b9dd60a5c3468e7bc7670ffb82d1caf84431bb3531c','24b7ec8830f72e581b2dc79b4ca1de96149c961d2c79b7dc14c8ccf9a90fa182',["paragraphs[2], detailVi, and attributionVi falsely cite Toan Thu quyen 2 dong 162 for Phi thien tam sat (actually in Toan Thu quyen 3 per w1_juan3_f79_C.txt)","conditionVi clockwise wording lacks unambiguous -1 offset and concrete example matching tuviRules.mjs (tueArray[11] = fixChi(thaiTuePos - 1))"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'}),
 // P2:truc_phu:quan_loc:1 (critical Level-C QA, digest 32abafa2…)
 'V3-QA-233':qaEntry('v3u-UDI6dHJ1Y19waHU6cXVhbl9sb2M6MQ','32abafa2def58998a197c7181da96a129bb6397181c6385ee48bd2db78cb6135','250a8bade6c0dfd46df7dcd8d8e521a5bad9088ea58aef5368978e98106dfb80',["paragraphs[2], detailVi, and attributionVi falsely cite Toan Thu quyen 2 dong 162 for Phi thien tam sat (actually in Toan Thu quyen 3 per w1_juan3_f79_C.txt)","conditionVi clockwise wording lacks unambiguous -1 offset and concrete example matching tuviRules.mjs (tueArray[11] = fixChi(thaiTuePos - 1))"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'}),
 // P2:truc_phu:no_boc:1 (critical Level-C QA, digest 9235f49c…)
 'V3-QA-234':qaEntry('v3u-UDI6dHJ1Y19waHU6bm9fYm9jOjE','9235f49c790d925b2b65a9444d1ce93b37b4a9e1b2de69ca7eab56921c1f253d','6952c8a892a08d65ea04c4a09dadbf9db1c567ce096932d5cac9addaaa76326b',["paragraphs[2], detailVi, and attributionVi falsely cite Toan Thu quyen 2 dong 162 for Phi thien tam sat (actually in Toan Thu quyen 3 per w1_juan3_f79_C.txt)","conditionVi clockwise wording lacks unambiguous -1 offset and concrete example matching tuviRules.mjs (tueArray[11] = fixChi(thaiTuePos - 1))"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'}),
 // P2:truc_phu:thien_di:1 (critical Level-C QA, digest 8013b0df…)
 'V3-QA-235':qaEntry('v3u-UDI6dHJ1Y19waHU6dGhpZW5fZGk6MQ','8013b0dfcb2cf321bfc59c1c68d3b42b00e7a70cee80a03523956c46b6cea696','ebae8e1e6bcebe60f94a6716daf2a1c56592646c662a5f4df7a57b26b7ed221e',["paragraphs[2], detailVi, and attributionVi falsely cite Toan Thu quyen 2 dong 162 for Phi thien tam sat (actually in Toan Thu quyen 3 per w1_juan3_f79_C.txt)","conditionVi clockwise wording lacks unambiguous -1 offset and concrete example matching tuviRules.mjs (tueArray[11] = fixChi(thaiTuePos - 1))"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'}),
 // P2:truc_phu:tat_ach:1 (critical Level-C QA, digest bbc0c736…)
 'V3-QA-236':qaEntry('v3u-UDI6dHJ1Y19waHU6dGF0X2FjaDox','bbc0c73688899a727bc8823d5a8d8530020be90a62a2e93ef32855d4a8508d77','39dd3ec7db2236b39e7472840f89930fdc65c0145d432372c961b8f9bd06b659',["paragraphs[2], detailVi, and attributionVi falsely cite Toan Thu quyen 2 dong 162 for Phi thien tam sat (actually in Toan Thu quyen 3 per w1_juan3_f79_C.txt)","conditionVi clockwise wording lacks unambiguous -1 offset and concrete example matching tuviRules.mjs (tueArray[11] = fixChi(thaiTuePos - 1))"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'}),
 // P2:truc_phu:tai_bach:1 (critical Level-C QA, digest 338204ce…)
 'V3-QA-237':qaEntry('v3u-UDI6dHJ1Y19waHU6dGFpX2JhY2g6MQ','338204cef50bd7565dea8793bef2b555aeeb0987f454913adcfa64540940f161','0fa78c26c1924b2d865a8c73e6335ee7f098f4cd9b02dcb6f55d5423dd4e50b9',["paragraphs[2], detailVi, and attributionVi falsely cite Toan Thu quyen 2 dong 162 for Phi thien tam sat (actually in Toan Thu quyen 3 per w1_juan3_f79_C.txt)","conditionVi clockwise wording lacks unambiguous -1 offset and concrete example matching tuviRules.mjs (tueArray[11] = fixChi(thaiTuePos - 1))"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'}),
 // P2:truc_phu:tu_tuc:1 (critical Level-C QA, digest 3f5187b8…)
 'V3-QA-238':qaEntry('v3u-UDI6dHJ1Y19waHU6dHVfdHVjOjE','3f5187b8c95afcb67de9d3f0cd7dfb7eabf6605968fe017771d37a29dbf5c6ee','b5092973b5a4cd344c44390df1ba30986164766b7b11ce2da883a31381edc9d6',["paragraphs[2], detailVi, and attributionVi falsely cite Toan Thu quyen 2 dong 162 for Phi thien tam sat (actually in Toan Thu quyen 3 per w1_juan3_f79_C.txt)","conditionVi clockwise wording lacks unambiguous -1 offset and concrete example matching tuviRules.mjs (tueArray[11] = fixChi(thaiTuePos - 1))"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'}),
 // P2:truc_phu:phu_the:1 (critical Level-C QA, digest 1c8addea…)
 'V3-QA-239':qaEntry('v3u-UDI6dHJ1Y19waHU6cGh1X3RoZTox','1c8addea14561fa3d043c8e8f28b93cb25cadc376d41b512357545cc2c599309','bdbad58789ec4736f2a10da3f44e5734c4068ebe46833dbe568d3c7c66c685cd',["paragraphs[2], detailVi, and attributionVi falsely cite Toan Thu quyen 2 dong 162 for Phi thien tam sat (actually in Toan Thu quyen 3 per w1_juan3_f79_C.txt)","conditionVi clockwise wording lacks unambiguous -1 offset and concrete example matching tuviRules.mjs (tueArray[11] = fixChi(thaiTuePos - 1))"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'}),
 // P2:truc_phu:huynh_de:1 (critical Level-C QA, digest 6b20e125…)
 'V3-QA-240':qaEntry('v3u-UDI6dHJ1Y19waHU6aHV5bmhfZGU6MQ','6b20e125cf5a29a8bbac27de29971387fdf6799b06a60b302329b89d9539fe19','6a44fb71dcde62b460773b5a7909d68bf0b4f0aa6d11c3d3b4fcc3298c2b17aa',["paragraphs[2], detailVi, and attributionVi falsely cite Toan Thu quyen 2 dong 162 for Phi thien tam sat (actually in Toan Thu quyen 3 per w1_juan3_f79_C.txt)","conditionVi clockwise wording lacks unambiguous -1 offset and concrete example matching tuviRules.mjs (tueArray[11] = fixChi(thaiTuePos - 1))"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'}),
 // P2:giai_than:menh:1 (substantive Level-C QA, digest 71bd3afd…)
 'V3-QA-241':qaEntry('v3u-UDI6Z2lhaV90aGFuOm1lbmg6MQ','71bd3afd45146375a6ffd7100341f46310fb0a2fc67cc047d4616489a6dffb05','2cf6af87682378aa70cae1b3b5cd6bbe331a244a1f2cd5f804be9403c381f430',["polarity is set to favourable from shared 3-star Giai gloss whereas supporting-general-basis-79.txt assigns polarity unfavourable (only star-specific theme is Dien/Tai loss); reconcile polarity to mixed preserving both shared-gloss mitigation and basis caution"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'},'mixed'),
 // P2:giai_than:phu_mau:1 (substantive Level-C QA, digest 7fb063a1…)
 'V3-QA-242':qaEntry('v3u-UDI6Z2lhaV90aGFuOnBodV9tYXU6MQ','7fb063a1fa5f6f21b259add2b246e8e2634b8280764cccfba8a871e5b523d15d','0e57eedafb1d2ca9922f90dde08c98393b5b9589884bff0b9832c30bd88ab998',["polarity is set to favourable from shared 3-star Giai gloss whereas supporting-general-basis-79.txt assigns polarity unfavourable (only star-specific theme is Dien/Tai loss); reconcile polarity to mixed preserving both shared-gloss mitigation and basis caution"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'},'mixed'),
 // P2:giai_than:phuc_duc:1 (substantive Level-C QA, digest 6a3121a9…)
 'V3-QA-243':qaEntry('v3u-UDI6Z2lhaV90aGFuOnBodWNfZHVjOjE','6a3121a928f00d919f2dc1bf4f3d998e233e6be85e78ee661c589fd9f415ca0d','872bcb39881033f65a50af598aa5d34b3ce73fc55ef85a88d7ed03618f1b4951',["polarity is set to favourable from shared 3-star Giai gloss whereas supporting-general-basis-79.txt assigns polarity unfavourable (only star-specific theme is Dien/Tai loss); reconcile polarity to mixed preserving both shared-gloss mitigation and basis caution"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'},'mixed'),
 // P2:giai_than:quan_loc:1 (substantive Level-C QA, digest 57ff9041…)
 'V3-QA-244':qaEntry('v3u-UDI6Z2lhaV90aGFuOnF1YW5fbG9jOjE','57ff9041a1c7684e967bc277c9d600a66dee95918540e6c49f95ec57a7133a6c','52d35f1cdcb2e8ec5419c05d3d16c2cc39c6149227ac85db1bbac25f2fb7be7c',["polarity is set to favourable from shared 3-star Giai gloss whereas supporting-general-basis-79.txt assigns polarity unfavourable (only star-specific theme is Dien/Tai loss); reconcile polarity to mixed preserving both shared-gloss mitigation and basis caution"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'},'mixed'),
 // P2:giai_than:no_boc:1 (substantive Level-C QA, digest 19cc09c6…)
 'V3-QA-245':qaEntry('v3u-UDI6Z2lhaV90aGFuOm5vX2JvYzox','19cc09c604716eba642c6695a85443413cc4f7e3389e35294593d668739ae7f6','8b789739c02485116e2abb1e1e1fa630d5e500a74419c8be3e33415fb26d7557',["polarity is set to favourable from shared 3-star Giai gloss whereas supporting-general-basis-79.txt assigns polarity unfavourable (only star-specific theme is Dien/Tai loss); reconcile polarity to mixed preserving both shared-gloss mitigation and basis caution"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'},'mixed'),
 // P2:giai_than:thien_di:1 (substantive Level-C QA, digest 1103503e…)
 'V3-QA-246':qaEntry('v3u-UDI6Z2lhaV90aGFuOnRoaWVuX2RpOjE','1103503eae95462862e3bba56664cec4788fc687c3b5d5efa260fe68cfc96512','ae2fe78f3018cd4ed3625ba237bcecdbd065984d609e774f9c32b5382b0f87d5',["polarity is set to favourable from shared 3-star Giai gloss whereas supporting-general-basis-79.txt assigns polarity unfavourable (only star-specific theme is Dien/Tai loss); reconcile polarity to mixed preserving both shared-gloss mitigation and basis caution"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'},'mixed'),
 // P2:giai_than:tat_ach:1 (substantive Level-C QA, digest 36d02ea8…)
 'V3-QA-247':qaEntry('v3u-UDI6Z2lhaV90aGFuOnRhdF9hY2g6MQ','36d02ea8b7ca474f395aab47bf2f012fb4f9afa23749c4b95229bd3a462080a2','57cf006451c490b7c7482b349c785dfa8cc492abcc6095f13c57eec82734d00e',["polarity is set to favourable from shared 3-star Giai gloss whereas supporting-general-basis-79.txt assigns polarity unfavourable (only star-specific theme is Dien/Tai loss); reconcile polarity to mixed preserving both shared-gloss mitigation and basis caution"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'},'mixed'),
 // P2:giai_than:tu_tuc:1 (substantive Level-C QA, digest a87cd120…)
 'V3-QA-248':qaEntry('v3u-UDI6Z2lhaV90aGFuOnR1X3R1Yzox','a87cd12034e6c809edd309ee66a5bccef448346a25049a00c357e7e6628c79c1','02826d84fc7a008897e4b0191c225f18761b06aa026b50cf7baa8b91e6994c2f',["polarity is set to favourable from shared 3-star Giai gloss whereas supporting-general-basis-79.txt assigns polarity unfavourable (only star-specific theme is Dien/Tai loss); reconcile polarity to mixed preserving both shared-gloss mitigation and basis caution"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'},'mixed'),
 // P2:giai_than:phu_the:1 (substantive Level-C QA, digest b06178e4…)
 'V3-QA-249':qaEntry('v3u-UDI6Z2lhaV90aGFuOnBodV90aGU6MQ','b06178e44da13dddac2601ff7aec19c00ce4c123c57af700b4b35cd2b0258d96','f820deae1fae88d8e29b2a5d6cd102e96b5ab23689e43a214880b3522342aa93',["polarity is set to favourable from shared 3-star Giai gloss whereas supporting-general-basis-79.txt assigns polarity unfavourable (only star-specific theme is Dien/Tai loss); reconcile polarity to mixed preserving both shared-gloss mitigation and basis caution"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'},'mixed'),
 // P2:giai_than:huynh_de:1 (substantive Level-C QA, digest ff084da7…)
 'V3-QA-250':qaEntry('v3u-UDI6Z2lhaV90aGFuOmh1eW5oX2RlOjE','ff084da7321fe1fb1fc609680de2834e34a2080c353c343ea50804f7a2b0eb16','3fb87e2056c5cecbaa575c69d27a51dc9a511d8226a1aadf02fc7d31592908c4',["polarity is set to favourable from shared 3-star Giai gloss whereas supporting-general-basis-79.txt assigns polarity unfavourable (only star-specific theme is Dien/Tai loss); reconcile polarity to mixed preserving both shared-gloss mitigation and basis caution"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'},'mixed'),
 // P2:dia_kiep:phu_mau:1 (substantive Level-C QA, digest 8936d360…)
 'V3-QA-251':qaEntry('v3u-UDI6ZGlhX2tpZXA6cGh1X21hdTox','8936d3609b2b81a6802ddd86cec13915016b35078d7132149693b60bed374bae','88e036bfdf62fcf0c2e9b11d1f4f1dbcda4d4a1dc682a11171850cf58263a7b1',["polarity is set to unfavourable whereas supporting-general-basis-79.txt assigns polarity mixed due to conditional mitigation theme (lighter_with_auspicious)"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'},'mixed'),
 // P2:dia_kiep:phuc_duc:1 (substantive Level-C QA, digest f5ef6897…)
 'V3-QA-252':qaEntry('v3u-UDI6ZGlhX2tpZXA6cGh1Y19kdWM6MQ','f5ef6897fef7181a4e3561ac7bf86786c387b24ab7d535f51b6e0b38f0801c62','972b916eedc2b08f8ae2a9b5f8f798994ff7584d21c7af1535246b43a7e06a1e',["polarity is set to unfavourable whereas supporting-general-basis-79.txt assigns polarity mixed due to conditional mitigation theme (lighter_with_auspicious)"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'},'mixed'),
 // P2:dia_kiep:tai_bach:1 (substantive Level-C QA, digest 48982119…)
 'V3-QA-253':qaEntry('v3u-UDI6ZGlhX2tpZXA6dGFpX2JhY2g6MQ','48982119aaaa886a3910f6b430b19e32adae5832c0581d3b6e514a5c27a3c40d','7bdce64167fdcad6aebca0e732330270a203072a070a1356988205c27ee668e4',["polarity is set to unfavourable whereas supporting-general-basis-79.txt assigns polarity mixed due to conditional mitigation theme (lighter_with_auspicious)"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'},'mixed'),
 // P2:dia_kiep:tu_tuc:1 (substantive Level-C QA, digest 2e60a91e…)
 'V3-QA-254':qaEntry('v3u-UDI6ZGlhX2tpZXA6dHVfdHVjOjE','2e60a91e258c69f7bf6046f4c49aea5b8315c6d05679f684450929a630cf7f54','091decf1fa0516448b57196bee047ea2efed885e15d451420cce714708634da1',["polarity is set to unfavourable whereas supporting-general-basis-79.txt assigns polarity mixed due to conditional mitigation theme (lighter_with_auspicious)"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'},'mixed'),
 // P2:dia_kiep:phu_the:1 (substantive Level-C QA, digest 6a096dcb…)
 'V3-QA-255':qaEntry('v3u-UDI6ZGlhX2tpZXA6cGh1X3RoZTox','6a096dcb758b2452517c64887fe6184b48463435ee1a75011ffa58c777374415','c7942b25d3808d6ffb674c85642f531f89903589a51155a330ae107837e58e9a',["polarity is set to unfavourable whereas supporting-general-basis-79.txt assigns polarity mixed due to conditional mitigation theme (lighter_with_auspicious)"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'},'mixed'),
 // P2:pha_toai:phu_mau:1 (substantive Level-C QA, digest 59618552…)
 'V3-QA-256':qaEntry('v3u-UDI6cGhhX3RvYWk6cGh1X21hdTox','5961855207612cc3753aea38477c6ebdc44fdc8277727f1e82b35f5b7b15d795','dfb2c553ad4b3c9fa0ad2a414bb1135e2939cd095d03ceb1b8f2acbf67991684',["polarity is set to unfavourable whereas supporting-general-basis-79.txt assigns polarity mixed due to Menh conditional favourable theme (luu_pha_menh_pair)"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'},'mixed'),
 // P2:pha_toai:phuc_duc:1 (substantive Level-C QA, digest ea8417ed…)
 'V3-QA-257':qaEntry('v3u-UDI6cGhhX3RvYWk6cGh1Y19kdWM6MQ','ea8417ed5c6aed72bd13822431c36d82795d027e51a74dbd58e46d832222aea3','9548f70979cf5a02d802344fe32efab4cb1d3f9fedb1ad072517a8bfc091cd02',["polarity is set to unfavourable whereas supporting-general-basis-79.txt assigns polarity mixed due to Menh conditional favourable theme (luu_pha_menh_pair)"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'},'mixed'),
 // P2:pha_toai:dien_trach:1 (substantive Level-C QA, digest 591f2c2c…)
 'V3-QA-258':qaEntry('v3u-UDI6cGhhX3RvYWk6ZGllbl90cmFjaDox','591f2c2c3361cedf301d335a6ec1c9cb0663582e406e39b3eda218937075a318','7b99c10413631bc4e078732f5111004121928f6ee5c0e24f0ede27ec9e14aa92',["polarity is set to unfavourable whereas supporting-general-basis-79.txt assigns polarity mixed due to Menh conditional favourable theme (luu_pha_menh_pair)"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'},'mixed'),
 // P2:pha_toai:quan_loc:1 (substantive Level-C QA, digest feffd869…)
 'V3-QA-259':qaEntry('v3u-UDI6cGhhX3RvYWk6cXVhbl9sb2M6MQ','feffd869448fe054422c257983eeac3ee83c1bc44aa63e165ae2f40d75450a54','77ebdc83575827cc59e524678a23bda4b3a01445725ff733666853281361f85f',["polarity is set to unfavourable whereas supporting-general-basis-79.txt assigns polarity mixed due to Menh conditional favourable theme (luu_pha_menh_pair)"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'},'mixed'),
 // P2:pha_toai:no_boc:1 (substantive Level-C QA, digest 2cdbb0df…)
 'V3-QA-260':qaEntry('v3u-UDI6cGhhX3RvYWk6bm9fYm9jOjE','2cdbb0df012ac95a70b92a897135be07ed1491d30608a3bf6b8483c14b4ddb3a','3d5a8a2a6177a2af148534b1677c5361973e8e6939802d09abf4e39b34fc9131',["polarity is set to unfavourable whereas supporting-general-basis-79.txt assigns polarity mixed due to Menh conditional favourable theme (luu_pha_menh_pair)"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'},'mixed'),
 // P2:pha_toai:thien_di:1 (substantive Level-C QA, digest 13939e86…)
 'V3-QA-261':qaEntry('v3u-UDI6cGhhX3RvYWk6dGhpZW5fZGk6MQ','13939e86835862e1ed133a945ed756036d38615c3469a104c471c4f4c318086f','8b8a1810f59d91821c29c651e21b063442e310011b0967acffb08bb94244a631',["polarity is set to unfavourable whereas supporting-general-basis-79.txt assigns polarity mixed due to Menh conditional favourable theme (luu_pha_menh_pair)"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'},'mixed'),
 // P2:pha_toai:tat_ach:1 (substantive Level-C QA, digest fc51307e…)
 'V3-QA-262':qaEntry('v3u-UDI6cGhhX3RvYWk6dGF0X2FjaDox','fc51307e508f9a6be23f0a246615f8276db8958bb8b57355fbb544038cabd083','cee359330d6722b2dbb260f5dc646c3e7f545e2b46c29c086dc5da752d30e446',["polarity is set to unfavourable whereas supporting-general-basis-79.txt assigns polarity mixed due to Menh conditional favourable theme (luu_pha_menh_pair)"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'},'mixed'),
 // P2:pha_toai:tai_bach:1 (substantive Level-C QA, digest 0da16581…)
 'V3-QA-263':qaEntry('v3u-UDI6cGhhX3RvYWk6dGFpX2JhY2g6MQ','0da16581dfd2fa5a3625978e5c0294cf8bb50fb6d9e71960fb3ef86f027eb77a','0d35a82fdebc45f9cf54d5f1215a1298ebd9f3c912303f949c0a4842857e22fb',["polarity is set to unfavourable whereas supporting-general-basis-79.txt assigns polarity mixed due to Menh conditional favourable theme (luu_pha_menh_pair)"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'},'mixed'),
 // P2:pha_toai:tu_tuc:1 (substantive Level-C QA, digest ab27f944…)
 'V3-QA-264':qaEntry('v3u-UDI6cGhhX3RvYWk6dHVfdHVjOjE','ab27f944a83fdefeb0023a3121d04900c0ff236cebe14e8b5d6415a8b4ecd0c2','f2509cd059338a38941c8e7cea3d246ca856295321b3d94b3fb780a31bf4659a',["polarity is set to unfavourable whereas supporting-general-basis-79.txt assigns polarity mixed due to Menh conditional favourable theme (luu_pha_menh_pair)"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'},'mixed'),
 // P2:pha_toai:phu_the:1 (substantive Level-C QA, digest 75d895f4…)
 'V3-QA-265':qaEntry('v3u-UDI6cGhhX3RvYWk6cGh1X3RoZTox','75d895f4418e717d8473bb0e4045fef4d2448b6c966104ed3f6baf093bef05d4','7002b2692ad8355187da7df4860f479e8b4e1df81f98b29836dbf7506bb904ac',["polarity is set to unfavourable whereas supporting-general-basis-79.txt assigns polarity mixed due to Menh conditional favourable theme (luu_pha_menh_pair)"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'},'mixed'),
 // P2:pha_toai:huynh_de:1 (substantive Level-C QA, digest fa7349f5…)
 'V3-QA-266':qaEntry('v3u-UDI6cGhhX3RvYWk6aHV5bmhfZGU6MQ','fa7349f5534f2d526b35464ebc73177ed7268dece128c613cbb15e1b146df943','d75eb56b6885c5111fdae767a88969bbae1236063d3e82b4e217295e111b803c',["polarity is set to unfavourable whereas supporting-general-basis-79.txt assigns polarity mixed due to Menh conditional favourable theme (luu_pha_menh_pair)"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'},'mixed'),
 // P2:luu_ha:phu_mau:1 (substantive Level-C QA, digest 65e2b235…)
 'V3-QA-267':qaEntry('v3u-UDI6bHV1X2hhOnBodV9tYXU6MQ','65e2b2350d3ca24d5e857315319de34385f56aa7eb1bf356bb627c3b7899a669','ccfbb405c612be804f20267c92a626b82b83605e03547b24d0c04970d71050c7',["polarity is set to unfavourable whereas supporting-general-basis-79.txt assigns polarity mixed due to Menh conditional favourable theme (pha_toai_menh_exception)"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'},'mixed'),
 // P2:luu_ha:phuc_duc:1 (substantive Level-C QA, digest cd699b6d…)
 'V3-QA-268':qaEntry('v3u-UDI6bHV1X2hhOnBodWNfZHVjOjE','cd699b6dece7fac2198e3f5a1824bfed89484eba076dad8f11c4174f5143cff8','6b68767dad53e827c59b9d2e3f12d8fc3736df83116da830948f5832b0cc3b9d',["polarity is set to unfavourable whereas supporting-general-basis-79.txt assigns polarity mixed due to Menh conditional favourable theme (pha_toai_menh_exception)"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'},'mixed'),
 // P2:luu_ha:dien_trach:1 (substantive Level-C QA, digest 530aca4f…)
 'V3-QA-269':qaEntry('v3u-UDI6bHV1X2hhOmRpZW5fdHJhY2g6MQ','530aca4fa70aa6649f283bf0863b873a59249f2ee0ccbb84c3fd549a84a1ed70','b4bff74b6de107f50ce2e3085dbd8dbe090d0a68f3765b3368ff312365bfa13e',["polarity is set to unfavourable whereas supporting-general-basis-79.txt assigns polarity mixed due to Menh conditional favourable theme (pha_toai_menh_exception)"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'},'mixed'),
 // P2:luu_ha:quan_loc:1 (substantive Level-C QA, digest e17f7e91…)
 'V3-QA-270':qaEntry('v3u-UDI6bHV1X2hhOnF1YW5fbG9jOjE','e17f7e91b503a6e983db85539825d3778e7f212f2ba07f7ca3fb4c1780fe0308','370745676c7ca0f5908ad9d2b250b4cec715137eb02e731de0a60cded66255b5',["polarity is set to unfavourable whereas supporting-general-basis-79.txt assigns polarity mixed due to Menh conditional favourable theme (pha_toai_menh_exception)"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'},'mixed'),
 // P2:luu_ha:no_boc:1 (substantive Level-C QA, digest 50b82550…)
 'V3-QA-271':qaEntry('v3u-UDI6bHV1X2hhOm5vX2JvYzox','50b825500fd85fad18bd64be9c66e8467ec68969cf8c0ed39c32c40b6170f096','325cc734432b395649bace285a0234cd72e314552d2b1b82ffcbcd07a1bf1503',["polarity is set to unfavourable whereas supporting-general-basis-79.txt assigns polarity mixed due to Menh conditional favourable theme (pha_toai_menh_exception)"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'},'mixed'),
 // P2:luu_ha:thien_di:1 (substantive Level-C QA, digest eff9cae9…)
 'V3-QA-272':qaEntry('v3u-UDI6bHV1X2hhOnRoaWVuX2RpOjE','eff9cae9138f0b838a8ce6f06d8c6b400edca4b24c1818dce3cf3dca70fcb632','1fcd4b8612524246a49e87f3bec1b7aadd3259b76edfabcd65b6be32cfc201c8',["polarity is set to unfavourable whereas supporting-general-basis-79.txt assigns polarity mixed due to Menh conditional favourable theme (pha_toai_menh_exception)"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'},'mixed'),
 // P2:luu_ha:tat_ach:1 (substantive Level-C QA, digest 7fd2ce4a…)
 'V3-QA-273':qaEntry('v3u-UDI6bHV1X2hhOnRhdF9hY2g6MQ','7fd2ce4aa42c0b78a6c6c6651958a017a172d9df8e85bdd2ae5ea6f47052a816','2c3e1f769a01e10471012e14ceee51bb36e2eec4644762f1cbcadfdf6655805c',["polarity is set to unfavourable whereas supporting-general-basis-79.txt assigns polarity mixed due to Menh conditional favourable theme (pha_toai_menh_exception)"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'},'mixed'),
 // P2:luu_ha:tai_bach:1 (substantive Level-C QA, digest 872b9881…)
 'V3-QA-274':qaEntry('v3u-UDI6bHV1X2hhOnRhaV9iYWNoOjE','872b98813d3e52a2d3c4aab805684a67baa348286fe37753afd81013665f550a','c118813e24ac5453d7617458f78aaa288ca2feea113d2645977c8f8ba91fb1d3',["polarity is set to unfavourable whereas supporting-general-basis-79.txt assigns polarity mixed due to Menh conditional favourable theme (pha_toai_menh_exception)"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'},'mixed'),
 // P2:luu_ha:tu_tuc:1 (substantive Level-C QA, digest 5976d588…)
 'V3-QA-275':qaEntry('v3u-UDI6bHV1X2hhOnR1X3R1Yzox','5976d5885a98a4633c8e2e27f40406e84d994155e5e7998a1c0529633e99b857','8a11de47a24bdcd78c695f1cd5984b00126aea13af9c29fa7a3839564dce40aa',["polarity is set to unfavourable whereas supporting-general-basis-79.txt assigns polarity mixed due to Menh conditional favourable theme (pha_toai_menh_exception)"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'},'mixed'),
 // P2:luu_ha:phu_the:1 (substantive Level-C QA, digest a85fca8b…)
 'V3-QA-276':qaEntry('v3u-UDI6bHV1X2hhOnBodV90aGU6MQ','a85fca8b521c8fb0fc818d496bc27446ea7e172e2c9e3ad02f4cae865901b319','32dc2429d8e770717028504d8e811e59358b1fbb3a01bdf31069e4d187884789',["polarity is set to unfavourable whereas supporting-general-basis-79.txt assigns polarity mixed due to Menh conditional favourable theme (pha_toai_menh_exception)"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'},'mixed'),
 // P2:luu_ha:huynh_de:1 (substantive Level-C QA, digest ad58ec11…)
 'V3-QA-277':qaEntry('v3u-UDI6bHV1X2hhOmh1eW5oX2RlOjE','ad58ec11ba2077a1ee41021d525f9bd771e908372c2e783f1f169d9925c8115f','248570d5c218e1484faf54ce5c207bdb6de87f8ca092a7fef72e3f00231e5194',["polarity is set to unfavourable whereas supporting-general-basis-79.txt assigns polarity mixed due to Menh conditional favourable theme (pha_toai_menh_exception)"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'},'mixed'),
 // P2:thien_phuc:menh:1 (substantive Level-C QA, digest 1c146357…)
 'V3-QA-278':qaEntry('v3u-UDI6dGhpZW5fcGh1YzptZW5oOjE','1c146357598f24153d6016f98725fe09ed5fd038876f5f09daed25aacf2629eb','18702d13a40d195af7ba9ba24d8d8d09d589eafc1f723f9e74966bbb0b55977b',["paragraphs[2] and detailVi introduce out-of-basis mention of he Thap Bat Phi Tinh absent from supporting-star-release.v1.json (MDC-LEVELC/1 clean-room whitelist drift)"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'}),
 // P2:thien_phuc:phu_mau:1 (substantive Level-C QA, digest 635a7c58…)
 'V3-QA-279':qaEntry('v3u-UDI6dGhpZW5fcGh1YzpwaHVfbWF1OjE','635a7c58a4784331dd1a16156b153dc76d0abb0c9b26c9cc5b5d9870996ac1b3','d08451dc86bd8e43ad0bc949530d26ef776403d648d270e8f964f72c698d70c7',["paragraphs[2] and detailVi introduce out-of-basis mention of he Thap Bat Phi Tinh absent from supporting-star-release.v1.json (MDC-LEVELC/1 clean-room whitelist drift)"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'}),
 // P2:thien_phuc:phuc_duc:1 (substantive Level-C QA, digest e8ce13b1…)
 'V3-QA-280':qaEntry('v3u-UDI6dGhpZW5fcGh1YzpwaHVjX2R1Yzox','e8ce13b121b3bdf034445c6c7e6d1af6b541a986b995bb09c31d8d92717a3ad8','16a27b5cc06872bec32165541523ce18e0db26f1bfe27010e76473c27645c677',["paragraphs[2] and detailVi introduce out-of-basis mention of he Thap Bat Phi Tinh absent from supporting-star-release.v1.json (MDC-LEVELC/1 clean-room whitelist drift)"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'}),
 // P2:thien_phuc:dien_trach:1 (substantive Level-C QA, digest 5dc8af8b…)
 'V3-QA-281':qaEntry('v3u-UDI6dGhpZW5fcGh1YzpkaWVuX3RyYWNoOjE','5dc8af8b36c9765ba447212cc9b89bd04e18a8a58334d3a431d8fca786575e86','e78199d5caddad82afa0ce6b69f8b5f404940afb178e91ee5c43ffaa362980e5',["paragraphs[2] and detailVi introduce out-of-basis mention of he Thap Bat Phi Tinh absent from supporting-star-release.v1.json (MDC-LEVELC/1 clean-room whitelist drift)"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'}),
 // P2:thien_phuc:quan_loc:1 (substantive Level-C QA, digest abd72247…)
 'V3-QA-282':qaEntry('v3u-UDI6dGhpZW5fcGh1YzpxdWFuX2xvYzox','abd7224747e7b722f732bc97a207c35f6e485451922e947c4e6016fe46aa8b4f','8fa0ae97aced267ebcc93ed3a22a6833ee422dc467b8b237d440c9db3d4cf29b',["paragraphs[2] and detailVi introduce out-of-basis mention of he Thap Bat Phi Tinh absent from supporting-star-release.v1.json (MDC-LEVELC/1 clean-room whitelist drift)"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'}),
 // P2:thien_phuc:no_boc:1 (substantive Level-C QA, digest 68448a8f…)
 'V3-QA-283':qaEntry('v3u-UDI6dGhpZW5fcGh1Yzpub19ib2M6MQ','68448a8fb531adcbe7e77d68275e9f36743da2c79167a01f281997668e23b33a','093690f7962f555695872212216ad9b02ad2865e3cd243e7a5fa371227dca743',["paragraphs[2] and detailVi introduce out-of-basis mention of he Thap Bat Phi Tinh absent from supporting-star-release.v1.json (MDC-LEVELC/1 clean-room whitelist drift)"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'}),
 // P2:thien_phuc:thien_di:1 (substantive Level-C QA, digest 811bab88…)
 'V3-QA-284':qaEntry('v3u-UDI6dGhpZW5fcGh1Yzp0aGllbl9kaTox','811bab882b523a546d4dacd8d488073a13bfbb4e990036f6a3ec99f5c327091c','e59c51d51563cfc8aa4b354779bc016ed26d24c63b832cbcece07ee47f29a7ad',["paragraphs[2] and detailVi introduce out-of-basis mention of he Thap Bat Phi Tinh absent from supporting-star-release.v1.json (MDC-LEVELC/1 clean-room whitelist drift)"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'}),
 // P2:thien_phuc:tat_ach:1 (substantive Level-C QA, digest 77c18532…)
 'V3-QA-285':qaEntry('v3u-UDI6dGhpZW5fcGh1Yzp0YXRfYWNoOjE','77c1853282a331a9106334124c26003d0999161f706f3b2bdca2aa8d216367a8','ee3c45edd7d5b8d0cbbcbbc55454add6ac92427da3e0ee1b8793e5c61a12476c',["paragraphs[2] and detailVi introduce out-of-basis mention of he Thap Bat Phi Tinh absent from supporting-star-release.v1.json (MDC-LEVELC/1 clean-room whitelist drift)"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'}),
 // P2:thien_phuc:tai_bach:1 (substantive Level-C QA, digest 9cc129a3…)
 'V3-QA-286':qaEntry('v3u-UDI6dGhpZW5fcGh1Yzp0YWlfYmFjaDox','9cc129a300f0c459bd6c4add67c1ba73bca2119275d4a4414779c55846188267','69753377c28e1788112e4e842b83f4f4716fbf6839b9247cd4dd4a881c060516',["paragraphs[2] and detailVi introduce out-of-basis mention of he Thap Bat Phi Tinh absent from supporting-star-release.v1.json (MDC-LEVELC/1 clean-room whitelist drift)"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'}),
 // P2:thien_phuc:tu_tuc:1 (substantive Level-C QA, digest 966f85b5…)
 'V3-QA-287':qaEntry('v3u-UDI6dGhpZW5fcGh1Yzp0dV90dWM6MQ','966f85b5948386d0d64b59b475aaf1cb9888ebaa5853b6c6208f9f3b30c1e8a3','645f2984c5ec15f234bf4ce853c56a778a15a2649d82d443903ef07166ee742b',["paragraphs[2] and detailVi introduce out-of-basis mention of he Thap Bat Phi Tinh absent from supporting-star-release.v1.json (MDC-LEVELC/1 clean-room whitelist drift)"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'}),
 // P2:thien_phuc:phu_the:1 (substantive Level-C QA, digest de421940…)
 'V3-QA-288':qaEntry('v3u-UDI6dGhpZW5fcGh1YzpwaHVfdGhlOjE','de42194066e2abf0229c66efe568a77889ce6a203c4fba9ecedcb96a67ce0811','541299cfd0e462f997eb96b7b90ddded9242e036d61561fd587876f59a8d51d2',["paragraphs[2] and detailVi introduce out-of-basis mention of he Thap Bat Phi Tinh absent from supporting-star-release.v1.json (MDC-LEVELC/1 clean-room whitelist drift)"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'}),
 // P2:thien_phuc:huynh_de:1 (substantive Level-C QA, digest cd505340…)
 'V3-QA-289':qaEntry('v3u-UDI6dGhpZW5fcGh1YzpodXluaF9kZTox','cd505340123d1b2ca22e019f4e8fba349d8fd42ae8a5276040d7b25c5ed118f0','00dacb39dce3d4d376f9cae83620531d5f110861df6615df2b716e22006c4953',["paragraphs[2] and detailVi introduce out-of-basis mention of he Thap Bat Phi Tinh absent from supporting-star-release.v1.json (MDC-LEVELC/1 clean-room whitelist drift)"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'}),
 // P2:thien_quy:menh:1 (substantive Level-C QA, digest ba23676d…)
 'V3-QA-290':qaEntry('v3u-UDI6dGhpZW5fcXV5Om1lbmg6MQ','ba23676d9ea2ab95063573f3be4663c6fbbe692aed3f2b2a0660583fe62af080','8c4094dea47e7d12ce8a059af4d33557c58296f6bb6beeeaf5f6e40bce81dc6a',["paragraphs[2] and detailVi introduce out-of-basis mention of he Thap Bat Phi Tinh absent from supporting-star-release.v1.json (MDC-LEVELC/1 clean-room whitelist drift)"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'}),
 // P2:thien_quy:phu_mau:1 (substantive Level-C QA, digest 8d4391ec…)
 'V3-QA-291':qaEntry('v3u-UDI6dGhpZW5fcXV5OnBodV9tYXU6MQ','8d4391ec58b50796c92a3ca20264244790240c0e8f491939f731d10ad7f095ea','a43d0d78b1767611f2336f59ff77cc3a1962793ce082894794473be1ffd34652',["paragraphs[2] and detailVi introduce out-of-basis mention of he Thap Bat Phi Tinh absent from supporting-star-release.v1.json (MDC-LEVELC/1 clean-room whitelist drift)"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'}),
 // P2:thien_quy:phuc_duc:1 (substantive Level-C QA, digest d249814b…)
 'V3-QA-292':qaEntry('v3u-UDI6dGhpZW5fcXV5OnBodWNfZHVjOjE','d249814b615f1be004817aec6edb2ea423b73653d6a82e92eebd3bad5a6401ed','1f3c00b62dd37aa79146fd91e4a9ccc79e21332fe8242f9a6d50a55e334116f6',["paragraphs[2] and detailVi introduce out-of-basis mention of he Thap Bat Phi Tinh absent from supporting-star-release.v1.json (MDC-LEVELC/1 clean-room whitelist drift)"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'}),
 // P2:thien_quy:dien_trach:1 (substantive Level-C QA, digest f7851a5b…)
 'V3-QA-293':qaEntry('v3u-UDI6dGhpZW5fcXV5OmRpZW5fdHJhY2g6MQ','f7851a5b6062c25b0e42d1b2b2cdc12d573d98342336316904e3f0390fc524f1','c5b51f15d38fac8caff2e9865936eaab3910da0aaa821558b8518e37ebb018cb',["paragraphs[2] and detailVi introduce out-of-basis mention of he Thap Bat Phi Tinh absent from supporting-star-release.v1.json (MDC-LEVELC/1 clean-room whitelist drift)"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'}),
 // P2:thien_quy:quan_loc:1 (substantive Level-C QA, digest db858d3a…)
 'V3-QA-294':qaEntry('v3u-UDI6dGhpZW5fcXV5OnF1YW5fbG9jOjE','db858d3a76c4915ab6cdf8ef0c2924b969a254a13560a1e504630173e8d46a28','ae921cd0ed80a03b7693752a5189fc139611ca4dd853e1dc1ce6e9a5063071f1',["paragraphs[2] and detailVi introduce out-of-basis mention of he Thap Bat Phi Tinh absent from supporting-star-release.v1.json (MDC-LEVELC/1 clean-room whitelist drift)"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'}),
 // P2:thien_quy:no_boc:1 (substantive Level-C QA, digest 7b66e295…)
 'V3-QA-295':qaEntry('v3u-UDI6dGhpZW5fcXV5Om5vX2JvYzox','7b66e2958b2a6e3bfb8c4b6fa7e7d2f0149b3694ec5e911b7e5902cf93a2327a','51786cb4302a49412f04c321299013de015ff7301c45f2b099818170d7e152d0',["paragraphs[2] and detailVi introduce out-of-basis mention of he Thap Bat Phi Tinh absent from supporting-star-release.v1.json (MDC-LEVELC/1 clean-room whitelist drift)"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'}),
 // P2:thien_quy:thien_di:1 (substantive Level-C QA, digest 24282430…)
 'V3-QA-296':qaEntry('v3u-UDI6dGhpZW5fcXV5OnRoaWVuX2RpOjE','24282430ffb437de2d48db1f2398b389fa6b9f015bf635761488228c580a9685','442f74905d2e28129368008e34cdd88aff7de745ff283dca2d6ce032fa3c52ff',["paragraphs[2] and detailVi introduce out-of-basis mention of he Thap Bat Phi Tinh absent from supporting-star-release.v1.json (MDC-LEVELC/1 clean-room whitelist drift)"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'}),
 // P2:thien_quy:tat_ach:1 (substantive Level-C QA, digest 3b1788f3…)
 'V3-QA-297':qaEntry('v3u-UDI6dGhpZW5fcXV5OnRhdF9hY2g6MQ','3b1788f3bbc110e279b25a7eed9219b446b6e4ddc6d26759b9cf4d6b9880c760','8cc697586cfa30e09bb8c305357b87c196cade5faa61c1c8ef1dca89b30b24d7',["paragraphs[2] and detailVi introduce out-of-basis mention of he Thap Bat Phi Tinh absent from supporting-star-release.v1.json (MDC-LEVELC/1 clean-room whitelist drift)"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'}),
 // P2:thien_quy:tai_bach:1 (substantive Level-C QA, digest f8df6cf6…)
 'V3-QA-298':qaEntry('v3u-UDI6dGhpZW5fcXV5OnRhaV9iYWNoOjE','f8df6cf676497f9f4c006edb5a459adfdd8a1819b89493f3a800c31147ee5c6a','0aec3662f2d848d311317d89beefea36646daad3b7c51eac05ce93464d998509',["paragraphs[2] and detailVi introduce out-of-basis mention of he Thap Bat Phi Tinh absent from supporting-star-release.v1.json (MDC-LEVELC/1 clean-room whitelist drift)"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'}),
 // P2:thien_quy:tu_tuc:1 (substantive Level-C QA, digest c238d773…)
 'V3-QA-299':qaEntry('v3u-UDI6dGhpZW5fcXV5OnR1X3R1Yzox','c238d7734aa28d681832886b14957f736b5920631e446e51cc0a53070cf4b05e','db4da71ac0fd9d813158118b6e394e95b4feaf9cff4d5753c6c7d171d45ed49f',["paragraphs[2] and detailVi introduce out-of-basis mention of he Thap Bat Phi Tinh absent from supporting-star-release.v1.json (MDC-LEVELC/1 clean-room whitelist drift)"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'}),
 // P2:thien_quy:phu_the:1 (substantive Level-C QA, digest a1e48b2c…)
 'V3-QA-300':qaEntry('v3u-UDI6dGhpZW5fcXV5OnBodV90aGU6MQ','a1e48b2ce93b04bdaa5c0c8922b853ff0311e667f9700941ea44e6e560cf40d1','41bb87fed2eea5fab231d46f4d6ddfbcdfe7f42532ac295966bcdff39bf7c8af',["paragraphs[2] and detailVi introduce out-of-basis mention of he Thap Bat Phi Tinh absent from supporting-star-release.v1.json (MDC-LEVELC/1 clean-room whitelist drift)"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'}),
 // P2:thien_quy:huynh_de:1 (substantive Level-C QA, digest 5fbc21a2…)
 'V3-QA-301':qaEntry('v3u-UDI6dGhpZW5fcXV5Omh1eW5oX2RlOjE','5fbc21a28b5189da2907fddf7dd40c735cb316ed14ad3d1f7f364e421af4d596','d09b7030561c190fabea863f40733311712bd228e2c5e69807742dee74469076',["paragraphs[2] and detailVi introduce out-of-basis mention of he Thap Bat Phi Tinh absent from supporting-star-release.v1.json (MDC-LEVELC/1 clean-room whitelist drift)"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'}),
 // P2:thien_khong:phu_mau:1 (substantive Level-C QA, digest e6f79ef4…)
 'V3-QA-302':qaEntry('v3u-UDI6dGhpZW5fa2hvbmc6cGh1X21hdTox','e6f79ef4e49b562f03dae0e655f5f2891ca20f04ea8c5b05be6e4927c23ed193','113ffa4dc490897146203d95838cf3d7d7516346d4233cd77a032e6e415e0b92',["conditionVi and prose use contradictory clockwise wording (\"đứng ngay trước cung Thái Tuế một cung theo chiều thuận\") that clashes with thieu_duong (+1) and truc_phu (-1) despite tuviRules.mjs placing Thien Khong at fixChi(thaiTuePos + 1)"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'}),
 // P2:thien_khong:phuc_duc:1 (substantive Level-C QA, digest 46e1c885…)
 'V3-QA-303':qaEntry('v3u-UDI6dGhpZW5fa2hvbmc6cGh1Y19kdWM6MQ','46e1c885f7ef1d544cc3f30690be04c1a85707138e25095862816ce1cb613b8e','a75bb7ba50e85b261222165c8410478c305748cd9a2170daa75f0def29e70a2d',["conditionVi and prose use contradictory clockwise wording (\"đứng ngay trước cung Thái Tuế một cung theo chiều thuận\") that clashes with thieu_duong (+1) and truc_phu (-1) despite tuviRules.mjs placing Thien Khong at fixChi(thaiTuePos + 1)"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'}),
 // P2:thien_khong:dien_trach:1 (substantive Level-C QA, digest 8716edf9…)
 'V3-QA-304':qaEntry('v3u-UDI6dGhpZW5fa2hvbmc6ZGllbl90cmFjaDox','8716edf9c5f14edefd7417bbdb674af59995f7912d91fccc2f63bce29ab831b4','c34da7fd15bf38a51cfd71b0c73da01ce3c8fc3436e4a53f6e00509478550f50',["conditionVi and prose use contradictory clockwise wording (\"đứng ngay trước cung Thái Tuế một cung theo chiều thuận\") that clashes with thieu_duong (+1) and truc_phu (-1) despite tuviRules.mjs placing Thien Khong at fixChi(thaiTuePos + 1)"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'}),
 // P2:thien_khong:quan_loc:1 (substantive Level-C QA, digest 5b31531f…)
 'V3-QA-305':qaEntry('v3u-UDI6dGhpZW5fa2hvbmc6cXVhbl9sb2M6MQ','5b31531f63a276709f0b76e2f4a387233dfd449b26dacfbb84eb435bb25ce376','a15fb4f72086a6fc05d1bf9ac03e8164caf620372917e2163921169716ab73ce',["conditionVi and prose use contradictory clockwise wording (\"đứng ngay trước cung Thái Tuế một cung theo chiều thuận\") that clashes with thieu_duong (+1) and truc_phu (-1) despite tuviRules.mjs placing Thien Khong at fixChi(thaiTuePos + 1)"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'}),
 // P2:thien_khong:no_boc:1 (substantive Level-C QA, digest c5bf5077…)
 'V3-QA-306':qaEntry('v3u-UDI6dGhpZW5fa2hvbmc6bm9fYm9jOjE','c5bf50779e05bd09afed77db1c73c379677d7567aed6ad938f4ccec111b9b7ae','ae95ea1a021c4d6d96ed0ef0d9ae631dafa95425d98e56e840d3d4d6241136a8',["conditionVi and prose use contradictory clockwise wording (\"đứng ngay trước cung Thái Tuế một cung theo chiều thuận\") that clashes with thieu_duong (+1) and truc_phu (-1) despite tuviRules.mjs placing Thien Khong at fixChi(thaiTuePos + 1)"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'}),
 // P2:thien_khong:thien_di:1 (substantive Level-C QA, digest d4a52e21…)
 'V3-QA-307':qaEntry('v3u-UDI6dGhpZW5fa2hvbmc6dGhpZW5fZGk6MQ','d4a52e21b32493b66f10bc6ed9e4e2c7d3ea6c5218d01699ab9255af971faf87','22f8477702e0d7684bb01ce675ebeef3246f4d8d0e4a47fa287878bdf7616785',["conditionVi and prose use contradictory clockwise wording (\"đứng ngay trước cung Thái Tuế một cung theo chiều thuận\") that clashes with thieu_duong (+1) and truc_phu (-1) despite tuviRules.mjs placing Thien Khong at fixChi(thaiTuePos + 1)"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'}),
 // P2:thien_khong:tat_ach:1 (substantive Level-C QA, digest 0917a1c1…)
 'V3-QA-308':qaEntry('v3u-UDI6dGhpZW5fa2hvbmc6dGF0X2FjaDox','0917a1c1b966c70602de4f9827ea570db485156ca1581ecb2aa53e738835dd45','64b94cd66fdfad876d369c5a6a2b8bd1cdf30155c0a18b65f395a732db45b0a3',["conditionVi and prose use contradictory clockwise wording (\"đứng ngay trước cung Thái Tuế một cung theo chiều thuận\") that clashes with thieu_duong (+1) and truc_phu (-1) despite tuviRules.mjs placing Thien Khong at fixChi(thaiTuePos + 1)"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'}),
 // P2:thien_khong:tai_bach:1 (substantive Level-C QA, digest 53fac7d3…)
 'V3-QA-309':qaEntry('v3u-UDI6dGhpZW5fa2hvbmc6dGFpX2JhY2g6MQ','53fac7d31051fe62d55d6d3c8c42a36f801501471ddc279293e675e924354ec7','606f46198ccc36dd0fdbc51252dae0a3687c4f4d036d84e0ee780b4ee7a3324e',["conditionVi and prose use contradictory clockwise wording (\"đứng ngay trước cung Thái Tuế một cung theo chiều thuận\") that clashes with thieu_duong (+1) and truc_phu (-1) despite tuviRules.mjs placing Thien Khong at fixChi(thaiTuePos + 1)"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'}),
 // P2:thien_khong:tu_tuc:1 (substantive Level-C QA, digest df515053…)
 'V3-QA-310':qaEntry('v3u-UDI6dGhpZW5fa2hvbmc6dHVfdHVjOjE','df51505318462b8bfd045702fcd317f02bda7fafe4ab1ec67de494060e4f9f8f','5407201f267e61a2a6f87dde01cfcd7047d3ad82df16a1772330d0b2d852c63b',["conditionVi and prose use contradictory clockwise wording (\"đứng ngay trước cung Thái Tuế một cung theo chiều thuận\") that clashes with thieu_duong (+1) and truc_phu (-1) despite tuviRules.mjs placing Thien Khong at fixChi(thaiTuePos + 1)"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'}),
 // P2:thien_khong:phu_the:1 (substantive Level-C QA, digest 3e5b4922…)
 'V3-QA-311':qaEntry('v3u-UDI6dGhpZW5fa2hvbmc6cGh1X3RoZTox','3e5b4922b35995f690a2ae28a21003a1f0836c64c45572c1ebc8c94b5808a279','20c9c3088336ff827dfabc94d0a94c483bb4ecb9102283865a58ce9cdb9e7d22',["conditionVi and prose use contradictory clockwise wording (\"đứng ngay trước cung Thái Tuế một cung theo chiều thuận\") that clashes with thieu_duong (+1) and truc_phu (-1) despite tuviRules.mjs placing Thien Khong at fixChi(thaiTuePos + 1)"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'}),
 // P2:thien_khong:huynh_de:1 (substantive Level-C QA, digest 092a7781…)
 'V3-QA-312':qaEntry('v3u-UDI6dGhpZW5fa2hvbmc6aHV5bmhfZGU6MQ','092a7781f8c8ca03a338da7e7ca384c2a0f759d7c30a6bf805d8f9bc5feafebf','750637e502239fd27adb17e9897459fa0adaac758d0919e2c287a813bc2e7fa3',["conditionVi and prose use contradictory clockwise wording (\"đứng ngay trước cung Thái Tuế một cung theo chiều thuận\") that clashes with thieu_duong (+1) and truc_phu (-1) despite tuviRules.mjs placing Thien Khong at fixChi(thaiTuePos + 1)"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'}),
 // P2:thieu_duong:menh:1 (substantive Level-C QA, digest 5f4bac95…)
 'V3-QA-313':qaEntry('v3u-UDI6dGhpZXVfZHVvbmc6bWVuaDox','5f4bac9584eca19e1d783a486ca36142c8c22801c3da6f68b67339e3a4f4cc63','2f05070232167b81a7d378d07419bb7c81d736f2a129c841d9806678fc729f49',["conditionVi lacks standardized unambiguous Thái Tuế +1 cung theo chiều thuận offset phrasing matching tuviRules.mjs (tueArray[1] = fixChi(thaiTuePos + 1)) and sibling stars thien_khong/truc_phu"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'}),
 // P2:thieu_duong:phu_mau:1 (substantive Level-C QA, digest 390c8b33…)
 'V3-QA-314':qaEntry('v3u-UDI6dGhpZXVfZHVvbmc6cGh1X21hdTox','390c8b339c4c959fe1855dc02762410f3c872de7f37e70f65557f94b3572f863','aa638d17f6cbff0a3f3e31628490f4c7003fadcb3c8eb23bed052636ec8bcd65',["conditionVi lacks standardized unambiguous Thái Tuế +1 cung theo chiều thuận offset phrasing matching tuviRules.mjs (tueArray[1] = fixChi(thaiTuePos + 1)) and sibling stars thien_khong/truc_phu"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'}),
 // P2:thieu_duong:phuc_duc:1 (substantive Level-C QA, digest e65498ad…)
 'V3-QA-315':qaEntry('v3u-UDI6dGhpZXVfZHVvbmc6cGh1Y19kdWM6MQ','e65498ade5b83d87e3e77fe385c04846880f5982fcdb5012c85e0b0bd43f07a7','3d67fade23e3d4718b8c78f6c28d8e5d2301de50df1d1e548ba6a9e8c94da5d9',["conditionVi lacks standardized unambiguous Thái Tuế +1 cung theo chiều thuận offset phrasing matching tuviRules.mjs (tueArray[1] = fixChi(thaiTuePos + 1)) and sibling stars thien_khong/truc_phu"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'}),
 // P2:thieu_duong:dien_trach:1 (substantive Level-C QA, digest ad46797a…)
 'V3-QA-316':qaEntry('v3u-UDI6dGhpZXVfZHVvbmc6ZGllbl90cmFjaDox','ad46797a582c7687d2466dd210ea32c0fc2446833828ad6d9914f8167c91aaec','7140d36189530b69133921c3220addc0fabf55dcc21b3b0011ba66a52aa21769',["conditionVi lacks standardized unambiguous Thái Tuế +1 cung theo chiều thuận offset phrasing matching tuviRules.mjs (tueArray[1] = fixChi(thaiTuePos + 1)) and sibling stars thien_khong/truc_phu"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'}),
 // P2:thieu_duong:quan_loc:1 (substantive Level-C QA, digest df277556…)
 'V3-QA-317':qaEntry('v3u-UDI6dGhpZXVfZHVvbmc6cXVhbl9sb2M6MQ','df277556b65f8536e8018b6691d989aa98069169cc86cde087cd09b5655ce758','8f148cf69732524eb9957ef17b414f9546849f277551d214ea6435df83d1c47c',["conditionVi lacks standardized unambiguous Thái Tuế +1 cung theo chiều thuận offset phrasing matching tuviRules.mjs (tueArray[1] = fixChi(thaiTuePos + 1)) and sibling stars thien_khong/truc_phu"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'}),
 // P2:thieu_duong:no_boc:1 (substantive Level-C QA, digest e1162320…)
 'V3-QA-318':qaEntry('v3u-UDI6dGhpZXVfZHVvbmc6bm9fYm9jOjE','e1162320d84e3717f59d45c232c1deac3f2b74d835da034ba42a6d4f1ef9a3ff','3075247e561e34af8cc24ea86b4a096de916a346a54cb9bc58fa9e9ec3270636',["conditionVi lacks standardized unambiguous Thái Tuế +1 cung theo chiều thuận offset phrasing matching tuviRules.mjs (tueArray[1] = fixChi(thaiTuePos + 1)) and sibling stars thien_khong/truc_phu"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'}),
 // P2:thieu_duong:thien_di:1 (substantive Level-C QA, digest e3cd0e84…)
 'V3-QA-319':qaEntry('v3u-UDI6dGhpZXVfZHVvbmc6dGhpZW5fZGk6MQ','e3cd0e8440ef0586374f16565539eceb7739a8a681fa6847a2f09f5c218a54d9','a04a197c37265074656312188e172e974af002b922975c013ed0b60df3d1e9e2',["conditionVi lacks standardized unambiguous Thái Tuế +1 cung theo chiều thuận offset phrasing matching tuviRules.mjs (tueArray[1] = fixChi(thaiTuePos + 1)) and sibling stars thien_khong/truc_phu"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'}),
 // P2:thieu_duong:tat_ach:1 (substantive Level-C QA, digest 634d4c7a…)
 'V3-QA-320':qaEntry('v3u-UDI6dGhpZXVfZHVvbmc6dGF0X2FjaDox','634d4c7a49eb1d143659863f5cb837a502ee232e33a075dd8ad66c94da773ac7','cee0c100f83651f76786aa0416c3c58b57ea646e99132fa275f09713304d2113',["conditionVi lacks standardized unambiguous Thái Tuế +1 cung theo chiều thuận offset phrasing matching tuviRules.mjs (tueArray[1] = fixChi(thaiTuePos + 1)) and sibling stars thien_khong/truc_phu"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'}),
 // P2:thieu_duong:tai_bach:1 (substantive Level-C QA, digest ac692c09…)
 'V3-QA-321':qaEntry('v3u-UDI6dGhpZXVfZHVvbmc6dGFpX2JhY2g6MQ','ac692c09770e9e47d877e48ffa6fb3d11334f50766546a503b00793617c8cf23','28648a504f7a4fbc5234065dafeeea82e2f5394fc4d369ee930136428a1fa8cb',["conditionVi lacks standardized unambiguous Thái Tuế +1 cung theo chiều thuận offset phrasing matching tuviRules.mjs (tueArray[1] = fixChi(thaiTuePos + 1)) and sibling stars thien_khong/truc_phu"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'}),
 // P2:thieu_duong:tu_tuc:1 (substantive Level-C QA, digest a0fcdf08…)
 'V3-QA-322':qaEntry('v3u-UDI6dGhpZXVfZHVvbmc6dHVfdHVjOjE','a0fcdf08a2731b3b82933dc2dd461d97f008adad5877f6e295d476068642e964','4f262a4ecca09ac308b7b06c6955f6c32036e603c40d845c70004c9785cf265c',["conditionVi lacks standardized unambiguous Thái Tuế +1 cung theo chiều thuận offset phrasing matching tuviRules.mjs (tueArray[1] = fixChi(thaiTuePos + 1)) and sibling stars thien_khong/truc_phu"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'}),
 // P2:thieu_duong:phu_the:1 (substantive Level-C QA, digest 00f0d100…)
 'V3-QA-323':qaEntry('v3u-UDI6dGhpZXVfZHVvbmc6cGh1X3RoZTox','00f0d100337416b6c07c2bddc7264d94e16cc8976463d5224b9662308631e7da','416a9835473b7676a5970a6d897ce559cafc48ce3ff2edba9187d8f2cdc95970',["conditionVi lacks standardized unambiguous Thái Tuế +1 cung theo chiều thuận offset phrasing matching tuviRules.mjs (tueArray[1] = fixChi(thaiTuePos + 1)) and sibling stars thien_khong/truc_phu"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'}),
 // P2:thieu_duong:huynh_de:1 (substantive Level-C QA, digest 296fd930…)
 'V3-QA-324':qaEntry('v3u-UDI6dGhpZXVfZHVvbmc6aHV5bmhfZGU6MQ','296fd930be989066f96852aeabd0c2505292e7596ffe116ff91360eb2a1e2e3b','d8bbce92bebab5af148e424a968a8b6c78ef1f059031e0555250c2045e52638d',["conditionVi lacks standardized unambiguous Thái Tuế +1 cung theo chiều thuận offset phrasing matching tuviRules.mjs (tueArray[1] = fixChi(thaiTuePos + 1)) and sibling stars thien_khong/truc_phu"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'}),
 // P2:dau_quan:menh:1 (substantive Level-C QA, digest 4fc9f5b5…)
 'V3-QA-325':qaEntry('v3u-UDI6ZGF1X3F1YW46bWVuaDox','4fc9f5b50ee0aab6499d1b711fb184d85c544ffdc6789c2c1d634e1b14a7de9c','df268665f6e4668c14e4f03679a806013b6b24372fd2620138dd729b4ebed580',["paragraphs[0] on non-quan_loc palace embeds unscoped Quan Loc parenthetical clause (\"khi tọa Quan Lộc hội nhiều cát tinh sáng sủa nhất là Tử, Phủ thì chủ phú quý uy danh\") as if applicable to this palace"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'}),
 // P2:dau_quan:phu_mau:1 (substantive Level-C QA, digest 8b3cd5c9…)
 'V3-QA-326':qaEntry('v3u-UDI6ZGF1X3F1YW46cGh1X21hdTox','8b3cd5c961a7f2bb7b39086c44807477c3a6bff02d289a35a62ee5569d287499','5b77e179dc2e02b379d1f53d689b54b3c67a4191cdde7ff468b790a0743d4b46',["paragraphs[0] on non-quan_loc palace embeds unscoped Quan Loc parenthetical clause (\"khi tọa Quan Lộc hội nhiều cát tinh sáng sủa nhất là Tử, Phủ thì chủ phú quý uy danh\") as if applicable to this palace"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'}),
 // P2:dau_quan:phuc_duc:1 (substantive Level-C QA, digest 25941814…)
 'V3-QA-327':qaEntry('v3u-UDI6ZGF1X3F1YW46cGh1Y19kdWM6MQ','25941814888cd16f046490690827d7b8fa5e15da7e5c7ccefac99441699e1046','6dfff0369a1277fe41f673a3e1675282777fd481f66c215e1b084926f45bdf24',["paragraphs[0] on non-quan_loc palace embeds unscoped Quan Loc parenthetical clause (\"khi tọa Quan Lộc hội nhiều cát tinh sáng sủa nhất là Tử, Phủ thì chủ phú quý uy danh\") as if applicable to this palace"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'}),
 // P2:dau_quan:dien_trach:1 (substantive Level-C QA, digest 1372d8e8…)
 'V3-QA-328':qaEntry('v3u-UDI6ZGF1X3F1YW46ZGllbl90cmFjaDox','1372d8e8be619afefcd4b92efada8cdaff4135a66782f78a7f6f61f4e2d63272','4c266ec5f6126683476d8d5916d71e151c990c3fba193d3e13782507221b43fc',["paragraphs[0] on non-quan_loc palace embeds unscoped Quan Loc parenthetical clause (\"khi tọa Quan Lộc hội nhiều cát tinh sáng sủa nhất là Tử, Phủ thì chủ phú quý uy danh\") as if applicable to this palace"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'}),
 // P2:dau_quan:no_boc:1 (substantive Level-C QA, digest 5c2022b9…)
 'V3-QA-329':qaEntry('v3u-UDI6ZGF1X3F1YW46bm9fYm9jOjE','5c2022b9df88a11888470564a191dead38da1a5ccfb5cf296cd64ee06f512080','56d1bb092501d586b61855194aa30ba6d950048dbfa3461ec2f47c43375ead0c',["paragraphs[0] on non-quan_loc palace embeds unscoped Quan Loc parenthetical clause (\"khi tọa Quan Lộc hội nhiều cát tinh sáng sủa nhất là Tử, Phủ thì chủ phú quý uy danh\") as if applicable to this palace"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'}),
 // P2:dau_quan:thien_di:1 (substantive Level-C QA, digest 738c3095…)
 'V3-QA-330':qaEntry('v3u-UDI6ZGF1X3F1YW46dGhpZW5fZGk6MQ','738c3095ff52d6442cf83cca4cbcfbec17f3061da56952e1fa2e4d7757dc084d','1cf11c77f4823b3dfecb75842800ce577a05883bd86cd0b31e215e9b3f5a8f8b',["paragraphs[0] on non-quan_loc palace embeds unscoped Quan Loc parenthetical clause (\"khi tọa Quan Lộc hội nhiều cát tinh sáng sủa nhất là Tử, Phủ thì chủ phú quý uy danh\") as if applicable to this palace"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'}),
 // P2:dau_quan:tat_ach:1 (substantive Level-C QA, digest 4c10a97a…)
 'V3-QA-331':qaEntry('v3u-UDI6ZGF1X3F1YW46dGF0X2FjaDox','4c10a97aa35f0ee7c4507e43cc1f8b1610c53d2ef2fc8f9e66b25475a949f491','0c876eea958931c2611ba96ff0360786cf5c8324c93181020acdd5289d688a1a',["paragraphs[0] on non-quan_loc palace embeds unscoped Quan Loc parenthetical clause (\"khi tọa Quan Lộc hội nhiều cát tinh sáng sủa nhất là Tử, Phủ thì chủ phú quý uy danh\") as if applicable to this palace"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'}),
 // P2:dau_quan:tai_bach:1 (substantive Level-C QA, digest b5b6af4e…)
 'V3-QA-332':qaEntry('v3u-UDI6ZGF1X3F1YW46dGFpX2JhY2g6MQ','b5b6af4e30d0301fc7238535ca27b782497abebe24688373ac4f3f354ed51aca','a9fad2d1084f0cc4373d480aed233a826a37e5396ee110bbb8e3b000403dfa6d',["paragraphs[0] on non-quan_loc palace embeds unscoped Quan Loc parenthetical clause (\"khi tọa Quan Lộc hội nhiều cát tinh sáng sủa nhất là Tử, Phủ thì chủ phú quý uy danh\") as if applicable to this palace"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'}),
 // P2:dau_quan:tu_tuc:1 (substantive Level-C QA, digest 152beb71…)
 'V3-QA-333':qaEntry('v3u-UDI6ZGF1X3F1YW46dHVfdHVjOjE','152beb7170a64d526b3cb68e6b68dcb1632d4c46800ddbbdc983fbe46d6b3e57','b78d95e6f29e47d94ac2b3abbe9b6c3f269e8bf7e328d8a8dcb77756f0ead463',["paragraphs[0] on non-quan_loc palace embeds unscoped Quan Loc parenthetical clause (\"khi tọa Quan Lộc hội nhiều cát tinh sáng sủa nhất là Tử, Phủ thì chủ phú quý uy danh\") as if applicable to this palace"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'}),
 // P2:dau_quan:phu_the:1 (substantive Level-C QA, digest 01715073…)
 'V3-QA-334':qaEntry('v3u-UDI6ZGF1X3F1YW46cGh1X3RoZTox','017150731d015b775d82de72390e41f973ab8299cc1f489eeb2d0368cdf3c1d1','227c583b4325e5474a37d50ec6ae5d1f5b40a5ced66405d06ca3b94018bfa297',["paragraphs[0] on non-quan_loc palace embeds unscoped Quan Loc parenthetical clause (\"khi tọa Quan Lộc hội nhiều cát tinh sáng sủa nhất là Tử, Phủ thì chủ phú quý uy danh\") as if applicable to this palace"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'}),
 // P2:dau_quan:huynh_de:1 (substantive Level-C QA, digest c8b4b5d2…)
 'V3-QA-335':qaEntry('v3u-UDI6ZGF1X3F1YW46aHV5bmhfZGU6MQ','c8b4b5d27dd2a964f64566a37e002bcd19eb231a351ffc0c17b6412db04d5e14','e9f6d33437e6c6181c089312c791a0b7ef6acc586a066124559d9089a6b00258',["paragraphs[0] on non-quan_loc palace embeds unscoped Quan Loc parenthetical clause (\"khi tọa Quan Lộc hội nhiều cát tinh sáng sủa nhất là Tử, Phủ thì chủ phú quý uy danh\") as if applicable to this palace"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'}),
 // P2:dao_hoa:menh:1 (substantive Level-C QA, digest 8c5e5619…)
 'V3-QA-336':qaEntry('v3u-UDI6ZGFvX2hvYTptZW5oOjE','8c5e5619e7af6f2b5e03eaee7fbfa86246865f2604ffb6aa551954400e3cea25','d12e79b72fb16d2857c257fc5f422a7aa92d4396327f2d6eeb727f6f4e74f6ee',["polarity is set to unconditional unfavourable whereas the sole source (Toan Tap quyen 3) gives no verdict on Mao/Ngo (50% of birth years), contradicting paragraphs[1] and cautionVi"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'},'mixed'),
 // P2:dao_hoa:phu_mau:1 (substantive Level-C QA, digest ee295702…)
 'V3-QA-337':qaEntry('v3u-UDI6ZGFvX2hvYTpwaHVfbWF1OjE','ee2957022090a7efbe83e1f4c574bb7909ea63c65c4e0c60c0cdf9cb7e6a1d80','38bcad7807cb7154f1f879a5e3e56214fe4882eb4dd41aaa5c0401c315367004',["polarity is set to unconditional unfavourable whereas the sole source (Toan Tap quyen 3) gives no verdict on Mao/Ngo (50% of birth years), contradicting paragraphs[1] and cautionVi"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'},'mixed'),
 // P2:dao_hoa:phuc_duc:1 (substantive Level-C QA, digest 8d0f5967…)
 'V3-QA-338':qaEntry('v3u-UDI6ZGFvX2hvYTpwaHVjX2R1Yzox','8d0f59672de8bc8d15b3ebd202c5629475c08aff80cfbf5caa0889b8c17c9557','6bc62011ff8d0cb29806d8c0bcc6ab185758b265ee1afbff56cf3d27f2fb370b',["polarity is set to unconditional unfavourable whereas the sole source (Toan Tap quyen 3) gives no verdict on Mao/Ngo (50% of birth years), contradicting paragraphs[1] and cautionVi"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'},'mixed'),
 // P2:dao_hoa:dien_trach:1 (substantive Level-C QA, digest 3db7a2bd…)
 'V3-QA-339':qaEntry('v3u-UDI6ZGFvX2hvYTpkaWVuX3RyYWNoOjE','3db7a2bd9469cde17d2f0c7b27bdf1e03e4f84a854710617162f59fb9ce169da','6bf1133f0de4fabdfb3308f5182b725a613b39d172431fc3c9013eb5ba75389a',["polarity is set to unconditional unfavourable whereas the sole source (Toan Tap quyen 3) gives no verdict on Mao/Ngo (50% of birth years), contradicting paragraphs[1] and cautionVi"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'},'mixed'),
 // P2:dao_hoa:quan_loc:1 (substantive Level-C QA, digest ee344289…)
 'V3-QA-340':qaEntry('v3u-UDI6ZGFvX2hvYTpxdWFuX2xvYzox','ee34428906e9051839235b793d93a4863a9043e0be589bf6139eb3938f695b41','c85d19c510e149ab0dde87ccea30fbfca31721492ffa4c5c2d37bafcb485288e',["polarity is set to unconditional unfavourable whereas the sole source (Toan Tap quyen 3) gives no verdict on Mao/Ngo (50% of birth years), contradicting paragraphs[1] and cautionVi"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'},'mixed'),
 // P2:dao_hoa:no_boc:1 (substantive Level-C QA, digest 35b8f554…)
 'V3-QA-341':qaEntry('v3u-UDI6ZGFvX2hvYTpub19ib2M6MQ','35b8f5541604acb3e87680ff3178fd6551dfbde2f0bbe0c173bf3caac368ea28','19680b11473326faac93d1f71cd53c60e0f5e05ade86c62cf1d6ea16ef9fc55c',["polarity is set to unconditional unfavourable whereas the sole source (Toan Tap quyen 3) gives no verdict on Mao/Ngo (50% of birth years), contradicting paragraphs[1] and cautionVi"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'},'mixed'),
 // P2:dao_hoa:thien_di:1 (substantive Level-C QA, digest f5b5bad3…)
 'V3-QA-342':qaEntry('v3u-UDI6ZGFvX2hvYTp0aGllbl9kaTox','f5b5bad3551b5db3e83a9e6dea90567b1fd9a6154e12b0c09e9feccb76010e43','10a7b090ebcb883dd1d4cdad97515693a803eb3b0be90db852e5285bdee86240',["polarity is set to unconditional unfavourable whereas the sole source (Toan Tap quyen 3) gives no verdict on Mao/Ngo (50% of birth years), contradicting paragraphs[1] and cautionVi"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'},'mixed'),
 // P2:dao_hoa:tat_ach:1 (substantive Level-C QA, digest 82664e84…)
 'V3-QA-343':qaEntry('v3u-UDI6ZGFvX2hvYTp0YXRfYWNoOjE','82664e84da44bfb82ea48f1572e0a88671dc30caa2a788ee6ce92e6d45d9e7af','346806e1d5189b7dba6e662252f4fc1240b173e09273152be2842f9374b126d7',["polarity is set to unconditional unfavourable whereas the sole source (Toan Tap quyen 3) gives no verdict on Mao/Ngo (50% of birth years), contradicting paragraphs[1] and cautionVi"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'},'mixed'),
 // P2:dao_hoa:tai_bach:1 (substantive Level-C QA, digest 2eaeba22…)
 'V3-QA-344':qaEntry('v3u-UDI6ZGFvX2hvYTp0YWlfYmFjaDox','2eaeba22910b230f0133669614a4cf2a40a6c1a8ebc083b9fa1da37c022cdbf0','70068ce73f11ad867fd98318b6302b9007dc533a8692020a33c36a6fd821c996',["polarity is set to unconditional unfavourable whereas the sole source (Toan Tap quyen 3) gives no verdict on Mao/Ngo (50% of birth years), contradicting paragraphs[1] and cautionVi"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'},'mixed'),
 // P2:dao_hoa:tu_tuc:1 (substantive Level-C QA, digest 784b61fa…)
 'V3-QA-345':qaEntry('v3u-UDI6ZGFvX2hvYTp0dV90dWM6MQ','784b61facf4643c0ef338a60ca646dfa8eda8c70067a1356dd034bdfc40f0fdb','26f6d1c90f5adbc20a6b3b75d653cc4f654be9adeadcab3afebe5cee8cac8883',["polarity is set to unconditional unfavourable whereas the sole source (Toan Tap quyen 3) gives no verdict on Mao/Ngo (50% of birth years), contradicting paragraphs[1] and cautionVi"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'},'mixed'),
 // P2:dao_hoa:phu_the:1 (substantive Level-C QA, digest 1cbae81b…)
 'V3-QA-346':qaEntry('v3u-UDI6ZGFvX2hvYTpwaHVfdGhlOjE','1cbae81b1ce53d8aadc5d3a189732e8ed786f718df61668ff0b6a31f8ea67326','53b464eec06692bf895f28b6c54b6655e750eff61b08942ff603e43a43943fc2',["polarity is set to unconditional unfavourable whereas the sole source (Toan Tap quyen 3) gives no verdict on Mao/Ngo (50% of birth years), contradicting paragraphs[1] and cautionVi"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'},'mixed'),
 // P2:dao_hoa:huynh_de:1 (substantive Level-C QA, digest 045151bb…)
 'V3-QA-347':qaEntry('v3u-UDI6ZGFvX2hvYTpodXluaF9kZTox','045151bbf20a84465a096103b829d7c5a499540f2a329c1f10ec0854a34e5c18','6f1cd47c4d3bf5c5e2fd76ff27a0ad00c4b615576afbffa65b1f879be3195c93',["polarity is set to unconditional unfavourable whereas the sole source (Toan Tap quyen 3) gives no verdict on Mao/Ngo (50% of birth years), contradicting paragraphs[1] and cautionVi"],undefined,{kind:'ai-agent',agent:'antigravity-argon',model:'gemini-4-carbon-high'},'mixed'),
 // P2:thai_duong:huynh_de:1 (PR #1074 trine-disclosure QA, digest d26e84e8…)
 'V3-QA-348':qaEntry('v3u-UDI6dGhhaV9kdW9uZzpodXluaF9kZTox','d26e84e84f04a0dca7dbedafd59c2d418d1c418e7380d68a3e0c67dd165ce4a6','dbf50d485fb70a65b2fc1adad7529aef47bffa5cea706a88ae7b098e3ac52753',["exclusionVi/conditionVi omit tam hop / tam phuong non-evaluation disclosure required under MDC-P2SETS/1#P2-SISHA"],undefined,{kind:'ai-agent',agent:'f0132cfa27ebc935efe364880837c3a0',model:'gemini-4-carbon-high'}),
 // P2:thai_duong:tu_tuc:1 (PR #1074 trine-disclosure QA, digest a03042df…)
 'V3-QA-349':qaEntry('v3u-UDI6dGhhaV9kdW9uZzp0dV90dWM6MQ','a03042dff09bcb8bf392a0fedd4cd7430a0867a44db57dea24cc6979c12e795a','eb9d0e195531cbc955918fc5a3b2691c6aa3bfbb19a3b5938246ab1917daee89',["exclusionVi/conditionVi omit tam hop / tam phuong non-evaluation disclosure required under MDC-P2SETS/1#P2-SISHA"],undefined,{kind:'ai-agent',agent:'f0132cfa27ebc935efe364880837c3a0',model:'gemini-4-carbon-high'}),
 // P2:thai_duong:tat_ach:2 (PR #1074 trine-disclosure QA, digest 6efce112…)
 'V3-QA-350':qaEntry('v3u-UDI6dGhhaV9kdW9uZzp0YXRfYWNoOjI','6efce112217ffda409836dccf615068db2113d39a120426b4ab3e5d4c8ad30d3','16f5dd018eac4bf7a41bc1d2807b408677eafbd03d138843301d4f4f3b09297a',["exclusionVi/conditionVi omit both opposite-palace (Phu Mau) and tam hop non-evaluation disclosures for Kinh/Da and supporting stars at tat_ach"],undefined,{kind:'ai-agent',agent:'f0132cfa27ebc935efe364880837c3a0',model:'gemini-4-carbon-high'}),
 // P2:thai_am:phu_the:1 (PR #1074 trine-disclosure QA, digest ceab4b39…)
 'V3-QA-351':qaEntry('v3u-UDI6dGhhaV9hbTpwaHVfdGhlOjE','ceab4b39de49cf207d758ef978bab26d0b55447d70f9a0d76d651fa960868060','2c51db774d271b90b9449c6cbc259f4ecdf76bd47e9901847230d1c441c1d85e',["exclusionVi/conditionVi omit tam hop / tam phuong non-evaluation disclosure required under MDC-P2SETS/1#P2-SISHA"],undefined,{kind:'ai-agent',agent:'f0132cfa27ebc935efe364880837c3a0',model:'gemini-4-carbon-high'}),
 // P2:da_la:tu_tuc:1 (W11-3 MDC-LEVELC/2 QA, digest 5c56ee1f857b…)
 'V3-QA-352':qaEntry('v3u-UDI6ZGFfbGE6dHVfdHVjOjE','5c56ee1f857ba93ee12afd30d9c46f85bb4e20cabcd98f5d88034b9b757cbedb','2cc4bcf173cf91f272c79e0aa6e64140d4d986b3ae9fcfbac3bcbc302985ada5',["false classical-absence claims contradicting explicit sibling(s) P2:da_la:tu_tuc:2, P2:da_la:tu_tuc:3, P2:da_la:tu_tuc:4 and total word count 1372 > 600w target"],undefined,{kind:'ai-agent',agent:'eb10babe-4149-46e0-bf3b-02bd184b7c4d',model:'gemini-4-carbon-high'}),
 // P2:dia_khong:menh:1 (W11-3 MDC-LEVELC/2 QA, digest 3d7c6e253469…)
 'V3-QA-353':qaEntry('v3u-UDI6ZGlhX2tob25nOm1lbmg6MQ','3d7c6e253469bdf68904e5d5df8c8968e2c6b295e7ada93e76531727e0115633','5c82d175fcd2be62f899dd5ea5d3d9141213b7a1ef05a48725fd657fc6ac81bc',["false classical-absence claims contradicting explicit sibling(s) P2:dia_khong:menh:2 and total word count 1066 > 600w target"],undefined,{kind:'ai-agent',agent:'eb10babe-4149-46e0-bf3b-02bd184b7c4d',model:'gemini-4-carbon-high'}),
 // P2:hoa_tinh:huynh_de:1 (W11-3 MDC-LEVELC/2 QA, digest a7ee7946527e…)
 'V3-QA-354':qaEntry('v3u-UDI6aG9hX3Rpbmg6aHV5bmhfZGU6MQ','a7ee7946527e7fea9a01ff58e7ea6592046d5ab7678844f7e8844f91a2b8b089','09e07c7448bd9a232f116cfa085fd90c463d85815c81dade566539bc85413f00',["false classical-absence claims contradicting explicit sibling(s) P2:hoa_tinh:huynh_de:2 and total word count 1079 > 600w target"],undefined,{kind:'ai-agent',agent:'49988fc2-c1a8-43eb-a9b9-94ac433c6451',model:'gemini-4-carbon-high'}),
 // P2:hoa_tinh:menh:1 (W11-3 MDC-LEVELC/2 QA, digest f2b76f30e6ab…)
 'V3-QA-355':qaEntry('v3u-UDI6aG9hX3Rpbmg6bWVuaDox','f2b76f30e6ab5fc9b6e3af5ae0bb5f7c4627ab07f0b3c30955677e6658f0969b','6eb63f2677702a5d97f9c1192cf89cbfc4238a567b78620115899bd3e91627fd',["false classical-absence claims contradicting explicit sibling(s) P2:hoa_tinh:menh:2, P2:hoa_tinh:menh:3 and total word count 1060 > 600w target"],undefined,{kind:'ai-agent',agent:'49988fc2-c1a8-43eb-a9b9-94ac433c6451',model:'gemini-4-carbon-high'}),
 // P2:hoa_tinh:no_boc:1 (W11-3 MDC-LEVELC/2 QA, digest 7be9b49f1520…)
 'V3-QA-356':qaEntry('v3u-UDI6aG9hX3Rpbmg6bm9fYm9jOjE','7be9b49f1520f24d09174a87767819ababef3469df77903f8aaa2b871ed6a2e3','13ce83f0c5ddfd14e5773a6d305107e257cea9ffd59b34ab78a0756fd31947a3',["false classical-absence claims contradicting explicit sibling(s) P2:hoa_tinh:no_boc:2 and total word count 1099 > 600w target"],undefined,{kind:'ai-agent',agent:'49988fc2-c1a8-43eb-a9b9-94ac433c6451',model:'gemini-4-carbon-high'}),
 // P2:hoa_tinh:quan_loc:1 (W11-3 MDC-LEVELC/2 QA, digest 23b19ba4ae22…)
 'V3-QA-357':qaEntry('v3u-UDI6aG9hX3Rpbmg6cXVhbl9sb2M6MQ','23b19ba4ae229ec4aff873b6edb550df240bc59f14d5891ff310b171527c11ac','3ce5126b078823e1fca39a7403ae1bbe3e8f7b48e50a4a9caebd47f0c5959b81',["false classical-absence claims contradicting explicit sibling(s) P2:hoa_tinh:quan_loc:2 and total word count 1081 > 600w target"],undefined,{kind:'ai-agent',agent:'49988fc2-c1a8-43eb-a9b9-94ac433c6451',model:'gemini-4-carbon-high'}),
 // P2:hoa_tinh:tai_bach:1 (W11-3 MDC-LEVELC/2 QA, digest 3028caf51544…)
 'V3-QA-358':qaEntry('v3u-UDI6aG9hX3Rpbmg6dGFpX2JhY2g6MQ','3028caf51544dd79560d1be19dc987ec5b130cce751421b2fe25962dc5df7689','e16ab8ac9b44a429325f87c986eb0b862fef8f117dcf60a2793929954b48dd51',["false classical-absence claims contradicting explicit sibling(s) P2:hoa_tinh:tai_bach:2, P2:hoa_tinh:tai_bach:3 and total word count 1080 > 600w target"],undefined,{kind:'ai-agent',agent:'49988fc2-c1a8-43eb-a9b9-94ac433c6451',model:'gemini-4-carbon-high'}),
 // P2:hoa_tinh:tu_tuc:1 (W11-3 MDC-LEVELC/2 QA, digest 310be973966a…)
 'V3-QA-359':qaEntry('v3u-UDI6aG9hX3Rpbmg6dHVfdHVjOjE','310be973966a34dcbd9f9355543ad41d2a5ae2c450140661dc86ffe013597539','6cddb51e12058a48649ba629ed20f513be320199cd1893110ed74290dfac804f',["false classical-absence claims contradicting explicit sibling(s) P2:hoa_tinh:tu_tuc:2 and total word count 1355 > 600w target"],undefined,{kind:'ai-agent',agent:'49988fc2-c1a8-43eb-a9b9-94ac433c6451',model:'gemini-4-carbon-high'}),
 // P2:huu_bat:menh:1 (W11-3 MDC-LEVELC/2 QA, digest c3e0e389fdf1…)
 'V3-QA-360':qaEntry('v3u-UDI6aHV1X2JhdDptZW5oOjE','c3e0e389fdf140117b8c87c8a4bfba0e8bb73d7f20bcf71d99737cfc6901e92e','38831ee379e91b43eea00ead3782c80bf3aacdbacd1d836eabd3f1874f6fc062',["false classical-absence claims contradicting explicit sibling(s) P2:huu_bat:menh:2, P2:huu_bat:menh:3 and total word count 1047 > 600w target"],undefined,{kind:'ai-agent',agent:'eb10babe-4149-46e0-bf3b-02bd184b7c4d',model:'gemini-4-carbon-high'}),
 // P2:huu_bat:phu_the:1 (W11-3 MDC-LEVELC/2 QA, digest 0682b0e13c00…)
 'V3-QA-361':qaEntry('v3u-UDI6aHV1X2JhdDpwaHVfdGhlOjE','0682b0e13c00a2596cf4eeb0c6dfc777e4198da04c2420b46bb48633f0b56f83','1ac89f505ac0098b44bf70ca18941c2ab143d4ce7db4a24fab13c0556f160a4e',["false classical-absence claims contradicting explicit sibling(s) P2:huu_bat:phu_the:2 and total word count 1074 > 600w target"],undefined,{kind:'ai-agent',agent:'eb10babe-4149-46e0-bf3b-02bd184b7c4d',model:'gemini-4-carbon-high'}),
 // P2:kinh_duong:menh:1 (W11-3 MDC-LEVELC/2 QA, digest f4d57be7f004…)
 'V3-QA-362':qaEntry('v3u-UDI6a2luaF9kdW9uZzptZW5oOjE','f4d57be7f004ba7e8e52a48e839c7336b14723252752479442d25cfb06ac1745','6a54364270b6775fc9bd1e394d626f38c5e8434b407b09c9638c71d03c36e9d0',["false classical-absence claims contradicting explicit sibling(s) P2:kinh_duong:menh:2, P2:kinh_duong:menh:4 and total word count 1099 > 600w target"],undefined,{kind:'ai-agent',agent:'58b432dc-08ad-45a1-86c5-0d41ec516c0c',model:'gemini-4-carbon-high'}),
 // P2:kinh_duong:phu_mau:1 (W11-3 MDC-LEVELC/2 QA, digest c3a6cb8f0cd0…)
 'V3-QA-363':qaEntry('v3u-UDI6a2luaF9kdW9uZzpwaHVfbWF1OjE','c3a6cb8f0cd01f5b2e433341f992b2300591fba0594ddbcb9c7194613cb55d7e','2ff52affa059344020b45d663919792ebeb2c669546b399f6554d08458dc6fac',["false classical-absence claims contradicting explicit sibling(s) P2:kinh_duong:phu_mau:2 and total word count 1281 > 600w target"],undefined,{kind:'ai-agent',agent:'58b432dc-08ad-45a1-86c5-0d41ec516c0c',model:'gemini-4-carbon-high'}),
 // P2:kinh_duong:tu_tuc:1 (W11-3 MDC-LEVELC/2 QA, digest bce2500d145e…)
 'V3-QA-364':qaEntry('v3u-UDI6a2luaF9kdW9uZzp0dV90dWM6MQ','bce2500d145ec322d9d2ef46c962c6a0b861ec858cad25e29c56915bf2004685','6649dc13e6d6ba7e1c54ef7b445f3074fc4a242ce660a35e92df991aa67e86d7',["false classical-absence claims contradicting explicit sibling(s) P2:kinh_duong:tu_tuc:2, P2:kinh_duong:tu_tuc:3, P2:kinh_duong:tu_tuc:4 and total word count 1394 > 600w target"],undefined,{kind:'ai-agent',agent:'58b432dc-08ad-45a1-86c5-0d41ec516c0c',model:'gemini-4-carbon-high'}),
 // P2:linh_tinh:dien_trach:1 (W11-3 MDC-LEVELC/2 QA, digest 792e2e86d01a…)
 'V3-QA-365':qaEntry('v3u-UDI6bGluaF90aW5oOmRpZW5fdHJhY2g6MQ','792e2e86d01ad4e0de0d7b7b4bb014fa352c99dd0838dd56eedff75b1605c06d','1ce177d62f996fe6597738089ebdf1f224a817e527aa9a977441c712170308c7',["false classical-absence claims contradicting explicit sibling(s) P2:linh_tinh:dien_trach:2, P2:linh_tinh:dien_trach:3 and total word count 1075 > 600w target"],undefined,{kind:'ai-agent',agent:'49988fc2-c1a8-43eb-a9b9-94ac433c6451',model:'gemini-4-carbon-high'}),
 // P2:linh_tinh:huynh_de:1 (W11-3 MDC-LEVELC/2 QA, digest 9ebdd8c76053…)
 'V3-QA-366':qaEntry('v3u-UDI6bGluaF90aW5oOmh1eW5oX2RlOjE','9ebdd8c76053d381e51f95a7e79f300d7bac4ca150f4d755c52f8f011c9e8dda','eff91186c504c3c5413dd88dc571b1cb53efaac9078f8301636ee8b926c02a6a',["false classical-absence claims contradicting explicit sibling(s) P2:linh_tinh:huynh_de:2 and total word count 1071 > 600w target"],undefined,{kind:'ai-agent',agent:'49988fc2-c1a8-43eb-a9b9-94ac433c6451',model:'gemini-4-carbon-high'}),
 // P2:linh_tinh:menh:1 (W11-3 MDC-LEVELC/2 QA, digest 0d67c5ca85cc…)
 'V3-QA-367':qaEntry('v3u-UDI6bGluaF90aW5oOm1lbmg6MQ','0d67c5ca85ccd9211d78d6f78c865c70282352293b617ad3b6977f050b0f5933','880fd58539a56895f90acb782fefd5ffd45c9a5bf1c75c25007a0e175f31d4de',["false classical-absence claims contradicting explicit sibling(s) P2:linh_tinh:menh:2, P2:linh_tinh:menh:3 and total word count 1052 > 600w target"],undefined,{kind:'ai-agent',agent:'49988fc2-c1a8-43eb-a9b9-94ac433c6451',model:'gemini-4-carbon-high'}),
 // P2:linh_tinh:no_boc:1 (W11-3 MDC-LEVELC/2 QA, digest 6e24d226a506…)
 'V3-QA-368':qaEntry('v3u-UDI6bGluaF90aW5oOm5vX2JvYzox','6e24d226a50665da364e1cc09de2f3bee4642f24006e4437fba935319e6716cd','c4bc65367aa44e45624c8d9d5f1d7cc5b2c401355a9da7a94e56d4b9b3d201ba',["false classical-absence claims contradicting explicit sibling(s) P2:linh_tinh:no_boc:2, P2:linh_tinh:no_boc:3 and total word count 1091 > 600w target"],undefined,{kind:'ai-agent',agent:'49988fc2-c1a8-43eb-a9b9-94ac433c6451',model:'gemini-4-carbon-high'}),
 // P2:linh_tinh:quan_loc:1 (W11-3 MDC-LEVELC/2 QA, digest a3ab53eb3fcc…)
 'V3-QA-369':qaEntry('v3u-UDI6bGluaF90aW5oOnF1YW5fbG9jOjE','a3ab53eb3fccca7d720f25b2f8591cee51db95789cd5019198353ebdbf812d33','2b2cd2e29ad54f053264a82779498ec3e2db6883692bd2bbf02d31a5e75c1f8f',["false classical-absence claims contradicting explicit sibling(s) P2:linh_tinh:quan_loc:2 and total word count 1073 > 600w target"],undefined,{kind:'ai-agent',agent:'49988fc2-c1a8-43eb-a9b9-94ac433c6451',model:'gemini-4-carbon-high'}),
 // P2:linh_tinh:tu_tuc:1 (W11-3 MDC-LEVELC/2 QA, digest 0f1bacff693f…)
 'V3-QA-370':qaEntry('v3u-UDI6bGluaF90aW5oOnR1X3R1Yzox','0f1bacff693ff4daffa063e5f49f3d43d619132331ee8c9ee7e2ca118472ef2f','c8dea0f776979a9e766311fee5905933d5e5daf103826822fe18ab8801524da0',["false classical-absence claims contradicting explicit sibling(s) P2:linh_tinh:tu_tuc:2 and total word count 1347 > 600w target"],undefined,{kind:'ai-agent',agent:'49988fc2-c1a8-43eb-a9b9-94ac433c6451',model:'gemini-4-carbon-high'}),
 // P2:loc_ton:huynh_de:1 (W11-3 MDC-LEVELC/2 QA, digest 9ddf4ac331fe…)
 'V3-QA-371':qaEntry('v3u-UDI6bG9jX3RvbjpodXluaF9kZTox','9ddf4ac331fed5f32655f46976ca4fca0744520debd897379ecbb273a180bbd1','e5ce46555c1f4a477bc055c8c37d1b38521cc51c497464a5679889d6749bd4cb',["false classical-absence claims contradicting explicit sibling(s) P2:loc_ton:huynh_de:2 and total word count 1146 > 600w target"],undefined,{kind:'ai-agent',agent:'58b432dc-08ad-45a1-86c5-0d41ec516c0c',model:'gemini-4-carbon-high'}),
 // P2:loc_ton:menh:1 (W11-3 MDC-LEVELC/2 QA, digest cb15ec9991b2…)
 'V3-QA-372':qaEntry('v3u-UDI6bG9jX3RvbjptZW5oOjE','cb15ec9991b2a391104f40ecad0762fdae24720d7401f6a392c205847b261081','3abc99446401493de87adfaaf9d7011f306846b6f88d23a90aa4b884d99cd5fc',["false classical-absence claims contradicting explicit sibling(s) P2:loc_ton:menh:3 and total word count 1127 > 600w target"],undefined,{kind:'ai-agent',agent:'58b432dc-08ad-45a1-86c5-0d41ec516c0c',model:'gemini-4-carbon-high'}),
 // P2:ta_phu:menh:1 (W11-3 MDC-LEVELC/2 QA, digest 8d6d7696eaf8…)
 'V3-QA-373':qaEntry('v3u-UDI6dGFfcGh1Om1lbmg6MQ','8d6d7696eaf8cee74ecdf3a93b8389a509f25e153fd9a8a6278fee7cf2a7acd2','9cd81066d3ee390cf722b0f08be0f7f825b19b9df1d335f28213f39c9a1999c0',["false classical-absence claims contradicting explicit sibling(s) P2:ta_phu:menh:2, P2:ta_phu:menh:3, P2:ta_phu:menh:4 and total word count 1079 > 600w target"],undefined,{kind:'ai-agent',agent:'cac8dc49-0b1e-4b41-83b0-1681a8f68c6f',model:'gemini-4-carbon-high'}),
 // P2:ta_phu:no_boc:1 (W11-3 MDC-LEVELC/2 QA, digest b394b7a49aa0…)
 'V3-QA-374':qaEntry('v3u-UDI6dGFfcGh1Om5vX2JvYzox','b394b7a49aa0167233e4d8464688e3ec3fbc141f97c821b030d1efd297ee57b5','b43148d45fc752e0a6ad37d557a547e37dacff35a4b1ed39458a59aa60f84a8e',["false classical-absence claims contradicting explicit sibling(s) P2:ta_phu:no_boc:2 and total word count 1118 > 600w target"],undefined,{kind:'ai-agent',agent:'cac8dc49-0b1e-4b41-83b0-1681a8f68c6f',model:'gemini-4-carbon-high'}),
 // P2:ta_phu:phu_the:1 (W11-3 MDC-LEVELC/2 QA, digest 9d4370c501c7…)
 'V3-QA-375':qaEntry('v3u-UDI6dGFfcGh1OnBodV90aGU6MQ','9d4370c501c7979ecad2cc79435968c70a1cd54e7e7ad7c3120a4f0a8311759f','515768760174fbc56bb7495555b0cd814bf7c8ae9a7d1164e42dbcbd0e09bb5f',["false classical-absence claims contradicting explicit sibling(s) P2:ta_phu:phu_the:2 and total word count 1106 > 600w target"],undefined,{kind:'ai-agent',agent:'cac8dc49-0b1e-4b41-83b0-1681a8f68c6f',model:'gemini-4-carbon-high'}),
 // P2:ta_phu:phuc_duc:1 (W11-3 MDC-LEVELC/2 QA, digest 302b5d9f1555…)
 'V3-QA-376':qaEntry('v3u-UDI6dGFfcGh1OnBodWNfZHVjOjE','302b5d9f1555f0660ef3448ab4abc2e05d3d4a73b275210c3c052352151b01ca','d289d3b986cac4f7b6572709d43d7207763fba69b9a3fa89e978fbcd6030fb7b',["false classical-absence claims contradicting explicit sibling(s) P2:ta_phu:phuc_duc:2 and total word count 1099 > 600w target"],undefined,{kind:'ai-agent',agent:'cac8dc49-0b1e-4b41-83b0-1681a8f68c6f',model:'gemini-4-carbon-high'}),
 // P2:ta_phu:quan_loc:1 (W11-3 MDC-LEVELC/2 QA, digest 09ee437f1360…)
 'V3-QA-377':qaEntry('v3u-UDI6dGFfcGh1OnF1YW5fbG9jOjE','09ee437f136048ca86af86a220d91d8f5666da334ff952d9ecee162c9b8a6ac1','8fde23e8789781c4c27533b58f8156076dc224e482e34ec81a796f27e82d9012',["false classical-absence claims contradicting explicit sibling(s) P2:ta_phu:quan_loc:2, P2:ta_phu:quan_loc:3 and total word count 1100 > 600w target"],undefined,{kind:'ai-agent',agent:'cac8dc49-0b1e-4b41-83b0-1681a8f68c6f',model:'gemini-4-carbon-high'}),
 // P2:ta_phu:tu_tuc:1 (W11-3 MDC-LEVELC/2 QA, digest bc4ac067c39e…)
 'V3-QA-378':qaEntry('v3u-UDI6dGFfcGh1OnR1X3R1Yzox','bc4ac067c39e64f06c81042e365e1283718afa2f1da5849d644cef3cb5234f7e','89890ab2966a1875cca2308f09a862b9c51533a60673639b013817ccbcf6feaa',["false classical-absence claims contradicting explicit sibling(s) P2:ta_phu:tu_tuc:3 and total word count 1374 > 600w target"],undefined,{kind:'ai-agent',agent:'cac8dc49-0b1e-4b41-83b0-1681a8f68c6f',model:'gemini-4-carbon-high'}),
 // P2:van_khuc:dien_trach:1 (W11-3 MDC-LEVELC/2 QA, digest b85a4a7a3782…)
 'V3-QA-379':qaEntry('v3u-UDI6dmFuX2todWM6ZGllbl90cmFjaDox','b85a4a7a378268e0e7a6b24d5299a33ccd7202278e90481296cf1f03419e6630','b684c89c97bb25b52bdd13d4996ab9ce51ef920a262d92d3583d8115ebdc0ec2',["false classical-absence claims contradicting explicit sibling(s) P2:van_khuc:dien_trach:2, P2:van_khuc:dien_trach:3, P2:van_khuc:dien_trach:4 and total word count 1065 > 600w target"],undefined,{kind:'ai-agent',agent:'58b432dc-08ad-45a1-86c5-0d41ec516c0c',model:'gemini-4-carbon-high'}),
 // P2:van_khuc:menh:1 (W11-3 MDC-LEVELC/2 QA, digest 7abe7a30ea00…)
 'V3-QA-380':qaEntry('v3u-UDI6dmFuX2todWM6bWVuaDox','7abe7a30ea000022ddda1a71bd3bc20a345ced7e6a3b0d8ab168a2e7db1bb7b3','cbec8f13a4ef3ec74fe38636be75f1af539a3fb238d0571f65e8f142f5c655d7',["false classical-absence claims contradicting explicit sibling(s) P2:van_khuc:menh:2, P2:van_khuc:menh:3, P2:van_khuc:menh:4 and total word count 1042 > 600w target"],undefined,{kind:'ai-agent',agent:'58b432dc-08ad-45a1-86c5-0d41ec516c0c',model:'gemini-4-carbon-high'}),
 // P2:van_khuc:phu_the:1 (W11-3 MDC-LEVELC/2 QA, digest c8633ac763e1…)
 'V3-QA-381':qaEntry('v3u-UDI6dmFuX2todWM6cGh1X3RoZTox','c8633ac763e16932f7545b892ecfe31e084efc7145978a3831c5b23b60ad44bd','9bec8f5ad49eff4987da7376f8ab7aeb0e3bb74e1d50d4b3ebe726ac26714fdf',["false classical-absence claims contradicting explicit sibling(s) P2:van_khuc:phu_the:2, P2:van_khuc:phu_the:3 and total word count 1069 > 600w target"],undefined,{kind:'ai-agent',agent:'58b432dc-08ad-45a1-86c5-0d41ec516c0c',model:'gemini-4-carbon-high'}),
 // P2:van_khuc:tai_bach:1 (W11-3 MDC-LEVELC/2 QA, digest 2e0ad28d15fd…)
 'V3-QA-382':qaEntry('v3u-UDI6dmFuX2todWM6dGFpX2JhY2g6MQ','2e0ad28d15fd2d31d2378f9c00f85a17b98c8f858e1bdb3cd68597cab4813a25','b62c7c28cc273d9612aea6518396ee2c1caabbb542e5c8f12b7e41144521a35a',["false classical-absence claims contradicting explicit sibling(s) P2:van_khuc:tai_bach:2 and total word count 1062 > 600w target"],undefined,{kind:'ai-agent',agent:'58b432dc-08ad-45a1-86c5-0d41ec516c0c',model:'gemini-4-carbon-high'}),
 // P2:van_khuc:tat_ach:1 (W11-3 MDC-LEVELC/2 QA, digest c1272afe334d…)
 'V3-QA-383':qaEntry('v3u-UDI6dmFuX2todWM6dGF0X2FjaDox','c1272afe334dbaeba3dfc365acd0047ec81de1bdc2eebe12533ed9cbc01aee8d','6037f77233aeb0d92cf700c5b8d3b1d9f97efe5614d50ccf516048346f39c5ab',["false classical-absence claims contradicting explicit sibling(s) P2:van_khuc:tat_ach:2, P2:van_khuc:tat_ach:3, P2:van_khuc:tat_ach:4 and total word count 1065 > 600w target"],undefined,{kind:'ai-agent',agent:'58b432dc-08ad-45a1-86c5-0d41ec516c0c',model:'gemini-4-carbon-high'}),
 // P2:van_khuc:tu_tuc:1 (W11-3 MDC-LEVELC/2 QA, digest 634270f21b44…)
 'V3-QA-384':qaEntry('v3u-UDI6dmFuX2todWM6dHVfdHVjOjE','634270f21b443f79e45dcd4f0850dc3f22cc8ec50f84fb74bc43675982cc69c8','05229a49db9d4897aa882b31442d15349dde37cb0b6c675c81c59b4aac82bdd4',["false classical-absence claims contradicting explicit sibling(s) P2:van_khuc:tu_tuc:2, P2:van_khuc:tu_tuc:3 and total word count 1337 > 600w target"],undefined,{kind:'ai-agent',agent:'58b432dc-08ad-45a1-86c5-0d41ec516c0c',model:'gemini-4-carbon-high'}),
 // P2:van_xuong:no_boc:1 (W11-3 MDC-LEVELC/2 QA, digest 7dfda0585e31…)
 'V3-QA-385':qaEntry('v3u-UDI6dmFuX3h1b25nOm5vX2JvYzox','7dfda0585e311b40a3a673a84f4145a0004d7e8f661b61de3d8bb34e71ed9431','fbea57ea9444f13cad8ba8e9bbc9dc771e82fe271ed38388affefa50135a1659',["false classical-absence claims contradicting explicit sibling(s) P2:van_xuong:no_boc:2 and total word count 1093 > 600w target"],undefined,{kind:'ai-agent',agent:'eb10babe-4149-46e0-bf3b-02bd184b7c4d',model:'gemini-4-carbon-high'}),
 // P2:van_xuong:phu_mau:1 (W11-3 MDC-LEVELC/2 QA, digest 2b571b917b02…)
 'V3-QA-386':qaEntry('v3u-UDI6dmFuX3h1b25nOnBodV9tYXU6MQ','2b571b917b029fc15b685be3c1cbfe299d097b71822f1d149a6fc96944bb97f7','5aceeec70b58b03f08c7cc8e54d6ab748173bbedd82229dd1b0aa2e372c441b3',["false classical-absence claims contradicting explicit sibling(s) P2:van_xuong:phu_mau:2 and total word count 1236 > 600w target"],undefined,{kind:'ai-agent',agent:'eb10babe-4149-46e0-bf3b-02bd184b7c4d',model:'gemini-4-carbon-high'}),
 // P2:van_xuong:phu_the:1 (W11-3 MDC-LEVELC/2 QA, digest a7d64c9c7b41…)
 'V3-QA-387':qaEntry('v3u-UDI6dmFuX3h1b25nOnBodV90aGU6MQ','a7d64c9c7b417d304acead78f27c0c2f75a4a2310aa76add0a1b0fa7e5131e36','15370a3ce081c3d3ef532b42398aeec02c842416e60109efc14a7585cdd56a65',["false classical-absence claims contradicting explicit sibling(s) P2:van_xuong:phu_the:2, P2:van_xuong:phu_the:3 and total word count 1081 > 600w target"],undefined,{kind:'ai-agent',agent:'eb10babe-4149-46e0-bf3b-02bd184b7c4d',model:'gemini-4-carbon-high'}),
 // P2:van_xuong:quan_loc:1 (W11-3 MDC-LEVELC/2 QA, digest 5e62ad11bdc8…)
 'V3-QA-388':qaEntry('v3u-UDI6dmFuX3h1b25nOnF1YW5fbG9jOjE','5e62ad11bdc8b97b43ca51961de671c1466d8df911ab1491687994ef91eee487','2556223e42c57aa9c66598f48fae7f1a5ba986108a5a03b06ff780ba3b1029f7',["false classical-absence claims contradicting explicit sibling(s) P2:van_xuong:quan_loc:2 and total word count 1075 > 600w target"],undefined,{kind:'ai-agent',agent:'eb10babe-4149-46e0-bf3b-02bd184b7c4d',model:'gemini-4-carbon-high'}),
 // P2:van_xuong:tai_bach:1 (W11-3 MDC-LEVELC/2 QA, digest bde4734a20fe…)
 'V3-QA-389':qaEntry('v3u-UDI6dmFuX3h1b25nOnRhaV9iYWNoOjE','bde4734a20fe55698c364c406d08b3c8ea2a983836f1d8db6b9736aa710b936c','259555e85aff5cca2558c773116acef5f4b372143aecedd8c5b0df4aad7ec186',["false classical-absence claims contradicting explicit sibling(s) P2:van_xuong:tai_bach:2, P2:van_xuong:tai_bach:3 and total word count 1074 > 600w target"],undefined,{kind:'ai-agent',agent:'eb10babe-4149-46e0-bf3b-02bd184b7c4d',model:'gemini-4-carbon-high'}),
 // P2:van_xuong:tu_tuc:1 (W11-3 MDC-LEVELC/2 QA, digest e40fe313bc95…)
 'V3-QA-390':qaEntry('v3u-UDI6dmFuX3h1b25nOnR1X3R1Yzox','e40fe313bc95df8d4984069b9d33e33c846ae86aa565d409e2fba12278f18ca9','7d3dab2b44a8e6f0aab916a5c9c626b6d9964df80afb63693c1d37bf3fa8794c',["false classical-absence claims contradicting explicit sibling(s) P2:van_xuong:tu_tuc:2, P2:van_xuong:tu_tuc:3 and total word count 1349 > 600w target"],undefined,{kind:'ai-agent',agent:'eb10babe-4149-46e0-bf3b-02bd184b7c4d',model:'gemini-4-carbon-high'}),
 // P2:tham_lang:phuc_duc:2 (W12-2 P7A-T004B prose-hygiene QA, digest 6fbd9be42470…)
 'V3-QA-391':qaEntry("v3u-UDI6dGhhbV9sYW5nOnBodWNfZHVjOjI","6fbd9be424704ea176ceb1ce7b16caa11bc18f9fddba860026ace95d9be89dcf","dd17eb250a8cddef2b1563b8773d0dac8b1acd379e1e6b64579bd64548084784",["publicContent.sourceExplanationVi contains raw Han characters '福薄' ('福', '薄'), violating V3 reader-facing prose-hygiene rule RAW_HAN (P7A-T004A/B)."],undefined,{kind:'ai-agent',agent:"a90d70b7-65f4-4e8d-acab-bbc75c621ecd",model:'gemini-4-carbon-high'}),
 // P2:thien_luong:no_boc:2 (W12-2 P7A-T004B prose-hygiene QA, digest d7773d3e9c2f…)
 'V3-QA-392':qaEntry("v3u-UDI6dGhpZW5fbHVvbmc6bm9fYm9jOjI","d7773d3e9c2f7a50d73b0419aa94fff79f67bd5cb0290d5936fced99cd55e066","20429200e9dc662d2eddb3d03feb92309367ca4fc926ec7cb9c022de5124f4f3",["publicContent.sourceExplanationVi contains raw Han characters '不一心' ('不', '一', '心'), violating V3 reader-facing prose-hygiene rule RAW_HAN (P7A-T004A/B)."],undefined,{kind:'ai-agent',agent:"a90d70b7-65f4-4e8d-acab-bbc75c621ecd",model:'gemini-4-carbon-high'}),
 // P2:thien_tuong:quan_loc:5 (W12-2 P7A-T004B prose-hygiene QA, digest 75d23744956f…)
 'V3-QA-393':qaEntry("v3u-UDI6dGhpZW5fdHVvbmc6cXVhbl9sb2M6NQ","75d23744956f8d97735d914ff5da2a4cbc3f7038d643d66eb7889b5d52107db0","6a1787ff1b42002fef32881ca9337ac428ebf8517ff1d353f5e4e51b1a42c33e",["publicContent.sourceExplanationVi contains raw Han characters '空劫' ('空', '劫'), violating V3 reader-facing prose-hygiene rule RAW_HAN (P7A-T004A/B)."],undefined,{kind:'ai-agent',agent:"a90d70b7-65f4-4e8d-acab-bbc75c621ecd",model:'gemini-4-carbon-high'}),
 // M3:menh:liem_trinh:09 (W12-2 P7A-T004B prose-hygiene QA, digest 18991308b0b8…)
 'V3-QA-394':qaEntry("v3u-TTM6bWVuaDpsaWVtX3RyaW5oOjA5","18991308b0b8648931ee1171340e8495dee2d497ce0f0e6e62c167eccfcd4e9b","ada8962b9e83e892c4ad6b65bca1bbc5a8f44e3c9dcaef2f5f9c7c1d6491fe06",["publicContent.relationNoticeVi contains raw Han parenthetical tokens '腰足災殘難脫厄' ('腰', '足', '災', '殘', '難', '脫', '厄') and '身命' ('身', '命'), violating V3 reader-facing prose-hygiene rule RAW_HAN (P7A-T004A/B)."],undefined,{kind:'ai-agent',agent:"a90d70b7-65f4-4e8d-acab-bbc75c621ecd",model:'gemini-4-carbon-high'}),
 // P2:pha_quan:phu_the:2 (W12-2 P7A-T004B prose-hygiene QA, digest cfe6a8809ca3…)
 'V3-QA-395':qaEntry("v3u-UDI6cGhhX3F1YW46cGh1X3RoZToy","cfe6a8809ca3634eb0a594791cbb28180d69568eccedebcfc88b77db15c035ab","ecb43dc457bf5b32d3241e672027ef4d8619c09db8544cd77dd564f611651cc5",["publicContent.paragraphs[0] contains raw Han parenthetical token '克三' ('克', '三'), violating V3 reader-facing prose-hygiene rule RAW_HAN (P7A-T004A/B)."],undefined,{kind:'ai-agent',agent:"a90d70b7-65f4-4e8d-acab-bbc75c621ecd",model:'gemini-4-carbon-high'}),
 // P2:tham_lang:phuc_duc:3 (W12-2 P7A-T004B prose-hygiene QA, digest 18b697ac5f44…)
 'V3-QA-396':qaEntry("v3u-UDI6dGhhbV9sYW5nOnBodWNfZHVjOjM","18b697ac5f44d98229e4cbbaf332696e2a9e02e833065d6443953c4e51e4c49b","f4b906c7baffed66480ee65751fc8e78589b8656093858c9d5b97f9ab733aa13",["publicContent.paragraphs[0] contains raw Han parenthetical token '晚年快樂' ('晚', '年', '快', '樂'), violating V3 reader-facing prose-hygiene rule RAW_HAN (P7A-T004A/B)."],undefined,{kind:'ai-agent',agent:"a90d70b7-65f4-4e8d-acab-bbc75c621ecd",model:'gemini-4-carbon-high'}),
 // P2:liem_trinh:phuc_duc:5 (W12-2 P7A-T004B prose-hygiene QA, digest cc7f68a9fa88…)
 'V3-QA-397':qaEntry("v3u-UDI6bGllbV90cmluaDpwaHVjX2R1Yzo1","cc7f68a9fa88c70f24ef762074f0f3c012adf6bd5e7e970794c3f783dbfec7c2","c19eb1e4b404b23de79f6480e068bce4dfae5d2925f84e7bb1752c8e249deabc",["publicContent.paragraphs[0] contains raw Han parenthetical clause '不守靜，勞心費力' ('不', '守', '靜', '勞', '心', '費', '力'), violating V3 reader-facing prose-hygiene rule RAW_HAN (P7A-T004A/B)."],undefined,{kind:'ai-agent',agent:"a90d70b7-65f4-4e8d-acab-bbc75c621ecd",model:'gemini-4-carbon-high'}),
 // P2:that_sat:quan_loc:2 (W12-2 P7A-T004B prose-hygiene QA, digest d426f34311ec…)
 'V3-QA-398':qaEntry("v3u-UDI6dGhhdF9zYXQ6cXVhbl9sb2M6Mg","d426f34311ecdaf13e5cb8ef521b1bbf65c5ddaa5430c8a3a9e71a219d8a6cdd","477a4902e58dfc389707a8bf9b98ca3847dd0d6bdcd47d20bc538659e73e2794",["publicContent.sourceExplanationVi contains raw Han parenthetical tokens '廉貞', '同', '功名', and '顯達' ('廉', '貞', '同', '功', '名', '顯', '達'), violating V3 reader-facing prose-hygiene rule RAW_HAN (P7A-T004A/B)."],undefined,{kind:'ai-agent',agent:"a90d70b7-65f4-4e8d-acab-bbc75c621ecd",model:'gemini-4-carbon-high'}),
 // P2:liem_trinh:quan_loc:2 (W12-2 P7A-T004B prose-hygiene QA, digest 6af9af257e97…)
 'V3-QA-399':qaEntry("v3u-UDI6bGllbV90cmluaDpxdWFuX2xvYzoy","6af9af257e97817b332861b15921d34a507eb8f08587e35b807245f7eac71d4d","1a754b45f7d3735fe1b60782cf574ad1f6cf4ddd6c80c4d7a598cfcf02c7cb5b",["publicContent.exclusionVi and publicContent.sourceExplanationVi expose raw Han characters to public readers, violating V3 prose-hygiene rule RAW_HAN (P7A-T004B)."],undefined,{kind:'ai-agent',agent:"3e0742ff-7bf3-4dca-9279-ae97e05e8a9f",model:'gemini-4-carbon-high'}),
 // P2:thai_duong:quan_loc:1 (W12-2 P7A-T004B prose-hygiene QA, digest 7e4064d79e00…)
 'V3-QA-400':qaEntry("v3u-UDI6dGhhaV9kdW9uZzpxdWFuX2xvYzox","7e4064d79e0020d534ed2fad081991aa2e5c08e17aae0b8b4b0b4fd737673223","2aa58ac5d10ec8d55c389370fedfdd9791377e8a2b49b618311ce43de31cb911",["publicContent.exclusionVi exposes internal convention code 'CO-1' to public readers, violating V3 prose-hygiene rule INTERNAL_CODE (P7A-T004B).","publicContent.sourceExplanationVi exposes raw Han characters to public readers, violating V3 prose-hygiene rule RAW_HAN (P7A-T004B).","publicContent.exclusionVi, publicContent.sourceExplanationVi, publicContent.relationNoticeVi, and publicContent.attributionVi expose internal source-line citations, violating V3 prose-hygiene rule SOURCE_LINE_CITATION (P7A-T004B)."],undefined,{kind:'ai-agent',agent:"3e0742ff-7bf3-4dca-9279-ae97e05e8a9f",model:'gemini-4-carbon-high'}),
 // P2:thien_tuong:tai_bach:2 (W12-2 P7A-T004B prose-hygiene QA, digest ff0395bc83af…)
 'V3-QA-401':qaEntry("v3u-UDI6dGhpZW5fdHVvbmc6dGFpX2JhY2g6Mg","ff0395bc83af66567eec51fd07bfd15cc19886451d2b9da2ff48b02762cd50ff","1eace2e815677fad96dc7a1f11b7e635b5aed6afe7d0ee0431a1456774620251",["publicContent.cautionVi exposes internal domain-contract identifiers 'MDC-P2SETS/1' and 'MDC-D3/1', violating V3 prose-hygiene rule INTERNAL_MDC (P7A-T004B).","publicContent.cautionVi exposes internal decision codes 'P2-HAO' and 'L-10', violating V3 prose-hygiene rule INTERNAL_CODE (P7A-T004B).","publicContent.cautionVi exposes stale pre-release gating commentary 'trước đó lời luận được giữ lại', violating V3 prose-hygiene rule STALE_REVISION_META (P7A-T004B)."],undefined,{kind:'ai-agent',agent:"3e0742ff-7bf3-4dca-9279-ae97e05e8a9f",model:'gemini-4-carbon-high'}),
 // P2:thien_tuong:tai_bach:3 (W12-2 P7A-T004B prose-hygiene QA, digest 1480a22b06d5…)
 'V3-QA-402':qaEntry("v3u-UDI6dGhpZW5fdHVvbmc6dGFpX2JhY2g6Mw","1480a22b06d5bb96d001407ea08388b80186da40594badd19cc30c701c535758","3b41dfe75353cb4a306dead3dcb0bcfc393f40ac83b7398a34dc0bf520ba34cd",["publicContent.cautionVi exposes internal domain-contract identifiers 'MDC-P2SETS/1' and 'MDC-D3/1', violating V3 prose-hygiene rule INTERNAL_MDC (P7A-T004B).","publicContent.cautionVi exposes internal decision codes 'P2-HAO' and 'L-10', violating V3 prose-hygiene rule INTERNAL_CODE (P7A-T004B).","publicContent.cautionVi exposes stale pre-release gating commentary 'trước đó lời luận được giữ lại', violating V3 prose-hygiene rule STALE_REVISION_META (P7A-T004B)."],undefined,{kind:'ai-agent',agent:"3e0742ff-7bf3-4dca-9279-ae97e05e8a9f",model:'gemini-4-carbon-high'}),
 // P2:liem_trinh:no_boc:1 (W12-2 P7A-T004B prose-hygiene QA, digest 4fd33c4c4c2c…)
 'V3-QA-403':qaEntry("v3u-UDI6bGllbV90cmluaDpub19ib2M6MQ","4fd33c4c4c2cff68f9b227f581abe559c19682645a832444249a03fd142bf05d","709d92d1c7db43715a9ac67024e72395fec19d51088c29fa69861cb2e0373722",["publicContent.exclusionVi exposes internal convention codes 'EX-1' and 'CO-1' to public readers, violating V3 prose-hygiene rule INTERNAL_CODE (P7A-T004B).","publicContent.exclusionVi, publicContent.sourceExplanationVi, publicContent.relationNoticeVi, and publicContent.attributionVi expose internal source-line citations, violating V3 prose-hygiene rule SOURCE_LINE_CITATION (P7A-T004B)."],undefined,{kind:'ai-agent',agent:"3e0742ff-7bf3-4dca-9279-ae97e05e8a9f",model:'gemini-4-carbon-high'}),
 // P2:thien_luong:tai_bach:1 (W12-2 P7A-T004B prose-hygiene QA, digest 2a7f5ede5df2…)
 'V3-QA-404':qaEntry("v3u-UDI6dGhpZW5fbHVvbmc6dGFpX2JhY2g6MQ","2a7f5ede5df2931c3c5606017178e5a403549cfbbc36d1701b886d147c3e05ed","0fd25f94661a547dd72efc1ea04496a07904e8a0de230bc2d8dc3ae2044742f8",["publicContent.conditionVi and publicContent.attributionVi expose internal domain-contract identifier 'MDC-P2BR/1', violating V3 prose-hygiene rule INTERNAL_MDC (P7A-T004B).","publicContent.conditionVi, publicContent.exclusionVi, and publicContent.sourceExplanationVi expose internal codes 'SCOPE-1', 'EX-1', 'D-04', and 'CO-1', violating V3 prose-hygiene rule INTERNAL_CODE (P7A-T004B).","publicContent.exclusionVi, publicContent.sourceExplanationVi, publicContent.relationNoticeVi, and publicContent.attributionVi expose internal source-line citations, violating V3 prose-hygiene rule SOURCE_LINE_CITATION (P7A-T004B)."],undefined,{kind:'ai-agent',agent:"3e0742ff-7bf3-4dca-9279-ae97e05e8a9f",model:'gemini-4-carbon-high'}),
 // P2:tham_lang:no_boc:1 (W12-2 P7A-T004B prose-hygiene QA, digest 7924c777d221…)
 'V3-QA-405':qaEntry("v3u-UDI6dGhhbV9sYW5nOm5vX2JvYzox","7924c777d221aa0e1f16ed582ee7e163d6f019aa94fb8c6ae814c34414128c7f","67f66dcf65ae2a573fd3fceca6f557c74a2cd425f7e2507f32fe0814f3494b8e",["publicContent.exclusionVi exposes internal convention codes 'EX-1' and 'CO-1' to public readers, violating V3 prose-hygiene rule INTERNAL_CODE (P7A-T004B).","publicContent.exclusionVi, publicContent.sourceExplanationVi, publicContent.relationNoticeVi, and publicContent.attributionVi expose internal source-line citations, violating V3 prose-hygiene rule SOURCE_LINE_CITATION (P7A-T004B)."],undefined,{kind:'ai-agent',agent:"3e0742ff-7bf3-4dca-9279-ae97e05e8a9f",model:'gemini-4-carbon-high'}),
 // P2:cu_mon:no_boc:1 (W12-2 P7A-T004B prose-hygiene QA, digest 13daed33942d…)
 'V3-QA-406':qaEntry("v3u-UDI6Y3VfbW9uOm5vX2JvYzox","13daed33942d46f1650e4643e906f5677e691669b503b4ab2caf070fb815bc6f","67e9f1cffba0c766a395bd22af05700c78ad50f11fb70fe7cf3836a0975c9d26",["publicContent.exclusionVi exposes internal convention codes 'EX-1' and 'CO-1' to public readers, violating V3 prose-hygiene rule INTERNAL_CODE (P7A-T004B).","publicContent.exclusionVi, publicContent.sourceExplanationVi, publicContent.relationNoticeVi, and publicContent.attributionVi expose internal source-line citations, violating V3 prose-hygiene rule SOURCE_LINE_CITATION (P7A-T004B)."],undefined,{kind:'ai-agent',agent:"3e0742ff-7bf3-4dca-9279-ae97e05e8a9f",model:'gemini-4-carbon-high'}),
 // P2:pha_quan:huynh_de:1 (W12-2 P7A-T004B prose-hygiene QA, digest 805e4d3139b9…)
 'V3-QA-407':qaEntry("v3u-UDI6cGhhX3F1YW46aHV5bmhfZGU6MQ","805e4d3139b98eb47254b48b9b1732241f54ae7fb340ef0e0c1fbec8333961b5","987db7bce448b082af40c52bea376ed086164ad8148d9d891b85b4f00c53eca0",["publicContent.exclusionVi exposes internal project rule codes (INTERNAL_CODE: EX-1, CO-1, alongside internal convention tags P2-KONG, KONG-B) to end-user readers.","publicContent.exclusionVi, publicContent.sourceExplanationVi, publicContent.relationNoticeVi, and publicContent.attributionVi expose internal source line citations (SOURCE_LINE_CITATION: J2:567, J2:554, J2:568-574) in served reader prose."],undefined,{kind:'ai-agent',agent:"d645a83c-5bca-45b7-bfd3-10f840d4ddd4",model:'gemini-4-carbon-high'}),
 // P2:vu_khuc:huynh_de:1 (W12-2 P7A-T004B prose-hygiene QA, digest dedd210d2098…)
 'V3-QA-408':qaEntry("v3u-UDI6dnVfa2h1YzpodXluaF9kZTox","dedd210d2098f42411261de9307b344c8efdb4af26aa74455037eef7d9b6113c","3562f0f06c9d3f4f9ef5b67084ca23f77cfe96faf300b6452dc1dcaaffad9fad",["publicContent.exclusionVi exposes internal project rule codes (INTERNAL_CODE: EX-1, CO-1, alongside internal convention tags P2-KIAN, P2-KONG, KONG-B) to end-user readers.","publicContent.exclusionVi, publicContent.sourceExplanationVi, publicContent.relationNoticeVi, and publicContent.attributionVi expose internal source line citations (SOURCE_LINE_CITATION: J2:557, J2:564, J2:568-574) in served reader prose."],undefined,{kind:'ai-agent',agent:"d645a83c-5bca-45b7-bfd3-10f840d4ddd4",model:'gemini-4-carbon-high'}),
 // P2:thien_dong:huynh_de:1 (W12-2 P7A-T004B prose-hygiene QA, digest 1b0c891ccc22…)
 'V3-QA-409':qaEntry("v3u-UDI6dGhpZW5fZG9uZzpodXluaF9kZTox","1b0c891ccc22604031caf22de7f3a8d73d62757e06879e3d44646801d4f8aa1a","5d21f00d5317568eb6e6195e556c57f7fcbe1c72c4c0d6213c994eac10578c74",["publicContent.exclusionVi exposes internal project rule codes (INTERNAL_CODE: EX-1, CO-1, alongside internal convention tags P2-KIAN, P2-KONG, KONG-B) to end-user readers.","publicContent.exclusionVi, publicContent.sourceExplanationVi, publicContent.relationNoticeVi, and publicContent.attributionVi expose internal source line citations (SOURCE_LINE_CITATION: J2:558, J2:565, J2:568-574) in served reader prose."],undefined,{kind:'ai-agent',agent:"d645a83c-5bca-45b7-bfd3-10f840d4ddd4",model:'gemini-4-carbon-high'}),
 // P2:vu_khuc:quan_loc:1 (W12-2 P7A-T004B prose-hygiene QA, digest b5c8fa6caa4f…)
 'V3-QA-410':qaEntry("v3u-UDI6dnVfa2h1YzpxdWFuX2xvYzox","b5c8fa6caa4f7cf0eb614cb7d1db654ca357b9c70963768c217d032cb9292142","356547500ef92a9d62552bbd8a06ca408fb45c766883bd69af6a4d4eba243460",["publicContent.exclusionVi exposes internal project rule codes (INTERNAL_CODE: EX-1, CO-1, alongside internal convention tags P2-KONG, KONG-B) to end-user readers.","publicContent.exclusionVi, publicContent.sourceExplanationVi, publicContent.relationNoticeVi, and publicContent.attributionVi expose internal source line citations (SOURCE_LINE_CITATION: J2:741, J2:742, J2:741-742, J2:754, J2:755-763) in served reader prose."],undefined,{kind:'ai-agent',agent:"d645a83c-5bca-45b7-bfd3-10f840d4ddd4",model:'gemini-4-carbon-high'}),
 // P2:thai_am:tu_tuc:1 (W12-2 P7A-T004B prose-hygiene QA, digest 1b13037c0b8b…)
 'V3-QA-411':qaEntry("v3u-UDI6dGhhaV9hbTp0dV90dWM6MQ","1b13037c0b8bab59c8258244431c43a04083ed8bbca870e197c4fe60265905c3","1231935ece2888a2d24b5a24c7105cb94ba493f7cbb8589a8d41f5966eb6c1a8",["publicContent.exclusionVi exposes internal project rule codes (INTERNAL_CODE: EX-1, CO-1, alongside internal convention tags P2-KONG, KONG-B) to end-user readers.","publicContent.exclusionVi, publicContent.sourceExplanationVi, publicContent.relationNoticeVi, and publicContent.attributionVi expose internal source line citations (SOURCE_LINE_CITATION: J2:601, J2:604, J2:607, J2:614, J2:615, J2:614-615, J2:623-630) in served"],undefined,{kind:'ai-agent',agent:"d645a83c-5bca-45b7-bfd3-10f840d4ddd4",model:'gemini-4-carbon-high'}),
 // P2:thai_am:dien_trach:1 (W12-2 P7A-T004B prose-hygiene QA, digest 0f0a9426c31b…)
 'V3-QA-412':qaEntry("v3u-UDI6dGhhaV9hbTpkaWVuX3RyYWNoOjE","0f0a9426c31b76a6d60d7fd28008192082234d9aa14c7e918050501d9a906e5f","fef6ec828fa9334fe280f595c826c73e0162320e687f6a8ac13441f10a452463",["publicContent.exclusionVi exposes internal project rule codes (INTERNAL_CODE: EX-1, CO-1, alongside internal convention tags P2-KONG, KONG-B) to end-user readers.","publicContent.exclusionVi, publicContent.sourceExplanationVi, publicContent.relationNoticeVi, and publicContent.attributionVi expose internal source line citations (SOURCE_LINE_CITATION: J2:774, J2:767, J2:780-787) in served reader prose."],undefined,{kind:'ai-agent',agent:"d645a83c-5bca-45b7-bfd3-10f840d4ddd4",model:'gemini-4-carbon-high'}),
 // P2:thai_am:huynh_de:1 (W12-2 P7A-T004B prose-hygiene QA, digest 781851996710…)
 'V3-QA-413':qaEntry("v3u-UDI6dGhhaV9hbTpodXluaF9kZTox","781851996710b6188f2a356187aca7d397f6f2e2aa4ced861b63dd63b34ffa7c","f4bca2e0a992f68e55d02312d59a906a64b602315d128919628d89b0c58dbc8f",["publicContent.exclusionVi exposes internal project rule codes (INTERNAL_CODE: EX-1, CO-1, alongside internal convention tags P2-KIAN, P2-KONG, KONG-B) to end-user readers.","publicContent.exclusionVi, publicContent.sourceExplanationVi, publicContent.relationNoticeVi, and publicContent.attributionVi expose internal source line citations (SOURCE_LINE_CITATION: J2:561, J2:555, J2:568-574) in served reader prose."],undefined,{kind:'ai-agent',agent:"d645a83c-5bca-45b7-bfd3-10f840d4ddd4",model:'gemini-4-carbon-high'}),
 // P2:vu_khuc:phu_the:1 (W12-2 P7A-T004B prose-hygiene QA, digest e1017f5c0306…)
 'V3-QA-414':qaEntry("v3u-UDI6dnVfa2h1YzpwaHVfdGhlOjE","e1017f5c0306923bfc37367c557296e4f094fb2da1370f46e3367709f0d9f901","5674f7b419306403c7780259e4dba22a8b1632088735c79bc2f6bbd8631306d3",["publicContent.exclusionVi exposes internal project rule code (INTERNAL_CODE: CO-1, alongside internal convention tags P2-KIAN, P2-KONG, KONG-B) to end-user readers.","publicContent.exclusionVi, publicContent.sourceExplanationVi, publicContent.relationNoticeVi, and publicContent.attributionVi expose internal source line citations (SOURCE_LINE_CITATION: J2:581, J2:590, J2:592-598) in served reader prose."],undefined,{kind:'ai-agent',agent:"d645a83c-5bca-45b7-bfd3-10f840d4ddd4",model:'gemini-4-carbon-high'}),
 // P2:thien_luong:phu_mau:1 (W12-2 P7A-T004B prose-hygiene QA, digest 4d8288b9f399…)
 'V3-QA-415':qaEntry("v3u-UDI6dGhpZW5fbHVvbmc6cGh1X21hdTox","4d8288b9f399cba0514a7fb0b9c841700c5abe48c7d1bbe3ba9b55c14694cdfa","48df5fd32bb62b7ff354ac36fa4cfad4b740926f85c1630125fa5f4ee53f520a",["publicContent.exclusionVi leaks internal project convention codes to public readers (rule INTERNAL_CODE).","publicContent.exclusionVi, publicContent.sourceExplanationVi, publicContent.relationNoticeVi, and publicContent.attributionVi expose raw source line-locator tokens (rule SOURCE_LINE_CITATION)."],undefined,{kind:'ai-agent',agent:"37a6fa58-eb20-4d15-8cde-903e28dbc32f",model:'gemini-4-carbon-high'}),
 // P2:liem_trinh:tat_ach:1 (W12-2 P7A-T004B prose-hygiene QA, digest a8cd310b9daa…)
 'V3-QA-416':qaEntry("v3u-UDI6bGllbV90cmluaDp0YXRfYWNoOjE","a8cd310b9daa2002b6993b1606ee50ec36914c08af2eb471368d8db6eebb8ea9","4c17c8567d265143c36b3e3ce67f5fd51c4ad39e6e6488b97376485c3b5ffcd3",["publicContent.exclusionVi leaks internal project convention code 'CO-1' to public readers (rule INTERNAL_CODE).","publicContent.exclusionVi, publicContent.sourceExplanationVi, publicContent.relationNoticeVi, and publicContent.attributionVi expose raw source line-locator tokens (rule SOURCE_LINE_CITATION)."],undefined,{kind:'ai-agent',agent:"37a6fa58-eb20-4d15-8cde-903e28dbc32f",model:'gemini-4-carbon-high'}),
 // P2:tham_lang:thien_di:1 (W12-2 P7A-T004B prose-hygiene QA, digest e9cde269845c…)
 'V3-QA-417':qaEntry("v3u-UDI6dGhhbV9sYW5nOnRoaWVuX2RpOjE","e9cde269845c7c0c9f3585036286ebef10d564357d58bd817c40e14fcd9aafcf","a1000742f5fb39d1315562c051943350b9c7e566b588d2aaa5a46c2bdc77b129",["publicContent.exclusionVi leaks internal project convention code 'CO-1' to public readers (rule INTERNAL_CODE).","publicContent.exclusionVi, publicContent.sourceExplanationVi, publicContent.relationNoticeVi, and publicContent.attributionVi expose raw source line-locator tokens (rule SOURCE_LINE_CITATION)."],undefined,{kind:'ai-agent',agent:"37a6fa58-eb20-4d15-8cde-903e28dbc32f",model:'gemini-4-carbon-high'}),
 // P2:thai_duong:phu_the:1 (W12-2 P7A-T004B prose-hygiene QA, digest 2f8136e862e5…)
 'V3-QA-418':qaEntry("v3u-UDI6dGhhaV9kdW9uZzpwaHVfdGhlOjE","2f8136e862e5e64876badf56125ebbb18a13214d11df02dd5b4e62584972feef","5df0d10128fb9c6a4b9bccb63608c7ef9be87b2bd22291d17d5ad17ec7831d01",["publicContent.exclusionVi, publicContent.sourceExplanationVi, publicContent.relationNoticeVi, and publicContent.attributionVi expose raw source line-locator tokens (rule SOURCE_LINE_CITATION) and internal option tags."],undefined,{kind:'ai-agent',agent:"37a6fa58-eb20-4d15-8cde-903e28dbc32f",model:'gemini-4-carbon-high'}),
 // P2:thai_duong:phu_mau:1 (W12-2 P7A-T004B prose-hygiene QA, digest cfdc19064cb5…)
 'V3-QA-419':qaEntry("v3u-UDI6dGhhaV9kdW9uZzpwaHVfbWF1OjE","cfdc19064cb55a09c894875ed0201c7652ad11f2b0fd8714d702268f564a1a77","89d0b72296f249075ae2b9bc22f1e81493724b8d36889570f3a58c5ce11bf849",["publicContent.exclusionVi, publicContent.sourceExplanationVi, publicContent.relationNoticeVi, and publicContent.attributionVi expose raw source line-locator tokens (rule SOURCE_LINE_CITATION)."],undefined,{kind:'ai-agent',agent:"37a6fa58-eb20-4d15-8cde-903e28dbc32f",model:'gemini-4-carbon-high'}),
 // P2:thai_duong:dien_trach:1 (W12-2 P7A-T004B prose-hygiene QA, digest e14de7f61320…)
 'V3-QA-420':qaEntry("v3u-UDI6dGhhaV9kdW9uZzpkaWVuX3RyYWNoOjE","e14de7f6132097ffdd1a31e9cad7de69c787f774fb21258753aafbbc3605a9ba","3d654299497c510f4eb511fc8b4fbf813c52f6b0855c960f537ee16a73b17c5a",["publicContent.conditionVi, publicContent.exclusionVi, publicContent.sourceExplanationVi, publicContent.relationNoticeVi, and publicContent.attributionVi expose raw source line-locator tokens (rule SOURCE_LINE_CITATION)."],undefined,{kind:'ai-agent',agent:"37a6fa58-eb20-4d15-8cde-903e28dbc32f",model:'gemini-4-carbon-high'}),
 // P2:tue_pha:menh:1 (W12-2 P7A-T004B prose-hygiene QA, digest d9cc764660cf…)
 'V3-QA-421':qaEntry("v3u-UDI6dHVlX3BoYTptZW5oOjE","d9cc764660cfa66361e585c22d73a9ccc3096e3506256c33f67f34a296a35294","1ef73474722656af7b093bc0e328cfe1d5470c3e9b6fffb514fed2d408148d27",["Total served prose word count of Level-C derived card P2:tue_pha:menh:1 (1023 words) exceeds the strict < 600-word (<= 599w) concise card ceiling due to duplicated Level-C derivation boilerplate and ring-disambiguation prose across served fields."],undefined,{kind:'ai-agent',agent:"37a6fa58-eb20-4d15-8cde-903e28dbc32f",model:'gemini-4-carbon-high'}),
 // P2:hong_loan:menh:1 (W12-2 P7A-T004B prose-hygiene QA, digest 8be20ee6d9d8…)
 'V3-QA-422':qaEntry("v3u-UDI6aG9uZ19sb2FuOm1lbmg6MQ","8be20ee6d9d8964b696b19020e59ed714b1f6152215c93ffc7d82d2e6342952e","f4a004832681086896c56f5b316d87c88b49ed1e9324d3dfadc4058d13ee00e7",["Total served prose word count of Level-C derived card P2:hong_loan:menh:1 (1119 words) exceeds the strict < 600-word (<= 599w) concise card ceiling due to duplicated Level-C derivation boilerplate and verbatim repeated source-scope clauses across served fields"],undefined,{kind:'ai-agent',agent:"37a6fa58-eb20-4d15-8cde-903e28dbc32f",model:'gemini-4-carbon-high'})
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
// Immutable historical replay: REVISIONS-38.json rev=1 entries for thien_tuong:tai_bach:2 and :3 (now superseded by REVISIONS-54 / V3-QA-401 & V3-QA-402)
// carried legacy MDC-P2SETS/1 & MDC-D3/1 disclosures prior to W12-2 tightening PRIVATE_PUBLIC_TEXT.
const SUPERSEDED_REVISIONS38_MDC_EDITORIAL_PINS=Object.freeze({
 'v3u-UDI6dGhpZW5fdHVvbmc6dGFpX2JhY2g6Mg':'be65df27d43f6173ae54f6b00e4552f3ee6aa268996ed5d2b6d6a4f0a1266248',
 'v3u-UDI6dGhpZW5fdHVvbmc6dGFpX2JhY2g6Mw':'cf4efeb4a5bb62fc3d0d6504795465a1c0fd011d2aae50ba802d2b5286bcff6d'
});
export function applyV3Revisions(packet,files,reports,verifyMotivation,verifyCorrection,hasDecision,readSource){
 const records=new Map(packet.records.map(r=>[r.starId,r])),counts=new Map();const superseded=new Set(),supersededByRecord=new Map(),usedCorrections=new Set(),usedFindings=new Set(),postReleaseBases=new Map();
 for(const text of files){
  const f=parseStrictJson(text);
  if(!exact(f,['schema','libraryId','policy','revisions'])||f.schema!==V3_REVISIONS_SCHEMA||f.libraryId!==V3_LIBRARY_ID||f.policy!==RELEASE_POLICY||!Array.isArray(f.revisions)||!f.revisions.length)throw Error('V3_REVISION_MALFORMED');
  for(const rev of f.revisions){
   let record=records.get(rev.starId);
   const hasAdded=rev!==null&&typeof rev==='object'&&Object.hasOwn(rev,'addedSourceRefs');
   const hasPolarity=rev!==null&&typeof rev==='object'&&Object.hasOwn(rev,'polarityCorrection');
   const allowedKeys=[...REVISION_KEYS,...(hasAdded?['addedSourceRefs']:[]),...(hasPolarity?['polarityCorrection']:[])];
   if(!exact(rev,allowedKeys)||!V3_RECORD_IDS.includes(rev.starId)||!record||rev.baseDigest!==record.contentDigest
    ||!Number.isInteger(rev.revision)||rev.revision!==(counts.get(rev.starId)??0)+1||typeof rev.rationale!=='string'||!rev.rationale.trim()
    ||!(validPublicEditorial(rev.editorial)||(rev.revision===1&&Object.hasOwn(SUPERSEDED_REVISIONS38_MDC_EDITORIAL_PINS,rev.starId)&&validEditorial(rev.editorial)&&SUPERSEDED_REVISIONS38_MDC_EDITORIAL_PINS[rev.starId]===digestOf(rev.editorial))))throw Error('V3_REVISION_BASE_OR_PATCH_INVALID');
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
   // Bounded Level-C polarity reconciliation: only on a post-release correction for declared SUPPORTING_LEVEL_C_DERIVED units.
   const priorPolarity=record.editorialDefinition.revision?.polarityCorrection;
   let nextPolarity=priorPolarity;
   if(hasPolarity){
    if(!(correction&&isPostRelease(rev.motivatedBy)))throw Error('V3_REVISION_POLARITY_CORRECTION_NOT_ALLOWED');
    const finding=RECORDED_V3_QA_FINDINGS[rev.motivatedBy.findingId];
    const unitId=record.definition.unitId;
    if(record.definition.lineage?.unit?.source!=='SUPPORTING_LEVEL_C_DERIVED'||!Object.hasOwn(V3_LEVELC_POLARITY_CORRECTIONS,unitId)
     ||finding?.polarityCorrection!==rev.polarityCorrection||rev.polarityCorrection!==V3_LEVELC_POLARITY_CORRECTIONS[unitId]
     ||rev.polarityCorrection===record.publicContent.polarity)throw Error('V3_REVISION_POLARITY_CORRECTION_INVALID');
    nextPolarity=rev.polarityCorrection;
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
    // addedSourceRefs / polarityCorrection (cumulative over the record's chain) are emitted only when present: other revisions keep their bytes.
    sentenceMap:rev.sentenceMap,revision:{revision:rev.revision,baseDigest:rev.baseDigest,motivatedBy:rev.motivatedBy,rationale:rev.rationale,...(addedRefs.length?{addedSourceRefs:addedRefs}:{}),...(nextPolarity!==undefined?{polarityCorrection:nextPolarity}:{})},
    // A text revision never adds, drops or changes a reviewed domain-decision declaration.
    ...(record.editorialDefinition.servedUnder?{servedUnder:record.editorialDefinition.servedUnder}:{})});
   records.set(rev.starId,record);counts.set(rev.starId,rev.revision);
  }
 }
 return {packet:{...packet,records:packet.records.map(r=>records.get(r.starId))},superseded,supersededByRecord,postReleaseBases};
}
