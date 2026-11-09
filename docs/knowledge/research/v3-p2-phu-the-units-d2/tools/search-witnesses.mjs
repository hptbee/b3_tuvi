// Deterministic engine-cast witness search for the Phu Thê d2 packet (research tooling; no release authority).
//   node docs/knowledge/research/v3-p2-phu-the-units-d2/tools/search-witnesses.mjs [--write]
// The packet is not registered in palace-registry-pins.v1.json (a shared file this packet may not touch). The search therefore
// registers it IN MEMORY ONLY: it computes the same family pin the registrar would (reviewedDigest of packet, units, source and
// conventions) and serves that pin set and the built packet bytes to the unchanged backend loader through an fs.readFileSync shim in
// this process. Nothing is written outside this packet directory. Production engine casts are the placement oracle; nothing is hand-placed.
// Two states are evaluated for every witness chart, each in its own child process (pins are read once per process):
//   READY   - the unit as encoded with the decided members (what it computes once P2-SISHA are active);
//   PENDING - the committed READY_PENDING_DECISION unit, decisions NOT active (what the repo computes today).
// Each role's expected results are fixed before the search; a mismatch fails.
import fs, { writeFileSync } from 'node:fs';
import { syncBuiltinESMExports } from 'node:module';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
const here = p => fileURLToPath(new URL(p, import.meta.url));
const ROOT = here('../../../../../');
const BE = p => pathToFileURL(resolve(ROOT, 'backend/src/', p)).href;
const PINS_PATH = resolve(ROOT, 'backend/src/knowledge/semantics/interpretationV3/palace-registry-pins.v1.json');

/** Installs the in-memory registration for one variant, then loads the backend evaluator. */
async function engine(variant) {
    const { build, PACKET_REF } = await import(pathToFileURL(here('../build-units.mjs')).href);
    const { reviewedDigest } = await import(BE('knowledge/semantics/interpretationV3/reviewedPacket.js'));
    const real = fs.readFileSync, lf = p => real(resolve(ROOT, p), 'utf8').replaceAll('\r\n', '\n');
    const packet = build({ variant }), packetText = JSON.stringify(packet, null, 2) + '\n';
    const pins = JSON.parse(real(PINS_PATH, 'utf8')), j = p => JSON.parse(lf(p));
    pins.families = pins.families.filter(f => f.packetRef !== PACKET_REF); // replace a registered pin of this packet with the current build
    // Sibling packets being rebuilt concurrently may have drifted from the shared pins: they are left out of this in-memory evaluation only.
    const fileSha = p => createHash('sha256').update(lf(p)).digest('hex');
    for (const f of pins.families.filter(f => fileSha(f.packetRef) !== pins.files[f.packetRef])) { delete pins.files[f.packetRef]; pins.families = pins.families.filter(x => x !== f); }
    delete pins.files[PACKET_REF];
    pins.families.push({ id: 'phuthed2', palace: 'phu_the', packetRef: PACKET_REF, stars: [...new Set(packet.units.map(u => u.starId))].sort(),
        packet: reviewedDigest(packet), source: reviewedDigest(j(pins.specsRef).sources.J2), p1Conventions: reviewedDigest(j(pins.p1Ref)), p2Conventions: reviewedDigest(j(pins.p2Ref)),
        units: Object.fromEntries(packet.units.map(u => [u.unitId, reviewedDigest(u)])) });
    pins.files[PACKET_REF] = createHash('sha256').update(packetText).digest('hex');
    const pinsText = JSON.stringify(pins, null, 2) + '\n', PKT = resolve(ROOT, PACKET_REF);
    fs.readFileSync = function (p, opt) {
        const path = p instanceof URL ? fileURLToPath(p) : typeof p === 'string' ? resolve(p) : null;
        const hit = path === PINS_PATH ? pinsText : path === PKT ? packetText : null;
        if (hit === null) return real.apply(this, arguments);
        const enc = typeof opt === 'string' ? opt : opt?.encoding;
        return enc ? hit : Buffer.from(hit, 'utf8');
    };
    syncBuiltinESMExports();
    const { loadP2Palaces } = await import(BE('knowledge/semantics/interpretationV3/p2Palaces.js'));
    const { evaluateP2CrossWaveCells } = await import(BE('knowledge/semantics/interpretationV3/crossWave.js'));
    const { castLocalChart, LOCAL_PROFILE } = await import(BE('knowledge/semantics/interpretationV3/natalCast.js'));
    const { prepareV3Chart } = await import(BE('knowledge/semantics/interpretationV3/applicability.js'));
    const { hourBranchIndex } = await import(BE('engine/hourBranch.js'));
    const loaded = loadP2Palaces(ROOT), ids = packet.units.map(u => u.unitId);
    const hosts = [...new Set(loaded.inventory.filter(i => ids.includes(i.unitId)).map(i => i.starId))];
    return { castLocalChart, evaluate(input) {
        const cast = castLocalChart(input), prepared = prepareV3Chart(cast.normalizedChart, { ...LOCAL_PROFILE, hourBranch: hourBranchIndex(input.hour) });
        if (!prepared.valid) return { cast, results: null };
        const out = evaluateP2CrossWaveCells([loaded.registry], prepared.handle, hosts.map(starId => ({ starId, palaceId: 'phu_the' })), { calendarCertainty: cast.calendar.certainty });
        const results = {};
        if (out.valid && out.state === 'evaluated') for (const c of out.cells) for (const x of c.units) if (ids.includes(x.unitId))
            results[x.unitId] = { result: x.applicability.result, codes: (x.applicability.errors ?? []).map(e => e.code).filter(c => c.startsWith('P2_DECISION')) };
        return { cast, results };
    } };
}

