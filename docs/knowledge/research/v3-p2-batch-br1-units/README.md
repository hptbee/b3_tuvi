# Batch BR1 and Tật Ách g1: Thiên Cơ, Thái Dương, Thiên Đồng candidates (research packets)

**Scope.** Research only (`scope: RESEARCH_ONLY`, `releaseAuthority: NONE`). AI domain research and editorial drafting by Claude (`claude-opus-5-5`), Workstream A / Agent 1 (stars Tử Vi, Thiên Cơ, Thái Dương, Vũ Khúc, Thiên Đồng). It records no human, expert or owner decision. It contains no review, approval, registration or release. Baseline `origin/main` `e267b36a`.

## What is here

| Unit | Cell | J2 | Clause | Polarity | Keys (READY_PENDING_DECISION) |
| --- | --- | --- | --- | --- | --- |
| `P2:thien_co:quan_loc:1` | quan_loc:thien_co | 739 | 天機入廟權貴 | favourable | MDC-P2BR/1#P2-BR |
| `P2:thien_co:quan_loc:2` | quan_loc:thien_co | 739 | 陷宮退官失職，吏員立腳 | unfavourable | MDC-P2BR/1#P2-BR |
| `P2:thien_co:no_boc:1` | no_boc:thien_co | 714 | 天機入廟得力 | favourable | MDC-P2BR/1#P2-BR |
| `P2:thien_co:tat_ach:1` | tat_ach:thien_co | 666 | 陷地頭面破相 | unfavourable (health) | MDC-P2BR/1#P2-BR |
| `P2:thien_co:huynh_de:1` | huynh_de:thien_co | 555 | 天機廟旺有二人 | neutral (count) | MDC-P2BR/1#P2-BR, MDC-P2SETS/1#P2-KIAN |
| `P2:thai_duong:no_boc:1` | no_boc:thai_duong | 715 | 太陽入廟旺主發 | favourable | MDC-P2BR/1#P2-BR, #P2-BR-DN |
| `P2:thai_duong:no_boc:2` | no_boc:thai_duong | 715 | 陷宮無分，有也怨主，會走 | unfavourable | MDC-P2BR/1#P2-BR, #P2-BR-DN |
| `P2:thai_duong:tai_bach:1` | tai_bach:thai_duong | 637 | 陷宮勞碌不遂 | unfavourable | MDC-P2BR/1#P2-BR, #P2-BR-DN |
| `P2:thien_dong:tat_ach:1` (`../v3-p2-tat-ach-units-g1`) | tat_ach:thien_dong | 669 (+674) | 巨門同心氣疾 | unfavourable (health) | MDC-D3/1#L-10 |

- **Brightness units (BR1).** These are the first palace units with a `brightness` leaf, `{op:'brightness', target:<palace>, star, grades}`.
  - The leaf is written for MDC-P2BR/1, which is implemented in #602 but has no adoption record. Until a legitimate MDC-P2BR/1 record is pinned on the trusted base, the units evaluate UNRESOLVED. The capability must also carry the `w2-iztro-juan2` approval that covers INF-W2-FOLD-01.
  - Seats follow `../d1-d6-brightness-decision/P2_IMPACT.md` under `W2_FOLD_P2`:
    - Thiên Cơ 廟 holds at Tý and Ngọ; 陷 holds at Sửu and Mùi; Hợi (和平) fails both; Tị (閑) is UNRESOLVED.
    - Thái Dương needs DN-AGREE/1 + COMBINED. Its 廟旺 leaf holds only for 午-hour births at Thìn, Tị and Ngọ; its 陷 leaf holds only for 子-hour births at Tý, Tuất and Hợi. Every other hour is UNRESOLVED.
- **Tật Ách g1.** This unit has no brightness leaf. It is gated on L-10, which is recorded in `docs/planning/adoption/v2/M3-D3.ai-delegated.v2.json`, present at the AUTHORITY_V2 base `8bb26890` that `v3Runtime.js` pins.
- **Exclusion arms** use the palace-family layout:
  - the entry's own tail: EXCLUDE when the tail is adverse beside a favourable clause; WITHHOLD (UNRESOLVED) when an adverse tail intensifies an adverse clause; READING_OPEN riders UNRESOLVED;
  - the opposite-palace arm, B3-ADJ-v1-016 (BR1 only);
  - the CO-1 supporting-star and own-entry arms.
