// Shared public prose leak-guard matching backend v3Content.js (PRIVATE_PUBLIC_TEXT & PUBLIC_MARKUP_CONTROL).
// Reject private identifiers, internal tokens, filesystem syntax, markup, and non-whitespace control/format chars,
// while retaining ordinary cát/hung wording and the 3 adopted decision disclosures in released V3 records.
export const PRIVATE_PUBLIC_TEXT = /(?:(?:P[1-7]:|P2M3:|P2S:|M3:|P3-[IF]-|P5-[CG]-|FD-P3-[A-Z0-9-]+|FD-V[0-9]+|W3-PURE-|RF-P1-|P3C-[A-Z0-9-]+|combo_[0-9]+|definitionDigestV1|passageDigest|REL-R-|CSI-(?:v[0-9]*|D-)[A-Za-z0-9_-]*|CLM-[A-Za-z0-9_.-]+|DE-P[0-9]+-[0-9]+|B3-[A-Z]+-v[0-9]+-[0-9]+|MDC-(?!(?:P2SETS|D3|P2BR)\/1(?![A-Za-z0-9_/#-]|[.:][0-9A-Za-z]))[A-Z0-9-]+\/[0-9]+|v3u-)|\bai-reviews\b|\bfile:|\b(?:backend|frontend|scripts|docs|src|test|tests|deploy|node_modules)[\\/]|(?:^|[\s("'“‘[{=:;])(?:\.(?:b3|git|github|agents|cursor)[\\/]|\.{1,2}[\\/]|~[\\/]|[A-Za-z]:[\\/]|[\\/]{1,2})[^\s"'“”‘’<>]+)/iu;
export const PUBLIC_MARKUP_CONTROL = /[<>`]|\*\*|\]\(|[\p{Cf}\u2028\u2029\p{Cc}]/u;

export const isSafePublicText = (value, max = 4000) => typeof value === 'string'
  && value.trim().length > 0 && value.length <= max
  && !PRIVATE_PUBLIC_TEXT.test(value)
  && !PUBLIC_MARKUP_CONTROL.test(value.replace(/[\t\n\r]/g, ''));
