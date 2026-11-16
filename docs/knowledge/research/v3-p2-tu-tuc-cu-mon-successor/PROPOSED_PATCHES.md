# Proposed coordinator patches: P2:cu_mon:tu_tuc:2 (not applied)

**Author:** Claude Code (claude-opus-5-5), an AI agent, author side. Nothing below is applied on this branch. The shared files named here belong to the integration coordinator. This file records no review, approval, registration, adoption or release.

Every sha256 below is the LF-text sha256 at commit time. Re-check each one when you apply the patch. `validate-tu-tuc-cm2.mjs` checks that patches 1 and 2 match `tools/registration-patch.mjs` byte for byte.

## Release precondition: withdrawal of P2:cu_mon:tu_tuc:1 (owner authorization required)

`P2:cu_mon:tu_tuc:1` is RELEASED. It serves 天機同一人 even when a P2-JI 吉星 member is in Tử Tức, which is exactly where J2:617 gives 有吉星同二人. Once `P2:cu_mon:tu_tuc:2` is released, both records would serve the same cell on a chart with no 吉星, and only `:1` would serve on a chart that has one.

- **No governed path.** Governance has no withdraw or re-register path for a released V3 record:
  - `palaceSourceSuccessorProblem` refuses a same-ID source successor for a released or once-approved record;
  - a `post_release_correction` revision changes editorial text only, never the encoding.
- **Owner instruction needed.** Withdrawing `:1` needs an explicit owner instruction, recorded the lightweight way (AGENTS.md): an issue or PR record and a reviewed change. It must name the exact record, its digest and the mechanism. This packet does not perform, request as done, or imply that withdrawal.
- **Open PR #638.** `release/j2-604-correction-hd` prepares a J2:604 text correction for `:1` and four others. That correction does not fix the missing limb, because it changes only `relationNoticeVi`. The coordinator should decide whether the withdrawal supersedes it for `:1`.
- **Until withdrawal.** Register `:2` WITHHELD only, or keep it unregistered. Do not release `:2` while `:1` is still served.

## Patch 1: `backend/scripts/registerPalaceUnits.mjs`

Append this family to `PALACE_REFS.families`, after the P2-BR BR1 r2 line. Then run `node backend/scripts/registerPalaceUnits.mjs --write`, which regenerates `palace-registry-pins.v1.json`.

```js
        // Tử Tức Cự Môn successor (v3-p2-tu-tuc-cu-mon-successor): new unit P2:cu_mon:tu_tuc:2, READY_PENDING_DECISION on MDC-P2SETS/1.
        {id:'tutuccm2',palace:'tu_tuc',packetRef:`${R}v3-p2-tu-tuc-cu-mon-successor/tu-tuc-units-cm2.json`},
```

## Patch 2: `backend/src/knowledge/v3Release/v3Inputs.js` `PREPARED_PALACE_SOURCES`

```js
 'tu-tuc-cm2-cohort':{ids:['P2:cu_mon:tu_tuc:2'],lines:[601,604,607,617,623,624,625,626,627,628,629,630],soloIds:[],
  units:{path:'docs/knowledge/research/v3-p2-tu-tuc-cu-mon-successor/tu-tuc-units-cm2.json',sha256:'14face6dbb5604f153b09dcb8b9348a9ab9e4e9168319699fedd0b23076ea3a7'}},
```

It can be an inline literal id list, or a `TU_TUC_CM2_UNIT_IDS` constant (patch 3). There are no `disputes`: the cell's only relation signal, CSI-D-029, is the Cự Môn + Thái Dương pair, not this one.

## Patch 3: registration of the prepared record (mirror `tu-tuc-e-cohort`)

1. **`v3Content.js`:**
   - add `export const TU_TUC_CM2_UNIT_IDS=Object.freeze(['P2:cu_mon:tu_tuc:2']);` and include it wherever `TU_TUC_E_UNIT_IDS` is included (`PREPARED_PALACE_UNIT_IDS` / `V3_UNIT_IDS`);
   - add the `PUBLIC_IDENTITIES` entry `'P2:cu_mon:tu_tuc:2':['cu_mon','tu_tuc',['thien_co'],'neutral']`.
2. **`v3Inputs.js`:** add a pinned registration and derive function, as `V3_TU_TUC_E_REGISTRATION` / `deriveTuTucERecords` do:
   - `cohortId:'tu-tuc-cm2-cohort'`;
   - `cohort:'docs/engineering/release-preparation/tu-tuc-cm2-cohort/candidates.authored.json'`;
   - `cohortSha256:'96e14d1a15e6fb3efc60449dfe8130367868c12904cb776c670b210d734a47cb'`;
   - `contentDigests:{"P2:cu_mon:tu_tuc:2":"216eaa7469c51f0ec2fb0d2bfe4f7f4e29bcdc9a662f53fc07c64aaf54c698a4"}`. This digest is from `tools/dry-run.mjs`. It holds only while patches 1-2 and the committed bytes are unchanged.

   Then add the derive call to `deriveV3Packet`.
3. **`scripts/release/prepare-p2-palace-cohort.mjs` `COHORTS`:** add `'tu-tuc-cm2-cohort':{ids:TU_TUC_CM2_UNIT_IDS,lines:[601,604,607,617,623,624,625,626,627,628,629,630]}`.
4. **Release artifact:** run `node backend/scripts/buildV3Release.mjs --write`. The record must come out **WITHHELD**: a new digest with no review, and it is READY_PENDING_DECISION until the runtime capability has all four keys.
5. **Follow-ups:** update the committed-release test fixtures and regenerate the docs inventory. These are the integrator's steps.

## Patch 4: `scripts/research/frozen-research-manifest.json` (add-only)

Add every file of `docs/knowledge/research/v3-p2-tu-tuc-cu-mon-successor/` and `docs/engineering/release-preparation/tu-tuc-cm2-cohort/`, using `scripts/research/freeze-research.mjs` as for earlier packets. The packet's own add-only manifest is `FROZEN.sha256.json`.

## Decision keys (servedUnder)

`MDC-P2SETS/1#P2-J2-604`, `#P2-JI`, `#P2-KIAN`, `#P2-KONG`, cited through the AUTHORITY_V2 record `docs/planning/adoption/v2/P2-SETS.ai-delegated.v2.json` (sha256 `557dbe290c9ce05522a3e74734a9f13e774afbba904be3db0a6f991c67db0e67`; its `scope.decisionKeys` lists all four).

`P2-J2-604` is the one addition to the three keys in the brief. S8 requires the J2:604 notice on every Tử Tức reading, and OD-REL-HD-01 binds `J2-604` to that key. Every post-adoption Tử Tức unit (batch E, the wave-G2 successor) waits on it. The coordinator may drop it. That needs a new successor directory, because the packet is frozen.

## Review

Before any release, an independent registered AI editorial reviewer must review the new digest. The reviewer is not the author of this packet. The author records no review. Suggested bundle: `node scripts/release/prepare-ai-review.mjs --library v3 --star <starId of P2:cu_mon:tu_tuc:2>`, after patch 3.
