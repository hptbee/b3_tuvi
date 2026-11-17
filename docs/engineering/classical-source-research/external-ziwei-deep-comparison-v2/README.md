# External Engine & Source Deep Comparison — v2

**RESEARCH ONLY.** This package compares the pinned external codebase [Renhuai123/ziwei-doushu](https://github.com/Renhuai123/ziwei-doushu) at commit `d4ae2ac231a47146d9e2801fc9a017d712cb3289` and its `v4.0-13d` release assets (`1960`, `1984`, `1990`) against B3 (`origin/main` baseline `c1c817b2`). It neither authenticates an edition, clears third-party rights, nor adopts any interpretation or authority decision (`sourceAuthentication: UNRESOLVED`, `rights: UNRESOLVED`, `editorialRelease: WITHHELD`).

This supersedes nothing in the earlier baseline packets [external-source-comparison-v1](../../release-preparation/external-source-comparison-v1/README.md) and [external-classics-screening-v1](../../release-preparation/external-classics-screening-v1/README.md); it expands computational verification to full domains and `26,328` dataset charts, audits all `91` pattern rules, screens all `75/75` `lib/classics/data/*.ts` entries, and establishes a strict `37`-file `lib/` + manifest quarantine ledger.

## Strict Quarantine & Verification Guarantees

- **No upstream execution:** No upstream TypeScript/JS code was executed or imported; all upstream checks use static text parsing and independent re-implementation.
- **Zero quarantined prose:** No generated dataset interpretation prose, `lib/nihai/*` content, `docs/tianji-ziwei/*` transcripts, or Ni Haixia lecture quotations are copied or emitted.
- **Governance status:** Both [engine-comparison-matrix.json](engine-comparison-matrix.json) and [patterns-and-classics-audit.json](patterns-and-classics-audit.json) enforce `sourceAuthentication: UNRESOLVED`, `rights: UNRESOLVED`, and `editorialRelease: WITHHELD`.
- **LF-normalized & raw SHA-256 pinning:** [engine-comparison-matrix.json](engine-comparison-matrix.json) preserves all `54` LF SHA-256 file digests (`52` pinned repo files + `MANIFEST.json` / `SHA256SUMS.txt` release manifests) and all `3` `.zst` raw SHA-256 digests (`1960`, `1984`, `1990`).

## Package Artifacts

- [engine-comparison-matrix.json](engine-comparison-matrix.json) — Exhaustive computational matrix (`150/150` `(cucId, day)` states, `120/120` `WXJS` bureau states, `44+` supporting/auxiliary/12-spirit checks, `1,091/1,091` `v3-f01` cross-checks, `SchoolConfig` & `16` `SHB_ARR_*` Tứ Hóa variants vs [profiles.v1.json](../../../../backend/src/knowledge/tuHoa/profiles.v1.json), `168`-cell + supporting brightness audit vs [starStatus.json](../../../../backend/src/data/starStatus.json) & [wqc-qing-ws2.v1.json](../../../../backend/src/data/brightness-profiles/wqc-qing-ws2.v1.json), and `26,328`-chart `v4.0-13d` decomposition).
- [patterns-and-classics-audit.json](patterns-and-classics-audit.json) — Complete `91`-rule audit (`42` loose + `49` strict across `定贵/定富/定贫贱/定杂局`) mapped against B3's `63` legacy formations in [combinations.json](../../../../backend/src/data/combinations.json) and `46` V3 definitions across `36` distinct `combo_*` IDs in [definitions.js](../../../../backend/src/knowledge/semantics/formationsV3/definitions.js), [catalogV1.js](../../../../backend/src/knowledge/semantics/formationsV3/catalogV1.js), and [catalogV2.js](../../../../backend/src/knowledge/semantics/formationsV3/catalogV2.js); `75/75` `lib/classics/data/*.ts` provenance screening; and the `51`-entry (`37` `lib/` files + `14` manifest/docs/UI/quarantine) license & quarantine ledger.
- [compare-external-engine-deep.mjs](../../../../scripts/research/compare-external-engine-deep.mjs) — Clean-checkout offline verifier against live B3 files, with optional `--upstream <dir>` and `--zst <file>` deep inspection flags.
- [compare-external-engine-deep.test.mjs](../../../../scripts/research/compare-external-engine-deep.test.mjs) — Unit tests covering clean-checkout invariants plus positive and negative parser/quarantine fixtures.

## Key Engineering & Source Findings

### 1. Major Stars, Supporting Stars & Calendar Divergence ([engine-comparison-matrix.json](engine-comparison-matrix.json))

- **Major Stars & Bureau:** `150/150` `(cucId, day)` states (`2,100/2,100` cells) and `120/120` `WXJS` bureau states match B3 [tuviRules.mjs](../../../../backend/src/engine/tuviRules.mjs) 100%. Dual-major palace emission order diverges: upstream emits `tuviRing` stars before `phuRing` stars (`26,328/26,328` dataset `ms` match), whereas `tuviRules.mjs` interleaves `tuviRing[i]` and `phuRing[i]`: under `UTC+8 + split`, B3 loop order matches `23,378/26,328` (`2,950` dual-star order swaps: `1,022` in `1960` + `908` in `1984` + `1,020` in `1990`); under B3 `UTC+7 + leap < 15`, `2,814` dual-star order swaps occur among the `25,070` `inSet`-matching rows (`25,070 - 22,256 = 2,814`: `1,022` in `1960` + `772` in `1984` + `1,020` in `1990`).
- **Supporting & 12-Spirit Audit:** `1,091/1,091` `v3-f01` runtime observations match. Key domain divergences against B3 ([TU_VI_SCHOOL_VARIANTS.md](../../../tuvi/TU_VI_SCHOOL_VARIANTS.md)):
  - `Thiên Khôi / Thiên Việt`: native `iztro` matches `10/10`, while upstream `applySchoolKuiyue(KY_ARR1)` overrides **Tân** (`9/10`).
  - `Hỏa Tinh / Linh Tinh`: `168/288` match (upstream counts always forward; B3 reverses by `isThuan`).
  - `Thiên Quý`: `60/360` match (forward vs reverse; see [THIEN_QUY_SOURCE_AUDIT.md](../../../knowledge/research/v3-f01-source-closure/THIEN_QUY_SOURCE_AUDIT.md)), while `Ân Quang` matches `360/360`.
  - `Thiên Trù`: `9/10` (differs at `Quý`: Hợi vs Tuất). `Chủ Mệnh`: `12/12` table values, anchor differs (`menhChi` vs B3 default `yearChi`, `2,364/26,328`). `Chủ Thân`: `11/12` (differs at `Ngọ`: Hỏa vs B3 Linh Tinh, `18,192/26,328`).
  - `Lưu Hà` (see [FINDINGS.md](../../../knowledge/research/v3-luu-ha-source-authority/FINDINGS.md)), natal `Văn Tinh`, `Đẩu Quân`, `Thiên La`, `Địa Võng`, and the full `Thái Tuế` ring are B3-only (or absent as natal stars upstream), whereas monthly `解神`, `天巫`, `天月`, `阴煞`, `Tướng Tiền 12`, `Tuế Tiền 12`, year `蜚廉`, and `suiPo±1` `大耗` appear upstream only.
  - `Tuần Không / Triệt Lộ`: `26,328/26,328` pair match after upstream `algorithm.ts` patches.
- **School Configs & Tứ Hóa:** Only `2/10` upstream `SchoolConfig` switches execute in `generateChart()` (`leapMonth`, `brightnessSchool`) and only `3/10` B3 [schoolProfile.js](../../../../backend/src/engine/schoolProfile.js) switches execute in `calculateTuVi()` (`chuMenhBy`, `vanTinhNham`, `luuHaTable`). `SI_HUA_TABLE` matches [tuHoaMap.json](../../../../backend/src/data/tuHoaMap.json) and `RUNTIME_ENGINE` `40/40`; upstream exposes `16` `SHB_ARR_*` variants (`quanshu-ming-w1-ai` Canh=`SHB_ARR_GYWTX`, Nhâm=`SHB_ARR_RLZFW2`; `quanshu-qing-ws2` Canh=`SHB_ARR_GYWYT`, Nhâm=`SHB_ARR_RLZFW2`; `t1-tan-bien-8-23` Tân has no upstream match).
- **Brightness Drift:** Upstream `v4.0-13d` (`2026-10-15`) used `SB_XD2`, while OSS head (`2026-10-20`) switched default to `SB_QS` — only `102/168` cells agree (`66` cell drift). `SB_QS` matches [wqc-qing-ws2.v1.json](../../../../backend/src/data/brightness-profiles/wqc-qing-ws2.v1.json) `167/168` (single diff `天梁:巳`), and diverges from B3 [starStatus.json](../../../../backend/src/data/starStatus.json) (`54` match, `17` hard polarity conflicts, `97` neutral/intensity; see [BRIGHTNESS_PROVENANCE.json](../../../knowledge/research/knowledge-wave-3/supporting/BRIGHTNESS_PROVENANCE.json)). Upstream maps `58` named graded stars in `SCHOOL_STAR_ID_TO_NAME` (`14` major + `44` supporting) across `59` non-zero array rows (`SB_QS`/`XD1`/`ZZ`/`XD2` include unmapped non-zero row index `49` duplicating row `82` `咸池`, and `SB_QS` copies `火星` to `铃星`), vs B3's `22` rows (including 4 `Tứ Hóa` rows never graded upstream).
- **Full `26,328`-Chart Verification (`1960` `8,784` + `1984` `8,784` + `1990` `8,760`):** Upstream `UTC+8 + split` (`lunarDay > 15`) + `tuviRing`-first matches `26,328/26,328` (`100%`), while `UTC+8 + split + B3 loopOrder` matches `23,378/26,328` (`2,950` dual-star swaps). Live B3 (`UTC+7 + leap < 15`) matches `22,256/26,328` exact first star (`25,070/26,328` in-Mệnh-set); the `4,072` exact first-star differences decompose cleanly into `2,814` `twoStarOrder` (among `inSet`-matching rows) + `1,210` `calendarUtc7vsUtc8` (`69` days in 1984 incl. `1984-10L`) + `48` `leapDay15` (`72/72` total at `day=15`, B3 `<15` vs upstream `>15`).

### 2. Patterns, Classics Screening & Quarantine ([patterns-and-classics-audit.json](patterns-and-classics-audit.json))

- **`91`-Rule Pattern Audit:** `36` `PREDICATE_DISCREPANCY`, `28` `MISSING_FROM_B3_CLASSICAL`, `19` `MODERN_HEURISTIC_DO_NOT_ADOPT_AS_CLASSICAL`, `4` `CLASSICAL_ALIGNED_CORE`, `4` `UNATTESTED_OR_BUGGY_CLASSICAL_CLAIM`. Documents severe upstream defects (`detectQuanshuStrict` loose fallback leakage, unwired `patterns-dingza.ts`, `6` whole-chart non-Mệnh leaks, `s.type === 'major'` dropping auxiliary `化科/化忌`, `dinggui #21` ±1/±2 parity bug, `dingpin #7` `言`/`吉` inverted predicate, `dinggui #20` conflation, `dinggui #26` opposite vs nhị hợp, and `6` UX padding rules embedding Master Ni references under fabricated 《全书》 titles).
- **`75/75` Classics Screening (`17` `quanshu.ts` + `29` `quanji.ts` + `29` `gusuifu.ts`):** `0/75` verbatim Ming/Qing primary texts (`RESEARCH_SCREENING_ONLY_NOT_SOURCE_READY`, `sourceAuthentication: "UNRESOLVED"`, `rights: "UNRESOLVED"`). All `75` entries are modern vernacular synthesis with career/financial/psychological anachronisms, modern school anachronism (`qs-5-2` cites `倪师` and `北派飞星`), placement/astronomy errors (`qj-1-2`, `qj-5-6`, `gsf-3-2`), hallucinated attributes (`gsf-1-1`), genre failure (`gusuifu.ts` has `0` rhymed *fu* couplets), and cross-file verbatim duplication.
- **`51`-Entry (`37` `lib/` Files) License & Quarantine Ledger:** Root `README.md` blanket-declares `lib/`, `app/`, and `components/` as `MIT`, failing to isolate `lib/nihai/*` (`5` files, `1,696` lines), `lib/ziwei/heming-knowledge.ts`, `components/StarDetailPanel.tsx`, and embedded Master Ni material excluded by `DATASET-LICENSE` (`CC BY 4.0`) and `docs/tianji-ziwei/LICENSE.md` (`CC BY-NC-SA 4.0`, Master Ni estate). See [sources.json](../../../knowledge/sources.json) for B3's registered source catalog.

## Verification Commands

Clean-checkout offline mode (no external repo or `.zst` required):

```sh
node scripts/research/compare-external-engine-deep.mjs
node --test scripts/research/compare-external-engine-deep.test.mjs
```

Optional pinned upstream checkout and `.jsonl.zst` release-asset verification:

```sh
node scripts/research/compare-external-engine-deep.mjs --upstream <pinned-d4ae2ac-dir> --zst <year-1960.jsonl.zst>
```
