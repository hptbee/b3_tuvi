# Domain candidate evaluation (DT2 Worker A)

**Scope:** the 8 `SAFE_TO_PREPARE` candidates of [domain-expansion-v1](../../../knowledge/research/domain-expansion-v1/README.md) (DE-P2-01…07, DE-P2-09), read with the binding [errata](../../../knowledge/research/domain-expansion-v1/ERRATA.md) E-1/E-2/E-3. **Branch:** `claude/dt2-candidate-eval` (revision 2, after merging `claude/domain-time-v2`), 2026-10-22. **Plan:** [DOMAIN_TIME_V2_PLAN](../../../planning/DOMAIN_TIME_V2_PLAN.md) §2–§3. **Machine-readable:** [candidate-specs.json](candidate-specs.json).

**Authority.** AI evaluation (Claude); PROVISIONAL INTERNAL; not human, classical-expert or owner approval; not a publication grant. `SAFE_TO_PREPARE` was never source approval, and `PREPARE_PROVISIONAL` here means only that a bounded, opt-in, internal entry is justified, and every PREPARE is **conditional on per-claim board ratification** of that record and of the co-host rule CO-1 (§2). Nothing here changes the 14 claims, `RECORD_GRANTS`, `owner_released`, Tứ Hóa, the calendar or any code. No user-facing wording is proposed.

**Revision 2** applies the independent domain review (G): M1 and L1–L7. The main change is one co-host rule, CO-1 (§2), applied to every prepared record. It replaces the earlier mix of "context only" (DE-P2-03) and "abstain on co-host conflict" (DE-P2-05). **Revision 3** codes the L640 Thiên Đồng late-prosperity opening as against DE-P2-05 (§2, "CO-1 coding of late-prosperity clauses"). **Revision 4** closes every case of the Lead's synthetic differential where this spec applied and Worker E's independent oracle withheld, adds placeholders for the auspicious-set clauses, and makes every PREPARE conditional on ratification (§5).

## 1. Result

| Id | Palace | Primary locator | Condition (Semantic Engine V1) | Exclusion | Decision | Pos | Excl | Unres | Net | Overlap | Gain | Conf. |
| --- | --- | --- | --- | --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| DE-P2-01 | tai_bach | J2:641 `b0706fd7624a` 36 | `liem_trinh` ∧ branch Dần/Thân | own tail + CO-1 | PREPARE_PROVISIONAL | 22 | 12 | 6 | 4 | 4 | 0 | LOW |
| DE-P2-02 | tai_bach | J2:651 `1c4bb93a1b37` 31 | `pha_quan` ∧ branch Tý/Ngọ | Không/Kiếp + CO-1 | PREPARE_PROVISIONAL | 12 | 1 | 6 | 5 | 0 | 5 | LOW |
| DE-P2-03 | tai_bach | J2:651 `1c4bb93a1b37` 31 | `pha_quan` ∧ branch Thìn/Tuất | Không/Kiếp + CO-1 | PREPARE_PROVISIONAL | 28 | 6 | 12 | 10 | 0 | 10 | LOW |
| DE-P2-04 | tai_bach | J2:652 `e61c07f80763` 40 | same_palace [`pha_quan`, `vu_khuc`] ∧ branch Tỵ/Hợi | CO-1 (favourable co-host clauses); Không/Kiếp intensifier (6) | PREPARE_PROVISIONAL | 16 | 10 | 1 | 5 | 0 | 5 | LOW |
| DE-P2-05 | tai_bach | J2:657 `54529a0fee17` 33 | `kinh_duong` ∧ branch Sửu/Thìn/Mùi/Tuất | CO-1 (co-host tails and openings) | PREPARE_PROVISIONAL | 50 | 34 | 9 | 7 | 7 | 0 | LOW |
| DE-P2-06 | dien_trach | J2:768 `3c13ea1896d6` 55 | same_palace [`thai_duong`, `cu_mon`] ∧ branch Dần | — | **ABSTAIN** | 12 | — | — | — | — | — | — |
| DE-P2-07 | dien_trach | J2:768 `3c13ea1896d6` 55 | same_palace [`thai_duong`, `cu_mon`] ∧ branch Thân | the six sát (E-1) + CO-1 | PREPARE_PROVISIONAL | 6 | 0 | 0 | 6 | 6 | 0 | LOW-MEDIUM |
| DE-P2-09 | dien_trach | J2:783 `1b522a2642c4` 29 | `loc_ton` | (unlock specs) | **ABSTAIN** | 90 | — | — | — | — | — | — |

