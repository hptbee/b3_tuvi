# NC-01 Source Review dossier (R8)

**State: RESEARCH_PREPARED.** This dossier prepares NC-01 (pack SR-C-02, "Tiểu hạn anchor and direction (全書)") for a real Source Review session. It changes no status. No gate is MET, nothing is pre-marked N_A, and no panel decision, reviewer, signature or c9 case is recorded. Every scenario property below is an AI proposal (`AI_PROPOSAL_NOT_C9`). Nothing here is SOURCE_VERIFIED, HUMAN_VERIFIED, EXPERT_APPROVED or RELEASE_AUTHORIZED.

Machine-readable form: [DOSSIER.json](DOSSIER.json). Paths are relative to `docs/knowledge/research/` unless they start with `backend/`.

## 1. Identity and standard

| Item | Value |
| --- | --- |
| Candidate | NC-01, pack SR-C-02, temporal, a calculation rule (no dependencies) |
| Readiness record | `citation-readiness-v1/source-review-readiness/READINESS.json:5049` |
| Frozen scores | `knowledge-wave-3/temporal/SOURCE_REVIEW_CANDIDATES.json:2105` |
| Pack / dossier | `SOURCE_REVIEW_CANDIDATES.md:140`; `knowledge-wave-3-1/source-review/SOURCE_REVIEW_DOSSIERS.md:93` |
| Criteria c1–c10 | `knowledge-first-batch-36/SOURCE_REVIEW_PREFLIGHT.md:13-22` (c1 = L13 … c10 = L22) |
| Scoring rule | W3-C S1–S6, `knowledge-wave-3/temporal/SOURCE_REVIEW_CRITERIA_REASSESSMENT.md:32-37` (a proposal, HW3-C-08) |
| Calculation-rule mapping | same file :18 (F10): endpoints = anchor relation; modifiers = start age, step; exclusions = 童限 handover |
| Proposed profile label | `QUANSHU_CLASSICAL_MINOR_ANCHOR`, a researcher proposal. The research title suffix "(ages excluded)" is also a proposal, not a panel decision. |

## 2. Recorded gates (copied unchanged from READINESS.json)

| Gate | Criterion (L) | Recorded | Act recorded in READINESS.json | Age-dependent | Dossier states |
| --- | --- | --- | --- | --- | --- |
| c1 | source identity (L13) | PARTLY | PANEL accepts the WS2 1963110 pin | no | HUMAN_REVIEW_PENDING |
| c2 | governing text (L14) | PARTLY | PANEL ratifies WS2:177-179 | no | HUMAN_REVIEW_PENDING |
| c3 | operands (L15) | PARTLY | PANEL ratifies birth-year triad, sex | only S-A | HUMAN_REVIEW_PENDING |
| c4 | endpoints (L16) | PARTLY | PANEL ratifies start palace by triad, direction by sex | no | HUMAN_REVIEW_PENDING |
| c5 | modifiers (L17) | NOT_MET | answer HW3-C-06, or PANEL scopes ages and step out | yes | HUMAN_REVIEW_PENDING, PANEL_DECISION_PENDING |
| c6 | exclusions (L18) | NOT_MET | settle the 童限 handover, or scope it out | yes | HUMAN_REVIEW_PENDING, PANEL_DECISION_PENDING |
| c7 | profile compatibility (L19) | NOT_MET | PANEL records a decision for this exact scope (OWNER age convention first if ages are in scope) | precondition only | PANEL_DECISION_PENDING (+ OWNER_DECISION_PENDING under S-A) |
| c8 | provenance/rights (L20) | PARTLY | OWNER records reuse terms (OD-5) | only for WS2 181-183 | RIGHTS_PENDING, OWNER_DECISION_PENDING |
| c9 | independent designs (L21) | NOT_MET | DESIGNER writes cases after c3 | coverage only | INDEPENDENT_CASE_DESIGN_PENDING |
| c10 | predicate-affecting ambiguity (L22) | NOT_MET | PANEL accepts a bounded anchor-and-direction reading that leaves ages out | yes | HUMAN_REVIEW_PENDING, PANEL_DECISION_PENDING |

Tally 0 MET / 5 PARTLY / 5 NOT_MET / 0 N_A; rank share 0.375; ineligible; RELEASE_AUTHORIZED = NO. **All ten gates are unmet.** The full act text is in DOSSIER.json `gates.*.readinessWork`, and `counts.mjs` checks it against READINESS.json.

## 3. Evidence

