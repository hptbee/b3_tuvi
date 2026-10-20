# Escalation rulings (E1, revision r2)

Machine-readable twin: [ESCALATION_RULINGS.json](ESCALATION_RULINGS.json). Locators, hashes and the scope of each state are listed there.

These rulings describe AI research only. Nothing here is human or expert verification. Every human gate is unchanged. The engine is not changed. T1 is cited by text-layer line number only, and Chinese is cited only as short terms.

Revision r2 applies the Lead's bounded review fixes: V1-01/V2-01, V2-02, V1-10, V2-04, V2-05/V1-05, V1-06 and V4-01. A follow-up applies V4-08 (protected-text run removed from the JSON), F03 (A8 states aligned with the reviewers) and F04 (receipt freshness notes).

| Id | Worker | Ruling (short) | States | Confidence | Agrees |
| --- | --- | --- | --- | --- | --- |
| ESC-A1-01 | A1 | The 全書 keys 命主 by the Mệnh palace (menhChi): stored Qing WS2 rev1963110 L185-189 (non-AI, 7-entry table plus a worked example) and Ming (AI). yearChi is the engine convention, web-attested as one of two theories. Keep the default; which keying the Vietnamese profile should use stays open. | TEXTUALLY_SUPPORTED (menhChi as the 全書 reading), MULTIPLE_VALID_PROFILES, UNRESOLVED_CONFLICT, REQUIRES_POLICY_CHANGE | MEDIUM | PARTIAL |
| ESC-A1-02 | A1 | Research-only. Hỏa/Linh would change default-placed stars, lưu Thái Tuế would not, but the differences come from one unverified secondary article. | INSUFFICIENT_EVIDENCE, MULTIPLE_VALID_PROFILES | HIGH | YES |
| ESC-A1-03 | A1 | Thương/Sứ: keep the fixed default. Khôi Việt for Canh: engine Sửu/Mùi = the 全書 reading, and T1 Ngọ/Dần is the outlier, kept as a named profile. Lưu Hà (Đinh/Canh/Tân): T1 and the engine genuinely conflict. No change. | TEXTUALLY_SUPPORTED (a; b as the 全書 reading), AI_RECOMMENDED (a), MULTIPLE_VALID (b, c), UNRESOLVED_CONFLICT (c), REQUIRES_POLICY_CHANGE | MEDIUM | PARTIAL |
| ESC-A1-04 | A1 | Confirmed: 7 of 9 keys are inert, and no production caller passes any profile. Correct the docs and registry; wiring a key is a policy matter. | ENGINEERING_SAFE_TO_PREPARE, REQUIRES_POLICY_CHANGE | HIGH | YES |
| E-A4-01 | A4 | Scope of 入廟 over the trait: unresolved, with a LOW lean to wide scope. TD-08 stays SOURCE_SUPPORTED under R3. Treat W2:164 as conditioned only if HW31-C-02 is adopted. | UNRESOLVED_CONFLICT | LOW | YES |
| E-A9-01 | A9 | The witnesses support separate readings: T1 gives the branch (Tý), and the 全書 gives the date (23:xx belongs to the previous night, labelled 亥). The engine's pair (Tý + civil date) is a convention combining the two; no witness states it. Keep it as the default for continuity. B and C are named profiles. | TEXTUALLY_SUPPORTED (separate readings only), MULTIPLE_VALID_PROFILES, UNRESOLVED_CONFLICT | LOW | PARTIAL |
| E-A9-02 | A9 | The day-15 split is a provisional engineering convention, not a sourced Vietnamese rule. It differs from the only located rule (iztro) on day 15. | AI_SELECTED_PROVISIONAL, MULTIPLE_VALID_PROFILES, INSUFFICIENT_EVIDENCE, UNRESOLVED_CONFLICT, REQUIRES_POLICY_CHANGE | LOW | YES |
| E-A9-03 | A9 | Tết for the natal year: lunar-month coherence plus custom, no witness. 立春 is a named alternative. Tết is provisional for any viewing year. | AI_RECOMMENDED_FOR_VN_PROFILE, MULTIPLE_VALID_PROFILES, AI_SELECTED_PROVISIONAL, INSUFFICIENT_EVIDENCE | MEDIUM | YES |
| E-A9-04 | A9 | The tuổi mụ helper may be prepared internal-only and opt-in, but it needs view.date or an explicit lunar year. The viewing-year pointer may be prepared only as a NEW profile-scoped capability id. The monthly layer stays blocked. | ENGINEERING_SAFE_TO_PREPARE, REQUIRES_POLICY_CHANGE, INSUFFICIENT_EVIDENCE, MULTIPLE_VALID_PROFILES | MEDIUM | PARTIAL |
| E-A5-02 | A5 | 小限 and 流年 are distinct in the 全書 family. T1's "lưu niên tiểu hạn" names 小限. Keep separate labels and never alias them. | TEXTUALLY_SUPPORTED, AI_RECOMMENDED_FOR_VN_PROFILE | HIGH | YES |
| E-A5-03 | A5 | Same palaces. 子女, 子息 and 男女 name one palace, and 奴仆 is the classical Nô Bộc (W2, Qing, T1; Ming gives only the position count). 交友 is unattested. Keep Nô Bộc / Tử Tức canonical. | TEXTUALLY_SUPPORTED, AI_RECOMMENDED_FOR_VN_PROFILE, INSUFFICIENT_EVIDENCE | HIGH | YES |

