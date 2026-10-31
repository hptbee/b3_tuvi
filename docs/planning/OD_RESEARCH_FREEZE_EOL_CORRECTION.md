# Owner decision proposal: frozen-manifest EOL registration correction

**Proposal identity:** `OD-RESEARCH-FREEZE-EOL-01/proposal-v1`. **Status: `PROPOSED` — not adopted; requires authentic owner adoption.**

**Prepared by:** an AI engineering agent (Claude Opus 5.5) at baseline `e225984a` (`origin/main`). This document records evidence and a ready-to-apply correction only. It records **no owner decision** and is not authorization metadata. Nothing in this repository applies the correction until the owner adopts it. No agent may fill in `authorizedBy` on the owner's behalf.

## 1. Problem

On `main`, `node scripts/research/validate-research.mjs` and `node scripts/research/freeze-research.mjs --check` both fail. Three files in `docs/knowledge/research/v3-m3-menh-wave2-existing-reconciliation/` are reported as `Frozen research file modified`. The engineering handoff ([M3_WAVE1_INTEGRATION_HANDOFF.md](../engineering/M3_WAVE1_INTEGRATION_HANDOFF.md)) already records this failure as the blocker for PR #298.

**Root cause.** This was an engineering registration error, not a content change:
1. Commit `5a9f6e9b` registered the packet. Its pins are exactly the sha256 of the CRLF form of each file. That is consistent with `freeze-research.mjs`, which hashed raw working-copy bytes, having run on a Windows copy with CRLF line endings. This is inferred from the hashes; no run log was recorded.
2. `.gitattributes` sets `docs/knowledge/research/** text=auto eol=lf`, so Git stored the LF form.
3. The validator accepts the sha256 of the raw bytes, or of their CRLF→LF-normalised form. A pin computed from CRLF bytes can therefore never match the LF blob that every checkout produces.

## 2. Byte-identity evidence

Each value below was reproduced at `e225984a` with `git cat-file blob HEAD:<path>` and Node `crypto` sha256. For each file:
- the committed blob contains no `\r` byte;
- the UTF-8 decode/encode round trip is exact;
- converting every `\n` to `\r\n` reproduces the manifest pin exactly.

Because the blob has no CR, the LF↔CRLF mapping is a bijection. The pinned (frozen, reviewed) bytes and the committed bytes are therefore the same text, differing only in line terminators. The working-tree bytes equal the blob bytes.

| File (under the packet) | Git blob | LF bytes | Committed LF sha256 (proposed override) | Existing manifest pin = sha256 of CRLF form | CRLF bytes |
| --- | --- | --- | --- | --- | --- |
| `SONNET_BUILD_SPEC.md` | `a529df44` | 9550 | `8fed5e3993dbf5e39cf0e36c5e6b5f2f5a5c8bed7084a59c96ddde35c0d2c981` | `7fcf82a9ec187609bd2286fab7860e10c12862dd0aa8fbcca742e934f5e40db3` | 9658 |
| `tools/verify-witnesses.mjs` | `163ce117` | 5862 | `ef8cc0a4f504a317bbfa2de04a8a753abf2391e047e0e8d0c9395a19eadb33f1` | `01f1379f9480094f9a23252ae06cb82e745d045f5437c92dc273d35c2acb5890` | 5947 |
| `validate-reconciliation.test.mjs` | `df6c2f5f` | 10119 | `3b6f877b2a6bd6c65de82e9b8ddf14db90aa060767fe7e42534a19606fabe202` | `7a3344016b9e7f128967371ee0ddea669e91b1dbab91019d5de90e618f89949c` | 10208 |

**History of these files.** All three were last changed in `32ffdc88` (review fixes M1–M4, L1–L4), before `5a9f6e9b` registered them, and none has changed since. No packet review record cites any of these hashes. The only other repository reference is the handoff table cited in §1, which reports the same values.

## 3. What current policy permits

| Mechanism | Applies here? | Reason |
| --- | --- | --- |
| Rewrite the manifest entry | No | `checkManifestChanges` rejects any rewritten or removed base entry (`Frozen manifest entry rewritten`). The manifest is append-only by design. |
| Change the packet bytes to CRLF | No | That changes frozen bytes, and `.gitattributes` would re-normalise them anyway. |
| Versioned addendum packet | No | An addendum adds new material. It cannot make an existing pin match its file. |
| `frozenOverrides[path] = {sha256, reason, authorizedBy}` plus a `policyChanges` entry | **Yes, only with separate authorization** | [scripts/research/README.md](../../scripts/research/README.md) says an authorised change to a frozen file needs "Separate authorization first". `applyOverrides` accepts an override for an existing frozen file of any type; the Markdown-only rule in `checkHistoricalExtensions` concerns new files in historical groups. `resolvePolicy` classifies any new override as a **loosening**, so it must be declared. |

