# Star Knowledge V2: public star API, review governance and release

**Status:** mounted. `GET /api/stars` and `GET /api/stars/:starId` serve the publication state of the 14 main stars. **Every star is `withheld`**: the reviewer list is empty and the review ledger holds no decision, so the runtime artifact carries no text and the image ships no draft content. A star is released only after four human review gates approve its exact content digest (section 5). Plan: [STAR_KNOWLEDGE_V2_PLAN.md](../planning/STAR_KNOWLEDGE_V2_PLAN.md). Predecessor: [STAR_KNOWLEDGE_LIBRARY.md](STAR_KNOWLEDGE_LIBRARY.md) (V1, frozen, never releasable).

**Route decision.** The owner's decision to mount `/api/stars` (roadmap E-02) is the sprint instruction of 2026-10-23 for "Star Knowledge V2". The routes are not under `/api/meanings`, which stays a 403 catch-all.

## 1. What exists

| Part | Path | Role |
| --- | --- | --- |
| Packet (frozen research) | `docs/knowledge/research/star-library-v2/` | `STAR_LIBRARY.json` (`b3.star-library/2`), assembler, inputs, validator and test; see its [README](../knowledge/research/star-library-v2/README.md) |
| Content and digest | `backend/src/knowledge/stars/starContent.js` | `buildPublicContent`, `canonicalJson`, `contentDigestOf`, adapter limits |
| Reviewers (mutable) | `docs/knowledge/releases/authorized-reviewers.json` | `b3.authorized-reviewers/1`; **empty** |
| Review ledger (mutable) | `docs/knowledge/releases/star-library-v2/review-ledger.json` | `b3.star-release-ledger/1`; one entry per record, four empty gate lists |
| Gate evaluator | `backend/src/knowledge/stars/starReleaseGates.js` | Pure, fail-closed; reason codes |
| Build | `backend/scripts/buildStarRelease.mjs` | `--write`, `--check` (CI), `--sync-ledger` |
| Runtime artifact | `backend/src/knowledge/stars/star-release.v2.json` | `b3.star-release/1`; 14 stars, content only for eligible records |
| Runtime and route | `backend/src/knowledge/stars/starReleaseV2.js`, `backend/src/routes/starRoutes.js` | Re-verifies digests; builds the envelopes |
| Tests | `backend/test/starLibraryV2.test.mjs`, `starReleaseGates.test.mjs`, `starReleaseRuntime.test.mjs`, `starRoutes.integration.test.mjs`; packet `validate-star-library-v2.test.mjs`; a section of `publicApiContract.test.mjs` | Packet, gates, runtime, HTTP contract, leak scan, frontend adapter |

## 2. Public contract

Both routes sit under the shared `/api` stack: security headers, `Cache-Control: no-store`, wildcard CORS, the shared public rate budget (`RateLimit-*`, 429 E4), and the JSON 404. Section 12 of [PUBLIC_API_CONTRACT_V1.md](../engineering/PUBLIC_API_CONTRACT_V1.md) is the normative summary.

| Request | Response |
| --- | --- |
| `GET /api/stars` (also `/api/stars/`) | 200 `{ schema: "b3.public-star-index/1", stars: [14 compact metadata envelopes] }` (identity and `publication` only, in canonical order: `tu_vi, thien_co, thai_duong, vu_khuc, thien_dong, liem_trinh, thien_phu, thai_am, tham_lang, cu_mon, thien_tuong, thien_luong, that_sat, pha_quan`) |
| `GET /api/stars/:starId`, one of the 14 ids | 200 full per-star envelope `b3.public-star-knowledge/1`, withheld or released (detail endpoint) |
| `GET /api/stars/<anything else>` | 404 `{ error, code: "STAR_NOT_FOUND" }`: unknown, upper-case, percent-encoded, dot-segment or traversal-like, over 32 characters, extra path segments. One constant body; the id is never echoed or logged. |
| `HEAD` on either route | Same status and headers, no body |
| `POST`, `PUT`, `PATCH`, `DELETE` | 404 `{ error, code: "NOT_FOUND" }`, the `/api` convention for an unsupported method (no route answers 405) |
| Query string, headers | Ignored. No parameter or header changes the response (`?state=released`, `?includeDraft=1`, `Authorization`, role headers). |

