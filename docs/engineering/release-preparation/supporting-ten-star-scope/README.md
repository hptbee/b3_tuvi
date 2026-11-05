# Ten-star continuation: complete source scopes and a Thiên Tài draft

Started from main `674313a2c6fb73733ffe709b09a4a7d65ba60940`. This source-only PR
is serialized after freeze correction [#382](https://github.com/hptbee/b3_tuvi/pull/382).
It changes no shared builder, runtime, source registry, AI/reviewer ledger, release
artifact, test runner, frozen packet, Agent 2 star data or Claude interpretation.
The separate [Trù/Thọ canonical integration #385](https://github.com/hptbee/b3_tuvi/pull/385)
is stacked after Agent 2's #384; this PR does not duplicate that registration.

## All ten stars, with the remaining eight actually investigated

Previously source-comparative placements are reused, not counted as newly
delivered. **Thiên Quý is the exception:** the F01 audit explicitly retains
`SOURCE_AMBIGUOUS_NOT_VERIFIED`, rather than universal 97/97 verification.

| Star | Source findings and next state |
| --- | --- |
| Thiên Trù | Exact #379 candidate/source/digest reused in #385; canonical WITHHELD on that branch, no eligible editorial approval |
| Thiên Thọ | Same; its exact prepared wording is retained, with a narrowly tested nonprediction-disclaimer detector correction in #385 |
| Thiên Quan | p45 §3.46, individual Hỏa header and scoped full spelling located; shared general attribution remains SOURCE_LIMITED |
| Thiên Phúc | Same section, individual Thổ header; shared general attribution remains SOURCE_LIMITED |
| Tam Thai | p43 §3.34, Thủy header; shared entry and visibly unfinished phrase in the retained PDF keep meaning SOURCE_LIMITED |
| Bát Tọa | Same section, Mộc header; do not borrow Tam Thai's element or positional/office-title 三臺 meanings |
| Giải Thần | p45 §3.47, individual Mộc header; T1 year/Phượng Các identity has a pinned placement span. Shared favourable core and individual adverse Điền/Tài clause are distinguished; individual general meaning remains SOURCE_LIMITED |
| Thiên Tài | Complete standalone p46 §3.56, Thổ, five conditional clauses; original Vietnamese private draft AUTHORED and technically checked, not registered |
| Ân Quang | Complete §3.35 spans p43–44, Mộc header; retain the continuation's Đào/Hồng and Sát clauses. Shared general attribution remains SOURCE_LIMITED |
| Thiên Quý | Same complete section, Thổ header; shared attribution and unresolved reverse/retreat placement remain BLOCKED |

Header attributes are **SOURCE_HEADER_ATTRIBUTE_ONLY**, not a new classification,
runtime profile or proof that the shared general core applies individually. In
particular, §3.47's opening Hỏa belongs to Thiên Giải, not Giải Thần. No existing
formula, brightness/Tứ Hóa convention or owner decision is changed.

## Original evidence and naming scope

[source-audit.json](source-audit.json) pins five complete source scopes, their
headers and five individual Thiên Tài clauses. All derive from the existing
registered `thai-thu-lang-tan-bien` / `tan-bien-retypeset-277-cover-1956` PDF,
SHA-256 `941b104504dd552fe967354759da1683dda30a529aa59a8e570b05727f5b4458`.
Source and edition authentication, rights and independent corroboration remain
UNRESOLVED. One modern Vietnamese family is not independent classical consensus.

The full p43–44 Ân Quang/Thiên Quý scope includes the page furniture in its
declared hash; truncating at p43 loses source clauses. Thiên Tài's complete five
clauses are all on p46; extending to the next heading on p47 adds only page
furniture. Tam Thai/Bát Tọa's unfinished phrase was also checked in the rendered
retained PDF by an independent AI reviewer. No missing words are reconstructed,
and no original printing or human expert approval is claimed.

[modern-names.json](modern-names.json) records exact matching Vietnamese/Han keys
from pinned iztro commit `2f00e2ab0c80b1632e55bc362f2ae26e121245cb`, with raw
file hashes and line numbers. These modern correspondences (天官, 天福, 三台, 八座,
解神, 天才, 恩光, 天貴) are **not** original-T1 Han attestations, meaning authority,
school selection or placement proof. Original-T1 Han fields remain null and
global aliases remain unadopted. Monthly 解神 is not substituted for T1's
year-placed Giải Thần; modern Thiên Quý naming does not settle its placement.

Quan/Phúc's literal source spellings preserve `Qúy` and their section hash as
scoped source spellings, never the generic “Quý Nhân” as a global alias.

Reproduce without printing or committing the full copyrighted passages:

```sh
python3 scripts/research/verify-ten-star-source.py /path/to/TanBien.pdf /path/to/zh-star.ts /path/to/vi-star.ts
node scripts/release/prepare-thien-tai-source.mjs --print
node scripts/release/prepare-thien-tai-source.mjs --check
node --test scripts/release/prepare-thien-tai-source.test.mjs
```

The Python verifier requires pypdf 6.10.0 and the exact PDF/dictionary pins. Its
PDF-only invocation explicitly reports raw dictionary verification NOT_RUN.

## Thiên Tài: all five readings, no executable rules

[thien-tai.authored.json](thien-tai.authored.json) preserves:

1. Dark/bad stars: mitigation of their adverse influence.
2. Bright/good stars: reduction of their favourable influence.
3. Bright Nhật **or** Nguyệt in the same palace: its light is obscured.
4. Dark Nhật **or** Nguyệt in the same palace: its light becomes clearer.
5. Tài **and** Nhật **and** Nguyệt together at Sửu/Mùi: both luminaries enhanced.

The last exception remains explicit; no automatic priority/exclusion is invented.
Source qualitative terms stay prose. They do not select a brightness table,
threshold, strength ranking, formation or overall cát/hung verdict. Favourable
and adverse directions are both retained. No palace matrix or temporal prose is
authored.

[handoff.generated.json](handoff.generated.json) binds the **private proposal**
digest/source revision. It is not a canonical review bundle. PDF-hash locators
are inspectable original-source references, but are explicitly **not materialized
canonical UTF-8 review spans**; metadata must never be passed off as a source
transcription. Canonical source capture and serialized integration must precede
real current-digest review bundles. A genuine separate eligible registered review
is still required; no callable registered reviewer was available here.

Only Thiên Tài is newly AUTHORED in this PR. The other seven remain SOURCE_LIMITED,
with no individual meaning forced from shared text. There are **zero new canonical
records, editorial approvals or RELEASED records here**. Canonical supporting
release count remains 0/13 on this PR's base. Do not add the private draft to that
denominator or treat engineering/source review as editorial approval.

## Verification and independent reviews

Five focused tests pass: complete five-clause/metadata scope, adverse/exception
retention, no executable predicate or forged authority, explicit Thiên Quý
ambiguity, exact theme/condition clause hashes, digest binding and the existing
public text prediction/raw-ID guard. Source/authoring promotions, missing full
cross-page source, wrong element/name authority and false review states fail.

Independent PDF+raw dictionaries verification passed all five complete scopes,
five clause hashes, Giải Thần placement span and eight bilingual correspondences.
Engineering and domain rereviews passed with no remaining HIGH/MEDIUM. Confirmed
findings fixed: partial-degree softening of the bright-luminary adverse clause,
unvalidated source/authoring promotions, missing cross-page scope and theme clause
hash checks. The corrected private wording uses “che khuất”, and the handoff was
regenerated. No source text or historical reviewed digest was rewritten.

The inherited main source-freeze failure (13 C2 files without pins) is addressed
by dependency #382 without touching Agent 2 evidence. The inherited unclassified
Mệnh05a fixture-catalog failure remains disclosed. No full suite, hosted, browser,
Docker or deployment PASS is claimed for this source-only change.
