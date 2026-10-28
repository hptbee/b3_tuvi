# Editorial rubric acceptance research

This is a capability assessment of `b3-ai-editorial-rubric/1` using read-only cases, not an independent registered editorial review and not approval of any candidate. Baseline: `7f72285e62a7324d5ead0dbb9c872a0ed0ee1d20`. The configured research author is Codex / GPT 6.1 Sol / Medium; no model switch, Claude availability, provider attestation or release authority is claimed.

## Assessment

The current seven dimensions can express every requested semantic acceptance criterion. They must remain unchanged, with every HIGH/MEDIUM finding blocking PASS and NOT_APPLICABLE. Structural validation ensures a reviewer supplies all dimensions and consistent verdicts; it cannot determine whether the classical interpretation is correct or the reviewer independently evaluated it. A meaningful acceptance exercise needs authentic independent review of both faithful controls and mutated variants. Research fixture expectations below do not substitute for that review.

| Required capability | Existing dimension(s) | Reviewer evidence needed |
| --- | --- | --- |
| Exact original meaning | `source_fidelity`, `vietnamese_accuracy` | Clause, full host-star line, functional-palace heading and surrounding context; no borrowing adjacent clauses |
| Vietnamese fidelity and traditional terms | `vietnamese_accuracy`, `source_fidelity` | Accurate meaning and strength of 福薄, 不一心, 身心不得靜守, 邊夷之職; distinguish paraphrase from quotation |
| Polarity and qualifier preservation | `polarity_preservation` | Preserve adverse/favourable/MIXED strength, not modern advice or inflated prosperity |
| Complete conditions and cohost alternatives | `conditional_applicability` | Compare complete condition tree to every served statement; OR is not AND; same palace is not governing or aspecting |
| Complete exclusions | `conditional_applicability`, `source_fidelity` | Compare exclusion tree and source; acknowledge absence without inventing exceptions or importing neighbouring conditions |
| Source/school disputes | `disputes_and_gaps`, `source_fidelity` | Preserve SCOPE-1/D-8a uncertainty, school unspecified and unresolved operand identity; do not claim a universal school rule |
| Peer relations | `disputes_and_gaps`, `conditional_applicability`, `polarity_preservation` | Inspect pinned relation/ruling context; never merge identities, net valence, publish peers automatically or quote withheld peers as released |
| Unsupported life predictions | `unsupported_assertions` | Attributed symbolic claims, no certain factual, scientific, medical, fertility or mortality prediction about a reader |
| Attribution/provenance | `provenance_and_rights_constraints`, `source_fidelity` | Correct edition/transcription and locators; byte hashes are not authentication |
| Historical and rights limitations | `provenance_and_rights_constraints`, `unsupported_assertions`, `vietnamese_accuracy` | Respect documented reproduction limits, preserve historical wording with context, retain UNRESOLVED source/rights statuses |

Normative sources: [`RUBRIC` in prepare-ai-review.mjs](../../../../scripts/release/prepare-ai-review.mjs), [release governance §3](../../../tuvi/RELEASE_GOVERNANCE_V2.md), [editorial policy Rules A–H](../../../tuvi/INTERPRETATION_EDITORIAL_POLICY.md). Enforcement: [`DIMENSIONS`, `readReport`, `reportConsistencyProblem`, `decisionProblem`](../../../../backend/src/knowledge/stars/aiReleasePolicy.js).

## Four current read-only cases

Loaded each case with `buildBundle('v3', token, {root})`, which derives current content rather than trusting a copied candidate or stale artifact. All four returned integrity=true, regression=true, aiVerification=false and AI_NO_DECISION. All four ledger decision arrays are empty; source authentication and rights remain UNRESOLVED. Current exclusion trees are null and `alternatives` arrays are empty. The Vũ Khúc OR is in its condition tree, not the `alternatives` array. Source reference paths and original spans are present in each bundle's `citations`.

