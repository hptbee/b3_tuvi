# D-1 / D-6 decision proposal (for owner review)

**Status: PROPOSAL, NOT ADOPTED.** An AI agent prepared this as a domain-research recommendation. It is not an owner decision, a source authentication or an expert verification. Nothing here takes effect until the owner adopts it in a separate decision record. The evidence is in [MATRIX.md](MATRIX.md) and [brightness-authority.json](brightness-authority.json).

## 1. What the evidence settles, and what it does not

**Settled by evidence:**
- The runtime major-star table is the **Tân Biên §3 (T1) table**, cell for cell (168/168).
  - It is not a Toàn Thư (全書) table, despite the old provenance comment.
  - This rests on the T1 text layer; the page images were not checked.
- **Against the 全書 tradition**, T1 has these hard polarity conflicts:
  - 16 with the Qing 12-palace chart (WQC);
  - 13 with the Ming chart (W1C);
  - 17 with the J2 seat labels (W2).
- **Classification of the conflicting cells:**
  - 13 are tradition differences: witnesses of both the Ming and the Qing family agree against T1, and none sides with T1.
  - 7 are not settled:
    - **The 全書 family is split:** a Ming witness sides with T1. On 太陰 寅, W1C and W1V both do. On 破軍 寅 and 申, W1V does, while W1C conflicts or is missing. On 太陰 未, W1C does, against WS1.
    - **One witness only:** 貪狼 卯 and 巨門 丑.
    - **One family only:** 巨門 巳, where only Qing-family witnesses conflict.
- **The tables are different kinds of evidence:**
  - J2's grades (the W2 profile) are the seat labels written inside the Mệnh interpretation rows. They come from the same lines the M3 clauses cite.
  - WQC and W1C are 12-palace charts on a 7-grade scale.
  - T1 is a 5-grade per-star list.
  - No source read here defines the grades or maps one scale onto the other.

**Not settled by evidence:** which tradition is "right". The sources establish **source-specific conventions**, not a universal table. Agreement among W2, WS1, WS3 and WQC is one Qing family, and H1 relays T1. Neither group is independent corroboration.

## 2. Recommendation (one convention)

**Source-bound brightness.** Each brightness condition is read only in its own source's table. The chart display shows the T1 table, labelled as T1. This is option D1-B (same-profile binding) with Q-BR-01 part C = C-STRICT, plus D6-B.

