// Pure functions for the supporting-star source wave 3 research packet.
// Research locators only: nothing here is applicability, review, approval or release.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

export const HERE = path.dirname(fileURLToPath(import.meta.url));
export const ROOT = path.resolve(HERE, '../../../..');

export const INPUTS = {
  baseline: {
    path: 'docs/engineering/supporting-campaign/contextual-wave-2/cells.generated.json',
    sha256: '2600806023af6e9d230a09837edd177f4864e2cdca7795f9c2f2d57f9b07b0d6',
  },
  J2: {
    path: 'docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt',
    sha256: 'b824c61e1bdec55ecdc7123ff1e79bce9648f07d67d054c43a59ce731572d4a7',
  },
  J3: {
    path: 'docs/knowledge/research/juan3-palace/tai-ziwei-fubi-candidate/derived-juan3.txt',
    sha256: 'bc1a8d8f3d124c06c3845b6a687149bd9900f06b97d86db202b6016dfeffe35b',
  },
};

export const WITNESSES = {
  J2: {
    sourceId: 'ziwei-quanshu-iztro-transcription',
    editionId: 'iztro-juan2-2f00e2ab0c80',
    title: 'Tử Vi Đẩu Số Toàn Thư, quyển 2 (modern iztro transcription)',
    gitRepository: 'https://github.com/SylarLong/iztro',
    gitCommit: '2f00e2ab0c80b1632e55bc362f2ae26e121245cb',
    gitPath: 'docs/zh_TW/learn/ancientBook-2.html',
    rawHtmlSha256: '438d8a20c62e9e27168f5b7e2f969d6ea196ce2b83732b8679ab14644118443a',
    rawHtmlRepoPath: 'docs/knowledge/research/juan2-palace/foundational-family-packet/raw-juan2.html',
    identicalRepoCopies: [
      'docs/knowledge/research/juan2-palace/foundational-single-star-packet/derived-juan2.txt',
      'docs/knowledge/research/juan2-palace/phuc-co-cu-packet/derived-juan2.txt',
      'docs/knowledge/research/juan2-palace/quan-co-cu-mao-packet/derived-juan2.txt',
      'docs/knowledge/research/juan2-palace/tai-tuvi-pha-packet/derived-juan2.txt',
    ],
    school: 'Toàn Thư tradition, quyển 2 palace sections (traditional attribution only; schoolId null)',
    licenceStatus: 'MIRROR_MIT_NOTICE_OBSERVED_PAGE_FOOTER_ALL_RIGHTS_RESERVED_EDITION_RIGHTS_UNRESOLVED',
    licenceRepoPath: 'docs/knowledge/research/juan2-palace/foundational-family-packet/mirror-LICENSE.txt',
    authenticated: false,
  },
  J3: {
    sourceId: 'ziwei-quanshu-iztro-transcription',
    editionId: 'iztro-juan3-2f00e2ab0c80',
    title: 'Tử Vi Đẩu Số Toàn Thư, quyển 3 (modern iztro transcription)',
    gitRepository: 'https://github.com/SylarLong/iztro',
    gitCommit: '2f00e2ab0c80b1632e55bc362f2ae26e121245cb',
    gitPath: 'docs/zh_TW/learn/ancientBook-3.html',
    rawHtmlSha256: '3b85b99796ee0dbf0f6285bd5c60f7b590e8d124fa52fe229413309dd495245c',
    rawHtmlRepoPath: 'docs/knowledge/research/juan3-palace/tai-ziwei-fubi-candidate/raw-juan3.html',
    identicalRepoCopies: [],
    school: 'Toàn Thư tradition, quyển 3 formation verses with commentary (traditional attribution only; schoolId null)',
    licenceStatus: 'MIRROR_MIT_NOTICE_OBSERVED_PAGE_FOOTER_ALL_RIGHTS_RESERVED_EDITION_RIGHTS_UNRESOLVED',
    licenceRepoPath: 'docs/knowledge/research/juan3-palace/tai-ziwei-fubi-candidate/mirror-LICENSE.txt',
    authenticated: false,
  },
};

