# D-5 decision contract: vô chính diệu borrowing

**Contract identity:** `D5-VCD-BORROWING/v1`. **Status: scope D5-S1 `RECOMMENDED_PENDING_OWNER_ADOPTION`; scopes D5-S1b, D5-S2 and D5-S3 `WITHHELD`.** The machine-readable form is [d2-d4-d5-contracts.v1.json](d2-d4-d5-contracts.v1.json) (`contracts[2]`). Where the two differ, this text governs.

**Prepared by:** an AI governance agent (Lead B, Claude Opus 5.5, `claude-opus-5-5`) at baseline `e30e0987`. This contract adopts nothing. Adoption needs a signed owner commit ([OD_M1_FINAL_DECISIONS.md](OD_M1_FINAL_DECISIONS.md) §4).

## 1. Sources read

| Tag | Source | What it shows |
| --- | --- | --- |
| OPTIONS | [OWNER_DECISION_OPTIONS.md D-5](../knowledge/research/v3-domain-rulings-p1/OWNER_DECISION_OPTIONS.md#d-5-vô-chính-diệu-borrowing) | D5-A (none), D5-B (Tử Tức only, J2:602), D5-C (every palace). J2 states borrowing nowhere else; searched for 無星, 本宮無, 空宮, 借, 對宮. |
| J2 | [derived-juan2.txt](../knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt) (子女宮, lines 600–632); identity in [source-identity.json](../knowledge/research/juan2-palace/foundational-family-packet/source-identity.json) | Line 602: **如本宮無星曜專看對宮有何星宿主有幾子**. The text is a `secondary_transcription`: `originalEditionAuthenticated: false`, `expertVerified: false`. |
| T1 | [menh-vo-chinh-dieu/span.txt](../knowledge/passages/menh-vo-chinh-dieu/span.txt) (dai-cuong/31) | "Nếu cung an Mệnh không có Chính diệu, gọi là Mệnh vô Chính diệu". It defines VCD as having no **main** star. |
| METHODS | [INTERPRETATION_METHOD_COMPARISON.md](../knowledge/research/knowledge-wave-2/INTERPRETATION_METHOD_COMPARISON.md) §10, row "Mệnh vô chính diệu" | W1/Q 骨髓賦 gives 夭折孤貧; W1-I 29L c10 (譚星) gives 財官二宮有吉星拱照富貴; T1 p.53 needs Tuần/Triệt plus Không, or bright chính diệu hội chiếu; V1 p.18 borrows xung chiếu as chủ. Verdict: DIFFER, and W1/Q is split internally. |
| M6 | [M6_PRIVATE_EVIDENCE_HANDOFF.md](../engineering/M6_PRIVATE_EVIDENCE_HANDOFF.md) "VCD readiness" | Opposite-palace geometry is a `PROJECT_CONVENTION`; every empty palace keeps `UNRESOLVED_D5`; `P2:tu_tuc:section:borrow` is `NOT_EVALUABLE` |

## 2. Reading of J2:602

- **Trigger.** 本宮無星曜 says "the palace has no stars". That is not the same as T1's "không có Chính diệu" (≈ 無正曜, "no main star"). The source does not establish whether a palace with only auxiliary stars triggers it.
- **Operation.** 專看對宮有何星宿 means "look only at which stars the opposite palace has".
- **Consequence.** 主有幾子 means "[this] indicates how many children". The borrowing serves the child-count judgement only.
- **Not borrowing.** The rest of line 602 (若善星貴星守子女宮 … 若惡星又同刑殺守子女宮) is about stars that 守 (occupy) the Tử Tức palace itself. Line 601 次看對宮有沖刑否 is a separate check of the opposite palace for clashes. Lines 628 and 630 are star-specific 對宮 checks (羊陀, 鈴星) that apply when the palace is occupied. None of these is VCD borrowing.

## 3. Decision

**Select D5-B narrowed (D5-B/v1-narrow).**

| Rejected | Reason |
| --- | --- |
| D5-A everywhere | It ignores the one source-stated operation. D5-A remains the behaviour outside D5-S1. |
| D5-B as written | Too broad. It treats J2:602 as section-wide VCD borrowing, but the trigger is 無星曜 (not 無正曜) and the consequence is only 主有幾子. |
| D5-C | J2 does not support it, and for Mệnh the witnesses give three different rescue routes (METHODS §10). |

### D5-S1 Tử Tức, the child-count clause (`RECOMMENDED_PENDING_OWNER_ADOPTION`)

| Element | Contract |
| --- | --- |
| Source | J2 line 602 (secondary transcription; limits as in §1) |
| Trigger | 無星曜 is read in three ways, and every reading must agree: <ul><li>**R-MAIN:** no chính tinh in the palace.</li><li>**R-SECTION:** no star that the Tử Tức section itself names, as a star or as a modifier (lines 601–631). Candidate roster: the 14 main stars, 左輔 右弼 文昌 文曲 祿存 擎羊 陀羅 火星 鈴星 地空 地劫 天魁 天鉞, plus whatever stars 刑, 耗 and 忌 denote. The inclusion rule is "named in lines 601–631"; the roster needs review.</li><li>**R-LITERAL:** no star of any class the engine profile places (the literal "no stars").</li></ul> The result is `MATCH` only when R-LITERAL finds the palace empty, which implies the other two. It is `NO_MATCH` when a chính tinh is present, since every reading then finds the palace occupied. Every other case is `UNRESOLVED` (`D5_TRIGGER_READING_DISAGREES`). R-LITERAL depends on the engine profile's star roster, and that dependence is disclosed. Because a full roster rarely leaves a palace empty, `MATCH` will be rare. That is intended. |
| Operation | Record that the source directs attention to the stars of the opposite palace (branch index + 6 mod 12). The borrowed set is every star the engine places there (有何星宿 names no roster). Each borrowed star is cited with J2:602 as `BORROWING_CONTEXT`. |
| Borrowed scope | Only the 主有幾子 judgement. Line 602 states no count itself. The counts in lines 605–631 are written for stars that 守 (occupy) the palace, so **applying them to borrowed stars is not authorised by this contract**. That would be scope D5-S1b, which is `WITHHELD` and needs its own owner decision and evidence. Also excluded: <ul><li>the 善星/惡星 守子女宮 clauses of line 602;</li><li>line 603 (三方四正, 南北斗);</li><li>other palaces;</li><li>the Tử Tức palace's general meaning.</li></ul> So D5-S1 yields an evidence record, not a reading. |
| Geometry | Opposite-palace geometry is `PROJECT_CONVENTION` navigation. **A geometry match never by itself grants borrowing or meaning.** |
| Restrictions | <ul><li>Borrowed stars keep their own palace identity and are not relocated.</li><li>Their brightness is not re-evaluated at the empty palace's branch. The sources are silent, so a claim that depends on it is `UNRESOLVED`.</li><li>Tuần/Triệt or Không in the empty palace have no adopted effect.</li><li>Lines 601, 628 and 630 are not generalised.</li><li>The borrowed set feeds only units whose own source text is this clause.</li><li>Any output is an attributed source statement, never a certain fertility prediction (AGENTS.md interpretation policy). It is also never hidden or softened (OD-INTERP-02).</li><li>鬥君 (line 632) is a timing marker, not a natal star.</li></ul> |
| Required evidence before wiring | <ol><li>A reviewed R-SECTION roster, with locators.</li><li>A school binding for the borrowing unit ([INTERPRETATION_DOMAIN_CONTRACT.md](../tuvi/INTERPRETATION_DOMAIN_CONTRACT.md) §8.2 rule 5).</li><li>Either a collation of line 602 against a second witness of 紫微斗數全書 卷二 子女宮, or an owner statement that accepts the secondary transcription for this scope.</li><li>Positive, negative and `UNRESOLVED` engine-cast fixtures for the trigger.</li></ol> |

### D5-S2 Mệnh (`WITHHELD`)

The sources differ (METHODS §10) and none establishes a borrowing operation. T1 defines VCD Mệnh and gives rescue conditions. Its "bright chính diệu hội chiếu" condition partly overlaps V1's borrowing of xung chiếu, but it is a rescue condition, not a borrowing rule. W1/Q is split internally. **D5-S2 does not affect structural formation detection.** FD-02 (combo_32) Mệnh Vô Chính Diệu and combo_63 stay governed by D-2, as structural evidence only.

### D5-S3 Every other palace (`WITHHELD`)

J2 is silent. Silence is neither a prohibition nor a permission. Reference Chart 001: Tài Bạch (Tị) and Huynh Đệ (Thân) stay `UNRESOLVED_D5`.

## 4. Counterexamples

| Id | Case | Expected |
| --- | --- | --- |
| D5-CX1 | Tử Tức has no chính tinh but holds Văn Xương | R-MAIN finds it empty, R-SECTION finds it occupied: `UNRESOLVED`, no borrowing |
| D5-CX2 | Tử Tức holds no star at all in the engine profile | Trigger `MATCH`; the opposite palace's stars are cited as `BORROWING_CONTEXT`; no count is produced (D5-S1b withheld) |
| D5-CX2b | Tử Tức holds only 天刑 or 紅鸞 | R-LITERAL finds it occupied: `UNRESOLVED`, no borrowing |
| D5-CX3 | Tài Bạch VCD (Reference Chart 001) | `UNRESOLVED_D5`; empty `borrowedUnitIds` |
| D5-CX4 | Mệnh VCD with Tuần | `WITHHELD`; no T1 p.53 rescue reading |
| D5-CX5 | Empty Tử Tức whose opposite palace holds a malefic | The malefic is cited as context only. The 惡星…守子女宮 clause is not applied, because the star does not occupy the palace, and no line 605–631 count is applied. |

## 5. Holds for engineering

- Every empty palace keeps `UNRESOLVED_D5` and empty `borrowedUnitIds`/`borrowedMainStarIds` until two things exist: the signed adoption, **and** the D5-S1 required evidence.
- After adoption, borrowing is wired only for D5-S1. D5-S2 and D5-S3 stay withheld.
- Opposite-palace geometry stays navigation metadata.

## 6. Owner action

A signed owner commit that states: "Adopt `D5-VCD-BORROWING/v1` scope D5-S1, and confirm D5-S1b, D5-S2 and D5-S3 `WITHHELD`" (or with named edits).
