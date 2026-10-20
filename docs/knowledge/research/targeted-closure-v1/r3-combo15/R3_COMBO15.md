# R3: combo_15 Thạch Trung Ẩn Ngọc, source and grade

Worker R3 of [targeted-closure-v1](../CONTRACT.md). AI research only. No human or expert review took place. Nothing here is `SOURCE_VERIFIED`, `HUMAN_VERIFIED`, `EXPERT_APPROVED` or `RELEASE_AUTHORIZED`. No code was edited and no git command was run.

**Outcome: `NEW_EVIDENCE_CHANGES_OUTCOME`, narrowly.**
- One factual sub-ruling of ESC-A8-01 is superseded: the claim that the 108s source "was never captured".
- The rest of the inherited ruling stands: the grade is not a transcription of 卷一 L663; product text must not cite L663 for it; which reading the product follows is an owner decision; any change needs a separate PR.

## 1. New evidence (R3-NE-01)

Sprint-9c committed the 108s info/227 span on 2026-10-13, before #112.
- **Where.** The SPAN is at `sprint-9c/reviews/thach-trung-an-ngoc/prompt-v1.txt:34-35`, and review-a and review-b quote it.
- **Size and hash.** 56 code points. Recomputed sha256 `490ffee1da67…0d3884`, which equals the `sourceDigest` recorded in the decision file, both reviews and `review-manifest.json:35`.
- **Why it is new here.** A8 and V1 did not read it (A8 README, Limits).
- **What it is not.** It was not re-fetched. It is a modern article with identity `UNRESOLVED_IDENTITY` and rights `UNKNOWN`, so it is not reproduced here.

**Paraphrase of the span.**
- **Basic condition:** Cự Môn sits in Mệnh at 子 or 午.
- **Noble grade (貴格):** 子 only. In the same palace, 祿, 權 or 祿存 is added (wording 同宮加會). No 煞忌 inside 三方四正.

**The served grade encodes the noble-grade sentence** (`formulaV1.mjs:378-387`). Five conditions are explicit in the sentence, and two are B3 choices:

| Grade condition | In the span |
| --- | --- |
| `branches: ['Tí']` | 子 only |
| `target: 'menh'` | Mệnh |
| `[Hóa Lộc, Hóa Quyền, Lộc Tồn] any` | the three named operands, joined by "or" |
| `at: 'target'` | narrow reading of 同宮加會 |
| `absent` at `tam_phuong_tu_chinh` | 三方四正 |
| SAT list (6 sát plus Hóa Kỵ) | B3's reading of the unlisted 煞忌 |

Sprint-9c's dual review (CONFLICT: PARTIAL / MATCH) was run against the earlier rule. Review-a's stated gaps (子-only, the 煞忌 exclusion) are exactly what the current grade adds.

## 2. What each cited layer supports

Locators and line hashes are in `FINDINGS.json` `layerSupport`. No Qing, T1, V1 or H1 text is reproduced.

| Layer | Branches | Host | Operands | Zone | Negative | Supports the served grade? |
| --- | --- | --- | --- | --- | --- | --- |
| 108s basic sentence | 子, 午 | Mệnh | Cự Môn | - | - | formation only (exact) |
| 108s noble sentence | 子 | Mệnh | 祿, 權, 祿存 (any) | same palace (narrow) | 煞忌 in 三方四正 | **yes** |
| 卷一 L594 (Qing layer) | 子, 午 | - | 明祿/暗祿 enhancement | - | - | no; the Ming commentary on this couplet adds 科 and 祿 |
| 卷一 L661 | 子, 午 | Mệnh | Cự Môn | - | - | formation only |
| 卷一 L663 | 子, 午 | 身命 | 科 and 祿 | 三方 | none | no (inherited V1 ruling) |
| Ming commentary on the L594 couplet (W1 G:117, AI) | 子, 午 | 身命 | 科 and 祿 from 寅戌申辰 | trine partners | none | no; it is consistent with the L663 三方, but it annotates L594, not L663 |
| 卷二 L842 | 子, 午 | Mệnh | 丙/戊 stems adverse | - | stem outcome | no |
| 卷二 L843 | 子, 午 | 身命 | 科, 權, 祿 meeting | 會 (unnamed) | Kình, Đà, Hỏa, Linh, Kỵ (no Không/Kiếp) | partly: 權 and a negative clause |
| 卷三 L495 | 子, 午 | - | 科, 權, 祿 | - | - | partly: 權; Tân/Quý upper, Đinh/Kỷ next |
| T1 L3277 | per A6: the L495 form | | | | | partly, as L495 (not re-read) |

**Tension inside the 全書 layers.**
- 卷三 L495 calls Tân upper grade.
- If L843's negative is applied as a gate over 三方四正, every Tân chart fails it, because Tân places Đà La at Thân and Kình Dương at Tuất.
- The 108s gate excludes Tân in the same way.

## 3. Runtime conditions: source choice or engineering choice

- **Taken from 108s:**
  - 子 only;
  - Mệnh host;
  - Quyền, Lộc Tồn and Hóa Lộc;
  - no Khoa;
  - the 三方四正 sát/Kỵ gate.
  The 子-only branch, Lộc Tồn, the missing Khoa and the gate as a grade condition have no 全書 support. Quyền is shared with 卷二 and 卷三.
