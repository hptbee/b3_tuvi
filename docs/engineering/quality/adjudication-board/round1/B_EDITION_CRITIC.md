# Adjudication board, round 1: Member B (independent source and edition critic)

**Status.** AI board member B, model id `claude-opus-5-5`, branch `claude/board-b` from `main` `fc7278b`, 2026-10-21. These are provisional **internal B3 editorial** positions that the owner delegated to an AI board. They are not human or expert approval, a Source Review score, a c7 panel outcome, a c9 case set, a rights conclusion or a publication. No claim, predicate, wording, binding, profile, runtime file or test is changed. Every claim stays `releasePermission: withheld`.

**Independence.** I did not read `round1/A*`, `round1/C*` or any Lead view. Prior AI documents (the two adjudication files, the decision packets and register, CLAIM_SEMANTICS_CONTRACT, BRIGHTNESS_ADJUDICATION) were read as hypotheses and are challenged below where the edition evidence differs.

**Text policy.** No T1, V1 or H1 text is quoted. Han runs are at most 4 characters, except the title 紫微斗數全書; longer source strings are split with `+` or described. Cohort counts are copied from `docs/engineering/semantic-engine/diagnostics-report.json` (sha256 `caacefee…51e0`, every listed reading `MATCH` or `BOUNDED_UNRESOLVED`) or from the adjudication JSON; none was invented.

Machine-readable twin: [B_EDITION_CRITIC.json](B_EDITION_CRITIC.json).

## 0. Lens and witness map

| Siglum | What it is | Relation to the claims | Repository evidence (sha256, 16 hex) |
| --- | --- | --- | --- |
| **W2** | iztro pinned HTML transcription of 卷二, git `2f00e2ab0c80`, artifact `438d8a20…`; `bookVerified: false`; `sources.json:232-248` | **Bound edition** of #2, #7, #9, #12, #13, #14 | `derived-juan2.txt` `b824c61e1bdec55e`; span/context files below |
| **WS2** | Wikisource 卷二, rev 1963110 | Same Qing family as W2; **not** proven equal to W2 (`sources.json:247`). W2 lacks about 4.2k revision characters and carries iztro headings | `REVISION_EVIDENCE.json` `82475f7d7e0a2cf6`; excerpt `ws2-1963110.txt` `e280c5e4089e8335` |
| **W1** | Ming print, National Archives of Japan 子060-0001 (葆和堂). Palace-by-star text is in its 卷之四 | Older witness of the **same work**, a different edition. No claim binds to it. Readings are AI visual reads (several passes), not human-verified | `TRACK_D_PRINT_COLLATION.md` `f6e53cd28f8a23e4`; `blind-reading-archive-route.json` `f3dbc6bc0965972b`; `w1_tongyuan_D.txt` `61735e562a25dc6c`; `w1_juan3_K.txt` `91ac7fe5ba50de13` |
| **T1** | Tân Biên retypeset, cover 1956 (`tan-bien-retypeset-277-cover-1956`); owner-accepted as working text; original edition not authenticated | Bound edition of #1 only | `passages/tu-phu-dong-cung/span.txt` `107476e3995c1079` |
| **RT** | Runtime `starStatus.json` brightness | Equals T1 on 168/168 cells (BRIGHTNESS_ADJUDICATION §0); not a 全書 table | `rt-engine-convention.v1.json` `af7756bcc1cf3a6f` |
| **WQC** | Qing 12-palace chart inside WS2 (rev lines 517-565) | Unregistered; same family as W2 but a different table | `wqc-qing-ws2.v1.json` `289fe9cde07bbc7a` |

### 0.1 Cross-cutting edition findings (used by several questions)