**Definitions.**
- The cohort is `solar-1984-1995-monthly15-hours0-6-12-18-sex-v1` (input sha `832ede7a…db630`): 1,152 charts, 647 eligible, 770 hits.
- Pos = condition MATCH. Excl = positives whose exclusion is MATCH. Unres = positives whose exclusion is UNRESOLVED (withheld, fail closed).
- Net = Pos − Excl − Unres. Overlap = net charts that already have an eligible claim. Gain = net charts with none.
- The six sát are Kình Dương, Đà La, Hỏa Tinh, Linh Tinh, Địa Không and Địa Kiếp.

**Totals.**
- **Six prepared, two abstained.** The prepared union is **35 net charts and 20 gained**, all in Tài Bạch. If every prepared entry were enabled (after ratification), coverage would rise hypothetically from 647 to **667**.
- **Earlier revisions.** Revision 1 had 56 gained, with DE-P2-05 abstained. Revision 2 had 23 gained (670); revision 3 removes DE-P2-05's 2 gained charts (668); revision 4 removes 1 DE-P2-04 chart (667). CO-1 removes most of that gain: charts where a co-host entry disagrees are now withheld, and charts where it might disagree but only a blocked operand could tell are UNRESOLVED.
- **Packet recount.** Revision 1 reproduced every packet figure and the 107-chart SAFE union exactly. The Semantic Engine evaluator and the production `conditionEval.js` agreed on 1,152/1,152 charts per candidate. Revision 2 figures differ from the packet by design.

## 2. Common findings

| Check | Finding |
| --- | --- |
| Edition | Every primary locator is in `J2` = `derived-juan2.txt`, file sha256 `b824c61e…72d4a7`, edition `iztro-juan2-2f00e2ab0c80` (registered), profile `quanshu-iztro-2f00e2ab`. |
| Locators | All packet and errata locators recomputed (line text + LF, UTF-8); sha256 and code-point length match, as do the 5 source-file digests. Context lines are added for CO-1 (J2 L634–L661, L780–L782) and for L1/L2 (L92, L499, L506, L511). Each locator carries `entry`, the star entry it belongs to (L7: L638/L639 sit in the Vũ Khúc entry, L776 in the Cự Môn entry). |
| Single witness | As for the 14 claims, each prepared record rests on one pinned transcription (packet lead DE-L1). |
| Brightness | No brightness, `tu_hoa` or marker operator is used. A hãm clause that follows a branch-keyed opening is the contrast for the other seats (W2 grades agree; context only, no profile approved). Clauses keyed to brightness or Hóa Kỵ enter as `unresolved` placeholders, so they are never read as false. |
| Zone | Host palace only, per B3-ADJ-v1-016 (host is a sufficient gate; host+opposite UNRESOLVED; tam phương and Thiên Không rejected). The "wider zone not evaluated" disclosure applies. |
| Cohort artefact | The four cohort hours place Địa Không/Địa Kiếp only at Hợi, Dần, Thân and Tỵ, and Văn Khúc only at Thìn, Mùi, Tuất and Sửu. Several exclusion witnesses therefore need other birth hours. |
| Sensitivity | Each record has a structured field `sensitivity: {level, codes[]}` (L6). The codes are listed in the JSON header. |

**CO-1 (co-host rule, fail-closed).**

