# Văn Xương editorial revision V2 — successor proposal

**PROPOSAL_ONLY — NOT PUBLICLY RELEASED.** Baseline: `17740e17732b999b3690896dc0cf03f659fee72c` (2026-10-24). PRs #181, #183 and #184 are merged. PR #182 remained open at discovery and owns Contextual Interpretation V2. Its referenced `INTERPRETATION_EDITORIAL_POLICY.md` is absent from this baseline: full compliance with an unmerged policy is **NOT_VERIFIABLE**. No draft policy is copied or adopted here.

## Scope and reading order

This separate versioned research root stages **one** record's editorial proposal. It does not extend or modify the frozen [Supporting Stars V1 packet](../supporting-stars-v1/README.md), its inputs, the other eleven records, source transcriptions, reviewer registry, ledgers, artifacts, public API or frontend. No sourceRevision, human decision or publication state is changed.

1. Read [proposed Vietnamese wording](PROPOSED_WORDING.md) as a coherent six-section candidate.
2. Compare the structured [proposal and complete candidate content](EDITORIAL_PROPOSAL.json), original field pointers and unchanged facts.
3. Inspect the [traceability matrix](TRACEABILITY.md) and the actual cited source ranges.
4. Read [independent findings and human blockers](REVIEW_FINDINGS.md) before judging readiness.

The proposal addresses PR #183 V-02, V-03 and V-04. It preserves favourable, adverse and neutral meanings, attribution, conditions and source disputes. It proposes no new deterministic rule and makes no certain personal prediction.

## Field-level changes

- `/records/7/editorial/overviewVi`: omit the unsupported categorical Vietnamese grouping and the catch-all adverse conclusion. Existing supported general characterizations remain; adverse meanings stay in their specifically qualified section.
- `/records/7/editorial/favourableVi`: preserve general W2 learning/versatility and other favourable material; separate the Vũ Khúc learning clause with its commentary terms from the civil/military variant. Tứ Mộ, Mão/Dậu/Tị/Hợi, Thân/Mệnh and tam phương are retained. Only Qing IZ3 explicitly names Khoa–Quyền–Lộc; Ming W1_D does not. Punctuation/conjunction is unresolved, not converted into a Boolean rule.
- `/records/7/editorial/unfavourableVi`: separate illness (hãm + độc thủ + sát, retaining lifespan-extension qualification), empty fame (Xương/Khúc + hãm + specified attacking malefics), and Phá Quân toil/wandering (Qing Dần/Mão + the recorded sát/Kình xung-phá expression). The Ming branch uncertainty and attack connective remain unresolved. Negative Liêm Trinh and forest/spring reclusion remain. This field becomes ordered paragraphs without changing the canonical section schema.
- `/records/7/editorial/limitationsVi/2`: remove the unsupported taxonomy assertion, retain the missing Q&A and verification limits. Limitations 0–1, all conditions/disputes paragraphs and all structured facts remain exact. The proposed patch replaces the limitations array but the validator enforces that only element 2 differs.

`classification.value=cat_tinh`, `groupAttested=false`, public `groupVi=null` and all original classification evidence remain. Omission is not a claim that the Vietnamese convention is false, nor a new classical classification. No new citation is introduced. The owner must decide whether to accept omission or separately authorize a registered, rights-assessed Vietnamese witness for a later revision.

## Integrity and digest consequences

- Original content digest (unchanged): `3373bf190a4ef073fd17becb41ec1dd491e7ca3e54172cc09182ee7adf8910b3`.
- Original sourceRevision (unchanged): `eafa0040a6a6d0e2cd1d10f2615159645dd5948b0799a6b034b3078d50a4ed5d`.
- Original editorialVersion: `supporting-stars-v1.editorial.2`.
- **Candidate digest, unapproved:** `8fa5e7dbcb34805ba4383975f39ece601c6fba81b6db4c7d4514c8ad27d52349`.

`deriveCandidate` clones the original Văn Xương record, applies only four whitelisted editorial fields, and calls the existing pure `buildSupportingPublicContent` and `contentDigestOf`. It writes no canonical input and does not run artifact generation or ledger synchronization. The stored six-section candidate and human-readable rendering must exactly match this derivation. The proposal's candidate version is a noncanonical label, not a registered production version. There is no fabricated candidate sourceRevision.

