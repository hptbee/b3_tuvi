# H5 — scope of the Tử Tức J2:601 and Phụ Mẫu J2:818 section clauses

Status: **RESEARCH ONLY. AWAITING OWNER** for the parts the text does not settle. No unit is released, withheld, demoted or re-scored by this packet. No owner decision is adopted or implied.

Finding: `D:\tb\out3\audit.md` H5. The shortlist generator (`D:\tb\out3\gen.mjs` line 128) puts a `SECTION_SCOPE` blocker on **every** non-adverse unit in Tử Tức (53) and Phụ Mẫu (30). It treats the opening sentence of each section as an unconditional, section-wide exclusion.

## 1. Source and versions

- Text: `docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt`, sha256 `b824c61e…d4a7`. This is a derived copy of the pinned iztro transcription `ancientBook-2.html` @ `2f00e2ab`, raw sha256 `438d8a20…443a`. The transcription is a secondary source. It is **not authenticated**, and no rights clearance is claimed.
- The repo has five pinned copies of the text: foundational-family, foundational-single-star, phuc-co-cu, quan-co-cu-mao and tai-tuvi-pha packets. They are byte-identical for both the raw and the derived file. The raw HTML has the same wording at both loci, including the variant glyph 玲 for 鈴 at L601.
- **No second edition is pinned in the repo.** So no contradiction *between versions* can be recorded. Comparing editions is still open work and needs a pinned second witness (see `D:\tb\out2\H\decision-packet-source-variants.md`).

## 2. Tử Tức — J2:600–632

Full context, verbatim:

- L600 `子女宮`
- **L601** `凡看子女先看本宮星宿主有幾子。若加羊陀火玲空劫殺忌主生子女有刑克，次看對宮有沖刑否。`
- L602 `如本宮無星曜專看對宮…若善星貴星守子女宮必主其人生子昌盛貴顯。若惡星又同刑殺守子女宮，不是刑克，主生強橫破蕩之子。`
- L603 `又看三方四正得南鬥星多主生男…`
- L604 `專看刑殺守本宮無製化相生，必然絕祀。日生最怕太陰臨，夜生最怕太陽照…`
- L605–631: the per-star entries, each with its own tail, e.g. L605 `紫微…加羊陀火鈴空劫只一雙`, L612 `若貪狼破軍七殺同主孤，再加羊陀火鈴空劫全無` (tail of the 廉貞+貪狼/破軍/七殺 combination), L613 `天府…加羊陀火鈴空劫止三人`.
- L632 `鬥君在子女宮過度…`

### Structural reading: what the text settles

1. **Section-wide, not bound to one star.** L601 opens with `凡看子女` ("whenever reading children"). It is a general method passage for the whole palace that comes before every star entry. It sits in the same method run as L602–L604 (先看 → 次看對宮 → 又看三方四正 → 專看刑殺). It names no star, so it cannot be read as tied to one clause.
2. **Conditional, not unconditional.** The adverse statement is introduced by `若加…` ("if … are added"). It asserts 刑克 only when its operands are present. Nothing in the grammar makes the favourable entries void when the operands are absent. **The text therefore does not support the generator's treatment (option T-A): an exclusion that is always on.**
3. **Different outcome axis.** L601 says 刑克 (harm to or loss of children). Most blocked units are count readings (`幾子`, e.g. `天府五人`). The entries also carry their own count-reducing tails for the six adverse stars: `只一雙`, `止三人` and `全無`. So the section rule and the entry tails give *different* consequences for the same operands. This is an **internal tension within the one version**: the general sentence predicts harm, while the entry tail predicts fewer children. The text does not say whether the entry tail replaces the general rule or adds to it.
4. **Operands.** 羊陀火玲(鈴)空劫 can be computed (Kình Dương, Đà La, Hỏa Tinh, Linh Tinh, Địa Không, Địa Kiếp). Two cannot:
   - 忌 is Hóa Kỵ only under D-3, which is NOT adopted.
   - Bare 殺 has no adopted identity.

   So even on the narrowest faithful reading, the *absence* of the condition can never be proven today.

### Not settled by the text: AWAITING OWNER

There is one question. When a section-wide conditional adverse sentence's operands may be present, does it **exclude** a favourable or neutral star unit, or **accompany** it?