export const PALACES = ['menh', 'huynh_de', 'phu_the', 'tu_tuc', 'tai_bach', 'tat_ach', 'thien_di', 'no_boc', 'quan_loc', 'dien_trach', 'phuc_duc', 'phu_mau'];
// Juan 2 section heading text -> function palace.
export const J2_SECTION_HEADINGS = {
  '命宮': 'menh', '兄弟宮': 'huynh_de', '夫妻宮': 'phu_the', '子女宮': 'tu_tuc', '財帛宮': 'tai_bach', '疾厄宮': 'tat_ach',
  '遷移宮': 'thien_di', '奴仆宮': 'no_boc', '官祿宮': 'quan_loc', '田宅宮': 'dien_trach', '福德宮': 'phuc_duc', '父母宮': 'phu_mau',
};
export const DISPOSITIONS = ['READY', 'LIMITED_TEXTUAL', 'LIMITED_TEMPORAL', 'LIMITED_COMPOUND', 'LIMITED_RELATION', 'CORROBORATING_FORMATION'];
export const UPGRADE_WITNESSES = ['J2', 'J3'];

// Lexical tags: literal tokens found in the line. They describe what the clause names; they are not encoded conditions.
const CONDITION_LEXICON = [
  ['SOLITARY', /獨守|單居|單守|獨坐/],
  ['BRIGHTNESS_TERM', /入廟|廟旺|旺地|旺宮|旺相|得地|利益|和平|陷地|陷宮|落陷|在陷|閑宮|廟地/],
  ['WITH_AUSPICIOUS_GROUP', /加吉|會吉|吉星|諸吉|眾吉|吉曜|吉拱|吉湊/],
  ['WITH_SHA_GROUP', /羊陀|擎陀|火鈴|四殺|諸殺|殺湊|兇殺|惡殺|殺星|三殺|耗殺|加殺|見殺|逢殺/],
  ['WITH_KHONG_KIEP', /空劫|劫空/],
  ['WITH_HAO_KY', /耗忌|化忌|忌星|火忌/],
  ['COSTAR_MAJOR', /紫微|紫府|天府|天相|天機|太陰|太陽|日月|巨門|武曲|貪狼|廉貞|破軍|七殺|天同|天梁|府相|陽梁|破殺/],
  ['COSTAR_SUPPORTING', /昌曲|左右|輔弼|魁鉞|祿存|文昌|文曲|左輔|右弼|天馬|擎羊|陀羅|火星|鈴星/],
  ['BRANCH_TERM', /[子丑寅卯辰巳午未申酉戌亥]{2}|四墓|四生|子午/],
  ['SEX_TERM', /男|女/],
  ['THAN_SCOPE', /身命|命身|身宮/],
  ['OPPOSITE_OR_MEETING', /對宮|三方|沖|照|夾|拱|會合|相會/],
  ['TEMPORAL_TERM', /其年|其月|過度|限|太歲|流年/],
  ['BIRTH_YEAR_TERM', /生人/],
];
const TOPIC_LEXICON = [
  ['KIN', /兄弟|妻|夫|子|父母|二姓|祖|過房|入贅|重拜/],
  ['KIN_HARM', /刑|克|孤|離|相背|不和/],
  ['HEALTH', /災|疾|傷|殘|瘋|癥|欠力|目/],
  ['LONGEVITY', /夭|壽|泉鄉|亡|延生|延壽/],
  ['MORALITY_SEXUAL', /淫|娼|妓|偏房|奸|盜/],
  ['FERTILITY_OFFSPRING', /絕嗣|嗣|子少|貴子|螟蛉|庶出/],
  ['WEALTH', /財|富|田|貧|錢/],
  ['STATUS_CAREER', /貴|官|職|文武|功名|黜|貶/],
  ['RELIGIOUS_LIFE', /空門|僧道|出家|尼/],
];
// Literal oddities seen in the transcription. They are recorded, never corrected.
export const KNOWN_ODD_TOKENS = {
  '羊玲': 'Subject token not a catalog name; could be 羊陀, 羊鈴 or 陀鈴.',
  '羊鈴主': 'Subject token 羊鈴 pairs Kình Dương with Linh Tinh; no other witness here confirms the pair.',
  '美陀': 'Modifier 美陀 is probably 羊陀; not corrected.',
  '玫暗疾': 'Token 玫 probably stands for 致; not corrected.',
  '擎羅陀': 'Token kept as written.',
  '羅陀': 'Token kept as written (not normalised to 陀羅).',
};

