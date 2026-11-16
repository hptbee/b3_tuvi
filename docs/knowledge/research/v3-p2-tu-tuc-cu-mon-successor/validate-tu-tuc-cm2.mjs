#!/usr/bin/env node
// Research CI validator for the Tử Tức Cự Môn successor packet (P2:cu_mon:tu_tuc:2; research only, no release authority). It checks:
//  - exact regeneration of the packet and of the cohort draft docs/engineering/release-preparation/tu-tuc-cm2-cohort/candidates.authored.json;
//  - the add-only freeze manifest (FROZEN.sha256.json) of every generated file;
//  - verified J2 line labels (the batch-1 off-by-two labels J2:621/625 for 左輔/祿存 are not repeated: 左輔 J2:623, 祿存 J2:627);
//  - the decision gate: READY_PENDING_DECISION with exactly P2-J2-604, P2-JI, P2-KIAN, P2-KONG (palacePendingDecisions accepts them);
//  - the encoding: pair condition; exclusion or([six in palace, six opposite-only UNRESOLVED, every P2-JI core member, Lộc Tồn UNRESOLVED]);
//    no brightness / 忌 / 耗 leaf; every alternative bound to a node convention at its path;
//  - witness roles and intrinsic expectations (APPLIES / EXCLUDED x3 / UNRESOLVED x2 / DOES_NOT_APPLY x2);
//  - the editorial draft: shape (validEditorial), no Han, no rights / status wording, the J2:601 and J2:604 notices verbatim, servedUnder =
//    blockers citing the pinned AUTHORITY_V2 record, per-field sentence-map sources;
//  - the released P2:cu_mon:tu_tuc:1 packet bytes are untouched (its registered digest still matches) and PROPOSED_PATCHES.md quotes the
//    exact registration text.
// --casts also re-casts the ji_core_without_ta_phu witness and shows the batch-1 :1 tree APPLIES there (the defect) while :2 EXCLUDES.
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { build, closeBlockers, checkLines, texts } from './build-units.mjs';
import { UNITS, FILE, JI, K } from './units.src.mjs';
import { text as cohortText, build as buildCohort, OUT as COHORT_OUT, REC, FIELD_SOURCES } from '../../../engineering/release-preparation/tu-tuc-cm2-cohort/build-candidates.mjs';
import { FAMILY_LINE, COHORT_ENTRY } from './tools/registration-patch.mjs';
import { palacePendingDecisions } from '../../../../backend/src/knowledge/semantics/interpretationV3/p2Encoding.js';
import { reviewedDigest } from '../../../../backend/src/knowledge/semantics/interpretationV3/reviewedPacket.js';
import { validEditorial, PUBLIC_RIGHTS_WORDING } from '../../../../backend/src/knowledge/v3Release/v3Content.js';
import { SECTION_SCOPE_NOTICES, J2_604_NOTICE } from '../../../../backend/src/knowledge/v3Release/sectionScopeNotices.js';

const here = p => fileURLToPath(new URL(p, import.meta.url));
const ROOT = here('../../../../');
const RD = 'docs/knowledge/research/v3-p2-tu-tuc-cu-mon-successor/';
export const FROZEN_PATH = RD + 'FROZEN.sha256.json';
const lf = p => readFileSync(ROOT + p, 'utf8').replaceAll('\r\n', '\n');
const sha = t => createHash('sha256').update(t, 'utf8').digest('hex');
const SAT6 = ['kinh_duong', 'da_la', 'hoa_tinh', 'linh_tinh', 'dia_khong', 'dia_kiep'];
const nodes = n => !n || typeof n !== 'object' ? [] : Array.isArray(n) ? n.flatMap(nodes) : [...(typeof n.op === 'string' ? [n] : []), ...Object.values(n).flatMap(nodes)];
const stars = n => nodes(n).filter(x => x.op === 'star_present').map(x => x.starId);
const ROLES = { positive: 'APPLIES', tail_excluded: 'EXCLUDED', kong_kiep_excluded: 'EXCLUDED', opposite_only: 'UNRESOLVED', ji_core_two_children: 'EXCLUDED', ji_core_without_ta_phu: 'EXCLUDED', ji_wider_loc_ton: 'UNRESOLVED', wrong_host: 'DOES_NOT_APPLY', other_seat: 'DOES_NOT_APPLY' };
const STATUS_WORDING = /do AI đề xuất|chưa được chủ dự án|đã được (?:duyệt|phê duyệt|chấp thuận)|biên tập viên|kiểm duyệt|xác thực nguồn/iu;
const V1_PACKET = 'docs/knowledge/research/v3-p2-tu-tuc-units/tu-tuc-units.json';

