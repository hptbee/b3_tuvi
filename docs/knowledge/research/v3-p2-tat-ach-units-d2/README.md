# Tật Ách d2: the decision-gated Cự Môn opening (research packet)

**Scope.** Research only (`scope: RESEARCH_ONLY`, `releaseAuthority: NONE`). This is AI domain research by Claude (`claude-opus-5-5`); no human, expert or owner decided anything here. Source: Juan 2 疾厄宮 J2:674, `docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt` (LF sha256 `b824c61e…`), unauthenticated, rights UNRESOLVED. New packet; the frozen batch-1 packet `../v3-p2-tat-ach-units` is not edited. Every reading is a traditional symbolic image and a tendency, never a medical prediction.

| Unit | J2 | Clause | encodeStatus | blockers |
| --- | --- | --- | --- | --- |
| `P2:cu_mon:tat_ach:1` | 674 | 巨門少年膿血之厄 (UNFAVOURABLE) | `READY_PENDING_DECISION` | `MDC-D3/1#L-10` |

**Encoding.** The condition uses the solo gate. The 太陽同 and 天同同 pair limbs govern those pairs (SCOPE-1 REPLACE). The Thiên Cơ pair is UNRESOLVED. The exclusion has two arms:

1. **The batch-1 OPEN CO-1 arm, unchanged.** Any of the six malefics or the five supporting stars in Tật Ách is UNRESOLVED. This arm also covers the intensifying tail 加羊火酒免之疾 (Kình Dương and Hỏa Tinh). 酒免 is kept verbatim.
2. **The 加忌有耳目之憂 arm under D3** (RECOMMENDED_DECISIONS §D3, D3-B modified). Bare 忌 is read as natal 化忌. The arm is an `or` of `{op:'tu_hoa', target:'tat_ach', star, hoa:'hoa_ky'}` leaves, one for each Kỵ carrier of any registered table (11 stars), wrapped in `and(…, unresolved)`.
   - The leaf holds only where every table agrees. The disputed 庚 Kỵ stem stays UNRESOLVED.
   - When the tail fires, the reading is withheld. It is never served weakened.
   - The Đà La reading of bare 忌 is recorded as a minority `SCH.TU_HOA` alternative.
   - The stem table is external to Juan 2, and this is disclosed.

**Witnesses** (10 engine casts plus VCD; `tools/search-witnesses.mjs [--write]`) describe both states:

- `expected` is the intrinsic result under the decided semantics (the unit evaluated READY through an in-memory overlay of its tatachd2 pin in a child process).
- `registeredToday` is what the registered path computes today: MDC-D3/1#L-10 is not active, so every role is UNRESOLVED (P2_DECISION_PENDING).

Roles and their `expected` results:

- `positive` APPLIES.
- `ji_on_host` UNRESOLVED. The chart has an 丁 stem, so Cự Môn carries Hóa Kỵ.
- `malefic_open`, `tail_yang_huo` and `supporting_arm` are UNRESOLVED.
- `opposite_only_malefic` and `opposite_only_ji` APPLIES.
- `wrong_host` and `listed_cohost` DOES_NOT_APPLY.
- `open_cohost_thien_co` UNRESOLVED.

Files: `units.src.mjs`, `build-units.mjs` (post-processes `buildPacket` to READY_PENDING_DECISION and sorted blockers), `tat-ach-units.json`, `witness-inputs.json`, `tools/search-witnesses.mjs`, and `validate-tat-ach-d2.mjs` with its test. Registered as family `tatachd2` (`backend/scripts/registerPalaceUnits.mjs`). Cohort: `docs/engineering/release-preparation/tat-ach-d2-cohort` (schema /2, `servedUnder` MDC-D3/1#L-10).
