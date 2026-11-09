# Tài Bạch d2: decision-gated Thiên Tướng units, J2:648 (research packet)

**Scope.** Research only (`scope: RESEARCH_ONLY`, `releaseAuthority: NONE`). This is AI domain research by Claude (`claude-opus-5-5`). It records no human, expert or owner decision and is not a release. It is a new immutable packet; every earlier Tài Bạch packet is frozen and unchanged.

**Form.** Palace-family form (`../v3-p2-palace-units-lib` `buildPacket`, compiler wave 5), not the Tài Bạch successor form (wave 4).
- `p2Encoding.palacePendingDecisions` runs only for wave 5. Only a wave-5 unit can be `READY_PENDING_DECISION` and have its positive withheld (`P2_DECISION_PENDING`) until every listed key is active.
- A wave-4 unit (registered in `tai-bach-registry-pins`) copies `blockers` into provenance but yields no `pendingDecisions`. A gated unit there would not be withheld.
- Wave 5 accepts palace `tai_bach`, provided the unit id is not in `tai-bach-registry-pins`.
- The Tài Bạch CO-1 supporting-star arms (J2:653-656) and the `NOT_COMPUTABLE` list are reused unchanged from `../v3-p2-tai-bach-units-2/lib.mjs`, as in batch 5.

| Unit | Clause | Seat | Exclusion | Blockers |
| --- | --- | --- | --- | --- |
| `P2:thien_tuong:tai_bach:2` | 天相富足 (favourable) | Thiên Tướng alone (SCOPE-1 REPLACE; all three co-hosts are read by the entry) | the whole end tail 加羊陀火鈴空劫耗忌 (EX-1, host gate B3-ADJ-v1-016) + CO-1 arms | `MDC-D3/1#L-10`, `MDC-P2SETS/1#P2-HAO` |
| `P2:thien_tuong:tai_bach:3` | 紫微同財氣橫進 (favourable) | Thiên Tướng + Tử Vi (Thìn/Tuất) | same | same |

## How the decided operands are encoded

The decided members are explicit predicates.
- 羊陀火鈴空劫 is the six malefics. 空劫 is a named pair, not a bare 空, so P2-KONG is not needed.
- 耗 is `or(dai_hao, tieu_hao)` (HAO-A).
- 忌 is `star_present hoa_ky` with `SCH.TU_HOA`, the M3 host-presence leaf (L-10, bare 忌 = 化忌).

Disclosures each decision requires are recorded per unit in `decisionDisclosures`. This field is added in `build-units.mjs`, because `p2AlternativePlan` accepts only registered conventions in `alternatives`. The disclosures are:
- for 耗: the member that matched, plus the HAO-B (大耗-only) alternative tree;
- for 忌: the stem table is external to Juan 2; disputed 庚 Kỵ (with 庚 Khoa, 辛 Quyền and 壬 Khoa) stays UNRESOLVED and the school disagreement is shown; the minority reading 忌 = 陀羅 is noted.

No adverse clause is dropped.

## Witnesses

There are 17 witness casts, produced by `tools/search-witnesses.mjs --write`. Each records three states:
- `expected`: the intrinsic result under the decided semantics (HAO-A; L-10 bare 忌 = 化忌). The primary trees are evaluated by the repo evaluator with the Hóa Kỵ leaf read as plain host presence. Where that leaf decides the role, charts whose lunar year could be 庚 are skipped, because 庚 Kỵ stays UNRESOLVED.
- `primaryTreeToday`: school guard on, decisions inactive. The Hóa Kỵ leaf is `TU_HOA_BINDING_UNRESOLVED`.
- `registeredPathToday`: `UNRESOLVED` for every role. This is by design: every determinate result of a pending unit, DOES_NOT_APPLY included, becomes UNRESOLVED / P2_DECISION_PENDING.

Roles: `positive` (APPLIES), `excluded_sat6`, `excluded_dai_hao` and `excluded_tieu_hao` (solo unit only), `excluded_hoa_ky` (EXCLUDED), `support_only` (UNRESOLVED), `opposite_only_tail_star` (APPLIES; HOST_PLUS_OPPOSITE is decisive, so it is served only with disclosure), `wrong_host`, `listed_cohost` / `wrong_cohost` / `solo_host` (DOES_NOT_APPLY).

The pair has no 耗 witness: no chart in the 1960-2010 grid puts 大耗 or 小耗 with Tử Vi + Thiên Tướng in Tài Bạch.

## Not authored (J2:648)

- **武曲同加四殺百工生財.** Its own 加四殺 condition (SISHA-A) is the same 羊陀火鈴 that the entry end tail (EX-1) and the co-host Vũ Khúc tail 加羊陀火鈴不聚極怕空亡 (J2:639) exclude on. The unit would therefore be EXCLUDED wherever it holds. It needs an EX-1 ruling for clause-named malefics, which no decision covers.
- **廉貞同商賈生財.** The co-host Liêm Trinh clause 天相同富足倉箱，如耗劫天空常在官府中破財 (J2:642) is a CO-1 adverse arm. Its verb 如 has no decided zone (P2-KIAN covers 見 only).
- **加羊陀火鈴空劫耗忌，成敗無積聚.** This adverse tail is the exclusion of both units above. It is not authored as its own served unit.

## Files and checks

Files: `units.src.mjs`, `build-units.mjs`, `tai-bach-units-d2.json`, `witness-inputs.json`, `tools/search-witnesses.mjs`, `validate-tai-bach-d2.mjs` (+ test).

Registered as family `taibachd2` (wave 5) by `backend/scripts/registerPalaceUnits.mjs`. Cohort: `docs/engineering/release-preparation/tai-bach-d2-cohort` (schema /2, lines 634, 648, 653-656; soloIds `P2:thien_tuong:tai_bach:2`).
