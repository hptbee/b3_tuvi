# Tướng Quân, Đẩu Quân and Phá Toái: individual-source successors

This cohort is [#422](https://github.com/hptbee/b3_tuvi/pull/422), stacked on [#420](https://github.com/hptbee/b3_tuvi/pull/420).
Main baseline `bff78e83cb9da90c0b76bb86b53d9f57a76ad691` has **39** canonical
supporting records; #420 has **42**; this branch has **45/79**, all WITHHELD.
There are **zero** supporting releases and no new editorial decisions.
Merge ordering and shared artifacts must be reconciled with Claude's independent
editorial work. Do not hand-merge approval histories or auto-merge this branch.

| Star | Newly authored individual source | Preserved limits |
| --- | --- | --- |
| Tướng Quân | Tân Biên §3.67, parsed lines1492–1500 | Pride as well as leadership; complete Tuần/Triệt adverse tail; female-Mệnh tail; unresolved “Thiên, Tướng” name segmentation. Earlier Qing 欠合 / unverified Ming-AI 欠和 dispute remains unadjudicated. |
| Đẩu Quân | §3.51, lines1392–1398 | Harshness, wealth preservation and adverse childbirth symbolism; conditional deceit; favourable Quan Lộc clause retains its stellar context, especially Tử/Phủ. |
| Phá Toái | §3.55, lines1413–1417 | Disruption, dissipation and obstruction; favourable martial clause belongs to Lưu Hà with Phá Toái in Mệnh, not Phá Toái unconditionally. Lưu Hà placement/profile remains unresolved. |

[Registration](registration.json) and [intake](intake.json) bind exact content,
source revision, editorial version and inspection-bundle hashes. All conditions
are SOURCE_PROSE_ONLY. No natal formula, school default, contextual executor,
formation, synthesis or temporal interpretation changes. Historical fertility
and violent imagery remain attributed; no personal medical or mortality outcome
is asserted. Contextual clauses are retained with their source scope; they are
not executable P2/P3 units.

Existing source-derived placement verification is reused, not regenerated from
the production tables as an oracle: Tướng Quân is the fourth position after
Lộc Tồn with the source sex/stem-polarity direction; Đẩu Quân counts the natal
birth month and hour from Thái Tuế; Phá Toái uses the birth-year branch table.
The pinned F01 excerpts and real-cast witnesses remain unchanged. The old
Tướng Quân Qing proposal remains SOURCE_LIMITED; this independently scoped T1
successor does not resolve or silently revise its text.

## Review boundary

Full parsed sections were inspected; the tracked captures are deliberately
minimal literal anchors with complete parsed section/clause hashes, original
line ranges and UTF-8 offsets. They do not reproduce all original context.
Raw PDF bytes and images were not verified. Related modern transcriptions are
not independent authenticated witnesses. Authentication and rights are
UNRESOLVED.

All three are **SOURCE_BLOCKED / BLOCKED_FULL_ORIGINAL_CONTEXT** for editorial
input. Mechanical integrity and prediction-regression checks pass; those checks
do not mean VERIFIED source authenticity or editorial approval. The existing
review-preparation tool refuses actual output until complete source context is
properly bound. Claude must receive a complete, exact-digest input through a
reviewed successor, then perform genuine registered editorial verification with
real provenance. No registered reviewer was invoked here.

## Whole-catalog disposition

[The 79-star matrix](catalog-completion.json) reconciles the unchanged historical
inventory with current records and retained placement/source audits. All 34
unregistered identities have an explicit evidence-backed disposition:

- **31 SOURCE_LIMITED:** individual attribution is still shared/pair/group, or
  Tiểu Hao's terse fragment has no resolved predicate.
- **Two BLOCKED_IDENTITY:** Thiên Không and Quan Phủ (`quan_phu_1ee7`).
- **One BLOCKED_DOMAIN:** Lưu Hà natal-profile differences require a decision.

These are research/source dispositions, not blanket formula verification.
For each identity the matrix separates source, placement evidence, authored L1,
main/branch canonical status, editorial status and publication. No old ownership
reservation is used as a source blocker. Reproduce it with:

```sh
node docs/engineering/release-preparation/supporting-individual-successors/build-matrix.mjs --check
```

The previous42 complete records, source definitions, ledger entries and release
entries are pinned in [baseline](baseline.json) and checked independently against
Git objects. Earlier released major-star/V3 content is preserved. New supporting
IDs only produce the existing metadata-only WITHHELD response through the real
HTTP → strict client → React path. Neither a draft flag nor a source URL exposes
private text.

## Local verification

Implementation checkpoint: `245039891564bd066f0962dd3e5453a0993609c7`
(same implementation bytes as the successful pre-commit test tree).

| Executed check | Actual result |
| --- | --- |
| Optimized backend `runPool`, four workers, 31 supporting/release/revision files | Exit0; 190 tests pass; `RESULT null`. Full backend suite not run. |
| `supportingIndividualSuccessors` + `supportingDCompletion`, including real HTTP | Exit0; 12/12, independently rerun. |
| Strict supporting client + new HTTP→React cohort | Exit0; 149/149. No browser E2E. |
| Star/V3/contextual builders `--check`; ledger; freeze; research validation; matrix `--check` | Exit0. Ledger/research require the full base `bff78e83cb9da90c0b76bb86b53d9f57a76ad691`; initial short-SHA invocations were rejected and then corrected. |
| Production/private isolation | Exit0; 7/7. |
| Frontend lint; documentation links; diff/whitespace | Exit0. |

The original pool correctly failed two historical Tướng Quân absence/404
assertions. They now distinguish the still-SOURCE_LIMITED older Qing proposal
from this explicitly registered T1 successor; unknown/annual identities remain
404 and all registered responses remain metadata-only. The complete affected
pool was rerun successfully, without weakening source or publication checks.

Source/domain review found no HIGH/MEDIUM fidelity findings. Its LOW dangling
old-theme references were fixed by preserving their original scope separately,
not attaching that Qing uncertainty to new T1 themes. Engineering/security
review independently confirmed unchanged42 records and no unresolved H/M/L.
These reviews are not eligible registered editorial reviews.

The parent PR documents a full-frontend fixture startup failure and a passing
isolated rerun of all63 unexecuted cases. No fresh full-frontend/full-backend
PASS is claimed here. Docker, deployment and hosted CI remain DEFERRED.
