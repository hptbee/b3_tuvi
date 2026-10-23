#!/usr/bin/env node
/** Tracked documentation inventory. Read-only source inspection; only writes the inventory. */
import { readFileSync, writeFileSync } from 'node:fs';
import { posix } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';

const repoRoot = fileURLToPath(new URL('..', import.meta.url));
const git = (...args) => execFileSync('git', args, { cwd: repoRoot, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
const args = process.argv.slice(2);
if (args.length && (args.length !== 2 || args[0] !== '--base')) throw new Error('Usage: node scripts/docs-inventory.mjs [--base <commit>]');
const baseline = git('rev-parse', args[1] || 'HEAD').trim();
const inventoryPath = 'docs/engineering/meta/DOCUMENTATION_INVENTORY.json';
const selected = p => p.startsWith('docs/') || /\.(md|mdx|rst)$/i.test(p);
const tracked = git('ls-files', '-z').split('\0').filter(Boolean).sort();
const paths = tracked.filter(selected);
const baselinePaths = git('ls-tree', '-r', '--name-only', '-z', baseline).split('\0').filter(Boolean).filter(selected);
const texts = new Map();
for (const p of tracked) {
  if (/\.(png|jpe?g|gif|pdf|woff2?|ico|svg|lock)$/i.test(p)) continue;
  try { const t = readFileSync(new URL(p, new URL('../', import.meta.url)), 'utf8'); if (!t.includes('\0')) texts.set(p, t); } catch { /* A staged deletion is absent from ls-files. */ }
}
const dates = new Map();
let date;
for (const line of git('log', '--format=DATE:%aI', '--name-only', baseline, '--', '.', ':(exclude)package-lock.json').split('\n')) {
  if (line.startsWith('DATE:')) date = line.slice(5);
  else if (line && !dates.has(line)) dates.set(line, date);
}
// The authoritative-location column is the ownership registry. Links in its
// Notes column are supporting examples/reports and must not become canonical.
const canonicalMapPath = 'docs/engineering/meta/CANONICAL_SOURCES.md';
const canonical = new Set(['README.md', 'AGENTS.md', canonicalMapPath, 'docs/engineering/meta/PATH_SENSITIVE_FILES.md']);
const canonicalDirectories = new Set();
for (const line of texts.get(canonicalMapPath).split('\n')) {
  if (!line.startsWith('|')) continue;
  const authoritativeLocation = line.split('|')[2] || '';
  for (const match of authoritativeLocation.matchAll(/\]\(([^)]+)\)/g)) {
    const link = match[1].split('#')[0];
    if (!link || /^[a-z]+:/i.test(link)) continue;
    const target = posix.normalize(posix.join(posix.dirname(canonicalMapPath), link));
    if (target.endsWith('/')) canonicalDirectories.add(target);
    else if (paths.includes(target)) canonical.add(target);
  }
}
const architecture = 'docs/architecture/ARCHITECTURAL_OVERVIEW.md';
const current = 'docs/planning/TUVI_ACTIVE_ROADMAP.md';
const research = 'docs/planning/ROADMAP_KNOWLEDGE_RESEARCH.md';
const policy = 'docs/DOCUMENTATION_POLICY.md';
const pathLocks = new Set(['docs/planning/AUTODEV_MASTER_PLAN_V2.md', 'docs/archive/planning/AUTODEV_MASTER_PLAN.md', 'docs/engineering/TEST_FIXTURES.md']);
const migration = JSON.parse(readFileSync(new URL('doc-path-migration-map.json', import.meta.url), 'utf8'));
const movedFrom = new Map(Object.entries(migration).filter(([,v]) => typeof v === 'string').map(([a,b]) => [b,a]));
// Exact resolved Markdown links and full repository path literals are evidence.
// Basename-only mentions are deliberately not claimed as known consumers.
const consumers = new Map(paths.map(p => [p, new Set()]));
const byBase = new Map();
for (const p of paths) { const b = posix.basename(p); if (!byBase.has(b)) byBase.set(b, []); byBase.get(b).push(p); }
for (const [source, text] of texts) {
  if (source === inventoryPath) continue; // An inventory listing is not an operational consumer.
  const candidates = new Set([...text.matchAll(/[A-Za-z0-9_.-]+\.[A-Za-z0-9]+/g)].map(m => m[0]));
  for (const base of candidates) for (const p of byBase.get(base) || []) {
    if (p !== source && p.includes('/') && text.includes(p)) consumers.get(p).add(source);
  }
  for (const m of text.matchAll(/\]\(<?([^\s)>]+)>?(?:\s+"[^"]*")?\)/g)) {
    let link = m[1].split('#')[0].split('?')[0];
    if (!link || /^[a-z]+:/i.test(link)) continue;
    try { link = decodeURIComponent(link); } catch { continue; }
    const resolved = posix.normalize(link.startsWith('/') ? link.slice(1) : posix.join(posix.dirname(source), link));
    if (resolved !== source) consumers.get(resolved)?.add(source);
  }
}
function category(p) {
  if (p.startsWith('docs/knowledge/')) return 'PROTECTED_RESEARCH';
  if (p.startsWith('docs/archive/')) return 'ARCHIVE';
  if (p.startsWith('docs/planning/')) return 'PLANNING';
  if (p.startsWith('docs/architecture/')) return 'ARCHITECTURE';
  if (p.startsWith('docs/engineering/meta/')) return 'DOCUMENTATION_GOVERNANCE';
  if (p.startsWith('docs/engineering/quality/')) return 'QUALITY';
  if (p.startsWith('docs/engineering/')) return 'ENGINEERING';
  if (p.startsWith('docs/tuvi/')) return 'TUVI_DOMAIN';
  if (p.startsWith('docs/numerology/')) return 'NUMEROLOGY_DOMAIN';
  if (p.startsWith('frontend/')) return 'FRONTEND';
  if (p.startsWith('backend/')) return 'BACKEND';
  if (/^(rules|\.cursor|\.b3|\.agents)\//.test(p) || p === 'AGENTS.md') return 'AGENT_INSTRUCTIONS';
  return 'REPOSITORY_NAVIGATION';
}
function owner(p, cat) {
  if (canonical.has(p)) return [p];
  if (cat === 'PROTECTED_RESEARCH') return [research, 'docs/tuvi/KNOWLEDGE_CLAIM_MODEL.md'];
  if (cat === 'PLANNING') return [current, research, 'docs/planning/AUTODEV_MASTER_PLAN_V2.md'];
  if (cat === 'FRONTEND' || cat === 'BACKEND') return [architecture, 'docs/engineering/PUBLIC_API_CONTRACT_V1.md'];
  if (cat === 'NUMEROLOGY_DOMAIN') return ['docs/numerology/FORMULA_SPEC.md', 'docs/numerology/API_CONTRACT.md'];
  if (cat === 'TUVI_DOMAIN') return ['docs/tuvi/DOMAIN_KNOWLEDGE.md', 'docs/tuvi/ENGINE_CALENDAR_CONVENTIONS.md'];
  if (cat === 'QUALITY') return ['docs/engineering/quality/TEST_STRATEGY.md', ...[...canonicalDirectories].filter(dir => p.startsWith(dir))];
  if (cat === 'AGENT_INSTRUCTIONS') return ['AGENTS.md', 'docs/engineering/AGENT_ENGINEERING.md'];
  return [policy, 'docs/engineering/meta/CANONICAL_SOURCES.md'];
}
const changed = new Set(git('diff', '--name-only', baseline, '--').trim().split('\n').filter(Boolean));
const duplicateGroups = [
  ['README.md', 'docs/README.md', current],
  ['docs/engineering/AI_CONTEXT.md', architecture],
  ['docs/planning/ROADMAP_SPRINT_9_14.md', current, research],
];
const items = paths.map(p => {
  const cat = category(p), text = texts.get(p) || '';
  const heading = text.match(/^#\s+(.+)$/m)?.[1]?.replace(/\r$/, '');
  const frozen = cat === 'PROTECTED_RESEARCH';
  const historical = cat === 'ARCHIVE' || /(?:_REPORT|_AUDIT|_VALIDATION|_HANDOFF)\.md$/.test(p) || /\/ROADMAP_SPRINT_9_14\.md$/.test(p);
  const refs = [...consumers.get(p)].sort();
  const executable = refs.filter(x => /^(backend|frontend)\/.*\.(?:[cm]?js|tsx?|json)$/.test(x));
  const locks = frozen ? ['Protected docs/knowledge/**; source/provenance/review graph may reference relative paths.'] :
    pathLocks.has(p) || p.startsWith('docs/archive/sprints/tuvi/sprint-9/') ? ['Explicit stable-path contract in PATH_SENSITIVE_FILES.md.'] :
    executable.length ? ['Application/test path consumer; inspect before any relocation.'] : [];
  const moved = movedFrom.get(p);
  return {
    path: p, purpose: heading || `${posix.basename(p)}: ${frozen ? 'protected source, research or review artifact' : 'supporting repository artifact'}`,
    category: cat, authority: canonical.has(p) ? 'CANONICAL' : 'SUPPORTING',
    lastMeaningfulUpdate: { date: dates.get(p) || dates.get(moved) || null, basis: 'Baseline Git author date of last path change; proxy only, not an assertion of semantic review.' },
    lifecycle: frozen ? 'PROTECTED_EVIDENCE' : historical ? 'HISTORICAL' : 'CURRENT_REFERENCE',
    possibleDuplicates: duplicateGroups.filter(g => g.includes(p)).flatMap(g => g.filter(x => x !== p)),
    sourceOfTruthReferences: owner(p, cat), knownConsumers: refs,
    pathSensitivity: { protected: frozen, stablePath: locks.length > 0, reasons: locks },
    action: moved && !baselinePaths.includes(p) ? 'ARCHIVE' : changed.has(p) ? 'UPDATE' : 'KEEP',
    rationale: frozen ? 'Retain byte-for-byte; improve discovery only through indexes outside protected tree.' :
      moved && !baselinePaths.includes(p) ? `Completed report archived from ${moved}; retain unique dated evidence.` :
      changed.has(p) ? 'Update current navigation, contract status or documentation governance in place.' :
      locks.length ? 'Preserve existing path and its consumers.' : historical ? 'Retain dated context; historical status is not a current feature claim.' : 'Retain supporting reference; no proven redundant content deletion.',
    ...(moved && !baselinePaths.includes(p) ? { previousPath: moved } : {}),
  };
});
function metrics(list) {
  const md = list.filter(p => /\.md$/i.test(p));
  return { trackedMarkdown: md.length, archivedMarkdown: md.filter(p => p.startsWith('docs/archive/')).length,
    markdownOutsideArchive: md.filter(p => !p.startsWith('docs/archive/')).length,
    protectedKnowledgeArtifacts: list.filter(p => p.startsWith('docs/knowledge/')).length };
}
const result = { schemaVersion: 2, baseline, canonicalAuthorityMethod: 'Tracked documentation targets (including protected JSON) in CANONICAL_SOURCES.md authoritative-location column; directory owners remain collections, not blanket canonical status for every child. Root README/AGENTS and metadata ownership controls are deliberate entrypoint exceptions.', canonicalDirectories: [...canonicalDirectories].sort(), scope: 'All tracked docs/** artifacts and tracked Markdown/MDX/RST in every repository root; local/untracked dependencies excluded.',
  dateMethod: 'Last baseline Git author date for each path (renames use migration source); content changes in this refactor identified separately by action UPDATE.',
  consumerMethod: 'Exact repository path literals and resolved inline Markdown links in tracked UTF-8 text. Does not establish external, dynamic, fragment or basename-only consumer completeness; relocation additionally requires focused reference audit.',
  metricsDefinition: 'Physical Markdown location counts; markdownOutsideArchive includes protected evidence and historical records intentionally retained at stable paths, and is not a count of active specifications.',
  before: metrics(baselinePaths), after: metrics(paths), count: items.length, items };
// One JSON record per line keeps the complete per-file audit reviewable without a 100k-line pretty-print diff.
const header = JSON.stringify(Object.fromEntries(Object.entries(result).filter(([key]) => key !== 'items')), null, 2);
const output = header.slice(0, -2) + ',\n  \"items\": [\n' + items.map(item => '    ' + JSON.stringify(item)).join(',\n') + '\n  ]\n}\n';
writeFileSync(new URL('../' + inventoryPath, import.meta.url), output);
console.log(JSON.stringify({ count: items.length, before: result.before, after: result.after }));