- **Rule.** A candidate is withheld when the entry of a star co-hosting in the host palace has a clause whose trigger is met and whose verdict runs against the candidate's verdict. The entry must be in the same palace section of the same edition.
- **What the rule does with each case.**
  - A determinate trigger (star presence or branch) gives EXCLUSION.
  - A trigger keyed to brightness or Hóa Kỵ gives UNRESOLVED, and the record is withheld.
  - A trigger keyed to the undefined auspicious-star set also gives UNRESOLVED where the clause runs against the verdict. The grammar has no operand for that set, so the placeholder uses `formation`, the nearest unsupported-operand class; it always evaluates UNRESOLVED.
  - A co-host sub-clause governs its own pair inside an entry.
  - A clause scoped to a solo host is not met when a main star co-hosts.
  - A clause that restates the candidate's verdict, with or without an addition, is compatible.
  - **Auspicious-set clauses (corrected in revision 4).** Revision 2 wrongly claimed that every such clause sat in an already excluded entry or was compatible; G found two that run against the verdict and are not covered: L659 (Hỏa Tinh, much wealth) against DE-P2-04, and L783 (Lộc Tồn, inherits the ancestral estate) against DE-P2-07. Both now enter as placeholders. The other auspicious-set clauses are favourable, so they are compatible with DE-P2-01, 02, 03 and 05, and for DE-P2-04 they sit in entries already excluded (L653, L655, L656) or already UNRESOLVED (L654).
- **What the rule is not.** It states no precedence between entries; it withholds each chart where they disagree. It extends two board positions to co-host entries: the anti-selectivity basis recorded for B3-ADJ-v1-005 (round 2), and the v1-002 stance. It is an **evaluation-level fail-closed device**, not a board ruling: B3-ADJ-v1-017 left precedence per claim, so each record needs per-claim ratification, and **CO-1 itself is an item for the board**.
- **Two readings, one runtime.** Worker E derived CO-1 independently. The runtime withholds wherever either reading withholds. This evaluation closes every case where its tree applied and E's oracle withheld. Cases where it withholds and E does not are left as they are, as part of that union: DE-P2-01 Thiên Không, which E omits, and Kình or Văn Xương in DE-P2-03 and DE-P2-05 through the fail-closed reading of L653.
- **Departure.** It departs from the c10 practice of the 14-claim audits, where reciprocal conflicts were recorded and the claim kept. The 14 claims were never checked against tails from co-host minor-star entries, so the two sets now use different standards; this remains an open item.

**CO-1 coding of late-prosperity clauses (revision 3).**
- **The disagreement.** Worker E's independent CO-1 derivation matched every prepared record except DE-P2-05, where it differed by 2 charts (1995-05-15 18h, both sexes: Kình Dương with Thiên Đồng alone in Tài Bạch at Thìn).
  - E coded the L640 Thiên Đồng opening (self-made wealth, prospers late) as a delayed verdict that runs against L657's favourable one.
  - Revision 2 had coded it compatible.
- **The ruling** (Lead, fail-closed): when two independent readings of a CO-1 trigger disagree, the record withholds. `thien_dong` therefore joins the DE-P2-05 exclusion.
- **The coding, applied to every record.** A late-prosperity clause (prospers late; nothing first, later has) runs against a favourable verdict that has no delay. It is compatible with a verdict that has the same delayed shape, or one it restates.
  - **DE-P2-01/02/03.** The only such clause met is L656 (Lộc Tồn tail, nothing first, later has), which was already coded against.
  - **DE-P2-04.** L638 restates come-and-go and adds a later gain, so it stays compatible as a mitigating partial difference. E agrees.
  - **DE-P2-07.** L776 (nothing first, property later) is compatible because DE-P2-07's own verdict has the same delayed shape: it leaves the ancestral estate, yet is not without property.
  - **DE-P2-06.** L776 against a favourable verdict with no delay is exactly why that record abstains.

## 3. Per candidate

### 3.1 DE-P2-01: Liêm Trinh in Tài Bạch at Dần/Thân: PREPARE_PROVISIONAL (LOW)

