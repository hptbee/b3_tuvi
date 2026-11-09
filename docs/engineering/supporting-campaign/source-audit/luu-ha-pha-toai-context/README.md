# Lưu Hà and Phá Toái: three scoped Mệnh source proposals

PRIVATE source/evidence successor, baseline `31f023ed`, 2026-11-09 Asia/Saigon.
Three proposals, two source cells, zero new canonical registrations, approvals
or releases. No interpretation evaluator, engine formula, existing source pin,
review, ledger, public artifact or owner decision is changed.

## Inspectable working source

The 277-page working Tử Vi Đẩu Số Tân Biên PDF is attributed to Vân Đằng Thái Thứ
Lang, cover designation 1956, SHA-256
`941b104504dd552fe967354759da1683dda30a529aa59a8e570b05727f5b4458`.
This is one Vietnamese working-edition family, not multiple independent schools
or proof of an authenticated historical original. Source authentication, images
and rights remain UNRESOLVED / NOT_PERFORMED. No Han identity is back-translated.

The two complete sections on physical PDF46 are recaptured with pypdf6.10.0,
physical trailing spaces retained, UTF-8 LF joins and no terminal LF:

| Section | Physical PDF lines | LF-span SHA-256 |
| --- | --- | --- |
| §3.54 Lưu Hà | 19–23 | `9e271d9e3637a743c1642e56543a825facd2652762b2cbe6c3d0b1ae6c58021c` |
| §3.55 Phá Toái | 24–28 | `f770d38e81cdf91d2a083f7fe11be59f08b23895daf3d1cb8525088cb81978c8` |

The immediate next §3.55 and §3.56 headings bound each section. Older captures
under `docs/engineering/release-preparation/supporting-luu-ha-1/evidence/` trim
section-final whitespace and append LF. They remain untouched; their different
hashes are not evidence of different source wording. `sources.json` records the
physical and trimmed capture conventions separately. Exact PDF replay verifies
both new byte spans and adjacent headings; Node hash checks alone do not recover
an original passage or authenticate an edition.

## Three narrow readings and full surrounding scope

The complete two-line §3.54 sentence states:

> - Cung Mệnh có Lưu tọa thủ: đàn ông chết ở giữa nơi đường xá, đàn bà chết
> khi lâm bồn.

This supplies two explicit source-scoped cases, Lưu Hà occupying functional Mệnh
with male or female native sex. Both candidates cite the entire sentence and
both complete sections. They retain the traditional adverse road-death and
death-in-childbirth clauses, attributed to Tân Biên, without making a certain
medical, mortality or fertility prediction. No source exclusion is stated for
these exact clauses; the separate Kiếp Sát conjunction is retained in context
and is not invented as a requirement for the sex-specific sentence. The earlier
character, violence and harm descriptions also remain in the complete source.

The complete §3.55 final sentence states:

> - Cung Mệnh có Lưu tọa thủ gặp Phá đồng cung (toán quân lưỡng phá):
> dũng mãnh, hiển đạt về võ nghiệp, có uy danh lừng lẫy.

The primitive proposal requires Phá Toái and Lưu Hà occupying the same functional
Mệnh. Phá Toái is the chosen host identity because this clause belongs to its
section; Lưu Hà is its cohost. Local “Phá” is bound by that heading, and local
“Lưu” by the immediately preceding complete Lưu Hà section. Neither shorthand
becomes a global alias or a major-star identity. Both same-palace operands are
explicit; no chiếu, giáp, tam-phương, Thân, annual Lưu, brightness or undefined
malefic-set condition is inserted.

The parenthetical **“toán quân lưỡng phá” remains UNRESOLVED**. It is retained
verbatim, with no correction to another label, activation as a named formation,
new predicate or resolution of D-2. The explicit two-star geometry and the
following martial attainment / fame clause can be proposed independently of
that unverified name. This is a proposed source reading, not approved executable
semantics or a formation registration.

