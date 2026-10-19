# Human review requests — Track C (HW31-C)

Priority 1 is the highest. Each request names its locator and the decision options. Nothing in this packet assumes an answer.

| ID | Pri | Question | Reviewer | Locators | Options / effect |
| --- | --- | --- | --- | --- | --- |
| HW31-C-01 | 1 | May the `legacy_public_reference` channel keep serving, inside a user's chart, statements classified CONTRADICTED or LEGACY_UNATTRIBUTED, and the TRAIT, RELATIVE and HEALTH kinds? | owner / policy | `backend/src/data/meanings/legacy-stars.v1.json:16-19`; LEGACY_MEANING_AUDIT.json `totals`, `publicVsPersonal` | (a) unchanged; (b) withhold some kinds or classes; (c) label them only. Without a decision, nothing changes. |
| HW31-C-02 | 2 | Is "Tử Vi hóa giải hung ách" a Vietnamese-school attribute? Q:237 gives 能解一切災厄 to 天府, and Q:127 gives 紫微 only 製七殺降火鈴. | Vietnamese print (T1 star chapter) / domain | audit TV-05, TV-06; derived-juan2.txt:127, :237 | Resolving it as a school attribute → TV-05 becomes SCHOOL_SPECIFIC; otherwise it stays as classified. |
| HW31-C-03 | 2 | Does 多學少精 / 與人寡合 contradict "trí tuệ, phân tích nhạy bén" and "trí tuệ sâu sắc"? | domain / classical Chinese | audit CM-05, CM-09; derived-juan2.txt:292 | CONTRADICTED / INSUFFICIENT_EVIDENCE |
| HW31-C-04 | 3 | Is Thất Sát "thuộc Kim" a school convention for 火金? | domain / Vietnamese print | audit TS-01; derived-juan2.txt:79, :349 | SCHOOL_SPECIFIC (with locator) / INSUFFICIENT_EVIDENCE |
| HW31-C-05 | 3 | The prose 作事進退沈吟 and the female verse 作事果斷 pull in opposite directions. Which governs "cương quyết"? | classical Chinese | audit TS-09; derived-juan2.txt:349, :361 | per-layer classification |
| HW31-C-06 | 2 | Confirm the two CONTRADICTED intensifier judgements: TV-06 "rất tốt" and TA-12 "đóng ở đây rất tốt". | domain | derived-juan2.txt:137, :139, :634, :774 | confirm / downgrade to SOURCE_SUPPORTED_WITH_CONDITIONS |
| HW31-C-07 | 2 | Page check of the Vietnamese star chapters (T1 and V1) for labels the audit could not attribute: Lộc khố, Kho khố, Cô tinh, giải tai ách, y lý, Thanh Tinh, Đại Đào Hoa. | Vietnamese print | audit TP-02, TP-07, VK-03, TG-04, TG-06, TG-09, TL-06 | Each found label → SCHOOL_SPECIFIC with locator. Nothing is reclassified without the page. |
| HW31-C-08 | 2 | What does 夾忌亦兇 mean in 劫空夾命: 忌 inside the flanked 命, or 忌 as a flanking star? | classical Chinese | IZ3 `juan3-palace/tai-ziwei-fubi-candidate/derived-juan3.txt:532`; EXAMPLE_PROPOSALS SR-C-06 B2 | Decides B2. Also decides the proposed c5 downgrade (HW31-C-09). |
| HW31-C-09 | 2 | Ratify or reject the proposed combo_57 c5 downgrade, PARTLY → NOT_MET. | standard owner (HW3-C-08 holder) | SOURCE_REVIEW_DOSSIERS.json `SR-C-06.proposedScoreChanges` | ratify / reject. It is not applied until then. |
| HW31-C-10 | 1 | Name an independent designer, someone who is not Agent C, for criterion-9 designs of the five shortlisted candidates. They may use or replace EXAMPLE_PROPOSALS.json. | owner | SOURCE_REVIEW_DOSSIERS.md | Without one, c9 stays NOT_MET permanently. |
| HW31-C-11 | 3 | Confirm that 安天府星訣 states the 紫微/天府 mirror (丑卯…同位在寅申). This corrects `evidence-integration/STRUCTURAL_PLACEMENT_VERIFICATION.md:12`. | classical Chinese | `fortune/modern-minor/review-context.txt:2463-2468` | confirm → Lead records the correction (earlier packets are not edited by C) |
| HW31-C-12 | 3 | Profile decision for the Tử Vi "Đắc Địa" and Thái Dương brightness `rules`: label them T1, or treat them as legacy-only? | domain lead / policy | audit TV-23, TD-15, TD-17; BRIGHTNESS_SOURCE_MATRIX.md:124-126, :198-207 | label / leave |

Dependencies on earlier requests (not duplicated): TD-16 "(ban ngày)" depends on HW3-C-11 (day/night hours). The Tứ Hóa 壬 profile depends on HW-10 and HW-01. The 天空 identity depends on HW3-B-02.