/** Every generated file and its expected LF text. */
export function generated() {
    const out = Object.fromEntries(Object.entries(texts()).map(([f, t]) => [RD + f, t]));
    out[COHORT_OUT] = cohortText();
    return out;
}

export function validate() {
    const problems = [];
    let files;
    try { checkLines(); files = generated(); } catch (e) { return [`build failed: ${e.message}`]; }
    for (const [p, t] of Object.entries(files)) { let cur = null; try { cur = lf(p); } catch {} if (cur !== t) problems.push(`${p} is stale or missing`); }
    let frozen = null; try { frozen = JSON.parse(lf(FROZEN_PATH)); } catch { problems.push('FROZEN.sha256.json missing'); }
    if (frozen) {
        if (frozen.scope !== 'ADD_ONLY') problems.push('freeze manifest scope must be ADD_ONLY');
        if (JSON.stringify(Object.keys(frozen.files).sort()) !== JSON.stringify(Object.keys(files).sort())) problems.push('freeze manifest does not list exactly the generated files');
        for (const [p, h] of Object.entries(frozen.files)) { let cur = null; try { cur = lf(p); } catch {} if (cur === null || sha(cur) !== h) problems.push(`${p}: changed after freeze (add-only)`); }
    }
    const packet = build()[FILE];
    if (packet.scope !== 'RESEARCH_ONLY' || packet.releaseAuthority !== 'NONE' || packet.method !== 'NONE') problems.push('packet must be RESEARCH_ONLY with no release authority');
    if (packet.units.length !== 1) problems.push('exactly one unit');
    const u = packet.units[0], src = UNITS[0];
    if (u.unitId !== 'P2:cu_mon:tu_tuc:2' || u.starId !== 'cu_mon' || u.cohostStarId !== 'thien_co' || u.palace !== 'tu_tuc' || u.locator.line !== 617) problems.push('unit identity');
    const keys = [K.J604, K.JI, K.KIAN, K.KONG].sort();
    if (u.encodeStatus !== 'READY_PENDING_DECISION' || JSON.stringify(u.blockers) !== JSON.stringify(keys) || JSON.stringify(closeBlockers(src.keys)) !== JSON.stringify(keys)) problems.push('decision gate');
    try { if (JSON.stringify(palacePendingDecisions(u)) !== JSON.stringify(keys)) problems.push('palacePendingDecisions'); } catch (e) { problems.push(`palacePendingDecisions: ${e.message}`); }
    // encoding
    const c = u.condition;
    if (c.op !== 'and' || c.items[0].op !== 'star_present' || c.items[0].starId !== 'cu_mon' || c.items[1].op !== 'same_palace' || JSON.stringify(c.items[1].starIds) !== JSON.stringify(['cu_mon', 'thien_co']) || c.items.length !== 2) problems.push('condition must be the Cự Môn + Thiên Cơ pair only');
    const x = u.exclusion;
    if (x.op !== 'or' || x.items.length !== 4) problems.push('exclusion layout (4 arms)');
    else {
        if (JSON.stringify(stars(x.items[0])) !== JSON.stringify(SAT6)) problems.push('$.items[0] must be the six malefics in Tử Tức');
        if (JSON.stringify(x.items[1]).split('"opposite"').length !== 7 || !nodes(x.items[1]).some(n => n.op === 'unresolved')) problems.push('$.items[1] must keep every opposite-only malefic UNRESOLVED');
        if (JSON.stringify(stars(x.items[2])) !== JSON.stringify(JI) || nodes(x.items[2]).some(n => n.op === 'unresolved')) problems.push('$.items[2] must be every P2-JI core member (EXCLUDED)');
        if (JSON.stringify(stars(x.items[3])) !== JSON.stringify(['loc_ton']) || !nodes(x.items[3]).some(n => n.op === 'unresolved')) problems.push('$.items[3] must be Lộc Tồn UNRESOLVED');
    }
    const all = nodes([u.condition, u.exclusion, u.alternatives]);
    if (all.some(n => n.op === 'brightness' || ['hoa_ky', 'hoa_loc', 'hoa_quyen', 'hoa_khoa', 'dai_hao', 'tieu_hao'].includes(n.starId))) problems.push('brightness / Hóa / 耗 leaf');
    if (stars([u.condition, u.exclusion]).filter(s => ['cu_mon', 'thien_co'].includes(s)).length !== 1) problems.push('host / co-host must never count as 吉星');
    if (!u.alternatives.every(a => u.conventions.some(cv => cv.id === a.convention && cv.path === a.path))) problems.push('alternative binding');
    if (JSON.stringify(u.exclusionArms.map(a => a.lines.map(l => l.line))) !== JSON.stringify([[607, 617, 628, 629, 630], [601, 617], [617, 623, 624, 625, 626], [627]])) problems.push('exclusion arm lines (verified labels)');
    if (/J2:62[15][^0-9]/.test(JSON.stringify(u.exclusionArms)) || /左輔\s*\(?J2:621|祿存\s*\(?J2:625/.test(JSON.stringify(u))) problems.push('off-by-two line label');
    // witnesses
    const wi = JSON.parse(lf(RD + 'witness-inputs.json'));
    for (const [role, expected] of Object.entries(ROLES)) {
        const w = u.witnesses.find(y => y.role === role), cs = wi.cases.find(y => y.id === `${u.unitId}#${role}`);
        if (!w || !cs) { problems.push(`missing ${role} witness`); continue; }
        if (w.expected !== expected || src.roles[role][1] !== expected) problems.push(`${role} expected ${w.expected}`);
        if (w.registeredToday !== 'UNRESOLVED' || cs.registeredToday !== 'UNRESOLVED') problems.push(`${role} registeredToday`);
        if (![1, -1].includes(cs.input.gender)) problems.push(`${role} gender`);
    }
    if (Object.keys(src.roles).length !== Object.keys(ROLES).length) problems.push('witness role set');
    // editorial draft
    const cohort = buildCohort(), cand = cohort.candidates[0], e = cand.editorial;
    const served = [...e.paragraphs, ...Object.entries(e).filter(([k]) => k !== 'paragraphs').map(([, v]) => v)];
    if (!validEditorial(e)) problems.push('editorial shape');
    if (served.some(t => /\p{Script=Han}/u.test(t))) problems.push('Han characters in public text');
    if (served.some(t => PUBLIC_RIGHTS_WORDING.test(t.normalize('NFC')) || STATUS_WORDING.test(t))) problems.push('rights / status wording in public text');
    if (!e.relationNoticeVi.includes(SECTION_SCOPE_NOTICES.tu_tuc.text) || !e.relationNoticeVi.includes(J2_604_NOTICE.required) || !e.relationNoticeVi.includes(J2_604_NOTICE.text)) problems.push('J2:601 / J2:604 notices');
    if (!/không phải lời đoán chắc chắn/.test(e.cautionVi) || !/khả năng sinh con/.test(e.cautionVi)) problems.push('fertility caution');
    if (!/hữu cát tinh đồng nhị nhân/.test(e.exclusionVi) || !/gia Không Kiếp toàn vô/.test(e.exclusionVi) || !/Sách không nói rõ vế này chỉ gắn với cặp/.test(e.exclusionVi)) problems.push('二人 limb, 空劫 tail and scope ambiguity must be in the text');
    if (JSON.stringify(cand.servedUnder.decisions) !== JSON.stringify(u.blockers) || JSON.stringify(cand.servedUnder.adoptionRecordSha256s) !== JSON.stringify([createHash('sha256').update(readFileSync(ROOT + REC)).digest('hex')])) problems.push('servedUnder');
    if (JSON.stringify(cand.anchors) !== JSON.stringify({ hostStarId: 'cu_mon', functionPalaceId: 'tu_tuc', cohostStarIds: ['thien_co'], cohostMode: 'ALL_OF' })) problems.push('anchors');
    for (const m of cand.sentenceMap) if (JSON.stringify(m.sourceIds) !== JSON.stringify(FIELD_SOURCES[m.field])) problems.push(`sentenceMap ${m.field}`);
    if (!cohort.sources.some(s => s.id === 'J2-617' && s.original.includes(u.clause) && s.original.includes('有吉星同二人加空劫全無'))) problems.push('J2-617 source span');
    // released :1 untouched; proposed patch text
    const pins = JSON.parse(lf('backend/src/knowledge/semantics/interpretationV3/palace-registry-pins.v1.json'));
    const v1 = JSON.parse(lf(V1_PACKET)).units.find(y => y.unitId === 'P2:cu_mon:tu_tuc:1');
    const fam = pins.families.find(f => Object.hasOwn(f.units, 'P2:cu_mon:tu_tuc:1'));
    if (!v1 || !fam || fam.units['P2:cu_mon:tu_tuc:1'] !== reviewedDigest(v1)) problems.push('P2:cu_mon:tu_tuc:1 packet bytes changed (must stay untouched)');
    if (pins.families.some(f => Object.hasOwn(f.units, 'P2:cu_mon:tu_tuc:2'))) problems.push('P2:cu_mon:tu_tuc:2 must not be registered by this packet');
    let patches = ''; try { patches = lf(RD + 'PROPOSED_PATCHES.md'); } catch { problems.push('PROPOSED_PATCHES.md missing'); }
    if (patches && (!patches.includes(FAMILY_LINE) || !patches.includes(COHORT_ENTRY()))) problems.push('PROPOSED_PATCHES.md does not quote the exact registration text');
    return problems;
}

/** Engine-cast demonstration of the defect on the committed ji_core_without_ta_phu witness: :1 APPLIES, :2 EXCLUDED. */
export async function defectDemo() {
    const { prep, intrinsic } = await import(pathToFileURL(here('tools/search-witnesses.mjs')).href);
    const w = JSON.parse(lf(RD + 'witness-inputs.json')).cases.find(y => y.role === 'ji_core_without_ta_phu');
    const { prepared } = prep(w.input);
    const v1 = JSON.parse(lf(V1_PACKET)).units.find(y => y.unitId === 'P2:cu_mon:tu_tuc:1');
    return { witness: w.id, jiStars: w.facts.stars.filter(s => JI.includes(s)), v1: intrinsic(v1, prepared.handle), cm2: intrinsic(build()[FILE].units[0], prepared.handle) };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
    const problems = validate();
    if (process.argv[2] === '--casts') {
        const d = await defectDemo();
        console.log(`defect demo ${d.witness} (core 吉星 ${d.jiStars.join(', ')}): P2:cu_mon:tu_tuc:1 ${d.v1}, P2:cu_mon:tu_tuc:2 ${d.cm2}`);
        if (d.v1 !== 'APPLIES' || d.cm2 !== 'EXCLUDED') problems.push('defect demo');
    }
    for (const p of problems) console.error(p);
    if (problems.length) process.exit(1);
    console.log('v3-p2-tu-tuc-cu-mon-successor: OK');
}
