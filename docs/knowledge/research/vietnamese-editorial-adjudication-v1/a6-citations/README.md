# a6-citations (A6): the twelve open 850734 re-pin cases, and OD-1

AI research only.

- **No human or expert review has taken place.** No re-pin is applied, and no frozen file, span, digest or runtime formula was edited.
- No gate is scored, and nothing is release-authorized.
- Every disposition carries `humanGateUnchanged: true`.
- The R4 reviewer questions stay `HUMAN_REVIEW_PENDING`, and OD-1 stays `OWNER_DECISION_PENDING`.

## Scope

**Rows.** The 13 rows assigned to A6 in `../BACKLOG_ASSIGNMENT.json`:

- OD-1;
- R850734-002, -004, -009, -013, -014, -020, -025, -029, -030, -035, -052 and -054.

**Inherited, not redone as reasoning:**

- R4 `human-review-preparation-v1/repin-human-review/`;
- B1 `citation-readiness-v1/repin-adjudication/`;
- v3 `repin-850734/`;
- v2 `wikisource-revisions/`.

The locators were re-derived independently. They were not taken from R4's or B1's reasoning.

| File | Content |
| --- | --- |
| `DECISIONS.json` | 11 records with the CONTRACT fields, and 13 dispositions, one per A6 row. |
| `CITATION_RESOLUTIONS.md` | A readable block per case, per SA scope question, and for OD-1. |
| `REPRODUCTION.json` | A6's recomputed hashes, hit lists, positions, sections and probes, with the method. No passage text. |
| `ESCALATIONS.json` | ESC-A6-01: the combo_15 grade rule against 卷一 L663. Out of scope; routed to the Lead and A8. |
| `counts.mjs` | A read-only self-check, described below. |

## Outcome

| Group | Outcome |
| --- | --- |
| G1 Thạch Trung (002/004/020) | Locator resolved. SA-22: layered VN wording (editorial). |
| G2 Nhật Lệ (013/029) | Resolved to 卷一 L39. The citing text names Thái Vi Phú; 卷三 L380 sits in another section. SA-23: 卷一-scoped wording, with 卷三 as a separate layer. |
| G3 Thủy Trừng (014/030/035) | Resolved to 卷一 L40, on three independent grounds. SA-24: 卷一-scoped "needs only", naming 卷三 L386 and the modern gloss. |
| G4 Cự Nhật (009/025) | The text is uniquely at 卷一 L557. Attribution is still multiple (INSUFFICIENT_EVIDENCE). Product text: cite the classical text directly (editorial). |
| G5 Văn Khúc (052) | Chapter-level locator recommended. The single line is still multiple. The negative half of the observation reproduces at book level. |
| G6 Đế Ngộ Hung Đồ (054) | Both layers recorded, with the stored L45 as the pin. The Sprint 9C digest is shown to be render-layer. The span and digest change goes to TXV-07/HQ-B2-02. |
| OD-1 | ADDENDUM_ONLY: an append-only, versioned re-pin addendum. Override options are listed; non-Markdown overrides would be REQUIRES_POLICY_CHANGE. |

**New context found here** (not in R4):

- 卷二 L842, a stem-specific negative outcome next to L843 (G1);
- 卷一 L276, a second stem-free 卷一 statement of the Nhật Lệ pattern (G2);
- the non-variant near-hit at 卷二 L843 for 002 spanIndex 0;
- the G5 book-level absence probes.

## Limits

- **The render inference.** The citers read the zh-hant render, not the stored text. "Stored line = what they saw" is inferred from revision timestamps: every chapter revision predates 2026-10-13 and was still current on 2026-10-19 (v2 `REVISION_EVIDENCE.json`). No archived 2026-10-13 render exists.
- **The stored wikitexts are not committed.** The scratch checks used the earlier session's copies (`<earlier session scratch>/sv2/D/net/`). Their sha256 equal the recorded pins. Without them, only the default mode reproduces.
- **108s was not re-read** (no network requests were made). G4 attribution therefore rests on the record's own fields.
- **The near-match search** uses A6's own script-pair table and a Hamming threshold of floor(n/3). A pair outside the table shows as non-variant; it is not hidden.
- **Vietnamese-practice statements** in the SA scope records are general knowledge, not re-verified. A1 owns the VN practice baseline. The VN wording drafts are labelled EDITORIAL.
- **ESC-A6-01 is a reading of source code**, not an executed engine measurement.
- **The stored revisions are Wikisource transcriptions.** No print edition is authenticated.
- **Process deviation.** While locating `formulaV1.mjs`, one command substitution invoked `git ls-files` (read-only, output discarded, no repository state changed). This breaks the "no git commands" worker rule and is disclosed here. No other git command was run.

## What counts.mjs checks

It exits non-zero on any mismatch. It reads nothing under `backend/`.

**Default mode** (committed files only):

