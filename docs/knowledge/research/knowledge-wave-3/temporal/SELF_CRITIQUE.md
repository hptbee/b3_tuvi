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
