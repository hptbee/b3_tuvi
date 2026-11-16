// Supporting contextual wave 3: pure builder and validator (author tooling only; no evaluator, registration, review or release).
import { readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { canonicalJson, sha256Hex } from '../../../../backend/src/knowledge/stars/starContent.js';
import { validEditorial, PUBLIC_RIGHTS_WORDING, EDITORIAL_FIELDS, digestOf } from '../../../../backend/src/knowledge/v3Release/v3Content.js';
import { personalPredictionHits } from '../../../../backend/src/knowledge/semantics/personalPrediction.js';
import { CELLS, SKIPPED, OPERANDS, NAMES } from './candidates.src.mjs';

export const HERE = dirname(fileURLToPath(import.meta.url));
export const ROOT = resolve(HERE, '../../../..');
export const DIR = 'docs/engineering/supporting-campaign/contextual-wave-3';
export const defaultRead = (p) => readFileSync(join(ROOT, p), 'utf8');
export const serialize = (v) => `${JSON.stringify(v, null, 1)}\n`;
const fail = (m) => { throw Error(m); };

export const INPUTS = {
  J2: { path: 'docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt', sha256: 'b824c61e1bdec55ecdc7123ff1e79bce9648f07d67d054c43a59ce731572d4a7' },
  J3: { path: 'docs/knowledge/research/juan3-palace/tai-ziwei-fubi-candidate/derived-juan3.txt', sha256: 'bc1a8d8f3d124c06c3845b6a687149bd9900f06b97d86db202b6016dfeffe35b' },
  wave3Cells: { path: 'docs/knowledge/research/phutinh-sources-wave3/cells.generated.json', sha256: null },
  wave3Sources: { path: 'docs/knowledge/research/phutinh-sources-wave3/sources.generated.json', sha256: null },
  wave3Freeze: { path: 'docs/knowledge/research/phutinh-sources-wave3/freeze.json', sha256: null }
};
export const GENERATED = { candidates: 'candidates.generated.json', pins: 'pins.generated.json', unitsJ2: 'p2-units.proposed/j2-wave3-units.json', unitsJ3: 'p2-units.proposed/j3-wave3-units.json' };
export const FREEZE = 'freeze.json';
export const STATUS = Object.freeze({ canonicalRegistration: 'NOT_REGISTERED', editorialReview: 'REVIEW_NOT_PERFORMED', publication: 'WITHHELD', runtimeAuthority: 'NONE', actualInterpretationEvaluation: 'NOT_IMPLEMENTED' });
const SOURCES = {
  J2: { sourceId: 'ziwei-quanshu-iztro-transcription', editionId: 'iztro-juan2-2f00e2ab0c80', family: 'TOAN_THU_J2_IZTRO_TRANSCRIPTION', school: 'Toàn Thư tradition, quyển 2 palace sections (traditional attribution only; schoolId null)' },
  J3: { sourceId: 'ziwei-quanshu-iztro-transcription', editionId: 'iztro-juan3-2f00e2ab0c80', family: 'TOAN_THU_J3_IZTRO_TRANSCRIPTION', school: 'Toàn Thư tradition, quyển 3 formation verses (traditional attribution only; schoolId null)' }
};
const J2_HEADINGS = { 命宮: 'menh', 兄弟宮: 'huynh_de', 夫妻宮: 'phu_the', 子女宮: 'tu_tuc', 財帛宮: 'tai_bach', 疾厄宮: 'tat_ach', 遷移宮: 'thien_di', 奴仆宮: 'no_boc', 官祿宮: 'quan_loc', 田宅宮: 'dien_trach', 福德宮: 'phuc_duc', 父母宮: 'phu_mau' };
// Star-entry contexts outside the palace sections (Mệnh-section star paragraphs and J3 verse groups): [heading line, last line, heading text].
const ENTRY_CONTEXT = { 'J2:499': [498, 502, '地劫'], 'J2:500': [498, 502, '地劫'], 'J2:506': [505, 509, '地空'], 'J2:507': [505, 509, '地空'], 'J2:516': [515, 516, '天馬'], 'J3:510': [507, 515, '祿存'], 'J3:518': [516, 519, '天馬'] };

// ---- Public-text author lint (not an editorial review) --------------------------------------------------------------
const HAN = /\p{Script=Han}/u;
const STATUS_WORDS = /xác thực|kiểm duyệt|được duyệt|phê duyệt|phát hành|chưa được đối chiếu|bản khắc gốc|bản in gốc|\bAI\b|reviewer|released|withheld|đã duyệt|thẩm định/iu;
const CERTAIN = /(?:^|[\s,.;:(“])(?:ắt|sẽ|chắc chắn|tất|nhất định)(?=$|[\s,.;:)”])/u;
const HARM = /bệnh|chết|yểu|thọ|sống lâu|đau|tật|thương tích|hình thương|con|sinh con|tai ách|tai nạn/u;
const ADDRESS = /(?<![\p{L}])(?:bạn|quý vị|người xem|đương số)(?![\p{L}])/iu;
const PUNCT = /[，。、；：！？\s「」『』（）]/gu;
export function lintEditorial(e) {
  const problems = [];
  if (!validEditorial(e)) problems.push('EDITORIAL_SHAPE');
  const texts = [...(e.paragraphs ?? []), ...EDITORIAL_FIELDS.filter((k) => k !== 'paragraphs').map((k) => e[k] ?? '')];
  for (const t of texts) {
    if (HAN.test(t)) problems.push('HAN_IN_PUBLIC_TEXT');
    if (PUBLIC_RIGHTS_WORDING.test(t.normalize('NFC'))) problems.push('RIGHTS_WORDING');
    if (STATUS_WORDS.test(t)) problems.push(`STATUS_WORDING:${t.match(STATUS_WORDS)[0]}`);
    if (ADDRESS.test(t)) problems.push('PERSONAL_ADDRESS');
    for (const sentence of t.split(/(?<=[.!?])\s+/u)) {
      if (/không phải/u.test(sentence) && !/(?<![p{L}])sẽ(?![p{L}])/u.test(sentence)) continue; // a disclaimer sentence
      const unquoted = sentence.replace(/“[^”]*”/gu, ' ');
      if (CERTAIN.test(unquoted)) problems.push(`CERTAINTY_OUTSIDE_QUOTATION:${sentence.slice(0, 50)}`);
      if (CERTAIN.test(sentence) && !/sách (viết|ghi)|bài phú viết/iu.test(sentence)) problems.push(`QUOTED_CERTAINTY_UNATTRIBUTED:${sentence.slice(0, 50)}`);
      if (HARM.test(sentence) && /(?<![\p{L}])sẽ(?![\p{L}])/u.test(sentence)) problems.push(`WILL_NEAR_SENSITIVE:${sentence.slice(0, 50)}`);
    }
  }
  return problems;
}

// ---- Build ------------------------------------------------------------------------------------------------------------
const unresolved = (operand) => ({ op: 'unresolved', operand });
const andOf = (items) => (items.length === 1 ? items[0] : { op: 'and', items });
const orOf = (items) => (items.length === 0 ? null : items.length === 1 ? items[0] : { op: 'or', items });
const hasUnresolved = (n) => !!n && (n.op === 'unresolved' || (n.items ?? []).some(hasUnresolved));

export function buildAll(readText = defaultRead) {
  const read = (p) => readText(p).replaceAll('\r\n', '\n');
  const texts = { J2: read(INPUTS.J2.path), J3: read(INPUTS.J3.path) };
  const pins = {};
  for (const [k, v] of Object.entries(INPUTS)) pins[k] = { path: v.path, expected: v.sha256, actual: sha256Hex(k in texts ? texts[k] : read(v.path)) };
  const lines = { J2: texts.J2.split('\n'), J3: texts.J3.split('\n') };
  const w3cells = JSON.parse(read(INPUTS.wave3Cells.path)), w3src = JSON.parse(read(INPUTS.wave3Sources.path));
  const rowById = new Map(w3src.rows.map((r) => [r.rowId, r]));
  const rowAt = (source, line) => w3src.rows.find((r) => r.witness === source && r.line === line) ?? null;
  // J2 section spans from the "<name>宮 ​" heading lines (same rule as the wave 3 research packet).
  const heads = [];
  lines.J2.forEach((l, i) => { const m = /^(\S+宮) ​\s*$/u.exec(l); if (m && J2_HEADINGS[m[1]]) heads.push({ palaceId: J2_HEADINGS[m[1]], start: i + 1 }); });
  const sections = heads.map((h, k) => ({ ...h, end: k + 1 < heads.length ? heads[k + 1].start - 1 : lines.J2.length }));
  const sectionOf = (line) => sections.find((s) => line >= s.start && line <= s.end) ?? null;

  // Scope: upgraded SOURCE_READY cells with no brightness-unresolved row.
  const scope = w3cells.cells.filter((c) => c.wave3Status === 'SOURCE_READY' && c.baselineStatus !== 'SOURCE_READY' && !(c.brightnessUnresolvedRowIds ?? []).length).map((c) => `${c.starId}:${c.palaceId}`);
  const errors = [];
  const err = (m) => errors.push(m);
  const records = [];
  for (const cell of CELLS) {
    const key = `${cell.star}:${cell.palace}`;
    if (!scope.includes(key)) err(`OUT_OF_SCOPE_CELL ${key}`);
    const primary = cell.primary ?? { source: 'J2', line: cell.line };
    const limbs = cell.limbs.map((l) => ({ ...l, source: l.source ?? 'J2', line: l.line ?? cell.line }));
    const usedLines = [...new Map(limbs.map((l) => [`${l.source}:${l.line}`, { source: l.source, line: l.line }])).values()];
    // Every limb is an exact segment of its line; together the limbs cover every non-punctuation character of every line used.
    for (const l of limbs) {
      const text = lines[l.source][l.line - 1] ?? fail(`LINE_MISSING ${l.source}:${l.line}`);
      if (!text.includes(l.segment)) err(`SEGMENT_NOT_IN_LINE ${key} ${l.limbId}`);
      if (!['BASE', 'BASE_COND', 'EXCLUDES', 'VARIANT', 'TEMPORAL_EXCLUDED'].includes(l.role)) err(`BAD_ROLE ${key} ${l.limbId}`);
      for (const o of l.operands) if (!OPERANDS[o]) err(`UNKNOWN_OPERAND ${key} ${o}`);
      if (['BASE_COND', 'EXCLUDES', 'VARIANT'].includes(l.role) && !l.operands.length) err(`CONDITIONAL_LIMB_WITHOUT_OPERAND ${key} ${l.limbId}`);
      if (l.role === 'BASE' && l.operands.length) err(`BASE_LIMB_WITH_OPERAND ${key} ${l.limbId}`);
      if (HAN.test(l.gloss)) err(`HAN_IN_GLOSS ${key} ${l.limbId}`);
    }
    for (const u of usedLines) {
      const text = lines[u.source][u.line - 1];
      const covered = limbs.filter((l) => l.source === u.source && l.line === u.line).map((l) => l.segment).join('').replace(PUNCT, '');
      if (text.replace(PUNCT, '') !== covered) err(`LINE_NOT_FULLY_COVERED ${key} ${u.source}:${u.line}`);
    }
    if (!limbs.some((l) => l.role === 'BASE' || l.role === 'BASE_COND')) err(`NO_BASE_LIMB ${key}`);
    // Source rows from the wave 3 research packet; the cell must cite a READY row of its own star and palace.
    const sourceLines = usedLines.map((u) => {
      const row = rowAt(u.source, u.line);
      const raw = lines[u.source][u.line - 1];
      return { source: u.source, line: u.line, rowId: row?.rowId ?? null, lineSha256: sha256Hex(raw.trim()), lfLineSha256: sha256Hex(raw), rowDigest: row?.rowDigest ?? null };
    });
    for (const s of sourceLines) {
      const row = s.rowId && rowById.get(s.rowId);
      if (!row) err(`NO_RESEARCH_ROW ${key} ${s.source}:${s.line}`);
      else {
        if (row.lineSha256 !== s.lineSha256) err(`ROW_LINE_HASH ${key} ${s.rowId}`);
        if (row.disposition !== 'READY' || row.domainGate) err(`ROW_NOT_READY_SINGLE_STAR ${key} ${s.rowId}`);
        if (!row.starIds.includes(cell.star)) err(`ROW_STAR ${key} ${s.rowId}`);
        if (row.brightnessConditionUnresolved) err(`ROW_BRIGHTNESS ${key} ${s.rowId}`);
      }
      if (s.source === 'J2' && cell.palace !== 'menh' && !(cell.star === 'thien_ma' && s.line === 516)) {
        if (sectionOf(s.line)?.palaceId !== cell.palace) err(`SECTION_MISMATCH ${key} J2:${s.line}`);
      }
    }
    const ctxOf = (source, line) => {
      const e = ENTRY_CONTEXT[`${source}:${line}`];
      if (e) { if (lines[source][e[0] - 1].trim() !== e[2]) err(`CONTEXT_HEADING ${source}:${line}`); return { source, startLine: e[0], endLine: e[1] }; }
      const s = sectionOf(line);
      return { source, startLine: s.start, endLine: s.end };
    };
    const context = [...new Map(usedLines.map((u) => { const c = ctxOf(u.source, u.line); return [`${c.source}:${c.startLine}`, c]; })).values()];
    const spanSha = (c) => sha256Hex(lines[c.source].slice(c.startLine - 1, c.endLine).join('\n'));

    const host = { op: 'star_present', target: cell.palace, starId: cell.star };
    const condOperands = [...new Set(limbs.filter((l) => l.role === 'BASE_COND').flatMap((l) => l.operands))];
    const condItems = [host, ...condOperands.map(unresolved), ...(cell.nativeSex ? [{ op: 'native_sex', sex: cell.nativeSex }] : [])];
    const predicateProposal = andOf(condItems);
    const exclusionProposal = orOf(limbs.filter((l) => l.role === 'EXCLUDES').map((l) => andOf(l.operands.map(unresolved))));
    const evaluatesOnHostMatch = hasUnresolved(predicateProposal) || hasUnresolved(exclusionProposal) ? 'UNRESOLVED' : 'WOULD_APPLY';
    const limbOut = limbs.map((l) => ({ limbId: l.limbId, source: l.source, line: l.line, segment: l.segment, role: l.role, operands: l.operands, gloss: l.gloss,
      predicate: l.role === 'TEMPORAL_EXCLUDED' ? null : andOf([host, ...l.operands.map(unresolved), ...(cell.nativeSex ? [{ op: 'native_sex', sex: cell.nativeSex }] : [])]) }));

    const { relationExtra, ...ed } = cell.editorial;
    const editorial = {
      paragraphs: ed.paragraphs, conditionVi: ed.conditionVi, exclusionVi: ed.exclusionVi, cautionVi: ed.cautionVi, detailVi: ed.detailVi,
      relationNoticeVi: ed.relationNoticeVi ?? `Lời luận chỉ dành cho trường hợp ${NAMES.S[cell.star]} nằm ngay trong cung ${NAMES.P[cell.palace]}; ${NAMES.S[cell.star]} chiếu hay hội về cung này không phải là tọa thủ. Ý nghĩa chung của ${NAMES.S[cell.star]} thuộc phần kiến thức chung về sao.${relationExtra ? ` ${relationExtra}` : ''}`,
      attributionVi: ed.attributionVi ?? `Theo Tử Vi Đẩu Số Toàn Thư, quyển 2, phần cung ${NAMES.P[cell.palace]}, câu về ${NAMES.S[cell.star]}.`,
      sourceDisclosureVi: ed.sourceDisclosureVi ?? `Diễn giải riêng câu ${NAMES.S[cell.star]} ở cung ${NAMES.P[cell.palace]}${primary.source === 'J3' ? '' : ' trong quyển 2'}; giữ đủ mọi vế của câu, cả vế tốt lẫn vế xấu.`
    };
    const problems = lintEditorial(editorial);
    if (problems.length) err(`LINT ${key}${cell.suffix ? `:${cell.suffix}` : ''} ${problems.join('|')}`);
    // Every editorial field cites at least one limb; every non-temporal limb is cited in the paragraphs.
    const sid = (l) => `${l.source}-L${l.line}#${l.limbId}`;
    const limbById = new Map(limbs.map((l) => [l.limbId, l]));
    const allIds = limbs.map(sid);
    const cite = { relationNoticeVi: [limbs[0].limbId], attributionVi: usedLines.map((u) => limbs.find((l) => l.source === u.source && l.line === u.line).limbId), sourceDisclosureVi: limbs.map((l) => l.limbId), ...cell.cite };
    const sentenceMap = EDITORIAL_FIELDS.map((field) => {
      const ids = cite[field] ?? [];
      if (!ids.length) err(`UNCITED_FIELD ${key} ${field}`);
      for (const id of ids) if (!limbById.has(id)) err(`UNKNOWN_CITATION ${key} ${field} ${id}`);
      return { field, sha256: digestOf(editorial[field]), sourceIds: ids.filter((i) => limbById.has(i)).map((i) => sid(limbById.get(i))) };
    });
    for (const l of limbs) if (l.role !== 'TEMPORAL_EXCLUDED' && !EDITORIAL_FIELDS.filter((f) => f !== 'sourceDisclosureVi' && f !== 'attributionVi').some((f) => (cite[f] ?? []).includes(l.limbId))) err(`LIMB_NOT_RENDERED ${key} ${l.limbId}`);
    if (limbs.some((l) => l.role === 'EXCLUDES') !== (editorial.exclusionVi !== 'Câu nguồn này không nêu điều kiện loại trừ.')) err(`EXCLUSION_TEXT_MISMATCH ${key}`);
    const n = cell.suffix === 'female' ? 2 : 1;
    const deps = ['GENUINE_ELIGIBLE_EDITORIAL_REVIEW', 'SUPPORTING_TOAN_THU_SOURCE_FAMILY', 'SUPPORTING_REGISTRY_FAMILY_PIN', 'V3_PUBLIC_IDENTITY_ENTRY', 'ENGINE_CAST_CONTROLS', 'CO_HOST_SECTION_CONFLICT_CHECK',
      ...(usedLines.some((u) => u.source === 'J3') ? ['J3_LOCATOR_SUPPORT'] : []),
      ...[...new Set(limbs.flatMap((l) => (l.role === 'BASE_COND' || l.role === 'EXCLUDES') ? l.operands : []))].sort().map((o) => `RULING:${o}`)];
    const rec = {
      proposalId: `SUP-CTX3:${cell.star}:${cell.palace}:${primary.source}-L${primary.line}${cell.suffix ? `:${cell.suffix}` : ''}`,
      proposedUnitId: `P2:${cell.star}:${cell.palace}:${n}`,
      starId: cell.star, palaceId: cell.palace, cohostStarIds: [], nativeSex: cell.nativeSex ?? null,
      clause: { source: primary.source, startLine: primary.line, endLine: primary.line },
      context: context.map((c) => ({ ...c, spanLfSha256: spanSha(c) })),
      sourceLines,
      school: SOURCES[primary.source].school,
      limbs: limbOut,
      predicateProposal, exclusionProposal, evaluatesOnHostMatch,
      valence: cell.valence, valenceRationale: cell.valenceRationale, domains: cell.domains, scopedTokens: [],
      dependencies: deps,
      excludedScopes: ['Supporting-star brightness (no profile adopted)', 'Governing, flanking or meeting this palace (only occupation is encoded)', 'Other palaces', 'Joint-subject lines (OD-SUP-KV-01, joint-subject domain block)', 'Temporal (hạn) readings', 'Medical, mortality or fertility prediction'],
      editorial, sentenceMap,
      status: { ...STATUS }
    };
    if (!['FAVOURABLE', 'UNFAVOURABLE', 'MIXED', 'NEUTRAL'].includes(rec.valence)) err(`VALENCE ${key}`);
    records.push(rec);
  }
  const ids = new Set();
  for (const r of records) { if (ids.has(r.proposalId)) err(`DUPLICATE ${r.proposalId}`); ids.add(r.proposalId); if (ids.has(r.proposedUnitId)) err(`DUPLICATE_UNIT ${r.proposedUnitId}`); ids.add(r.proposedUnitId); }
  const authoredCells = new Set(records.map((r) => `${r.starId}:${r.palaceId}`));
  for (const s of SKIPPED) { const k = `${s.starId}:${s.palaceId}`; if (!scope.includes(k)) err(`SKIP_OUT_OF_SCOPE ${k}`); if (authoredCells.has(k)) err(`SKIP_AUTHORED ${k}`); if (/HEALTH|KIN|MORAL|HARM|DEATH|FERTILITY|LONGEVITY/.test(s.reason)) err(`TOPIC_REASON ${k}`); }
  for (const k of scope) if (!authoredCells.has(k) && !SKIPPED.some((s) => `${s.starId}:${s.palaceId}` === k)) err(`SCOPE_CELL_UNACCOUNTED ${k}`);

  const totals = {
    scopeCells: scope.length,
    authoredCells: authoredCells.size,
    skippedCells: SKIPPED.length,
    proposals: records.length,
    evaluatesWouldApply: records.filter((r) => r.evaluatesOnHostMatch === 'WOULD_APPLY').length,
    evaluatesUnresolved: records.filter((r) => r.evaluatesOnHostMatch === 'UNRESOLVED').length,
    withExclusion: records.filter((r) => r.exclusionProposal).length,
    femaleNativeProposals: records.filter((r) => r.nativeSex === 'female').length,
    newCanonicalRecords: 0, newEditorialApprovals: 0, newReleased: 0
  };
  const candidatesDoc = {
    schema: 'b3.supporting-contextual-wave3-private-proposals/1', scope: 'PRIVATE_SOURCE_READING_PROPOSALS_NOT_RUNTIME', baseline: '98a00a9fbc75ec5dac1efd7cebf116642adccab5',
    authorRole: 'AUTHOR_ONLY_NO_REVIEW_PERFORMED', input: 'docs/knowledge/research/phutinh-sources-wave3 (merged #645)',
    sources: Object.fromEntries(Object.entries(SOURCES).map(([k, v]) => [k, { ...v, path: INPUTS[k].path, fileLfSha256: INPUTS[k].sha256 }])),
    unresolvedOperands: OPERANDS, totals, records,
    skipped: SKIPPED, sourceAuthentication: 'UNRESOLVED', rights: 'UNRESOLVED'
  };
  const pinsDoc = {
    schema: 'b3.supporting-contextual-wave3-pins/1', authority: 'AUTHOR_PINS_NOT_REGISTRATION',
    inputs: Object.fromEntries(Object.entries(pins).map(([k, v]) => [k, { path: v.path, sha256: v.actual }])),
    records: records.map((r) => ({ proposalId: r.proposalId, proposedUnitId: r.proposedUnitId, editorialDigest: digestOf(r.editorial), recordDigest: digestOf(r),
      sharedDetectorHits: [...r.editorial.paragraphs.map((p, i) => [`paragraphs[${i}]`, p]), ...EDITORIAL_FIELDS.filter((k) => k !== 'paragraphs').map((k) => [k, r.editorial[k]])]
        .map(([field, t]) => ({ field, hits: personalPredictionHits(t) })).filter((x) => x.hits.length) }))
  };
  // Raw-unit form (b3.supporting-p2-source-units/1), one packet per primary witness. The locator uses the supporting span form
  // (line..endLine, lfSpanSha256, clause === whole span), here a single whole line. NOT registered: no pins or source family exist.
  const unitsFor = (src) => ({
    schema: 'b3.supporting-p2-source-units/1', scope: 'PROPOSED_NOT_REGISTERED_WITHHELD', method: 'NONE', releaseAuthority: 'NONE',
    source: { sourceId: SOURCES[src].sourceId, editionId: SOURCES[src].editionId, path: INPUTS[src].path, fileLfSha256: INPUTS[src].sha256, witnessFamily: SOURCES[src].family, sourceAuthentication: 'UNRESOLVED', rights: 'UNRESOLVED', independentOfJ2: src === 'J2' ? null : false },
    units: records.filter((r) => r.clause.source === src).map((r) => {
      const nodes = [], conventions = [];
      const walk = (n, side, path) => {
        if (!n) return;
        if (n.op === 'unresolved') { const c = OPERANDS[n.operand].convention; nodes.push({ side, path, op: n.op, origin: 'PROJECT_CONVENTION', conventions: [c], unresolvedReason: c === 'RU.UNDEFINED_SET' ? 'UNDEFINED_SET' : c === 'RU.MARKER' ? 'MARKER' : 'READING_OPEN' }); conventions.push({ id: c, side, path }); }
        else nodes.push({ side, path, op: n.op, origin: 'SOURCE_STATED', conventions: [] });
        (n.items ?? []).forEach((x, i) => walk(x, side, `${path}.items[${i}]`));
      };
      walk(r.predicateProposal, 'condition', '$'); walk(r.exclusionProposal, 'exclusion', '$');
      const p = r.sourceLines.find((x) => x.source === r.clause.source && x.line === r.clause.startLine);
      const base = r.limbs.filter((l) => l.source === r.clause.source && l.line === r.clause.startLine && (l.role === 'BASE' || l.role === 'BASE_COND'));
      return { unitId: r.proposedUnitId, source: 'SUPPORTING_TOAN_THU_AUTHORED', coverage: 'PRIVATE_SOURCE_BOUND', starId: r.starId, palace: r.palaceId, supporting: true,
        kind: r.nativeSex ? 'SOURCE_STATED_HOST_NATIVE_SEX' : 'SOURCE_STATED_HOST',
        locator: { source: src, path: INPUTS[src].path, line: r.clause.startLine, endLine: r.clause.startLine, lfSpanSha256: p.lfLineSha256 },
        clause: lines[src][r.clause.startLine - 1], baseSegments: base.map((l) => l.segment), gloss: base.map((l) => l.gloss).join(' '), valence: r.valence, domains: r.domains, timing: 'NATAL',
        condition: r.predicateProposal, exclusion: r.exclusionProposal, conventions, alternatives: [], notComputable: [], nodes,
        notes: `Author proposal ${r.proposalId}; every unresolved leaf fails closed. Registration needs a supporting Toàn Thư source family (see PROPOSED_PATCHES.md).`,
        status: { sourceAuthentication: 'UNRESOLVED', rights: 'UNRESOLVED' }, encodeStatus: 'PROPOSED', blockers: r.dependencies.filter((d) => d.startsWith('RULING:') || d === 'SUPPORTING_TOAN_THU_SOURCE_FAMILY' || d === 'J3_LOCATOR_SUPPORT') };
    })
  });
  const unitsDocs = { J2: unitsFor('J2'), J3: unitsFor('J3') };
  for (const [k, v] of Object.entries(pins)) if (v.expected && v.expected !== v.actual) err(`PIN_MISMATCH ${k}`);
  const files = { [GENERATED.candidates]: serialize(candidatesDoc), [GENERATED.pins]: serialize(pinsDoc), [GENERATED.unitsJ2]: serialize(unitsDocs.J2), [GENERATED.unitsJ3]: serialize(unitsDocs.J3) };
  return { files, candidatesDoc, pinsDoc, unitsDocs, pins, errors, totals };
}

// Add-only freeze: an existing entry may never change or disappear; later waves may append.
export function nextFreeze(prev, built) {
  const records = { ...(prev?.records ?? {}) };
  for (const r of built.pinsDoc.records) if (!records[r.proposalId]) records[r.proposalId] = { proposedUnitId: r.proposedUnitId, editorialDigest: r.editorialDigest, recordDigest: r.recordDigest };
  const skipped = [...new Set([...(prev?.skipped ?? []), ...built.candidatesDoc.skipped.map((s) => `${s.starId}:${s.palaceId}`)])];
  return { schema: 'b3.supporting-contextual-wave3.freeze/1', policy: 'ADD_ONLY', inputPins: prev?.inputPins ?? built.pinsDoc.inputs, records, skipped };
}

export function validate(built, onDisk, freeze) {
  const errors = [...built.errors];
  const err = (m) => errors.push(m);
  for (const [name, content] of Object.entries(built.files)) if (onDisk[name] !== content) err(`GENERATED_STALE ${name}`);
  for (const r of built.candidatesDoc.records) {
    for (const [k, v] of Object.entries(STATUS)) if (r.status[k] !== v) err(`CANDIDATE_STATUS ${r.proposalId} ${k}`);
    const ex = JSON.stringify(r.exclusionProposal ?? null), cond = JSON.stringify(r.predicateProposal);
    if (!cond.includes(`{"op":"star_present","target":"${r.palaceId}","starId":"${r.starId}"}`)) err(`MISSING_HOST_ANCHOR ${r.proposalId}`);
    if (/brightness/.test(cond + ex)) err(`BRIGHTNESS_LEAF ${r.proposalId}`);
    if (r.limbs.some((l) => l.role === 'EXCLUDES') && !r.exclusionProposal) err(`EXCLUSION_DROPPED ${r.proposalId}`);
  }
  const t = built.candidatesDoc.totals;
  if (t.newCanonicalRecords || t.newEditorialApprovals || t.newReleased) err('PACKET_COUNTERS');
  if (built.pinsDoc.authority !== 'AUTHOR_PINS_NOT_REGISTRATION') err('PINS_AUTHORITY');
  if (!freeze) err('FREEZE_MISSING');
  else {
    if (freeze.policy !== 'ADD_ONLY') err('FREEZE_POLICY');
    for (const [k, v] of Object.entries(freeze.inputPins ?? {})) if (built.pinsDoc.inputs[k] && built.pinsDoc.inputs[k].sha256 !== v.sha256 && ['J2', 'J3'].includes(k)) err(`FREEZE_PIN_CHANGED ${k}`);
    const now = new Map(built.pinsDoc.records.map((r) => [r.proposalId, r]));
    for (const [id, f] of Object.entries(freeze.records ?? {})) {
      const r = now.get(id);
      if (!r) err(`FROZEN_RECORD_REMOVED ${id}`);
      else if (r.editorialDigest !== f.editorialDigest || r.recordDigest !== f.recordDigest || r.proposedUnitId !== f.proposedUnitId) err(`FROZEN_RECORD_CHANGED ${id}`);
    }
    for (const r of built.pinsDoc.records) if (!freeze.records?.[r.proposalId]) err(`RECORD_NOT_FROZEN ${r.proposalId}`);
  }
  return errors;
}

export function readOnDisk(readText = defaultRead) {
  const out = {};
  for (const name of Object.values(GENERATED)) { try { out[name] = readText(`${DIR}/${name}`).replaceAll('\r\n', '\n'); } catch { out[name] = null; } }
  let freeze = null;
  try { freeze = JSON.parse(readText(`${DIR}/${FREEZE}`)); } catch { freeze = null; }
  return { onDisk: out, freeze };
}
export { canonicalJson };
