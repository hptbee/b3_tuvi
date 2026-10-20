# Rights and product publication path (worker R6)

**Not legal advice. No legal conclusion is reached.** Rights holders of T1, V1 and H1 stay `UNKNOWN`. Nothing here grants permission, activates public interpretation, edits code or changes `RECORD_GRANTS` (empty) or any release gate. No T1, V1 or H1 text appears. Machine-readable form: [PROPOSAL.json](PROPOSAL.json). Overall outcome: `NO_NEW_EVIDENCE` for the inherited A12 decisions (cited, not repeated); this file adds a concrete step order and a new opt-in proposal. Every item below is a proposal, `REQUIRES_POLICY_CHANGE` or `REQUIRES_RIGHTS_CLEARANCE` unless marked `ENGINEERING_SAFE_TO_PREPARE`.

Inherited: A12 `RIGHTS_INTEGRATION.md` (LOW-RISK WORKING PRACTICE vs BLOCKED; T1/V1/H1 defaults; RP-08 blocked), RP-01..14 in `human-review-preparation-v1/rights-policy/`, `REMEDIATION_MATRIX.json` (1,982 occurrences). The roadmap file `docs/planning/TUVI_ACTIVE_ROADMAP.md` is absent on this branch and was skipped.

## 1. Reducing unnecessary protected quotations

Counts are occurrences from `REMEDIATION_MATRIX.json` `counts`. Reduction needs RP-02, RP-04 and an engineering offsets step first (1,910 rows lack source offsets). Nothing below edits a frozen file now.

| Order | Category (strategy) | Count | Replacement | Why this order |
| --- | --- | --- | --- | --- |
| 0 | Pilot: P1 rows | 80 (41 locator+hash, 31 canonical ref, 8 minimal excerpt) | per row, below | Highest exposure per row, none engineering-bound (RP-14) |
| 1 | CANONICAL_REFERENCE_CANDIDATE | 389 | one retained representative per `coreSha256` group; others become a reference to the canonical id | Removes duplicates, no new wording |
| 2 | LOCATOR_AND_HASH_CANDIDATE | 339 | source id + edition id + locator + LF sha256 + length | Lowest risk for the tree |
| 3 | MINIMAL_EXCERPT_CANDIDATE | 67 | locator+hash by default; a shorter span only after a per-span human choice | A shorter span is still a copy |
| 4 | REQUIRED_FOR_TEXTUAL_COLLATION | 152 | compared segment (at most 4 differing characters) plus hash and diff | The wording itself is the evidence |
| 5 | HUMAN_EDITORIAL_REVIEW | 123 | independent rewording by a human editor (section 2) or locator+hash | RP-08 |
| 6 | RETAIN_PENDING_RIGHTS_REVIEW | 772 (term/name sequences) | no change; RP-06 decides | Not passages |
| 7 | ENGINEERING_BLOCKED | 140 | wait on a backend change (D3/D6/S9C) | `REQUIRES_POLICY_CHANGE` |

Steps 1-7 total 1,982 (the P1 pilot rows are inside steps 1-3).

Per-row replacement record (all fields mandatory, no quoted text): `sourceId` (T1/V1/H1), `editionId`/layer (for example the T1 PDF text layer), `locator` (page/line and character range), `sha256Lf` of the NFC LF content, `codePointLength`, `variantsMax4` (0-4 differing characters). Hash assertions require exact NFC equality (RP-03 default). A replacement preserves hash-bound checks only where the hash is unchanged (`survivesLocatorPlusHash`); D1/D3/D6/D7/D8 and S9C dependencies still break and need RP-04/RP-05 first.

Not claimed: that any reduction clears rights, removes Git history copies (RP-12), or makes release allowed.

## 2. Independent Vietnamese editorial wording practice

