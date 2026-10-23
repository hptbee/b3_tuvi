# Contextual Star Interpretation V1: Tử Vi and Thiên Phủ pilot specs

**Status:** PROVISIONAL INTERNAL research specification. It is not a human, classical-expert, Source Review, board or owner approval, and not a publication or release grant. Every candidate is disabled and withheld.

**Produced by:** Worker B (contextual domain modeling, pilot), model `claude-opus-5-5`, 2026-10-23, branch `claude/csi-pilot` from `origin/claude/contextual-star-v1` @ `b154fcf` (plan [CONTEXTUAL_STAR_V1_PLAN §2](../../../planning/CONTEXTUAL_STAR_V1_PLAN.md), engine `2727be6`, matrix `688293e`).

**Revision 2** (branch `claude/csi-pilot-fix` from `79ed716`) applies the Worker C, D and E review fixes:

- **Scope summaries.** Rewrote the summaries of thien_phu-no_boc-05 and thien_phu-phuc_duc-06 to match their trees. The trees are unchanged, and the L797 attachment is recorded as DSP-36.
- **tu_vi-menh-18.** This MIXED entry now carries the Tử Vi EX-4/EX-2 counter-conditions.
- **Thiên Tướng Kỵ carrier (F-1).** Added Thiên Tướng as a Kỵ carrier (Ming, Canh) to tu_vi-phu_the-04, tu_vi-no_boc-03 and tu_vi-no_boc-05.
- **Groups (F-2).** Only opposing members now share an MX group. MX-03 and MX-05 are dissolved into agreement groups AG-19 and AG-20, with declared disputes. MX-01 and MX-02 now hold only their opposing pairs.

**Data:** [PILOT_SPECS.json](PILOT_SPECS.json) (`b3.contextual-pilot-specs/1`; its `shape` key documents every field). Consumers:

- Worker C builds the runtime profile from each PILOT_READY candidate's `entryDraft`, which is already in the exact `b3-contextual-stars/v1` entry shape.
- Worker E writes the Vietnamese text from `statement.meaningSummary`, `limitations` and `sensitivity`.
- Worker D builds golden cases from `witnesses`.

## 1. Result

**147 atomic candidates: 99 PILOT_READY, 48 EXCLUDED.** There are also 6 policy-blocked palace contexts and 13 companion mentions.

| Star · palace | Ready | Excluded | Star · palace | Ready | Excluded |
| --- | ---: | ---: | --- | ---: | ---: |
| Tử Vi · Mệnh | 18 | 8 | Thiên Phủ · Mệnh | 12 | 4 |
| Tử Vi · Huynh Đệ | 0 | 8 | Thiên Phủ · Huynh Đệ | 0 | 5 |
| Tử Vi · Phu Thê | 3 | 6 | Thiên Phủ · Phu Thê | 1 | 3 |
| Tử Vi · Tài Bạch | 7 | 3 | Thiên Phủ · Tài Bạch | 4 | 1 |
| Tử Vi · Thiên Di | 6 | 1 | Thiên Phủ · Thiên Di | 3 | 1 |
| Tử Vi · Nô Bộc | 7 | 1 | Thiên Phủ · Nô Bộc | 5 | 0 |
| Tử Vi · Quan Lộc | 7 | 1 | Thiên Phủ · Quan Lộc | 3 | 2 |
| Tử Vi · Điền Trạch | 6 | 0 | Thiên Phủ · Điền Trạch | 6 | 0 |
| Tử Vi · Phúc Đức | 6 | 3 | Thiên Phủ · Phúc Đức | 5 | 1 |

**Resolver leaves used:**

- `birth_stem`: 23 candidates, 21 of them ready. Only the Mệnh branch tables carry stem grades.
- `tu_hoa`: 2 conditions (權祿 on Vũ Khúc or Liêm Trinh in Tài Bạch) and 31 exclusions (忌 tails, on every Kỵ carrier that can sit in the host).
- `brightness`: 42 candidates, one leaf wherever the source names a grade.
- The `formation` placeholder: 45 candidates, for undefined sets, unestablished meeting zones and Tuần/Triệt.

**Groups:** 14 mutual-exclusion groups (precedence: 9 REPORT_BOTH_WITH_CONFLICT, 2 SOURCE_TAIL_EXCLUSION, 3 CO1_WITHHOLD) and 19 agreement groups. The pilot records 34 disputes.

**Engine check.** All 99 drafts pass `validateContextualProfile`. Under `lintContextualProfile`, with a qualifier catalog mapped from Worker A's QUALIFIERS.json (23 rows), they produce **no BLOCKER**, only 16 `MISSING_QUALIFIER` warnings. The excluded drafts validate too. Witness hints come from the engine's own `evaluateContextualEntry` and leaves over a 13,824-chart grid.

## 2. Method

1. **Sources.**
   - **J2** (`foundational-family-packet/derived-juan2.txt`, the registered edition `iztro-juan2-2f00e2ab0c80`, byte-identical to W2): the Mệnh section L125–552 and the palace sections L553–816 (Phụ Mẫu L817+ only as a blocked context). Every clause about Tử Vi or Thiên Phủ was read, in the star's own entry and in co-host entries that name the pair (紫微同, 天府同).
   - **IZQA** (Tử Vi, Thiên Phủ excerpts) and the **Tứ Hóa witnesses** (WS2, Ming W1-K): dispute and context witnesses only, never encoded.
   - Nothing was downloaded. No source passage is reproduced; Han runs are at most 4 characters, and longer rule labels are cut with an ellipsis by the generator.
2. **Atomic candidates.** One scoped statement per candidate. A solo opening is scoped with `host_stars exact` (CO-1: a solo clause is not met when a main star co-hosts). Each co-host sub-clause is its own pair candidate. A Mệnh branch-table line is one candidate per stem set.
3. **Normalisation.**
   - The vocabulary is Semantic Engine V1 (contract.js leaves, `host_stars`) plus the three resolver leaves of `contextualLeaves.js`.
   - `birth_stem` takes THIEN_CAN names. `tu_hoa` takes `{target, star, hoa: hoa_loc|hoa_quyen|hoa_khoa|hoa_ky}`. `brightness` takes `{target, star, grades}`.
   - Birth-stem grades stay `birth_stem` leaves and are never rewritten as Tứ Hóa conditions. Brightness is always UNRESOLVED.
   - Every tree node carries locator ids (`nodeLocators`).
4. **Exclusions.** The rules are EX-1 to EX-5 in the JSON `rules` key:
   - **EX-1:** a same-entry tail excludes on host presence (B3-ADJ-v1-016), including co-host sub-clauses (B3-ADJ-v1-002, -004 to -006).
   - **EX-2:** a meeting verb excludes on host presence and is UNRESOLVED when the trigger sits only elsewhere in tam phương tứ chính. An explicit 三方 uses `tam_hop`.
   - **EX-3:** CO-1, applied clause by clause to every minor-star entry of the same palace section (catalogued in the generator; audit in `exclusionAudit.co1MinorStarClauses`) and to the co-host main-star entries.
   - **EX-4:** the Mệnh counter-verses and prose tails.
   - **EX-5:** death, health and kin-harm clauses are never candidates but are always applied as counter-conditions.
   - **Fail-closed readings:** conditions take the intersection of ambiguous readings; exclusions take the union.
5. **Classification.** PILOT_READY requires:
   - the registered edition;
   - a bounded condition;
   - an engine-reachable MATCH;
   - no health, death, fertility or kin-harm outcome;
   - not a duplicate of a shipped claim.

   The EXCLUDED reasons are in `classificationPolicy`.
6. **Verification.**
   - The trees are kept within the engine limits (64 nodes, depth 8, 8 children). CO-1 fragments with the same trigger shape are merged, and subsumed fragments are dropped. One meeting clause was coarsened from EXCLUDE to UNRESOLVED; it is noted in its audit.
   - Drafts are validated and linted per star × palace batch. Opposite-valence pairs that can co-match and share no group receive a `SOURCE_CONFLICT` dispute on the favourable side (85 declared, one of them by hand for a MIXED/FAVOURABLE pair the resolver does not pair by valence).

## 3. Candidates

`V`: F favourable, U unfavourable, M mixed. `Line`: the primary J2 line. `Entry`: the J2 entry the clause sits in.

**Tử Vi · Mệnh**