E-A5-01 was not adjudicated; the Lead routed it back to A5 and A3.

## Notes per ruling

### ESC-A1-01 Chủ Mệnh
- **Historical reading:** The stored Qing wikisource WS2 rev1963110 L185-189 (non-AI; its hash is in the repin register) has the 7-entry 安命主 table, the same lookup as `tuviRules.mjs:266`. Its worked example is keyed by the palace where Mệnh is placed. The Ming print agrees (`w1_juan3_K.txt:89-92`, AI), and so does iztro (`bounded-source-context.txt:311-316`). All of these are one lineage.
- **Vietnamese convention:** yearChi is the engine convention, web-attested as one of two theories (`TU_VI_SCHOOL_VARIANTS.md:24`). T1 has no table.
- **Runtime (re-measured):** A switch would relabel chuMenh in 146,400 of 172,800 charts (84.7%) and move 0 stars.

### ESC-A1-02 Trung Châu
- The secondary note's Hỏa/Linh difference would move stars the default places (`tuviRules.mjs:168-178`). Its lưu Thái Tuế difference would not, because that layer is blocked.
- No primary dossier exists, so no profile can be specified. The dossier's rights status is UNKNOWN.

### ESC-A1-03 Open placement variants
- **(a) Thiên Thương / Thiên Sứ:** T1 §8.21 (L425-427) and Qing `ws2-1963110.txt:37` place them fixed in Nô Bộc / Tật Ách. Ming `w1_juan3_K.txt:65-66` (AI) gives the inclusive count only; L67 is a transcriber note. The swap has no located witness.
- **(b) Khôi Việt, stem Canh:** The engine value Sửu/Mùi is the 全書 reading:
  - Qing `ws2-1963110.txt:9` (甲戊庚 at 牛羊);
  - Ming frame 75 L, `knowledge-wave-3-1/source-conflicts/w1_frames_75_76R_B.txt:32` (AI);
  - iztro, per `knowledge-wave-3/supporting/PROFILE_COMPATIBILITY.md:37`.

  T1 §8.10 (L350-359) differs (Ngọ/Dần). Reviewer V1 reports that this value is printed in the 2014 PDF. The repo already records T1 as the outlier (PROFILE_COMPATIBILITY.md:37; CODEX_PROPOSALS.md:21). Keep the engine value as default and T1 as a named profile. **Correction:** the first E1 version inverted this cell.
- **(c) Lưu Hà:** T1 §8.31 (L503-507) and `tuviRules.mjs:240` differ on exactly Đinh, Canh and Tân. No 全書 table was located. This is the only genuinely unresolved cell.

### ESC-A1-04 Inert profile keys
- Readers exist only for vanTinhNham (`tuviRules.mjs:221`) and chuMenhBy (`:268`). Production callers (`chartRoutes.js:31-39`, `analyze.js:17-25`) pass no profile.
- `schools.json:46-65` lists three inert variants as if they were the same kind as the wired ones.
- Re-measured: 0 of 172,800 charts change when the seven inert keys are set.

### E-A4-01 W2:164 scope
- **For wide scope:** The trait continues a 入廟 portrait that still describes the face. The brightness aside precedes the trait. The entry's 陷 branch carries a conduct descriptor.
- **Against wide scope:** The outcome clauses are explicitly re-conditioned. The QA layers (`qa-duong-excerpt.txt:5,7`) give loyalty and kindness conditioned only on residence in 身命.
- **Classification:** Under R3 the TD-08 class is unaffected.

### E-A9-01 23:00-23:59
- **Witnesses:**
  - Qing: stored wikisource WS3 rev2268626 L96 (non-AI; hash in the repin register).
  - `derived-juan3.txt:112` (IZ3): a dependent copy of it, sharing the 午-for-五 slip.
  - Ming: `w1_juan5a_I.txt:95-96` (AI).

  These assign the first half of the 子 period to the previous night under 亥時. T1 (L171-178) gives 23-1 as Tý and is silent on the date.
