# Supporting-star campaign — wave 1 expanded research (2026-11-13)

Integration base: `feature/phutinh` `5e10add6` (after #569). **Research only:** nothing in this wave registers, revises, reviews or releases a record. Counts are unchanged: general 44 RELEASED / 8 WITHHELD / 27 unregistered of 79 identities; supporting contextual 7 RELEASED / 1 WITHHELD.

Machine-readable checkpoint: [`wave1-checkpoint.json`](wave1-checkpoint.json).

## Sources examined

| Track | Source | Access | Rights | Result |
| --- | --- | --- | --- | --- |
| A | 《紫微斗數全書》 卷一–三, zh.wikisource (卷二 oldid 1963110) | web read | classical text; Wikisource transcription CC BY-SA 4.0; edition not verified; B3 rights status UNRESOLVED | the only unconditional individual meaning entry usable for a natal identity is 將軍; other individually named text is terse, already known, annual, or a co-star/period tail |
| A | 《紫微斗數全書》 卷一–三 and 諸星問答論, iztro pinned transcription (`SylarLong/iztro` @ `2f00e2ab0c80b1632e55bc362f2ae26e121245cb`, `docs/zh_TW/learn/ancientBook*`) | web read | classical text; transcription terms of the repository; B3 rights status UNRESOLVED | B3 baseline, same family as Wikisource; writes 斗 as 鬥 (鬥君) |
| A | 《紫微斗數》, 萬曆續道藏 (DZ1485, attr. 陳摶) | web read | classical text; Wikisource transcription CC BY-SA 4.0; B3 rights status UNRESOLVED | different 18-star system with name clashes (天貴=天乙, 台輔=文昌, 死符=天刑); ring positions carry no meaning; its individual lines (天哭, 天虛, 紅鸞, 天貴, 台輔) are alias-risk; no transfer |
| A | 識典古籍 SDZJ0170 (Ming 葆和堂 新鋟 全書, 7 卷) | web read | text rights of the platform unknown | agrees with the W1 images at all six checked points (WebFetch-summarised; spot-check in a browser before citing character-exact) |
| A | W1 Ming print images, National Archives of Japan 子060-0001 (冊1 item 4468520, 冊2 item 4469314). IIIF route as in `docs/knowledge/research/independent-source-research-claude/witness-image-manifest.json`; the frames read in this wave are listed below and are not yet entries in that manifest. | image read | — | six readings settled (below) |
| B | Nghê Hải Hạ 《天紀》: `Renhuai123/nihai-tianji-corpus` @ `462faa4c70af40b8b87ad82ffa82a5823a485e94`, `Renhuai123/ziwei-doushu` @ `dc6c0029dc10857790a74a4f1cb8e05375b41d04` (copies the corpus), `hoverfu/NiShiSanJi` @ `cf8e0b67a4e706f9c670560302cd1bf213f6940a` | GitHub API read, nothing cloned | corpus text **CC BY-NC-SA 4.0** (compiler), lecture copyright stays with the heirs; NiShiSanJi **no licence** | one underlying source; individual/palace material only for 天鉞, 天魁, 紅鸞; 三台/八座 pair only |
| C | 中州派 / 王亭之, 北派, 南派 | attempted | — | no inspectable public text reached (ctext.org refuses automated reading; a bilibili copy is CAPTCHA-gated and was not bypassed; one site HTTP 403) |
| A/C | Two modern web pages: an anonymous promotional blog (vocus.cc) paraphrasing a pair-dependency claim, and a self-taught practitioner's per-palace pages for 天魁 / 天鉞 (masterseanchan.com) | web read | rights unknown | unattributed, no identifiable school; not evidence |
| — | 《紫微斗數全集》 | — | — | no digitised text inspected; lead: `Renhuai123/ziwei-doushu` `lib/classics/data/` (finding aid only) |

## W1 image readings (one AI reading from the page images)

| Point | W1 (Ming) | Qing / wikisource | Note |
| --- | --- | --- | --- |
| 將軍 element list (卷之三, 冊1 f.0084) | 將軍屬木主威猛**欠和** | 欠合 | genuine two-edition variant; confirmed by a second independent image read (clear; 和 has 禾 + 口 and no 亼 roof) |
| 太微賦 (冊1 f.0007) | **官府**加刑殺於遷移; **羊鈴**憑太歲 | 官符…; 羊陀… | edition variants |
| 地劫入限 verse (冊1 f.0122) | 官符星遇有**官府** | 有官符 | |
| 吊客 placement (冊1 f.0079) | 吊客對照安**官府** in the rule text and in the verse; section heading also 官府; 目錄 (f.0003) 官符 | 官府 (same) | W1 is internally inconsistent in the table of contents |
| 歲君 (冊1 f.0127) | 財破**身亡**…可免死亡 | 財破人亡…惡多死亡 | polarity-relevant variant |
| 兄弟 斗君 (冊2 f.0004) | year-scoped reading | | wording variant after 有刑: W1 若不見刑…, Qing (Wikisource oldid 1963110) 者不見刑…; both carry the clause |

W1 冊1 f.0084 (the element-list page) carries both 「官府主官符」 and a separate entry 「官符火」. The two names are listed separately there, but this does not settle ring identity: W1's own 目錄 and body alternate 官符 / 官府 for the four-flying-stars section, and 官符 is also a common noun. Identity stays UNRESOLVED.

## Independent adjudication (Fable sub-agent, advisory)

Adjudicator model `claude-fable-5-2` (not a registered reviewer; not an editorial review, source authentication, rights clearance or owner decision).

The adjudication was written before the W1 image readings and did not verify them. Its Tướng Quân approval was conditional on a clear two-pass image read; that condition was met afterwards by the two AI reads above and has not been re-adjudicated.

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

**Update 2026-11-13:** the owner answered two drafts in chat. An AI agent recorded them from the owner's chat answer; the agent did not adopt them. The records are [`OD-SUP-TQ-01.decision.md`](../../planning/adoption/OD-SUP-TQ-01.decision.md) (adopted) and [`OD-SUP-NHH-01.decision.md`](../../planning/adoption/OD-SUP-NHH-01.decision.md) (points 1, 2, 3, 5 and 6 adopted; point 4 answered no, so no B3 material adapts the corpus). OD-SUP-DQ-01 and OD-SUP-TT-01 remain drafts. The wave-1 tables and checkpoint below are kept as written at the time.

> **OD-SUP-TQ-01.** For `tuong_quan`, a separate general record bound solely to the 全書 element-list entry may be registered alongside the existing Tân Biên §3.67 record. The existing record is not revised, superseded or deleted and remains WITHHELD. If the 全書 record is released while the Tân Biên record is withheld, the public text states that it reports one classical entry only. No precedence between the Qing and Ming readings is adopted. This does not authenticate either edition or clear rights.

> **OD-SUP-DQ-01.** The 全書 斗君 palace readings are period-bound readings of the annually placed star. They are not meanings of the natal `dau_quan` record. They remain research notes until the owner reactivates temporal interpretation. On reactivation they are modelled as a distinct annual identity with a period anchor, never as natal star × palace units.

> **OD-SUP-TT-01.** Classical 太歲 / 歲君 statements are statements about the annual year star. They are not evidence for the natal `thai_tue` record and are not transferred to it by analogy. An annual identity may be registered only when temporal interpretation is reactivated. Pair lines naming 太歲 with 官符 remain unresolved as to natal or annual scope and as to which Quan Phù is meant.

> **OD-SUP-NHH-01.**
> 1. *Source and school.* Whether the 《天紀》 lectures of 倪海厦 are registered as a B3 source with their own school label, attributed by name, distinct from the 全書 and from the Vietnamese default school.
> 2. *Use model.* Whether B3 uses this source only at the level of attributed ideas in independently written Vietnamese (no translation of transcript sentences, no reuse of the corpus's selection, structure or notes), with the videos as the cited source and the repositories as finding aids.
> 3. *Commercial status.* Whether B3 is and will remain non-commercial as far as this content is concerned. If not, the corpus may not be copied or adapted at all, and only use model 2 remains.
> 4. *Share-alike.* Whether B3 accepts BY-NC-SA 4.0 on any B3 material that adapts the corpus. If not, no such material is created.
> 5. *Status.* The rights status of any resulting record stays `UNRESOLVED`. The third-party CC licence is not a basis for `CLEARED`. The heirs' rights are not cleared.
> 6. *Individual scope.* Whether a single modern teacher's palace-specific statement is sufficient basis for a contextual reading of a star whose classical treatment is joint, shown with its attribution and without any claim of classical support.

## Next research leads (none repeats a wave-1 search)

1. Human collation of the 2012 NXB Thời Đại print of Tân Biên — the only route to the unreproduced Thiếu Âm and Tướng Quân contexts (needs a person with the printed book).
2. SDZJ0170 卷六 (never read) and the rest of 卷四.
3. `Renhuai123/ziwei-doushu` `lib/classics/data/` for 《全集》 text (finding aid only).
4. Thiên Lương, *Tử Vi Nghiệm Lý* (Thái Tuế ring positions) and Nguyễn Phát Lộc, *Tử Vi Tổng Hợp* / *Tử Vi Hàm Số* (Vietnamese-only minor stars): catalogued, text not located; relevance from general knowledge, unverified.
5. A held printed copy of 王亭之's Zhongzhou primer (not the CAPTCHA-gated reproduction).
6. Unopened NiShiSanJi textbooks and notes; ctext.org by a human reader.

Research packets are not in the repository. Quotes from modern third-party sources in them are kept to 15 characters or fewer; classical readings are quoted in full. They are session files and are not durably archived unless the owner keeps them.
