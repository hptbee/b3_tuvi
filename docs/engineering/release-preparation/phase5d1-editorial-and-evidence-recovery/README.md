# Phase 5D.1 — Editorial Clearance & Classical Evidence Recovery

> **Governance Lock (`INERT` / `WITHHELD`):** `status: "INERT"` | `publication: "WITHHELD"` | `editorialRelease: "WITHHELD"` | `interpretationAllowed: false` | `publicExposure: false` | `ownerAuthorized: false` | `releaseAuthorized: false` | `isPermissionToPublish: false` | `claimedReleasedDelta: 0` | `sourceAuthentication: "UNRESOLVED"` | `rights: "UNRESOLVED"` | `winner: null` | `netting: false` | `scoring: "NONE"`.

- **Base `origin/main`:** `0dd9ba838ad013291384ea3d84c1ee8e3675185d`
- **Read-Only Dependency PR:** `#1108` (`anti1/phase5d-autonomous-completion` @ `0ed4b10d6f0044524eba8f38940eebd8ede68bde`) — **0 file overlap**
- **Branch:** `anti1/phase5d1-editorial-evidence-recovery`
- **Master Package `packageSha256`:** `385c48c9adefe3bace5235e87b36256556ce4390183c7cb1f086f6de7901b251`

## Deliverables (`22` Files, Zero Overlap with PR `#1108`)

1. **WS1 — Official Independent Editorial Reviews (`10` Units, `b3-release-policy/3`):** [`ws1-editorial-clearance.v1.json`](./ws1-editorial-clearance.v1.json) + `10` staged reports in `staged-editorial-reviews/`
   - Executed in `10` fresh, independent `gemini-4-carbon-high` (`carbon-high-editorial`) reviewer sessions (strict author/reviewer separation across `20` globally disjoint conversation IDs).
   - **`8 APPROVED`**, **`2 REJECTED`** (`P2:huu_bat:menh:3` softening `J2:431` `帶疾` into `"nhẹ"`/`"thương tật"`; `P2M3:pha_quan:menh:28` dropping `火羊陀` in `J2-379`, committing open `丙戊寅生人` in `exclusionVi`, and omitting `J2-367`/`J2-379` from `exclusionVi` `sentenceMap`).
   - Ephemeral `#1108` replay (`recordReview` + `buildV3Release.mjs --write/--check`, `exit 0`, `fileReasons: []`): **`7` units become `RELEASED`** (`1,236 → 1,243`), **`3` remain `WITHHELD`** (`12`: `P2:huu_bat:menh:3` `AI_REJECTED`, `P2M3:pha_quan:menh:28` `AI_REJECTED`, and `P2:huu_bat:menh:2` `TIER1_SPLIT_SIBLING_NOT_RELEASED`). Zero edits to `v3-release.v1.json` or `ai-release-ledger.json` on this branch.
2. **WS2 — Wave 2 `F5-S1` Independent Review (`CSI-v1-tu_vi-menh-17` / `J2:135`):** [`ws2-wave2-f5-s1-review.v1.json`](./ws2-wave2-f5-s1-review.v1.json)
   - Verdict: **`VALID_PENDING_GOVERNED_ACTIVATION`** (`0` blocking findings; `6` canonically locked witnesses evaluated live via `prepareV3Chart` + `evaluateV3Condition` + `classifyApplicability` on both frozen and patched `F5+F5-S1` trees, enforcing male/female parity twin, `DSP-58`, `RU.ERSHA`, and TPTC sát counts). Keeps `wave2-overlay-successors.v1.json` inactive (`PROPOSED_NOT_REVIEWED`) on `main`.
3. **WS3 — Deep Major-Star Classical Research (`5` `OD-CT13-06` Derived Cells):** [`ws3-major5-classical-research.v1.json`](./ws3-major5-classical-research.v1.json)
   - Researcher/verifier separated (`VERIFIED`). **`2` `KEEP_DERIVED_NO_NEW_DIRECT_SOURCE`** (`that_sat:tai_bach`, `thien_luong:phuc_duc`), **`3` `CANDIDATE_J1_CONTRACT_REQUIRED`** (`that_sat:dien_trach`, `tham_lang:tat_ach`, `thien_luong:tat_ach`), **`0/5` ready for authoring today**. `18` live `ENGINE_CAST` witnesses verified.
