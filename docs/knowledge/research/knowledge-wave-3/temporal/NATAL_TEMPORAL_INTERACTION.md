# Natal–temporal interaction

Source-backed relations between natal chart content and temporal pointers. Calculation (where the pointer lands) is in [TEMPORAL_MATRIX.md](TEMPORAL_MATRIX.md) TC-rows. This file covers interpretation semantics only (TI-rows). No weight, score or precedence is invented. Outcome statements are historical text claims, not predictions.

`dependsOn`: **A** = formation semantics (Agent A); **B** = supporting-star identity, brightness or Tứ Hóa (Agent B).

## 1. Operand vocabulary used by the 全書 temporal chapters

| Operand | Source wording | Definition status | dependsOn |
|---|---|---|---|
| Hạn palace | 大限 / 小限 / 歲限 / 太歲 | Position: TC-01..20. **歲限 is undefined (TC-50).** Reading 1: 歲 = 太歲 and 限 = the limits (W1-I 35R c6–7 / IZ3 L141 list 大限, 小限 and 太歲 獨守 and then say 歲限俱凶則凶; IZ3 L166 separates 巳年 from 巳限). Reading 2: one annual pointer in a single palace (IZ3 L134 / W1-I 34L c6 歲限在丑宮; the 所忌訣 title 大小二限 names no 太歲). | — |
| Stars "in" the hạn palace | 宮分星纏 | Natal stars sitting in that palace. Whether 三方 stars also count is stated only for 太歲 (凡太歲看三方對照星辰, IZ3 L149). | B |
| 六殺 + 忌 | 擎羊陀羅火鈴空劫忌 (IZ3 L126–128) | Set named in the text. 空/劫 identity (天空 vs 地空) is disposition B4D06, still open. 忌 = natal 化忌 (no annual 忌 exists, U-01). | B |
| Brightness | 廟旺得地 / 陷地 / 入廟 / 不入廟 | Grade scale undefined (wave-2 brightness matrix §E2). | B |
| 吉星 | 紫微天府天同太陽太陰昌曲祿存 (IZ3 L130) and 左右昌曲 (L132) | Listed in this chapter; a general 吉 roster is disposition B4D05, open. | B |
| 南斗 / 北斗 | 論行限分南北斗 | Membership differs between 全書 and T1 (wave-2 §4). | B |
| 流羊 / 流陀 | TC-22..26 | Example-level for the 全書. | — |
| 天傷 / 天使 | TC-44 | Natal-fixed: Mệnh +5 / Mệnh −5. | — |
| 飛天三殺 | TC-31/32 | Triad per year; no single palace per star. | — |
| Birth-year branch / stem | 子命, 癸生人, 庚年生人 | Natal input. | — |

## 2. Relations

