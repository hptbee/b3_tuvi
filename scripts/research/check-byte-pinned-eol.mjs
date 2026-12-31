// Verify tracked byte-sensitive references and portable checkout policy once per CI run.
// FULL_FILE_BYTES is not LF_SPAN: never normalize bytes before comparing a declared SHA.
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const sha = b => createHash('sha256').update(b).digest('hex');
const MAX = 64 * 1024 * 1024;
const rootHere = path.resolve(fileURLToPath(new URL('../../', import.meta.url)));
const explicitLf = [
  'backend/src/numerology/data/catalog.vi.json',
  'backend/src/numerology/data/stageCopy.vi.json',
  'backend/src/numerology/data/sources.json',
  'docs/engineering/classical-source-research/historical-editions-witness-v1/edition-witness-matrix.json',
  'docs/engineering/classical-source-research/historical-editions-witness-v1/primary-passage-collations.json',
  'docs/engineering/classical-source-research/historical-editions-witness-v1/README.md',
];

export function checkBytePinnedEol(root, extraLf = explicitLf) {
  const git = (args, input) => execFileSync('git', args, { cwd: root, input, maxBuffer: MAX, stdio: ['pipe', 'pipe', 'pipe'] });
  const paths = new Set(git(['ls-files', '-z']).toString('utf8').split('\0').filter(Boolean));
  const refs = new Map(), problems = [];
  const add = (f, pin, source) => {
    if (typeof f !== 'string' || !paths.has(f) || path.isAbsolute(f) || f.split('/').some(x => x === '..' || x === '.')) {
      problems.push(`${source}: untracked or invalid byte-pinned path`); return;
    }
    if (pin !== null && (typeof pin !== 'string' || !/^[a-f0-9]{64}$/.test(pin))) {
      problems.push(`${source}: invalid exact SHA-256 for ${f}`); return;
    }
    if (!refs.has(f)) refs.set(f, []);
    refs.get(f).push({ pin, source });
  };
  function visit(value, source) {
    if (value === null || typeof value !== 'object') return;
    if (value.hashMethod === 'FULL_FILE_BYTES') {
      if (typeof value.sha256 !== 'string' || !/^[a-f0-9]{64}$/.test(value.sha256)) problems.push(source + ': invalid FULL_FILE_BYTES SHA-256');
      else add(value.path, value.sha256, source);
    }
    for (const v of Object.values(value)) visit(v, source);
  }
  // Git grep limits parsing to tracked JSON documents carrying the exact contract marker.
  let candidates = [];
  try { candidates = git(['grep', '-l', '-z', '-F', 'FULL_FILE_BYTES', '--', '*.json']).toString('utf8').split('\0').filter(Boolean); }
  catch (e) { if (e.status !== 1) throw e; }
  for (const f of candidates) {
    try { visit(JSON.parse(fs.readFileSync(path.join(root, f), 'utf8')), f); }
    catch { problems.push(`${f}: unreadable or malformed byte-reference JSON`); }
  }
  // These have explicit LF contracts in the numerology reviewed-content and
  // historical-edition validators, which continue to own their approved SHA checks.
  for (const f of extraLf) add(f, null, 'explicit LF contract');
  const attrs = new Map();
  if (refs.size) {
    const fields = git(['check-attr', '-z', '--stdin', 'text', 'eol'], Buffer.from([...refs.keys()].join('\0') + '\0')).toString('utf8').split('\0');
    for (let i = 0; i + 2 < fields.length - 1; i += 3) {
      const [name, key, value] = fields.slice(i, i + 3);
      if (!attrs.has(name)) attrs.set(name, {});
      attrs.get(name)[key] = value;
    }
  }
  for (const [f, records] of refs) {
    let bytes;
    try {
      const target = path.join(root, f);
      if (!fs.lstatSync(target).isFile() || fs.realpathSync(target) !== path.join(fs.realpathSync(root), f)) throw Error();
      bytes = fs.readFileSync(target);
    } catch { problems.push(`${f}: unreadable or nonregular byte-pinned input`); continue; }
    const digest = sha(bytes), text = bytes.toString('utf8');
    for (const { pin, source } of records) if (pin !== null && digest !== pin) problems.push(`${f}: exact SHA mismatch (${source})`);
    const attr = attrs.get(f) ?? {};
    const readableText = !bytes.includes(0) && Buffer.from(text, 'utf8').equals(bytes);
    const requiresLf = records.some(r => r.pin === null);
    const isLfText = readableText && !text.includes('\r');
    if (requiresLf && !isLfText) problems.push(`${f}: expected LF text`);
    if (isLfText && (text.includes('\n') || requiresLf)) {
      const explicitRaw = attr.text === 'unset' && attr.eol === 'unspecified';
      const explicitEol = attr.eol === 'lf' && attr.text !== 'unset';
      if (!explicitRaw && !explicitEol) problems.push(`${f}: missing or conflicting LF byte checkout policy (text=${attr.text}, eol=${attr.eol})`);
    } else if (!isLfText && (attr.text !== 'unset' || attr.eol !== 'unspecified')) {
      problems.push(`${f}: non-LF raw bytes require explicit -text without conflicting eol`);
    }
  }
  return { paths: refs.size, references: [...refs.values()].reduce((n, r) => n + r.length, 0), problems };
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const result = checkBytePinnedEol(rootHere);
  console.log(JSON.stringify(result, null, 2));
  if (result.problems.length) process.exitCode = 1;
}