- the dispositions cover exactly the 13 A6 rows;
- classes and states are from the CONTRACT vocabulary, with no forbidden state;
- `humanGateUnchanged` is set;
- the record fields are present;
- each citation string sits at its recorded file:line:column;
- each span's sha256 equals REPIN_MAP and R4, and its lines in the citing file are as recorded;
- each reproduced locator equals REPIN_MAP's newLocator and R4's proposedLocator, and DECISIONS uses the same lines;
- the G5 counts and the G6 digest facts;
- the Sprint 9C digests (from the frozen decision files);
- no 4-character Han window of any case span appears in this folder;
- no forbidden file names;
- UTF-8, LF, a trailing newline and no BOM.

**With `B3_SCRATCH=<scratch root holding sv2/D/net/>`** it also checks:

- the wikitext and render hashes;
- every literal and near-hit line hash, and the literal counts;
- the context-line hashes, with their windows added to the leak check;
- the G5 candidate-list hash;
- the G6 L45 digest relation;
- the G3 L40 digest relation.

## Evidence receipt

### Commands

No network requests were made. Node v22.23.2 was used.

1. **Read the inputs**, read-only, with `cat`, `sed`, `grep` and Node one-liners. A6 viewed the stored wikitexts in the console only.
2. **Built REPRODUCTION.json:** `node <scratch>/a6/build-repro.mjs D:/Project/b3_tuvi <earlier session scratch>/sv2/D/net <a6-citations>/REPRODUCTION.json`.
   - Result: `cases 12 spans 19`.
   - Generator sha256: `2c71a487e3084aecf0467e53f10ae77b1fa4063e8edf9e95965a4ddec0e3780c`.
3. **Built DECISIONS.json and ESCALATIONS.json:** `node <scratch>/a6/build-decisions.mjs <a6-citations>`.
   - Result: `records 11 dispositions 13`.
   - Generator sha256: `fee2f772a1d8238acbfb27e2582d33ed3f94c819a4d191279f395b36ae520d4c`.
4. **Ran this folder's check, default mode:** `node counts.mjs` gave exit 0 with `spanChecks 19`, `passageWindows 38` and `errors []`.
5. **Ran it in scratch mode:** `B3_SCRATCH=<earlier session scratch> node counts.mjs` gave exit 0 with `scratchChecks 78`, `passageWindows 260` and `errors []`.
6. **Ran negative controls** on mirror copies under `<scratch>/a6/neg/`:

   | Control | Change | Result |
   | --- | --- | --- |
   | n0 | unchanged | exit 0 |
   | n1 | one disposition dropped | exit 1 |
   | n2 | a span text appended to the .md | exit 1 |
   | n3 | the G2 locator changed to L380 | exit 1 |
   | n4 | `SOURCE_VERIFIED` added to a state list | exit 1 |
   | n5 | a CR added to the .md | exit 1 |

### Inputs

All values are sha256 over LF content.

