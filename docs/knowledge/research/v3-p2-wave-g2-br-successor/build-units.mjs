// Builds the wave-G2 successor packets from units.src.mjs and the pinned J2 text. Every unit is READY_PENDING_DECISION with the exact
// sorted keys the production palacePendingDecisions accepts. Research only: nothing is registered, reviewed or released here.
//   node docs/knowledge/research/v3-p2-wave-g2-br-successor/build-units.mjs --check | --write
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { palacePendingDecisions } from '../../../../backend/src/knowledge/semantics/interpretationV3/p2Encoding.js';
import { PACKETS, buildPacket } from './units.src.mjs';
const here = p => fileURLToPath(new URL(p, import.meta.url));
const ROOT = here('../../../../');
const about = (file, cfg) => `Wave-G2 successor (${cfg.palace}${cfg.clean ? '' : ', RESEARCH ONLY: ' + cfg.blocker}): the units of the frozen packet docs/knowledge/research/v3-p2-wave-g2-br-units with the condition root as the solo host gate and the brightness requirement as the exclusion arm $.items[0] = not(grade), answered by MDC-P2BR/1#P2-BR. Same APPLIES set as the original. AI domain research by Claude (claude-opus-5-5); not a human, expert or owner decision; not reviewed; not registered; not a release.`;
export function build() {
    return Object.fromEntries(Object.entries(PACKETS).map(([file, cfg]) => {
        const packet = buildPacket({ root: ROOT, file, about: about(file, cfg) });
        for (const u of packet.units) if (palacePendingDecisions(u).join('|') !== u.blockers.join('|')) throw Error(`PENDING_KEYS:${u.unitId}`);
        return [file, packet];
    }));
}
const texts = () => Object.fromEntries(Object.entries(build()).map(([f, p]) => [f, JSON.stringify(p, null, 2) + '\n']));
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
    const mode = process.argv[2];
    if (!['--check', '--write'].includes(mode)) { console.error('Use --check or --write'); process.exit(2); }
    let stale = 0;
    for (const [f, t] of Object.entries(texts())) {
        if (mode === '--write') { if (existsSync(here(f)) && readFileSync(here(f), 'utf8').replaceAll('\r\n', '\n') !== t && process.env.G2S_ALLOW_REWRITE !== '1') { console.error(`G2S_FROZEN ${f}: refusing to rewrite a committed packet`); stale++; continue; } writeFileSync(here(f), t); }
        else if (!existsSync(here(f)) || readFileSync(here(f), 'utf8').replaceAll('\r\n', '\n') !== t) { console.error(`G2S_UNITS_STALE ${f}`); stale++; }
        const p = JSON.parse(t); console.log(`${f} ${mode === '--write' ? 'written' : 'checked'}: ${p.counts.units} units`);
    }
    if (stale) process.exit(1);
}
