# Phúc Đức d2: decision-gated units for Thái Dương and Thiên Phủ

AI domain research by Claude (claude-opus-5-5). This is not a human, expert or owner decision, and it is not a release. The source is not authenticated, and no rights are cleared. This is a new immutable packet. Batches 1 and 2 (`../v3-p2-phuc-duc-units`, `../v3-p2-phuc-duc-units-2`) are not edited.

## Units

| Unit | J2 | Clause | Blockers (sorted, closure included) |
| --- | --- | --- | --- |
| `P2:thai_duong:phuc_duc:1` | 792 (tail 793) | 太陽忙中發福 (solo opening) | `MDC-D3/1#L-10`, `MDC-P2SETS/1#P2-HAO` |
| `P2:thai_duong:phuc_duc:2` | 793 | 女人會吉星，招賢明之夫，享福 | `MDC-D3/1#L-10`, `MDC-P2SETS/1#P2-HAO`, `MDC-P2SETS/1#P2-JI`, `MDC-P2SETS/1#P2-KIAN` |
| `P2:thien_phu:phuc_duc:1` | 798 | 天府安靜享福 (solo opening) | `MDC-D3/1#L-10`, `MDC-P2SETS/1#P2-HAO` |

Every unit is `READY_PENDING_DECISION`. `build-units.mjs` post-processes the `lib.mjs` output to set this, because `lib.mjs` hard-codes `READY` and `[]`. The decisions are AI recommendations under MDC-P2SETS/1 (AI_DECISION_PENDING_OWNER_ADOPTION). They are not active on this branch.

## Encoding

- **Exclusion:** `or([tail, CO-1 arms])`, where `tail = or([six malefics, 化忌, 耗])` carries EX-1 and B3-ADJ-v1-016. The whole entry tail is kept; no adverse operand is dropped.
  - 羊陀火鈴空劫: the six malefics.
  - 忌: `star_present hoa_ky`, origin SCHOOL_RULE and SCH.TU_HOA. This is the M3 wave2a host-leaf form for bare 忌 (D-3, L-10).
  - 耗: `or(dai_hao, tieu_hao)` (P2-HAO, HAO-A).
- **CO-1 arms:** the J2:806-814 arms from batch 1, unchanged (H4).
- **Recorded but not executable:** HAO-B (大耗 only), 忌 read as 陀羅 (minority), and the disputed stems. These are listed in each unit's `decisionAlternatives` and in its notes, because they are not registered conventions.
- **Solo gate:** both entries name every possible co-host, so `host_stars exact` is used (SCOPE-1).
- **Female clause:** the condition is native_sex female, plus Thái Dương in Phúc Đức, plus 吉星:
  - A P2-JI member (左輔, 右弼, 文昌, 文曲, 天魁, 天鉞, 天馬) in Phúc Đức itself gives MATCH.
  - A member that appears only elsewhere in 三方四正 gives UNRESOLVED. 會 is not 見, and KIAN does not rule it (EX-2). The MEET_ZONE_SANFANG alternative is recorded.
  - 祿存 (the wider arm) gives UNRESOLVED.
  - The host never counts.
  - The attachment is entry-level. ATTACH_PAIR_LEVEL (天梁同 only) is disclosed in `notComputable`.

## Witnesses (25)

These are engine casts from `tools/search-witnesses.mjs`. The packet is not registered, so the tool shadow-registers it with `tools/shadow-engine.mjs`. That tool builds a mirror root in a temp directory, copies `docs` and `backend/src` into it, and adds one family to the mirror's palace pins. The engine code is unchanged, and the repository is not written.

Each witness records three values:

- **`expected`:** the intrinsic result under the decided semantics: every listed key is active, and the D-3 tables agree. The `ji_hoa_ky` charts have a birth stem other than 庚.
  - `positive` gives APPLIES.
  - `opposite_only` gives APPLIES_UNDER_CONVENTION.
  - `excluded_malefic`, `hao_dai_hao`, `hao_tieu_hao`, `ji_hoa_ky` and `excluded_hao` give EXCLUDED.
  - `male`, `no_ji`, `listed_cohost` and `wrong_host` give DOES_NOT_APPLY.
  - `ji_zone_only` and `ji_wider_loc_ton` give UNRESOLVED.
- **`registeredPathToday`:** the registered engine path on this branch. It is UNRESOLVED for every role by design (P2_DECISION_PENDING).
- **`engineLiftedNoD3Hook`:** the same trees evaluated READY without the D-3 hook. The 化忌 leaf stays UNRESOLVED there, so the positive roles and `ji_hoa_ky` are UNRESOLVED.

The packet is registered as family `phucducd2`. The shadow tool replaces that entry with the current bytes, so it can run before re-registration.

## Not authored

None. The other clauses of these entries are pair clauses, which are outside this task's scope. They stay for later packets.

## Commands

```
node build-units.mjs --check
node validate-phuc-duc.mjs
node --test validate-phuc-duc.test.mjs
node tools/search-witnesses.mjs [--write]   # optional B3_SHADOW_DIR for the mirror location
```
