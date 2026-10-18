# Self-critique — Track C, Phase 1

An adversarial pass over this packet. Each item states the attack, the check made, and the outcome. "Fixed" means the packet was changed.

| # | Attack | Check | Outcome |
|---|---|---|---|
| 1 | The 喪門 count was "settled" by a word convention (宮 exclusive, so the verse 後二宮 gives −2 and 前二位 gives +2). | W1 itself writes 逆數命後六宮 for 天使, which is inclusive (疾厄 = −5), while 命後一宮 is exclusive. 宮 has no fixed convention. | **Fixed.** The tie-break was removed from TC-29, U-07 and TEMPORAL_PROFILES §4. The count is reported as open; only the forward direction is narrowed. |
| 2 | Readings A′ and B of 從命前一宮起 could be mistaken for source readings. | Both are labelled IH, "Nobody" in the reader column, and HW3-C-03 asks a human to choose. No pack uses them. | Kept, labelled. |
| 3 | The đại hạn criterion-3 raise is inflation in disguise. | It rests on arithmetic (stem and branch parity always match in the 60-cycle), not on agreement. But the year boundary still decides which pillar applies near new year. | Kept and flagged for the Lead (HW3-C-08, HW3-C-10). The same candidate was lowered on criterion 6, so its tally did not improve in NOT_MET count (5 → 5). |
| 4 | The W3-C strict rule is harsher than Batches 33/36 and makes cross-wave comparison misleading. | Batch 36 uses INCOMPLETE, not NOT_SATISFIED, for open operands. | Both columns are kept side by side; the strict rule is a proposal, not an amendment. Ranking does not change the eligibility result (0/16 either way). |
| 5 | Frame 79 "Ming = Qing" could be confirmation bias: the transcriber knew the WS2 text. | The read was made from the image, but the same model family had seen WS2 earlier in the session. | Labelled AI-only, not independent; HW3-C-02 asks for a human check. The single visible difference (太歲/大歲) and one uncertain glyph ([喪/喜]) were recorded rather than normalised. |
| 6 | Folio number on 79R was guessed. | K records 80R as 七 and 80L as 八, which conflicts with a guess of 六 for 79R. | **Fixed.** Margin marked "folio number uncertain". |
| 7 | Proposed examples may have been derived from engine behaviour. | No engine, runtime or test was run. Expected values come from the 訣 text plus palace arithmetic (Mệnh +1 / −1; triad anchors). | Clean. Examples remain proposals, not criterion-9 designs (F9). |
| 8 | TI-04 (傷使夾 only at 遷移) may be wrong arithmetic. | 天傷 = Mệnh+5 (奴僕), 天使 = Mệnh−5 (疾厄) = Mệnh+7, so they flank Mệnh+6 (遷移). Source example: Mệnh 未 → 天傷 子, 天使 寅, 歲限 丑 = 遷移. Runtime palace order agrees. | Holds; labelled IH-arithmetic, limited to the 傷使 pair. |
| 9 | combo_54 structural note (天相 always 天府+4) imports runtime knowledge. | It follows from the standard Thiên Phủ series order, which is Agent A's territory. | Marked "for A to confirm" in SR-C-05. |
| 10 | Wave 2 said 天德/月德 are "not attested in WS1/WS3/W2/DZ", which could read as "not attested in the 全書". | WS2 l.151–155 has the placement and is the basis of B3's existing decisions. | Noted in TC-43 so the wave-2 wording is not over-read; no wave-2 file changed. |
| 11 | T1 quotations could exceed fair use. | T1 and V1 content is paraphrased with page locators; no T1 sentence is quoted in this packet beyond single terms. | Clean. |
| 12 | Row counts could be padded (e.g. counting one rule twice for Ming and Qing). | Ming and Qing rows are separate only where wording differs or where the witness status differs (AI vs transcription). Joint rows are used where the wording is the same. Absence rows (UN) and software rows are counted separately in the totals. | Counts reported by attestation so readers can discount SW/UN rows. |
| 13 | Brightness and Tứ Hóa candidates were rescored by Track C without B's input. | Their scores were kept unchanged except 庚 criterion 1 (Ming-only decisive reading, a rule-level change). | All B-dependent items are `PRELIMINARY_AWAITING_SYNC`. |
| 14 | "All 65 wave-2 rows reused" could hide changed meanings. | Each reused row keeps the wave-2 locator and adds only new witness evidence or a clarification. | Clean; the check script confirms every `wave2Row` exists. |

Open weaknesses not fixed:
- The packet relies on wave-2 locators for W1-I/J and T1 pages that were not re-opened, apart from T1 p.6, p.9, p.20–23 and p.267–269.
- No second human or non-AI witness was added for any Ming reading.

## Phase 2 (Checkpoint 3): response to the independent critic

Source: the Lead's critic report on commit 7de0614 (MAJOR 1–4, MINOR 5–12, NITs). Each finding was checked against the cited text.

