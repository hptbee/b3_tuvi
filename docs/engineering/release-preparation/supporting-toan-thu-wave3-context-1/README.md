# Three host-only Toàn Thư wave 3 supporting candidates (SUPPORTING_TOAN_THU, J2)

Registration of `P2:da_la:phu_mau:1`, `P2:da_la:tat_ach:1` and `P2:linh_tinh:phu_mau:1` from the wave 3 authoring packet ([`contextual-wave-3`](../../supporting-campaign/contextual-wave-3/README.md), DRAFT #653), following its `PROPOSED_PATCHES.md` and the Kiếp Sát pattern (`supporting-kiep-sat-context-1`). All three are registered `WITHHELD` with `AI_NO_DECISION`. Registration grants no editorial approval, source authentication, rights clearance or publication. Selection and the held cells are recorded in the [research packet README](../../../knowledge/research/v3-p2-supporting-toan-thu-wave3/README.md).

## Cohort

`toan-thu-wave3.authored.json` is built by `build-cohort.mjs` (`--write`, or `--check` by default). For each unit it cites:

- `TT3-<STAR>-<PALACE>-CLAUSE`: the exact J2 line (`LF_SPAN_NO_TERMINAL_LF`, `startLine === endLine`), with the pinned J2 file SHA-256 `b824c61e…d4a7`, `sourceId` `ziwei-quanshu-iztro-transcription`, `editionId` `iztro-juan2-2f00e2ab0c80`, `sourceFamily` `TOAN_THU_J2_IZTRO_TRANSCRIPTION`;
- `TT3-<STAR>-<PALACE>-CONTEXT`: the palace-section span (Phụ Mẫu 817–850, Tật Ách 663–686);
- `TT3-MAPPING` (`contextual-wave-3/candidates.generated.json`), `TT3-SOURCE-DESCRIPTOR` (`phutinh-sources-wave3/sources.generated.json`) and `TT3-UNITS` (the research units file), each as `FULL_FILE_BYTES`.

`v3Inputs.js` `verifyToanThu3Candidate` checks every span against the fixed J2 file, line and section of its own cell, and refuses any citation of another cell's spans.

## Editorial

Each `editorial` is copied verbatim from `candidates.generated.json`, and the builder checks it against the frozen `editorialDigest` in `pins.generated.json`. There is one mechanical addition. Phụ Mẫu carries the OD-H5-SCOPE-01 section notice (J2:818, P-D), so the two Phụ Mẫu candidates append `SECTION_SCOPE_NOTICES.phu_mau.text` verbatim to `relationNoticeVi`, as the released Phụ Mẫu cohorts do. Line 818 lies inside the cited section context. Their editorial digests therefore differ from the proposal pins. The Tật Ách editorial is unchanged. The registered digests are the ones to review.

| Unit | Content digest | Editorial digest |
|---|---|---|
| `P2:da_la:phu_mau:1` | `b35090623eee80342491ccd2ee13a31a774f94b575e9693c28da57710796d104` | `0f195b4fcdbf3f3f01539ca6a05d9d0ecedb7f1dfe8063f021fe4ed1ec5d7b18` |
| `P2:da_la:tat_ach:1` | `36904ccc6d14c6a6ffcc83a8d429c79fb0d39d3f6209bb4ea9a8a282a1ad9470` | `9d43dbcdf32522041e030c50abcd13518873090b4f5083835bbd783e5db1aee2` |
| `P2:linh_tinh:phu_mau:1` | `f0b64a36270bf3f0c0ed9a2b5a2f3575ef33c277ebebc4e61fe838edb5e2146f` | `a7d9d6c4e33da2a9ecc7755aeb45ff9e2b13d03da4c1a435f324e4ecb507b6c0` |

## Verification

`verify.mjs` checks that the 189 records of main `4ce19f31` (`baseline.json`, taken from that commit's AI ledger identities) are unchanged and first in the packet. It also checks that the three new records are current, unreviewed `WITHHELD` (`["AI_NO_DECISION"]`), with no rights wording and no Han characters in public content. It binds `handoff.json`.

```sh
node docs/engineering/release-preparation/supporting-toan-thu-wave3-context-1/build-cohort.mjs
node docs/engineering/release-preparation/supporting-toan-thu-wave3-context-1/verify.mjs
```
