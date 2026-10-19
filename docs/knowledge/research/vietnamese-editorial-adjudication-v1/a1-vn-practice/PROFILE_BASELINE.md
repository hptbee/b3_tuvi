# Profile baseline: should `vn-tam-hop-default` stay the default?

Worker A1. Research only. No code, table or protected file was edited. Machine-readable records: [DECISIONS.json](DECISIONS.json). Open questions: [ESCALATIONS.json](ESCALATIONS.json).

## 1. Recommendation

**Keep `vn-tam-hop-default` as the default and only calculating profile** (`AI_RECOMMENDED_FOR_VN_PROFILE`, `MULTIPLE_VALID_PROFILES`, confidence MEDIUM, `implementationPermittedNow: NONE`).

This answers question 2 only (Vietnamese product convention). It makes no claim on question 1 (what any witness says) except where a record says so, and none on question 3 (scientific validity). It does not declare Trung Châu, Thiên Lương or Phi Tinh wrong.

Why keep it:
- Every default placement key is stated in the Vietnamese-language teaching web the repo cites. Vietnamese users comparing against other Vietnamese tools should see mostly the same placements.
- Replacing it would change charts silently. No alternative school has a primary dossier or a book-level source in the repo.
- Retention costs nothing and is reversible.

Strongest counterargument: the profile is secondary web material plus engineering choice. Only the 14-star rings have a retained verse witness, and that is itself a secondary transcription. Website repetition is popularity, not authority, and independence of the sites is not shown.

## 2. Three layers, kept apart

| Layer | What it covers here |
| --- | --- |
| Historical authority | Only the 14-star ring offsets (verse transcription, secondary), the Mệnh/Thân/Ngũ Hổ/cục chain and the Tứ Hóa 40-cell table (matched to pinned iztro software, secondary). No Chinese print witness or Vietnamese manual locator is cited for the rest. |
| Vietnamese popularity / website repetition | Đường Phù, Văn Tinh, Phá Toái, Thiên/Nguyệt Đức, Chủ Thân, Chủ Mệnh. Stated by Kabala, Học viện lý số, Tử Vi Sơn Khiêm, Xemsomenh, Phong Thủy Thanh Hóa. Independence unproven. |
| Vietnamese-language manuals | T1 (Vân Đằng Thái Thứ Lang, *Tân Biên*), V1 (Vũ Tài Lục, *Toàn Thư*), H1 (Nguyễn Phát Lộc, *Hàm Số*). Cited here by locator only (for example T1 §8 placement tables, p.15-17). Not quoted, not reproduced, not compared cell by cell in this task. Rights are `UNKNOWN` (rights-readiness matrix). |

The Vietnamese manuals are not primary Chinese witnesses: V1 translates a later Taiwan 竹林-family text, T1 is an authored Vietnamese system (vietnamese-source-verification README, findings 2-3). Neither is treated as independent support for a Chinese reading.

## 3. Profile comparison matrix

Legend for the "support" column: **TS** = textually supported by a named retained witness; **PC** = documented product convention (Vietnamese web curriculum, secondary); **UD** = undocumented in the repo (engine behaviour only); **UC** = sources in the repo conflict.

