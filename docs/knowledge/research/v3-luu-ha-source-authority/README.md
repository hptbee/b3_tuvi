# Sprint O — Lưu Hà source authority

**Finding: UNRESOLVED_SOURCE_AUTHORITY.** The default engine differs from the retained Tân Biên working edition for exactly Đinh, Canh and Tân. This is a confirmed source-profile discrepancy; neither a universal implementation defect nor an authenticated competing school has been established. No runtime correction or profile selection is authorized here. Issue #236 should remain open for the authority/product-convention decision.

This is an incremental research successor to PR #235 / N-LH-01. Baseline `bc958263555950a328433e7674640bcaa42f3628` is the latest fetched main at research start. Only this packet and append-only freeze registrations change. Existing P1–P5 and audit packets remain untouched.

| Birth stem | Tân Biên p.16 §8.31 | Current default | Reused nonpersonal input, UTC+7 |
|---|---|---|---|
| Đinh | Thìn (4) | Thân (8) | 1997-05-10 08:00 male |
| Canh | Thân (8) | Mão (3) | 1990-02-01 02:00 male |
| Tân | Mão (3) | Thìn (4) | 1991-02-18 16:00 male |

Numbers are zero-based from Tý. Ten actual natal inputs cover every stem: seven agreements and these three disagreements. Reference Chart 001 is Quý and agrees at Dần; that agreement cannot distinguish the competing tables. No synthetic star moves or invented birth dates are used. Placement expectations were committed at `a3659ce` before the new engine capture.

Read [findings and lineage](FINDINGS.md), [correction/profile options and engineering handoff](ENGINEERING_HANDOFF.md), [review](REVIEW.md), and the machine-readable [contract](contract.json), [sources](sources.json), [independent fixtures](fixtures.json), [lineage pins](lineage.json), [reused evidence pins](input-pins.json) and [ENGINE_CAST observations](evidence/engine-observed.json).

## Reproduction

From repository root:

```sh
node docs/knowledge/research/v3-luu-ha-source-authority/derive.mjs --build
node docs/knowledge/research/v3-luu-ha-source-authority/validate.mjs
node --test docs/knowledge/research/v3-luu-ha-source-authority/validate.test.mjs
node docs/knowledge/research/v3-luu-ha-source-authority/observe-engine.mjs --replay
python docs/knowledge/research/v3-luu-ha-source-authority/verify-sources.py --scratch /tmp/o-source-replay
```

Build is deterministic and reads source rules plus the earlier independent calendar evidence; it never imports the chart engine or its output. ENGINE_CAST is a separate observation module and cannot validate its own placement expectations. Source replay is optional network verification, requires `pypdf`, and fails on changed container bytes without blessing replacements. Dynamic web HTML is not expected to have permanent bytes. The normal validator is offline and checks retained excerpts, source-span hashes, historical Git objects, input/engine pins, independent expectation regeneration, identity and all three discrepancy cells. Mutation tests prove that mismatched calendar/input identities cannot turn into passing placement results.

No historical source authentication, rights clearance, human/expert approval, registered editorial verification, release eligibility, overall cát/hung judgment or owner decision is claimed. F-01 remains PARTIAL; this ten-star-instance placement audit does not close other fixture gaps.
