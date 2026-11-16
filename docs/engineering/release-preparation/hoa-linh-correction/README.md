# Hỏa Tinh / Linh Tinh citation check (author side)

**Author:** Claude Code (claude-opus-5-5), an AI agent. This folder holds no QA finding, review, approval, owner decision or authorization.
**Status:** `AUTHOR_CHECK_NOT_RECORDED`. The release artifact, AI ledgers, `RECORDED_V3_QA_FINDINGS`, the revisions directory, exemptions and trust pins are untouched.

## Question checked

Some released Tử Tức and Nô Bộc readings carry the served sentence "Các câu bất lợi / Các câu riêng của … Hỏa Tinh và Linh Tinh trong cùng phần … đều nằm trong trường hợp sáu sát tinh nêu trên". The check asks, for each such record, whether its bound sources cite the Hỏa Tinh and Linh Tinh lines of that J2 section:

| Section | Head | 火星 | 鈴星 |
|---|---|---|---|
| 子女宮 (Tử Tức) | J2:600 | J2:629 | J2:630 |
| 奴仆宮 (Nô Bộc) | J2:712 | J2:734 | J2:735 |

The line numbers are asserted against the committed bytes of `docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt`.

For each record, the script reports:
- whether `definition.lineage.sourceRefs` holds a single-line ref at that line, with matching `original` and `sha256`;
- whether the sentence map of the served field that carries the claim cites that ref;
- whether the definition's exclusion predicates name `hoa_tinh` and `linh_tinh`.

It covers the ten records named in the task, plus every other Tử Tức or Nô Bộc record whose served text makes the same claim.

## Files

- `verify-hoa-linh-citations.mjs`: the check. Run `node docs/engineering/release-preparation/hoa-linh-correction/verify-hoa-linh-citations.mjs --write | --check`. It writes only `AUTHOR_VERIFICATION.json` in this folder.
- `AUTHOR_VERIFICATION.json`: the per-record output, with the input file sha256s. This is an author-side mechanical check, not a QA input. Do not give it to a QA reviewer.

No QA bundle and no revision draft is in this folder. See the PR description for the reason and for the follow-up proposed to the coordinator.
