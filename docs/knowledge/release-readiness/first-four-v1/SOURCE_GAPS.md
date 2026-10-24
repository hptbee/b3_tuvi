# Source, editorial and rights gaps

Baseline and status meanings: [overview](README.md). References below identify
unpublished fields and source ranges without reproducing their contents. Findings
are AI engineering/source-comparative observations, not human adjudications.

## Evidence map (C)

Source keys resolve through each packet's `sourceFiles`; a line number is a
**repository text-file line**, not an authenticated printed page. A locator hash
uses UTF-8, LF-normalized inclusive lines, joined without a final LF. Hashes and
exact ranges remain in the immutable record; none is replaced by this report.

| Key | Local evidence / bibliographic binding | What it can establish |
| --- | --- | --- |
| W2 | [Juan2 text](../../research/juan2-palace/foundational-single-star-packet/derived-juan2.txt); registry `ziwei-quanshu-iztro-transcription`, edition `iztro-juan2-2f00e2ab0c80`, Git pin `2f00e2ab0c80b1632e55bc362f2ae26e121245cb` | Pinned modern digital artifact; `originalEditionAuthenticated:false`, `textCollatedAgainstOriginal:false`, author/publisher/year not authenticated |
| QA_tu_vi / QA_thien_phu | [Tử Vi Q&A](../../research/knowledge-first-batch-9/qa-ziwei-excerpt.txt), [Thiên Phủ Q&A](../../research/knowledge-first-batch-10/qa-phu-excerpt.txt), L3/L5; same registry source, `editionId:null` | Additional layers of the **same Qing iztro family**, not independent corroboration |
| IZ3 / IZ1F | [Juan3](../../research/juan3-palace/tai-ziwei-fubi-candidate/derived-juan3.txt), [Juan1 excerpt](../../research/knowledge-first-batch-9/juan1-fawei-excerpt.txt); same source, null edition | Conditions/verses in the same transcription family as W2/QA |
| WS1X | [Bounded excerpt](../../research/source-reproducibility-v3/qing-excerpts/excerpts/ws1-7913704.txt); oldid7913704, MediaWiki sha1 `b13e1db340af484c5d740ddd6f47d9dc0cdae206`; local L4 corresponds to original L360 | Reproduction in a **second digital copy of the same Qing text**, not independent authorship/tradition; null registry edition |
| W1_K / W1_I | [Ming table/rules](../../research/knowledge-wave-2/w1-transcriptions/w1_juan3_K.txt), [grade text](../../research/knowledge-wave-2/w1-transcriptions/w1_juan5a_I.txt); NAJ call number 子060-0001 | Candidate different edition of the **same work**; AI-only transcription, null edition registration |
| Other W1 files | [D](../../research/knowledge-wave-2/w1-transcriptions/w1_tongyuan_D.txt), [E](../../research/knowledge-wave-2/w1-transcriptions/w1_tongyuan_E.txt), [C](../../research/knowledge-wave-2/w1-transcriptions/w1_dingju_C.txt), [G](../../research/knowledge-wave-2/w1-transcriptions/w1_gusui_G.txt), [H](../../research/knowledge-wave-2/w1-transcriptions/w1_tongyuan_H.txt) | Additional sections of **one Ming edition**, not five independent witnesses |

Full metadata: [source registry](../../sources.json), main packet
[SOURCES](../../research/star-library-v2/SOURCES.md), supporting packet
[family policy](../../research/supporting-stars-v1/inputs/source-evidence.json)
(`familyPolicy`). W1 uses `ziwei-quanshu-tradition`, which remains
`unverified_attribution`; the physical edition identity is not authenticated by
registration. No Tân Biên/Vũ Tài Lục/Hàm Số text was used for these records.

| Star | Hashed locator occurrences | Distinct ranges within that record | Local result |
| --- | ---: | ---: | --- |
| Tử Vi | 45 | 15 | PASS: files present, ranges valid, zero hash mismatch |
| Thiên Phủ | 54 | 14 | PASS: same |
| Lộc Tồn | 68 | 46 | PASS: same |
| Văn Xương | 77 | 59 | PASS: same |