The raw path is matched against `^[a-z_]{1,32}$` **without decoding**, so `tu%5Fvi` is a 404, not `tu_vi`.

**Withheld envelope** (every star today; identity and status only):

```json
{ "schema": "b3.public-star-knowledge/1", "starId": "thien_phu", "displayName": "Thiên Phủ", "scope": "general",
  "publication": { "state": "withheld", "audience": "public" } }
```

**Released envelope** (after the gates of section 5; values illustrative):

```json
{ "schema": "b3.public-star-knowledge/1", "starId": "thien_phu", "displayName": "Thiên Phủ", "scope": "general",
  "publication": { "state": "released", "audience": "public" },
  "content": {
    "paragraphs": ["summary", "explainer …", "limitation 1", "limitation 2", "limitation 3"],
    "facts": {
      "element": { "valuesVi": ["Thổ"], "disputed": false },
      "dipper": { "value": "nam_dau", "disputed": false },
      "transformation": { "termVi": "Lệnh", "disputed": true },
      "governs": { "palaceIds": ["tai_bach", "dien_trach"], "otherVi": "…", "disputed": true },
      "themes": [{ "key": "treasury_of_wealth", "labelVi": "Kho lộc: của cải, nhà đất", "polarity": "favourable", "disputed": false }] } },
  "contentVersion": "star-library-v2" }
```

**404:** `{ "error": "Không tìm thấy sao.", "code": "STAR_NOT_FOUND" }` (E2 envelope; the text is not contractual).

| Item | Rule |
| --- | --- |
| `displayName` | From the engine star catalog, never from the packet |
| `publication.state` | `withheld` or `released`; `audience` is always `public`. The route never emits `not_found` or `unsupported` in a body: an id outside the 14 is HTTP 404. |
| `content` | Present only when `released`: exactly `paragraphs` (1–24 plain-text strings, ≤ 4000 characters each, ≤ 24000 in total, no `<>`, no control characters) and `facts` |
| `facts` | `element`, `dipper`, `transformation` (`termVi` may be `null`), `governs` (`palaceIds` may be empty; `otherVi` may be `null`), `themes`; each carries `disputed`. `disputed: true` means the packet records conflicting readings: never present it as settled. |
| `contentVersion` | `star-library-v2` (≤ 80 characters) |
| Never present | Locators, line hashes, file paths, record ids, `contentDigest`, `sourceRevision`, review decisions, reviewer ids, confidence, claim ids, editorial dispute notes, change logs, source audits and correction ids, draft text of a withheld star, Han source text, birth data |
| Fallback | None. Nothing falls back to `/api/meanings` or the legacy seed, and nothing is inferred from a chart. |
| Caching | `no-store` on every response |
| Body size | The compact index `GET /api/stars` stays under 8 KiB; each per-star `GET /api/stars/:starId` response stays below the adapter's 64 KiB limit |

**Versioning.** `b3.public-star-knowledge/1` and `b3.public-star-index/1` follow the compatibility rules of the public contract (additive only). A new `contentVersion` value marks a new packet; it does not change the envelope.

## 3. Packet, public content and digest

`STAR_LIBRARY.json` is assembled from the frozen V1 packet and two inputs: Worker A's source re-verification (`inputs/source-evidence.json`, [SOURCES.md](../knowledge/research/star-library-v2/SOURCES.md)) and Worker B's clean-room editorial revision (`inputs/editorial-vi.json`, [EDITORIAL.md](../knowledge/research/star-library-v2/EDITORIAL.md)). Re-running the assembler picks up a new revision of either input. Attribute `disputed` flags follow Worker A's disputes (for example, the Thất Sát element dispute is withdrawn and not flagged; Thiên Lương's governed palace is disputed). A dispute whose editorial note has `noteKind` `textual_variant` (Thất Sát's star title) or `conditional_exception` (Thiên Đồng's resilience) flags nothing. Every served theme label and `governs.otherVi` comes from the editorial revision (`themeLabelsVi`, `otherVi`); the validator rejects a value carried over from V1 unrevised. Each record carries:

