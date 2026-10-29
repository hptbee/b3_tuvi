# Sprint AG — independent governance audit

Audit date: 2026-10-29 (Asia/Saigon). Repository baseline: `77bcbb0c05b0784a2d65d131846c668665c31dbc`.
This report audits merged governance Markdown against existing enforcement. It changes no policy, owner decision, reviewer registry, report, ledger, artifact, executable code or frozen research. It does not depend on Sprint AC/AD/AE results or unmerged work.

## Decision and boundaries

**GO:** continue using the current fail-closed policy and truthful withholding. **NO-GO:** treat compiler/test success as complete governance approval, record an approval without the required genuine evidence, activate GPT, advance unconfirmed T01 authority, or improvise the ambiguous editorial repair path described below. This is not evidence of a production outage or an unauthorized public release.

No HIGH defect was established. Findings are ranked MEDIUM or LOW below. Missing authority, unavailable reviewers and documented trust limits are dependencies or policy questions, not newly discovered code defects. A passing structural validator cannot establish source fidelity, author/reviewer independence or the actual provider/model behind a JSON claim.

The canonical interpretation rules still require full meaning, polarity, conditions, attribution and visible disputes, with no topic-based suppression: [editorial policy](../../tuvi/INTERPRETATION_EDITORIAL_POLICY.md#L32) lines 32–70. Research, deterministic eligibility, editorial verification and public release remain distinct gates (lines 64–68). Unresolved rights do not block release; unresolved source authentication requires disclosure, not invented authentication ([release policy](../../tuvi/RELEASE_GOVERNANCE_V2.md#L100), lines 100–104, 150–156).

## Evidence matrix — all eight requested checks

| Requirement | Evidence and result | Classification / disposition |
| --- | --- | --- |
| 1. Markdown versus enforcement contradictions | Release policy lines 185 and 243 describe different evidence strength; evaluator lines 448–515 enforces the weaker string condition. V3 builder, recorder and revision checker were read directly. | AG-01 confirmed policy/contract/enforcement gap; code matches the narrower schema. AG-02 is the confirmed CODE DEFECT; operational drift in AG-04/05. |
| 2. API request ID versus provenance validation | Session/transcript **and** API request ID are required by line 185. `provenanceEvidence` is only a bounded nonblank string, with a leading-`<` placeholder check. | AG-01; real evidence remains mandatory without inventing substitutes. |
| 3. Rejection → revision → new digest → independent review | V3 revisions require a genuine digest-matched recorded rejection; source definition stays fixed; ledger sync preserves history; revised content needs fresh review. Same-change rejection/revision is permitted in policy and generic checker. | Lifecycle supported; nonpilot same-change integration defect in AG-02. |
| 4. Approved but unrecorded correction without fake rejection | Existing V3 revision code requires `report.decision === 'rejected'` plus a verified recorded decision. No documented general repair route covers this state. | AG-03 MISSING POLICY DECISION; never fabricate or relabel a report. |
| 5. Unsafe or ambiguous automatic publication | Policy makes release automatic after all gates. Recorder writes report/ledger only; builder derives artifact; runtime compares current governance to artifact and checks chart applicability. | No bypass demonstrated. Clarify stages and operator instructions in AG-05. |
| 6. Owner authority and current D-7/T01 confirmation | Merged #253 explicitly retains `OWNER_CONFIRMATION_PENDING`; inspected GitHub comments/reviews contain no confirmation. Merge is not confirmation. | Required external dependency; scope remains narrow and conditional. |
| 7. GPT `NOT_APPROVED`, Claude unchanged | Existing provider/model policy is Anthropic-only; current registry has Opus default and Fable escalation. #249 is blocked-activation coverage, not permission. | Current fail-closed behavior aligns; no reviewer change authorized. |
| 8. Outdated references, statuses and failure states | Current registration instructions omit the third builder. Historical shipped-state/F1 snapshots need navigation to current state, not rewritten findings. Revision failure and missing-evidence behavior need an accurate current workflow. | AG-04/05 DOCUMENTATION DEFECT; AG-03 explicit unresolved branch. |

## Ranked findings

### AG-01 — MEDIUM — confirmed POLICY/CONTRACT/ENFORCEMENT GAP: operator evidence exceeds the schema

**Exact policy:** [RELEASE_GOVERNANCE_V2.md](../../tuvi/RELEASE_GOVERNANCE_V2.md#L185), line 185: “the session or transcript reference **and the API request id**.” The same line requires an approval report to carry “the same reference” in `provenanceEvidence` and says an approval without it is refused. Independence additionally requires a separate session given only the bundle (line 148).

**Actual enforcement:** [aiReleasePolicy.js](../../../backend/src/knowledge/stars/aiReleasePolicy.js#L448), lines 448–466 accepts optional string evidence of at most 2,000 characters, rejecting a trimmed value beginning `<`. `decisionProblem` at lines 511–512 only tests `text(report.value.provenanceEvidence, 2000)`. There is no parsed session/transcript component, API request ID component or PR/report equality check. Section 9.2 line 243 explicitly defines this narrower “required and non-blank” free-text schema, and the code complies with it. The recorder uses these validators ([record-ai-review.mjs](../../../scripts/release/record-ai-review.mjs#L78), lines 78–82). Section 6 line 185 separately requires the owner to check both genuine references before merging; structural validation does not perform that operator check.

**Impact:** an otherwise valid approval containing a nonblank generic string can pass deterministic checks despite lacking the required request ID or session reference. Existing negative cases cover absent, blank, wrong-type and template evidence ([aiReleasePolicy.test.mjs](../../../backend/test/aiReleasePolicy.test.mjs#L145), lines 145–147; [ai-review-tools.test.mjs](../../../scripts/release/ai-review-tools.test.mjs#L260), lines 260–265); they do not establish completeness. This confirms a contract/enforcement gap between operator requirements and the narrower schema, not a confirmed code defect against that schema. It does not prove that any real approval was forged or that actual model identity is cryptographically verifiable.

**Correction:** preserve the current AND requirement and mandatory owner pre-merge evidence inspection; no missing-API exception has been approved. A future policy/contract decision could adopt a compatible structured representation of both references, define the PR/report comparison and authorize implementation/tests for missing or mismatched components. This audit does not adopt that representation or claim the existing free-text schema requires it. Until then, human inspection of actual evidence remains required; passing the current validator is insufficient. Do not substitute a local session label, Codex self-claim, test fixture or report hash for a missing API request ID.

### AG-02 — MEDIUM — confirmed CODE DEFECT: same-change revision allowance is wired only for the pilot

**Promised behavior:** [release policy](../../tuvi/RELEASE_GOVERNANCE_V2.md#L90), line 90: “A rejection can land with its revision.” A verified revision base digest may bind the appended rejection in the same change. The four registered units share the same governance ([V3_MULTI_UNIT_SPRINT_T_HANDOFF.md](../../engineering/V3_MULTI_UNIT_SPRINT_T_HANDOFF.md#L3), lines 3–16; [v3Content.js](../../../backend/src/knowledge/v3Release/v3Content.js#L18), lines 18–19). [INTERPRETATION_F_V3_GOVERNANCE.md](../../engineering/INTERPRETATION_F_V3_GOVERNANCE.md#L60), lines 60–61 says the checker reads the same effective revision chain as builder/review tools.

**Actual enforcement:** [check-star-ledger.mjs](../../../scripts/release/check-star-ledger.mjs#L386), line 386 constructs `new Map([[V3_LIBRARY.starIds[0],v3.superseded]])`. Only the pilot receives superseded digest eligibility. The generic check at lines 192–199 looks up `superseded.get(starId)`; a newly appended nonpilot rejection is therefore validated against the revised effective digest instead of its verified base and fails `AI_DIGEST_MISMATCH`. [v3Revisions.js](../../../backend/src/knowledge/v3Release/v3Revisions.js#L7), lines 7–28 otherwise applies revisions to all four registered IDs and collects superseded digests.

**Impact:** a legitimate nonpilot rejection and its text revision cannot use the documented same-change route. An isolated reproduction executed `readV3Inputs` with synthetic registry/ledger/report/revision overrides, exercising the real registered-motivation callback: all four motivations passed. Passing the literal map from checker line 386 to `compareAiLedgers` passed for the pilot and failed `AI_DIGEST_MISMATCH` for each of the three nonpilots; using the target record's key passed all four. This is an isolated function/integration reproduction, not execution of the complete Git-range CLI against a real rejection. This fails closed and is an operational lifecycle defect, not a release bypass. A rejection already present at trusted base is not newly appended, so this finding does not claim all later nonpilot revisions are impossible. An earlier separate **registration** is required; an earlier separate rejection commit is not a general policy requirement.

**Correction:** a separate code PR should preserve superseded digests per V3 record and pass the correct record's set to the append-only check. Verify the complete checker integration for each nonpilot, not only `compareAiLedgers` with a manually supplied correct map. Include wrong-record/base, unregistered motivation and stale approval controls; preserve trusted-base reviewer authorization and report immutability. No implementation is made by this report.

### AG-03 — MEDIUM — MISSING POLICY DECISION: editorial repair after an unrecorded approval

**Existing rule:** [INTERPRETATION_F_V3_GOVERNANCE.md](../../engineering/INTERPRETATION_F_V3_GOVERNANCE.md#L52), lines 52–57 describes a successor revision with an “exact rejected base digest” and “recorded registered motivating report.” [v3Revisions.js](../../../backend/src/knowledge/v3Release/v3Revisions.js#L15), lines 15–18 requires the current digest's exact report path, `decision === 'rejected'` and verification of the recorded motivating decision. [buildV3Release.mjs](../../../backend/scripts/buildV3Release.mjs#L28), line 28 checks that motivation against the ledger and registered profile.

**Uncovered state:** a genuine review approves a draft, the approval has not been recorded, and a substantive editorial error is then discovered. This report found no authorized general route to revise that current canonical V3 editorial content through the existing rejection-driven mechanism without a real recorded rejection. The old approval cannot approve corrected text because every meaningful content change changes the digest ([release policy](../../tuvi/RELEASE_GOVERNANCE_V2.md#L132), line 132).

**Impact and correction:** withhold the affected publication attempt and request a narrowly scoped owner decision for a truthful editorial repair route, preserving the prior result, source contract, new digest and independent fresh review. Define how unrecorded and recorded approvals differ and how the old result is retained. This is not a blanket prohibition on every repository edit, and absence of this branch is not proof of a new code bug. Never manufacture a rejection, rewrite an approving report, relabel the reviewer verdict or bypass immutable history to satisfy the schema. A genuine later review must be recorded as its actual result under whatever route is explicitly authorized; this audit authorizes none.

### AG-04 — MEDIUM — DOCUMENTATION DEFECT: current registration workflow omits V3 regeneration

**Current instruction:** [release policy](../../tuvi/RELEASE_GOVERNANCE_V2.md#L181), section 6 step 0, line 181 says registration makes “both artifacts” stale and instructs only `buildStarRelease` and `buildContextualRelease`. Registry `policy` text repeats “both release builders” at [ai-reviewers.json](../../knowledge/releases/ai-reviewers.json#L3), line 3. The current system has three builders deriving four artifacts, all bound to the shared registry; [buildV3Release.mjs](../../../backend/scripts/buildV3Release.mjs#L37), line 37 includes `aiReviewersSha256`.

**Impact and correction:** following that current workflow can omit V3 regeneration and encounter a stale-artifact failure. Propose all three builder commands in a separate documentation correction; do not edit the registry or artifacts in this audit. Existing stale-artifact checks fail closed and remain necessary.

**LOW — navigation clarity only, not historical contradictions:** release policy section 9.5 is explicitly “State shipped with the implementation” (lines 290–296); F1 governance states its own earlier baseline (line 3), initial single pilot (lines 6–11) and changes “by this sprint” (lines 31–33). Those snapshots are not defects merely because later registration, legacy Tu Vi revisions/reports and four-unit V3 integration exist. Likewise “ships empty”/“none ships a revision” statements in the revision's shipped-state description should be read with that chronology. Add links to the current inventory rather than rewriting history. Current [ai-reviewers.json](../../knowledge/releases/ai-reviewers.json#L6), lines 6–44 has Opus and Fable; [REVISIONS-1.json](../../knowledge/releases/star-library-v2/revisions/REVISIONS-1.json#L7), lines 7–19 and `REVISIONS-2.json` preserve legacy Tu Vi revisions. The current T handoff lists four V3 units, all with empty decision histories; the legacy approval is not transferable.

The legacy revision description at release policy lines 72–85 is specifically `b3.star-record-revisions/1` and fields `summaryVi`/`explainerVi`/`limitationsVi`/theme labels. V3 uses `b3.v3-editorial-revisions/1`, `baseDigest`, complete Vietnamese fields and sentence mappings ([v3Revisions.js](../../../backend/src/knowledge/v3Release/v3Revisions.js#L10), lines 10–24; [v3Content.js](../../../backend/src/knowledge/v3Release/v3Content.js#L24), line 24). Present that family-specific distinction explicitly; do not apply the legacy patch schema to V3 or broaden text revision to source-definition changes.

### AG-05 — LOW — DOCUMENTATION DEFECT: clarify automatic eligibility and explicit publication operations

**Policy:** OD-REL-02 says “published automatically” after AI editorial verification and regression validation ([release policy](../../tuvi/RELEASE_GOVERNANCE_V2.md#L100), line 100). Lines 184 and 187 separately describe recording then building and committing. [F1 governance](../../engineering/INTERPRETATION_F_V3_GOVERNANCE.md#L59), lines 59–63 says explicit ledger/artifact actions are “never automatic review/publication.” Without that distinction, the latter can be misread as an extra owner gate or a denial of automatic eligibility.

**Actual stages:** `recordReview` validates and writes only the report and AI ledger ([record-ai-review.mjs](../../../scripts/release/record-ai-review.mjs#L105), lines 105–110); it does not publish over a network or rebuild an artifact. `buildV3Release --write` derives released entries only from evaluator eligibility and writes the artifact ([buildV3Release.mjs](../../../backend/scripts/buildV3Release.mjs#L33), lines 33–58). Runtime independently requires that the supplied artifact exactly match current evaluated inputs and checks actual selected-star/function-palace applicability ([v3Runtime.js](../../../backend/src/knowledge/v3Release/v3Runtime.js#L13), lines 13–39). Runtime does not establish Git commit status; committing the generated artifact is a workflow requirement. It is a startup snapshot (line 1); deployed inputs must be verified and the backend restarted when they change.

**Correction:** document recording, automatic eligibility after **all** gates, artifact generation/check/commit, ordinary change review/deployment and runtime verification as separate concrete stages. Under current policy no new per-record owner approval is generally required after valid verification; special pending T01 authority remains separate. A private-preview restriction does not itself block a properly governed public release. CLI execution is not a network deployment. Keep withheld states explicit for missing decisions, invalid evidence, stale artifacts and unresolved applicability.

Release policy line 187 also promises a prominent `WARNING … is RELEASED` from both build commands. V3's CLI prints JSON with `publication: "RELEASED"` at line 60, not that warning format. Document the real V3 output, or deliberately align it in a later change. This does not make V3 release silent or prove a bypass.

## Verified lifecycle and current authority

1. Prepare the current exact-digest private bundle. Bundle generation runs no reviewer and grants no permission (F1 governance lines 44–47).
2. Obtain a real independent registered default review; escalation requires its genuine reason. Keep session/transcript and API request ID evidence. Model availability and identity evidence cannot be supplied by a synthetic fixture.
3. Record the actual verdict. A valid rejection binds the current base digest and remains history. Registered authorization must already exist at trusted base ([check-star-ledger.mjs](../../../scripts/release/check-star-ledger.mjs#L187), lines 187–199).
4. For a rejection-driven correction, append an immutable family-correct text revision; preserve the source definition and verify the motivating rejection. Rejection plus revision may share a change, subject to AG-02. Do not invent a requirement that rejection must always be on an earlier commit.
5. Sync the ledger to the new identity; prior rejection stops determining the new digest, which remains withheld pending a fresh independent review. Preserve every prior decision. The existing scratch lifecycle test verifies new digest, `AI_NO_DECISION`, stale-report refusal and missing recorded motivation ([v3Publication.test.mjs](../../../backend/test/v3Publication.test.mjs#L75), lines 75–96).
6. A valid new approval remains bound to its exact digest. One review per digest/report path still applies; content repair cannot recycle an old approval. Build/check/commit the artifact and verify runtime behavior after normal deployment. Approved-but-unrecorded repair remains AG-03, not a reason to forge step 3.

The current owner record is [OD_P7_T01_SCOPE_DECISION.md](../../planning/OD_P7_T01_SCOPE_DECISION.md#L3), lines 3–11: `OWNER CONFIRMATION REQUIRED`, reviewer `NOT_APPROVED`, T01 `OWNER_CONFIRMATION_PENDING`. The delegated parent performed a read-only GitHub inspection of #253: MERGED, merge `77bcbb0c05b0784a2d65d131846c668665c31dbc`, head `017b8e2` (abbreviated), comments `[]`, reviews `[]`. This bounded thread inspection found no eligible owner confirmation; it does not prove absence of instructions everywhere. A merger's identity or merged decision-documentation PR is not the genuine explicit owner comment/review required at lines 75–90. Protection settings could not be inspected: GitHub returned HTTP 403 “Resource not accessible by integration”; actual settings are UNKNOWN, not established disabled.

Even future confirmation covers only conditional P7-T01 / `QUANSHU_MING_QING` / `P7-C-TAISUI` / `quanshu-ming-qing-year-branch-palace-v1` / `LUU_THAI_TUE`, `MIXED` / `EMPHASIS_ONLY`, after contract review. All five conditions in lines 47–55 remain; global D-7, other P7 rules, complete annual interpretation and event predictions are not authorized (lines 57–59). #252's existing private annual Mã calculation is already implemented but grants no T05 meaning authority (lines 69–73). Do not call it absent or treat calculation readiness as permission.

Reviewer governance remains `NOT_APPROVED` for GPT ([owner record](../../planning/OD_P7_T01_SCOPE_DECISION.md#L25), lines 25–29). Current [model policy](../../../backend/src/knowledge/stars/aiReleasePolicy.js#L84), lines 84–100 allows Anthropic Opus/Sonnet default and Fable escalation; registered profiles are Opus and Fable. Sonnet being allowed does not make it registered. #249's [activation checklist](../../engineering/quality/GPT_REVIEWER_ACTIVATION_CHECKLIST.md#L3), lines 3–17 documents blocked activation, absent independent durable identity evidence and structural-test limits. It is not approval or an implemented provenance framework. Preserve existing Claude policy; do not widen OD-P2-02 through a documentation audit.

## Trust limits and follow-up order

**LOW — FUTURE IMPROVEMENT, not a new defect:** stronger provider-backed attestation, durable external execution evidence and assignment/conflict binding could improve provenance confidence after explicit policy adoption. Existing policy already says “Provenance is a claim, not proof” and documents direct-push, two-commit forgery and backdating risks ([release policy](../../tuvi/RELEASE_GOVERNANCE_V2.md#L57), lines 57–65, 201–204). JSON fields alone cannot cryptographically prove actual identity or independent execution. Do not convert these disclosed trust assumptions into an unsupported new HIGH code finding or claim that compiler fidelity checks are full editorial review.

Recommended sequence: preserve AG-01’s owner evidence check and resolve any proposed schema change through an explicit policy/contract decision; correct the AG-02 code defect in separately reviewed scoped work; obtain a concrete owner decision for AG-03 before relying on that repair branch; update current operational documentation for AG-04/05 without rewriting historical/frozen research. Genuine owner confirmation and actual eligible reviews remain external dependencies. Every future change must preserve existing fail-closed behavior and truthful unresolved statuses. This report grants no implementation, reviewer activation, content adoption or release authority.

## Independent reviewer assessment

A fresh independent Sol reviewer configured at medium reasoning reviewed both the merged source and this new report. This is an engineering/documentation assessment, not a registered editorial review, a human approval or external API identity attestation. The reviewer independently reproduced the four-ID synthetic failure and reran all five related test files together: 66/66 passed, zero failed or skipped. This does not fix AG-02 or supply any real release decision.

The first report pass identified AG-R01 (MEDIUM): AG-01 incorrectly called the free-text schema a confirmed code defect despite section 9.2 matching implementation; and AG-R02 (LOW): AG-04 treated explicitly historical shipped-state/F1 snapshots as current contradictions. This revision reclassifies AG-01 as the confirmed policy/contract/enforcement gap, preserves the stronger mandatory evidence rule, and restricts AG-04’s MEDIUM defect to current registration/build instructions. Historical navigation is LOW only. A fresh full-report follow-up review is complete: AG-R01 and AG-R02 are CLOSED, with no new findings. The reviewer independently extracted and executed the embedded reproduction, verified all four motivations and expected map/control results, and confirmed all 12 source hashes match the baseline files. No source defect was changed. Final source classifications are one confirmed CODE DEFECT (AG-02), one policy/contract/enforcement gap (AG-01), one MISSING POLICY DECISION (AG-03), and scoped MEDIUM/LOW documentation findings (AG-04/05).

## Verification and reproducibility appendix

All source line citations above refer to the pinned baseline, not this report's eventual merge head. Repository-relative links are navigational; use `git show 77bcbb0c05b0784a2d65d131846c668665c31dbc:<path>` and `nl -ba` to reproduce exact lines. Hashes below identify inspected source bytes; external GitHub state is a dated observation, not content pinned by the repository hash.

Direct audit execution at the pinned checkout:

| Check | Actual result / limit |
| --- | --- |
| `node backend/scripts/buildV3Release.mjs --check` | Exit 0; four records WITHHELD, each `AI_NO_DECISION`. |
| `node --test backend/test/aiReleasePolicy.test.mjs backend/test/v3Publication.test.mjs backend/test/v3PublicGateway.test.mjs scripts/release/ai-review-tools.test.mjs` | Exit 1: 41 passed, 1 file failed. `v3PublicGateway.test.mjs` could not import `express` in this worktree; no gateway assertions ran in this attempt. Other three files passed. This is incomplete gateway verification, not a code assertion failure or a full-suite pass. |
| Independent verification: `node --test backend/test/v3Publication.test.mjs backend/test/aiReleasePolicy.test.mjs scripts/release/ai-review-tools.test.mjs scripts/release/check-star-ledger.test.mjs` | 58 passed, zero failed or skipped. Reviewed independent evidence recorded in `/tmp/ag-code-evidence.md`; these overlap the earlier 41 and must not be counted twice. |
| Gateway environment repair and targeted rerun | Existing backend lockfile installed with `npm ci --ignore-scripts --no-audit --no-fund --cache /tmp/ag-npm-cache`; no tracked dependency changes. `node --test backend/test/v3PublicGateway.test.mjs`: 8 passed, zero failed or skipped. The earlier import failure remains part of the evidence; final unique regression scope is 66 tests across five files. |
| All release builders and append-only baseline check | `buildStarRelease.mjs --check` (main and supporting), `buildContextualRelease.mjs --check`, `buildV3Release.mjs --check`, and `scripts/release/check-star-ledger.mjs`: passed in independent verification. An initial attempted `buildSupportingStarRelease.mjs` failed because that file does not exist; corrected to the existing main builder, which checks both artifacts. No canonical `--write`/`--sync-ledger` was run. |
| Synthetic four-unit revision reproduction | `node /tmp/ag-v3-synthetic-probe.mjs`: exit 0; real motivation callback passed all four, actual checker map passed pilot and rejected all three nonpilots; target-keyed map passed all four. Audit author reran and inspected the script/output. All reports/decisions are in-memory test fixtures. |

Synthetic isolated fixtures prove specific behavior; they are never actual reviews, owner actions or publication decisions. No browser E2E was needed for this single-Markdown audit; no executable file was changed. The isolated probe is ephemeral verification evidence, not a new repository artifact: reproduce by looping the four current records, creating one digest-matched synthetic rejection and valid text revision per record, applying `readV3Inputs` with fixture overrides, syncing the fixture ledger, then comparing `compareAiLedgers` with (a) line 386's first-ID map and (b) that record's map. Preserve trusted-base fixture registries and actual report/hash validation in both calls.

Self-contained AG-02 reproduction from the pinned repository root (reads canonical source bytes; all governance overrides stay in memory; writes no reports, ledgers or revisions):

```sh
node --input-type=module <<'JS'
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {V3_LIBRARY,readV3Inputs,V3_PATHS} from './backend/scripts/buildV3Release.mjs';
import {V3_LIBRARY_ID,EDITORIAL_FIELDS,digestOf} from './backend/src/knowledge/v3Release/v3Content.js';
import {aiFixtureTexts,fixtureReview} from './backend/test/fixtures/aiReleaseFixtures.mjs';
import {compareAiLedgers,headRegistries} from './scripts/release/check-star-ledger.mjs';
import {syncAiLedger} from './backend/scripts/buildStarRelease.mjs';
const root=process.cwd(), now=Date.parse('2026-10-27T00:00:00Z'), input=readV3Inputs(V3_LIBRARY,root), packet=JSON.parse(input.packet);
const base=aiFixtureTexts(V3_LIBRARY,input.packet), registries=headRegistries(base,now);
for (const [index,record] of packet.records.entries()) {
 const starId=record.starId, rejected=fixtureReview(V3_LIBRARY_ID,starId,record.contentDigest,{decision:'rejected'}), reports={[rejected.path]:rejected.text};
 const head=JSON.parse(base.aiLedger); head.entries.find(e=>e.starId===starId).aiVerification.push(rejected.decision);
 const editorial=structuredClone(record.editorialDefinition.editorial); editorial.cautionVi+=' Lời luận cần được đọc cùng nguồn.';
 const revision={schema:'b3.v3-editorial-revisions/1',libraryId:V3_LIBRARY_ID,policy:'b3-release-policy/3',revisions:[{starId,baseDigest:record.contentDigest,revision:1,motivatedBy:rejected.path,editorial,sentenceMap:EDITORIAL_FIELDS.map(field=>({field,sha256:digestOf(editorial[field]),sourceIds:[]})),rationale:'SYNTHETIC test only'}]};
 const overrides={[V3_PATHS.aiLedger]:JSON.stringify(head),[V3_PATHS.aiReviewers]:base.aiReviewers,[V3_PATHS.reviewers]:base.reviewers};
 const read=p=>Object.hasOwn(overrides,p)?overrides[p]:fs.readFileSync(path.join(root,p),'utf8');
 const revisions={[`${V3_LIBRARY.revisionsDir}/REVISIONS-1.json`]:JSON.stringify(revision)};
 const revised=readV3Inputs(V3_LIBRARY,root,{read,reports,revisions}); assert.equal(revised.revisionProblem,null);
 const records=new Map(JSON.parse(revised.packet).records.map(r=>[r.starId,r.contentDigest]));
 const synced=JSON.stringify(syncAiLedger(V3_LIBRARY,revised.packet,JSON.stringify(head)));
 const context={libraryId:V3_LIBRARY_ID,records,registries,baseRegistries:registries,reports,now};
 const actual=compareAiLedgers(base.aiLedger,synced,V3_PATHS.aiLedger,{...context,superseded:new Map([[V3_LIBRARY.starIds[0],revised.superseded]])});
 const corrected=compareAiLedgers(base.aiLedger,synced,V3_PATHS.aiLedger,{...context,superseded:new Map([[starId,revised.superseded]])});
 assert.equal(corrected.length,0); assert.equal(actual.length,index===0?0:1); if(index) assert.match(actual[0],/AI_DIGEST_MISMATCH/);
 console.log(`SYNTHETIC record ${index+1}: motivation=PASS actual=${actual.length?'AI_DIGEST_MISMATCH':'PASS'} target-keyed=PASS`);
}
JS
```

Expected output: record 1 `motivation=PASS actual=PASS target-keyed=PASS`; records 2–4 `motivation=PASS actual=AI_DIGEST_MISMATCH target-keyed=PASS`. The target-keyed comparison is a diagnostic control, not an implemented fix.

SHA-256 of inspected files at the baseline:

| Path | SHA-256 |
| --- | --- |
| `docs/tuvi/RELEASE_GOVERNANCE_V2.md` | `1f4d8818bee55cddacbf142e0df30c6268cfc1b9adc9aeeff7c12f5ca5974374` |
| `docs/tuvi/INTERPRETATION_EDITORIAL_POLICY.md` | `cf165d06b829a9a2f1efc2f9c47597e72ecd1704e7cce9824959a75b70f35624` |
| `docs/planning/OD_P7_T01_SCOPE_DECISION.md` | `552ed38ecff80d5da2d4d858aa07d5ef59f74321c81ad5c41c077ad8f8641504` |
| `docs/engineering/INTERPRETATION_F_V3_GOVERNANCE.md` | `390c41a2c86294c14fcaa2000a128bd55256383815d7679953cc299c10c809da` |
| `docs/engineering/V3_MULTI_UNIT_SPRINT_T_HANDOFF.md` | `b591f468036fc927b0f1cda4e718572145853386fc8a94309df56855e588c51b` |
| `docs/knowledge/releases/ai-reviewers.json` | `daeab684ad7f7722517e54b3e980c82296b1b4872cc78c87d762b1fc5c485eef` |
| `backend/src/knowledge/stars/aiReleasePolicy.js` | `17eb879f4e6855baa0533d51d1b4548e3e0228600effb880ef4404d8ab99a848` |
| `scripts/release/record-ai-review.mjs` | `6554bec7271c64b976ebfb439bfcac08a0e58139869fce70c5f8dac98ecd909b` |
| `scripts/release/check-star-ledger.mjs` | `d8efba36e87e63402b1f90e7886e1f26fc60f8039219648e798ca27b4d2bcf7b` |
| `backend/src/knowledge/v3Release/v3Revisions.js` | `78922bd815d4b19a20b3e0e563fcdf2bef428e2b5002768fdec5725da7355b00` |
| `backend/scripts/buildV3Release.mjs` | `a24cd3562a8649b46189dba027fb3a9c973233c5b6ec73500eb58ed13ee09c87` |
| `backend/src/knowledge/v3Release/v3Runtime.js` | `ea22d88d0362ffbe7fed969bffa642f03c6b7e0071f09a43ec49cf5446217689` |