- **E1. W2 punctuation is a modern editorial layer and is demonstrably unreliable.** W1 has no punctuation (`QUAN_743_ANALYSIS.md` §2). Inside W2 the comma is misplaced after the particle 加 at least twice: `huynh-de-tu-vi-context.txt:15` (`942fc38d…`) and `phu-the-thien-tuong-context.txt:8` (`d889dcd1…`). Commas are also missing between clauses (`huynh-de-tu-vi-context.txt:7, :12`; `phu-the-thien-tuong-context.txt:6`). W2 also carries a modern vernacular interpolation at the end of `huynh-de-tu-vi-context.txt:7`. **Consequence:** any argument that rests on where a W2 comma falls is an argument about the transcriber, not the text. Clause **order** is textual (W1 agrees on order wherever checked); clause **boundaries** are reader decisions.
- **E2. Every Juan2 palace claim rests on one Qing-family transcription.** W1 卷之四 was collated by AI only for the claim spans (`TRACK_D_PRINT_COLLATION.md:33-48`): agreement for #2, #9 (Đồng clause only), #12 and the #7 branch spans, mostly from 1575-px overviews (OV, "needs re-reading"); **variants** for #13 and #14 at full resolution. No human has read any of these leaves.
- **E3. The 全書 names the hour-placed star 天空, not 地空.** W1 卷三 placement rule (`w1_juan3_K.txt:60-63`) and WS2 (`ws2-1963110.txt:31-33`, rev lines 86-90) both name the hour pair 天空 + 地劫 under a heading marked "by birth hour", placing 劫 forward and 空 backward from 亥. That is exactly the runtime Địa Không / Địa Kiếp rule (`backend/src/engine/tuviRules.mjs:163-164`, `42f1e0d1…`). The runtime Thiên Không is year-placed (Thái Tuế + 1, `tuviRules.mjs:226`). W2 itself is inconsistent: its element list names 天空 + 地劫 (`derived-juan2.txt:92`) while its star section is headed 地空 and its own limit verse says 天空 (`:505-511`). REVISION_EVIDENCE records four places where W2 reads 地空 and WS2 reads 天空. So in this edition family the literal 天空 is, at least in places, **the modern Địa Không**. The projection contract already keeps `tiankong_hour` and `tiankong_year` apart (`KNOWLEDGE_PROJECTION_CONTRACT.md:291`, `5a50315b…`).
- **E4. The 夫妻 section is addressed to a male native in the older witnesses.** W1 heads the section 妻妾 (image manifest entries for 卷之四; `TRACK_D_PRINT_COLLATION.md:7`). The WS2 alignment context shows the numeral 三 followed by 妻妾 where W2 prints the iztro heading (`REVISION_EVIDENCE.json:331`; the single-character pair is classed as an alignment artefact, but the context string itself shows the WS2 heading, and REVISION_EVIDENCE states W2 "carries iztro headings"). W1's male palace order also uses 妻妾 (`INTERPRETATION_METHOD_COMPARISON.md:203`). The title used in the claims' wording (Phu Thê) is the iztro relabelling.
- **E5. Section regularity.** In the W2 兄弟 section every entry from `huynh-de-tu-vi-context.txt:3` to `:18` closes with an adverse 加/見 clause (with the six-star run or part of it) whose outcome governs the whole entry (counts reduced, 孤單, 不和). The 夫妻 section shows the same habit (`phu-the-thien-tuong-context.txt:2-21`). This is the strongest edition-independent argument that the closing six-star clause is entry-wide, not tied to the immediately preceding clause.
- **E6. 加 versus 三方 in Ming commentary.** In the W1 卷五 commentary, when a wider zone is meant it is named: 三方 appears explicitly in glosses at `w1_tongyuan_D.txt:19, :24, :30`; adverse glosses use 加 with no zone word (`w1_tongyuan_D.txt:18, :53, :84, :98`). Lexical support for "加 = co-present" exists but is not a stated convention.

## Q1. X-01 / R-CO: co-host and tail precedence, per claim

**Question.** Does an opposite-valence co-host clause, or an adverse closing clause, override the opening of the same entry?

**Edition position on R-CO as a rule.** R-CO's second limb ("an adverse **tail** overrides…") is positional. Under E1, "tail" cannot be read off W2 commas; it can be read off clause order and section habit (E5). I therefore do not adopt R-CO as one blanket rule. I apply "specific over general" per entry where the specific clause is lexically marked (a co-host 同, or a closing 加/見 six-star clause with section-regular entry scope).

