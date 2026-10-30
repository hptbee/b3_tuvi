# M2 VÅ© KhÃºc / ThiÃªn Di release readiness

**Candidate:** `P2:vu_khuc:thien_di:2`, token `v3u-UDI6dnVfa2h1Yzp0aGllbl9kaToy` (VÅ© KhÃºc in ThiÃªn Di; co-host Tháº¥t SÃ¡t **or** PhÃ¡ QuÃ¢n; unfavourable).

**Baseline:** `origin/main` `e225984a8cdf24267bfa3d58c8dce99cc7c482f0` (merge of #298). Every command below ran against a byte-exact export of that commit (`git archive`), not a working tree with uncommitted changes.

**This record approves nothing, reviews nothing, appends no ledger entry and publishes nothing.** It is a gate-by-gate assessment by an AI governance analyst (Claude Opus 5.5) delegated by an orchestrating agent. It is not an owner decision.

**Overall status: `PREREQUISITES_INCOMPLETE`.**

Engineering safety prerequisites are in place and green locally: fixtures, the calendar gate, the multiple-match guard, the API and UI privacy checks. They are not the only things left. Two owner decisions (provenance revision 3.1; a correction path for approved text) have not been adopted. Each one is followed by engineering and content work that cannot start before it: checker integration, a revision motivation kind, and registration of the revised text under a new digest. The status may move to `RELEASE_READY_PENDING_GATES` only when nothing remains except the fresh review, the recording PR and hosted CI.

Labels follow [OD_M1_ATTESTATION_DECISION.md](../planning/OD_M1_ATTESTATION_DECISION.md): `SOURCE_FACT`, `ENGINEERING_DECISION`, `OWNER_ADOPTION_REQUIRED`, `BLOCKED`.

## 1. Gate table

| # | Gate | State | Evidence | Owner |
| --- | --- | --- | --- | --- |
| 1 | Source fidelity | **PASS** (engineering scope). Authentication and rights **UNRESOLVED**, disclosed | Clause J2:691 `ä¸ƒæ®ºç ´è»åŒèº«å¿ƒä¸å¾—éœå®ˆ`. `star-specs.json` unit: condition `and(star_present, or(same_palace[vu_khuc,that_sat], same_palace[vu_khuc,pha_quan]))`, `exclusion: null`, `conventions: []`, valence `UNFAVOURABLE`. The LF line hash matches the locator. Asserted by [m2VuKhucFixtures.test.mjs:45-62](../../backend/test/m2VuKhucFixtures.test.mjs). There is no `:1`/`:3`/`:4` inheritance: the packet's [SOURCE_VERIFICATION](../knowledge/research/v3-m2-first-release-candidate/SOURCE_VERIFICATION.md) Â§2. The record's `sourceAuthentication` and `rights` are both `UNRESOLVED`. Tests do not authenticate the transcription. `SOURCE_FACT` | Claude (domain) confirms meaning; Owner alone changes status |
| 2 | Provenance | **PENDING_OWNER** â†’ then **BLOCKED** until implemented | [RELEASE_GOVERNANCE_V2.md:185](../tuvi/RELEASE_GOVERNANCE_V2.md) still requires an API request id. A Claude Code session cannot obtain one. Revision 3.1 (A-attest) is `PROPOSED_NOT_ADOPTED`. [OD_RELEASE_PROVENANCE_OPTIONS](../planning/OD_RELEASE_PROVENANCE_OPTIONS.md) and [OD_M1_GOVERNANCE_CLOSURE](../planning/OD_M1_GOVERNANCE_CLOSURE.md) are `OPTIONS_PENDING_OWNER_DECISION`. The attestation validator exists, but it is inert and not wired into the checker. No request id is invented here. `OWNER_ADOPTION_REQUIRED` (G1, G2/OD-1b, G6) | Owner; then ENG (Phase 1) |
| 3 | Content digest | **BLOCKED** (no governed path to the proposed text) | The current digest was derived with `readV3Inputs()` â†’ record `contentDigest` **`8eb8605e1f5c60d61f2319ef2d59843fd557dd63281a641c34c82fde27e9f538`** (sourceRevision `a7b064d6â€¦`, editorialVersion `c872314bâ€¦`, `cohort-vi/1`, 0 revisions, 0 reports). It equals the packet's pinned current digest. The proposed digest `8a5a0e82a7e9ed68cda42ed02e591b98068a4cfafb755c0e89f6ef01dd111ebb` recomputes (`validate.mjs`: 0 problems). It is not reachable: [v3Revisions.js:15-18](../../backend/src/knowledge/v3Release/v3Revisions.js) requires `motivatedBy` to name a **recorded `rejected`** report for the base digest. The only genuine review of `8eb8605eâ€¦` is an unrecorded Sprint AB **approval** (sha256 `30a2be63â€¦`). No admissible rejection exists for this unit, and none may be manufactured. The current text is approved but flawed (see gate 9). Under K1a the motivation becomes an object (`b3.v3-editorial-revisions/2`), so `8a5a0e82â€¦` will **change** and must be recomputed. `SOURCE_FACT` | Owner (OD-3 = K1a or another path) |
| 4 | ENGINE_CAST fixtures | **PASS** (evidence class `ENGINE_CAST`, not an independent oracle) | `node backend/scripts/buildM2VuKhucFixtures.mjs --check`: "M2 engine-cast fixture evidence verified; no release inputs or artifacts written", exit 0. `node --test backend/test/m2VuKhucFixtures.test.mjs backend/test/m2VuKhucPrerequisites.integration.test.mjs`: 6/6 pass. Cases in [m2VuKhucFixtures.mjs:12-21](../../backend/test/fixtures/m2VuKhucFixtures.mjs): Tháº¥t SÃ¡t arm, PhÃ¡ QuÃ¢n arm, host-present negative, uncertain nominal positive. `SOURCE_FACT` | ENG |
| 5 | Calendar uncertainty | **PASS** | [v3Runtime.js:43](../../backend/src/knowledge/v3Release/v3Runtime.js): `conversion.calendar.certainty!=='COMPUTED'` â†’ `not_evaluable`. M4 calendar safety was merged in #270 (`fc34e0d3`). Coverage: the unknown fixture 1967-07-07 h18 (`BOUNDARY_UNCERTAIN`, nominal `APPLIES`) is served `not_evaluable` over HTTP ([m2VuKhucPrerequisites.integration.test.mjs:33-56](../../backend/test/m2VuKhucPrerequisites.integration.test.mjs)). The executor is never run for uncertain dates ([calendarSafety.integration.test.mjs:12-40](../../backend/test/calendarSafety.integration.test.mjs)). [MASTER_ROADMAP.md:143](../planning/MASTER_ROADMAP.md) and [CURRENT_STATUS.md:109](../planning/CURRENT_STATUS.md) (F-26) still describe the gate as missing, which is stale. `SOURCE_FACT` | ENG |
| 6 | Revision lifecycle | **PENDING_OWNER** | Schema `b3.v3-editorial-revisions/1` accepts only a rejection motivation. One review per digest applies (RG:191, `AI_DUPLICATE_REVIEW`), so a second review of `8eb8605eâ€¦` would be review shopping. K0 (withheld, unrecorded) is the only compliant state today. K1a (I1â€“I6, S2â€“S5) is `OWNER_ADOPTION_REQUIRED`. Its S2 code change also alters acceptance rules. `SOURCE_FACT` / `OWNER_ADOPTION_REQUIRED` | Owner, then ENG/GOV |
| 7 | Registered review prerequisites | **PENDING_REVIEW** (blocked behind gates 2, 3, 6) | [ai-reviewers.json](../knowledge/releases/ai-reviewers.json) registers `claude-opus-editorial` (`claude-opus-5-5`, default) and `claude-fable-escalation` (`claude-fable-5-1`, escalation only), both under OD-P2-02, `registeredAt` 2026-10-24T16:37:00Z. The V3 ledger has `aiVerification: []` for all four records. No V3 `ai-reviews/` or `revisions/` directory exists. No fresh separate-session review of any revised digest has been done. GPT reviewers are `NOT_APPROVED`. `SOURCE_FACT` | Separate reviewer session; Owner checks provenance |
| 8 | Release artifact compatibility | **PASS** | `node backend/scripts/buildV3Release.mjs --check`: exit 0, all four records `WITHHELD` / `AI_NO_DECISION`. The artifact is `b3.v3-release/1`, `b3-release-policy/3`, 4 Ã— `withheld`. The contract `b3.v3-public-interpretations/1` carries at most one item. With more than one match it returns `not_evaluable` ([v3Runtime.js:50](../../backend/src/knowledge/v3Release/v3Runtime.js)), checked after the chart/occupancy outcomes. **Covered by tests:** [v3RuntimeSelection.test.mjs:35](../../backend/test/v3RuntimeSelection.test.mjs), [v3PublicGateway.test.mjs:121,137](../../backend/test/v3PublicGateway.test.mjs), [m2VuKhucPrerequisites.integration.test.mjs:67-82](../../backend/test/m2VuKhucPrerequisites.integration.test.mjs) (both orders, no predicate execution). `SOURCE_FACT` | ENG |
| 9 | Public API + frontend privacy | **PASS** (engineering). **FAIL** for the *current* text's editorial suitability | `node --test` over the two M2 files plus `v3PublicGateway`, `v3RuntimeSelection`, `v3Publication`, `calendarSafety.integration`: 29/29 pass. `cd frontend; npx vitest run src/components/M2VuKhucPresentation.integration.test.jsx`: 5/5 pass. Roadmap-literal vocabulary (MIXED, "há»“ sÆ¡", "Ä‘Æ¡n vá»‹ nguá»“n") has 0 hits in the current text. The packet's broader `INTERNAL_VOCABULARY` hits `relationNoticeVi` ("hai Ä‘Æ¡n vá»‹", "Ä‘Æ¡n vá»‹", "má»™t danh tÃ­nh") and `sourceExplanationVi` ("sao chá»§ quáº£n"). The proposed text has 0 hits. The privacy tests do not certify prose suitability. `SOURCE_FACT` | Claude (text); reviewer confirms |
| 10 | Source and rights disclosures | **PASS** | Public `sourceDisclosureVi` and `provenance.noteVi` carry the RG Â§4 sentence ([RELEASE_GOVERNANCE_V2.md:155](../tuvi/RELEASE_GOVERNANCE_V2.md)). `provenance.sourceAuthentication` is `unverified` (asserted in the M2 HTTP test). The proposed text keeps the disclosure byte-identical. Rights stay internal and `UNRESOLVED`. No source authentication or rights clearance is claimed. `SOURCE_FACT` | Owner alone may change status |
| 11 | Layer sequencing (V3-P6 "publication never runs ahead of its layer") | **PENDING_OWNER** | [MASTER_ROADMAP](../planning/MASTER_ROADMAP.md) M2 scope note: if the owner reads it layer-wide, M2 waits for M3. Not decided. `OWNER_ADOPTION_REQUIRED` | Owner |
| 12 | Hosted CI | **PENDING_QUOTA / NOT_RUN** | `gh api repos/hptbee/b3_tuvi/actions/permissions` â†’ `{"enabled":false}`. Recent runs are `queued`. Local green results are not hosted results and never count as PASS. `BLOCKED` (ADMIN-1) | Admin |

### Other baseline checks (local, not hosted)

| Command | Result |
| --- | --- |
| `node scripts/release/check-star-ledger.mjs` (base = baseline, empty diff) | `star release ledger checks PASSED`, exit 0 |
| `node backend/scripts/buildStarRelease.mjs --check` | exit 0. 1 released (`tu_vi`, with its existing `WARNING â€¦ is RELEASED`), 13 withheld; supporting 0/12 |
| `node backend/scripts/buildContextualRelease.mjs --check` | exit 0. 0 released, 161 withheld |
| `node docs/knowledge/research/v3-m2-first-release-candidate/validate.mjs` | `{"problems":0}`, exit 0. It is checkpoint-bound: at this baseline the canonical inputs have not drifted, so it passes. A later failure from canonical drift is expected and must be reported as drift |
| `node --test docs/knowledge/research/v3-m2-first-release-candidate/validate.test.mjs` | 6/6 pass |

### Findings that do not change a release outcome

- **Stale status text.** [CURRENT_STATUS.md:109](../planning/CURRENT_STATUS.md) (F-26) says `matches[0]` drops a second record and that there is no calendar gate. [MASTER_ROADMAP.md:86](../planning/MASTER_ROADMAP.md) and [:143](../planning/MASTER_ROADMAP.md) say the same. Both are fixed in code (#264/#269, #270). The packet's [READINESS_CHECKLIST](../knowledge/research/v3-m2-first-release-candidate/READINESS_CHECKLIST.md) items 7, 10 and 11 are likewise superseded by #270/#272. The packet is frozen, so this record supersedes it rather than editing it. `SOURCE_FACT`
- **Packet validator weakness.** In `validate.mjs:30`, the term `\bÄuÃ´i\b` can never match, because JavaScript `\b` is ASCII-only and `Ä` is not a word character. The proposed text does not contain "ÄuÃ´i", so the packet result is unaffected. Any successor packet should use Unicode-aware boundaries. `SOURCE_FACT`
- The internal-vocabulary gate (Â§6 gate 5) is editorial, not mechanical. `textRegressionReasons` does not flag "Ä‘Æ¡n vá»‹" or "danh tÃ­nh". Making it mechanical would change evaluator outcomes. `OWNER_ADOPTION_REQUIRED`

## 2. Exact remaining gates, in order

1. **ADMIN:** re-enable GitHub Actions and check minutes and the spending limit (ADMIN-1).
2. **Owner (G1):** adopt or reject provenance revision 3.1 (R1â€“R4, EN and VI) from the owner's account, in its own decision-record PR. Also decide G2/OD-1b (first-time attestation) and G4/OD-2 (`tu_vi`).
3. **Owner (G5/OD-3):** choose the correction path for approved-but-flawed text: K1a, or record the existing approval and publish the current text. The second choice still fails the editorial handoff in gate 9.
4. **Owner:** rule on layer sequencing (gate 11). If the reading is layer-wide, stop here until M3.
5. **ENG (after G1, G6):** Phase 1 attestation enforcement activated (owner adoption record on the trusted base) and wired into CI, under CODEOWNERS review. An inert enforcer is proposed separately in the M1 Phase 1 PR #302 (`scripts/release/validate-attestation-enforce.mjs`).
6. **ENG/GOV (after K1a):** S2 owner-correction motivation (`b3.v3-editorial-revisions/2`) with its negative tests; S3 `OWNER_CORRECTIONS` entry; S4 correction PR (byte-identical history approval, attested if OD-1b allows, plus the revision with the proposed text). The PR shows `WITHHELD` and **no** `WARNING â€¦ is RELEASED`. Recompute the digest from the builder's output.
7. **Claude (domain):** confirm source meaning, the disjunction, scope and the final wording of the registered revision.
8. **Fresh review:** a separate session using `claude-opus-editorial` (Fable only on a documented escalation criterion). It reads only the bundle for the new digest. A rejection is kept as history.
9. **Approval-recording PR, on its own:** report plus attestation; `--sync-ledger`, `--write`, `--check`; the printed `WARNING v3-interpretation-units.v3u-UDI6dnVfa2h1Yzp0aGllbl9kaToy is RELEASED`; the artifact diff with only this candidate `released`; the owner verifies provenance before merge.
10. **Hosted CI PASS** on the exact head of every PR above and on each merge commit.

## 3. What must never happen

- Back-fill, invent or "reconstruct" request ids; edit any field of a reviewer report.
- Manufacture or relabel a rejection; re-review digest `8eb8605eâ€¦`.
- Record the Sprint AB approval without an adopted path. Under OD-REL-02 that publishes the current text automatically.
- Release more than this one unit, imply a full ThiÃªn Di reading, or drop the Tháº¥t SÃ¡t/PhÃ¡ QuÃ¢n disjunction or the adverse polarity and tail.
- Claim source authentication or rights clearance, or let an AI change either status.
- Count local, queued or disabled CI as a hosted PASS, or treat ENGINE_CAST fixtures as an independent oracle.
- Use a GPT reviewer or a new reviewer profile.

## Links

[M2 prerequisites](M2_VU_KHUC_PREREQUISITES.md) Â· [research packet](../knowledge/research/v3-m2-first-release-candidate/README.md) Â· [candidate reassessment](../knowledge/research/v3-m2-first-release-candidate/CANDIDATE_REASSESSMENT.md) Â· [editorial candidate](../knowledge/research/v3-m2-first-release-candidate/EDITORIAL_CANDIDATE.md) Â· [review package](../knowledge/research/v3-m2-first-release-candidate/REVIEW_PACKAGE.md) Â· [contextual publication](../tuvi/CONTEXTUAL_PUBLICATION_V1.md) Â· [editorial policy](../tuvi/INTERPRETATION_EDITORIAL_POLICY.md)
