# Wave 3.1 — Agent B: high-impact research conflicts

**Checkpoint status: CP2 fix round complete (critic findings 1–12 addressed; Agent A inputs recorded), awaiting Lead integration.**

- The baseline is `origin/main` e76c252 ([contract](../integration/BASELINE_AND_CONTRACT.md)).
- No git command was run, and nothing outside this directory was written.
- Canonical compared cells stay 41; packetComparedCells = 0.

## Files

| File | Content |
| --- | --- |
| [CONFLICT_DOSSIER.json](CONFLICT_DOSSIER.json) / [.md](CONFLICT_DOSSIER.md) | Ten prioritised topics. Each carries evidence layers, edition comparison, contradiction, TEXTUAL_FACT vs STRUCTURAL_DEDUCTION, cause, resolvability, disposition, human check and the six contract statuses. |
| [w1_frames_75_76R_B.txt](w1_frames_75_76R_B.txt) | New AI transcription of Ming 冊1 frames 75 R/L and 76 R (placement verses), with differences from WS2 |
| [HUMAN_REVIEW_REQUESTS.md](HUMAN_REVIEW_REQUESTS.md) | HW31-B-01 … 08 |
| [CODEX_PROPOSALS.md](CODEX_PROPOSALS.md) | CX-B31-01 … 04 (05 withdrawn in CP2 as a duplicate of W3 C-A1). Each is new or refines W3 C-A1 / CP-B3 |
| [SELF_CRITIQUE.md](SELF_CRITIQUE.md) | Adversarial pass and limits |

## Results

| Topic | Disposition | New / confirmation |
| --- | --- | --- |
| combo_30 | Default unsatisfiable; it is faithful to the retained span, which is impossible as written (the live page is AI-indicated to match; HW3-A-12 open). No reading revives the Moon clause. A widened Sun-only reading (Hợi or Tý) is reachable but needs a profile decision. | mainly confirms W3 §8; NEW: 三方四正 count, Moon proof, 古文曰 provenance |
| combo_48 | Default unsatisfiable. For the Mệnh anchor, the loose reading of 羊貞夾 collapses onto Lộc Tồn + Liêm + Tướng with the Kình/Đà flank, which is combo_58's condition. | NEW + confirms W3 |
| combo_41 | UNRESOLVED (W3 adjudication stands); adds a Mã–Kình census | confirmation |
| combo_49 | 四殺 = 羊陀火鈴, with 空劫 always listed separately | confirmation |
| combo_53 | Consequence clause of combo_25 | confirmation |
| combo_20/50 | Narrowed: the 陷地 aggravator of 路上埋屍 can never be met by Liêm or Sát at their joint seat | NEW |
| Tứ Hóa 庚/壬 | 庚: the Ming print is internally inconsistent (its clean 卷五 戌 化凶 list pairs 庚 with 天同); stays UNRESOLVED. 壬: unchanged. | NEW |
| 天空/地空 | Naming difference | confirmation |
| Brightness | All OPEN. B10D18 gains a Ming 反背-list layer on the 陷 side. | B10D18 NEW; rest confirmation |
| Ming frames 75/76 R | 魁鉞 (庚 牛羊; 丙丁 猪鷄), 天馬, 祿存, 昌曲 (with an ink-block gap) and 輔弼 present in the Ming print (AI) | NEW verse witness; 丙丁 亥/酉 confirms the W3 inference |

No topic reaches SOURCE_VERIFIED. RUNTIME_CHANGE_AUTHORIZED and PUBLIC_RELEASE_ALLOWED are NO throughout. ENGINEERING_READY is YES only in a scoped sense, for combo_30 and combo_48: flagging the unsatisfiable default. It does not cover any replacement predicate.

## Inputs received from Agent A (CP2)

Positions are recorded in CONFLICT_DOSSIER.md § "Inputs from Agent A":

- brightness positions: QUALIFY;
- 七殺/武曲 陷地 verses inert under 全書 grades: QUALIFY (revised in CP3; 閑宮 is a 全書-internal candidate referent);
- 天同戌 + 丁 化忌 vs 為反背: QUALIFY (already wave-2 F6; W2:546 also reads 化忌);
- 廉殺 in 遷移: QUALIFY (candidate under T06; adjudication stays with A).

## Cross-domain inputs for A and C

**For Agent A (major-star depth)**

- **Placement algebra now has a Ming witness.** The 安南北斗諸星 verse is in the Ming print (75 R, AI) and matches WS2 L33–34. Structural deductions about major-star co-location can cite Ming (AI) + Qing.
- **B10D18 / 太陰 未.** The Ming 太微賦註解 反背 list (C:83, AI) has 月 卯辰巳午未, identical to the WS1:307 Q&A 陷地 set. This is a 反背 list, not a grade. Do not merge it into a grade table.
- **Liêm Trinh / Thất Sát at Sửu/Mùi.** No table grades either star 陷 there (T06). Any major-star reading that attaches 陷 to Liêm + Sát at those seats has no table basis.
- **Thiên Lương 申, Thiên Cơ 酉/未, Thái Âm 未.** A Wave 3.1 re-read of the Ming chart (f89 R) agrees with the wave-2 W1C cells. It is AI, same family, and adds no independence.
- **Thiên Đồng / Thiên Tướng and 庚.** The Ming 卷五 lists treat 天同 as adverse for 庚 births five times (J:61, 96, 135, 152, 178), but only J:178 is a clean single pair; the other four group 庚 with 丁 or 甲. 天相 appears once (J:165). Major-star text that depends on 庚 化科/化忌 should stay table-neutral until HW-01 and HW31-B-03 are read.

**For Agent C (source review and legacy audit)**

- **QING_WS2_ONLY and MIXED scopes.** Five values may gain a Ming verse witness (MING_W1_AI + QING_WS2) once HW31-B-01/02 are read:
  - 天馬 triad;
  - 祿存 stem list;
  - 昌曲 hour;
  - 輔弼 month;
  - 魁鉞.

  In W3 PROFILE_COMPATIBILITY, knobs 1, 2, 3 and 5 are QING_WS2_ONLY, and knobs 4 and 6 are MIXED.

  Until then, criterion scores that depend on "Qing-only" for Khôi/Việt (X-06, X-07) or the 天馬 operand (combo_17, 19, 41) should not change. They may carry a pending note.
- **Tứ Hóa 庚 candidate.** T07 is internal evidence, not a witness reading. It does not change any criterion by itself.
- **combo_30 / combo_48 legacy audit.** Both defaults are faithful encodings (class CONFIRMED_IMPLEMENTATION_DEFECT, subtype SOURCE_FAITHFUL) of sources whose own rules are impossible. They are not transcription errors by B3. The legacy audit should classify them that way. The replaced rulesV2 combo_30 rule (both luminaries hãm, chart-wide; sprint-9c review prompt-v1.txt:17) was reachable, and it is closer to the 全書 反背 notion than the current default.
- **Sprint 9C jollen span (combo_30).** The retained span carries the garble 同宮或同宮. An AI-mediated fetch indicates that the live page has the same garble and quotes an unattested 古文曰 (pending HW3-A-12). Its value as a source should be weighed accordingly.
- **HW3-A-12 stays open.** An AI-mediated fetch only indicates that the live page matches the retained span; a human page check is still needed.
