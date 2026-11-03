# DR-B19D19-LAYER — final domain disposition (owner instruction, implementation pending)

Decision date: 2026-11-02
Decision key: `DR-B19D19-LAYER`
Scope: Thiên Đồng at Mệnh, prose `M3:menh:thien_dong:04a` and **separate unregistered Q&A context**.
Written owner instruction: In the project conversation, the owner previously agreed to preserve both Hợi/Canh and Dậu/Canh as separate statements, then explicitly requested: **“bạn thực hiện Thiên Đồng: Chốt final adoption B19D19 dựa trên chứng cứ đã chuẩn bị ở #360. đi”**.
Decision classification: **FINAL_DOMAIN_DISPOSITION_APPROVED_FOR_IMPLEMENTATION**; **not yet active trusted-base runtime adoption, not a publication approval**.

## Decision adopted

**Adopt TWO DISTINCT RULES, not a choice between Hợi and Dậu.** The rules have different necessary branch operands and different conclusions. Both are preserved with their own source layers; any historical-transmission question is separate from whether the rule predicates conflict. This decision removes the artificial either/or interpretation at the domain-disposition level, but does not bypass source registration or release gates.

1. Prose layer (J2:201, W1 target image, `M3:menh:thien_dong:04a`): `若在亥地庚生人下局`. **Hợi + Canh → 下局**; retain its source-specific unfavourable valence, precise predicates, and original clause. The separately attributed Q&A Dậu reading does not emend Hợi.
2. Q&A layer (W1): `不宜六庚生人居酉地，終身不守`. **Dậu + Canh → 終身不守**; retain as a *separate context-only witness*, not a registered, executable, or published unit. Its outcome object remains unspecified.
3. **Formal predicate separation:** `R_PROSE = host(Thiên Đồng, Mệnh) AND branch(Mệnh, Hợi) AND birthStem(Canh)`; `R_QA = host(Thiên Đồng, Mệnh) AND branch(Mệnh, Dậu) AND birthStem(Canh)`. Since a single Mệnh cannot simultaneously be at Hợi and Dậu, the predicates are mutually exclusive on one chart. This resolves the *false cross-layer seat-choice blocker*; it does not authenticate new source fields or register the Q&A rule. Do not combine the two clauses, substitute either branch, declare their outcomes synonymous, or attribute editorial punctuation/subject as printed original text.
4. `04b` and `13b` retain all independent blockers and relations; unresolved adverse/favourable content must be disclosed as **not determinable**, never absent.
5. W1's prose adjacent continuation differs from frozen J2 `04b` (notably 火). This adoption authenticates neither `04b` nor all J2 text. No owner decision is made here on its text or attachment.
6. This is an explicit **domain interpretation decision** on B19D19's Hợi-versus-Dậu clause identity, not a claim that manuscript transmission history has been fully settled or that human image inspection occurred.

## Blocker disposition

- `B19D19_SEAT_CHOICE`: **RESOLVED_BY_OWNER_DOMAIN_DIRECTION** — the two different branches describe different predicates, not competing branches for one predicate.
- `04a_SOURCE_REGISTRATION_AND_REVIEW`: **PENDING** — engineering successor, independent review, trusted-base authority and source pins.
- `QA_DAU_SOURCE_REGISTRATION`: **PENDING/CONTEXT_ONLY** — not an executable result.
- `04b_13b`: **UNCHANGED** — preserve all unresolved peers.
- `PUBLIC_RELEASE`: **WITHHELD** — no implied count increase.

These labels are narrative decision-tracking labels, **not** executable schema values or modifications to the frozen unit.

## Exact evidence to be verified at implementation

- PR #360 merged preparation, final head `ab47a405d3fae2d7b611ec706c4cce7d8e5e27b4`.
- Primary engineering/source trace: `docs/engineering/release-preparation/b19d19-layer/README.md`.
- Complete image-observation digest (SHA-256): `65f3a22609b5f4a22c164946f2cfce9f1973e3b9703c85c96928fedef0ccec97`.
- Frozen original `04a` unit digest (SHA-256): `71dcf0463f89f005b275b0ac8a159d7303fa87a447877a56bf64d34f88026ddb`.
- W1 Japan Archives catalog `子060-0001`: https://www.digital.archives.go.jp/file/1078787
- Source image locator Q&A frames 0019/0020, prose frames 0095/0096, plus print-page label caveats documented in #360.
- Two non-blind AI image readings support the literal branch distinction. **Not human-authenticated and not independent print editions**.

## Engineering/release boundary

The domain distinction above is approved as an instruction. The following are **not yet approved facts** and MUST NOT be asserted without fresh tests/reviews:

- `04a` READY, VERIFIED, or RELEASED;
- an active trusted-base adoption record/authority pin;
- a registered Q&A source or active Q&A unit;
- a passing editorial review or updated Mệnh coverage.

To activate, a follow-on code PR must create the exact decision/adoption record and authority pin in the **current** no-signature runtime contract, prove trusted-base ancestry and immutable digest checks, create/review a single active successor for `04a` (retiring only its frozen projection), keep 04b/13b relations, and run source, real-chart witnesses, runtime authority, registry and HTTP/frontend tests. Publication requires separate digest-bound editorial reviews and canonical release checks. A maintainer must accept the reviewed PR into the trusted base; a branch-local pin alone cannot self-authorize.

This record **does not** bypass any release or security test, does not modify original research, and must not be mistaken for a CI or reviewer PASS.

## Remaining uncertainty / stop conditions

If a reviewer finds that the pinned W1 image actually contradicts the quoted Hợi or Dậu reading, or that the source layers are incorrectly attributed, reopen this decision for owner reconsideration. Human historical-source authentication remains unclaimed. Any required new human-signoff beyond the owner's explicit direction must be reported rather than forged.
