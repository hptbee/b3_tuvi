# M2 first V3 release candidate: Vũ Khúc / Thiên Di (research only)

**Status:** `PROPOSED` / `REVIEW_PENDING` / `WITHHELD`. This packet prepares **one** V3 interpretation unit for a later governed release under [MASTER_ROADMAP M2](../../../planning/MASTER_ROADMAP.md#m2--one-governed-v3-release-pri-1). It records nothing, publishes nothing, performs no registered review and changes no canonical file.

- **Baseline:** `origin/main` `e476b531f1c3e7e6075ad18852d805893b578efe`.
- **Selected unit:** `P2:vu_khuc:thien_di:2` (token `v3u-UDI6dnVfa2h1Yzp0aGllbl9kaToy`). Clause J2:691 `七殺破軍同身心不得靜守`. Host Vũ Khúc, function palace Thiên Di, co-host Thất Sát **or** Phá Quân, unfavourable.
- **Current canonical digest:** `8eb8605e1f5c60d61f2319ef2d59843fd557dd63281a641c34c82fde27e9f538` (unchanged here).
- **Proposed digest (conditional, not reachable today):** `8a5a0e82a7e9ed68cda42ed02e591b98068a4cfafb755c0e89f6ef01dd111ebb`. See [EDITORIAL_CANDIDATE](EDITORIAL_CANDIDATE.md#digest).

## Contents

| File | Purpose |
| --- | --- |
| [CANDIDATE_REASSESSMENT.md](CANDIDATE_REASSESSMENT.md) | The four V3 units compared; why Vũ Khúc / Thiên Di stays the candidate |
| [SOURCE_VERIFICATION.md](SOURCE_VERIFICATION.md) | The clause re-verified against the pinned transcription; gloss, scope, conditions; facts vs conventions vs disputes |
| [EDITORIAL_CANDIDATE.md](EDITORIAL_CANDIDATE.md) and [candidate.proposed.json](candidate.proposed.json) | Proposed Vietnamese public text, sentence→source map, would-be digest |
| [SCENARIOS.md](SCENARIOS.md) and [scenarios.json](scenarios.json) | Engine-observed positive, negative and unknown scenarios with expected gateway outcomes |
| [REVIEW_PACKAGE.md](REVIEW_PACKAGE.md) | What a fresh registered review needs; why it is pending |
| [READINESS_CHECKLIST.md](READINESS_CHECKLIST.md) | Every M2 gate with state, owner and evidence |
| [CODEX_B_HANDOFF.md](CODEX_B_HANDOFF.md) | The exact fixtures Codex B implements |
| `validate.mjs`, `validate.test.mjs` | Packet checks |

## Evidence classes

Kept separate, as in the [cohort witnesses](../v3-p6-editorial-cohort/INDEPENDENT_WITNESSES.md):

- **Source verification:** byte checks of the pinned modern QING_IZTRO transcription. Hashes prove byte identity only, not historical authentication or rights; both stay `UNRESOLVED`.
- **Engine observation (`ENGINE_CAST`):** read-only runs of the current engine and gateway from a scratch script outside the repository. They describe what the code does, not what the source means.
- **Sprint AB review findings:** used as input, cited by report sha256 only. They are **not recorded** in the ledger and are not a review of the proposed text.
- **This packet's editorial proposal:** an authoring act. It needs its own fresh registered review.

## Checks

From the repository root:

```sh
node docs/knowledge/research/v3-m2-first-release-candidate/validate.mjs
node --test docs/knowledge/research/v3-m2-first-release-candidate/validate.test.mjs
```

`validate.mjs` is **checkpoint-bound**: it asserts the canonical V3 inputs and digest at the baseline. It imports only pure backend modules (no `npm ci`), runs no chart engine and writes nothing. After later canonical changes it is expected to fail; research CI runs packet validators only for packets new relative to the base.

Results of the repository-level checks are recorded in [READINESS_CHECKLIST §3](READINESS_CHECKLIST.md#3-checks-run-for-this-packet).