| Option | Reading | Effect today (D-3 and 殺 unadopted) | Units it would unlock (sole blocker is SECTION_SCOPE) |
|---|---|---|---|
| T-A | Unconditional section exclusion (current generator) | All 53 UNRESOLVED permanently | 0. Not supported by the `若` grammar (§2.2) |
| T-B | Conditional exclusion arm on every non-adverse unit | Fires on the six adverse stars. When they are absent, the unit stays UNRESOLVED (忌/殺 cannot be proven absent) | 0 now. Once D-3 and 殺 are defined, the arm becomes a computable exclusion for the 24 units |
| T-C | Method preamble only; entry tails govern | L601 is ignored as a condition | 24. **Risk: drops the section-level 刑克 meaning** (conflicts with OD-INTERP-02) |
| T-D | Conditional companion notice: unit shown, and L601's 刑克 reading attached, attributed to J2:601, whenever the six fire; UNRESOLVED notice for 忌/殺 | Keeps both meanings without making either certain | 24, if the owner accepts a notice that is itself UNRESOLVED |

The 24 units with no other blocker are listed in §4. The other 29 keep their own D-1 / CO-1 / UNDEFINED_OPERAND / FAIL_CLOSED_TAIL blockers under every option.

## 3. Phụ Mẫu — J2:817–846

- L817 `父母宮`
- **L818** (one paragraph, five sentences):
  - (a) `凡看父母以太陽星為父，太陰星為母。`
  - (b) `太陽在陷宮主先克父，太陰星在陷宮主先克母。`
  - (c) `如二星具在陷地，只以人之本生時，日生者主父存，夜生者主母在。若夜生者太陰星主母存，反背不明主母先克。日生時者主父在，反背暗晦主父先克。`
  - (d) `余試之屢驗矣…`
  - (e) `先有本宮某星主刑克，又加惡殺的以刑克斷之，據理參詳，在乎人之自悟耳。`
- L819–845: the star entries. For example, L822 `太陽入廟無克，陷地克父` and L828 `太陰入廟無克，加羊陀火鈴克母`.
- L846 `鬥君過度…`

### What the text settles

1. **Sentence (e) is grammatically limited to adverse units.** Its protasis is `先有本宮某星主刑克` ("if a star of this palace already indicates 刑克"). The 惡殺 escalation `以刑克斷之` attaches only to entries that already read harm. **It does not reach any 無刑 / 無克 / 雙全 unit.** The generator's `why` text cites (e) against favourable readings. That is a misreading, and the text settles it.
2. **Sentences (b)–(c) are significator rules, not star-entry clauses.** (a) defines Sun = father and Moon = mother *as significators*. (b) keys harm to the significator being 陷. No palace locus is stated: `在陷宮` means "in a fallen palace", not "in this palace". (c) then **qualifies (b)** by birth time when both are 陷, and partly reverses it (day birth → father survives). (b) is therefore not a free-standing exclusion: it is conditional on grade (D-1, NOT adopted) and on day/night, and the source defines neither boundary.
3. **Internal tension.** The in-palace Sun and Moon entries (L822, L828) restate (b) for the palace itself. This *suggests*, but does not prove, that (b) is meant chart-wide. If it were in-palace only, L822 would just repeat it. (c)'s "both 陷" case is only coherent chart-wide, because both stars are rarely in Phụ Mẫu together: that happens only when Thái Dương and Thái Âm share the palace (Sửu/Mùi).

### Not settled: AWAITING OWNER (and D-1 in every case)

| Option | Reading | Effect | Units unlocked (12 where SECTION_SCOPE is the sole blocker) |
|---|---|---|---|
| P-A | (b)/(c) is a chart-wide significator arm on every non-adverse unit | Every unit UNRESOLVED until D-1 and a day/night boundary are adopted | 0 now |
| P-B | (b) binds only when Sun/Moon sit in Phụ Mẫu | Units with Sun/Moon in the palace stay UNRESOLVED (D-1). Others proceed | 10 (all except thien_dong+thai_am L825 and thai_am+thien_dong L828) |
| P-C | Preamble is doctrine only | Ignored | 12. **Risk: drops the 克父/克母 significator reading** |
| P-D | Conditional companion notice: (b)/(c) attributed to J2:818 and shown as UNRESOLVED (D-1) beside the unit, never as a certain prediction | Keeps both meanings | 12, if the owner accepts an UNRESOLVED kin notice |