- **Own tail.** L642 names Hao, Kiếp and the two-character 天空 term (losses through official matters), so it is opposite in direction.
- **天空 (L1).** J2 uses 天空 for the hour-placed Không (L92; L506 inside the Địa Không entry; L511 under the Địa Không transit heading). So **Địa Không is the in-edition reading**, and the year-placed **Thiên Không is the fail-closed addition**. The cohort effect is small: Thiên Không adds 0 hits beyond the rest, and Địa Không adds 2.
- **Hao (L3).** `dai_hao` and `tieu_hao` exist in the engine only in the Bác Sĩ ring (`tuviRules.mjs:144`). A year-ring Hao is not computed, so that reading cannot be evaluated.
- **Kiếp (L2).** Kiếp is read as Địa Kiếp, and Kiếp Sát is not included. L499 glosses Địa Kiếp as "the spirit of 劫殺"; that describes Địa Kiếp and does not name the separately placed Kiếp Sát. This section otherwise pairs Kiếp with Không. Measured alternative: adding `kiep_sat` gives 16 own-tail hits instead of 12, and gain 0 either way.
- **Exclusion tree.**

  ```
  or( any(dai_hao, tieu_hao, dia_kiep, dia_khong, thien_khong),
      and(van_khuc, any(six)),                     L654
      and(any(ta_phu, huu_bat, loc_ton), any(six, dai_hao, tieu_hao)),   L655, L656
      and(da_la, any(dia_khong, dia_kiep)),        L658
      and(any(van_khuc, ta_phu, huu_bat, loc_ton), unresolved:tu_hoa),   Kỵ part of L654-L656
      and(van_xuong, any(kinh_duong, da_la, hoa_tinh, linh_tinh, dia_khong), unresolved:brightness),  L653
      and(any(kinh_duong, da_la, hoa_tinh, linh_tinh), unresolved:brightness) )   L657-L660 hãm clauses
  ```

- **Revision 4.** `kinh_duong` joins the brightness group: the L657 hãm clause covers Kình off its four tomb seats, and E withholds those charts. Kình is never placed at Dần or Thân, so no real chart changes; this closes a synthetic-differential case.
- **Effect.** 12 excluded, 6 UNRESOLVED, net 4, gain 0.

### 3.2 DE-P2-02: Phá Quân in Tài Bạch at Tý/Ngọ: PREPARE_PROVISIONAL (LOW)

- **Own tail.** The Không/Kiếp tail of L652 (extreme poverty) is opposite. Không Kiếp = Địa Không + Địa Kiếp (v1-001).
- **Exclusion.** The own tail plus the same CO-1 groups as DE-P2-01. The brightness group adds Kình Dương, because at Tý/Ngọ Kình meets its own hãm clause (L657).
- **Effect.** 1 excluded (Lộc Tồn with an adverse star, L656), 6 UNRESOLVED, net 5, **gain 5** (was 12).

### 3.3 DE-P2-03: Phá Quân in Tài Bạch at Thìn/Tuất: PREPARE_PROVISIONAL (LOW)

- **M1.** L655 reads: Tả Phù/Hữu Bật with the six-adverse formula plus Hao and Kỵ give ups and downs, no accumulation. It keys Tả Phù and Hữu Bật; L654 keys Văn Khúc with the six-adverse formula (plus an unclear Kỵ term). Both run against L651's abundance. The 6 net charts that meet L655 are now **EXCLUDED**; earlier they were context only. This matches G's estimate of 28 → 22 for the determinate part.
- **Exclusion.** The own tail plus CO-1. The brightness group is Đà, Hỏa and Linh. Kình at Thìn/Tuất sits on its own branch-keyed seats, so its clause runs the same direction.
- **Effect.** 6 excluded, 12 UNRESOLVED (brightness and Kỵ parts), net 10, **gain 10**.

### 3.4 DE-P2-04: Phá Quân + Vũ Khúc in Tài Bạch (Tỵ/Hợi): PREPARE_PROVISIONAL (LOW)

