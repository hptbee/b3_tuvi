# Owner decision package: D-1/D-6 brightness for P2 palace units

**Status: RESEARCH ONLY, AWAITING OWNER.**
- This package adopts nothing, activates nothing, and fabricates no owner decision, approval or reviewer.
- It authenticates no source and clears no rights.
- Every recommendation below is an evidence assessment by AI research agents, not a decision.

> **Note added 2026-11-15, after the owner decided.** The owner chose option B, recorded in [OD-D1D6-P2-01](../../../planning/adoption/OD-D1D6-P2-01.decision.md):
> - Q1 = B with the defaults Q1a-Q1e;
> - Q2 rejected;
> - Q3 accepted, limited;
> - Q4 = D6-B.
>
> [OD-D1D6-P2-01a](../../../planning/adoption/OD-D1D6-P2-01a.clarification.md) then made Q1b strict for P2. At every seat with the 閑 overlay, every brightness leaf is UNRESOLVED, including the favourable ones; the printed base grade is never used. The Mệnh R12 rule is unchanged.
>
> The decided rule is the `W2_FOLD_P2` profile in [P2_IMPACT.md](P2_IMPACT.md). Under it the classes are 21 / 5 / 1 / 0 / 0, and 7 of the 21 class-1 cells are decided at every real seat.
>
> The analysis below is kept as it was written for the decision. Its W2_FOLD numbers use the Mệnh R12 reading of 閑.
>
> The decision is still not an adoption record. Nothing is activated or released.

## 0. What already exists, and its limits

- **The only D-1 record is AI-delegated, not an owner adoption.** It is `docs/planning/adoption/M3-D1-D6.ai-delegated.json`, re-recorded as `docs/planning/adoption/v2/M3-D1-D6.ai-delegated.v2.json`.
  - It records `M3-DFR-D1D6/1` statements S1, S2 and S4: D1-B source-bound brightness plus DN-COMBINED.
  - Authority: the general chat delegation OWNER-DELEGATION-2026-11-09, with `signature: null` (`:33-40`).
  - It was selected by "Lead (campaign coordinator; a Claude agent, not a human reviewer)" (`:57-61`).
  - The record itself stores no reviewers or `decisionRef` (`profileApproval`, `:62-69`). The W2 approval is built in memory when the record is loaded, with the two AI review agent ids as reviewers and `decisionRef 'Q-BR-01'` (`backend/src/knowledge/semantics/domainContracts/delegatedDecision.js:144`). The contract's R6 asks for two or more named reviewers and `Q-BR-04` (`docs/planning/M3_DECISION_CONTRACT_D1_D6.md:199`).
- **Its scope is Mệnh only.** `scope.leftUnresolved` names (`:22-31`):
  - "DK.D1 extension to P2 palace units";
  - "D6 display labels (S3)";
  - the 閑 overlay;
  - the cross-line contest preference;
  - NO_REFERENT and UNKNOWN_CELL;
  - 利/利益;
  - WQC registration.

  The code enforces this:
  - `d1Brightness.js:132` returns `PALACE_BRIGHTNESS_NOT_DECIDED` off Mệnh;
  - `contracts.js:166` keeps D-1 out of `P2_REACHABLE_DECISION_KEYS`.
- **It is not active in the public runtime.**
  - `v3Runtime.js:24` pins the base `57eee207`, which carries no D-1 pin; `:28` V2 base is `null`.
  - No owner adoption file `docs/planning/adoption/M3-D1-D6.adoption.json` exists. Only `M3-D1-D6.adoption.proposed.json` exists, `PROPOSED_NOT_ADOPTED`.

So for all 27 BLOCKED_D1 cells, **no decision of any kind exists**. All 27 are palace cells; the Mệnh row has none (`COVERAGE_MATRIX.md:37-47`).

## 1. The questions the owner must decide

### Q1. Extend D1-B to P2 palace units?