| Id | Line | Entry | Pair | V | Class | Group | Short reading |
| --- | --- | --- | --- | --- | --- | --- | --- |
| tu_vi-menh-01 | 128 | Tử Vi | any | F | READY |  | Tử Vi in Mệnh at Tí for Đinh, Kỷ or Canh birth stems is graded a noble pattern (貴格). A rank label… |
| tu_vi-menh-02 | 128 | Tử Vi | any | U | READY |  | Tử Vi in Mệnh at Tí for Nhâm or Quý birth stems is marked as not lasting (不耐久): standing or gains… |
| tu_vi-menh-03 | 129 | Tử Vi | any | F | READY |  | Tử Vi in Mệnh at Ngọ (stated as its temple seat) for Giáp, Đinh or Kỷ birth stems is graded a… |
| tu_vi-menh-04 | 129 | Tử Vi | any | U | EXCL SENSITIVITY_HEALTH |  | Tử Vi in Mệnh at Ngọ for Bính or Mậu stems: ups and downs together with illness. Not prepared |
| tu_vi-menh-05 | 130 | Tử Vi | Tham Lang | M | READY | MX-01 | Tử Vi with Tham Lang in Mệnh at Mão/Dậu for Ất, Tân, Giáp or Canh stems: noble, but not lasting… |
| tu_vi-menh-06 | 131 | Tử Vi | Thiên Phủ | F | READY |  | Tử Vi with Thiên Phủ in Mệnh at Dần/Thân (stated as a strong seat) for Giáp, Canh, Đinh or Kỷ… |
| tu_vi-menh-07 | 132 | Tử Vi | Thất Sát | F | READY |  | Tử Vi with Thất Sát in Mệnh at Tị/Hợi for Ất or Mậu stems is graded a wealth-and-office pattern |
| tu_vi-menh-08 | 133 | Tử Vi | Thiên Tướng | F | READY |  | Tử Vi with Thiên Tướng in Mệnh at Thìn/Tuất for Ất, Kỷ, Giáp, Canh or Quý stems is graded a… |
| tu_vi-menh-09 | 134 | Tử Vi | Phá Quân | F | READY |  | Tử Vi with Phá Quân in Mệnh at Sửu/Mùi (stated as its temple seat) for Ất, Kỷ, Giáp, Canh, Đinh or… |
| tu_vi-menh-10 | 127 | Tử Vi | any | F | READY |  | Tử Vi sharing Mệnh with Lộc Tồn is called remarkable (奇特). A general favourable mark, no rank or… |
| tu_vi-menh-11 | 127 | Tử Vi | Phá Quân | U | READY |  | Tử Vi with Phá Quân in Mệnh makes a petty clerk (胥吏), i.e. a low administrative standing.… |
| tu_vi-menh-12 | 127 | Tử Vi | any | U | EXCL BLOCKED_OPERAND_BRIGHTNESS |  | Tử Vi not in its temple and without Tả Phù or Hữu Bật is an isolated sovereign (孤君), also a quiet… |
| tu_vi-menh-13 | 127 | Tử Vi | any | F | EXCL INSUFFICIENT_FORMATION |  | a multi-star meeting in the trines gives great wealth and rank. A formation; not prepared |
| tu_vi-menh-14 | 127 | Tử Vi | any | F | EXCL INSUFFICIENT_UNDEFINED_SET |  | with Kình/Đà/Hỏa/Linh clashing or combining, many auspicious stars still bring wealth; auspicious… |
| tu_vi-menh-15 | 127 | Tử Vi | any | F | EXCL SENSITIVITY_KIN_FERTILITY_AND_NO_SEX_OPERAND |  | a woman's chart meeting auspicious stars: refined, benefits husband and children. Not prepared |
| tu_vi-menh-16 | 137 | Tử Vi | any | U | READY | MX-04 | Tử Vi in Mệnh met by Kình/Đà/Hỏa/Linh suits only a monastic devotion (空門). A historical image of a… |
| tu_vi-menh-17 | 137 | Tử Vi | any | U | EXCL SENSITIVITY_DEATH |  | meeting two sát shortens life. Used only as a counter-condition (EXM-TV) |
| tu_vi-menh-18 | 138 | Tử Vi | any | M | READY | MX-02 | Tử Vi in Mệnh at Thìn/Tuất facing Phá Quân is rich but not noble, with an empty name (富而不貴).… |
| tu_vi-menh-19 | 138 | Tử Vi | Tham Lang | U | READY |  | Tử Vi meeting Tham Lang at Mão/Dậu: as an official, fails in duty (為臣失義). A traditional moral… |
| tu_vi-menh-20 | 139 | Tử Vi | Thất Sát | U | EXCL SENSITIVITY_HARM |  | Tử Vi with Thất Sát met by the four sát: not noble, deceit, isolation and injury.… |
| tu_vi-menh-21 | 274 | Tham Lang | Tham Lang | F | READY | MX-01 | Tham Lang with Tử Vi in Mệnh at Mão/Dậu for Ất, Tân or Kỷ stems is graded a wealth-and-office… |
| tu_vi-menh-22 | 274 | Tham Lang | Tham Lang | F | READY | MX-04 | Tham Lang with Tử Vi at Mão/Dậu seeing Hỏa Tinh is noble (見火星貴). Runs against the Tử Vi… |
| tu_vi-menh-23 | 316 | Thiên Tướng | Thiên Tướng | F | READY | MX-02 | Thiên Tướng with Tử Vi in Mệnh at Thìn/Tuất is graded a wealth-and-office pattern, with no stem… |
| tu_vi-menh-24 | 355 | Thất Sát | Thất Sát | F | READY |  | Thất Sát with Tử Vi in Mệnh at Tị/Hợi for Bính, Mậu or Nhâm stems is graded a wealth-and-office… |
| tu_vi-menh-25 | 372 | Phá Quân | Phá Quân | F | READY |  | Phá Quân with Tử Vi in Mệnh at Sửu/Mùi for Bính, Mậu or Ất stems is graded a wealth-and-office… |
| tu_vi-menh-26 | 406 | Văn Khúc | any | F | EXCL NO_REACHABLE_MATCH_FOUND |  | Văn Khúc in Mệnh at Tị/Dậu/Sửu (stated as its temple seats) meeting Tử Vi in the same palace, Tân… |

**Thiên Phủ · Mệnh**

