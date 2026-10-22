# Domain candidate evaluation (DT2 Worker A)

**Scope:** the 8 `SAFE_TO_PREPARE` candidates of [domain-expansion-v1](../../../knowledge/research/domain-expansion-v1/README.md) (DE-P2-01…07, DE-P2-09), read with the binding [errata](../../../knowledge/research/domain-expansion-v1/ERRATA.md) E-1/E-2/E-3. **Branch:** `claude/dt2-candidate-eval` from `claude/domain-time-v2` @`0b2c259`, 2026-10-22. **Plan:** [DOMAIN_TIME_V2_PLAN](../../../planning/DOMAIN_TIME_V2_PLAN.md) §2–§3. **Machine-readable:** [candidate-specs.json](candidate-specs.json).

**Authority.** AI evaluation (Claude); PROVISIONAL INTERNAL; not human, classical-expert or owner approval; not a publication grant. `SAFE_TO_PREPARE` was never source approval, and `PREPARE_PROVISIONAL` here means only that a bounded, opt-in, internal entry is justified. Nothing here changes the 14 claims, `RECORD_GRANTS`, `owner_released`, Tứ Hóa, the calendar or any code. No user-facing wording is proposed.

## 1. Result

| Id | Palace | Primary locator | Condition (Semantic Engine V1) | Exclusion (host) | Decision | Pos | Excl | Net | Overlap | Gain | Conf. |
| --- | --- | --- | --- | --- | --- | ---: | ---: | ---: | ---: | ---: | --- |
| DE-P2-01 | tai_bach | J2:641 `b0706fd7624a` 36 | `liem_trinh` ∧ branch Dần/Thân | Đại Hao, Tiểu Hao, Địa Kiếp, Địa Không, Thiên Không | PREPARE_PROVISIONAL | 22 | 12 | 10 | 10 | 0 | LOW-MEDIUM |
| DE-P2-02 | tai_bach | J2:651 `1c4bb93a1b37` 31 | `pha_quan` ∧ branch Tý/Ngọ | Địa Không, Địa Kiếp | PREPARE_PROVISIONAL | 12 | 0 | 12 | 0 | 12 | MEDIUM |
| DE-P2-03 | tai_bach | J2:651 `1c4bb93a1b37` 31 | `pha_quan` ∧ branch Thìn/Tuất | Địa Không, Địa Kiếp | PREPARE_PROVISIONAL | 28 | 0 | 28 | 0 | 28 | MEDIUM |
| DE-P2-04 | tai_bach | J2:652 `e61c07f80763` 40 | same_palace [`pha_quan`, `vu_khuc`] ∧ branch Tỵ/Hợi | none; Không/Kiếp intensifier (6) | PREPARE_PROVISIONAL | 16 | 0 | 16 | 0 | 16 | MEDIUM |
| DE-P2-05 | tai_bach | J2:657 `54529a0fee17` 33 | `kinh_duong` ∧ branch Sửu/Thìn/Mùi/Tuất | (unlock spec only) | **ABSTAIN** | 50 | — | — | — | — | — |
| DE-P2-06 | dien_trach | J2:768 `3c13ea1896d6` 55 | same_palace [`thai_duong`, `cu_mon`] ∧ branch Dần | the six sát | PREPARE_PROVISIONAL | 12 | 8 | 4 | 4 | 0 | LOW |
| DE-P2-07 | dien_trach | J2:768 `3c13ea1896d6` 55 | same_palace [`thai_duong`, `cu_mon`] ∧ branch Thân | the six sát (E-1) | PREPARE_PROVISIONAL | 6 | 0 | 6 | 6 | 0 | MEDIUM |
| DE-P2-09 | dien_trach | J2:783 `1b522a2642c4` 29 | `loc_ton` | (two unlock specs) | **ABSTAIN** | 90 | — | — | — | — | — |

Cohort `solar-1984-1995-monthly15-hours0-6-12-18-sex-v1` (input sha `832ede7a…db630`, 1,152 charts, 647 eligible, 770 hits). Pos = condition MATCH; Excl = positives whose exclusion is MATCH; Net = Pos − Excl − UNRESOLVED (UNRESOLVED is 0 everywhere); Overlap = net charts that already have an eligible claim; Gain = net charts with none. The six sát are Kình Dương, Đà La, Hỏa Tinh, Linh Tinh, Địa Không, Địa Kiếp.

