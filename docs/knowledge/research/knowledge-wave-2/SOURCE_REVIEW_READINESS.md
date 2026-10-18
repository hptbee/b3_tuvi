# Source Review readiness

Assessment of wave-2 candidates against B3's existing ten-criterion Source Review entry standard ([knowledge-first-batch-36/SOURCE_REVIEW_PREFLIGHT.md](../knowledge-first-batch-36/SOURCE_REVIEW_PREFLIGHT.md)). No review decision, expert judgment or golden case is made or implied. The 20 dispositions and the 14 approved, release-withheld claims are unchanged.


This is a read-only research assessment. It changes no disposition (20 stay open), no approved claim (14 stay approved and withheld), and no decision, catalogue, formula, registry, index or runtime file. "Readiness" here means readiness to **enter** formal Source Review. It is not a review verdict.

Baseline state, verified in this run:
- `docs/knowledge/combination-research.json`: 63 entries (14 AI_ACCEPTED, 39 PASSAGE_NOT_LOCATED, 9 CONFLICT, 1 UNRESOLVED), all `expertVerified: false`.
- `docs/knowledge/decisions/`: 24 decision files.
- `docs/knowledge/interpretation-claims.json`: 14 claims, all `sourceReviewStatus: AI_CROSS_REVIEWED`, `approvedForInterpretation: true`, `releasePermission: "withheld"`.
- `docs/knowledge/research/evidence-integration/dispositions.json`: 20 dispositions.

---

## 1. The existing entry standard (ten criteria)

### Where it lives

The standard has no single canonical definition file. It is applied as a per-scope table in each preflight. The current wording is the one used by the most recent screenings:

- **Current wording (Batch 36):** `docs/knowledge/research/knowledge-first-batch-36/SOURCE_REVIEW_PREFLIGHT.md`, criterion tables at L11–22 (B36S01), repeated for B36S02–S05. Line 3 reads: "Five scopes were screened against the existing ten entry criteria." This is the "five scopes × ten = fifty entry criteria" cited in `docs/planning/ROADMAP_KNOWLEDGE_RESEARCH.md:349` and `evidence-integration/SOURCE_REVIEW_READINESS_DELTA.md:3`.
- **Same standard, longer labels (Batch 33):** `docs/knowledge/research/knowledge-first-batch-33/SOURCE_REVIEW_PREFLIGHT.md` L15–26, with structured evidence in `source-review-preflight.json`.
- **Origin (Batch 17):** `docs/knowledge/research/knowledge-first-batch-17/source-review-preparation.json` `screenedScopes[].entryCriteria` (L26–78). Batch 20 calls these "the existing ten Batch17 criteria" (`knowledge-first-batch-20/SOURCE_REVIEW_PREPARATION.md:3`). Batch 17 used a different order (1 source/edition scope, 2 reproducible evidence, 3 complete governing passage, 4 operands, 5 modifier semantics, 6 exclusions, 7 conflicts outside scope, 8 independent fixture design, 9 provenance/rights, 10 no unsupported generalization). Batch 33/36 reordered and renamed them.
- Batch 12 had a nine-criterion precursor (`knowledge-first-batch-12/SOURCE_REVIEW_PREPARATION.md:3`).

### The ten criteria, quoted

| # | Batch 36 label (SOURCE_REVIEW_PREFLIGHT.md L13–22) | Batch 33 label (L17–26) | Required evidence, quoted from the Batch 36 "Exact missing evidence" column |
|---|---|---|---|
| 1 | "Exact source/profile identity" | "Source identity and accepted edition/profile evidence" | "Formal acceptability judgment for the actual new wording/profile; original-print claims additionally need observed identity." |
| 2 | "Full governing text" | "Full governing passage" | "Print boundary/folio verification if proposing a Ming-scoped claim; retained layer attachment still needs interpretation." |
| 3 | "Exact operands" | "Complete operands" | "Exact acceptance of source-specific operands, not guessed AND/OR or implicit negation." |
| 4 | "Relationship endpoints" | "Exact relationship endpoints" | "Accepted geometry and any required host/beneficiary endpoint for this exact scope." |
| 5 | "Modifiers" | "Modifiers" | "Accepted source-profile brightness/group/quantity and clause attachment." |
| 6 | "Exclusions" | "Exclusions" | "Accepted exclusions, reciprocal differences and exception precedence for this narrow wording." |
| 7 | "Profile compatibility" | "Profile compatibility" | "Actual future review decision for this scope; immutable binding only under separate engineering authorization." |
| 8 | "Reproducible provenance and rights" | "Provenance and rights" | "Permission for any expanded/public use and actual print provenance if changing witness." |
| 9 | "Independent reachable positive/negative/boundary designs" | "Independent positive, negative and boundary designs" | "Source-justified reachable positives, valid negatives and required boundary partitions after operand acceptance." |
| 10 | "No unresolved predicate-affecting ambiguity" | "No unresolved predicate-affecting ambiguity" | "A bounded accepted reading resolving every predicate-affecting ambiguity listed for this scope." |

Standing rules from the same files:
- Batch 33 L3: a second independent book or original-print authentication is "not a blanket extra criterion for a strictly scoped pinned-digital claim". Authentication is required where the claim asserts an original edition.
- Batch 36 L3: "Research-integrity review is not formal Source Review."
- Every earlier screening (Batches 17, 20, 33, 36 and evidence-integration) ended with 0 eligible candidates, and criteria 9–10 were unmet in every scope.

### Scoring convention used below

- **MET**: the existing evidence satisfies the criterion for the stated narrow scope without any further human, formal or independent decision.
- **PARTLY**: the evidence is present but needs an acceptance judgment, or rests on AI-only Ming reads.
- **NOT_MET**: the required evidence does not exist. This includes every case that needs a human, expert, independent-author or formal decision that has not happened.
- **N_A**: the criterion has no object in this scope.

Criteria 1, 7 and 9 can never be MET by research alone, because each needs a formal judgment or independently justified examples. No candidate can therefore reach 10/10 from this wave.

---

## 2. Candidate selection

