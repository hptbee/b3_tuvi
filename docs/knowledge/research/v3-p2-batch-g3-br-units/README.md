# v3-p2-batch-g3-br-units: Thiên Lương and Phá Quân grade clauses, gated by MDC-P2BR/1

AI domain research by Claude (claude-opus-5-5). It is not a human, expert or owner decision, not an editorial verification and not a release. The source transcription is not authenticated and no rights are cleared. This is a new immutable packet: no earlier packet is edited.

Scope is Workstream A, agent 3: the stars Thiên Tướng, Thiên Lương, Thất Sát and Phá Quân only.

## Units (4, all `READY_PENDING_DECISION`)

| Unit | Cell | Clause | blockers |
| --- | --- | --- | --- |
| `P2:pha_quan:no_boc:1` | no_boc:pha_quan | 破軍入廟得力 (J2:726) | `MDC-P2BR/1#P2-BR` |
| `P2:pha_quan:thien_di:1` | thien_di:pha_quan | 入廟在外崢嶸 (J2:701) | `MDC-P2BR/1#P2-BR` |
| `P2:thien_luong:tai_bach:1` | tai_bach:thien_luong | 天梁富足入廟上等富貴 (J2:649) | `MDC-P2BR/1#P2-BR` |
| `P2:thien_luong:huynh_de:1` | huynh_de:thien_luong | 天梁廟旺二人和順，或多不同胞且不和 (J2:565) | `MDC-P2BR/1#P2-BR`, `MDC-P2SETS/1#P2-KIAN` |

These are the four `BLOCKED_D1` cells of the committed [coverage matrix](../../../planning/chinhtinh-campaign/COVERAGE_MATRIX.md) for these stars. Each is class 1 under `W2_FOLD_P2` in [P2_IMPACT.md](../d1-d6-brightness-decision/P2_IMPACT.md), the decided P2 rule of [OD-D1D6-P2-01](../../../planning/adoption/OD-D1D6-P2-01.decision.md) with the strict 閑 rule of [OD-D1D6-P2-01a](../../../planning/adoption/OD-D1D6-P2-01a.clarification.md).

## Brightness: how the grade gate is encoded

**Lookup.** The grade leaf is a J2 `brightness` leaf, read only through `MDC-P2BR/1#P2-BR` ([contract](../../../../backend/src/knowledge/semantics/domainContracts/P2_DECISION_CONTRACT_BRIGHTNESS.md); not adopted, inactive). The grade comes from the W2 table at the branch of the function palace that holds the star. A palace the star only governs is never read.

**Why the gate is an exclusion arm.** The prepared-cohort loader (`v3Inputs.derivePreparedPalaceCohort`) admits a solo unit only when the condition root is the `host_stars` exact gate, or the first arm of a root `or`. So the grade gate is written as the exclusion arm `$.items[0]`, with letters `['V','Đ','B','H']`. That is the Wave 1 encoding of "not 廟":

| Seat | Arm | Unit |
| --- | --- | --- |
| documented non-廟 seat | MATCH | EXCLUDED |
| 廟 seat | NO_MATCH | not excluded by the gate |
| 閑, contested, unknown or no-referent seat | UNRESOLVED | withheld |

**The entry's own 陷 clause.** 陷 is a non-廟 grade, so the gate already keeps the favourable reading away from a 陷 seat. Under W2 the 陷 clause never fires on a solo seat of these four cells. It is disclosed at full strength in the notes and in the prose.

**W2 seats on the solo seats.**

| Star | 廟 (MATCH) | Documented non-廟 (EXCLUDED) | Undecided |
| --- | --- | --- | --- |
| Phá Quân | Tý, Ngọ | Dần 得地, Thìn 旺地, Tuất 旺地 | Thân: 得地 + 閑, strict 閑 → UNRESOLVED |
| Thiên Lương | Tý, Sửu, Ngọ, Mùi | none | Tỵ: 閑 only; Hợi: not listed |

For the 廟旺 clause (J2:565), W2 grades no Thiên Lương seat 旺, so the 旺 half has no referent. That half adds no seat and is recorded in `notComputable`.

## Exclusion layout (every unit)

| Arm | What it encodes | Result |
| --- | --- | --- |
| `$.items[0]` | grade gate | see above |
| `$.items[1]` | the entry's adverse tail stars in the palace (EX-1 entry level, with a `PAIR_LEVEL` alternative) | EXCLUDED |
| `$.items[2]` | the same tail stars only in the opposite palace (B3-ADJ-v1-016; for J2:565 also P2-KIAN, bare 見) | UNRESOLVED |
| `$.items[3]` | CO-1 supporting-star arms of the palace section | UNRESOLVED |
| `$.items[4]` (Tài Bạch only) | Thiên Không | UNRESOLVED |

For the Tài Bạch arm `$.items[4]`: 空劫 is read as 地空 + 地劫, as in the released `v3-p2-tai-bach-units-d2`, and the D-04 alternative referent of 空 stays fail-closed.

## Witnesses (34)

`tools/search-witnesses.mjs` casts engine charts. Every non-brightness leaf goes through the same V3 evaluator (`evaluateUnboundV3Condition`). Every brightness leaf goes through the production `createD1Hook`, in its MDC-P2BR/1 palace scope, over the **simulated** in-memory W2 approval from `simulation.js`. That simulation is test-only. It is never an approval or an adoption record.

