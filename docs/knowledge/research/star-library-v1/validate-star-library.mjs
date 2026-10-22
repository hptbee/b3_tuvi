// Read-only integrity checks for the star-library-v1 research packet. Writes nothing.
// Run from the repository root: node docs/knowledge/research/star-library-v1/validate-star-library.mjs
// Structure, traceability, rights and release guards only. A pass is not source verification,
// expert review, rights clearance or permission to publish.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { evaluateRecordRelease } from '../../../../backend/src/knowledge/projection/releasePolicy.js';
import { MAIN_STAR_IDS, STAR_LIBRARY_SCHEMA } from '../../../../backend/src/knowledge/stars/starLibrary.js';

export const DIR = 'docs/knowledge/research/star-library-v1';
// Resolved from this file, so the validator works from any working directory.
export const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../..');
export const PACKET_DIR = path.join(REPO_ROOT, DIR);
export const ATTRIBUTES = ['element', 'dipper', 'transformation', 'governs'];
export const ELEMENTS = ['Kim', 'Mộc', 'Thủy', 'Hỏa', 'Thổ'];
export const DIPPERS = ['nam_dau', 'bac_dau', 'nam_bac_dau', 'trung_thien_nam_bac_dau', 'unspecified'];
export const PALACES = ['menh', 'phu_mau', 'phuc_duc', 'dien_trach', 'quan_loc', 'no_boc', 'thien_di', 'tat_ach', 'tai_bach', 'tu_tuc', 'phu_the', 'huynh_de'];
// No witness here is print-authenticated, so HIGH confidence is not available.
export const CONFIDENCE = ['MEDIUM', 'LOW'];
export const PARSES = ['unambiguous', 'ambiguous'];
export const POLARITY = ['neutral', 'favourable', 'cautionary'];
export const DISPUTE_STATES = ['UNRESOLVED_CONFLICT', 'MULTIPLE_VALID_PROFILES'];
export const EXCLUDED_KINDS = ['gender_verse', 'period_verse', 'palace_specific', 'stem_condition', 'formation'];
export const EDITORIAL_METHOD = 'independent_wording_from_structured_facts';
// The only status values a library record may carry: the existing non-granting vocabulary.
export const EXPECTED_STATUS = Object.freeze({
  researchStorage: 'accepted_for_bounded_research_with_uncertainty', sourceReview: 'not_executed',
  runtimeApproval: 'not_requested', publicRelease: 'withheld_closed', interpretationStatus: 'unreviewed'
});
const FORBIDDEN = [
  /"(approved|verified|humanVerified|expertApproved|sourceVerified|rightsCleared|releaseAuthorized|publicRelease|personalized)"\s*:\s*true/,
  /"(SOURCE_VERIFIED|EXPERT_APPROVED|RELEASE_AUTHORIZED)"/
];
const HAN = /[㐀-鿿豈-﫿]/;
const HAN_RUN = /[㐀-鿿豈-﫿]{5,}/g;
const HAN_ALLOWED = ['紫微斗數全書'];
const LEGACY = 'backend/src/data/meanings/legacy-stars.v1.json';
const SOURCES = 'docs/knowledge/sources.json';

export const sha256 = (text) => crypto.createHash('sha256').update(text, 'utf8').digest('hex');
const linesOf = (file) => fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n').replace(/\n$/, '').split('\n');
// Locator hash method used by canonical records: UTF-8 lines joined by LF, no trailing newline, one-based inclusive.
export const rangeSha256 = (lines, start, end) => sha256(lines.slice(start - 1, end).join('\n'));
const words = (text) => text.toLocaleLowerCase('vi').normalize('NFC').match(/[\p{L}\p{N}]+/gu) || [];
const shingles = (text, n = 8) => { const w = words(text); const s = new Set(); for (let i = 0; i + n <= w.length; i += 1) s.add(w.slice(i, i + n).join(' ')); return s; };

function legacyShingles(root) {
  const file = path.join(root, LEGACY);
  if (!fs.existsSync(file)) return null; // fail closed: the rights check cannot run
  const all = new Set();
  const visit = (v) => { if (typeof v === 'string') shingles(v).forEach((s) => all.add(s)); else if (v && typeof v === 'object') Object.values(v).forEach(visit); };
  visit(JSON.parse(fs.readFileSync(file, 'utf8')));
  return all;
}

function checkFiles(dir) {
  const p = [];
  for (const f of fs.readdirSync(dir)) {
    const buf = fs.readFileSync(path.join(dir, f)); const s = buf.toString('utf8');
    if (buf.includes(13)) p.push(`CR line ending: ${f}`);
    if (buf.length && buf[buf.length - 1] !== 10) p.push(`no trailing newline: ${f}`);
    if (!/\.(md|json|mjs)$/.test(f)) p.push(`unexpected file type: ${f}`);
    if (!f.endsWith('.mjs')) {
      for (const re of FORBIDDEN) if (re.test(s)) p.push(`forbidden claim in ${f}`);
      let h = s; for (const a of HAN_ALLOWED) h = h.split(a).join(' ');
      for (const m of h.matchAll(HAN_RUN)) p.push(`Han run of ${m[0].length} characters in ${f}`);
    }
  }
  return p;
}

