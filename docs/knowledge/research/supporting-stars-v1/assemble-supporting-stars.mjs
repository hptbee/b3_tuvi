// Assembles SUPPORTING_STARS.json from the two committed inputs. Deterministic: the same inputs give byte-identical
// output. Run from the repository root:
//   node docs/knowledge/research/supporting-stars-v1/assemble-supporting-stars.mjs --write   (rewrite the packet)
//   node docs/knowledge/research/supporting-stars-v1/assemble-supporting-stars.mjs --check   (exit 1 on drift)
// Assembly is not review: nothing here grants release (docs/tuvi/SUPPORTING_STAR_KNOWLEDGE_V1.md).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { getStarById } from '../../../../backend/src/engine/starCatalog.js';
import {
  SUPPORTING_LIBRARY_ID, SUPPORTING_LIBRARY_SCHEMA, SUPPORTING_STAR_IDS, buildSupportingPublicContent, canonicalJson, contentDigestOf
} from '../../../../backend/src/knowledge/stars/supportingStarContent.js';
import { sha256Hex } from '../../../../backend/src/knowledge/stars/starContent.js';

export const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../..');
export const PACKET_DIR = path.join(REPO_ROOT, 'docs/knowledge/research/supporting-stars-v1');
export const PACKET_FILE = path.join(PACKET_DIR, 'SUPPORTING_STARS.json');
export const EVIDENCE_FILE = path.join(PACKET_DIR, 'inputs/source-evidence.json');
export const EDITORIAL_FILE = path.join(PACKET_DIR, 'inputs/editorial-vi.json');
export const HASH_METHOD = 'UTF8 lines joined LF, no trailing newline; one-based inclusive';
export const EDITORIAL_METHOD = 'independent_wording_from_structured_facts';
// The existing non-granting research vocabulary; release is decided only by the review ledger.
export const RECORD_STATUS = Object.freeze({
  researchStorage: 'accepted_for_bounded_research_with_uncertainty', sourceReview: 'not_executed',
  runtimeApproval: 'not_requested', publicRelease: 'withheld_closed', interpretationStatus: 'unreviewed', secondReview: 'pending'
});
// Public alias names are Hán-Việt readings of the attested historical or spelling names.
export const ALIAS_NAME_VI = Object.freeze({ '天祿': 'Thiên Lộc', '羊刃': 'Dương Nhận', '左輔': 'Tả Phụ', 'Tả Phụ': 'Tả Phụ' });
// Vietnamese terms for the attested transformation (化氣) words.
export const TRANSFORMATION_TERM_VI = Object.freeze({ '刑': 'Hình', '忌': 'Kỵ' });

const linesOf = (file) => fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n').replace(/\n$/, '').split('\n');
const rel = (p) => p.split(path.sep).join('/');

