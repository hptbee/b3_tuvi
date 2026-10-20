# R1 — Phụ Mẫu, Tử Tức, Tật Ách: candidate source annotations

**Outcome: `NO_NEW_EVIDENCE`.** The inherited outcome stands. All three palaces still have 0 source-bound claims.

- **Phụ Mẫu:** one candidate is literal and has no explicit medical or family outcome: **R1-PM-Q1**. It cannot enter the existing approval process without a policy change (`TEXTUALLY_SUPPORTED`, `REQUIRES_POLICY_CHANGE`).
- **Tử Tức** and **Tật Ách:** no candidate meets the contract bar (`INSUFFICIENT_EVIDENCE`).

Machine-readable detail, locators and digests are in [CANDIDATES.json](CANDIDATES.json). Run [counts.mjs](counts.mjs) to recompute them.

## Inherited position

Both earlier tranches explicitly deferred these three palaces:

- [foundational-single-star-packet/candidate-report.md](../../juan2-palace/foundational-single-star-packet/candidate-report.md) and [foundational-family-packet/candidate-report.md](../../juan2-palace/foundational-family-packet/candidate-report.md) defer them because their section preambles need composite natal, opposite-palace, brightness and day/night context.
- They also invent no medical, fertility or parental prediction to fill them.
- [CURRENT_STATUS.md](../../juan2-palace/foundational-family-packet/CURRENT_STATUS.md) keeps them "pending precise governing-context source work".

Nothing in #112 reopens this.

## How the existing claims were established, and what a new one would need

All 14 claims follow the same pattern:

- **Source and binding.**
  - The source is the registered `ziwei-quanshu-iztro-transcription` / `iztro-juan2-2f00e2ab0c80`, at pin `2f00e2ab…` with HTML digest `438d8a20…`.
  - That pin and digest are hard-coded in `backend/src/knowledge/sourcePalaceBinding.js`.
  - The profile is `quanshu-iztro-2f00e2ab`.
- **Predicate.** A literal opening clause is selected by a direct-host `star_present` predicate. The Tài Bạch claim also uses an AND of `star_present` leaves with an OR over Kình, Đà, Hỏa and Linh.
- **Packet.** A frozen packet holds:
  - span, context and full-section files;
  - five digest classes;
  - independently authored real-chart fixtures (both genders, all reachable host branches, cohost and adverse cells, wrong-host negatives).
- **Reviews and decision.** Two actual independent model reviews return `MATCH` / `INTERPRETATION_SUPPORTED_WITH_LIMITS`. A decision record and a binding `SUBJECTS` entry follow, and then a before/after applicability run.
- **Family-packet precedent.** The family packet accepted a narrative family opening (older-brother support), separated it from numeric sibling counts, and framed the historical family wording as attributed only.

## Section audit (committed Juan2, `derived-juan2.txt`, sha256 `b824c61e…`)

| Palace | Section lines | Preamble | Content of every star entry |
| --- | --- | --- | --- |
| Tử Tức (子女宮) | 600–632 | L601–L604. Governs the reading through: the host stars, or the opposite palace when the host is empty; the 南斗/北斗 tally in the triad, which decides the child's sex; Sun/Moon yin/yang placement; and 絕祀 | Child count, child sex or child quality |
| Tật Ách (疾厄宮) | 663–686 | L664. Judge the Mệnh stars (落陷 plus adverse stars) first, then Tật Ách brightness | Illness, injury or "few calamities" |
| Phụ Mẫu (父母宮) | 817–846 | L818. Sun is the father and Moon the mother. Their 陷 brightness and day/night birth decide first. It also claims repeated empirical success | Parental harm (刑克), survival or adoption |

The Juan2 Tật Ách section has no primary Thiên Lương or Tham Lang entry, and none is supplied here.

In the committed Qing excerpts:

- Two lines bear on these palaces: WS1 L448 (Kình/Đà 怕臨 list) and WS1 L444 (Đà La in Tật Ách).
- WS2 L37 is a Thiên Sứ placement rule, not an interpretation.

In Juan3:

