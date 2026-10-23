# CSI V1 review F2: domain, source fidelity and Vietnamese editorial

**Reviewer:** F2 (independent; did not author the material). Model `claude-opus-5-5`. AI review only: this is not a human, classical-expert, board or owner approval.
**Target:** `origin/claude/contextual-star-v1` @ `79ed716`, `docs/knowledge/research/contextual-stars-v1/`, `backend/src/knowledge/semantics/profiles/b3-contextual-stars.v1.json`, `docs/engineering/semantic-engine/contextual-report.json`.
**Method:** re-read J2 L125–386 and L553–846 against every Tử Vi and Thiên Phủ cell, the dispute locators, all 147 candidates (condition and exclusion trees dumped by a scratch script) and all 99 editorial entries. The resolver was run over the 1,152-chart cohort with a scratch script on the `castChart` path, and six matched charts were checked by hand. The profile was diffed against the spec drafts: 99 entries, 0 enabled, 0 policy-blocked palaces, and condition, exclusion and valence identical to the drafts. No research file was edited.

**Verdict:** FAIL for release-readiness of the pilot as drafted: 2 HIGH findings and several MEDIUM ones. The data stays disabled and WITHHELD, so nothing leaks. The packet is honest about its limits, and most of it holds up.

## Pass rates for what was sampled

| Area | Sample | Pass |
| --- | --- | --- |
| Matrix cell status | 36 cells: all 24 Tử Vi and Thiên Phủ cells and 12 others | 31/36 (86%) |
| Hard disputes re-read | 19 of the 29 | 17/19 (89%) |
| Spec fidelity, PILOT_READY | all 99 (every REPORT_BOTH member, every `birth_stem` and `tu_hoa` user, top matchers) | 92/99 (93%) on condition, exclusion, valence and sensitivity; 77/99 (78%) when the auto-declared conflict metadata is counted |
| Birth-stem lists and branches | 21 ready `birth_stem` candidates | 21/21 |
| EXCLUDED decisions | all 48 | 44/48 |
| Overlaps with the claims and domain candidates | 8 relations | 7/8 |
| Editorial, 99 entries | all 99 | 60/99 with no MEDIUM issue; 0 HIGH; no health, death or fertility term; certainty-word check clean except 3 phrases |
| Hand-checked matched charts | 6 | 4 correct by spec and source; 2 show the HIGH defects below |

## SPEC

1. **HIGH: `thien_phu-menh-12` over-matches** (J2 L246 `三方會`, L237). The condition counts any one of four sát in Mệnh or either tam hợp palace. It matched 61 of the 92 cohort charts with Thiên Phủ in Mệnh (66%). Hand checks:
   - 1985-04-15 h18 m: Linh Tinh in Mệnh;
   - 1985-08-15 h18 f: only Đà La, in Quan Lộc.

   The verse names four sát meeting across the three directions, and PILOT §2.4 says "conditions take the intersection of ambiguous readings". The disjunctive single-star reading is the union, so the method is applied backwards for this condition. The same union reading is correct on the exclusion side of `-01`…`-11`. Result: the character image (crafty, toil) becomes the default Thiên Phủ Mệnh reading.
   **Fix:** require at least two of the four in the zone, or MATCH only on host presence with the tam hợp case UNRESOLVED. Record the quorum dispute in DSP-11 and DSP-12.
2. **HIGH: brightness tail of the co-host's own entry dropped** in `tu_vi-quan_loc-08` (L747 `陷宮` → `貪汙`), `tu_vi-tai_bach-09` (L645 `陷地貧窮`) and `tu_vi-dien_trach-06` (L775 `陷宮退祖`). Each Tham Lang entry carries a hãm-keyed adverse clause next to its Tử Vi sub-clause. The exclusion audits list only minor-star clauses and the end tails; the hãm clause is neither encoded nor audited. The runtime grades Tham Lang **H** at Mão and Dậu in every matched chart checked (1988-03-15 h6 f/m; 1984-07-15 h12; Điền Trạch at Dậu). The engine therefore says "office and power", "household grows richer" and "has an ancestral estate" exactly where the entry's own clause reads corrupt official, poverty and leaving the estate. The pattern is inconsistent with `thien_phu-quan_loc-05` and `thien_phu-phuc_duc-05`, which were EXCLUDED for the same kind of clause.
   **Fix:** add a `brightness{tham_lang:[H]}` exclusion, which is UNRESOLVED, or EXCLUDE all three as BLOCKED_OPERAND_BRIGHTNESS. The same pattern without a practical effect appears in `tu_vi-quan_loc-05` (L750 `陷地成敗`; the runtime grades Thiên Tướng V) and `tu_vi-no_boc-04` (L726 `陷宮`; the runtime grades Phá Quân V): LOW, but encode them for consistency.