Under every option the generator's citation of (e) should be removed. That is a correction to the research tool, not a release decision.

## 4. Units per option

Each unit below has SECTION_SCOPE as its sole blocker (from `D:\tb\out3\palace-matrix.json`).

Tử Tức (24): tu_vi L605 加左右昌曲有五人; tu_vi L606 加昌曲左右有貴子; thien_co L607 ×4 (巨門一人 / 天梁同在寅宮有二三人 / 在申宮女多男少只可一子 / 太陰同二三人); thai_duong L608 ×2 (巨門同三人, 太陰同五人); vu_khuc L609 ×2; thien_dong L610 ×3; liem_trinh L612 ×2 (廉貞一人, 天府同主貴子三人); thien_phu L613 ×4; tham_lang L616 ×2; cu_mon L617 ×2; thien_luong L620 天機同有二人.

Phụ Mẫu (12): tu_vi L819 ×3; thien_dong L825 ×2 (太陰同父母雙全 [P-B: still D-1], 天梁同無刑或退祖業); liem_trinh L826 天府同免刑; thien_phu L827 ×2; thai_am L828 天同同極美 [P-B: still D-1]; cu_mon L830; thien_tuong L831; pha_quan L835 (mixed: 克早離祖…免刑, so its adverse half must be kept).

Unlocking a unit only lets it into editorial review. Release still needs AI editorial verification and regression gates. Kin and fertility units keep their sensitivity flags. Counts such as `五人` and `只可一子` must never be shown as certain predictions.

## 5. Real-chart witnesses

`witnesses/generate.mjs` builds `witnesses/fixtures.json` (sha256 `11f27595…3576`); run it with `--check` to confirm the bytes. It uses the frozen 1152-chart grid (`832ede7a…b630`) and the production engine. On that grid:

- the six adverse stars are present in Tử Tức in 479 charts;
- Hóa Kỵ is in Tử Tức in 98;
- neither is present in 621;
- Sun or Moon is in Phụ Mẫu in 162.

Nine witnesses:

| Witness | Kind |
|---|---|
| Tử Tức Thiên Phủ solo, Hỏa Tinh present | **positive**: L601 fires under T-B/T-D |
| Tử Tức Thiên Phủ solo, six absent, no Kỵ | **unresolved**: absence of 殺 cannot be proven |
| Tử Tức (Thái Dương host), six absent, Hóa Kỵ present | **unresolved**: D-3 |
| Tử Tức Liêm Trinh+Thiên Phủ, Kình Dương present / six absent | positive / unresolved |
| Phụ Mẫu Thiên Phủ solo, Sun/Moon outside, day and night births | **negative** under P-B (not applicable); unresolved under P-A |
| Phụ Mẫu Tử Vi solo, Sun/Moon outside | negative under P-B |
| Phụ Mẫu Thái Âm+Thiên Đồng (Moon in palace) | **unresolved** under P-A and P-B (D-1) |

Limitations:

- Engine brightness labels appear only as context. D-1 is not adopted.
- Day/night uses clock hour 06–17. The source gives no boundary.
- No witness can be a true *negative* for L601 until 殺 and 忌 are defined. This is a substantive result, not a gap in the fixtures.

## 6. Policy checks

- The favourable meanings (counts, 貴子, 無刑, 雙全) and the adverse meanings (刑克, 克父/克母, 絕祀-class tails) are kept verbatim and attributed to the J2 line.
- No reading is softened, and none is made certain.
- No owner decision, reviewer, approval or source authentication is claimed.

## 7. Open item noted in review

L604 `專看刑殺守本宮無製化相生，必然絕祀。日生最怕太陰臨，夜生最怕太陽照，此星若在兒女宮方恐無兒` is a further section-wide conditional adverse sentence. It is luminary- and birth-time-qualified, scoped to the children palace by 此星若在兒女宮. The T-options above cover only L601. The owner's ruling should state whether it extends to L604 as well. Its 刑殺 operand is also undefined.

## 8. Review disclosure

Independent Opus domain review (agent a18bd086a31fa6165) returned PASS_WITH_NOTES. One required fix: L821 → L822. Two recommended fixes: the L612 tail wording, and adding L604. All three were applied in this revision. That was the only round.