function checkLocators(where, evidence, sources, cache, root, p) {
  if (!Array.isArray(evidence) || !evidence.length) return p.push(`${where}: no evidence`);
  for (const loc of evidence) {
    const src = sources[loc?.source];
    if (!src) { p.push(`${where}: unknown source ${loc?.source}`); continue; }
    const lines = cache.get(loc.source);
    if (!lines) continue;
    if (!Number.isInteger(loc.startLine) || !Number.isInteger(loc.endLine) || loc.startLine < 1 || loc.endLine < loc.startLine || loc.endLine > lines.length) {
      p.push(`${where}: line range out of bounds in ${loc.source}`); continue;
    }
    if (loc.endLine - loc.startLine > 20) p.push(`${where}: locator spans more than 21 lines`);
    if (loc.lfSha256 !== rangeSha256(lines, loc.startLine, loc.endLine)) p.push(`${where}: lfSha256 does not match ${loc.source} ${loc.startLine}-${loc.endLine}`);
  }
}

const isConfidence = (x) => CONFIDENCE.includes(x);

export function checkRecord(r, ctx) {
  const { sources, cache, root, legacy, policy } = ctx;
  const p = [];
  const at = r?.recordId || r?.starId || '?';
  if (r?.recordId !== `star-library-v1.${r?.starId}`) p.push(`${at}: recordId must be star-library-v1.<starId>`);
  if (typeof r?.nameVi !== 'string' || !r.nameVi.trim()) p.push(`${at}: missing nameVi`);
  if (typeof r?.nameHan !== 'string' || !/^[㐀-鿿豈-﫿]{2}$/.test(r.nameHan)) p.push(`${at}: nameHan must be two Han characters`);
  if (r?.entryScope !== 'star_general' || r?.contentKind !== 'general_educational' || r?.personalized !== false) {
    p.push(`${at}: must be a general educational, non-personalized entry`);
  }
  const a = r?.attributes || {};
  const el = a.element;
  if (!el || !Array.isArray(el.values) || !el.values.length || !el.values.every((v) => ELEMENTS.includes(v))) p.push(`${at}: element values invalid`);
  else if (el.legacyEngineElement !== null && el.agreesWithLegacy !== el.values.includes(el.legacyEngineElement)) p.push(`${at}: agreesWithLegacy inconsistent with values`);
  if (!DIPPERS.includes(a.dipper?.value)) p.push(`${at}: dipper value invalid`);
  if (a.transformation !== null && (typeof a.transformation?.termVi !== 'string' || !a.transformation.termVi.trim())) p.push(`${at}: transformation needs termVi or null`);
  if (a.governs !== null && (!Array.isArray(a.governs?.palaceIds) || !a.governs.palaceIds.every((id) => PALACES.includes(id)))) p.push(`${at}: governs palaceIds invalid`);
  for (const [key, attr] of Object.entries(a)) {
    if (attr === null) continue;
    if (!PARSES.includes(attr.parse)) p.push(`${at}.${key}: parse must be unambiguous|ambiguous`);
    if (!isConfidence(attr.confidence)) p.push(`${at}.${key}: confidence must be MEDIUM or LOW`);
    if (attr.parse === 'ambiguous' && attr.confidence !== 'LOW') p.push(`${at}.${key}: an ambiguous parse must have LOW confidence`);
    checkLocators(`${at}.${key}`, attr.evidence, sources, cache, root, p);
  }
  const themes = Array.isArray(r?.themes) ? r.themes : [];
  if (themes.length < 3 || themes.length > 6) p.push(`${at}: needs 3-6 themes`);
  const keys = new Set();
  for (const t of themes) {
    if (!/^[a-z][a-z0-9_]{2,40}$/.test(t?.key || '') || keys.has(t.key)) p.push(`${at}: theme key invalid or duplicate: ${t?.key}`);
    keys.add(t?.key);
    if (typeof t?.labelVi !== 'string' || !t.labelVi.trim() || HAN.test(t.labelVi)) p.push(`${at}.${t?.key}: labelVi missing or contains Han`);
    if (!POLARITY.includes(t?.polarity)) p.push(`${at}.${t?.key}: polarity invalid`);
    if (!isConfidence(t?.confidence)) p.push(`${at}.${t?.key}: confidence must be MEDIUM or LOW`);
    checkLocators(`${at}.${t?.key}`, t?.evidence, sources, cache, root, p);
  }
  const e = r?.editorial || {};
  if (typeof e.summaryVi !== 'string' || e.summaryVi.length < 200 || e.summaryVi.length > 1400) p.push(`${at}: summaryVi must be 200-1400 characters`);
  else {
    if (HAN.test(e.summaryVi)) p.push(`${at}: summaryVi must not contain Han text`);
    if (e.wordingSha256 !== sha256(e.summaryVi)) p.push(`${at}: wordingSha256 does not match summaryVi`);
    for (const s of shingles(e.summaryVi)) if (legacy.has(s)) { p.push(`${at}: summaryVi repeats legacy prose (8-word overlap)`); break; }
  }
  if (e.method !== EDITORIAL_METHOD || e.sourceTextVisibleToAuthor !== false) p.push(`${at}: editorial must be independent wording without source text visible`);
  if (!['pending', 'ai_reviewed'].includes(e.secondReview)) p.push(`${at}: secondReview must be pending or ai_reviewed`);
  if (!Array.isArray(r?.limitationsVi) || !r.limitationsVi.length || r.limitationsVi.some((x) => typeof x !== 'string' || HAN.test(x))) p.push(`${at}: limitationsVi required, without Han`);
  for (const d of r?.disputedReadings || []) {
    if (!Array.isArray(d?.affects) || !d.affects.every((k) => ATTRIBUTES.includes(k))) p.push(`${at}: disputed reading needs an affects list of attribute keys`);
    if (!DISPUTE_STATES.includes(d?.state) || !Array.isArray(d?.alternatives) || d.alternatives.length < 2) p.push(`${at}: disputed reading needs a known state and two alternatives`);
    checkLocators(`${at}.dispute`, d?.evidence, sources, cache, root, p);
  }
  for (const x of r?.excludedScopes || []) {
    if (!EXCLUDED_KINDS.includes(x?.kind)) p.push(`${at}: unknown excluded scope kind ${x?.kind}`);
    checkLocators(`${at}.excluded`, x?.evidence, sources, cache, root, p);
  }
  if (!Array.isArray(r?.gaps)) p.push(`${at}: gaps must be an array`);
  if (JSON.stringify(r?.status) !== JSON.stringify(EXPECTED_STATUS)) p.push(`${at}: status must be the non-granting research vocabulary`);
  const release = evaluateRecordRelease(r?.status, policy);
  if (release.publicAllowed || release.internalAllowed) p.push(`${at}: release policy must withhold this record`);
  return p;
}

