#!/usr/bin/env node
// Co-host Rule E sweep (R5) for wave2f-units.json. Evidence tool, read-only: casts charts with the production engine, evaluates each
// wave2f unit's own condition and every candidate peer's LITERAL condition on the charts where the unit's condition holds.
//   node tools/cohost-sweep.mjs [--cap N]      prints JSON {cohosts, peers[]}
// Candidate peers P = every Menh unit of the co-host star cells (menh:<cohost>) in the Wave 1a/1b/2a/2b/2c/2d/2e packets, this packet's own
// units, and the contextual-stars-v2 SPECS candidates of that cell. A peer is OPPOSITE when the unit is FAVOURABLE and the peer UNFAVOURABLE
// (or the reverse); MIXED and NEUTRAL are not opposite. Domains overlap when the domain sets intersect. Co-live: the peer's literal
// condition is MATCH or UNRESOLVED (the production absence guard) on a chart where the unit's condition holds.
import { readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { castChart, chartFacts, evaluator, ROOT } from './eval-lib.mjs';
import { corpusCasts, poolCasts } from './search-witnesses.mjs';

const PACKET = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const lf = (t) => t.replace(/\r\n/g, '\n');
const R = 'docs/knowledge/research/';
const jf = (p) => JSON.parse(lf(readFileSync(join(ROOT, p), 'utf8')));
export const SOURCES = [
    ['wave1a', `${R}v3-m3-menh-wave1a-units/menh-wave1a-units.json`], ['wave1b', `${R}v3-m3-menh-wave1b-units/wave1b-units.json`],
    ['wave2a', `${R}v3-m3-menh-wave2a-units/wave2a-units.json`], ['wave2b', `${R}v3-m3-menh-wave2b-units/wave2b-units.json`],
    ['wave2c', `${R}v3-m3-menh-wave2c-units/wave2c-units.json`], ['wave2d', `${R}v3-m3-menh-wave2-existing-reconciliation/gap-units.json`],
    ['wave2e', `${R}v3-m3-menh-wave2e-thien-dong-units/wave2e-units.json`],
];
const SPECS_DOMAIN = {
    STATUS_AND_WEALTH_GRADE: ['STATUS', 'WEALTH'], WEALTH_AND_STATUS: ['WEALTH', 'STATUS'], STATUS_AND_WEALTH: ['STATUS', 'WEALTH'], FORTUNE_AND_FATE: ['FORTUNE', 'FATE'],
    CHARACTER_KIN_FATE: ['CHARACTER', 'KIN', 'FATE'], STATUS_CHARACTER_HARM: ['STATUS', 'CHARACTER'], VOCATION_AND_FATE: ['VOCATION', 'FATE'],
    FORTUNE_AND_HEALTH: ['FORTUNE', 'HEALTH'], CHARACTER_AND_KIN: ['CHARACTER', 'KIN'],
};
const specDomains = (d) => SPECS_DOMAIN[d] ?? [d];
const COHOST_STARS = ['tu_vi', 'vu_khuc', 'liem_trinh', 'tham_lang'];

/** Candidate peers of the given co-host stars (all sources). */
export function loadPeers(stars) {
    const out = [];
    for (const [src, path] of SOURCES) {
        for (const u of jf(path).units) if (stars.includes(u.starId) && u.palace === 'menh') out.push({ id: u.unitId, source: src, star: u.starId, valence: u.valence, domains: u.domains, condition: u.condition, exclusion: u.exclusion, line: u.locator?.line, clause: u.clause, planClauseId: u.planClauseId, kind: 'UNIT' });
    }
    for (const u of jf(`${R}v3-m3-menh-wave2f-tu-vi-thien-phu-units/wave2f-units.json`).units) if (stars.includes(u.starId)) out.push({ id: u.unitId, source: 'wave2f', star: u.starId, valence: u.valence, domains: u.domains, condition: u.condition, exclusion: u.exclusion, line: u.locator?.line, clause: u.clause, kind: 'UNIT' });
    for (const c of jf(`${R}contextual-stars-v2/SPECS.json`).candidates) if (c.palaceRole === 'menh' && stars.includes(c.starId)) out.push({ id: c.id, source: 'SPECS', star: c.starId, valence: c.statement.valence, domains: specDomains(c.statement.domain), condition: c.condition, exclusion: c.exclusion, kind: 'SPECS' });
    return out;
}
const opposite = (a, b) => (a === 'FAVOURABLE' && b === 'UNFAVOURABLE') || (a === 'UNFAVOURABLE' && b === 'FAVOURABLE');

export function sweep({ cap = 1500, unitIds = null, poolLimit = Infinity } = {}) {
    const doc = jf(`${R}v3-m3-menh-wave2f-tu-vi-thien-phu-units/wave2f-units.json`);
    const units = doc.units.filter((u) => !unitIds || unitIds.includes(u.unitId));
    const peers = loadPeers(COHOST_STARS);
    const pool = new Map(units.map((u) => [u.unitId, []]));
    const cohostSeen = new Map(units.map((u) => [u.unitId, new Map()]));
    const consider = (item) => {
        let cast; try { cast = castChart(item.cast); } catch { return; }
        if (cast.certainty !== 'COMPUTED') return;
        const status = evaluator(cast.chart, true);
        for (const u of units) {
            const list = pool.get(u.unitId); if (list.length >= cap) continue;
            if (status(u.condition) !== 'MATCH') continue;
            list.push({ cast: item.cast, chart: cast.chart, status });
            const f = chartFacts(cast.chart, cast.hourBranch);
            const host = u.starId, seat = f.menhBranch, others = f.menhMain.filter((s) => s !== host);
            const key = `${seat}:${others.join('+') || '-'}`;
            cohostSeen.get(u.unitId).set(key, (cohostSeen.get(u.unitId).get(key) || 0) + 1);
        }
    };
    let drawn = 0;
    for (const item of corpusCasts()) consider(item);
    for (const item of poolCasts()) { if (++drawn > poolLimit) break; consider(item); if (units.every((u) => pool.get(u.unitId).length >= cap)) break; }
    const rows = [];
    for (const u of units) {
        const charts = pool.get(u.unitId);
        const cohosts = Object.fromEntries([...cohostSeen.get(u.unitId).entries()].sort());
        const examined = [];
        const cohostStars = [...new Set(Object.keys(cohosts).flatMap((k) => k.split(":")[1].split("+")).filter((s) => s !== "-"))];
        for (const p of peers) {
            if (!cohostStars.includes(p.star)) continue;
            if (p.id === u.unitId) continue;
            const opp = opposite(u.valence, p.valence), dom = p.domains.some((d) => u.domains.includes(d));
            let live = 0, errors = 0;
            if (p.condition && opp && dom) {
                for (const { status } of charts) {
                    let r;
                    try { r = status(p.condition); } catch { r = 'UNRESOLVED'; errors++; }
                    if (r === 'MATCH' || r === 'UNRESOLVED') live++;
                }
            }
            examined.push({ id: p.id, source: p.source, star: p.star, valence: p.valence, domains: p.domains, opposite: opp, overlap: dom, live, errors, charts: charts.length });
        }
        rows.push({ unitId: u.unitId, charts: charts.length, cohosts, cohostStars, examined });
    }
    return { rows, peers };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    const capIdx = process.argv.indexOf('--cap');
    const { rows } = sweep({ cap: capIdx > 0 ? +process.argv[capIdx + 1] : 1500 });
    console.log(JSON.stringify(rows, null, 1));
}
