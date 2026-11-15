# OD-D7: temporal profiles (Đại Vận, Tiểu Vận, Lưu Niên / Thái Tuế, period Tứ Hóa) — DRAFT decision package

| Field | Value |
| --- | --- |
| **Decision status** | **DRAFT — OWNER_ADOPTION_REQUIRED.** Nothing in this file is adopted. It records no owner decision and changes no runtime value. |
| Prepared by | M7 workstream F agent (Claude, model `claude-opus-5-5`, self-reported), branch `m7/temporal-increment-2` from `main` `3b47f537` |
| Prepared on | 2026-11-15 |
| Roadmap item | [TUVI_INTERPRETATION_ROADMAP_V3](TUVI_INTERPRETATION_ROADMAP_V3.md) §5 D-7; [CURRENT_STATUS](CURRENT_STATUS.md) F-09, F-10, F-12, F-24, F-25 |
| Canonical options | [OWNER_DECISION_OPTIONS D-7](../knowledge/research/v3-domain-rulings-p1/OWNER_DECISION_OPTIONS.md#d-7-temporal-profiles) (D7-A calculation only, recommended; D7-B named modern profiles); refined by [D7_DECISION_BRIEF](../knowledge/research/v3-p7-temporal-domain/D7_DECISION_BRIEF.md) |
| Profile evidence | [CLASSICAL_MODERN_PROFILE_COMPARISON](../knowledge/research/v3-p7-temporal-domain/CLASSICAL_MODERN_PROFILE_COMPARISON.md), [sources.authored.json](../knowledge/research/v3-p7-temporal-domain/sources.authored.json), [RESEARCH_GAPS](../knowledge/research/v3-p7-temporal-domain/RESEARCH_GAPS.md) |
| Runtime it would affect | `TEMPORAL_CONVENTIONS` in `backend/src/knowledge/semantics/interpretationV3/temporalEvaluation.js` ([contract](../engineering/INTERPRETATION_M7_TEMPORAL_EVALUATION.md)) |

This package was prepared at the request of a delegating agent. That request is **not** an owner decision. The package recommends only. It does not authenticate a source, verify a reading, clear rights, adopt a profile or release any text. D-7 stays OPEN until an owner decision record exists.

## 1. Labels

| Label | Meaning |
| --- | --- |
| `SOURCE_FACT` | Read from a committed source text or frozen research record at the locator given |
| `RUNTIME_FACT` | What the code on `main` `3b47f537` does today |
| `DOMAIN_RECOMMENDATION` | This package's reading of the evidence. Not binding |
| `OWNER_ADOPTION_REQUIRED` | Would change a convention's `adoption` value or what a user is shown |
| `BLOCKED` | Cannot be decided from the evidence in the repository; the missing input is named |

## 2. How an adoption would reach the runtime

`temporalEvaluation.js` resolves a layer only when a SUPPORTED candidate's convention has `adoption: 'OWNER_ADOPTED'` and all adopted candidates agree on the branch (`RUNTIME_FACT`). Today only `CALENDAR_B3_VIETNAMESE_UTC7_V1` and `TIMEZONE_ASIA_HO_CHI_MINH` are owner-adopted, so every temporal layer is UNRESOLVED.

An owner adoption would take effect only through a separate reviewed PR that:
1. cites the owner decision record;
2. changes the `adoption` value of the named convention ids and nothing else;
3. updates the tests that currently assert "no `RESOLVED` value anywhere" (`backend/test/temporalEvaluation.test.mjs`, `temporalNatalOverlay.test.mjs`) to the adopted scope.

Even then, a RESOLVED layer is a **resolved position**, not a reading. Period prose still needs a released, source-grounded temporal clause (P7-T01/T05 are `PROPOSED_NOT_ADOPTED`, execution `NONE`) and its own editorial and publication gates. Natal readings cited on a period palace stay natal citations.

## 3. Layer by layer

### 3.1 Đại Vận (Đại hạn)

| Option | School and rule | Repo evidence (locator) | Runtime | Effect in `temporalEvaluation` if adopted |
| --- | --- | --- | --- | --- |
| **DV-1 Classical Toàn Thư** | Start one palace from Mệnh: yang male / yin female forward from the palace before Mệnh (Phụ Mẫu); yin male / yang female reverse from the palace after (Huynh Đệ). Start age = Cục number; ten years per palace; direction by birth-year polarity × sex | `SOURCE_FACT`: Q-LIMITS `docs/knowledge/research/fortune/ziwei-quanshu-juan2-limits.txt` L6–7; W1-MAJOR `knowledge-wave-2/w1-transcriptions/w1_juan3_K.txt` L77–79. Start age is **classical-implied** from W1 volume-6 example charts, a single AI image read (`START_AGE_FROM_UNVERIFIED_AI_READ`, U-04); ten years only implied (U-05); yin/yang not defined in the text. Spec: [CLASSICAL_DAI_HAN_V1](../engineering/time/CLASSICAL_DAI_HAN_V1.md) | `quanshu-classical-major-v1` (`time/classicalMajor.js`); refuses natal leap days 1–14 | `DAI_VAN_CLASSICAL_QUANSHU` → OWNER_ADOPTED: `DAI_VAN` RESOLVED at the classical branch. No decade stem or Tứ Hóa (the profile defines none) |
| **DV-2 Tân Biên, Mệnh start** | Write the Cục number at Mệnh; yang male / yin female forward, yin male / yang female reverse; add ten per palace. T1 calls this the usual method | `SOURCE_FACT`: T1-DAIHAN `v3-f01-independent-placement-audit/evidence/t1-calculation-spans.txt` L52–71 (retypeset text, page images not checked) | **None** (`P7-C-T1-MENH`, runtimeId null) | Not evaluable until a T1 runtime is built. The arithmetic equals DV-4, but arithmetic agreement never aliases a source (temporal context V1 rule) |
| **DV-3 Tân Biên, adjacent start** | T1's second method (reverse example starts at Huynh Đệ). The forward Phụ Mẫu start comes from Toàn Thư and is not attributed to T1 | `SOURCE_FACT`: same T1 span; Q-LIMITS | **None** (`P7-C-T1-ADJACENT`) | Not evaluable until implemented |
| **DV-4 iztro (modern software)** | Mệnh start, Cục start age, ten years, year polarity × sex | `SOURCE_FACT`: software pin `iztro@2f00e2ab0c80b1632e55bc362f2ae26e121245cb`; [MODERN_MAJOR_PROFILE](../tuvi/MODERN_MAJOR_PROFILE.md). Software equivalence is not classical evidence | `iztro-pinned-menh-cuc-decadal` (`time/modernMajor.js`), plus `-stem` and `-mutagen` | `DAI_VAN_MODERN_IZTRO` → OWNER_ADOPTED: `DAI_VAN` RESOLVED at the modern branch |
| **DV-5 Parallel, no single profile** | Keep DV-1 and DV-4 side by side as named candidates | as above | already the current behaviour | No change: `PROFILE_DISAGREEMENT` stays visible. Adopting both DV-1 and DV-4 resolves nothing where they differ, by design (`ADOPTED_PROFILES_DISAGREE`) |

DV-1 and DV-4 differ by exactly one palace in their start, so they disagree on every decade (`SOURCE_FACT`, [comparison](../knowledge/research/v3-p7-temporal-domain/CLASSICAL_MODERN_PROFILE_COMPARISON.md)). Both share an open childhood question: a nominal age below the Cục number has no decade (`before_first_period`), and the childhood handover is unresolved.

### 3.2 Tiểu Vận (Tiểu hạn)

| Option | Rule | Evidence | Runtime | Effect if adopted |
| --- | --- | --- | --- | --- |
| **TV-1 Classical Toàn Thư** | Start by birth-year triad (Dần-Ngọ-Tuất at Thìn, Thân-Tý-Thìn at Tuất, Tị-Dậu-Sửu at Mùi, Hợi-Mão-Mùi at Sửu). Male forward, female reverse, regardless of yin/yang | `SOURCE_FACT`: Q-LIMITS L9–10; W1-MINOR `w1_juan3_K.txt` L82–88. Age at the start palace is only implied (age 1, consistent with four W1 charts, one AI read). The childhood limit and its handover are undefined (U-12) | **None** | Not evaluable (`TIEU_VAN_CLASSICAL` BLOCKED) |
| **TV-2 Tân Biên** | Same triad starts and sex direction; T1 names the year pointer "lưu niên tiểu hạn". Childhood to 12 / adult from 13 is a separate application question | `SOURCE_FACT`: T1-TIEUHAN `t1-calculation-spans.txt` L73–88 | **None** (`P7-C-MINOR-T1`) | Not evaluable until implemented |
| **TV-3 iztro** | Same triads, sex direction, age 1 at the start palace, ages 1–120 | Software pin; [MODERN_MINOR_PROFILE](../tuvi/MODERN_MINOR_PROFILE.md) | `iztro-pinned-age1-sex-triad` (`time/modernMinor.js`) | `TIEU_VAN_MODERN_IZTRO` → OWNER_ADOPTED: `TIEU_VAN` RESOLVED |

All three agree on starts and direction; they differ on the stated age at start and on childhood. No childhood reading is authorized under any option.

### 3.3 Lưu Niên and the Thái Tuế palace

| Option | Definition | Evidence | Runtime | Effect if adopted |
| --- | --- | --- | --- | --- |
| **LN-1 Thái Tuế year-branch pointer (Toàn Thư)** | In a year whose branch is X, Thái Tuế stands in the natal palace of branch X. No function rotation | `SOURCE_FACT`: Q-HEADINGS `juan3-palace/tai-ziwei-fubi-candidate/derived-juan3.txt` L175–244 (twelve year-branch headings); Q-TAISUI L148–149; W1-TAISUI `w1_juan5a_I.txt` L154–157; Qing anchors `ws2-1963110.txt` L59, L65. Assessed SUPPORTED as a pointer (TSV-01, [TEMPORAL_SOURCE_VALIDATION_V2](../engineering/TEMPORAL_SOURCE_VALIDATION_V2.md)) | `quanshu-ming-qing-year-branch-palace-v1` (`time/temporalStructure.js`) | `LUU_THAI_TUE_QUANSHU_YEAR_BRANCH` → OWNER_ADOPTED: `LUU_THAI_TUE` RESOLVED. `LUU_NIEN` stays UNRESOLVED (`LUU_THAI_TUE_POINTER_IS_NOT_GENERIC_LUU_NIEN`) |
| **LN-2 Tân Biên "lưu niên tiểu hạn"** | T1 uses "lưu niên" for the Tiểu hạn year pointer (§3.2), not for a separate annual palace | `SOURCE_FACT`: T1-TIEUHAN heading 10.3 | covered by TV-2/TV-3 | Would make `LUU_NIEN` an alias of `TIEU_VAN`. **Not recommended**: it merges two layers that Toàn Thư keeps distinct (the year headings put Thái Tuế "with Tiểu hạn" in one palace) |
| **LN-3 Lưu niên Mệnh rotation (modern practice)** | Re-label the twelve function palaces from the year-branch palace | No witness in the repository (TSV-03, `FLOW_YEAR_MENH_ROTATION_NOT_SOURCED`) | none | `BLOCKED` |
| **LN-4 Trung Châu variant** | Reported to place Thái Tuế differently | Unverified; no committed witness (TSV-02, `SCHOOL_VARIANT_UNVERIFIED`) | none | `BLOCKED` |

Year boundary: the runtime uses Tết (engine convention, E-A9-03); Lập Xuân is a real alternative (about 2% of civil days differ, A9 measurement). P7-T01 still needs an explicit Tết/Lập Xuân choice (E-4b). Adopting LN-1 as a pointer does not settle E-4b for clause use.

### 3.4 Period Tứ Hóa

| Option | Rule | Evidence | Runtime | Effect if adopted |
| --- | --- | --- | --- | --- |
| **TH-1 Annual Tứ Hóa from the viewing-year stem** | Apply a natal Hóa table to the viewing-year stem | `SOURCE_FACT`: the table is headed "by birth-year stem" (W1-K L51, ws2 L21; TC-45/46/48); no witness applies it to a year stem (U-01, TSV-26) | none | `BLOCKED`. Would also need D-3 (no table chosen, [OD_D3_TUHOA_DECISION](OD_D3_TUHOA_DECISION.md)) |
| **TH-2 Decade Tứ Hóa (iztro)** | Decade stem from the decade palace, then the natal table | Software pin only; the classical profile defines no decade stem (MODERN_PRACTICE_ONLY) | `iztro-pinned-menh-cuc-decadal-mutagen` | `DAI_VAN_TU_HOA_MODERN_IZTRO` → OWNER_ADOPTED would make `DAI_VAN_TU_HOA` resolvable, but only if DV-4 is also adopted (it is cross-checked against the modern decade branch) |
| **TH-3 Keep both unresolved** | — | — | current | No change |

Table variants matter for both: the research tables disagree on Canh Khoa/Kỵ, Tân Quyền and Nhâm Khoa ([TU_HOA_VARIANT_MATRIX](../knowledge/research/knowledge-wave-3/supporting/TU_HOA_VARIANT_MATRIX.json), [D-3 matrix](../knowledge/research/v3-d3-tuhoa-authority/MATRIX.md)). The runtime already reports `TU_HOA_SCHOOL_TABLE_VARIANT` whenever a decade or viewing stem hits one of those cells. D-7 cannot resolve D-3.

### 3.5 Annual stars (for completeness)

| Item | Evidence | Status |
| --- | --- | --- |
| Thiên Mã, Tân Biên | T1-ANNUAL `v3-p7-temporal-domain/evidence/t1-annual-spans.txt` L1–68; P7-T05 | Proposed (`ANNUAL_THIEN_MA_T1`). Adoption would need the T05 contract too |
| Thiên Đức / Nguyệt Đức | Q-ANNUAL `ziwei-quanshu-juan2-annual-stars.txt` L5–13; the forward direction is an engineering convention after reviewer disagreement ([TIME_ANALYSIS_STATUS §3.9](../engineering/TIME_ANALYSIS_STATUS.md)) | `NOT_ADOPTED`; needs a direction ruling first |
| Lưu Lộc / Kình / Đà, Tang Môn group | Toàn Thư gives examples only (U-08) and leaves the count open (U-07). T1-ANNUAL states offsets but has no runtime | `BLOCKED` (Toàn Thư); T1 not implemented |

## 4. Recommended minimal adoption set (`DOMAIN_RECOMMENDATION`)

1. **Keep D7-A for meaning.** Adopt no period interpretation profile. No layer becomes a reading, and no period claim is shown as a life event or a date (the runtime already refuses dated-event text, `DATED_EVENT_CLAIM_REFUSED`).
2. **MIN-1, calculation scope only: LN-1** (`LUU_THAI_TUE_QUANSHU_YEAR_BRANCH`). This is the strongest temporal evidence in the repository: twelve headings in two witnesses plus Qing anchors, assessed SUPPORTED as a pointer, with no competing source-backed variant. It would resolve `LUU_THAI_TUE` only. It would not resolve `LUU_NIEN`, rotate functions or settle E-4b.
3. **Đại Vận and Tiểu Vận: adopt no single profile now; keep DV-5 (parallel named candidates).** DV-1's start age rests on one unverified AI read (RESEARCH_GAPS priority 1: re-read W1 volume-6 frames 103R/L, 100R/L, 102R/L, 105R, 118L and the 101R anomaly). DV-4 is software only. Re-open after that re-read. Until then the disagreement stays visible.
4. **Keep TH-1 BLOCKED, and leave TH-2 unadopted.** Revisit TH-2 only together with DV-4, and never as classical.
5. **Do not adopt LN-2, LN-3 or LN-4.**

Expected effect of MIN-1 alone (`RUNTIME_FACT` once switched): `LUU_THAI_TUE` RESOLVED on supported dated views, with its pointer RESOLVED in overlays. Every other layer, transformation and annual star stays UNRESOLVED. Prose stays gap markers. Natal citations on the Thái Tuế palace stay natal.

## 5. What the owner would need to record

For each adopted id: the exact convention id from `TEMPORAL_CONVENTIONS`, its scope (calculation-only or calculation plus meaning), the evidence digest relied on, and an explicit statement that it does not authenticate the source or clear rights. Follow the lightweight decision procedure in AGENTS.md (owner instruction in an issue or PR, then a reviewable PR with the record, the pins and validation). Nothing here pre-fills that record.

## 6. BLOCKED inputs

- Human re-read of the W1 volume-6 example frames (DV-1 start age; TV-1 age at start).
- Any witness for annual-stem Tứ Hóa (U-01), lưu niên Mệnh rotation (TSV-03) or the Trung Châu variant (TSV-02).
- Reviewer ruling on the Thiên Đức / Nguyệt Đức direction.
- D-3 table choice (separate decision) before any Hóa-keyed period use.
- P7-T01 E-6 / D-T01-4, E-3b, E-4b and P7-T05 contracts before any period prose.
