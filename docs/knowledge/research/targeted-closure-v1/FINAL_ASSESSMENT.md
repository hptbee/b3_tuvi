# Targeted closure v1: final assessment (Lead)

AI research only. Nothing in this packet is human or expert verification, a MET Source Review gate, a c9 case, a release grant or a change to `RECORD_GRANTS` (still empty). No runtime formula, table, test or release gate was changed. All 14 internal claims keep `releasePermission: withheld`.

Rules: [CONTRACT.md](CONTRACT.md). Reviews: [reviews/V1_HISTORICAL_DOMAIN.md](reviews/V1_HISTORICAL_DOMAIN.md), [reviews/V2_ENGINEERING_RIGHTS.md](reviews/V2_ENGINEERING_RIGHTS.md). Checks: [VALIDATION.md](VALIDATION.md).

## 1. Outcome per gap

| Gap | Worker | Outcome | What changed |
| --- | --- | --- | --- |
| Phụ Mẫu, Tử Tức, Tật Ách coverage | [R1](r1-palaces/R1_COVERAGE.md) | `NO_NEW_EVIDENCE` | Still 0 source-bound claims in all three. One Phụ Mẫu candidate, R1-PM-Q1 (`TEXTUALLY_SUPPORTED`, `REQUIRES_POLICY_CHANGE`). Tử Tức and Tật Ách: `INSUFFICIENT_EVIDENCE`. |
| Tứ Hóa 辛權, 壬科, 庚科, 庚忌 | [R2](r2-tuhoa/R2_TUHOA.md) | 辛權, 壬科 `NO_NEW_EVIDENCE`; 庚科, 庚忌 `NEW_EVIDENCE_CHANGES_OUTCOME` | Runtime table unchanged. 庚 confidence lowered HIGH to MEDIUM, with a new alternative profile P-VN-THIEN-LUONG-CANH (`MULTIPLE_VALID_PROFILES`). |
| combo_15 source and grade | [R3](r3-combo15/R3_COMBO15.md) | `NEW_EVIDENCE_CHANGES_OUTCOME` (provenance) | Grade source located; recommended correction A1 is labelling only. |
| Calendar conventions | [R4](r4-calendar/R4_CALENDAR.md) | `NO_NEW_EVIDENCE` | Scoped to T1, V1 and committed repo files. |
| 850734 re-pin addendum | [R5](r5-repin/R5_REPIN.md) | `NO_NEW_EVIDENCE` | 12 cases: 11 `SAFE_TO_RECORD_AS_RESEARCH_PROPOSAL`, 1 `REQUIRES_POLICY_DECISION` (054). Nothing applied. |
| Rights and publication path | [R6](r6-rights/PUBLICATION_PATH.md) | `NO_NEW_EVIDENCE` (inherited A12 decisions) | A step order for reducing protected quotation and a gated opt-in preview proposal, D-R6-01 to D-R6-11. |

## 2. Genuinely new findings

1. **combo_15 grade source (R3).** The served grade rule (`formulaV1.mjs:378-387`) matches the 108s prompt span at `prompt-v1.txt:35` (56 code points, sha256 `490ffee1…`). That span names 5 conditions explicitly; 2 more are B3 choices. This corrects #112 ESC-A8-01, which treated the rule as unexplained. The 全書 lines L663, L843 and L495 name 科; L594 and L661 do not. The wider reading of 加會 (meeting from 三方四正) may be the more natural one, so the rule stays `AI_SELECTED_PROVISIONAL`.
2. **A1 is runtime-neutral but CI-touching (R3, V2-M1).** Labelling the grade changes the LF sha256 of `formulaV1.mjs`, which `backend/test/formationIntegration.test.mjs:15` pins through `docs/knowledge/formation-engineering-integration.json:7`. The A1 PR must update that binding in the same change. `gradeStatus` is public on two routes: `/api/combinations/match` and `POST /analyze` (`formulaEvaluations`).
3. **Vietnamese manual lineage for Tứ Hóa (R2).** Three Internet Archive Vietnamese manuals were read (AI visual reads, no human check). Under V1 review they count as one Thiên Lương lineage, not three independent witnesses. That lineage prints 庚 as 科 天同, 忌 太陰, the reverse of the runtime, and argues against the runtime order. Vietnamese practice is divided on 庚.
4. **The archive "T1 copy" is not independent for §8.23 (R2).** Its first part is born-digital from the same 2014 typesetting. Only dv01 of six parts was compared.
5. **Phụ Mẫu candidate R1-PM-Q1 (R1).** A literal Kình/Đà clause. It would raise coverage from 647 to 721 of 1,152 cohort charts. It cannot bind without policy changes:
   - the source binding is hard-coded to one edition;
   - year-branch qualifiers (北方生人, 四墓, 卯酉, 六甲六庚) need new operators;
   - all 90 Kình positives are also Lộc Tồn-in-Mệnh charts, so the fixtures are confounded;
   - its valuation implies adverse-for-parents; any annotation must not paraphrase harm.
6. **The preview proposal is a publication channel (R6, V2-M2, V2-M3).**
   - It needs its own recorded release authorization (D-R6-09).
   - It needs an authentication and age system, which does not exist (D-R6-10).
   - It must not be linkable to withheld claim ids (S13-S15).
   - `POST /analyze` already exposes withheld claim ids. That is a pre-existing issue for the owner (roadmap E-02).
7. **iztro tension (R6, V2).** The inherited advice not to copy the iztro transcription page conflicts with the fact that all 14 claims and R1's Juan2 source use that page (D-R6-11).

## 3. Lead decisions

- **辛權 = 太陽, MEDIUM (strengthened), not HIGH.** V1-M2 showed the upgrade rested on an overcounted base. The strongest support is the committed Qing row (`qing-excerpts/ws2-1963110.txt:24`) plus iztro and the TL lineage. TL may itself derive from Chinese tables.
- **庚 = MEDIUM.** One lineage suffices, because TL documents the competing practice and argues against it. Whether the 同/陰 order is also a Chinese variant is unverified.
- **NAJ credit.** The Han run 国立公文書館所蔵 is allowed as attribution. CONTRACT amendment, V2 minor 5.
- No change to `tuHoaMap.json`, `formulaV1.mjs`, release policy or any frozen file is made or authorised here.

## 4. Still unresolved (stop and report, not manufactured)

- Phụ Mẫu, Tử Tức, Tật Ách: no source-bound claim exists; human source work is still needed.
- 庚科 / 庚忌: Vietnamese practice is divided; this is an owner choice of profile, not a research result.
- 1986 TL print: lending-restricted, not examined.
- R4: the Vietnamese manuals named by R2 were not searched for calendar conventions.
- R5 case 054: digest re-binding needs a policy decision.
- Rights holders of T1, V1 and H1: `UNKNOWN`. No legal conclusion is reached.

## 5. Models used (self-reported from each agent's system prompt)

| Role | Model id | Requested effort |
| --- | --- | --- |
| Lead | `claude-opus-5-5` | high |
| R1, R2, R3 | `claude-opus-5-5` | high |
| R4, R5, R6 | `claude-sonnet-5-5` | medium |
| V1, V2 reviewers | `claude-opus-5-5` | high |

The effort actually applied is not observable and is recorded as UNKNOWN. R4 did not need to escalate.

## 6. Contract deviations and disclosures

- R1 ran one read-only `git ls-files --eol` and R2 one read-only `git ls-files`. Both are disclosed in their READMEs and changed nothing.
- R2 streamed Internet Archive files through scripts to recompute sha1 values. Nothing was saved to disk or committed. This was done without asking the user first.
- R2 read page images in a browser; every reading is an AI read.