- **Own tails.** All run the same direction as the unfavourable opening. The Không/Kiếp intensifier (6 hits) never changes applicability and is never surfaced, as for claim #10.
- **L638 (L5).** The Vũ Khúc entry gives the same come-and-go verdict and adds 先無後有. This is recorded as a c10 partial difference (mitigating), not as agreement. CO-1 treats it as compatible because it restates the verdict.
- **CO-1.** Favourable co-host openings run against the verdict: Văn Xương L653, Tả Phù/Hữu Bật L655, Lộc Tồn L656 and Khôi/Việt L661 are excluded. Văn Khúc L654 is keyed to miếu, so it is UNRESOLVED. This departs from the claim #10 practice.
- **Revision 4 (G M-A and M-B).**
  - **Đà La L658 is UNRESOLVED, not compatible.** Its unkeyed opening (earns amid bustle) runs against come-and-go, while its hãm clause (toils to get by) runs with it. Which one governs depends on Đà La's brightness, which is blocked; W2 grades Đà La hãm at Tỵ/Hợi, but that is context only.
    - E codes it as a determinate exclusion. Both readings withhold.
    - UNRESOLVED was chosen because it states why the record cannot be decided.
  - **Hỏa Tinh L659.** Its auspicious-set clause (much wealth) runs against the verdict, so it enters as an UNRESOLVED placeholder. This affects 1 cohort chart (1984-06-15 06h, female).
- **Exclusion tree.** `or(any(van_xuong, ta_phu, huu_bat, loc_ton, thien_khoi, thien_viet), and(any(van_khuc, da_la), unresolved:brightness), and(hoa_tinh, unresolved:formation))`
- **Effect.** 10 excluded, 1 UNRESOLVED, net 5, gain 5. **Sensitivity: HIGH** (extreme-poverty intensifier).

### 3.5 DE-P2-05: Kình Dương in Tài Bạch at Sửu/Thìn/Mùi/Tuất: PREPARE_PROVISIONAL (LOW)

- **Decision changed from ABSTAIN.** The blocker was a missing precedence rule. CO-1 needs none, because it withholds every chart where a co-host entry disagrees. This is the consistency G asked for between DE-P2-03 and DE-P2-05.
- **Exclusion tree.**

  ```
  or( any(tu_vi, thien_co, vu_khuc, thien_phu, cu_mon, thien_tuong, thien_luong, thien_dong),   tails naming the host star (L634 ... L650); L640 late-prosperity opening (rev. 3)
      any(van_khuc, ta_phu, huu_bat),                                              L654, L655 met by Kình itself
      and(pha_quan, any(dia_khong, dia_kiep)),                                     L652
      and(liem_trinh, any(dai_hao, tieu_hao, dia_kiep, dia_khong, thien_khong)),   L642 entry-end tail (rev. 4)
      and(any(thai_duong, thai_am, tham_lang, van_xuong, hoa_tinh, linh_tinh), unresolved:brightness) )   L637, L644, L645, L653, L659, L660
  ```

- **Compatible co-hosts.** Only Thất Sát, which has no Tài Bạch entry. Liêm Trinh at these seats always sits with Thiên Phủ (excluded) or Thất Sát. The L642 Thất Sát sub-clause is compatible, but the L642 entry-end tail (Hao, Kiếp, Không, Thiên Không) applies to the whole Liêm Trinh entry, as in DE-P2-01 (G M-A, revision 4). It has no effect on the cohort figures. Lộc Tồn and Đà La never share Kình's palace. Thiên Đồng is now excluded (revision 3).
- **Effect.** 34 excluded, 9 UNRESOLVED, net 7, overlap 7, **gain 0**. All 7 net charts already have an eligible claim.
- **Claim #2.** Opposite co-firing with claim #2 is now 0, consistent with v1-002.

### 3.6 DE-P2-06: Thái Dương + Cự Môn in Điền Trạch at Dần: ABSTAIN