- Two Tật Ách formula lines (L347 and L437) are medical or moral predictions.
- The Juan3 edition is not registered in `sources.json`.

## Candidates

Reachability is measured on the fixed 1,152-chart cohort (input sha256 `832ede7a…`) with the production engine, read-only. The current baseline is 647 charts, 14 claims and 9 palaces.

- **Pos/Neg** are direct-host predicate matches.
- **Gain** counts charts that have no eligible claim today.
- **Preamble-sensitive** counts positives where the governing preamble property is live:
  - Phụ Mẫu: engine-H Thái Dương or Thái Âm anywhere in the chart;
  - Tật Ách: an engine-H major star, an adverse star or Hóa Kỵ in Mệnh;
  - Tử Tức: always live.
- **Unresolved** is 0 for every row.

| Id | Palace | Source line | Predicate | Pos/Neg | Gain | Preamble-sensitive | Flags | Recommendation |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| R1-PM-Q1 | Phụ Mẫu | WS1 L448 (excerpt line 36) | Kình **or** Đà in host | 190/962 | 74 | 80 | family-adjacent, attributed only | Propose only after a policy change |
| R1-PM-J1 | Phụ Mẫu | J2 L819 Tử Vi 無克 | Tử Vi in host | 122/1030 | 72 | 38 | family-deterministic | Do not propose |
| R1-PM-J2 | Phụ Mẫu | J2 L827 Thiên Phủ 父母雙全 | Thiên Phủ in host | 96/1056 | 0 | 34 | family-deterministic | Do not propose |
| R1-PM-M | Phụ Mẫu | J2 L818 Sun = father, Moon = mother | none (unconditional) | — | — | — | not chart-conditional | Do not propose |
| R1-TT-J1 | Tử Tức | J2 L613 Thiên Phủ child count | Thiên Phủ in host | 102/1050 | 76 | 102 | fertility-deterministic | Do not propose |
| R1-TA-J1 | Tật Ách | J2 L665 Tử Vi 災少 | Tử Vi in host | 90/1062 | 28 | 43 | health-deterministic | Do not propose |
| R1-TA-J2 | Tật Ách | J2 L671 Thiên Phủ 災少 | Thiên Phủ in host | 108/1044 | 88 | 65 | health-deterministic | Do not propose |
| R1-TA-Q1 | Tật Ách | WS1 L444 Đà in Tật Ách, 暗疾 | Đà in host | 100/1052 | 50 | 51 | medical | Do not propose |
| R1-TA-J3 | Tật Ách | J3 L347 and L437 | composite | — | — | — | medical/moral; edition not registered | Do not propose |

### R1-PM-Q1 in brief

**Statement.** In the 卷一 Q&A commentary attributed to 玉蟾先生, Kình Dương and Đà La are said to "dread" (怕臨) three palaces: Huynh Đệ, Điền Trạch and Phụ Mẫu. The clause states no explicit parental, health or death outcome, but that understates it:

- 怕臨 is a negative valuation given in a **generic three-palace list** inside a Kình/Đà commentary. It is not a Phụ Mẫu-specific statement.
- The same line glosses 羊 as 刑 and 陀 as 忌, and has a clause on harming kin (傷親) when they are with Sun/Moon.
- J2 L818 equates Sun/Moon with the parents, and J2 L841–L842 make the 刑克 reading of Kình/Đà in Phụ Mẫu explicit.

**Any annotation therefore implies "adverse for parents"** and is flagged `IMPLIES_ADVERSE_FOR_PARENTS`.

**Wording rule (binding on any draft):**

- Attribute only: name the commentary, the list and the term 怕臨.
- Any paraphrase of harm, loss, death, illness, separation, conflict or misfortune for parents or family is **forbidden**, in any language. This includes 刑, 克, 傷親 and "bad for parents".
- The list must not be presented as a Phụ Mẫu-specific judgment.

**Predicate.** The predicate is an OR, because the two stars never share a palace on a valid chart (cohort: both 0).

**Reachability.**

