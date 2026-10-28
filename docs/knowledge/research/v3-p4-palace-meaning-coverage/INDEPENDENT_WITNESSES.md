# Independent placement witnesses

These four `HAND_DERIVED` placement traces are checked independently of the production chart engine. `SOURCE_RULE_DERIVED` is reserved for the separate authored source clauses; the placements do not themselves establish an interpretation. These four placement traces are not `ENGINE_CAST` and do not claim full natal goldens. The separate current-runtime audit in `engine-cast-observed.json` is `ENGINE_CAST` observational evidence, not an independent source expectation. Inputs are Gregorian civil dates at UTC+7, regular lunar months and hour branches. `expectedOn` gives `DECIDED`/`PUBLISHED_ASTRONOMY`; some DE441 observations also informed production calendar corrections, so observational lineage is not wholly independent. The 1993 Quý Dậu year has stem index 9 and branch index 9. Branch indexes are Tý=0 through Hợi=11. Search covered 1993-02-01 through 1993-03-31, all 12 hours, only regular dates with lunar day divisible by Cục; it is not an exhaustive existence proof outside this subset.

| ID | Solar / hour | Lunar | Mệnh; Cục | Ziwei calculation | Target and cohosts |
| --- | --- | --- | --- | --- | --- |
| Z-HD01 | 1993-02-15 / Dần (2) | 1/24 | Tý (0); 4 | 24/4=6; Dần + 5 = Mùi (7); Phủ Dậu (9) | Huynh Đệ Hợi (11): Liêm + Tham |
| Z-HD02 | 1993-02-06 / Tuất (10) | 1/15 | Thìn (4); 5 | 15/5=3; Dần + 2 = Thìn (4); Phủ Tý (0) | Huynh Đệ Mão (3): Cự + Cơ |
| Z-TB01 | 1993-02-09 / Mùi (7) | 1/18 | Mùi (7); 6 | 18/6=3; Dần + 2 = Thìn (4); Phủ Tý (0) | Tài Bạch Mão (3): Cự + Cơ |
| Z-TB02 | 1993-02-03 / Ngọ (6) | 1/12 | Thân (8); 3 | 12/3=4; Dần + 3 = Tị (5); Phủ Hợi (11) | Tài Bạch Thìn (4): Cơ + Lương |

Arithmetic audit: month 1 starts at Dần (2); subtract hour modulo 12 for Mệnh. Huynh Đệ is Mệnh−1 and Tài Bạch Mệnh−4. Quý's Dần stem index is 0; Mệnh stem indexes are respectively 0, 2, 5, 6. The corresponding stem-number/branch-number pairs are (1,1), (2,3), (3,1), (4,2), yielding element numbers 2, 5, 4, 1 and Cục 4, 5, 6, 3. Phủ is (4−Ziwei) modulo 12; Cơ=Ziwei−1, Liêm=Ziwei−8, Tham=Phủ+2, Cự=Phủ+3, Lương=Phủ+5, modulo 12. The JSON records all fourteen principal placements, palace branches and calculation trace for reproducibility. The trace was calculated with the frozen helper and manually audited using these equations; it does not establish all natal chart facts.

Pinned inputs (SHA-256): `v3-p3-source-fixture-verification/derive.mjs` = `356a16a9c6138b24e1f50fb4da9247c75ea3e87f9e2406425cb7f0150595bece`; `backend/test/fixtures/b3Utc7References.mjs` = `0050ad9e651c151244db4b79568e170da4acb1a2664f3053d91f88041d99b224`; `backend/test/fixtures/de441Utc7Events.mjs` = `f00e7b6f50c70b697e2909f09e29c13fadf7c79cc01617252a0fc79be9c86930`. The first helper intentionally blocks nondivisible lunar days and is not a general chart engine. See the frozen P3 source-fixture packet for derivation sources and calendar provenance.

`SYNTHETIC_MUTATION` cases are counterfactual source/fixture integrity checks, not real natal charts. A cohost removed, a moved palace, missing input, profile mismatch, VCD borrowing, changed source text or reversed polarity must fail validation or remain unresolved. The adverse Tài Bạch tail's ambiguous 加 operand has no asserted positive predicate witness.

The separately captured `engine-cast-observed.json` records the baseline read-only runtime's twelve full star rosters and 119 results/dispositions for coverage comparison. It is `ENGINE_CAST`, not an independent source-rule or natal oracle. Its SHA-256 is `ddb2c3481fc723ea7a12bbe51c58b928d1888891eb0ca2659eb94d78a0c6eaa4`; the reproducible read-only command is in `ENGINEERING_HANDOFF.md`. Frozen P2 chart facts list selected operands, so the complete roster must not be inferred from those subsets.

Source hash conventions differ deliberately between authored packets: Huynh Đệ `spanSha256` hashes the short selected clause without a trailing LF; Tài Bạch `spanSha256` hashes the full J2:636 line with trailing LF, while `clauseSha256` hashes its short clause without LF. Both `contextSha256` values hash their recorded context without an added final LF. The validator checks the literal and correct byte convention independently; these names do not change the underlying evidence.

Four real negative core controls reuse those actual placements without changing any star. Each expected `NO_MATCH` is `SOURCE_RULE_DERIVED`, applied to the separately `HAND_DERIVED` fixture; it is a geometry observation, not a complete interpretation evaluation.

| Candidate | Actual control | Geometry that defeats the pair |
| --- | --- | --- |
| Z-HD-01 | Z-HD02 / 1993-02-06 Tuất | Huynh Đệ Mão has Cự/Cơ; Liêm and Tham are elsewhere. |
| Z-HD-02 | Z-TB01 / 1993-02-09 Mùi | Huynh Đệ is Ngọ (6); Cự/Cơ are at Mão (3). |
| Z-TB-01 | Z-HD02 / 1993-02-06 Tuất | Tài Bạch is Tý (0); Cự/Cơ are at Mão (3). |
| Z-TB-02 | Z-TB01 / 1993-02-09 Mùi | Tài Bạch Mão has Cơ/Cự; Lương is at Tị (5). |

Each of the four positive core fixtures and the four negative controls are checked against the named-pair location. A positive Tài Bạch core still leaves the whole unit `UNRESOLVED`; no tail-attachment convention is selected.
