# M3 decision contract D-3: Tứ Hóa interpretation semantics

| Field | Value |
| --- | --- |
| **Contract id / version** | `MDC-D3/1` |
| **Status** | **RECOMMENDED_PENDING_OWNER_ADOPTION.** Nothing here is adopted. It records no owner decision, approval, reviewer or authorization. The OD-D3 §6 owner statement stays unticked. |
| Prepared by | AI domain analyst (Claude, Workstream A), from a delegated task |
| Prepared on | 2026-10-31, from `main` at `3ea8ec01` |
| Revised | 2026-10-31, applying the independent A4 domain review (M4, L5, L7). See the [index](M3_DECISION_CONTRACTS_INDEX.md#independent-review-a4). |
| Evaluates | [OD-D3-TUHOA/v1](OD_D3_TUHOA_DECISION.md) §6, second question; [D3_IMPLEMENTATION_SPEC §5](../engineering/D3_IMPLEMENTATION_SPEC.md); [M3 decision package §3.3](M3_DOMAIN_BLOCKER_DECISION_PACKAGE.md) |
| Index | [M3_DECISION_CONTRACTS_INDEX](M3_DECISION_CONTRACTS_INDEX.md) |

## 1. Recommendation

**L-10.** Every Hóa-keyed interpretation predicate is evaluated under **every** registered complete profile in `TU_HOA_PROFILE_IDS`:
- `quanshu-ming-w1-ai`
- `quanshu-qing-ws2`
- `t1-tan-bien-8-23`
- `iztro-nanpai-2f00e2ab`
- `RUNTIME_ENGINE`

**Rules:**
- The whole unit tree is evaluated once per profile.
- The result is determinate only when all profiles give the same tri-state result. Otherwise it is `UNRESOLVED` with reason `TU_HOA_PROFILE_DEPENDENT`, and the deciding cells are named.
- A profile is never chosen per clause.
- The chart-casting table is not changed (OD-D3 §6, first question: this contract takes no position on it).

## 2. Source evidence (verified for this contract)

| Claim | Check | Result |
| --- | --- | --- |
| Four disputed cells: 庚 Khoa (Thái Âm against Thiên Đồng in Ming W1-AI), 庚 Kỵ (Thiên Đồng against Thiên Tướng in Ming W1-AI), 辛 Quyền (Thái Dương against Thiên Lương in T1), 壬 Khoa (Tả Phù against Thiên Phủ in Ming and Qing). The other 36 cells agree. | Taken from OD-D3 §2 and the research MATRIX. Not re-derived from the source bytes here. | **Cited, not re-verified.** The bytes were checked by the D-3 record. |
| Profile identities are pinned | `backend/src/knowledge/tuHoa/tuHoaProfiles.js` `PINNED_CONTENT_SHA256` lists the five ids. `iztro-nanpai-2f00e2ab` and `RUNTIME_ENGINE` share hash `0ee546cd…f668b`. | **Verified** (read) |
| D-3-tagged M3 units: 67 (W1A 10, W1B 4, W2A 8, W2B 15, W2C 30) | Recount (§5) | **Verified** |

**Source fact or convention.**
- Source facts: the cell readings of each witness.
- Not source facts: the choice of profile set, and the agreement rule. Both are B3 evaluation conventions, and they are why owner adoption is needed.

**Limits of the evidence:**
- The Ming W1 reading is AI-only (HW-01), and as transcribed it appears to contradict its own 卷五 list.
- Ming and Qing are one text family.
- T1 is an unauthenticated 2014 working PDF.
- iztro is one modern profile, and the runtime table equals it.

## 3. Competing readings

| Option | Assessment |
| --- | --- |
| **L-10, all registered profiles agree (recommended)** | Never asserts a carrier that any witness disputes. Adding a weak witness, such as the AI-only Ming read, can only add `UNRESOLVED`; it can never create a false determinate result. So including it is the conservative choice. |
| One named profile (for example `RUNTIME_ENGINE`) | **Rejected.** It would bind J2 (全書) clauses to the modern iztro 南派 table. That table differs from both 全書 witnesses at 壬 Khoa, and from the Ming verse at 庚. This is the Tứ Hóa analogue of the universal-table option rejected for D-1. |
| Source-bound "全書 family" (J2 clauses evaluated under Ming W1-AI and Qing WS2 only) | **Not recommended now; kept visible.** It is the closest analogue to source-bound D-1. **L-10's determinate set is a subset of the 全書 family's.** The 全書 family is additionally determinate at 辛 Quyền (Thái Dương: Ming and Qing agree; only T1 gives Thiên Lương) and at 壬 Khoa (Thiên Phủ: Ming and Qing agree). At 庚 Khoa and 庚 Kỵ it is `UNRESOLVED`, like L-10, because Ming and Qing differ there. It is not recommended because: (a) one of its two profiles is an unverified AI read (HW-01); (b) the two are one text family, so their agreement is weaker than agreement across families. A third argument, that the chart is cast with the runtime table (Tả Phù at 壬 Khoa) so the interpretation would differ from the displayed chart, is **not** used. [MDC-D1-D6](M3_DECISION_CONTRACT_D1_D6.md) does not use it against source-bound brightness either; there the divergence is handled by an attribution rule, and the same rule would apply here (a Hóa-dependent reading names the profile set it was evaluated under). Revisit after HW-01 / HW31-B-03. |
| No adoption | 67 units stay withheld. |

## 4. Runtime behaviour

**Allowed after adoption:**
- **Carrier leaf** `tu_hoa{target, star, hoa}`. Per profile: `tuHoaCarrier(p, stem, hoa) === star` and the star is in `target`.
- **Marker operand** (a Hóa id inside a spatial leaf). Per profile: replace the marker by `tuHoaCarrier(p, stem, slot)` and evaluate the leaf on that carrier's palace.
- If all five profiles give the same result, return it. Otherwise return `UNRESOLVED`, `TU_HOA_PROFILE_DEPENDENT`, with `details.cells[{slot, byProfile}]`.

**Disallowed:**
- Per-leaf profile mixing.
- Skipping a profile for low confidence.
- Changing `tuHoaMap.json`, `tuviRules.mjs`, `schoolProfile.js` or `chartRef.tuHoaTable` (which stays `RUNTIME_ENGINE`).
- Inheriting the natal table in the decadal overlay. Decadal-layer (大限) Hóa leaves are **out of scope** of this contract and stay `UNRESOLVED`: the variant matrix records no classical witness for decadal 四化.

**UNRESOLVED handling:**
- An unknown birth stem, or a calendar certainty other than `COMPUTED`, gives `UNRESOLVED`.
- A profile registry hash mismatch gives `UNRESOLVED` for every Hóa-keyed unit.
- **Unassigned-cell guard.** A leaf whose (stem, slot, star) no registered profile assigns, while the clause presupposes that assignment, is `UNRESOLVED`, never a unanimous `NO_MATCH`. `TU_HOA_VARIANT_MATRIX.json` `calculationVsMeaning` lists such clauses (太陽在戌化科, 天同戌化忌丁人, 巨門辰化忌辛人). No J2 Mệnh line used by M3 has one today, so this has no M3 impact yet.
- L-10 does **not** lift `TU_HOA_BINDING_UNRESOLVED` for the 化X lexical reading (MARKER_IN_HOST against HOST_CARRIER, RU.READING_OPEN; AM-TRANSFORM) or for the natal-against-temporal reading of 化祿. Units carrying those stay `UNRESOLVED` for that reason.

## 5. Affected units and recalculated unlock counts

**Claims checked:**
- **D-3-tagged units: 67.** Reproduced.
- **Unlockable on D-3 alone: 2** (pha_quan:21b, thai_duong:20a). Reproduced.
- With D-1: 22 under the package rule. With the D-1 Thái Dương amendment ([MDC-D1-D6](M3_DECISION_CONTRACT_D1_D6.md) A2): 21.
- With D-8 (registry and packet-local): 36. With D-8 registry only: 20.

**Profile sensitivity.** An operand is sensitive when it reaches a disputed (slot, carrier) cell: Khoa or Kỵ at Canh, Quyền at Tân, Khoa at Nhâm. Stem gates on the unit were not applied, so this is an upper bound.
- **10 of 67 units are structurally insensitive.** L-10 makes their Hóa operands determinate on every chart: pha_quan:21b; vu_khuc:05a, 14; thien_co:08, 14a, 15; liem_trinh:12, 14c; thai_am:12; tham_lang:15b.
- **57 units are potentially sensitive, on Canh, Tân or Nhâm charts only.** Stem gates remove some of these. D3 spec §5.3 shows vu_khuc:09, 11, 12 and 13 are gated out of Canh. So the 57 is an upper bound.
- Most sensitive operands are Hóa Kỵ markers at Canh, where the carrier is Thiên Đồng or Thiên Tướng.
- thai_duong:20a (三方無化) is sensitive at Canh, Tân and Nhâm, so on those charts it stays `UNRESOLVED` unless another Hóa decides it.

**All 67 D-3-tagged units:**
- **W1A (10):** pha_quan 21b; vu_khuc 05a, 06b, 08, 09, 10, 11, 12, 13, 14.
- **W1B (4):** cu_mon 07a, 07b, 07c, 18.
- **W2A (8):** thien_co 04, 08, 12, 13, 14a, 14b, 15, 16b.
- **W2B (15):** liem_trinh 03b, 11a, 11b, 12, 13, 14c, 16, 18, 19, 20, 22, 23, 24, 25; that_sat 09a.
- **W2C (30):** thai_duong 07d, 08b, 08c, 08d, 09, 11, 13, 14, 16, 18, 19a, 19b, 20a, 20b, 21a, 21b; thai_am 03b, 03c, 04, 05e, 07, 09, 10a, 10b, 12; tham_lang 03, 08b, 09, 11, 15b.

**Affected predicates:** the `tu_hoa` carrier leaf, and Hóa markers inside `star_present`, `same_palace`, `tam_hop`, `tam_phuong_tu_chinh` and `opposite`.

## 6. Disputes kept open and visible

- **庚 Khoa and 庚 Kỵ.** The Ming verse against its own 卷五 list and every other witness (L-07, L-15: needs a human paleographic read).
- **辛 Quyền.** The T1 reading only (L-09, L-16: needs the archive scan).
- **壬 Khoa.** 全書 against T1 and modern sources (L-08). This is a tradition-level difference; neither side is shown to be an error.
- **User-facing text.** On a disputed chart: "các nguồn ghi khác nhau về sao hóa của năm sinh này", with the witnesses named.

## 7. Backward compatibility and migration

| Area | Effect |
| --- | --- |
| Chart output | Unchanged |
| Wave 1 | Wave 1 has no carrier leaves. Its 14 D-3 units stay `UNRESOLVED` under `TU_HOA_BINDING_UNRESOLVED` until the wiring PR (D3 spec §5). |
| Wave 2 | Carrier leaves currently return `TU_HOA_BINDING_UNRESOLVED`. After wiring, they return the L-10 result. The single pinned D-3 policy difference (`thien_co:15/negative_1`, which went from DOES_NOT_APPLY to UNRESOLVED) must be pinned again from the research oracle, not from the evaluator under test. |
| Persisted reports | Keep the profile set and hashes they were evaluated with. Adding or removing a profile is a contract version bump and is never silent. |

## 8. Test requirements

The [D3 spec §5.3](../engineering/D3_IMPLEMENTATION_SPEC.md) tests 1–5 apply, plus:

6. The 10 structurally insensitive units never return `TU_HOA_PROFILE_DEPENDENT` over the §4.3 grid.
7. For each sensitive slot (Canh Khoa, Canh Kỵ, Tân Quyền, Nhâm Khoa), one engine-cast witness where the profiles disagree returns `UNRESOLVED`.
8. A profile-hash mutation is refused.
9. An unknown stem returns `UNRESOLVED`.
10. `TU_HOA_BINDING_UNRESOLVED` still blocks lexical-reading units after L-10 is wired.
11. A synthetic clause presupposing a (stem, slot, star) that no registered profile assigns returns `UNRESOLVED`, not `NO_MATCH`.
12. A decadal-layer Hóa leaf returns `UNRESOLVED`.

## 9. Adoption prerequisites

1. **Owner ticks L-10.** The owner ticks OD-D3 §6, second question, on the owner's own account. No agent fills it in.
2. **Wiring PR.** A separate PR by the `interpretationV3` runtime owner. This contract edits no runtime file.
3. **Revisit after human reads.** If HW-01 / HW31-B-03 or the T1 scan resolve a cell, re-run this contract. A profile can be deregistered only by a versioned contract change.

## 10. Adversarial self-review

| Attack | Result |
| --- | --- |
| "Including RUNTIME_ENGINE and iztro, which are modern, imposes a non-classical table on 全書 clauses." | **Rejected.** Under L-10 a modern profile can only withhold a result. Where every profile agrees, the result equals what both 全書 witnesses say. |
| "Including the AI-only Ming read makes Canh charts needlessly UNRESOLVED." | **Holds as a cost, not an error.** This is accepted until HW-01. Excluding the read would itself be a source judgement made without a human read. |
| "L-10 hides the 全書 reading at 壬 Khoa." | **Partly holds.** It withholds the result rather than asserting Thiên Phủ at 壬 Khoa (or Thái Dương at 辛 Quyền, where only T1 differs). The dispute is shown, not hidden (Rule D), and the source-bound option stays on record (§3). |
| "Unanimity over five profiles is only as good as the witnesses registered." | **Holds as a residual risk.** L-10 determinacy is relative to the registered witnesses only. An unregistered tradition could disagree. The unassigned-cell guard (§4) closes the case where a clause presupposes a cell no profile has. |
| "The comparison with the 全書 family was wrong." | **Accepted and corrected.** The first draft called the 全書 family's results a subset of L-10's; the reverse is true, and it is additionally determinate at 辛 Quyền and 壬 Khoa (§3). The display argument was dropped for consistency with MDC-D1-D6. The recommendation still stands on (a) and (b). |
| "The 57-unit sensitivity figure overstates." | **Holds.** It ignores stem gates and is labelled an upper bound. The tag-level unlock count (2) does not depend on it. |