- **Witnesses.** BR1 has 56 engine casts (`tools/search-witnesses.mjs`). Each witness carries:
  - `expected`, the role expectation;
  - `expectedUnderSimulatedContract`, from the production `createD1Hook` palace hook on a SYNTHETIC in-memory W2 approval (`simulatedApprovedProfiles(true)`, test-only; not an approval). It equals `expected` for all 56;
  - `intrinsicToday` and `registeredToday`, which are UNRESOLVED for every positive role.

  g1 has 9 witnesses, evaluated on the real registered path with an in-memory family overlay: decided = expected for all 9.
- **Editorial drafts** are at `docs/engineering/release-preparation/{quan-loc,no-boc,tat-ach,huynh-de,tai-bach}-br1-cohort/` and `tat-ach-g1-cohort/`. The builder is `batch-br1-cohorts/build-candidates.mjs`, which lints for Han characters, internal codes, rights wording and prediction findings. Pre-registration review bundles are in `batch-br1-cohorts/review-bundles/`; they are not reviews.

## Per-cell status, five stars (committed matrix at e267b36a; 23 of 60 cells unreleased)

Tử Vi has 12/12 cells RELEASED.

| Cell | Matrix class | Actual blocker (matrix / remaining-cells) | This work |
| --- | --- | --- | --- |
| quan_loc:thien_co | BD1 | D-1 J2:739 | 2 candidates (BR1) |
| no_boc:thien_co | BD1 | D-1 J2:714 (陷空 also bare 空) | 1 candidate (favourable limb only) |
| tat_ach:thien_co | BD1 | D-1 J2:666 | 1 candidate (陷 limb; opening 繈褓多災 not authored) |
| huynh_de:thien_co | BD1 | D-1 J2:555 | 1 candidate (廟旺 opening; 陷地 limb scope open) |
| phu_mau:thien_co | BOD | D-1 J2:820; UNDEFINED_SET 殺 J2:821 | none |
| no_boc:thai_duong | BD1 | D-1 J2:715 (DN) | 2 candidates |
| tai_bach:thai_duong | BD1 | D-1 J2:637 (DN) | 1 candidate (陷 limb); 入廟豐足 never decidable under COMBINED |
| menh:thai_duong | BD3 (stale) | D-1/D-3 J2:164 | none: escalated (E1) |
| quan_loc:thai_duong | BD3 (stale) | D-1 J2:740/746; D-3 J2:740 | none: escalated (E2) |
| tat_ach:thai_duong | BD3 | D-1 J2:667; D-3 太陰同加化忌 | none (陷宮 needs P2-BR, DN not in Tật Ách) |
| tu_tuc:thai_duong | BH5 (stale: J2-604 active) | D-1 J2:608 | none (grade-keyed; DN not in Tử Tức) |
| phu_mau / dien_trach / phu_the / huynh_de :thai_duong | BOD | D-1 + 四殺 / 吉星 / 耗 / 殺 | none |
| quan_loc:vu_khuc | BD3 (stale) | 陷宮 arm of J2:742 needs P2-BR | none |
| tat_ach / phu_the / huynh_de :vu_khuc | BOD | 四殺 (now P2-SISHA) + D-1; 吉星; bare 殺 | none |
| tat_ach:thien_dong | BOD (stale) | D-1 J2:669 opening; D-3 J2:674 now L-10 | 1 candidate (Đồng–Cự pair, g1) |
| quan_loc:thien_dong | SL | D-1 J2:743; MID_ENTRY_TAIL | re-check finding F1 |
| tu_tuc:thien_dong | BOD | D-1 J2:610; 吉星 J2:611 | none |
| huynh_de:thien_dong | BD3 | D-1 J2:558; 忌 tail (now L-10) | none (residual D-1 only; the tail would be a P2-BR + L-10 unit) |

Counts:

- Authored candidates: 9 units in 7 cells.
- If each passes adoption, independent review and regression, at most 7 of 168 cells are newly coverable.
- Released by this work: 0.

## Source re-check (SOURCE_LIMITED / NO_SOURCE)

None of the five stars has a NO_SOURCE cell. The only SOURCE_LIMITED cell is quan_loc:thien_dong.

**F1. quan_loc:thien_dong.** J2:743 reads 天同入廟文武皆宜，無羊陀火鈴吉，巨門同先小後大，太陽昌曲科權祿吉美天姿，同權貴太陰同，陷宮胥更論.