3. **MEDIUM: 15 or more auto-declared SOURCE_CONFLICT pairs cannot co-match.** PILOT §2.6 restricts auto-declaration to pairs that "can co-match". The pairs include:
   - `tu_vi-menh-06/07/08/21/22/23/24` vs `-11`;
   - `tu_vi-dien_trach-01/04/05/06` vs `-02`;
   - `tu_vi-phuc_duc-01/02/03/07` vs `-04`.

   Tử Vi holds at most one other main star, and an exact solo host excludes a pair. `tu_vi-menh-01` and `-03` (always solo at Tí and Ngọ) vs `-11`, and `tu_vi-tai_bach-01` vs DE-P2-05 (Kình at the four tombs cannot sit with a solo Tử Vi at Tí or Ngọ), are the same case.
   **Fix:** run the co-match test structurally (host star sets and branches) and drop the disjoint pairs. The editorial conflict notes built on them must change too (see EDITORIAL 4).
4. **MEDIUM: fatalistic, moral and character images are PILOT_READY:** `tu_vi-menh-16` (L137 `只好空門`), `thien_phu-menh-13` (L246), `tu_vi-menh-19` (L138, a minister failing in duty) and `thien_phu-menh-12` (`奸詐`). The parallel death and injury verses (`-17`, `-20`) are counter-condition only, and these carry no information beyond that role.
   **Fix:** EXCLUDE them as counter-conditions, or gate them behind an explicit owner decision.
5. **LOW: MX-16** (`tu_vi-dien_trach-04/05`, KEEP vs SELF) is a REPORT_BOTH conflict although DSP-20 states that KEEP and SELF are compatible. It is carried only because Worker A labelled CSI-D-058 parse-dependent, and parse-dependent disputes change no status. Use an agreement group or a note instead.
6. **LOW: CO-1 withholding of explicit pair clauses** (`tu_vi-phuc_duc-08/09`, `tu_vi-thien_di-04`, `thien_phu-thien_di-04`). The co-host's solo-scoped opening is used as the counter-reading, although CO-1 says a solo clause is not met when a main star co-hosts. This is fail-closed, so acceptable, but the asymmetry should be recorded; REPORT_BOTH would be the consistent mode.
7. **LOW: `scope.summary` names one example star as if it were the condition.** Examples:
   - `tu_vi-menh-16` "and Kình Dương";
   - `thien_phu-menh-12` "Kình Dương in Mệnh or…";
   - `thien_phu-menh-13` "and Địa Kiếp";
   - `tu_vi-no_boc-07/08`, `tu_vi-tai_bach-10`, `thien_phu-tai_bach-02`.

   Reviewers read these summaries.
8. **Verified correct:**
   - every branch, stem set and co-host of the 21 ready `birth_stem` candidates against L128–134, L184, L224, L237–242, L274, L316, L355 and L372;
   - no Mệnh clause cited outside Mệnh (0 cross-palace citations);
   - EXM-TV fail-closed handling of L137 and L139;
   - DSP-35 intersection for `thien_phu-tai_bach-05`;
   - DSP-02 Canh Thiên Tướng Kỵ as UNRESOLVED (the cohort shows `TU_HOA_SCHOOL_VARIANT`).

## MATRIX

1. **MEDIUM: `thien_phu:phu_the` SOURCE_SUPPORTED is inflated.** Its base clause L584 opens with `相生`. Worker B rightly treats this as an element-generation condition with no operand (`thien_phu-phu_the-01` INSUFFICIENT_NO_OPERAND), and the section uses it as a condition elsewhere (L571, L574, L593, L594). **Fix:** set the cell to CONDITIONAL_SUPPORT.
2. **MEDIUM: CSI-D-002 cites the wrong pair.** L138 (Tử Vi in Mệnh at Thìn/Tuất, Phá Quân opposite) and L367 (Phá Quân in Mệnh, Tử Vi opposite) describe different Mệnh hosts, so no chart is covered by both. The real contradiction is L133 (Tử Tướng 財官格) against L138 (`富而不貴`), which Worker B used for MX-02. **Fix:** re-point the locators to L133, L316 and L138. Remove `pha_quan:menh` from the cell list; that cell stays in conflict through CSI-D-001 and CSI-D-019.
3. **MEDIUM: CSI-D-003 is marked hard but is a counter-condition.** L139 is conditioned on the four sát meeting, so it narrows L132 and L355 rather than contradicting them. This is how Worker B handled it (fail-closed exclusion). **Fix:** downgrade it to soft. `that_sat:menh` then becomes CONDITIONAL_SUPPORT, because CSI-D-018 is only parse-dependent.
4. **LOW–MEDIUM: "0 INSUFFICIENT_EVIDENCE" holds only at cell grain.**
   - `that_sat:dien_trach` rests on two co-host clauses: L770 (`心不欲`, semantically opaque) and L772 (`自置`). Only Liêm Sát at Sửu/Mùi has a readable statement; Tử Sát has none.
   - `that_sat:tai_bach` and `thien_luong:phuc_duc` cover 6 of 12 branches.
   - The 42 brightness-only cells are CONDITIONAL, but the engine cannot evaluate them.

   **Fix:** add a per-branch coverage fraction, or mark `that_sat:dien_trach` INSUFFICIENT_EVIDENCE.