- **Six of eight prepared.** Their union is **76 net charts and 56 gained**, all 56 in Tài Bạch (02, 03, 04 are disjoint by branch). If every prepared entry were enabled, coverage would rise hypothetically from 647 to **703** charts. The Điền Trạch pair (06, 07) and DE-P2-01 gain 0.
- **Two abstain.** DE-P2-05 on cross-entry precedence (§3.5) and DE-P2-09 on E-2 (§3.8). Their pre-specified unlock specs would reach 6 (DE-P2-05) and 20 or 37 (DE-P2-09) charts that have no eligible claim, before overlap with the prepared set.
- **Packet recount reproduced exactly.** Positives, exclusion hits and gains of the packet trees match for all 8. The Semantic Engine evaluator agrees with the production `conditionEval.js` on 1,152/1,152 charts per candidate, and the packet's SAFE union of 107 (Tài Bạch 74, Điền Trạch 37) reproduces. The 107 → 56 difference is the two abstentions: 18 of DE-P2-05's 20 gained charts and 33 of DE-P2-09's 37 are not reached by the prepared set (56 + 18 + 33 = 107).

## 2. Common findings

| Check | Finding |
| --- | --- |
| Edition | Every primary locator is in `J2` = `derived-juan2.txt`, file sha256 `b824c61e…72d4a7` (matches `CANDIDATES.json`), edition `iztro-juan2-2f00e2ab0c80` (registered), profile `quanshu-iztro-2f00e2ab`. |
| Locators | All 14 distinct packet/errata locators of the 8 candidates recomputed (line text + LF, UTF-8): sha256 and code-point length match, and the 5 source-file digests match. 10 J2 context lines added (L634, L636, L639, L640, L643, L647, L648, L650, L654, L655); all hashes are in the JSON. |
| Single witness | As for the 14 claims, each prepared record rests on one pinned transcription (packet lead DE-L1). |
| Brightness | No prepared tree has a brightness, `tu_hoa` or marker operand. The hãm clauses that follow a branch-keyed opening (L641, L651, L657) are read as the contrast for the other seats and are not evaluated (B3-ADJ-v1-018). The registered edition's own W2 grades confirm the contrast (Liêm Dần 和平/Thân 入廟, Phá Tý/Ngọ 入廟 and Thìn/Tuất 旺地, Kình hãm only at Tý/Ngọ/Mão/Dậu, Thái Dương Dần 旺/Thân 得地). These grades are context only; no profile is approved. |
| Zone | Host palace only, per B3-ADJ-v1-016 (host is a sufficient gate; host+opposite UNRESOLVED; tam phương and Thiên Không rejected). Every prepared exclusion carries the existing "wider zone not evaluated" disclosure status. |
| Unresolved | Structural leaves only, so a valid chart is never UNRESOLVED. A facts failure snapshot gives UNRESOLVED (`INSUFFICIENT_FACTS`), and that must mean "not applicable" (fail closed), never NO_MATCH. |
| Cohort artefact | The four cohort hours place Địa Không/Địa Kiếp only at Hợi, Dần, Thân and Tỵ, and Văn Khúc only at Thìn, Mùi, Tuất and Sửu. So the DE-P2-02/03 exclusions have 0 cohort hits, and their negative witnesses need other birth hours (for example Kiếp at Ngọ needs the Mùi hour). |
| Cross-entry scope | Kept the same as in the 14-claim audits: the candidate's own entry tails become exclusions, and reciprocal main-star entries for the same pair become c10 items. One addition: for a minor-star host, the co-host entries whose tails name that host star are reciprocal by definition (DE-P2-05). Third-party minor-star tails triggered by other stars are context only, as they were for the 14 claims. |

## 3. Per candidate

### 3.1 DE-P2-01: Liêm Trinh in Tài Bạch at Dần/Thân: PREPARE_PROVISIONAL

- **Source.** L641 opens with the branch-keyed clause, which the summary's 鬧中生財 matches. L642 ends the entry with Hao, Kiếp and the literal two-character 天空 term (losses through official matters). Its direction is opposite, so it becomes the exclusion.
- **Exclusion set.** Đại Hao + Tiểu Hao (the engine places both in the Bác Sĩ ring; the classical Hao may be the year-ring star, so the union is fail-closed), Địa Kiếp, the literal Thiên Không, and Địa Không added fail-closed.
  - This is not a departure from B3-ADJ-v1-001/-016. Those rulings reject Thiên Không for a *bare* Không or a bare gia tail, and this text names it explicitly.
  - Adding Địa Không is a deliberate departure from the literal reading, made to under-fire. Thiên Không adds 0 hits beyond the rest; Địa Không adds 2.
  - Alternative reading measured, not adopted: the single Kiếp as Kiếp Sát gives 16 hits instead of 12, and gain 0 either way.
