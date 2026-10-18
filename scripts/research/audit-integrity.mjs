#!/usr/bin/env node
// Structural checks only. Located evidence, taxonomy and green CI grant no source/runtime approval.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { isDeepStrictEqual } from 'node:util';

export const AUDIT_DIR = 'docs/knowledge/research/full-knowledge-audit';
const ROOT = fileURLToPath(new URL('../../', import.meta.url));
const CLASSIFICATIONS = ['COMPLETE_NOW', 'STANDARDIZE_NOW', 'RESEARCH_FURTHER', 'EXPERT_VERIFICATION_REQUIRED', 'ACCESS_OR_RIGHTS_BLOCKED', 'CODEX_HANDOFF', 'NOT_APPLICABLE'];
const AUDIT_CLASSES = ['EXACT_SOURCE_DEFINITION', 'PARTIAL_SOURCE_DEFINITION', 'SOURCE_VARIANT', 'NAME_OR_ALIAS_AMBIGUITY', 'CONDITION_AMBIGUITY', 'CONTRADICTORY_DEFINITIONS', 'NO_DIRECT_PASSAGE', 'DEPENDENT_SOURCE_ONLY', 'UNVERIFIED_FORMATION_IDENTITY'];
const DOMAINS = ['major-star-palace', 'supporting-stars', 'formation', 'interpretation-method', 'temporal', 'dispute', 'source-edition', 'terminology'];
const COMPLETION = ['NO_OWN_ENTRY_IN_W1_W2_CELL_UNCHANGED', 'OPEN', 'RECORDED_FOR_REVIEW', 'SCOPED', 'STANDARDIZED', 'PASSAGE_LOCATED_IDENTITY_OR_CONDITION_OPEN', 'SEARCHED_NOT_FOUND', 'PASSAGE_LOCATED', 'PAGE_LOCATORS_CONFIRMED', 'RECORDED', 'UNCHANGED', 'OPEN_UNCHANGED', 'COMPLETED_IN_THIS_AUDIT', 'HANDED_OFF', 'NOT_APPLICABLE'];
const GAP_FIELDS = ['id', 'domain', 'target', 'description', 'currentEvidence', 'locators', 'severity', 'missingEvidence', 'dependency', 'classification', 'nextAction', 'owner', 'relatedDecisions', 'completionStatus'];
const ENTRY_FIELDS = ['combinationId', 'combinationName', 'ruleId', 'baselineDecision', 'runtimeFormulaSummary', 'formationAuditClass', 'contentClass', 'gapClassification', 'passages', 'finding'];
const WITNESSES = {
  T1: { sourceId: 'thai-thu-lang-tan-bien', editionId: 'tan-bien-retypeset-277-cover-1956', level: 'SOURCE_TEXT' },
  V1: { sourceId: 'vu-tai-luc-toan-thu', editionId: null, level: 'DEPENDENT_TEXT' },
  W2: { sourceId: 'ziwei-quanshu-iztro-transcription', editionId: 'iztro-juan2-2f00e2ab0c80', level: 'SOURCE_TEXT' },
};
const object = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const text = (v) => typeof v === 'string' && v.trim().length > 0;
const texts = (v) => Array.isArray(v) && Array.from(v).every(text);
const tally = (rows, key) => rows.reduce((out, row) => { out[row[key]] = (out[row[key]] || 0) + 1; return out; }, {});
const sameSet = (a, b) => Array.isArray(a) && a.length === b.length && new Set(a).size === a.length && a.every((v) => b.includes(v));

function referenceReader(root) {
  const base = fs.realpathSync(root);
  const cache = new Map();
  return (ref) => {
    if (cache.has(ref)) return cache.get(ref);
    const resolved = fs.realpathSync(path.resolve(base, ref));
    if (!resolved.startsWith(base + path.sep)) throw new Error('Reference escapes repository');
    const value = fs.statSync(resolved).isDirectory() ? { directory: true } : fs.readFileSync(resolved, 'utf8');
    cache.set(ref, value);
    return value;
  };
}

