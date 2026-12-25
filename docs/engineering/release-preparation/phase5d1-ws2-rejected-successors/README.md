# Phase 5D.1 WS2 — Staged Governed Remediation (`REVISIONS-48.staged.json`), Approved `+r1` Reviews & Isolated Replay

> **Governance Lock (`INERT` / `WITHHELD`):** `status: "INERT"` | `publication: "WITHHELD"` | `editorialRelease: "WITHHELD"` | `interpretationAllowed: false` | `publicExposure: false` | `ownerAuthorized: false` | `releaseAuthorized: false` | `isPermissionToPublish: false` | `claimedReleasedDelta: 0` | `sourceAuthentication: "UNRESOLVED"` | `rights: "UNRESOLVED"` | `winner: null` | `netting: false` | `scoring: "NONE"`.

- **Base `main` SHA:** `b2a2ddc6509ef949cb7418c08670650072341881`
- **Branch:** `anti1/p5d1-rejected-reading-successors`
- **Pre-Ledger Provenance Gate (`F12`):** `OWNER_VERIFICATION_REQUIRED_BEFORE_LEDGER_RECORDING` (live `ai-release-ledger.json`, `v3-release.v1.json`, frozen cohorts, `docs/knowledge/releases/v3-interpretation-units/revisions/`, and `ai-reviews/` remain untouched on this branch; `claimedReleasedDelta: 0`)
- **Author/Reviewer Separation:** `24` globally disjoint Antigravity conversation sessions across PR `#1109` (`20`) and WS2 (`4`: orchestrator `156231b0-87e4-433a-97d2-cdc681cdc3b3`, WS2 author `ac774eab-520d-4129-9c0d-6f07cd55f42b`, `:3+r1` reviewer `164c23ff-a99e-4e8b-b438-f35586eb48c9`, `:28+r1` reviewer `ee255171-87ce-44b6-b847-a2e70de32119`)
- **Master Package `packageSha256`:** `429ed1896edbca42be6d3b6feda518a46117f3e12404f5c357122142bd879d5b`

## Purpose & Remediated Units

Stages a governed text-only revision file ([REVISIONS-48.staged.json](./REVISIONS-48.staged.json), schema `b3.v3-editorial-revisions/1`, `revision: 1`), canonical `+r1` review bundles, and BOTH fresh independent `gemini-4-carbon-high` (`carbon-high-editorial`) `APPROVED` editorial review reports (`7/7` PASS, `0` blocking findings each) for the two readings rejected during PR `#1109` WS1:

1. **`P2:huu_bat:menh:3`** (`v3u-UDI6aHV1X2JhdDptZW5oOjM`)
   - Rejected base digest: `f01958210a0521847122f3e704a7b6fb44ede61128c878320c72ab7ade6a50cd` ([staged rejection report](../phase5d1-editorial-and-evidence-recovery/staged-editorial-reviews/v3u-UDI6aHV1X2JhdDptZW5oOjM-f01958210a05.json))
   - New `+r1` `contentDigest`: `47683458db63ba3d1a903c619cb46dacd96768c486b17d2c0ced7d73734288e6` (`candidateVersion: supporting-toan-thu-explicit-exp4.1+r1`)
   - Staged `+r1` bundle: [v3u-UDI6aHV1X2JhdDptZW5oOjM-47683458db63.bundle.json](./staged-r1-bundles/v3u-UDI6aHV1X2JhdDptZW5oOjM-47683458db63.bundle.json) (LF SHA-256: `8ad78aaa6cb0cd84fb45073904449a344a39034251543b1b20794c390e4d221a`, `35520` bytes)
   - Staged `+r1` **APPROVED** report: [v3u-UDI6aHV1X2JhdDptZW5oOjM-47683458db63.json](./staged-r1-reviews/v3u-UDI6aHV1X2JhdDptZW5oOjM-47683458db63.json) (LF SHA-256: `62ad8327c7f6fd4142c3cc689dc2dff46d1cb7cf8563466e86a848dbcecfeb76`, `2767` bytes; session `164c23ff-a99e-4e8b-b438-f35586eb48c9`; `7/7` PASS, `0` findings; `transcriptJsonlSha256: bba8ecaf1fd8ecb1f2d610e5967a4fde7d4827d3e046cdd944bc372e2030036f`; `transcriptFullSha256: 5f0e52e71838d09604795fe71a3e54645b9a28b162ecb0d9d0749b0ab2c2d8cc`)
   - Remediates all `4` findings: removes invented `"nhẹ"` and unsupported `"hoặc thương tật"` to render `J2:431` `帶疾` faithfully without softening (`OD-INTERP-02`), widens `"công danh tầm thường"` back to general `主常庸` (`"sát tinh tụ hội thì chủ về tầm thường"`), resolves `"tai họa kích hoạt"` attachment ambiguity in `detailVi`, keeps all `6` unchanged editorial fields byte-identical, recomputes `sentenceMap` hashes, and records frozen `definition.lineage.unit.gloss` immutability in `rationale`.
   - Split-cell sibling unlock: post-F12 ledger recording of `P2:huu_bat:menh:3+r1` atomically unlocks `P2:huu_bat:menh:2` alongside `:3+r1`.

