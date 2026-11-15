# Tật Ách g1: Thiên Đồng × Cự Môn pair clause (research packet)

**Scope.** Research only (`scope: RESEARCH_ONLY`, `releaseAuthority: NONE`). AI domain research by Claude (`claude-opus-5-5`), Workstream A / Agent 1. It records no human, expert or owner decision. It contains no review, registration or release, and never a medical prediction.

## Unit

`P2:thien_dong:tat_ach:1` encodes clause J2:669 巨門同心氣疾 of the Thiên Đồng entry, with the co-host Cự Môn tails from J2:674.

- **Seat.** Thiên Đồng and Cự Môn in Tật Ách, which happens only at Sửu or Mùi.
- **Status.** `READY_PENDING_DECISION` on `MDC-D3/1#L-10`. The record is `docs/planning/adoption/v2/M3-D3.ai-delegated.v2.json`, present at the AUTHORITY_V2 base `8bb26890` pinned in `v3Runtime.js`.
- **No brightness leaf.** The grade-keyed host opening 天同入廟災少 is not authored, because it needs MDC-P2BR/1.
- **Exclusion.** Both arms are UNRESOLVED; the reading is withheld and never served weakened.
  - The CO-1 / 加羊火 arm: any of the six malefics or of the five supporting stars in Tật Ách. The co-host tail 加羊火酒免之疾 directly follows the co-host pair limb.
  - The 加忌 arm: a natal Hóa Kỵ on any registered carrier in Tật Ách. Disputed 庚 Kỵ stays UNRESOLVED.
- **Alternatives.**
  - CO-1 REPORT_BOTH.
  - The minority Đà La reading of bare 忌.
  - EX-1 is not decisive: the tails attach to the pair under both readings.
- **Witnesses.** 9 engine casts, made by `tools/search-witnesses.mjs` with an in-memory registration overlay (`decided` = `expected` for all 9). `registeredToday` is UNRESOLVED because the unit is not registered.

## Files and checks

Files:

- `units.src.mjs`, `build-units.mjs`, `tat-ach-units-g1.json`, `witness-inputs.json`, `tools/search-witnesses.mjs`.
- `validate-tat-ach-g1.mjs` and its test.
- Editorial draft: `docs/engineering/release-preparation/tat-ach-g1-cohort/`, built by `../../../engineering/release-preparation/batch-br1-cohorts/build-candidates.mjs`.

Per-cell status, escalations and the proposed registration patch are in `../v3-p2-batch-br1-units/README.md`.

```
node docs/knowledge/research/v3-p2-tat-ach-units-g1/build-units.mjs --check
node docs/knowledge/research/v3-p2-tat-ach-units-g1/validate-tat-ach-g1.mjs
```