Proposal (`AI_RECOMMENDED_FOR_VN_PROFILE`, method only):
1. Start from the structured claim (star, palace, condition, source locator) and the A5 terminology, never from a source sentence.
2. The author does not have the source passage visible while drafting. Record this attestation.
3. Use a different structure, order, examples and rhythm from the source; no sentence-by-sentence restating.
4. A second reviewer (human; naming the role is `REQUIRES_POLICY_CHANGE`) compares draft to source using the close-paraphrase test: if the sentence cannot be written without the source sentence in view, treat it as a copy.
5. Record per text: `wordingId`, `claimId` (internal only, never exposed with preview content; see section 4 safeguard 13), author role, reviewer role, date, attestation, `sha256Lf` of the wording, and the source locators it is based on, without source text.

**Paraphrase does NOT automatically resolve copyright.** A close paraphrase is a risk and is handled as a copy. The line between independent and close wording is a legal question (RP-10) and stays `UNKNOWN`. Independent wording is only `ENGINEERING_SAFE_TO_PREPARE` as an internal draft, not placed in product. The 139 V1 project-wording rows stay BLOCKED until rewritten by a human editor (RP-08).

## 3. Third-party attribution

All notice files go in a separate PR, new files only; excerpts and frozen files are not edited. Attribution is a courtesy or a licence condition, never a licence for T1/V1/H1.
- **Wikisource Qing 全書 (BY-SA):** the notice names the licence (CC BY-SA 4.0, older edits possibly 3.0; GFDL observed), page URL and history URL, and revisions 7913704, 1963110, 2268626. Excerpts remain verbatim and isolated in `source-reproducibility-v3/qing-excerpts/`; no blending into project text, because modified or added content raises share-alike. Reach of share-alike on the repository is a legal question, `UNKNOWN`.
- **NAJ 子060-0001:** credit string 国立公文書館所蔵; mark any modification (for example "processed by the project"); no claim that modified data is NAJ's; URL plus hash; no NAJ images. Catalogue metadata CC0 per A12. Recording the terms is an owner addendum.
- **iztro (MIT):** (owner flag: the inherited "do not use the transcription page" conflicts with all 14 existing claims and R1's Juan2 source, which come from that page; the owner must reconcile this, it is not resolved here) keep the copyright and permission notice with the software; do not use or display its transcription page until the MIT versus all-rights-reserved footer conflict is reconciled.
- **T1, V1, H1:** cite by id, locator, hash, length only.

## 4. Optional opt-in "AI-editorial research preview" (proposal)

Status: `REQUIRES_POLICY_CHANGE` and `REQUIRES_RIGHTS_CLEARANCE`. Nothing here is built or authorized. It does not activate public interpretation (`publicRelease` stays withheld; this is a different, separately gated surface) and it adds no release grant to `RECORD_GRANTS`. **The preview IS a publication channel**: showing AI-drafted text to users is a publication act that needs its own recorded release authorization (a separate owner decision, D-R6-09), distinct from and not implied by any existing gate.

**Prerequisites (do not exist today).** Authentication and an age or adult check do not exist: the backend depends only on express, cors and dotenv. "Authenticated adult" and "per-user opt-in" are therefore prerequisites to be built under a separate decision (`REQUIRES_POLICY_CHANGE`), and "adult" is not testable without such a system. Until then S10 and the audience rule cannot be verified.

**Proposed product policy.**
- Who may see it: only an authenticated adult user who explicitly opts in on a dedicated screen after reading the notice; default is not visible. Optional narrower first stage: named testers only.
- Labelling: every item carries the fixed label "AI-drafted editorial text. Not verified by an expert. Not a prediction." (Vietnamese version to be written under section 2) and a visible badge; the label is part of the data, not only the UI.
- Disclaimers: reflective reading aid; no prediction of events, health, illness, death, fertility or family outcomes; no advice; sources shown as id + locator only, no source sentences.
- Content: only wording that passed section 2 and is recorded, with no T1/V1/H1 text and no close paraphrase.
- Owner authorization (separate, written, recorded, not inferred from this document): (a) approve the product policy; (b) rights clearance (RP-09/RP-10 legal advice or written grant) for the wording and sources it draws on, which stays `REQUIRES_RIGHTS_CLEARANCE`; an owner choice to proceed despite residual risk is an owner policy choice, not a rights state and not clearance; (c) approve the reviewer roles; (d) name the kill-switch owner. All are `REQUIRES_POLICY_CHANGE`; items touching source text are also `REQUIRES_RIGHTS_CLEARANCE`.

**Testable technical safeguards** (each is an assertion S1-S12 in PROPOSAL.json; to be implemented as tests later, not built now):
1. Feature flag default off; a missing or unparseable value means off.
2. Separate route and separate response field (`aiEditorialPreview`); never inside the meaning API payload or any future expert-verified interpretation field (those expert-verified fields do not exist yet; they are future fields).
3. Never mixed: a response containing preview content has no (future) expert-verified or released content, and the reverse.
4. Release-grant invariants unchanged: `RECORD_GRANTS` stays empty arrays, `evaluateRecordRelease` output is identical with the flag on or off, `publicAllowed` false for every record.
5. Preview content must carry `provenance: ai_editorial`, `expertVerified: false`, `releaseAuthorized: false`, the label text and a wording id; a missing field makes the serializer fail closed.
6. Content gate: no T1/V1/H1 run (hash denylist), no Han run over 4 characters, no deterministic health/illness/death/fertility/family claim type.
7. Audit logging records feature version, wording ids, timestamp and an anonymous id; never birth data, chart inputs or results; a test checks log fields against an allowlist.
8. Kill switch: one server-side flag turns the route to 404 and removes the field within one config reload; a test toggles it mid-session.
9. No shared caching of preview responses; noindex, no sitemap entry.
10. Opt-in is stored per user and revocable; revocation removes the field.
11. Static denylist of forbidden terms (section 5) over the preview schema, labels and copy.
12. Distinct id prefix for preview items.
13. No withheld-claim linkage: no preview item is derived from, keyed to or linkable to any withheld `claimId`; no shared or derivable ids; wording records keep `claimId` internal only.
14. `evaluateClaimRelease` output is identical with the flag on and off (in addition to `evaluateRecordRelease`).
15. A test joins `/analyze` output with preview output and finds no shared or derivable ids (claimIds, claimApplicability entries, sourceReferences).

Owner note (pre-existing, not created here): `/analyze` already returns claimIds, claimApplicability (eligible) and sourceReferences for WITHHELD claims publicly (analyze.js spreads the analysis; pipeline.js:140-148). That exposure is itself an open issue for the owner (roadmap E-02) and is why safeguards 13-15 exist.

## 5. Strict separation from expert-verified interpretation

- Terminology: the preview uses its own terms: `ai_editorial`, `AI_EDITORIAL_PREVIEW`, "bản nháp biên tập AI". The words `verified`, `expert_approved`, `owner_released`, `released`, `SOURCE_VERIFIED`, `HUMAN_VERIFIED`, `EXPERT_APPROVED`, `RELEASE_AUTHORIZED` are forbidden in preview fields, labels and copy.
- Data fields: separate namespace and schema (`aiEditorialPreview.*`); no shared id space with `claimId` of released claims, no reuse of `approvedWording`, no field named `interpretation` or `releasePermission` populated from the preview.
- Never promoted: a preview text becomes released content only through the existing human source review, runtime approval and owner release path, which this proposal does not change.

## 6. Recommended order

1. RP-01 confirmed; repository third-party notice and attribution files (`ENGINEERING_SAFE_TO_PREPARE`).
2. Owner decisions RP-02, RP-03, RP-04; RP-10 legal questions in parallel.
3. Engineering offsets, then the P1 pilot (RP-14).
4. Steps 1-5 of section 1.
5. Editorial wording practice with a named second reviewer (RP-08).
6. Only then: owner decision on the section 4 preview; tests for the section 4 safeguards are written before any code.
7. Public interpretation stays untouched by all of the above.

## Decisions required

See `requiredDecisions` in PROPOSAL.json: D-R6-01 to D-R6-11.