### One-record successor feasibility and owner decisions

An isolated test of the existing assembler proves that applying this one-record wording patch while retaining baseline version metadata reproduces all **eleven other records byte-for-structure unchanged**. That experiment is only a scope proof, not an activation proposal to silently reuse an old editorial version.

The frozen assembler assigns its **global** editorial input version to every record, then includes that version in the sourceRevision projection. A blind global bump therefore changes all twelve editorialVersion/sourceRevision values even when eleven public contents are unchanged. A formal one-record successor needs a **separately authorized versioning/assembler strategy** that preserves the other eleven identities, rather than editing frozen inputs or running their write mode. This dependency is reported here; no production assembler is changed.

Before any activation, the owner must:

1. Authorize the narrowly scoped successor and choose omission versus separately sourced terminology. Do not treat this proposal as adopted content.
2. Reconcile the actual adopted editorial policy after PR #182; do not infer adoption from a reference.
3. Commission human source/editorial assessment of branch/conjunction/variant scope and V-01 gaps, plus rights/originality/attribution review. Resolve evidence sufficiency explicitly; uncertain source images cannot be blessed by local hashes.
4. Approve a successor version/identity/assembler approach with assertions that all eleven unaffected records remain unchanged. Any new evidence and resulting sourceRevision must be computed by the authorized successor workflow, not invented here.
5. Prepare/freeze the successor in its own reviewed change and bind genuine human decisions to its **final** digest through the established four gates. Any deliberately authorized ledger alignment or artifact build belongs in that later change. No old-digest decision transfers automatically.

Source authenticity, rights and human publication approval remain separate from internal editorial readiness. This proposal is internally prepared for human review after the supported corrections; it is not ready for public release.

## Validation and its limits

```sh
node docs/knowledge/research/van-xuong-editorial-revision-v2/validate-proposal.mjs
node --test docs/knowledge/research/van-xuong-editorial-revision-v2/validate-proposal.test.mjs
node docs/knowledge/research/supporting-stars-v1/assemble-supporting-stars.mjs --check
node docs/knowledge/research/supporting-stars-v1/validate-supporting-stars.mjs
node --test docs/knowledge/research/supporting-stars-v1/validate-supporting-stars.test.mjs
node scripts/research/validate-research.mjs
node scripts/research/freeze-research.mjs --check
node scripts/release/check-star-ledger.mjs
node backend/scripts/buildStarRelease.mjs --check
node scripts/check-doc-links.mjs
git diff --check
```

The read-only proposal validator checks exact target/version/file pins, canonical content shape and digest, complete field traceability, fourteen existing locators/full-source hashes, structured per-witness scope and unresolved blockers. Literal-source regression assertions are separate from editorial wording hashes. Wording hashes bind this reviewed candidate to its declared scopes and catch changes even if content/digest are regenerated; **they do not understand arbitrary Vietnamese or prove semantic truth**. A substantive new wording needs fresh review and a new proposal version. Full-file and line hashes confirm local bytes, not source authenticity, source independence or rights.

This validator is checkpoint-bound to the recorded canonical inputs. Later legitimate governance/content changes require a new assessment; do not weaken pins to make an obsolete snapshot green. The proposal is frozen through additive entries in the existing manifest only after review. Existing entries and every original research file stay unchanged.

Executed local focused checks: proposal **21/21 tests**, original Supporting Stars validator **3/3 tests**, relevant content/release/runtime/packaging/ledger **49/49 tests**, no skips; original assembly and source validation pass. Both artifacts remain current: main 0 released/14 withheld, supporting 0 released/12 withheld. Final base-anchored integrity and documentation receipts are recorded in the PR after the additive freeze check; local results are not hosted CI status. No browser E2E is applicable to this proposal.

For private comparison only, the merged workbench can generate the unchanged canonical record:

```sh
node scripts/review/generate-star-review.mjs --library supporting --star van_xuong
```

Its `.b3/star-review/supporting/van_xuong.md` output stays ignored and is not committed. It displays the canonical V1 content, **not** this proposal. No private packet is quoted or promoted into a public route by this change.
