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
- `<OWNER>`: the owner's own adoption reference, written only by the owner or by an agent on the owner's explicit chat instruction.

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