5. **LOW: `thien_luong:menh` uses a generic base.** Its base (L340) is a character description, the same kind of text as the intro physiognomy the method excludes. Its second half needs Tả/Hữu/Xương/Khúc. The baseStatus should be CONDITIONAL.
6. **LOW: `thien_co:phu_the` is SOURCE_SUPPORTED on a line the gist itself calls garbled (L578).**
7. **LOW: MATRIX.md L177 says Thiên Phủ's Nhâm Khoa goes to Tả Phù "in the runtime table" only;** T1 Tân Biên and iztro read Tả Phù too (PILOT DSP-01 has this right).
8. **Verified:** every other Tử Vi and Thiên Phủ cell status, including the six policy-blocked cells (preamble-conditioned), plus CSI-D-001, 006, 008, 009, 011, 012, 017, 022, 023, 047, 048, 057, 059, 060, 063, 064 and 065 as real contradictions, and D-068 as structural.

## EDITORIAL

1. **MEDIUM: engine withholding attributed to the source.**
   - 19 Mệnh cautions say "Sách cổ không giữ cách này…" or "Theo sách cổ, cách này không còn giữ…" (all favourable `tu_vi-menh-*` and `thien_phu-menh-*`). The source never cancels a branch-table grade; EXM-TV and the tam hợp exclusion are Worker B's fail-closed construction from counter-verses.
   - `tu_vi-menh-16` P2 says the verse "là lý do sách cổ không giữ nhiều cách thuận lợi".
   - In palace sections the same phrase is used for CO-1 minor-star triggers (`tu_vi-tai_bach-05`, `-09`; `thien_phu-tai_bach-03`). In `tu_vi-dien_trach-06` the Tham Lang entry itself treats Hỏa and Linh favourably (L775).

   **Fix:** "Mô tả này không được áp dụng khi…", and for counter-verses "sách cổ có câu phú theo hướng khác cho trường hợp…".
2. **MEDIUM: "không giữ" used where the engine only holds back.**
   - `thien_phu-thien_di-03`: "Mô tả cũng không giữ khi… Đà La gặp thêm sát tinh". That trigger is brightness-keyed and UNRESOLVED.
   - `tu_vi-phu_the-01`: the caution omits the Lộc Tồn hold (`loc_ton` with an UNRESOLVED formation).
   - `thien_phu-thien_di-01` and `thien_phu-tai_bach-02`: the tam phương and Hỏa holds are not mentioned. These are LOW and were self-reported.
3. **MEDIUM: fatalism and certainty.**
   - `thien_phu-menh-13` P1: "chỉ khi theo đời sống tu hành mới được hưởng phúc".
   - `tu_vi-menh-16` P1: "lá số ấy hợp với con đường tu hành".
   - `tu_vi-menh-19` P1 keeps the moral failure as the image.
   - `tu_vi-menh-18` K: "áp dụng cho mọi lá số có Tử Vi ở hai vị trí ấy".

   The disclaimers follow, but the lead sentences state the outcome.
4. **MEDIUM: false conflict notes, inherited from SPEC 3.**
   - `tu_vi-menh-01/03/06/07/08/21/22/23/24` present the Tử Phá clerk prose as "các nguồn ghi khác nhau".
   - `tu_vi-dien_trach-01/04/05/06` do the same with Tử Phá `退祖`.
   - `tu_vi-phuc_duc-01/02/03/07` do the same with Tử Phá toil.
   - `tu_vi-tai_bach-01` does the same with Kình at the four tombs.

   None of these can apply to the same chart. Use a context note, or drop it.