- **Engineering choices within 108s:**
  - 同宮加會 read as the Mệnh palace itself. The wider reading (加會 = meeting from 三方四正) may be the more natural one; it adds 48 charts.
  - Địa Không and Địa Kiếp counted as 煞. Without them, 36 charts are added. 卷二 L843 names only four sát plus Kỵ.
- **Labelling choice:** a 108s predicate is attached to a row whose formation profile is `toan-thu`, and it has no own `sourceRef`.

**Measured behaviour** (§4): on the grid the grade reduces to **Quý year ∧ Tí Mệnh ∧ no SAT star in 三方四正**.
- Lộc Tồn is inert: removing it flips 0 charts.
- A Khoa operand at target is inert: adding it flips 0 charts.
- Hóa Lộc never decides a verdict, because every Tân chart is blocked by the gate.

## 4. Measurements

The universe and method are as in A8: 259,200 charts, 3,600 formation charts. Today the grade is met on 36 charts, all Quý at Tí, which equals the section 8 pin. Per-reading counts are in [CORRECTION_PROPOSAL.md](CORRECTION_PROPOSAL.md) §1.

| Reading | Differs |
| --- | --- |
| 卷一 L663 (tam hợp, Khoa and Lộc) | 126 |
| L663, trine partners only | 36 (unreachable: 0 met) |
| L663, trine partners, either operand | 588 |
| 卷二 L843 gate | 288 |
| 卷二 L843 without the gate (C-n) | 2,412 |
| 卷三 / T1 all three Hóa | 156 |
| L495 stem grade | 756 (not expressible) |
| Engineering toggles within 108s | 36 to 48 |
| Inert toggles | 0 |

The A8 range of 126 to 2,844 still brackets these, except the degenerate B-p (36); that range also counted Lộc Tồn.

## 5. Over-attribution

No **served** text cites L663 or the 全書 for the grade:
- the public DTOs omit `sourceRef` and the catalog prose;
- no `gradeStatus` read was found in `frontend/src`.

`gradeStatus` itself is served on two public routes: `/api/combinations/match` and `POST /analyze` (`formulaEvaluations`).

Internal and documentation issues (`FINDINGS.json` `overAttribution`):
- **`formulaV1.mjs:377`.** The row `sourceRef` joins "Toàn Thư quyển I" with the 108s URL, and the grade has no ref of its own. This is an internal ambiguity.
- **`combinations.json:559`.** The `formula_text` matches no layer. It is withheld from the API.
- **Stale descriptions:**
  - `combination-source-matrix.json:381`;
  - `formation-evidence-supplement.json:245`;
  - `FORMULA_SCOPE_DIFF.md:15`.
- **Under-attribution in wave-3.** `FORMATION_ADJUDICATION.json:1763` and `CODEX_PROPOSALS.md:13` omit the 108s witness.
- **Superseded fact.** "Source uncaptured" in ESC-A8-01, the A8 README and SP-02.
- **Product-text tension.** The a6 Vietnamese wording (`CITATION_RESOLUTIONS.md:96`) implies a Khoa-based grade.

## 6. Recommendation

**Keep the served grade as a labelled B3 editorial convention** (`AI_SELECTED_PROVISIONAL`). The change is candidate A1, a runtime-neutral but CI-touching separate PR (`ENGINEERING_SAFE_TO_PREPARE`):
- label the grade object with `basis`, `sourceProfile: 'modern-108s'`, `sourceRef` and `interpretiveChoices`;
- rewrite the pin comment;
- update the `formulaV1.mjs` sha256 binding in `docs/knowledge/formation-engineering-integration.json`. This is CI-blocking via `formationIntegration.test.mjs:15`.

**Proposed Vietnamese label:** "Mức quý cách theo quy ước biên tập của B3, dựa trên bài viết hiện đại 108s (info/227); không phải câu của Tử Vi Đẩu Số Toàn Thư."

**Why it is defensible:**
- it encodes a committed, hash-verified span;
- it is the narrowest of the 108s readings;
- it is conservative (1.0% of formation charts);
- no served text over-attributes it.

**Limits:**
- 108s identity is unresolved;
- the grade sits on a profile mismatch;
- it is disjoint from every 全書 "Khoa and Lộc" reading;
- it excludes all Tân charts.

Re-specifying the grade from a 全書 layer (B, C or D) remains `UNRESOLVED_CONFLICT` for the owner, and `MULTIPLE_VALID_PROFILES` applies.

**Corrections for the Lead to note in ESC-A8-01 follow-ups:**
- the 108s source **is** captured (sprint-9c);
- SP-02 step 2 has no served text to remove.

## 7. Limits

- The 108s article beyond the 56-code-point span was not read. Other sentences of the article (for example, more 煞 detail) are unknown.
- 卷一, 卷二 and 卷三 were read from the stored, uncommitted wikitexts, whose file hashes equal the A6 pins. The Ming commentary is a single-pass AI transcription. T1 was not re-read.
- A 身命 host (Thân or Mệnh, via `anyOf` targets) was measured only as a sensitivity check. Formation goes from 3,600 to 6,600 charts, and today's grade from 36 to 54. It is a formation-level question outside this grade proposal.
- Readings B to D are bracketed assumptions, not transcriptions.
- The counts are formula-level on a uniform lunar grid, not a population estimate.
