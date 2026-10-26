# Independent natal-fixture evidence

These are actual Gregorian inputs with regular lunar dates, not synthetic star moves. Independence is stated per layer. The research derivation supplies expected covered facts from source rules; a separate package supplies comparison positions. No B3 chart engine or V3 evaluator generates either side. The independent AI reviewer checked the arithmetic and external replay; that is not historical authentication or expert approval.

| Fixture | Gregorian date / branch hour | UTC+7 lunar date | Mệnh / Thân | Mệnh stem-branch → Cục | Tử Vi derivation |
|---|---|---|---|---|---|
| REF001 | 1993-03-10 / Ngọ (index6) | 18/2/1993, regular | Dậu / Dậu | Tân Dậu → Mộc3 | 18÷3=6, from Dần counting6 → Mùi |
| F02-F03-PT | 1993-03-10 / Sửu (index1) | 18/2/1993, regular | Dần / Thìn | Giáp Dần → Thủy2 | 18÷2=9 → Tuất |
| KV-FLANK | 1993-03-12 / Hợi (index11) | 20/2/1993, regular | Thìn / Dần | Bính Thìn → Thổ5 | 20÷5=4 → Tị |
| KV-OPPOSITE | 1994-02-11 / Sửu (index1) | 2/1/1994, regular | Sửu / Mão | Đinh Sửu → Thủy2 | 2÷2=1 → Dần |
| CANH-PROFILE | 1990-02-01 / Sửu (index1) | 6/1/1990, regular | Sửu / Mão | Kỷ Sửu → Hỏa6 | 6÷6=1 → Dần |
| KV-GONG-CONTRAST | 1991-02-18 / Thân (index8) | 4/1/1991, regular | Ngọ / Tuất | Giáp Ngọ → Kim4 | 4÷4=1 → Dần |

Representative civil hours are12,2,22,2,2,16 respectively. None uses the23h rollover or a leap-month convention. A Tí-based branch index is explicitly passed to iztro; its API index is not a civil clock hour.

## Source-rule derivation

The captured 安星訣 gives month-base Dần counting, reverse hour for Mệnh, forward hour for Thân and the function-palace order. With Tí=0: monthBase=month+1, Mệnh=monthBase−hourIndex, Thân=monthBase+hourIndex modulo12. Five-tiger stem starts and the stated nạp-âm numerical rule give Cục. Only exact-divisibility days are used, so the quoted “quotient counting from Dần” branch suffices; no odd/even-padding rule is invented.

The Phủ mirror and two star series derive all14 major positions. The capture's 已亥 spelling is retained; using the conventional 巳 branch in the mirror is an explicit editorial reading, independently checked against the separate implementation, not a newly authenticated textual correction. Supporting rules derive Tả/Hữu, Xương/Khúc, Không/Kiếp, Khôi/Việt and Lộc/Kình/Đà under an explicitly named table. Unknown profiles, leap months and non-divisible days throw BLOCKED; absent required inputs/placements throw NOT_EVALUABLE rather than false geometry.

The six expected main-star maps agree with independently executed `iztro@2.6.3`—84 positions, plus Mệnh/Thân/Cục. Its package lock, configuration and relevant code hashes are recorded. This is separate software implementation evidence, not an independent astrological tradition. The observed iztro lord field uses its default Mệnh-branch lookup; it is not allowed to choose B3's school. F-03 instead preserves the two source-bound lookups and their different results.

## Calendar evidence and ancestry

Five dates cover all six inputs. The existing pinned astronomy helper computes UTC+7 dates from recorded DE441 new moons/terms and the documented calendar rule; each selected date is DECIDED. This helper is read-only test evidence, not the chart engine. Some underlying observations also informed production calendar corrections; do not claim fully unrelated observational lineage.

`lunar-javascript@1.7.7` separately gives matching Chinese-calendar dates and year stem/branch indices on these dates. It is not universal Vietnamese-calendar proof. `iztro` depends on related6tail `lunar-typescript`, so their calendars are one ancestry group, not two corroborating families. The external replay checks exact package versions/code hashes, PDF/HTML hashes and observations; absence of those inputs is BLOCKED. Offline validation replays the pinned UTC+7 helper and checks captured observations without claiming a live package run.

## Positive, negative and impossible controls

- **Phủ/Tướng facing:** F02-F03-PT has Phủ Ngọ at Quan and Tướng Tuất at Tài, with Mệnh Dần. Ref001 is negative. Reverse Tài/Quan assignment is impossible under fixed forward spacing4.
- **T1 host/aspect:** Ref001 supplies positive broad-aspect geometry; KV-FLANK is negative. Opposition-only cannot have a positive natal witness under spacing4. Brightness/qualifications still prevent a full interpretation expectation.
- **Khôi/Việt giáp:** KV-FLANK has Mệnh Thìn, Khôi Mão and Việt Tị. Ref001 is negative.
- **Host/opposition:** KV-OPPOSITE has Khôi Sửu at Mệnh and Việt Mùi opposite. Ref001 is negative. The W1 吉化 condition remains undefined; no applicable positive is asserted.
- **拱-zone discrimination:** KV-GONG-CONTRAST has Khôi at Mệnh Ngọ and Việt at Dần tam hợp: broad aspect is positive, opposition-only negative. KV-OPPOSITE is a positive common to both readings. Neither alternative is selected.
- **Modern broad zone:** Ref001 has Khôi Mão opposite and Việt Tị tam hợp to Dậu. F02-F03-PT is negative. This tests the separate modern definition, not the frozen classical/catalog identity.
- **School contrast:** CANH-PROFILE with Mệnh Sửu is host/opposite-positive under modern Canh Sửu/Mùi and negative under T1 Canh Ngọ/Dần, with the other natal facts unchanged. Both are source-profile comparisons, neither a newly calculating school.

F-02 and F-03 are covered only for their declared discriminating facts. F-01 remains partial:25 covered Ref001 star placements match its ENGINE_CAST snapshot, but that snapshot is not the expected-value source. Remaining Hỏa/Linh, Thiên Mã, Tứ Hóa, Tuần/Triệt, period labels and grade profiles are explicit gaps. Structural positive fixtures never supply missing source interpretations or release permission.
