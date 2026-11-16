// Builds the Tử Tức Cự Môn successor packet (P2:cu_mon:tu_tuc:2) from units.src.mjs, witness-inputs.json and the pinned J2 text
// (../v3-p2-palace-units-lib/lib.mjs buildPacket), then applies the decision gate: the unit names MDC-P2SETS/1 keys, so it is
// READY_PENDING_DECISION with the exact sorted keys (requires-closure included). Every verified line label (LINE_CHECKS) is re-checked
// against the pinned text, so an off-by-two label fails the build.
//   node docs/knowledge/research/v3-p2-tu-tuc-cu-mon-successor/build-units.mjs --check | --write
// --write refuses to rewrite a packet listed in FROZEN.sha256.json (add-only; a change needs a new successor directory).
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { buildPacket, loadSource } from '../v3-p2-palace-units-lib/lib.mjs';
import { UNITS, NOT_AUTHORED, PALACE, FILE, LINE_CHECKS } from './units.src.mjs';
const here = p => fileURLToPath(new URL(p, import.meta.url));
const ROOT = here('../../../../');
export const REACHABLE = ['MDC-P2SETS/1#P2-JI', 'MDC-P2SETS/1#P2-SISHA', 'MDC-P2SETS/1#P2-SHA', 'MDC-P2SETS/1#P2-XIANGSHENG-ZHI', 'MDC-P2SETS/1#P2-HAO',
    'MDC-P2SETS/1#P2-KONG', 'MDC-P2SETS/1#P2-KIAN', 'MDC-P2SETS/1#P2-J2-604', 'MDC-P2SETS/1#P2-RECIPROCAL', 'MDC-D3/1#L-10'];
const REQUIRES = { 'MDC-P2SETS/1#P2-JI': ['MDC-P2SETS/1#P2-KIAN'], 'MDC-P2SETS/1#P2-SHA': ['MDC-P2SETS/1#P2-SISHA'] };
export function closeBlockers(keys) {
    const out = new Set(keys);
    for (const k of keys) for (const r of REQUIRES[k] ?? []) out.add(r);
    if ([...out].some(k => !REACHABLE.includes(k))) throw Error('DECISION_KEY_NOT_REACHABLE');
    return [...out].sort();
}
export function checkLines() {
    const lines = loadSource(ROOT);
    for (const [n, frag] of Object.entries(LINE_CHECKS)) if (!lines[Number(n) - 1]?.startsWith(frag)) throw Error(`LINE_LABEL_MISMATCH:J2:${n}`);
    for (const u of UNITS) for (const a of u.arms) for (const n of a.lines) if (!Object.hasOwn(LINE_CHECKS, n)) throw Error(`LINE_NOT_VERIFIED:J2:${n}`);
}
const ABOUT = 'Tử Tức (子女宮) Cự Môn successor: NEW unit P2:cu_mon:tu_tuc:2 for the pair sub-clause 天機同一人，有吉星同二人加空劫全無 of the Cự Môn entry J2:617 '
    + '(P2-JI 吉星 three-way rule, P2-KIAN tail zone, P2-KONG 空劫, P2-J2-604 notice), with the co-host Thiên Cơ tail J2:607 and the CO-1 arm J2:627; '
    + 'J2:601 (OD-H5-SCOPE-01, T-D) and J2:604 (P2-J2-604) are presentation notices. The released P2:cu_mon:tu_tuc:1 is not edited. No brightness leaf. '
    + 'AI domain research by Claude (claude-opus-5-5); not a human, expert or owner decision; not a release.';
export function build() {
    checkLines();
    const inputs = existsSync(here('witness-inputs.json')) ? JSON.parse(readFileSync(here('witness-inputs.json'), 'utf8')) : { cases: [] };
    const packet = buildPacket({ root: ROOT, schema: 'b3.p2-palace-units/1', palace: PALACE, about: ABOUT, units: UNITS, notAuthored: NOT_AUTHORED, witnessCases: inputs.cases });
    for (const u of packet.units) {
        const keys = UNITS.find(x => x.id === u.unitId).keys;
        u.encodeStatus = 'READY_PENDING_DECISION'; u.blockers = closeBlockers(keys);
        for (const w of u.witnesses) w.registeredToday = inputs.cases.find(c => c.unitId === u.unitId && c.role === w.role).registeredToday;
    }
    return { [FILE]: packet };
}
export const texts = () => Object.fromEntries(Object.entries(build()).map(([f, p]) => [f, JSON.stringify(p, null, 2) + '\n']));
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
    const mode = process.argv[2];
    if (!['--check', '--write'].includes(mode)) { console.error('Use --check or --write'); process.exit(2); }
    const frozen = existsSync(here('FROZEN.sha256.json')) ? JSON.parse(readFileSync(here('FROZEN.sha256.json'), 'utf8')).files : {};
    let stale = 0;
    for (const [f, t] of Object.entries(texts())) {
        const cur = existsSync(here(f)) ? readFileSync(here(f), 'utf8').replaceAll('\r\n', '\n') : null;
        if (mode === '--write') {
            if (cur !== null && cur !== t && Object.keys(frozen).some(p => p.endsWith('/' + f))) { console.error(`CM2_FROZEN ${f}: refusing to rewrite a frozen packet`); process.exit(1); }
            writeFileSync(here(f), t);
        } else if (cur !== t) { console.error(`CM2_UNITS_STALE ${f}`); stale++; }
        const p = JSON.parse(t); console.log(`${f} ${mode === '--write' ? 'written' : 'checked'}: ${p.counts.units} units, ${p.counts.witnesses} witnesses`);
    }
    if (stale) process.exit(1);
}