No repository policy distinguishes an engineering registration error from a content change, or exempts one from that authorization. The validator's `authorizedBy` is a free-text declaration, not cryptographic approval. An agent writing it without owner adoption would fabricate authorization, so this proposal leaves it to the owner.

## 4. Proposed correction (apply only on adoption)

Add these three entries to `frozenOverrides` in [research-ci.config.json](../../scripts/research/research-ci.config.json):

```json
"docs/knowledge/research/v3-m3-menh-wave2-existing-reconciliation/SONNET_BUILD_SPEC.md": { "sha256": "8fed5e3993dbf5e39cf0e36c5e6b5f2f5a5c8bed7084a59c96ddde35c0d2c981", "reason": "<R>", "authorizedBy": "<OWNER>" },
"docs/knowledge/research/v3-m3-menh-wave2-existing-reconciliation/tools/verify-witnesses.mjs": { "sha256": "ef8cc0a4f504a317bbfa2de04a8a753abf2391e047e0e8d0c9395a19eadb33f1", "reason": "<R>", "authorizedBy": "<OWNER>" },
"docs/knowledge/research/v3-m3-menh-wave2-existing-reconciliation/validate-reconciliation.test.mjs": { "sha256": "3b6f877b2a6bd6c65de82e9b8ddf14db90aa060767fe7e42534a19606fabe202", "reason": "<R>", "authorizedBy": "<OWNER>" }
```

Then append this entry to `policyChanges`:

```json
{ "key": "frozenOverrides", "reason": "<R>", "authorizedBy": "<OWNER>" }
```

**Values to substitute:**
- `<R>` (suggested): "OD-RESEARCH-FREEZE-EOL-01: the manifest pin is the sha256 of the CRLF working copy; the committed blob is the textually identical LF form (eol=lf). No packet byte, research claim, source or approval changes."
- `<OWNER>`: the owner's own adoption reference, written only by the owner. No AI agent may write or transcribe an `authorizedBy` value, even on an explicit chat instruction; an agent may only prepare the diff (OD_M1_GOVERNANCE_DECISION_MATRIX.md). The reference must be a URL of this repository's pull request, issue or comment, plus the owner's GitHub login. The existing Batch37 `authorizedBy` in research-ci.config.json is an agent-written paraphrase; the owner should confirm or re-reference it.

A placeholder string must never be committed, because any value of three or more characters passes the validator's length check.

**Unchanged by the correction:**
- the packet bytes;
- the manifest, including the original CRLF pins, which stay as history;
- the validator;
- the existing Batch37 overrides.

## 5. Expected validator output

**Before (observed at `e225984a`):**
- `validate-research.mjs` exits 1 with `problems:3` and `FAIL Frozen research file modified` for the three paths.
- `freeze-research.mjs --check` exits 1. The tool on `main` prints `{"wouldAdd":0,"changedExisting":3}`; the hardened tool in this change prints `{"wouldAdd":0,"changedExisting":3,"pinBlobMismatch":3}`.

**After (simulated in a working tree, then reverted).** The simulation applied §4 with `authorizedBy` set to the literal `SIMULATION-ONLY-NOT-ADOPTED`:
- `validate-research.mjs` exits 0 with `problems:0` and `policyChanges:[{"key":"frozenOverrides","kind":"loosening","declared":true,"accepted":true}]`, then prints `Research integrity checks PASSED`.
- `freeze-research.mjs --check` exits 0 with `{"wouldAdd":0,"changedExisting":0,"pinBlobMismatch":0}`.

The simulated configuration was not committed.

The backend projection trust path (`researchInputs.js` `assertFrozen`, which ignores overrides) does not read these packet paths. A grep of `backend/` for the packet directory found no references, so the correction does not depend on that path.

## 6. Recurrence prevention (already in this change, independent of adoption)

`freeze-research.mjs` now pins the bytes Git will store. It uses `git hash-object --path` and refuses to pin when neither the raw bytes nor the CRLF→LF bytes reproduce that blob id. `--check` and write mode also verify pins against the committed index blob and report `Frozen pin does not match committed (index) blob`. These changes only strengthen the existing checks. See [scripts/research/README.md](../../scripts/research/README.md) "Limits".

## 7. Owner options

| Option | Effect |
| --- | --- |
| A. Adopt §4 | Research CI passes again. The three files are protected by their LF hashes, and the CRLF pins stay as history. |
| B. Decline | `main` keeps failing the research checks, and PR #298 and any other PR based on main stay blocked. |
| C. Other mechanism | Requires a versioned policy change to the manifest contract, which is out of scope here. |

