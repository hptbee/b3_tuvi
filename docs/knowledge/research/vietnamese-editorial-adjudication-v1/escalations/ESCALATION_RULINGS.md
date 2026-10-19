# Escalation rulings (E1)

Machine-readable twin: [ESCALATION_RULINGS.json](ESCALATION_RULINGS.json). Locators, hashes and the scope of each state are listed there.

These rulings describe AI research only. Nothing here is human or expert verification. Every human gate is unchanged. The engine is not changed. T1 is cited by text-layer line number only, and Chinese is cited only as short terms.

| Id | Worker | Ruling (short) | States | Confidence | Agrees |
| --- | --- | --- | --- | --- | --- |
| ESC-A1-01 | A1 | The 全書 keys 命主 by the Mệnh palace (menhChi). yearChi is a Vietnamese practice with no located book support. Keep the default; which keying the Vietnamese profile should use stays open. | TEXTUALLY_SUPPORTED (menhChi, Ming AI), MULTIPLE_VALID_PROFILES, UNRESOLVED_CONFLICT, REQUIRES_POLICY_CHANGE | MEDIUM | PARTIAL |
| ESC-A1-02 | A1 | Research-only. Hỏa/Linh would change default-placed stars, lưu Thái Tuế would not, but the differences come from one unverified secondary article. | INSUFFICIENT_EVIDENCE, MULTIPLE_VALID_PROFILES | HIGH | YES |
| ESC-A1-03 | A1 | Thương/Sứ: keep the fixed default (T1, Ming and Qing agree). Khôi Việt Canh and Lưu Hà (Đinh/Canh/Tân): T1 contradicts the engine. Keep both values as profiles and change nothing. | TEXTUALLY_SUPPORTED + AI_RECOMMENDED (a); UNRESOLVED_CONFLICT + MULTIPLE_VALID (b, c); REQUIRES_POLICY_CHANGE | MEDIUM | PARTIAL |
| ESC-A1-04 | A1 | Confirmed: 7 of 9 keys are inert, and no production caller passes any profile. Correct the docs and registry; wiring a key is a policy matter. | ENGINEERING_SAFE_TO_PREPARE, REQUIRES_POLICY_CHANGE | HIGH | YES |
| E-A4-01 | A4 | Scope of 入廟 over the trait: unresolved, with a LOW lean to wide scope. TD-08 stays SOURCE_SUPPORTED under R3. Treat W2:164 as conditioned only if HW31-C-02 is adopted. | UNRESOLVED_CONFLICT | LOW | YES |
| E-A9-01 | A9 | Vietnamese default: 23:00-00:59 is Tý, civil date, day changes at 00:00. Two 全書 copies attribute 23:xx to the previous night (which agrees on the date) under the label 亥 (which conflicts on the branch). | AI_RECOMMENDED_FOR_VN_PROFILE, TEXTUALLY_SUPPORTED, MULTIPLE_VALID_PROFILES, UNRESOLVED_CONFLICT | MEDIUM | YES |
| E-A9-02 | A9 | The day-15 split is a provisional engineering convention, not a sourced Vietnamese rule. It differs from the only located rule (iztro) on day 15. | AI_SELECTED_PROVISIONAL, MULTIPLE_VALID_PROFILES, INSUFFICIENT_EVIDENCE, UNRESOLVED_CONFLICT, REQUIRES_POLICY_CHANGE | LOW | YES |
| E-A9-03 | A9 | Tết for the natal year: lunar-month coherence plus custom, no witness. 立春 is a named alternative. Tết is provisional for any viewing year. | AI_RECOMMENDED_FOR_VN_PROFILE, MULTIPLE_VALID_PROFILES, AI_SELECTED_PROVISIONAL, INSUFFICIENT_EVIDENCE | MEDIUM | YES |
| E-A9-04 | A9 | Split by layer. The derived tuổi mụ helper and a positional viewing-year pointer may be prepared internal-only and opt-in. The monthly layer stays blocked. Interpretation needs policy. | ENGINEERING_SAFE_TO_PREPARE, REQUIRES_POLICY_CHANGE, INSUFFICIENT_EVIDENCE, MULTIPLE_VALID_PROFILES | MEDIUM | PARTIAL |
| E-A5-02 | A5 | 小限 and 流年 are distinct in the 全書 family. T1's "lưu niên tiểu hạn" names 小限. Keep separate labels and never alias them. | TEXTUALLY_SUPPORTED, AI_RECOMMENDED_FOR_VN_PROFILE | HIGH | YES |
| E-A5-03 | A5 | Same palaces. 子女, 子息 and 男女 name one palace in one compilation, and 奴仆 is the classical Nô Bộc. 交友 is unattested in the repo. Keep Nô Bộc / Tử Tức canonical, with aliases labelled. | TEXTUALLY_SUPPORTED, AI_RECOMMENDED_FOR_VN_PROFILE, INSUFFICIENT_EVIDENCE | HIGH | YES |

E-A5-01 was not adjudicated; the Lead routed it back to A5 and A3.

## Notes per ruling

