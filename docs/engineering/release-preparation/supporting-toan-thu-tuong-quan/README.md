# Tướng Quân — separate 全書-scoped general record (OD-SUP-TQ-01)

This folder registers `supporting-stars-v1.tuong_quan.toan_thu`, a secondary general record of Tướng Quân. Its only source is the 全書 element-list entry. The owner authorized it in [OD-SUP-TQ-01](../../../planning/adoption/OD-SUP-TQ-01.decision.md).

- [`registration.json`](registration.json) is the authored proposal, pinned by sha256 in `SUPPORTING_TOAN_THU_TUONG_QUAN` (`backend/src/knowledge/stars/supportingRegistrations.js`).
- [`evidence/w1-f0084-second-read.txt`](evidence/w1-f0084-second-read.txt) is the reading of the second independent AI image read of the W1 Ming print. Its source entry records the volume, frame, IIIF region and image sha256.
- [`evidence/witness-images.json`](evidence/witness-images.json) gives the exact IIIF manifest, canvas and image URL of that crop. A re-fetch on 2026-11-13 produced the same sha256, so the read can be reproduced from the URL. The shared witness image manifest is not edited, because its file hash is pinned elsewhere.

## Sources

| Id | Witness | Reading |
| --- | --- | --- |
| `TT-TQ-QING` | Qing family, iztro pinned transcription, `derived-juan2.txt` line 104 | 將軍屬木主威猛欠合 |
| `TT-TQ-MING-1` | W1 Ming print (NAJ 子060-0001, 冊1 frame 0084), first AI read, `w1_juan3_K.txt` line 156 | 將軍屬木主威猛欠和 |
| `TT-TQ-MING-2` | the same frame, second independent AI read | 將軍屬木主威猛欠和 |
| `TT-TQ-PLACEMENT` | Tân Biên 博士 ring placement (`k-t1-bac.txt`) | identity: fifth star of the ring |

Both readings are shown, and no precedence between the Qing and Ming readings is adopted. Source authentication and rights stay `UNRESOLVED`.

## What it does not change

- The Tân Biên §3.67 primary record (`supporting-stars-v1.tuong_quan`) is not revised, superseded or deleted, and it stays WITHHELD.
- The public text says it reports one classical entry only. It also discloses that the Tân Biên readings are not covered.
- Review history: the first draft (editorial version `.1`, digest `8b3434e0…`) received two independent approvals. Before they were recorded, the operator found that its text said "quyển ba" and its Qing locator said 卷三, but the Qing copy has the entry in 卷二. Those reports were not recorded in the ledger; they are committed under [`supporting-release-audit/unrecorded-reviews/`](../supporting-release-audit/unrecorded-reviews/INDEX.json). Version `.2` (digest `efd80952…`) removed the volume number and was approved by two fresh, independent reviewers. Before merge, at the owner's request, version `.3` changed the wording that called the Qing witness a print: "Hai bản in" became "Hai dòng bản", and "tùy bản in" became "tùy dòng bản". The approval of version `.2` was never merged and was dropped from the ledger; both version `.2` reports are kept under `unrecorded-reviews/`. Version `.3` is reviewed afresh.
- The record starts WITHHELD. It is released only after independent, digest-bound AI editorial approvals and regression validation (RELEASE_GOVERNANCE_V2).
- A star is served from at most one record. If both Tướng Quân records ever become eligible, the star is withheld until the owner decides.