Candidates were prioritised where wave-2 evidence could actually move readiness.

**A. Formations with EXACT_NAMED, W1 agreement and few discrepancies.** Source: `FORMATION_EVIDENCE_DELTA.json` (63 entries). 35 entries are EXACT_NAMED. Of these, 27 have `W1_LOCATED_NO_VARIANT_DETECTED`, 7 have substantive variants and 1 has minor differences. The 27 with no variant are listed below. The counts are discrepancies / contradictions / blockers, and the baseline decision is in brackets.

| ≤2 discrepancies, high confidence | 3–4 discrepancies, or medium confidence |
|---|---|
| combo_03 Cơ Nguyệt Đồng Lương 2/1/1 [AI_ACCEPTED] | combo_01 Tử Phủ Đồng Cung 3/2/1 [AI_ACCEPTED; basis of approved claim `interp-tu-phu-dong-cung-giap-menh`] |
| combo_07 Cự Nhật Đồng Cung 2/1/0 [CONFLICT] | combo_05 Nhật Nguyệt Tịnh Minh 3/2/2 [CONFLICT] (medium) |
| combo_09 Nguyệt Lãng Thiên Môn 2/2/1 [AI_ACCEPTED] | combo_06 Minh Châu Xuất Hải 3/1/1 [AI_ACCEPTED] (medium) |
| combo_21 Linh Xương Đà Vũ 2/0/1 [PASSAGE_NOT_LOCATED] | combo_10 Nhật Chiếu Lôi Môn 3/1/1 [PNL] |
| combo_32 Mệnh Vô Chính Diệu 2/1/0 [AI_ACCEPTED] | combo_11 Thất Sát Triều Đẩu 3/1/0 [CONFLICT] |
| combo_54 Phủ Tướng Triều Viên 2/1/0 [AI_ACCEPTED, formulaComparison CONFLICT] | combo_19 Lộc Mã Giao Trì 3/1/0 [AI_ACCEPTED] |
| combo_55 Nhật Lệ Trung Thiên 2/0/0 [CONFLICT] | combo_24 Kình Đà Hiệp Kỵ 3/0/1 [PNL] |
| combo_57 Không Kiếp Giáp Mệnh 1/1/0 [PNL] | combo_25 Lộc Phùng Xung Phá 3/2/2 [AI_ACCEPTED] (medium) |
| combo_61 Thủy Trừng Quế Ngạc 1/1/0 [PNL] | combo_26 Mã Lạc Không Vong 4/1/1 [CONFLICT] |
| combo_18 Khoa Minh Lộc Ám 2/0/1 [AI_ACCEPTED] (medium) | combo_28 3/1/0; combo_29 3/2/1; combo_30 3/1/1; combo_34 4/2/1 [CONFLICT] (medium); combo_44 3/1/1; combo_45 3/1/2 (medium); combo_48 2/3/2 [CONFLICT] (medium); combo_59 3/1/1 |

**B. CONFLICT/UNRESOLVED formations with new W1 commentary.** combo_05, 11, 38, 41 and 48 each gained `w1CommentaryEvidence`, and in two of them (combo_05, combo_38) the blocker became `NARROWED_BY_W1_AI_READING_PENDING_HUMAN_CHECK`. combo_54 and combo_07 are AI_ACCEPTED/CONFLICT respectively and also received resolving commentary.

**C. Non-formation candidates.**
- Tứ Hóa: W1 庚 (Ming-only 武同相) and 壬 (Ming = Qing 天府化科, against T1/iztro/runtime 左輔).
- Brightness: B4D03, B4D08 and B10D18.
- Đại hạn starting palace.

---

## 3. Stage separation (per candidate)

Stage key:
- **S1** research completion
- **S2** source authentication (human paleography or an independent edition)
- **S3** semantic completeness
- **S4** predicate specification
- **S5** independently justified reachable examples
- **S6** formal review decision
- **S7** runtime approval
- **S8** public release

| Candidate | S1 | S2 | S3 | S4 | S5 | S6 | S7 | S8 |
|---|---|---|---|---|---|---|---|---|
| combo_11 Thất Sát Triều Đẩu | DONE (RESEARCH_COMPLETE; W1 commentary added) | NOT DONE: W1 custody verified, glyphs single-pass AI | PARTIAL | NOT DONE (observations only) | NONE | Existing: CONFLICT on the T1 profile (`decisions/that-sat-trieu-dau.json`); no review of the 全書 scope | NONE (no runtime change) | CLOSED |
| combo_38 Nhật Nguyệt Đồng Lâm | DONE | NOT DONE | PARTIAL | NOT DONE | NONE | Existing CONFLICT (`nhat-nguyet-dong-lam.json`) | NONE | CLOSED |
| combo_05 Nhật Nguyệt Tịnh Minh | DONE | NOT DONE | PARTIAL | NOT DONE | NONE | Existing CONFLICT | NONE | CLOSED |
| combo_54 Phủ Tướng Triều Viên | DONE | NOT DONE (14-等訣 line has two blind AI reads) | PARTIAL | NOT DONE | NONE | Existing AI_ACCEPTED, formulaComparison CONFLICT | NONE | CLOSED |
| combo_41 Kình Dương Nhập Miếu | DONE | NOT DONE | PARTIAL; three Ming definitions conflict | NOT DONE | NONE | Existing UNRESOLVED | NONE | CLOSED |
| combo_48 Hình Tù Giáp Ấn | DONE | NOT DONE | INCOMPLETE; two formations under one name | NOT DONE | NONE; structurally unreachable flank | Existing CONFLICT | NONE | CLOSED |
| combo_07 / 55 / 57 / 61 | DONE | NOT DONE | PARTIAL | NOT DONE | NONE | 07, 55: CONFLICT. 57, 61: no decision (PNL baseline) | NONE | CLOSED |
| Tứ Hóa 壬 天府化科 | DONE (CP3) | NOT DONE for W1; WS2 is a Qing transcription in the same family | COMPLETE for a stem→star row | NOT DONE (no profile switch) | NONE | NONE | NONE (runtime = iztro 左輔) | CLOSED |
| Tứ Hóa 庚 武同相 | DONE | NOT DONE; Ming-only reading, so this is the decisive gap | COMPLETE as a row; the reading is disputed | NOT DONE | NONE | NONE | NONE | CLOSED |
| B4D03 / B4D08 / B10D18 | DONE (CP3 matrix; disposition stays open) | NOT DONE (W1C/W1V single AI read) | PARTIAL; grade scale undefined | NOT DONE; no default table | NONE | NONE (HQ-08 human/school decision pending) | NONE | CLOSED |
| Đại hạn anchor | DONE | NOT DONE | INCOMPLETE (start age and 陰陽 missing) | NOT DONE; `juan2-limit-review.json` is INSUFFICIENT_FOR_FORMULA | NONE | Classical: INSUFFICIENT_FOR_FORMULA. Modern iztro Mệnh profile: AI_ACCEPTED (`fortune/modern-decadal/decision.json`, publicRelease false) | Natal label only | CLOSED |