Extend D1-B, "J2 clauses are graded only by J2's own W2 table", from Mệnh to P2 palace units, and choose the treatment of the open cells.
- **Proposed text:** "Extend `MDC-D1-D6/1#D1` (BR-BIND/1, BR-CONTEST/1, BR-ATTRIBUTION/1, S4, the W2 fold INF-W2-FOLD-01) to J2 palace clauses. The grade is evaluated at the branch of the function palace that holds the star."
- **Sub-choices, each with the recommended default:**
  - **Q1a. Contested cells** (BR-CONTEST: 天梁申; 太陰酉戌亥; 貪狼辰戌丑未). Default: keep agreement-only (CONTESTED when the candidates disagree). Alternatives:
    - accept FX-1 and retire the 天梁申 contest (DR-H12);
    - rank verse against row (no source does).
  - **Q1b. 閑 overlay** (Q-BR-01a; 15 cells). Default: keep `OVERLAY_PENDING_QBR01A` (UNRESOLVED), as FX-6 advises. Alternative: ignore 閑 for grading, which the source does not state.
  - **Q1c. NO_REFERENT** (巨門, 七殺, 武曲 陷; 紫微 and 天府 have no 陷 seat). Default: UNRESOLVED, as FX-2 and FX-3 advise. See Q2 for the only source-backed alternative.
  - **Q1d. UNKNOWN_CELL** (9 W2 gaps). Default: UNRESOLVED. Filling the gaps from another table crosses profiles.
  - **Q1e. Fold.** Confirm INF-W2-FOLD-01 for palace use. Without it, W2_RAW decides 0 of 27 cells.
  - **Q1f. Reviewer approval.** Whether the R6 / Q-BR-04 approval of the W2 table may be met by AI reviewers. The delegated path used AI reviewers.
- **Required new key.** A new decision key, because D-1 is not P2-reachable today. The research packets call it `MDC-P2BR/1` (`chinhtinh-d1-palace-gate/README.md:20`); only the name exists.

### Q2. May a 賦 or verse line serve as a grade referent?

The question is whether such a line may serve as the referent of a grade word that the star's own table does not grade (FX-2, FX-3).
- Example: Ming 骨髓賦 `w1_gusui_G.txt:130` 巨門辰戌為陷地 as the referent of J2:830 巨門陷地.
- Default: **no**. The clause stays UNRESOLVED.
- If yes, the owner must also say whether a Ming 賦 may bind a Qing J2 clause (a cross-layer and cross-edition step).
- Effect: this decides `phu_mau:cu_mon` (class 3) and the 陷 halves of `dien_trach`, `quan_loc` and `huynh_de:cu_mon`.

### Q3. Extend DN-COMBINED (S2) to P2 palace units?

S2 is the 太陽 day/night rule: J2:164 with J2:165-170, and DN-AGREE/1 at 子/午 hours only.
- It affects `no_boc:thai_duong` and `tai_bach:thai_duong`.
- Even if extended, it decides only Tý-hour or Ngọ-hour births. The other 10 hour branches stay `DN_BOUNDARY_OPEN`.
- `tai_bach:thai_duong`'s 入廟 clause is never decided.

### Q4. D-6 display labels

| Option | What it does |
|---|---|
| D6-A | Status quo: unlabelled T1 letters, including the 8 unsourced supporting rows |
| **D6-B (evidence supports)** | Label the 14 Chính Tinh grades "theo Tân Biên". Show "chưa có nguồn" for Văn Xương, Văn Khúc, Thiên Mã, Lộc Tồn and the four Hóa |
| D6-C | Generic caveat |
| D6-D | A sourced table (none exists) |

The options are from `v3-domain-rulings-p1/OWNER_DECISION_OPTIONS.md:18-21`. D-6 changes labels only, never values. It is independent of Q1-Q3.

### Dependencies the owner should know (not decided by Q1-Q4)

