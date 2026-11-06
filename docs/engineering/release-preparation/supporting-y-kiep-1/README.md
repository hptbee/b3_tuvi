# Thiên Y / Kiếp Sát — private bounded proposals

Baseline `c6b30c6a`. [Two private authored records](candidates.authored.json), [generated handoff](handoff.generated.json), [capture provenance](acquisition.json) and [separate future context](future-context.authored.json) add no canonical identity, approval, execution or public permission. Both records remain **NOT_REGISTERED**, **WITHHELD**, editorial review **NOT_PERFORMED**.

## Actual observation and capture boundary

The parent agent freshly opened the [remote Tân Biên PDF](https://tuvithuchanh.com/wp-content/uploads/2022/11/Tu-vi-dau-so.pdf) through its parsed web PDF view `turn900251view0`, reporting 277 pages and 9,861 parser lines. The author retained the exact transmitted text, without typo repair, in these LF captures:

| Capture | PDF page, zero / one based | Section | Remote parser lines |
| --- | --- | --- | --- |
| [Thiên Y](evidence/thien-y.txt) | 44 / 45 | 3.49 | 1384–1385 |
| [Kiếp Sát](evidence/kiep-sat.txt) | 45 / 46 | 3.53 | 1404–1407 |

The acquisition record maps each retained line to the remote parser coordinate and pins each capture's complete LF hash. Source records additionally pin exact inclusive spans. The preparer binds the acquisition record and future-context document to immutable canonical hashes. These hashes establish integrity of the retained excerpts, **not a newly verified whole PDF**. No PDF-byte rehash, rendered-image inspection or original-edition authentication occurred in this author task. Source/profile authentication and rights remain UNRESOLVED. Edition scope remains the retained modern working edition `tan-bien-retypeset-277-cover-1956`.

The public-content-shaped source paraphrases are deliberately concise: **41 whitespace words for Thiên Y, 58 for Kiếp Sát**, across overview/favourable/unfavourable/conditions. Generic editorial limitations are separate. The Kiếp Sát adverse vocabulary stays explicit. The source's Địa Kiếp comparison retains its Mệnh/Tật Ách condition; it is recorded as PRIVATE prose, with `execution: NONE`, `interpretation: null`, `alias: false`. It neither merges the two stars nor grants executable applicability. No Chinese characters are supplied by these Tân Biên captures: both records have `nameHan: null` and `aliases: []`.

## Natal identity and placement evidence

The actual catalog independently resolves Thiên Y to `thien_y` and Kiếp Sát to `kiep_sat`. Placement reuses the [final F01 audit](../../../knowledge/research/v3-f01-final-placement-and-boundary-audit/README.md), keeping interpretation separate from formula verification:

- [Retained monthly placement passage](../../../knowledge/research/v3-f01-final-placement-and-boundary-audit/evidence/n-t1-p12.txt) L17–22 places Thiên Y with Thiên Riêu, whose month1 anchor is Sửu and direction forward. The source does not adjudicate leap-month conventions; `UNRESOLVED_SOURCE_SILENT` is preserved.
- [Retained Kiếp Sát placement table](../../../knowledge/research/v3-f01-final-placement-and-boundary-audit/evidence/n-t1-kiep-pha.txt) L1–13 provides four birth-year-branch triads. Its adjoining Phá Toái section is retained as capture context but supplies no Kiếp Sát interpretation or identity.

No global school adoption, formula change, annual/view-year substitution, invented brightness, co-star predicate or generalization to an unknown palace occurs. The only Mệnh/Tật Ách prose condition is the explicitly retained source comparison, kept unbound in the future-context document.

## Verification and remaining gates

```sh
node scripts/release/prepare-supporting-y-kiep.test.mjs
node scripts/release/prepare-supporting-y-kiep.mjs --check
node --test-name-pattern='allmonth cells forHình/Riêu/Y|source-silent leap month' docs/knowledge/research/v3-f01-final-placement-and-boundary-audit/validate.test.mjs
npm run docs:links:test
npm run docs:links
```

Focused checks cover literal captures, parser line maps, observation limits, actual catalog identity, absent Han/aliases, severe adverse polarity, unknown leap-month scope, private conditional comparison and exact hashes. The independent literal four-triad fixture uses the retained F01 reference derivation, without engine calls. Existing independent F01 twelve-month and source-silent leap-month fixtures are reused rather than duplicated. Synthetic mutations reject invented Han/aliases, false image authentication, context-to-alias promotion, altered source profile, fabricated conditions, polarity removal and public promotion. The existing personal-prediction guard remains active.

The guard reads “sạch sẽ” beside a health topic in one sentence as future certainty. The Thiên Y paraphrase therefore separates its attributed cleanliness/carefulness sentence from the attributed relief sentence, preserving both source claims without changing shared guard code.

Local results: **5/5 focused tests PASS**; **2/2 reused F01 month/leap fixtures PASS**; generated handoff check PASS; final F01 source and hand-control checks PASS; documentation link tests and full scan PASS. These are engineering/source-comparative results, not independent editorial approval. Full runtime CI and browser tests are outside this private preparation change. A complete frozen F01 validator PASS is not claimed.

Next: independent source/domain review of these exact bounded records, then any separate canonical registration and eligible current-digest editorial verification. Authentication, rights, source comparison and execution/release decisions remain distinct gates. No earlier-wave file or shared registry, ledger, runtime, frontend or release artifact changes.

## Additive canonical follow-up

The source-only preparation above describes the private proposal stage. The follow-up is stacked after [#403](https://github.com/hptbee/b3_tuvi/pull/403), base `023263dc788abbaa87e3c8086c1dbdf59fbbc504`, and registers only these two individually attributable entries through the existing bounded composer. All 34 prior records, digests, ledger decisions and publication states are preserved. This cumulative branch has 36 canonical supporting records, **zero released**; it is not merged-main coverage.

[Current-content intake](intake.json) records canonical identity, source revision, editorial version, content digest and exact bundle hash. Both canonical evaluations pass integrity/regression and remain **AI_NO_DECISION / WITHHELD**. No registered reviewer was executed and no approval was recorded. Source authentication and rights remain UNRESOLVED; excerpt hashes do not authenticate the PDF, source images or working edition.

Independent source/domain review found no HIGH/MEDIUM. It checked the complete individual entries, severe adverse meaning, conditional comparison, unspecified Han identity and source-bound placement limits. Independent engineering/security review verified the previous 34 full records and ledger/artifact entries, current bundle hashes, copied-source reconstruction, symlink rejection and withholding; its LOW stage-copy note is addressed by this section. Neither review supplies editorial release permission.

```sh
node scripts/release/prepare-ai-review.mjs --library supporting --star thien_y
node scripts/release/prepare-ai-review.mjs --library supporting --star kiep_sat
```

Generated bundles stay in ignored `.b3/ai-review/supporting/`. Source-specific conditions remain prose, not executable applicability. Existing month-axis tests and the F01 fixtures cover the placement evidence; source silence on leap-month conventions remains explicit. The new engine comparison uses literal independent natal triad values and both sex inputs. Actual HTTP → strict client → React tests expect withheld metadata only, including query-toggle and private-path controls. Exact commands, tested commit and outcomes are in the PR; no Docker, hosted CI, deployment or browser E2E claim.