---

## 4. Ten-criterion scoring

Each cell gives the score and one line of evidence. Scope is always the narrowest claim the wave-2 evidence supports, labelled with its witness/profile.

### 4.1 combo_11 Thất Sát Triều Đẩu
Scope: 全書 Qing transcription, "Thất Sát sitting Mệnh at 寅/申/子/午 = 七殺朝斗格" (WS3:513 = IZ3:444 with note; W2:357). W1 is used as AI support.

| # | Score | Evidence |
|---|---|---|
| 1 | PARTLY | IZ3 pin `2f00e2ab0c80` and WS3 rev 2268626 are identified, and W1 custody is verified (evidence-integration). There is no formal acceptability judgment for this wording, and the existing decision covers the T1 profile only. |
| 2 | MET | The full WS3 七殺 group (WS3:511–513) and the W2 star block (W2:349–357) are retained. W1 卷五 冊2 f56 carries the same verse and note. |
| 3 | PARTLY | Star, palace and four branches are explicit. W1 F f41L c11 "亦要左右魁…" (L72) and "安身命" leave two things unsettled: required auxiliaries versus grade, and Thân or Mệnh. |
| 4 | PARTLY | Sitting is explicit. W1 G f49R c1 (L88) "三方為仰斗" is uncertain wording, and the auxiliaries are "坐照拱合" with unspecified geometry. |
| 5 | PARTLY | WS3:511 gives Sát 廟 at 寅申 and 旺 at 子午, consistent with the scope, but no source-profile grade scale is accepted. W2:349 adds 丁己 stems. |
| 6 | PARTLY | W1 f42R c1 "若加殺不是" and f49R "迁移官祿二宮不在此論" are new exclusions. The 殺 roster is undefined (B4D05 STILL_UNRESOLVED). |
| 7 | NOT_MET | No review decision exists for the 全書 scope. `that-sat-trieu-dau-2026-10-12` is CONFLICT on T1 19.2.8+19.5. |
| 8 | PARTLY | Qing spans are hashed, and NAJ regions were re-acquired hash-identical. NAJ image reuse terms are "not inspected" (`ACCESS_LIMITATIONS.md:5`). |
| 9 | NOT_MET | No independently justified reachable positive, negative or boundary design exists. |
| 10 | NOT_MET | Open ambiguities: the 殺 roster, 亦要 as condition or grade, 身 versus 命, the W2:349 亥/申 anomaly, and the T1 朝斗/仰斗 split versus the 全書 profile. |

**Total: MET 1 · PARTLY 6 · NOT_MET 3.**

### 4.2 combo_38 Nhật Nguyệt Đồng Lâm
Scope: "Mệnh 丑 with Sun+Moon at 未 (WS3 L397/IZ3 L337)". The mirror orientation (Mệnh 未, luminaries at 丑) is attested only by W1 AI and T1.

| # | Score | Evidence |
|---|---|---|
| 1 | PARTLY | Identity is as for 4.1. The existing decision covers T1 19.2.14 only. |
| 2 | PARTLY | WS3 L397–398 is complete. WS1:834 "見前批注" is filled only by W1 F f42L c5 (L91), which is AI-only. |
| 3 | PARTLY | Both luminaries and the Mệnh opposite are explicit. The role of the W1 "丙辛人遇福" stem and of W1 C f55L "看人生時" (day/night) is unaccepted. |
| 4 | PARTLY | W1 "論對宮" makes the relation opposite-palace. Only one orientation is in a Qing line. |
| 5 | PARTLY | A day/night birth qualifier (W1 C L83) is present but not attached to the clause. |
| 6 | PARTLY | WS3 L398 "三方無吉反為凶" and W1 f44R "如無吉化…不爲美" are present. The 吉 roster is undefined (B4D05). |
| 7 | NOT_MET | `nhat-nguyet-dong-lam-2026-10-12` is CONFLICT. There is no decision for the 全書 scope. |
| 8 | PARTLY | As for 4.1. |
| 9 | NOT_MET | No designs exist. |
| 10 | NOT_MET | Open: the mirror orientation rests on AI-only reads, stem as condition or grade, and the 吉 roster. The runtime/108s same-palace-in-Mệnh variant is contradicted. |

**Total: 0 · 7 · 3.**

### 4.3 combo_05 Nhật Nguyệt Tịnh Minh
Scope: "Mệnh 丑, Sun 巳, Moon 酉 facing (WS3:395 unnamed + W1 F f43L c7 naming it 並明)".

| # | Score | Evidence |
|---|---|---|
| 1 | PARTLY | Identity is as for 4.1. The naming link exists only in W1 AI. |
| 2 | PARTLY | WS3:395–400 are retained. The 見前批注 is filled by W1 AI only, and W1 f62R (14-等訣, two blind reads) adds "財官遷移三方守照". |
| 3 | PARTLY | Placements are explicit for 丑. The W1 commentary gives no 並明 for the 未 case; f44R calls that 明珠出海, which overlaps combo_06. |
| 4 | PARTLY | "照合/拱照" means aspect from tam hợp, and WS3:399 "不如照合". |
| 5 | PARTLY | Stems "辛乙…丙…丁" and implied brightness are present. No grade scale is accepted. |
| 6 | PARTLY | W1 lists 四殺/空劫/忌 as reducing it to ordinary. Roster scope is unresolved (B4D05/B4D06). |
| 7 | NOT_MET | The existing decision is CONFLICT. |
| 8 | PARTLY | As for 4.1. |
| 9 | NOT_MET | No designs exist. |
| 10 | NOT_MET | Open: whether the 未 clause belongs here, the T1-only Quan Lộc, T1 internal anomalies, and the printed T1 §19.2.15 check (blocker OPEN). |

