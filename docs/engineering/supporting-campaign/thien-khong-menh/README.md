# Thiên Không at Mệnh: two source-scoped private proposals

This successor investigates the two existing Tân Biên §3.22 conditional tails.
It does not add a canonical record, compiler registration, executable predicate,
editorial review, source authentication, owner decision or release. Both proposals
remain PRIVATE / NOT_REGISTERED / WITHHELD. General supporting meanings,
major-star Mệnh work and existing source packets are unchanged.

## Source identity and complete scope

The [source descriptor](sources.json) pins the existing complete four-line
[§3.22 capture](../../release-preparation/supporting-source-closure-2/evidence/t1-khong.txt),
plus a new complete [§3.36 capture](evidence/t1-section-3.36.txt). The external
working PDF is attributed to Vân Đằng Thái Thứ Lang, 277 pages, SHA-256
`941b104504dd552fe967354759da1683dda30a529aa59a8e570b05727f5b4458`.
The cover's 1956 designation does not authenticate an original edition. Source
authentication and rights remain UNRESOLVED; images were not verified. This is
one Vietnamese working-edition family, not two independent source traditions.

The source clauses are retained verbatim in [candidates](candidates.authored.json):

- §3.22 line3: `Cung Mệnh có Không, Đào tọa thủ đồng cung: xảo trá, đa mưu, túc trí.`
- §3.22 line4: `Cung Mệnh, Không, Hồng, tọa chủ đồng cung: thích ẩn dật, tu hành.`

Full §3.22 context retains its adverse general core and original `qủy` / `tọa chủ`
spelling. It is not silently rewritten. Its old capture strips each PDF line's
trailing spaces and adds a terminal LF. The descriptor records both old retained
and original physical-PDF span hashes. Exact replay applies that disclosed
legacy extraction rule only for comparison; historical bytes are never changed.
New §3.36 preserves all physical trailing spaces and has no terminal LF.

The source-scoped operand proposal is narrower than a global alias:

| Token in §3.22 | Proposed operand | Inspectable basis / limit |
| --- | --- | --- |
| Không | `thien_khong` | Own §3.22 heading is Thiên Không; retained natal-year §8.36 identity. Adjacent §3.21 separately names Địa Không. Other bare Không occurrences are not automatically reassigned. |
| Đào | `dao_hoa` | Same-edition §3.36 heading expands Đào Hoa / Hồng Loan and its body reuses Đào / Hồng. No individual meaning from that shared section is borrowed. |
| Hồng | `hong_loan` | Same bounded §3.36 expansion; a proposed operand reading, not global identity or placement approval. |

The complete shared §3.36 includes favourable, adverse, moral, family, longevity
and coercion-related statements. All are retained for context; none becomes a
new individual general meaning, an extra §3.22 condition or exclusion, or an
activated prediction. This packet does not solve the shared-subject attribution
or combination conditions in that section.

## Predicate and readiness boundaries

Each proposed tree is a conjunction of the named Thiên Không host at natal
Mệnh and the specified cohost at the same functional Mệnh. The source states
`đồng cung`, not tam phương, xung, giáp or Thân borrowing. It states no sex,
brightness, grade, Tứ Hóa or additional star condition in these clauses. No
exclusion is stated here. Missing operands must stay UNKNOWN; uncertain natal
calendar dates must remain NOT_EVALUABLE. These are proposed future contract
requirements; this packet invokes no interpretation evaluator.

| Proposal | Source definition | Engine geometry evidence | Remaining dependencies |
| --- | --- | --- | --- |
| Không–Đào at Mệnh | Complete §3.22 clause; scoped shorthand reading proposed | Positive, absent-cohost, outside-Mệnh, female controls | Independent source-reading acceptance, bounded compiler/canonical registration, exact-digest eligible editorial review |
| Không–Hồng at Mệnh | Complete §3.22 clause; scoped shorthand reading proposed | Current-profile positive and actual uncertain nominal positive | Same gates, **plus unresolved T1 Hồng Loan placement wording / explicit profile scope** |