| Input | sha256 |
| --- | --- |
| `vietnamese-editorial-adjudication-v1/CONTRACT.md` | `896ec94adfa7f8224405ee9a51f01d474c2c10ca63d3030aed73b84d5d0204a0` |
| `vietnamese-editorial-adjudication-v1/BACKLOG_ASSIGNMENT.json` | `7d1bee83c53b16ed1e1f4ae218a6cc6c7851cf5d942f9e680f85f6ad1e7e7dad` |
| `human-review-preparation-v1/repin-human-review/REPIN_REVIEW_CASES.json` | `0aad81e68ba4212c099788613894618ec164388c540a2d61dc5f03b5ae9d6780` |
| `human-review-preparation-v1/repin-human-review/REPIN_REVIEW_PACKET.md` | `0b74de37b2b93f32b4e9f6a0af6b945006f74ae9e1f3d0d1ddb0aa95bdda5567` |
| `human-review-preparation-v1/repin-human-review/README.md` | `9b83b83c95f80bc5a5989eaf29eb344a7e6186d3e245ae0caeef5c2bbb347e30` |
| `source-reproducibility-v3/repin-850734/REPIN_MAP.json` | `6382fd1a520398aea48127045a9903750f8ec2d2b7b11edc39a6bc58c6019035` |
| `source-reproducibility-v2/wikisource-revisions/REVISION_EVIDENCE.json` | `82475f7d7e0a2cf6c40dad3122e90a6da9adb502fafc99e76204305ffb113f26` |
| `source-reproducibility-v2/wikisource-revisions/TRANSCLUSION_850734.json` | `e77b081b02de488421642bfdef76f4f05c60f1e5b862bfccd06b5e0120c1ea15` |
| `source-reproducibility-v3/HUMAN_VERIFICATION_QUEUE.md` | `71ae50394f57c41cbe774df2402b3d55b545f95e53ac56c486684e31d17df8c7` |
| `source-reproducibility-v3/qing-excerpts/README.md` | `cc96f9f6dff93bbe1b38d711b76d8b89e805b74e6320c64908574e8e05fd3031` |
| `human-review-preparation-v1/rights-policy/RIGHTS_POLICY.md` | `25df679f77e36e82c2cdf8b61c4a2b3e4fb25878755205092d63be5c4063035f` |
| `citation-readiness-v1/semantic-adjudication/DECISION_TABLES.md` | `63a266bb1eeb7bf97be7ec7374f87b7c0dcd7c8633c847a2edbbad60bc759014` |
| `docs/archive/prompts/B3_S9_ADJUDICATION_EVIDENCE_21.md` (frozen; read only) | `2ffe580afec37bf6a6866ffcb6e49585d2e5c18cecc27699f64b1c2b9f48b1b6` |
| `B3_S9_ADJUDICATION_EVIDENCE_21.json` (frozen; read only) | `92f101f0f675b2e0fdd7fa5242c2437ec2f6b84371e3976a6102bf1f713889cf` |
| `knowledge-wave-2/FORMATION_EVIDENCE_DELTA.json` (frozen; read only) | `e0f928d1c75869e444f5150bfb893e61c19068e65a78cd930631e34025fd4790` |
| `sprint-9c-search-exhaustion.json` (frozen; read only) | `8808ad6d7da0c5f7c39e6aec62dda0189734195f8011b588082ea2c5cd0af63f` |
| `sprint-9c-url-verification.json` (frozen; read only) | `6d2c35fe527d5e358e7fa19a7fad46fa6f0d8d0d9086cdbbf3079b23d3ae2dac` |
| `sprint-9c/decisions/de-ngo-hung-do.json` (frozen; read only) | `8080d30e9e5b57ed7ac2b3650567f57674e3ab4abc0b0ba77d1eea4672d023c0` |
| `sprint-9c/decisions/thuy-trung-que-ngac.json` (frozen; read only) | `0c3ab8e52dfd9d2aaefa17e187fb6dfd7b16492a3a977506f26800ea8474428f` |
| `sprint-9c/decisions/thach-trung-an-ngoc.json` (frozen; read only) | `fffcf95e2b3423a9bedb2f256a19c54cd04eb0dbcdf55a52bf7d944dfeb710ff` |
| `scripts/research/README.md` | `e41ef94c9608f2836efb088bed09f47400f14544ef9aba4e542733e6b584b0b6` |
| `docs/engineering/CITATION_REMEDIATION_PLAN.md` | `993d67202dbab3f2d8f2b3efadf727fb7c641fea567787ef5819e381c1f1007c` |
| `backend/src/data/formulaV1.mjs` (read only, measured by reading) | `615fe1b579a113eac74b084eccb8e78088fd3acd2a818c59ebf6965b23d8af90` |

Paths without a leading `docs/` or `scripts/` are relative to `docs/knowledge/research/`.

**Scratch copies** (raw bytes, not committed; equal to the recorded pins):

| File | sha256 |
| --- | --- |
| `rev7913704.wikitext` | `9beb8038a8b82154d15d81c8ff822423d4f0c7c006f536a86552adeaa594818a` |
| `rev1963110.wikitext` | `1e255c6ae99e6f89ae124ab342554ef1347fc8e68fb8908cba7290d1a38cbb72` |
| `rev2268626.wikitext` | `ed327a68253a89a6e8b2962932a16f75546826ffcdd2e9e4ac419ad0f389b03b` |
| `rev850734.wikitext` | `6eb372ff69b77069e4604194e0f484338db1a4e3a3512d3922ffd408eea040eb` |
| `rendered_850734_zh-hant.html` | `0f7bed43db5c8f16eebd306ae88be05b9762c213a3c5a492bca77799c1d66d1c` |

### Outputs

All values are sha256 over LF content. README.md is not listed because it holds this table.

| Output | sha256 |
| --- | --- |
| `DECISIONS.json` | `9d75fca1ffa1eb6dd6b093713aabbc4ede346a44e6603710ec3b23459cfc2bee` |
| `REPRODUCTION.json` | `b395f3033c7ca8d1fcb0397e77806ac74f9b583226e141dea78802705ce73889` |
| `ESCALATIONS.json` | `6067ca1e314cb2eb98d7f5be0a54ee378ddfc0094b2698c100a2530076f730a0` |
| `CITATION_RESOLUTIONS.md` | `5e8557fc7e1dcb4c6eb6c8a6a71b82c1b184cee9ad298231d0bb0532b1a985b3` |
| `counts.mjs` | `f6fb4c5c572a7fbefc0227544ba7dc7cd37573d9b20883931bd81b90b80e95ae` |

### Model (self-reported)

Quoted from this worker's system prompt: "You are powered by the model named Opus 5.5. The exact model ID is claude-opus-5-5." Self-reported, not independently attested.