| # | Dimension | `vn-tam-hop-default` (engine) | Documented alternatives | Support of the default | Record |
| --- | --- | --- | --- | --- | --- |
| 1 | 14 chính tinh rings | Tử Vi ring offsets 0,-1,-3,-4,-5,-8; Thiên Phủ ring 0..+6,+10; Phủ = 18 - Vi | none documented in repo | TS (iztro verse transcription, secondary; 12/12 layouts match) | R03 |
| 2 | Tử Vi position from cục and day | arithmetic `(cục - day%cục)%cục`, odd subtract / even add | table form in T1 §8 (locator only) | UD (algorithmic form, no cell-level comparison retained) | R04 |
| 3 | Mệnh / Thân | Mệnh = tháng - (giờ-1) from Dần; Thân = tháng + (giờ-1) | iztro `from` override (unused) | TS to iztro software only | R05 |
| 4 | Ngũ Hổ độn, nạp âm cục | can Dần = (can năm*2+2)%10; cục by nạp âm arithmetic | none documented | TS to iztro software only | R05 |
| 5 | Tứ Hóa table | 10 stems x 4 stars; Mậu Khoa = Hữu Bật, Nhâm Khoa = Tả Phù | Phi Tinh school: same table applied across palaces (not in engine); other published tables (A2) | PC and TS to pinned iztro default (40 of 40 cells equal, measured). Historical authority deferred to A2 | R06 |
| 6 | Brightness table | `starStatus.json`, 14 chính tinh plus a few; Miếu and Vượng separate | other Vietnamese tables (A3) | UD (no source-traced brightness for supporting stars) | R07 |
| 7 | Chủ Mệnh | keyed by chi năm sinh (`yearChi`) | chi cung Mệnh (`menhChi`, wired) | UC (two theories on one cited Vietnamese page) | R08, ESC-01 |
| 8 | Chủ Thân | by chi năm; Ngọ = Linh Tinh | old code Hỏa Tinh (repo: error) | PC (three web sources agree) | R09 |
| 9 | Đường Phù | Lộc Tồn - 7 (count back to 8th palace) | none | PC (Kabala ch.4) | R09 |
| 10 | Văn Tinh | Mậu Thân, Kỷ Dậu, Nhâm Dần | Nhâm Dậu (wired) | PC; open variant | R09 |
| 11 | Phá Toái | Tứ Chính Tị, Tứ Sinh Dậu, Tứ Mộ Sửu | none | PC (Kabala, Sơn Khiêm) | R09 |
| 12 | Thiên Đức / Nguyệt Đức | by chi năm (Dậu / Tị at Tí, forward) | by month (rejected, unwired) | PC (Học viện lý số) | R09 |
| 13 | Thiên Thương / Thiên Sứ | fixed at Nô Bộc / Tật Ách | swap for Âm nam / Dương nữ (unwired) | UC (Học viện lý số vs Kabala) | R10, ESC-03 |
| 14 | Hỏa / Linh | start by chi nhóm; direction by `isThuan`; Dần Ngọ Tuất, Thân Tí Thìn, Tị Dậu Sửu, Hợi Mão Mùi groups | "always forward"; Trung Châu differs (secondary article, unverified) | TS for the Hỏi/Mão/Mùi start (Quanshu Ming + Qing agree with engine; TXV-25, knowledge-wave-3/supporting/PROFILE_COMPATIBILITY.md:66; T1 text layer differs); direction PC | R10, ESC-02 |
| 15 | Khôi / Việt for Canh | Sửu / Mùi | Ngọ / Dần | TS for Sửu/Mùi (Qing ws2-1963110.txt:9 + AI-read Ming w1_frames_75_76R_B.txt:32; T1 is the outlier). Repo note "chưa đủ nguồn" predates this | R10, ESC-03 |
| 16 | Lưu Hà | `lHMap` table | Kabala differs for a few stems | UC / P1 | R10 |
| 17 | Tuần / Triệt | Tuần = 2 branches empty of the year's Giáp cycle; Triệt by year stem pairs | omit Triệt (general practice, not repo-evidenced) | TS (Quanshu Ming w1_juan3_K.txt:71-76 matches engine trietMap/Tuần; AI-read, one family) | R11 |
| 18 | Minor-star set | 14 chính tinh + 83 distinct good/bad names (incl. 4 Hóa), measured | smaller classical set (not repo-evidenced) | UD (no supporting-star records) | R13 |
| 19 | Leap month | day <15 keeps month; day >=15 next month | as ordinary month; iztro options | UD; A9 | R12 |
| 20 | Tý hour | 23h is Tí, keeps solar date (not configurable) | late-Tý next day | UD; A9 | R12 |
| 21 | Lunar year | server lunar year via `lunar.js` | upstream `yearDivide` options | outside A1; A9 | R12 |
| 22 | Đại hạn / Tiểu hạn | classical natal labels untouched; separate opt-in modern profiles `iztro-pinned-*` | classical Quanshu conflicts open | separate packets | MODERN_*_PROFILE.md |
| 23 | Interpretation layer | Formula V1; Thiên Lương Thái Tuế reading is an interpretation variant, not a calculation | n/a | outside A1 | schools.json |

Trung Châu, Thiên Lương and Phi Tinh have **no calculation** in the engine (`calculationApplied: false`). Their columns above come from repo notes, not from a book of those schools. Trung Châu's Hỏa/Linh and lưu Thái Tuế differences are taken from one secondary article that the registry says was not checked against the school's book.

## 4. Where the default stands, by evidence class

**TEXTUALLY_SUPPORTED** (to a named, retained witness; secondary or AI-read Ming / one Qing family):
- 14-star ring offsets (R03).
- Mệnh/Thân/Ngũ Hổ/cục chain (R05), to the pinned iztro source and comments.
- Tứ Hóa 40 cells equal the pinned iztro default (R06).
- Tuần/Triệt (R11), Hỏa/Linh start (R10), Khôi/Việt for Canh (R10): match the Quanshu witnesses cited in the matrix (post Lead review V2-06).
None of these is an authenticated historical edition, and the Vietnamese manuals were not compared.

