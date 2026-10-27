# Sprint J — Body and CSI07 source hardening

Incremental successor to PR #227, based on `f1dcc3f06a72136f22c5dd73f13643830f44c32a`. Research only. Twelve bounded clause records; **zero newly predicate-ready whole interpretations, zero executable/released units**. Exact modern definitions narrow the blockers; they do not select owner decisions or change frozen expectations.

- [Body source analysis](BODY_SOURCE_ANALYSIS.md) and [six-function matrix](BODY_SEMANTICS_MATRIX.md).
- [CSI07 source gate](CSI07_SOURCE_GATE.md).
- [Versioned research proposals](PROPOSED_INTERPRETATION_UNITS.md).
- [Independent witnesses and limitations](INDEPENDENT_WITNESSES.md).
- [Decision dependencies](DECISION_DEPENDENCIES.md) and [engineering handoff](ENGINEERING_HANDOFF.md).
- [Independent review](REVIEW.md).

Machine records: [clauses](clauses.authored.json), [source spans](sources.authored.json), [fixtures](fixtures.authored.json), [input pins](input-pins.json), [fixed review target](review-contract.json), [generated evidence](research-evidence.json). Reuse prior source passages by reference; four short additional T1 definition/context captures are included. No copied P1–P5 corpus or new runtime loader.

From repository root:

```bash
node docs/knowledge/research/v3-body-and-csi07-source-hardening/build.mjs
node docs/knowledge/research/v3-body-and-csi07-source-hardening/build.mjs --check
node docs/knowledge/research/v3-body-and-csi07-source-hardening/validate.mjs
node --test docs/knowledge/research/v3-body-and-csi07-source-hardening/validate.test.mjs
python3 docs/knowledge/research/v3-body-and-csi07-source-hardening/verify-pdf.py /tmp/j-tan-bien.pdf
```

PDF replay requires pypdf and the external PDF at the acquisition URL/hash; offline source-span checks remain mandatory. Build never updates authored records, review-contract or pins. Changes to a fixed research target require substantive re-review, not automatic reblessing by regeneration.

Modern PDF was re-fetched HTTP200, and rendered pages6/25/33/54/78 were visually read. This verifies a modern digital working edition, **not an original historical scan**. Qing pinned HTML was re-fetched with the prior exact hash. NAJ original viewer returned403; no new original-edition comparison is claimed. Authentication and rights remain UNRESOLVED; AI research review is neither expert approval nor the registered release-editorial process. Method NONE; all owner decisions remain open.