| Id | Line | Entry | Pair | V | Class | Group | Short reading |
| --- | --- | --- | --- | --- | --- | --- | --- |
| thien_phu-menh-01 | 237 | Thiên Phủ | any | F | READY |  | Thiên Phủ in Mệnh at Dần, Ngọ, Tuất, Hợi, Mão or Mùi for Kỷ-year births is graded noble (貴格) |
| thien_phu-menh-02 | 237 | Thiên Phủ | any | F | READY |  | Thiên Phủ in Mệnh at Tị, Dậu or Sửu for Ất, Bính, Mậu or Tân stems is graded a civil-and-military… |
| thien_phu-menh-03 | 237 | Thiên Phủ | any | U | READY |  | Thiên Phủ in Mệnh at Hợi, Mão, Mùi, Thìn or Dậu for Giáp or Canh stems is not noble: a big start… |
| thien_phu-menh-04 | 238 | Thiên Phủ | Vũ Khúc | F | READY |  | Thiên Phủ with Vũ Khúc in Mệnh at Tí/Ngọ for Đinh, Kỷ or Quý stems: fortunate, a wealth-and-office… |
| thien_phu-menh-05 | 239 | Thiên Phủ | any | F | READY |  | Thiên Phủ in Mệnh at Mão (temple) or Dậu (strong) for Ất, Bính or Tân stems is graded a… |
| thien_phu-menh-06 | 240 | Thiên Phủ | Tử Vi | F | READY |  | Thiên Phủ with Tử Vi in Mệnh at Dần (temple) or Thân for Đinh or Kỷ stems is graded a… |
| thien_phu-menh-07 | 241 | Thiên Phủ | any | F | READY |  | Thiên Phủ in Mệnh at Tị/Hợi for Ất, Bính, Mậu or Tân stems is graded a wealth-and-office pattern |
| thien_phu-menh-08 | 242 | Thiên Phủ | Liêm Trinh | F | READY |  | Thiên Phủ with Liêm Trinh in Mệnh at Thìn/Tuất for Giáp, Canh or Nhâm stems is graded a… |
| thien_phu-menh-09 | 243 | Thiên Phủ | any | F | EXCL INSUFFICIENT_UNDEFINED_SET |  | Thiên Phủ in Mệnh at Sửu/Mùi with auspicious stars added is a wealth-and-office pattern. Undefined… |
| thien_phu-menh-10 | 184 | Vũ Khúc | Vũ Khúc | F | READY |  | Vũ Khúc with Thiên Phủ in Mệnh at Tí/Ngọ (strong seat) for Đinh, Kỷ or Canh stems is graded a… |
| thien_phu-menh-11 | 224 | Liêm Trinh | Liêm Trinh | F | READY |  | Liêm Trinh with Thiên Phủ in Mệnh at Thìn/Tuất for Giáp or Canh stems is graded a… |
| thien_phu-menh-12 | 246, 237 | Thiên Phủ | any | U | READY |  | Thiên Phủ in Mệnh with Kình/Đà/Hỏa/Linh meeting in the three directions: crafty, much toil (奸詐,… |
| thien_phu-menh-13 | 246 | Thiên Phủ | any | U | READY |  | Thiên Phủ with Địa Không or Địa Kiếp in Mệnh is not good; only a monastic life brings blessings.… |
| thien_phu-menh-14 | 237 | Thiên Phủ | any | F | EXCL BLOCKED_OPERAND_BRIGHTNESS |  | liking Tử Vi, Xương, Khúc, Tả, Hữu, Lộc Tồn, Khôi, Việt and Quyền/Lộc, in temple or strong it… |
| thien_phu-menh-15 | 245 | Thiên Phủ | any | F | EXCL INSUFFICIENT_FORMATION |  | Thiên Phủ guarding Mệnh with Quyền/Lộc and Khôi, Xương, Tả, Hữu meeting rises very high |
| thien_phu-menh-16 | 237, 248, 249 | Thiên Phủ | any | M | EXCL SENSITIVITY_KIN_FERTILITY_AND_NO_SEX_OPERAND |  | Female-chart prose and verses for Thiên Phủ (benefits husband and children; honours with Tử Vi in… |

**Tử Vi · Huynh Đệ**

| Id | Line | Entry | Pair | V | Class | Group | Short reading |
| --- | --- | --- | --- | --- | --- | --- | --- |
| tu_vi-huynh_de-01 | 554 | Tử Vi | any | M | EXCL DUPLICATE_OF_CLAIM |  | Tử Vi in Huynh Đệ gives the image of relying on an older sibling |
| tu_vi-huynh_de-02 | 554 | Tử Vi | Thiên Phủ | M | EXCL SENSITIVITY_KIN_COUNT |  | with Thiên Phủ, three siblings |
| tu_vi-huynh_de-03 | 554 | Tử Vi | Thiên Tướng | M | EXCL SENSITIVITY_KIN_COUNT |  | with Thiên Tướng, three or four siblings |
| tu_vi-huynh_de-04 | 554 | Tử Vi | Phá Quân | M | EXCL SENSITIVITY_KIN_COUNT |  | with Phá Quân, also three, or born of different mothers |
| tu_vi-huynh_de-05 | 554 | Tử Vi | any | M | EXCL SENSITIVITY_KIN_HARM |  | with the six sát, harm and discord among siblings |
| tu_vi-huynh_de-06 | 562 | Tham Lang | Tham Lang | M | EXCL SENSITIVITY_KIN_COUNT |  | with Tử Vi, three siblings |
| tu_vi-huynh_de-07 | 564 | Thiên Tướng | Thiên Tướng | M | EXCL SENSITIVITY_KIN_COUNT |  | with Tử Vi, three or four siblings |
| tu_vi-huynh_de-08 | 567 | Phá Quân | Phá Quân | M | EXCL SENSITIVITY_KIN_COUNT |  | with Tử Vi, two siblings |

**Thiên Phủ · Huynh Đệ**

| Id | Line | Entry | Pair | V | Class | Group | Short reading |
| --- | --- | --- | --- | --- | --- | --- | --- |
| thien_phu-huynh_de-01 | 560 | Thiên Phủ | any | M | EXCL SENSITIVITY_KIN_COUNT |  | Thiên Phủ in Huynh Đệ, five siblings |
| thien_phu-huynh_de-02 | 560 | Thiên Phủ | Tử Vi | M | EXCL SENSITIVITY_KIN_COUNT |  | with Tử Vi plus Tả/Hữu/Xương/Khúc, six or seven siblings |
| thien_phu-huynh_de-03 | 560 | Thiên Phủ | Liêm Trinh | M | EXCL SENSITIVITY_KIN_COUNT |  | with Liêm Trinh, three siblings |
| thien_phu-huynh_de-04 | 560 | Thiên Phủ | any | M | EXCL SENSITIVITY_KIN_COUNT |  | with the six sát, only two siblings |
| thien_phu-huynh_de-05 | 559 | Liêm Trinh | Liêm Trinh | M | EXCL SENSITIVITY_KIN_COUNT |  | with Thiên Phủ plus Tả/Hữu/Xương/Khúc, three siblings |

**Tử Vi · Phu Thê**

| Id | Line | Entry | Pair | V | Class | Group | Short reading |
| --- | --- | --- | --- | --- | --- | --- | --- |
| tu_vi-phu_the-01 | 577 | Tử Vi | alone | F | READY |  | Tử Vi alone in Phu Thê: a late betrothal, a union lasting into old age, a firm temperament… |
| tu_vi-phu_the-02 | 577 | Tử Vi | Thiên Phủ | F | READY |  | Tử Vi with Thiên Phủ in Phu Thê: a union lasting into old age (諧老). Traditional image only |
| tu_vi-phu_the-03 | 577 | Tử Vi | Thiên Tướng | M | EXCL INSUFFICIENT_REFERENT |  | with Thiên Tướng, young (referent unclear) |
| tu_vi-phu_the-04 | 588 | Thiên Tướng | Thiên Tướng | F | READY |  | Thiên Tướng with Tử Vi in Phu Thê: a union lasting into old age. Traditional image only |
| tu_vi-phu_the-05 | 577 | Tử Vi | Phá Quân | M | EXCL SENSITIVITY_KIN_HARM |  | with Phá Quân, harm (刑克) |
| tu_vi-phu_the-06 | 591 | Phá Quân | Phá Quân | M | EXCL SENSITIVITY_KIN_HARM |  | with Tử Vi, an older wife is suitable |
| tu_vi-phu_the-07 | 577 | Tử Vi | Tham Lang | M | EXCL SENSITIVITY_KIN_HARM |  | with Tham Lang and auspicious stars, harm is avoided |
| tu_vi-phu_the-08 | 586 | Tham Lang | Tham Lang | M | EXCL SENSITIVITY_KIN_HARM |  | with Tử Vi, only an older partner fits |
| tu_vi-phu_the-09 | 577 | Tử Vi | any | M | EXCL SENSITIVITY_KIN_HARM |  | with Kình/Đà/Hỏa/Linh, also harm |

**Thiên Phủ · Phu Thê**

| Id | Line | Entry | Pair | V | Class | Group | Short reading |
| --- | --- | --- | --- | --- | --- | --- | --- |
| thien_phu-phu_the-01 | 584 | Thiên Phủ | any | M | EXCL INSUFFICIENT_NO_OPERAND |  | Thiên Phủ, if generating, cherished, the husband ranked |
| thien_phu-phu_the-02 | 584 | Thiên Phủ | any | M | EXCL SENSITIVITY_KIN_HARM |  | with the six sát, marry late to avoid harm, then last |
| thien_phu-phu_the-03 | 583 | Liêm Trinh | Liêm Trinh | F | READY |  | Liêm Trinh with Thiên Phủ in Phu Thê: a union lasting into old age. The following "firm-tempered,… |
| thien_phu-phu_the-04 | 583 | Liêm Trinh | Liêm Trinh | M | EXCL SENSITIVITY_KIN_HARM |  | the firm-tempered one meets no harm |

**Tử Vi · Tài Bạch**

| Id | Line | Entry | Pair | V | Class | Group | Short reading |
| --- | --- | --- | --- | --- | --- | --- | --- |
| tu_vi-tai_bach-01 | 634 | Tử Vi | alone | F | READY | MX-06 | Tử Vi alone in Tài Bạch: granaries full, abundance (豐足倉箱). Applies only when none of the six sát… |
| tu_vi-tai_bach-02 | 634 | Tử Vi | Thiên Tướng | F | READY |  | Tử Vi with Thiên Tướng in Tài Bạch: money accumulates (蓄積) |
| tu_vi-tai_bach-03 | 648 | Thiên Tướng | Thiên Tướng | F | READY |  | Thiên Tướng with Tử Vi in Tài Bạch: wealth flows in suddenly (橫進) |
| tu_vi-tai_bach-04 | 635 | Tử Vi | Thiên Phủ | F | READY |  | Tử Vi with Thiên Phủ in Tài Bạch: wealthy and conserving for life |
| tu_vi-tai_bach-05 | 635 | Tử Vi | Thiên Phủ | F | READY |  | Tử Vi with Thiên Phủ in Tài Bạch, Tả Phù or Hữu Bật added: an official in charge of wealth (財富之官) |
| tu_vi-tai_bach-06 | 635 | Tử Vi | Thất Sát | F | EXCL INSUFFICIENT_UNDEFINED_SET |  | Tử Vi with Thất Sát and auspicious stars: sudden wealth |
| tu_vi-tai_bach-07 | 634 | Tử Vi | Phá Quân | F | EXCL DUPLICATE_OF_CLAIM |  | Tử Vi with Phá Quân in Tài Bạch: hard first, easy later |
| tu_vi-tai_bach-08 | 652 | Phá Quân | Phá Quân | F | READY |  | Phá Quân with Tử Vi in Tài Bạch: money goes first and comes later (先去後生). Same delayed shape as… |
| tu_vi-tai_bach-09 | 645 | Tham Lang | Tham Lang | F | READY |  | Tham Lang with Tử Vi in Tài Bạch keeps what is already established, and the household grows richer… |
| tu_vi-tai_bach-10 | 634 | Tử Vi | any | U | EXCL DUPLICATE_OF_CLAIM | MX-06 | Tử Vi with any of the six sát in Tài Bạch: not prosperous (不旺) |

**Thiên Phủ · Tài Bạch**

| Id | Line | Entry | Pair | V | Class | Group | Short reading |
| --- | --- | --- | --- | --- | --- | --- | --- |
| thien_phu-tai_bach-01 | 643 | Thiên Phủ | alone | F | READY | MX-07 | Thiên Phủ alone in Tài Bạch: well provided for (富足) |
| thien_phu-tai_bach-02 | 643 | Thiên Phủ | any | U | READY | MX-07 | Thiên Phủ in Tài Bạch with any of the six sát: success and failure alternate (有成敗) |
| thien_phu-tai_bach-03 | 643 | Thiên Phủ | Tử Vi | F | READY |  | Thiên Phủ with Tử Vi in Tài Bạch: great accumulation (巨積) |
| thien_phu-tai_bach-04 | 643 | Thiên Phủ | Liêm Trinh | F | EXCL BLOCKED_OPERAND_BRIGHTNESS |  | Thiên Phủ with Liêm Trinh in Tài Bạch, Quyền/Lộc added: a wealthy, lavish household head. Only Hóa… |
| thien_phu-tai_bach-05 | 643 | Thiên Phủ | Vũ Khúc | F | READY |  | Thiên Phủ with Vũ Khúc in Tài Bạch, Quyền/Lộc added: a wealthy, lavish household head. Hóa Quyền… |

**Tử Vi · Thiên Di**

| Id | Line | Entry | Pair | V | Class | Group | Short reading |
| --- | --- | --- | --- | --- | --- | --- | --- |
| tu_vi-thien_di-01 | 688 | Tử Vi | alone | F | READY |  | Tử Vi alone in Thiên Di with Tả Phù or Hữu Bật: away from home, noble patrons support and fortune… |
| tu_vi-thien_di-02 | 688 | Tử Vi | Thiên Phủ | F | READY |  | Tử Vi with Thiên Phủ in Thiên Di: comings and goings go smoothly (出入通達) |
| tu_vi-thien_di-03 | 688 | Tử Vi | Thiên Tướng | F | READY |  | Tử Vi with Thiên Tướng in Thiên Di: makes money away from home |
| tu_vi-thien_di-04 | 688 | Tử Vi | Phá Quân | M | EXCL SOURCE_CONFLICT_ON_EVERY_POSITIVE | MX-08 | Tử Vi with Phá Quân in Thiên Di: favoured by nobles, short of support from lesser people |
| tu_vi-thien_di-05 | 700 | Thất Sát | Thất Sát | F | READY |  | Thất Sát with Tử Vi in Thiên Di: away from home, most aims are realised (多遂誌) |
| tu_vi-thien_di-06 | 698 | Thiên Tướng | Thiên Tướng | F | READY |  | Thiên Tướng with Tử Vi in Thiên Di: auspicious and favourable (吉利) |
| tu_vi-thien_di-07 | 688 | Tử Vi | any | U | READY |  | Tử Vi in Thiên Di with any of the six sát: unsettled away from home (在外不安…) |

**Thiên Phủ · Thiên Di**

| Id | Line | Entry | Pair | V | Class | Group | Short reading |
| --- | --- | --- | --- | --- | --- | --- | --- |
| thien_phu-thien_di-01 | 694 | Thiên Phủ | alone | F | READY |  | Thiên Phủ alone in Thiên Di: away from home, meets noble patrons who support it. The entry has no… |
| thien_phu-thien_di-02 | 694 | Thiên Phủ | Tử Vi | F | READY |  | Thiên Phủ with Tử Vi in Thiên Di: fortune rises (發福) |
| thien_phu-thien_di-03 | 694 | Thiên Phủ | Liêm Trinh | F | READY |  | Thiên Phủ with Liêm Trinh in Thiên Di: takes wealth amid bustle and becomes a great merchant (作巨商) |
| thien_phu-thien_di-04 | 694 | Thiên Phủ | Vũ Khúc | F | EXCL SOURCE_CONFLICT_ON_EVERY_POSITIVE | MX-09 | Thiên Phủ with Vũ Khúc in Thiên Di: takes wealth amid bustle and becomes a great merchant |

**Tử Vi · Nô Bộc**

| Id | Line | Entry | Pair | V | Class | Group | Short reading |
| --- | --- | --- | --- | --- | --- | --- | --- |
| tu_vi-no_boc-01 | 713 | Tử Vi | alone | F | READY |  | Tử Vi alone in Nô Bộc: servants in rows and capable; they make the master prosper and generate… |
| tu_vi-no_boc-02 | 713 | Tử Vi | Phá Quân | F | READY | MX-10 | Tử Vi with Phá Quân in Nô Bộc: hard at first, later attracts servants. Conflicts with the Phá Quân… |
| tu_vi-no_boc-03 | 713 | Tử Vi | Thiên Tướng | F | READY |  | Tử Vi with Thiên Tướng in Nô Bộc: capable servants (得力) |
| tu_vi-no_boc-04 | 726 | Phá Quân | Phá Quân | F | READY | MX-10 | Phá Quân with Tử Vi in Nô Bộc: capable servants. Conflicts with the Tử Vi entry (hard first, later) |
| tu_vi-no_boc-05 | 723 | Thiên Tướng | Thiên Tướng | F | READY |  | Thiên Tướng with Tử Vi in Nô Bộc: many servants |
| tu_vi-no_boc-06 | 721 | Tham Lang | Tham Lang | F | EXCL INSUFFICIENT_TEXT |  | Tham Lang with Tử Vi in Nô Bộc (text unclear: probably has servants) |
| tu_vi-no_boc-07 | 713 | Tử Vi | any | U | READY |  | Tử Vi in Nô Bộc with Kình/Đà/Hỏa/Linh: servants lack strength (欠力) |
| tu_vi-no_boc-08 | 713 | Tử Vi | any | U | READY |  | Tử Vi in Nô Bộc with Địa Không or Địa Kiếp: resentment, servants run away |

**Thiên Phủ · Nô Bộc**

| Id | Line | Entry | Pair | V | Class | Group | Short reading |
| --- | --- | --- | --- | --- | --- | --- | --- |
| thien_phu-no_boc-01 | 719 | Thiên Phủ | alone | F | READY |  | Thiên Phủ alone in Nô Bộc: capable servants; one call, a hundred answers (一呼百諾) |
| thien_phu-no_boc-02 | 719 | Thiên Phủ | Tử Vi | F | READY |  | Thiên Phủ with Tử Vi in Nô Bộc: servants help the master's house |
| thien_phu-no_boc-03 | 719 | Thiên Phủ | Vũ Khúc | F | READY |  | Thiên Phủ with Vũ Khúc in Nô Bộc: has servants |
| thien_phu-no_boc-04 | 716 | Vũ Khúc | Vũ Khúc | F | READY |  | Vũ Khúc with Thiên Phủ in Nô Bộc: many servants |
| thien_phu-no_boc-05 | 719 | Thiên Phủ | any | U | READY |  | Thiên Phủ in Nô Bộc with any of the six sát: servants often turn on the master and run away |

**Tử Vi · Quan Lộc**

| Id | Line | Entry | Pair | V | Class | Group | Short reading |
| --- | --- | --- | --- | --- | --- | --- | --- |
| tu_vi-quan_loc-01 | 738 | Tử Vi | any | F | EXCL BLOCKED_OPERAND_BRIGHTNESS |  | Tử Vi in temple or strong in Quan Lộc meeting Tả, Hữu, Xương, Khúc, Khôi, Việt: rank up to marquis… |
| tu_vi-quan_loc-02 | 738 | Tử Vi | any | U | READY |  | Tử Vi in Quan Lộc with Kình/Đà/Hỏa/Linh: ordinary (平常) |
| tu_vi-quan_loc-03 | 738 | Tử Vi | Thiên Phủ | F | READY |  | Tử Vi with Thiên Phủ in Quan Lộc: power and rank, fame and gain both complete |
| tu_vi-quan_loc-04 | 738 | Tử Vi | Thiên Tướng | F | READY |  | Tử Vi with Thiên Tướng in Quan Lộc: power and rank at home and abroad, upright (清正) |
| tu_vi-quan_loc-05 | 750 | Thiên Tướng | Thiên Tướng | F | READY |  | Thiên Tướng with Tử Vi in Quan Lộc: power and rank (權貴) |
| tu_vi-quan_loc-06 | 738 | Tử Vi | Phá Quân | M | READY | MX-15 | Tử Vi with Phá Quân in Quan Lộc: finds a footing amid bustle (鬧中安身) |
| tu_vi-quan_loc-07 | 754 | Phá Quân | Phá Quân | F | READY | MX-15 | Phá Quân with Tử Vi in Quan Lộc: name and reputation spread (名振揚) |
| tu_vi-quan_loc-08 | 747 | Tham Lang | Tham Lang | F | READY |  | Tham Lang with Tử Vi in Quan Lộc: civil or military office, considerable power |

**Thiên Phủ · Quan Lộc**

| Id | Line | Entry | Pair | V | Class | Group | Short reading |
| --- | --- | --- | --- | --- | --- | --- | --- |
| thien_phu-quan_loc-01 | 745 | Thiên Phủ | any | F | EXCL BLOCKED_OPERAND_BRIGHTNESS |  | Thiên Phủ in temple in Quan Lộc: good for civil and military paths; without the sát and Không/Hao,… |
| thien_phu-quan_loc-02 | 745 | Thiên Phủ | Tử Vi | F | READY |  | Thiên Phủ with Tử Vi in Quan Lộc: civil and military renown |
| thien_phu-quan_loc-03 | 745 | Thiên Phủ | Liêm Trinh | F | READY |  | Thiên Phủ with Liêm Trinh in Quan Lộc: power and rank (權貴) |
| thien_phu-quan_loc-04 | 744 | Liêm Trinh | Liêm Trinh | F | READY |  | Liêm Trinh with Thiên Phủ (or Thiên Tướng) in Quan Lộc: robed in brocade, wealthy and honoured |
| thien_phu-quan_loc-05 | 745 | Thiên Phủ | Vũ Khúc | F | EXCL BLOCKED_OPERAND_BRIGHTNESS |  | Thiên Phủ with Vũ Khúc in Quan Lộc: power and rank |

**Tử Vi · Điền Trạch**

| Id | Line | Entry | Pair | V | Class | Group | Short reading |
| --- | --- | --- | --- | --- | --- | --- | --- |
| tu_vi-dien_trach-01 | 766 | Tử Vi | alone | F | READY |  | Tử Vi alone in Điền Trạch: property flourishes, self-acquired and thriving |
| tu_vi-dien_trach-02 | 766 | Tử Vi | Phá Quân | U | READY | MX-11 | Tử Vi with Phá Quân in Điền Trạch: leaves the ancestral estate (退祖). Conflicts with the Phá Quân… |
| tu_vi-dien_trach-03 | 779 | Phá Quân | Phá Quân | F | READY | MX-11 | Phá Quân with Tử Vi in Điền Trạch: has a ready-made family estate (見成家業). Conflicts with the Tử Vi… |
| tu_vi-dien_trach-04 | 766 | Tử Vi | Thiên Tướng | F | READY | MX-16 | Tử Vi with Thiên Tướng in Điền Trạch: has a ready-made family estate. The trailing phrase about… |
| tu_vi-dien_trach-05 | 777 | Thiên Tướng | Thiên Tướng | F | READY | MX-16 | Thiên Tướng with Tử Vi in Điền Trạch: self-acquired property |
| tu_vi-dien_trach-06 | 775 | Tham Lang | Tham Lang | F | READY |  | Tham Lang with Tử Vi in Điền Trạch: has an ancestral estate (有祖業) |

**Thiên Phủ · Điền Trạch**

| Id | Line | Entry | Pair | V | Class | Group | Short reading |
| --- | --- | --- | --- | --- | --- | --- | --- |
| thien_phu-dien_trach-01 | 773 | Thiên Phủ | alone | F | READY |  | Thiên Phủ alone in Điền Trạch: fields flourish; keeps the ancestral estate and acquires more,… |
| thien_phu-dien_trach-02 | 773 | Thiên Phủ | Tử Vi | F | READY |  | Thiên Phủ with Tử Vi in Điền Trạch: great wealth (大富) |
| thien_phu-dien_trach-03 | 773 | Thiên Phủ | Liêm Trinh | F | READY |  | Thiên Phủ with Liêm Trinh in Điền Trạch: keeps the ancestral estate, which flourishes (守祖業) |
| thien_phu-dien_trach-04 | 772 | Liêm Trinh | Liêm Trinh | F | READY |  | Liêm Trinh with Thiên Phủ in Điền Trạch: keeps a ready-made family estate |
| thien_phu-dien_trach-05 | 773 | Thiên Phủ | Vũ Khúc | F | READY |  | Thiên Phủ with Vũ Khúc in Điền Trạch: keeps the ancestral estate, which flourishes (守祖業) |
| thien_phu-dien_trach-06 | 770 | Vũ Khúc | Vũ Khúc | F | READY |  | Vũ Khúc with Thiên Phủ in Điền Trạch: keeps a ready-made family estate |

**Tử Vi · Phúc Đức**

| Id | Line | Entry | Pair | V | Class | Group | Short reading |
| --- | --- | --- | --- | --- | --- | --- | --- |
| tu_vi-phuc_duc-01 | 790 | Tử Vi | alone | F | READY |  | Tử Vi alone in Phúc Đức: rich in blessings, enjoys ease and comfort. Hỏa Tinh is excluded through… |
| tu_vi-phuc_duc-02 | 790 | Tử Vi | Thiên Phủ | F | READY |  | Tử Vi with Thiên Phủ in Phúc Đức: auspicious for life (終身獲吉) |
| tu_vi-phuc_duc-03 | 790 | Tử Vi | Thiên Tướng | F | READY |  | Tử Vi with Thiên Tướng in Phúc Đức: auspicious for life |
| tu_vi-phuc_duc-04 | 790 | Tử Vi | Phá Quân | U | READY | MX-12 | Tử Vi with Phá Quân in Phúc Đức: mind and body toil, no ease. Conflicts with the Phá Quân entry… |
| tu_vi-phuc_duc-05 | 805 | Phá Quân | Phá Quân | F | READY | MX-12 | Phá Quân with Tử Vi in Phúc Đức: at ease and content (安樂). Conflicts with the Tử Vi entry (toil) |
| tu_vi-phuc_duc-06 | 790 | Tử Vi | Thiên Cơ | F | EXCL STRUCTURALLY_UNSATISFIABLE |  | Tử Vi with Thiên Cơ in Phúc Đức: enjoys blessings for life |
| tu_vi-phuc_duc-07 | 802 | Thiên Tướng | Thiên Tướng | F | READY |  | Thiên Tướng with Tử Vi in Phúc Đức: happy (快樂) |
| tu_vi-phuc_duc-08 | 800 | Tham Lang | Tham Lang | F | EXCL SOURCE_CONFLICT_ON_EVERY_POSITIVE | MX-13 | Tham Lang with Tử Vi in Phúc Đức: happy in the late years |
| tu_vi-phuc_duc-09 | 804 | Thất Sát | Thất Sát | F | EXCL SOURCE_CONFLICT_ON_EVERY_POSITIVE | MX-13 | Thất Sát with Tử Vi in Phúc Đức: toil first, ease later; contentment only in the last years |

**Thiên Phủ · Phúc Đức**

| Id | Line | Entry | Pair | V | Class | Group | Short reading |
| --- | --- | --- | --- | --- | --- | --- | --- |
| thien_phu-phuc_duc-01 | 798 | Thiên Phủ | alone | F | READY |  | Thiên Phủ alone in Phúc Đức: calm, enjoys blessings |
| thien_phu-phuc_duc-02 | 798 | Thiên Phủ | Tử Vi | F | READY |  | Thiên Phủ with Tử Vi in Phúc Đức: happy |
| thien_phu-phuc_duc-03 | 798 | Thiên Phủ | Liêm Trinh | M | READY | MX-14 | Thiên Phủ with Liêm Trinh in Phúc Đức: body at ease, mind busy. Conflicts with the Liêm Trinh… |
| thien_phu-phuc_duc-04 | 797 | Liêm Trinh | Liêm Trinh | F | READY | MX-14 | Liêm Trinh with Thiên Phủ in Phúc Đức: comfortable, without worries (安樂無憂) |
| thien_phu-phuc_duc-05 | 798 | Thiên Phủ | Vũ Khúc | F | EXCL BLOCKED_OPERAND_BRIGHTNESS |  | Thiên Phủ with Vũ Khúc in Phúc Đức: harder in early years, at ease and blessed from middle age on |
| thien_phu-phuc_duc-06 | 798 | Thiên Phủ | any | U | READY |  | Thiên Phủ in Phúc Đức with any of the six sát or a Hao star: days pass in toil (勞苦過日). The Kỵ… |

## 4. Exclusions

| Reason | Count | Typical cases |
| --- | ---: | --- |
| SENSITIVITY_KIN_COUNT | 11 | Every Huynh Đệ sibling count (both stars, co-host entries) |
| SENSITIVITY_KIN_HARM | 8 | Phu Thê harm tails and the remedies that presuppose them (older wife, late marriage to avoid harm) |
| BLOCKED_OPERAND_BRIGHTNESS | 7 | Tử Vi isolated sovereign (不入廟); Quan Lộc temple openings of both stars; Liêm Phủ 權祿 in Tài Bạch; Vũ Phủ in Quan Lộc and Phúc Đức (the co-host entry is keyed to its grade). Each records the W2 grade hint. |
| SOURCE_CONFLICT_ON_EVERY_POSITIVE | 4 | Tử Phá and Vũ Phủ in Thiên Di (the co-host opening runs against); Tử Tham and Tử Sát in Phúc Đức (delayed against Tử Vi's undelayed opening) |
| DUPLICATE_OF_CLAIM | 3 | Huynh Đệ opening (#12), Tài Bạch Tử Phá (#6), Tài Bạch tail (#2) |
| INSUFFICIENT_* | 8 | Formations (三合嘉會, the Thiên Phủ verse), undefined sets (吉多, 加吉, 加吉星), the 年少 referent, 相生, the predicate-less 之奴婢 |
| SENSITIVITY_HEALTH / DEATH / HARM | 3 | Ngọ Bính/Mậu 帶疾; the L137 lifespan verse; the L139 injury verse (the last two are counter-conditions) |
| SENSITIVITY_KIN_FERTILITY_AND_NO_SEX_OPERAND | 2 | The female-chart clauses of both stars |
| STRUCTURALLY_UNSATISFIABLE | 1 | 天機同 inside the Tử Vi Phúc Đức entry (Worker A CSI-D-068) |
| NO_REACHABLE_MATCH_FOUND | 1 | Văn Khúc with Tử Vi, Tân stem (L406): met on 228 of 161,280 searched charts, always withheld by EXM-TV |

**Policy-blocked contexts** (`blockedContexts`, never candidates): Tử Tức (fertility), Tật Ách (health) and Phụ Mẫu (kin harm), for both stars, with the prior MPC record ids.

## 5. Groups and precedence

No source precedence was invented. The four precedence modes:

- **REPORT_BOTH_WITH_CONFLICT:** two explicit clauses disagree; the resolver reports both with the conflict. An MX group holds only members that oppose each other. Where several agreeing lines oppose one line, the agreeing lines share an AG group and each declares a `SOURCE_CONFLICT` dispute against the opposing entry. The resolver then reports an explained OPPOSITE_VALENCE conflict, also REPORT_BOTH_WITH_CONFLICT, and never a conflict between agreeing tables. Entries carry `mutualExclusionGroup` and the boardVerdict proposal `CONTESTED`.
- **SOURCE_TAIL_EXCLUSION:** the source writes the tail as the exception of the same entry, so the opening candidate excludes the tail trigger and the two are disjoint.
- **CO1_WITHHOLD:** a co-host's generic clause runs against a pair clause on every positive; the candidate is EXCLUDED.
- **FAIL_CLOSED_EXCLUSION:** where a favourable branch-table line meets a counter-verse (MX-04, AG-02/CSI-D-003), the favourable line is withheld on the trigger. This is not a ruling that the verse prevails; the verse candidate (when prepared) is still reported.

Worker A's hard disputes for Tử Vi map as follows:

- Tử Phá: CSI-D-001 is AG-19 (L134 and L372 agree) with declared disputes against the L127 clerk line; CSI-D-057 is MX-11 and CSI-D-063 is MX-12. CSI-D-022 (Huynh Đệ) and CSI-D-070 (Phụ Mẫu) are excluded.
- Tử Sát: CSI-D-003 is AG-02 plus a fail-closed exclusion.
- CSI-D-002 is MX-02, which holds the L138 verse and L316. L133 agrees with L316 (AG-21) and declares its dispute against L138.
- CSI-D-004 is MX-01 (L130 against L274). The L138 minister verse declares its opposition to L274 through a dispute.

The one hard Thiên Phủ dispute, CSI-D-011, is AG-20 (L242 and L224 agree) with declared disputes against the L237 prose. A conflict is therefore reported at Thìn with Giáp/Canh, never at Tuất.

| Group | Kind | Precedence | Members | Matrix | Axis |
| --- | --- | --- | --- | --- | --- |
| MX-01 | mutual exclusion | REPORT_BOTH_WITH_CONFLICT | tu_vi-menh-05, tu_vi-menh-21 | CSI-D-004 | durability and character |
| MX-02 | mutual exclusion | REPORT_BOTH_WITH_CONFLICT | tu_vi-menh-18, tu_vi-menh-23 | CSI-D-002 | office versus rich-not-noble |
| MX-04 | mutual exclusion | REPORT_BOTH_WITH_CONFLICT | tu_vi-menh-16, tu_vi-menh-22 | – | Hỏa Tinh with Tham Lang |
| MX-06 | mutual exclusion | SOURCE_TAIL_EXCLUSION | tu_vi-tai_bach-01, tu_vi-tai_bach-10, claim tai-bach-tu-vi-four-adverse-host | – | abundance versus not prosperous |
| MX-07 | mutual exclusion | SOURCE_TAIL_EXCLUSION | thien_phu-tai_bach-01, thien_phu-tai_bach-02 | – | well provided versus success and failure |
| MX-08 | mutual exclusion | CO1_WITHHOLD | tu_vi-thien_di-04 | – | noble favour versus unrest abroad |
| MX-09 | mutual exclusion | CO1_WITHHOLD | thien_phu-thien_di-04 | – | great merchant versus little income |
| MX-10 | mutual exclusion | REPORT_BOTH_WITH_CONFLICT | tu_vi-no_boc-02, tu_vi-no_boc-04 | – | timing |
| MX-11 | mutual exclusion | REPORT_BOTH_WITH_CONFLICT | tu_vi-dien_trach-02, tu_vi-dien_trach-03 | CSI-D-057 | origin of the estate |
| MX-12 | mutual exclusion | REPORT_BOTH_WITH_CONFLICT | tu_vi-phuc_duc-04, tu_vi-phuc_duc-05 | CSI-D-063 | ease |
| MX-13 | mutual exclusion | CO1_WITHHOLD | tu_vi-phuc_duc-08, tu_vi-phuc_duc-09 | – | timing |
| MX-14 | mutual exclusion | REPORT_BOTH_WITH_CONFLICT | thien_phu-phuc_duc-03, thien_phu-phuc_duc-04 | CSI-D-066 | worry |
| AG-19 | agreement | – | tu_vi-menh-09, tu_vi-menh-25 | CSI-D-001 | stem lists |
| AG-20 | agreement | – | thien_phu-menh-08, thien_phu-menh-11 | CSI-D-011 | stem lists |
| AG-21 | agreement | – | tu_vi-menh-08, tu_vi-menh-23 | – | stem lists |
| AG-01 | agreement | – | tu_vi-menh-06, thien_phu-menh-06 | CSI-D-005 | stem lists |
| AG-02 | agreement | – | tu_vi-menh-07, tu_vi-menh-24 | CSI-D-003 | stem lists |
| AG-03 | agreement | – | thien_phu-menh-04, thien_phu-menh-10 | CSI-D-020 | stem lists |
| AG-04 | agreement | – | tu_vi-tai_bach-02, tu_vi-tai_bach-03 | CSI-D-034 | shape of the favourable verdict |
| AG-05 | agreement | – | tu_vi-tai_bach-04, tu_vi-tai_bach-05, thien_phu-tai_bach-03 | CSI-D-037 | – |
| AG-06 | agreement | – | tu_vi-thien_di-02, thien_phu-thien_di-02 | – | – |
| AG-07 | agreement | – | tu_vi-thien_di-03, tu_vi-thien_di-06 | – | – |
| AG-08 | agreement | – | tu_vi-no_boc-03, tu_vi-no_boc-05 | – | – |
| AG-09 | agreement | – | thien_phu-no_boc-03, thien_phu-no_boc-04 | – | – |
| AG-10 | agreement | – | tu_vi-quan_loc-03, thien_phu-quan_loc-02 | – | – |
| AG-11 | agreement | – | tu_vi-quan_loc-04, tu_vi-quan_loc-05 | – | – |
| MX-15 | mutual exclusion | REPORT_BOTH_WITH_CONFLICT | tu_vi-quan_loc-06, tu_vi-quan_loc-07 | CSI-D-053 | strength of the verdict |
| AG-13 | agreement | – | thien_phu-quan_loc-03, thien_phu-quan_loc-04 | – | – |
| MX-16 | mutual exclusion | REPORT_BOTH_WITH_CONFLICT | tu_vi-dien_trach-04, tu_vi-dien_trach-05 | CSI-D-058 | origin of the estate |
| AG-15 | agreement | – | thien_phu-dien_trach-03, thien_phu-dien_trach-04 | – | – |
| AG-16 | agreement | – | thien_phu-dien_trach-05, thien_phu-dien_trach-06 | – | – |
| AG-17 | agreement | – | tu_vi-phuc_duc-02, thien_phu-phuc_duc-02 | – | – |
| AG-18 | agreement | – | tu_vi-phuc_duc-03, tu_vi-phuc_duc-07 | – | – |

## 6. Overlaps with existing claims and candidates

| Target | Pilot candidates | Relation |
| --- | --- | --- |
| #1 `interp-tu-phu-dong-cung-giap-menh` (Tân Biên, Giáp, quarantined by B3-ADJ-v1-020) | tu_vi-menh-06, thien_phu-menh-06 | REFINES: separate J2 lines with graded labels; claim #1's wording is not reused (DSP-26) |
| #2 `interp-quanshu-tai-bach-tu-vi-four-adverse-host` (+ B3-ADJ-v1-001) | tu_vi-tai_bach-01, -02, -10 | -01 and -02 REFINE (the opening and co-host branches, disjoint from the tail by exclusion); -10 DUPLICATES (excluded) |
| #6 `interp-quanshu-tai-tuvi-pha-quan-host` | tu_vi-tai_bach-07, -08 | -07 DUPLICATES (excluded); -08 REFINES (the Phá Quân entry witness, same delayed shape, adds the six-sát exclusion) |
| #12 `interp-quanshu-huynh-de-tu-vi-host` (+ B3-ADJ-v1-004) | tu_vi-huynh_de-01 | DUPLICATES (excluded) |
| #14 `interp-quanshu-phu-the-thien-tuong-host` (+ B3-ADJ-v1-006) | tu_vi-phu_the-04 | REFINES: the Tử Vi co-host branch claim #14 leaves unevaluated; compatible |
| DE-P2-05 (B3-DC-v1-007, Kình Dương at the four tombs in Tài Bạch) | tu_vi-tai_bach-01, thien_phu-tai_bach-02 | CONFLICTS, already disjoint: DE-P2-05 withholds Tử Vi/Thiên Phủ co-hosts by CO-1, and these exclude Kình at the four tombs. Declared as a `SOURCE_CONFLICT` dispute against `DE-P2-05`. |
| DE-P2-12, DE-P2-16 (Quan Lộc minor stars with Tử Vi in tam phương) | companion mentions | Host is another star; not pilot candidates |

## 7. Disputes and school variants

**Tứ Hóa.** The engine registers five tables (RUNTIME_ENGINE, MING_W1_AI, QING_WS2, T1_TANBIEN, IZTRO_DOC). They disagree only on four cells: Canh Khoa, Canh Kỵ, Tân Quyền and Nhâm Khoa.

- **Tử Vi** is never in a disagreeing cell: Khoa at Ất and Quyền at Nhâm are determinate.
- **Thiên Phủ** carries a transformation only in the 全書 Nhâm Khoa cell (DSP-01), so its Mệnh and Tài Bạch entries declare `tu_hoa: DISPUTED` and a `SCHOOL_VARIANT` dispute.
- **Thiên Tướng Kỵ at Canh** (Ming) makes the Tử Tướng exclusions with a 忌 trigger UNRESOLVED for Canh-year charts (DSP-02). This covers Tài Bạch (-02, -03), Phu Thê (-04) and Nô Bộc (-03, -05).
- **權祿 at L643** may read 祿 as Hóa Lộc or as Lộc Tồn; the Vũ Phủ condition takes the intersection (DSP-35).

The `leafTestVectors` in `schoolProfiles` give Worker C and Worker D fixed expectations.

| Dispute | Kind | Topic | Chosen form | Affects |
| --- | --- | --- | --- | --- |
| DSP-01 | SCHOOL_VARIANT_TU_HOA | Nhâm-year Hóa Khoa: Thiên Phủ (全書: Qing WS2, Ming W1-K AI reading) or Tả Phù (runtime table, iztro, Tân Biên). | Registered tables (RUNTIME_ENGINE, MING_W1_AI, QING_WS2, T1_TANBIEN, IZTRO_DOC): tu_hoa(…,"hoa_khoa") is UNRESOLVED (TU_HOA_SCHOOL_VARIANT) for Thiên Phủ and for Tả Phù… | thien_phu-menh-08 |
| DSP-02 | SCHOOL_VARIANT_TU_HOA | Canh-year Hóa Khoa and Hóa Kỵ in the Ming W1-K AI reading (Thiên Đồng Khoa, Thiên Tướng Kỵ) against every other witness (Thái Âm Khoa, Thiên Đồng Kỵ). | MING_W1_AI is a registered engine table, so tu_hoa(thien_tuong,"hoa_ky") and tu_hoa(thien_dong,"hoa_ky") are UNRESOLVED at Canh, and Thái Âm/Thiên Đồng Khoa likewise.… | context |
| DSP-03 | SCHOOL_VARIANT_TU_HOA | Tân-year Hóa Quyền: Thái Dương (most witnesses) or Thiên Lương (Tân Biên text layer). | The engine abstains on Tân Quyền (T1 reading, a probable typo). No pilot leaf tests Quyền at Tân (Vũ Khúc Quyền is Canh), so the pilot is unaffected. | context |
| DSP-04 | SOURCE_ATTRIBUTE | Thiên Phủ governs Tài Bạch and Điền Trạch, or Tài Bạch only (star-library-v2: MULTIPLE_VALID_PROFILES). | Context only; no candidate depends on it. | thien_phu-tai_bach-01, thien_phu-dien_trach-01 |
| DSP-05 | CROSS_TEXT | IZQA lists Huynh Đệ and Nô Bộc among the four weak palaces for Tử Vi (toil, no achievement), against the favourable J2 openings. | IZQA has no registered edition: recorded, never encoded. The J2 candidates stand; Worker E must not present the J2 image as the only reading. | tu_vi-huynh_de-01, tu_vi-no_boc-01 |
| DSP-06 | CROSS_TEXT | IZQA grades Thiên Phủ: Tài Bạch and Điền Trạch temple-happy; Nô Bộc weak; Huynh Đệ ordinary. | Recorded only. It supports the Tài Bạch and Điền Trạch openings and runs against the Nô Bộc opening. | thien_phu-huynh_de-01, thien_phu-tai_bach-01, thien_phu-no_boc-01 |
| DSP-07 | CROSS_TEXT | Clerk (胥吏) trigger: J2 L127 has Phá Quân co-host; IZQA has the 囚 star (Liêm Trinh) without Tả/Hữu. | J2 trigger encoded; IZQA recorded. | tu_vi-menh-11 |
| DSP-08 | CROSS_TEXT | Isolated sovereign: J2 L127 needs not-in-temple and no Tả/Hữu; IZQA needs only no Tả/Hữu. | J2 form kept (brightness-blocked, EXCLUDED). | tu_vi-menh-12 |
| DSP-09 | CROSS_TEXT | IZQA: Phúc Đức is a weak palace for Tử Vi in a man's chart and temple-happy in a woman's. | Recorded only; no sex operand. | tu_vi-phuc_duc-01 |
| DSP-10 | READING | Identity of the two sát (二殺) in the L137 lifespan verse. | The verse is EXCLUDED (death); Worker A records the Tử Vi with Thất Sát slice as CSI-D-003 (L139 against L132/L355), which the pilot resolves fail-closed: the… | tu_vi-menh-07, tu_vi-menh-17 |
| DSP-11 | ZONE | Zone of meeting verbs (會, 相會, 沖合, 遇): host only, host and opposite, or tam phương. | B3-ADJ-v1-016: host presence is a sufficient gate. Positive conditions use the host; exclusions EXCLUDE on host presence and are UNRESOLVED when the trigger sits only… | tu_vi-menh-16, tu_vi-menh-22, thien_phu-menh-12 |
| DSP-12 | READING | Pair lists (左右, 空劫, 權祿, 昌曲): any member or both. | Disjunctive, as claim #2 and B3-ADJ-v1-001 read the sát list. Kình and Đà, and Hóa Lộc and Hóa Quyền on Vũ Khúc, can never co-occur, so a conjunctive reading is… | thien_phu-menh-13, tu_vi-tai_bach-05, thien_phu-tai_bach-05, tu_vi-thien_di-01 |
| DSP-13 | ATTACHMENT | L635 "with Tả/Hữu, an official of wealth": attached to the Thiên Phủ sub-clause or to Tử Vi in general. | Intersection of both readings: Tử Vi with Thiên Phủ and Tả Phù or Hữu Bật. | tu_vi-tai_bach-05 |
| DSP-14 | READING | L577 性剛: the native, the spouse or the marriage. | Meaning summary leaves the referent unstated. | tu_vi-phu_the-01 |
| DSP-15 | READING | L577 年少 (with Thiên Tướng): married young, or a younger spouse. | Candidate EXCLUDED (insufficient referent). | tu_vi-phu_the-03 |
| DSP-16 | TEXT | L694 punctuation 扶，持同紫微: read 扶持，同紫微 (support; with Tử Vi, fortune). | Repunctuated reading used for both Thiên Phủ Thiên Di candidates. | thien_phu-thien_di-01, thien_phu-thien_di-02 |
| DSP-17 | READING | L713 旺主生財: 旺 as a brightness grade or as "makes the master prosper". | Verb reading (parallels L720 and L724 use 旺主 the same way); no brightness operand. | tu_vi-no_boc-01 |
| DSP-18 | TEXT | L721 之奴婢 sub-clause with Tử Vi has no predicate. | Candidate EXCLUDED (insufficient text). | tu_vi-no_boc-06 |
| DSP-19 | TEXT | L766 ends with 左右昌曲 (preceded by 得) without a predicate. | Not encoded; the Tử Vi with Thiên Tướng sub-clause stands without it. | tu_vi-dien_trach-04 |
| DSP-20 | CODING | Điền Trạch origin coding: KEEP (has or keeps the ancestral/ready-made estate), SELF (self-acquired), LEAVE (leaves the ancestral estate). | KEEP against LEAVE runs against (as EVALUATION L783 against DE-P2-07); KEEP and SELF are compatible for CO-1 exclusions. The Tử Vi with Thiên Tướng pair is nevertheless… | tu_vi-dien_trach-02, tu_vi-dien_trach-04, tu_vi-dien_trach-05 |
| DSP-21 | STRUCTURE | L790 天機同 sub-clause (lifelong blessings) inside the Tử Vi entry: Tử Vi and Thiên Cơ never share a palace. | Candidate EXCLUDED (structurally unsatisfiable; Worker A CSI-D-068); possibly a transcription slip. | tu_vi-phuc_duc-06 |
| DSP-22 | PARTIAL_AGREEMENT | Branch-table stem lists for the same pair differ between the two entries (L131/L240, L132/L355, L134/L372, L130/L274, L238/L184, L242/L224,… | Each line is its own candidate with its own stems. A stem named by one entry and not the other is silence, not conflict (AG groups; Worker A CSI-D-005, CSI-D-020).… | tu_vi-menh-05, tu_vi-menh-06, tu_vi-menh-07, tu_vi-menh-08, tu_vi-menh-09, tu_vi-menh-21, tu_vi-menh-23, tu_vi-menh-24, tu_vi-menh-25, thien_phu-menh-04, thien_phu-menh-06, thien_phu-menh-08, thien_phu-menh-10, thien_phu-menh-11 |
| DSP-23 | NUMERIC | Sibling counts for Tử Vi with Phá Quân: three (Tử Vi entry) or two (Phá Quân entry). | Both EXCLUDED (kin counts; Worker A CSI-D-022, CSI-D-024). | tu_vi-huynh_de-04, tu_vi-huynh_de-08 |
| DSP-24 | TEXT | L654 家忌 read as 加忌 (with Hóa Kỵ). | Fail-closed: the Văn Khúc tail in Tài Bạch includes Kỵ. | context |
| DSP-25 | READING | L639 空亡 in the Vũ Khúc Tài Bạch tail: Địa Không, or Tuần/Triệt. | Read as Địa Không (already in the six sát). The Tuần/Triệt reading needs a marker leaf, which is blocked. | thien_phu-tai_bach-05 |
| DSP-26 | CROSS_EDITION | Claim #1 (Tân Biên, Giáp only, deterministic wording, quarantined) against J2 L131 (Giáp, Canh, Đinh, Kỷ, graded) and L240 (Đinh, Kỷ). | Separate J2 candidates; claim #1 is not reused or reworded. | tu_vi-menh-06, thien_phu-menh-06 |
| DSP-28 | CODING | Revision-3 timing coding applied in both directions: a delayed verdict and an undelayed favourable one run against each other. | Applied both ways (MX-10, MX-13, the delayed Tài Bạch Phá Quân witness). | tu_vi-tai_bach-08, tu_vi-phuc_duc-08, tu_vi-phuc_duc-09 |
| DSP-29 | BRIGHTNESS | The J2 Mệnh tables name grades per branch (e.g. Liêm Trinh 利 at Thìn/Tuất, Vũ Khúc 旺 at Tí/Ngọ). Board decision v1-018 allows raw W2 labels but no… | Brightness-keyed triggers stay UNRESOLVED; four candidates are EXCLUDED as BLOCKED_OPERAND_BRIGHTNESS with the would-be W2 outcome noted. | tu_vi-menh-12, thien_phu-tai_bach-04, thien_phu-quan_loc-05, thien_phu-phuc_duc-05 |
| DSP-31 | CROSS_TEXT | Lộc Tồn with Tử Vi in Mệnh: J2 L127 needs only Lộc Tồn (remarkable); IZQA adds the Sun and Moon in the trines (beyond words noble). | J2 form encoded. | tu_vi-menh-10 |
| DSP-32 | CONFLICT_UNDEFINED_SET | L127 "with the four sát, many auspicious stars still give wealth" against the L137 counter-verse. | L127 mitigation EXCLUDED (undefined set); L137 used as exclusion. | tu_vi-menh-14 |
| DSP-33 | ATTACHMENT | L713 final tail 加空劫招… after the Thiên Tướng sub-clause: entry-level or Thiên Tướng pair only. | Entry-level, following B3-ADJ-v1-004 to -006 (end-of-entry tails applied to the whole entry). | tu_vi-no_boc-08 |
| DSP-35 | READING | L643 權祿 after Liêm Trinh/Vũ Khúc in Tài Bạch: 祿 as Hóa Lộc or as Lộc Tồn (Worker A, QUALIFIERS.json tuHoa.sourceClauses). | Intersection: Hóa Quyền on Vũ Khúc (Canh) satisfies 權 under both readings; Hóa Lộc on Vũ Khúc (Kỷ) counts only with Lộc Tồn also present. For Liêm Trinh (Giáp Hóa Lộc)… | thien_phu-tai_bach-05 |
| DSP-36 | ATTACHMENT | L797 再加羊陀… (toil for life, content in the last years) in the Liêm Trinh Phúc Đức entry: attached to the Phá Quân pair sub-clause it follows, or to… | Pair-level: the Liêm Trinh with Thiên Phủ sub-clause (安樂無憂) stands, so it withholds the Thiên Phủ tail candidate whenever Liêm Trinh co-hosts (the wider exclusion,… | thien_phu-phuc_duc-06 |
| DSP-34 | READING | L745 空 in 無羊陀火…: Địa Không or Thiên Không. | Địa Không; Thiên Không excluded as in B3-ADJ-v1-001 and -016. | tu_vi-quan_loc-03, thien_phu-quan_loc-02 |

## 8. Notes for the engine (Worker C)

- **Profile size.** The 99 drafts total about 16,000 data nodes, against the profile snapshot bound of 8,192, and exceed the 64-entry bound. The profile must be split (for example one profile per star) or the bounds raised. The drafts were validated per star × palace for that reason. The largest entry has 376 data nodes.
- **Group ids** are `MX-nn`. The `AG-nn` agreement groups are documentation only, so their entries carry `mutualExclusionGroup: null`.
- **Scopes** are unique per candidate (`<STAR>_<PALACE>_<nn>`), so no duplicate is reported. Agreement pairs are compatible statements, not duplicates.
- **boardVerdict and confidence** in the drafts are proposals: `CONTESTED` for REPORT_BOTH members, otherwise `PROVISIONAL_SUPPORTED_WITH_LIMITATIONS`, LOW or LOW-MEDIUM. No board has ruled.
- **editorialRef** is `null` until Worker E's ids exist.
- **Qualifier statuses** follow the profile consistency rules:
  - `brightness: BLOCKED` wherever a brightness leaf occurs.
  - `tu_hoa: ENCODED` wherever a `tu_hoa` leaf occurs (Kỵ exclusions included).
  - `malefic: ENCODED` when the exclusion names a malefic, and `NOT_APPLICABLE` when the candidate is itself the malefic branch.

## 9. Limits

- **The CO-1 catalog** (minor-star clauses of seven palace sections) is Worker B's coding. Each clause's direction (FAV, UNFAV, DELAYED, MIXED, and the Điền Trạch origin) is a reading; the audit lists every clause with its disposition, so a reviewer can change one entry without re-deriving the rest.
- **Mệnh table candidates.** The co-host's Mệnh prose and verses are not CO-1-coded (EX-4); only its branch-table line is compared.
- **Zone.** Host presence is the only gate established by the board; the wider meeting zone stays UNRESOLVED (EX-2).
- **IZQA.** The IZQA contradictions (DSP-05 to -09, -31) are recorded but not encoded: IZQA has no registered edition.
- **Grid hints are engineering reachability, not prevalence.** Tuples are hints for Worker D, who must derive every expectation independently.
- **Sensitive readings.** Some PILOT_READY readings are sensitive images, for example the monastic path (tu_vi-menh-16, thien_phu-menh-13), a moral image (tu_vi-menh-19) and a character image (thien_phu-menh-12). They carry `sensitivity` HIGH or MEDIUM and limitation codes (`moral_image_not_a_character_judgement`). The editorial must present them as traditional images only.
- **Marriage candidates.** The Phu Thê candidates keep the claim #13/#14 limitations (`not_personal_marriage_advice`, `no_factual_spouse_traits_or_marriage_event_claim`).
- **Status.** Nothing here is source-verified, human-verified or released.