| Finding | Decision | Evidence / change |
|---|---|---|
| MAJOR 1 đại hạn c3 raise | **Accepted** | Reverted to NOT_MET; the year boundary keeps the 陰陽 operand open (TEMPORAL_PROFILES §2.5). CX3-C-01 and CX3-C-07 now wait on HW3-C-08/10. |
| MAJOR 2 S3 uneven | **Accepted, one part rejected** | Criterion 2 lowered for combo_05, 07, 11, 38, 54, 庚, B4D03, B4D08, NC-01/02/03; no MET remains. **Rejected:** combo_38 c4 stays PARTLY, because the Qing line names both branches (IZ3 L337 日月同未命安丑), so the endpoint does not rest on W1. |
| MAJOR 3 歲限 | **Accepted** | Undefined, two readings cited (TC-50, NATAL §1, HW3-C-12). |
| MAJOR 4 逆數命後六宮 | **Accepted** | Marked AI-only against WS2 l.96 命后六位; 奴僕/疾厄 cited from WS2 l.96; W1 f77L untranscribed (TC-29, TC-44, PROFILES §2.2, §4, HW3-C-04). |
| MINOR 5 Tuần/Triệt | **Rejected in part** | T1 p.254 §3.1 (pypdf L9333) does say Tuần/Triệt are read like Bắc Đẩu for the half-period timing. The p.267 child-sex reversal is a separate T1 rule; both are now cited (NATAL §4, TI-23, TI-30). |
| MINOR 6 TI-23 mapping | Accepted | TI-23 no longer mapped to I22; new excluded row TI-30 (WS1 l.138 child-sex, = I22); PROFILES §7 fixed. |
| MINOR 7 excerpts/locators | Accepted | TI-12 now quotes IZ3 陰騰 and W1 陰隲 with the W1 locator; TI-28 adds W1 35L c6–8 and the 遇凶則凶 variant; TC-35 → W1-G L229; TC-10/TC-14 keep [己/巳], [派/泒]; HW3-C-04 citation corrected. |
| MINOR 8 frame-79 variants | Accepted | 到/至 and 即月將星(是也) added to the transcription notes and HW3-C-02. |
| MINOR 9 shortlist order | Accepted | Ranking now follows the stated rule (refined to a share so N_A is not counted as strength). Shortlist: 壬, combo_57, combo_41, combo_07, NC-01. |
| MINOR 10 CX3-C-02 | Accepted | Marked IH; wave-2 C26 reviewer disagreement cited. |
| MINOR 11 Reading A support | Accepted | B3's modern-decadal docs are AI-written, no longer counted as a reader; "period 1" stated as zero-indexed (second modern decade). |
| MINOR 12 "closed" | Accepted | TC-36 and PROFILES §5: HUMAN_VERIFICATION_REQUIRED. |
| NITs | Accepted | 11 → 12 lowered; sha256 described as the 3000 px JPEG derivative; folio [六?]; witness filled for all TI rows; joint rows carry HR_MING_AI+HR_QING; TI-19 split into Ming TI-19 and Qing TI-31; runtime column mentions the `dai_han_modern` opt-in. |

New adversarial checks in Phase 2:
- **A/B agreement used as a raise?** Only combo_57 criterion 3 rose in Phase 2, citing the Qing placement rule; it was reverted at Checkpoint 4 (below). No final score is above its wave-2 value.
- **QING_WS2_ONLY rule.** B scopes 喪門, 斗君 and 天德/月德 as QING_WS2_ONLY. This packet adds a Ming AI reading of frame 79, which does not change that scope for scoring (AI-only is not decisive). NC-02 criterion 1 stays PARTLY on the Qing pin alone.
- **Ranking rule changed after seeing results?** Yes, the share refinement was introduced after the count rule put nine candidates in the shortlist, four of them only because of N_A criteria. The reason is stated; under the plain count rule the shortlist would be those nine, and no candidate becomes eligible under either rule.

## Checkpoint 4: consolidated audit

| Finding | Decision | Change |
|---|---|---|
| MAJOR 1 T1 斗君 | **Accepted** | T1 §8.35 Đẩu Quân counts from the natal Thái Tuế palace (= runtime `tuviRules.mjs` L224, B knob 19); T1 §10.4 is the separate lưu nguyệt hạn from the tiểu hạn palace. New row TC-52; TC-39 relabelled; PROFILES §1 and §5, HW3-C-05, CX3-C-04 and NC-02 now record three profiles. |
| MAJOR 3 unreachable examples | **Accepted** | 擎羊 never sits at 寅申巳亥 (擎羊 = 祿存 + 1). SR-C-04/05/07 E4 now use 陀羅 at 寅 in an 乙 year (祿存 卯), with the Tử Vi days that put the majors in place computed by placement algebra (Cục by 五虎遁 + 納音). All 48 examples in the 8 packs carry a `reachabilityCheck`; none is "not checked". The check is algebra on placement rules, not engine output. |
| MINOR 1 SR-C-05 labels | Accepted | E3 → positive, E5 → negative; new negative E6 (Mệnh = 天府 + 2). |
| MINOR 2 combo_57 | **Accepted** | Quote corrected to WS2 l.88 逆向 (simplified, as printed); 逆回 noted as the W1 AI reading. Criterion 3 reverted to NOT_MET under S3 (the printed example is an in-scope operand conflict). Tally 0/6/4/0 → 0/5/5/0; share 0.25 → 0.375; still shortlisted. |
| MINOR 10 喪門 forward | Accepted | PROFILES §4, TC-29 and U-07 now state the direction as an interpretive hypothesis only. |
| NITs | Accepted | TC-35 → WS1 l.56; SR-C-08 quotes WS1 l.843 as printed (庙/戍) with the reading noted; SR-C-08 E2 says "outside this sub-scope" (the catalog entry covers Ngọ); E1's expectation is marked conditional on the undefined 吉 roster. |