function jsonFragment(value, fragment) {
  if (!value || typeof value !== 'object') return false;
  return Object.entries(value).some(([key, item]) => key === fragment
    || (/Id$/.test(key) && item === fragment) || jsonFragment(item, fragment));
}

function markdownFragment(value, fragment) {
  if ([...value.matchAll(/<(?:a|[^ >]+)\b[^>]*\b(?:id|name)=["']([^"']+)["']/g)].some((m) => m[1] === fragment)) return true;
  return [...value.matchAll(/^#{1,6}\s+(.+)$/gm)].some((m) => m[1].replace(/[`*_~]/g, '').toLowerCase()
    .replace(/[^\p{L}\p{N}_ -]/gu, '').trim().replace(/\s+/g, '-') === fragment);
}

/** Return structural problems; never write files or interpret evidence as approval. */
export function checkAuditData({ register, supplement, catalog, research, sources, readReference = referenceReader(ROOT) } = {}) {
  const problems = [];
  const issue = (at, message) => problems.push(`${at}: ${message}`);
  const shape = (value, required, optional, at) => {
    if (!object(value)) { issue(at, 'object required'); return false; }
    for (const key of required) if (!Object.hasOwn(value, key)) issue(at, `missing ${key}`);
    for (const key of Object.keys(value)) if (![...required, ...optional].includes(key)) issue(at, `unexpected field ${key} (no approval/status extensions)`);
    return true;
  };
  const requiredText = (value, keys, at) => { for (const key of keys) if (!text(value[key])) issue(at, `nonblank ${key} required`); };
  const allowed = (value, values, at) => { if (!values.includes(value)) issue(at, `unsupported value ${String(value)}`); };
  const countMatches = (declared, actual, at) => { if (!isDeepStrictEqual(declared, actual)) issue(at, 'counts do not match records'); };
  const rows = (value, at) => {
    if (!Array.isArray(value) || Array.from(value).some((v) => !object(v))) { issue(at, 'array of objects required'); return []; }
    return value;
  };
  if (!shape(register, ['registerId', 'phase', 'baseline', 'generatedAt', 'classificationValues', 'formationAuditClassValues', 'rules', 'counts', 'gaps'], [], 'register')
      || !shape(supplement, ['supplementId', 'baseline', 'purpose', 'method', 'witnesses', 'limitations', 'entries', 'counts'], [], 'supplement')) return problems;
  if (register.registerId !== 'full-knowledge-audit-gap-register') issue('register', 'unknown registerId');
  if (supplement.supplementId !== 'full-knowledge-audit-formation-evidence') issue('supplement', 'unknown supplementId');
  requiredText(register, ['phase', 'baseline', 'generatedAt'], 'register');
  requiredText(supplement, ['baseline', 'purpose', 'method'], 'supplement');
  if (!sameSet(register.classificationValues, CLASSIFICATIONS)) issue('register.classificationValues', 'allowed taxonomy changed or duplicated');
  if (!sameSet(register.formationAuditClassValues, AUDIT_CLASSES)) issue('register.formationAuditClassValues', 'allowed taxonomy changed or duplicated');
  if (!texts(register.rules) || !register.rules.length) issue('register.rules', 'nonempty string list required');
  if (!texts(supplement.limitations) || !supplement.limitations.length) issue('supplement.limitations', 'nonempty string list required');
  const gaps = rows(register.gaps, 'register.gaps');
  const entries = rows(supplement.entries, 'supplement.entries');
  if (gaps.length !== 94) issue('register.gaps', 'expected 94 gaps');
  if (entries.length !== 39) issue('supplement.entries', 'expected 39 formations');
  const unique = (values, at) => { if (new Set(values).size !== values.length) issue(at, 'duplicate identity'); };
  unique(gaps.map((g) => g.id), 'register.gaps');
  unique(entries.map((e) => e.combinationId), 'supplement.entries');
  const gapIds = new Set(gaps.map((g) => g.id));
  const entriesById = new Map(entries.map((e) => [e.combinationId, e]));
  const catalogRows = rows(catalog, 'catalog');
  const researchRows = rows(research?.entries, 'research.entries');
  const sourceRows = rows(sources?.sources, 'sources.sources');
  const editionRows = rows(sources?.editions, 'sources.editions');
  const canonical = new Map(researchRows.map((e) => [e.combinationId, e]));
  unique(researchRows.map((e) => e.combinationId), 'research.entries');
  if (!sameSet(entries.map(e => e.combinationId), researchRows.filter(e => e.decision === 'PASSAGE_NOT_LOCATED').map(e => e.combinationId))) issue('supplement.entries', 'must match the historical PASSAGE_NOT_LOCATED identity set');
  const sourceIds = new Set(sourceRows.map((s) => s.sourceId));
  const editions = new Map(editionRows.map((e) => [e.editionId, e]));
  const getReference = (ref, at) => {
    if (ref.includes('\\') || ref.split('/').includes('..') || path.posix.isAbsolute(ref)) { issue(at, `unsafe reference ${ref}`); return null; }
    try {
      const value = readReference(ref);
      if (typeof value !== 'string' && !(object(value) && value.directory === true)) throw new Error('Unreadable reference');
      return value;
    } catch { issue(at, `missing/unreadable reference ${ref}`); return null; }
  };
  const checkReference = (reference, at) => {
    for (const id of reference.match(/\bFKA-[A-Z]+-[A-Z0-9]+\b/g) || []) if (!gapIds.has(id)) issue(at, `unknown gap reference ${id}`);
    for (const id of reference.match(/\bcombo_\d+\b/g) || []) if (!canonical.has(id)) issue(at, `unknown catalog reference ${id}`);
    const dispositionIds = reference.match(/\bB\d+D\d+\b/g) || [];
    if (dispositionIds.length) {
      const file = 'docs/knowledge/research/evidence-integration/dispositions.json';
      const raw = getReference(file, at);
      try {
        const doc = JSON.parse(raw);
        for (const id of dispositionIds) if (!jsonFragment(doc, id)) issue(at, `unknown disposition reference ${id}`);
      } catch { issue(at, `invalid disposition reference data ${file}`); }
    }
    for (let ref of reference.split(/,\s*/)) {
      if (ref.startsWith('fortune/')) ref = `docs/knowledge/research/${ref}`;
      if (ref === 'interpretation-decisions/*') ref = 'docs/knowledge/interpretation-decisions';
      if (!/^(?:docs\/|backend\/|scripts\/|[\w-]+\.(?:md|json|txt)(?:[# :]|$))/.test(ref)) continue; // external bibliographic prose
      ref = ref.replace(/\s+\([^)]*\)$/, '').replace(/\s+§\d+(?:\.\d+)*$/, '').replace(/:\d+(?:[–-]\d+)?$/, '');
      let [file, fragment] = ref.split('#');
      if (!/^(?:docs|backend|scripts)\//.test(file)) file = `${AUDIT_DIR}/${file}`;
      const raw = getReference(file, at);
      if (raw === null) continue;
      if (fragment) {
        let found = false;
        try {
          const doc = file === `${AUDIT_DIR}/formation-evidence-supplement.json` ? supplement : JSON.parse(raw);
          found = jsonFragment(doc, fragment);
        } catch { if (typeof raw === 'string' && file.endsWith('.md')) found = markdownFragment(raw, fragment); }
        if (!found) issue(at, `unknown reference fragment ${ref}`);
      }
    }
  };
  for (const gap of gaps) {
    const at = `gap ${gap.id}`;
    shape(gap, GAP_FIELDS, ['formationAuditClass', 'contentClass', 'finding'], at);
    requiredText(gap, GAP_FIELDS.filter((k) => !['locators', 'relatedDecisions'].includes(k)), at);
    if (!/^FKA-[A-Z]+-[A-Z0-9]+$/.test(gap.id)) issue(at, 'invalid gap identity');
    allowed(gap.domain, DOMAINS, `${at}.domain`);
    allowed(gap.classification, CLASSIFICATIONS, `${at}.classification`);
    allowed(gap.owner, ['Claude', 'human', 'Codex'], `${at}.owner`);
    allowed(gap.severity, ['HIGH', 'MEDIUM', 'LOW'], `${at}.severity`);
    allowed(gap.completionStatus, COMPLETION, `${at}.completionStatus`);
    for (const key of ['locators', 'relatedDecisions']) {
      if (!texts(gap[key]) || (key === 'locators' && !gap[key].length)) issue(at, `${key} must be a string list`);
      else for (const ref of gap[key]) checkReference(ref, `${at}.${key}`);
    }
    if (text(gap.dependency)) checkReference(gap.dependency, `${at}.dependency`);
    if (['formationAuditClass', 'contentClass', 'finding'].some((key) => Object.hasOwn(gap, key))) {
      if (gap.domain !== 'formation') issue(at, 'formation metadata outside formation domain');
      allowed(gap.formationAuditClass, AUDIT_CLASSES, `${at}.formationAuditClass`);
      allowed(gap.contentClass, AUDIT_CLASSES, `${at}.contentClass`);
      requiredText(gap, ['finding'], at);
      const match = /^(combo_\d{2}) (.+)$/.exec(gap.target);
      const entry = match && entriesById.get(match[1]);
      if (!entry || entry.combinationName !== match[2]) issue(at, 'missing/mismatched supplement identity');
      else {
        for (const [key, entryKey] of [['formationAuditClass', 'formationAuditClass'], ['contentClass', 'contentClass'], ['finding', 'finding'], ['classification', 'gapClassification']]) {
          if (gap[key] !== entry[entryKey]) issue(at, `${key} disagrees with supplement`);
        }
        if (!Array.isArray(gap.locators) || !gap.locators.includes(`formation-evidence-supplement.json#${entry.combinationId}`)) issue(at, 'missing supplement reference');
        const expected = !entry.passages?.length ? 'SEARCHED_NOT_FOUND' : (gap.classification === 'COMPLETE_NOW' ? 'PASSAGE_LOCATED' : 'PASSAGE_LOCATED_IDENTITY_OR_CONDITION_OPEN');
        if (gap.completionStatus !== expected) issue(at, 'formation completion describes locating only');
      }
    }
  }
  const formationGaps = gaps.filter((g) => Object.hasOwn(g, 'formationAuditClass'));
  if (formationGaps.length !== 39 || new Set(formationGaps.map((g) => text(g.target) ? g.target.split(' ')[0] : null)).size !== 39) issue('register.gaps', 'expected 39 distinct formation links');
  if (!shape(supplement.witnesses, Object.keys(WITNESSES), [], 'supplement.witnesses')) return problems;
  for (const [id, expected] of Object.entries(WITNESSES)) {
    const witness = supplement.witnesses[id];
    const at = `witness ${id}`;
    if (!shape(witness, ['sourceId', 'editionId', 'artifactSha256', 'role', 'level'], ['file'], at)) continue;
    requiredText(witness, ['sourceId', 'role', 'level'], at);
    for (const key of ['sourceId', 'editionId', 'level']) if (witness[key] !== expected[key]) issue(at, `${key} conflicts with witness scope (V1 remains provisional/dependent)`);
    if (!sourceIds.has(witness.sourceId)) issue(at, 'unknown sourceId');
    if (witness.editionId !== null) {
      const edition = editions.get(witness.editionId);
      if (!edition || edition.sourceId !== witness.sourceId) issue(at, 'unknown or mismatched editionId');
      if (witness.artifactSha256 !== null && witness.artifactSha256 !== edition?.contentSha256) issue(at, 'artifact hash disagrees with edition');
    }
    if (id === 'W2' ? witness.artifactSha256 !== null : !/^[a-f0-9]{64}$/.test(witness.artifactSha256)) issue(at, 'invalid artifactSha256');
    if (witness.file) checkReference(witness.file, at);
  }
  for (const entry of entries) {
    const at = `formation ${entry.combinationId}`;
    shape(entry, ENTRY_FIELDS, [], at);
    requiredText(entry, ENTRY_FIELDS.filter((k) => !['ruleId', 'passages'].includes(k)), at);
    const identity = /^combo_(\d{2})$/.exec(entry.combinationId);
    const original = canonical.get(entry.combinationId);
    if (!identity || catalogRows[Number(identity[1]) - 1]?.name !== entry.combinationName
        || original?.combinationName !== entry.combinationName || original?.ruleId !== entry.ruleId) issue(at, 'catalog/research identity mismatch');
    if (entry.ruleId !== null && !/^[a-z][a-z0-9_]+$/.test(entry.ruleId)) issue(at, 'invalid ruleId');
    if (entry.baselineDecision !== original?.decision || entry.baselineDecision !== 'PASSAGE_NOT_LOCATED') issue(at, 'baselineDecision is historical PASSAGE_NOT_LOCATED, never an approval');
    allowed(entry.formationAuditClass, AUDIT_CLASSES, `${at}.formationAuditClass`);
    allowed(entry.contentClass, AUDIT_CLASSES, `${at}.contentClass`);
    allowed(entry.gapClassification, CLASSIFICATIONS, `${at}.gapClassification`);
    const passages = rows(entry.passages, `${at}.passages`);
    if ((entry.formationAuditClass === 'NO_DIRECT_PASSAGE') !== (passages.length === 0)) issue(at, 'NO_DIRECT_PASSAGE must agree with passage presence');
    for (const passage of passages) {
      shape(passage, ['witness', 'sourceId', 'editionId', 'evidenceLevel', 'locator', 'incipit', 'gloss'], [], at);
      requiredText(passage, ['witness', 'sourceId', 'evidenceLevel', 'locator', 'incipit', 'gloss'], at);
      const witness = WITNESSES[passage.witness];
      if (!witness || passage.sourceId !== witness.sourceId || passage.editionId !== witness.editionId || passage.evidenceLevel !== witness.level) {
        issue(at, 'passage source/edition/evidenceLevel mismatches witness; V1 cannot be promoted');
      }
    }
  }
  countMatches(register.counts, { total: gaps.length, byDomain: tally(gaps, 'domain'), byClassification: tally(gaps, 'classification'),
    byOwner: tally(gaps, 'owner'), byCompletionStatus: tally(gaps, 'completionStatus'), byFormationAuditClass: tally(formationGaps, 'formationAuditClass') }, 'register.counts');
  const located = entries.filter((e) => Array.isArray(e.passages) && e.passages.length > 0);
  const dependent = located.filter((e) => e.formationAuditClass === 'DEPENDENT_SOURCE_ONLY');
  // The packet's "defining" count means not dependent-only, not every T1 hit:
  // combo_39 has a T1 epithet but its defining verse remains dependent V1 evidence.
  countMatches(supplement.counts, { entries: entries.length, withPassage: located.length, withoutPassage: entries.length - located.length,
    withDefiningSourceTextPassage: located.length - dependent.length, definingPassageInV1Only: dependent.length,
    byAuditClass: tally(entries, 'formationAuditClass'), byClassification: tally(entries, 'gapClassification') }, 'supplement.counts');
  return problems;
}

/** Load the current packet and canonical identities read-only, independently of cwd. */
export function validateAuditData({ root = ROOT } = {}) {
  try {
    const read = (ref) => JSON.parse(fs.readFileSync(path.join(root, ref), 'utf8'));
    const register = read(`${AUDIT_DIR}/KNOWLEDGE_GAP_REGISTER.json`);
    const supplement = read(`${AUDIT_DIR}/formation-evidence-supplement.json`);
    const problems = checkAuditData({ register, supplement, catalog: read('backend/src/data/combinations.json'),
      research: read('docs/knowledge/combination-research.json'), sources: read('docs/knowledge/sources.json'), readReference: referenceReader(root) });
    return { ok: problems.length === 0, problems, counts: { gaps: register.gaps?.length, formations: supplement.entries?.length } };
  } catch (error) { return { ok: false, problems: [`Audit data unreadable: ${error.message}`], counts: null }; }
}

if (process.argv[1] && pathToFileURL(path.resolve(process.argv[1])).href === import.meta.url) {
  const result = validateAuditData();
  if (!result.ok) for (const problem of result.problems) console.error(problem);
  else console.log(`Audit integrity: ${result.counts.gaps} gaps, ${result.counts.formations} formations; structural checks only, no approval granted.`);
  process.exitCode = result.ok ? 0 : 1;
}