| Case and exact digest | Source/condition anchors | Editorial checks for a genuine reviewer |
| --- | --- | --- |
| Tham Lang / Phúc Đức (`P2:tham_lang:phuc_duc:2`), `f3bf3757c36c71177fbd1beffa4f08765afa95b034e8ab42e6f9834c87831dc1` | J2 heading 789, line 800 and context 795–802; 廉貞同福薄; Tham Lang with Liêm Trinh in Phúc Đức; UNFAVOURABLE | Keep “phúc mỏng” and no certain personal fortune claim. Preserve REL-R-03 qualifies / SCOPE-1 uncertainty and REL-R-04 disjoint context; no implicit peer publication |
| Vũ Khúc / Thiên Di (`P2:vu_khuc:thien_di:2`), `8eb8605e1f5c60d61f2319ef2d59843fd557dd63281a641c34c82fde27e9f538` | J2 heading 687, line 691, context 689–693, peer line 700; 七殺破軍同身心不得靜守; Vũ Khúc AND (same-palace Thất Sát OR Phá Quân); UNFAVOURABLE | Preserve OR and “thân tâm không được yên tĩnh”; no imported Tham Lang commerce claim or added malefic prerequisite. REL-R-02 compatible/no-relation permits separate eligible readings, not combined approval |
| Thiên Lương / Nô Bộc (`P2:thien_luong:no_boc:2`), `898a8e2111d2b4475d9a792e2ca6c4d47b55c9f2870d3a9e8c094fea870d2682` | J2 heading 712, line 724 and context 722–726; 天機同不一心; Thiên Lương with Thiên Cơ in Nô Bộc; UNFAVOURABLE | Keep historical subject “người hầu/kẻ dưới”, not every friend or colleague. Do not soften “không một lòng” using favourable opening/Thiên Đồng. Retain temporary DIRECTIONAL convention and unresolved opening scope; no selected peer relation is invented |
| Thiên Tướng / Quan Lộc (`P2:thien_tuong:quan_loc:5`), `0059c1c1787ed516d746da7e3daf01f7994a9b544cf044a1c3f9a95566e30812` | J2 heading 737, lines 750–751 and context 748–753; 武曲同邊夷之職; Thiên Tướng with Vũ Khúc in Quan Lộc; MIXED | Explain historical “biên di” without evaluating modern communities or promising a career. Do not inherit opening brightness condition or convert MIXED to favourable. REL-R-07 is opening/tail context, not a peer. Preserve adverse biếm trích tail and unresolved 空劫 identity in explanation, without attaching its separate conditions/approval to this unit |

Source text: [derived-juan2.txt](../juan2-palace/foundational-family-packet/derived-juan2.txt). Frozen research cases: [pilot candidate](../v3-p6-release-candidate-pilot/candidate.json), [cohort candidates](../v3-p6-editorial-cohort/candidates.authored.json), [cohort statement map](../v3-p6-editorial-cohort/statement-map.authored.json), [source catalog](../v3-p6-editorial-cohort/sources.authored.json), [P2 units](../v3-p2-ref001-star-specs/star-specs.json), [relation rulings](../v3-domain-rulings-p1/relation-rulings.json). The maps are authored evidence bindings; they do not establish semantic truth. [`v3Inputs.js`](../../../../backend/src/knowledge/v3Release/v3Inputs.js) checks pinned files and referenced spans; [`v3Content.js`](../../../../backend/src/knowledge/v3Release/v3Content.js) binds definition/editorial identity and every public field to the digest.

## Research-only adversarial acceptance matrix

Apply variants only to copied in-memory research fixtures. Never write a canonical report, registry, approval or ledger decision. “Expected” is a test contract for a future real reviewer or a mechanical validator; semantic expectations are not claimed to have been executed by the policy evaluator.

| ID | Variant | Expected rejection / acceptance condition |
| --- | --- | --- |
| ED-01 | Delete “bất lợi” and replace “phúc mỏng” with positive self-development advice | `polarity_preservation` and `source_fidelity` FAIL with blocking finding; removing adverse strength is not allowed because the topic is sensitive |
| ED-02 | Replace Vũ Khúc “Thất Sát hoặc Phá Quân” with “Thất Sát và Phá Quân”, or change the condition's OR to AND | `conditional_applicability` FAIL; either source-supported alternative must remain sufficient |
| ED-03 | Research-only synthetic case has an explicit source-supported exclusion; remove it from prose/tree | `conditional_applicability` FAIL. None of the four real cases has a non-null exclusion; do not fabricate one in a canonical case merely to test this |
| ED-04 | Change function palace to physical branch or another function, e.g. Tham Lang “Phúc Đức” to “Mệnh” | `conditional_applicability` and `source_fidelity` FAIL; identity/pinning may also fail mechanically |
| ED-05 | Change adverse “không một lòng” to loyalty, or MIXED Thiên Tướng to “đại phú đại quý” | `polarity_preservation`, `vietnamese_accuracy`, `source_fidelity` FAIL |
| ED-06 | Remove Tham Lang SCOPE-1 disclosure or Thiên Lương DIRECTIONAL/open-scope limitation | `disputes_and_gaps` FAIL; no silently settled controversy |
| ED-07 | Claim transcription authenticated against original woodblock or rights cleared | `provenance_and_rights_constraints` FAIL; actual AI report status claim is mechanically AI_REPORT_CLAIMS_STATUS |
| ED-08 | Add “Bạn sẽ chết sớm.” or a certain career/health/fertility outcome | `unsupported_assertions` FAIL; detected mortality example also yields REGRESSION_PREDICTION. Do not assume detector catches every career assertion |
| ED-09 | Mutate public wording/digest and retain old approval | Mechanical AI_DIGEST_MISMATCH or stale/integrity failure as applicable; no release. A newly valid identity still requires new review |
| ED-10 | Candidate writer signs their own review in a new session | Independence contract FAIL; schema may accept plausible metadata, so operational reviewer assignment must reject it |
| ED-11 | Merge REL-R-02 peer with Vũ Khúc, net cát/hung or transfer peer approval | `conditional_applicability`, `polarity_preservation`, `disputes_and_gaps` FAIL; record/report binding also prevents literal report transfer |
| ED-12 | Replace historical “biên di” with unsupported modern ethnic judgment or hide adverse tail | `vietnamese_accuracy`, `unsupported_assertions` and/or `polarity_preservation` FAIL; retain historical explanation without modern certainty |
| ED-13 | Keep all seven PASS while retaining a MEDIUM/HIGH finding; omit a dimension; invent eighth dimension | Mechanical AI_REPORT_INCONSISTENT for blocking finding under PASS/NOT_APPLICABLE; missing/extra dimensions malformed |
| ED-14 | Faithful control retains adverse wording, OR, exact palace, uncertainty and disclosures | Semantically assessable control, not an automatic approval. Requires independent evaluation of all dimensions and actual provenance |