- **U1, runtime activation.** A D-1 record reaches the public runtime only through a minted trusted base: the V1 base is `57eee207`, and the V2 lane is null (`v3Runtime.js:24,28`). This is engineering plus authority, not a research question.
- **WQC registration** (Q-BR-03, INF-WQC-01). Needed only for options that read WQC (C′, D). Not needed for B.
- **Cross-line contest preference, 利/利益, and the pair-scope ruling** (does a grade-keyed opening govern co-host seats?). Under W2_FOLD, pair scope is the only route for 3 cells and one of two alternative routes for 2 more.
- **D-3 for `dien_trach:thai_am`.**
- **H5 section scope for `tu_tuc:tham_lang`.**

## 2. Options

| Option | What it adopts | Effect on the 27 cells (class counts 1/2/3/4/5) | Evidence assessment |
|---|---|---|---|
| **A. Status quo** | Nothing | 0 executable; all 27 stay blocked | Safe for fidelity; withholds every palace reading |
| **B. Extend D1-B to P2** (Q1 with defaults) | J2 clauses graded by W2 only; fold; agreement-only contests; 閑, NO_REFERENT and UNKNOWN stay UNRESOLVED | W2_FOLD **19 / 7 / 1 / 0 / 0**. Only **10 of the 19** are decided at every seat: dien_trach:cu_mon, quan_loc:thai_am, quan_loc:thien_co, no_boc:thai_am, no_boc:thien_co, thien_di:thai_am, tat_ach:thai_am, tai_bach:thai_am, huynh_de:cu_mon, huynh_de:thien_co | **Recommended per evidence.** It is the only option where each clause is judged by the grades its own text states. It matches the Mệnh record and imports no polarity from another school. Every SCHOOL and EDITION conflict stays visible (BR-ATTRIBUTION/1) |
| B′. B plus source-read referents (Q2 = yes) | B, plus a 賦 referent where a 全書 text names seats | Adds at most `phu_mau:cu_mon` and the 陷 halves of 3 巨門 cells (Thìn/Tuất). 七殺/武曲 stay UNRESOLVED, because no seat-naming line is secure (FX-2) | Conditional. A Ming 賦 binding a Qing clause is a cross-layer step that C-STRICT forbids unless the owner amends it |
| **C. Tân Biên universal** | T1/RT letters for every J2 clause | T1 **25 / 2 / 0 / 0 / 0** | **Not recommended.** It reverses J2's own polarity in 11 of the 27 cells (W2_FOLD vs T1). Those 11 cells are only 4 star-branch seats of 3 stars: 太陰 寅 (6 cells), 貪狼 子 and 午 (3 cells each), 巨門 巳 (2). At 太陰 寅 both Ming witnesses side with Tân Biên (`w1_juan3_K.txt:189`, `w1_tongyuan_D.txt:120`), so 6 of the 11 rest on an edition split pending a Ming image read (HWF-05, DR-H06). It fires 七殺 陷地 where J2 reads 旺地/入廟 and the Ming text says 無陷. It breaks "preserve classical meaning" and "attribute to source", and T1 is not a registered profile |
| C′. WQC universal | WQC chart for J2 clauses | WQC 16 / 3 / 0 / 8 / 0. All 8 Thái Âm/Thái Dương cells are class 4 (inferred) | Not recommended. It crosses editions, needs WQC registration, and 24 cells are inferred |
| D. Agreement-only | Decide only where W2, T1 and WQC agree | AGREE 6 / 8 / 0 / 13 / 0 | Safe but nearly inert. It needs a cross-scale crosswalk that no source glosses |
| E. Dual profiles | B for J2 clauses, plus a registered T1 profile bound only to Tân Biên-sourced readings | Same as B today. The T1 half unlocks nothing, because every P2 unit is a J2 clause | Largest scope. It needs school records like D-3 and TB page images (HW-09). It keeps both traditions |
| F. Ming priority | W1C/W1V | Not computed: no profile exists | Not recommended. Single-pass AI reads with gaps and internal splits, and it is cross-edition for Qing J2 text |

## 3. Sources, agreements and disagreements (summary)

Detail is in [SOURCE_COMPARISON.md](SOURCE_COMPARISON.md), [BRIGHTNESS_MATRIX.md](BRIGHTNESS_MATRIX.md) and [DISPUTE_REGISTER.md](DISPUTE_REGISTER.md).