The existing [79-row placement index](../placement/coverage.generated.json)
reports Hồng Loan's T1_TANBIEN comparison as SOURCE_AMBIGUOUS. The retained
[§8.16](../../../knowledge/research/v3-f01-supporting-placement-audit/evidence/k-t1-hong.txt)
starts from Mão but says `kể là năm sinh`; its starting-year wording is not
repaired or silently replaced with a modern profile. The modern comparison's
MATCH does not settle the T1 reading. Therefore the Không–Hồng rule is not
T1-predicate-ready merely because the engine places a pair together. Existing
profile decisions and formulas remain unchanged.

The Không–Đào editorial preserves `xảo trá` alongside `đa mưu, túc trí`; its MIXED
valence is a review proposal, not a claim of overall benefit. The Không–Hồng
NEUTRAL proposal preserves the stated inclination; it does not promise ordination
or spiritual achievement. No overall cát/hung score or ranking is introduced.

## Real controls and limitations

[Six controls](engine-controls.json) are ENGINE_CAST, never independent natal
oracles or released applicability. [The builder](build-controls.mjs) checks
literal anchors and host/cohost expectations before serializing observed facts;
it never moves stars or substitutes an expected result from the evaluator.

- 1986-03-10 hour0: actual Thiên Không + Đào Hoa at Mệnh/Mão; Hồng condition false.
- 1985-03-10 hour2: current-profile Thiên Không + Hồng Loan at Mệnh/Dần; Đào false.
- 1987-03-10 hour22: actual Thiên Không at Mệnh/Thìn without either named cohost.
- 1986-03-10 hour2: actual Không–Đào remain together at Mão, while Mệnh is Dần;
  the Mệnh-specific condition is false despite pair presence elsewhere.
- Female 1986-03-10 hour0: same source geometry; no male-only condition is invented.
- 1967-07-20 hour22: real BOUNDARY_UNCERTAIN nominal Không–Hồng host at Mệnh/Thân;
  both proposed evaluations must close as NOT_EVALUABLE.

The controls include Địa Không's distinct branch without treating that identity
as Thiên Không. They do not independently validate Mệnh placement, settle T1 Hồng
Loan, authorize aliases, or run the new interpretations. No reachable chart or
impossible formation is fabricated. An early ad hoc control attempt used invalid
`gender:0`; the actual validator rejected it. The committed female input uses the
engine's valid `-1`, and all six committed inputs pass without engine changes.

## Reproduction and current evidence

From the repository root with Node22 dependencies and Python/pypdf6.10.0:

```sh
node docs/engineering/supporting-campaign/thien-khong-menh/validate.mjs
node --test docs/engineering/supporting-campaign/thien-khong-menh/validate.test.mjs
node docs/engineering/supporting-campaign/thien-khong-menh/build-controls.mjs --check
python3 docs/engineering/supporting-campaign/thien-khong-menh/capture-source.py --pdf /path/to/exact-working.pdf
```

The last command compares external PDF bytes and both complete source sections
without writing. Without that exact PDF, record source replay NOT_RUN. Node
validation checks canonical data pins, exact LF source spans, retained placement
ambiguity, editorial digests, six engine observations and no authority promotion.
CRLF is normalized in memory; physical source spaces stay significant. Recorded
repository-byte hashes describe capture-time bytes; they are not a claim that a
Windows checkout currently has identical raw bytes.

Author verification: four focused Node tests PASS; six engine controls reproduce;
exact external PDF replay PASS for new §3.36 and retained §3.22 extraction.
Mutations cover source changes, identities, cohosts, wrong palace, changed trees,
valence, editorial text, claimed release and removal of placement blockers.
The new original PDF excerpt intentionally retains15 trailing-space diagnostics;
implementation and authored-data diff checks exclude that exact source capture.
No HTTP, React, Docker, hosted CI, broad suite or eligible editorial approval is
claimed by these source-packet checks. Independent review is still required.


Independent source/domain and code/security reviews reproduced the exact PDF
spans and4/4 Node22 tests without HIGH/MEDIUM findings. The source-scoped
Không–Đào reading has sufficient named-host/cohost evidence for a future bounded
SOURCE_STATED encoding; this does not approve editorial content or publication.
Không–Hồng remains source/profile-blocked. Full general §3.36 statements are not
borrowed as individual interpretations. No source authentication or rights
clearance was established. Descriptor physicalLines counts LF-split segments,
including a final empty segment for legacy captures ending with LF; actual PDF
physical coordinates are recorded separately and must not be inferred from it.
