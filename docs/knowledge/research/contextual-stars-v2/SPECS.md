# Contextual Interpretation V2: Layer B specs (Tử Vi, Thiên Phủ, Thiên Đồng)

**Revision 2** (branch `claude/civ2-specs-fix` from `c9e6681`) applies the Lead's CIV2 fix rulings on Worker C's catalog lint (§10).

**Status:** PROVISIONAL INTERNAL research specification. AI work (Worker B, model `claude-opus-5-5`, 2026-10-24, branch `claude/civ2-specs` from `origin/claude/contextual-interpretation-v2` @ `b9a5aeb`, with Worker A's packet merged at `d6a18a5` and the packet validator at `19d49b1`). It is not a human, classical-expert, board or owner approval and not a publication grant. Every candidate is disabled and WITHHELD.

**Governing policy:** [Tử Vi interpretation and editorial policy](../../../tuvi/INTERPRETATION_EDITORIAL_POLICY.md) (OD-INTERP-01). **Plan:** [CONTEXTUAL_INTERPRETATION_V2_PLAN](../../../planning/CONTEXTUAL_INTERPRETATION_V2_PLAN.md) §2. **Data:** [SPECS.json](SPECS.json) (`b3.contextual-specs/2`; its `shape` key documents every field). **Inputs:** [RECLASSIFICATION](RECLASSIFICATION.md), [CLAIMS.json](CLAIMS.json), [EDITORIAL_AUDIT](EDITORIAL_AUDIT.md), the frozen [contextual-stars-v1](../contextual-stars-v1/README.md) packet ([PILOT](../contextual-stars-v1/PILOT.md), revision 3).

## 1. Result

**236 candidates and 3 recorded duplicates; 144 disabled entry drafts.**

| Origin | Candidates | Eligible | Conditional | Disputed | Restricted | Blocked | Insufficient | Drafts |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| V1 PILOT_READY, carried (`V1_READY`) | 88 | 66 | 0 | 18 | 4 | 0 | 0 | 88 |
| V1 exclusions promoted (`V1_PROMOTED`: Worker A's 23, plus 2 by Lead ruling DSP-55) | 25 | 4 | 2 | 3 | 11 | 5 | 0 | 20 |
| V1 exclusions still blocked (`V1_EXCLUDED_CARRIED`) | 31 | 0 | 0 | 0 | 0 | 26 | 5 | 0 |
| Thiên Đồng pilot (`V2_NEW`) | 92 | 21 | 2 | 5 | 8 | 50 | 6 | 36 |
| **Total** | **236** | **91** | **4** | **26** | **23** | **81** | **11** | **144** |

The three V1 duplicates of shipped claims (`tu_vi-huynh_de-01`, `tu_vi-tai_bach-07`, `tu_vi-tai_bach-10`; Worker A `UNCHANGED_DUPLICATE`) are listed under `duplicates[]`, not as candidates, because the packet validator admits only the six policy classes.

**Against V1.** V1 had 147 candidates for two stars: 88 PILOT_READY and 59 EXCLUDED. For the same two stars V2 has 144 candidates plus 3 duplicates, and **108 drafts** (88 carried, 20 promoted). Thiên Đồng adds 92 candidates and 36 drafts. The publication restriction is on 53 candidates (KIN 45, HEALTH 4, LONGEVITY 4); 25 of them carry drafts.

**Engine check.** All 144 drafts validate as one profile with `validateContextualProfile` and produce no lint finding with `lintContextualProfile`, either as one profile or per star. With the research qualifier catalog (V1 QUALIFIERS.json, `researchQualifierCatalog`) one BLOCKER remains, `FAVOURABLE_IGNORES_MALEFIC` on Thiên Đồng `menh-29`, by ruling (§8, §10).

## 2. Method

1. **Sources.** J2 (`derived-juan2.txt`, registered edition `iztro-juan2-2f00e2ab0c80`): the Thiên Đồng Mệnh entry L200–L217, the Thiên Lương table line L338, and every palace section L553–L816. J3 (`derived-juan3.txt`, edition `iztro-juan3-2f00e2ab0c80`, not in the runtime registry): the Thiên Đồng formation lines L300–L306 and the Thiên Cơ line L313 that names 機月同梁. Nothing was downloaded; Han runs are at most 4 characters (longer labels are cut with an ellipsis).
2. **Atomic candidates, V1 method.**
   - One scoped statement per candidate.
   - A solo opening is `host_stars exact` plus the SI-1 implied branch leaf (solo Thiên Đồng: Mão, Thìn, Tị, Dậu, Tuất, Hợi). Each co-host sub-clause, in the star's own entry or the co-host's entry, is its own pair candidate (`same_palace` plus the implied branch: Thái Âm Tí/Ngọ, Cự Môn Sửu/Mùi, Thiên Lương Dần/Thân).
   - A Mệnh table line is one candidate per stem set. Entry tails are separate candidates and also exclusions (EX-1).
   - One verse line with a longevity predicate is split from its fortune predicate, so only the longevity entry carries LONGEVITY (Thiên Đồng `menh-16/-17`, `phuc_duc-01/-02`).
3. **Conditions only from the source:** branch, co-host, birth stem (`birth_stem`), Tứ Hóa (`tu_hoa`, five-table comparison), tam hợp or tam phương tứ chính, and malefic exclusions. Brightness-keyed parts are `{op: 'brightness'}` leaves and always UNRESOLVED. Undefined sets and meeting zones use the `formation` placeholder.
4. **Exclusions** follow V1 rules EX-1 to EX-4, R-GRADE and CO-1. The V1 CO-1 coding of the minor-star clauses is reused verbatim where it applies (each reuse names the V1 candidate in its rule). Hóa Kỵ carriers are listed for every star that can sit in the palace with the host (F-1), and V1 carriers that can never sit with Thiên Đồng are dropped.
5. **Classification (`rules.CL-1`).**
   - **Base class.** An encodable candidate is CONDITIONAL when its own condition holds a brightness, formation or school-variant `tu_hoa` leaf, otherwise ELIGIBLE.
   - **Disputed.** It becomes SOURCE_DISPUTED when it sits in a REPORT_BOTH group or declares a conflict that can co-match.
   - **Restricted.** Otherwise a publication restriction makes it POLICY_RESTRICTED_FROM_PUBLICATION.
   - **Blocked.** OPERAND_BLOCKED means no chart can MATCH: an operand is unevaluable on every positive, in the condition or in an exclusion that fires on every positive.
   - **Exposure.** Exclusion-side UNRESOLVED fragments that fire on some charts only are listed in `unresolvedExposure` and do not change the class.
   - **Encoding status.** `encodingStatus` (DETERMINATE / CONDITIONAL / BLOCKED / INSUFFICIENT) is kept beside the class, because "restricted" and "disputed" do not say whether a rule is deterministic.
6. **No topic is ever a reason (Rule F).** Kin, health, longevity and fertility content is encoded and carries `publicationRestriction`. Character, moral and fate readings are standalone candidates where the source states them under conditions.
7. **Verification.** Every node carries a locator, and every evidence hash is recomputed by the packet validator. Witness hints come from `evaluateContextualEntry` over the V1 13,824-chart grid. Each OPERAND_BLOCKED Thiên Đồng and promoted candidate with a blocking exclusion records `blockingFragment.gridCheck`: zero MATCH. The trees stay within the engine limits (64 nodes, depth 8, 8 children); where V1 fragments would exceed them, guards were merged under one `not` (noted in the rule text).

## 3. Thiên Đồng: evidence and palaces

**Palaces in scope.** Mệnh, Huynh Đệ, Phu Thê, Tài Bạch, Thiên Di, Nô Bộc, Quan Lộc, Điền Trạch and Phúc Đức: J2 has an own entry in each, and Mệnh also has J3 lines.

**Palaces out of scope.** Tử Tức (L610–L611, L615, L620), Tật Ách (L669, L673, L674) and Phụ Mẫu (L825, L828, L830, L833) stay `blockedContexts`. This is the #131 palace scope the task excludes, not a topic ruling. Under OD-INTERP-01 their content would be research-eligible with a publication restriction if the owner reopens the scope.

**Structure** (grid-verified):
- Thiên Đồng co-hosts Thái Âm at Tí/Ngọ, Cự Môn at Sửu/Mùi and Thiên Lương at Dần/Thân, and is alone elsewhere.
- Liêm Trinh never co-hosts it.
- Thiên Cơ, Thiên Lương or Thái Âm always sits in tam phương tứ chính of Thiên Đồng in Mệnh (0 of 13,824 charts without).
- Tứ Hóa: Bính Lộc and Đinh Quyền are determinate. Canh Kỵ (four tables) against Canh Khoa (MING_W1_AI) is a school variant (DSP-02), so every `tu_hoa(…, thien_dong, hoa_ky)` leaf is UNRESOLVED for Canh-born charts.

### Candidates per palace

`E` eligible, `C` conditional, `D` disputed, `R` restricted, `B` operand-blocked, `I` insufficient.

| Palace | Cands | E | C | D | R | B | I | Drafts | Why |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| Mệnh | 32 | 3 | 1 | 1 | 1 | 25 | 1 | 6 | J2 counter-verse L211 blocks every favourable J2 line; female clauses lack a sex operand |
| Huynh Đệ | 8 | 0 | 0 | 0 | 1 | 7 | 0 | 1 | Grade-keyed counts (R-GRADE); only the sát/Kỵ tail is encodable |
| Phu Thê | 8 | 0 | 0 | 0 | 5 | 2 | 1 | 5 | Marriage images, KIN; the sát tails meet L596/L597 |
| Tài Bạch | 7 | 1 | 0 | 2 | 0 | 3 | 1 | 3 | Thái Âm and Thiên Lương entries carry 陷 clauses (R-GRADE) |
| Thiên Di | 7 | 5 | 0 | 0 | 0 | 2 | 0 | 5 | Đồng Âm is grade-keyed both ways (CSI-D-043) |
| Nô Bộc | 10 | 6 | 0 | 0 | 0 | 2 | 2 | 6 | Thái Âm 陷地全無 (R-GRADE); two text problems |
| Quan Lộc | 7 | 1 | 0 | 0 | 0 | 5 | 1 | 1 | Own entry is grade-keyed (入廟 / 陷宮) |
| Điền Trạch | 7 | 2 | 1 | 0 | 0 | 4 | 0 | 3 | Cự Môn and Thiên Lương grade clauses |
| Phúc Đức | 6 | 3 | 0 | 2 | 1 | 0 | 0 | 6 | No tail; minor-star clauses supply the counter-conditions |
| **Total** | **92** | **21** | **2** | **5** | **8** | **50** | **6** | **36** | |

### Mệnh

**Why the favourable J2 lines are blocked.** The entry's counter-verse L211 opens with 落閑宮, a seat grade, and goes on: with Hỏa, Linh and sát it is worse; with 天機梁月 coming to meet, only the monastic gate.
- The meeting is structurally always present (above), so the seat grade is the verse's only discriminator.
- Under EX-4 the verse applies to every favourable J2 Mệnh candidate: the general verse L209, the table lines L202–L207 and L338, and the L201 prose.
- Its brightness leaf is UNRESOLVED on every positive, so all of them are OPERAND_BLOCKED (`blockingFragment.gridCheck`: 0 MATCH each).
- The tables' own seat grades (旺, 利, 和平, 入廟, 不得地, 陷) never say 閑. Under the unapproved F-7 basis these lines would become MATCH-capable (DSP-52, `sourceSeatGrades`).
- The reading that keeps 天機梁月 under 落閑宮 is DSP-53. The standalone alternative would withhold the entry's own table determinately.

**Encodable Mệnh candidates:**
- `menh-05`: Hợi, Canh-born: low pattern (下局). ELIGIBLE.
- `menh-06`: the same seat met by Kình, Đà, Hỏa, Linh or Hóa Kỵ: solitary, marred appearance, eye ailment. HEALTH-restricted and CONDITIONAL. The Kỵ leaf is the school-variant Canh cell, and the 沖合 zone is UNRESOLVED. Grid: 2 MATCH, 14 UNRESOLVED.
- `menh-14`: Thìn/Tuất, Canh or Quý: fortune not lasting. ELIGIBLE.
- `menh-28` and `menh-29` (J3 L305): Tuất is a reversed seat, but Đinh-born turn it good. MX-20 (SOURCE_TAIL_EXCLUSION), confidence LOW, limitation `unregistered_edition_juan3`. `menh-28` is ELIGIBLE. `menh-29` is SOURCE_DISPUTED (revision 2): J2 states malefic and idle-seat counter-conditions for the same star in the same palace (L201 clause 12, L211 clause 1), J3 states none, so the J2 clauses are not imported as exclusions but reported as the cross-text dispute DSP-57.
- `menh-32` (J3 L313 gloss): Đồng Lương at Dần/Thân in the 機月同梁 formation with sát, Không/Kiếp or Hóa Kỵ is a low pattern. CONDITIONAL.

**Blocked or insufficient Mệnh candidates:**
- The 入廟 character image (L201) and the 廟旺 emolument image (L209).
- The 嘉會 grades (L201: zone).
- The female-chart clauses (L201, L213, L214, J3 L306: no sex operand).
- The auspicious-set verses (L210, J3 L302).
- The idle-seat verses themselves (L211; the monastic one is a fate reading kept as a candidate under Rule B).
- The fallen-seat craftsman image (J3 L304, HEALTH).
- 機月同梁 (作吏人) (J3 L313: 加吉不論 keys on the undefined set).
- J3 L303 (馬頭帶箭) is EVIDENCE_INSUFFICIENT: the verse runs 天同 貪 羊陀 and writes 丙戌 for 丙戊 (DSP-44).

**Cross-text (DSP-43).** J3 and J2 agree on Đinh at Tuất and on Canh/Quý. They disagree on Bính at Tuất, but the J2 line is blocked, so no co-match is reported. EX-4 is own-entry, so L211 is not applied to J3.

### Palace sections

- **Huynh Đệ.** Every count is OPERAND_BLOCKED:
  - the solo opening is keyed to 入廟;
  - the pair counts meet grade-keyed counts of their own or the co-host entry (Thiên Đồng 陷地 只二人, Cự Môn 廟旺二人, Thiên Lương 陷宮全無), which are disjoint from them.
  The tail (`huynh_de-06`: few siblings, live apart, discord, with sát or Hóa Kỵ) is encoded, KIN-restricted and CONDITIONAL (Canh Kỵ). Its CO-1 exclusions are L568 (廟旺不克, grade) and L569 (Tả Phù with Thiên Đồng: four or five, when Kỵ is the only trigger).
- **Phu Thê.** KIN-restricted: the solo opening (遲娶諧老), Đồng Âm (L582), Đồng Lương (L582, L589; AG-30) and Đồng Cự (L587). The two sát tails are OPERAND_BLOCKED: the favourable minor clauses L596 (羊陀入廟 加吉星 …) and L597 (火星鈴星 入廟加吉 無刑) are keyed to the grade and the undefined set, and fire on the very sát the reading requires. L585 夫同同 is not emended (DSP-45).
- **Tài Bạch.**
  - The solo opening (白手生財 晚發) is a delayed verdict, so undelayed minor abundance clauses exclude it (DSP-28).
  - Đồng Cự: L640 says wealth comes and goes, L647 says a self-made household. REPORT_BOTH, MX-21, DSP-49.
  - Đồng Lương (L640, L649) and Đồng Âm (L644) are blocked by 陷 clauses (R-GRADE).
  - The tail 或九流人 生財成家 is EVIDENCE_INSUFFICIENT (或: scope open) and serves only as the opening's exclusion.
- **Thiên Di.** The solo opening, Đồng Cự (勞心, against every favourable minor opening), Đồng Lương (L692, L699; AG-32; refines claim #8) and the sát tail are encoded. Đồng Âm is blocked both ways by the grade-keyed Thái Âm clauses (DSP-46).
- **Nô Bộc.**
  - Encoded: the solo opening, Đồng Lương (L717, L724; refines claim #9), Đồng Cự from the Cự Môn entry (末年招得, delayed), and two tails (four sát: servants who betray; Không/Kiếp: servants who run). The tails exclude the co-host pair clauses that have no tail.
  - Blocked: Đồng Âm (陷地全無).
  - Insufficient: L717 巨門 先難後易 lacks 同 (DSP-47), and L718 Liêm Trinh with Thiên Đồng is structurally unsatisfiable (DSP-56).
- **Quan Lộc.** The Thiên Đồng entry is keyed to 入廟 and 陷宮, which blocks the opening and every pair (R-GRADE). L743's run-together clause is EVIDENCE_INSUFFICIENT (CSI-D-055, DSP-48). Only the Thiên Lương entry tail (Đồng Lương with sát: ordinary) is encoded.
- **Điền Trạch.** Encoded: the solo opening (delayed, self-acquired), the Thái Âm pair (L774, self-acquired) and the tail (none at all with Kình, Đà, Hỏa, Linh, Địa Không or Hóa Kỵ; CONDITIONAL through Canh Kỵ). All three are in MX-23 (SOURCE_TAIL_EXCLUSION), because the linter cannot prove disjointness through `tu_hoa` disjuncts. Đồng Cự (Cự Môn 廟旺 clause), Đồng Lương (Thiên Lương 入廟旺 有祖業) and the 入廟 Đồng Âm line are blocked.
- **Phúc Đức.**
  - The entry has no tail. The solo opening is split into happiness and longevity (AG-37; LONGEVITY on `-02`), with the minor-star clauses L806–L814 as exclusions.
  - Đồng Âm: AG-38.
  - Đồng Cự: L796 many worries against L801 blessings. CSI-D-065, MX-22, DSP-50; claim #3 already records the tension.
  - Đồng Lương (清閑快樂) is exactly shipped claim #3, so it is a `companionMention` (COVERED_BY_SHIPPED_CLAIM), not a candidate.

**Layer A.** The 92 Thiên Đồng claims are in `claims[]` in the CLAIMS.json shape, with `claimId` = `CLM-<candidate id>`.

## 4. Tử Vi and Thiên Phủ

### Carried V1 ready set (88, ids and trees kept)

- **Classes.** 66 ELIGIBLE. 18 SOURCE_DISPUTED: the REPORT_BOTH groups MX-01, -02, -11, -12, -14 and -15, plus the V1 disputes that can co-match. 4 POLICY_RESTRICTED: the Phu Thê marriage images, KIN per CLAIMS.json. No ready condition holds an UNRESOLVED operand; exposure is exclusion-side only.
- **Fixes, for known defects only:**
  - **Spec cleanup (V1 report §14.4).** The 22 `NEVER_BY_EXCLUSION` conflict disputes (20 entries) are dropped from the drafts, and the linter confirms none of them is needed (`droppedConflictDisputes`).
  - **`tu_vi-menh-21` (Lead ruling 3, EDITORIAL_AUDIT C9).** L274 calls Hỏa Tinh ennobling, so Hỏa Tinh in Mệnh is no longer an exclusion. In the zone fragment Hỏa Tinh counts only when it is not in Mệnh. The entry declares a SOURCE_CONFLICT against `tu_vi-menh-16` (co-match POSSIBLE) and sits with `-22` in AG-42.
  - **Lint-driven disputes (`rules.LINT-DISPUTE`).** The promoted unfavourable Mệnh readings create opposite-valence pairs the linter cannot prove disjoint. 27 disputes are declared on the favourable side, each with its grid co-match result: 23 `NEVER_ON_GRID`, 1 POSSIBLE (`-21`/`-16`), and 3 `DIFFERENT_AXIS` (`tu_vi-menh-19` against `-10`, `-21`, `-22`, per F-9; READING_DISPUTE, no class change).

### Promoted (Worker A's 23)

Encoded with A's conditions and the Lead's rulings:

| Candidate | V2 class | Encoding |
| --- | --- | --- |
| `tu_vi-menh-04` | RESTRICTED (HEALTH) | Ngọ, Bính/Mậu: rise and fall with illness |
| `tu_vi-menh-16` | CONDITIONAL, MX-04 | Monastic path: a sát in Mệnh MATCH, zone only UNRESOLVED (V1 gave NO_MATCH) |
| `tu_vi-menh-19` | ELIGIBLE | Tử Tham at Mão/Dậu (RD-07): fails in duty as a minister |
| `tu_vi-menh-20` | RESTRICTED (HEALTH), CONDITIONAL | Tử Sát with the sát: host MATCH, zone UNRESOLVED; the monastic exception is stated |
| `tu_vi-menh-22` | DISPUTED, MX-04 restored | L137 no longer excludes it; reported both ways with `-16` |
| `thien_phu-menh-12` | CONDITIONAL | Intersection quorum: two of the four in 三方 MATCH, one UNRESOLVED; never the V1 union |
| `thien_phu-menh-13` | ELIGIBLE | 空劫同垣: Không or Kiếp in Mệnh |
| `tu_vi-huynh_de-02, -03, -05, -07` | RESTRICTED (KIN) | CO-1 audit applied (`co1HuynhDeAudit`) |
| `tu_vi-huynh_de-04` | DISPUTED (KIN), MX-25 | Three (L554) against two (L567) |
| `thien_phu-huynh_de-01, -04` | RESTRICTED (KIN) | Solo five (minor counts three exclude it); with sát two (L572 grade-keyed, L568 空劫全無, Vũ Khúc tail) |
| `thien_phu-huynh_de-02` | DISPUTED (KIN) | All four supports MATCH, one to three UNRESOLVED; reported against the Hữu Bật count (RD-03) |
| `tu_vi-phu_the-05, -08`, `thien_phu-phu_the-02` | RESTRICTED (KIN) | With the Phu Thê CO-1 minor clauses |
| `tu_vi-huynh_de-06, -08`, `thien_phu-huynh_de-03, -05` | **OPERAND_BLOCKED** | R-GRADE counts (§6) |
| `tu_vi-phu_the-09` | **OPERAND_BLOCKED** | L596/L597 on every positive (§6) |

### Still blocked (31 carried, A's class unchanged)

- 28 OPERAND_BLOCKED and 5 EVIDENCE_INSUFFICIENT, with A's reasons and unblock paths.
- 14 of the 16 V1 brightness candidates stay OPERAND_BLOCKED and carry A's `sourceSeatGrade` facts (`approved: false`, effect NONE; Lead ruling 4).
- `tu_vi-phuc_duc-09` and `thien_phu-phuc_duc-05` are now encoded (revision 2, Lead ruling DSP-55, §10). Their only blocker was the DSP-28 two-way timing coding against an undelayed favourable 入廟 clause; both clauses are favourable and differ only in onset.

## 5. Groups and disputes

No precedence is invented. New groups:

| Group | Kind | Precedence | Members |
| --- | --- | --- | --- |
| MX-04 (restored) | mutual exclusion | REPORT_BOTH_WITH_CONFLICT | `tu_vi-menh-16`, `tu_vi-menh-22` |
| MX-20 | mutual exclusion | SOURCE_TAIL_EXCLUSION | Thiên Đồng `menh-28`, `menh-29` (J3 Tuất) |
| MX-21 | mutual exclusion | REPORT_BOTH_WITH_CONFLICT | Thiên Đồng `tai_bach-02`, `-06` (Đồng Cự) |
| MX-22 | mutual exclusion | REPORT_BOTH_WITH_CONFLICT | Thiên Đồng `phuc_duc-03`, `-06` (Đồng Cự, CSI-D-065) |
| MX-23 | mutual exclusion | SOURCE_TAIL_EXCLUSION | Thiên Đồng `dien_trach-01`, `-05`, `-06` |
| MX-25 | mutual exclusion | REPORT_BOTH_WITH_CONFLICT | `tu_vi-huynh_de-04`, `-08` (the latter blocked) |
| AG-30 … AG-38 | agreement | – | Thiên Đồng pair readings stated by both entries |
| AG-41, AG-42 | agreement | – | Tử Tướng counts in Huynh Đệ; the two L274 readings |

V1 groups and disputes are carried unchanged. DSP-02 gains the Thiên Đồng Canh note. The new disputes:

| Dispute | Kind | Topic |
| --- | --- | --- |
| DSP-40 | ATTACHMENT | Two-seat table lines with different grades (L202, L338): the grade is read for the favourably graded seat only |
| DSP-41 | ATTACHMENT | L201 午宮陷，丁生人 宜之: under the 嘉會 clause or standalone |
| DSP-43 | CROSS_TEXT | J3 L305 against J2 L206 at Thìn/Tuất; L211 not applied to J3 |
| DSP-44 | TEXT | J3 L303 天同 貪 羊陀, 丙戌 |
| DSP-45 | TEXT | L585 夫同同 |
| DSP-46 | CROSS_ENTRY | Đồng Âm in Thiên Di, L692 against L695 (CSI-D-043) |
| DSP-47 | TEXT | L717 巨門 先難後易 without 同 |
| DSP-48 | TEXT | L743 run-together clause (CSI-D-055) |
| DSP-49 | SOURCE_CONFLICT | Đồng Cự in Tài Bạch (MX-21) |
| DSP-50 | SOURCE_CONFLICT | Đồng Cự in Phúc Đức (MX-22, CSI-D-065) |
| DSP-51 | NUMERIC | Thiên Đồng Huynh Đệ counts across entries |
| DSP-52 | BRIGHTNESS | Thiên Đồng seat grades (J2 table, J3 L301) against L211 閑宮; F-7 not approved |
| DSP-53 | READING | Scope of 天機梁月 來相會 in L211 |
| DSP-54 | CODING | Numeric R-GRADE in Huynh Đệ (disagreement with A) |
| DSP-55 | CODING | DSP-28 timing coding: dropped for two favourable-versus-favourable onset cases (Lead ruling) |
| DSP-56 | STRUCTURE | L718 (Liêm Trinh with Thiên Đồng) and L722 (天同 天一心) |
| DSP-57 | CROSS_TEXT_COUNTER_CONDITION | J3 L305 (no counter-condition) against the J2 Thiên Đồng Mệnh counter-conditions L201 clause 12 and L211 clause 1 (revision 2) |

## 6. Where this file differs from Worker A

Worker A's classification is followed except in six cases, each recorded with `aClassification` and `disagreesWithA: true`:

1. **`tu_vi-huynh_de-06`, `tu_vi-huynh_de-08`, `thien_phu-huynh_de-03`, `thien_phu-huynh_de-05`: OPERAND_BLOCKED, not POLICY_RESTRICTED or DISPUTED.**
   - A reads the co-host entry's grade-keyed opening as solo-scoped and not governing the pair.
   - V1 revision 3 R-GRADE (DSP-37) rules the opposite: a grade-keyed clause is a further condition on the seat and still applies next to the pair sub-clause. That ruling is why the brightness candidates A keeps blocked are blocked.
   - Each count here meets a grade-keyed count of the same entry that is disjoint from it: 貪狼 廟旺二人 against three; 破軍 入廟三人 against two; 廉貞 入廟二人 against three, twice.
   - Unblocking these four alone would reverse R-GRADE for kin counts only. They unblock together with the brightness basis.
   - Overlapping ranges are not conflicts: 天相和平 有二三人 does not block the Tử Tướng three-or-four, so `tu_vi-huynh_de-03` and `-07` stay encodable (DSP-54).
2. **`tu_vi-phu_the-09`: OPERAND_BLOCKED, not POLICY_RESTRICTED.** CO-1 applies the Phu Thê minor clauses L596 and L597 (favourable, keyed to 入廟 and the auspicious set) whenever Kình, Đà, Hỏa or Linh is present, which is every positive of the tail. The same coding blocks the Thiên Đồng Phu Thê tails. If L596/L597 are judged not to run against 亦刑, both unblock.
3. **`thien_phu-huynh_de-02`: SOURCE_DISPUTED, not CONDITIONAL.** A's intersection quorum (all four supports) makes Hữu Bật always present, and its own count (L570: four or five) contradicts six or seven on every determinate positive (RD-03). Withholding it by CO-1 would leave no MATCH at all, so the conflict is reported instead, as for `tu_vi-menh-22`.

Kept as A classifies them, with notes:
- **`tu_vi-menh-16`** stays CONDITIONAL although it is in MX-04: its conflict with `-22` covers only the Tử Tham with Hỏa Tinh sub-case (the one exception to CL-1).
- **`tu_vi-menh-19`** stays ELIGIBLE: its co-matches with the favourable L274 grades are a different axis (F-9).

## 7. Lead rulings applied

- **Ruling 1.** `TRADITIONAL_NEUTRAL` polarity, with `valence` NEUTRAL.
- **Ruling 2.**
  - Zone-only cases are UNRESOLVED for `menh-16` and `-20`.
  - `thien_phu-menh-12` uses the intersection quorum; the grid gives 317 MATCH and 540 UNRESOLVED against V1's union over-match.
  - `menh-22` is DISPUTED with MX-04 restored.
  - The Huynh Đệ and Phu Thê kin candidates carry KIN, and the Huynh Đệ CO-1 audit is in `co1HuynhDeAudit`.
- **Ruling 3.**
  - The zone fix is applied.
  - `tu_vi-menh-21` reports Hỏa Tinh both ways.
  - The two DSP-28 cases were re-evaluated (§4).
  - RD-05 is in the structural facts, and RD-07 conditions `menh-19`.
  - RD-02 (the L559 vernacular sentence) is cited nowhere.
- **Ruling 4.** The brightness candidates stay blocked (except the two DSP-55 cases, by the later fix ruling), and every `sourceSeatGrade` has `approved: false` and no effect.

## 8. Self-validation

| Check | Result |
| --- | --- |
| `validateContextualProfile`, all 144 drafts as one `b3-contextual-stars/v1` profile | **ok**, 0 errors |
| Same, per star (Tử Vi 63, Thiên Phủ 45, Thiên Đồng 36) | ok |
| `lintContextualProfile` with the research qualifier catalog (196 rows) | 1 BLOCKER (`FAVOURABLE_IGNORES_MALEFIC`, Thiên Đồng `menh-29`, by ruling: §10) and 20 `MISSING_QUALIFIER` warnings (birth stem and malefic on Mệnh entries whose clause states neither); the three `MISSING_TU_HOA_QUALIFIER` blockers are fixed |
| `lintContextualProfile`, whole profile and per star | **0 findings** (no BLOCKER, no WARNING) |
| Packet validator `validate-contextual-stars-v2.mjs` | `contextual-stars-v2: OK` (every locator and digest recomputed) |
| Packet validator tests (`node --test`) | pass |
| Draft V2 fields equal the candidate's; Tứ Hóa stars never a `star_present` operand; Thiên Đồng anchored as root or root conjunct | ok |
| Profile size | 144 entries and 24,302 data nodes without the V2 fields, inside the contextual bounds (160 / 24,576). **With the four V2 fields kept the snapshot exceeds 24,576 nodes** (`profile must be bounded plain data`), so the v2 profile must raise the node bound or be split per star |

**Two adaptations for the v1 validator, both temporary.** The current validator does not yet accept V2 ids or V2 fields. With the fields kept, it rejects the first draft (`keys must be exactly …`), as expected. For the check, `CSI-v2-…` ids were mapped to `CSI-v1-…` (the v1 `ENTRY_ID` pattern), and the four V2 fields (`classification`, `polarity`, `publicationRestriction`, `claimRef`) were stripped. Worker C's v2 profile is expected to accept both.

## 9. Limits

- **Single transcription.** Every palace clause rests on J2 alone. J3 is not in the runtime registry, so its five encoded Thiên Đồng readings are LOW-confidence research rows.
- **Brightness dominates Thiên Đồng.** 40 of its 50 blocked candidates turn on a seat grade (L211, R-GRADE, own 入廟/陷 clauses). An owner decision on a brightness basis or on F-7 would unlock most of the Mệnh table and several palace pairs. The would-be outcomes are recorded, never used.
- **Coding choices a reviewer may revise:**
  - the L211 scope reading (DSP-53);
  - the disjoint-range rule for counts (R-GRADE-N);
  - the two-way timing coding (DSP-28 / DSP-55);
  - the CO-1 direction of each reused minor clause (the V1 coding);
  - the merged guards used to stay within the tree limits.
- **Linter limits.**
  - 23 declared disputes are `NEVER_ON_GRID`: the engine never co-matches them on the grid, but the linter cannot prove it (zone placeholders, quorum `or`s, stem-dependent placements).
  - Proposed linter rule for Worker C: a required `or` whose non-`star_present` members contain an `unresolved` conjunct can only make the condition UNRESOLVED, never MATCH, so it counts as a presence requirement. That would make most of these disputes provable.
- **Grid hints are reachability, not prevalence.** Golden cases must be derived independently.
- **Nothing here is source-verified, human-verified or released.** The Vietnamese layer (Layer C) is separate work and must keep the polarity, conditions and disputes recorded here.

## 10. Revision 2: CIV2 fix rulings (Worker C's catalog lint)

1. **Thiên Đồng `menh-29` (J3 L305, Đinh-born, Mệnh at Tuất).** The J2 counter-verses (L201 clause 12, L211 clause 1) are not imported as exclusions: J3 states no counter-condition (Rule C). The readings coexist across texts, so the candidate is now SOURCE_DISPUTED. Its entry declares a SOURCE_CONFLICT dispute citing J2:201 and J2:211 (both added as related locators), and DSP-57 (CROSS_TEXT_COUNTER_CONDITION) records them. The malefic qualifier stays NOT_STATED, because J3 states none.
   - **Still blocked.** With the catalog, `lintContextualProfile` still reports `FAVOURABLE_IGNORES_MALEFIC` on this entry. The catalog states malefic for Thiên Đồng in Mệnh, and the rule looks only for a malefic exclusion, not a dispute. The Lead asked to be told: Worker C's linter must accept the documented cross-text dispute as the explanation.
2. **`thien_phu-menh-12`, `thien_phu-menh-13`, Thiên Đồng `quan_loc-07`: MISSING_TU_HOA_QUALIFIER, fixed.**
   - The two Thiên Phủ Mệnh entries now set `qualifiers.tu_hoa` DISPUTED (context only, V1 practice), with J2:237 clause 9 and J2:245 clause 1 as related locators, a SCHOOL_VARIANT entry dispute and DSP-01.
   - `quan_loc-07` sets tu_hoa DISPUTED on J2:743 clause 3 (科權祿), with a READING_DISPUTE and DSP-48.
   - The candidate's `qualifierNotes` and its `entryDraft` agree. No Tứ Hóa leaf is added.
3. **DSP-55: `tu_vi-phuc_duc-09`, `thien_phu-phuc_duc-05`.** The DSP-28 timing coding is dropped for these two: both clauses are favourable and differ only in onset. Re-evaluated:
   - **`tu_vi-phuc_duc-09`** (Thất Sát with Tử Vi; 先勞後逸): the only other grade-keyed clause, 陷地 加 羊陀火鈴, needs a sát. The Tử Vi tail excludes Kình, Đà, Linh, Không and Kiếp, and the minor clause L813 excludes Hỏa Tinh. No brightness dependency remains: **ELIGIBLE**, MIXED (Layer A polarity), DELAYED, with an `onsetNote`. Grid: 117 MATCH, 77 EXCLUDED.
   - **`thien_phu-phuc_duc-05`** (Thiên Phủ with Vũ Khúc; harder early, at ease from middle age): the Thiên Phủ tail (six sát, Hao, Hóa Kỵ) remains. Vũ Khúc is added as a Hóa Kỵ carrier (Nhâm; all tables agree; F-1). No brightness dependency remains: **ELIGIBLE**, MIXED, DELAYED, `onsetNote`. Grid: 70 MATCH, 126 EXCLUDED.
   - Both are `V1_PROMOTED` with `promotedBy` naming the ruling. Their `sourceSeatGrade` facts are kept (`approved: false`). DSP-28 still applies to opposite verdicts.
4. **`tu_vi-menh-22`.** The catalog lint also flagged it, because its exclusion was empty. It now keeps the V1 EX-4/EX-2 exclusions for Kình, Đà and Linh and for the zone, exactly as `tu_vi-menh-21`. Hỏa Tinh, its own trigger, is still never withheld: with Hỏa Tinh in Mệnh it is reported both ways with `tu_vi-menh-16` (MX-04). Grid: 6 MATCH, 16 UNRESOLVED, 2 EXCLUDED.