- **Blocker (L4).** L776 (Cự Môn entry: for the Thái Dương pair, 先無後有) gives the pair a different verdict. It has no branch key, so it applies to every positive (4/4 net before CO-1, 12/12 positives). The source states no precedence (cf. CLAIMS_08_14 L30–L32), and the earlier "harmonisable by specificity" was a precedence rule of this evaluation's own; it is withdrawn.
- **Consistency.** Under CO-1 the candidate is withheld on every positive, so nothing remains to prepare. This is the same treatment as DE-P2-05's conflicts. The gain is 0 either way.
- **Unlock.** A board or Source Review precedence ruling for the pair. The unlock spec keeps the six-sát exclusion (8 hits, net 4, gain 0).

### 3.7 DE-P2-07: Thái Dương + Cự Môn in Điền Trạch at Thân: PREPARE_PROVISIONAL (LOW-MEDIUM)

- **E-1 is binding.** The record excludes the six sát. L776's entry-end six-adverse clause states the same outcome for the pair without a brightness key, so the two readings agree on the set. This is softened from the earlier "determinate" claim (L4), because attaching L776's tail to the pair sub-clause is itself a reading. The L776 pair verdict (nothing first, property later) is compatible because DE-P2-07's own verdict has the same delayed shape (§2, late-prosperity coding).
- **CO-1 in Điền Trạch.**
  - Tả Phù (L782, has the ancestral estate) runs against: excluded.
  - Văn Khúc (L781, keeps the ancestral estate when vượng) is keyed to brightness: UNRESOLVED.
  - Văn Xương (L780) is compatible, and so is Lộc Tồn's opening (L783, self-acquired fields).
  - Lộc Tồn's auspicious-set clause (L783, inherits the ancestral estate) runs against the verdict: UNRESOLVED placeholder (G M-B, revision 4). No cohort effect.
  - Hữu Bật has no entry in this section.
- **Exclusion tree.** `or(any(six), ta_phu, and(van_khuc, unresolved:brightness))`
- **Effect.** 0 excluded and 0 UNRESOLVED on the cohort, net 6, gain 0.

### 3.8 DE-P2-09: Lộc Tồn in Điền Trạch: ABSTAIN (unchanged)

- **Flank reading.** E-2 is not settled. The sources weaken the flank reading:
  - L436 omits Kình/Đà from its feared set;
  - B3-ADJ-v1-010 does not count the flanks as sát;
  - J3/W1 restate the opening with no tail.
- **Zone.** L436 also names a 沖照 (opposite-palace) zone for Hỏa, Linh, Không and Kiếp. That is the reversal condition of B3-ADJ-v1-016, so the zone needs the board or Source Review c3/c6 ruling named in E-2.
- **Unlock specs** (before CO-1, which would also apply once the zone is ruled):

  | Reading | Excl | Net | Gain |
  | --- | ---: | ---: | ---: |
  | Host only | 35 | 55 | 37 |
  | Host + opposite | 56 | 34 | 20 |
  | Flank | 90 | 0 | 0 |

## 4. Conflicts with the 14 claims

| Candidate | Same-palace claims | Co-firing (net) | Note |
| --- | --- | ---: | --- |
| 01, 02, 03, 04 | #2, #6 | 0 | structurally disjoint (Tử Vi never co-hosts) |
| 05 | #2, #6 | 0 | Tử Vi co-host excluded by CO-1 (was 2, opposite) |
| 07 | #11 | 0 | structurally disjoint |
| 09 (abstain) | #11 | 6 (host-only reading) | compatible |

## 5. Changes in revisions 2–4, and open items

**Revision 4.** These changes close every case in the Lead's synthetic differential (`synthDiff.mjs`) where the spec gave POSITIVE and E's oracle withheld: that count is now **0** for every record. The remaining disagreements all have the spec withholding and E applying.

