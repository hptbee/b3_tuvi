# Natal leap-month and late-Tý authority

**Full leap-birth and 23:00 natal goldens remain NOT_VERIFIED.** The bounded gain is an explicit separation of source-supported anchor geometry, modern software policy, and unsupported historical turnover rules. Nine conditional partial controls are available in [q2-controls.json](q2-controls.json); none adds a full natal golden or a unique star-instance placement. Source records, exact excerpts, hashes, acquisition times and family limits are in [q2-sources.json](q2-sources.json).

## Source authority and bounded search

T1 is Vân Đằng Thái Thứ Lang, *Tử Vi đẩu số tân biên*, the 277-page modern retype bearing a 1956 cover, SHA256 `941b104504dd552fe967354759da1683dda30a529aa59a8e570b05727f5b4458`. The artifact is not an authenticated original printing. This author freshly inspected rendered pp6–7 and replayed their text extraction from the pinned PDF. Section4 gives **“23 giờ - 1 giờ Tý”** and “21 giờ - 23 giờ Hợi”; §5 counts from Dần/month1 forward to birth month, then backward from Tý to birth hour; §6 uses the same month anchor and counts hour forward for Thân. These passages establish branch-hour and anchor geometry. They do not specify leap-half treatment, whether day15 belongs to the first half, or whether year/month/day advance at23:00. The earlier N bounded negative leap-text finding is preserved; absence in this working text does not prove absence in other editions.

The available classical-attributed Qing/iztro *卷三*, “論人生時要審的確”, reads:

> 如人生子亥二時最難定，準要仔細推祥，如子時有十刻，上午刻屬昨夜亥時，下午刻屬今日子時，如天氣陰雨之際，必須羅經以定真確時候，若差訛則命不準矣。

The exact transcription is retained, including **上午刻/下午刻**. It is text-only, not a visually verified original scan. The wording cannot safely be silently repaired to 上五刻/下五刻. This warns that 子/亥 identification is difficult; it supplies no reproducible modern civil/lunar/year rollover mapping. Local 卷二/卷三 keyword searches did not recover a relevant leap rule. A “晚子貴” hit in a child/palace passage is not “late-Zi hour” authority. The traditional attribution does not authenticate this modern transcription.

Modern iztro prose, pinned to docs revision `c409841b3fdf19221adad6f075cf969fa6514fa2`, *learn/basis.md* “十二时辰”, distinguishes **早子时00:00～01:00** and **晚子时23:00～00:00**. Fresh main-branch bytes were verified equal to an exact-revision fetch. Those definitions alone do not decide natal date or year turnover. iztro prose, Qing material hosted/transcribed through iztro, and iztro software must not be counted as three independent authorities.

The existing pinned modern software revision `2f00e2ab0c80b1632e55bc362f2ae26e121245cb` has a more precise operational statement, in *src/utils/index.ts*:

> 比如 闰二月 时，fixLeap 为 true 时 闰二月十五(含)前
> 的月份按二月算，之后的按三月算

The literal condition is `isLeap && fixLeap && lunarDay > 15 && timeIndex !== 12`. This independently establishes what that **named helper** implements: day15 stays in month2; day16 moves to month3 only when leap adjustment is enabled and the raw time index is not12. It is software-defined policy, not classical authority. Its `timeToIndex` maps civil00:00 to0 and23:00 to12; its day-index helper increments the day operand for12. The lower-level helper does not establish that a full astrolabe advances year/month/day as one tuple. A configurable caller may remap index12 to0; controls therefore never claim a full modern late-Zi chart.

No authenticated earlier edition or independently attributable historical leap-half passage was recovered in this bounded local/text-and-modern-doc search. The unresolved question is retained rather than filled with implementation consensus.

## Independent conditional witnesses

Use the existing N published-astronomy UTC+7 controls: April4/5/6,2023 are leap2/day14/15/16; January21/22,2023 are lunar2022/12/30 and2023/1/1 under the civil-date calendar. The prior DE441 oracle has disclosed astronomical ancestry shared with production; these are independent calendar derivations, not a newly independent observational instrument. Calendar conversion does not select a natal policy.