5. **MEDIUM: `tu_vi-quan_loc-02` P2 misstates the counterpart.** It says the favourable Quan Lộc image applies "khi không có sát tinh". The L738 opening is keyed to temple brightness plus Tả/Hữu/Xương/Khúc/Khôi/Việt (EXCLUDED, BLOCKED_OPERAND_BRIGHTNESS). It also adds "lời nhắc nhẹ", softening the source.
6. **MEDIUM: brightness dependency not explained** in `tu_vi-quan_loc-08`, `tu_vi-tai_bach-09` and `tu_vi-dien_trach-06`. This follows from SPEC 2.
7. **LOW: embellishments not in the spec.**
   - `thien_phu-dien_trach-01` "một trong những hình ảnh đầy đặn nhất";
   - `thien_phu-dien_trach-05` "qua nhiều đời";
   - `tu_vi-menh-22` "trường hợp hiếm…": inaccurate, since Hỏa with Tham Lang is a standard favourable pairing;
   - `thien_phu-thien_di-03` "trở thành một thương nhân lớn": outcome wording;
   - `thien_phu-tai_bach-01` "kho tàng của lá số": a generic gloss.
8. **LOW: money imagery is at the edge of the rule.** Examples: "hết sức sung túc", "chủ nhà sung túc, sống phong lưu", "có kết quả về tiền bạc", "tiền của đến… bất ngờ". All are disclaimed. Prefer "hình ảnh đủ đầy".
9. **LOW: repetition.** The Nhâm Khoa sentence appears on Tài Bạch entries that do not depend on it (`tu_vi-tai_bach-04/05`, `thien_phu-tai_bach-01..03/05`), and `thien_phu-tai_bach-01` to `-03` do not say there is no dependence. The 11 Thiên Phủ Mệnh conflict notes are identical.
10. **LOW: terminology.**
    - The editorial writes "Tả Phù"; star-library-v2 notes write "Tả Phụ". "Tí" and "Tị" are consistent internally; an editor should choose against "Tý" and "Tỵ".
    - `tu_vi-menh-10` renders `奇特` as "khác thường", which can read negatively; prefer "đặc biệt".

    The Vietnamese is otherwise natural, NFC, with correct diacritics and no Han.
11. **Verified:**
    - every favourable entry names its malefic cautions;
    - every conflict note is neutral ("nêu song song, không chọn bên nào");
    - DSP-01 and DSP-02 are stated where they apply;
    - brightness seat grades are explained without the Miếu–Hãm scale;
    - no health, death, fertility or child term;
    - Phu Thê and Nô Bộc keep the "hình ảnh / quan hệ chủ tớ xưa" frames.

## OVERLAP

1. **Correct:**
   - #12 → `tu_vi-huynh_de-01` is a DUPLICATE.
   - #6 → `tu_vi-tai_bach-07` is a DUPLICATE; `-08` REFINES.
   - #2 → `tu_vi-tai_bach-10` is a DUPLICATE (B3-ADJ-v1-001 widened #2 to six sát); `-01` and `-02` are disjoint refinements.
   - #14 → `tu_vi-phu_the-04` REFINES and is compatible.
   - #1 → separate J2 candidates; the quarantined wording is not reused.
   - DE-P2-05 is disjoint from `thien_phu-tai_bach-02` by exclusion.
   - No other claim or domain candidate touches Tử Vi or Thiên Phủ hosts.
2. **LOW: `tu_vi-tai_bach-01` is recorded as CONFLICTS with DE-P2-05 (B3-DC-v1-007), but the two are structurally disjoint.** A solo Tử Vi sits at Tí or Ngọ, and the Kình trigger sits at the four tombs. Re-label the relation as unrelated.

## SCHOOL

1. **Provenance correct.** The four disagreeing cells match TU_HOA_VARIANT_MATRIX:
   - Canh Khoa and Canh Kỵ: Ming W1, AI-only;
   - Tân Quyền: T1 only;
   - Nhâm Khoa: Thiên Phủ in Ming and Qing, Tả Phù in T1, iztro and runtime.

   Nhâm Khoa and Canh are preserved and not resolved: every registered table counts, and the leaf is UNRESOLVED on disagreement.
2. **LOW: DSP-03 calls the Tân Quyền reading "a probable typo"** without saying the page image is unchecked (HW-09). The engine still abstains, which is acceptable. Reword it as "unverified, possibly a typo (HW-09 pending)".
3. **MEDIUM (carried, not fixed): `docs/tuvi/TU_VI_SCHOOL_VARIANTS.md` lists none of the four Tứ Hóa stem disagreements.** Worker A flagged this gap. Add a Tứ Hóa row before any `tu_hoa` leaf becomes user-relevant.
