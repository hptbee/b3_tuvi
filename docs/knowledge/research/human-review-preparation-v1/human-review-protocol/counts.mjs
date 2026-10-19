// Read-only self-check for human-review-protocol/ (R9). Exits non-zero on any problem.
// Checks: every template in PROTOCOL.json exists (md + json); JSON skeletons parse, match their
// template id and carry every required field; no approval-like key is true; no signature or date
// holds a non-placeholder value; files are LF with a trailing newline; no forbidden file names.
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(fileURLToPath(import.meta.url));
const problems = [];
const read = (p) => readFileSync(join(root, p), 'utf8');

const walk = (dir) => readdirSync(dir).flatMap((n) => {
  const p = join(dir, n);
  return statSync(p).isDirectory() ? walk(p) : [p];
});
const files = walk(root).map((p) => relative(root, p).split('\\').join('/'));

for (const f of files) {
  const base = f.split('/').pop();
  if (/^validate.*\.mjs$/.test(base) || /\.test\.mjs$/.test(base)) problems.push(`forbidden file name: ${f}`);
  const text = read(f);
  if (text.includes('\r')) problems.push(`CR found: ${f}`);
  if (!text.endsWith('\n')) problems.push(`no trailing newline: ${f}`);
}

const protocol = JSON.parse(read('PROTOCOL.json'));
const isPlaceholder = (v) => v === null || v === '' || (typeof v === 'string' && /^<to be filled by [^>]+>$/.test(v));
const APPROVAL_KEY = /(approv|verif|authori[sz]|grant|met$|^met|signed|released|quorumMet)/i;
const DATE = /\b\d{4}-\d{2}-\d{2}\b/;

const has = (obj, path) => {
  let cur = obj;
  for (const k of path.split('.')) {
    if (cur === null || typeof cur !== 'object' || !(k in cur)) return false;
    cur = cur[k];
  }
  return true;
};

const scan = (node, path, tplId) => {
  if (Array.isArray(node)) { node.forEach((v, i) => scan(v, `${path}[${i}]`, tplId)); return; }
  if (node && typeof node === 'object') {
    for (const [k, v] of Object.entries(node)) {
      const p = path ? `${path}.${k}` : k;
      if (v === true) problems.push(`${tplId}: ${p} is true (templates hold no true values)`);
      if (APPROVAL_KEY.test(k) && v !== null && v !== false && !(typeof v === 'object') && !isPlaceholder(v)) {
        problems.push(`${tplId}: approval-like key ${p} has a value`);
      }
      if (k === 'signature' && v && typeof v === 'object') {
        for (const [sk, sv] of Object.entries(v)) if (!isPlaceholder(sv)) problems.push(`${tplId}: ${p}.${sk} is not a placeholder`);
      }
      if (/(At|Date|From)$/.test(k) && !isPlaceholder(v)) problems.push(`${tplId}: ${p} is not a placeholder`);
      scan(v, p, tplId);
    }
    return;
  }
  if (typeof node === 'string' && DATE.test(node)) problems.push(`${tplId}: ${path} contains a date`);
};

const ids = new Set();
for (const t of protocol.templates) {
  if (ids.has(t.id)) problems.push(`duplicate template id ${t.id}`);
  ids.add(t.id);
  for (const p of [t.markdown, t.json]) if (!files.includes(p)) problems.push(`${t.id}: missing ${p}`);
  if (!files.includes(t.json)) continue;
  let obj;
  try { obj = JSON.parse(read(t.json)); } catch (e) { problems.push(`${t.id}: JSON parse error ${e.message}`); continue; }
  if (obj.templateId !== t.id) problems.push(`${t.id}: templateId mismatch (${obj.templateId})`);
  if (obj.recordStatus !== 'BLANK_TEMPLATE') problems.push(`${t.id}: recordStatus is not BLANK_TEMPLATE`);
  for (const f of t.requiredFields) if (!has(obj, f)) problems.push(`${t.id}: missing required field ${f}`);
  const dna = obj.doesNotAuthorize || {};
  for (const k of ['runtimeUse', 'publicRelease', 'engineeringBinding', 'sourceReviewGateMet']) {
    if (dna[k] !== false) problems.push(`${t.id}: doesNotAuthorize.${k} must be false`);
  }
  scan(obj, '', t.id);
  if (files.includes(t.markdown)) {
    const md = read(t.markdown);
    if (!md.startsWith(`# ${t.id} `)) problems.push(`${t.id}: markdown title does not start with the template id`);
    if (/\b(approved|verified|MET)\s*[:=]\s*(true|yes)\b/i.test(md)) problems.push(`${t.id}: markdown contains an approval value`);
    if (DATE.test(md)) problems.push(`${t.id}: markdown contains a date`);
  }
}

for (const s of protocol.steps) if (s.template && !ids.has(s.template)) problems.push(`step ${s.id}: unknown template ${s.template}`);
const states = new Set(protocol.workflowStates);
const contract = read('../CONTRACT.md');
for (const s of states) if (!contract.includes(`\`${s}\``)) problems.push(`state ${s} not in CONTRACT.md`);
for (const l of protocol.layers) if (l.id.startsWith('L6') && l.template !== null) problems.push('L6 must have no template');

const templateFilesOnDisk = files.filter((f) => f.startsWith('templates/'));
const listed = new Set(protocol.templates.flatMap((t) => [t.markdown, t.json]));
for (const f of templateFilesOnDisk) if (!listed.has(f)) problems.push(`unlisted template file ${f}`);

const result = {
  templates: protocol.templates.length,
  templateFiles: templateFilesOnDisk.length,
  roles: protocol.roles.length,
  layers: protocol.layers.length,
  steps: protocol.steps.length,
  independenceRules: protocol.independenceRules.length,
  proposedRules: protocol.independenceRules.filter((r) => r.basis.startsWith('PROPOSED')).length,
  problems
};
console.log(JSON.stringify(result, null, 2));
process.exit(problems.length ? 1 : 0);