| Record | Change | Figures (Pos / Excl / Unres / Net / Overlap / Gain) |
| --- | --- | --- |
| DE-P2-01 | `kinh_duong` added to the brightness group | unchanged: 22 / 12 / 6 / 4 / 4 / 0 |
| DE-P2-04 | `and(any(van_khuc, da_la), unresolved:brightness)`, `and(hoa_tinh, unresolved:formation)` | 16 / 10 / 1 / 5 / 0 / 5 (was 6 / 6) |
| DE-P2-05 | `and(liem_trinh, any(dai_hao, tieu_hao, dia_kiep, dia_khong, thien_khong))` | unchanged: 50 / 34 / 9 / 7 / 7 / 0 |
| DE-P2-07 | `and(loc_ton, unresolved:formation)` | unchanged: 6 / 0 / 0 / 6 / 6 / 0 |

The union goes from 21 to 20 gained (668 → 667). Every PREPARE now carries `decisionCondition`: conditional on per-claim board ratification of the record and of CO-1.

**Revision 3.** DE-P2-05 adds `thien_dong` to its exclusion. Its figures go from 50 / 32 / 9 / 9 / 7 / 2 to 50 / 34 / 9 / 7 / 7 / 0. The prepared union goes from 23 to 21 gained (670 → 668).

**Changed records (revision 2).**
- **DE-P2-01, -02, -03:** CO-1 exclusion added. Gains: 0→0, 12→5, 28→10.
- **DE-P2-04:** CO-1 exclusion added (16→6). L638 is now recorded as a partial difference.
- **DE-P2-05:** ABSTAIN → PREPARE (gain 2 in revision 2; 0 after revision 3).
- **DE-P2-06:** PREPARE → ABSTAIN.
- **DE-P2-07:** CO-1 exclusion added; cohort figures unchanged.

**Documentation fixes.** The L1–L3 rationale is reworded, the structured sensitivity field is added (L6), and the `entry` paths are fixed (L7).

**Open items for review.**
- **Board item:** CO-1 itself, plus per-claim ratification of each PREPARE record. The 14 claims have not been re-examined under CO-1.
- The UNRESOLVED counts (34 across the prepared set) depend on brightness and Hóa Kỵ, which stay blocked. The UNRESOLVED charts are withheld, so a brightness profile or Tứ Hóa ruling could only restore them, never add others.
- L653 has one unclear character, read fail-closed as possibly Kình.
- L654 has the unclear 家忌 term, read as a Kỵ term (UNRESOLVED).
- The auspicious-set placeholder borrows the `formation` operand, because the grammar has no set operand. A dedicated operand would be cleaner.

## 6. Evidence receipt

- **Model.** `claude-opus-5-5` (self-reported), Worker A, in an isolated worktree. No network, no downloads, and no change to any existing file outside these two.
- **Method.** Read-only scratch scripts (not committed) built the records and evaluated every tree with `evaluateSemanticCondition` over `factsForChart` on the cohort of `interpretationApplicability.mjs`, taking the eligible set from `interpretationApplicabilityReport()`. A separate pass re-read `candidate-specs.json` and recomputed every cohort figure and locator hash from it, with 0 mismatches. Every tree is within the grammar limits (at most 58 nodes, depth 4, 8 children); the only UNRESOLVED reason is `UNSUPPORTED_OPERAND`.
- **Inputs read.**
  - The plan, and the packet's README, CANDIDATES.json and ERRATA.md.
  - J2 L92, L436, L499, L506, L511, L633–L662 and L765–L788; J3:563; W1H:63; W1E:181; W1G:222.
  - DECISIONS.json (001–020), `interpretation-claims.json`, and the BRIGHTNESS_SOURCE_MATRIX W2 cells (context only).
  - [A_CONDITION](../A_CONDITION.md), [B_QUALIFIERS](../B_QUALIFIERS.md), [J_PROVISIONAL_PROFILE](../J_PROVISIONAL_PROFILE.md) and [CLAIMS_08_14](../../quality/claim-semantics/CLAIMS_08_14.md).
  - Code: `condition.js`, `conditional/contract.js`, and `candidateProfile.js` (it accepts `unresolved` placeholders).
