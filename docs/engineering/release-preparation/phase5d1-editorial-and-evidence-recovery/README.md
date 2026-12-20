# Phase 5D.1 — Editorial Clearance & Classical Evidence Recovery

> **Governance Lock (`INERT` / `WITHHELD`):** `status: "INERT"` | `publication: "WITHHELD"` | `editorialRelease: "WITHHELD"` | `interpretationAllowed: false` | `publicExposure: false` | `ownerAuthorized: false` | `releaseAuthorized: false` | `isPermissionToPublish: false` | `claimedReleasedDelta: 0` | `sourceAuthentication: "UNRESOLVED"` | `rights: "UNRESOLVED"` | `winner: null` | `netting: false` | `scoring: "NONE"`.

- **Base `origin/main`:** `0dd9ba838ad013291384ea3d84c1ee8e3675185d`
- **Read-Only Dependency PR:** `#1108` (`anti1/phase5d-autonomous-completion` @ `bc03679c610faed3f2619008b42b9be3d06ee83b`) — **0 file overlap**
- **Branch:** `anti1/phase5d1-editorial-evidence-recovery`
- **Master Package `packageSha256`:** `89e2d6ddd023a28e05d38ff448012bf6b71e17e2f02297074ed28bdf02f554c3`

## Deliverables

1. **WS1 — Official Independent Editorial Reviews (`10` Units, `b3-release-policy/3`):** [`ws1-editorial-clearance.v1.json`](./ws1-editorial-clearance.v1.json) + `10` staged reports in `staged-editorial-reviews/`
   - Executed in `10` fresh, independent `gemini-4-carbon-high` (`carbon-high-editorial`) reviewer sessions (strict author/reviewer separation; zero `#1108` pre-review notes provided).
   - **`8 APPROVED`**, **`2 REJECTED`** (`P2:huu_bat:menh:3` softening `J2:431` `帶疾` into `"nhẹ"`/`"thương tật"`; `P2M3:pha_quan:menh:28` dropping `火羊陀` in `J2-379`, committing open `丙戊寅生人` in `exclusionVi`, and omitting `J2-367`/`J2-379` from `exclusionVi` `sentenceMap`).
   - Ephemeral `#1108` replay (`recordReview` + `buildV3Release.mjs --write/--check`, `exit 0`, `fileReasons: []`): **`7` units become `RELEASED`** (`1,236 → 1,243`), **`3` remain `WITHHELD`** (`12`: `P2:huu_bat:menh:3` `AI_REJECTED`, `P2M3:pha_quan:menh:28` `AI_REJECTED`, and `P2:huu_bat:menh:2` `TIER1_SPLIT_SIBLING_NOT_RELEASED`). Zero edits to `v3-release.v1.json` or `ai-release-ledger.json` on this branch.
2. **WS2 — Wave 2 `F5-S1` Independent Review (`CSI-v1-tu_vi-menh-17` / `J2:135`):** [`ws2-wave2-f5-s1-review.v1.json`](./ws2-wave2-f5-s1-review.v1.json)
   - Verdict: **`VALID_PENDING_GOVERNED_ACTIVATION`** (`0` blocking findings; `6` verified `ENGINE_CAST` witnesses). Keeps `wave2-overlay-successors.v1.json` inactive (`PROPOSED_NOT_REVIEWED`) on `main` with a 3-part gated activation plan (separate ledger adapter, separate `wave2-overlay-reviewed-pins.v1.json`, and `RU.ERSHA` non-promotion guard).
3. **WS3 — Deep Major-Star Classical Research (`5` `OD-CT13-06` Derived Cells):** [`ws3-major5-classical-research.v1.json`](./ws3-major5-classical-research.v1.json)
   - Researcher/verifier separated (`VERIFIED`). **`2` `KEEP_DERIVED_NO_NEW_DIRECT_SOURCE`** (`that_sat:tai_bach`, `thien_luong:phuc_duc`), **`3` `CANDIDATE_J1_CONTRACT_REQUIRED`** (`that_sat:dien_trach`, `tham_lang:tat_ach`, `thien_luong:tat_ach`), **`0/5` ready for authoring today**. Incorporates `3` verified mathematical star-orbit/catalog theorems and `18` verified `ENGINE_CAST` witnesses.