- `publicContent`, derived deterministically: `paragraphs` = `summaryVi`, `explainerVi`…, `limitationsVi`; `facts` as in section 2.
- `contentDigest` = sha256 of the canonical JSON of `publicContent` (object keys sorted recursively, no whitespace, UTF-8). **This digest is what reviewers approve.**
- `sourceRevision`: sha256 of the record's evidence projection (attributes without wording, themes without labels, disputes, exclusions, gaps, the hashes of the cited source files). It changes when the evidence changes.
- `editorialVersion`: the editorial input's version, or `star-library-v1.editorial` while the V1 text is used.

`sourceRevision` is per record rather than the packet file hash: a whole-file hash would void every star's approvals whenever any one star changed, which would defeat per-star release.

The status block keeps the non-granting vocabulary and `secondReview: pending`. The packet never contains review decisions; the validator rejects governance keys inside it.

## 4. Runtime artifact

`buildStarRelease.mjs` evaluates the gates and writes `star-release.v2.json`:

```json
{ "schema": "b3.star-release/1", "libraryId": "star-library-v2", "contentVersion": "star-library-v2",
  "derivedFrom": { "packetSha256": "…", "ledgerSha256": "…", "reviewersSha256": "…" },
  "stars": [ { "starId": "tu_vi", "publication": "withheld" }, … ] }
```

A released item is `{ starId, publication: "released", contentDigest, publicContent }`. At start-up the runtime re-verifies each released item (exact keys, digest, adapter limits) and serves `withheld` for anything that does not verify, for a missing or duplicated star, and for an unreadable or unknown artifact. CI runs `node scripts/buildStarRelease.mjs --check` in the backend job: the artifact must equal a fresh derivation, and the ledger's identity fields must match the packet.

**Packaging.** The backend image copies `backend/src`, which contains the artifact. No `docs/` path is added for stars: the packet, the ledger and the reviewer list never enter the image. `.github/scripts/ci-scope.mjs` treats the star packet and `docs/knowledge/releases/` as runtime knowledge (backend on both OSes, and the images job), because they feed the artifact check.

## 5. Governance and the release gates

> **Superseded (2026-10-24).** Publication now follows [RELEASE_GOVERNANCE_V2](RELEASE_GOVERNANCE_V2.md) (`b3-release-policy/3`): AI-verified, digest-bound and automatic, with no mandatory human gate. Sections 5–7 are kept as the history of the human four-gate process. Its ledgers stay append-only, but the build no longer consults them.

**Who can approve: the trust boundary.** There is no cryptographic signing. A decision is authentic because it arrives in a reviewed pull request, and three controls protect that path:
- `.github/CODEOWNERS` assigns `@hptbee` (the repository owner) to the governance files: the reviewer list and ledger, `backend/src/knowledge/stars/**` (gates, runtime, artifact), the build script, `scripts/release/`, the packet, the frozen-research manifest and `.github/**`;
- `scripts/release/check-star-ledger.mjs` (CI research job, base-anchored like the research checks) fails a change that removes or rewrites an earlier decision or reviewer entry;
- the evaluator rules below.

**Owner action required.** CODEOWNERS enforces nothing by itself. The owner must enable a branch ruleset on `main` with:
- "Require a pull request";
- "Require review from Code Owners";
- the required status check `ci-gate`;
- "Dismiss stale approvals" and "Require approval of the most recent push", so approvals cannot be pushed after the owner reviewed;
- force pushes and branch deletion blocked on `main`, because the append-only check anchors on the push base;
- no bypass actors, and GitHub Actions not allowed to approve pull requests.

This is a repository setting that only the owner can change. Until it is on, a self-merged pull request could still edit the reviewer list. CODEOWNERS also covers the code these controls depend on: `scripts/research/` (base anchoring), `backend/src/app.js`, `backend/scripts/runTests.mjs`, `deploy/` and `.dockerignore`.