export const sha256 = (s) => crypto.createHash('sha256').update(s).digest('hex');
export const readText = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');
export const readJson = (rel) => JSON.parse(readText(rel));
export const readLocal = (name) => JSON.parse(fs.readFileSync(path.join(HERE, name), 'utf8'));

export function canonical(value) {
  if (Array.isArray(value)) return `[${value.map(canonical).join(',')}]`;
  if (value && typeof value === 'object') return `{${Object.keys(value).sort().map((k) => `${JSON.stringify(k)}:${canonical(value[k])}`).join(',')}}`;
  return JSON.stringify(value);
}

export function j2Sections(lines) {
  // Returns [{palaceId, start, end}] using the "<name>宮 ​" heading lines (1-based).
  const heads = [];
  lines.forEach((l, i) => {
    const m = /^(\S+宮) ​\s*$/u.exec(l);
    const key = m ? m[1] : null;
    if (key && J2_SECTION_HEADINGS[key]) heads.push({ palaceId: J2_SECTION_HEADINGS[key], start: i + 1 });
  });
  return heads.map((h, k) => ({ ...h, end: k + 1 < heads.length ? heads[k + 1].start - 1 : lines.length }));
}

export function tag(lexicon, text) {
  const out = [];
  for (const [id, re] of lexicon) {
    const g = new RegExp(re.source, 'gu');
    const hits = [...new Set([...text.matchAll(g)].map((m) => m[0]))];
    if (hits.length) out.push({ id, tokens: hits });
  }
  return out;
}

// Fable adjudication (2026-11-16) of the wave-3 escalations, applied by the coordinator's instruction:
// (1) 魁鉞 / 天魁天鉞 joint lines are barred by OD-SUP-KV-01 point 2 answer (c) "Không mã hóa"
//     (docs/planning/adoption/OD-SUP-KV-01.decision.md:22);
//     other joint subjects (昌曲, 左輔右弼, 羊陀, 火星鈴星) are not covered by OD-SUP-PAIR-01 and stay
//     domain-blocked pending an owner question; single-star entries stay encodable per star.
// (3) every 廟/旺/陷 leaf on a supporting star is UNRESOLVED (P2-BR grades only the 14 major stars).
// (4) J3 財宅/財福 compounds: palace predicate UNRESOLVED, corroboration only.
export const KV_STARS = ['thien_khoi', 'thien_viet'];
export const BRIGHTNESS_RE = /廟|旺|陷|得地|閑宮|利益|和平/u;
export function domainGate(row) {
  if (row.attribution !== 'JOINT_NAMED_GROUP') return null;
  if (row.starIds.some((s) => KV_STARS.includes(s))) return 'BARRED_OD_SUP_KV_01';
  return 'JOINT_SUBJECT_DOMAIN_BLOCKED';
}

export function uncertaintyFor(row, text) {
  const u = ['SECONDARY_TRANSCRIPTION_NOT_AUTHENTICATED'];
  if (row.witness === 'J3') u.push('SAME_TRANSCRIPTION_FAMILY_AS_J2_NOT_INDEPENDENT');
  if (row.attribution === 'JOINT_NAMED_GROUP') u.push('JOINT_GROUP_ATTRIBUTION_PER_STAR_UNRESOLVED');
  if (row.attribution === 'UNRESOLVED_TOKEN') u.push('SUBJECT_TOKEN_IDENTITY_UNRESOLVED');
  if (/加|見|會|同/u.test(text)) u.push('ADDITION_RELATION_SCOPE_UNDEFINED');
  if (/吉星|諸吉|眾吉|吉曜|諸殺|兇殺|惡殺|殺湊|四殺|三殺/u.test(text)) u.push('UNDEFINED_STAR_GROUP');
  if (BRIGHTNESS_RE.test(text)) u.push('SUPPORTING_STAR_BRIGHTNESS_UNRESOLVED');
  if (row.disposition === 'LIMITED_COMPOUND') u.push('PALACE_PREDICATE_UNRESOLVED_CORROBORATION_ONLY');
  const g = domainGate(row);
  if (g) u.push(g);
  if (/身命|命身|身宮/u.test(text)) u.push('THAN_SCOPE_UNRESOLVED');
  if (/限|其年|其月|過度|太歲/u.test(text)) u.push('TEMPORAL_CONTENT_PRESENT');
  if (/[男女]/u.test(text)) u.push('SEX_CONDITION_PRESENT');
  if (row.disposition === 'LIMITED_COMPOUND') u.push('COMPOUND_PALACE_TOKEN_UNRESOLVED');
  if (row.disposition === 'LIMITED_RELATION') u.push('GOVERNS_IS_NOT_OCCUPIES');
  for (const tok of Object.keys(KNOWN_ODD_TOKENS)) if (text.includes(tok)) u.push(`ODD_TOKEN:${tok}`);
  return u;
}