**Governing Qing text (EV-Q1).** Wikisource 卷二, revid 1963110, revision sha1 `0e567caa9f0f1235b9b06a172d9b8b23a8b5b400`, committed under range SR-WS2-173-179 (`source-reproducibility-v3/qing-excerpts/EXCERPT_INDEX.json:238`, range hash `ed499990…b17f`). It is read in `source-reproducibility-v3/qing-excerpts/excerpts/ws2-1963110.txt`:

| WS2 line | Excerpt file line | Content (described, not quoted) | sha256 (LF-joined, no trailing LF) |
| --- | --- | --- | --- |
| 177 | L82 | heading of the 安小限訣 rule with the direction clause: sex decides direction, 陰陽 explicitly irrelevant | `dbfea513…f454` |
| 178 | L83 | blank | — |
| 179 | L84 | the four triad-to-start-palace clauses | `7660dcc2…56d2` |
| 177–179 | L82–84 | governing lines together | `f8375e3e…13d9` |

The same range holds WS2 173–175 (excerpt L78–80), which dai_han_anchor uses.

**Other material.**

| ID | Locator | Role |
| --- | --- | --- |
| EV-Q2 | `fortune/ziwei-quanshu-juan2-limits.txt` L9-10 | Old unpinned copy, not relied on. It has the EC-07 artefact. SC-06 is closed by EV-Q1. |
| EV-M1 | `knowledge-wave-2/w1-transcriptions/w1_juan3_K.txt` L83-85 (冊1 f80L c1-3) | Ming witness. AI transcription only; corroborative, not decisive. |
| EV-I1 | `fortune/modern-minor/review-context.txt:2439-2443` | iztro: another profile with the same anchors. Not a 全書 witness. |
| EV-T1 | T1 §10.3 (TC-12) and §21.3 (TC-15), via `TEMPORAL_MATRIX.md:31,34` | Another profile. Locators only; no T1 text. |
| EV-Q3 | WS2 l.181-183 and W1-K L86-88 (TC-14, `TEMPORAL_MATRIX.md:33`) | 童限 lines. **Not committed** in v3; committing them needs a new OWNER decision. |

**Witness variants (differing characters only).**

- **WV-1:** 自 (WS2) vs 起 (W1 AI) in the 申子辰 clause. This was the reason c2 was lowered from MET to PARTLY. Whether it affects the predicate is undecided.
- **WV-2:** [己/巳] uncertainty in the W1 AI transcription. It matters only if W1 is relied on (READER_MING, 冊1 f80L c1-3).
- **WV-3:** the 醜 artefact (EC-07) is in EV-Q2 only.

## 4. Current structural interpretation

- **Research reading** (TC-10..13, `TEMPORAL_MATRIX.md:29-32`; `TEMPORAL_PROFILES.md:73-75`):
  - The start palace is chosen by the birth-year branch triad (four triads).
  - Direction is set by sex alone, and 陰陽 is stated to be irrelevant.
  - Anchors and direction agree across Ming (AI), Qing, T1 and iztro.
  - The 全書 does **not** state the age on the start palace, the step (implied only, IH) or the 童限 handover (U-12).
- **Runtime** (read-only):
  - The classical `tieu_han` is `BLOCKED_SOURCE` with `direction_without_age_step`, and its missing parameters are `age_on_start_palace` and `step_size` (`backend/src/time/timeEngine.js:31,43,53,62`).
  - The opt-in `tieu_han_modern` uses profile `iztro-pinned-age1-sex-triad` (`backend/src/knowledge/modernMinorBinding.js:7`) with a caller-supplied nominal age (`backend/src/time/modernMinor.js:9-26`).
  - Its interpretation is blocked and `publicFortune` is false (`modernMinor.js:28-37`), and its binding is AI_CROSS_REVIEWED only (`modernMinorBinding.js:203-207`).
  - NC-01 would add a classical provenance label. It changes no runtime path, and any binding needs separate engineering authorization.

## 5. Age-related conditions

| ID | Item | Gates | Open record |
| --- | --- | --- | --- |
| AGE-1 | age on the start palace | c5, c10 | HW3-C-06. Silence vs profile: the 全書 is silent, while T1/iztro use the age-1 convention. |
| AGE-2 | step per year | c5 | implied only (IH); runtime `step_size` |
| AGE-3 | 童限 handover | c6 | HW3-C-06, U-12, TC-14 vs TC-15 |
| AGE-4 | age convention and its calendar basis | c3 (S-A), c7 precondition | OWNER convention "if ages are ever in scope" |

Under S3, a criterion that needs a positive statement where the source is silent stays NOT_MET. If ages stay in scope and HW3-C-06 confirms that the 全書 is silent, c5 and c10 cannot be met from this source.

## 6. Scope options (the panel has not chosen)