## 8. Independent re-verification and hardening at `3ea8ec01` (Workstream C)

**Status unchanged: `PROPOSED`, not adopted.** This section records engineering evidence only.

### 8.1 Re-verification

Each value was recomputed independently with these methods:
- `git show HEAD:<path>`;
- `git hash-object <path>` and `git rev-parse HEAD:<path>`;
- `git ls-files --eol`;
- Node sha256 of the blob, of the CRLF→LF working copy, and of the LF→CRLF form.

| File | Recorded pin | sha256 of LF form = blob | sha256 of CRLF form | Git blob (hash-object = committed) | `ls-files --eol` | Verdict |
| --- | --- | --- | --- | --- | --- | --- |
| `SONNET_BUILD_SPEC.md` | `7fcf82a9…0db3` | `8fed5e39…c981` | `7fcf82a9…0db3` (= pin) | `a529df44…838f` | `i/lf w/lf eol=lf` | EOL registration error |
| `tools/verify-witnesses.mjs` | `01f1379f…5890` | `ef8cc0a4…33f1` | `01f1379f…5890` (= pin) | `163ce117…01c8` | `i/lf w/lf eol=lf` | EOL registration error |
| `validate-reconciliation.test.mjs` | `7a334401…949c` | `3b6f877b…e202` | `7a334401…949c` (= pin) | `df6c2f5f…ef66` | `i/lf w/lf eol=lf` | EOL registration error |

For each file:
- the blob holds no CR;
- the UTF-8 round trip is exact;
- the working copy equals the blob.

The pins were added by `5a9f6e9b` (`git log -S`). The files last changed in `32ffdc88`. Full hashes are in the prepared patch.

### 8.2 Engineering added (independent of adoption; it only strengthens checks)

**`freeze-research.mjs --check` diagnosis.** It now labels each pin/blob mismatch as `EOL_REGISTRATION_CRLF_OF_LF_BLOB`, `CONTENT_MISMATCH` or `BLOB_UNREADABLE`, and adds `eolEquivalentPin` to its summary. The diagnosis is reporting only, and the exit code is unchanged. Output at `3ea8ec01` plus this branch: `{"wouldAdd":0,"changedExisting":3,"pinBlobMismatch":3,"eolEquivalentPin":3}`, exit 1.

**Stale-declaration gap closed in `validate-research.mjs`.** Before this change, `policyChanges` already held a `frozenOverrides` declaration from Batch37. That declaration silently authorised *any later* override: adding a new override with `authorizedBy: "PENDING_OWNER_AUTHORIZATION"` and no new declaration produced zero problems (verified against the `main` code). Now:
- a loosening is accepted only with a declaration that is new relative to the base;
- `PENDING_OWNER_AUTHORIZATION` and `<template>` markers never count as authorization.

So the `policyChanges` entry in §4 is now *required*, not redundant.

**Prepared patch.** [OD_RESEARCH_FREEZE_EOL_CORRECTION.pending-config-patch.json](OD_RESEARCH_FREEZE_EOL_CORRECTION.pending-config-patch.json) has status `PENDING_OWNER_AUTHORIZATION` and no `authorizedBy` field. Tests in [freeze-eol-correction.test.mjs](../../scripts/research/freeze-eol-correction.test.mjs) bind it to the committed blobs and to the unchanged manifest pins.

### 8.3 Results: current versus simulated

| Run | `validate-research.mjs` | `freeze-research.mjs --check` |
| --- | --- | --- |
| **Current (real)** | exit 1, `problems:3`, three `Frozen research file modified` | exit 1, `{"wouldAdd":0,"changedExisting":3,"pinBlobMismatch":3,"eolEquivalentPin":3}` |
| **Simulated post-adoption** (patch applied to the working tree with `authorizedBy: "SIMULATION-ONLY-NOT-ADOPTED"` and a new declaration; reverted with `git checkout`; never committed) | exit 0, `problems:0`, `policyChanges:[{"key":"frozenOverrides","kind":"loosening","declared":true,"accepted":true}]`, `Research integrity checks PASSED` | exit 0, `{"wouldAdd":0,"changedExisting":0,"pinBlobMismatch":0,"eolEquivalentPin":0}` |
| **Simulated without the new declaration** (overrides only) | exit 1, `Undeclared loosening of research CI policy: frozenOverrides`, plus the three original problems | not run |

The simulated rows are **not** a PASS of `main`. `main` keeps failing until the owner adopts.