**Sole code owner.** GitHub does not let an author approve their own pull request. With `@hptbee` as the only code owner, an owner-authored reviewer bootstrap therefore needs a second code owner or a deliberate, recorded bypass.

**Known limits.**
- Roles carry no grant time, so a role appended later also validates decisions dated before it. This needs a reviewed pull request, so it is accepted for now.
- `addedBy` is a claim inside the file, not provenance; it is trustworthy only under the ruleset above.

**Reviewers** (`authorized-reviewers.json`, `b3.authorized-reviewers/1`): `{ schema, policy, reviewers: [] }`. Each entry has exactly:
- `reviewerId` (`^[a-z0-9][a-z0-9._-]{2,63}$`) and `displayName`;
- `githubLogin`, the reviewer's GitHub account, unique in the file (case-insensitive);
- `roles` (non-empty, from `research_evidence`, `vietnamese_editorial`, `rights_clearance`, `product_owner`);
- `kind` (`human`);
- `addedBy`, the `githubLogin` of whoever authorized the entry;
- `addedAt` (ISO-8601 UTC, not later than the build time).

**Bootstrap rule (chosen for `addedBy`).** An entry counts only if `addedBy` is the bootstrap owner `hptbee` (the constant `BOOTSTRAP_OWNER` in `starReleaseGates.js`, under CODEOWNERS), or the `githubLogin` of another `product_owner` entry in the same file that is itself authorized and was added no later. Self-addition counts only for the bootstrap owner. Entries are add-only: they are never removed or rewritten, and roles may only be appended. Removing a reviewer is not supported; revoking one is a change to the check script, reviewed by the code owner. An AI agent never edits this file.

**Ledger** (`review-ledger.json`, `b3.star-release-ledger/1`): `{ schema, libraryId: "star-library-v2", policy, entries: [14] }`. Each entry has exactly `recordId`, `starId`, `contentDigest`, `sourceRevision`, `editorialVersion` and `gates`. `gates` has exactly four append-only lists: `research_evidence`, `vietnamese_editorial`, `rights_clearance`, `owner_publication`. A decision is:

```json
{ "decision": "approved", "reviewerId": "<id from authorized-reviewers.json>", "reviewedAt": "2026-11-02T09:30:00Z",
  "reviewedDigest": "<the record's contentDigest at review time>", "note": "optional, at most 2000 characters" }
```

**A gate passes** only if its latest decision meets all of the following:
- it is `approved`;
- the reviewer is listed, authorized under the bootstrap rule, `kind: human`, holds the gate's role (`product_owner` for `owner_publication`) and was added no later than `reviewedAt`;
- `reviewedDigest` equals the record's current `contentDigest`;
- `reviewedAt` is a real UTC instant (`YYYY-MM-DDTHH:MM:SS[.mmm]Z`), not later than the build time;
- the decisions in the list are in **strictly** increasing time order, so a tie is invalid and an approval can never share an instant with a rejection;
- no decision in the list has an unknown key or a malformed field.

**A record is eligible** only if:
- all four gates pass;
- **separation of duties** holds: the `owner_publication` approver differs, by `reviewerId` and by `githubLogin`, from each approver of the other three gates, so at least two distinct humans approve a release;
- the ledger entry's identity fields match the record;
- the record's `publicContent` re-derives and re-hashes to its digest.

**Fail-closed.** Anything else is WITHHELD with a reason code:
- decisions and gates: `GATE_NO_DECISION`, `GATE_REJECTED`, `DIGEST_MISMATCH`, `TIMESTAMP_INVALID`, `TIMESTAMP_IN_FUTURE`, `DECISION_ORDER_INVALID`, `DECISION_UNKNOWN_KEY`, `DECISION_MALFORMED`;
- reviewers: `REVIEWER_UNKNOWN`, `REVIEWER_NOT_HUMAN`, `REVIEWER_NOT_ADDED_BY_OWNER`, `REVIEWER_LACKS_ROLE`, `REVIEWER_NOT_YET_AUTHORIZED`, `SEPARATION_OF_DUTIES`;
- records and entries: `LEDGER_ENTRY_MISSING`, `LEDGER_ENTRY_STALE`, `RECORD_MISSING`, `RECORD_MALFORMED`, `CONTENT_DIGEST_INVALID`.

