// Builds the four batch-G3 packets (one per function palace) from units.src.mjs, witness-inputs.json and the pinned J2 text
// (../v3-p2-palace-units-lib/lib.mjs buildPacket), then applies the decision gate: every unit is READY_PENDING_DECISION with its exact
// sorted keys (MDC-P2BR/1#P2-BR, plus MDC-P2SETS/1#P2-KIAN for a bare 見 tail). Nothing here activates, registers or releases anything.
//   node docs/knowledge/research/v3-p2-batch-g3-br-units-r2/build-units.mjs --check | --write
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { buildPacket } from '../v3-p2-palace-units-lib/lib.mjs';
import { UNITS, NOT_AUTHORED, PACKETS } from './units.src.mjs';
const here = p => fileURLToPath(new URL(p, import.meta.url));
const ROOT = here('../../../../');
// P2-reachable keys this packet may name (contracts.js P2_REACHABLE_DECISION_KEYS): never MDC-D1-D6/1#D1 (Mệnh-scoped).
export const REACHABLE = ['MDC-P2BR/1#P2-BR', 'MDC-P2SETS/1#P2-KIAN'];
export function closeBlockers(keys) {
    const out = [...new Set(keys)].sort();
    if (!out.length || out.some(k => !REACHABLE.includes(k)) || !out.includes('MDC-P2BR/1#P2-BR')) throw Error('DECISION_KEY_NOT_REACHABLE');
    return out;
}
const ABOUT = {
    no_boc: 'Nô Bộc (奴仆宮) batch G3: the Phá Quân entry J2:726 grade clause 破軍入廟得力 (solo), with the entry end tail 加羊陀火鈴空劫難招 and the CO-1 arms J2:727-735.',
    thien_di: 'Thiên Di (遷移宮) batch G3: the Phá Quân entry J2:701 grade clause 入廟在外崢嶸 (solo), with the tail 加羊陀火鈴，奔馳巧藝走途中, the second tail 加文昌文曲武曲相會 and the CO-1 arms J2:702-706; the ungraded opening 破軍出外勞心不寧 is disclosed.',
    tai_bach: 'Tài Bạch (財帛宮) batch G3: the Thiên Lương entry J2:649 opening with its grade clause 天梁富足入廟上等富貴 (solo), with the entry end tail J2:650 加羊陀火鈴空劫，先難後易僅足度日, the D-04 Thiên Không arm and the CO-1 arms J2:653-656; and the Phá Quân entry J2:651 positional solo clauses 破軍在子午宮，多有金銀寶貝蓄積 and 辰戌旺宮亦財盛, gated by the entry adverse 陷宮破不祖聚 (brightness leaf), with the fail-closed J2:652 加空劫極貧 arm (UNRESOLVED) and the CO-1 / own-entry arms J2:653-660.',
    huynh_de: 'Huynh Đệ (兄弟宮) batch G3: the Thiên Lương entry J2:565 grade clause 天梁廟旺二人和順，或多不同胞且不和 (solo), with the entry end tail 見羊陀火鈴空劫少 (P2-KIAN), and the Phá Quân entry J2:567 grade clause 破軍入廟三人 (solo), with the end tail 加，羊陀火鈴空劫孤單; CO-1 arms J2:567-574.',
    phuc_duc: 'Phúc Đức (福德宮) batch G3: the Thất Sát entry J2:803 grade clause 七殺入廟享福 (solo), with the fail-closed 羊陀火鈴 arm (EX-1 attachment of 陷地加羊陀火鈴勞心費力), the CO-1 arms J2:806-810 and the SOLO-DEF fail-closed female arm for J2:804 女人單居福德，則必為娼婢.',
};
const SUFFIX = ' Grade leaves read only under MDC-P2BR/1#P2-BR (owner decision OD-D1D6-P2-01 + OD-D1D6-P2-01a, profile W2_FOLD_P2): READY_PENDING_DECISION. AI domain research by Claude (claude-opus-5-5); not a human, expert or owner decision; not a release.';
export function build() {
    const inputs = existsSync(here('witness-inputs.json')) ? JSON.parse(readFileSync(here('witness-inputs.json'), 'utf8')) : { cases: [] };
    return Object.fromEntries(PACKETS.map(cfg => {
        const palace = cfg.palace;
        const packet = buildPacket({ root: ROOT, schema: 'b3.p2-palace-units/1', palace, about: ABOUT[palace] + (cfg.disputed.length ? ` DISPUTED split: cell dispute(s) ${cfg.disputed.join(', ')} outside the published closure; not for registration until reviewed.` : ' CLEAN split.') + SUFFIX,
            units: UNITS.filter(u => cfg.units.includes(u.id)), notAuthored: NOT_AUTHORED.filter(n => n.palace === palace && cfg.units.some(id => id.split(':').slice(1, 3).join(':') === n.cell.split(':').reverse().join(':'))), witnessCases: inputs.cases });
        if (JSON.stringify(packet.units.map(u => u.unitId)) !== JSON.stringify(cfg.units)) throw Error(`PACKET_SPLIT_MISMATCH:${cfg.file}`);
        for (const u of packet.units) {
            u.encodeStatus = 'READY_PENDING_DECISION'; u.blockers = closeBlockers(UNITS.find(x => x.id === u.unitId).keys);
            for (const w of u.witnesses) {
                const c = inputs.cases.find(x => x.unitId === u.unitId && x.role === w.role);
                w.registeredToday = c.registeredToday; w.todayTree = c.todayTree; w.gradeLeaves = c.gradeLeaves;
            }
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
        else if (!existsSync(here(f)) || readFileSync(here(f), 'utf8').replaceAll('\r\n', '\n') !== t) { console.error(`BATCH_G3R2_UNITS_STALE ${f}`); stale++; }
        const p = JSON.parse(t); console.log(`${f} ${mode === '--write' ? 'written' : 'checked'}: ${p.counts.units} units, ${p.counts.witnesses} witnesses`);
    }
    if (stale) process.exit(1);
}