export function assemble({ evidence, editorial, root = REPO_ROOT }) {
  const notes = [];
  const sourceFiles = {};
  const cache = {};
  for (const [key, src] of Object.entries(evidence.sources)) {
    const lines = linesOf(path.join(root, src.path));
    cache[key] = lines;
    sourceFiles[key] = { path: src.path, sourceId: src.sourceId, editionId: src.editionId ?? null, family: src.family, witnessKind: src.witnessKind, fileLfSha256: sha256Hex(lines.join('\n')) };
  }
  const loc = (l, where) => {
    const lines = cache[l.source];
    if (!lines) throw new Error(`${where}: unknown source ${l.source}`);
    if (!(l.startLine >= 1 && l.endLine >= l.startLine && l.endLine <= lines.length)) throw new Error(`${where}: range out of bounds`);
    return { source: l.source, startLine: l.startLine, endLine: l.endLine, lfSha256: sha256Hex(lines.slice(l.startLine - 1, l.endLine).join('\n')) };
  };
  const locs = (list, where) => (list || []).map((l) => loc(l, where));
  const editorialById = new Map(editorial.stars.map((s) => [s.starId, s]));
  const records = SUPPORTING_STAR_IDS.map((starId) => {
    const r = evidence.stars.find((s) => s.starId === starId);
    const e = editorialById.get(starId);
    if (!r || !e) throw new Error(`missing research or editorial for ${starId}`);
    const conf = r.confidenceSuggestion || {};
    const attributes = {};
    for (const [key, a] of Object.entries(r.attributes || {})) {
      const base = { parse: a.parse, confidence: a.parse === 'ambiguous' ? 'LOW' : (conf.attributes === 'LOW' ? 'LOW' : 'MEDIUM'), evidence: locs(a.evidence, `${starId}.${key}`) };
      if (key === 'element') attributes.element = { values: [...a.values], han: a.han, ...base };
      else if (key === 'dipper') attributes.dipper = { value: a.value, han: a.han, ...base };
      else if (key === 'transformation') {
        const termVi = TRANSFORMATION_TERM_VI[a.han];
        if (!termVi) throw new Error(`${starId}: no Vietnamese term for transformation ${a.han}`);
        attributes.transformation = { term: a.han, termVi, glossEn: a.glossEn, ...base };
      } else throw new Error(`${starId}: unknown attribute ${key}`);
    }
    const themeKeys = new Set(r.themes.map((t) => t.key));
    const conditionKeys = new Set((r.conditions || []).map((c) => c.key));
    const validMarker = (m) => m === 'classification' || Object.hasOwn(attributes, m)
      || (m.startsWith('theme:') && themeKeys.has(m.slice(6))) || (m.startsWith('condition:') && conditionKeys.has(m.slice(10)));
    const themes = r.themes.map((t) => {
      const labelVi = e.themeLabelsVi?.[t.key];
      if (typeof labelVi !== 'string') throw new Error(`${starId}: no editorial label for theme ${t.key}`);
      return {
        key: t.key, labelVi, glossEn: t.glossEn, polarity: t.polarity, conditional: t.conditional === true, conditionNoteEn: t.conditionNoteEn || null,
        sensitiveKind: t.sensitiveKind ?? null, strength: t.strength,
        confidence: t.strength === 'implied' || conf.themes === 'LOW' ? 'LOW' : 'MEDIUM', evidence: locs(t.evidence, `${starId}.theme.${t.key}`)
      };
    });
    const disputedReadings = (r.disputedReadings || []).map((d, i) => {
      const affects = (d.affects || []).filter(validMarker);
      if (affects.length !== (d.affects || []).length) notes.push(`NOTE ${starId}: dispute ${i} dropped unknown affects ${(d.affects || []).filter((m) => !validMarker(m)).join(', ')}`);
      return { topic: d.topic, state: d.state, alternatives: d.alternatives, affects, evidence: locs(d.evidence, `${starId}.dispute.${i}`) };
    });
    const c = r.classification;
    const editorialFields = Object.fromEntries(['overviewVi', 'favourableVi', 'unfavourableVi', 'conditionsVi', 'disputesVi', 'limitationsVi'].map((k) => [k, e[k]]));
    const record = {
      recordId: `${SUPPORTING_LIBRARY_ID}.${starId}`, starId, nameVi: getStarById(starId).displayName, nameHan: r.nameHan,
      sourceSpellings: r.sourceSpellings || [],
      aliases: (r.aliases || []).map((a) => {
        const name = ALIAS_NAME_VI[a.name];
        if (!name) throw new Error(`${starId}: no Hán-Việt reading for alias ${a.name}`);
        return { name, nameHan: /[㐀-鿿]/u.test(a.name) ? a.name : null, kind: a.kind, note: a.note, evidence: locs(a.evidence, `${starId}.alias`) };
      }),
      identity: { status: r.identity.status, note: r.identity.note, evidence: locs(r.identity.evidence, `${starId}.identity`) },
      // A group name is public only when a cited witness attests it; otherwise it stays in `traditionalGroupVi`.
      classification: {
        value: c.value, groupVi: c.groupAttested === false ? null : (c.groupVi ?? null), traditionalGroupVi: c.groupVi ?? null, groupAttested: c.groupAttested !== false,
        parse: c.parse, confidence: c.parse === 'ambiguous' || c.groupAttested === false || conf.classification === 'LOW' ? 'LOW' : 'MEDIUM',
        disputed: false, note: c.note, evidence: locs(c.evidence, `${starId}.classification`)
      },
      sourceFamilies: [],
      attributes, notRecorded: r.notRecorded || [], themes,
      conditions: (r.conditions || []).map((x) => ({ key: x.key, kind: x.kind, summaryEn: x.summaryEn, polarity: x.polarity, evidence: locs(x.evidence, `${starId}.condition.${x.key}`) })),
      disputedReadings,
      excludedScopes: (r.excludedScopes || []).map((x, i) => ({ kind: x.kind, evidence: [loc({ source: x.source ?? keyForPath(evidence, x.path), startLine: x.startLine, endLine: x.endLine }, `${starId}.excluded.${i}`)] })),
      gaps: r.gaps || [],
      // `revision` records corrections made after review by an editor who had the source lines in view.
      editorial: { ...editorialFields, method: EDITORIAL_METHOD, author: editorial.author, sourceTextVisibleToAuthor: false, version: editorial.version,
        ...(typeof e.revision === 'string' ? { revision: e.revision } : {}) },
      status: { ...RECORD_STATUS }
    };
    // Families actually cited by this record (duplicate transcriptions of one family are one family).
    const cited = new Set();
    JSON.stringify(record, (k, v) => { if (k === 'source' && typeof v === 'string') cited.add(v); return v; });
    record.sourceFamilies = [...new Set([...cited].map((k) => sourceFiles[k].family))].sort();
    record.editorialVersion = editorial.version;
    const projection = { ...record, editorial: undefined, themes: record.themes.map(({ labelVi, ...t }) => t), citedFiles: [...cited].sort().map((k) => sourceFiles[k].fileLfSha256) };
    delete projection.editorial;
    record.sourceRevision = sha256Hex(canonicalJson(projection));
    record.publicContent = buildSupportingPublicContent(record);
    record.contentDigest = contentDigestOf(record.publicContent);
    return record;
  });
  const packet = {
    schema: SUPPORTING_LIBRARY_SCHEMA, libraryId: SUPPORTING_LIBRARY_ID, version: 1,
    scope: 'General traditional knowledge for a cohort of supporting stars. No personalized reading; contextual statements are prose only.',
    hashMethod: HASH_METHOD,
    deferred: evidence.deferred, optionalDecisions: evidence.optionalDecisions,
    sourceFiles, records
  };
  return { packet, notes };
}