- **The engine's pair has no witness.** It combines T1's branch with the 全書 date: Tý plus the civil date, with the day changing at 00:00. Under it, a 23:30 birth shares a chart with a 00:30 birth on the same civil date (reviewer V2, 1992-05-10).
- **Default and alternatives:** Keep the engine pair as the default for continuity. It is not an AI recommendation. Two named non-default profiles sit beside it:
  - B: Tý, with the day rolling at 23:00.
  - C: 亥, same date.

### E-A9-02 Leap month
- No witness states a leap rule: none in T1, none in the Qing excerpts, and no 全書 locus found.
- The iztro comment (`review-context.txt:681-683`) keeps day 15 in the leap month. The engine (`tuviRules.mjs:22-26`) moves day 15 to the next month.

### E-A9-03 Year boundary
- The chart uses lunar months (T1 §5 L180-185, engine `lunarMonth`). A 立春 year with lunar months mixes two calendars for births between the two dates; Tết keeps one frame.
- The engine (`lunar.js:93-98`) and the upstream default (`source-analysis.md:22`) agree on Tết.

### E-A9-04 Viewing, monthly and age layers
- **Tuổi mụ helper** (internal-only, opt-in, separate PR):
  - It must take view.date or an explicit lunar viewing year, never only a civil view.year.
  - It inherits the Tý / day-rollover dependency of E-A9-01.
  - `timeContext.js:153` must still reject it until a policy PR.
- **Viewing-year pointer** (positional only):
  - It is a NEW, profile-scoped capability id and must not be done by unblocking `luu_nien`.
  - Lưu Thái Tuế is reported to differ in Trung Châu (`sources.json:143`, secondary).
- **Stays blocked:** the monthly layer. It has three anchors and no leap rule.

### E-A5-02 Tiểu hạn vs Lưu niên
- **Ming:** `w1_juan5a_I.txt:142-146` weighs 大限, 小限 and 太歲 separately; L154 is a separate 流年太歲 section.
- **Qing:** 安小限訣 at `ws2-1963110.txt:82-84`; 流年太歲 used as an anchor at :53, 59 and 65.
- **T1 and the product:** T1 §10.3 (L666) uses the 小限 table under the compound "lưu niên tiểu hạn". The product ids `tieu_han` and `luu_nien` are already separate.

### E-A5-03 Palace names
- **Children palace:** `derived-juan2.txt:54-55, 600` uses 子女 and 子息; `qa-duong-excerpt.txt:3` uses 男女.
- **Nô Bộc:** 奴仆 at `derived-juan2.txt:712` and `ws2-1963110.txt:37`, and Nô Bộc in T1.
- **Ming:** Only `w1_juan3_K.txt:65-66` (the position count). L67 is a transcriber note, not Ming text.
- **Giao Hữu:** 交友 has 0 hits in the committed witnesses.

## A8 escalations — rulings by independent reviewers (recorded by E1, not re-ruled)

E1 did not adjudicate these. The summaries are recorded from the Lead's routing message. `a8-engine/ESCALATIONS.json` was read only to confirm the ids.

| Id | Ruled by | Ruling (recorded) | States | Implementation |
| --- | --- | --- | --- | --- |
| ESC-A8-01 | V1 | The combo_15 grade rule is a B3 engineering predicate, and its 108s source was never captured. Product text must never cite 卷一 L663 for it. Which reading the product follows is an owner decision. No runtime change. | UNRESOLVED_CONFLICT | SEPARATE_PR_REQUIRED |
| ESC-A8-02 | V2 | The TXV-03 link is coherent with KNOWLEDGE_PROJECTION_CONTRACT.md:291 only as: use the frozen tiankong_hour record's recorded runtimeName; add no alias to the runtime dia_khong; an executable binding is a reviewed code change. | AI_RECOMMENDED_FOR_VN_PROFILE (framing; the executable link is a separate PR, not a policy change) | SEPARATE_PR_REQUIRED |
| ESC-A8-03 | V3 | A real defect: the marker ids tuan/triet are accepted but the flags are dropped, giving a wrong MATCH/NO_MATCH. Fix it in a separate small internal PR at contract.js by rejecting the marker category. | ENGINEERING_SAFE_TO_PREPARE | SEPARATE_PR_REQUIRED |
| ESC-A8-04 | V3 | There is no second Hóa view in chart facts. Source-scoped Hóa clauses stay unresolved:tu_hoa. Any future tu_hoa_profile operand needs a policy change. | AI_SELECTED_PROVISIONAL (no second Hóa view), REQUIRES_POLICY_CHANGE (future operand) | NONE |