const MAIN = ['tu_vi', 'thien_phu', 'thien_tuong', 'vu_khuc', 'liem_trinh', 'tham_lang', 'that_sat', 'pha_quan', 'thien_co', 'thai_am', 'thai_duong', 'thien_dong', 'cu_mon', 'thien_luong'];
const SISHA = ['kinh_duong', 'da_la', 'hoa_tinh', 'linh_tinh'], KK = ['dia_khong', 'dia_kiep'], VVL = ['van_xuong', 'van_khuc', 'loc_ton'], TH = ['ta_phu', 'huu_bat'];
const SUPPORT = [...VVL, ...TH], HOST = 'thien_dong', UNIT = 'P2:thien_dong:phu_the:1';
const at = (c, b) => c.palaces.find(p => p.branchId === ((b - 1) % 12 + 12) % 12 + 1).stars.map(s => s.starId);
export const factsOf = c => { const host = c.palaces.find(p => p.functionId === 'phu_the'), b = host.branchId;
    return { branchId: b, stars: host.stars.map(s => s.starId), oppositeBranchId: (b + 5) % 12 + 1, oppositeStars: at(c, b + 6), trineStars: [...at(c, b + 4), ...at(c, b + 8)] }; };
const has = (list, xs) => list.some(s => xs.includes(s));
const mains = f => f.stars.filter(s => MAIN.includes(s));
const solo = f => { const ms = mains(f); return ms.length === 1 && ms[0] === HOST; };
const zoneClear = f => !has(f.oppositeStars, SISHA) && !has(f.trineStars, SISHA);
const U = 'UNRESOLVED';
// role -> [predicate, READY expected, PENDING expected (decisions not active)]. Determinate READY results are withheld today.
export const ROLES = {
    positive: [f => solo(f) && !has(f.stars, [...SISHA, ...SUPPORT]) && zoneClear(f), 'APPLIES', U],
    sisha_kinh_duong: [f => solo(f) && f.stars.includes('kinh_duong'), 'EXCLUDED', U],
    sisha_da_la: [f => solo(f) && f.stars.includes('da_la'), 'EXCLUDED', U],
    sisha_hoa_tinh: [f => solo(f) && f.stars.includes('hoa_tinh'), 'EXCLUDED', U],
    sisha_linh_tinh: [f => solo(f) && f.stars.includes('linh_tinh'), 'EXCLUDED', U],
    sisha_opposite_only: [f => solo(f) && !has(f.stars, [...SISHA, ...SUPPORT]) && has(f.oppositeStars, SISHA) && !has(f.trineStars, SISHA), U, U],
    sisha_trine_only: [f => solo(f) && !has(f.stars, [...SISHA, ...SUPPORT]) && !has(f.oppositeStars, SISHA) && has(f.trineStars, SISHA), U, U],
    khong_kiep_not_member: [f => solo(f) && has(f.stars, KK) && !has(f.stars, [...SISHA, ...SUPPORT]) && zoneClear(f), 'APPLIES', U],
    unresolved_support: [f => solo(f) && has(f.stars, VVL) && !has(f.stars, SISHA) && zoneClear(f), U, U],
    ta_huu_only: [f => solo(f) && has(f.stars, TH) && !has(f.stars, [...VVL, ...SISHA, ...KK]) && zoneClear(f), 'APPLIES', U],
    ta_huu_khong_kiep: [f => solo(f) && has(f.stars, TH) && has(f.stars, KK) && !has(f.stars, [...VVL, ...SISHA]) && zoneClear(f), U, U],
    vx_khong_kiep: [f => solo(f) && f.stars.includes('van_xuong') && has(f.stars, KK) && !has(f.stars, SISHA) && zoneClear(f), U, U],
    wrong_host: [f => !f.stars.includes(HOST) && mains(f).length > 0, 'DOES_NOT_APPLY', U],
    listed_cohost_thai_am: [f => mains(f).includes(HOST) && mains(f).includes('thai_am'), 'DOES_NOT_APPLY', U],
    listed_cohost_cu_mon: [f => mains(f).includes(HOST) && mains(f).includes('cu_mon'), 'DOES_NOT_APPLY', U],
    listed_cohost_thien_luong: [f => mains(f).includes(HOST) && mains(f).includes('thien_luong'), 'DOES_NOT_APPLY', U],
};
const OPTIONAL = new Set(['ta_huu_khong_kiep', 'vx_khong_kiep']);
export const WHY = {
    vx_khong_kiep: 'Văn Xương with Địa Không or Địa Kiếp in Phu Thê beside a solo Thiên Đồng (J2:592 加羊陀火鈴空劫深忌, any grade): the arm is UNRESOLVED pending D-1, so the reading is never served.',
    positive: 'Thiên Đồng is the only main star in Phu Thê, no 四殺 member is in Phu Thê, its opposite palace or 三方, and no CO-1 supporting star is in Phu Thê: APPLIES once P2-SISHA is active.',
    sisha_kinh_duong: 'P2-SISHA member 擎羊 (Kình Dương) in Phu Thê beside a solo Thiên Đồng: 加四殺 fires: EXCLUDED once the decisions are active.',
    sisha_da_la: 'P2-SISHA member 陀羅 (Đà La) in Phu Thê beside a solo Thiên Đồng: 加四殺 fires: EXCLUDED once the decisions are active.',
    sisha_hoa_tinh: 'P2-SISHA member 火星 (Hỏa Tinh) in Phu Thê beside a solo Thiên Đồng: 加四殺 fires: EXCLUDED once the decisions are active.',
    sisha_linh_tinh: 'P2-SISHA member 鈴星 (Linh Tinh) in Phu Thê beside a solo Thiên Đồng: 加四殺 fires: EXCLUDED once the decisions are active.',
    sisha_opposite_only: 'A 四殺 member sits only in the opposite palace (P2-SISHA presence scope, EX-2 zone arm): UNRESOLVED, never dropped.',
    sisha_trine_only: 'A 四殺 member sits only in the 三方 (tam hợp) palaces (P2-SISHA presence scope, EX-2 zone arm): UNRESOLVED, never dropped.',
    khong_kiep_not_member: 'Only Địa Không / Địa Kiếp among the malefics in Phu Thê: 空劫 are not 四殺 members (P2-SISHA), and no CO-1 arm is open: APPLIES once the decisions are active.',
    unresolved_support: 'Văn Xương, Văn Khúc or Lộc Tồn in Phu Thê: a CO-1 arm of J2:592-594 is open: UNRESOLVED.',
    ta_huu_only: 'Tả Phù / Hữu Bật in Phu Thê without Không / Kiếp: J2:595 諧老 runs the same way: APPLIES once the decisions are active.',
    ta_huu_khong_kiep: 'Tả Phù / Hữu Bật with Địa Không / Địa Kiếp in Phu Thê: the J2:595 malefic limb is open: UNRESOLVED.',
    wrong_host: 'Thiên Đồng is not in Phu Thê: DOES_NOT_APPLY once the decisions are active.',
    listed_cohost_thai_am: 'Thiên Đồng with Thái Âm: the entry pair clause 太陰同助美容 governs: DOES_NOT_APPLY once the decisions are active.',
    listed_cohost_cu_mon: 'Thiên Đồng with Cự Môn: the entry pair clause 巨門同加四殺亦克 governs: DOES_NOT_APPLY once the decisions are active.',
    listed_cohost_thien_luong: 'Thiên Đồng with Thiên Lương: the entry pair clause 天梁同極美夫婦 governs: DOES_NOT_APPLY once the decisions are active.',
};
const PENDING_CODE = 'P2_DECISION_PENDING:MDC-P2SETS/1#P2-SISHA';