| Question | Recommendation |
| --- | --- |
| 1. B3 default profile | **Display:** the runtime table (`starStatus.json`; profile `rt-engine-convention`, 14 majors), labelled "theo Tân Biên" because it equals T1 §3.<br>**Interpretation:** there is no single default. A clause uses the profile bound to its source (see 3). `rt-engine-convention` is engine output, not a source profile, and its own record forbids using it as a fallback. It is never bound to a clause. |
| 2. Named alternatives | Only J2 has a profile bound to it today:<br>• `w2-iztro-juan2` is bound to J2 clauses.<br>• `wqc-qing-ws2` is a comparison profile, not bound to any clause. It is a different layer (chart) and an unregistered edition (Q-BR-03).<br>• W1C (Ming) is not a profile until a human has read it (HWF-05). |
| 3. Binding | **J2 / iztro Juan2 clauses** use `w2-iztro-juan2`; for the Wave 1 stars this is the host's own seat table, with the same lines as the clause.<br>**T1 clauses:** there is no T1 source profile yet. A later decision would have to register one, from T1 §3, against edition `tan-bien-retypeset-277-cover-1956`, after the page-image check. Until then T1 clauses are `UNRESOLVED`. No Wave 1 unit is a T1 clause.<br>A clause from a source with no bound profile evaluates `UNRESOLVED` (`PROFILE_NOT_BOUND`).<br>No cross-profile evaluation, no crosswalk, no letter equation between scales. |
| 4. Grade vocabulary | Each profile keeps its own vocabulary:<br>• **T1:** miếu, vượng, đắc, bình hòa, hãm (M V Đ B H).<br>• **J2:** its printed labels, with the fold INF-W2-FOLD-01 (入廟→廟, 旺地/旺宮→旺, 陷地/陷宮→陷, 和平→平和) applied only within J2. The fold and the use of a partial table are the open draft Q-BR-04; adoption settles Q-BR-04 for exactly this.<br>落陷 and 陷 are never equated across profiles. 不得地 and 利益 are separate grades, not crosswalked to hãm or đắc.<br>A leaf states the word of its own clause; a negated word (不入廟) is the complement within the same profile. |
| 5. Incomplete or contradictory tables | A cell the bound profile does not grade (`(無標)`, blank) is `UNKNOWN`, so the leaf is `UNRESOLVED`. It is **never** filled from another profile or from the runtime.<br>A cell with two labels from the same source is `CONTESTED`.<br>The 閑 overlay (Q-BR-01 part A) is never silently dropped. A seat carrying 閑 is `UNRESOLVED` for a leaf whenever a reading of 閑 could change that leaf's result: the leaf's word is the printed grade, or the word is 陷 (reading A3: 閑 = 陷). Under the part A readings A1–A4, no reading makes such a seat 廟, 旺, 得地 or 平和, so for other words the printed grade decides. If part A is answered A-OTHER, these seats must be re-evaluated. A clause that names 閑 is `UNRESOLVED`. |
| 6. Deterministic conditions | A brightness leaf evaluates deterministically exactly when all of these hold:<br>(a) the host star's branch at the target palace is computed;<br>(b) the bound profile is approved;<br>(c) the cell is DOCUMENTED in that profile;<br>(d) the clause word's sense is ruled. That ruling is Q-BR-01 part B for 陷地 groups G1–G3, and part A for 閑.<br>Otherwise the leaf is `UNRESOLVED`. |
| 7. UNKNOWN / CONTESTED propagation | `UNKNOWN` → `UNRESOLVED` leaf. `CONTESTED` → `CONTESTED` leaf. Both follow the existing Kleene evaluation and never collapse to `NO_MATCH`. A profile that is not approved returns `UNRESOLVED` (`PROFILE_NOT_APPROVED`), as `brightnessProfiles.js` already does. |
| 8. Backward compatibility | No runtime value changes:<br>• chart output and `starStatus.json` keep their values;<br>• the 14 majors gain only a source label.<br>The user-visible changes are the "theo Tân Biên" label and hiding the 8 unsourced rows (D6-B). Both are separate engineering changes after adoption.<br>Existing frozen units keep their RT-letter leaves; the profile binding is resolved at evaluation time (see the handoff). |
| 9. Impact on M3 | **50 Wave 1 units are blocked by D-1.**<br>• **37 decisive:** T1 and the J2 own table give different results on at least one branch. Applying T1 to these J2 clauses would change real outcomes. Example: Phá Quân 陷宮 matches Dần, Mão, Tị, Thân, Dậu and Hợi under T1, but only Mão and Dậu under J2.<br>• **6** have no other blocker after D-1.<br>• **20** have a seat carrying 閑 that a part A reading could change, e.g. Phá Quân 陷 at Thân (得地;閑).<br>• **18** use 陷 for Cự Môn or Vũ Khúc, whose own J2 table grades **no** seat 陷 (Cự Môn's lowest seat is 不得地 at Sửu/Mùi). Under strict binding these leaves have no referent and stay `UNRESOLVED` until a reader rules which seats 陷 denotes. For Vũ Khúc that is Q-BR-01 part B, group G2. For Cự Môn no question exists yet, and a new group must be added to part B. |

### Why this convention

| Option | Trade-off |
| --- | --- |
| **Source-bound (recommended)** | Keeps each school's grades with its own text, matching the interpretation contract ("school disagreements stay visible"). It needs no crosswalk, which no source supports. It changes no runtime value.<br>**Cost:** cells a source does not grade stay `UNRESOLVED`, and two profiles must be maintained. |
| One table for all clauses, T1 or WQC (D1-C) | Simple. But it imposes one tradition's grades on another's text. T1 on J2 clauses changes results in 37 of 50 Wave 1 units, at 18 cells:<br>• 7 `SOURCE_VARIANT`;<br>• 7 `SOURCE_CONFIRMED`, e.g. Cự Môn Dần/Thân, Thiên Tướng Tí/Sửu/Ngọ;<br>• 4 `INSUFFICIENT_EVIDENCE`.<br>Even cells whose polarity agrees change outcomes, because the grades differ or a 閑 overlay is pending. |
| Labelled cross-profile evaluation (C-LABELLED) | Transparent, but the API returns only `{text}`, so no field carries a profile label today. It still changes outcomes at the conflict cells. |
| Polarity-only cross-profile (C-POLARITY) | Avoids reversals, but it needs the crosswalk, which no source glosses. 不得地, 利益 and 平和 would become unanswerable. |
| School-selectable (D1-D) | Needs school records like D-3, and a per-chart choice. Premature. |
| No profile (D1-A, the current state) | Safe, but all 50 Wave 1 units stay blocked. |

## 3. Exact text proposed for owner adoption

> **D-1 (brightness for interpretation) — proposed decision text**
>
> 1. B3 evaluates a brightness condition only against the brightness table of the source that states the condition (same-profile binding; Q-BR-01 part C = C-STRICT). No condition is evaluated with another source's table. No grade mapping between sources is used.
> 2. Clauses from the iztro Juan2 transcription (J2, edition `iztro-juan2-2f00e2ab0c80`) are evaluated with the brightness profile `w2-iztro-juan2` v1 as a partial table. Its grade fold INF-W2-FOLD-01 applies only inside that profile (this settles draft Q-BR-04 for this use). The runtime table (`rt-engine-convention`) is not bound to any clause. A clause from any other source, Tân Biên included, is UNRESOLVED until a later decision approves a profile registered to that source.
> 3. A cell the bound table does not grade is UNKNOWN, so the condition is UNRESOLVED. It is never filled from another table or from the runtime. A cell the bound table grades twice is CONTESTED.
> 4. Clauses whose grade word has an open reading remain UNRESOLVED until Q-BR-01 parts A and B are answered: 陷地 groups G1–G3, a new group for 巨門 陷, and 閑. The same applies to a word the bound table grades at no seat, and to a seat carrying 閑 whose reading could change the result. This decision does not answer them.
> 5. The Qing 12-palace chart (`wqc-qing-ws2`) is kept as a named comparison profile and is not bound to any clause. The Ming chart is not a profile.
> 6. Q-BR-01 part C sub-question: TD-15 and TD-17 are labelled LB-T1, as an audit label only.
> 7. This decision approves `w2-iztro-juan2` v1 for evaluation only. Its approval record cites this decision as `decisionRef`; it lists only reviewers who actually reviewed it and invents none. The decision does not authenticate any source, verify any reading or release any text. Each release still follows Release governance V2.

> **D-6 (displaying engine brightness) — proposed decision text**
>
> 1. The chart shows the brightness of the 14 major stars from the runtime table, labelled "theo Tân Biên".
> 2. For Văn Xương, Văn Khúc, Thiên Mã, Lộc Tồn and the four Tứ Hóa stars, the chart shows "chưa có nguồn" instead of a grade until a sourced table is approved (D6-B).
> 3. No runtime brightness value is changed by this decision.

If the owner adopts these texts, the adoption record should name its basis:
- this packet;
- `OWNER_DECISION_OPTIONS.md` (D1-B, D6-B);
- Q-BR-01 part C;
- draft Q-BR-04, which item 2 settles for this use.

The record must also keep Q-BR-01 parts A and B open.

## 4. What adoption does not settle

- The 13 tradition-difference cells remain **visible school differences**; adoption keeps each value in its own profile.
- The 7 `INSUFFICIENT_EVIDENCE` cells need a human Ming read (HWF-05) before any 全書 claim can rest on them.
- Before T1's values can be called anything more than a text-layer reading, two things are needed:
  - a page-image check (HW-09 / HW3-B-10);
  - its provenance (wave-2 §E3).
- The 8 supporting rows have no single source. D6-B hides them; it does not source them.
