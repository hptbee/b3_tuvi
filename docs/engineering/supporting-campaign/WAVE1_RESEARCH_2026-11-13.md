# Supporting-star campaign — wave 1 expanded research (2026-11-13)

Integration base: `feature/phutinh` `5e10add6` (after #569). **Research only:** nothing in this wave registers, revises, reviews or releases a record. Counts are unchanged: general 44 RELEASED / 8 WITHHELD / 27 unregistered of 79 identities; supporting contextual 7 RELEASED / 1 WITHHELD.

Machine-readable checkpoint: [`wave1-checkpoint.json`](wave1-checkpoint.json).

## Sources examined

| Track | Source | Access | Rights | Result |
| --- | --- | --- | --- | --- |
| A | 《紫微斗數全書》 卷一–三, zh.wikisource (卷二 oldid 1963110) | web read | public-domain text; transcription edition not verified | individual lines only for 將軍 (and tails conditioned on co-stars/periods) |
| A | 《紫微斗數》, 萬曆續道藏 (DZ1485, attr. 陳摶) | web read | public domain | different 18-star system with name clashes (天貴=天乙, 台輔=文昌, 死符=天刑); placement only, no transfer |
| A | 識典古籍 SDZJ0170 (Ming 葆和堂 新鋟 全書, 7 卷) | web read | text rights of the platform unknown | agrees with the W1 images at all six checked points (WebFetch-summarised; spot-check in a browser before citing character-exact) |
| A | W1 Ming print images (IIIF locators in `docs/knowledge/research/independent-source-research-claude/witness-image-manifest.json`) | image read | — | six readings settled (below) |
| B | Nghê Hải Hạ 《天紀》: `Renhuai123/nihai-tianji-corpus` @ `462faa4c70af40b8b87ad82ffa82a5823a485e94`, `Renhuai123/ziwei-doushu` @ `dc6c0029dc10857790a74a4f1cb8e05375b41d04` (copies the corpus), `hoverfu/NiShiSanJi` @ `cf8e0b67a4e706f9c670560302cd1bf213f6940a` | GitHub API read, nothing cloned | corpus text **CC BY-NC-SA 4.0** (compiler), lecture copyright stays with the heirs; NiShiSanJi **no licence** | one underlying source; individual/palace material only for 天鉞, 天魁, 紅鸞; 三台/八座 pair only |
| C | 中州派 / 王亭之, 北派, 南派 | attempted | — | no inspectable public text reached (ctext.org refuses automated reading; a bilibili copy is CAPTCHA-gated and was not bypassed; one site HTTP 403) |
| — | 《紫微斗數全集》 | — | — | no digitised text found; lead: `Renhuai123/ziwei-doushu` `lib/classics/data/` (finding aid only) |

## W1 image readings (one AI reading from the page images)

| Point | W1 (Ming) | Qing / wikisource | Note |
| --- | --- | --- | --- |
| 將軍 element list (卷之三, 冊1 f.0084) | 將軍屬木主威猛**欠和** | 欠合 | genuine two-edition variant; confirmed by a second independent image read (clear; 和 has 禾 + 口 and no 亼 roof) |
| 太微賦 (冊1 f.0007) | **官府**加刑殺於遷移; **羊鈴**憑太歲 | 官符…; 羊陀… | edition variants |
| 地劫入限 verse (冊1 f.0122) | 官符星遇有**官府** | 有官符 | |
| 吊客 placement (冊1 f.0079) | 吊客對照安**官府** (×3); body heading 官府, 目錄 官符 | | W1 is internally inconsistent in the table of contents |
| 歲君 (冊1 f.0127) | 財破**身亡**…可免死亡 | 財破人亡…惡多死亡 | polarity-relevant variant |
| 兄弟 斗君 (冊2 f.0004) | year-scoped reading | | |

The same W1 page lists 「官府主官符」 and, separately, 「官符火」: the Ming print treats 官府 and 官符 as two distinct stars.

## Independent adjudication (Fable sub-agent, advisory)

Adjudicator model `claude-fable-5-2` (not a registered reviewer; not an editorial review, source authentication, rights clearance or owner decision).

| Candidate | Verdict | Key condition |
| --- | --- | --- |
| Tướng Quân | APPROVED as a **separate** 全書-scoped candidate (starts WITHHELD) | existing Tân Biên §3.67 record untouched; both readings 欠合 / 欠和 shown without precedence; needs OD-SUP-TQ-01 |
| Đẩu Quân, 12 palace readings | WITHHOLD (deferred) | period-bound, annually placed; research note only; OD-SUP-DQ-01 |
| Thái Tuế | WITHHOLD (no transfer) | 全書 歲君 is the annual star; natal text must not cite it; OD-SUP-TT-01 only if an annual identity is wanted |
| Thiên Khôi | MORE_RESEARCH_REQUIRED | NHH individual mentions repeat the joint predicate (pair-to-individual duplication) |
| Thiên Việt | MORE_RESEARCH_REQUIRED | one possible differentia, subject unverified on the audio; promotion clause is temporal |
| Hồng Loan | APPROVED, conditional — contextual by palace and sex only | after OD-SUP-NHH-01, audio verification and a placement check against B3 |
| thien_tai, thieu_am, pha_toai, giai_than, quan_phu_f9 | SOURCE_BLOCKED (classical track) | existing Tân Biên paths unchanged |
| the other 24 unregistered | SOURCE_BLOCKED | no same-name transfer from the Daozang work |

## Owner decision drafts (only the owner may adopt; agents must not record them)

> **OD-SUP-TQ-01.** For `tuong_quan`, a separate general record bound solely to the 全書 element-list entry may be registered alongside the existing Tân Biên §3.67 record. The existing record is not revised, superseded or deleted and remains WITHHELD. If the 全書 record is released while the Tân Biên record is withheld, the public text states that it reports one classical entry only. No precedence between the Qing and Ming readings is adopted. This does not authenticate either edition or clear rights.

> **OD-SUP-DQ-01.** The 全書 斗君 palace readings are period-bound readings of the annually placed star. They are not meanings of the natal `dau_quan` record. They remain research notes until the owner reactivates temporal interpretation. On reactivation they are modelled as a distinct annual identity with a period anchor, never as natal star × palace units.

> **OD-SUP-TT-01.** Classical 太歲 / 歲君 statements are statements about the annual year star. They are not evidence for the natal `thai_tue` record and are not transferred to it by analogy. An annual identity may be registered only when temporal interpretation is reactivated. Pair lines naming 太歲 with 官符 remain unresolved as to natal or annual scope and as to which Quan Phù is meant.

> **OD-SUP-NHH-01.** (1) Whether the 《天紀》 lectures of 倪海厦 are registered as a B3 source with their own school label, attributed by name. (2) Whether B3 uses this source only as attributed ideas in independently written Vietnamese (no translation of transcript sentences, no reuse of the corpus's selection, structure or notes), citing the videos, with the repositories as finding aids. (3) Whether B3 is and stays non-commercial for this content; if not, the corpus may not be copied or adapted at all. (4) Whether B3 accepts BY-NC-SA 4.0 on any B3 material that adapts the corpus; if not, none is created. (5) The rights status of any resulting record stays `UNRESOLVED`; the third-party licence is not a basis for `CLEARED`. (6) Whether a single modern teacher's palace-specific statement is sufficient basis for a contextual reading of a star whose classical treatment is joint, shown with its attribution and without any claim of classical support.

## Next research leads (none repeats a wave-1 search)

1. Human collation of the 2012 NXB Thời Đại print of Tân Biên — the only route to the unreproduced Thiếu Âm and Tướng Quân contexts (needs a person with the printed book).
2. SDZJ0170 卷六 (never read) and the rest of 卷四.
3. `Renhuai123/ziwei-doushu` `lib/classics/data/` for 《全集》 text (finding aid only).
4. Thiên Lương, *Tử Vi Nghiệm Lý*; Nguyễn Phát Lộc, *Tử Vi Tổng Hợp* — Vietnamese-only minor stars (rights unknown; printed books).
5. A held printed copy of 王亭之's Zhongzhou primer (not the CAPTCHA-gated reproduction).
6. Unopened NiShiSanJi textbooks and notes; ctext.org by a human reader.

Research packets (with ≤15-character quotes and exact locators) are kept outside the repository with the session evidence archive.