**Total: 0 · 7 · 3.**

### 4.4 combo_54 Phủ Tướng Triều Viên
Scope: "Phủ and Tướng in the tam hợp facing Mệnh; Mệnh 寅/申 top grade (WS3:329 note; W1 14-等訣 f62L two blind reads)".

| # | Score | Evidence |
|---|---|---|
| 1 | PARTLY | Identity is as for 4.1. The W1 14-等訣 line has two blind AI reads, which is still AI. |
| 2 | MET | The WS3:329 verse and note are complete. W1 A L56 / B L52 "論府相朝垣格三合照身命是也命坐寅申者上格餘次之" are identical in both reads. |
| 3 | PARTLY | Stars and relation are explicit. W1 F f41L c5 (L66) adds 丑/未 examples and the 甲 stem. Condition versus grade is unaccepted. |
| 4 | PARTLY | "三合照臨" is explicit, but T1 §19.2.5 (host at Mệnh/Quan) is a different profile, and the two layers disagree on the same chart. |
| 5 | PARTLY | "本宮吉多" (F L119) has no roster. T1's "sáng sủa" brightness is T1-only. |
| 6 | PARTLY | "無殺…如加殺不是" (F L66, L146). The 殺 roster is undefined. |
| 7 | NOT_MET | Existing AI_ACCEPTED (Tân Biên) with formulaComparison CONFLICT. No decision for the 全書 relation. |
| 8 | PARTLY | As for 4.1. |
| 9 | NOT_MET | No designs exist. |
| 10 | NOT_MET | Open: the profile choice (WS3/V1/W1 versus T1), the 殺 roster, and 身命 scope. |

**Total: 1 · 6 · 3.**

### 4.5 combo_41 Kình Dương Nhập Miếu
Scope: "擎羊 sitting Mệnh at 辰戌丑未 遇吉 (WS1 L843)". 馬頭帶劍/箭 is excluded from the scope.

| # | Score | Evidence |
|---|---|---|
| 1 | PARTLY | Identity is as for 4.1. |
| 2 | PARTLY | The WS1 L843 definition is complete but brief. Three conflicting Ming definitions of the adjacent 馬頭帶劍 (G f48L, C f72R, C f56L) bear on scope. |
| 3 | PARTLY | Branches and star are explicit. The W1 F f45L "遇羊火二星入廟" adds 火, and "遇吉" is a definitional operand without a roster. |
| 4 | PARTLY | "守命" is explicit. T1 adds Quan Lộc. |
| 5 | PARTLY | 入廟 is source-profile brightness. No grade mapping is accepted. |
| 6 | NOT_MET | No exclusion is stated. The Ngọ split needs an approved catalogue proposal (blocker OPEN). |
| 7 | NOT_MET | The decision is UNRESOLVED. |
| 8 | PARTLY | As for 4.1. |
| 9 | NOT_MET | No designs exist. |
| 10 | NOT_MET | Open: 劍/箭, 丙戊/丙戌 ([戊/戌] unresolved in W1), and the catalogue mixing Ngọ into the formation. |

**Total: 0 · 6 · 4.**

### 4.6 combo_48 Hình Tù Giáp Ấn
| # | Score | Evidence |
|---|---|---|
| 1 | PARTLY | Identity is as for 4.1. |
| 2 | PARTLY | 太微賦 (adverse) and 定貴局 (noble) are two formations under one name. W1 C f56L c7 defines only the adverse one. |
| 3 | NOT_MET | 刑 is 擎羊 (W1 C) in one formation and 天刑 (WS1:835) in the other. Disposition-level ambiguity persists. |
| 4 | NOT_MET | Derived: Liêm can never flank Thiên Tướng, so the literal "羊貞夾" is structurally impossible. 夾 versus 同臨 is unresolved. |
| 5 | NOT_MET | No modifiers are accepted. |
| 6 | NOT_MET | No exclusions are given. |
| 7 | NOT_MET | The decision is CONFLICT. |
| 8 | PARTLY | As for 4.1. |
| 9 | NOT_MET | The formulaV1 note records that a 10,800-chart sample found no Kình/Liêm flank, so a positive example may be unreachable. |
| 10 | NOT_MET | Two blockers are OPEN. |

**Total: 0 · 3 · 7.** It cannot become ready from text evidence alone.

### 4.7 Other low-discrepancy EXACT_NAMED formations (condensed)