| Option | Claim | Affects | What remains |
| --- | --- | --- | --- |
| **S-A** include ages | start palace, direction, step, age per palace, 童限 handover | c3 gains an age operand; c5 and c6 need HW3-C-06; c7 needs the OWNER age convention first; c9 adds age/handover boundaries; c10 must resolve AGE-1 | all ten gates; plus READER_QING, an OWNER convention, and possibly an OWNER commit of WS2 181-183 |
| **S-B** exclude ages and step | start palace by triad, direction by sex | removes the age objects of c5, c6 and c10. The panel itself records those gates and must state the 童限 exclusion explicitly (silence does not satisfy c6, `SOURCE_REVIEW_CRITERIA_REASSESSMENT.md:14,52`) | c1, c2 (with WV-1/WV-2), c3 (year boundary, sex), c4, c7, c8, c9 |
| **S-C** intermediate (AI-identified): anchor, direction and step, with no absolute ages | relative sequence from the start palace | c5 keeps the step, which is only implied, so S3 applies; c6 needs an explicit exclusion; c9 adds wrap cases | everything in S-B, plus c5 and c10 for the step |
| S-X ages from T1/iztro | — | **outside NC-01.** This is a different profile (the existing modern runtime profile), and it cannot fill the 全書 gap (`TEMPORAL_PROFILES.md:3`) | its own candidate |

c5, c6 and c10 would leave NC-01's claim only if the PANEL records S-B. The recorded statuses stay as in READINESS.json until a panel record changes them.

## 7. c7 decision form (blank spec)

The form must record the following. All fields are blank. Layout and signature format depend on R9 (`human-review-protocol/`).

- **Session:** decision id; panel members with roles, OWNER appointment reference and conflict declarations; date.
- **Rule and scope:** the scoring rule adopted (S1–S6 or another); the scope option with reasons; named profile; subject; exact claim wording.
- **Text:** governing text with locators and `governingLinesSha256`; WV-1 and WV-2 rulings.
- **Rule content:**
  - operands, including the year-boundary definition and the sex values (age only under S-A);
  - endpoints;
  - modifiers ruling (age on anchor and step: in or out, with the source basis);
  - exclusions ruling (童限);
  - the c10 ambiguity list with resolutions.
- **Profiles:** compatibility with T1/iztro age-1 and the runtime `iztro-pinned-age1-sex-triad`, and which OWNER preconditions have been met.
- **Limits:** accepted conditions, and the fixed statement that this decision grants no runtime binding, interpretation or public release.
- **Outcome:** votes, dissent, attestations.

## 8. c9 independent case design (requirements, not cases)

- **Who:** a human DESIGNER who did not write the research packets. The panel picks the independence definition: independent of the implementation, or of both the implementation and the researcher (`SOURCE_REVIEW_CRITERIA_REASSESSMENT.md:17,53`). Appointment and blinding depend on R9.
- **When:** after c3 and the scope option are accepted.
- **Inputs:** only the accepted governing text and operands. The designer should not see the researcher proposals P1–P4, N1, B1, B2 (`EXAMPLE_PROPOSALS.json:633-735`), engine output or §9 below before designing.
- **Each case states:**
  - its id and type;
  - the scope option;
  - the complete input under the accepted operand definitions;
  - an expected output limited to what the scope claims;
  - a source locator;
  - a reachability argument from the rule;
  - the boundary partition;
  - the designer's identity and independence declaration, and the date.
- **Minimum coverage:**
  - positives for all four triads and both sexes;
  - at least one valid negative;
  - one boundary case for each boundary in the accepted scope.

## 9. Scenario properties (AI_PROPOSAL_NOT_C9; properties only, no outcomes)

| ID | Kind | Scope | Property |
| --- | --- | --- | --- |
| SP-P1 | positive | A, B, C | each triad yields the start palace WS2 179 assigns to it |
| SP-P2 | positive | A, B, C | both sexes give the same start palace and opposite directions |
| SP-N1 | negative | A, B, C | the 陰陽 of the year does not change the direction |
| SP-N2 | negative | A, B, C | a branch outside a triad never yields that triad's start palace |
| SP-N3 | negative | B, C | a request for an age-indexed palace is out of scope |
| SP-B1 | boundary | A, B, C | birth near the year boundary (definition per PQ-05) |
| SP-B2 | boundary | A, C | wrap across the end of the twelve-branch cycle, in both directions |
| SP-B3 | boundary | A | age on the start palace, only from an accepted source reading |
| SP-B4 | boundary | A | the 童限 handover, only from an accepted source reading |

The seven researcher proposals are NOT c9 designs. P1–P3, N1 and B1 already assume a step, so under S-B they go beyond the claim.