**Documented Vietnamese product convention** (website curricula, secondary, independence not shown):
- Đường Phù, Văn Tinh, Phá Toái, Thiên/Nguyệt Đức by year, Chủ Thân (R09); Chủ Mệnh yearChi (R08, with an explicit second theory).

**Undocumented in the repo** (engine behaviour; no retained locator):
- Tử Vi cục/day arithmetic form (R04), brightness cells (R07, A3), minor-star set (R13), leap month and Tý hour (R12, A9).

**Conflicting sources** (kept as `UNRESOLVED_CONFLICT`): Chủ Mệnh keying, Thiên Thương/Thiên Sứ, Lưu Hà (R08, R10).

## 5. Measured runtime facts

Read-only throwaway scripts in the scratchpad (not committed), calling `calculateTuVi` with variant profiles over 172,800 inputs (60 stem-branch years x 12 months x days 1,8,15,22,30 x 12 hours x 2 sexes x leap true/false). Drift guard: tuviRules.mjs LF sha256 `99db0ae4...1d1ec1`, schoolProfile.js `a828a2a6...6890`.

| Variant | Charts changed | What changed |
| --- | --- | --- |
| `vanTinhNham: 'dau'` | 17,280 (10.0%) | Văn Tinh position in Nhâm years only (goodStars of two palaces) |
| `chuMenhBy: 'menhChi'` | 146,400 (84.7%) | `chuMenh` label only; no placement change |
| all seven other keys (`chuThanNgo`, `ducBy`, `phaToaiBy`, `duongPhuBy`, `leapMonth`, `tyHour`, `thienThuongSwap`) | 0 | none; these keys have no reader in engine code |

Only 2 of 9 profile keys are effective. The variants doc and `schools.json` should not be read as promising switches for the other seven (R02, ESC-04).

## 6. Opt-in versus research-only

| Item | Status | Condition to move |
| --- | --- | --- |
| `chuMenhBy = menhChi` | **internal opt-in** (already wired) | resolve ESC-01 before any public naming |
| `vanTinhNham = dau` | **internal opt-in** (already wired) | none beyond naming it as a profile variant |
| Thiên Thương/Thiên Sứ swap, Khôi Việt Canh Ngọ/Dần, Hỏa/Linh always-forward, Lưu Hà alt, leap-as-normal, late-Tý | **research-only** (not wired) | per-cell Vietnamese-manual locator; new engine work in a separate Lead PR |
| `trung-chau` | **research-only** | primary or commentary dossier; then a named internal opt-in profile at most |
| `thien-luong` (Nghiệm Lý) | **research-only** | the work is unlocated (`unverified_attribution`); interpretation variant, not calculation |
| `phi-tinh` / Tứ Hóa school | **research-only** | a usable Phi Tinh witness (roadmap KR-07 remaining); phi hóa across palaces is a different calculator |
| pinned modern `iztro-*` decadal/minor profiles | already **opt-in**, separate packets | unchanged |

Nothing here authorises implementation. `implementationPermittedNow` is `NONE` for the default, `INTERNAL_OPT_IN_ONLY` for the two wired variants and for the Trung Châu status, `SEPARATE_PR_REQUIRED` for key-wiring documentation and the unresolved cell variants.

## 7. Escalations

Four items are in [ESCALATIONS.json](ESCALATIONS.json): ESC-A1-01 (Chủ Mệnh keying, editorial vs historical), ESC-A1-02 (Trung Châu differences from a secondary article), ESC-A1-03 (Thiên Thương/Thiên Sứ, Khôi Việt Canh, Lưu Hà conflicts), ESC-A1-04 (seven inert profile keys). Each is left unresolved.

## 8. Limits

- T1, V1 and H1 were not read for this task; no passage is quoted or reproduced.
- No expert, Vietnamese practitioner or primary Chinese print was consulted. Nothing here is `SOURCE_VERIFIED`, `HUMAN_VERIFIED` or `EXPERT_APPROVED`. The human gate, `RECORD_GRANTS`, c7/c9 and `publicRelease` are unchanged.
- No new web research. External facts used: none. Statements marked "general practice" are not repo-evidenced and carry no weight in the recommendation.
- "Textually supported" never means scientifically valid.