export function checkPacket(dir = PACKET_DIR, { root = REPO_ROOT, policy } = {}) {
  const p = [];
  for (const f of ['README.md', 'STAR_LIBRARY.json']) if (!fs.existsSync(path.join(dir, f))) p.push(`missing ${f}`);
  if (p.length) return p;
  p.push(...checkFiles(dir));
  let lib;
  try { lib = JSON.parse(fs.readFileSync(path.join(dir, 'STAR_LIBRARY.json'), 'utf8')); } catch { return [...p, 'invalid JSON: STAR_LIBRARY.json']; }
  if (lib.schema !== STAR_LIBRARY_SCHEMA) p.push('schema must be b3.star-library/1');
  const registry = fs.existsSync(path.join(root, SOURCES)) ? JSON.parse(fs.readFileSync(path.join(root, SOURCES), 'utf8')) : { sources: [], editions: [] };
  const sources = lib.sourceFiles && typeof lib.sourceFiles === 'object' ? lib.sourceFiles : {};
  const cache = new Map();
  for (const [key, src] of Object.entries(sources)) {
    const file = path.join(root, src.path || '');
    if (!src.path || !fs.existsSync(file)) { p.push(`source ${key}: file not found`); continue; }
    if (!registry.sources.some((s) => s.sourceId === src.sourceId)) p.push(`source ${key}: sourceId not registered`);
    if (src.editionId !== null && !registry.editions.some((e) => e.editionId === src.editionId && e.sourceId === src.sourceId)) p.push(`source ${key}: edition does not belong to source`);
    const lines = linesOf(file);
    if (src.fileLfSha256 !== sha256(lines.join('\n'))) p.push(`source ${key}: file hash changed`);
    cache.set(key, lines);
  }
  const records = Array.isArray(lib.records) ? lib.records : [];
  if (JSON.stringify(records.map((r) => r?.starId)) !== JSON.stringify(MAIN_STAR_IDS)) p.push('records must be the 14 main stars in catalog order');
  const legacy = legacyShingles(root);
  if (!legacy) return [...p, `legacy seed missing (${LEGACY}): rights overlap check cannot run`];
  const ctx = { sources, cache, root, legacy, policy };
  for (const r of records) p.push(...checkRecord(r, ctx));
  return [...new Set(p)];
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const problems = checkPacket();
  if (problems.length) { for (const x of problems) console.error(`FAIL ${x}`); process.exit(1); }
  console.log('star-library-v1 checks PASSED');
}
