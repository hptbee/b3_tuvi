# Wave 25 Controlled Synthesis & Non-Duplicate Golden Handoff (`E08–E10`)

- **Workstream:** `[Anti2][SchoolEvidence]` Wave 25 Workstream E (`E08–E10`, `P0/P1`)
- **Canonical Machine Artifact:** [wave25-anti3-evidence-validation.v1.json](./wave25-anti3-evidence-validation.v1.json)
- **Governance Locks:** `status: "INERT"`, `publication: "WITHHELD"`, `editorialRelease: "WITHHELD"`, `claimedReleasedDelta: 0`, `scoring: "NONE"`, `netting: false`, `universalPrecedence: null`, `winnerProfileId: null`, `decisionOutcome: "AI_NO_DECISION"`, `definiteFutureEventPredictionsAllowed: false`

## 1. E08–E09 — `#1000` 7-Axis / 18-Rule Controlled Synthesis Audit

Live execution of [`controlledSynthesisDiagnostic.js`](../../../../backend/private/integrationHub/controlledSynthesisDiagnostic.js) (`evaluateControlledSynthesisAxes`, `evaluateControlledSynthesisRule`, `deduplicateSynthesisClaims`) confirms:
- **Exact Structural Coverage:** `7` axes (`SYNTH-AX-01..07`), `18` rules (`R-AX01-01..R-AX07-03`), `7` conclusion categories (`INDEPENDENTLY_SUPPORTED`, `COMPATIBLE`, `CONDITIONAL_INTERACTION`, `CONFLICTING_SCHOOL`, `CONTEXT_DEPENDENT_PRECEDENCE`, `UNRESOLVED_PRECEDENCE`, `INSUFFICIENT_EVIDENCE`).
- **Exact Honest 18-Rule Implementation Split:** `5 IMPLEMENTED` (`R-AX01-03`, `R-AX02-03`, `R-AX04-02`, `R-AX05-01`, `R-AX06-02`), `8 PARTIAL`, `5 BLOCKED_BY_GATE` (`R-AX03-02`, `R-AX03-03`, `R-AX06-01`, `R-AX07-02`, `R-AX07-03`).
- **Targeted Countervailing & Gate Witnesses:**
  - **VCD Non-Borrowing (`1984-01-02 h=10`):** `R-AX02-01` reports `isMenhVcd: true`, `vcdOppositeStarsBorrowedIntoMenh: false`; explicit `requireVcdBorrowing: true` fails closed with `INSUFFICIENT_EVIDENCE` (`D5_NOT_ADOPTED`).
  - **Non-Natal Period Gate (`1974-01-01 h=0`, `periodScope: "DAI_HAN"`):** All `18` rules evaluate as `NOT_EVALUATED` (`NON_NATAL_PERIOD_BLOCKED_D7`).
  - **Uncertain Calendar (`2117-02-01 h=10`):** All `18` rules fail closed as `UNKNOWN` / `INSUFFICIENT_EVIDENCE` (`LUNAR_YEAR_BOUNDARY_UNCERTAIN`).
  - **Shared-Star Non-Collapse Proof (`thai_am`):** `deduplicateSynthesisClaims` collapses only identical `6`-tuples `(source, star, condition, anchor, profile, period)` (`5 -> 4`, `duplicateReferencesCollapsed: 1`), preserving distinct `profile` (`NAM_PHAI_QUANSHU` vs `TRUNG_CHAU_VUONG_DINH_CHI`), distinct `period` (`NATAL` vs `DAI_HAN`), and distinct `condition` (`HOST_AT_HOI` vs `BREAKER_KHONG_KIEP`) claims separately.

## 2. E09–E10 — Compact Non-Duplicate Golden Extensions & Anti 1 Handoff

- **Reused Baseline:** [`goldenChartCorpus.js`](../../../../backend/private/integrationHub/goldenChartCorpus.js) passes `106/106` (`corpusDigest: 298663eaa6535fa61650eea897dced3e63237fce80bf21ed747c3e763c8027ad`), paired with Wave 24's `15` representative entries (`wave24-advanced-evidence-and-witnesses.v1.json`).
- **10 New Non-Duplicate Live Golden Additions (`W25-GC-01..10`, verified zero overlap with `goldenChartCorpus.js` and Wave 24's `15`):**
  1. `W25-GC-01` (`1975-03-14 h=22 g=1`): `combo_22` `A3-SPEC-WM22-07` AST[0] D-3 `hoa_loc` bypass witness (open defect).
  2. `W25-GC-02` (`1971-08-15 h=4 g=1`): `combo_46` `TRINE_ONLY` `PHA_CACH` TPTC parity witness (`targetOnlyDivergesFromTptc: true`).
  3. `W25-GC-03` (`1972-05-15 h=4 g=1`): `combo_46` `OPPOSITE_AND_TRINE` `PHA_CACH` TPTC parity witness.
  4. `W25-GC-04` (`1976-05-12 h=22 g=1`): `combo_41b` `THANH_CACH` vs `combo_41a` `KHONG_THANH_CACH`.
  5. `W25-GC-05` (`1978-05-12 h=22 g=1`): `legacy WF16-05 DAC_CACH` vs `combo_41b PHA_CACH_CONDITIONAL` split divergence.
  6. `W25-GC-06` (`1985-08-15 h=8 g=1`): `combo_10` `nonThaiDuongHoaKyExcluded: true` witness.
  7. `W25-GC-07` (`1974-05-02 h=6 g=1`): `combo_01` `CUU_GIAI_RESTORED` (`bothKept: true`) under `probeToken`.
  8. `W25-GC-08` (`2020-06-06 h=10 g=1`): `WPQ-08` leap month 4 day-15 rollover (`b3AnSaoMonth: 5`, `SUPPORTED_WITH_CONVENTION`).
  9. `W25-GC-09` (`1975-03-12 h=8 g=1`): `combo_03` `PHA_CACH_BROKEN` target `hoa_ky` under `CONV-HOI-HOP-ZONE`.
  10. `W25-GC-10` (`1974-01-23 h=4 g=1`): `combo_03` `THANH_CACH` with `Xương Khúc` stabilizer.

### Anti 1 `TEST_FIXTURES` & Verification Command Handoff

- **Recommended [`TEST_FIXTURES.md`](../../TEST_FIXTURES.md) Entry (for Anti 1 integration PR — not edited here):**
  - Category: `Property/invariant or adversarial fixture`
  - Line: ``- `anti2Wave25Anti3Validation.test.mjs`: Property/invariant or adversarial fixture: Independent Anti 2 Wave 25 Workstream E validation of Anti 3 Wave 24 engines (`#1004`/`#1003`/`#1000`/`#1005`): `combo_22` D-3 bypass trace, `combo_46` parity/budget checks, `combo_01` `Hỏa/Linh` breaker omission, `63`-formation disposition, `400/381/19` Tứ Hóa & `21/40` Khâm Thiên, `44` Wanli 1607, `WPQ-01..08` boundaries, `7`-axis/`18`-rule synthesis, and `10` non-duplicate live golden entries; zero runtime/release authority.``
- **Verification Commands:**
  - `node docs/engineering/release-preparation/advanced-wave25-anti3-validation/verify.mjs --check --strict-pr-scope`
  - `node --test backend/test/anti2Wave25Anti3Validation.test.mjs`
  - `node scripts/check-doc-links.mjs`