function keyForPath(evidence, p) {
  const key = Object.keys(evidence.sources).find((k) => evidence.sources[k].path === p);
  if (!key) throw new Error(`unknown source path ${p}`);
  return key;
}

export function assembleFromFiles(root = REPO_ROOT) {
  const evidence = JSON.parse(fs.readFileSync(EVIDENCE_FILE, 'utf8'));
  const editorial = JSON.parse(fs.readFileSync(EDITORIAL_FILE, 'utf8'));
  return assemble({ evidence, editorial, root });
}

export const serialize = (packet) => `${JSON.stringify(packet, null, 2)}\n`;

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { packet, notes } = assembleFromFiles();
  for (const n of notes) console.log(n);
  const text = serialize(packet);
  if (process.argv.includes('--write')) { fs.writeFileSync(PACKET_FILE, text); console.log(`wrote ${rel(path.relative(REPO_ROOT, PACKET_FILE))} (${packet.records.length} records)`); }
  else if (process.argv.includes('--check')) {
    const current = fs.existsSync(PACKET_FILE) ? fs.readFileSync(PACKET_FILE, 'utf8').replace(/\r\n/g, '\n') : null;
    if (current !== text) { console.error('FAIL SUPPORTING_STARS.json differs from a fresh assembly'); process.exit(1); }
    console.log('supporting-stars-v1 assembly matches');
  } else console.log(`${packet.records.length} records assembled (use --write or --check)`);
}