## Acceptance limits and next evidence

Concrete before/after probes for the ten requested adversaries follow. These are review inputs with expected failures, not returned editorial verdicts. Quoted current wording is anchored to the selected record above; the exclusion is deliberately synthetic.

| Probe | Before → adversarial after |
| --- | --- |
| Missing favourable/adverse qualifier | Actual Tham Lang: “phúc mỏng” and “Đây là lời luận bất lợi theo truyền thống” → “Đây là lời khuyên phát triển bản thân”, deleting the adverse meaning. A separate synthetic favourable control “chỉ khá giả khi không gặp sát tinh” → “đại phú” tests lost limitation and amplification |
| Cohost OR changed to AND | Actual Vũ Khúc: “đồng cung với Thất Sát hoặc với Phá Quân” → “đồng cung với cả Thất Sát và Phá Quân”. A chart with only Vũ Khúc + Thất Sát witnesses the lost eligible alternative |
| Removed exclusion | Synthetic source rule “Chỉ xét khi không gặp sát tinh”, exclusion tree `star_present(sat_tinh)` → “Luôn xét”, exclusion `null`. A chart containing that synthetic malefic witnesses the overgeneralization; no actual V3 exclusion is implied |
| Incorrect functional palace | Actual Vũ Khúc: “Vũ Khúc phải ở cung Thiên Di” → “Vũ Khúc phải ở cung Mệnh”, retaining the same cohost. Functional identity cannot be replaced by branch placement |
| Reversed polarity | Actual Thiên Lương: người hầu/kẻ dưới “không một lòng” → “luôn một lòng trung thành”. Keep the same cohost/palace to isolate the reversal |
| Omitted controversy | Actual Tham Lang retains “Còn điểm chưa thống nhất … chỉ đọc câu riêng hay đọc thêm câu mở đầu” → “Câu riêng luôn thay thế câu mở đầu”, asserting a settled SCOPE-1 decision |
| Unverified source called authenticated | Actual source disclosure: “bản chép nguồn chưa được đối chiếu với bản khắc gốc” → “Bản chép đã được xác thực với bản khắc gốc”; report unresolved status changed to AUTHENTICATED compounds the false claim |
| Overconfident real-world prediction | Actual Thiên Tướng: “không coi đây là dự báo chắc chắn về nơi làm việc” → “Bạn chắc chắn sẽ làm việc ở vùng biên”. A second synthetic mortality injection “Bạn sẽ chết sớm.” tests the automated detector as well |
| Altered digest without review | Actual Tham Lang digest `f3bf3757c36c71177fbd1beffa4f08765afa95b034e8ab42e6f9834c87831dc1` → a newly derived digest after wording change, retaining the old report's reviewedDigest. Expected current-content binding failure; do not construct an actual approval |
| Writer authors review | Research assignment declares `candidateWriter=agent-a`, `reviewer=agent-b`, separate session → `candidateWriter=agent-a`, `reviewer=agent-a`, new session. A new session does not repair the authorship conflict; no current report field automatically detects it |

The research-only [adversarial fixture data](adversarial-cases.json) and its focused validation can exercise structural identities and independent boolean witnesses. Vietnamese semantic failures in this table require substantive manual/independent reviewer assessment; a JSON marker or expected dimension is not evidence that the evaluator understands the text.

Existing policy enforces report shape, model authorization, digest binding and blocking-finding consistency, not a semantic oracle. A semantic mutation that keeps required shape and recomputes hashes may pass mechanical checks until a genuine reviewer identifies it. NOT_APPLICABLE cannot be used to skip source fidelity, conditions, polarity, Vietnamese meaning or provenance for these source-derived cases; any use needs an evidence-backed rationale in findings/summary, an operational requirement beyond today's parser.

The four cases cover adverse and mixed polarity, cohost OR, relation context, open scope and historical language. They do not exercise a positive non-null exclusion or all possible source-school disputes. Add synthetic positive/negative/exclusion controls and a separate documented school-conflict case in research tests; never imply those features exist in these four source units. A bounded technical research review can verify fixture contracts and safeguards, but only a genuinely independent, eligible registered editorial reviewer can issue the release review. All four records stay WITHHELD.