4. **WS4 — Supporting-Star Source Recovery (`34` Cells) & Staged `BUG-4` Attribution Remediation:** [`ws4-supporting34-source-recovery.v1.json`](./ws4-supporting34-source-recovery.v1.json) + [`bug4-source-attribution-remediation.v1.json`](./bug4-source-attribution-remediation.v1.json)
   - `34` supporting cells: `VERIFIED`, `33 INSUFFICIENT`, `1 BLOCKED` (`hoa_cai:menh`), `0` bytes *Tân Biên* (`OD-SRC-TB-01`), `68/68` live casts verified.
   - `BUG-4` staged remediation (`appliedToCanonicalFilesOnBranch: false`): `20` exact corpus line-span proofs (`w1_tongyuan_D/E/H`, `w1_shisi_A/B` confirming zero `w1_tongxuan*` files and both `A:92`/`B:88` read `科祿` vs `E:77` `科權祿`), `8` guarded RFC-6902 patches (targeting `14` JSON `"Thông Huyền Phú"` hits, `W1-TONGYUAN-E-77` `sentenceMap`, `A:92`/`B:88`, duplicate `COMBO_15-NEARMISS-1` → `COMBO_15-NEARMISS-2`, and uncited `dingfu-02` `w1_tongyuan_D:137` `宜僧道`), plus `1` Markdown correction (`bucket-c-blocker-closure-plan/README.md:30`).
5. **WS5 — Formation Audit & Cross-PR Reconciliation:** [`ws5-formations-and-lifecycle-audit.v1.json`](./ws5-formations-and-lifecycle-audit.v1.json) + [`cross-pr-reconciliation.v1.json`](./cross-pr-reconciliation.v1.json)
   - Tracks `F10`–`F14` and `BUG-1`–`BUG-5` (`BUG-1` `FD-V38B` + B-variants, `BUG-2` `F07`, `BUG-3A` `F08`, and `BUG-5` Scope-006 v2 roster resolved on `#1108` `0ed4b10d`; `BUG-3B` `D:137` and `BUG-4` attribution remain staged inert in PR `#1109`).
   - Non-circular snapshot-keyed verification (`ORIGIN_MAIN` `0dd9ba83` vs `POST_PR1108` `0ed4b10d` via 7-file SHA-256 tuples): rejects partial rollbacks (`MIXED_OR_UNSUPPORTED_REPO_SNAPSHOT`) and validates exact `resolvedDefinitionId`, `directLookupFound`, `expectedAnchors`, `expectedLifecycleState`, and `requiredMissingPredicates` across all `33` baseline witnesses (`76` facts) and `14` adversarial `ENGINE_CAST` counterexamples, plus live `POST_PR1108` `FD-V38B` (`BUG-1`) and `SCOPE006_V2_DEFINITION_ROSTER` (`BUG-5`) invariants.
6. **Manifest & Summary:** [`evidence-manifest.v1.json`](./evidence-manifest.v1.json), [`phase5d1-summary.v1.json`](./phase5d1-summary.v1.json).

## Post-`#1108` Integration Sequence

1. Merge PR `#1108` first into `main`.
2. Re-verify each WS1 `contentDigest` on post-`#1108` `main` matches `ws1-editorial-clearance.v1.json` (`10/10` matched at `#1108` `0ed4b10d6f0044524eba8f38940eebd8ede68bde`).
2.5. **Mandatory pre-ledger provenance gate (`F12`):** `OWNER_VERIFICATION_REQUIRED_BEFORE_LEDGER_RECORDING` — Owner spot-checks local Antigravity `hostTranscriptProvenance` hashes (`transcript.jsonl` / `transcript_full.jsonl`, parent invoke/delivery step indices, `hostVerifiedModels: ["gemini-4-carbon-high"]`, `bundleSha256`) and accepts explicit disclosure `apiRequestId: NOT_EXPOSED_BY_ANTIGRAVITY_HOST_RUNTIME` (matching `0/1,400` `carbon-high-editorial` and `0/1,657` total V3 reports on `main` carrying `req_*` tokens; the `177` legacy Anthropic hits are prose disclosures only). No `apiRequestId` is fabricated.
3. In a dedicated ledger PR, record the `8` `APPROVED` reports via `scripts/release/record-ai-review.mjs --library v3` (releasing `7` immediately; `P2:huu_bat:menh:2` waits for `:3`), and also record the `2` `REJECTED` reports (`P2:huu_bat:menh:3`, `P2M3:pha_quan:menh:28`) as immutable historical rejections (`decision: "rejected"`) before rebuilding `v3-release.v1.json`.
4. In separate engineering/authoring PRs, apply the staged `bug4-source-attribution-remediation.v1.json` RFC-6902 patches (`BUG-3B`/`BUG-4`), remediate `P2:huu_bat:menh:3` and `P2M3:pha_quan:menh:28` (new digests + fresh independent reviews), and submit Owner decisions (`MDC-SCOPE006-FORM/2`, `OD-S6-MULTI-SCHOOL-CONTESTED-01`, `OD-CT13-06`, `Q-19.5`/`SP-01`, `D2P-3`/`D2P-7`, `GATE-RIGHTS-WIKISOURCE-02`, `GATE-PLATE-NAJ-03`).

## Verification

```bash
node docs/engineering/release-preparation/phase5d1-editorial-and-evidence-recovery/verify.mjs --check
node --test docs/engineering/release-preparation/phase5d1-editorial-and-evidence-recovery/verify.test.mjs
```