Counts include embedded hashed locators, not unhashed prose alternatives or
external leads. The sum of 134 is **per-record distinct**, not a global de-duplicated
witness count. These are integrity measurements, not evidence of 134 independent
sources. No historical images were inspected by this sprint; no image/PDF is
committed under `knowledge-wave-2`. NAJ online image availability was not tested.

## Prioritized issues and proposed actions (D)

`records[id]` below means the canonical packet record selected by `starId`.
Evidence keys resolve through the table above. Severity rates review risk;
**no frozen field was corrected here**. Source/rights/editorial blockers stay open.

| ID / severity | Affected field or claim | Exact evidence / problem | Proposed correction or verification | Digest / human consequence |
| --- | --- | --- | --- | --- |
| S-01 / MEDIUM, all four | Claimed independent Ming transmission; `sourceVerification.confidencePolicy` (main) / supporting `familyPolicy` | W1 is AI-only; W2/IZ3/QA/IZ1F are one family and WS1X is another copy of that Qing text. Main input `confidencePolicy.w1HumanImageChecks` lists W1_K L118/125/133/135/141 against W2 L64/71/77/79/83. Normalization could explain expected Ming readings. | A qualified human checks actual NAJ cells and records edition/reading scope; do not call matching copies independent confirmation. | No digest change from this report. New evidence/interpretation requires a separately authorized revision; recompute sourceRevision and contentDigest, re-review any affected digest. |
| T-01 / LOW, Tử Vi | `themes.bestows_blessing_dispels_harm`, `themes.isolated_without_support`; corresponding editorial explanatory paragraphs | W2 L127 has narrower subduing and brightness-plus-support conditions; QA_tu_vi L3/L5 carry broader blessing/lonely-ruler language. Existing SKV2-A-01/A-02 and the draft retain these distinctions. | Human confirms attribution, adverse force and both scopes as-is. This is a review question, not a newly confirmed wording defect. Ming per-star theme prose is not committed; record `gaps` mentions only W1_K L206's first clause. | Current digest may be reviewed as-is. A changed public interpretation would change digest; human source/editorial judgment required. |
| P-01 / MEDIUM, Thiên Phủ | `attributes.transformation`; SKV2-A-11 title alternative | W1_K L141 is the replacement for corrupt W2 L83. It directly depends on global image check5. | Check NAJ 冊1 frame83L glyph/title segmentation. Preserve Lệnh / title / functional-role alternatives unless a reviewed adjudication changes them. | Verification alone is not a grant. Changed evidence may change sourceRevision; adopted public wording changes digest. Human classical-text reviewer required. |
| P-02 / MEDIUM, Thiên Phủ | `disputedReadings` and `editorial.disputeNotes` for governs/transformation/cunning | W2 L73 and W1_K L129 plus QA_thien_phu L5 support two governed palaces; W2 L237 and QA L3 give one. W2 L237 and QA L5 differ over Kình/Đà effects; the draft states both. | Human checks commentary versus answer boundaries and preserves all three disputes. Do not resolve one-palace/two-palace or adverse/protective readings client-side. | As-is content is reviewable. A resolution altering public wording/facts changes digest; current research uncertainty is not silently cleared. |
| L-01 / MEDIUM, Lộc Tồn | `identity.status:verified`, `identity.evidence`, `gaps` | W1_K L46–47, W1_G L105–107, IZ3 L432 are partial stem-placement examples. Full Ming 安祿存 frame76R is untranscribed; WS1 Q&A original L405 is not committed. | Distinguish PASS engine-ID consistency from missing human identity verification. Obtain/collate bounded rule/Q&A evidence via authorized research revision, or have the source reviewer explicitly decide sufficiency of the narrower existing scope. | No automatic public attribute may be invented. New evidence changes sourceRevision; public changes alter digest. Human source/owner decision required. |
| L-02 / MEDIUM, Lộc Tồn | `disputedReadings[0]`, theme `diminished_in_fallen_palace` | IZ3 L508 / W1_E L180 give an all-Miếu verse note, W2 L436/L442 speak of hãm. Five themes identified in `gaps` rest on W2 L436 alone; missing Q&A cannot count as corroboration. | Human checks verse-heading scope versus condition; retain adverse hãm meaning and dispute, do not manufacture a brightness table. | Existing dispute can be reviewed as-is. An adopted resolution may alter facts/prose and digest; human source/editorial adjudication required. |
| L-03 / LOW, Lộc Tồn | `editorial.overviewVi` missing-governance clause; `notRecorded` entry `governs` | W2 L68/L436 and `themes.rank_and_longevity` describe a role, while the absent field is a **governed palace attribute**. Current generic wording may imply no governing function at all. | Human editor considers narrowing the absence statement to the unrecorded palace attribute. Keep rank/longevity symbolism and adverse content. Thiên Lộc alias must stay absent: W1_G L47–50 and L105–107 use the term ambiguously. | Any adopted wording changes contentDigest; source-backed terminology judgment required. LOW ambiguity, not proof all classical roles are absent. |
| V-01 / MEDIUM, Văn Xương | `identity`, `gaps`, `disputedReadings[0]` | Full Ming 安昌曲 frame75 rule and WS1 Q&A original L356 absent. Local WS1X L4 is original L360's verse, not that missing Q&A. Verse favours Ngọ/disfavours Dậu, whereas IZ3 L349/W1_D L154 tables put Ngọ hãm/Dậu Miếu; W2 L389 includes stem qualifiers. | Human checks placement source and each tradition's brightness scope; preserve alternatives and pair/single-star distinction. | New source evidence may change sourceRevision; adopted public resolution changes digest. Current hashes cannot settle the discrepancy. |
| V-02 / MEDIUM, CONFIRMED | `records[van_xuong].editorial.overviewVi` → `publicContent.sections[key=overview].paragraphs[0]` | The overview groups toil with generic hãm+malefics. `conditions[key=chang_qu_with_pha_quan_yin_mao]`, IZ3 L369 (`820262d3d5804e3c1dd010bc849e40c3fbc4ef48c790369a216023c568403e40`), W1_D L178 (`eaa078b42a60e459f0dc9680493ff046161ac7f7d41db609ac3bfe84eeb6997c`) instead require Xương/Khúc + Phá Quân at Dần/Mão and attacking sát/Kình. Illness and empty fame have different supporting clauses (W2 L388; IZ3 L364). | Split consequences by their conditions, or leave toil in the already qualified adverse section. Preserve the adverse meaning, not a softened substitute. | **Yes**, adopted public correction changes digest. Human classical-scope and Vietnamese editorial verification required; unchanged overview is not ready for positive editorial approval. |
| V-03 / MEDIUM, CONFIRMED | `editorial.favourableVi`, learning/versatility with Vũ Khúc → public favourable section | `conditions[key=with_vu_khuc_versatile]`, IZ3 L350 (`c21cb386c05bc5ee7013b8674fb3945328fca17b381abd7940b1f5cacc91671d`), W1_D L155 (`57e942032aad6a94f01ca87b7432cf43d9dbd473ef204805a3d8262e19b09ddb`) record branch/Thân-Mệnh/tam-phương Khoa-Quyền-Lộc scope; the prose keeps only co-star association. Its adjacent civil/military statement is a different verse (IZ3 L353 / W1_D L157), not the missing qualifier. | Restore readable source-specific scope or explicitly connect the sentence to that detailed condition. Keep the separately attributed Qing/Ming textual variant. | **Yes**, wording changes digest. Human must adjudicate exact commentary/conjunction scope and Vietnamese rendering; do not generalize a conditioned statement. |
| V-04 / MEDIUM, CONFIRMED evidence gap | `editorial.overviewVi`, `editorial.limitationsVi[2]`; `classification.traditionalGroupVi`, `groupAttested:false`; public `facts.classification.groupVi:null` | Prose still asserts Vietnamese Lục cát membership. Classification evidence IZ3 L130/L539, W1_H L27, W2 L85, W1_K L142–143 supports other classical sets, not the claimed six-member Vietnamese taxonomy. No Vietnamese source is attached. | Owner chooses source-backed terminology: omit the unsourced public assertion, or add a registered/rights-reviewed Vietnamese witness through the established revision process. This finding does **not** assert the grouping is false. | **Yes**, public wording changes digest; new evidence may change sourceRevision. Human source/editorial judgment and explicit owner terminology decision required. |
| E-00 / MEDIUM, all four | Claimed OD-INTERP-01 compliance | Referenced canonical policy file absent at baseline; only the contract/packet's stated principles and terminology files are inspectable. | Owner supplies/merges the actual policy and reconciles these findings against it before editorial approval. | Policy arrival alone does not rewrite digest; any adopted public-content correction does. Full policy check is NOT_VERIFIABLE here. |

