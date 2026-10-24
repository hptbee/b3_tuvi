# Contextual Interpretation V2: Layer B specs (Tử Vi, Thiên Phủ, Thiên Đồng)

**Revision 7** (branch `claude/civ2-specs-fix6` from `b04716e`) applies the revised DSP-65: one 權祿 convention (§16). Where §16 and earlier sections differ, §16 is current. **Revision 6** (branch `claude/civ2-specs-fix5` from `3b2fc8d`) applied Reviewer D's verification pass 2: ML-1b (one meeting zone for both sides), H4d, N2 and N6 (§14). Where §14 and earlier sections differ, §14 is current. **Revision 5** (branch `claude/civ2-specs-fix4` from `ab84b87`) recorded L201 clause 12 as an entry dispute on Thiên Đồng `menh-22` and `menh-33` (§13). **Revision 4** (branch `claude/civ2-specs-fix3` from `414b5d1`) applied the Lead's ruling DSP-58 on the sex scope of counter-verses (§12). Where §12 and earlier sections differ, §12 is current. **Revision 3** (branch `claude/civ2-specs-fix2` from `83cc9cd`, with Worker C's `native_sex` leaf merged at `81d00de`) applied Reviewer D's findings ([CIV2_D_REVIEW](../../../planning/progress/reviews/CIV2_D_REVIEW.md)) and the Lead's exclusion-cycle addendum (§11). **Revision 2** (`claude/civ2-specs-fix`) applied the CIV2 catalog-lint rulings (§10).

**Status:** PROVISIONAL INTERNAL research specification. AI work (Worker B, model `claude-opus-5-5`, 2026-10-24, branch `claude/civ2-specs` from `origin/claude/contextual-interpretation-v2` @ `b9a5aeb`, with Worker A's packet merged at `d6a18a5` and the packet validator at `19d49b1`). It is not a human, classical-expert, board or owner approval and not a publication grant. Every candidate is disabled and WITHHELD.

**Governing policy:** [Tử Vi interpretation and editorial policy](../../../tuvi/INTERPRETATION_EDITORIAL_POLICY.md) (OD-INTERP-01). **Plan:** [CONTEXTUAL_INTERPRETATION_V2_PLAN](../../../planning/CONTEXTUAL_INTERPRETATION_V2_PLAN.md) §2. **Data:** [SPECS.json](SPECS.json) (`b3.contextual-specs/2`; its `shape` key documents every field). **Inputs:** [RECLASSIFICATION](RECLASSIFICATION.md), [CLAIMS.json](CLAIMS.json), [EDITORIAL_AUDIT](EDITORIAL_AUDIT.md), the frozen [contextual-stars-v1](../contextual-stars-v1/README.md) packet ([PILOT](../contextual-stars-v1/PILOT.md), revision 3).

## 1. Result

**242 candidates and 3 recorded duplicates; 161 disabled entry drafts** (revision 7).

| Origin | Candidates | Eligible | Conditional | Disputed | Restricted | Blocked | Insufficient | Drafts |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| V1 PILOT_READY, carried (`V1_READY`) | 88 | 57 | 0 | 26 | 4 | 0 | 1 | 87 |
| V1 exclusions promoted (`V1_PROMOTED`: Worker A's 23, 2 by Lead ruling DSP-55, `tu_vi-phu_the-06` by the sex leaf) | 26 | 4 | 1 | 3 | 12 | 6 | 0 | 20 |
| V1 exclusions still blocked (`V1_EXCLUDED_CARRIED`) | 30 | 0 | 0 | 0 | 0 | 23 | 7 | 0 |
| Thiên Đồng pilot (`V2_NEW`) | 93 | 15 | 1 | 24 | 9 | 37 | 7 | 49 |
| New Tử Vi / Thiên Phủ candidates (`V2_NEW`: J2:367, the L237/L249 splits) | 5 | 1 | 1 | 2 | 1 | 0 | 0 | 5 |
| **Total** | **242** | **77** | **3** | **55** | **26** | **66** | **15** | **161** |

The three V1 duplicates of shipped claims (`tu_vi-huynh_de-01`, `tu_vi-tai_bach-07`, `tu_vi-tai_bach-10`; Worker A `UNCHANGED_DUPLICATE`) are listed under `duplicates[]`, not as candidates, because the packet validator admits only the six policy classes.

**Against V1.** V1 had 147 candidates for two stars: 88 PILOT_READY and 59 EXCLUDED. For the same two stars V2 has 149 candidates plus 3 duplicates, and **113 drafts** (88 carried, 20 promoted, 5 new). Thiên Đồng adds 93 candidates and 49 drafts. The publication restriction is on 54 candidates (KIN 46, HEALTH 4, LONGEVITY 4); 28 of them carry drafts.

**Engine check (revision 6, real engine).** With the catalog clause locators the catalog lint has 0 BLOCKERs (§14.5). Revision 4 check: all 160 drafts validate as one `b3-contextual-stars/v2` profile and produce no lint finding. With the research qualifier catalog and the grid cohort for the cycle check, three `FAVOURABLE_IGNORES_MALEFIC` BLOCKERs remain: Thiên Đồng `menh-29` (kept by ruling, §10, §11.8) and the two female verses `menh-22` and `menh-33` (a linter limitation on sex scope, §12.5). Passing the catalog's clause locators as well turns `menh-29` into an explained WARNING. No exclusion cycle remains (§11.6).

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

`E` eligible, `C` conditional, `D` disputed, `R` restricted, `B` operand-blocked, `I` insufficient. Counts as of revision 6.

| Palace | Cands | E | C | D | R | B | I | Drafts | Why |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| Mệnh | 33 | 3 | 1 | 12 | 2 | 13 | 2 | 18 | L211 (男命) withholds the favourable J2 lines on male charts only; L214 (女命) excludes Đồng Âm on female charts (§12) |
| Huynh Đệ | 8 | 0 | 0 | 0 | 1 | 7 | 0 | 1 | Grade-keyed counts (R-GRADE); only the sát/Kỵ tail is encodable |
| Phu Thê | 8 | 0 | 0 | 0 | 5 | 2 | 1 | 5 | Marriage images, KIN; the sát tails meet L596/L597 |
| Tài Bạch | 7 | 1 | 0 | 2 | 0 | 3 | 1 | 3 | Thái Âm and Thiên Lương entries carry 陷 clauses (R-GRADE) |
| Thiên Di | 7 | 3 | 0 | 2 | 0 | 2 | 0 | 5 | Đồng Âm is grade-keyed both ways (CSI-D-043) |
| Nô Bộc | 10 | 2 | 0 | 4 | 0 | 2 | 2 | 6 | Thái Âm 陷地全無 (R-GRADE); two text problems |
| Quan Lộc | 7 | 1 | 0 | 0 | 0 | 5 | 1 | 1 | Own entry is grade-keyed (入廟 / 陷宮) |
| Điền Trạch | 7 | 2 | 0 | 2 | 0 | 3 | 0 | 4 | Cự Môn and Thiên Lương grade clauses |
| Phúc Đức | 6 | 3 | 0 | 2 | 1 | 0 | 0 | 6 | No tail; minor-star clauses supply the counter-conditions |
| **Total** | **93** | **15** | **1** | **24** | **9** | **37** | **7** | **49** | |

### Mệnh

**Why the favourable J2 lines were blocked (revisions 1–3; superseded for female charts by §12).** The entry's counter-verse L211 opens with 落閑宮, a seat grade, and goes on: with Hỏa, Linh and sát it is worse; with 天機梁月 coming to meet, only the monastic gate. Since the DSP-58 ruling (§12) it is a 男命 verse acting on male charts only, so the points below hold for male charts.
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

**Cross-text (DSP-43).** J3 and J2 agree on Đinh at Tuất and on Canh/Quý. They disagree on Bính at Tuất. Since revision 4 the J2 line (`menh-13`) MATCHes on female charts, so the pair is reported both ways (§12). EX-4 is own-entry, so L211 is not applied to J3.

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

## 11. Revision 3: Reviewer D findings and the exclusion-cycle addendum

### 11.1 Sex scope (H1, M6) and its symmetry

**Male charts.** The `native_sex` leaf (`{op: 'native_sex', sex}`, Worker C) is now a direct conjunct of every verse under a 男命 header:
- Tử Vi under J2:135: `tu_vi-menh-16`, `-18`, `-19`, `-20`.
- Thiên Phủ under J2:244: `thien_phu-menh-12`, `-13`.
- Thiên Đồng under J2:208 (L209–L211): `menh-16` to `-21`, all still blocked.

The male scope is in `scope.summary`, `claims[].conditionsStated` and `scopeSex`. Lines naming the wife (RD-10) are scoped to male charts: Thiên Đồng `phu_the-04` (助美容) and `-07` (性聰之妻), and `tu_vi-phu_the-06`.

**Female verses re-evaluated (Rule E).** Sex is no longer a blocker. Each clause:

| Clause | Revision 3 | What blocks it now |
| --- | --- | --- |
| `tu_vi-phu_the-06` (J2:591, older wife) | **encoded**, RESTRICTED (KIN), male | – |
| Thiên Đồng `menh-23` (J2:214, Đồng Âm female) | **encoded**, RESTRICTED (KIN), female | – |
| `thien_phu-menh-16` split (J2:237, J2:249) | **encoded**: CSI-v2-thien_phu-menh-02 (旺夫益子), -03 (with Tử Vi, Tả or Hữu: 命婦), -04 (L249, the sát meeting: 只好空門 為尼計) | – |
| `thien_phu-menh-16` remainder (J2:248) | blocked | body palace (命身宮 needs a Thân leaf) |
| `tu_vi-menh-15` (J2:127 女命會吉) | blocked | undefined auspicious set |
| `thien_phu-phu_the-01` (J2:584 夫主貴) | blocked, now female-scoped | element relation 相生 |
| Thiên Đồng `menh-07`, `-08` (J2:201 女命) | blocked | undefined auspicious set; `-08` also the attachment to 會吉星 |
| Thiên Đồng `menh-22` (J2:213) | blocked | the L211 counter-verse, applied on all charts (superseded: revision 4 encodes it, §12) |
| Thiên Đồng `menh-30` (J3:306) | EVIDENCE_INSUFFICIENT | the gloss's seat list and its garbled 己亥 clause |
| Tử Vi female verses J2:141–142 | not candidates (as in V1) | body palace and undefined set (L141); a Phu Thê-palace verse with an unruled 沖破 zone (L142) |

**Counter-verses (DSP-58; superseded by the Lead ruling in §12).** Revision 3 still applied the 男命 verses L137, L139, L211 and L246 on all charts as EX-4 counter-conditions against sex-neutral favourable lines, as in V1, and left the scope open. Revision 4 gates each by its own sex (§12).

### 11.2 Symmetric conflicts (H4a)

**One rule for every opposite-valence pair the linter cannot prove disjoint.** The pair is co-match-checked on the 13,824-chart grid with the real engine:
- **POSSIBLE:** both sides carry the SOURCE_CONFLICT entry dispute, and both are SOURCE_DISPUTED. Examples: `tu_vi-menh-02` and `-11` against their favourable counterparts, and `thien_phu-menh-03`.
- **NEVER_ON_GRID:** the dispute stays on one side (the linter needs one explanation), and neither class changes. Example: `tu_vi-menh-10` against `-11` (Lộc Tồn is never at Sửu/Mùi; the linter cannot prove it, so the dispute is kept, marked NEVER_ON_GRID).
- **DIFFERENT_AXIS:** `tu_vi-menh-19` against the L274 grades and Lộc Tồn (F-9) is a READING_DISPUTE on both sides, with no class change.

Every member of a REPORT_BOTH group now also carries an entry dispute against its partners. No SOURCE_DISPUTED entry lacks one. This is why SOURCE_DISPUTED rose from 26 to 45.

### 11.3 Thiên Đồng Mệnh (H4b, H4c, M7, M9)

- **`menh-05`** (Hợi, Canh: 下局) now names the favourable readings of its own seat (J2:201 Bính; J2:205 Nhâm, Bính, Mậu). Their stems never co-match Canh. (Revision 4: those lines are withheld on male charts only, §12.)
- **`menh-28`** (J3 Tuất 反背) is SOURCE_DISPUTED with DSP-43. (Revision 4: the J2 line `menh-13` is encoded, and the pair carries declared SOURCE_CONFLICT disputes on both sides, §12.)
- **L211.** The block rests on 落閑宮 alone: 更為兇 implies the idle seat is already inauspicious. On the any-one reading of 天機梁月 the meeting is trivially present; on the all-three reading it is absent at Tị/Hợi, Mão/Dậu and Sửu/Mùi (DSP-53 restated). L211 is the only blocker of the favourable table and prose lines, apart from the 嘉會 and 會吉 clauses.
- **Skew disclosed (revision 3).** The favourable Thiên Đồng Mệnh lines stayed blocked because of one brightness operand (L211), while their unfavourable counterparts were encoded. Revision 4 removes that skew for female charts (§12); on male charts it remains a property of the source and the unapproved brightness basis, not a topic choice.

### 11.4 One meeting rule for both polarities (H4d, M3; ML-1, DSP-59)

A meeting list in a positive condition (會, 相會, 來相會, 沖合, 會合, 嘉會, 三方會) follows one rule:
- **MATCH** with at least two listed stars in the zone;
- **UNRESOLVED** with exactly one;
- **NO_MATCH** with none.

The zone is tam hợp where the text writes 三方, otherwise tam phương tứ chính. Host presence of one star is no longer a MATCH gate, because B3-ADJ-v1-016 covers bare 加 tails only.

Applied to: `tu_vi-menh-16`, `-20`, `thien_phu-menh-12`, CSI-v2-thien_phu-menh-01 and -04, and Thiên Đồng `menh-02` and `-06`.

For `tu_vi-menh-13` (巨富大貴) the rule removes the quorum blocker. It then rests on 極急 alone and is EVIDENCE_INSUFFICIENT; Worker A had it OPERAND_BLOCKED. Bare lists keep host presence: 加, 見, and the J3:313 gloss.

### 11.5 Onset (H4e, DSP-55 extended)

The onset-only ruling now also covers the delayed favourable Thiên Đồng readings:
- `tai_bach-01`, `dien_trach-01` and `no_boc-09`: the undelayed favourable minor openings no longer exclude them;
- `dien_trach-07` (Thiên Lương entry, 先難後易): the R-GRADE block from its own 入廟旺 有祖業 clause is dropped, and the candidate is now encoded.

KEEP against LEAVE and favourable against unfavourable remain oppositions.

**Promotions by ruling, not by Worker A (M14).** `tu_vi-phuc_duc-09` and `thien_phu-phuc_duc-05` are non-topic promotions of V1 brightness exclusions: `disagreesWithA: true`, `promotionNote`. Their onset notes now keep Layer A's MIXED label (the 先勞 / 早年 更辛苦 phase). RECLASSIFICATION.md §2 ("no non-topic exclusion was promoted") predates the ruling; Worker A owns that file.

### 11.6 Exclusion cycles (M1 and the addendum; DSP-60)

**Rule.** For a reported tail and a cross-entry pair clause, the exclusion on the shared trigger is removed in both directions. Where both conditions hold, both MATCH and both are reported, in a REPORT_BOTH group or by declared disputes on both sides. An entry's own end-of-entry tail still withholds that entry's own pair sub-clauses (EX-1, B3-ADJ-v1-002). That direction is one-way, so it is not a cycle.

**Changes:**
- **Tử Vi, Thiên Di.** `tu_vi-thien_di-07` loses its Thiên Phủ / Thiên Tướng exclusion. `tu_vi-thien_di-06` is rebuilt with the Thiên Di minor-star clauses instead of the cross-entry Tử Vi tail. Group MX-28.
- **Thiên Phủ.**
  - Nô Bộc: `thien_phu-no_boc-05` loses the Vũ Khúc exclusion and `-04` the cross-entry Thiên Phủ tail (MX-27).
  - Phúc Đức: `thien_phu-phuc_duc-06` loses the Liêm Trinh exclusion and `-04` the sát/Hao part of the cross-entry tail; they carry declared disputes, because `-04` is already in MX-14.
  - Tài Bạch: `thien_phu-tai_bach-02` drops Lộc Tồn from its CO-1 exclusion, which was a cohort cycle with `-05`.
- **Thiên Đồng.**
  - Thiên Di: MX-26 joins the tail and the Thiên Lương pair.
  - Nô Bộc: the tails `no_boc-05` and `-06` no longer exclude the Cự Môn and Thiên Lương pairs, and `-09` and `-10` no longer apply the Thiên Đồng tails; they carry declared disputes.
  - Điền Trạch: `dien_trach-05` no longer excludes the Thái Âm or Thiên Lương pairs, and `-06` left MX-23.

**Check (real engine, grid cohort passed to the linter as `bothExcluded`).** None of the 14 pairs is a structural or cohort cycle (`EXCLUSION_CYCLE_HIDES_BOTH`: 0), and the whole set has no structural mutual-exclusion pair.

Some pairs are still both EXCLUDED on a few charts, through other triggers. For example, `tu_vi-thien_di-02` and `-07` with a Phủ tail fire on 5 charts; Thiên Đồng `no_boc-06` and `-10` with a minor star on 4. These are separate counter-conditions, not cycles. 23 opposite pairs now MATCH together on the grid and are reported.

### 11.7 Other medium findings

| Finding | Fix |
| --- | --- |
| M2 `thien_phu-huynh_de-02` | OPERAND_BLOCKED: the all-four branch is unsatisfiable (Tả and Hữu share a palace only at Sửu/Mùi) and the one-to-three branch needs the open quorum. The draft is dropped. |
| M4 J2:367 | New `CSI-v2-tu_vi-menh-01`: Tử Phá with Văn Khúc is a lifelong poor scholar. Reported against `tu_vi-menh-09` and `-25` (DSP-61). |
| M5 `tu_vi-phu_the-08` | Cites J2:577 (有吉星 免刑) as a related locator and in the meaning. |
| M8 Thiên Đồng `menh-32` | Hóa Kỵ in the zone is UNRESOLVED like the sát, and the 加吉不論 exception is an UNRESOLVED exclusion. Still CONDITIONAL (grid: 6 MATCH, 165 UNRESOLVED). |
| M10 `thien_phu-tai_bach-05` | The Canh case (Hóa Quyền alone) is UNRESOLVED; the disjunctive reading of 權祿 is B3's (DSP-62). CONDITIONAL. |
| M13 `tu_vi-huynh_de-04` | MX-25 is dropped; SOURCE_DISPUTED with an entry dispute citing J2:567 (DSP-23, DSP-54). |
| `tu_vi-menh-10` against `-11` | NEVER_ON_GRID; dispute kept for the linter, no class effect. |
| LOW `tu_vi-menh-20` | RESTRICTED, not A's CONDITIONAL: the class reflects the HEALTH restriction, and its `encodingStatus` is CONDITIONAL (CL-1). |
| LOW solo scope | Solo scope (`host_stars exact`) in `thien_phu-huynh_de-01`, `tu_vi-phu_the-08`, `tu_vi-phuc_duc-08` and `thien_phu-thien_di-04` is B3's CO-1 scoping, not the book's wording. |

### 11.8 Remaining BLOCKER and engine notes

- **`menh-29`.** With the catalog, `FAVOURABLE_IGNORES_MALEFIC` remains on Thiên Đồng `menh-29` (J3:305). By ruling, J2's counter-conditions are not imported into a J3 claim. The candidate is SOURCE_DISPUTED with DSP-57, and the linter has to accept that documented cross-text dispute.
- **Profile size.** 151 entries and 26,997 data nodes, within the v2 bounds (320 / 49,152).
- **Regeneration.** The committed profile `b3-contextual-stars.v2.json` is pinned to the old SPECS digest and must be regenerated.

### 11.9 Polarity balance (H4)

Candidates per star, encoded (draft) and not:

| Star | Favourable enc. / blocked | Unfavourable enc. / blocked | Mixed enc. / blocked | Neutral enc. / blocked |
| --- | --- | --- | --- | --- |
| Tử Vi | 40 / 14 | 15 / 3 | 6 / 3 | 4 / 4 |
| Thiên Phủ | 35 / 9 | 9 / 0 | 3 / 0 | 1 / 3 |
| Thiên Đồng | 23 / 35 | 15 / 8 | 0 / 3 | 0 / 8 |

Most Thiên Đồng favourable blocks are brightness: L211 in Mệnh, plus R-GRADE and 入廟 clauses in the palaces. Every one would be revisited with a brightness basis (DSP-52).

### 11.10 Editorial (Layer C) now stale

- **Entries whose class, trees, meaning, polarity or group changed (36):**
  - Tử Vi: `tu_vi-menh-02`, `-11`, `-16`, `-18`, `-19`, `-20`; `tu_vi-huynh_de-04`; `tu_vi-phu_the-08`; `tu_vi-thien_di-06`, `-07`.
  - Thiên Phủ: `thien_phu-menh-03`, `-12`, `-13`; `thien_phu-huynh_de-02` (now no draft); `thien_phu-tai_bach-02`, `-05`; `thien_phu-no_boc-04`, `-05`; `thien_phu-phuc_duc-04`, `-06`.
  - Thiên Đồng: `menh-05`, `-06`, `-28`, `-32`; `phu_the-04`, `-07`; `tai_bach-01`; `thien_di-05`, `-07`; `no_boc-05`, `-06`, `-09`, `-10`; `dien_trach-01`, `-05`, `-06`.
- **Entries whose only change is a new SOURCE_DISPUTED dispute** need a conflictNote: see `counts.v1Fixes` and `counts.lintDrivenDisputes`.
- **New drafts without an editorial entry (8):** CSI-v2-tu_vi-menh-01, `tu_vi-phu_the-06`, CSI-v2-thien_phu-menh-01, -02, -03, -04, Thiên Đồng `menh-23`, `dien_trach-07`.
- **Orphan:** `thien_phu-huynh_de-02`.
- **Sex scope.** Every male- or female-scoped entry must name nam mệnh or nữ mệnh (PRECONDITION_DROPPED).

## 12. Revision 4: sex scope of counter-verses (Lead ruling DSP-58)

### 12.1 Ruling

**DSP-58 (Lead ruling, policy Rule C).** A counter-condition that the source states under a 男命 header applies to male charts only. One stated under a 女命 header applies to female charts only.

This replaces the conservative practice of revisions 2 and 3, which applied every counter-verse on all charts (§11.1 "Counter-verses", §11.3). The handling of same-entry tails stands (EX-1, B3-ADJ-v1-002, §11.6).

**Composition.** Each such exclusion is `and(native_sex <sex>, trigger)`:
- **Other sex:** NO_MATCH, so the exclusion is silent.
- **Stated sex:** the trigger decides, as before.
- **Unknown sex:** UNRESOLVED whenever the trigger holds. The candidate is then UNRESOLVED, never MATCH.

Sex-neutral prose that states the same counter-condition keeps acting on every chart: L127 for Tử Vi (與 羊陀火鈴 沖合，吉多 亦發財) and L237 for Thiên Phủ (會合).

**Unknown-sex check** (real engine).
- **Sample:** 1,383 grid charts, every fifth male-cast tuple. Each chart is evaluated three times: as male, as female, and with the sex removed (no `input.gender`, no `amDuong`).
- **Scope:** the 44 drafts that hold a `native_sex` leaf, 30 of them in the exclusion.
- **Result:** 0 violations. The unknown-sex result is MATCH only where both sexes MATCH. It is UNRESOLVED wherever the two sexes differ.
- **Example:** `thien_phu-menh-01` on 1989-09-01 h22 is EXCLUDED as male (空劫同垣). It is UNRESOLVED as female and with the sex unknown, because the L237 zone still applies.

An audit also checks that no exclusion node whose only evidence is 男命 or 女命 verse lines sits outside a gate of its own sex. It finds no such node.

### 12.2 Tử Vi and Thiên Phủ

**Carried V1 drafts.** 21 drafts carry a `sexGate` record:
- **Tử Vi host exclusion (male only).** L137/L139 (header J2:135) puts Kình, Đà, Hỏa or Linh in Mệnh. It is now male-gated in:
  - `tu_vi-menh-01`, `-03`, `-05` to `-10`, `-21`, `-23`, `-24`, `-25`;
  - `thien_phu-menh-06` (Tử Phủ).
- **Thiên Phủ 空劫同垣 exclusion (male only).** L246 (header J2:244) is now male-gated in:
  - `thien_phu-menh-01`, `-02`, `-04` to `-08`, `-10`, `-11`;
  - `tu_vi-menh-06`.
- **L127 now covers the host case.** A sát in Mệnh with Tử Vi is UNRESOLVED on every chart, because the auspicious set 吉多 is undefined. On a female chart, Kình Dương in Mệnh therefore gives UNRESOLVED, not MATCH. The L127 leaves are added to the EX-2 zone item.
- **Thiên Phủ L237 parts stay on all charts.** These are the 會合 exclusion and its zone.

**Def-built drafts.**
- **`tu_vi-menh-22` (promoted).** It gets the same gating. Hỏa Tinh stays its own trigger (見火星貴) and is never withheld.
- **CSI-v2-thien_phu-menh-02 and -03 (female only).** The male items are dropped, since they can never fire on a female chart. The sex-neutral parts of the V1 exclusions they copy remain.

**Classes and disputes.**
- No class changes in this group.
- The linter can no longer prove that the 男命 unfavourable `thien_phu-menh-13` (空劫同垣) is disjoint from the favourable Thiên Phủ Mệnh lines. The male gate sits on both sides, and the linter does not pair the gates. 11 NEVER_ON_GRID disputes are declared for this, with no class effect.

### 12.3 Thiên Đồng Mệnh

**L211 (header J2:208)** is now two exclusions:
- `and(native_sex male, 落閑宮 seat grade)`;
- the same with 火鈴殺湊.

On a male chart they leave every favourable line UNRESOLVED (brightness). On a female chart they are silent.

**L214 (header J2:212)** is `and(native_sex female, Thiên Đồng with Thái Âm)`, from 天同 若與 太陰同 … 衣祿雖豐 終不美. It EXCLUDES the favourable lines on Đồng Âm seats on female charts.

| Candidate | Line | Revision 3 | Revision 4 | Grid: MATCH / UNRESOLVED / EXCLUDED |
| --- | --- | --- | --- | --- |
| `menh-02` | L201, Bính, 嘉會 (Tị, Hợi, Dậu) | blocked | CONDITIONAL (ML-1 quorum) | 5 / 11 / 0 |
| `menh-10` | L203, Mão/Dậu | blocked | ELIGIBLE | 42 / 42 / 0 |
| `menh-11` | L204, Đồng Lương | blocked | SOURCE_DISPUTED, against J3 `menh-32` | 38 / 38 / 0 |
| `menh-12` | L205, Tị/Hợi | blocked | ELIGIBLE | 25 / 25 / 0 |
| `menh-13` | L206, Bính or Đinh, 利達 | blocked | SOURCE_DISPUTED, against J3 `menh-28` (DSP-43) | 13 / 13 / 0 |
| `menh-15` | L207, Đồng Cự | blocked | ELIGIBLE | 44 / 44 / 0 |
| `menh-24` | L338, Đồng Lương at Dần | blocked | ELIGIBLE | 22 / 22 / 0 |
| `menh-22` | L213 女命, first line: 聰明伶俐 | blocked (L211) | ELIGIBLE, female | 558 / 0 / 0 |
| `menh-33` (new) | L213 女命, second line: 昌曲 meet, 財祿 | part of `menh-22` | SOURCE_DISPUTED, female | 120 / 130 / 14 |
| `menh-04`, `menh-09` | L201 Đinh at Ngọ; L202 Tí | blocked (L211) | still OPERAND_BLOCKED | – |

**Reading the grid column.** Every MATCH of a table line is a female chart. Every UNRESOLVED is a male chart (seat grade). For `menh-02`, part of the UNRESOLVED comes from a single-star quorum.

**Why `menh-04` and `menh-09` stay blocked.** Thiên Đồng always sits with Thái Âm at Tí and Ngọ. So L211 withholds them on male charts and L214 excludes them on female charts, and no chart can MATCH.

**Why L209 and L210 stay blocked.** They are male-only verses:
- **L209:** `menh-16` and `-17` carry their own L211, and `-18` is brightness.
- **L210:** `menh-19` needs the undefined auspicious set.

**The `menh-22` split.** The L213 verse has two lines with different predicates.
- The first line (temperament) keeps the id `menh-22`. L214 is not applied to it: L214 is about licentiousness, a different axis.
- The second line becomes `menh-33`: wealth, with the ML-1 quorum on Văn Xương and Văn Khúc. L214 is applied, because L214 says wealth is "not fine in the end".
- `menh-33` takes a forced id, so every existing id stays stable.

**New pairs.**
- **`menh-22` (DIFFERENT_AXIS, F-9).** Against the unfavourable Mệnh readings (`-05`, `-06`, `-14`, `-23`, `-28`, `-32`), it is a READING_DISPUTE on both sides, with no class change.
- **`menh-33`.** Against `menh-05`, `-14` and `-28` it is POSSIBLE. Against `-06`, `-23` and `-32` it is NEVER_ON_GRID.
- **`menh-11` against `menh-32`.** POSSIBLE. This is a cross-text pair (J2 L204 against J3 L313), handled like DSP-57.
- **`menh-13` against `menh-28`.** POSSIBLE. This is DSP-43, now a runtime pair.

**Classes that changed because of these pairs.** `menh-05` and `-14` move from ELIGIBLE to SOURCE_DISPUTED, and `menh-32` from CONDITIONAL to SOURCE_DISPUTED. `menh-28` was already disputed.

**Text corrections.**
- **DSP-41:** `menh-04` is blocked on both sexes.
- **DSP-43:** now a runtime pair.
- **DSP-52 and DSP-53:** now also attached to the male-gated L211 exclusions.
- **`menh-05` and `menh-28`:** their summaries are corrected.
- **`menh-28`:** the old entry dispute with no `against` is replaced by the declared pair.

### 12.4 Checks (revision 4)

| Check | Result |
| --- | --- |
| `validateContextualProfile`, 160 drafts as one `b3-contextual-stars/v2` profile (real engine) | ok, 0 errors; per star: Tử Vi 65, Thiên Phủ 48, Thiên Đồng 47 |
| `lintContextualProfile`, whole profile and per star | 0 findings |
| Same, with the research qualifier catalog (258 rows) | 3 BLOCKERs `FAVOURABLE_IGNORES_MALEFIC` (`menh-22`, `-29`, `-33`) and 34 `MISSING_QUALIFIER` warnings |
| Same, with the catalog rows and the catalog clause locators | 2 BLOCKERs (`menh-22`, `-33`); `menh-29` is an explained WARNING (its SOURCE_CONFLICT dispute cites J2:201 and J2:211) |
| Cycle check: linter with the grid `bothExcluded` cohort, structural pairs, the 14 pairs of §11.6 | `EXCLUSION_CYCLE_HIDES_BOTH` 0; no structural mutual-exclusion pair; none of the 14 pairs is a cycle |
| Unknown sex (§12.1) | 0 violations on 1,383 charts × 44 drafts |
| Packet validator `validate-contextual-stars-v2.mjs` and its tests | `contextual-stars-v2: OK`; 6/6 pass |
| Node locator integrity (every locator path names a node of its tree) | 0 problems |
| Profile size | 160 entries, 29,266 data nodes (v2 bounds 320 / 49,152) |

### 12.5 Open items

- **`FAVOURABLE_IGNORES_MALEFIC` on the female verses `menh-22` and `-33` (linter limitation).**
  - **What the catalog cites.** It gives two malefic clauses for Thiên Đồng in Mệnh:
    - L201 clause 12: Hợi, Canh, with sát. This is a separate unfavourable reading (`menh-06`).
    - L211 clause 1: a 男命 verse.
  - **Why neither applies.** Under DSP-58, neither is a counter-condition of a 女命 verse, and the 女命 verses state no malefic.
  - **What the linter lacks.** It does not know the sex scope of a catalog clause.
  - **Proposed linter rule (Worker C).** A catalog clause under a header of the other sex does not count for a sex-scoped entry.
  - **What that would leave.** L201 clause 12 would remain for both entries. It needs a ruling: either an explaining dispute that cites L201, as for `menh-29`, or acceptance.
- **Profile regeneration.** The committed profile `b3-contextual-stars.v2.json` is pinned to the revision 3 SPECS digest. It is not regenerated here; Worker C or the Lead will regenerate it.
- **Polarity balance, Thiên Đồng.** Encoded / blocked counts:
  - favourable 32 / 27 (revision 3: 23 / 35);
  - unfavourable 15 / 8;
  - mixed 0 / 3;
  - neutral 0 / 8.
- **Editorial (Layer C), on top of the revision 3 list (§11.10).**
  - **Stale (26).** These entries now have a changed exclusion tree, meaning or class:
    - Tử Vi: `tu_vi-menh-01`, `-03`, `-05` to `-10`, `-21` to `-25`.
    - Thiên Phủ: `thien_phu-menh-01`, `-02`, `-04` to `-08`, `-10`, `-11`.
    - Thiên Đồng: `menh-05`, `-14`, `-28`, `-32`.
  - **New drafts without an editorial entry (17).** The 8 of revision 3, plus Thiên Đồng `menh-02`, `-10`, `-11`, `-12`, `-13`, `-15`, `-22`, `-24` and `-33`.
  - **Sex wording.** Where the text describes a male-gated counter-condition, it must say that it applies to nam mệnh only. The female-only entries must name nữ mệnh (PRECONDITION_DROPPED).
  - **Orphan.** `thien_phu-huynh_de-02` is still an orphan.

## 13. Revision 5: L201 clause 12 on the 女命 verse (Lead ruling, DSP-63)

**Ruling.** L201 clause 12 is a separate reading, not a counter-condition of the 女命 verse L213. It reads: Mệnh at Hợi, Canh-born, with Kình, Đà, Hỏa, Linh or Hóa Kỵ clashing or combining (孤單 破相目疾; candidate `menh-06`). It is not imported as an exclusion into Thiên Đồng `menh-22` or `menh-33`.

**What changed:**
- **Entry disputes.** Each entry, in the candidate and in its `entryDraft`, now declares a `SOURCE_CONFLICT` entry dispute with `against: null`, citing J2:201. J2:201 is added as a related locator. This follows `menh-29` (DSP-57).
- **Dispute record.** The new DSP-63 (CROSS_READING) records the ruling. Each candidate also has a `crossReadingNote`.
- **Malefic qualifier.** It stays NOT_STATED.
- **L211.** The 男命 L211 does not apply to these entries (DSP-58). Worker C's linter rule for catalog clauses scoped to the opposite sex covers it.

**Classes.** No class changes:
- `menh-22` stays ELIGIBLE. A dispute with no `against` is not a co-matching pair under CL-1, and its pairs with the unfavourable readings are DIFFERENT_AXIS.
- `menh-33` stays SOURCE_DISPUTED.

**Checks.**

| Check | Result |
| --- | --- |
| Catalog lint with clause locators | 0 BLOCKERs |
| `FAVOURABLE_IGNORES_MALEFIC` on `menh-22`, `-29`, `-33` | each an explained WARNING (`explainedBy: SOURCE_CONFLICT`) |
| Catalog rows only, without clause locators | the three findings stay BLOCKERs, because the explanation needs the clause locators |
| Validator | 160 drafts, ok |
| Lint without catalog | 0 findings |
| Cycle check | 0 |
| Unknown-sex check | 0 violations |
| Packet validator | OK |

**Unchanged.** Every other candidate is unchanged. Editorial staleness is as in §12.5, and the profile is not regenerated.

## 14. Revision 6: Reviewer D verification pass 2 (ML-1b, H4d, N2, N6)

Source: [CIV2_D_REVIEW](../../../planning/progress/reviews/CIV2_D_REVIEW.md), "Verification pass 2".

### 14.1 ML-1b: one zone for both sides of a meeting clause (DSP-64, finding N1)

**Rule (Lead ruling ML-1b; a B3 reading choice, not the book's wording).** A meeting verb with no named zone (會合, 來相會, 相會, 沖會) is read as tam phương tứ chính. The same rule applies whichever side the clause is on:

| Listed stars in the zone | As a positive condition | As an exclusion of a favourable line |
| --- | --- | --- |
| two or more | MATCH | EXCLUDED |
| exactly one | UNRESOLVED | UNRESOLVED |
| none | NO_MATCH | does not fire |

Where 三方 or 同垣 is explicit, that zone is used and nothing wider: tam hợp for `thien_phu-menh-12`, the host palace for 空劫同垣.

**Open question OQ-ML1.** The owner may narrow the zone later, for example to tam hợp or the host palace. Any narrowing applies to both sides at once.

**Where it is applied.** To every exclusion item that uses a clause also encoded as a positive:

- **Tử Vi Mệnh lines** (`tu_vi-menh-01`, `-03`, `-05` to `-10`, `-18`, `-21` to `-25`, and `thien_phu-menh-06` for the Tử Phủ pair).
  - **L137 / L139.** The L137 counter-verse (羊陀火鈴 來相會; male charts only, DSP-58) used to be "one sát in Mệnh EXCLUDES". It is now the ML-1 quorum over Kình, Đà, Hỏa and Linh in tam phương tứ chính, the same tree as the positive `tu_vi-menh-16`. L139 names the same four.
  - **Hỏa Tinh.** It is left out for `tu_vi-menh-22` and counted only outside Mệnh for `-21`, because L274 calls it ennobling (見火星貴).
  - **L127.** The V1 EX-2 zone item is restated as the sex-neutral L127 prose (與 羊陀火鈴 沖合，吉多 亦發財). A sát in tam phương tứ chính is UNRESOLVED on every chart, because 吉多 is undefined.
- **Thiên Phủ Mệnh lines** (`thien_phu-menh-01`, `-02`, `-04` to `-08`, `-10`, `-11`, `tu_vi-menh-06`, CSI-v2-thien_phu-menh-02 and -03).
  - **Before.** There were two V1 items: L246 三方 (any one sát in tam hợp EXCLUDES) and the EX-2 opposite palace (UNRESOLVED).
  - **After.** They are one item: the L237 quorum (羊陀火鈴 會合, tam phương tứ chính), the same tree as the positive CSI-v2-thien_phu-menh-01.
  - **Contained clauses.** That item contains L246 三方會 (male; tam hợp, a narrower zone) and L249 沖會 (female; the same zone), so neither adds an item.
  - **Unchanged.** 空劫同垣 (male, host palace).
- **Not changed.**
  - L211 (火鈴殺湊), because its seat grade decides every case.
  - The CO-1 minor-star clauses that contain 會 but that no candidate encodes as a positive, for example J2:706 祿存 … 會 羊陀火鈴 空劫. They keep the V1 coding (host MATCH, zone UNRESOLVED) and are left for OQ-ML1.

**Effect on base rates** (full 13,824-chart grid, real engine; revision 5 against revision 6).

The unfavourable meeting readings do not change, because their conditions were already ML-1:

| Entry | MATCH | UNRESOLVED |
| --- | ---: | ---: |
| CSI-v2-thien_phu-menh-01 (J2:237 好詐) | 507 | 421 |
| CSI-v2-thien_phu-menh-04 (J2:249, female) | 248 | 209 |
| `tu_vi-menh-16` (J2:137, male) | 223 | 221 |
| `tu_vi-menh-20` (J2:139, male) | 34 | 40 |
| `thien_phu-menh-12` (J2:246 三方, male) | 158 | 277 |

On the charts where an unfavourable reading MATCHes, the favourable lines of its cell come out as follows. No favourable line MATCHes on any of these charts, before or after.

| Unfavourable reading (charts) | Favourable EXCLUDED, before → after | Favourable UNRESOLVED, before → after |
| --- | --- | --- |
| `tu_vi-menh-16` (223) | 54 → **100** | 53 → **5** |
| `tu_vi-menh-20` (34) | 1 → 3 | 2 → 0 |
| CSI-v2-thien_phu-menh-01 (507) | 277 → 277 | 0 → 0 |
| CSI-v2-thien_phu-menh-04 (248) | 248 → 248 | 0 → 0 |
| `thien_phu-menh-12` (158) | 16 → 16 | 0 → 0 |

The favourable lines themselves (MATCH / UNRESOLVED / EXCLUDED):

| Entry | Revision 5 | Revision 6 |
| --- | --- | --- |
| `tu_vi-menh-01` | 6 / 12 / 2 | 6 / 13 / 1 |
| `tu_vi-menh-03` | 9 / 34 / 5 | 9 / 35 / 4 |
| `tu_vi-menh-05` | 8 / 58 / 22 | 8 / 67 / 13 |
| `tu_vi-menh-06` | 28 / 29 / 41 | 28 / 47 / 23 |
| `tu_vi-menh-07` | 15 / 39 / 2 | 15 / 40 / 1 |
| `tu_vi-menh-08` | 22 / 73 / 23 | 22 / 73 / 23 |
| `tu_vi-menh-09` | 4 / 105 / 25 | 4 / 94 / 36 |
| `tu_vi-menh-10` | 27 / 59 / 10 | 27 / 63 / 6 |
| `tu_vi-menh-18` | 12 / 43 / 41 | 12 / 45 / 39 |
| `tu_vi-menh-21` | 14 / 43 / 3 | 14 / 43 / 3 |
| `tu_vi-menh-22` | 6 / 17 / 1 | 6 / 15 / 3 |
| `tu_vi-menh-23` | 24 / 127 / 41 | 24 / 129 / 39 |
| `tu_vi-menh-24` | 14 / 22 / 4 | 14 / 23 / 3 |
| `tu_vi-menh-25` | 14 / 38 / 2 | 14 / 38 / 2 |
| `thien_phu-menh-01` | 2 / 2 / 40 | 2 / 18 / 24 |
| `thien_phu-menh-02` | 41 / 15 / 40 | 41 / 44 / 11 |
| `thien_phu-menh-04` | 14 / 8 / 26 | 14 / 30 / 4 |
| `thien_phu-menh-05` | 18 / 7 / 31 | 18 / 31 / 7 |
| `thien_phu-menh-06` | 6 / 14 / 26 | 6 / 32 / 8 |
| `thien_phu-menh-07` | 31 / 10 / 27 | 31 / 29 / 8 |
| `thien_phu-menh-08` | 22 / 4 / 36 | 22 / 14 / 26 |
| `thien_phu-menh-10` | 21 / 10 / 19 | 21 / 21 / 8 |
| `thien_phu-menh-11` | 22 / 4 / 8 | 22 / 4 / 8 |
| CSI-v2-thien_phu-menh-02 (female) | 139 / 35 / 422 | 139 / 209 / 248 |
| CSI-v2-thien_phu-menh-03 (female) | 7 / 1 / 10 | 7 / 5 / 6 |

**Reading the tables.**
- **No MATCH changes, and no new MATCH appears.** ML-1b only moves charts between EXCLUDED and UNRESOLVED.
- **Two-star half of the rule.** Two sát in the zone, one of them opposite, now EXCLUDE. This is the N1 fix: `tu_vi-menh-16`'s co-matching favourable lines go from 53 UNRESOLVED to 5.
- **One-star half of the rule.** A single sát now gives UNRESOLVED instead of EXCLUDED:
  - for Tử Vi, a single sát in Mệnh (the old host-sufficient reading);
  - for Thiên Phủ, a single sát in tam hợp (the V1 any-one reading of 三方).
- **Totals.** Over the Tử Vi lines, EXCLUDED goes 222 → 196 and UNRESOLVED 699 → 725. Over the Thiên Phủ lines, EXCLUDED goes 685 → 358 and UNRESOLVED 110 → 437.
- **Mirror check.** The counts of CSI-v2-thien_phu-menh-02 now mirror those of CSI-v2-thien_phu-menh-04. Its 248 EXCLUDED and 209 UNRESOLVED equal -04's 248 MATCH and 209 UNRESOLVED; the co-match table shows all 248 of -04's MATCH charts excluding a favourable line.

### 14.2 H4d: the two favourable meeting lists still blocked

- **Thiên Đồng `menh-03`** (J2:201, 未宮次之: the same 嘉會 with Mệnh at Mùi ranks next).
  - **Encoding.** As for `menh-02`: the ML-1 quorum over Thiên Lương, Tả Phù and Hữu Bật in tam phương tứ chính, and the Bính stem carried from the 嘉會 clause (elliptic, DSP-41).
  - **Exclusion.** The male-gated L211 (DSP-58). L214 does not apply, because Mùi is Đồng Cự.
  - **Class.** CONDITIONAL_CANDIDATE. Grid: 1 MATCH, 1 UNRESOLVED (a rare seat).
- **`thien_phu-menh-15`** (J2:245, male: 加之權祿 喜相逢，魁昌左右 來相會，附鳳攀龍 上九重).
  - **ML-1 resolves every operand.** Both lists get their own ML-1 quorum in tam phương tứ chính: 魁昌左右 (at least two of Thiên Khôi, Văn Xương, Tả Phù, Hữu Bật), and 權祿 (Hóa Quyền and Hóa Lộc both there).
  - **Why it cannot MATCH.** With Thiên Phủ in Mệnh, the only carriers that occur in that zone on the grid are Tử Vi or Vũ Khúc for Hóa Quyền (Nhâm, Canh) and Liêm Trinh or Vũ Khúc for Hóa Lộc (Giáp, Kỷ). These stems never coincide, so natal Tứ Hóa never puts both there.
  - **Grid check of the recorded tree** (59 nodes, depth 6): 0 MATCH, 101 UNRESOLVED.
  - **Class.** EVIDENCE_INSUFFICIENT (`STRUCTURALLY_UNSATISFIABLE`), following the DSP-56 precedent, with `disagreesWithA: true` (A had OPERAND_BLOCKED). The tree is recorded as the candidate's condition, with no draft.
  - **The disjunctive alternative (DSP-65).** The reading of 權祿 that DSP-12 uses for 加權祿 (either one) would give 76 MATCH and 25 UNRESOLVED. That choice is the Lead's or the owner's.

### 14.3 N2: J2:201 若居巳亥 雖美而淫 (DSP-66)

**The line.** 女命 會吉星 作命婦，旺夫益子 極賢能，若居巳亥 雖美而淫. The clause is female-scoped by its own words (女命). J2:201 is the entry prose, not a verse under a header.

**Reading.** 若居巳亥 opens a new condition. 雖美 而淫 is concessive: it adds a character judgement and does not negate the favourable readings of those seats. So it is a separate candidate, not an exclusion (Rule E: not dropped).

**Encoding.** `menh-08`, MIXED: native_sex female, Thiên Đồng in Mệnh, Tị or Hợi. Grid: 98 MATCH.
- **The intersection reading** (continuing 會吉星, an undefined set) stays recorded in DSP-66. That reading was the revision 3 to 5 coding, and it kept the clause OPERAND_BLOCKED.

**Reported together, not as a group.**
- `menh-08` and the favourable female readings of the same seats (`menh-02`, `-12`, `-22`, `-33`) declare SOURCE_CONFLICT entry disputes against each other, citing J2:201.
- The resolver therefore reports each co-matching pair together as a DECLARED_DISPUTE conflict (REPORT_BOTH_WITH_CONFLICT, no winner). The resolver forms these conflicts whatever the valence, and `menh-08` is MIXED.
- **Why no shared mutual-exclusion group.** A group would also flag the favourable members against each other, for example `menh-22` with `-33` at Thìn, although those readings agree.
- **Classes.** All five are SOURCE_DISPUTED: `menh-12` and `-22` were ELIGIBLE, and `menh-02` was CONDITIONAL.

### 14.4 N6: MX-26 can be one-sided (note only)

On 1964-01-15 h12 (female), the favourable `thien_di-07` MATCHes while the unfavourable tail `thien_di-05` is UNRESOLVED. The cause is the CO-1 coding of J2:709 (加吉星, a formation placeholder), which the V1 coding applies to the tail only.

Nothing is hidden: the tail is withheld fail-closed. But on such charts the two readings of MX-26 are not reported together. No change.

### 14.5 Checks, profile and golden cases (revision 6)

| Check | Result |
| --- | --- |
| `validateContextualProfile`, 162 drafts (real engine) | ok; per star: Tử Vi 65, Thiên Phủ 48, Thiên Đồng 49 |
| `lintContextualProfile`, without the catalog | 0 findings |
| Same, with the catalog rows and `qualifierClauses` | 0 BLOCKERs; `FAVOURABLE_IGNORES_MALEFIC` on `menh-22`, `-29`, `-33` explained (WARNING); 36 MISSING_QUALIFIER, all classified |
| Cycle check (grid `bothExcluded` cohort, structural pairs) | `EXCLUSION_CYCLE_HIDES_BOTH` 0; no structural mutual-exclusion pair |
| Unknown sex (§12.1; 1,383 charts × 46 drafts with a `native_sex` leaf) | 0 violations; no ungated sex-verse exclusion node |
| Packet validator and its tests | OK; 6/6 |
| `buildContextualProfile --write` / `--check`; `contextualReport --write` / `--check` | written; OK (162 entries, 0 enabled, profile blockers 0) |

**Generator tables (`backend/scripts/buildContextualProfile.mjs`).**
- **QUALIFIER_NOTES:** two notes for `menh-08` (birth_stem, malefic: SAME_LINE_OTHER_CLAUSE).
- **PENDING_EDITORIAL_FINDINGS:** five interim items pending Worker A.
  - The missing text of `menh-03` and `-08`.
  - The labels of `menh-02`, `-12`, `-22`, now SOURCE_DISPUTED.
  - The list must be empty again at the PR.

**Contextual tests:** 427, 409 pass, 18 fail.

The golden expectations that change (fixture not edited; Worker C re-derives):

| Case | Entry | New output |
| --- | --- | --- |
| X-TV-MENH-HOST | `tu_vi-menh-01` | UNRESOLVED (FORMATION_PLACEHOLDER), was EXCLUDED: one sát in Mệnh is the half-quorum |
| V2-SEX-TV01-M | `tu_vi-menh-01` | UNRESOLVED, was EXCLUDED (the same) |
| X-TV-MENH18-KD | `tu_vi-menh-18`, `-08`, `-23` | UNRESOLVED, was EXCLUDED |
| C-MX04, C-MX04-AT | `tu_vi-menh-05` | UNRESOLVED, was EXCLUDED |
| X-TP-MENH-TH | `thien_phu-menh-01` | UNRESOLVED, was EXCLUDED: one sát in tam hợp is the half-quorum |
| R-TP-MENH-KD | `thien_phu-menh-01` | UNRESOLVED, was EXCLUDED |
| V2-TP-MENH02-EX | CSI-v2-thien_phu-menh-02 | UNRESOLVED, was EXCLUDED |
| X-TP-MENH-KIEP | `thien_phu-menh-01` | still EXCLUDED; the 空劫同垣 item is now `$.items[1]` (was `$.items[2]`) |
| V2-TD-MENH02-12-F, V2-TD-MENH02-ONE, V2-TD-MENH02-12-NEG | `menh-08`, `menh-22` | new MATCHes (female Tị/Hợi; `-22` joins the sub-profile as a dispute target), with DECLARED_DISPUTE conflicts of `menh-08` against `-02`, `-12` and `-22` |

Other failing tests:
- **The aggregate test.** "Golden expectations hold against the full committed profile" fails on the same changes.
- **Golden coverage.** `menh-03` needs a positive case.
- **The L211 list test.** It must add `menh-03`.
- **The two editorial tests** (the report's editorial count, and the preview needing text). They fail on the missing text of `menh-03` and `-08`.
- **The hand-built resolver test** "one MATCH and NO_MATCH per star". It expects `tu_vi-menh-01` with Kình Dương in Mệnh on a male chart to be EXCLUDED; it is now UNRESOLVED (ML-1b).

**Editorial (Layer C), now stale.**
- **Exclusion or class changed (28).**
  - Tử Vi: `tu_vi-menh-01`, `-03`, `-05` to `-10`, `-18`, `-21` to `-25`.
  - Thiên Phủ: `thien_phu-menh-01`, `-02`, `-04` to `-08`, `-10`, `-11`; CSI-v2-thien_phu-menh-02, -03.
  - Thiên Đồng: `menh-02`, `-12`, `-22`.
- **Conflict note to add.** `menh-33` needs a conflictNote against `menh-08`.
- **New drafts without text:** Thiên Đồng `menh-03`, `-08`.
- **Wording.** The caution notes of the Tử Vi and Thiên Phủ Mệnh lines should say that one sát leaves the reading open, and that two in the three directions and the opposite palace withhold it.

## 15. Lead integration notes (after revision 5; renumbered from a second §14 in revision 7, Reviewer D P3-3)

- **Scope id.** `CSI-v2-thien_phu-menh-02` carried the same scope code as `CSI-v1-thien_phu-menh-02` (`THIEN_PHU_MENH_02`). The resolver counted that as a duplicate on the cohort. Every V2 candidate whose scope code collided with a V1 code now carries a `V2` infix, in both the candidate and the entry draft: `TU_VI_MENH_V2_01` and `THIEN_PHU_MENH_V2_01` through `THIEN_PHU_MENH_V2_04`. This was re-applied after revision 6. Text only; no tree changed.
- **MX-04 is currently unreachable.** Under ML-1, `tu_vi-menh-16` needs two of Kình Dương, Đà La, Hỏa Tinh and Linh Tinh in the Mệnh zone. Any Kình Dương, Đà La or Linh Tinh in that zone leaves `tu_vi-menh-22` UNRESOLVED through its L127 item. So the two never MATCH on the same chart, and the "reported both ways with `-16`" wording above (§5, §10) describes the group's intent, not an observed result. The group is kept, because the opposition is real. The resolver test asserts that it is unreachable on the cohort, and fails with a request for a golden case if a chart ever reaches both.
- **Co-matching V1 pairs.** The §11.6 cycle removals made `tu_vi-thien_di-06`/`-07`, `thien_phu-no_boc-04`/`-05` and `thien_phu-phuc_duc-04`/`-06` co-matchable. Each carries a declared `SOURCE_CONFLICT` on both sides, and the resolver reports them.

## 16. Revision 7: one 權祿 convention (Lead ruling DSP-65 revised; Reviewer D pass 3, P3-1)

**Finding.** Two lines read 權祿 differently:
- **J2:245 (`thien_phu-menh-15`).** Revision 6 required both Hóa Quyền and Hóa Lộc, and read 祿 as Hóa Lộc only.
- **J2:643 (`thien_phu-tai_bach-05`).** It MATCHed on 祿 alone, with 祿 read as Hóa Lộc or Lộc Tồn (DSP-35, DSP-62).

### 16.1 The ruling

**DSP-65, revised.** 權祿 together means a Quyền carrier and a 祿 star.
- **Readings of 祿.** 祿 may be read as Hóa Lộc or as Lộc Tồn, and both readings are recorded.
- **Intersection principle (PILOT §2.4).** The line MATCHes only where both readings hold: Hóa Quyền with Hóa Lộc, and Hóa Quyền with Lộc Tồn. The stars must be in the zone each line's text requires.
- **UNRESOLVED.** A chart that satisfies one reading only is UNRESOLVED, and so is a chart with only 權 or only 祿.
- **NO_MATCH.** A chart with neither.
- **Source-stated disjunctions.** A line that states "權 or 祿" disjunctively would be kept as stated. Neither line does.
- **What it supersedes.** The disjunctive pair-list reading of DSP-12 for 權祿, and the DSP-35 / DSP-62 coding of J2:643.

Tree: `or(and(Quyền, Hóa Lộc, Lộc Tồn), and(or(Quyền, Hóa Lộc, Lộc Tồn), formation))`.

### 16.2 `thien_phu-tai_bach-05` (J2:643 廉貞武曲 同加權祿 為富奢翁)

**The text.** 加權祿 is a bare 加 (the host palace) and states no disjunction, so the line is conformed.

**Why it cannot MATCH.** In Tài Bạch with Thiên Phủ and Vũ Khúc (Tí/Ngọ), the only Quyền carrier is Vũ Khúc, which needs a Canh birth.
- **Hóa Lộc reading.** Hóa Lộc on Vũ Khúc needs a Kỷ birth, so it never meets Canh.
- **Lộc Tồn reading.** Lộc Tồn sits at Ngọ only for Đinh or Kỷ births and at Tí only for Quý, so it never meets Canh either.

Since neither reading of 權祿 can hold, every positive is UNRESOLVED.

**Class.** EVIDENCE_INSUFFICIENT (`STRUCTURALLY_UNSATISFIABLE`). It has no draft and has left the profile, which now holds 161 entries.

**Grid (full 13,824 charts).**

| Reading | MATCH | EXCLUDED | UNRESOLVED |
| --- | ---: | ---: | ---: |
| Revision 7 tree | 0 | 0 | 42 |
| Revision 6 tree, recomputed | 3 | 1 | 10 |

The revision 6 hint stored in the spec was still the V1 hint (7 MATCH, 7 EXCLUDED).

### 16.3 `thien_phu-menh-15` (J2:245, male)

**Encoding.** The 權祿 item puts Hóa Quyền (Tử Vi or Vũ Khúc), Hóa Lộc (Liêm Trinh or Vũ Khúc) and Lộc Tồn in tam phương tứ chính, under ML-1b (喜相逢 is a meeting verb). The 魁昌左右 quorum is unchanged.

**Why every positive is still UNRESOLVED.**
- **Hóa Lộc reading.** It never holds: natal Hóa Quyền and Hóa Lộc never share that zone with Thiên Phủ in Mệnh.
- **Lộc Tồn reading.** It can hold.

So every positive is UNRESOLVED on the reading of 祿.

**Class.** EVIDENCE_INSUFFICIENT, reason `UNRESOLVED_READING`: "unresolved reading of 祿 (Hóa Lộc vs Lộc Tồn)". It is no longer recorded as structurally unsatisfiable.

**Grid (full 13,824 charts).**

| Reading | MATCH | UNRESOLVED |
| --- | ---: | ---: |
| Revision 7 tree | 0 | 181 |
| Lộc Tồn reading alone, for the record | 14 | 3 |

The 1,192 UNRESOLVED stored before was again the V1 hint. The grid hints of both lines are now recomputed on the recorded trees.

**Reviewer D's example: 1992-04-15 h22, male, Nhâm.**
- **Chart.** Thiên Phủ in Mệnh at Tị; Tử Vi with Hóa Quyền and Lộc Tồn at Hợi (Thiên Di).
- **Result.** UNRESOLVED. The Lộc Tồn reading holds, but the Hóa Lộc reading does not.
- **The supports.** On this chart the 魁昌左右 quorum is also open: Văn Xương is the only one in the zone, since Thiên Việt is not 魁. So even the Lộc Tồn reading alone would give UNRESOLVED here.

### 16.4 Checks (revision 7)

| Check | Result |
| --- | --- |
| Generator reproduces the committed revision 6 SPECS.json, before the change | byte-identical (after adding the V2 scope-code infix of the Lead's integration commit) |
| `validateContextualProfile`, 161 drafts (real engine) | ok |
| Catalog lint with `qualifierClauses` | 0 BLOCKERs; 3 explained `FAVOURABLE_IGNORES_MALEFIC` WARNINGs (`menh-22`, `-29`, `-33`); 36 MISSING_QUALIFIER, all classified |
| Cycle check | `EXCLUSION_CYCLE_HIDES_BOTH` 0; no structural mutual-exclusion pair |
| Unknown sex | 0 violations |
| Packet validator and its tests | OK; 6/6 |
| `buildContextualProfile`, `contextualReport` | `--write` and `--check`: OK (161 entries, 0 enabled, profile and editorial blockers 0) |

**Generator table.** `PENDING_EDITORIAL_FINDINGS` lists `EDITORIAL_EXTRA|CSI-v1-thien_phu-tai_bach-05`, pending Worker A. Its editorial entry no longer has a profile entry. The list must be empty again at the PR.

**Golden cases that change** (fixture not edited). The entry is no longer in the profile. The output its revision 7 tree would give, if it were encoded, is shown for reference:

| Case | Expected | Revision 7 |
| --- | --- | --- |
| H-TP05-CANH (Canh, Hóa Quyền) | UNRESOLVED | entry absent (as encoded: UNRESOLVED, unchanged) |
| H-TP05-KY-NOLOC (Kỷ, Hóa Lộc, no Lộc Tồn) | NO_MATCH | entry absent (as encoded: UNRESOLVED, only 祿) |
| H-TP05-KY-LOC (Kỷ, Hóa Lộc and Lộc Tồn at Ngọ) | MATCH | entry absent (as encoded: UNRESOLVED, no 權) |
| H-TP05-KY-LOC-VK (Kỷ, Lộc Tồn, Văn Khúc with Kỵ) | EXCLUDED | entry absent (as encoded: UNRESOLVED, the condition is not met so the exclusion is not reached) |

**Other failing tests** (452 tests, 442 pass, 10 fail). All of them follow from the entry leaving the profile:
- **Golden entry-source tests.** "golden entries exist in the entry source" and "every golden sub-profile validates".
- **The aggregate test.** "golden expectations hold against the full committed profile".
- **The co-match test.** It expects the V1 pair `tai_bach-05` / `tai_bach-02` (NEVER_BY_EXCLUSION) to be in the profile.
- **Two editorial tests.** The report's editorial cross-check and the preview list: `tai_bach-05` keeps an editorial entry without a profile entry.

**Editorial (Layer C).** `thien_phu-tai_bach-05` is now an orphan: its entry should be withdrawn. No other entry changes. `thien_phu-menh-15` has no editorial entry.