export function loadInputs() {
  const pins = {};
  const texts = {};
  for (const [k, v] of Object.entries(INPUTS)) {
    const raw = fs.readFileSync(path.join(ROOT, v.path));
    pins[k] = { path: v.path, expected: v.sha256, actual: sha256(raw) };
    texts[k] = raw.toString('utf8');
  }
  return { pins, texts };
}

export function buildSources(rowsDoc, texts) {
  const lines = { J2: texts.J2.split('\n'), J3: texts.J3.split('\n') };
  const sections = j2Sections(lines.J2);
  return rowsDoc.rows.map((r) => {
    const text = lines[r.witness][r.line - 1] ?? '';
    const trimmed = text.trim();
    const attribution = r.disposition === 'LIMITED_TEXTUAL' ? 'UNRESOLVED_TOKEN' : r.attribution;
    const row = { ...r, attribution };
    const section = r.witness === 'J2' ? sections.find((s) => r.line >= s.start && r.line <= s.end) : null;
    return {
      rowId: r.rowId,
      witness: r.witness,
      sourceId: WITNESSES[r.witness].sourceId,
      editionId: WITNESSES[r.witness].editionId,
      repoPath: INPUTS[r.witness].path,
      line: r.line,
      sectionPalaceId: section ? section.palaceId : null,
      lineSha256: sha256(Buffer.from(trimmed, 'utf8')),
      lineChars: [...trimmed].length,
      shortSpan: [...trimmed].slice(0, 8).join(''),
      expectedPrefix: r.expectedPrefix,
      prefixMatches: trimmed.startsWith(r.expectedPrefix),
      ...(r.explicitPalaceToken ? { explicitPalaceToken: r.explicitPalaceToken, explicitPalaceTokenFound: trimmed.includes(r.explicitPalaceToken) } : {}),
      starIds: r.starIds,
      palaceIds: r.palaceIds,
      kind: r.kind,
      disposition: r.disposition,
      attribution,
      domainGate: domainGate(row),
      brightnessConditionUnresolved: BRIGHTNESS_RE.test(trimmed),
      conditionTags: tag(CONDITION_LEXICON, trimmed),
      topicTags: tag(TOPIC_LEXICON, trimmed).map((t) => t.id),
      uncertainty: uncertaintyFor(row, trimmed),
      school: WITNESSES[r.witness].school,
      licenceStatus: WITNESSES[r.witness].licenceStatus,
      ...(r.note ? { note: r.note } : {}),
    };
  });
}

export const rowDigest = (s) => sha256(canonical({ witness: s.witness, line: s.line, lineSha256: s.lineSha256, starIds: s.starIds, palaceIds: s.palaceIds, disposition: s.disposition, domainGate: s.domainGate }));

export function externalCounts(extDoc) {
  const counts = {};
  for (const repo of extDoc.repositories) {
    for (const [cell, leads] of Object.entries(repo.leads)) {
      counts[cell] ||= {};
      counts[cell][repo.repo] = leads.length;
    }
  }
  return counts;
}

