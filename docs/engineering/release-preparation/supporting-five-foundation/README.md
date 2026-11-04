# Five supporting stars — source/identity and placement foundation

Baseline main `b13363d364e0e0676dc56b04206e0019916d5d53`, including merged #368–#372. Scope only Thiên Hình, Thiên Diêu/Riêu, Đào Hoa, Hồng Loan and Thiên Hỷ. No formula, canonical library, ledger, reviewer, release artifact or public meaning is changed.

Existing #282/#369 tests already cover Hình/Riêu/Y over all months and Hồng Loan over all year branches. Reuse them; the new four tests add the missing Đào Hoa/Thiên Hỷ year axes, normalization and source-bound identity controls. The independent literal tables come from retained Tân Biên and modern setup verses, never engine maps. The near-Tết examples are conformance to the existing B3 calendar, not independent astronomical goldens.

| Star | Placement evidence | Meaning/identity boundary |
| --- | --- | --- |
| Hình / 天刑 | T1 §8.15 and modern §20: Dậu forward by lunar month | Fresh same-pin Qing Q&A retained. Its 天喜神 epithet is not a Thiên Hỷ alias. Qing verse lists Dần/Dậu/Tuất/Mão; T1's observed list has Thân instead of Tuất. No brightness adoption. |
| Diêu / 天姚; T1 Riêu | Same sources: Sửu forward by month, Y colocated but distinct | Modern bilingual key explicitly maps 天姚 to Thiên Diêu; Riêu remains a T1 profile correspondence. No transfer of Thiên Y's meanings. Qing 雙魚 and 六合重逢 remain undefined. |
| Đào Hoa | T1 §8.26 four year triads; modern §35 鹹池 matches those coordinates | Same software calls 咸池 **Hàm Trì**. Geometry alone does not establish a global alias to engine Đào Hoa; Qing 桃花 may describe other stars. Keep this identity gap explicit. |
| Hồng Loan / 紅鸞 | Modern §30 explicitly Mão/start-Tý, reverse birth-year branch | Historical T1 capture “kể là năm sinh” has an unclear start anchor; retained unchanged. Modern verse supplies explicit Tý. T1 general §3.36 shares its heading with Đào Hoa. |
| Thiên Hỷ / 天喜 | Opposite Hồng Loan, all twelve birth-year branches | Own short T1 §3.37 favourable entry; no adverse claim located in that entry. Do not borrow adverse Diêu/Đào meanings. |

Canonical ids, exact source-span/full-file hashes, literal year tables and attribution limits are in `backend/test/fixtures/supportingFiveSourcePins.json`. New Q&A excerpts in [evidence](evidence/acquisition.json) reproduce the original same-pin iztro HTML: Git blob `a0f07762f10dd291aa6f049f841a1c0c937e1adb`, SHA-256 `4dd127acf974b07c4c74c7fe6720575ed046a9fd24e5c163f0fc74ecf2d2846a`. Only bounded classical entries are retained. This is digital-family integrity, not an independent historical witness or image authentication.

The two very short new Tân Biên excerpts record only an element header and Hỷ's first favourable bullet from PDF p44. Additional browser-read §3.31/3.32/3.36 claims must stay observations until sufficient source material is retained; the previous PDF hash is historical and was **not freshly verified**. No claim of rights clearance, full-book acquisition or original-edition authentication.

## Validation

`node backend/test/supportingFivePlacement.test.mjs`: four tests PASS, exit 0 (initial final run 0.134 s). Hình/Diêu and Hồng Loan coverage is reused, not counted as newly discovered rules. New tests exercise all 12 years × two stems × two months × two hours × both sexes × leap/nonleap; source-positive and negative coordinates, colocated identities and uncertain/invalid dates. No browser E2E, hosted CI, Docker or deployment.

Independent source audit checked these boundaries. Source-authentication/rights remain UNRESOLVED. General meaning proposals and exact-digest handoffs are a separate follow-up; no source/placement check here authorizes a reading.

Six registered backend files passed **43 tests, exit 0**, pool **3.547 s**: new `supportingFivePlacement`, existing `supportingPlacementAxes`, `supportingPlacementOracle`, `supportingIdentityPlacement`, `calculationAudit`, `supportingStarRoutes.integration` (all `.test.mjs`). Research integrity/freeze, main/supporting and V3 release builders `--check`, accepted-base ledger, documentation links and whitespace passed. Independent source/code review reproduced the Q&A excerpts and dictionary correspondence; its MEDIUM missing-Vietnamese-dictionary provenance finding was fixed and independently rechecked, including every new evidence-file hash. No remaining confirmed HIGH/MEDIUM.

No full backend/frontend suite, browser E2E, Docker or hosted CI PASS is claimed. Existing 12 supporting records and all 29 V3 records remain byte-unchanged. Four raw additional placement tests improve input-axis evidence, not interpretation/publication coverage.