| ID | Relation | Natal side | Temporal side | Semantics (as written) | Modifiers | Exclusions / rescue | Rows | dependsOn |
|---|---|---|---|---|---|---|---|---|
| NT-01 | Hạn palace quality | stars in the palace, their brightness | 大限 palace | all 吉 + 廟旺 + no 六殺 → ten quiet years; 六殺/忌 present → mixed; 陷 + 六殺 + 流年惡殺 + 小限凶殺 → 官災死亡 | 大限將出: 吉眾 vs 吉少 | — | TI-01 | B |
| NT-02 | Branch class × star class | stars in the palace | 大限 branch | 寅申巳亥子午 + named 吉 stars → prosperity; 辰戌丑未卯酉 + named 凶 stars → ruin | 左右昌曲 adds rank/children/wealth by social role | — | TI-02 | B |
| NT-03 | Flank (夾) of the hạn palace | 天傷/天使 (natal-fixed), 劫空, 羊陀 | 大小限 / 太歲 palace | danger when the hạn palace is flanked | 羊陀 冲照 also counts | rescue by a natal 命 star (NT-04) | TI-03 | B |
| NT-03a | 傷使夾 position (derived) | 天傷 = Mệnh+5, 天使 = Mệnh−5 | 歲限 palace | the flank is possible only when the hạn palace is the natal 遷移 palace (Mệnh+6) | — | — | TI-04 (IH-arithmetic) | — |
| NT-04 | Natal rescue | 紫微 / 天同 / 天梁 / 貪狼 sitting Mệnh | any danger in NT-03 | 可解 | — | — | TI-05 | A |
| NT-05 | Layer reading order | — | 大限, 小限, 太歲 | read each alone, then pairs, then 太歲 冲 limits and 冲 羊陀七殺; 歲限俱凶則凶 | — | — | TI-08 | — |
| NT-06 | Natal moderates hạn | Mệnh in a strong palace | weak hạn palace | 未必為災 / 必能降福 | — | — | TI-10 | B |
| NT-07 | Taboo gate | birth-year branch taboo | 太歲 / 二限 凶 | harm only when both hold | — | — | TI-11 + TI-15 | — |
| NT-08 | Birth branch × hạn branch | birth-year branch | 歲限 branch | 所忌訣 list (e.g. 子 → 寅申, also 子午 冲) | some lines add 火鈴, 羊陀, 七殺 | variants 未 酉亥/酉戌, closing 陀/蛇 | TI-15, TI-16 | B (star lines only) |
| NT-09 | 羊陀疊並 | natal 擎羊 opposite Mệnh (冲合) | 流羊 + 流陀 | named configuration, adverse | 太歲二限臨此地 → 十生九死 (verse) | — | TI-13 | B |
| NT-10 | 七殺重逢 | natal 七殺 守照 in the Mệnh triad | 流羊/流陀 冲照 | 為禍最毒 | 入廟 → lighter; 陷 + 忌, 卯酉 擎羊 → worse; 午生人不利 | 七殺逢吉曜眾 → 轉兇化吉; 紫微天相祿存三合拱照 → 可解 | TI-14 | A, B |
| NT-11 | 太歲 in Mệnh | Mệnh branch, birth stem | 太歲 branch = Mệnh branch | 禍福尤緊; 癸生人逢吉則吉逢兇則兇 | birth stem | — | TI-28 | B |
| NT-12 | 太歲 meets killers | 天傷/天使 (natal), 羊陀火鈴空劫忌 (natal) | 太歲 palace; 奏書/將軍/直符 (annual) | one or two → loss, illness | 歲限犯重 + 忌 → worse by social role | 惡殺 不得地 → passing storm | TI-07 | B |
| NT-13 | 南北斗 timing | star membership | 大限 halves, 小限 halves | 北斗 first half, 南斗 second half; 陽男陰女 南斗為福, 陰男陽女 北斗為福 | — | — | TI-23 | B |
| NT-14 | Natal 化 met in a hạn | natal 化祿/權/科/忌 | 大限 / 小限 | e.g. 化忌: 小限 one bad year, 大限 ten years of regret | — | 紫府昌曲左右魁鉞 扶救 → 災少 (WS2 l.1311) | TI-21 | B |
| NT-15 | 斗君 monthly | natal palace function | 斗君 palace that month | palace-specific readings (兄弟 和睦, 財 發財, …) | — | — | TI-22 | B |
| NT-16 | 天傷 in the limit with 太歲 | 天傷 (natal) | 二限 + 太歲 | needs many 吉; no main star + 羊火巨機 → 官災 etc. | — | — | TI-27 | B |
| NT-17 | Element × trigram | element of the person (undefined: 納音 or 局) | hạn palace trigram | 金人遇坎 etc. | — | 縱然吉曜相逢照 still 官災 | TI-17 | — |
| NT-18 | Limit-scoped formation clauses | natal stars of a palace | 大限 / 小限 / 太歲 / 歲限 | the clause fires when the pointer occupies that palace (detail in §5) | profile-specific pointer | — | TI-32 | A, B |
| NT-19 | Day/night birth | birth hour | — | 晝生 / 夜生人合局 qualifiers | hours undefined in every witness (TC-51) | — | TC-51 | A |

## 3. Direction of influence

