# F-01 Phase 2 — Supporting placement audit

Successor to #217/#218/#227/#231, baseline `2a42d0f36501b2b702e8d5f2ff2b8d26b36ef717`. **37 newly audited Ref001 star instances**, ten source-supported supporting-star families and one modern Tràng Sinh metadata family. Before:97=25reused+7prior audited+65unaudited. After:25+7+37+28remaining. F-01 stays **PARTIAL_NOT_COMPLETE**; source-profile evidence is not an accuracy percentage, historical truth, approved school or interpretation permission.

20 real inputs (13reused,7new), three separately recorded hand controls, explicit source-profile and identity distinctions. The comparison has1200MATCH and300SOURCE_AMBIGUOUS primary rows, zero MISMATCH/new SCHOOL_VARIANT;740 external comparison coordinates and120 anchor checks match. Multiple source profiles and12stage labels are not counted as new star instances.

- [Risk priority matrix](RISK_PRIORITY_MATRIX.md): all65 initial unaudited IDs, plus explicit P3 reconciliation.
- [Exact source rules](SOURCE_RULES.md) and [independent derivations](INDEPENDENT_DERIVATIONS.md).
- [Fixtures/ancestry](FIXTURE_EVIDENCE.md) and [engine comparison](ENGINE_COMPARISON.md).
- [V3 semantic impact](SEMANTIC_IMPACT.md), [remaining gaps](REMAINING_GAPS.md), [Codex phuontun handoff](ENGINEERING_HANDOFF.md), [review](REVIEW.md).

Machine records preserve authored [rules](rules.authored.json), [profile/node bindings](bindings.authored.json), [sources](sources.authored.json), [fixtures](fixtures.authored.json), [hand controls](hand-controls.authored.json), [scope](scope.authored.json), [provenance](provenance.authored.json), [generated audit](supporting-audit.json), immutable input pins and a fixed review target. The original K1 inventory and subsequent structural-name addendum are distinct chronological evidence. Initial35 source expectations were committed before capture; supplemental Hoa Cái/Thiên Không rules before expanded37 capture. Build never rewrites authored/source/observation pins.

From repository root:

```bash
node docs/knowledge/research/v3-f01-supporting-placement-audit/build.mjs
node docs/knowledge/research/v3-f01-supporting-placement-audit/build.mjs --check
node docs/knowledge/research/v3-f01-supporting-placement-audit/validate.mjs
node --test docs/knowledge/research/v3-f01-supporting-placement-audit/validate.test.mjs
node docs/knowledge/research/v3-f01-supporting-placement-audit/observe-engine.mjs
python3 docs/knowledge/research/v3-f01-supporting-placement-audit/verify-sources.py /tmp/k-tan-bien.pdf /tmp/k-setup.html
node docs/knowledge/research/v3-f01-supporting-placement-audit/observe-external.mjs --iztro /tmp/k-external/node_modules/iztro
```

Default build/validation works offline. External replay needs the hash-pinned artifacts and pypdf6.10.0; optional iztro2.6.3 replay needs the exact package/dependency versions in [the lock](evidence/external-package-lock.json). To reconstruct outside this repository, copy that lock into a writable temporary directory as `package-lock.json`, write a matching `package.json` with dependency `iztro: ^2.6.3`, then run `npm ci --ignore-scripts` there; use a writable npm cache. Fingerprints/configuration are compared during replay. No dependency or external executable is added to the product.

Snapshots are ENGINE_CAST/CROSS_IMPLEMENTATION only. A source hash proves integrity, not authentication; source families and calendar ancestry remain disclosed. Only this new packet and append-only freeze registration change. No chart formula, V3 runtime, frontend, Sprint I code/contract, frozen packet, owner decision or release artifact is modified. No auto-merge.
