# Supporting-star B1: placement axes and two exact review inputs

Baseline: `b29c71592cc858c9713dbe3ada713a3149781958` (rebased after #368; only roadmap/instruction changes since initial `dded4b4` audit).
This cohort changes no formula, school default, frozen research, registered review,
ledger, release artifact or public interpretation.

## Actual inventory and prior work

- Engine catalog: **79 phụ tinh**, 14 main stars, four Tứ Hóa identities and two
  markers. One complete normalized natal chart contains 97 placed star instances
  (14 + 4 + 79); markers are separate. Presence is not source verification.
- Existing #282 production source-oracle coverage names **17** supporting stars.
  Existing `calculationAudit.test.mjs` already covers Lộc/Kình/Đà/Khôi/Việt and
  month/hour Xương/Khúc/Tả/Hữu/Không/Kiếp/Hỏa/Linh; those tests are reused.
- The historical F01 research handoff reports **96/97 Ref001 source-profile
  matches**, with Thiên Quý remaining ambiguous. That is a dated, profile-bound
  instance audit, not universal verification of all stems/months/hours or all
  schools. It already includes the four stars below; they are not newly discovered.
- Thiên Vu, Thiên Nguyệt and Âm Sát are absent from the current catalog and engine.
  No held placement rule was found in the audited source packets. This is a local
  evidence gap, not a claim that no traditional rule exists. A source/profile and
  independently derived fixtures are needed before adding them.
- Khôi/Việt Canh retains the documented Sửu/Mùi default versus Tân Biên Ngọ/Dần
  variant. Thiên Quý retains its unresolved Tân Biên reverse/retreat readings;
  modern forward counting does not settle them. Neither formula is changed.
- Lưu Hà's later OD-CALC-LH-01 decision is already reflected by the current Tân
  Biên default. The older #282 handoff's unmerged-PR language is historical, not a
  current reason to revert that accepted decision.

## Executable placement delta

`backend/test/supportingPlacementAxes.test.mjs` extends **axis coverage**, not the
number of implemented stars:

| Star | Exact retained source | Added controls |
| --- | --- | --- |
| Thiên Trù | Tân Biên §8.32, frozen `n-t1-stem.txt` | All ten stem rows, both sexes, varied month/day/hour; Quý Tuất is not silently changed to modern Hợi |
| Thiên Hình | Tân Biên §8.15, frozen `n-t1-p12.txt` | All 12 months, both hour ends and sexes; Dậu forward |
| Thiên Riêu / engine Thiên Diêu | Same §8.15; F01 identity correspondence | All 12 months; Sửu forward; no new global alias |
| Thiên Y | Same §8.15 | All 12 months; colocated with Riêu but remains a distinct identity after normalization |

Expected anchors and Thiên Trù rows are transcribed from the independent source
captures, never loaded from production placement maps. The existing source-pin
file binds the exact retained line spans. Leap day 14/15/16 and month-12 rollover
checks are explicitly **B3 convention conformance**, not a newly sourced ancient
leap rule. No mismatch requiring a formula correction was found.

The existing [17-star handoff](../../quality/SUPPORTING_PLACEMENT_VERIFICATION.md)
and [F01 source-profile research](../../../knowledge/research/v3-f01-final-placement-and-boundary-audit/README.md)
remain separate evidence. A source hash proves retained text integrity, not source
authentication, an independently certified chart or meaning/publication authority.

## Meaning-library cohort: Văn Xương and Văn Khúc

All **12** existing supporting general-meaning records are structured and have
editorial drafts; **0/12 are RELEASED**. They contain 84 themes, 119 source-bound
contextual condition descriptions, 25 disputes and 200 excluded scopes. Those
descriptions are not executable V3 palace units, and placement correctness does
not promote them to VERIFIED interpretation.

This small cohort reuses the existing records; it does not author duplicate
meanings or rewrite their Vietnamese content:

| Record | Themes (+ / − / neutral) | Conditions | Disputes | Exclusions | Cited spans |
| --- | --- | ---: | ---: | ---: | ---: |
| Văn Xương | 4 / 1 / 3 | 14 | 1 | 22 | 57 |
| Văn Khúc | 4 / 2 / 2 | 12 | 1 | 23 | 55 |

[handoff.json](handoff.json) records exact canonical content digests, source
revisions, editorial versions and canonical bundle digests. The full private
bundles were generated only in ignored `.b3/ai-review/supporting/`; no source
transcriptions or entire unpublished meanings are committed here.

Reproduce with the existing tooling:

```sh
node scripts/release/prepare-ai-review.mjs --library supporting --star van_xuong
node scripts/release/prepare-ai-review.mjs --library supporting --star van_khuc
```

Both bundles have intact source locators and canonical integrity/regression
checks. Both remain **WITHHELD / AI_NO_DECISION**, with no registered editorial
review. Source authentication and rights remain UNRESOLVED. Qing iztro and
Wikisource copies are related text, not two independent classical witnesses; Ming
NAJ readings are AI-only and not human-image-verified.

An eligible independent registered reviewer must inspect the full source/text
bundle, all adverse meanings, qualifications, disputes and the seven editorial
dimensions. Do not substitute this engineering check for that run. Content
changes require a fresh canonical digest and review. No review profile, report,
request ID, approval or publication decision is generated by this work.

## Validation and remaining work

The new placement suite and `supportingMeaningHandoff.test.mjs` run against actual
current source packets, bundle tooling and withheld runtime envelopes. The latter
checks digest/source identity, every locator hash, retained adverse/dispute
sections and absence of unpublished public content. Existing supporting release,
content, route and source-validation suites are reused.

Remaining source work is concrete: admit source-bound rules for the three missing
stars; resolve Thiên Quý source ambiguity and Khôi/Việt's profile choice without
changing defaults; obtain genuine editorial reviews for selected existing meaning
records. No P3/M5/M6/temporal interpretation or interaction expansion is included.
Docker, deployment, hosted Actions, M0 and M1 stay DEFERRED.

Local regression: the seven registered test files (new placement axes and meaning handoff, existing placement oracle, supporting release/content/routes and calculation audit) passed **55 tests, exit 0**, pool elapsed **8.089 s** on this baseline plus the proposed changes. Parent independently reviewed the subagent-authored tests against the frozen source spans; no confirmed HIGH/MEDIUM findings. A separate fresh reviewer invocation was unavailable due to session quota and is not reported as PASS. Hosted CI and Docker remain deferred.

## Registered-review intake successor (2026-11-04)

At main `b13363d364e0e0676dc56b04206e0019916d5d53`,
[registered-review-intake.json](registered-review-intake.json) pins the **actual two
registered records**, their canonical bundle digests and LF file hashes. This is
an actionable intake for the existing eligible Claude editorial workflow, not a
new meaning packet, review report or approval. Regenerate the two private bundles
with the commands above; each local file must have mode `0600` and match the intake
hashes before delivery. The private bundles remain ignored and contain the full
source passages and current text needed for genuine review.

The current Xương digest begins `3373bf19`; the frozen
[editorial proposal](../../../knowledge/research/van-xuong-editorial-revision-v2/EDITORIAL_PROPOSAL.json)
at digest `8fa5e7db` is **not canonical**. Never review that proposed wording as the
current record or transfer its hypothetical approval. The intake links retained
source spans for specific review questions: separately qualified illness,
empty-fame and toil clauses; Vũ Khúc learning qualifications; and the attacking
factor/branch readings of the Phá Quân clause. Both records also have an unattested
categorical “Lục cát” grouping to inspect. Khúc requires review of cohost, branch,
grade, water/mortality qualifications and brightness disagreements. These are
engineering-identified questions for the eligible reviewer, not recorded editorial
findings or adopted domain decisions. Adverse meanings remain intact.

Older statements in the frozen proposal that release policy is absent or requires
only human review are historical. Current policy and registered AI workflow apply;
signing keys, hosted CI and M0/M1 are not new prerequisites. Source authentication
and rights remain UNRESOLVED, with the related-copy and AI-transcription limitations
explicit. Source hashes do not resolve them.

If a genuine review confirms a wording correction, the existing generic
`recordRevisions.js` path does not directly activate this supporting-wording
proposal. Prepare a separately reviewed, bounded supporting-compatible correction;
do not activate the old proposal or bump every supporting record. This PR changes
no content, ledger, profile, review or release artifact. All **12 supporting records
remain WITHHELD; 0 are RELEASED**, and engineering checks grant no interpretation
VERIFIED status.

The new `supportingRegisteredReviewIntake.test.mjs` checks exact canonical identity,
all 112 citation hashes, adverse/disputed scope, proposal separation and the actual
HTTP boundary after writing real private review bundles. With the existing meaning
handoff, placement axes/oracle, supporting content, release and route suites, it
passed **44 tests, 0 failures** locally. This run is distinct from the historical
55-test run above. No new natal-placement or meaning-verification claim is made.
Full backend, browser, hosted CI and Docker checks are not claimed for this intake.

Read-only checks also passed: trusted-base ledger validation at `b13363d`, research
integrity (3,081 frozen files, 187 records, zero problems), freeze check (zero
changes), current Xương compatibility (zero problems), main/supporting/contextual
and V3 artifact checks, and documentation links. The separate fixture-catalog
check **fails** on the pre-existing unclassified
`menh05aDecisionReadiness.test.mjs`; this intake's new test is classified once.
The unrelated Mệnh test and catalog requirement are preserved, not bypassed.

Independent engineering/security review of this successor found no confirmed
HIGH/MEDIUM/LOW issues. The reviewer independently checked canonical bundle/file
hashes, all 57/55 citations, the withheld state and historical-proposal separation,
and inspected the real HTTP tests. The reviewer read the 44-test log rather than
rerunning the suite; the parent subsequently ran the new suite again (4/4 PASS).
Neither run is an eligible editorial review, source authentication or Windows ACL
verification; file-mode checks apply only to POSIX.
