# Phu Thê d2: the decision-gated Thiên Đồng solo opening (research packet)

**Scope.** Research only (`scope: RESEARCH_ONLY`, `releaseAuthority: NONE`). AI domain research by Claude (`claude-opus-5-5`) for the chinhtinh decisions-2 campaign. No human, expert or owner decision, and no release. The decisions it relies on are RECOMMENDED, NOT ACTIVATED. This is a new immutable packet beside the frozen `../v3-p2-phu-the-units` and `../v3-p2-phu-the-units-2`. The CO-1 supporting-star arms (J2:592-597, release precondition H4) and the solo gate are batch 2's. Helpers come from `../v3-p2-palace-units-lib/lib.mjs`.

| Unit | J2 | Clause | Seat | Polarity | Exclusion | Status / blockers |
| --- | --- | --- | --- | --- | --- | --- |
| `P2:thien_dong:phu_the:1` | 582 | 天同遲娶諧老，夫宜長妻宜少 | Thiên Đồng alone (the three co-hosts are each named by the entry) | favourable | own tail 加四殺欠和生離 under P2-SISHA, plus the CO-1 arms (Tả/Hữu only with Không/Kiếp) | `READY_PENDING_DECISION`: `MDC-P2SETS/1#P2-SISHA` |

## Decided operand: 四殺 (P2-SISHA, SISHA-A with presence scope)

- **Members.** 擎羊, 陀羅, 火星 and 鈴星 (`kinh_duong`, `da_la`, `hoa_tinh`, `linh_tinh`), encoded explicitly as `star_present` in Phu Thê. Any one of them gives `EXCLUDED` (the 加四殺 rule).
- **Presence scope.** A member found only in the opposite palace or the 三方 gives `UNRESOLVED`. This is the EX-2 zone arm, `and(or(tam_phuong_tu_chinh per member), unresolved)`; the member is never silently dropped. **P2-KIAN is not a blocker.** The tail verb is 加, not 見, so the KIAN ruling on bare 見 is never used. The opposite / 三方 UNRESOLVED arm is P2-SISHA's own presence rule. The S2 adversarial condition allows this: SISHA must declare a KIAN dependency "or state that its presence rule is independent and identical", and this packet takes the second option. The rejected host-only reading is recorded as the EX-2 `NO_ZONE` alternative.
- **Not members.** 空劫, 忌 and 諸殺. Địa Không and Địa Kiếp are not added as exclusions; the `khong_kiep_not_member` witness shows this.
- **J2:506 gradation.** The unit only tests whether at least one member is present. No count-graded reading is encoded, and the `EXCLUDED` result never states a count.

**Disclosed, not encoded.** The tail's own adverse reading 欠和生離 and the pair clauses 巨門同加四殺亦克, 太陰同助美容 and 天梁同極美夫婦 are not encoded here. They appear in the editorial copy and are never netted against the opening.

## Witnesses (15 engine casts, `tools/search-witnesses.mjs --write`)

The packet is not in `palace-registry-pins.v1.json`, a shared file this packet does not touch. The tool therefore registers the packet **in memory only**:

- It computes the family pin the registrar would compute.
- It serves that pin and the built bytes to the unchanged backend loader through an in-process `fs.readFileSync` shim.
- Each state is evaluated in its own child process.

Every case records two states:

- **`expected`: the intrinsic result** of the unit as encoded with the decided P2-SISHA members, compiled `READY` in memory. Packet `witnesses[].expected` holds this state.
- **`registeredTodayExpected`: the registered `READY_PENDING_DECISION` unit with P2-SISHA not active.** It is `UNRESOLVED` for every role, by design; determinate results carry `P2_DECISION_PENDING:MDC-P2SETS/1#P2-SISHA`. Each case is verified in a child process.

Sibling packets that have drifted from the shared pins are left out of the in-memory evaluation only.

| Role | Shows | Active result |
| --- | --- | --- |
| positive | solo, with no 四殺 member in the zone and no arm star | APPLIES |
| sisha_kinh_duong / sisha_da_la / sisha_hoa_tinh / sisha_linh_tinh | each member fires in Phu Thê | EXCLUDED |
| sisha_opposite_only / sisha_trine_only | the presence scope | UNRESOLVED |
| khong_kiep_not_member | 空劫 are not members | APPLIES |
| unresolved_support / ta_huu_khong_kiep | the CO-1 arms | UNRESOLVED |
| ta_huu_only | J2:595 runs the same way | APPLIES |
| wrong_host, listed_cohost_thai_am / _cu_mon / _thien_luong | scope | DOES_NOT_APPLY |

`engineObservedBranchIds` [4, 5, 6, 10, 11, 12] lists the solo seats of Thiên Đồng (Mão, Thìn, Tỵ, Dậu, Tuất, Hợi). The witnesses observed 5, 6, 10, 11 and 12.

## Files

- `units.src.mjs`
- `build-units.mjs`, which post-processes lib output to `READY_PENDING_DECISION` with the sorted, closure-checked blockers
- `phu-the-units-d2.json`
- `witness-inputs.json`
- `tools/search-witnesses.mjs`
- `validate-phu-the-d2.mjs`, with its test

The cohort draft (schema /2, with `servedUnder`) is in `docs/engineering/release-preparation/phu-the-d2-cohort/`. The packet is registered as family `phuthed2` by `backend/scripts/registerPalaceUnits.mjs`. Its pin must be regenerated after each rebuild.
