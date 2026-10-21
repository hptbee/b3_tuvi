# Adjudication board, round 1: Member A (primary-source analyst)

> **AI assessment, not a decision.** Model `claude-opus-5-5`, board member A. Nothing here is a human or expert approval, an owner decision, a Source Review score or a release. All 14 claims stay `releasePermission: withheld`. No runtime, scenario, profile or claim file is changed by this document. Where this document says PROVISIONAL_B3_EDITORIAL it means "an internal, reversible B3 editorial reading that this AI member would adopt"; the Lead owns the board result.
>
> **Independence.** I did not read other board members' files or the Lead's view. I read the prior AI adjudication only to learn the reading IDs and to reuse the committed cohort machinery; every verdict below rests on my own reading of the committed source text.
>
> **Quotation rule.** No T1/V1/H1 text is quoted. Han quotations are runs of at most 4 characters (the title 紫微斗數全書 excepted). Longer passages are described.

## 0. Evidence base

All Juan2 citations are to one derived text. Every claim-level span and context file I cite is a byte-identical slice of it (I checked the line content by reading both).

| Ref | File | sha256 (committed LF content) |
| --- | --- | --- |
| W2 | `docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt` (same bytes in all five juan2 packets) | `b824c61e1bdec55ecdc7123ff1e79bce9648f07d67d054c43a59ce731572d4a7` |
| W2 identity | `.../foundational-family-packet/source-identity.json`: iztro commit `2f00e2ab`, `authenticated: false`, `textCollatedAgainstOriginal: false`, `sourceType: secondary_transcription` | n/a |
| #2 span | `docs/knowledge/research/juan2-palace/tai-tuvi-span.txt` (= W2:634-635) | `e1775da2696c9c9069a6f6229b7bb606bfebad004c9e41dc38bab1eb6928599c` |
| #2 section | `docs/knowledge/research/juan2-palace/I02-full-section.txt` (= W2:633-662) | `d01cdb3c1b04aefd5a835d6829c416cab5ccdb46a257d55c4466dfb4288430f5` |
| #7 span / context | `.../quan-co-cu-mao-source-span.txt` (= W2:748-749) / `.../quan-co-cu-mao-context.txt` | `ae7aec7a8cb175d88b956f6562e7ccc138b45c65268c7bd0f7a7aba5a0966443` / `bc5cb3737a70e083f983b4498af51281a266ae35ba2df71aa75fa46e7ad42ba4` |
| #9 span / context | `.../foundational-single-star-packet/no-boc-thien-luong-span.txt` (= W2:724) / `...-context.txt` | `525f6d99ce9ea7241944b550fe9587f318eaad1e32c4d24bca43bc6380549989` / `5c5f7a54b37ec1695bd08f0b6c8691760955c3c3c1bdc33cae4569838986acf2` |
| #12 span / context | `.../foundational-family-packet/huynh-de-tu-vi-span.txt` (= W2:554) / `...-context.txt` | `fe1d0cd0683232fa5ab9bf3cfd9e81608314f94f9195e673bce0622ee8183e5a` / `942fc38de490d0204a85ed272da3f982db415162f69da9ae74623930ecfe2c97` |
| #13 span | `.../foundational-family-packet/phu-the-thien-luong-span.txt` (= W2:589) | `c241087fa39c77a40db731dec371f0e141a00c79c80652ce877fd560baa41aed` |
| #14 span / context | `.../foundational-family-packet/phu-the-thien-tuong-span.txt` (= W2:588) / `...-context.txt` | `37ecb598f32da2f117340fa258b14e6c262a6004079f7b42e38b80e52e0fca73` / `d889dcd19caabb150b5b371fbf20b3bc33d1aed2b7a9e36db4bf03e7b0060104` |
| #1 span | `docs/knowledge/passages/tu-phu-dong-cung/span.txt` (Tân Biên, phú giải 57, edition `tan-bien-retypeset-277-cover-1956`; T1, not quoted) | `107476e3995c1079965e52f718cd90696e226a9dcab0ca27b43d1c0f4b6b559b` |
| Claims | `docs/knowledge/interpretation-claims.json` (claim #n = n-th entry) | `3b3f4587a8850c44b57953a783f404663bdd429aaa5fc75e518241e614ec4b7d` |
| Profiles | `backend/src/data/brightness-profiles/{w2-iztro-juan2,rt-engine-convention,wqc-qing-ws2}.v1.json` | `854d53a4…1ef7` / `b6d90e05…b63d` / `560e7e3d…2bdb` (full hashes in JSON) |
| Brightness doc | `docs/engineering/BRIGHTNESS_ADJUDICATION.md` | `25ccb1c1644a8abe638361ce2bd402641fbd9ce11e622acfc96605a9615af687` |
| Contract | `docs/engineering/CLAIM_SEMANTICS_CONTRACT.md` (G-1..G-4 at lines 82-85) | `80bb4a4455380b9f51f1aaf3b46b1379f9693ba7d04e8ab150ec2796102f8e69` |
| Cohort | `docs/engineering/semantic-engine/diagnostics-report.json`, cohort `solar-1984-1995-monthly15-hours0-6-12-18-sex-v1`, 1152 charts | `23b5b7059e93f1733fe1dae8b72e4ed856bf00f319c6b60a53cbb452f0bfbeac` |

**Cohort verification.** I re-ran `node backend/scripts/semanticDiagnosticsReport.mjs --check` on this branch: exit 0, 61 readings, 51 MATCH, 4 BOUNDED_UNRESOLVED, 6 NOT_REPRESENTABLE, 0 MISMATCH. I also ran five extra in-memory readings with the same machinery (`runClaimDiagnostics` over `fixedCoverageInputs()`, nothing written): `12B-hostOpp` = 22, `13B-hostOpp` = 34, `14B-hostOpp` = 36, `14B-host+V` = 56, `14B-hostOpp+V` = 30. "hostOpp" means the six-star tail counted in the host palace **or** its opposite palace (`opposite` operator). `14B-host+V` uses no brightness leaf. The same run reproduced every committed count for #12 to #14. All counts are "eligible for internal evaluation" on the engineering cohort, not prevalence.

**Provenance cautions for W2.** W2 is an unauthenticated modern transcription. Within the palace layer it shows at least three transcription defects: a modern-register sentence appended to the Liêm Trinh sibling entry (W2:559); the character 朵 where the context needs a quantifier in the #13 tail (W2:589); a garbled duplicate co-host clause in the Cự Môn servant entry (W2:722). None of them changes a condition operand used below, but they cap every confidence that depends on exact wording at MEDIUM.

## 1. Structural reading of the Juan2 palace entries (shared basis for Q1, Q2, Q4, Q6)

Direct textual observations (W2):

1. **Entries are comma-separated case lists.** A star's entry opens with an unmarked statement, then lists cases: brightness cases (入廟 / 陷宮), co-host cases ("X同 …"), and additive cases ("加 …"). Brightness cases are plainly alternatives to the opening (e.g. W2:651 Phá Quân wealth: rich at one set of seats, 陷宮 at others).
2. **Co-host clauses can flip the opening's valence.** W2:577 (Tử Vi, spouse): the opening is long harmony, the Phá Quân co-host clause is 刑克. Reading both as simultaneously true for a Tử+Phá chart would make the entry contradict itself, so the co-host clause is naturally the governing case for that chart (inference, but forced by non-contradiction).
3. **A 加 tail placed before the co-host clauses modifies the opening.** W2:582 (Thiên Đồng, spouse) gives 加四殺 after the opening, then a Cự Môn co-host clause with its own 加四殺 and 亦克 ("also harm"); W2:585 (Thái Âm) likewise. So tail position matters.
4. **Zone vocabulary is explicit.** In the same Juan2 text: 夾 for flanking (W2:477); 三方四正 for the wide zone (W2:499, 603); 守照 when "guarding or shining in" is meant (W2:664); 本宮 / 對宮 / 沖 to separate host and opposite palace (W2:601, 602, 628, 630). The children-palace preface (W2:601) is the clearest: look first at the stars of 本宮, and if malefics are 加 there, harm; *then* look at 對宮 for 沖刑 as a separate step.
5. **The 空 of 空劫 is the 地劫 partner.** W2:92 lists the pair as 天空地劫. The star prose heads the entry 地空 (W2:505), uses 天空 inside the same entry (W2:506 end, W2:511), and has a joint heading 地劫地空 (W2:512). W2:536 lists 天空 beside 截路空亡 and 旬空 as separate items. W2:642 pairs 劫 with 天空 again.

Inferences I draw from these (labelled as inference): (a) a later clause with a strictly more specific condition governs the opening when, and only when, its outcome conflicts with the opening in the same domain; (b) a bare 加 in a palace entry is a host-palace condition, with the opposite palace a separate, secondary consideration and the wide zone never implied; (c) within W2, 地空 and 天空 name one star, the partner of 地劫.

Reciprocal entries (the co-host star's own entry in the same palace) are used below as the tie-breaker when two clauses each match part of a chart.

## Q1. X-01 / R-CO: co-host and opposite-clause precedence

Claims: #2 `interp-quanshu-tai-bach-tu-vi-four-adverse-host`, #9 `interp-quanshu-no-boc-thien-luong-host`, #12 `interp-quanshu-huynh-de-tu-vi-host`, #13 `interp-quanshu-phu-the-thien-luong-host`, #14 `interp-quanshu-phu-the-thien-tuong-host`.

**Readings considered.** R0 "attribution only": the opening is a textual attribution and nothing suppresses it. R1 "specific over general on conflict": a strictly more specific clause whose condition is met at host and whose outcome conflicts with the opening suppresses the claim on that chart. R2 "opening is the solo default": every co-host clause replaces the opening (9D-style). R3 "note": keep the opening and add a second sentence for the conflicting case.

I do **not** impose one global rule. R1 is the test I apply, and it gives different results per claim because the entries differ.

| Claim | Opposite-direction clause in the entry (described) | R1 outcome | Reciprocal entry check | Verdict |
| --- | --- | --- | --- | --- |
| #2 | The claim *is* the adverse clause (不旺 with the six malefics), placed right after the opening and before the co-host clauses (W2:634). Favourable co-host clauses (Thiên Tướng accumulation, Thiên Phủ lifelong sufficiency, Thất Sát with auspicious stars sudden gain) do not address malefics. | No suppression: the co-host clauses and the 不旺 clause each match part of a co-host+malefic chart and neither is strictly more specific. | Tie broken by the reciprocal entries: Thiên Phủ (W2:643) and Thiên Tướng (W2:648) both give adverse outcomes with the same six stars, and Phá Quân (W2:652) ends with extreme poverty when Không/Kiếp are added. Tham Lang (W2:645) is favourable with Tử Vi and names only Hỏa Tinh; Thất Sát has no wealth entry. | **KEEP_CURRENT** (every co-host; reject I2-D, I2-E) |
| #9 | Thiên Cơ co-host: 不一心 (servants not of one heart), opposite to the opening's many servants who help the master. Thiên Đồng co-host: household-guarding servants, same direction. | Suppress on Thiên Cơ co-host charts only. | Thiên Cơ's own servant entry (W2:714) gives only late acquisition for the Lương pair, so neither entry supports the opening image for Cơ+Lương. Thiên Đồng's entry (W2:717) says the Lương pair helps the master, so it supports the opening. | **PROVISIONAL_B3_EDITORIAL: 9B** (reject 9D) |
| #12 | No co-host clause conflicts (the co-host clauses give sibling counts and a different-mother remark). The only opposite clause is the tail: six malefics → 克害, and if siblings exist, 欠和. | Suppress when the tail is met at host (see Q2 and Q6). | Every Tử Vi co-host's own sibling entry ends adversely with the same six stars: Thiên Phủ (W2:560), Tham Lang (W2:562), Thiên Tướng (W2:564), Phá Quân (W2:567). | **PROVISIONAL_B3_EDITORIAL: tail exclusion, host (12B-host)** |
| #13 | Co-host clauses agree with the opening (Đồng: harmony; Cơ: fair and virtuous). The tail is discord (不和順). | Weak conflict: the opening describes the spouse, the tail describes harmony. The two are not logically incompatible, but in this genre a 宜 clause names the suitable match, so it is favourable in the same domain the tail makes adverse. | Thiên Cơ (W2:578) supports the older-spouse element for the pair; Thiên Đồng (W2:582) calls the pair excellent, and both carry their own malefic tails. | **PROVISIONAL_B3_EDITORIAL: tail exclusion, host (13B-host)**, LOW confidence |
| #14 | Vũ Khúc co-host: 少和 (little harmony), opposite. Liêm Trinh co-host: 入廟 → 免刑 (see Q8). Tử Vi co-host: long harmony, same direction. Tail: 刑克. | Suppress on the Vũ Khúc co-host and on the host tail; keep Tử Vi; Liêm depends on Q8. | Vũ Khúc's own spouse entry (W2:581) opens with 背克 (adverse) and has no Thiên Tướng clause; Liêm Trinh's (W2:583) is adverse and has no Thiên Tướng clause. | **PROVISIONAL_B3_EDITORIAL: tail + Vũ Khúc exclusion (14B-host+V = 14P-T on W2)** |

**Direct evidence vs inference.** Direct: the clause texts, their order, and the reciprocal entries above. Inference: that the 1,2-clause conflict should be resolved by suppression (R1). The source never states a precedence rule.

**For R1.** It follows the entries' own case-list structure (§1.1-1.3). It is fail-closed: it only withholds a favourable excerpt and never adds new text. It keeps each claim's `direct_host_only` profile because every suppressor is evaluated at host.
**Against R1.** It is still an editorial reading of an unstated precedence. For #13 it removes a trait description because of a harmony clause.
**R0** keeps a favourable relative or servant image on charts where the same sentence states the opposite. That is accurate as attribution but misleading as chart output.
**R2** contradicts the sibling entry, whose co-host clauses only add counts, and the Thiên Đồng reciprocal evidence for #9.
**R3** would surface harm-to-relative language on #12 and #14 (hard policy) and a discord prediction on #13.

**Cohort (1152).** #2: I2-A 22 / I2-B 28 (current co-host scope kept); I2-D 11, I2-E 5 rejected. #9: 92 → 74 (9B); 9D 70 rejected; 9C 92 with a note on 18, rejected. #12: 88 → 45. #13: 96 → 56. #14: 114 → 56 (`14B-host+V`, recomputed without a brightness leaf; equals 14P-T under synthetic W2 approval).

**Confidence.** #2 MEDIUM (reciprocal entries are direct). #9 MEDIUM (clean clause boundaries and two concordant reciprocal entries). #12 MEDIUM. #14 MEDIUM for the tail and Vũ Khúc. #13 LOW (the conflict is genre-based, not logical).

**Reversal.** A reader or edition showing that Juan2 co-host clauses are additive glosses that never displace the opening would restore R0 for #9 and #14V. A ruling that this text's tails scope only the immediately preceding clause would restore R0 for #12 to #14. A ruling that a spouse-trait clause and a discord clause are independent dimensions would restore 13A.

**Anticipated dissent.** (i) "Attribution only": the wording already discloses that the branches are not evaluated, so suppression is over-engineering. (ii) For #2, "specific over general" applied symmetrically would drop the 不旺 note on co-host charts (I2-D). I answer that with the reciprocal entries. (iii) For #13, an exclusion is not textually forced.

## Q2. X-02 / R-ZONE: scope of the 加 tail

Claims: #2, #7, #12, #13, #14 (and #1's "vô Sát" zone, in Q7).

**Readings.** Z-host: host palace only. Z-hostOpp: host or opposite palace. Z-tptc: tam phương tứ chính. Z-flank: tptc plus both flanking palaces. Plus a star-set variant, hostTK (adds Thiên Không).

**Direct evidence.** §1.4: the Juan2 palace layer names wider zones explicitly whenever it means them (對宮, 沖, 守照, 三方四正, 夾). None of the five tails carries such a marker, and each uses bare 加. The children-palace preface (W2:601) treats 加 malefics as a 本宮 matter and reaches 對宮 only as a separate later step with 沖刑.
**Inference.** Bare 加 = host. The opposite palace is a recognised secondary check, but it is not part of the 加 clause. The wide zone (tptc) and flanks have no support in these entries.

**For Z-host.** Direct vocabulary contrast. Identical to every claim's existing `direct_host_only` scope, so one zone serves both the claim condition and its suppressor. It is the narrowest reading the text licenses.
**Against Z-host.** Vietnamese practice often weighs xung chiếu and tam hợp. W2:601 shows the authors did consider the opposite palace in at least one palace reading.
**Z-hostOpp** is the strongest alternative. I computed it because no committed reading covered it.
**Z-tptc and Z-flank** lack a textual hook in these entries.
**hostTK** depends on Q3, which rejects it.

| Claim | host | host+opp (computed here) | tptc | hostTK | Verdict |
| --- | --- | --- | --- | --- | --- |
| #2 | 28 (I2-B) | not computed | 72 (I2-Z6) | n/a (Q3) | KEEP_CURRENT host |
| #7 | 14 (B6) if the tail applies at all | not computed | 1 (Bz) | n/a | host if Q4 ever resolves to exclusion; Bz rejected |
| #12 | 45 | 22 | 15 | 38 | PROVISIONAL host |
| #13 | 56 | 34 | 11 | 50 | PROVISIONAL host |
| #14 (tail only / with V) | 62 / 56 | 36 / 30 | 21 | 60 | PROVISIONAL host |

**Verdict.** PROVISIONAL_B3_EDITORIAL, Z-host, per claim as tabled. Flanks and tptc are rejected, and so is Thiên Không (Q3).
**Confidence.** MEDIUM against tptc and flanks (explicit contrary vocabulary). LOW-MEDIUM for host versus host+opposite, because W2:601 is a single explicit precedent in another palace's preface.
**Reversal.** A Juan2-family statement that palace 加 includes 對宮 or 三方 would move to Z-hostOpp or Z-tptc. So would a qualified reader citing such a convention for these palace lists.
**Dissent.** A reader schooled in Vietnamese tam-phương analysis may insist on hostOpp or tptc. My answer is that the text marks those zones when it means them.

## Q3. Claim #2: Không/Kiếp identity and co-host applicability

Claim #2. Locator `juan2/財帛宮/紫微`, W2:634.

**Readings.** A: four stars only (current). B: 空劫 = Địa Không + Địa Kiếp. C: 空 = Thiên Không (year-based) + Địa Kiếp. C2: either.

**Direct evidence (W2, the claim's own edition).** §1.5. Inside W2, 地空 and 天空 name one star, the partner of 地劫 (W2:92, 505-512, 642), and 天空 is kept apart from 截路空亡 and 旬空 (W2:536). The 空劫 in the tail is the same pair, appended to 羊陀火鈴 in the regular six-run that recurs across the palace layer (e.g. W2:554, 588, 589, 648, 749).
**Counter-evidence.** The terminology collation (`docs/knowledge/research/knowledge-wave-2/OPERAND_TERMINOLOGY_COLLATION.md` lines 94-127, sha256 `efaeb651…98c3`) records a Vietnamese commentary (V1, not quoted) asserting that the 全書 roster lacks Địa Không. It also notes that no 全書-family witness gives a placement rule for 天空, 地劫 or 地空. The runtime's Thiên Không (Thái Tuế + 1) is defined only by T1.
**Inference.** The year-based Thiên Không of T1 is a different object from the hour-paired partner of 地劫 that W2 describes. The engine's `dia_khong` is the closest operand to W2's 地空/天空, but identity of placement is not proven by a 全書 rule.

**For B.** It follows the edition's own internal identification. It keeps the six-run pairing, and it matches the operand the engine already uses for "Không" in every other six-run scenario.
**Against B.** There is no committed 全書 placement rule, and V1 disputes it. **C** rests only on the name 天空, read through T1's later definition.

**Co-host applicability.** KEEP every co-host (Q1 #2).

**Cohort.** I2-A 22 → I2-B 28 (+6). I2-C 34. I2-C2 = I2-C = 34, so on this cohort every chart B gains is also gained by C, and the extra 6 under C come from Thiên Không alone. I2-D 11 and I2-E 5 are rejected.

**Safety.** The claim's wording enumerates four stars and its limitation says `khong_kiep_aliases_not_implemented`. Adopting B requires a wording update to name Địa Không/Địa Kiếp. Finance note only; the Phá Quân reciprocal extreme-poverty clause must never surface.

**Verdict.** PROVISIONAL_B3_EDITORIAL: **I2-B** (six stars with 空劫 = Địa Không + Địa Kiếp, every co-host, host). Confidence MEDIUM.
**Reversal.** A 全書-family placement rule tying 天空 to the year branch, or a qualified reader ruling that W2's 地空 heading is an iztro modernisation, would move to ABSTAIN or C.
**Dissent.** Someone following V1 will say the 全書 has no Địa Không.

## Q4. Claim #7: adverse-tail applicability (Mão branch)

Claim #7, `juan2/官祿宮/巨門`, W2:748-749. The claim records the Mão branch note 吉美. The entry then runs a 陷宮 clause with regret, a tail 加 six malefics 更不美, and loss of office.

**Readings.** I7-A: the tail belongs to the 陷宮 clause (or is separate), so the claim is unchanged. I7-B6/B4: the tail excludes the Mão note when the malefics are at host. I7-Bz: the same at tptc. I7-G: import the natal note.

**Direct evidence for A.** 更 most naturally compares with a preceding negative, and the tail directly follows the 陷宮 clause. W2 itself grades Cự Môn at Mão/Dậu as 入廟 (W2:295) and has no 陷 cell for Cự Môn at all (W2:294-299), so the 陷宮 antecedent is unreachable at Mão. The reciprocal Thiên Cơ career entry (W2:739) has no Cự Môn clause, and its own remark on 羊陀火鈴 is not adverse.
**Direct evidence for B.** In the sibling section, a 更 tail halves counts given in the favourable branches (W2:556), which shows 更-tails can reach the whole entry. Separately, the natal Cự Môn section (W2:292; `quan-co-cu-mao-context.txt` line 49) says that at Mão, even though 入廟, Kình in the same palace breaks the formation for Giáp-born. That is a source statement that malefics damage exactly this seat, although it is Mệnh-scoped and stem-specific.
**Inference.** The two lines of evidence pull in opposite directions, and neither is decisive.

**Cohort.** I7-A 18; B6 14; B4 14; Bz 1; I7-G not representable (stem operand). The effect is 4 charts with a career-domain favourable note, low harm.

**Verdict.** **ABSTAIN_INSUFFICIENT_EVIDENCE.** My lean is toward A, which differs from the prior AI recommendation of B6. Status quo I7-A stays meanwhile, with its existing "malefic conditions not evaluated" disclosure. If the board needs a value, the fail-closed choice is B6 (host), not Bz. Confidence LOW.
**Reversal.** A reader ruling on the scope of 更 in this list genre settles it. So would a second Juan2-family witness with different clause order.
**Dissent.** A domain reader may say malefics always damage a career note, citing the natal Giáp-Kình line.

## Q5. Claim #9: Thiên Cơ co-host precedence

Claim #9, `juan2/奴仆宮/天梁`, W2:724 (span). The span has three clauses and **no** malefic tail.

**Evidence and analysis.** See Q1 #9. Direct: the Cơ clause is opposite (不一心). The Thiên Cơ reciprocal (W2:714) gives only late acquisition for the pair, and the Thiên Đồng reciprocal (W2:717) supports the opening for the Đồng pair.
**Readings.** 9A both apply, 92. **9B Cơ overrides, 74.** 9C note on 18 (adds a disloyalty image, which needs its own harm review). 9D every co-host overrides, 70 (contradicted by W2:717).
**Safety.** The image is of the historical servant role (limitation `historical_servant_role_not_general_friend_or_colleague`); suppression adds no text.
**Verdict.** PROVISIONAL_B3_EDITORIAL: **9B**. Confidence MEDIUM.
**Reversal.** A ruling that Juan2 co-host clauses are additive glosses (R0) restores 9A.
**Dissent.** "The claim is only an annotation of the opening; withholding it on 18 charts hides a source sentence."

## Q6. Claims #12 to #14: adverse tails, contextual wording, gender

**Tail treatment.** Exclusion (B) versus contextual note (C) versus ignore (A):
- **#12** (tail 克害 / 欠和) and **#14** (tail 刑克): **exclusion, host.** A note would put harm-to-relative language on the chart, which the hard policy forbids. Ignoring would show a reliance or spouse image beside a met clause of the same sentence predicting harm. Cohort: #12 88 → 45 (notes would have been 43); #14 114 → 62 for the tail, 56 with Vũ Khúc (notes would have been 52).
- **#13** (tail 不和順, with the 朵 anomaly): **exclusion, host**, LOW confidence (Q1). The 朵/多 uncertainty does not touch the condition, which is the six-star presence; the direction is clear either way. Cohort 96 → 56; a note would have been 40.

**Contextual wording.** No new sentences. The existing disclosures in #12 to #14 say the adverse branches are "kept but not evaluated". Once host exclusion is adopted that becomes partly inaccurate, so it should be reworded to say the six stars are evaluated in the host palace only and wider zones are not. That edit is for the owner and is not made here. #14's kin-marriage phrase stays a separate policy item (X-07) and is untouched.

**Gender applicability.** The #13 and #14 entries speak from a husband's side (#13 names the wife; #14 names both roles). Contract G-2 (CLAIM_SEMANTICS_CONTRACT.md:83) and the hard policy make chart sex a non-operand. Male-only gates (13G-male 48, 13G-male+B-host 30, 14G-male 57, 14G-male+B-host 32, 14P-T+male 29; all NOT_REPRESENTABLE, counts copied from the adjudication oracle) are therefore **REJECT_PROPOSAL**. A neutral reframing (G-neutral) is rejected under G-1, because it would present reconstructed text as source. **KEEP_CURRENT** = G-3(A): attribute to both sexes, with the existing disclosures (`historical_gender_and_relative_age_preserved`, `no_factual_spouse_traits_or_marriage_event_claim`).

**Verdict.** PROVISIONAL_B3_EDITORIAL: 12B-host, 13B-host, 14B-host+V (with Q8-T). Contextual wording: disclosure revision only. Gender: KEEP_CURRENT (G-3 A) and REJECT_PROPOSAL for any sex gate.
**Confidence.** MEDIUM (#12, #14), LOW (#13), HIGH (gender: policy-determined).
**Reversal.** The same reversal conditions as Q1 and Q2. On gender, only an owner-admitted sex operator under the contract's admission path could reopen it, and this member would still not recommend it.

## Q7. Claim #1: no-Sát condition and certainty wording

Claim #1, Tân Biên phú giải 57 (T1; described, not quoted). Line 1 is a verse naming the Tử Phủ same-palace formation with a no-Sát condition and a lifelong blessing for Giáp-born. Line 2 is commentary that places Mệnh at Dần/Thân, refers back to "this formation", gives the Giáp blessing with a certainty adverb plus wealth and rank, and adds a milder favourable remark for other stems.

**Sub-questions and readings.**
1. *Does the verse's no-Sát govern?* The commentary's anaphoric "this formation" points at the verse, whose formation includes no-Sát. That is direct (the anaphor is in the text). Inference: the commentary inherits the verse's condition. **PROVISIONAL_B3_EDITORIAL: B (verse governs)**, MEDIUM.
2. *Star set (four vs six) and zone (host vs tptc).* The span defines neither, and the cohort cannot discriminate: every B and C variant leaves fires at 2 → 2. The register reports outside-scan counts of 105 / 85 / 75 / 35; I copied these and did not recompute them. **ABSTAIN_INSUFFICIENT_EVIDENCE.**
3. *Do flanking Kình/Đà count as Sát?* Inference from the standard placement rule: Giáp Lộc Tồn sits at Dần, so Kình/Đà always flank Dần. Counting flanks would void the verse's own named beneficiary at Dần (the register copies "flanked in 72/72 outside-scan charts"). Flanking is a separately named formation in the corpus (giáp; 夾 in W2:477). **REJECT_PROPOSAL** for I1-D4/D6 (2 → 0), MEDIUM. I1-X (Sát = Thất Sát) is rejected as self-defeating, because Thất Sát is always in the tam hợp of Tử Phủ at Dần/Thân (2 → 0).
4. *Certainty wording.* The approved sentence reproduces the commentary's certainty adverb, lifelong blessing and wealth promise nearly verbatim. That puts deterministic certainty in B3's voice, and it is T1 text whose rights state already blocks display. **PROVISIONAL_B3_EDITORIAL: send back** for an attributed paraphrase that drops the certainty adverb from B3's voice and states the verse's conditions (Giáp, Dần/Thân, no-Sát), MEDIUM. No release either way.

**Cohort.** Fires 2 under A, B4, B6, C4 and C6; 0 under D4, D6 and X. Adopting (1) and (3) changes 0 charts.
**Reversal.** A Tân Biên passage defining the vô Sát zone or star set resolves (2). A reader ruling that the phú commentary stands alone reverses (1).
**Dissent.** Review A versus review B already split on whether vô Sát belongs in the sentence (`docs/knowledge/interpretation-decisions/tu-phu-dong-cung.json`, field `disagreement`).

## Q8. Claim #14: referent of 入廟 in the Liêm Trinh clause

Clause (W2:588): Liêm Trinh co-host, 入廟, 免刑. Thiên Tướng and Liêm Trinh share a palace only at Tí/Ngọ.

**Readings.** L: 入廟 qualifies Liêm Trinh. T: it qualifies the shared palace, that is, the entry's host Thiên Tướng. U: undeterminable.

**Direct evidence.**
- W2:220: Liêm Trinh at Tí/Ngọ is graded 和平 "with Thiên Tướng".
- W2:314: Thiên Tướng at Tí/Ngọ is graded 入廟 "with Liêm Trinh".
- W2:219, the end of Liêm Trinh's natal entry: the star most delights in Thiên Tướng in the same palace, which can transform its malice.
- Thiên Tướng's natal entry (W2:312; `phu-the-thien-tuong-context.txt` line 27) says the same thing from the other side.
- Post-"X同" qualifiers elsewhere describe the shared seat. For example, the Mão branch qualifier in #7 (W2:748) is a location of the pair.

**Inference.** Under L, the exemption is unreachable on W2, and also on WQC (平和) and on RT (V), so the clause would be vacuous on every table in the repository. Under T it always holds, and it restates what both natal entries say: Thiên Tướng neutralises Liêm Trinh. **Against T:** grammatically, a 入廟 right after a star name most often has that star as subject (e.g. the entry openings at W2:559 and 585). A redundant condition is odd, though less odd than a vacuous one.

**Cohort.** 14T 114 / 14L 96 alone. With the tail and Vũ Khúc: T 56 (computed brightness-free as `14B-host+V`) versus L 41. On W2 neither reading needs a runtime brightness leaf, because T reduces to "do not exclude the Liêm co-host" and L reduces to "exclude it".

**Verdict.** PROVISIONAL_B3_EDITORIAL: **reading T**. Confidence LOW-MEDIUM: the internal consistency evidence is direct, but the grammar leans L and only a reader can settle it.
**Reversal.** Any Juan2-family or Qing witness grading Liêm Trinh 廟 at Tí/Ngọ, or a reader's ruling on the grammar, would flip it to L. L is also the fail-closed fallback, at 41.
**Dissent.** "Subject of 入廟 is the star just named; take L and accept vacuity, or ABSTAIN (U)."

## Q9. Brightness profile selection and unresolved cells

Claims touching source brightness: #4/#7 (the 陷宮 clause), #6 (Phá Quân 陷宮 in the reciprocal), #14 (入廟).

**Cells actually needed and their values.** Branch indices 1 = Tý … 12 = Hợi. Source lines are W2.

| Cell | W2 (raw) | WQC | RT | W2 line |
| --- | --- | --- | --- | --- |
| Cự Môn Mão/Dậu | 入廟 | 廟 | M | 295 |
| Thiên Cơ Mão/Dậu | 旺地 | 旺 | M | 149 |
| Tử Vi Sửu/Mùi | 入廟 | 廟 | Đ | 134 |
| Phá Quân Sửu/Mùi | 旺地 | 旺 | V | 372 |
| Thiên Tướng Tý/Ngọ | 入廟 | 廟 | V | 314 |
| Liêm Trinh Tý/Ngọ | 和平 | 平和 | V | 220 |

**Findings.**
- All needed cells are DOCUMENTED in W2, the claims' own registered edition. None is among W2's 9 UNRESOLVED cells: Tử Vi Tý/Mão/Dậu; Thiên Phủ Tý/Ngọ; Thiên Lương Tỵ/Hợi; Phá Quân Tỵ/Hợi.
- Every needed decision is made on **raw labels**, so the fold inference INF-W2-FOLD-01 is not required. Specifically: 入廟 versus 和平 at Tí/Ngọ; "not 陷" for Cự Môn at Mão/Dậu, where W2 has no 陷 cell at all; "not 陷" for Phá Quân at Sửu/Mùi.
- WQC agrees with W2 on every needed cell. It is useful as non-substituting corroboration, but its edition is unregistered (Q-BR-03).
- RT is engine convention (it equals T1 on 168/168 cells per BRIGHTNESS_ADJUDICATION.md:58) and belongs to another tradition. On RT, Thiên Tướng at Tí/Ngọ is V, not M, so reading T's premise would silently fail. RT is unfit for any W2-bound clause.

**Verdict.** PROVISIONAL_B3_EDITORIAL: the **W2 profile, cell-scoped, raw labels only (04-B in substance)**, for the six cells tabled. The 9 UNRESOLVED cells stay UNRESOLVED, with no substitution from WQC or RT. RT is never a source fact for these claims. WQC is a corroborating witness only. This member does not approve the profile file, does not write an approval, and does not change global brightness.
**Cohort.** #4/#7: the 陷宮 clause is reached on 0 cohort charts at Mão/Dậu on any profile. #6: 0. #14: 56 under T, 41 under L, identical to the brightness-free equivalents above.
**Confidence.** MEDIUM. The cells were AI-read from an unauthenticated transcription, but I checked each one against the W2 line myself.
**Reversal.** Authentication or collation of W2 that changes any tabled cell. Q-BR-01 resolving against single-edition reading.
**Dissent.** "A partial table should not be used at all until a human reads the 168 cells" (02-B / 04-D).

## Summary of verdicts

| Q | Verdict | Reading | Confidence |
| --- | --- | --- | --- |
| Q1 | per claim | #2 KEEP_CURRENT (every co-host); #9 PROVISIONAL 9B; #12 PROVISIONAL 12B-host; #13 PROVISIONAL 13B-host; #14 PROVISIONAL 14B-host+V | MEDIUM (#13 LOW) |
| Q2 | PROVISIONAL_B3_EDITORIAL | host palace (bare 加); reject tptc, flanks, Thiên Không | MEDIUM vs tptc / LOW-MEDIUM vs host+opp |
| Q3 | PROVISIONAL_B3_EDITORIAL | I2-B: 空劫 = Địa Không + Địa Kiếp; every co-host (28) | MEDIUM |
| Q4 | ABSTAIN_INSUFFICIENT_EVIDENCE | lean I7-A; fail-closed fallback B6 host (14) | LOW |
| Q5 | PROVISIONAL_B3_EDITORIAL | 9B (74) | MEDIUM |
| Q6 | PROVISIONAL_B3_EDITORIAL + KEEP_CURRENT (gender) + REJECT_PROPOSAL (sex gate) | exclusion host for all three tails; disclosure rewording; G-3(A) | MEDIUM / LOW (#13) / HIGH (gender) |
| Q7 | PROVISIONAL_B3_EDITORIAL (governs; flanks no; rewording) + ABSTAIN (star set/zone) | I1-B family, star set/zone open; 0-chart impact | MEDIUM |
| Q8 | PROVISIONAL_B3_EDITORIAL | reading T (56 combined) | LOW (upper end; JSON `LOW`) |
| Q9 | PROVISIONAL_B3_EDITORIAL | W2 cell-scoped raw labels; no substitution; RT unfit | MEDIUM |