2. **`P2M3:pha_quan:menh:28`** (`v3u-UDJNMzpwaGFfcXVhbjptZW5oOjI4`)
   - Rejected base digest: `55f913b6ff83118ca8313f9eb0a4324ea0219b8f4211b9a15ddcef1d7bba5cdd` ([staged rejection report](../phase5d1-editorial-and-evidence-recovery/staged-editorial-reviews/v3u-UDJNMzpwaGFfcXVhbjptZW5oOjI4-55f913b6ff83.json))
   - New `+r1` `contentDigest`: `d7f88a1f8df25892e4c655661c6cc8a5deb91f3e5bd34857d349ffc907e84435` (`candidateVersion: menh-pha-quan-r2-vi/2+r1`)
   - Staged `+r1` bundle: [v3u-UDJNMzpwaGFfcXVhbjptZW5oOjI4-d7f88a1f8df2.bundle.json](./staged-r1-bundles/v3u-UDJNMzpwaGFfcXVhbjptZW5oOjI4-d7f88a1f8df2.bundle.json) (LF SHA-256: `b60ba915856cd1a4f2ee0d625cc00be547e9f3de0ed2e20e07a4b42cddc16c24`, `43500` bytes)
   - Staged `+r1` **APPROVED** report: [v3u-UDJNMzpwaGFfcXVhbjptZW5oOjI4-d7f88a1f8df2.json](./staged-r1-reviews/v3u-UDJNMzpwaGFfcXVhbjptZW5oOjI4-d7f88a1f8df2.json) (LF SHA-256: `5c31ed1242c0622a5fd165467c718ec9cc4e3ea4e8554a3f64900c51db1ae429`, `6464` bytes; session `ee255171-87ce-44b6-b847-a2e70de32119`; `7/7` PASS, `0` blocking / `7` INFO findings; `transcriptJsonlSha256: ce1c2d95e5f94104b464df5f1f1ca4eb16b60892949445b467181ade29d25a3b`; `transcriptFullSha256: 9f9390135bf385b1a0e39430888946dd2f19c47885129199d6074d550dc72316`)
   - Remediates all `9` findings: qualifies the open syntactic scope of `J2-367` `丙戊寅生人` across all `3` readings (`trụ năm Bính Dần hoặc Mậu Dần`, `thiên can Bính hoặc Mậu`, or coordinative `can Bính, can Mậu hoặc chi năm Dần`) in `exclusionVi`, `detailVi`, and `relationNoticeVi`; smooths `J2-367` phrasing in `detailVi`; restores mandatory `nam mệnh` and `Hỏa Tinh, Kình Dương, Đà La` (`火羊陀`) alongside `Liêm Trinh` for `J2-379`; drops un-cited standalone `"Liêm Trinh luôn đối cung ở Tý Ngọ"` shorthand; separates `J2-378`/`J2-382` general opening cautions into their own clause while preserving full unsoftened adverse wording; adds `J2-367`/`J2-379` to `exclusionVi` `sentenceMap` and `J2-378`/`J2-379`/`J2-382` to `attributionVi` `sentenceMap`; keeps all `5` unchanged editorial fields byte-identical and recomputes exact `sentenceMap` hashes.

