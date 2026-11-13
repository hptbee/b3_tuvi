# Phu Thê d2 r2: same-ID source successor of `P2:thien_dong:phu_the:1` (research packet)

**Scope.** Research only (`scope: RESEARCH_ONLY`, `releaseAuthority: NONE`). AI domain research by Claude (`claude-opus-5-5`). No human, expert or owner decision, no review and no release. This is a new immutable packet beside the frozen `../v3-p2-phu-the-units-d2`, which is unchanged.

| Unit | Supersedes (frozen d2 unit digest) | Successor unit digest | Status / blockers |
| --- | --- | --- | --- |
| `P2:thien_dong:phu_the:1` | `a9ffd591…` | `66eb3b99…` | `READY_PENDING_DECISION`: `MDC-P2SETS/1#P2-SISHA` |

## What changes

- **Origin.** The unit is the verified proposal in [`phu-the-d2-source-successor`](../../../engineering/release-preparation/phu-the-d2-source-successor/README.md), captured unchanged: the same `reviewedDigest`, and its `verify.mjs` still passes.
- **Exclusion.** One arm is added for J2:592 加羊陀火鈴空劫深忌. It fires when Văn Xương and one of Kình Dương, Đà La, Hỏa Tinh, Linh Tinh, Địa Không or Địa Kiếp are both in Phu Thê, at any grade, and it ends in an unresolved conjunct. It can only withhold. It never creates a determinate exclusion or an applicable reading.
- **Unchanged fields.** Every other field equals the frozen d2 unit: source, clause, condition, host identity, blockers and the 15 recorded witnesses.
- **Packet metadata.** Only `about` and the witness-input path differ from the proposal. The witness inputs are inherited from `../v3-p2-phu-the-units-d2/witness-inputs.json`.

## Engineering note

In this engine the added limb is unreachable for Không/Kiếp: Văn Xương never shares a palace with Địa Không or Địa Kiếp ([`vx-khong-kiep-reachability.test.mjs`](../../../engineering/release-preparation/phu-the-d2-source-successor/vx-khong-kiep-reachability.test.mjs)). This is engineering evidence, not a source ruling. The limb still changes the definition, and with it the digest a review binds to.

## Registration and release

- **Registration.** [`backend/scripts/registerPalaceSuccessors.mjs`](../../../../backend/scripts/registerPalaceSuccessors.mjs) writes `palace-successor-pins.v1.json`, an append-only registry (`palaceSuccessors.js`). Each entry pins this packet, the frozen base packet bytes and the base unit digest.
- **Release record.** The record is `phu-the-d2-r2-cohort` (`V3_PALACE_SOURCE_SUCCESSORS` in `v3Inputs.js`). It replaces the rejected record `145e7882…` in place under the same id. It cites the AUTHORITY_V2 decision record for MDC-P2SETS/1.
- **Status.** The new digest is WITHHELD (`AI_NO_DECISION`) until it receives its own independent AI editorial review. The rejection of `145e7882…` stays history and transfers nothing.

```sh
node docs/knowledge/research/v3-p2-phu-the-units-d2-r2/build-units.mjs --check
node backend/scripts/registerPalaceSuccessors.mjs --check
```
