# Sprint G — P7 contract and source hardening

Incremental successor to merged [PR #223 research](../v3-p7-temporal-domain/README.md), from main `979283b02d7f8f224cffae0dc117aebddca6fcc4`. This packet does not restart P7 or rewrite its five candidates, nine calculation profiles or nine natal inputs. Only this directory and append-only freeze registration change. Codex phuontun's P6 release infrastructure, all runtime/frontend, canonical schemas/contracts, owner decisions, release tooling and public artifacts remain untouched.

**Outcome:** P7-A1/A2/A3 have a precise Draft2020-12 research schema, six example records and cross-record semantic checks. T01/T05 remain two predicate-ready **proposals**, not executable/released units. Three new real viewing controls discriminate a second natal Mệnh and an annual Mã palace change. T02/T03/T04 retain SOURCE_BLOCKED with more precise source findings. D-1/D-3/D-7 remain OPEN; method NONE; public temporal release WITHHELD.

**G1 limitation:** the original NAJ viewer and six frame-image requests all returned HTTP403. All nine requested half-page readings are BLOCKED_IMAGE_ACCESS. No new scan characters, Mệnh/Cục or printed markers were independently verified. Conditional arithmetic on the inherited chart labels still yields eight literal fits and one anomaly; this is not fresh image evidence or authentication. The 范丹 conflict remains unresolved. Image URL expansion is inherited from the Classical V1 pattern; inaccessible resource mapping is not claimed verified.

| Deliverable | Record |
|---|---|
| [Source re-verification](SOURCE_REVERIFICATION.md) | [image findings](image-findings.authored.json), [HTTP receipt](evidence/image-access.json), [source refs](source-refs.json) |
| [P7-A1/A2/A3 proposals](CONTRACT_AMENDMENTS.md) | [JSON Schema](temporal-proposal.schema.json), [status contract](status-contract.authored.json) |
| [T01/T05 hardening](CANDIDATE_HARDENING.md) | Six schema examples in [research evidence](research-evidence.json) |
| [T02/T03/T04 source findings](BLOCKER_RESEARCH.md) | [Node findings](blockers.authored.json) |
| [Independent controls](FIXTURE_EVIDENCE.md) | [Authored controls](fixtures.authored.json), pinned #223 witness reuse |
| [D-7 / H-P7-1/2 handoff](ENGINEERING_HANDOFF.md) | Acceptance sequence and separate owner/runtime/source/publication gates |
| [Independent review](REVIEW.md) | Findings and limitations |

Reproduce from repository root, Node built-ins only:

```sh
node docs/knowledge/research/v3-p7-contract-and-source-hardening/build.mjs --check
node docs/knowledge/research/v3-p7-contract-and-source-hardening/validate.mjs
node --test docs/knowledge/research/v3-p7-contract-and-source-hardening/validate.test.mjs
```

The research schema subset checker fails on unsupported keywords; it is not a replacement for an adopted production JSON Schema validator. A separate actual Ajv2020 replay compiled the schema and checked all six examples, publication rejection and nullable unknown operands. Replay using an **existing** installed dependency root:

```sh
node docs/knowledge/research/v3-p7-contract-and-source-hardening/verify-schema-ajv.mjs --dependency-root /workspace/b3_tuvi/backend
```

No runtime or upstream chart engine is executed to create acceptance expectations. Inherited ENGINE_CAST comparisons remain in #223, separate from source-rule-derived witnesses. This packet makes no fresh runtime parity claim. The existing independent UTC7 astronomical fixture and limited traditional natal derivation are reused; their shared source/calendar ancestry remains disclosed. No full natal/leap golden, clinical/event prediction, historical authentication, rights clearance, registered editorial approval or human/expert validation is claimed.

Pins use SHA-256 of normalized-LF UTF-8 files including their terminal LF; selected JSON targets use compact JSON.stringify bytes; line spans use inclusive one-based lines without terminal LF. Large prior corpora are referenced, not duplicated. Hashes prove retained bytes, not historical authenticity. Use the [canonical append-only freeze process](../../../../scripts/research/README.md).
