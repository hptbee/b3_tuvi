# Supporting-star coverage contract (research proposal)

**Status: proposal only.** It does not extend `KNOWLEDGE_RECORD_INDEX.json`, add records, or change any schema, validator or metric. Adopting it needs an index-policy decision, and the engineering part is Codex's ([CODEX_ENGINEERING_HANDOFF.md](CODEX_ENGINEERING_HANDOFF.md) H-S1 to H-S4).

## 1. Why a separate contract

The canonical index measures 14 major stars × 12 palaces (165/168 contextual). Supporting stars behave differently:
- They are often defined by **relation** (夾, 會, 沖, 守照) rather than by palace.
- They hide **several identities** behind one short name (刑, 忌, 空, 祿).
- Some exist only as **temporal** (流) stars.
- The witnesses do not give every star an entry for every palace.

Folding them into the 168-cell metric would inflate it and mix incomparable things.

## 2. First coverage scope (proposed)

Scope is chosen by actual use: a star is in scope if it appears in B3's formation catalog, in the executable formula layer, or in the 全書 per-star sections. See [SUPPORTING_STAR_INVENTORY.md](SUPPORTING_STAR_INVENTORY.md) for the counts.

| Tier | Stars | Reason |
| --- | --- | --- |
| **S1** (first pilot) | 擎羊 Kình Dương, 陀羅 Đà La, 祿存 Lộc Tồn, 天馬 Thiên Mã, 火星 Hỏa Tinh, 鈴星 Linh Tinh, 地劫 Địa Kiếp, 天空/地空 (Thiên/Địa Không, as separate identities), 文昌 Văn Xương, 文曲 Văn Khúc | Used by 26 of the 37 catalog formations that have supporting-star operands (`combinations.json` required_stars). They have their own entries in 全書 卷五 (W1 冊2 frames 45–64) and W2 palace sections. |
| S2 | 左輔, 右弼, 天魁, 天鉞 | have 全書 entries; fewer formation uses; **no brightness in any witness** |
| S3 (temporal / other profile) | 化祿, 化權, 化科, 化忌 (researched in CP3 as Tứ Hóa); 太歲 / 長生 / 博士 rings; 天刑, 天姚, 華蓋, 紅鸞 … | ring and temporal identities need separate natal and 流 handling; several are T1-profile only |

## 3. Unit of research

The recommended unit is **star × relation × context**. It is neither star-only nor star × palace.

| Field | Content |
| --- | --- |
| `starIdentity` | one canonical identity. For example, the T1/engine Thiên Không (Thái Tuế + 1) must not be merged with the 全書 天空 until the latter's identity is settled. The 全書 天空 is *possibly* the hour-placed 地空: W2 quotes 天空 inside its 地空 entry, and one AI-only W1 gloss points to hour placement; see the collation. |
| `relation` | one of the TERMINOLOGY_STANDARD §3 relations: 守/坐 (in palace), 同宮/同度, 夾 (flank), 會/拱/照 (aspect, with the source's own wording), 沖 (opposite), 臨限 (in a hạn), 流 (annual) |
| `context` | palace (Mệnh, Thân, Tài …), branch, stem, brightness, co-stars, natal vs hạn |
| `witness` + `locator` + `excerpt` | as in the formation delta |
| `profile` | QING_QUANSHU / MING_PRINT / T1_PROFILE / V1_DEPENDENT / DAOZANG / MODERN |

## 4. What counts as coverage

| Level | Definition |
| --- | --- |
| **LOCATED** | an attributed passage names the star with a condition |
| **CONTEXTUAL** | LOCATED, plus the full condition (relation, palace or branch, qualifiers and exclusions) is recorded from the passage, with no gaps filled from another profile |
| **COMPARED** | CONTEXTUAL in at least two witness families, with differences recorded |
| **ABSENT_IN_PROFILE** | the profile's section for this star and context was searched and has no entry. The searched section is stated. |
| **NOT_APPLICABLE** | the relation is structurally impossible (e.g. 擎羊 at 寅/申/巳/亥) |

Rules carried over from the major-star contract:
1. A **cohost mention** (X同 under host Y) is indexed as an *interaction record of Y*, never as X's own entry.
2. **Temporal variants** (流羊, 流祿, 太歲 as a year star) are separate records with `relation: 流`. They never satisfy natal coverage.
3. **Aliases are deduplicated by identity, not by spelling.** 羊/刃/刑(化氣) → 擎羊 only when a same-source gloss says so (e.g. WS3:299 〔刑乃擎羊也〕). 刑 in 刑囚夾印 has **two incompatible glosses in the same Ming print**: 定貴局 〔天刑廉貞同臨身命〕 (WS1:835 = W1 C:47; 天刑, same palace, noble) and 太微賦註解 〔假如身命有天相却被羊貞夾之〕 (W1 C:115–116; 擎羊 flank, adverse). Keep one record per clause and profile; do not pick one referent.
4. **Unsupported cells** are represented explicitly as `ABSENT_IN_PROFILE` or `NOT_APPLICABLE`. They are never left blank and never filled from T1/V1 for a Quanshu profile.

## 5. Measuring completeness without inflating the 168 metric

- Report supporting-star coverage as its **own table**: per star, the number of (relation × context) records at each level, per profile.
- **Never add** supporting-star counts to the 165/168 figure.
- The denominator for a star is fixed **before** counting: (a) the palaces of every per-palace section of the profile that has an entry heading for that star (e.g. 卷二/卷四 palace sections), plus (b) the named relations listed in the profile's own star section. New passages found later raise the numerator only, unless they reveal a new section. `ABSENT_IN_PROFILE` cells count toward the denominator and are reported separately. `NOT_APPLICABLE` cells are excluded from it.
- Report AI-only witness readings (W1) separately from transcription-based ones until human verification exists.

## 6. Evidence needed for a complete S1 record

1. A Qing transcription passage *and* the W1 reading of the same line (or an explicit "not in W1 sections read").
2. The full clause with its interlinear note, keeping the verse and the note distinct.
3. Any T1/V1 rendering, marked as a separate profile or as dependent.
4. Structural feasibility checked (TERMINOLOGY_STANDARD §4).
5. Counter-passages from the same family.

## 7. Pilot

[SUPPORTING_STAR_DOSSIERS.md](SUPPORTING_STAR_DOSSIERS.md) applies this unit to the S1 stars as research dossiers. These are not index records.
