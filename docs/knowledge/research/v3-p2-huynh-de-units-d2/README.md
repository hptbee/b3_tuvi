# v3-p2-huynh-de-units-d2: Huynh Đệ, Thiên Tướng (J2:564), decision-gated

AI domain research by Claude (claude-opus-5-5). Not a human, expert or owner decision; not an editorial verification; not a release. The source transcription is not authenticated and no rights are cleared. New immutable packet; batches `v3-p2-huynh-de-units` and `v3-p2-huynh-de-units-2` are unchanged.

## Unit

| Unit | Clause | encodeStatus | blockers |
| --- | --- | --- | --- |
| `P2:thien_tuong:huynh_de:1` | 天相和平有二三人，見殺全無 (J2:564) | `READY_PENDING_DECISION` | `MDC-P2SETS/1#P2-KIAN`, `MDC-P2SETS/1#P2-SHA`, `MDC-P2SETS/1#P2-SISHA` |

- **Condition:** Thiên Tướng is the only main star in Huynh Đệ (SCOPE-1; Sửu, Mão, Tỵ, Mùi, Dậu, Hợi). Its co-hosts Tử Vi, Vũ Khúc and Liêm Trinh are each read by the entry's own pair clauses, so the opening does not apply there.
- **Exclusion `$.items[0]`, own clause 見殺全無.** This encodes the recommended decisions in `chinhtinh-decisions-2/RECOMMENDED_DECISIONS.md` (contract MDC-P2SETS/1, **not active**):
  - P2-SHA / P2-SISHA: 擎羊, 陀羅, 火星 or 鈴星 in Huynh Đệ itself gives EXCLUDED (全無 governs).
  - P2-KIAN / P2-SISHA presence scope: a 四殺 member only in the opposite palace gives UNRESOLVED. It is never dropped.
  - P2-SHA wider arm: 七殺, 地空, 地劫 or 劫殺 (`kiep_sat`) in Huynh Đệ gives UNRESOLVED.
  - Per the P2-SHA J2:564 ruling, 見殺全無 attaches to the Thiên Tướng clause only. It is not carried into the pair clauses.
- **`$.items[1]`:** the EX-1 end tail 見羊陀火鈴空劫孤單 (host gate B3-ADJ-v1-016), as in batch 1.
- **`$.items[2]`:** the CO-1 supporting-star arms J2:568-572, exactly as in batch 1.
- **Blockers:** P2-SHA requires P2-SISHA (closure). P2-KIAN is listed because the operand verb is tail 見, and the adversarial review (P2-SETS S2) declares SISHA's dependency on KIAN.
- **和平:** read, as in the batch-1 shortlist, as "at peace" describing the siblings, not as the brightness grade 平. The grade reading (D-1) is recorded in `notComputable`.
- **Kin policy:** 全無 and 孤單 are adverse kin readings. They are carried in full as exclusions and disclosed in the cohort copy.

## Witnesses (8)

`tools/search-witnesses.mjs` casts charts with the engine. The packet is not registered, so it evaluates the unit's own trees with the same V3 evaluator (`evaluateUnboundV3Condition` + `classifyApplicability`).

The expected results are the **intrinsic results of the unit as encoded**: the decided members are encoded as ordinary predicates, and MDC-P2SETS/1 is not active. When registered, the decision gate (`p2PendingOutcome`) returns this same baseline with `P2_DECISION_NOT_ACTIVE` reasons while the decisions are inactive. Convention alternatives are not evaluated.

Roles:

| Role | Result | What it shows |
| --- | --- | --- |
| `positive` | APPLIES | Base case |
| `sisha_member` | EXCLUDED | Decided 四殺 member in the palace |
| `sisha_opposite_only` | UNRESOLVED | KIAN: member only in the opposite palace |
| `sha_wider_kiep_sat` | UNRESOLVED | SHA wider arm (劫殺) |
| `kong_kiep_end_tail` | EXCLUDED | End tail names 空劫 |
| `unresolved_support` | UNRESOLVED | CO-1 supporting-star arm |
| `listed_cohost` | DOES_NOT_APPLY | Co-host read by its own pair clause |
| `wrong_host` | DOES_NOT_APPLY | Thiên Tướng not in Huynh Đệ |

## Not authored
- J2:564 pair clauses 紫微同有三四人，武曲同二人，廉貞同二人: these are other cells, with their own blockers.

## Commands
```
node docs/knowledge/research/v3-p2-huynh-de-units-d2/tools/search-witnesses.mjs --write
node docs/knowledge/research/v3-p2-huynh-de-units-d2/build-units.mjs --write | --check
node docs/knowledge/research/v3-p2-huynh-de-units-d2/validate-huynh-de-d2.mjs
node --test docs/knowledge/research/v3-p2-huynh-de-units-d2/validate-huynh-de-d2.test.mjs
```

## Registered path (family `huynhded2`)
- `notComputable` holds registered convention ids only. The MDC-P2SETS/1 disclosure is in `notes`.
- With the unit registered and the decisions **inactive**, the production path returns **UNRESOLVED for all 8 witness charts**, including `listed_cohost` and `wrong_host`. This path is `loadP2Palaces` + `evaluateP2CrossWaveCells`.
- The `expected` values above are the intrinsic results: the decided semantics, i.e. what the unit gives once MDC-P2SETS/1 is active.
- The decision-active state was not generated through the registry. No activation record exists, and none may be fabricated.
- P2-KIAN stays a blocker because 見殺 is a tail 見, and its opposite-only UNRESOLVED arm depends on the KIAN zone ruling.