The pair's favourable clause does not erase the Lưu Hà mortality clauses, the
adverse Phá Toái opening, or Lưu Hà–Kiếp Sát harm. Likewise those adverse clauses
do not create an exclusion on the pair's favourable sentence. Polarity alone
supplies no contradiction or Rule E edge. No net cát/hung score is calculated.
Genuine domain/editorial review must inspect the simultaneous independent claims
and unresolved label; this packet invents no peer relationship.

## Calculation and unknown boundaries

[OD-CALC-LH-01 §4](../../../../planning/OD_CALC_LH_01_DECISION_RECORD.md#4-effects)
already adopts the current Tân Biên table and requires future Lưu Hà consumers to
carry the actual `luuHaTable` calculation identity. Every proposal explicitly
requires `t1-tan-bien-8-31`. A missing, legacy or unknown table must close as
NOT_EVALUABLE even if the same positions occur under both tables. `schoolId` or
coincident geometry is insufficient. This source packet does not implement that
guard; the parent's separately reviewed technical prerequisite must be integrated
before future compilation/registration. No school is newly selected.

Existing `native_sex` male/female semantics and exact contract hash are reused.
Missing or inconsistent sex stays UNKNOWN/UNRESOLVED, never false. Ordinary
birth validation rejects missing gender; no reachable unknown-sex date is
invented. Uncertain natal calendar closes as NOT_EVALUABLE before interpretation.
Absent Rule E peers may not be treated as absent merely because their calculation
identity was unavailable. None of these future requirements grants source or
publication authority.

## Literal real-cast controls

Eight ENGINE_CAST controls retain actual engine placements, including stars'
branch geometry; they are not independent natal oracles:

- 1984-03-10 hour12 male and female: Lưu Hà at Mệnh/Dậu (branch10), without Phá
  Toái; isolates the explicit native-sex alternatives and a missing pair member.
- Same date hour0 male and female: Mệnh/Mão (branch4), Lưu Hà outside Mệnh.
- 1967-07-20 hour6 male and female: nominal Lưu Hà at Mệnh/Thìn (branch5), actual
  BOUNDARY_UNCERTAIN calendar; future interpretation must remain NOT_EVALUABLE.
- 2004-03-10 hour12 male: Lưu Hà + Phá Toái both at Mệnh/Dậu (branch10).
- 1984-03-10 hour20 male: Phá Toái at Mệnh/Tỵ (branch6) without Lưu Hà, a real
  cohost-negative control. No synthetic star movement is used.

The source geometry expectation is literal and pinned, while the observed chart
is generated by the actual engine. Expected source geometry and future truth
requirements are not an executed applicability result. The same engine is not
claimed as independent verification of its own placements. Sex/profile-missing
requirements are separately classified non-natal controls.

## Reproduction and handoff

With Node22 dependencies and pypdf6.10.0, from repository root:

```sh
node docs/engineering/supporting-campaign/source-audit/luu-ha-pha-toai-context/validate.mjs
node --test docs/engineering/supporting-campaign/source-audit/luu-ha-pha-toai-context/validate.test.mjs
node docs/engineering/supporting-campaign/source-audit/luu-ha-pha-toai-context/build-controls.mjs --check
python3 docs/engineering/supporting-campaign/source-audit/luu-ha-pha-toai-context/capture-source.py --pdf /path/to/exact-working.pdf
```

Executed: exact local PDF replay of both full sections/boundaries PASS; four
source/semantic/privacy-state mutation tests PASS; eight geometry replays PASS.
No authenticated original, independent natal proof, runtime applicability,
canonical registration, editorial approval or public release is claimed.
Independent source/engineering review is pending parent execution.

Future integration must preserve both full sections, complete sex contrast,
primitive pair identity, adverse and favourable clauses, exclusions (none stated
for each exact sentence), literal source mappings, exact content digests and the
actual table requirement. Use existing typed compiler/additive registration only
after the table and conservative peer guards are proven. Prepare fresh exact-
digest review bundles; never borrow the general Lưu Hà or Phá Toái review. The
uncertain formation name stays blocked; source authentication/rights remain
unresolved under the existing release workflow. No public count changes here.
