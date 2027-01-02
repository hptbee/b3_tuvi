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
  // Wave 26 archive --check contracts compare exact JSON.stringify(...)+LF.
  // Accepted fd2e436a archive SHA-256 pins (unchanged, checked by archive replay):
  'docs/engineering/research-wave26/formation-lifecycle-and-pilots/fd-p3-28-release-ready-handoff.v1.json', // dd743430e55be7cd2643b5825ef119dfa78d304c85545def185caa855814f19c
  'docs/engineering/research-wave26/formation-lifecycle-and-pilots/tier1-d2p3-and-tier2-w1-cohorts.v1.json', // 404f8d0d26cd337ff8e5d05ff034ebb78b7ac0c99e49c80afbf4bd1135420fa1
  'docs/engineering/research-wave26/formation-lifecycle-and-pilots/wave26-formation-lifecycle-and-pilots.v1.json', // d96cbe79c1c9c4c5677b656a13656a3ac853b7887f157becb80b4dda554dd7b5
  'docs/engineering/research-wave26/controlled-synthesis-and-handoffs/wave26-controlled-synthesis-and-golden.v1.json', // 139ff566d7b70f391d662fa1628c6f53cf17a334df2b14ae9ae1940451244bde
];

export function checkBytePinnedEol(root, extraLf = explicitLf) {
  const redirectKeys = new Set(['GIT_GRAFT_FILE','GIT_DIR','GIT_COMMON_DIR','GIT_WORK_TREE','GIT_INDEX_FILE','GIT_OBJECT_DIRECTORY','GIT_ALTERNATE_OBJECT_DIRECTORIES','GIT_REPLACE_REF_BASE']);
  if (Object.keys(process.env).some(k => redirectKeys.has(k.toUpperCase()) && process.env[k]))
    throw new Error('Git environment redirects repository, index or graft ancestry');
  // Evaluate repository-owned policy, not machine-specific global/system rules.
  const git = (args, input) => execFileSync('git', ['-c', `core.attributesFile=${process.platform === 'win32' ? 'NUL' : '/dev/null'}`, ...args], {
    cwd: root, input, maxBuffer: MAX, stdio: ['pipe', 'pipe', 'pipe'], env: {...process.env, GIT_ATTR_NOSYSTEM: '1'}
  });
  const paths = new Set(git(['ls-files', '-z']).toString('utf8').split('\0').filter(Boolean));
  const refs = new Map(), problems = [];
  const common = git(['rev-parse', '--path-format=absolute', '--git-common-dir']).toString('utf8').trim();
  if (!path.isAbsolute(common)) throw Error('Git common directory unavailable');
  try {
    fs.lstatSync(path.join(common, 'info', 'attributes'));
    problems.push('local Git info/attributes cannot authorize portable checkout policy');
  } catch (e) { if (e.code !== 'ENOENT') throw e; }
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
  const grep = (cached) => {
    // The value or key may be Unicode-escaped in valid JSON; parse those
    // candidates as well rather than relying on the literal marker only.
    try { return git(['grep', ...(cached ? ['--cached'] : []), '-l', '-z', '-F', '-e', 'FULL_FILE_BYTES', '-e', '\\u', '--', '*.json']).toString('utf8').split('\0').filter(Boolean); }
    catch (e) { if (e.status !== 1) throw e; return []; }
  };
  candidates = [...new Set([...grep(false), ...grep(true)])];
  for (const f of candidates) {
    try {
      const target = path.join(root, f);
      if (!fs.lstatSync(target).isFile() || fs.realpathSync(target) !== path.join(fs.realpathSync(root), f)) throw Error();
      const local = fs.readFileSync(target, 'utf8');
      const indexed = git(['show', `:${f}`]).toString('utf8');
      const left = JSON.parse(indexed), right = JSON.parse(local);
      // Stage/working tree may disagree (e.g. staged raw reference hidden by
      // unstaged {}). Reject drift and inspect both, never silently lose pins.
      if (indexed.replace(/\r\n/g, '\n') !== local.replace(/\r\n/g, '\n')) {
        problems.push(`${f}: byte-reference JSON differs between index and working tree`);
        visit(left, `${f} (index)`);
        visit(right, `${f} (working tree)`);
      } else visit(right, f);
    } catch { problems.push(`${f}: unreadable or malformed byte-reference JSON`); }
  }
  // These have explicit LF contracts in the numerology reviewed-content and
  // historical-edition and exact Wave 26 archive validators, which continue to own their SHA checks.
  for (const f of extraLf) add(f, null, 'explicit LF contract');
  function loadAttrs(cached) {
    const attrs = new Map();
    if (refs.size) {
      const fields = git(['check-attr', ...(cached ? ['--cached'] : []), '-z', '--stdin', 'text', 'eol'], Buffer.from([...refs.keys()].join('\0') + '\0')).toString('utf8').split('\0');
      for (let i = 0; i + 2 < fields.length - 1; i += 3) {
        const [name, key, value] = fields.slice(i, i + 3);
        if (!attrs.has(name)) attrs.set(name, {});
        attrs.get(name)[key] = value;
      }
    }
    return attrs;
  }
  const workAttrs = loadAttrs(false), indexAttrs = loadAttrs(true);
  for (const [f, records] of refs) {
    let bytes;
    try {
      const target = path.join(root, f);
      if (!fs.lstatSync(target).isFile() || fs.realpathSync(target) !== path.join(fs.realpathSync(root), f)) throw Error();
      bytes = fs.readFileSync(target);
    } catch { problems.push(`${f}: unreadable or nonregular byte-pinned input`); continue; }
    const digest = sha(bytes), text = bytes.toString('utf8');
    for (const { pin, source } of records) if (pin !== null && digest !== pin) problems.push(`${f}: exact SHA mismatch (${source})`);
    const attr = workAttrs.get(f) ?? {}, indexed = indexAttrs.get(f) ?? {};
    if (attr.text !== indexed.text || attr.eol !== indexed.eol)
      problems.push(`${f}: effective EOL attrs differ between index and working tree`);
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
