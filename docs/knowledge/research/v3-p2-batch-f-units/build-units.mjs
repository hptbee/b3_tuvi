// Builds the five batch-F packets (one per function palace) from units.src.mjs, witness-inputs.json and the pinned J2 text
// (../v3-p2-palace-units-lib/lib.mjs buildPacket), then applies the decision gate: a unit that names a MDC-P2SETS/1 key is
// READY_PENDING_DECISION with the exact sorted keys (requires-closure included); a presence-only unit stays READY with no blockers.
//   node docs/knowledge/research/v3-p2-batch-f-units/build-units.mjs --check | --write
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
    phu_mau: 'Phụ Mẫu (父母宮) batch F: two pair clauses of the Thiên Đồng entry J2:825 (太陰同, 天梁同) with the entry tails 加四殺 (P2-SISHA) / 加羊陀火鈴空劫, the co-host tails, the CO-1 / own-entry arms J2:836-845 and a branch-keyed R-GRADE arm for the co-host Thiên Lương 陷地 opening; J2:818 (OD-H5-SCOPE-01, P-D) is the presentation notice.',
    phuc_duc: 'Phúc Đức (福德宮) batch F: two pair clauses of the Vũ Khúc entry J2:794 (破軍同, 天相同) with the entry tails 見火鈴星 (P2-KIAN) / 加羊陀, the co-host tails and the CO-1 / own-entry arms J2:806-814.',
    tai_bach: 'Tài Bạch (財帛宮) batch F: two pair clauses of the Vũ Khúc entry J2:639 (七殺同, 貪狼同) with the entry tail 加羊陀火鈴不聚極怕空亡 (空亡 = 地空, P2-KONG) and the CO-1 / own-entry arms J2:653-661.',
    phu_the: 'Phu Thê (夫妻宮) batch F: the solo opening of the Tham Lang entry J2:586 (with a branch-keyed R-GRADE arm for 入廟宜遲娶) and its Liêm Trinh pair clause, the entry tail 加羊陀火鈴主生離 and the CO-1 / own-entry arms J2:592-598.',
    tu_tuc: 'Tử Tức (子女宮) batch F: two pair clauses of the Phá Quân entry J2:622 (紫微同, 廉貞同) with the entry tail 見羊陀… (P2-KIAN), the co-host tails, the CO-1 / own-entry arms J2:623-630; J2:601 (OD-H5-SCOPE-01, T-D) and J2:604 (P2-J2-604) are presentation notices.',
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
        else if (!existsSync(here(f)) || readFileSync(here(f), 'utf8').replaceAll('\r\n', '\n') !== t) { console.error(`BATCH_F_UNITS_STALE ${f}`); stale++; }
        const p = JSON.parse(t); console.log(`${f} ${mode === '--write' ? 'written' : 'checked'}: ${p.counts.units} units, ${p.counts.witnesses} witnesses`);
    }
    if (stale) process.exit(1);
}