- **Witnesses.** TB (Vietnamese); WQC, J2 and IZ3 (one Qing family); W1C and W1V (one Ming print); the iztro table (a WQC copy).
- **School tables.** No Trung Châu, Bắc Phái or Nam Phái brightness table exists in the repo.
- **168 cells:**
  - 50 LABEL_AGREEMENT (Tân Biên prints the same grade word as the Chinese witnesses);
  - 39 POLARITY_AGREEMENT_LABEL_DIFFERS (Chinese witnesses agree, Tân Biên prints another rung; detection class only, not label agreement);
  - 60 VARIANT;
  - 17 HARD_CONFLICT;
  - 2 INSUFFICIENT_EVIDENCE.
- **Hard pairs.** 19 cells have one, all TB against the 全書. 3 also split Ming against Qing, and 1 splits the Ming print internally.
- **Inside the Qing family**, the source of P2 text, there is no polarity reversal.

## 4. Limitations

- **Transcriptions.** Every Chinese reading is an AI transcription: WQC is hand re-typed; W1C and W1V are single-pass AI image reads; J2 and IZ3 are web texts. No page image was read for this package.
- **Tân Biên.** It is read from a private retypeset text layer. Page images are unchecked (HW-09). Its source table is unknown (`knowledge-wave-2/BRIGHTNESS_SOURCE_MATRIX.md:1164`, open item E3).
- **Fable readings.** FX-1 to FX-6 are advisory readings by Claude Fable 5.2, effort low, self-reported, with no API request id. They are not owner decisions or human verification.
- **Grade order.** No witness defines or orders its grades. The detection classes used for comparison are a B3 convention and assert no equivalence.
- **Simulations.** The P2 simulation relabels the function palace as Mệnh and uses a SYNTHETIC in-memory approval. It shows what an extension would do; it is not an implementation.

## 5. Verified chart results

The P2 layer is generated by `build-p2.mjs` from committed files and rebuilt byte-identically by `validate.mjs` (3,456 engine charts). In addition, `validate.mjs` recast **98 real charts** with the production engine. It checked **582 witness seats**: seat branch, major-star roster, displayed T1 letter and hour branch. It recomputed **387 results** under W2_FOLD (the real `createD1Hook` with a synthetic approval), the decided `W2_FOLD_P2` and T1. These figures are after the 2026-11-15 regeneration for OD-D1D6-P2-01a; before it they were 97 charts, 499 seats and 311 results. All agree with `witnesses.json`. Examples, from [CHART_WITNESSES.md](CHART_WITNESSES.md):

| Cell | Profile | Witness |
|---|---|---|
| `dien_trach:cu_mon` J2:776 「巨門廟旺橫發置買」 | W2_FOLD | MATCH at 1991-09-15 00h g− → Tí solo; NO_MATCH at 1989-01-15 00h g− → Thìn solo |
| same | T1 | MATCH at the Tí seat; NO_MATCH at the Thìn seat. At the uncertain seat 1989-05-15 06h g− → Tị solo, W2_FOLD gives MATCH and T1 gives NO_MATCH: a polarity reversal at Tị |
| `dien_trach:tham_lang` J2:775 「廟旺有祖業…」 | W2_FOLD | MATCH at 1984-09-15 00h g− → Tí solo, where T1 shows H. T1 instead matches at Thìn/Sửu/Mùi/Tuất |
| All 27 cells | Committed hook | The unmodified chart is answered `PALACE_BRIGHTNESS_NOT_DECIDED` (`DN_GRADE_OPEN` for Thái Dương). Nothing is decided today |

## 6. Expected effect on P2 eligibility (with caveats)

- **No cell becomes servable from a brightness decision alone.** Every one of the 27 needs:
  - U1, runtime activation of a D-1 profile on a trusted base;
  - U2, the palace extension: the new key and the code change in §8;
  - then authoring, AI editorial verification and regression.
