# Decision record: Lưu Hà birth-stem table (OD-CALC-LH-01)

**Record identity:** `OD-CALC-LH-01/v1`, 2026-10-29. Resolves [issue #236](https://github.com/hptbee/b3_tuvi/issues/236).

**Recorded by:** an AI agent (Claude, model `claude-opus-5-5`) acting as the Tử Vi domain architect under the owner's brief "B3 Tử Vi — Resolve & Close Issue #236". The brief was given in a Claude Code session and delegates the source/profile decision for this issue only. No GitHub owner-account confirmation of this record exists yet. This record does not cover any other owner decision (D-1…D-8, OD-CHART, OD-01 rights), reviewer governance or release gates. It follows the provenance practice of [OD_CALENDAR_V4_DECISION_RECORD](OD_CALENDAR_V4_DECISION_RECORD.md), which also records decisions from a communicated instruction.

This record does not authenticate a source, verify anything by an expert, register an editorial approval or grant publication.

## 1. Decision

| Item | Decision |
| --- | --- |
| Default Lưu Hà table | `t1-tan-bien-8-31`: Vân Đằng Thái Thứ Lang, *Tử vi đẩu số tân biên*, p.16 §8.31. |
| Previous table | Kept as the named compatibility value `b3-legacy-initial`. It is selectable through `schoolProfile.luuHaTable`. It is **not** a school or an authenticated tradition. |
| Selector | `schoolProfile.luuHaTable`. An unknown or malformed id is rejected (`RangeError`). The engine never falls back to the other table and never mixes cells from both tables. |
| Lookup operand | Birth-year stem only. A missing or invalid stem is rejected; it is never guessed. |
| Temporal Lưu Hà | None. The name gives no annual or temporal rule, and none is created. |
| Public route | `POST /api/charts/generate` always uses the default table. Clients cannot select the table. |

Cells, with branches counted Tý = 0 (only the stems marked **changed** move):

| Stem | Giáp | Ất | Bính | **Đinh** | Mậu | Kỷ | **Canh** | **Tân** | Nhâm | Quý |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `t1-tan-bien-8-31` (default) | Dậu | Tuất | Mùi | **Thìn** | Tỵ | Ngọ | **Thân** | **Mão** | Hợi | Dần |
| `b3-legacy-initial` | Dậu | Tuất | Mùi | Thân | Tỵ | Ngọ | Mão | Thìn | Hợi | Dần |

## 2. What is fact and what is convention

| Kind | Content |
| --- | --- |
| Source-backed fact | T1 p.16 §8.31 gives the full table and the worked example Đinh Tý → Thìn. Working edition `tan-bien-retypeset-277-cover-1956`, PDF sha256 `941b1045…4458`. Three modern web tables agree with T1; their lineage may be shared, so they are not counted as independent traditions. See the [source-authority packet](../knowledge/research/v3-luu-ha-source-authority/FINDINGS.md). |
| Source-backed fact | The previous table first appears in the repository's initial commit `aae34c8` with no citation. No source for it was located. |
| B3 product convention | The choice of T1 as the default. Agreement between T1 and the web tables does not make T1 universal. |
| Unresolved | Historical authentication of T1's original print edition. No Toàn Thư (全書) Lưu Hà table was located, so no classical table can be compared. The origin of the previous table is unknown. |
| Compatibility | `b3-legacy-initial` exists only to reproduce charts made before this decision and to compare tables. |

## 3. Rationale

1. T1 is the only located authority for a Lưu Hà table with a page reference. Its worked example (Đinh Tý → Thìn) is internally consistent with its table; it comes from the same passage, so it is not independent corroboration.
2. The previous default has no recoverable source. Keeping it as the default would present an unsourced table as the engine convention.
3. ESC-A1-03 ruling (c) in [ESCALATION_RULINGS.json](../knowledge/research/vietnamese-editorial-adjudication-v1/escalations/ESCALATION_RULINGS.json) did not choose between the tables. It kept the old default for continuity, kept both as named profiles, rated its confidence in Vietnamese practice LOW, and said that changing any default cell needs a policy decision. This record is that policy decision. It is a new B3 product convention, not something ESC-A1-03 decided. Both tables remain named and selectable, as (c) requires. No Toàn Thư (全書) Lưu Hà table was located to weigh against T1.
4. The [engineering handoff](../knowledge/research/v3-luu-ha-source-authority/ENGINEERING_HANDOFF.md) recommended preserving current output during research. It also required versioned calculation identity and a migration policy for any correction of the default. This record overrides the first point, because research is now complete enough to decide: the old table has no source to wait for. It meets the second point as follows:
   - **Identity:** `tuviInfo.luuHaTable`.
   - **Migration:** none needed. There is no stored or cached chart to migrate (§4).
   - **Continuity:** the old output stays reproducible through `b3-legacy-initial`.
5. Options rejected:
   - Keep the previous default and add T1 as an option. This keeps an unsourced default.
   - Change nothing and document the gap. This leaves the convention undeclared.
   - Blend the tables cell by cell. This produces a table that no witness contains.

## 4. Effects

- **Changed charts.** Charts for birth-year stems Đinh, Canh and Tân move Lưu Hà: Thân → Thìn, Mão → Thân and Thìn → Mão. No other star moves (pinned by `backend/test/luuHaProfile.test.mjs`). The other seven stems are unchanged, including Reference Chart 001 (Quý).
- **Stored results.** B3 serves no stored charts. `POST /api/charts/generate` does not persist a chart, and no route reads stored charts. The frontend cannot re-import a Tử Vi result. No stored result is silently rewritten.
  - A dormant storage path remains: the `horoscopes` table (`full_chart`) and `insertHoroscope` / `getHoroscopeById` in `backend/src/db/repositories.js`. No route calls them.
  - Any row written there before this decision has no `luuHaTable`. A future reader of such a row must treat that row's table as `b3-legacy-initial`, not the current default.
- **Caches and derived consumers.** No backend cache holds chart results; HTTP responses are `no-store`. No interpretation unit, formation rule or knowledge data file references `luu_ha` (searched `backend/src/data` and `backend/src/knowledge`). So `/combinations/match` and the V3 resolvers give the same results under either table.
  - The normalized chart's exact key set is pinned by the public contract and does not carry the table id.
  - A normalized-chart digest (for example in `contextualResolver.test.mjs`) changes for Đinh, Canh and Tân charts. The test proves that the legacy table reproduces the earlier digest.
  - If a future consumer of `luu_ha` or a stored-chart feature appears, it must carry `luuHaTable` in its calculation identity.
- **Convention identity.** `tuviInfo.luuHaTable` states which table placed the star (an additive key; see [PUBLIC_API_CONTRACT_V1](../engineering/PUBLIC_API_CONTRACT_V1.md)).
  - `schoolId` stays `vn-tam-hop-default`, because the table is one key inside that profile, like `chuMenhBy`.
  - The normalized engine version `b3-normalized-natal-v1` names the normalized-chart schema, not every calculation convention, and stays unchanged. No interpretation unit consumes `luu_ha`: the bounded P2/P3 endpoint scan in issue #236 is empty.
- **Frozen evidence.** No frozen research packet is changed. Several files change:
  - the engine files;
  - [TU_VI_SCHOOL_VARIANTS](../tuvi/TU_VI_SCHOOL_VARIANTS.md).

  The P5 whole-chart dossier pins the exact contents of these files. It is therefore re-bound by the successor packet [v3-p5-ref001-input-rebind-lh](../knowledge/research/v3-p5-ref001-input-rebind-lh/README.md). That packet copies the P5 artifact and changes only the pinned hashes of those files.

## 5. Evidence and tests

- Research: [v3-luu-ha-source-authority](../knowledge/research/v3-luu-ha-source-authority/FINDINGS.md) (PR #238) and the N-LH-01 ticket from PR #235.
- `backend/test/luuHaProfile.test.mjs` takes its expected values from that packet's frozen `contract.json` and `fixtures.json`, never from engine output. It covers:
  - both tables cell by cell;
  - lookup depending on the stem only;
  - rejection of invalid stems and unknown tables;
  - ten real inputs, one per stem, through `POST /api/charts/generate`.
- Hosted CI: `PENDING_QUOTA`. GitHub Actions is disabled for the repository (see [CURRENT_STATUS](CURRENT_STATUS.md)), and no hosted run passed.

## 6. Reopen conditions

Reopen this decision if any of these happens:
- an authenticated classical table (Toàn Thư or earlier) is found and disagrees with T1;
- an authentic source for `b3-legacy-initial` is found;
- the owner overrides this record.
