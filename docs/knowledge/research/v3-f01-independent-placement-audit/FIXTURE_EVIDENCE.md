# Independent fixture evidence

All inputs use an empty name, UTC+7, lunar-new-year year division, regular lunar month and an interior civil representative of the stated branch hour. Sex is part of the input; the female counterpart is a distinct complete input, not a synthetic star move. None is an identified person's birth record.

| ID | Gregorian / civil hour / sex | Independent UTC+7 lunar | Main purpose |
|---|---|---|---|
| REF001 |1993-03-10 /12 /male|18/2/1993|Reference acceptance anchor; Ngọ direction non-discriminator; Phủ/Dậu grade contrast|
| F02-F03-PT |1993-03-10 /2 /male|18/2/1993|Reuse F-02/F-03; **F-12** real direction discriminator|
| KV-FLANK |1993-03-12 /22 /male|20/2/1993|Inherited P3 flank positive; reverse/forward wrap control|
| KV-OPPOSITE |1994-02-11 /2 /male|2/1/1994|Dương-nam Linh direction discriminator; new Tuần decade|
| CANH-PROFILE |1990-02-01 /2 /male|6/1/1990|F-04 Canh carriers; Triệt source contradiction|
| KV-GONG-CONTRAST |1991-02-18 /16 /male|4/1/1991|F-04 Tân; Hợi/Mão/Mùi start-table contrast|
| NHAM-THAN |1992-02-06 /2 /male|3/1/1992|F-04 Nhâm carrier; fourth tam-hợp year group|
| TET-BEFORE |1994-02-09 /2 /male|29/12/1993|Actual date before lunar-year / sexagenary-decade boundary|
| TET-AFTER |1994-02-10 /2 /male|1/1/1994|Actual next date after boundary; differs from LiChun year policy|
| FEMALE-HL |1991-02-18 /16 /female|4/1/1991|Real-input sex direction contrast, same date/hour as inherited male|

The calendar expectations come from the read-only DE441 UTC+7 astronomy fixture, never from `convertB3`. All8 dates are DECIDED. Live `lunar-javascript@1.7.7` comparisons agree on these dates; this Chinese-calendar agreement is scoped, not universal UTC+7 proof. The first six inputs retain #217's calendar/placement provenance; the female shares the sixth input's calendar and source-derived non-sex-dependent core. The two adjacent Tết dates do not acquire invented main-star cores: their lunar day does not satisfy #217's limited divisible-day derivation scope. Their core/grade/period-branch-dependent expectations remain NOT_VERIFIED.

NHAM-THAN uses #217's limited source-rule method, with new hand trace: lunar month1, Sửu index1 → Mệnh Sửu, Thân Mão; Nhâm-year Dần stem Nhâm → Mệnh Quý Sửu; nạp-âm formula gives Mộc3; day3÷3=1 → Tử Vi Dần; Phủ mirror → Dần. Thus the source Nhâm Khoa alternative Thiên Phủ is at Dần, while Tả Phù is at Thìn. This new core is SOURCE_RULE_DERIVED, not an extra full independently cross-compared major-star chart. Only the carrier branches needed by this audit are externally compared.

## Hand controls and negative witnesses

[evidence/hand-controls.json](evidence/hand-controls.json) retains literal independently counted results for Hỏa/Linh under both candidates, Thiên Mã and both marker pairs on all10 inputs. The AI reviewer checked these against the exact tables. The derivation code and literal hand records have distinct representations; neither reads engine observations.

- F-12: Quý Dậu male Sửu → Mão start, reverse1 = Hỏa Dần (B3/T1 direction); both-forward yields Thìn. Ref001 Ngọ gives Mão±6=Dậu under either direction, so it remains an explicit non-discriminator.
- Dương-nam Linh: Giáp Tuất/Sửu starts Mão; reverse1 = Dần versus forward1 = Thìn. The same holds for Canh Ngọ/Sửu.
- Hợi/Mão/Mùi start: Tân Mùi male Thân hour. T1 Hỏa Dần−8=Ngọ; modern Dậu+8=Tị; B3's disclosed hybrid Dậu−8=Sửu. All three are distinct. Female counterpart gives T1 Dần+8=Tuất, B3 Dậu+8=Tị, with Linh reverse8=Dần versus modern forward8=Ngọ. No profile is selected.
- Thiên Mã groups have actual positives at Hợi, Thân, Tị and Dần; any other branch is a negative for the specified table. Arithmetic tests cover all six Tuần decades and valid sexagenary parity, but not every decade has a real dated witness here.
- F-04: Canh Khoa Thái Âm/Mão versus Ming Thiên Đồng/Dậu; Canh Kỵ Thiên Đồng/Dậu versus Ming Thiên Tướng/Ngọ. Carrier identity discriminates even if a different chart co-locates carriers. Tân Quyền Thái Dương/Hợi versus T1 Thiên Lương/Mùi. Nhâm Khoa Tả Phù/Thìn versus Ming/Qing Thiên Phủ/Dần.
- F-05: Ref001 Phủ/Dậu supplies T1 B versus W2/WQC V. It discriminates a source-specific 廟旺 leaf, without selecting the leaf's profile or satisfying its other conditions.
- Tết boundary: Quý Dậu/Tuần Tuất–Hợi/Triệt Tí–Sửu → Giáp Tuất/Tuần Thân–Dậu/Triệt Thân–Dậu. The Gregorian year stays1994 across both dates. These fixtures therefore catch accidentally using Gregorian-year stem/branch. LiChun is not silently substituted.

No natal fixture is constructed for impossible source geometries. #217's P3 positive/negative/impossible controls remain hash-pinned and unchanged. SYNTHETIC_MUTATION tests change malformed metadata/observations only; they are not claimed natal charts.

## Evidence classes and ancestry

SOURCE_RULE_DERIVED: explicit formulas, tables and source-local profile conditions. HAND_DERIVED: literal signed-step/marker controls and the Nhâm trace. CROSS_IMPLEMENTATION: separately executed `iztro@2.6.3`, pinned configuration and complete JS-tree fingerprint,30 new-star positions,40 carrier identities,32 carrier branches,96 Đại hạn labels and10 Tiểu hạn age1 branches =208 checks. ENGINE_CAST: actual current-main chart observations, kept solely on the observed side. SYNTHETIC_MUTATION: negative validation tests. UNVERIFIED: all remaining placements, scopes and missing APIs.

The iztro package is independent placement code, not an independent historical school. It and the modern documentation share algorithms/source ancestry. iztro's lunar-typescript and lunar-javascript share6tail ancestry and are one calendar family. The read-only astronomy oracle and B3 share the declared calendar convention and some DE441 observations that informed earlier corrections. No claim of complete implementation/calendar/source independence is made.

The84 inherited main-star positions are not regenerated from B3 or copied into a new golden fixture. Reusing a verified subset does not make every emitted star, grade, boundary or period independently verified. F-01 remains partial; F-02/F-03 keep their #217 fact-scoped coverage.
