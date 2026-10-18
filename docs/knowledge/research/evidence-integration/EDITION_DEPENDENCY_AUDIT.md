# Edition and dependency audit

| Item | Existing B3 state | After this audit | Changed in the registry? |
| --- | --- | --- | --- |
| `ziwei-quanshu-tradition` (work) | registered | unchanged; W1 is a copy of an edition of this work | No |
| `iztro-juan2-2f00e2ab0c80` (W2 edition) | registered; bound by 13 Quanshu claims | unchanged; stays the bound edition | No |
| Batch 6 provisional witness `quanshu-naikaku-ia-20260506-1217` | research-only (Batch 6 `scan-collation.json`) | identified as a derivative of the NAJ digitization of 子060-0001 | No (research alias recorded in [source-identity.json](source-identity.json)) |
| NAJ 子060-0001 edition entry | proposed by Batch 36 as unverified (`edition-proposal.json`) | catalogue and custody now verified; proposal refreshed | **No.** Review-only [edition-metadata-proposal.json](edition-metadata-proposal.json), because `sources.json` is runtime-read and pinned. |
| `vu-tai-luc-toan-thu` (source) | registered as secondary with no edition | inspected PDF edition proposed (hash, publisher, unknown year) | No (review-only) |
| `thai-thu-lang-tan-bien` / `tan-bien-retypeset-277-cover-1956` | registered; hash `941b1045…` | hash re-verified | No change needed |
| `nguyen-phat-loc-ham-so` | registered as secondary | web excerpt confirmed as an excerpt; no printed edition | No |
| Đan Long edition | not registered | sampled dependency on V1 recorded | No |

Dependency edges observed this run:
- W1-IA → W1-NAJ (same copy; same digitization by AI visual comparison);
- V2 ⊂ V1 (six sampled passages);
- V1 → 竹林 Taiwan text (stated, unread);
- H1 → T1 (stated in H1);
- T1 → Quanshu (uncited, selective).
