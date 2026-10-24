# Readiness matrix and exact review pins

Baseline: `095cb6fed92436f65688c25ddb710ecde7678ff8`. All statuses describe this
snapshot, rechecked unchanged after rebasing onto main `0eeb849441e9d8800b877027ced07f072af484a8`
(PR #179). A later source/editorial revision must rederive and repin the record;
never copy an approval from these hashes to another digest.

## Four-star summary

| Star | Source readiness | Editorial readiness | Rights readiness | Owner gate | Overall review assessment |
| --- | --- | --- | --- | --- | --- |
| Tử Vi | NEEDS_HUMAN_REVIEW: coherent local evidence, print authenticity unverified | NEEDS_HUMAN_REVIEW: no new material defect confirmed; review as-is | NEEDS_HUMAN_REVIEW: no clearance decision | BLOCKED: no reviewer/decision | READY_FOR_HUMAN_REVIEW |
| Thiên Phủ | NEEDS_HUMAN_REVIEW: verify Ming title glyph and three recorded disputes | NEEDS_HUMAN_REVIEW: retain conflicting readings; review as-is with source questions | NEEDS_HUMAN_REVIEW: no clearance decision | BLOCKED: no reviewer/decision | NEEDS_SOURCE_VERIFICATION |
| Lộc Tồn | NOT_VERIFIABLE: full Chinese placement rule and Q&A absent; resolve brightness scope | NEEDS_HUMAN_REVIEW: retain adverse/conditional meanings and source limitations | NEEDS_HUMAN_REVIEW: no clearance decision | BLOCKED: no reviewer/decision | NEEDS_SOURCE_VERIFICATION |
| Văn Xương | NOT_VERIFIABLE: full placement rule/Q&A absent; Ming readings unverified | BLOCKED: resolve source-condition loss and unsupported practice terminology proposals | NEEDS_HUMAN_REVIEW: no clearance decision | BLOCKED: no reviewer/decision | NEEDS_CONTENT_REVISION |

Local citation integrity is PASS for all four; authenticity is not. Missing source
rules limit strength of identity verification, not canonical engine-ID matching.
The research packet's supporting `identity.status: verified` is its own AI research
classification, **not human source verification**.

## Identity and integrity (A/B)

Canonical names/IDs match `backend/src/engine/starCatalog.js`. Main-star packet:
[STAR_LIBRARY.json](../../research/star-library-v2/STAR_LIBRARY.json); supporting
packet: [SUPPORTING_STARS.json](../../research/supporting-stars-v1/SUPPORTING_STARS.json).
Selectors below mean `records.find(r => r.starId === id)`, not a copied meaning.
Content version equals library ID for each current public DTO.

### Tử Vi (`tu_vi`)

- Library/content version: `star-library-v2`; packet schema `b3.star-library/2`.
- Record: `star-library-v2.tu_vi`; editorial version `skv2-editorial-3`.
- Source revision: `fb80b9fa75ecdcbc1fbee64bedf88dc9130f0c6a05214b330aa309485e6e9e8b`.
- Canonical content digest: `99b7f5b1dab38e85de449058bc79ce79aac108e9892a838d8cddadc9a70d8dde`.
- Derivation/digest/ledger alignment: **PASS**, using the canonical assembler,
  `contentDigestOf`, library evaluator and `buildStarRelease.mjs --check`.
- Artifact publication: **WITHHELD**; four empty gate arrays, each
  `passed: false`, `reason: GATE_NO_DECISION`. Packet source review remains
  `not_executed` and `editorial.secondReview: pending`.

### Thiên Phủ (`thien_phu`)

- Library/content version: `star-library-v2`; packet schema `b3.star-library/2`.
- Record: `star-library-v2.thien_phu`; editorial version `skv2-editorial-3`.
- Source revision: `ad35148b722b34becc3e9a25515e8a6cb4c507b134633511e548c1b6d9b302d9`.
- Canonical content digest: `1572053db3f113557a654e13c57de1b0d2ac3266baccb4f0f4d618c0ff302d66`.
- Derivation/digest/ledger alignment: **PASS**, using the canonical assembler,
  `contentDigestOf`, library evaluator and `buildStarRelease.mjs --check`.
- Artifact publication: **WITHHELD**; four empty gate arrays, each
  `passed: false`, `reason: GATE_NO_DECISION`. Packet source review remains
  `not_executed` and `editorial.secondReview: pending`.

### Lộc Tồn (`loc_ton`)

- Library/content version: `supporting-stars-v1`; packet schema `b3.supporting-star-library/1`.
- Record: `supporting-stars-v1.loc_ton`; editorial version `supporting-stars-v1.editorial.2`.
- Source revision: `16089c4f6ce147e61efaca5e6767aa9537c32574fa51d3410660f44d03889376`.
- Canonical content digest: `72b37fb7339d4da3cbfeda4c1753001063cf704cdd10919094b0a66be8c97361`.
- Derivation/digest/ledger alignment: **PASS**, using the canonical assembler,
  `contentDigestOf`, library evaluator and `buildStarRelease.mjs --check`.
- Artifact publication: **WITHHELD**; four empty gate arrays, each
  `passed: false`, `reason: GATE_NO_DECISION`. Packet source review remains
  `not_executed` and `status.secondReview: pending`.

### Văn Xương (`van_xuong`)

- Library/content version: `supporting-stars-v1`; packet schema `b3.supporting-star-library/1`.
- Record: `supporting-stars-v1.van_xuong`; editorial version `supporting-stars-v1.editorial.2`.
- Source revision: `eafa0040a6a6d0e2cd1d10f2615159645dd5948b0799a6b034b3078d50a4ed5d`.
- Canonical content digest: `3373bf190a4ef073fd17becb41ec1dd491e7ca3e54172cc09182ee7adf8910b3`.
- Derivation/digest/ledger alignment: **PASS**, using the canonical assembler,
  `contentDigestOf`, library evaluator and `buildStarRelease.mjs --check`.
- Artifact publication: **WITHHELD**; four empty gate arrays, each
  `passed: false`, `reason: GATE_NO_DECISION`. Packet source review remains
  `not_executed` and `status.secondReview: pending`.

## Four stars × four gates (D/F)

Every cell below is **BLOCKED mechanically** (`GATE_NO_DECISION`). The evidence
judgments named within each cell are NEEDS_HUMAN_REVIEW or NOT_VERIFIABLE; they
are not alternative implementations of gate eligibility.

| Star | research_evidence | vietnamese_editorial | rights_clearance | owner_publication |
| --- | --- | --- | --- | --- |
| Tử Vi | Local table/block/Q&A hashes available; human checks print fidelity, shared-family limits, brightness/support qualification (S-01/T-01) | Complete draft inspectable as-is; confirm attribution and adverse lonely-ruler scope; full policy unavailable (E-00) | Inspect iztro and NAJ terms; assess independent Vietnamese wording (R-01/R-02) | Appoint humans, enforce ruleset, resolve policy, then decide current digest after other gates |
| Thiên Phủ | Check W1_K L141 title reading; adjudicate or explicitly retain governance/interaction alternatives (P-01/P-02) | Verify all three disputes remain intelligible; do not suppress adverse interpretation | Same rights sources as Tử Vi; no license observation is a grant | Confirm treatment of unresolved traditions; owner cannot approve own other gates |
| Lộc Tồn | Obtain/check Ming frame76R and Qing Q&A; assess brightness conflict and narrow examples (L-01/L-02) | Inspect eight themes and conditions; preserve narrow adverse statements, avoid inventing an alias (L-03) | Inspect iztro/NAJ terms; no clearance from absence of copied Vietnamese books | Decide whether existing limited identity evidence suffices or require new frozen revision |
| Văn Xương | Check frame75 placement rule, Q&A and brightness/variant sources (V-01) | Resolve V-02/V-03/V-04 before approval; any adopted public wording change needs a new digest | Inspect iztro/NAJ and WS1 contributor/attribution terms (R-01..R-03) | Choose source-backed Vietnamese terminology policy; review revised digest only |

Shared missing evidence: authorized reviewer identities/roles, all 16 actual human
decisions, rights determinations, and repository ruleset enforcement evidence.
The current 26-star all-withheld artifacts remain exact canonical derivations.

## Mechanical requirements

| Requirement | Result | Evidence / limit |
| --- | --- | --- |
| Exact engine identity/library/schema/version | PASS | Canonical catalog, packets, separate profiles/artifacts |
| Content rederives and hashes; source revision current | PASS | Both assembler `--check` and packet validators; evaluator content checks |
| Local cited files/ranges/hashes | PASS | 244 locator occurrences, 134 distinct per-record ranges, zero mismatches |
| Ledger/artifact sync and full26 withholding | PASS | Canonical derivation + `--check`; separate main14/supporting12 |
| Authorized human reviewer registration and gate decisions | BLOCKED | Registry0; all 16 target gate arrays empty |
| Historical source authenticity/independence | NEEDS_HUMAN_REVIEW | Hash equality is not print collation; W1 AI-only |
| Missing full supporting placement/Q&A sources | NOT_VERIFIABLE | Specific missing witnesses listed in SOURCE_GAPS |
| Vietnamese meaning/rights acceptance | NEEDS_HUMAN_REVIEW | Source and editorial blockers remain open |
| Full OD-INTERP-01 compliance; actual GitHub ruleset enforcement | NOT_VERIFIABLE | Referenced policy absent; tracked settings not proof of hosting configuration |

See [validation](VALIDATION.md) for exact commands, source classes and independent
review. See [handoff](RELEASE_HANDOFF.md) for the actions that reduce each blocker.