| Claim | Edition/locator verified | Reading adopted | Verdict | Confidence | Cohort (1152) |
| --- | --- | --- | --- | --- | --- |
| #2 | `tai-tuvi-span.txt:1-2` `e1775da2…`; `I02-full-section.txt:2-3, :11, :16, :20` `d01cdb3c…`; W1 frame 10 OV "same" | 不旺 keeps applying with every co-host (current scope). **The R-CO-by-function rationale of the prior adjudication is rejected**; the outcome is kept on different grounds | KEEP_CURRENT | low | 22 (four) / 28 with Q3 |
| #9 | `no-boc-thien-luong-span.txt:1` `525f6d99…`; context `:3, :13` `5c5f7a54…`; W1 frame 18 OV covers only the Đồng clause | Thiên Cơ co-host clause (不一心) excludes the opening on Cơ charts; same-direction Đồng clause does not | PROVISIONAL_B3_EDITORIAL (9B) | medium | 92 → 74 |
| #12 | `huynh-de-tu-vi-span.txt:1` `fe1d0cd0…`; context `:2-18`; W1 frame 2 OV "same" | Closing six-star harm clause is an entry-wide exclusion | PROVISIONAL_B3_EDITORIAL (12B) | medium | 88 → 45 (host) |
| #13 | `phu-the-thien-luong-span.txt:1` `c241087f…`; context `:14` `edc5f04d…`; W1 `blind-reading-archive-route.json:53` | Closing discord clause is an entry-wide exclusion | PROVISIONAL_B3_EDITORIAL (13B) | medium | 96 → 56 (host) |
| #14 | `phu-the-thien-tuong-span.txt:1` `37ecb598…`; context `:2-21` `d889dcd1…`; W1 `blind-reading-archive-route.json:47-48` | Closing harm clause is an entry-wide exclusion; Vũ Khúc clause (少和) excludes the opening on co-host charts; Liêm clause left to Q8 | PROVISIONAL_B3_EDITORIAL (14V + 14B-host) | medium (tail), low-medium (Vũ) | 114 → 56 if Q8 = T or unevaluated; 41 if Q8 = L; diagnostics shows 41 APPLIES + 15 UNRESOLVED under the unapproved W2 profile |

**#2, argument.** Order is textual (W2 and W1 OV agree): opening, then the adverse clause, then four co-host branches (Phá mixed; Tướng, Phủ, and Sát-with-auspicious favourable). The same layout recurs in the Thiên Phủ entry (`I02-full-section.txt:11`: opening, adverse clause, then co-host branches), so a mid-entry adverse clause directly after the opening is a section pattern that most naturally qualifies the opening. That favours the prior I2-D more than the prior adjudication allowed, and it shows R-CO's "tail" limb does not apply by position. I still keep every co-host in scope, because (a) no co-host clause in the Tử Vi entry is of opposite valence to 不旺 in a way that contradicts it (the Sát branch is conditional on auspicious stars), and (b) the reciprocal entries of the branched co-hosts carry their own adverse clauses for the same stars (Phủ `:11`, Tướng `:16`, Phá terminal clause `:20`), so on a co-host chart with adverse stars both entries point the same way. **Against:** specific-over-general would remove 11 hits; the Thất Sát entry is absent from W2's Tài Bạch section, so the Tử+Sát case has no reciprocal check. **Reversal:** an owner rule that a co-host branch displaces every general clause of the entry, or a W1 full-resolution read placing 不旺 differently, gives I2-D (22 → 11).

**#9, argument.** The 同 marker makes the co-host clause unambiguous in W2; segmentation does not depend on a comma. The reciprocal Thiên Cơ entry of the same section (`no-boc-thien-luong-context.txt:3`) gives late recruitment, not the opening's image, for the same pair, so neither entry supports the opening on Cơ+Lương charts. **Against:** both AI family reviews treated the clause as a qualification; W1 has not been re-read for the Cơ clause itself (E2). **Reversal:** owner rules "textual attribution only" (9A, 92), or a W1 read shows the Cơ clause absent or with different polarity.

**#12, #13, #14 tails, argument.** E5: the closing six-star clause is section-regular and entry-wide. Direction is edition-robust: W1 keeps the adverse sense in all three (#12 OV same; #13 W1 has 終 where W2 has the corrupt 朵, `TRACK_D_PRINT_COLLATION.md:39`; #14 W1 has 也尅 where W2 has 刑克, `:38`). In #14, W1's 也 ("still/also") placed right after the 入廟 + 免刑 clause reads naturally as concessive: even where harm is avoided, adding the adverse stars brings harm. That is direct (cross-edition) support for the tail outranking the favourable Liêm clause, and it is consistent with W2. Segmentation inside #12's tail (harm, then lack of harmony "if they exist") does not change direction.

**#14 Vũ Khúc, argument and caveat.** The Vũ clause has **no 同** in W2 and also in W1 (`blind-reading-archive-route.json:47`), while the Tử Vi and Liêm clauses have it. A two-witness absence means the "co-host" operand is an inference from the entry pattern, not printed text. Structurally, Vũ Khúc shares Thiên Tướng's palace only at 寅申 and sits in its tam phương tứ chính in 8 of 12 Tử Vi positions, so a "Vũ met anywhere" reading would be much wider. Host co-presence is the minimal reading, so 14V is kept, at lower confidence.

**Safety.** Exclusion (B options) surfaces nothing negative; it only withholds a favourable image. Every note option (9C, 12C, 13C, 14C) would surface servant-disloyalty, sibling-harm, spouse-discord or spouse-harm language and is rejected under the no-harm-to-relative-prediction policy (see Q6).

## Q2. X-02 / R-ZONE: zone of the adverse condition, per claim