- Positives: Kình 90 and Đà 100, together 190/1152. All 12 host branches and both genders are reached.
- Major-star cohost: 164 positives have one, 26 do not.
- Other adverse stars in the host (Hỏa, Linh, Không, Kiếp): 52 positives.
- **Structural confound:** every Kình positive (90/90) is a Lộc Tồn-in-Mệnh chart. That placement also puts Đà in Huynh Đệ (90/90), because Kình and Đà flank Lộc Tồn, here flanking Mệnh. Kình positives are therefore not independent of the Lộc Tồn placement, and fixtures cannot separate them. No Đà positive has Lộc Tồn in Mệnh (0/100).

**Counterexamples and qualifiers from the same book:**

- **WS1 L440 (Kình) and L444 (Đà)** give favourable 入廟 readings and these exceptions:
  - Kình: 北方生人 (birth region; not derivable from a chart) and 四墓 birth years;
  - Đà: 辰戌丑未 birth years.

  62 of the 190 positives fall in 四墓 birth years. There is no birth-region or year-branch operator, so these exceptions cannot be executed today.
- **WS1 L440 (excerpt line 32) also has two omitted clauses:**
  - a **卯酉 placement clause**: Kình at Mão/Dậu, with severe 刑克. It is expressible with the existing palace `branch` op, but its content is harm-deterministic. It covers 24/90 Kình positives; Đà never sits there.
  - a **六甲六庚 stem clause**: 24/90 Kình positives fall in Giáp/Canh years. These are the same structural cell, because Giáp puts Lộc Tồn in Dần and Canh puts it in Thân. Claim-level `yearStem` holds a single stem and is not an exclusion, so this clause needs a new operator.
- **J2 L841 and L842** are the Kình and Đà entries of the Juan2 Phụ Mẫu section. They are deterministic family wording that auspicious stars soften. They are cited only as modifiers and are not proposed.
- **J2 L818**: the Sun/Moon preamble governs the parents palace first. The annotation must state that it is unevaluated.

**Projection.** If R1-PM-Q1 alone were approved, the cohort would go from 647 to 721/1152 (62.59%), and Phụ Mẫu would go from 0 to 190. This is a hypothetical projection, not an approval.

**Still required:**

- A wording-policy decision on whether family-adjacent negative valuation may be annotated at all. The harm-paraphrase prohibition above applies.
- A Lead or owner policy decision allowing a Qing-witness claim. The binding pins the iztro Juan2 edition only, and `sources.json` has no WS1 edition id.
- A second committed witness (for example, a pinned iztro Juan1, which is not committed today).
- Rights: `UNKNOWN`.
- A frozen packet with independently authored fixtures.
- Two actual independent reviews deciding:
  - the translation of 怕臨;
  - the per-star reading of 二星;
  - whether splitting one of the three listed palaces is faithful;
  - whether the 北方生人, 四墓, 卯酉 and 六甲六庚 qualifiers must become conditions;
  - the family-adjacent framing.
- A decision record, a binding entry and a before/after run, all by the Lead or engineering.

## Exactly what is missing

1. **Tử Tức and Tật Ách.** No registered, committed edition contains a literal, conditional statement for either palace that is not a fertility, child-count or health prediction. Reaching coverage would need new primary evidence. A policy change alone would not suffice, unless the owner chooses to allow attributed child-count or health history, which `CONTRACT.md` forbids today.
2. **All three Juan2 sections.** Their preambles can only be executed with:
   - a brightness operand (today it is `unresolved`, and engine brightness is not source brightness);
   - a day/night birth convention (576 of the 1,152 cohort charts use the boundary hours 6 or 18);
   - a 南斗/北斗 triad tally;
   - an empty-host-to-opposite rule.

   Without these, a direct-host annotation must declare the preamble unevaluated, and earlier reviewers have not yet accepted that.
3. **Phụ Mẫu (R1-PM-Q1).** It needs:
   - a WS1 edition entry, or a committed second witness;
   - a binding that can cite it;
   - rights status beyond `UNKNOWN`;
   - a year-branch operator, if reviewers require the exceptions.

None of this is `SOURCE_VERIFIED`, human- or expert-verified, a c9 case, a Source Review gate or a release grant.
