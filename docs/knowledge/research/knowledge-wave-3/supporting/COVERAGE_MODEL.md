# Supporting-star coverage model (research proposal)

**Status: proposal only.** Codex owns any schema, index, validator or metric (wave-2 H-S1). This model extends the wave-2 [SUPPORTING_STAR_COVERAGE_CONTRACT.md](../../knowledge-wave-2/SUPPORTING_STAR_COVERAGE_CONTRACT.md) and keeps its rules:

- coverage levels LOCATED, CONTEXTUAL, COMPARED, ABSENT_IN_PROFILE and NOT_APPLICABLE;
- cohost mentions belong to the host;
- temporal variants are separate;
- aliases are resolved by identity, not by spelling;
- supporting-star counts are never added to the 168 metric.

[coverage-model.example.json](coverage-model.example.json) has six rows that exercise the fields. **It is an example, not an index.**

## 1. Why the wave-2 unit needs more fields

Wave 3 found four things the star × relation × context unit cannot express.

1. **Placement depends on the profile.** The same relation can be feasible under one profile and not under another (天魁/天鉞 for 庚 and for 丙丁; the 長生 direction). A unit therefore has to state which profile's placement it is computed with.
2. **Some relations are impossible by construction.** Examples: 左右同宮 only at 丑/未; 魁鉞夾 only at 辰/戌; 劫空 opposite each other only on 寅申. A coverage count should neither reward nor penalise these.
3. **Some passages leave values undefined.** Examples: which of 寅/午 is 魁 for 辛; 魁鉞同行; 卯酉劫空臨. These undefined values need a slot. Otherwise a reader may fill them in from another profile.
4. **Review status differs per witness inside one unit.** The Ming reading can be AI-only while the Qing reading is a transcription of the same clause.

## 2. Proposed unit

**star identity × relation/context × source profile × governing passage**

| Field | Content | Rule |
| --- | --- | --- |
| `starIdentity` | one identity ID from SUPPORTING_STAR_SEMANTICS.json (e.g. `tiankong_hour`, not the string 天空) | One identity per unit. A pair relation (夾, 同宮) names both identities |
| `relation` | 守/坐, 同宮/同度/同垣, 夾, 拱/照/會, 沖/對, 臨限, 流, brightness | Use the source's own word and give its definition in `requiredConditions` |
| `context` | palace, branch, stem, hour/month, co-stars, layer (natal/temporal) | Temporal units never satisfy natal coverage |
| `sourceProfile` | MING_W1_AI, QING_QUANSHU, T1_TANBIEN, V1_DEPENDENT, IZTRO_MODERN | Never mix two profiles inside one unit |
| `governingPassage` | witness, locator, short verbatim excerpt, layer (verse/note) | The verse and its note are separate layers |
| `placementBinding` | the placement rule the unit is computed under, plus `sensitiveKnobs` (PROFILE_COMPATIBILITY knob names) | If a sensitive knob is CONFLICT, the unit is valid only for its own profile |
| `requiredConditions` | conditions stated by the passage | Nothing added from other profiles |
| `exclusions` | exceptions stated by the same passage or section (e.g. the 祿存 exception to 羊陀夾) | Section-level exceptions count; cross-section ones are linked, not copied |
| `outcomePolarity` | favourable / adverse / mixed / none, as the text says | A text claim, not a fact |
| `structuralFeasibility` | FEASIBLE, IMPOSSIBLE, or FEASIBLE_ONLY_IF … (derived) | Derived from `placementBinding`; marked as arithmetic |
| `unknownValues` | the fields the passage leaves undefined | Required (may be empty). Never filled from another profile |
| `reviewStatus` | per witness: AI_ONLY, TRANSCRIPTION, DEPENDENT, HUMAN_VERIFIED | Research never sets HUMAN_VERIFIED; `expertVerified` stays false |
| `level` | the wave-2 coverage level | unchanged |
| `fieldsFromPassage` | how many of the five core fields come from the passage itself: relation definition, branch/palace scope, conditions, exclusions, polarity | Completeness measure (§3) |

## 3. Measuring completeness

The measures are reported per star × profile, and never as one blended percentage.

1. **Denominator.** Fix it before counting, as in wave-2 §5: the palaces of the profile's per-palace sections that have the star, plus the relations named in the profile's own star section.
   - New: units whose `structuralFeasibility` is IMPOSSIBLE leave the denominator, like NOT_APPLICABLE.
   - New: FEASIBLE_ONLY_IF units stay in it, scoped to their condition.
2. **Level distribution.** Count units at each level. Report AI-only units separately from transcription units.
3. **Definition depth.** Report the mean `fieldsFromPassage` (out of 5) per star × profile. A star whose relations all come from bare verses scores low even if every one is located.
4. **Open values.** Count the `unknownValues` entries. A falling count means real progress. A rising count is acceptable when new passages are found.
5. **Profile sensitivity.** Count the units with at least one CONFLICT knob in `sensitiveKnobs`. These cannot be compared across profiles without an explicit note.

## 4. Scope suggestion

To cover first, in order:

1. **S1 stars** (wave-2 tier). They now have 全書 placement in hand, so `placementBinding` can be filled from the 全書 itself.
2. **S2: 左輔/右弼 and 天魁/天鉞.** The 卷五 relation clauses and geometry are recorded in SUPPORTING_STAR_SEMANTICS.
3. **The four 化**, as transformation identities attached to host stars, keyed by the stem-table profile (TU_HOA_VARIANT_MATRIX).

Do **not** extend this model to every minor star in the runtime. Many of them have no 全書 placement or meaning text (inventory §4). For those, ABSENT_IN_PROFILE is the honest result.

## 5. Example rows

| Row | Shows |
| --- | --- |
| EX-01M / EX-01Q 魁鉞夾 | one clause, two profiles, kept as two units. Under the Ming note (AI) the flank occurs at 辰 or 戌. Under Qing WS2 L52 as printed (丙丁 = 亥/戌) only 辰 is possible, so the placement binding changes feasibility |
| EX-02 左右同宮 | the Ming note is correct while the Qing note is garbled; `unknownValues` |
| EX-03 劫空 in 命 (半天折翅) | an identity binding (`tiankong_hour`); a sensitive knob (the name of the hour-placed 空) |
| EX-04 天馬 + 空亡 | different semantics across profiles (截路 vs Tuần/Triệt) |
| EX-05 化忌 at 卯 | a brightness unit; ABSENT_IN_PROFILE for T1 |