export function buildCells(baseline, sources, extDoc) {
  const ext = externalCounts(extDoc);
  const cells = baseline.cells.map((c) => {
    const key = `${c.starId}:${c.palaceId}`;
    const hits = sources.filter((s) => s.starIds.includes(c.starId) && s.palaceIds.includes(c.palaceId));
    const captured = hits.filter((s) => s.disposition === 'READY' && UPGRADE_WITNESSES.includes(s.witness));
    const ready = captured.filter((s) => !s.domainGate);
    const gated = captured.filter((s) => s.domainGate);
    const limited = hits.filter((s) => s.disposition.startsWith('LIMITED_'));
    const corroborating = hits.filter((s) => s.disposition === 'CORROBORATING_FORMATION');
    let status = c.status;
    let basis = 'BASELINE_UNCHANGED';
    if (c.status === 'RELEASED' || c.status === 'CANONICAL_WITHHELD' || c.status === 'SOURCE_READY') {
      basis = hits.length ? 'BASELINE_KEPT_ADDITIONAL_WITNESS_ROWS' : 'BASELINE_UNCHANGED';
    } else if (ready.length) {
      status = 'SOURCE_READY';
      basis = 'REPO_WITNESS_CLAUSE_CAPTURED_PROPOSAL_NOT_AUTHORED';
    } else if (gated.some((s) => s.domainGate === 'BARRED_OD_SUP_KV_01')) {
      status = 'SOURCE_CAPTURED_BARRED_OD_SUP_KV_01';
      basis = 'JOINT_KHOI_VIET_LINE_NOT_ENCODED_PER_OD_SUP_KV_01_C';
    } else if (gated.length) {
      status = 'SOURCE_CAPTURED_DOMAIN_BLOCKED';
      basis = 'JOINT_SUBJECT_ONLY_PENDING_OWNER_QUESTION_EXTENDING_KV_01_C';
    } else if (limited.length) {
      status = 'SOURCE_LIMITED';
      basis = c.status === 'SOURCE_LIMITED' ? 'BASELINE_LIMITED_PLUS_LIMITED_WITNESS_ROWS' : 'REPO_WITNESS_LOCATOR_BLOCKED';
    }
    const uncertainty = [...new Set(hits.flatMap((s) => s.uncertainty))];
    const conditions = [...new Set(ready.flatMap((s) => s.conditionTags.map((t) => t.id)))];
    return {
      starId: c.starId,
      palaceId: c.palaceId,
      baselineStatus: c.status,
      baselineReason: c.reason,
      wave3Status: status,
      wave3Basis: basis,
      readyRowIds: ready.map((s) => s.rowId),
      gatedRowIds: gated.map((s) => s.rowId),
      brightnessUnresolvedRowIds: ready.filter((s) => s.brightnessConditionUnresolved).map((s) => s.rowId),
      limitedRowIds: limited.map((s) => s.rowId),
      corroboratingRowIds: corroborating.map((s) => s.rowId),
      blockers: [...new Set([...limited.map((s) => s.disposition), ...gated.map((s) => s.domainGate)])],
      conditionTagIds: conditions,
      topicTags: [...new Set(ready.flatMap((s) => s.topicTags))],
      uncertainty,
      attribution: ready.length ? [...new Set(ready.map((s) => s.attribution))] : [],
      externalLeadCounts: ext[key] || {},
    };
  });
  return cells;
}

export function totals(cells) {
  const count = (pred) => cells.filter(pred).length;
  const by = {};
  for (const c of cells) by[c.wave3Status] = (by[c.wave3Status] || 0) + 1;
  const baseBy = {};
  for (const c of cells) baseBy[c.baselineStatus] = (baseBy[c.baselineStatus] || 0) + 1;
  return {
    cells: cells.length,
    baseline: baseBy,
    wave3: by,
    upgradedToSourceReady: count((c) => c.wave3Status === 'SOURCE_READY' && c.baselineStatus !== 'SOURCE_READY'),
    upgradedFromNoSourceToReady: count((c) => c.baselineStatus === 'NO_SOURCE' && c.wave3Status === 'SOURCE_READY'),
    upgradedFromLimitedToReady: count((c) => c.baselineStatus === 'SOURCE_LIMITED' && c.wave3Status === 'SOURCE_READY'),
    upgradedFromNoSourceToLimited: count((c) => c.baselineStatus === 'NO_SOURCE' && c.wave3Status === 'SOURCE_LIMITED'),
    capturedBarredKv01: count((c) => c.wave3Status === 'SOURCE_CAPTURED_BARRED_OD_SUP_KV_01'),
    capturedDomainBlockedJoint: count((c) => c.wave3Status === 'SOURCE_CAPTURED_DOMAIN_BLOCKED'),
    readyCellsWithBrightnessUnresolvedRows: count((c) => c.wave3Status === 'SOURCE_READY' && c.brightnessUnresolvedRowIds.length > 0),
    cellsWithExternalLeadsOnly: count((c) => Object.keys(c.externalLeadCounts).length > 0 && !c.readyRowIds.length && !c.limitedRowIds.length && ['NO_SOURCE', 'SOURCE_LIMITED'].includes(c.wave3Status)),
  };
}