Each witness records three results:
- `expected`: the intrinsic decided-semantics result.
- `todayTree`: the same trees with the committed, unapproved profile. Every grade leaf is `PROFILE_NOT_APPROVED`.
- `registeredToday`: `UNRESOLVED` for every role, by design (`P2_DECISION_NOT_ACTIVE`).

The witness roles are:
- positive
- undecided seat
- non-廟 seat
- tail excluded
- opposite only
- support star
- wrong host
- listed or open co-host
- Thiên Không (Tài Bạch only)

## Not authored (recorded in each packet's `notAuthored`)

- **Adverse grade clauses** 陷宮招怨背主, 陷宮辛勤求財度日 and 陷宮全無. They are covered by the gate and disclosed.
- **Pair clauses** of J2:726, J2:649 and J2:565. They are blocked by pair scope, CO-1 or config-34 atomicity, so they are not D-1-only.
- **The ungraded Thiên Di opening** 破軍出外勞心不寧. Whether 入廟在外崢嶸 replaces it or adds to it has no ruling. It is disclosed beside the unit.
- **Conditional tails**. There is no registration path for a conditional tail unit.

## Other unreleased cells of the four stars (re-check, no units authored)

Thiên Tướng has no unreleased cell: 12/12 released. The other cells:

| Cell | Matrix class | Re-check finding |
| --- | --- | --- |
| menh:that_sat | BOD | No change. 空亡 identity, R-PP1 and D-3 apply; `M3:menh:that_sat:19` was rejected and needs a REVISIONS successor. Mệnh brightness is `MDC-D1-D6/1#D1`, not this contract. |
| phu_mau:thien_luong | BOD | No change. J2:832 opens with the adverse 天梁陷地 plus a tail; J2:833 needs 四殺 and SECTION_SCOPE. |
| phuc_duc:that_sat | BOD ("D-1 alone unlocks a clause") | 七殺入廟享福 (J2:803) is D-1-only at the clause level. W2 has 廟 at Dần/Thân/Tuất, 旺 at Tý/Ngọ and 閑 at Thìn. But J2:804 女人單居福德，則必為娼婢 is a sex-keyed adverse clause under the undefined SOLO-DEF. A unit would need a fail-closed female arm (UNRESOLVED on every female chart). It is not authored here: outside the strict "only blocker D-1" scope. |
| tai_bach:pha_quan | BOD ("D-1 alone unlocks a clause") | 破軍在子午宮，多有金銀寶貝蓄積 is positional, and 辰戌旺宮亦財盛 is graded (W2: Thìn/Tuất 旺地). Both look D-1-only once 陷宮破不祖聚 is a gate leaf and the J2:652 tail 加空劫極貧 uses the released 地空 + 地劫 reading with a Thiên Không arm. The matrix records HAO_KHONGVONG_IDENTITY for L652-4. Not authored: that identity question is the coordinator's. |
| phuc_duc:thien_luong | NS | Confirmed: no 天梁 host entry in J2:789-816. Pair clauses exist in co-host entries: J2:791 天機…天梁同享福, J2:792 太陽…天梁同快樂, J2:796 天同…天梁同清閑快樂. They belong to the co-host cells. |
| tat_ach:thien_luong | NS | Confirmed: no 天梁 host entry in J2:662-686. Co-host pair clauses: J2:666 天機…天梁同下部疾, J2:669 天同…天梁同加四殺心氣疾. |
| dien_trach:that_sat | NS | Confirmed: no 七殺 host entry in J2:765-788. Co-host pair clauses: J2:770 武曲…七殺同心不欲 (released as `P2:vu_khuc:dien_trach:1`) and J2:772 廉貞…七殺同自置. |
| tai_bach:that_sat | SL | Confirmed: no 七殺 host entry in J2:633-661. Co-host pair clauses: J2:635 紫微…七殺同加吉財帛橫發 (D-8 吉), J2:639 武曲…七殺同白手生財成家 (空亡), J2:642 廉貞…七殺同鬧中取 (耗/天空). |
| huynh_de:pha_quan | SL | Finding: 破軍入廟三人 (J2:567) on a solo seat (Tý/Ngọ, W2 入廟) looks D-1-only now. Its fail-closed tail 陷地加殺 uses the bare 殺 that P2-SHA/P2-SISHA decide (AUTHORITY_V2). The reciprocal contradiction (J2:557) concerns only the Vũ Khúc and Tử Vi pair clauses. The cell may deserve reclassification to BD1. It is not authored here. |

For the three NS cells, the pair clauses in co-host entries are real located readings. Serving them for the selected star Thiên Lương or Thất Sát would need a co-host anchoring decision, which this packet does not make.

## Commands

```
node docs/knowledge/research/v3-p2-batch-g3-br-units/tools/search-witnesses.mjs [--write]
node docs/knowledge/research/v3-p2-batch-g3-br-units/build-units.mjs --check | --write
node docs/engineering/release-preparation/<palace>-g3-cohort/build-candidates.mjs --check | --write
```

## Registration (not done here)

The coordinator owns `palace-registry-pins.v1.json`, the v3Inputs / v3Content cohort lists, the frozen-research manifest and the release artifact. None of them is touched here. The proposed changes are in [g3-br-cohorts.PROPOSED_PATCHES.md](../../../engineering/release-preparation/g3-br-cohorts.PROPOSED_PATCHES.md).

The P2 compiler (`compileP2Placement`) needs a registered family, so it was not run on these units.
