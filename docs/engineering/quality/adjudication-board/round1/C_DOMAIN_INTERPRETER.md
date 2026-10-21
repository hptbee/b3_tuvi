# AI Adjudication Board, round 1: Member C, classical Tử Vi domain interpreter

**Status.** AI board output for INTERNAL B3 editorial use only. It is not human or expert approval, not an owner decision, not a Source Review score, not a rights conclusion and not a release. All seven claims stay `releasePermission: withheld`. Nothing here changes a claim, predicate, wording, binding, runtime file or test. Chart sex is not treated as an operand; Tứ Hóa and the calendar are untouched; no deterministic medical, fertility or harm-to-relative statement is proposed. No T1, V1 or H1 text is quoted (Tân Biên is described by line role only). Han runs are at most 4 characters, except the title 紫微斗數全書.

**Member and method.** Member C, model `claude-sonnet-5-5`, branch `claude/board-c` from `main` `fc7278b`. Worked independently: no Lead view, and I did not read round-1 files of other members (none exist in this checkout). The prior AI documents in `decision-packets/` were read as hypotheses and are tested below. Lens: how Tử Vi practice reads co-host (đồng cung) entries, sát-tinh tails, tam phương tứ chính versus host scope, brightness words, 空劫, and gendered Phu Thê phrasing, always grounded in the committed source lines and the internal consistency of the same section.

**Evidence tags.** `[TEXT]` the committed line states it. `[INFER]` follows from structure, repetition or internal consistency of the committed text. `[CONV]` practitioner convention from my domain knowledge; not verifiable from committed text and therefore never treated as source-defined. Cohort numbers are copied from `diagnostics-report.json` (cohort `solar-1984-1995-monthly15-hours0-6-12-18-sex-v1`, 1152 charts, an engineering grid, not prevalence) and were not recomputed; the outside-cohort #1 scan numbers come from the adjudication JSON and are labelled.

## 0. Verified locators