export function build() {
  const { pins, texts } = loadInputs();
  const rowsDoc = readLocal('rows.authored.json');
  const extDoc = readLocal('external-leads.authored.json');
  const baseline = JSON.parse(texts.baseline);
  const sources = buildSources(rowsDoc, texts);
  const cells = buildCells(baseline, sources, extDoc);
  const sourcesDoc = {
    schema: 'b3.phutinh-sources-wave3.sources/1',
    authority: 'RESEARCH_LOCATORS_ONLY_NOT_APPLICABILITY_OR_RELEASE',
    inputPins: Object.fromEntries(Object.entries(pins).map(([k, v]) => [k, { path: v.path, sha256: v.actual }])),
    witnesses: WITNESSES,
    knownOddTokens: KNOWN_ODD_TOKENS,
    rows: sources.map((s) => ({ ...s, rowDigest: rowDigest(s) })),
  };
  const cellsDoc = {
    schema: 'b3.phutinh-sources-wave3.cells/1',
    authority: 'DISCOVERY_STATUS_ONLY_NOT_APPLICABILITY_OR_RELEASE',
    statusDefinitions: {
      SOURCE_READY: 'In this packet: a clause whose subject is this star alone (single-star entry; joint subjects are gated) in this function palace is captured verbatim in a repository witness (J2 or J3). No private proposal is authored here. Ready for proposal authoring, not for applicability. Any brightness (廟/旺/陷) leaf on a supporting star evaluates UNRESOLVED (see brightnessUnresolvedRowIds).',
      SOURCE_LIMITED: 'A locator exists but the clause is blocked: subject-token identity, temporal domain, compound palace token or a relation (governs ≠ occupies), or the baseline T1 limit.',
      SOURCE_CAPTURED_BARRED_OD_SUP_KV_01: 'The only captured clauses have the Khôi–Việt pair (魁鉞 / 天魁天鉞) as subject. OD-SUP-KV-01 point 2 answer (c) bars encoding them. Not SOURCE_READY.',
      SOURCE_CAPTURED_DOMAIN_BLOCKED: 'The only captured clauses have a joint subject (昌曲, 左輔右弼, 羊陀, 火星鈴星) that OD-SUP-PAIR-01 does not cover. Blocked pending an owner question extending OD-SUP-KV-01(c). Not SOURCE_READY.',
      NO_SOURCE: 'No repository witness row and no baseline locator. External leads never change this status.',
    },
    inputPins: sourcesDoc.inputPins,
    totals: totals(cells),
    cells,
  };
  return { pins, sourcesDoc, cellsDoc };
}

const PALACE_VI = { menh: 'Mệnh', huynh_de: 'Huynh Đệ', phu_the: 'Phu Thê', tu_tuc: 'Tử Tức', tai_bach: 'Tài Bạch', tat_ach: 'Tật Ách', thien_di: 'Thiên Di', no_boc: 'Nô Bộc', quan_loc: 'Quan Lộc', dien_trach: 'Điền Trạch', phuc_duc: 'Phúc Đức', phu_mau: 'Phụ Mẫu' };