## Isolated Ephemeral Replay Results (Zero Live Repo Mutations)

Executed inside an ephemeral `os.tmpdir()` clone of `main` (`b2a2ddc6509ef949cb7418c08670650072341881`):

1. Recorded all `10` PR `#1109` staged reports via `scripts/release/record-ai-review.mjs --library v3`: `1,255` total, `1,243` `RELEASED` (`+7` from `1,236`), `12` `WITHHELD` (`:2` held by `TIER1_SPLIT_SIBLING_NOT_RELEASED`, `:3` & `:28` `AI_REJECTED`).
2. Copied `REVISIONS-48.staged.json` to `docs/knowledge/releases/v3-interpretation-units/revisions/REVISIONS-48.json` and ran `buildV3Release.mjs --sync-ledger` (`exit 0`; `:3+r1` and `:28+r1` transition to `AI_NO_DECISION`).
3. Recorded BOTH fresh approved `+r1` reports via `scripts/release/record-ai-review.mjs --library v3`, then ran:
   - `node backend/scripts/buildV3Release.mjs --write` — `exit 0`
   - `node backend/scripts/buildV3Release.mjs --check` — `exit 0` -> **`1,246` `RELEASED` / `9` `WITHHELD`** (`+10` total released over `main` `1,236`: all `10/10` Phase 5D.1 units `RELEASED`, including `P2:huu_bat:menh:2` and `P2:huu_bat:menh:3+r1` atomically unlocked together plus `P2M3:pha_quan:menh:28+r1`)
   - `RESEARCH_CI_BASE=b2a2ddc6509ef949cb7418c08670650072341881 node scripts/release/check-star-ledger.mjs` — `exit 0` (`star release ledger checks PASSED`)

## Deliverables (`9` Files, Strictly Staged Under This Directory)

- [REVISIONS-48.staged.json](./REVISIONS-48.staged.json)
- [ws2-remediation-summary.v1.json](./ws2-remediation-summary.v1.json)
- [staged-r1-bundles/v3u-UDI6aHV1X2JhdDptZW5oOjM-47683458db63.bundle.json](./staged-r1-bundles/v3u-UDI6aHV1X2JhdDptZW5oOjM-47683458db63.bundle.json)
- [staged-r1-bundles/v3u-UDJNMzpwaGFfcXVhbjptZW5oOjI4-d7f88a1f8df2.bundle.json](./staged-r1-bundles/v3u-UDJNMzpwaGFfcXVhbjptZW5oOjI4-d7f88a1f8df2.bundle.json)
- [staged-r1-reviews/v3u-UDI6aHV1X2JhdDptZW5oOjM-47683458db63.json](./staged-r1-reviews/v3u-UDI6aHV1X2JhdDptZW5oOjM-47683458db63.json)
- [staged-r1-reviews/v3u-UDJNMzpwaGFfcXVhbjptZW5oOjI4-d7f88a1f8df2.json](./staged-r1-reviews/v3u-UDJNMzpwaGFfcXVhbjptZW5oOjI4-d7f88a1f8df2.json)
- [verify.mjs](./verify.mjs)
- [verify.test.mjs](./verify.test.mjs)
- [README.md](./README.md)

## Post-F12 Activation Sequence

1. Owner completes `F12` spot-check (`OWNER_VERIFICATION_REQUIRED_BEFORE_LEDGER_RECORDING`) over PR `#1109` and WS2 `+r1` host transcript provenance hashes.
2. In a dedicated post-F12 ledger PR, record the `10` PR `#1109` reports via `record-ai-review.mjs --library v3`, copy `REVISIONS-48.staged.json` to `docs/knowledge/releases/v3-interpretation-units/revisions/REVISIONS-48.json`, run `buildV3Release.mjs --sync-ledger`, record both approved `+r1` reports via `record-ai-review.mjs --library v3`, rebuild via `buildV3Release.mjs --write` / `--check`, and verify via `check-star-ledger.mjs`.

## Verification

```bash
node docs/engineering/release-preparation/phase5d1-ws2-rejected-successors/verify.mjs --check
node --test docs/engineering/release-preparation/phase5d1-ws2-rejected-successors/verify.test.mjs
```