## 10. Rights (c8 stays PARTLY; no legal conclusion)

| Part | Status | Decision |
| --- | --- | --- |
| Wikisource rev 1963110 (EV-Q1) | EVIDENCE_AVAILABLE (EV-WS2-RENDER: CC BY-SA 4.0 footer; the 2020 revision may fall under 3.0), not owner-recorded | OWNER R-3 (`RIGHTS_DECISION_REGISTER.md:16`) |
| NAJ 子060-0001 images (EV-M1) | EVIDENCE_AVAILABLE (EV-NAJ-SECONDARY-USE), not owner-recorded | OWNER R-5 = OD-5 (`source-reproducibility-v3/HUMAN_VERIFICATION_QUEUE.md:29`) |
| iztro docs copy (EV-I1) | RIGHTS_UNCERTAIN (MIT vs footer) | OWNER R-4, only if EV-I1 is shown |
| WS2 181-183 | not committed | new OWNER decision, only under S-A |
| T1 | RIGHTS_UNCERTAIN | never quoted |
| Public repo, no licence | EVIDENCE_AVAILABLE | OWNER (`RIGHTS_DECISION_REGISTER.md:7`) |

## 11. Panel questions (draft)

1. **PQ-01 (scope):** S-A, S-B, S-C, or another stated scope?
2. **PQ-02 (c1):** Is rev 1963110 accepted as the source identity, given that the print behind it is unidentified?
3. **PQ-03 (c2):** Are WS2 177–179 the full governing text? Do WS2 181–183 belong to it?
4. **PQ-04 (c2/c10):** Is WV-1 predicate-affecting? Is WV-2 relevant if W1 is not relied on?
5. **PQ-05 (c3):** How is the birth-year branch defined near the year boundary (HW3-C-10)?
6. **PQ-06 (c3/c4):** Which sex values are operands? Is "direction by sex only" accepted?
7. **PQ-07 (c5):** For S-A or S-C, what is the source basis for the step and for the age on the anchor? If there is none, does the panel narrow the scope?
8. **PQ-08 (c6):** For S-A, how is the handover read? For S-B or S-C, what exclusion statement is recorded?
9. **PQ-09 (c7):** Is the claim compatible with, separate from, or in conflict with the runtime modern profile and T1?
10. **PQ-10 (c9):** Which independence definition applies, and who appoints the designer?
11. **PQ-11 (c8):** Which of OD-5, R-3 and R-4 must be recorded before c8 can be met?
12. **PQ-12:** Should dai_han_anchor be reviewed in the same session? That adds HW3-C-03 and HW3-C-10.
13. **PQ-13:** Does the panel adopt S1–S6 (HW3-C-08) to record statuses?

## 12. What a final approval record must contain

- **Identity:** record id, NC-01 / SR-C-02, date, and the panel with its OWNER appointment (R9 template).
- **Claim:** the scope option and the exact wording.
- **Text:** governing-text locators, revid, revision sha1 and `governingLinesSha256`.
- **Gates:** for each of c1–c10, the prior status, the new status, an evidence reference and the deciding role.
- **c7:** a reference to the completed c7 form.
- **c9:** the case set, with designer identity, independence declaration, case-file hash and reviewer check.
- **Readings and rulings:** the human readings used (HW3-C-06, the WV-1 gloss, and the WV-2 Ming reading if W1 is relied on), plus the variant and ambiguity rulings.
- **c8:** the OWNER rights records (OD-5, R-3, and R-4 if used).
- **Limits:** an explicit statement that it grants no runtime binding, interpretation or release. Those are separate records.
- **Closing:** dissent and signatures.

## 13. Observations (recorded, not acted on)

- **OBS-1:** The recorded c10 act and the research title presuppose S-B. The panel has not chosen.
- **OBS-2:** The year boundary decides the triad near new year. No NC-01 record lists HW3-C-10 as a dependency.
- **OBS-3:** Researcher proposals P1–P3, N1 and B1 need a step.
- **OBS-4:** The LF sha256 of `READINESS.md` (`296d4b47…7865`) differs from the output hash listed in its README (`59f26acb…88d4ae`). READINESS.json matches.
- **OBS-5:** The runtime cites the unpinned EV-Q2 as `reviewedExcerpt` (`timeEngine.js:51`).

## 14. Dependencies on R9

The panel constitution and appointment record, the c7 form layout and signatures, the c9 designer independence and blinding protocol, the approval-record template, and the status-change procedure all come from `human-review-protocol/`. This dossier supplies the NC-01 content for those templates and uses the same gate ids (c1–c10) and contract states.