The following withhold **every** star: a missing or malformed file, a JSON object with a duplicate key, a duplicate ledger entry, or a duplicate reviewer id or login (`PACKET_*`, `LEDGER_MISSING`, `LEDGER_MALFORMED`, `LEDGER_DUPLICATE_ENTRY`, `REVIEWERS_MISSING`, `REVIEWERS_MALFORMED`, `REVIEWERS_DUPLICATE`). Run `node scripts/buildStarRelease.mjs` from `backend/` to print each star's state and reasons. `--write` and `--check` also fail outright on any `addedAt` or `reviewedAt` later than the build time.

`--sync-ledger` first runs the full ledger validation and refuses a duplicate, unknown, mismatched or malformed entry. It never drops an entry, and it checks that the decision set is unchanged before writing.

Passing tests, validation, assembly or an AI review never grants anything. Gates are per record, so one star can be released while the others stay withheld. `RECORD_GRANTS` in `releasePolicy.js` is not used and stays empty.

## 6. Reviewer instructions

For an authorized human reviewer recording a decision. Each step is a commit in a reviewed pull request that the code owner approves; AI agents may prepare the pull request but never write or edit a decision.

1. **Be listed.** Your entry in `authorized-reviewers.json` carries your `githubLogin` and your role, and was added by `hptbee` or by an authorized product owner (`addedBy`). The pull request that records your decision should come from that GitHub account.
2. **Find the record.** In `docs/knowledge/research/star-library-v2/STAR_LIBRARY.json`, find the star (`starId`). Note its `contentDigest`.
3. **Review exactly what would be served:** the record's `publicContent` (all paragraphs and every fact, including the `disputed` flags). For your gate:
   - `research_evidence`: the attributes, themes and disputes match the cited sources (locators, `sourceRevision`), and disputed facts are flagged;
   - `vietnamese_editorial`: the Vietnamese is accurate, readable and general (no personal reading, no palace, gender, birth-year or period content);
   - `rights_clearance`: the wording is original (no copied or closely paraphrased source or legacy text) and may be published;
   - `owner_publication` (product owner only): the star may be published to the public. The owner who publishes must not be the person who approved any of the other three gates.
4. **Confirm the digest you reviewed.** Recompute it from the record you read: `node -e "import('./backend/src/knowledge/stars/starContent.js').then(m=>{const l=JSON.parse(require('fs').readFileSync('docs/knowledge/research/star-library-v2/STAR_LIBRARY.json','utf8'));const r=l.records.find(x=>x.starId==='thien_phu');console.log(m.contentDigestOf(r.publicContent)===r.contentDigest, r.contentDigest)})"`.
5. **Append your decision** to the end of that entry's list for your gate in `review-ledger.json`: `decision` (`approved` or `rejected`), your `reviewerId`, `reviewedAt` (now, UTC, `Z`, later than the previous decision in that list), `reviewedDigest` (the digest from step 4) and an optional `note`. Never edit or delete an earlier decision; a correction is a new decision. CI rejects any rewrite.
6. **Rebuild and check** from `backend/`: `node scripts/buildStarRelease.mjs --write`, then `node scripts/buildStarRelease.mjs --check`. Commit the ledger and the artifact together.

**After any text or evidence change** (a reassembly with new inputs):
- the record's `contentDigest` (and possibly `sourceRevision` or `editorialVersion`) changes;
- run `node scripts/buildStarRelease.mjs --sync-ledger`, which updates only the entry's identity fields and keeps every decision;
- the earlier approvals stay in the ledger as history, but their `reviewedDigest` no longer matches, so every gate reports `DIGEST_MISMATCH` and the star is withheld;
- all four gates must be reviewed again for the new digest.

A star that changes is withheld again immediately: the runtime only serves content whose digest every gate approved.