export function renderMarkdown(sourcesDoc, cellsDoc) {
  const byId = Object.fromEntries(sourcesDoc.rows.map((r) => [r.rowId, r]));
  const t = cellsDoc.totals;
  const out = [];
  out.push('# Cell source table (generated)', '');
  out.push('Generated by `build.mjs` from `rows.authored.json`, `external-leads.authored.json` and the wave-2 cell table. Do not edit by hand.', '');
  out.push(`Cells ${t.cells}. Wave 3: ${Object.entries(t.wave3).map(([k, v]) => `${k} ${v}`).join(', ')}. Upgraded to SOURCE_READY: ${t.upgradedToSourceReady} (from NO_SOURCE ${t.upgradedFromNoSourceToReady}, from SOURCE_LIMITED ${t.upgradedFromLimitedToReady}). NO_SOURCE → SOURCE_LIMITED: ${t.upgradedFromNoSourceToLimited}.`, '');
  out.push('| Star | Palace | Baseline | Wave 3 | Source rows (witness:line) | Attribution | Conditions (lexical) | Uncertainty | Span hash (first row) | Licence |');
  out.push('|---|---|---|---|---|---|---|---|---|---|');
  for (const c of cellsDoc.cells) {
    const ids = [...c.readyRowIds, ...c.gatedRowIds, ...c.limitedRowIds, ...c.corroboratingRowIds];
    if (!ids.length) continue;
    const rows = ids.map((id) => byId[id]);
    const fmt = (r) => `${r.witness}:${r.line}${r.disposition !== 'READY' ? ` (${r.disposition})` : r.domainGate ? ` (${r.domainGate})` : ''}`;
    const first = rows[0];
    out.push(`| ${c.starId} | ${PALACE_VI[c.palaceId]} | ${c.baselineStatus} | ${c.wave3Status} | ${rows.map(fmt).join(', ')} | ${[...new Set(rows.map((r) => r.attribution))].join(', ')} | ${c.conditionTagIds.join(', ') || '—'} | ${c.uncertainty.filter((u) => u !== 'SECONDARY_TRANSCRIPTION_NOT_AUTHENTICATED').join(', ') || '—'} | \`${first.lineSha256.slice(0, 16)}\` | ${first.licenceStatus === WITNESSES.J2.licenceStatus ? 'mirror MIT notice; edition rights unresolved' : first.licenceStatus} |`);
  }
  out.push('');
  return out.join('\n');
}

export const GENERATED = { sources: 'sources.generated.json', cells: 'cells.generated.json', table: 'CELL_SOURCES.generated.md' };
export const FREEZE = 'freeze.json';
const json = (o) => `${JSON.stringify(o, null, 1)}\n`;

export function renderAll() {
  const b = build();
  return { ...b, files: { [GENERATED.sources]: json(b.sourcesDoc), [GENERATED.cells]: json(b.cellsDoc), [GENERATED.table]: renderMarkdown(b.sourcesDoc, b.cellsDoc) } };
}

// Add-only freeze: existing entries may never change or disappear; new entries may be appended.
export function nextFreeze(prev, sourcesDoc, cellsDoc) {
  const rows = { ...(prev?.rows || {}) };
  for (const r of sourcesDoc.rows) if (!rows[r.rowId]) rows[r.rowId] = r.rowDigest;
  const readyCells = [...new Set([...(prev?.readyCells || []), ...cellsDoc.cells.filter((c) => c.wave3Status === 'SOURCE_READY').map((c) => `${c.starId}:${c.palaceId}`)])];
  return { schema: 'b3.phutinh-sources-wave3.freeze/1', policy: 'ADD_ONLY', inputPins: prev?.inputPins || sourcesDoc.inputPins, rows, readyCells };
}

const EXT_ALLOWED_KEYS = new Set(['line', 'book', 'h2', 'h3', 'bvid', 'part', 't', 'quoteSha256', 'path', 'lineSha256']);

