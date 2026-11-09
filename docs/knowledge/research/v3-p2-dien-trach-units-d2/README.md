# Điền Trạch batch D2: decision-gated openings for Phá Quân and Thiên Đồng (research packet)

**Scope.** This packet is research only (`scope: RESEARCH_ONLY`, `releaseAuthority: NONE`). It is AI domain research by Claude (`claude-opus-5-5`). It records no human, expert or owner decision, and it is not a release. It is a new immutable packet beside the frozen batch 1, 3 and 4 packets. The exclusion builder and the CO-1 supporting-star arms J2:780-787 (release precondition H4) are copied unchanged from batch 4.

**Decision gate.** Both units are `READY_PENDING_DECISION`. `build-units.mjs` post-processes the `buildPacket` output to set this. Each unit's `blockers` lists the exact sorted decision keys, closure included. The decided members are encoded explicitly. The decisions are AI recommendations under MDC-P2SETS/1 and MDC-D3/1 L-10, pending owner adoption, and nothing here activates them.

| Unit | J2 | Clause | Seat | Exclusion | Blockers |
| --- | --- | --- | --- | --- | --- |
| `P2:pha_quan:dien_trach:1` | 779 | 破軍在子午宮守祖業榮昌，但見有進退 (mixed, both limbs kept) | Phá Quân alone (solo gate); outside Tý/Ngọ EXCLUDED by the branch-scope arm | own tail 加羊陀火鈴退祖田少 (EX-1) + end tail 耗忌全無 (EX-1: 耗 = 大耗 or 小耗, 忌 = 化忌) + CO-1 arms | `MDC-D3/1#L-10`, `MDC-P2SETS/1#P2-HAO` |
| `P2:thien_dong:dien_trach:1` | 771 | 天同先少後多，自置甚旺 (favourable) | Thiên Đồng alone (the entry reads every co-host) | end tail 加羊陀火鈴空忌全無 (EX-1: 空 = 地空, 忌 = 化忌) + CO-1 arms | `MDC-D3/1#L-10`, `MDC-P2SETS/1#P2-KONG` |

**Encoding of the decided operands.**
- **耗 (P2-HAO, HAO-A):** `or(dai_hao, tieu_hao)` under DSP-12 (disjunctive pair). The HAO-B alternative (大耗 only) is recorded in `alternatives`. 破軍 is never its own 耗.
- **Bare 空 (P2-KONG, KONG-A):** `dia_khong`. The KONG-B Tuần/Triệt alternative is disclosed in the notes. It is not encoded, because the marker predicate is refused (SP-01).
- **忌 (L-10):** `star_present hoa_ky` with SCHOOL_RULE / SCH.TU_HOA, the existing Tứ Hóa leaf form. The L-10 machinery (`d3TuHoa.js`) evaluates it under every registered profile. Disputed stems such as 庚 Kỵ stay UNRESOLVED. The 陀羅 minority reading is disclosed.
- 四殺 is not needed, because both tails list 羊陀火鈴 explicitly. No unit needs P2-SISHA, P2-KIAN or D-1.

**Witnesses.** 17 engine casts (`tools/search-witnesses.mjs --write`). There are two states per witness:
- **`expected` is the INTRINSIC result under the decided semantics.** The oracle evaluates each unit's encoded trees with `evaluateV3Condition`, without the Tứ Hóa school guard, so Hóa Kỵ is read from the cast. Roles that touch Hóa Kỵ avoid the disputed 庚 stem.
- **`registeredToday` is `UNRESOLVED` for every role.** This is the registered path while the decisions are inactive, by design for a `READY_PENDING_DECISION` unit (`P2_DECISION_PENDING`).

Roles:
- **Phá Quân:** `positive` (APPLIES), `hao_member_dai_hao`, `hao_member_tieu_hao`, `hoa_ky_member`, `tail_malefic`, `support_with_kiep` and `other_branch` (all EXCLUDED), and `paired_seat` and `wrong_host` (DOES_NOT_APPLY).
- **Thiên Đồng:** `positive` and `kiep_only_not_in_tail` (APPLIES), `kong_member_dia_khong`, `hoa_ky_member`, `tail_malefic` and `support_with_kiep` (EXCLUDED), and `listed_cohost` and `wrong_host` (DOES_NOT_APPLY).

**Phá Quân seat.** The solo gate (`host_stars` exact) is the condition root. The 子午 branch scope is the first exclusion arm, as in the Huynh Đệ Thất Sát unit.

**Not authored:** none.

Files: `units.src.mjs`, `build-units.mjs`, `dien-trach-units.json`, `witness-inputs.json`, `tools/search-witnesses.mjs`, `validate-dien-trach.mjs` (+ test). Cohort drafts: `docs/engineering/release-preparation/dien-trach-d2-cohort/`. Registered by `backend/scripts/registerPalaceUnits.mjs` (family `dientrachd2`, wave 5).
