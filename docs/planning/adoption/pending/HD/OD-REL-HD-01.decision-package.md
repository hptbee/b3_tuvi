# OD-REL-HD-01: revision-level source addition for post-release corrections (decision package)

> **DRAFT. This is not an owner record, an owner decision, an approval or an authorization.** It was prepared by Claude Code (claude-opus-5-5), an AI agent, so that the owner can decide. Nothing here is active. The owner has **not** granted H-D authority. Until the owner records a decision in a reviewable PR, H-D (#619) stays unmerged and #620 stays DO NOT MERGE.

## 1. The question

The decision record requires a released V3 record to show a source line that its frozen definition does not cite. May a governed `post_release_correction` text revision add that line to the record's citable sources, as a revision-level `addedSourceRefs` stored under `editorialDefinition.revision` and never in the definition? If so, under which limits?

**Case.** MDC-P2SETS/1 S8 (`MDC-P2SETS/1#P2-J2-604`) requires the attributed J2:604 notice on every Tử Tức reading. Five Tử Tức readings were released before S8 without it, and their frozen definitions do not cite J2-604:
- `P2:vu_khuc:tu_tuc:1`
- `P2:liem_trinh:tu_tuc:1`
- `P2:thien_phu:tu_tuc:1`
- `P2:cu_mon:tu_tuc:1`
- `P2:thien_luong:tu_tuc:1`

Two things block a fix today:
- A text revision may cite only bound `sourceRefs`.
- A same-ID source successor is refused for released or once-approved records.

## 2. Evidence

**Not on main.** Every evidence path in this section exists only (on PR #620, branch `release/j2-604-correction-hc` @ `b2863036`), unless it is marked as on main. Pinned links:
- [qa-findings/](https://github.com/hptbee/b3_tuvi/tree/b2863036ac4cb306e36e633a9a6212d6bc6407a5/docs/knowledge/releases/v3-interpretation-units/qa-findings)
- [editorial-round-1/](https://github.com/hptbee/b3_tuvi/tree/b2863036ac4cb306e36e633a9a6212d6bc6407a5/docs/engineering/release-preparation/j2-604-tu-tuc-correction/editorial-round-1)

Each sha256 below is of the file's LF bytes.

**Fresh QA findings.** There is one fresh QA agent per bundle, and each was given only its bundle and the editorial policy. All five are `defect_confirmed`; Thiên Phủ is marked `servingUnsafe`. The reports are in `docs/knowledge/releases/v3-interpretation-units/qa-findings/` (on PR #620, branch `release/j2-604-correction-hc` @ `b2863036`).

| Finding | Report | sha256 |
|---|---|---|
| V3-QA-05 vu_khuc | `v3u-UDI6dnVfa2h1Yzp0dV90dWM6MQ-272899f654a6-qa1.json` | `e318ed4e9660f65339aa863988c4f935daffdcbca7123b93acdad95344b13d89` |
| V3-QA-06 liem_trinh | `v3u-UDI6bGllbV90cmluaDp0dV90dWM6MQ-b197e47257ab-qa1.json` | `4f4b6ddda38fe6dca5a57964d30cb63776ba92df0cedeb1741e49a2c23a1f35a` |
| V3-QA-07 thien_phu | `v3u-UDI6dGhpZW5fcGh1OnR1X3R1Yzox-a760081b9a28-qa1.json` | `63622050738e915c6e4852d237c6ce36a0ab528d350d4b7962de2390f742d17b` |
| V3-QA-08 cu_mon | `v3u-UDI6Y3VfbW9uOnR1X3R1Yzox-bca52482c77c-qa1.json` | `86c473993a087f00fd3d6698ede2c735849b8a93d07bfe63bcebba3902f85737` |
| V3-QA-09 thien_luong | `v3u-UDI6dGhpZW5fbHVvbmc6dHVfdHVjOjE-1fd1fc71bd42-qa1.json` | `8a1118ee0ef4144aba81f98e0924fbd099738b311e4bdcc1188f48de2d527f5e` |

Every QA report recommends adding J2-604 to the record lineage.

**Editorial round 1.** Ten fresh independent reviews ran, two per H-C corrected digest. They are evidence only and are not recorded. They are in `docs/engineering/release-preparation/j2-604-tu-tuc-correction/editorial-round-1/` (on PR #620, branch `release/j2-604-correction-hc` @ `b2863036`).

| Record (H-C digest) | Reviewer A | Reviewer B |
|---|---|---|
| vu_khuc `5454db56…` | rejected (`60f15019…0b5a`) | approved (`6902b574…d857`) |
| liem_trinh `5d6c3661…` | approved (`db2e022a…b756`) | rejected (`7af0b47b…a985`) |
| thien_phu `b513adb8…` | approved (`20cf5eb7…084b`) | rejected (`9e3d6b9e…3d12`) |
| cu_mon `c3021e06…` | rejected (`1e5331cb…f498`) | rejected (`1c69c508…26ac`) |
| thien_luong `6049e457…` | approved (`a3a2b06f…2207`) | rejected (`d2b5a76a…59cf`) |

**Common MEDIUM finding.** J2:604 is rendered in public text, but it is not bound in the bundle citations, the record's `sourceRefs` or the sentence map. Reviewers scored this under source fidelity or provenance. Under the current rules, H-C can only disclose this gap; it cannot remove it.

**Other round-1 findings.** These do not depend on H-D:
- the cu_mon J2:617 有吉星同二人 gap;
- off-by-two internal lineage labels;
- a possible unreleased-peer quote in liem_trinh;
- the unverifiable "Lời cổ nhân" label;
- the J2:601 rendering drops 主有幾子.

See `docs/engineering/release-preparation/j2-604-tu-tuc-correction/round-2/README.md` for how each is handled.

**Fable H-C/H-D analysis.** A Fable escalation was relayed by the integration coordinator. It concluded that:
- S8 applies, so `post_release_correction` is the correct motivation;
- H-D, a narrow revision-level source addition, is the fix for the lineage gap.

The analysis text is not committed in this repository, so nothing beyond those two relayed conclusions is quoted here. The merge-gate review of #619 then found that H-D changes release governance, and so needs its own owner decision. That is this package.

**Proposed code.** PR #619 (`release/j2-604-correction`) holds a working H-D implementation. Its current report-binding rule is a regex: the locator must appear anywhere in the finding's report. Option A below tightens that rule.

## 3. Options

### Option A: narrowly authorize H-D (recommended by the preparing agent; the owner decides)

`addedSourceRefs` is allowed only when **all** of the following hold:
1. **Motivation.** `motivatedBy.kind === 'post_release_correction'`, with a listed finding in `RECORDED_V3_QA_FINDINGS`.
2. **Shape.** Each ref is a single-line J2 ref, `J2-<n>` with `LF_SPAN_NO_TERMINAL_LF`, from the same path and `fullFileSha256` as the record's own J2 refs.
   - Its line sha256 and original text are recomputed from the committed bytes.
   - `sourceAuthentication` and `rights` stay `UNRESOLVED`.
3. **Decision mandate.** An **adopted decision explicitly requires** the locator. A code-owned map `DECISION_MANDATED_LOCATORS`, for example `{'MDC-P2SETS/1#P2-J2-604': ['J2-604']}`, names each decision key and its required locators, and adding an entry is a reviewed change.
   - The finding entry declares its `decisionKey`.
   - The added ref must be in that key's list.
   - The key must be active on the trusted AUTHORITY_V2 base.
4. **Strict report binding.** A passing mention does not count. The finding's sha-bound report must name the locator:
   - in a structured field, `requiredSourceRefs: ["J2-604"]`, **or**
   - as an exact token `J2:604` / `J2-604` (boundaries on both sides) in the `defect` text of a finding with severity MEDIUM or higher.

   A mention only in `evidence`, `recommendedFix` or an observation does not bind.
5. **Storage.** Refs are stored under the revision, cumulatively over the record's chain, never in `definition`. The field is emitted only when present, so other digests stay byte-identical. Decision records stay in the rationale only.
6. **Unchanged rules.** One review per digest, fresh editorial review of the new digest, and a withheld state until it is recorded.

**What it unblocks:** a source-bound J2:604 notice on the five records now, and later decision-mandated notices of the same kind.

**Risks:**
- It is a new way to change a released record's citable sources outside its definition.
- The decision map and the strict binding limit the scope, but each new map entry is a governance act.

### Option B: one-off for the five J2:604 records only

H-D is authorized exactly for findings V3-QA-05..09 and the locator `J2-604`, with the same shape and storage rules as option A.
- A frozen allowlist `{findingId → ['J2-604']}` replaces the general decision map.
- Any other use is refused.
- No precedent is set: a future case needs its own owner decision.

**Risks:** the code carries a special case. A similar future need repeats this process.

### Option C: decline

H-D is not authorized, and #619 is closed unmerged. The five records cannot carry a source-bound J2:604 notice. Choose one:
- **(C1)** Keep them released at their base digests without the notice. S8 stays unmet, and the QA findings, including the Thiên Phủ `servingUnsafe` one, stay open, unlisted.
- **(C2)** Land H-C, which withholds them until reviewers accept a disclosed-lineage text. Round 1 suggests they will not.
- **(C3)** Withdraw the five records through a governed withdrawal.

## 4. Suggested owner comment (edit or refuse; the preparing agent does not post it)

> Option A: I authorize H-D (OD-REL-HD-01 option A) for `post_release_correction` revisions only, limited to single-line J2 refs that an adopted decision explicitly requires (a code-owned decision→locator map; first entry `MDC-P2SETS/1#P2-J2-604 → J2-604`) and that the listed finding names in a structured field or in the defect text of a MEDIUM-or-higher finding. Refs are stored under the revision only. Fresh editorial review of each new digest is still required.

> Option B: I authorize H-D (OD-REL-HD-01 option B) once, only for findings V3-QA-05..09 and the locator J2-604. No other use.

> Option C: I decline H-D (OD-REL-HD-01 option C). Proceed with C1 / C2 / C3: ____.

## 5. Steps after each option

**Option A**
1. Record the owner comment in a PR or issue, plus a decision record `docs/planning/adoption/OD-REL-HD-01.decision.md` in a reviewable PR.
2. Update #619:
   - add `DECISION_MANDATED_LOCATORS` and a `decisionKey` on finding entries;
   - replace the loose regex with the strict binding (structured `requiredSourceRefs`, or a MEDIUM-or-higher `defect` token);
   - update `RELEASE_GOVERNANCE_V2` and `AI-QA-POST-RELEASE-01`.
3. Write the tests and run them at final integration.
4. Check that the committed QA reports satisfy the strict binding. The preparing agent checked this: each of the five reports has a finding at severity `major` or `medium` whose `defect` text names `J2:604`.
   - The reports use lowercase severities and the word `major`, so the rule must map those to MEDIUM or higher.
   - The reviewer of the code change must confirm this per report.
   - If any report does not satisfy the rule, run a fresh QA review that emits `requiredSourceRefs`.
5. Rebase the plan of #620 on #619 by merging, never by rewriting history. Land the H-D variant of the round-2 draft (`round-2/REVISIONS-NEXT.hd.json`).
6. Run `--sync-ledger`, `--write` and `--check`. Get two fresh editorial reviews per new digest, record the approvals, and release.

**Option B:** as in A, except that a frozen `{V3-QA-05..09 → J2-604}` allowlist replaces step 2's decision map.

**Option C**
1. Close #619.
2. Then follow C1 (close #620), C2 (land the H-C variant, `round-2/REVISIONS-NEXT.hc.json`, then a fresh editorial round) or C3 (a separate withdrawal procedure).
3. Record the residual S8 non-compliance in CURRENT_STATUS.

## 6. Not decided here

- The independent round-2 text fixes are drafts only.
- The cross-record changes to the code-owned notice texts (J2:601 主有幾子 and the "Lời cổ nhân" label) affect all twelve Tử Tức readings, seven of them released and approved. They need their own governed change. Proposed wording is in `round-2/README.md`.
- No source is authenticated and no rights are cleared.