## Prioritized image session

Bring NAJ's actual images and the existing transcription side by side. The
transcription headers are navigation leads, not proof that their AI reading is
right. Use the NAJ [catalogue](https://www.digital.archives.go.jp/file/1078787)
and its recorded IIIF references; no image is copied into this report.

| Star | Minimum source session |
| --- | --- |
| Tử Vi | W1_K L120 (冊1 f82L) and W1_I L37. For the latter the nearest transcription header says 冊2 f30L; SOURCES.md calls it frame29L. Resolve this navigation discrepancy against the image before marking a check done. Collate W2 L127 and QA L3/L5 for theme scope. |
| Thiên Phủ | W1_K L129 (冊1 f83R), L141 (f83L); W1_I L37 as above. Global anti-normalization checks L118/125/133/135/141 remain pending, particularly L141's direct title dependency. |
| Lộc Tồn | Full placement f76R plus W1_K L46–47 (f76L), W1_G L105–107 (冊1 f49L); W1_E L180–187 (冊2 f60R) and W1_C L75, L89–90 for Hóa Kỵ/weak-place conditions. Obtain Qing Q&A L405 as a separate authorized research task. |
| Văn Xương | Placement f75; W1_K L137, W1_D L154–157 (冊2 f51L), L166–170 (f52R), L176–179 (f52L), W1_H L27 (f61L). Compare actual WS1 original L360 versus table, and obtain missing Q&A L356 separately. |

These are concrete human tasks, not new evidence confirmations. A missing full
supporting rule is a gap in source strength; it does not invalidate the existing
canonical engine identity or authorize changing calculation algorithms.

## Rights review (E)

Use the existing [layered rights matrix](../../research/citation-readiness-v1/rights-readiness/RIGHTS_MATRIX.json),
not an inference that old text, public access or clean-room wording clears reuse.
Its entries all remain non-authorizing. The earlier
[excerpt attribution note](../../research/source-reproducibility-v3/qing-excerpts/LICENSE_AND_ATTRIBUTION.md)
is useful history; the later rights matrix records rendered-footer observations
that the earlier note had not made.

| ID / scope | Recorded evidence | Missing human determination and proposed action |
| --- | --- | --- |
| R-01 / MEDIUM, all four | `QS-WORK`, `IZ-TRANSCRIPTION`; source registry separates historical work from modern transcription. iztro software MIT observation coexists with a documentation all-rights-reserved footer. | Rights reviewer identifies the actual modern layer used and assesses paraphrase/attribution/licensing obligations for the exact public digest. Do not apply MIT automatically to the transcription. Owner reconciles frozen historical notes via authorized addendum, not silent edits. |
| R-02 / MEDIUM, all four | `NAJ-OBJECT`, `NAJ-IMAGES`, `NAJ-METADATA`: observed NAJ secondary-use terms allow image reuse, request attribution/modification marking; catalogue metadata CC0 is separate. Prior frozen source metadata says image reuse terms unchecked. | Human confirms applicability/current terms, source route and attribution treatment; owner records the applicable policy/addendum. No general claim that NAJ image redistribution is prohibited or that metadata CC0 clears text. |
| R-03 / MEDIUM, Văn Xương | `WS-CONTRIB`, oldid7913704: later captured CC BY-SA4/GFDL footer/Terms observations; page history and attribution evidence available. | Human evaluates obligations for transcription/punctuation/modern contributions and any adaptation, chooses required public attribution. Site-wide license observation is not a rights gate decision. |

All rights gates are NEEDS_HUMAN_REVIEW and mechanically BLOCKED by missing human
decisions. This report adds no quotation/rights clearance. A legal/source-term
conclusion without public-content changes does not change contentDigest; adding
attribution **inside** the approved DTO or revising wording does change it and
requires fresh digest-bound review. T1/V1/H1 rights gaps elsewhere are not evidence
that these four used those books, nor a reason to skip their own modern-layer review.