### ESC-A1-01 Chủ Mệnh
- **Historical reading:** The Ming print 安命主 (W1 `w1_juan3_K.txt:89-92`, AI) has the same eight-entry table as `tuviRules.mjs:266`. Its worked example keys the table by the palace where Mệnh is placed. The pinned iztro comment (`bounded-source-context.txt:311-316`) agrees, but it belongs to the same lineage.
- **Vietnamese convention:** The only support for yearChi is one web page that reports two theories (`TU_VI_SCHOOL_VARIANTS.md:24`). T1 has no Mệnh chủ table in its text layer. The engine comment's "Toàn Tập" names no locatable book.
- **Disagreement with A1:** A1 records the manual attestation as unknown, but a Ming locator supporting menhChi exists. Docs should present yearChi as a Vietnamese-practice convention that differs from the 全書, not as a classical default.
- **Runtime (re-measured):** A switch would relabel chuMenh in 146,400 of 172,800 charts (84.7%) and move 0 stars.

### ESC-A1-02 Trung Châu
- The secondary note's Hỏa/Linh difference would move stars the default places (`tuviRules.mjs:168-178`). Its lưu Thái Tuế difference would not, because that layer is blocked.
- No primary dossier exists, so no profile can be specified. The dossier's rights status is UNKNOWN.

### ESC-A1-03 Open placement variants
- **(a) Thiên Thương / Thiên Sứ:** T1 §8.21 (L425-427), Ming `w1_juan3_K.txt:64-67` (AI) and Qing `ws2-1963110.txt:37` all place them fixed in Nô Bộc / Tật Ách. The swap has no located witness.
- **(b) Khôi Việt, stem Canh:** T1 §8.10 (L350-359) puts Canh with Tân at Ngọ/Dần. The engine has Sửu/Mùi, with no located witness for that value. The Ming frame 75 placement verse is untranscribed (`w1_juan3_K.txt:14`).
- **(c) Lưu Hà:** T1 §8.31 (L503-507) and `tuviRules.mjs:240` differ on exactly Đinh, Canh and Tân. Each assigns the same three branches, permuted.
- **Disagreement with A1:** The Thương/Sứ default is not unresolved, and T1 is itself the source that conflicts on (b) and (c).

### ESC-A1-04 Inert profile keys
- Readers exist only for vanTinhNham (`tuviRules.mjs:221`) and chuMenhBy (`:268`). Production callers (`chartRoutes.js:31-39`, `analyze.js:17-25`) pass no profile.
- `schools.json:46-65` lists three inert variants as if they were the same kind as the wired ones.
- Re-measured: 0 of 172,800 charts change when the seven inert keys are set.

### E-A4-01 W2:164 scope
- **For wide scope:** The trait continues a 入廟 portrait that still describes the face. The brightness aside precedes the trait. The entry's 陷 branch carries a conduct descriptor.
- **Against wide scope:** The outcome clauses are explicitly re-conditioned. The QA layers (`qa-duong-excerpt.txt:5,7`) give loyalty and kindness conditioned only on residence in 身命.
- **Classification:** Under R3 the TD-08 class is unaffected.

### E-A9-01 23:00-23:59
- The Qing-family copy `derived-juan3.txt:112` repeats the Ming wording at `w1_juan5a_I.txt:95-96`, so this is not a lone AI misread. The two are one family, not independent witnesses.
- **What the passage settles:** The date (the previous night) and therefore a day change at midnight. This matches the engine.
- **What conflicts:** The branch, 亥 against T1's Tý at L171-178.
- **Alternatives:** B (a 23:00 day roll) has no located witness. It and C (Hợi, same date) stay named non-default profiles.

### E-A9-02 Leap month
- No witness states a leap rule: none in T1, none in the Qing excerpts, and no 全書 locus found.
- The iztro comment (`review-context.txt:681-683`) keeps day 15 in the leap month. The engine (`tuviRules.mjs:22-26`) moves day 15 to the next month.

### E-A9-03 Year boundary
- The chart uses lunar months (T1 §5 L180-185, engine `lunarMonth`). A 立春 year with lunar months mixes two calendars for births between the two dates; Tết keeps one frame.
- The engine (`lunar.js:93-98`) and the upstream default (`source-analysis.md:22`) agree on Tết.

### E-A9-04 Viewing, monthly and age layers
- **May be prepared (internal-only, opt-in, separate PR):**
  - a derived tuổi mụ helper with a named convention, which `timeContext.js:153` must still reject until a policy PR;
  - a positional 流年 / Thái Tuế pointer, which is distinct from 小限. Thiên Đức / Nguyệt Đức are already mapped this way.
- **Stays blocked:** the monthly layer. It has three anchors (ws2:59; T1 §8.35; T1 §10.4 with three methods) and no leap rule.

### E-A5-02 Tiểu hạn vs Lưu niên
- **Ming:** `w1_juan5a_I.txt:142-146` weighs 大限, 小限 and 太歲 separately; L154 is a separate 流年太歲 section.
- **Qing:** 安小限訣 at `ws2-1963110.txt:82-84`; 流年太歲 used as an anchor at :53, 59 and 65.
- **T1 and the product:** T1 §10.3 (L666) uses the 小限 table under the compound "lưu niên tiểu hạn". The product ids `tieu_han` and `luu_nien` are already separate.

### E-A5-03 Palace names
- **Children palace:** `derived-juan2.txt:54-55, 600` uses 子女 and 子息; `qa-duong-excerpt.txt:3` uses 男女.
- **Nô Bộc:** 奴仆 / 奴僕 at `derived-juan2.txt:712`, `ws2-1963110.txt:37` and `w1_juan3_K.txt:66-67`.
- **Giao Hữu:** 交友 has 0 hits in the committed witnesses.
