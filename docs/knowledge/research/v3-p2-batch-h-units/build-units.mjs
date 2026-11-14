// Builds the two batch-H packets (one per function palace) from units.src.mjs, witness-inputs.json and the pinned J2 text
// (../v3-p2-palace-units-lib/lib.mjs buildPacket), then applies the decision gate: a unit that names a MDC-P2SETS/1 key is
// READY_PENDING_DECISION with the exact sorted keys (requires-closure included); a presence-only unit stays READY with no blockers.
//   node docs/knowledge/research/v3-p2-batch-h-units/build-units.mjs --check | --write
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { buildPacket } from '../v3-p2-palace-units-lib/lib.mjs';
import { UNITS, NOT_AUTHORED, PALACES } from './units.src.mjs';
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
const ABOUT = {
    phu_mau: 'Phụ Mẫu (父母宮) batch H: the Thiên Đồng pair clause of the Thái Âm entry J2:828 (天同同極美, the last clause of the line) with the host limb 加羊陀火鈴克母，不然過房棄祖, the co-host Thiên Đồng limbs 加四殺重拜父母 (P2-SISHA) and 加羊陀火鈴空劫父母不全 (J2:825) and the CO-1 / own-entry arms J2:836-845; J2:818 (OD-H5-SCOPE-01, P-D) is a presentation notice. Palace-family encoding of the clause of the frozen REF001 unit P2:thai_am:phu_mau:5 (not edited, not registered).',
    tu_tuc: 'Tử Tức (子女宮) batch H: the Thái Âm pair clause of the Thiên Cơ entry J2:607 (太陰同二三人) with the directly following host tail 加羊陀火鈴空劫全無子, the co-host Thái Âm tail 加羊陀火鈴空劫子少 and grade-keyed limb 陷宮有克 (J2:615, R-GRADE gate at Dần) and the CO-1 / own-entry arms J2:623-630; J2:601 (OD-H5-SCOPE-01, T-D) and J2:604 (P2-J2-604, luminary arm: Thái Âm in Tử Tức) are presentation notices. Palace-family encoding of the clause of the frozen REF001 unit P2:thien_co:tu_tuc:5 (not edited, not registered).',
};
const SUFFIX = ' No brightness leaf. AI domain research by Claude (claude-opus-5-5); not a human, expert or owner decision; not a release.';
export function build() {
    const inputs = existsSync(here('witness-inputs.json')) ? JSON.parse(readFileSync(here('witness-inputs.json'), 'utf8')) : { cases: [] };
    return Object.fromEntries(Object.entries(PALACES).map(([palace, cfg]) => {
        const packet = buildPacket({ root: ROOT, schema: 'b3.p2-palace-units/1', palace, about: ABOUT[palace] + SUFFIX,
            units: UNITS.filter(u => u.palace === palace), notAuthored: NOT_AUTHORED.filter(n => n.palace === palace), witnessCases: inputs.cases });
        for (const u of packet.units) {
            const keys = UNITS.find(x => x.id === u.unitId).keys;
            if (keys.length) { u.encodeStatus = 'READY_PENDING_DECISION'; u.blockers = closeBlockers(keys); }
            for (const w of u.witnesses) w.registeredToday = inputs.cases.find(c => c.unitId === u.unitId && c.role === w.role).registeredToday;
        }
        return [cfg.file, packet];
    }));
}
const texts = () => Object.fromEntries(Object.entries(build()).map(([f, p]) => [f, JSON.stringify(p, null, 2) + '\n']));
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
    const mode = process.argv[2];
    if (!['--check', '--write'].includes(mode)) { console.error('Use --check or --write'); process.exit(2); }
    let stale = 0;
    for (const [f, t] of Object.entries(texts())) {
        if (mode === '--write') writeFileSync(here(f), t);
        else if (!existsSync(here(f)) || readFileSync(here(f), 'utf8').replaceAll('\r\n', '\n') !== t) { console.error(`BATCH_H_UNITS_STALE ${f}`); stale++; }
        const p = JSON.parse(t); console.log(`${f} ${mode === '--write' ? 'written' : 'checked'}: ${p.counts.units} units, ${p.counts.witnesses} witnesses`);
    }
    if (stale) process.exit(1);
}
