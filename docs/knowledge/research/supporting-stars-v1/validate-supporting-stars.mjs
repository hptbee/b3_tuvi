// Read-only integrity checks for the supporting-stars-v1 research packet. Writes nothing.
// Run from any directory: node docs/knowledge/research/supporting-stars-v1/validate-supporting-stars.mjs
// A pass is not source verification, expert review, rights clearance or permission to publish.
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { evaluateRecordRelease } from '../../../../backend/src/knowledge/projection/releasePolicy.js';
import {
  ATTRIBUTE_KEYS, CLASSIFICATION_VALUES, DIPPER_VALUES, SUPPORTING_LIBRARY_ID, SUPPORTING_LIBRARY_SCHEMA, SUPPORTING_STAR_IDS,
  THEME_POLARITIES, buildSupportingPublicContent, canonicalJson, contentDigestOf, supportingPublicContentProblems
} from '../../../../backend/src/knowledge/stars/supportingStarContent.js';
import { sha256Hex } from '../../../../backend/src/knowledge/stars/starContent.js';
import { EDITORIAL_METHOD, PACKET_DIR, RECORD_STATUS, REPO_ROOT, assembleFromFiles, serialize } from './assemble-supporting-stars.mjs';

export { PACKET_DIR, REPO_ROOT };
export const CONFIDENCE = ['MEDIUM', 'LOW']; // no witness is print-authenticated
export const DISPUTE_STATES = ['UNRESOLVED_CONFLICT', 'MULTIPLE_VALID_PROFILES'];
export const EXCLUDED_KINDS = ['gender_verse', 'period_verse', 'palace_specific', 'stem_condition', 'formation'];
export const DEFERRED_IDS = ['thien_khong', 'hoa_loc', 'hoa_quyen', 'hoa_khoa', 'hoa_ky', 'tuan', 'triet'];
const VI_FIELDS = ['overviewVi', 'favourableVi', 'unfavourableVi', 'conditionsVi', 'disputesVi', 'limitationsVi'];
const GOVERNANCE_KEY = /"(reviewerId|decision|gates|reviewedAt|reviewedDigest|approvedBy|authorizedReviewers)"\s*:/;
const FORBIDDEN = [
  /"(approved|verified|humanVerified|expertApproved|sourceVerified|rightsCleared|releaseAuthorized|personalized)"\s*:\s*true/,
  /"(SOURCE_VERIFIED|EXPERT_APPROVED|RELEASE_AUTHORIZED)"/
];
const HAN = /[㐀-鿿豈-﫿]/u;
const HAN_RUN = /[㐀-鿿豈-﫿]{5,}/gu;
const LEGACY = 'backend/src/data/meanings/legacy-stars.v1.json';
const SOURCES = 'docs/knowledge/sources.json';

const asList = (v) => (v === undefined || v === null || v === '' ? [] : Array.isArray(v) ? v : [v]);
const linesOf = (file) => fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n').replace(/\n$/, '').split('\n');
const words = (text) => text.toLocaleLowerCase('vi').normalize('NFC').match(/[\p{L}\p{N}]+/gu) || [];
const shingles = (text, n = 8) => { const w = words(text); const s = new Set(); for (let i = 0; i + n <= w.length; i += 1) s.add(w.slice(i, i + n).join(' ')); return s; };

function legacyShingles(root) {
  const file = path.join(root, LEGACY);
  if (!fs.existsSync(file)) return null;
  const all = new Set();
  const visit = (v) => { if (typeof v === 'string') shingles(v).forEach((s) => all.add(s)); else if (v && typeof v === 'object') Object.values(v).forEach(visit); };
  visit(JSON.parse(fs.readFileSync(file, 'utf8')));
  return all;
}

function checkFiles(dir) {
  const p = [];
  const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]));
  for (const file of walk(dir)) {
    const f = path.relative(dir, file).split(path.sep).join('/');
    const buf = fs.readFileSync(file); const s = buf.toString('utf8');
    if (buf.includes(13)) p.push(`CR line ending: ${f}`);
    if (buf.length && buf[buf.length - 1] !== 10) p.push(`no trailing newline: ${f}`);
    if (!/\.(md|json|mjs)$/.test(f)) p.push(`unexpected file type: ${f}`);
    if (!f.endsWith('.mjs')) {
      for (const re of FORBIDDEN) if (re.test(s)) p.push(`forbidden claim in ${f}`);
      if (GOVERNANCE_KEY.test(s)) p.push(`governance key in ${f}: review decisions belong to docs/knowledge/releases`);
      for (const m of s.matchAll(HAN_RUN)) p.push(`Han run of ${m[0].length} characters in ${f}`);
    }
  }
  return p;
}