- **Scope.** Liêm Trinh is structurally solo at Dần/Thân, so there is no reciprocal entry and no same-palace claim (#2 and #6 need Tử Vi). The tail may attach only to the Thiên Tướng sub-clause; applying it to the whole entry is the fail-closed choice.
- **Sensitivity.** The tail is legal-adjacent; it is an exclusion only and is never surfaced.
- **Witnesses.**
  - Positive: Liêm Trinh alone in Tài Bạch at Dần (or Thân) with none of the five exclusion stars.
  - Negative: the same with Địa Kiếp, with only Thiên Không, or with only Tiểu Hao; Liêm–Tham at Tỵ/Hợi; Liêm alone at Dần in Quan Lộc.

### 3.2 DE-P2-02: Phá Quân in Tài Bạch at Tý/Ngọ: PREPARE_PROVISIONAL

- **Source.** L651 opens the Phá Quân entry with the branch clause (accumulation of valuables). L652 ends it with Không/Kiếp (extreme poverty), which is opposite, so it becomes an exclusion. Không Kiếp = Địa Không + Địa Kiếp (B3-ADJ-v1-001).
- **Attachment.** The tail may attach only to the Liêm Trinh sub-clause; the whole-entry reading is fail-closed (the packet agrees).
- **Scope.** Phá Quân is solo at Tý/Ngọ. No entry names Phá Quân at these seats, and no same-palace claim can co-fire.
- **Context.** A co-hosted Kình Dương at Tý/Ngọ would meet Kình's own brightness-keyed hãm clause (L657). That clause is not evaluated; it occurs on 0 cohort charts. The Lộc Tồn mixed tail (L656) is met on 1 net chart (context only).
- **Sensitivity.** The opening is a deterministic wealth image, so it is internal only; any later wording must be attributed and non-deterministic (the B3-ADJ-v1-012 pattern). The extreme-poverty tail is never surfaced.
- **Witnesses.**
  - Positive: Phá Quân alone in Tài Bạch at Tý or Ngọ, with no Không/Kiếp.
  - Negative: the same with Địa Kiếp at Ngọ (Mùi hour) or Địa Không at Tý (Hợi hour); the branch moved to Thìn; the same star in Quan Lộc.

### 3.3 DE-P2-03: Phá Quân in Tài Bạch at Thìn/Tuất: PREPARE_PROVISIONAL

- **Source.** The same entry (L651). The text itself labels Thìn/Tuất its 旺 seats, so no table is consulted. Same tail and exclusion as DE-P2-02.
- **Scope.** Solo at Thìn/Tuất, where Tử Vi sits with Thiên Tướng, never with Phá Quân. No reciprocal entry and no co-firing claim.
- **Context (open item).** Third-party minor-star tails are met on **6/28** net charts: Văn Khúc (L654) and Tả Phù/Hữu Bật (L655), each with an adverse star or Hao. They run opposite in direction but are triggered by stars this entry's own tail does not name. That is the same class the 14-claim audits left as context ("six adverse stars in the host: context only"), so they are recorded, not excluded.
- **Witnesses.**
  - Positive: Phá Quân alone at Thìn or Tuất with no Không/Kiếp.
  - Negative: Địa Kiếp at Thìn (Tỵ hour) or Địa Không at Tuất (Sửu hour); Tử–Phá at Sửu.

### 3.4 DE-P2-04: Phá Quân + Vũ Khúc in Tài Bạch (Tỵ/Hợi): PREPARE_PROVISIONAL

- **Source.** The Vũ Khúc co-host sub-clause of L652: money comes and goes. Two reciprocal lines from the Vũ Khúc entry agree:
  - L638 gives the same verdict and adds a later gain;
  - L639's tail with four adverse stars says the money does not accumulate.
- **Tail direction (E-1 check).** The opening is unfavourable, so the Không/Kiếp clause (extreme poverty) runs in the same direction. It is recorded as an `OPTIONAL_INTENSIFIER` (6/16 positives) and never changes applicability, as for claim #10. The branch leaf only mirrors the text, since the pair occurs only at Tỵ/Hợi.
- **Sensitivity: HIGH.** The extreme-poverty intensifier applies on 6 charts. It must never be surfaced, and any later wording needs a non-deterministic frame.
- **Witnesses.**
  - Positive: Vũ–Phá at Hợi with no Không/Kiếp; the same at Tỵ with Địa Kiếp (still positive, intensifier MATCH).
  - Negative: Phá Quân alone at Tý; Vũ–Tham; Vũ–Phá in Phu Thê.

### 3.5 DE-P2-05: Kình Dương in Tài Bạch at Sửu/Thìn/Mùi/Tuất: ABSTAIN

- **Source.** The L657 opening 鬧中生財 holds. Its hãm clause is the contrast (W2 grades Kình hãm only at Tý/Ngọ/Mão/Dậu), so the packet's own record is correct.
- **Blocker: cross-entry precedence.** The host star is itself the named adverse operand in determinate tails of co-host entries in the same section. These tails are met on **32/50** positives:

  | Valence | Entries (verdict) |
  | --- | --- |
  | Unfavourable | Tử Vi L634 (not prosperous; this is claim #2's own clause), Vũ Khúc L639 (does not accumulate), Cự Môn L647 (many losses), Thiên Tướng L648 (no accumulation), Văn Khúc L654, Tả Phù/Hữu Bật L655 |
  | Mixed | Thiên Cơ L636, Thiên Phủ L643, Thiên Lương L650 |
  | Same direction | Thiên Đồng L640 |

  - **2 positives co-fire with claim #2 in the opposite direction** (Tử–Tướng with Kình at Thìn/Tuất). B3-ADJ-v1-002 keeps #2's adverse clause in force whatever the co-host.
  - B3-ADJ-v1-017 forbids a global co-host rule, and the source states no precedence. Preparing the opening unqualified would be selective, and preparing it with a 10-star exclusion would extend v1-002 beyond its claim on this evaluation's own judgement.
- **Unlock spec (pre-specified, fail-closed).** Exclude when any of Tử Vi, Thiên Cơ, Vũ Khúc, Thiên Phủ, Cự Môn, Thiên Tướng, Thiên Lương, Văn Khúc, Tả Phù or Hữu Bật co-hosts. Result: net **18**, overlap 12, **gain 6**. The 4 main stars alone account for 12 of the 32 exclusion hits; the mixed group adds 0 on the cohort. The cohort artefact (Văn Khúc always at the four tomb seats) inflates the minor-star share.
- **Disagreement with the packet.** The packet's "names other branches only" is strictly a brightness-keyed contrast. The packet did not check reciprocal tails that name the host star.

### 3.6 DE-P2-06: Thái Dương + Cự Môn in Điền Trạch at Dần: PREPARE_PROVISIONAL (LOW)

- **Source.** The L768 co-host clause at Dần says property flourishes. The L768 entry-end clause (hãm plus the six sát: no property at all) is brightness-keyed and opposite.
- **Exclusion.** The six-star exclusion is **determinate, not merely fail-closed**. The reciprocal Cự Môn entry's tail (L776: the six-adverse formula, no property) states the same outcome for the pair with no brightness key, so the E-1 fail-closed reading and the L776 reading coincide. The literal L768 tail, and(hãm, six), would be UNRESOLVED and gives the same applicability. Thiên Không is not included (B3-ADJ-v1-001, -016).
- **Conflict (c10).** L776 gives the pair "nothing first, property later". It is not branch-keyed, so it applies to all 4 net charts.
  - This is a partial, temporal difference, not a reversal. It can be harmonised by specificity (the branch-keyed L768 against the unkeyed L776).
  - It is recorded as a c10 item, as for #9's late-acquisition reciprocal and #10/#11.
  - Hence LOW confidence. The gain is 0.
- **Witnesses.**
  - Positive: Nhật–Cự in Điền Trạch at Dần with none of the six.
  - Negative: the same with Hỏa Tinh or with Địa Kiếp; Nhật–Cự at Thân; the pair at Dần in Phúc Đức.

### 3.7 DE-P2-07: Thái Dương + Cự Môn in Điền Trạch at Thân: PREPARE_PROVISIONAL

- **Source.** L768 at Thân: leaves the ancestral estate, yet not without property.
- **E-1 is binding.** The entry-end clause is opposite in direction, so the record excludes the six sát. As in DE-P2-06, L776 makes that exclusion determinate. The L776 pair verdict broadly agrees.
- **Sensitivity.** The ancestral-estate image is property, not harm to relatives, and claim #11 already uses that term.
- **Cohort.** 0 exclusion hits on the cohort; an exclusion witness needs a chart outside it (for example Đà La in Điền Trạch at Thân, which needs Lộc Tồn at Dậu).

### 3.8 DE-P2-09: Lộc Tồn in Điền Trạch: ABSTAIN

- **Source.** L783 confirms the opening. The cross-edition witnesses J3:563, W1H:63, W1E:181 and W1G:222 restate it with no tail.
- **E-2 is not settled here.**
  - **Against the flank reading** (Kình/Đà always flank Lộc Tồn, so the tail would void the opening on 90/90):
    - the natal entry L436 lists its feared set without Kình/Đà;
    - B3-ADJ-v1-010 does not count Kình–Đà flanks as sát;
    - the flank reading would leave the clause with no case to apply to.
  - **But L436 also names a 沖照 zone** (opposite palace) for the remaining four stars, Hỏa, Linh, Không and Kiếp. That is text naming a wider zone, which is exactly the reversal condition of B3-ADJ-v1-016. The open question has moved from "host vs flank" to "host vs host+opposite". It needs the board or Source Review c3/c6 ruling that E-2 names.
- **Unlock specs.**

  | Reading | Exclusion | Excl | Net | Gain |
  | --- | --- | ---: | ---: | ---: |
  | Host only (packet) | the six in the host; Kình/Đà never fire | 35 | 55 | 37 |
  | Host + opposite (L436) | the four in the host or the opposite palace | 56 | 34 | 20 |
  | Flank | `flank_split` | 90 | 0 | 0 |

  The host+opposite reading may also be implemented as a host EXCLUSION plus an opposite-palace SOURCE_AMBIGUITY (UNRESOLVED, fail-closed). It gives the same applicability, with 21 charts UNRESOLVED rather than EXCLUDED.
- **Claim #11.** It co-fires on 6 charts under the host-only reading, with a compatible direction (self-acquired against new acquisitions).

## 4. Conflicts with the 14 claims

| Candidate | Same-palace claims | Co-firing (net) | Direction |
| --- | --- | ---: | --- |
| 01, 02, 03, 04 | #2, #6 (Tài Bạch) | 0 | structurally disjoint (Tử Vi never co-hosts) |
| 05 | #2, #6 | 2 with #2 | opposite (one reason for ABSTAIN) |
| 06, 07 | #11 (Điền Trạch) | 0 | structurally disjoint |
| 09 | #11 | 6 (host-only reading) | compatible |

## 5. Disagreements with the packet and open items

- **Classification.** DE-P2-05 is ABSTAIN here, against the packet's SAFE (§3.5). DE-P2-09 is ABSTAIN per E-2; L436 widens E-2 to a zone question.
- **Recorded counts.** No numeric disagreement: every recorded positive, exclusion-hit and gain count reproduces, as does the 107 union. With E-1 applied, DE-P2-07 keeps 0 exclusion hits and gain 0, as E-1 states.
- **Missed by the packet.** The L776 six-adverse tail is not brightness-keyed. It makes the DE-P2-06/07 exclusion source-determinate.
- **Open items for review (G).**
  - The 6 DE-P2-03 charts with third-party minor-star tails.
  - The DE-P2-06 c10 item.
  - The DE-P2-01 exclusion-set readings (Hao ring, Thiên Không vs Địa Không, Kiếp vs Kiếp Sát).
  - The asymmetry that the 14 claims never had third-party minor-star tails examined.

## 6. Evidence receipt

- **Model.** `claude-opus-5-5` (self-reported), Worker A, in an isolated worktree. No network, no downloads, and no change to any existing file.
- **Method.** Read-only scratch scripts (not committed) did three things:
  - recomputed every locator;
  - evaluated each tree with `evaluateSemanticCondition` over `factsForChart` on the cohort from `interpretationApplicability.mjs`, taking the eligible set from `interpretationApplicabilityReport()`;
  - cross-checked the packet trees with the production `conditionEval.evaluateCondition`.

  A final pass re-read `candidate-specs.json` and recomputed every cohort figure and locator from it, with 0 mismatches.
- **Inputs read.** The plan; the packet's README, CANDIDATES.json and ERRATA.md; the J2 Tài Bạch section (L633–L662), Điền Trạch section (L765–L788) and L436; J3:563, W1H:63, W1E:181 and W1G:222; DECISIONS.json (001–020); `interpretation-claims.json`; [A_CONDITION](../A_CONDITION.md); [B_QUALIFIERS](../B_QUALIFIERS.md); `condition.js`; `conditional/contract.js`; [J_PROVISIONAL_PROFILE](../J_PROVISIONAL_PROFILE.md); [CLAIMS_08_14](../../quality/claim-semantics/CLAIMS_08_14.md); BRIGHTNESS_SOURCE_MATRIX (W2 cells, context only).