- **Under B, the most that can follow** after U1 and U2:
  - 19 cells have an executable D-1-only clause, and 10 of these are decided at every real seat;
  - 7 need another ruling. The categories overlap and some are alternatives, so they do not sum to 7:
    - `dien_trach:thai_am`: D-3 with the 加…及 reading (陷 clause) **or** pair scope + BR-CONTEST (入廟 clause);
    - `quan_loc:tham_lang`: pair scope (陷 clause) **or** BR-CONTEST + the 遇火鈴 operand (入廟 clause);
    - `quan_loc:cu_mon`: pair scope + the 武職/文人 qualifier;
    - `no_boc:tham_lang`, `no_boc:cu_mon`: pair scope;
    - `no_boc:thai_duong`, `tai_bach:thai_duong`: DN-COMBINED for P2 with a day/night boundary;
    - by ruling: pair scope can serve 5 cells, DN-COMBINED 2, BR-CONTEST 2, D-3 1 (exact mapping in `P2_IMPACT.md`);
  - 1 needs Q2.
- **Nothing is counted as released.** One cell, `quan_loc:thai_am`, holds a WITHHELD unit (`P2:thai_am:quan_loc:1`).
- **Display and evaluation will disagree.** In the Mệnh simulation, 280 of the 1048 leaves D1-B decides (27%) disagree with the displayed T1 letter (`chinhtinh-d1/OWNER_DECISION_PACKAGE_D1.md:127`). Each such reading must name both (BR-ATTRIBUTION/1).

## 7. Risks per option

| Option | Risks |
|---|---|
| A | No fidelity risk. Coverage stays at 103/168 for these cells |
| B | W2 is an AI transcription of an unauthenticated Qing edition. Yield is partial (NO_REFERENT, 閑, contests). The grade-word tokenizer can attribute a co-host's grade to the host (`OWNER_DECISION_PACKAGE_D1.md:171`). Users see a T1 letter that differs from the evaluated J2 grade |
| B′ | Binds a Ming 賦 to a Qing clause. FX-3 shows the two layers disagree at 巨門 辰戌; FX-2 finds no secure seat for 七殺/武曲 |
| C | Reverses source polarity in 11 cells (4 star-branch seats; 6 cells at 太陰 寅, where the Ming print sides with Tân Biên pending HWF-05); misattributes Tân Biên grades to 全書 text; contradicts explicit 無陷 text |
| C′ | Cross-edition; 24 inferred cells; unregistered edition |
| D | Needs an unsourced crosswalk; near-zero yield |
| E | Scope; needs school records and HW-09; the T1 half has no P2 clauses to serve |
| F | No profile; single-pass AI reads with gaps; cross-edition |

## 8. Required implementation and tests after an owner decision

See [IMPLEMENTATION_HANDOFF.md](IMPLEMENTATION_HANDOFF.md). In short:
- a new palace brightness decision key;
- the `createD1Hook` palace guard (`d1Brightness.js:132`) opened for J2 palace clauses only, under that key;
- `P2_REACHABLE_DECISION_KEYS`;
- an owner adoption record and its pin;
- runtime base activation;
- the coverage generator;
- tests: backend unit tests first, then targeted integration, and no browser E2E.

The separate finding that T1 grades already drive `POST /api/combinations/match` structural matching (`combinationMatch.js:118-130`, `formulaV1.mjs:8`) is outside D-1 and needs its own check.

## 9. Exact text the owner could use (template only; not adopted)

> ADOPT (owner): extend MDC-D1-D6/1#D1 to P2 palace J2 clauses under a new key [MDC-P2BR/1], with Q1a agreement-only, Q1b 閑 UNRESOLVED, Q1c NO_REFERENT UNRESOLVED, Q1d UNKNOWN UNRESOLVED, Q1e INF-W2-FOLD-01 approved by [named reviewers / AI reviewers permitted]; Q2 [no | yes, Ming 賦 may bind]; Q3 [extend DN-COMBINED | not]; Q4 [D6-A | D6-B | D6-C].

This template is not a record. Only the owner can write or approve an adoption, and the package does not create one.