export function checkPacket({ dir = PACKET_DIR, root = REPO_ROOT, assembleCheck = true } = {}) {
  const p = [];
  for (const f of ['README.md', 'SUPPORTING_STARS.json', 'inputs/source-evidence.json', 'inputs/editorial-vi.json']) if (!fs.existsSync(path.join(dir, f))) p.push(`missing ${f}`);
  if (p.length) return p;
  p.push(...checkFiles(dir));
  let lib;
  try { lib = JSON.parse(fs.readFileSync(path.join(dir, 'SUPPORTING_STARS.json'), 'utf8')); } catch { return [...p, 'invalid JSON: SUPPORTING_STARS.json']; }
  if (lib.schema !== SUPPORTING_LIBRARY_SCHEMA || lib.libraryId !== SUPPORTING_LIBRARY_ID) p.push('schema or libraryId wrong');
  const records = Array.isArray(lib.records) ? lib.records : [];
  if (JSON.stringify(records.map((r) => r?.starId)) !== JSON.stringify(SUPPORTING_STAR_IDS)) p.push('records must be the supporting cohort in canonical order');
  for (const r of records) if (DEFERRED_IDS.includes(r?.starId)) p.push(`deferred identity ${r.starId} must not be a record`);

  const registry = JSON.parse(fs.readFileSync(path.join(root, SOURCES), 'utf8'));
  const cache = new Map();
  for (const [key, src] of Object.entries(lib.sourceFiles || {})) {
    const file = path.join(root, src.path || '');
    if (!src.path || !fs.existsSync(file)) { p.push(`source ${key}: file not found`); continue; }
    if (!registry.sources.some((s) => s.sourceId === src.sourceId)) p.push(`source ${key}: sourceId not registered`);
    if (src.editionId !== null && !registry.editions.some((e) => e.editionId === src.editionId && e.sourceId === src.sourceId)) p.push(`source ${key}: edition does not belong to source`);
    const lines = linesOf(file);
    if (src.fileLfSha256 !== sha256Hex(lines.join('\n'))) p.push(`source ${key}: file hash changed`);
    cache.set(key, lines);
  }
  const checkLocs = (where, list, required = true) => {
    if (!Array.isArray(list) || (required && !list.length)) { p.push(`${where}: no evidence`); return; }
    for (const l of list) {
      const lines = cache.get(l?.source);
      if (!lines) { p.push(`${where}: unknown source ${l?.source}`); continue; }
      if (!Number.isInteger(l.startLine) || !Number.isInteger(l.endLine) || l.startLine < 1 || l.endLine < l.startLine || l.endLine > lines.length) { p.push(`${where}: line range out of bounds`); continue; }
      if (l.lfSha256 !== sha256Hex(lines.slice(l.startLine - 1, l.endLine).join('\n'))) p.push(`${where}: lfSha256 does not match ${l.source} ${l.startLine}-${l.endLine}`);
    }
  };
  const legacy = legacyShingles(root);
  if (!legacy) p.push(`legacy seed missing (${LEGACY}): rights overlap check cannot run`);

  for (const r of records) {
    const at = r?.starId || '?';
    // Same version rule as the release-gate evaluator, so a record the gates would reject fails here first.
    if (typeof r.editorialVersion !== 'string' || !/^[\w.:-]{1,80}$/.test(r.editorialVersion)) p.push(`${at}: editorialVersion must match the release-gate version rule`);
    if (r.recordId !== `${SUPPORTING_LIBRARY_ID}.${r.starId}`) p.push(`${at}: recordId wrong`);
    if (r.identity?.status !== 'verified') p.push(`${at}: identity must be verified to be a record`);
    checkLocs(`${at}.identity`, r.identity?.evidence);
    const c = r.classification || {};
    if (!CLASSIFICATION_VALUES.includes(c.value)) p.push(`${at}: classification value invalid`);
    if (c.groupAttested === false && c.groupVi !== null) p.push(`${at}: an unattested group name must not be public`);
    if (!CONFIDENCE.includes(c.confidence)) p.push(`${at}: classification confidence must be MEDIUM or LOW`);
    checkLocs(`${at}.classification`, c.evidence);
    for (const a of r.aliases || []) {
      if (typeof a.name !== 'string' || HAN.test(a.name) || !['spelling', 'historical', 'school'].includes(a.kind)) p.push(`${at}: alias invalid`);
      checkLocs(`${at}.alias`, a.evidence);
    }
    for (const [key, a] of Object.entries(r.attributes || {})) {
      if (!ATTRIBUTE_KEYS.includes(key)) { p.push(`${at}: attribute ${key} is not allowed (only sourced element, dipper, transformation)`); continue; }
      if (!CONFIDENCE.includes(a.confidence) || (a.parse === 'ambiguous' && a.confidence !== 'LOW')) p.push(`${at}.${key}: confidence invalid`);
      if (key === 'dipper' && !DIPPER_VALUES.includes(a.value)) p.push(`${at}: dipper value invalid`);
      checkLocs(`${at}.${key}`, a.evidence);
    }
    const themes = Array.isArray(r.themes) ? r.themes : [];
    if (themes.length < 1 || themes.length > 16) p.push(`${at}: needs 1-16 themes`);
    for (const t of themes) {
      if (!THEME_POLARITIES.includes(t.polarity) || typeof t.conditional !== 'boolean') p.push(`${at}.${t.key}: polarity or conditional invalid`);
      if (typeof t.labelVi !== 'string' || !t.labelVi.trim() || HAN.test(t.labelVi)) p.push(`${at}.${t.key}: labelVi missing or contains Han`);
      if (!CONFIDENCE.includes(t.confidence)) p.push(`${at}.${t.key}: confidence must be MEDIUM or LOW`);
      checkLocs(`${at}.${t.key}`, t.evidence);
    }
    for (const x of r.conditions || []) checkLocs(`${at}.condition.${x.key}`, x.evidence);
    for (const d of r.disputedReadings || []) {
      if (!DISPUTE_STATES.includes(d.state) || !Array.isArray(d.alternatives) || d.alternatives.length < 2 || !Array.isArray(d.affects)) p.push(`${at}: disputed reading invalid`);
      checkLocs(`${at}.dispute`, d.evidence);
    }
    for (const x of r.excludedScopes || []) { if (!EXCLUDED_KINDS.includes(x.kind)) p.push(`${at}: unknown excluded kind ${x.kind}`); checkLocs(`${at}.excluded`, x.evidence); }
    const e = r.editorial || {};
    if (e.method !== EDITORIAL_METHOD || e.sourceTextVisibleToAuthor !== false) p.push(`${at}: editorial must be independent wording without source text visible`);
    const texts = VI_FIELDS.flatMap((k) => asList(e[k]));
    if (texts.some((s) => typeof s !== 'string' || HAN.test(s) || s.normalize('NFC') !== s)) p.push(`${at}: Vietnamese text must be NFC strings without Han`);
    if (legacy) for (const s of [...texts, ...themes.map((t) => t.labelVi)]) { if ([...shingles(String(s))].some((x) => legacy.has(x))) { p.push(`${at}: text repeats legacy prose (8-word overlap)`); break; } }
    // Rule E regression: unfavourable classical readings are never dropped from what would be served.
    const unfav = themes.filter((t) => t.polarity === 'unfavourable').map((t) => t.key).sort();
    const servedUnfav = (r.publicContent?.facts?.themes || []).filter((t) => t.polarity === 'unfavourable').map((t) => t.key).sort();
    if (JSON.stringify(unfav) !== JSON.stringify(servedUnfav)) p.push(`${at}: an unfavourable theme is missing from publicContent`);
    if (unfav.length && !asList(e.unfavourableVi).join('').trim()) p.push(`${at}: unfavourable themes need an Ý nghĩa hung text`);
    if (JSON.stringify(r.status) !== JSON.stringify(RECORD_STATUS)) p.push(`${at}: status must be the non-granting research vocabulary`);
    const release = evaluateRecordRelease(r.status);
    if (release.publicAllowed || release.internalAllowed) p.push(`${at}: release policy must withhold this record`);
    try {
      if (canonicalJson(buildSupportingPublicContent(r)) !== canonicalJson(r.publicContent)) p.push(`${at}: publicContent is not the deterministic derivation`);
      const problems = supportingPublicContentProblems(r.publicContent);
      if (problems.length) p.push(`${at}: publicContent ${problems.join('; ')}`);
      if (contentDigestOf(r.publicContent) !== r.contentDigest) p.push(`${at}: contentDigest does not recompute`);
    } catch (error) { p.push(`${at}: publicContent cannot be derived (${error.message})`); }
  }
  if (assembleCheck) {
    try {
      const fresh = serialize(assembleFromFiles(root).packet);
      if (fs.readFileSync(path.join(dir, 'SUPPORTING_STARS.json'), 'utf8').replace(/\r\n/g, '\n') !== fresh) p.push('SUPPORTING_STARS.json differs from a fresh assembly of the inputs');
    } catch (error) { p.push(`assembly failed: ${error.message}`); }
  }
  return [...new Set(p)];
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const problems = checkPacket();
  if (problems.length) { for (const x of problems) console.error(`FAIL ${x}`); process.exit(1); }
  console.log('supporting-stars-v1 checks PASSED');
}
