# Current-main comparison and reproducible differences

Observed baseline: `a32a92163da378777d29fb0739680157597f8593`, after #217. `observe-engine.mjs` calls actual `convertB3` → `calculateTuVi` → `normalizeChart` read-only. The expectation builder never calls those functions. The49 input pins cover source artifacts, prior fixture references, policy/handoff anchors and the24-file runtime dependency set (including the calendar override table loaded from disk). No database or HTTP service is needed. All generated observations remain ENGINE_CAST, never an oracle.

`audit.json` names its seven row columns: fixture, fact, source profile, classification, independent expectation, engine observation, source evidence. Source matrices use compact JSON pointers and target hashes. Source passage records carry inclusive LF spans and hashes. There are845 rows:646 MATCH,0 MISMATCH,137 SCHOOL_VARIANT,17 SOURCE_AMBIGUOUS,45 NOT_VERIFIED,0 INPUT_NOT_EVALUABLE. A fact can have multiple profile rows; do not count these as845 independent natal facts.208 additional cross-implementation checks compare source expectations with iztro and are all equal.

Classification: unequal values default to MISMATCH. SCHOOL_VARIANT requires the observed value to equal an explicitly evidenced alternative carrier/placement/grade or the separately disclosed Hỏa/Linh engine convention. Arbitrary values cannot hide in that class. SOURCE_AMBIGUOUS marks contradictory source rules or labels without a justified diagnostic fold, even when one reading matches. NOT_VERIFIED marks missing independent operands or output. Invalid required inputs fail INPUT_NOT_EVALUABLE before comparison; none of these10 valid fixtures has that state. No proven coding defect is established by current observations.

## Minimal reproductions

Run the live observer and inspect these rows in `audit.json`; all indices below are Tí=0. The complete dates, civil hour, sex, timezone and profile are in `fixtures.authored.json`.

| Fact / actual input | Independent expectation | B3 observed | Class and root-cause evidence |
|---|---|---|---|
| Hỏa,1993-03-10 Sửu male | T1 Dần2; modern-forward Thìn4 | Dần2 | Modern SCHOOL_VARIANT: reverse versus forward hour counting; no calendar difference |
| Linh,1994-02-11 Sửu male | T1 Dần2; modern-forward Thìn4 | Dần2 | Modern SCHOOL_VARIANT: reverse versus forward |
| Hỏa,1991-02-18 Thân male | T1 Ngọ6; modern Tị5 | Sửu1 | SCHOOL_VARIANT; B3 hybrid uses Dậu base with reverse direction; no single historical-source binding established |
| Canh Khoa/Kỵ,1990-02-01 Sửu male | Ming Đồng9 / Tướng6; Qing/T1/modern Âm3 / Đồng9 | Âm3 / Đồng9 | SCHOOL_VARIANT; stem table and actual carrier identity, not a placement arithmetic bug |
| Tân Quyền,1991-02-18 Thân male | T1 Lương7; Ming/Qing/modern Dương11 | Dương11 | SCHOOL_VARIANT; T1 working-PDF cell now image-confirmed |
| Nhâm Khoa,1992-02-06 Sửu male | Ming/Qing Phủ2; T1/modern Tả4 | Tả4 | SCHOOL_VARIANT; carrier changes as well as branch |
| Triệt,1990-02-01 Sửu male | T1 table Ngọ/Mùi6/7, same-page example Thân/Dậu8/9 |6/7| SOURCE_AMBIGUOUS for T1; modern table MATCH |
| Phủ grade,Ref001 Dậu | T1 B; W2 旺地 / WQC 旺 | B | W2/WQC SCHOOL_VARIANT; no D-1 approval; B/V is not a hard polarity contradiction |
| Tiểu hạn,all10 inputs | Source ages1–12 available; iztro age1 agrees | No field | NOT_VERIFIED for B3; not a passing runtime check |

The sibling date fixtures1994-02-09/10 independently agree with the observed lunar-year, marker and year-group transition. They do not verify non-divisible-day major placements or leap/23h conventions. All112 major-star grade instances match the reused T1 matrix, not an independently approved grade profile. All96 preferred-method Đại hạn labels agree; alternate next-palace-start methods remain explicit source variants and are not selected by this audit.

## V3 impact

Hỏa/Linh location changes can alter `presence`, `meets_set`, adverse-combination exclusions, Hỏa opposite-palace checks and P4/P5 witness rollups. Ref001's Ngọ non-discriminator is insufficient to validate direction generally. The Tân Hỏa-start contrast is particularly important for P3/P4 tests outside Ref001.

Tứ Hóa location or identity alone cannot unlock transformed-carrier leaves. #216's C001 `TU_HOA_BINDING_UNRESOLVED` guards must remain in place; these observations supply independently derived test operands, not adoption of #215's proposed carrier amendment or D-3. Brightness-keyed leaves remain unresolved on D-1. Marker placement never resolves the source meaning of 空亡. Period labels supply no temporal interpretation or P7 approval.