Every 全書 relation above runs **natal → temporal**: natal content qualifies how a temporal pointer is read (NT-01..16). No passage derives natal character from a temporal pointer. The only places where natal and annual **star** layers are combined into one named configuration are NT-09 (羊陀疊並) and NT-10 (七殺重逢), and both need the annual 流羊/流陀 rule, which is example-level in the 全書 (U-08).

## 4. Where T1 differs

- T1 ranks hạn layers (a good decade absorbs a bad year, TI-09) and ranks hạn above Mệnh/Thân in places, while the 全書 gives only a reading order (NT-05) and leans natal (NT-06). These are profile differences.
- T1 adds a majority rule for the hạn palace, an element chain (TI-24) and per-star hạn notes using natal Hóa (TI-25). None is in the 全書.
- T1 treats Tuần/Triệt as 北斗 for the half-period timing (T1 p.254 §3.1: "phải nhận định như Bắc Đẩu tinh"); the 全書 does not. Separately, T1 p.267 §3.3 lets Tuần/Triệt reverse the child-sex reading of Nam/Bắc Đẩu in a tiểu hạn (excluded, TI-30).

## 5. Limit-scoped formation clauses (answer to Agent A, item b)

| Formation | Text | Natal side | Pointer | Witness status |
|---|---|---|---|---|
| combo_21 鈴昌陀武 | 限至投河; W1 note: 此四星交會辰戌二宮…二限行至辰戌最忌…如四星在辰戌坐命亦然 | the four stars meet in 辰 or 戌 | either 大限 or 小限 reaching that palace; natal Mệnh there also counts | Qing WS1 l.583 has only 限至; the definition is W1-G f48R c10 (AI) |
| combo_27 巨火擎羊 | W1-G: 此三星坐守身命大小二限又逢惡殺; W1-E: …防[?]逢惡限; IZ3 L439: …陀逢惡曜 | the stars sit 身命 | 大小二限 meeting 惡殺 (Ming 卷二 note, AI); Ming 卷五 惡限; Qing 惡曜 is a star condition with no limit | variant (HW3-A-08) |
| combo_25 祿逢沖破 | W1-C: 如限步到於祿位凶星同聚亦以為凶也 | natal 祿 in 身命官 or 三合, broken by 忌 | 限步 (unspecified which) reaching the palace of the natal 祿 where 凶 stars gather | W1-C L75 (AI) only |
| combo_24 羊陀夾忌 | IZ3 L476: 命歲兇; W1-E L138–139: 命歲二限行至此亦凶 | 忌 in Mệnh flanked by 羊/陀 | Ming: Mệnh, 歲 and the two limits reaching the flanked palace; Qing: 命歲 only | variant |
| combo_57 劫空夾命 | IZ3 L532: 歲限行到亦兇 | 劫/空 flank a palace | 歲限 (undefined, TC-50) reaching the flanked palace | Qing |

Rule of evaluation common to all rows: test the natal stars of the palace the pointer occupies; do not move natal stars. Which palace the pointer occupies in a given year is profile-specific: under the 全書 profile 大限 has no ages and 小限 no age on the anchor, so a year cannot be assigned; T1 method 1, IZTRO and the runtime label use Mệnh-start Cục ages and age 1 at the 小限 anchor. The same chart can therefore satisfy a clause in different years in different profiles.

## 6. What blocks modelling

1. Rosters (B, Checkpoint 3 positions): 四殺 = 羊陀火鈴 with 劫空 outside, AGREED for the 卷五 notes; 全書 天空 = the hour star (WS2 l.86–90), AGREED for placement, Ming half pending HW3-B-02; the generic 殺 of 無殺/加殺 clauses and the 吉 roster remain open (A cross-domain item 1); no source defines the brightness grade scale; 南北斗 labels exist per star in W1-K (AI) but dual-membership stars have no timing rule.
2. Formation identity where a relation names a configuration (NT-04 rescue stars sitting Mệnh, NT-10 七殺 in the triad) — A.
3. The 流祿 rule is example-level, so NT-09 and NT-10 cannot be computed for the 全書 profile without adopting T1's table, which would mix profiles.
4. No weights anywhere. Any numeric combination would be an invention.