File sha256 is of the committed bytes; line hash is the 16-hex prefix of sha256 over the line text exactly as in the file (same convention as the decision packets; I re-derived the packets' I02:2, ctx:12, ctx:13 and span hashes and they match).

| Ref | File (relative to repo root) | Lines used (line sha256 prefix) | File sha256 |
| --- | --- | --- | --- |
| E01 | `docs/knowledge/interpretation-claims.json` | claims at L6 (#1), L34 (#2), L312 (#7), L420 (#9), L564 (#12), L613 (#13), L664 (#14) | `46b0a0143570bbf1dd1a945eeed44532a5d88a8b8e7a164038240ed3d323f509` |
| E02 | `docs/knowledge/research/juan2-palace/I02-full-section.txt` (Tài Bạch) | L2 `5b50961aeced6185`; L8 `54f7c7a0f9b0b3ef`; L10 `ac69aa2c43cb85f7`; L11 `7c1b615a8ece7b14`; L16 `4ba0f645ced88a73`; L19-20 `a79b732b7b3951c0` `e9d3b4e2e52f1242`; L21 `3c24374de416e520` | `d01cdb3c1b04aefd5a835d6829c416cab5ccdb46a257d55c4466dfb4288430f5` |
| E02s | same dir `tai-tuvi-span.txt` | whole span | `e1775da2696c9c9069a6f6229b7bb606bfebad004c9e41dc38bab1eb6928599c` |
| E03 | `docs/knowledge/research/juan2-palace/quan-co-cu-mao-context.txt` (Quan Lộc) | L3 `a6a9db731e2c666e`; L11 `3bd9d451129375f6`; L12 `1dd3b02487479b28`; L13 `3047f52f7baddd0a`; L24 `56099add9d27877b`; L30 `02517ec3e93dc7da`; L49 `5986a3a4e413484d`; L59 `13168fc2eee8b4a8` | `bc5cb3737a70e083f983b4498af51281a266ae35ba2df71aa75fa46e7ad42ba4` |
| E03s | same dir `quan-co-cu-mao-source-span.txt` | span (L12+L13 text) | `ae7aec7a8cb175d88b956f6562e7ccc138b45c65268c7bd0f7a7aba5a0966443` |
| E04 | `docs/knowledge/research/juan2-palace/foundational-single-star-packet/no-boc-thien-luong-context.txt` (Nô Bộc) | L3 `ec0d012a8e84bceb`; L13 `525f6d99ce9ea724` (= span) | `5c5f7a54b37ec1695bd08f0b6c8691760955c3c3c1bdc33cae4569838986acf2` |
| E05 | `docs/knowledge/research/juan2-palace/foundational-family-packet/huynh-de-tu-vi-context.txt` (Huynh Đệ) | L2 `fe1d0cd0683232fa` (= span); L3 `dd687988d1f01905`; L4 `ea1a1cecd1137b39`; L16 `360682d839e11214` | `942fc38de490d0204a85ed272da3f982db415162f69da9ae74623930ecfe2c97` |
| E06 | same dir `phu-the-thien-luong-context.txt` (Phu Thê) | L2 `0283dcbe613ebda2`; L3 `a77d6d3b9ee555cc`; L7 `bec786ffa4fa1ec1`; L10 `f4427862e7402789`; L11 `bb69e72c6fd0009e`; L14 `c241087fa39c77a4` (= span); L16 `ea22e0c967cc93de` | `edc5f04d128d12cadd447f093e983621b177c61bdf80a7b048bf42fdcfa3ce38` |
| E07 | same dir `phu-the-thien-tuong-context.txt` (Phu Thê) | L2 `0283dcbe613ebda2`; L13 `37ecb598f32da2f1` (= span); L27 `373dac2a770e1062`; L29 `b432d7d14cf6e757` | `d889dcd19caabb150b5b371fbf20b3bc33d1aed2b7a9e36db4bf03e7b0060104` |
| E08 | same dir `derived-juan2.txt` (whole 卷二, same hash in 5 copies) | L55 `efa2ac16a3ac2da7` (strong/weak palaces by sex); L142 `17716978e526ddc9` (female spouse-palace verse); L219 `85c192f7b7ce6c6f` (Liêm natal); palace sections L553-L850 | `b824c61e1bdec55ecdc7123ff1e79bce9648f07d67d054c43a59ce731572d4a7` |
| E09 | `docs/knowledge/passages/tu-phu-dong-cung/span.txt` (Tân Biên, #1) | L1 verse `62999b1b889612f8`; L2 commentary `f9984f6c7f8bd2a3` | `107476e3995c1079965e52f718cd90696e226a9dcab0ca27b43d1c0f4b6b559b` |
| E10 | `docs/knowledge/passages/tu-phu-trieu-vien/span.txt` (Tân Biên formation class) | L4 `9d591e9378b1a150` (general note on Phú/Quý cục and Sát tinh) | `d965b6f2e74eb901d2017cbb15ad4d9d19ce36e6c69aa976eefcc8f2bbdc528a` |
| E11 | `docs/knowledge/research/knowledge-wave-2/OPERAND_TERMINOLOGY_COLLATION.md` | §四殺 L44-L70 (rows L50, L57, L59, L60) | `efaeb65128b9fbad821e31ab1edb0ee3f3fe7d2eeaa513d1ad3ef80f136398c3` |
| E12 | `docs/knowledge/research/knowledge-wave-2/INTERPRETATION_METHOD_COMPARISON.md` | L78 (brightness shields), L140-L141 (many sáng sủa stars plus many Sát tinh; Lục Sát) | `97c374e54f9100df437b920f541a600b1cac85d1d75b50c5576bb1e2e84aa66b` |
| E13 | `docs/knowledge/research/full-knowledge-audit/TERMINOLOGY_STANDARD.md` | L71-L86 (relation table; row L85 gia) | `c295352286e84b5d176a790773e8118bc52f1be10f899b1656aa1a339776ff08` |
| E14 | `docs/engineering/BRIGHTNESS_ADJUDICATION.md` | §3 L64-L85, §5 L131-L177, §6 L179-L192, §8 L206-L244 | `92516d4de5b39c15307dc26ad3fbdf745cf6d14bc83131861cfc487181656ddf` |
| E15 | `docs/engineering/BRIGHTNESS_PROFILES.md` | L100-L111 (cross-edition differences) | `2fb0911723c504eb550b9c63a523ccfcf0033312a48110a7f7e23c55be3a6b6d` |
| E16 | `docs/engineering/semantic-engine/diagnostics-report.json` | claims 1, 2, 7, 9, 12, 13, 14 | `caacefee6413c70a20c285589b73a91f9d29f7168d9eda76ff90a9e670d951e0` |
| E17 | `docs/engineering/quality/adjudication/claims_01_02_07.json` | L68 (Giáp flank structure), L97 (#1 effect) | `175743a7e31ed4ff43889c3d1ad49f066ca50868402a85a14ed85359e32e67e0` |
| E18 | `docs/engineering/quality/decision-packets/PACKET_01.md` .. `PACKET_14.md`, `OWNER_DECISION_REGISTER.md` | prior AI hypotheses (R-CO, R-ZONE, options) | not hashed (hypotheses, not evidence) |
| E19 | `docs/knowledge/passages/that-sat-trieu-dau/span.txt` (Tân Biên, Thất Sát formation) | L2 `0970f62b96e44f2b` (bare "Sát" = Thất Sát) | `10854d5d06bb786cf649d41002d2c5db16144424ae833b7a22387512b3aa819a` |

**Usage statistic (my regex count, E08 palace sections L553-L850, reproducible).** Counting the character immediately before a sát run (lookahead patterns: 擎羊 / 羊陀 / 羊鈴 / 羊火 / 陀羊 / 擎陀 / 四殺 / 火鈴 / 陀羅 / 空劫): 加 153, 見 33, 無 6, 不見 2, 遇 2, 逢 2, 會 1 (199 lead-ins; 加 is 77%). The wider-zone words 三方 occur 3 times in the same range and 會 is used mainly for auspicious stars. In the natal and 命宮 range (L125-L552) the pattern flips (遇 13, 見 3, 加 3, 逢 2, 會 1; 三方 17). This is `[INFER]`: the palace-entry idiom is 加, and the text has its own vocabulary (會, 三方, 照) for wider meetings.

## 1. Summary of verdicts

| Question | Item | Verdict | Conf. |
| --- | --- | --- | --- |
| Q1 | R-CO as a rule | PROVISIONAL (narrow, internal, fail-closed only; not classical law) | 0.60 |
| Q1 | #2 co-host scope | KEEP_CURRENT (every co-host) | 0.60 |
| Q1 | #9 Thiên Cơ clause | ABSTAIN | 0.45 |
| Q1 | #12 tail precedence | PROVISIONAL (tail withholds the opening) | 0.60 |
| Q1 | #13 tail precedence | PROVISIONAL | 0.55 |
| Q1 | #14 tail precedence | PROVISIONAL | 0.55 |
| Q1 | #14 Vũ Khúc clause | ABSTAIN | 0.40 |
| Q2 | zone rule for 加 tails | PROVISIONAL (host as sufficient subset only) | 0.60 |
| Q2 | #1 / #2 / #7 / #12 / #13 / #14 | see §3 (#1 ABSTAIN; #2 KEEP; #7 REJECT tam phương; #12-#14 PROVISIONAL host, six stars) | 0.40-0.80 |
| Q3 | #2 空劫 = Địa Không + Địa Kiếp | PROVISIONAL | 0.85 |
| Q3 | #2 co-host applicability | KEEP_CURRENT | 0.60 |
| Q4 | #7 tail | KEEP_CURRENT (REJECT_PROPOSAL for import of the Mệnh note and tam phương) | 0.55 |
| Q5 | #9 Thiên Cơ precedence | ABSTAIN (REJECT_PROPOSAL for 9C and 9D) | 0.45 |
| Q6 | #12-#14 tails, notes, wording, gender | mixed, see §7 | 0.50-0.80 |
| Q7 | #1 verse, set, zone, flanks, wording | mixed, see §8 | 0.40-0.70 |
| Q8 | #14 入廟 referent | KEEP_CURRENT (retain unevaluated; lean T, 0.58) | 0.58 |
| Q9 | brightness profile, folds, gaps, 巨門 陷 | mixed, see §10 | 0.70-0.80 |

Where I part from the prior AI recommendations: #7 (they: exclude; me: keep, 更 chains the tail to 陷宮), #9 and #14 Vũ Khúc (they: exclude; me: abstain, the clauses are mild and in another dimension), #1 zone (they: host; me: abstain, sources split by school), #13/#14 sex gate (they: restrict by owner sex; me: reject, it conflicts with the no-sex-operand policy, and a sex-agnostic source-voice note answers the text), #14 入廟 (they: provisional T; me: keep unevaluated with a recorded lean). I agree with them on #2 (six stars, every co-host), #12-#14 tails excluded at host scope, and rejecting the "C" note options.

## 2. Q1. X-01 R-CO precedence (claims #2, #9, #12, #13, #14)

**What the text states `[TEXT]`.** Every entry is a list: a headline clause for the star; branches introduced by a co-star plus 同; and a sát-list clause introduced by 加 or 見. No line states which wins. In the Huynh Đệ and Phu Thê sections the sát clause is entry-final in most entries (E05 L2-L4; E06 L14; E07 L13). In the Tài Bạch Tử Vi entry (E02 L2) and the Tài Bạch Thiên Phủ entry (E02 L11) it sits right after the headline and before the branches. So position alone does not decide local versus entry-wide scope `[INFER]`.

**Practice `[CONV]`.** A "同 X" branch is the reading for that pair and refines the star's headline; a sát clause is a modifier on the star in that palace; sát degrade more often than cancel. This is not universal: the same Quan Lộc paragraph says meeting sát is "suitable" for Thiên Cơ (E03 L3), that Tham Lang meeting Hỏa or Linh holds large military power (E03 L11), and that Kình in a temple seat is most useful for a military career (E03 L24). So "sát is adverse" must never be imported into an entry that does not state it. R-CO is acceptable only as a narrow editorial fail-closed device applied to an adverse clause the entry itself states.

**Principle I apply.** Withhold the opening when (a) the same entry states an adverse clause whose condition is met on the host palace and (b) that clause negates or soured the proposition the claim's wording asserts. Do not withhold for a mild clause in another dimension.

### Q1-#2 (co-host scope of the 不旺 note): KEEP_CURRENT, 0.60
- Readings: A, every co-host (current); D, only where no branch exists (22 to 11); E, solo Tử Vi only (22 to 5).
- `[TEXT]` Reciprocal entries in the same section carry same-direction sát clauses for the six stars: Thiên Phủ (E02 L11, "有成敗": ups and downs), Thiên Tướng (E02 L16, hao and "成敗" with no accumulation), Phá Quân (E02 L19-L20, the 空劫 clause ends in "極貧", extreme poverty; this clause must not surface). So on a Tử Vi plus Phủ/Tướng/Phá chart with sát in the host, both entries point the same way.
- `[INFER]` The 不旺 clause is placed before the branches, like the Phủ entry's own sát clause, so it reads as a star-level modifier, not a solo-only one. The branches that speak to adverse stars do so only for the 七殺同 branch (conditioned on added auspicious stars) and are silent otherwise.
- `[TEXT]` The product sentence is a cautionary attribution ("the entry uses the phrase 不旺; do not use the abundance opening alone"). It asserts no outcome for co-host charts. Narrowing to D or E would remove a caution on charts where the reciprocal entries corroborate it: the wrong direction for a fail-closed policy.
- For/against: for A, reciprocal corroboration and the caution function; against A, the packet's own caveat that the clause precedes the branches. That caveat is real but is answered by the Phủ entry having the same layout and still being read, by the reciprocal entries, as sát-sensitive.
- Cohort: 22 to 22 (E16, I2-A). I2-D/E: 11 / 5 (REJECT_PROPOSAL for narrowing).
- Reversal: a qualified reader shows that in this section a pre-branch sát clause is solo-only (for example by a matched solo-only example); or the owner rules R-CO covers only trailing tails.
- Safety: unchanged; the note is cautionary.

### Q1-#9 (Thiên Cơ clause, Nô Bộc): ABSTAIN, 0.45
- Readings: (1) 9B, the Cơ branch (E04 L13, a "not of one heart" clause) displaces the opening on its 18 charts; (2) both apply with the existing disclosure (current); (3) every branch displaces (9D, 70/92).
- `[TEXT]` The entry has no sát tail at all, unlike most other Nô Bộc entries (E04 L2-L24). Do not import one. The Cơ entry's own reciprocal clause for the pair is "late to gain" (E04 L3), also a qualification, not hostility.
- `[INFER]` Within this section the gradient of servant adjectives runs from help (得力, 助主) through not-united (不一心) to lacks strength (欠力) to betray or flee (背主, 逃走). The Cơ clause is the mild end: it qualifies unity, it does not deny that servants exist or help. Both prior AI reviews read it that way (E18, PACKET_09).
- `[CONV]` Pair branch refines the solo clause, which would favour 9B; the mildness favours leaving the opening with its disclosure. These pull in opposite directions.
- Verdict rationale: material uncertainty, low safety stakes. Exclusion (9B) is a harmless fail-closed option the Lead may adopt; I do not find it text-compelled.
- Cohort (E16): 9A 92; 9B 74 (18 excluded); 9D 70 (22 excluded).
- Reversal: toward 9B if a reader judges 不一心 to negate the "help" proposition; toward KEEP if the owner restricts exclusion to clauses that negate the asserted proposition.

### Q1-#12 (Huynh Đệ, Tử Vi): PROVISIONAL tail withholds the opening, 0.60
- `[TEXT]` The tail (E05 L2) adds the six sát and says harm results, and where siblings exist, lack of harmony. The section applies the same device to nearly every entry (E05 L3-L18: 減半, 孤單, 全無, 克害), so it is a section-wide structural modifier, not a local aside `[INFER]`.
- The opening ("an older brother to lean on") is negated by harm and discord among siblings, so principle (b) holds.
- The sibling-count branches (Phủ, Tướng, Phá) are not opposite and stay as disclosed, unevaluated branches.
- Cohort: 12B-host 88 to 45 (43 excluded) (E16).
- Reversal: owner rules attribution-only for all four claims (X-01 fallback), or a reader shows the tail is tied only to the Phá clause that precedes it.
- Safety: this approach surfaces nothing about sibling harm; withholding is the fail-closed direction.

### Q1-#13 (Phu Thê, Thiên Lương): PROVISIONAL, 0.55
- `[TEXT]` Tail (E06 L14): the six sát lead to discord (不和順, with the transcription 朵 retained, probably 多). It follows the Đồng and Cơ clauses. The Phu Thê section ends nearly every entry with the same device (E06 L2-L22: 刑克, 生離, 不和).
- Discord does not negate "older, fine-looking" literally, so principle (b) is weaker than for #12. I still withhold because a Phu Thê portrait with the same palace's explicit discord clause met is a selective picture in practice reading `[CONV]`. Hence 0.55, not higher.
- Cohort: 13B-host 96 to 56 (40 excluded).
- Reversal: owner adopts principle (b) strictly (negation only); then #13 and #14 revert to current with disclosure.

### Q1-#14 tail (Thiên Tướng): PROVISIONAL, 0.55
- `[TEXT]` The tail (E07 L13) says the six sát bring 刑克 (harm to the spouse). It follows the Liêm clause (免刑), so one reading ties it to that clause only (antithesis to 免刑). The section's other tails (E07 L2: 亦刑 after Phá Quân, explicitly chained) are written differently from this one, which has no chaining word, so entry-wide is more natural `[INFER]`.
- Same weakness as #13 on principle (b); same reason for withholding.
- Cohort: 14B-host 114 to 62 (52 excluded).
- Safety: the product never states the harm; only the opening is withheld.

### Q1-#14 Vũ Khúc (少和): ABSTAIN, 0.40
- `[TEXT]` The Vũ clause (E07 L13) says little harmony. The opening asserts looks, virtue, a husband who should be older and the kin-marriage phrase; none is negated. It is a harmony qualifier in a dimension the opening does not assert, and milder than the tail.
- `[CONV]` A pair branch refines the solo clause, which would support exclusion; mildness and different dimension oppose it.
- Cohort: 14V 114 to 86 (28 excluded); 14P-T (tail plus Vũ plus Liêm unevaluated) 56 under synthetic approval, 41 applies plus 15 unresolved in the report as run (E16). Without Vũ the composite is 14B-host, 62.
- Reversal: owner adopts the all-branch version of X-04 or the Lead wants maximal fail-closed.

### Q1-rule (R-CO as such): PROVISIONAL, 0.60
Adopt R-CO only as stated under "Principle I apply". Reject any extension that imports sát effects from other entries or other sections (for example the Mệnh-section note about Giáp-born Cự Môn with Kình, which its own file labels as not a Quan Lộc qualifier, E03 L30).

## 3. Q2. X-02 R-ZONE (per claim)

**What the text states `[TEXT]`.** Every tail in question uses 加 and lists six stars by name (E02 L2; E03 L13; E05 L2; E06 L14; E07 L13): the six-star set is stated, not inferred. No tail states a zone.

**Direct evidence of vocabulary `[INFER]`.** Palace entries use 加 for 77% of sát lead-ins and have their own words for wider meetings (會, 三方) that are used for auspicious stars (see the statistic in §0). The 加/見 split appears inside single entries (for example E05 L16 uses 見 for four stars and 加 for 空劫).

**Against, `[CONV]` plus repo audit.** In Chinese glossaries 加 is "added into the palace" (same palace). The repo's own terminology standard glosses Vietnamese "gia" as meeting by any relation unless stated (E13 L85), and the Tân Biên method judges a Mệnh by its hội hợp (E12 L140). So the zone is not settled by one convention.

**Rule I adopt.** The host palace is the one zone every reading includes. Excluding when any of the six is in the host is therefore a sufficient-subset gate: it cannot wrongly keep a chart that every reading would reject. It does not establish that the remaining charts are free of the tail, so the existing "not evaluated" disclosure must stay for the wider zone. This matches claim #2's own limitation `direct_host_sufficient_subset_only` (E01 L34 block).

| Claim | Zone verdict | Conf. | Notes |
| --- | --- | --- | --- |
| #1 | ABSTAIN | 0.40 | Tân Biên (a Mệnh formation, tam hợp school) vs a literal adjacency reading; see Q7 |
| #2 | KEEP_CURRENT (host, widen set to six per Q3) | 0.65 | already host-sufficient by its own limitation |
| #7 | REJECT_PROPOSAL for tam phương (I7-Bz, 18 to 1); zone otherwise moot under Q4 | 0.80 | would erase the claim; unsupported |
| #9 | not applicable | n/a | entry has no sát tail |
| #12 | PROVISIONAL host, six stars | 0.60 | REJECT_PROPOSAL for +Thiên Không (12B-hostTK 38) and tam phương (12B-tptc 15) |
| #13 | PROVISIONAL host, six stars | 0.60 | REJECT_PROPOSAL for 13B-hostTK 50 and 13B-tptc 11 |
| #14 | PROVISIONAL host, six stars | 0.60 | REJECT_PROPOSAL for 14B-hostTK 60 and 14B-tptc 21 |

Thiên Không is not added: the tails name 空 only inside the six-name run, and the section writes 天空 in full when it means that star (E02 L10), see Q3. Tam phương is not adopted for the juan2 palace entries because it would leave 15/88, 11/96 and 21/114 charts, on a scope the entries do not state.
- Reversal: a classical reader cites a convention that 加 in a palace-star entry covers tam phương tứ chính; then the host gate becomes the sufficient subset of a wider zone, not a replacement.
- Cohort (E16): see each claim.

## 4. Q3. Claim #2, 空劫 aliases and co-host applicability

### Q3-aliases: PROVISIONAL, 空劫 = Địa Không + Địa Kiếp, not Thiên Không, 0.85
- `[TEXT]` E02 L8 lists 四殺 and then 空劫 as a further group ("plus the four sát, and 空劫"), so 空劫 is not inside 四殺. E02 L10 writes 耗劫天空, naming the star 天空 in full, so a bare 空 is not Thiên Không in this section. E02 L21 uses a bare 空 at the end of a name run. The same six-name run (羊陀火鈴 then 空劫) recurs on 9 lines of the section (L2, L4, L11, L15, L16, L18, L22, L23, L24 per my line search).
- `[TEXT]` The repo collation (E11 L50, L57, L59, L60) shows the 全書 commentary glossing 四殺 as the four and listing 劫空 beside it, and Tân Biên defining its six-sát group with Địa Không and Địa Kiếp (its own Tứ Sát use varies, E11 L59). Described, not quoted.
- `[CONV]` Mainstream practice: 空劫 is the pair Địa Không and Địa Kiếp; Thiên Không is a separate minor star.
- Against: the projection contract forbids merging Thiên Không into Địa Không without a record (this is an identity decision, not an alias); that is respected, since I propose the identity from the text and keep Thiên Không out.
- Cohort (E16): I2-A 22; I2-B 28 (+6, all co-host charts); I2-C/C2 34 (+12). I choose I2-B. REJECT_PROPOSAL for I2-C/C2.
- Requires a new claim version with six leaves, wording that names six, and removal of the limitation `khong_kiep_aliases_not_implemented`.
- Reversal: a reader shows 空 in this section can denote Thiên Không or 截空 in the Tài Bạch run; or the owner keeps the four-star scope deliberately (then the 6 gained charts stay unflagged).

### Q3-cohost: KEEP_CURRENT, 0.60
See Q1-#2. One residual I cannot settle: Tử Vi with Thất Sát where both auspicious and adverse stars are present (E02 L3, the 七殺同 branch is conditioned on added auspicious stars). Both the branch and the 不旺 clause are conditional on added stars; the cautionary wording is designed for exactly that case. Left unresolved and flagged.

## 5. Q4. Claim #7 adverse tail

**Locator.** E03 L12 (Cự entry through the Cơ branches at Mão and Dậu) and L13 (the 陷宮 clause, then the six-name 加 clause with "更不美", then a dismissal phrase); span E03s.

**Readings.** (a) The tail is chained to the immediately preceding 陷宮 clause, so it never reaches the Mão note (current). (b) The tail is an entry-wide exclusion that also removes the Mão note (I7-B6, 18 to 14). (c) Import the Mệnh-section Giáp plus Kình note (I7-G). (d) Tam phương exclusion (I7-Bz, 18 to 1).

**Evidence.**
- `[INFER]` 更 means "even more": it presupposes an already unfavourable antecedent. The only unfavourable antecedent in L13 is the 陷宮 clause (fallen seat: regret and loss of rank). The Mão note is the opposite (吉美); "更不美" after a note that was just "fine" would be a reversal, not an intensifier.
- `[TEXT]` The same file's Mệnh-section note says Giáp-born Cự at Mão, though temple, is spoiled when Kình sits with it (E03 L49), and that Cự meeting killing stars gets worse (E03 L59). But E03 L30 labels those blocks "not blanket Quan qualifiers". So a Cự-is-sát-sensitive practice exists in the text, in another section `[INFER]`.
- `[TEXT]` In W2 there is no 陷-class cell for Cự (E14 §6); the 陷宮 clause is unreachable on W2 at Mão and Dậu. The packet's "dead letter" argument is not evidence either way: the entry's own 陷宮 clause shows the compiler's table had a 陷 seat for Cự, which W2's partial table lacks (E15 shows the Qing chart has one at 辰戌).
- `[CONV]` Practice would not show 吉美 for Cơ-Cự at Mão beside Kình in the same palace without a caution.
- Against (b): the existing sentence already discloses that the sát conditions are not evaluated (E01 L312 block); under (b) that disclosure becomes inaccurate, and the claim is a literal branch annotation.
- For (b): sát sensitivity of Cự (E03 L49, L59), fail-closed cost is small (4 charts).

**Verdict: KEEP_CURRENT, 0.55.** Grammar favours (a); practice favours (b); disclosure makes (a) honest. I do not oppose the Lead adopting I7-B6 as a fail-closed editorial caution, but it should be labelled as caution, not as what the text says. REJECT_PROPOSAL for I7-G (its own source file disclaims it; it needs a stem operand that does not exist) at 0.80, and for I7-Bz at 0.80.
- Cohort (E16): I7-A 18; I7-B6/B4 14 (4 excluded: 1984-11-15 h0 g±1 with Kình, 1989-11-15 h0 g±1 with Hỏa); I7-Bz 1; I7-G not representable. Sibling #4 (Dậu) unaffected.
- Reversal: a reader shows 更 in this paragraph is used elsewhere with a non-adjacent antecedent, or the owner prefers fail-closed over textual fidelity.
- Safety: neutral.

## 6. Q5. Claim #9 Thiên Cơ precedence

See Q1-#9. Verdict **ABSTAIN, 0.45**; REJECT_PROPOSAL for 9D (22 excluded; goes beyond R-CO and also drops a same-direction Đồng clause that reinforces the opening) at 0.70 and for 9C (a new negative relationship sentence on 18 charts) at 0.65. Fallback if the Lead needs one answer: 9B (74/92) is the minimum-regret choice: it is fail-closed, expressible today with `star_absent`, and costs 18 charts of a low-stakes servant-image claim.

## 7. Q6. Claims #12 to #14: tails, notes, wording, gender

### Q6-notes (the "C" options: add a harm or discord note): REJECT_PROPOSAL, 0.80
12C, 13C, 14C would create new sentences about sibling harm, spouse discord or spouse harm. That conflicts with the existing mitigation "never surface the harm tail as a forecast" and with the policy of no deterministic harm-to-relative statements. Exclusion (withholding the opening) is the safe form.
- Cohort: unchanged fires, notes on 43/50/73 (#12), 40/46/85 (#13), 52/54/93 (#14) (E16). Not adopted.

### Q6-#12-wording: KEEP_CURRENT, 0.60
The current sentence (E01 L564 block) is a faithful opening annotation with an explicit non-prediction line. After the tail exclusion, its sentence about unevaluated adverse branches stays true for the wider zone and for the co-host branches; it should say so ("outside the same palace") rather than imply the tail was ignored. This is a wording task for the owner, not a predicate change.

### Q6-#13-wording: PROVISIONAL, 0.60
- Han run: the current wording quotes the 5-character opening clause (妻宜大 plus 美容 as one run), above the 4-character convention. Split it into two quotes or shorten to a 4-character piece such as 宜大美容 (X-06).
- 大 as "older": `[INFER]` supported by the reciprocal Thiên Cơ entry's "with Thiên Lương: suitable older" (E06 L3) and Lương's association with seniority `[CONV]`; against it, 大 could be an intensifier before 美容 (cf. the "extremely beautiful couple" wording at E06 L7). Keep the translation hedged ("can be read as older") rather than flat.
- Transcription 朵 (probably 多) retained, not emended; keep (E06 L14, limitation `original_adverse_transcription_not_silently_emended`).

### Q6-#13-sex-gate / #14-sex-gate (13G-male, 14G-male): REJECT_PROPOSAL, 0.70
Chart sex is not an operand under the stated policy, and the gate is not expressible in the grammar (E16: 13G-male, 14G-male not representable). So the AI recommendation "male-only plus tail" cannot be a board choice.

### Q6-#13-gender and Q6-#14-gender (voice): PROVISIONAL, keep the predicate and add a sex-agnostic source-voice note, 0.55 (#13) / 0.50 (#14)
- `[TEXT]` The section header is the sex-neutral 夫妻宮, but unmarked entries speak of 妻 and of 夫 from a man's side, and three entries add 男女 explicitly (E06 L10, L11, L16; the Phá Quân entry says 男女俱克). The unmarked entries are therefore presumptively male-framed `[INFER]`.
- `[TEXT]` The same 卷二 names the spouse palace 夫君 for 女命 (E08 L55) and carries separate female verses for the spouse palace (E08 L142). The corpus has its own female channel, so a male-framed entry is not a statement about a woman's husband.
- `[CONV]` Many practitioners read the spouse palace symmetrically for both sexes; that is an extension, not stated.
- Proposal: leave the predicate unchanged (all charts), and add one sex-agnostic sentence to the wording: the passage speaks from a husband's viewpoint (a wife) in the historical text and is not converted for other readers. It requires no sex operand. For #14 the relational clause (the husband should be older) reads the same from either side, so the case is weaker.
- Reversal: the owner wants a sex gate (policy change) or a rewritten neutral claim.
- Cohort: none (wording only).

### Q6-#14-kin (親上成親): KEEP_CURRENT, 0.50
It is a literal feature of the entry's opening; the existing "historical, not endorsed" framing is the conservative preservation. Dropping it is a defensible owner/safety simplification but then the sentence is no longer a full opening annotation. Owner/safety call; no domain objection either way.

## 8. Q7. Claim #1 no-Sát condition and certainty wording

**Locator.** E09 L1 (verse, carries the no-Sát condition) and L2 (commentary, places the pair in Mệnh at Dần or Thân and gives the results; the approved sentence is near-verbatim L2 and omits the condition). Not quoted here.

### Q7-#1-verse (does the verse govern?): PROVISIONAL, yes, 0.60
- `[TEXT]` Verse and commentary are adjacent lines of one span; the commentary glosses the verse's configuration ("this configuration") and the claim's own limitation concedes `verse_vo_sat_not_in_approved_sentence`.
- `[INFER]` A verse (phú) is the rule; the prose elaborates. The commentary also gives results for other stems with no condition, so it reads as a general gloss, not a competing rule.
- Against: the approved sentence is faithful to the prose; the Tân Biên method (E12 L78, L140) is softer than a hard condition: bright stars meeting Sát tinh are not worrying, and many bright stars meeting many Sát tinh remain prosperous but unstable. Tử Vi and Thiên Phủ at Dần or Thân are bright seats. So treating the condition as a hard filter is stricter than the book's own general method `[INFER]`. This is why confidence is only 0.60.

### Q7-#1-set: PROVISIONAL, "Sát" = the six sát tinh, 0.65
- `[TEXT]` Tân Biên defines its Lục Sát as the six (E11 L60, E12 L141) and uses "Sát tinh" as the adverse class (E10 L4). But the book also uses bare "Sát" for Thất Sát in a neighbouring formation definition (E19 L2), so the lexical risk is real.
- `[INFER]` The Thất Sát reading is geometrically inert: Thất Sát always stands opposite a Tử-Phủ Mệnh (so "no Thất Sát in tam phương tứ chính" can never hold; in the host it is trivially absent). A verse that blesses Giáp-born under an unsatisfiable or empty condition is not intended. (The packets reached the same structural result, 120/120.)
- `[CONV]` 煞 in this verse family is the sát group; four versus six is a school variant, and the book's own Tứ Sát usage varies (E11 L59). Six matches its Lục Sát definition.
- Cohort: no cohort effect (2 to 2 for B4, B6, C4, C6); outside scan 120 to 105 (four) / 85 (six) (E17).

### Q7-#1-zone: ABSTAIN, 0.40
- For host: the condition follows "same palace" immediately in the verse; adjacent reading.
- For tam phương tứ chính: a Mệnh formation is judged on its hội hợp in this school (E12 L140; formation definitions use chiếu and hợp relations); the repo's relation table glosses gặp as any relation unless stated (E13 L85).
- Neither is stated. Asymmetry if forced: for a high-certainty lifelong-promise sentence, the wider zone is the fail-closed direction and costs nothing in the cohort (2 to 2). Not decided here because the sources split by school.
- Outside scan (E17, labelled): host six 85; tam phương six 35.

### Q7-#1-flanks (count a Kình-Đà flank): REJECT_PROPOSAL, 0.65
- `[TEXT]` For Giáp, Lộc Tồn is at Dần, so Kình and Đà flank every Giáp Mệnh at Dần (72/72, E17 L68). Counting flanks would remove the entire Dần half for the verse's own featured stem, while the commentary states Dần and Thân as the seats `[INFER]`.
- `[TEXT]` The flank relation (giáp/hiệp) is a separate relation in the source vocabulary (E13 L71-L86) and the verse does not use it.
- Cohort: D4/D6: 2 to 0 (E16); outside scan 18 / 2. Not adopted.

### Q7-#1-wording (certainty): PROVISIONAL, send back to owner wording review, 0.70
The approved sentence repeats the commentator's certainty markers and a lifelong blessing plus wealth and rank. That is rhetorical emphasis of the passage, not a general principle, and it is stronger than the same book's own hedged method (above). Recommend: attribute ("the book says"), drop the absolute markers, state the no-Sát condition if the verse is adopted, keep the not-verified-life-event line. No change to fires. This agrees with X-09; T1 rights already block display.
- Reversal: owner rules the sentence is a verbatim attribution only.

## 9. Q8. Claim #14, the referent of 入廟

**Locator.** E07 L13 (the Liêm clause is written as co-star plus 同, then 入廟, then 免刑); E07 L27 and L29 (the Tướng natal subsection: Tướng can neutralize Liêm's malignancy; Tướng is temple at Tý and Ngọ together with Liêm); E08 L219 (Liêm's natal note says Liêm most welcomes Tướng in the same palace, which transforms his harm); E14 §5.

**Readings.** L, 入廟 qualifies Liêm Trinh (W2: Liêm is 平和 at Tý and Ngọ, so the exemption never holds: 18/18). T, it qualifies the shared palace or Tướng (W2: Tướng is temple at the same seats: always holds, redundant). U, undeterminable.

**Evidence.**
- `[TEXT]` The agent of the exemption in the committed context is Tướng: E07 L27 and E08 L219 say Tướng neutralizes Liêm's evil. 免刑 ("harm avoided") is exactly that effect. This favours T (the repo's brightness adjudication did not cite this line).
- `[TEXT]` The Tướng natal subsection ties 入廟 to the only seats where Liêm shares the palace (E07 L29), so the text itself joins "Tướng temple" with "with Liêm".
- `[TEXT]` Parallels: the Tử Vi entry in the same section has 同 plus a palace-level condition plus 免刑 (E07 L2: the Tham Lang branch, "with auspicious stars, 免刑"), and the Cự Môn paragraph uses head-star 入廟 after a 同 clause (E14 §5 rows L748, L647, which are one pair). Against: one row (the Điền Trạch Đồng entry) can fire only under the co-star reading. Outside #14 the parallels are one pair each way, so they do not decide it (E14 §5); my lean rests on the two Tướng and Liêm natal lines above.
- `[INFER]` Reading L makes the clause unreachable on W2; reading T makes it redundant. Classical lists contain redundant glosses more often than clauses that can never apply, which slightly favours T. Neither proves it.
- `[CONV]` Reading L implies "if Liêm is not temple, harm" (an inferred converse); a conditional does not state its converse.

**Verdict: KEEP_CURRENT, 0.58 (recorded lean to T).** I do not settle this as a reader would. Operationally, keeping the Liêm clause retained and unevaluated is identical to T and needs no brightness operand. REJECT_PROPOSAL, 0.60, for wiring the runtime table (where both Tướng and Liêm are V at Tý and Ngọ) into either reading, per C-STRICT.
- Cohort (E16): 14L and 14T each show 18 UNRESOLVED while the W2 profile is unapproved; under the synthetic approval 14L 96 / 14T 114; combined 14P-T 56 / 14P-L 41 (the report as run shows 41 applies plus 15 unresolved).
- Reversal: a qualified reader rules L (then 14P-L, 41) or finds a Phu Thê parallel with a co-star-slot 入廟.
- Safety: under T no spouse-harm inference is added; under L a harm is implied by converse on 15 charts. This is a further reason not to adopt L without a reader.

## 10. Q9. Brightness profile selection and unresolved cells

### Q9-profile (selection): PROVISIONAL, C-STRICT: a clause reads only its own edition's table, 0.80
- `[TEXT]` Every Chinese tabular witness conflicts with the Vietnamese table on 10 to 17 cells, with a stable set of stars (E15 L111: 天機 丑未, 天梁 申酉, 七殺, 貪狼 子午, 破軍 寅申); this is a profile difference, not noise. `[CONV]` Practitioners also treat brightness tables as school-specific.
- So juan2 claims (#2, #7, #9, #12 to #14) read the W2 table only; the Tân Biên table (equal to the runtime table) serves only Tân Biên claims such as #1. No substitution from the Qing chart (WQC) for W2 claims; WQC differs from W2 on 10 real grades including 巨門 at 辰戌 (E15 L105-L110). 03-D (replace W2) is REJECT_PROPOSAL, 0.80.
- Cohort: no change; no current predicate uses brightness (E14 §6).

### Q9-folds: PROVISIONAL, accept the listed folds only, 0.70
- 入廟 to 廟, 旺地 and 旺宮 to 旺, 陷地 and 陷宮 to 陷, 和平 to 平和, 庙 to 廟 are stylistic variants of one grade in practice `[CONV]`. Keep the raw label beside the grade in a versioned fold list (as the draft schema does).
- Do not fold: 不得地 into 陷 (three cells, E15 L104), 得地 into 利益, or the 閑 overlay into any grade (E08 L57-L60 separates "idle" seats from grades; E14 §2).
- Reversal: a reader shows one of the folded pairs is a distinct grade in this edition.

### Q9-gaps (the 9 unresolved W2 cells): KEEP_CURRENT, leave null (INDETERMINATE), do not fill, 0.80
- `[TEXT]` In W2 a co-host position line grades the head star, not the co-star: over 68 comparable pairs the grade matches the co-star's own grade 11 times and differs 57 (E14 §3). That matches how such lines are written in practice `[CONV]`.
- I use no outside "standard table" from memory to fill cells. Seven 無標 cells are "printed without grade", which is not 平 or 陷. None of the 9 cells touches a current claim (E14 §3).

### Q9-cu-xian (巨門 has no 陷 cell in W2, relevant to #4/#7 and Q4): ABSTAIN, 0.70
The entry's 陷宮 clause shows the compiler had a fallen seat for Cự; W2's partial table lacks it. The referent cannot be supplied from W2 (E14 §6) and may not be taken from WQC for a W2 clause (Q-BR-03). Do not use the gap as evidence for or against any reading of the #7 tail.

## 11. Safety and limits

- Every option I adopt only withholds an opening or leaves it as is; none adds a negative sentence, uses sex, or states harm.
- Limits: all brightness cells and Han reads are AI reads; I am not a qualified reader of classical Chinese for release purposes. 加/見 usage counts are a lexical regex, not a parse. Practitioner conventions are from my domain knowledge and are flagged `[CONV]`; they are not evidence from the repository. The original edition of the iztro transcription is not authenticated (single mirror), and the MIT notice versus all-rights-reserved footer is unresolved (D-R6-11).
- Nothing is MET. This file is not for a c9 designer (IND-05).