- **Missed locator.** The opening 天同入廟文武皆宜 is a solo, grade-keyed favourable clause. Its rider 無羊陀火鈴吉 is an explicit presence condition. Neither remaining-cells nor the matrix evidence lists the opening.
- **Seats.** W2 grades Thiên Đồng 入廟 at Tị and Hợi, which are solo seats. The clause is executable under MDC-P2BR/1.
- **Residual.** Whether the run-together span 太陽昌曲科權祿吉美天姿 (CSI-D-055) qualifies the opening is a reading choice. 昌曲 can be guarded by CO-1; 科權祿 would need L-10.
- **Proposed class.** BD1, not SL. Not authored: the MID_ENTRY_TAIL scope stays open.
- **Cự Môn pair.** 巨門同先小後大 is ungraded. Its only blocker is the reach of the 陷宮 end tail; at Sửu and Mùi W2 grades Thiên Đồng 不得地, not 陷. Under P2-BR that tail can be gated with a brightness leaf in the exclusion.

## ESCALATIONS

**E1. menh:thai_duong.** The coordinator reported this cell as having "no open decision". That is only partly confirmed.

- The D1, DN-COMBINED (Mệnh), L-10 and D8A records exist at the pinned bases.
- Of the inventory's 8 "coveredReady" units in `../v3-m3-menh-wave2c-units/wave2c-units.json`, `04c` is blocked by `OWNER_DECISION_REQUIRED (M3W2C-DN-GRADE)`, which is not an active key.
- `06a` (廟旺終身富貴) is encoded with **exclusion null**, although J2:164 carries adverse limbs (與羊陀沖破又陷下局…加兇殺帶疾，化忌目疾). That is the same defect class as the post-release QA finding on `P2:tham_lang:phuc_duc:3`.
- `20a` already has a private candidate whose simulation is UNRESOLVED (lexical HOST_CARRIER guard), in `docs/engineering/release-preparation/menh-thai-duong-20a/`.
- Recommendation: a source-successor review of the wave-2c Thái Dương exclusions comes before any Mệnh editorial cohort. Nothing was authored here.

**E2. quan_loc:thai_duong.** J2:740 reads 左右昌曲魁鉞同更君科祿權，定居一品之貴. Three open questions block it:

- (a) Is the six-star list all-of or any-of?
- (b) 更君 is unclear (a possible scribal variant), and the carrier of 科祿權 is unnamed. The L-10 record leaves "zone of a Hóa operand where the clause names no verb" unresolved.
- (c) If the clause inherits 太陽入廟, MDC-P2BR/1#P2-BR-DN does not reach Quan Lộc (`P2BR_DN_PALACES = [no_boc, tai_bach]`). The leaf would then be DN_GRADE_OPEN for every chart.

  No unit was authored.

**E3. Palace brightness compile path.** No registered palace unit carries a brightness leaf yet.

- `validate.js:145` requires `schoolRef` on a brightness node.
- The P2 compiler emits `binding.school: null`.
- Registration should confirm that the P2 registered path accepts these nodes. The witness tool uses the production hook directly and does not exercise registration.

## Proposed coordinator patch (not applied: shared files)

1. **v3Content.js.** Add unit-id lists for the six cohorts: `QUAN_LOC_BR1`, `NO_BOC_BR1`, `TAT_ACH_BR1`, `HUYNH_DE_BR1`, `TAI_BACH_BR1`, `TAT_ACH_G1`.
2. **v3Inputs.js.** Add `PREPARED_PALACE_SOURCES` entries for the six packets, with the `units` path and sha256 of each `*-units-br1.json` / `tat-ach-units-g1.json`, and `lines` from `batch-br1-cohorts/build-candidates.mjs` `COHORTS`. Add `V3_*_REGISTRATION` objects pinning each `candidates.authored.json` sha256 and the derived content digests.
3. **Registry pins.** Register the packets in `palace-registry-pins.v1.json` through `backend/scripts/registerPalaceUnits.mjs` (wave 5). The BR1 units only after MDC-P2BR/1 is adopted, or registered WITHHELD with that key pending.
4. **servedUnder.** Pin the MDC-P2BR/1 record digest in each candidate's `servedUnder.adoptionRecordSha256s` once the record exists (today: `adoptionRecordsPending: ["MDC-P2BR/1"]`).
5. **Matrix.** Regenerate the coverage matrix and reclassify quan_loc:thien_dong (F1).

## Rebuild

Each check below rebuilds its files in memory and compares them with the committed bytes.

```
node docs/knowledge/research/v3-p2-batch-br1-units/build-units.mjs --check
node docs/knowledge/research/v3-p2-batch-br1-units/validate-batch-br1.mjs
node docs/knowledge/research/v3-p2-tat-ach-units-g1/validate-tat-ach-g1.mjs
node docs/knowledge/research/v3-p2-tat-ach-units-g1/build-units.mjs --check
node docs/engineering/release-preparation/batch-br1-cohorts/build-candidates.mjs --check
node docs/engineering/release-preparation/batch-br1-cohorts/build-review-bundles.mjs --check
```