In Tý=0, Sửu=1, …, Hợi=11 order, T1 gives `base = 2+(effectiveMonth−1) mod12`, `Mệnh = base−hour mod12`, `Thân = base+hour mod12`. Inclusive Dần/month1 and Tý/hour0 are explicit. These source recalculations were recorded before inspecting new runtime outputs. Prior N narrative already reveals some same coordinates, so they are not represented as a new blind experiment.

| Real calendar control | Supplied effective-month policy | Hour branch | Conditional Mệnh / Thân |
|---|---|---|---|
| April4 day14,06:00 | month2 | Mão3 | Tý0 / Ngọ6 |
| April5 day15,06:00 | month2; modern helper `>15` | Mão3 | Tý0 / Ngọ6 |
| April5 day15,06:00 | month3; existing product `>=15` hypothesis | Mão3 | Sửu1 / Mùi7 |
| April6 day16,06:00 | month3 | Mão3 | Sửu1 / Mùi7 |
| April6 day16,23:00 | month2; raw modern helper index12 only | Tý0 | Mão3 / Mão3 |
| January21,22:00 | month12 | Hợi11 | Dần2 / Tý0 |
| January21,23:00 | retain lunar2022/12/30, month12 hypothesis | Tý0 | Sửu1 / Sửu1 |
| January21,23:00 | advance whole tuple to2023/1/1 hypothesis | Tý0 | Dần2 / Dần2 |
| January22,00:00 | month1 | Tý0 | Dần2 / Dần2 |

The extra April6 23:00 hour is a conditional projection on the already verified calendar date, not an additional independently sourced birth record. The January21 “advance whole tuple” row is an explicitly hypothetical alternative, not an assertion that all early-day-turnover schools advance every operand. A different source might advance day while retaining month/year; no such profile is assumed or collapsed into this row. Jan21 23:00 and Jan22 00:00 share the Tý branch yet can have different month/day/year operands.

The day14 and16 controls bracket day15; day15 is the discriminator. Inverting branch order changes the April4 anchor pair and must fail. Omitting effective month or hour is INPUT_NOT_EVALUABLE. An unspecified natal leap/day profile cannot acquire a full golden by matching a calendar date or Cục. A Chinese-calendar API is not automatically interchangeable with the named UTC+7 oracle; a raw13-slot late-Zi index is not a natal branch index.

## Golden readiness and engineering boundary

A full leap golden needs a source-authenticated or explicitly accepted named natal profile stating: effective month before/after the exact day15 boundary, hour dependence, retained versus adjusted lunar day for day-driven stars, year treatment at a wrap, and complete source-derived positions for all required star identities. A full late-Tý golden additionally needs an operational rule for each civil date, lunar day, placement month and birth-year operand at23:00 across month-end/Tết, with calendar timezone/meridian and caller hour API pinned. Source-complete main-star day/Cục controls and the remaining Thiên Quý/default-source discrepancies must also be resolved or explicitly scoped. These inputs currently lack that full chain.

- **A — ready for review:** conditional T1 Mệnh/Thân witnesses and raw modern helper behavior, with source and calendar profiles carried separately.
- **B — owner decision required:** choose or retain an explicitly named day15/late-Tý convention; this packet chooses none and changes no A9 decision.
- **C — more research:** authenticated leap-half and operational23:00 source passages, including the ambiguous Qing wording.
- **E — no runtime change justified:** software disagreement alone does not establish that either default is erroneous.

P2/P3/P4/P5/P7 can only consume these as partial profile-bound anchor evidence. Different Mệnh/Thân changes function-palace identities; year/month/day changes can affect Cục, stem/branch stars, main stars, and day/hour stars. Carry `calendarProfile`, natal policy, input revision, source rule and hour representation together. No independent full-chart acceptance, interpretation predicate approval, canonical school selection, or release follows. Runtime function/structured consumer enumeration belongs to the separate engineering handoff; no engine output was used as an expectation here.