export function validate({ files, sourcesDoc, cellsDoc, pins }, onDisk, freeze, extDoc, rowsDoc) {
  const errors = [];
  const err = (m) => errors.push(m);
  for (const [k, p] of Object.entries(pins)) if (p.expected !== p.actual) err(`PIN_MISMATCH ${k} ${p.path}`);
  for (const [name, content] of Object.entries(files)) if (onDisk[name] !== content) err(`GENERATED_STALE ${name}`);
  const ids = new Set();
  const catalog = new Set(cellsDoc.cells.map((c) => c.starId));
  for (const r of rowsDoc.rows) {
    if (ids.has(r.rowId)) err(`DUPLICATE_ROW ${r.rowId}`);
    ids.add(r.rowId);
    if (!DISPOSITIONS.includes(r.disposition)) err(`BAD_DISPOSITION ${r.rowId}`);
    if (!UPGRADE_WITNESSES.includes(r.witness)) err(`ROW_NOT_REPO_WITNESS ${r.rowId}`);
    for (const s of r.starIds) if (!catalog.has(s)) err(`UNKNOWN_STAR ${r.rowId} ${s}`);
    for (const p of r.palaceIds) if (!PALACES.includes(p)) err(`UNKNOWN_PALACE ${r.rowId} ${p}`);
  }
  for (const s of sourcesDoc.rows) {
    if (!s.prefixMatches) err(`PREFIX_MISMATCH ${s.rowId}`);
    if (s.explicitPalaceToken) {
      if (!s.explicitPalaceTokenFound) err(`EXPLICIT_PALACE_TOKEN_MISSING ${s.rowId}`);
    } else if (s.witness === 'J2' && (s.palaceIds.length !== 1 || s.palaceIds[0] !== s.sectionPalaceId)) err(`SECTION_MISMATCH ${s.rowId} ${s.sectionPalaceId}`);
  }
  if (cellsDoc.cells.length !== 948) err(`CELL_COUNT ${cellsDoc.cells.length}`);
  const sum = Object.values(cellsDoc.totals.wave3).reduce((a, b) => a + b, 0);
  if (sum !== cellsDoc.cells.length) err('TOTALS_DO_NOT_SUM');
  const rank = { NO_SOURCE: 0, SOURCE_LIMITED: 1, SOURCE_CAPTURED_DOMAIN_BLOCKED: 1, SOURCE_CAPTURED_BARRED_OD_SUP_KV_01: 1, SOURCE_READY: 2, CANONICAL_WITHHELD: 3, RELEASED: 4 };
  const byRow = Object.fromEntries(sourcesDoc.rows.map((r) => [r.rowId, r]));
  for (const c of cellsDoc.cells) {
    if (rank[c.wave3Status] < rank[c.baselineStatus]) err(`DOWNGRADE ${c.starId}:${c.palaceId}`);
    if (c.wave3Status === 'SOURCE_READY' && c.baselineStatus !== 'SOURCE_READY') {
      if (!c.readyRowIds.length) err(`UPGRADE_WITHOUT_ROW ${c.starId}:${c.palaceId}`);
      for (const id of c.readyRowIds) if (!UPGRADE_WITNESSES.includes(byRow[id]?.witness)) err(`UPGRADE_FROM_NON_REPO ${id}`);
    }
  }
  for (const repo of extDoc.repositories) {
    if (!/^[0-9a-f]{40}$/.test(repo.commit)) err(`EXT_COMMIT ${repo.repo}`);
    if (!repo.licenceStatus) err(`EXT_LICENCE ${repo.repo}`);
    for (const [cell, leads] of Object.entries(repo.leads)) {
      for (const l of leads) {
        for (const [k, v] of Object.entries(l)) {
          if (!EXT_ALLOWED_KEYS.has(k)) err(`EXT_FIELD ${repo.repo} ${cell} ${k}`);
          if (typeof v === 'string' && !/Sha256$/.test(k) && [...v].length > 40) err(`EXT_LONG_STRING ${repo.repo} ${cell} ${k}`);
        }
        if (!/^[0-9a-f]{64}$/.test(l.quoteSha256 || l.lineSha256 || '')) err(`EXT_HASH ${repo.repo} ${cell}`);
      }
    }
  }
  if (!freeze) err('FREEZE_MISSING');
  else {
    if (freeze.policy !== 'ADD_ONLY') err('FREEZE_POLICY');
    for (const [k, v] of Object.entries(freeze.inputPins || {})) if (pins[k] && pins[k].actual !== v.sha256) err(`FREEZE_PIN_CHANGED ${k}`);
    for (const [id, dg] of Object.entries(freeze.rows || {})) {
      const r = byRow[id];
      if (!r) err(`FROZEN_ROW_REMOVED ${id}`);
      else if (r.rowDigest !== dg) err(`FROZEN_ROW_CHANGED ${id}`);
    }
    const now = new Map(cellsDoc.cells.map((c) => [`${c.starId}:${c.palaceId}`, c.wave3Status]));
    for (const k of freeze.readyCells || []) if (!['SOURCE_READY', 'CANONICAL_WITHHELD', 'RELEASED'].includes(now.get(k))) err(`FROZEN_READY_CELL_REGRESSED ${k}`);
  }
  return errors;
}