| Claim | Reading adopted | Verdict | Confidence | Cohort |
| --- | --- | --- | --- | --- |
| #2 | host (claim is `direct_host_only`) | KEEP_CURRENT | medium | 22 / 28 |
| #7 | host, if an exclusion is adopted at all (Q4) | PROVISIONAL_B3_EDITORIAL (conditional) | low-medium | 14 (host) vs 1 (tam phương, bound only) |
| #12 | host, six named stars; **+Thiên Không rejected** | PROVISIONAL_B3_EDITORIAL | medium-low | 45 (host); 38 with Thiên Không rejected; 15 tam phương as alternative only |
| #13 | host, six; +Thiên Không rejected | PROVISIONAL_B3_EDITORIAL | medium-low | 56; 50 rejected; 11 alternative |
| #14 | host, six; +Thiên Không rejected | PROVISIONAL_B3_EDITORIAL | medium-low | 62 (tail alone); 60 rejected; 21 alternative |
| #1 | see Q7 (T1 says only "no Sát"; the Ming archetype adds a convergence verb) | ABSTAIN_INSUFFICIENT_EVIDENCE | — | 2 under every zone; outside scan 85 (host) / 35 (tam phương) |

**Evidence.** All five 全書 tails use 加 in W2, and W1 keeps 加 where re-read (#13, #14 at full resolution; `blind-reading-archive-route.json:47, :53`). E6 gives lexical support for host as default: the Ming commentary names 三方 when it means the meeting palaces. This is lexical habit, not a cited convention, so confidence stays medium-low. **The "+Thiên Không" variants are rejected on edition grounds (E3):** the 空 of 空劫 in this family is the hour-placed star, and the year-placed Thiên Không is not named by any of these tails. **Reversal:** an authored gloss or a second edition that assigns 加 + six-star clauses to the meeting palaces; or an owner convention for "gia sát" zones.

## Q3. Claim #2: 空劫 identity and co-host applicability

**Locators.** `tai-tuvi-span.txt:1` (`e1775da2…`); `I02-full-section.txt:2, :8, :10` (`d01cdb3c…`); E3 sources (`w1_juan3_K.txt:60-63` `91ac7fe5…`; `ws2-1963110.txt:31-33` `e280c5e4…`; `derived-juan2.txt:92, :505-511` `b824c61e…`; `tuviRules.mjs:163-164, :226` `42f1e0d1…`; `REVISION_EVIDENCE.json` `82475f7d…`).

**Readings.** (B) 空劫 = Địa Không + Địa Kiếp; (C) 空 = year-placed Thiên Không; (C2) either.

**Direct evidence.** (1) Within the Tài Bạch section the six-star run is regular, and `I02:8` writes 四殺 followed by 空劫, which shows the section treats 羊陀火鈴 as "the four" and 空劫 as a separate pair. (2) In both the Ming and the Qing placement rule, the star paired with 地劫 by birth hour is named 天空, and its placement equals the runtime Địa Không (E3). **Inference:** the 空 of 空劫 is that hour-placed star. The 天空 on `I02:10` (with 耗 and 劫) is therefore not evidence for the year-placed Thiên Không reading either; in this family the literal 天空 can be the hour star.

**Against (B).** No witness glosses 空劫 inside the palace text; W2 and WS2 disagree on 地空/天空 in four places, so any single spelled-out instance needs a reader. The projection contract forbids silent merges; adopting (B) needs a recorded identity decision citing E3, not an alias edit.

**Verdicts.**
- Membership: **PROVISIONAL_B3_EDITORIAL, reading I2-B** (six; 空 = the 全書 hour-placed 天空 = runtime Địa Không). Confidence medium-high. Cohort 22 → 28 (+6, all co-host charts: 1984-03-15 h0 g±1, 1987-09-15 h18 g±1, 1987-10-15 h18 g±1).
- Readings I2-C / I2-C2 (Thiên Không): **REJECT_PROPOSAL**. Confidence medium-high. They rest on mapping the literal 天空 to the modern year-placed star, which the edition's own placement rule contradicts.
- Co-host applicability: **KEEP_CURRENT** (every co-host), as Q1. Confidence low.

**Wording impact.** The current wording names four stars and carries `khong_kiep_aliases_not_implemented`; under I2-B it would have to name six. **Reversal:** a human reader of the WS2 and W1 placement rules finds the 天空 there is not the hour star, or a 全書 witness glosses 空劫 as including the year star.

## Q4. Claim #7: scope of the adverse closing clause

**Locators.** `quan-co-cu-mao-source-span.txt:1-2` (`ae7aec7a…`); `quan-co-cu-mao-context.txt:3, :11, :12-15` (`bc5cb373…`); W1 `TRACK_D_PRINT_COLLATION.md:45`, `claim-impact-check.json:74`; W1 Cơ/Quan `QUAN_743_ANALYSIS.md:72` (`c996dd5d…`), `dispositions.json:2152` (`28b3bf2a…`); brightness `w2-iztro-juan2.v1.json` (`3ee7bbdf…`).

**Readings.** (A) the 加 + six-star 更不美 clause builds on the preceding 陷宮 clause, or is separate; (B) entry-wide exclusion that also removes the Mão 吉美 note.

**For A (textual).** 更 ("even more") presupposes a not-good antecedent; the nearest is the 陷宮 clause (遭悔吝). It would be odd to read "even less good" against the 吉美 of the Mão branch. **For B (textual).** E5 holds in the Quan Lộc section too: the Tham Lang entry (`context:11`) closes a 陷宮 clause and then a 加 clause whose outcome 平常 would be an improvement if tied to the 陷宮 clause, so that closing clause must be entry-wide; the Tướng entry (`:14-15`) has the same shape. **Edition findings that change the prior file:**
- The prior "minor counter-evidence" (the Cơ entry at `context:3` saying meeting the four is suitable) is **edition-split**: W2 prints a glyph 巨 plus a comma where the Ming print reads 不見 (three AI reads agree; `dispositions.json:2152`), which inverts the polarity. V1 follows W2's polarity but is a dependent translation. Under the bound edition the counter-evidence stands; under W1 it reverses. Either way it does not decide #7.
- The dead-letter fact is **W2-specific**: W2 prints no 陷 grade for 巨門 (the profile row runs 旺地, 不得地, 入廟, 和平, 旺宮), while WQC prints 落陷 at 辰戌. Under reading A the clause is unreachable only on W2.
- W1 reads 退官卸職 where W2 has 退宮卸職 (single AI read). It sharpens the outcome (loss of office), not the scope.

**Verdict.** **ABSTAIN_INSUFFICIENT_EVIDENCE** between I7-A and I7-B6. The decisive question is the antecedent of 更 in an unpunctuated string; neither witness resolves it, and the section habit and the particle point in opposite directions. Confidence that the question is open: medium-high. If the board adopts an exclusion on fail-closed safety grounds instead of a textual reading, I7-B6 (host) is the only edition-neutral form (B4 = B6 in the cohort). I7-Bz (tam phương, 18 → 1) and I7-G (imports a Mệnh-section stem note, labelled in the file as not a Quan qualifier, and not expressible) are **REJECT_PROPOSAL**. **Cohort:** I7-A 18; I7-B6 14 (lost 1984-11-15 h0 g±1, 1989-11-15 h0 g±1). Sibling #4 unchanged. **Reversal:** a full-resolution human read of W1 frame 20 with any punctuation or 圈點, or an authored gloss on this entry.

## Q5. Claim #9: Thiên Cơ co-host precedence

See Q1. **Verdict PROVISIONAL_B3_EDITORIAL, reading 9B** (`and(star_present(no_boc, Thiên Lương), star_absent(no_boc, Thiên Cơ))`), 92 → 74 (removed 9 male / 9 female). Confidence medium. The segmentation is lexically fixed by 同 and does not depend on W2 commas. **9C is REJECT_PROPOSAL** (it adds a negative relationship sentence). **9D is REJECT_PROPOSAL** (it removes the same-direction Đồng clause, 4 more charts, with no textual conflict to resolve). **Edition caveat:** the Cơ clause has not been re-read in W1. **Reversal:** owner chooses textual attribution only (9A), or W1 lacks the clause.

## Q6. Claims #12-#14: tails, wording, gender applicability

**Tails.** As Q1/Q2: **PROVISIONAL_B3_EDITORIAL, exclusion at host scope** (#12 45/88, #13 56/96, #14 62/114 for the tail alone). The note options (12C, 13C, 14C on 43/40/52 host charts) are **REJECT_PROPOSAL**: they would surface sibling-harm, spouse-discord or spouse-harm language as a chart reading, against the no-harm-to-relative-prediction policy. Confidence medium.

**Wording, #13.**
- W2's 朵 is corrupt; W1 reads 終 (`blind-reading-archive-route.json:53`). The current wording does not quote the tail and carries `original_adverse_transcription_not_silently_emended`. **KEEP_CURRENT** (no emendation of the bound text; record 終 as the W1 alternative). Confidence high.
- W1 also lacks 和 in the Đồng clause (a repetition mark instead). The wording does not quote that clause. No change.
- The 大 of the quoted opening is rendered as "older". The section's own age idiom is 年長/長 and 年少/少 (`phu-the-thien-tuong-context.txt:3, :7, :11, :12, :16`), never 大; the 妻妾 heading of W1/WS2 (E4) makes a "principal wife" sense possible, and "greatly beautiful" is a third parse. The reciprocal Thiên Cơ entry (`:3`) gives 天梁同 + 宜年長 for one co-host pair, which supports the age sense for that pair only. **ABSTAIN_INSUFFICIENT_EVIDENCE** on the meaning of 大; the wording should not present "older" as the only reading until a reader rules. Confidence that it is open: medium.
- The 5-character Han run is 妻宜大 + 美容, identical in W1 and W2, so shortening it raises no textual problem. That is an owner Han-run policy item (X-06); no verdict from this lens.

**Wording, #14.** The kin-marriage phrase 親上成親 is identical in W1 (`blind-reading-archive-route.json:47`), so it is not a transmission artefact. Whether to keep it is a safety/owner call (X-07). **ABSTAIN** from this lens.

**Gender applicability (#13, #14).**
- **The male-only gate (D-10/D-14 AI recommendation; 13G-male 48, 13G-male + B-host 30, 14G-male 57, 14P-T + male 29) is REJECT_PROPOSAL.** Chart sex is not an operand under the stated policy and CLAIM_SEMANTICS_CONTRACT G-2 (`:83`, `e8fd06f7…`); the diagnostics mark every sex-gated reading `NOT_REPRESENTABLE`. Confidence high.
- **Gender-neutral reframing is REJECT_PROPOSAL.** E4 shows the source section is addressed to a male native (W1 heading 妻妾; WS2 heading context 三 + 妻妾; W1 male palace order uses 妻妾). A spouse-neutral sentence would no longer attribute this text. Confidence medium-high.
- **PROVISIONAL_B3_EDITORIAL: keep the gendered sentence as a historical attribution (G-1, G-3 option A) with an explicit perspective disclosure** that the source section speaks to a husband about a wife, and that the iztro heading used in the wording is a later relabelling. If the owner judges that disclosure insufficient for female-owner charts, the only edition-faithful remainder is to withhold the claim for everyone, not to reframe it. Confidence medium. Cohort unchanged (96 / 114 before any tail exclusion).
- **#12.** The elder-brother image concerns the sibling's sex, not the chart owner's. **KEEP_CURRENT**.

## Q7. Claim #1: the no-Sát condition and certainty wording

**Locators.** T1 `passages/tu-phu-dong-cung/span.txt:1-2` (`107476e3…`, verse line 1, commentary line 2; described, not quoted). Ming archetype of the same verse: `w1_tongyuan_D.txt:25` (`61735e56…`; 卷五, 冊2 frame 45L line 3): verse 紫府同宮 + 無殺湊 + Giáp people enjoy blessing all life, with an interlinear small-character gloss that places the pair at 寅申 in Mệnh and says 六甲 people are rich and noble. Same chapter: gloss naming the four as 羊陀火鈴 (`:23`), gloss defining 殺 in a 殺湊 context as 羊鈴 + 空劫 (`w1_tongyuan_E.txt:162`, `1606e4e2…`), a 殺湊 context with 四正 (`w1_shisi_A.txt:118`, `3e08bbca…`), and 天府 + 無殺湊 glossed with 加 + 四殺 (`w1_tongyuan_D.txt:53`).

**D-01 (does the verse govern the commentary sentence?).** **PROVISIONAL_B3_EDITORIAL: yes, the verse condition governs.** Confidence medium. The T1 commentary's Giáp sentence paraphrases the verse's own consequent, so its antecedent is the verse's antecedent, which carries no-Sát. The Ming layout shows the same shape: the interlinear gloss restates placement and the Giáp outcome **without** repeating 無殺. Omitting the condition in the gloss is the genre norm, not a lifting of the condition. This conclusion holds within T1 alone; the Ming parallel corroborates it from another edition, and nothing in the verdict depends on W1. **Reversal:** a T1 passage or a T1 print reading where the commentary states the configuration is good regardless of Sát.

**D-02 (membership and zone).** **ABSTAIN_INSUFFICIENT_EVIDENCE.** T1 renders only "no Sát"; the archetype's 湊 is a convergence verb, used in the same Ming corpus with 四正, which points wider than the host; the Ming glosses of the same chapter split on membership (the four, versus a set that includes 空劫). The bound edition (T1) gives no zone or member list, and T1's own definition of Sát is not in the repository. **Cohort:** 2 → 2 under every B/C option; outside scan 120 → 105 (B4), 85 (B6), 75 (C4), 35 (C6). **Reversal:** a T1 passage defining the Sát group, or an owner convention for "vô Sát" zones.

**D-03 (do flanks count?).** **PROVISIONAL_B3_EDITORIAL: no.** Confidence medium-low. The tradition names flanking with 夾 as separate configurations (e.g. the 夾 entries in `w1_dingju_C.txt:29, :35`); 湊 (converge) does not naturally include 夾. Including flanks would turn the claim Thân-only for Giáp (D4/D6: 2 → 0). The #1 × flanking-formation relation stays an owner item.

**X-09 (certainty wording).** **PROVISIONAL_B3_EDITORIAL: the certainty markers must not appear in a B3 product sentence; return the wording to owner review.** Confidence medium-high. Edition basis: "lifelong" is in the verse (T1 and W1 agree), but the certainty adverb and the "of course" marker of the approved sentence belong to the T1 commentary layer; the Ming gloss for the same verse has neither. The certainty is therefore a modern commentator's amplification, not the classical statement. T1 rights state blocks display anyway. No cohort effect.

## Q8. Claim #14: referent of 入廟 in the Liêm Trinh clause

**Locators.** Span `phu-the-thien-tuong-span.txt:1` (`37ecb598…`); W2 position lines `derived-juan2.txt:220` (Liêm: 子午 + 和平, with 天相 co-seated) and `:314` (Tướng: 子午 + 入廟, with 廉貞 co-seated); construction parallels `:588, :647, :771` and BRIGHTNESS_ADJUDICATION §5 (`92516d4d…`, lines 153-170); `BRIGHTNESS_SOURCE_MATRIX.md:340-352, :573-600` (`f9af3e7b…`); W1 `blind-reading-archive-route.json:47-48`.

**Readings.** L: 入廟 qualifies Liêm Trinh. T: it qualifies Thiên Tướng or the shared seat.

**For T.** The clause's words echo W2's own Thiên Tướng position line, which prints 入廟 at 子午 together with "Liêm co-seated"; the 紫微 entry of the same section has co-host + palace-level condition + 免刑 (`phu-the-thien-tuong-context.txt:2`). **For L.** The grammatical order (Liêm + 同, then the grade word) allows it; the Điền Trạch Đồng–Âm parallel (`derived-juan2.txt:771`) can only fire under the co-star reading, so W2 does not use the construction uniformly.

**Edition findings not in the prior files.**
1. **The T outcome is Qing-family-specific.** Thiên Tướng at 午 is 廟 in W2, WQC and WS3, but **得地 in the Ming chart W1C** (W1V is silent at 午). 12 of the 18 Liêm co-host hits are at 午. So "T holds on 18/18" is true for the bound edition and its family, but on the Ming chart T would hold only on the 6 子 hits. Under RT it holds on 0/18. Reading L fails 18/18 in every 全書 witness and in T1/RT (Liêm is 平和/和平, silent, or V at 子午); only V1, a dependent Vietnamese translation outside every claim's edition, prints miếu there. So L's result is robust across the 全書 editions and T's is not.
2. **The W2 cells used are literal.** Tướng at 子午 is printed 入廟 and Liêm 和平; no grade fold is needed to evaluate either reading on W2.
3. **W1 transmission.** In W1 the clause falls after a page turn, and the blind reader could not confirm from layout alone that the next column continues the Thiên Tướng entry (`blind-reading-archive-route.json:48`). The tail that follows reads 也尅 (concessive; Q1), so on the 3 Liêm hits that also meet the tail, harm wins under both readings. The L/T question matters only for the 15 Liêm hits without tail stars.

**Verdict.** **ABSTAIN_INSUFFICIENT_EVIDENCE.** I agree the text leans slightly to T, but the parallels split one each way outside #14, the decisive cells differ between Ming and Qing, and only a reader (Q-BR-05) or an authored gloss can settle a referent in an unpunctuated string. **Cohort:** with 14V + 14B-host, 56 if T (or if the clause stays retained-unevaluated as today), 41 if L; diagnostics with the unapproved W2 profile: 41 APPLIES + 15 UNRESOLVED. **Reversal:** a qualified reader's ruling, a commentary that segments the clause, or a witness with punctuation or 圈點.

## Q9. Brightness profile selection and unresolved cells

**Locators.** `backend/src/data/brightness-profiles/w2-iztro-juan2.v1.json` (`3ee7bbdf…`), `wqc-qing-ws2.v1.json` (`289fe9cd…`), `rt-engine-convention.v1.json` (`af7756bc…`); BRIGHTNESS_ADJUDICATION §2-§8; `BRIGHTNESS_SOURCE_MATRIX.md`.

| Item | Verdict | Reading | Confidence |
| --- | --- | --- | --- |
| Profile for clause-internal qualifiers of W2-bound claims (#4, #7, #14) | PROVISIONAL_B3_EDITORIAL | Read only the W2 profile (C-STRICT). A qualifier printed in a W2 sentence refers to W2's own position lines | medium |
| RT for any 全書 claim qualifier | REJECT_PROPOSAL | RT equals T1 cell for cell; using it on a 全書 clause is a profile mismatch, and it gives different answers (Tướng V at 子午, so T fails 18/18) | high |
| Q-BR-03: WQC | 03-B at most (own edition, after INF-WQC-01 approval); **03-C and 03-D REJECT_PROPOSAL** | Substituting WQC into W2 gaps crosses editions; WQC differs from W2 on 10 real grades and would, for example, create a 巨門 陷 referent at 辰戌 that W2 does not print | medium-high |
| Q-BR-04: the 9 W2 gaps (紫微 子/卯/酉, 天府 子/午, 天梁 巳/亥, 破軍 巳/亥) | PROVISIONAL_B3_EDITORIAL | Keep `null` (evaluates INDETERMINATE). Do not fill from co-host position lines (their grade is the head star's: 11 equal vs 57 different over 68 pairs, BRIGHTNESS_ADJUDICATION §3) or from WQC. None of the 9 touches a current claim cell | high |
| Q-BR-04: folds | PROVISIONAL_B3_EDITORIAL (prefer 04-B, raw labels) | Every current claim cell is printed literally (入廟 for 巨門 卯酉 and 天相 子午; 和平 for 廉貞 子午), so no fold is needed today; adopt the fold list (04-A) only when a clause actually needs it, with the fold recorded | low-medium |
| Q-BR-02: register RT as the Tân Biên profile | ABSTAIN_INSUFFICIENT_EVIDENCE | Labelling RT as T1-derived is edition-correct (the `tuviRules.mjs:28` comment's 全書 attribution is wrong), but no current claim reads it and the choice between 02-A and 02-B is an owner/rights matter | — |

**Cohort impact.** 0 served evaluations change until a separate PR wires a qualifier into a predicate (BRIGHTNESS_ADJUDICATION §6). In diagnostics, the only profile-gated readings are 14L/14T/14P-T/14P-L, all `BOUNDED_UNRESOLVED` because the W2 profile is unapproved.

**Reversal.** A recorded owner/reader approval of the W2 table (or of a Ming table) for a specific clause; a registered Wikisource edition with INF-WQC-01 approved.

## Summary of verdicts

| Q | Item | Verdict |
| --- | --- | --- |
| Q1 | #2 co-host scope | KEEP_CURRENT (R-CO-by-function rationale rejected) |
| Q1 | #9 | PROVISIONAL 9B (74) |
| Q1 | #12 / #13 / #14 tails | PROVISIONAL exclusion (B) |
| Q1 | #14 Vũ Khúc | PROVISIONAL 14V (no 同 in either witness; low-medium) |
| Q2 | zone #2, #7, #12, #13, #14 | host; +Thiên Không REJECT; #1 ABSTAIN |
| Q3 | #2 空劫 | PROVISIONAL I2-B (28); I2-C/C2 REJECT; co-host KEEP_CURRENT |
| Q4 | #7 tail | ABSTAIN (I7-A vs I7-B6); I7-Bz, I7-G REJECT |
| Q5 | #9 | PROVISIONAL 9B; 9C, 9D REJECT |
| Q6 | #12-#14 | tails: exclusion, notes REJECT; male gate REJECT; neutral reframing REJECT; keep with perspective disclosure PROVISIONAL; 大 meaning ABSTAIN; 朵 KEEP_CURRENT |
| Q7 | #1 | D-01 verse governs PROVISIONAL; D-02 ABSTAIN; D-03 no flanks PROVISIONAL; certainty markers out PROVISIONAL |
| Q8 | #14 入廟 | ABSTAIN (T outcome is Qing-family-specific) |
| Q9 | brightness | W2-only PROVISIONAL; RT REJECT for 全書 clauses; WQC substitution REJECT; gaps stay null |

## Limits

- Every W1 reading cited is an AI visual read from page images, several only at overview resolution. No human paleographic check exists. W1 is a different edition: it is used here to test transmission and segmentation, never to replace the bound text.
- E4's WS2 heading evidence is an alignment context string, not a dedicated heading collation.
- Cohort counts describe a fixed engineering grid, not prevalence. Nothing here verifies a life event.