| Candidate | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | M/P/N/NA |
|---|---|---|---|---|---|---|---|---|---|---|---|
| combo_07 Cự Nhật Đồng Cung (WS3:492–499 Mệnh 寅/申 same palace) | P | M (full WS3 Cự block) | P (W1 F f43R c9 grades 寅 above 申) | P (opposite-palace variants WS3:492/494, unmodelled) | P (WS3:499 Sun 忌陷) | P (W1 "無劫空四殺", roster open) | N (decision CONFLICT) | P | N | N | 1/6/3/0 |
| combo_55 Nhật Lệ Trung Thiên (WS1:39, WS3:380) | P | P (no Ming commentary in frames 55–56) | P (WS1 does not say Mệnh) | P (Mệnh target only in T1/V1) | P (庚辛丁己 grade versus condition) | P (no source exclusion; the catalogue's Tuần/Triệt/Không/Kiếp exclusion is unsupported) | N (CONFLICT) | P | N | N | 0/7/3/0 |
| combo_57 Không Kiếp Giáp Mệnh (WS3:620, WS1:542) | P | P (exceptions only in W1 F f40L c3–5, AI) | P (天空 versus 地空: B4D06 open) | P (flank; the "空在亥" example anomaly is in W1 as well) | P (化忌, 廉破武 aggravators) | P ("三方遇權祿" cancels; precedence unaccepted) | N (no decision) | P | N | N | 0/7/3/0 |
| combo_61 Thủy Trừng Quế Ngạc (WS1:40, WS3:386) | P | P (no Ming commentary) | P (Mệnh implicit) | N_A (single star, no inter-star relation) | P ("夜生人合局", 丙丁) | P (none stated, which is not proof of none) | N (no decision) | P | N | N | 0/6/3/1 |

Approved-claim impact note: combo_01 Tử Phủ Đồng Cung is the formation behind approved claim `interp-tu-phu-dong-cung-giap-menh`. Wave-2 records an unmodelled exclusion, "無殺湊" (WS3:304, T1 p.57), and records the Giáp condition as a grade note only. That is an observation for the claim's limitations. It does **not** change the claim or its approval.

### 4.8 Tứ Hóa 壬: 天府化科 (全書, Ming and Qing agree)
Scope: "全書 訣 row 壬 = 天梁 紫微 天府 武曲" as a recorded profile variant, against T1/iztro/runtime 左輔.

| # | Score | Evidence |
|---|---|---|
| 1 | PARTLY | W1 f76L c10 (`w1_juan3_K.txt` L54) is AI-only, re-read by the same model family. WS2 rev 1963110 L82 is a Qing transcription, not authenticated (`juan2-limit-review.json` editionStatus pattern). |
| 2 | PARTLY | The 10-stem verse is complete in the Qing transcription (WS2 L76–84) and in the W1 AI reading (K L51–58), with heading gloss "論生年干"; the Ming text is not human-verified. |
| 3 | PARTLY | 府 expands to 天府 by inference; no source glosses it, although no other 府 star exists in the 全書 roster. |
| 4 | N_A | The rule targets the palace holding the star (Rule A1). There is no inter-star geometry. |
| 5 | N_A | — |
| 6 | N_A | — |
| 7 | NOT_MET | The runtime (`tuHoaMap.json` = iztro) has no profile switch, and there is no decision on a 全書 Tứ Hóa profile. |
| 8 | PARTLY | Rights are as for 4.1. WS2 is a public wiki transcription. |
| 9 | NOT_MET | No independently justified 壬-year designs exist. |
| 10 | PARTLY | The two editions agree on this row, but the Ming side is an AI reading pending HW-01; the abbreviation inference also remains. The profile choice is outside this criterion. |

**Total: 0 · 5 · 2 · 3 N_A.** This is the strongest candidate in this run, as a profile-variant record. It is not an interpretation claim.

### 4.9 Tứ Hóa 庚: 武同相 (W1 only)
| # | Score | Evidence |
|---|---|---|
| 1 | PARTLY | Ming-only AI reading. WS2 L80 reads 日武阴同. |
| 2 | PARTLY | Complete verse, as in 4.8 (Ming text AI-only). |
| 3 | PARTLY | Expanding 同 to 天同 and 相 to 天相 is an inference. |
| 4–6 | N_A | — |
| 7 | NOT_MET | No profile decision exists. |
| 8 | PARTLY | — |
| 9 | NOT_MET | — |
| 10 | NOT_MET | Genuine Ming variant or misread? Only human verification of f76L c10 can decide. WS1:286 does not decide it (TU_HOA_RESEARCH D1). |

**Total: 0 · 4 · 3 · 3 N_A.** Note: the formulaV1.mjs:522–537 claim that no table assigns 天相化忌 depends on this reading (TU_HOA_RESEARCH §runtime item 2). This is an observation only.

### 4.10 Brightness disputes
Scope for each: "全書 table layers grade star X at branch Y".

| Criterion | B4D03 天梁申 | B4D08 天機 | B10D18 太陰未 |
|---|---|---|---|
| 1 | P: W1V/W1C AI; WQC Qing chart with printed branch labels | P | P |
| 2 | P: all 5 tabular layers are present, but the W2 L341 verse gives 入廟 | P: all Chinese layers are present | N: no Ming 卷一 Q&A transcription exists, and WS1 L307 is the only 陷 |
| 3 | P | P | P |
| 4 | N_A | N_A | N_A |
| 5 | N: no source gloss defines 廟/旺/得地/利益/平和/不得地/落陷 (matrix §E2) | N | N: 得地 (W1C) versus 不得地 (WQC) are different classes |
| 6 | N_A | N_A | N_A |
| 7 | N: RT = T1 cell for cell; HQ-08 decision needed | N | N |
| 8 | P | P | P |
| 9 | N | N | N |
| 10 | N: does the verse 入廟 name brightness or formation branches? | N: W1C 酉 廟 and blank 未 are unverified; 辰戌 廟 versus 利益 is an internal grade conflict | N |
| **M/P/N/NA** | 0/4/4/2 | 0/4/4/2 | 0/3/5/2 |

What changed: B4D03 is now "全書 tables versus 全書 verse, and 全書 versus T1", no longer table versus table. For B4D08 every Chinese layer agrees on the poles (子午 favourable, 丑未 陷), so the dispute is 全書 versus the T1 profile. Neither change resolves the disposition. All three stay open (SOURCE_VARIANT / INTERPRETATION_DIFFERENCE / SOURCE_VARIANT).

### 4.11 Đại hạn starting palace
Scope: "全書 first đại hạn palace: 陽男陰女 → 父母 (命前一宮); 陰男陽女 → 兄弟 (命後一宮)".

| # | Score | Evidence |
|---|---|---|
| 1 | PARTLY | W1-K 80R c8–10 (`w1_juan3_K.txt` L77–79) is AI. WS2 l.173–175 / `fortune/ziwei-quanshu-juan2-limits.txt` is "not authenticated". |
| 2 | PARTLY | The 訣 is complete. Direction words 順行/逆行 occur only in the Qing text, and W1 lacks them. |
| 3 | NOT_MET | 陽/陰 is undefined (stem or branch parity). |
| 4 | PARTLY | The anchor relation "命前一宮 / 命後一宮" is explicit in the Qing transcription and in the W1 AI reading (not human-verified). |
| 5 | NOT_MET | No start age and no years per palace. `juan2-limit-review.json` lists both as missing. |
| 6 | N_A | — |
| 7 | NOT_MET | The classical decision is INSUFFICIENT_FOR_FORMULA (mayImplement false). The accepted profile is the modern iztro Mệnh/Cục profile (`modern-decadal/decision.json`). T1 method 1 = iztro and T1 method 2 = 全書. V1 p.96 says "Không thể lấy gì mà quyết đoán". |
| 8 | PARTLY | — |
| 9 | NOT_MET | — |
| 10 | NOT_MET | Start age, step, and 陰陽 basis are open. |

**Total: 0 · 4 · 5 · 1 N_A.** The anchor contrast can be recorded as a school difference. It cannot be specified as a classical formula.

### 4.12 Summary of scores

| Candidate | MET | PARTLY | NOT_MET | N_A |
|---|---|---|---|---|
| Tứ Hóa 壬 天府化科 | 0 | 5 | 2 | 3 |
| Tứ Hóa 庚 武同相 | 0 | 4 | 3 | 3 |
| combo_11 | 1 | 6 | 3 | 0 |
| combo_54 | 1 | 6 | 3 | 0 |
| combo_07 | 1 | 6 | 3 | 0 |
| Đại hạn anchor | 0 | 4 | 5 | 1 |
| combo_38, combo_05, combo_55, combo_57 | 0 | 7 | 3 | 0 |
| combo_61 | 0 | 6 | 3 | 1 |
| combo_41 | 0 | 6 | 4 | 0 |
| B4D03, B4D08 | 0 | 4 | 4 | 2 |
| B10D18 | 0 | 3 | 5 | 2 |
| combo_48 | 0 | 3 | 7 | 0 |

**Eligible candidates: 0 of 16.** No candidate meets criteria 7, 9 or 10, except 壬, which is PARTLY on 10. The pattern from Batches 17/20/33/36 holds. The delta from wave 2 is a shift from NOT_MET to PARTLY on criteria 2, 3 and 6 for combo_05/11/38/54/07, driven by W1 commentary. Because that commentary is AI-only, it improves the evidence but cannot complete any criterion that needs human paleography.

---

## 5. Future review inputs (top 6)

None of the following is a fixture, an example chart, or an outcome. Every "example requirement" lists what must be **independently justified**. Nothing is supplied here.

### R1. Tứ Hóa 壬 / 庚 profile variant (combined dossier)

**Passages**

| Witness | Locator | Excerpt |
|---|---|---|
| W1 (Ming, AI) | 冊1 f76L c7, `w1_juan3_K.txt` L51 | ○安祿權科忌四星變化訣〔論生年干挨次而化〕 |
| W1 (Ming, AI) | 冊1 f76L c10, K L54 | 庚日武同相為首　辛巨陽曲昌至臨　壬梁紫府武宿是 |
| W1 (Ming, AI) | 冊1 f77R c2, K L57 | 如甲生人廉貞化祿破軍化權武曲化科太陽化忌是也 |
| WS2 (Qing) | rev 1963110 L76 | 论生年干 挟火而化 |
| WS2 (Qing) | L80 | 庚日武阴同为首 |
| WS2 (Qing) | L82 | 壬梁紫府武宿是 |
| T1 | §8.23 p.14 | 壬: Lương, Tử Vi, Tả Phụ, Vũ |
| Runtime | `backend/src/data/tuHoaMap.json` | = iztro: 庚 陽武陰同, 壬 梁紫左武 |

**Reviewer questions**
1. Does a human reading of f76L c10 confirm 武同相 or 武陰同 for 庚?
2. Is 府 in 壬 unambiguously 天府 in this edition's roster?
3. Is 挨次 versus 挟火 a variant that matters?
4. Should B3 record a "全書 Tứ Hóa profile" distinct from the T1/iztro profile, keyed by edition?

**Predicate questions for Codex**
1. Is a profile selector required, given that `tuHoaMap.json` has none?
2. Do downstream formulas that assume "no 天相化忌" (formulaV1.mjs:522–537) need to be profile-conditional?
3. Does any formation keyed on 左輔化科 change under the 全書 profile?

**Examples that need independent justification**
- For each profile: a 壬-year natal chart showing which palace receives 化科 (天府 versus 左輔 host palace).
- For the Ming profile: a 庚-year chart showing 天同化科 / 天相化忌.
- Expected placements must come from the source rows plus an independent placement check, not from a new implementation.

### R2. combo_11 Thất Sát Triều Đẩu (全書 scope)

**Passages**

| Witness | Locator | Excerpt |
|---|---|---|
| WS3 / IZ3 | WS3:513 = IZ3:444 | 七杀寅申子午一生爵禄荣昌 [note] 为七杀朝斗格 |
| W2 | W2:357 | 七殺寅申子午宮，四夷拱手服英雄 |
| W2 | W2:349 | 安命寅亥子午宮，丁己生人合局 (亥/申 anomaly) |
| W1 (AI) | 冊2 f56, `w1_tongyuan_E.txt` L98 | 七殺寅申子午一生爵祿榮昌〔為七殺朝斗格〕 |
| W1 (AI) | 冊1 f41L c11, `w1_gusui_F.txt` L72 | 〔假如寅申子午四宮安身命七殺值之是也亦要左右魁〕 |
| W1 (AI) | f42R c1, F L75 | 〔鉞昌曲坐照拱合一生富貴榮華或遇吉限尤美若加殺／不是〕 |
| W1 (AI) | f49R c1, `w1_gusui_G.txt` L88 | 〔七殺守命旺宮是也如子午寅申為朝斗三方為仰斗入 / 格者富貴若迁移官祿二宮不在此論〕 |
| T1 | p.96 | Thất Sát tọa thủ tại Dần Thân gọi là Thất Sát triều đẩu tọa thủ tại Tý Ngọ gọi là Thất Sát ngưỡng đẩu |
| T1 | p.230 §19.2.8 | an tại Dần, Thân có Sát tọa thủ và có Tử, Phủ (đồng cung) xung chiếu |

**Reviewer questions**
1. Is "亦要左右魁鉞昌曲" a required condition or a grade enhancer?
2. Does "安身命" mean Thân or Mệnh, or both?
3. Which stars does "加殺" name (B4D05)?
4. Is W2:349 亥 a slip for 申?
5. Does "三方為仰斗" define a second formation?
6. Is T1's 朝斗/仰斗 split a separate profile to preserve, rather than an error?
7. Does the "迁移官祿二宮不在此論" exclusion refute the T1 Quan Lộc alternative within the 全書 scope only?

**Predicate questions for Codex**
- Target palace set (Mệnh, Thân, or both).
- Branch set {寅, 申, 子, 午}.
- Auxiliary operand: quantity, set and relation (坐/照/拱/合).
- 殺 exclusion roster and relation.
- Whether 旺宮 adds a brightness check, which is redundant if the Sát table always grades these branches 廟/旺, but that needs acceptance.
- How the redundant Tử–Phủ opposite clause in the T1 profile is handled.

**Examples that need independent justification**
- Reachable positives at each of the four branches.
- A negative with Sát at Thiên Di/Quan Lộc.
- A boundary with Sát at a qualifying branch but auxiliaries absent (outcome depends on the answer to question 1).
- A boundary with a 殺 present.

### R3. combo_38 Nhật Nguyệt Đồng Lâm (全書 opposite-palace scope)

**Passages**

| Witness | Locator | Excerpt |
|---|---|---|
| WS1 | L553 | 日月同临官居侯伯 |
| WS1 | L834 | 见前批注 |
| WS3 / IZ3 | WS3 L397 / IZ3 L337 | 日月同未命安丑侯伯之材 |
| WS3 / IZ3 | WS3 L398 / IZ3 L338 | 日月命身居丑未三方无吉反为凶 [note] 子午辰戌，身命更佳 |
| W1 (AI) | 冊1 f42L c5, F L91 | 〔假如命安丑宮日月在未命安未宮日月在丑謂之同臨／是也訣云日月同臨論對宮丙辛人遇福興隆〕 |
| W1 (AI) | f44R c11, F L133 | 〔丑未安命日月化科祿坐守是也如無吉化雖日月同宮／不爲美也…〕 |
| W1 (AI) | C f55L, `w1_dingju_C.txt` L83 | …若日月同垣便〔看人生時日喜太陽月喜太陰方可論禍福〕 (the bracketed part is the continuation cited in the delta) |
| T1 | p.230 §19.2.14 | an tại Mùi có Nhật, Nguyệt tọa thủ đồng cung tại Sửu xung chiếu |
| V1 | p.76 | Chỉ vì Nhật Nguyệt đồng cung Sửu Mùi (negative) |

**Reviewer questions**
1. Is the mirror orientation (Mệnh 未) 全書, given that it appears only in W1 AI and T1?
2. Is 丙辛 a condition or a grade?
3. Does the day/night rule attach to 同臨 or only to same-palace cases?
4. Is "三方無吉" a 破格 for 同臨 or only for the in-Mệnh case?
5. Which stars count as 吉 (B4D05)?

**Predicate questions for Codex**
- Relation: opposite palace, not same palace in Mệnh.
- Orientations allowed.
- Stem operand.
- Day/night input availability and its unknown-data handling.
- Whether the in-Mệnh variant is a separate adverse pattern (日月科祿 needs Khoa/Lộc).

**Examples that need independent justification**
- A positive for Mệnh 丑 with luminaries at 未 (and the mirror only if question 1 is accepted).
- A negative with luminaries in Mệnh at 丑/未 and no 吉化.
- A boundary on day versus night birth.

### R4. combo_54 Phủ Tướng Triều Viên (全書 relation)

**Passages**

| Witness | Locator | Excerpt |
|---|---|---|
| WS3 / IZ3 | WS3:329 / IZ3:277 | 府相朝垣千锺食禄 [note] 命寅申，府相在财帛宫，禄官朝者，上格别宫次之 |
| W1 (AI) | 冊2, `w1_tongyuan_D.txt` L56 | 府相朝垣千鍾食祿〔命寅申府相在財帛官祿宮朝者上格別宮次之〕 |
| W1 (two blind AI reads) | 冊1 f62L, `w1_shisi_A.txt` L56 / `w1_shisi_B.txt` L52 | 論府相朝垣格三合照身命是也命坐寅申者上格餘次之 |
| W1 (AI) | F L66 | 〔假如丑安命巳酉府相來朝未安命亥卯府相來朝是也／甲生人無殺依此斷如加殺不是〕 |
| W1 (AI) | F L119 | 〔三合照臨更遇本宮吉多身命無敗是爲府相朝垣之格／富貴必矣…〕 |
| W1 (AI) | F L146 | 〔寅宮安命府午宮相戌宮來朝甲生人遇之是也如加殺〕 |
| T1 | §19.2.5 p.229–230 | Cung Mệnh hay Quan Lộc có Phủ sáng sủa tốt đẹp tọa thủ |

**Reviewer questions**
1. Is the 全書 relation exclusively "both in tam hợp facing" (with T1's host form as a separate profile)?
2. Is 甲 a condition?
3. What counts as "本宮吉多" and as 殺?
4. Does 身命 extend the target to the Thân palace?

**Predicate questions for Codex**
- Two-profile split: 全書 tam-hợp-facing versus T1 host-plus-aspect.
- Grade attribute for Mệnh 寅/申.
- Exclusion roster.
- The derived structural pairs (Phủ 巳→Tướng 酉, etc.) need independent verification by placement.

**Examples that need independent justification**
- Positives for Mệnh 寅 (Phủ 午, Tướng 戌) and for a 丑/未 example.
- A chart where the two profiles disagree, needed for profile separation.
- A 殺-present negative.

### R5. B4D08 Thiên Cơ brightness, with B4D03 as companion

**Passages**

| Witness | Locator | Excerpt |
|---|---|---|
| W2 (Q) | L148–153 | 子 入廟, 丑 陷地, 寅 得地, 卯 旺地, 辰 利益, 巳 和平, 午 入廟, 未 陷地, 申 得地, 酉 旺地, 戌 利益, 亥 和平 |
| W1C (Ming 卷三 chart, AI) | K L187–201 | 丑 row: 落陷 机; 酉 row: 廟 巨昌机曲 |
| WQC (Qing chart, printed labels) | WS2 L519–565 | 未 L547–549 落陷 「机」; 酉 L555–557 旺 「紫机府月杀」 |
| W1V (Ming 卷五, AI) | D L96 | (廟)子午辰戌 (旺)卯酉 (陷)丑未 |
| WS3 | L363 | 庙子午 旺辰酉 陷丑未 |
| T1 | L1105–1109 p.35 | T1 profile; = H1 = RT |
| B4D03 companion | W1V D L71; K L198; WS2 L551–553; WS3 L341; W2 L338 | 「陷申巳亥」 / 「落陷 梁」 / 「寅宮入廟申宮陷地」 |
| B4D03 counter-witness | W2 L341 | 「子午寅申為入廟」 |

**Reviewer questions**
1. Human check of W1C 酉 (廟?) and the blank 未.
2. Which source defines the order and meaning of the seven grades?
3. Where does T1's table come from (school revision or an unseen edition)?
4. For B4D03: does the W2 L341 verse state brightness or formation branches?
5. HQ-08: which complete single-witness table, if any, may B3 cite? A cell-mix is not allowed (matrix §E6).

**Predicate questions for Codex**
- Whether brightness becomes profile-keyed: RT is T1 but labelled Toàn Thư at `tuviRules.mjs` L28, a provenance mismatch already recorded.
- How a 7-grade source maps to the runtime's 5-letter scale, or whether it should not be mapped at all.

**Examples that need independent justification**
- Whole-table regression per profile.
- Charts where 天機 at 丑/寅/未 flips polarity between profiles.
- Each expected grade must come from the cited witness row, not from runtime output.

### R6. Đại hạn starting palace (school-difference record, not a formula)

**Passages**

| Witness | Locator | Excerpt |
|---|---|---|
| W1 (AI) | 冊1 f80R c8–10, K L77–79 | ○安大限訣 / 陽男陰女從命前一宮起是父母宮 / 陰男陽女從命後一宮起是兄弟宮 |
| WS2 | l.173–175 (= `fortune/ziwei-quanshu-juan2-limits.txt`) | 陽男陰女從命前一宮起順行 是父母宮。陰男陽女從命後一宮起逆行 是兄弟宮 |
| T1 | p.20 §10.1 | "Bắt đầu ghi số Cục ở cung an Mệnh…" |
| T1 | p.21 §10.1 (second method) | "…ghi số Cục ở cung Huynh Đệ" |
| V1 | p.96 | "Một phái khởi đại hạn bắt đầu từ Mệnh cung đi." |
| Runtime | `engine/tuviRules.mjs:111` | daiHan = cucId + i*10 from Mệnh |

**Reviewer questions**
1. Is 陽/陰 in 陽男陰女 defined anywhere in the 全書 (stem or branch)?
2. Does any 全書 passage give the start age (Cục number?) and the step?
3. Are the 順行/逆行 words Qing additions or lost in W1? This needs a human check of f80R.
4. Should B3 record "全書 adjacent-palace anchor" as a named school profile alongside the accepted iztro Mệnh profile?

**Predicate questions for Codex**
- A profile id and a guard that keeps classical labels unauthenticated.
- How to display a ten-year offset between profiles without fabricating a classical start age. `modern-decadal/fixtures-analysis.md:39` already forbids this.

**Examples that need independent justification**
- For both 陽男 and 陰男 cases, the first-period palace under each profile.
- Ages may be attached only if a source supplies a start age. Until then, the anchor-only contrast is the maximum.

---

## 6. What would actually move readiness (ranked)

1. **Human paleography of a short W1 list:**
   - f76L c10 (庚/壬);
   - F f41L–f42R, G f49R (combo_11);
   - F f42L c5 and f44R c11 (combo_38);
   - F f43L c7 (combo_05);
   - A/B f62L, F L66/L119/L146 (combo_54);
   - K f80R (đại hạn);
   - K L187–201 cells 机酉/未 and 梁申.
   This converts the "AI-only" PARTLY on criteria 1 and 2 into MET for Ming-scoped claims.
2. **A roster decision for 殺 / 吉 / 四殺 (B4D05) and for 空/劫 (B4D06).** This single dependency blocks criteria 6 and 10 in combo_05, 07, 11, 38, 54 and 57.
3. **Profile decisions:**
   - HQ-08 for brightness;
   - a 全書 Tứ Hóa profile;
   - a classical đại hạn profile.
   These are needed for criterion 7. They are human/school decisions and are not inferred here.
4. **Independently justified reachable examples** (criterion 9) after items 1–3, derived from accepted placement rules rather than from candidate code.
5. **A second printed edition**, independent of the NAJ copy. It is needed only for Ming-only readings (庚 武同相, W1C 酉 廟, combo_41 [戊/戌]).

## 7. Integrity confirmation

- **Dispositions:** all 20 entries in `evidence-integration/dispositions.json` are unchanged, including B4D03 SOURCE_VARIANT, B4D05/B4D06 STILL_UNRESOLVED, B4D08 INTERPRETATION_DIFFERENCE and B10D18 SOURCE_VARIANT. This assessment proposes no `resolutionClaim`.
- **Approved claims:** all 14 claims in `interpretation-claims.json` are unchanged (`approvedForInterpretation: true`, `releasePermission: "withheld"`). The combo_01 note in §4.7 is an observation, not a change.
- **Decisions and status files:** no decision file, combination-research entry, catalogue, formula, registry, index or runtime file was modified.
- **No fabrication:** no expert decision, golden case, example chart or outcome was created.
- **Output:** this file only; nothing else in the repository was changed by the readiness assessment.