async function searchReady() {
    const e = await engine('READY'), found = new Map();
    outer: for (let year = 1960; year <= 2010; year++) for (let month = 1; month <= 12; month++) for (let day = 1; day <= 28; day += 3) for (let hour = 0; hour < 24; hour += 2) for (const gender of [1, -1]) {
        if (found.size >= Object.keys(ROLES).length) break outer;
        const input = { year, month, day, hour, gender }; let f;
        try { f = factsOf(e.castLocalChart(input).normalizedChart); } catch (x) { if (x.message !== 'INVALID_CALENDAR_INPUT') throw x; continue; }
        const hits = Object.entries(ROLES).filter(([r, [p]]) => !found.has(r) && p(f)); if (!hits.length) continue;
        const r = e.evaluate(input); if (!r.results || r.cast.calendar.certainty !== 'COMPUTED') continue;
        for (const [role] of hits) found.set(role, { role, input, facts: f, ready: r.results[UNIT]?.result ?? null });
    }
    return found;
}
async function evaluateAll(variant, inputs) { const e = await engine(variant); return inputs.map(i => e.evaluate(i).results[UNIT] ?? null); }

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
    if (process.argv[2] === '--child') {
        const inputs = JSON.parse(fs.readFileSync(0, 'utf8'));
        process.stdout.write(JSON.stringify(await evaluateAll(process.argv[3], inputs)));
    } else {
        const found = await searchReady(); let bad = 0;
        const list = Object.keys(ROLES).filter(r => found.has(r) || !OPTIONAL.has(r));
        const inputs = list.map(r => found.get(r)?.input ?? null).filter(Boolean);
        const child = v => JSON.parse(execFileSync(process.execPath, [fileURLToPath(import.meta.url), '--child', v], { input: JSON.stringify(inputs), encoding: 'utf8', maxBuffer: 1 << 26 }));
        const readyRe = child('READY'), pending = child('PENDING'); let i = 0;
        const cases = [];
        for (const role of list) {
            const w = found.get(role); if (!w) { bad++; console.error('NOT_FOUND', role); continue; }
            const [, expReady, expPending] = ROLES[role], rr = readyRe[i], pp = pending[i]; i++;
            console.log(role, JSON.stringify(w.input), w.ready, rr?.result, pp?.result, JSON.stringify(pp?.codes), JSON.stringify(w.facts.stars), JSON.stringify(w.facts.oppositeStars), JSON.stringify(w.facts.trineStars));
            if (w.ready !== expReady || rr?.result !== expReady || pp?.result !== expPending) { bad++; console.error('MISMATCH', role, w.ready, rr?.result, pp?.result, 'expected', expReady, expPending); }
            if (expReady !== U && !(pp?.codes ?? []).includes(PENDING_CODE)) { bad++; console.error('PENDING_CODE_MISSING', role, JSON.stringify(pp?.codes)); }
            cases.push({ id: `${UNIT}#${role}`, unitId: UNIT, role, input: w.input, facts: w.facts, expected: expReady, registeredTodayExpected: expPending, why: WHY[role] });
        }
        if (bad) process.exit(1);
        if (process.argv[2] === '--write') writeFileSync(here('../witness-inputs.json'), JSON.stringify({ schema: 'b3.p2-engine-cast-witnesses/1', evidenceClass: 'ENGINE_CAST_NOT_INDEPENDENT_GOLDEN',
            state: '`expected` = the intrinsic result of the unit as encoded with the decided P2-SISHA members (compiled READY in memory). `registeredTodayExpected` = the registered READY_PENDING_DECISION unit with P2-SISHA NOT active: UNRESOLVED for every role, determinate ones with P2_DECISION_PENDING (verified per case in a child process).',
            cases }, null, 2) + '\n');
        console.log(`${cases.length} witnesses`);
    }
}
