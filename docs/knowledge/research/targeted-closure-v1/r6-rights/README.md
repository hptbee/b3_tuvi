# R6 rights and publication path

Files: [PUBLICATION_PATH.md](PUBLICATION_PATH.md), [PROPOSAL.json](PROPOSAL.json). Outcome: `NO_NEW_EVIDENCE` for inherited A12 decisions; adds a step order, wording practice, attribution plan and an opt-in preview proposal (`REQUIRES_POLICY_CHANGE`, `REQUIRES_RIGHTS_CLEARANCE`). No legal conclusion, no code change, no release grant. `docs/planning/TUVI_ACTIVE_ROADMAP.md` is absent on this branch (skipped).

## Evidence receipt

Model id (from own system prompt): claude-sonnet-5-5 ("Sonnet 5.5").

Inputs (LF sha256):
- targeted-closure-v1/CONTRACT.md `575440b4047446e29731ae9016bd9ccfff7319d9e85dcdd1539c56affa4fcff9`
- a12-rights/RIGHTS_INTEGRATION.md `3d92929323e1ddeb57d60c0f74fb413465702b587dbadd884cc0f0debf1643e4`
- quotation-classification/REMEDIATION_MATRIX.json `39154d8d918f421dfe682ad430ead0dc7cc51d7227fcb39683f7c9d359b242a4`
- rights-readiness/RIGHTS_MATRIX.json `144efdc1809b83f8d12f2530f82c304a0916105afa4d6914bfdbb01b0b1b1a4b` (hash only; not re-analysed, A12 figures inherited)
- rights-policy/RIGHTS_POLICY.md `25df679f77e36e82c2cdf8b61c4a2b3e4fb25878755205092d63be5c4063035f` (first part read)
- backend/src/knowledge/projection/releasePolicy.js `18ead30e71f193e6d76b9802bbda2728c00bf92d65d5d2597965339498d0ac8a` (read only)
- docs/engineering/KNOWLEDGE_PROJECTION_CONTRACT.md `eccc9b66629f622454c724c226a0523528875d8bb5ddabc63a0a60ac83daa5a8` (grep of release sections, read only)
- docs/engineering/CITATION_REMEDIATION_PLAN.md `993d67202dbab3f2d8f2b3efadf727fb7c641fea567787ef5819e381c1f1007c` (hash only, not analysed; background)

Commands: file reads; a Python read of REMEDIATION_MATRIX.json `counts`; `tr -d '\r' | sha256sum` for the hashes. No git commands.

Outputs: the three files in this directory. Strategy counts 1-7 sum to 1,982 (389+339+67+152+123+772+140).

Review fixes applied (V2-M2, V2-M3, iztro flag): safeguards S13-S15, publication-channel statement, prerequisites, accepted-risk wording, decisions D-R6-09 to D-R6-11. Re-run: python rewrite of PUBLICATION_PATH.md and PROPOSAL.json; no git; no other inputs read.