## 7. Exact conditions for releasing the first star

All of the following must hold, in reviewed pull requests:

1. The owner has enabled the branch ruleset on `main` with every item listed in §5: a pull request, Code Owner review, `ci-gate`, stale-approval dismissal and most-recent-push approval, no force push or deletion, and no bypass.
2. The packet is final for that star: the inputs are reassembled, `validate-star-library-v2.mjs` passes, and the packet is frozen with `freeze-research.mjs`.
3. `authorized-reviewers.json` lists the human reviewers, added by `hptbee` or by an authorized product owner:
   - at least one holder each of `research_evidence`, `vietnamese_editorial`, `rights_clearance` and `product_owner`;
   - at least **two distinct people**, because the publishing owner cannot approve the other gates;
   - every entry `kind: human`, with its `githubLogin`, `addedBy` and `addedAt`.
4. In that star's ledger entry, each of the four gates has a latest decision `approved` by a reviewer holding that gate's role. Each decision is dated no earlier than that reviewer's `addedAt` and no later than the build, and its `reviewedDigest` equals the record's current `contentDigest`. The `owner_publication` approver is not an approver of any other gate.
5. `node scripts/buildStarRelease.mjs --write` reports the star `RELEASED`. The artifact, which now contains that star's `publicContent` and `contentDigest`, is committed together with the ledger. `--check` and `check-star-ledger.mjs` pass.
6. The pull request that first adds an approval also updates the committed-state assertions that pin "no decision" and "every star withheld" (`starReleaseGates.test.mjs`, `starReleaseRuntime.test.mjs`, `starRoutes.integration.test.mjs`, `starRuntimePackaging.test.mjs`). This makes the change of public behaviour explicit and reviewed. The contract tests already accept a released envelope.

Nothing else can release a star: not a test, an AI review, a status value in the packet or `RECORD_GRANTS`.

## 8. Handoff for the Star Meaning UI (Codex)

- The endpoint exists. Configure the merged client (`frontend/src/tuvi/starKnowledge.js`) with ``endpointForStar: (id) => `${API_BASE}/api/stars/${id}` `` and keep `credentials: 'omit'` and no query string. No adapter change is needed.
- Every star answers 200 `withheld` today; `normalizeStarKnowledge` maps it to `{ status: 'withheld' }`. Show the withheld state, never a fallback text.
- A released star maps to `available` with `record.paragraphs` (plain text, render as text, not HTML) and `contentVersion: 'star-library-v2'`.
- `content.facts`: since #172 the adapter validates it and exposes structural rows (element, dipper, transformation, governs) with their dispute flags. Invalid facts reject the whole payload; absent facts are allowed. The served facts stay within the adapter's limits: 3–6 themes (≤12), theme labels ≤300 characters, `otherVi` ≤500, palace ids from the 12 canonical ids, and 1–2 elements from the five. `transformation.termVi` can be `null` (Thất Sát) and `governs.palaceIds` can be empty; show "không ghi" or `governs.otherVi`, and show every `disputed: true` as "các nguồn ghi khác nhau".
- HTTP status mapping with the adapter from #172:
  - 404 (`STAR_NOT_FOUND`) → `not_found`;
  - 429 (the shared limiter) → `rate_limited`;
  - 5xx → `server_error`;
  - an invalid body → `invalid_response`;
  - transport failure or timeout → `network_failure`;
  - 403 → `withheld` still holds, but the route does not emit 403.

  Unknown ids never reach the network (`unsupported`). Responses are `Cache-Control: no-store`; cache a released record only in memory, as the client does.
- Never call `/api/meanings` and never fall back to the legacy seed. The index route `GET /api/stars` is available as a lightweight metadata list (`schema`, `starId`, `displayName`, `scope`, `publication`); individual star content and provenance are fetched via `GET /api/stars/:starId`.

## 9. What it does not establish

The Vietnamese text is AI-written and awaits human review; passing validation is not source verification, expert review, rights clearance or permission to publish. Entries are general educational descriptions of a star, mostly as classical texts describe it in cung Mệnh or Thân. They are not personal readings.