4. **WS4 — Supporting-Star Source Recovery (`34` `SOURCE_LOCATOR_ONLY_INSUFFICIENT_EVIDENCE` Cells):** [`ws4-supporting34-source-recovery.v1.json`](./ws4-supporting34-source-recovery.v1.json)
   - Researcher/verifier separated (`VERIFIED`, `322` `.txt` files / `288` unique blobs scanned, `0` bytes of *Tân Biên* body text captured per `OD-SRC-TB-01`, `10/10` exclusion rules passed, `68/68` live `castLocalChart` casts passed). **`33 INSUFFICIENT`**, **`1 BLOCKED`** (`hoa_cai:menh`: `OD-SRC-TB-01` + `TAN_TOKEN_IDENTITY_UNRESOLVED`).
5. **WS5 — Formation & Lifecycle Deep Audit (`6` Contested Formations, `12` Deep Specs, `33` Witnesses, `14` Adversarial Counterexamples):** [`ws5-formations-and-lifecycle-audit.v1.json`](./ws5-formations-and-lifecycle-audit.v1.json)
   - Surfaces **`5` P0/P1 bugs** (`BUG-1`: `FD-V38B` aliased to broken `FD-V38A` on `main` & `#1108`; `BUG-2`: `#1108` `combo_05` vacuous `0/518,400` ASTs + dropped `quan_loc` + missing `Q-19.5`; `BUG-3`: `#1108` `dingfu-02` DPC-vs-Dynamic `rescue: U` drift; `BUG-4`: false `"Thông Huyền Phú"` attribution on `combo_15`/`dinggui-01`/`combo_57`/`combo_58`; `BUG-5`: `FORMATION_READINESS_ROSTER` Wave-4 mismatch) without duplicating `#1108` edits or adopting pending contracts.
6. **Manifest & Summary:** [`evidence-manifest.v1.json`](./evidence-manifest.v1.json), [`phase5d1-summary.v1.json`](./phase5d1-summary.v1.json).

## Post-`#1108` Integration Sequence

1. Merge PR `#1108` first into `main`.
2. Re-verify each WS1 `contentDigest` on post-`#1108` `main` matches `ws1-editorial-clearance.v1.json` (10/10 matched at `#1108` `bc03679c610faed3f2619008b42b9be3d06ee83b`).
2.5. **Mandatory pre-ledger provenance gate (F12):** Owner verifies the per-unit `hostTranscriptProvenance` receipts (SHA-256 of `transcript.jsonl` & `transcript_full.jsonl`, parent invoke/delivery step indices, `hostVerifiedModels: ["gemini-4-carbon-high"]`, `bundleSha256`, and explicit disclosure `apiRequestId: NOT_EXPOSED_BY_ANTIGRAVITY_HOST_RUNTIME` — consistent with `0/1,400` existing `carbon-high-editorial` reports on `main` vs `177` legacy Anthropic `req_*` reports). No `apiRequestId` is fabricated.
3. In a dedicated ledger PR, record the `8` `APPROVED` reports via `scripts/release/record-ai-review.mjs --library v3` (releasing `7` immediately; `P2:huu_bat:menh:2` waits for `:3`), and also record the `2` `REJECTED` reports (`P2:huu_bat:menh:3`, `P2M3:pha_quan:menh:28`) as immutable historical rejections (`decision: "rejected"`) before rebuilding `v3-release.v1.json`.
4. In separate engineering/authoring PRs, fix `BUG-1..BUG-5`, remediate `P2:huu_bat:menh:3` and `P2M3:pha_quan:menh:28` (new digests + fresh independent reviews), and submit Owner decisions (`MDC-SCOPE006-FORM/2`, `OD-S6-MULTI-SCHOOL-CONTESTED-01`, `OD-CT13-06`, `Q-19.5`/`SP-01`, `D2P-3`/`D2P-7`, `GATE-RIGHTS-WIKISOURCE-02`, `GATE-PLATE-NAJ-03`).

## Verification

```bash
node docs/engineering/release-preparation/phase5d1-editorial-and-evidence-recovery/verify.mjs --check
node --test docs/engineering/release-preparation/phase5d1-editorial-and-evidence-recovery/verify.test.mjs
```
