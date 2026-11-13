# Supporting-star campaign — wave 2 research (2026-11-13)

Integration base: `feature/phutinh` `5e57d0f7` (after #576). **Research only:** nothing in this wave registers, revises, reviews or releases a record.

Counts are unchanged since #576:
- General: 45 RELEASED, 7 WITHHELD, 27 unregistered, of 79 identities.
- Supporting contextual: 7 RELEASED, 1 WITHHELD.

Machine-readable checkpoint: [`wave2-checkpoint.json`](wave2-checkpoint.json). Wave 1: [WAVE1_RESEARCH_2026-11-13.md](WAVE1_RESEARCH_2026-11-13.md).

## Scope

There were three research tracks, run in parallel, over the 34 stars without a released general meaning:
- 27 unregistered: Tiểu Hao, Tang Môn, Tử Phù, Long Đức, Bạch Hổ, Phúc Đức, Trực Phù, Quan Phủ, Thiên Khôi, Thiên Việt, Hồng Loan, Thiên Khốc, Thiên Hư, Cô Thần, Quả Tú, Tam Thai, Bát Tọa, Ân Quang, Thiên Quý, Thiên La, Địa Võng, Địa Giải, Thiên Giải, Thai Phụ, Phong Cáo, Nguyệt Đức, Thiên Đức.
- 7 withheld: Thái Tuế, Thiếu Âm, Quan Phù, Giải Thần, Thiên Tài, Phá Toái, Đẩu Quân.

Wave-1 sources (the iztro 全書, the 天紀 corpus, the Daozang text) were re-read only for new questions; no wave-1 query was repeated.

## Sources examined

| Track | Source | Access | Result |
| --- | --- | --- | --- |
| Khôi/Việt | 《紫微斗數全書》 卷一–三, zh.wikisource (卷一 oldid 7913704, 卷二 oldid 1963110, 卷三 oldid 2268626); iztro `2f00e2ab…` | web read | Thiên Khôi: four lines name 天魁 with or without other stars (see below). Thiên Việt: no individual line. About 30 joint 魁鉞 lines |
| Khôi/Việt | Nghê Hải Hạ 《天紀》 corpus `462faa4c…` (finding aid; OD-SUP-NHH-01 use model) | GitHub read | Thiên Việt: no palace-specific natal statement; one possible contrast with 昌曲 (subtitles only, not audio-verified) |
| SDZJ0170 | 識典古籍 Ming 葆和堂 新鋟 全書: 卷四 (11 palaces), 卷五, 命圖 (about 113 chart cases; no 「卷之六」 label), 卷七 | anonymous browser render; no login, CAPTCHA or download | Read character-exact in the platform's 粗校 (rough-proofread) transcription, in its standardized-traditional display. **The scan was not legible, so no line is image-checked.** No general-rule line gives any of the 34 stars a new natal individual meaning |
| 全集 | `Renhuai123/ziwei-doushu` `d4ae2ac2…` `lib/classics/data/quanji.ts` | GitHub API read | **Not a source.** Modern simplified-Chinese paraphrase of about 2,000 characters; edition claims inconsistent. No other digitised 全集 found; ctext.org refuses automated reading |
| 全集 | 萬曆續道藏 《紫微斗數》, zh.wikisource oldid 11135824 | web read | Different star system and placement rules (wave 1). Its 太歲 ring has the same twelve-slot structure as the Vietnamese Thái Tuế ring: eight names in common, four slots named differently (太陽, 太陰, 福星, 病符). This is placement lineage only, and the Vietnamese ring comes from general knowledge, not from a source read here. No meaning transfers |
| Vietnamese | Nguyễn Phát Lộc, *Tử-vi hàm-số* (OCLC 9449353) and *Tử-vi tổng hợp* (OCLC 9449374), Saigon 1974, US reprint 1980; Thiên Lương, *Tử Vi Nghiệm Lý* (Open Library OL13885769M, 1985) | catalogue records only | Treated as in copyright; rights UNRESOLVED. No lawful open copy found; unauthorised copies were not used or linked. OL13885769M is titled *Tu vi nghiem toan thu* (truncated); its identity with *Tử Vi Nghiệm Lý* is probable, not confirmed |

## Independent adjudication (Fable sub-agent `claude-fable-5-2`, advisory)

This is not an editorial review, source authentication, rights clearance or owner decision.

| Candidate | Verdict | Reason |
| --- | --- | --- |
| Thiên Khôi, from the four 全書 lines | MORE_RESEARCH_REQUIRED for an individual record | 骨髓賦 「魁星臨命位列三臺」 has an ambiguous subject (天魁, the pair, or 斗魁). 女命骨髓賦 「左輔天魁為福壽」 and 增補太微賦 「文昌文曲天魁秀」 are combinations with no palace. 「命運魁昌常得貴」 is partly temporal. Every predicate repeats a joint 魁鉞 predicate, so an individual record would imply a difference between the stars that no line supports. Next source: the Ming witness of these 賦 (SDZJ0170 卷之一; W1 images, 骨髓賦 frames) for an interlinear note on 魁星 |
| Thiên Việt | SOURCE_BLOCKED for an individual record | No individual classical line. The Nghê Hải Hạ material gives no palace-specific natal statement, so OD-SUP-NHH-01 point 6 does not apply even after an audio check |
| Joint 魁鉞 treatment | OWNER_DECISION_REQUIRED (OD-SUP-KV-01, draft below) | B3's placement tables (`khoiMap.json`, `vietMap.json`) never put the two stars in one palace. A "both in this palace" unit could never match, so the palace lines need an owner reading |
| SDZJ0170 命圖 chart cases (進士, 孤殀, 賈誼) | Not transferable as rules | A judgement on a named chart depends on the whole chart, and the diagrams are not transcribed. 賈誼之命 is 天機 + 天鉞 by opposition, not an individual 天鉞 statement. Corroboration only |
| Daozang 三台/八座 reading and ring orders | No transfer | Different system, variant placement, aliases (台輔 and 天魁 for 文昌) |
| The other stars | SOURCE_BLOCKED (classical track) confirmed | Next sources below |

## Corrections to the session research packets (from the adjudication)

The packets are session files and are not in the repository. Their errors are recorded here so that nobody cites them uncorrected.

1. **Classification of the Thiên Khôi lines.** Only 「魁星臨命位列三臺」 names 天魁 alone in form; the other three name it with other stars. "Weak individual candidate" overstated the evidence; the correct reading is "no encodable individual line".
2. **The 痼疾 clause.** 「魁鉞重逢殺湊痼疾尤多」 (Qing) reads 「痼疾烟霞」 on the Ming platform text, a recluse idiom. The clause is source-disputed and may not be presented in only one reading.
3. **賈誼之命.** It is a 天機 + 天鉞 combination by opposition, not an individual 天鉞 statement.
4. **Tử Phù.** The star is 死符; 「紫符」 is not a star name. The relevant hit is 卷五 「死符病符，聲高性雄」 (infant natal, joint), which gives no individual meaning.
5. **Policy ground for mortality wording.** A death or illness topic is never a reason to exclude a statement (OD-INTERP-02). Daozang 天哭 lines are excluded because the name belongs to a different star system, not because of their topic. Any future text stays attributed and is never a prediction about the reader.
6. **Volume locators.** The palace lines are in 卷二 of the Qing text and 卷四 of the Ming text. A missing 卷四 on Wikisource does not mean those lines are missing.

## Ming edition variants

Four lines differ between the Qing 全書 and the SDZJ0170 platform text. Three of them change the subject stars, and nine released Chính Tinh units cite two of those lines. Handed to the Chính Tinh campaign: [MING_VARIANTS_FOR_CHINHTINH_2026-11-13.md](MING_VARIANTS_FOR_CHINHTINH_2026-11-13.md). None is image-verified, so none may be cited as a Ming reading until it is read from the page image.

## Owner decision draft (only the owner may adopt; agents must not record it as adopted)

**Update 2026-11-13:** the owner answered this draft in chat. An AI agent recorded the answer; it did not adopt the decision. Record: [`OD-SUP-KV-01.decision.md`](../../planning/adoption/OD-SUP-KV-01.decision.md) (points 1, 4 and 5 adopted; point 2 answered (c); point 3 not now).

> **OD-SUP-KV-01 (Thiên Khôi / Thiên Việt, joint classical treatment).**
> 1. *Joint general text.* Whether the general records of `thien_khoi` and `thien_viet` may each carry the same text reporting what the 全書 says of the two stars together (魁鉞). The text would state visibly that the source speaks of the pair, that no line read gives Thiên Việt a meaning of its own, and that the lines naming Thiên Khôi without Thiên Việt (骨髓賦, 女命骨髓賦, 增補太微賦) are combination or ambiguous lines repeating the joint predicates. Favourable and unfavourable joint clauses are both included.
> 2. *Reading of the palace lines.* B3's placement never puts the two stars in one palace. A palace line whose subject is 魁鉞 (子女, 財帛, 福德; 妻妾 for 夫婦美麗 only) could be read in one of three ways:
>    - (a) distributively: it applies when either star occupies that function palace, encoded as one unit per star with identical attributed text and a statement that the source names the pair;
>    - (b) collectively: it applies only when one star occupies the palace and the other aspects it;
>    - (c) not encoded, because the text does not say which.
> 3. *Pair identity.* Whether B3 should add a pair identity for 魁鉞 instead of point 2, so that formations such as 魁鉞夾命 and 坐貴向貴 and the palace lines attach to the pair rather than to either star.
> 4. *Variants.* Where the Ming and Qing witnesses differ (妻妾 得妻財; 疾厄 魁鉞 / 羊鈴; 父母 魁鈴 / 魁鉞; 痼疾烟霞 / 痼疾尤多), nothing is encoded until the Ming reading is read from the page image. After that, both readings are shown without precedence unless the owner decides otherwise.
> 5. *Limits.* This does not authenticate any edition or clear rights. It registers, reviews and releases nothing. It does not make any Nghê Hải Hạ statement classical support.

The wave-1 drafts OD-SUP-DQ-01 and OD-SUP-TT-01 (not adopted) already address the 斗君 and 太歲 temporal material found in this wave. No additional draft is needed.

## Next leads (none repeats a searched source)

| Group | Most promising next source |
| --- | --- |
| Thiên Khôi (individual) | Ming witness of the 骨髓賦 / 太微賦 lines with any interlinear note: SDZJ0170 卷之一, W1 images (子060-0001 冊1) |
| Thái Tuế ring (Tang Môn, Tử Phù, Long Đức, Bạch Hổ, Phúc Đức, Trực Phù, Thiếu Âm, Quan Phù, Tiểu Hao, Thái Tuế) | Thiên Lương, *Tử Vi Nghiệm Lý*, read by a person with a library copy (rights unresolved; ideas only) |
| Vietnamese-only minor stars (Thiên Tài, Phá Toái, Địa Giải, Thiên Giải, Giải Thần, Phong Cáo, Thai Phụ, Thiên Đức, Nguyệt Đức, Quan Phủ, Đẩu Quân) | Nguyễn Phát Lộc, *Tử Vi Tổng Hợp* (OCLC 9449374), read by a person with a library copy |
| Classical pairs (Tam Thai/Bát Tọa, Ân Quang/Thiên Quý, Cô Thần/Quả Tú, Thiên Khốc/Thiên Hư, Thiên La/Địa Võng) | A printed 《紫微斗數全集》 (late-Qing woodblock reprint) read by a person; otherwise they stay blocked |
| Thiếu Âm and Tướng Quân Tân Biên contexts | Unchanged: human collation of the 2012 Tân Biên print |
| Ming variants V1–V4 | Image read of the SDZJ0170 scan or the W1 frames for 卷四 / 卷五 |

Most remaining leads need a person with a printed book. Hồng Loan stays blocked on the audio check required by OD-SUP-NHH-01.

The research packets are session files and are not durably archived.

Campaign status: **CAMPAIGN_INCOMPLETE**.
