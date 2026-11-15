// Builds the five batch-BR1 packets (one per function palace) from units.src.mjs, witness-inputs.json and the pinned J2 text
// (../v3-p2-palace-units-lib/lib.mjs buildPacket), then applies the decision gate: every unit names MDC-P2BR/1#P2-BR (Thái Dương units also
// #P2-BR-DN, which requires P2-BR) and so is READY_PENDING_DECISION with the exact sorted keys. Nothing here registers, reviews or releases.
//   node docs/knowledge/research/v3-p2-batch-br1-units/build-units.mjs --check | --write
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { buildPacket } from '../v3-p2-palace-units-lib/lib.mjs';
import { UNITS, NOT_AUTHORED, PALACES } from './units.src.mjs';
const here = p => fileURLToPath(new URL(p, import.meta.url));
const ROOT = here('../../../../');
// Mirrors backend/src/knowledge/semantics/domainContracts/contracts.js P2_REACHABLE_DECISION_KEYS (MDC-P2SETS/1 keys, L-10, P2-BR, P2-BR-DN).
export const REACHABLE = ['MDC-P2SETS/1#P2-JI', 'MDC-P2SETS/1#P2-SISHA', 'MDC-P2SETS/1#P2-SHA', 'MDC-P2SETS/1#P2-XIANGSHENG-ZHI', 'MDC-P2SETS/1#P2-HAO',
    'MDC-P2SETS/1#P2-KONG', 'MDC-P2SETS/1#P2-KIAN', 'MDC-P2SETS/1#P2-J2-604', 'MDC-P2SETS/1#P2-RECIPROCAL', 'MDC-D3/1#L-10', 'MDC-P2BR/1#P2-BR', 'MDC-P2BR/1#P2-BR-DN'];
const REQUIRES = { 'MDC-P2SETS/1#P2-JI': ['MDC-P2SETS/1#P2-KIAN'], 'MDC-P2SETS/1#P2-SHA': ['MDC-P2SETS/1#P2-SISHA'], 'MDC-P2BR/1#P2-BR-DN': ['MDC-P2BR/1#P2-BR'] };
export function closeBlockers(keys) {
    const out = new Set(keys);
    for (const k of keys) for (const r of REQUIRES[k] ?? []) out.add(r);
    if ([...out].some(k => !REACHABLE.includes(k))) throw Error('DECISION_KEY_NOT_REACHABLE');
    return [...out].sort();
}
const ABOUT = {
    quan_loc: 'Quan Lộc (官祿宮) batch BR1: the Thiên Cơ entry J2:739, its grade-keyed opening 天機入廟權貴 (with the directly following riders 會文曲為良巨 / 見羊陀火鈴方宜, READING_OPEN) and its last limb 陷宮退官失職，吏員立腳, each read for Thiên Cơ alone; CO-1 / own-entry arms J2:755-763.',
    no_boc: 'Nô Bộc (奴仆宮) batch BR1: the Thiên Cơ opening 天機入廟得力 (J2:714; end tail 加擎陀火鈴空劫全難) and the Thái Dương entry J2:715 (opening 太陽入廟旺主發 and limb 陷宮無分，有也怨主，會走; end tail 加羊陀火鈴奴則背主; DN-AGREE/1 + COMBINED), each read for the host alone; CO-1 / own-entry arms J2:727-735.',
    tat_ach: 'Tật Ách (疾厄宮) batch BR1: the Thiên Cơ limb 陷地頭面破相 (J2:666; end tail 加羊火陷宮有目疾，四肢無力 intensifies, WITHHOLD), read for Thiên Cơ alone; CO-1 / own-entry arms J2:678-685; J2:664 is a reading order (R-P2-3), not a condition. Never a medical prediction.',
    huynh_de: 'Huynh Đệ (兄弟宮) batch BR1: the Thiên Cơ opening 天機廟旺有二人 (J2:555; end tail 見羊陀火鈴雖有而克害, P2-KIAN), read for Thiên Cơ alone; CO-1 / own-entry arms J2:568-574.',
    tai_bach: 'Tài Bạch (財帛宮) batch BR1: the Thái Dương limb 陷宮勞碌不遂 (J2:637; DN-AGREE/1 + COMBINED), read for Thái Dương alone; the entry\'s own 祿存同 clause and the CO-1 / own-entry arms J2:653-661.',
};
const SUFFIX = ' Brightness leaves under MDC-P2BR/1 (implemented, NOT adopted): every unit READY_PENDING_DECISION. AI domain research by Claude (claude-opus-5-5); not a human, expert or owner decision; not a review; not a release.';
export function build() {
    const inputs = existsSync(here('witness-inputs.json')) ? JSON.parse(readFileSync(here('witness-inputs.json'), 'utf8')) : { cases: [] };
    return Object.fromEntries(Object.entries(PALACES).map(([palace, cfg]) => {
        const packet = buildPacket({ root: ROOT, schema: 'b3.p2-palace-units/1', palace, about: ABOUT[palace] + SUFFIX,
            units: UNITS.filter(u => u.palace === palace), notAuthored: NOT_AUTHORED.filter(n => n.palace === palace), witnessCases: inputs.cases });
        for (const u of packet.units) {
            const src = UNITS.find(x => x.id === u.unitId);
            u.encodeStatus = 'READY_PENDING_DECISION'; u.blockers = closeBlockers(src.keys);
            u.listedCohostStarIds = src.listed; u.openCohostStarIds = src.open;
            for (const w of u.witnesses) {
                const c = inputs.cases.find(x => x.unitId === u.unitId && x.role === w.role);
                w.hourBranch = c.hourBranch; w.expectedUnderSimulatedContract = c.expectedUnderSimulatedContract; w.registeredToday = c.registeredToday;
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
        else if (!existsSync(here(f)) || readFileSync(here(f), 'utf8').replaceAll('\r\n', '\n') !== t) { console.error(`BATCH_BR1_UNITS_STALE ${f}`); stale++; }
        const p = JSON.parse(t); console.log(`${f} ${mode === '--write' ? 'written' : 'checked'}: ${p.counts.units} units, ${p.counts.witnesses} witnesses`);
    }
    if (stale) process.exit(1);
}
