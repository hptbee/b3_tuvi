// Offline staged P2 encoding only. /3 is deliberately rejected by the existing /2 executor.
import validateInterpretationUnitV3 from './p2UnitValidator.generated.js';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { createHash } from 'node:crypto';
import { isDeepStrictEqual, types } from 'node:util';
import { snapshotData } from '../plainSnapshot.js';
import { reviewedDigest, REVIEWED_TREE_LIMITS } from './reviewedPacket.js';
import { getStarById } from '../../../engine/starCatalog.js';
import {calculationDependencies} from './calculationDependencies.js';
import { quanLocR2Family } from './quanLocSuccessors.js';
import { palaceSuccessorFamily } from './palaceSuccessors.js';
import { DK, P2_REACHABLE_DECISION_KEYS, QUAN_LOC_R2_REACHABLE_DECISION_KEYS, SUPPORTING_REACHABLE_DECISION_KEYS, MAJOR_COMPLETION_REACHABLE_DECISION_KEYS, MAJOR_COMPLETION_CO1_NONNET_REACHABLE_DECISION_KEYS, P2BR_DN_EXT_PALACES, P2BR_DN_EXT_REACHABLE_DECISION_KEYS, J1_SUP_REACHABLE_DECISION_KEYS } from '../domainContracts/contracts.js';
const pins = JSON.parse(readFileSync(new URL('./p2-registry-pins.v1.json', import.meta.url), 'utf8'));
// Intrinsic compiler metadata only. The public gateway must never import the
// private Wave1 filesystem loader or research packets, even without calling it.
const indexFamilies=(families)=>{const m=new Map();for(const f of families)for(const id of Object.keys(f.units))if(!m.has(id))m.set(id,f);return m;};
const wave1Pins = JSON.parse(readFileSync(new URL('./wave1-registry-pins.v1.json', import.meta.url), 'utf8'));
freeze(wave1Pins);
const wave1FamilyMap = indexFamilies(wave1Pins.families);
export function wave1Family(unitId){return wave1FamilyMap.get(unitId)??null;}
const wave1R2Pins = JSON.parse(readFileSync(new URL('./wave1-r2-registry-pins.v1.json', import.meta.url), 'utf8'));
freeze(wave1R2Pins);
const wave1R2FamilyMap = indexFamilies([wave1R2Pins.families[0]]);
export function wave1R2Family(unitId){return wave1R2FamilyMap.get(unitId)??null;}
// Wave2 families carry their own pinned star set and relation registry. Same compiler, no second evaluator.
const wave2Pins = JSON.parse(readFileSync(new URL('./wave2-registry-pins.v1.json', import.meta.url), 'utf8'));
freeze(wave2Pins);
const wave2FamilyMap = indexFamilies(wave2Pins.families);
export function wave2Family(unitId){return wave2FamilyMap.get(unitId)??null;}
// The final registry digest: the frozen relations plus the reviewed successors (wave2-relation-successors.v1.json).
export function wave2RelationDigest(){return wave2Pins.relationSuccessors.relations;}
// Opt-in isolated successor digests for M3:menh:that_sat:19 / 09a (OD-THAT-SAT-19-ISOLATED-01); frozen Wave 2 pins stay untouched.
export const ISOLATED_THAT_SAT_09A_UNIT_DIGEST='cb0dbb781674772467a2b8608783c6905d68149f06deb05d9c7b47e60a0551a7';
export function wave2IsolatedRelationDigest(){return 'fbe9f247aac278f000b8875dbde8feb38c4f75d82ca3f7955c0366ec6cecd8b6';}
// Tài Bạch (non-Menh) source family: an additive, separately pinned registration (tai-bach-registry-pins.v1.json). It never
// widens the Menh-only wave1/wave2 anchors and changes no Ref001/Menh unit digest; the frozen P1 relation registry is used as is.
const taiBachPins = JSON.parse(readFileSync(new URL('./tai-bach-registry-pins.v1.json', import.meta.url), 'utf8'));
freeze(taiBachPins);
const taiBachFamilyMap = indexFamilies(taiBachPins.families);
export function taiBachFamily(unitId){return taiBachFamilyMap.get(unitId)??null;}
// P2 palace families (non-Menh palaces other than Tài Bạch / Quan Lộc: Phúc Đức, Điền Trạch, ...): an additive, separately pinned
// registration (palace-registry-pins.v1.json, wave 5). Each family names its one palace; no existing unit digest changes.
const palacePins = JSON.parse(readFileSync(new URL('./palace-registry-pins.v1.json', import.meta.url), 'utf8'));
freeze(palacePins);
const palaceFamilyMap = indexFamilies(palacePins.families);
export function palaceFamily(unitId){return palaceFamilyMap.get(unitId)??null;}
// Quan Lộc (non-Menh) source families: an additive, separately pinned registration (quan-loc-registry-pins.v1.json). It never
// widens the Menh-only wave1/wave2 anchors above and changes no Ref001/Menh unit digest. The Ref001 P1 relation registry is used as is.
const quanLocPins = JSON.parse(readFileSync(new URL('./quan-loc-registry-pins.v1.json', import.meta.url), 'utf8'));
freeze(quanLocPins);
const quanLocFamilyMap = indexFamilies(quanLocPins.families);
export function quanLocFamily(unitId){return quanLocFamilyMap.get(unitId)??null;}
// Final Quan Lộc relation registry digest: the frozen P1 relations plus the reviewed additive successor (quan-loc-relation-successors.v1.json).
export function quanLocRelationDigest(){return quanLocPins.relationSuccessors.relations;}
// Supporting-star T1 source family: separately pinned star/function-palace anchors and exact multiline source spans.
// This adds no source meaning, owner convention or public release to the existing J2 families.
const supportingContextPins = JSON.parse(readFileSync(new URL('./supporting-context-registry-pins.v1.json', import.meta.url), 'utf8'));
freeze(supportingContextPins);
// A separately pinned successor preserves the frozen Giai Than descriptor and loader contract.
const supportingKhongPins = JSON.parse(readFileSync(new URL('./supporting-thien-khong-context-registry-pins.v1.json', import.meta.url), 'utf8'));
freeze(supportingKhongPins);
const supportingTueTuongPins = JSON.parse(readFileSync(new URL('./supporting-tue-cai-tuong-context-registry-pins.v1.json', import.meta.url), 'utf8'));
freeze(supportingTueTuongPins);
const supportingLuuPhaPins = JSON.parse(readFileSync(new URL('./supporting-luu-ha-pha-toai-context-registry-pins.v1.json', import.meta.url), 'utf8'));
freeze(supportingLuuPhaPins);
const supportingKiepSatPins = JSON.parse(readFileSync(new URL('./supporting-kiep-sat-context-registry-pins.v1.json', import.meta.url), 'utf8'));
freeze(supportingKiepSatPins);
// SUPPORTING_TOAN_THU (J2) family: host-only Toàn Thư quyển 2 supporting clauses (supporting-toan-thu-wave3-context-1). Its families carry
// sourceKind 'TOAN_THU_J2' and are checked against TOAN_THU_J2_SOURCE below; T1 families (no sourceKind) keep the SUPPORTING_T1 check unchanged.
const supportingToanThu3Pins = JSON.parse(readFileSync(new URL('./supporting-toan-thu-wave3-context-registry-pins.v1.json', import.meta.url), 'utf8'));
freeze(supportingToanThu3Pins);
if(supportingToanThu3Pins.families.some(f=>f.sourceKind!=='TOAN_THU_J2'))throw Error('SUPPORTING_TOAN_THU_FAMILY_INVALID');
const supportingToanThu3BPins = JSON.parse(readFileSync(new URL('./supporting-toan-thu-wave3-b-context-registry-pins.v1.json', import.meta.url), 'utf8'));
freeze(supportingToanThu3BPins);
if(supportingToanThu3BPins.families.some(f=>f.sourceKind!=='TOAN_THU_J2'))throw Error('SUPPORTING_TOAN_THU_FAMILY_INVALID');
const supportingToanThu3CPins = JSON.parse(readFileSync(new URL('./supporting-toan-thu-wave3-c-context-registry-pins.v1.json', import.meta.url), 'utf8'));
freeze(supportingToanThu3CPins);
if(supportingToanThu3CPins.families.some(f=>f.sourceKind!=='TOAN_THU_J2'))throw Error('SUPPORTING_TOAN_THU_FAMILY_INVALID');
const supportingToanThuSupCtxW7Pins = JSON.parse(readFileSync(new URL('./supporting-toan-thu-supctx-w7-context-registry-pins.v1.json', import.meta.url), 'utf8'));
freeze(supportingToanThuSupCtxW7Pins);
if(supportingToanThuSupCtxW7Pins.families.some(f=>f.sourceKind!=='TOAN_THU_J2'))throw Error('SUPPORTING_TOAN_THU_FAMILY_INVALID');
const supportingToanThuTier1W26Pins = JSON.parse(readFileSync(new URL('./supporting-toan-thu-tier1-w26-context-registry-pins.v1.json', import.meta.url), 'utf8'));
freeze(supportingToanThuTier1W26Pins);
if(supportingToanThuTier1W26Pins.families.some(f=>f.sourceKind!=='TOAN_THU_J2'))throw Error('SUPPORTING_TOAN_THU_FAMILY_INVALID');
const supportingToanThuExplicitS004Pins = JSON.parse(readFileSync(new URL('./supporting-toan-thu-explicit-s004-context-registry-pins.v1.json', import.meta.url), 'utf8'));
freeze(supportingToanThuExplicitS004Pins);
if(supportingToanThuExplicitS004Pins.families.some(f=>f.sourceKind!=='TOAN_THU_J2'))throw Error('SUPPORTING_TOAN_THU_FAMILY_INVALID');
const supportingToanThuExplicitExp1Pins = JSON.parse(readFileSync(new URL('./supporting-toan-thu-explicit-exp1-context-registry-pins.v1.json', import.meta.url), 'utf8'));
freeze(supportingToanThuExplicitExp1Pins);
if(supportingToanThuExplicitExp1Pins.families.some(f=>f.sourceKind!=='TOAN_THU_J2'))throw Error('SUPPORTING_TOAN_THU_FAMILY_INVALID');
const supportingToanThuExplicitExp23Pins = JSON.parse(readFileSync(new URL('./supporting-toan-thu-explicit-exp23-context-registry-pins.v1.json', import.meta.url), 'utf8'));
freeze(supportingToanThuExplicitExp23Pins);
if(supportingToanThuExplicitExp23Pins.families.some(f=>f.sourceKind!=='TOAN_THU_J2'))throw Error('SUPPORTING_TOAN_THU_FAMILY_INVALID');
const supportingP9dExplicitPins = JSON.parse(readFileSync(new URL('./supporting-p9d-j2-explicit-registry-pins.v1.json', import.meta.url), 'utf8'));
freeze(supportingP9dExplicitPins);
if(supportingP9dExplicitPins.families.some(f=>f.sourceKind!=='TOAN_THU_J2'))throw Error('SUPPORTING_TOAN_THU_FAMILY_INVALID');
const supportingP10eExplicitPins = JSON.parse(readFileSync(new URL('./supporting-p10e-j2-explicit-registry-pins.v1.json', import.meta.url), 'utf8'));
freeze(supportingP10eExplicitPins);
if(supportingP10eExplicitPins.families.some(f=>f.sourceKind!=='TOAN_THU_J2'))throw Error('SUPPORTING_TOAN_THU_FAMILY_INVALID');
const supportingP11cExplicitPins = JSON.parse(readFileSync(new URL('./supporting-p11c-j2-explicit-registry-pins.v1.json', import.meta.url), 'utf8'));
freeze(supportingP11cExplicitPins);
if(supportingP11cExplicitPins.families.some(f=>f.sourceKind!=='TOAN_THU_J2'))throw Error('SUPPORTING_TOAN_THU_FAMILY_INVALID');
const supportingP12cExplicitPins = JSON.parse(readFileSync(new URL('./supporting-p12c-j2-tail-registry-pins.v1.json', import.meta.url), 'utf8'));
freeze(supportingP12cExplicitPins);
if(supportingP12cExplicitPins.families.some(f=>f.sourceKind!=='TOAN_THU_J2'))throw Error('SUPPORTING_TOAN_THU_FAMILY_INVALID');
// Controlled Level-C derived supporting-star contextual cohorts (MDC-LEVELC/1#OD-SUP-DERIVED-01).
const supportingLevelCPins = JSON.parse(readFileSync(new URL('./supporting-levelc-context-registry-pins.v1.json', import.meta.url), 'utf8'));
freeze(supportingLevelCPins);
if(supportingLevelCPins.families.some(f=>f.sourceKind!=='SUPPORTING_LEVEL_C_DERIVED'))throw Error('SUPPORTING_LEVELC_FAMILY_INVALID');
// Phase 13F bounded local MIT iztro J1 supporting excerpts (MDC-CT13-06-J1-SUP/1#OD-J1-IZTRO-SUP-EXCERPTS-01; 0 major-star authority).
const supportingP13fJ1SupPins = JSON.parse(readFileSync(new URL('./supporting-p13f-j1-sup-registry-pins.v1.json', import.meta.url), 'utf8'));
freeze(supportingP13fJ1SupPins);
if(supportingP13fJ1SupPins.families.some(f=>f.sourceKind!=='TOAN_THU_J1_SUP'))throw Error('SUPPORTING_TOAN_THU_J1_SUP_FAMILY_INVALID');
const supportingContextFamilyMap = indexFamilies([...supportingContextPins.families,...supportingKhongPins.families,...supportingTueTuongPins.families,...supportingLuuPhaPins.families,...supportingKiepSatPins.families,...supportingToanThu3Pins.families,...supportingToanThu3BPins.families,...supportingToanThu3CPins.families,...supportingToanThuSupCtxW7Pins.families,...supportingToanThuTier1W26Pins.families,...supportingToanThuExplicitS004Pins.families,...supportingToanThuExplicitExp1Pins.families,...supportingToanThuExplicitExp23Pins.families,...supportingP9dExplicitPins.families,...supportingP10eExplicitPins.families,...supportingP11cExplicitPins.families,...supportingP12cExplicitPins.families,...supportingLevelCPins.families,...supportingP13fJ1SupPins.families]);
export function supportingContextFamily(unitId){return supportingContextFamilyMap.get(unitId)??null;}
// The one J2 witness a TOAN_THU_J2 family may cite: fixed source id, edition, path and full LF file SHA-256 (never taken from the packet).
export const TOAN_THU_J2_SOURCE=Object.freeze({sourceId:'ziwei-quanshu-iztro-transcription',editionId:'iztro-juan2-2f00e2ab0c80',
    path:'docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt',fileLfSha256:'b824c61e1bdec55ecdc7123ff1e79bce9648f07d67d054c43a59ce731572d4a7'});
// The two MIT iztro@2f00e2ab local J1 excerpt witnesses a TOAN_THU_J1_SUP family may cite (MDC-CT13-06-J1-SUP/1).
export const TOAN_THU_J1_SUP_SOURCES=Object.freeze({
    'docs/knowledge/research/knowledge-first-batch-9/qa-assistants-excerpt.txt':Object.freeze({
        sourceId:'ziwei-quanshu-iztro-j1-qa-assistants',editionId:'iztro-juan1-2f00e2ab0c80',
        path:'docs/knowledge/research/knowledge-first-batch-9/qa-assistants-excerpt.txt',
        fileLfSha256:'e86b5411a65688e22d39d9a81d92a7427b081ba9f12899f3eb6c33f6d1247661'
    }),
    'docs/knowledge/research/knowledge-first-batch-9/juan1-fawei-excerpt.txt':Object.freeze({
        sourceId:'ziwei-quanshu-iztro-j1-fawei',editionId:'iztro-juan1-2f00e2ab0c80',
        path:'docs/knowledge/research/knowledge-first-batch-9/juan1-fawei-excerpt.txt',
        fileLfSha256:'d77f1e9344638b547a92b05b0e85cc7cc17bfbcb60f6522fd6a88221ead710cf'
    })
});
// Canonical 79-star Level-C general-basis source for SUPPORTING_LEVEL_C_DERIVED units (OD-SUP-DERIVED-01).
export const SUPPORTING_LEVELC_BASIS_SOURCE=Object.freeze({sourceId:'b3-supporting-star-release-v1-basis',editionId:'supporting-star-release.v1',
    path:'docs/knowledge/research/v3-p2-supporting-levelc-general-basis/supporting-general-basis-79.txt',fileLfSha256:'b2b0c57619d380dcdbe7a5105b7c8072b14ebba90c8cb77e4337a0d78aec5c51'});
// Phase B1-B2 Major-Star Completion family (MDC-CT13/1 explicit + MDC-LEVELC-MAJOR/1 clean-room derived).
const majorCompletionPins = JSON.parse(readFileSync(new URL('./major-completion-registry-pins.v1.json', import.meta.url), 'utf8'));
freeze(majorCompletionPins);
if(majorCompletionPins.families.some(f=>!['MAJOR_CT13_EXPLICIT','MAJOR_LEVEL_C_DERIVED'].includes(f.sourceKind)))throw Error('MAJOR_COMPLETION_FAMILY_INVALID');
const majorCompletionFamilyMap = indexFamilies(majorCompletionPins.families);
export function majorCompletionFamily(unitId,digest){const f=majorCompletionFamilyMap.get(unitId)??null;if(!f)return null;if(digest!==undefined&&f.units[unitId]!==digest)return null;return f;}
export const MAJOR_LEVELC_BASIS_SOURCE=Object.freeze({sourceId:'b3-major-star-release-v2-clean-basis',editionId:'major-general-basis-14.v1',
    path:'docs/knowledge/research/v3-p2-major-levelc-general-basis/major-general-basis-14.txt',fileLfSha256:'8d0d2887fb419f4321e07e4af5cc21a84705cfcddd08287494fd7abcee1ccb5e'});
// Supporting successor encodings (supporting-pha-toai-r2-context-registry-pins.v1.json) carry a base id under their own pinned digest:
// matched by id AND digest, so the unchanged base bytes still resolve to the base registration.
const supportingPhaToaiR2Pins = JSON.parse(readFileSync(new URL('./supporting-pha-toai-r2-context-registry-pins.v1.json', import.meta.url), 'utf8'));
freeze(supportingPhaToaiR2Pins);
export function supportingSuccessorFamily(unitId,digest){return supportingPhaToaiR2Pins.families.find(f=>Object.hasOwn(f.units,unitId)&&f.units[unitId]===digest)??null;}
// EXP-4 additive re-authored supporting encodings (supporting-toan-thu-explicit-exp4-context-registry-pins.v1.json):
// matched by id AND digest so frozen EXP23 pins and digests stay completely untouched.
const supportingExp4Pins = JSON.parse(readFileSync(new URL('./supporting-toan-thu-explicit-exp4-context-registry-pins.v1.json', import.meta.url), 'utf8'));
freeze(supportingExp4Pins);
if(supportingExp4Pins.families.some(f=>f.sourceKind!=='TOAN_THU_J2'))throw Error('SUPPORTING_TOAN_THU_FAMILY_INVALID');
export function supportingExp4Family(unitId,digest){return supportingExp4Pins.families.find(f=>Object.hasOwn(f.units,unitId)&&f.units[unitId]===digest)??null;}
const supportingP12cRem3Pins = JSON.parse(readFileSync(new URL('./supporting-p12c-j2-tail-rem3-registry-pins.v1.json', import.meta.url), 'utf8'));
freeze(supportingP12cRem3Pins);
if(supportingP12cRem3Pins.families.some(f=>f.sourceKind!=='TOAN_THU_J2'))throw Error('SUPPORTING_TOAN_THU_FAMILY_INVALID');
export function supportingP12cRem3Family(unitId,digest){return supportingP12cRem3Pins.families.find(f=>Object.hasOwn(f.units,unitId)&&f.units[unitId]===digest)??null;}
export function wave1Blocked(raw){return ['MIGRATION_PENDING','BLOCKED_RESEARCH'].includes(raw.encodeStatus);}
export function wave1RelationDigest(){return wave1Pins.relations;}
export function wave1R2RelationDigest(){return wave1R2Pins.relations;}
// interpretation-unit:3 validator: Ajv standalone code generated from schemas/common.v2 + interpretation-unit.v3 with the same
// options (backend/scripts/buildP2UnitValidator.mjs, --check gate). Dependency-free, so this module and the release ledger check that
// reaches it (scripts/release/check-star-ledger.mjs) also run from scripts/trust/run-at-base.mjs, where node_modules is absent.
const schema = validateInterpretationUnitV3;
const packetRef = 'docs/knowledge/research/v3-p2-ref001-star-specs/star-specs.json';
function freeze(x) { if (x && typeof x === 'object' && !Object.isFrozen(x)) { Object.values(x).forEach(freeze); Object.freeze(x); } return x; }
const P2_SNAP_LIMITS = Object.freeze({ nodes: 65536, depth: 48, keys: 1024, string: 1 << 20 });
const FORBIDDEN_SNAP_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
const frozenPlainMeta = new WeakMap();
const sourceTextCache = new Map();
function getSourceTextInfo(rawText) {
    let info = sourceTextCache.get(rawText);
    if (info) return info;
    const text = rawText.replace(/\r\n/g, '\n');
    const lfSha = createHash('sha256').update(text).digest('hex');
    const lines = text.split('\n');
    const byteLen = Buffer.byteLength(rawText, 'utf8');
    info = Object.freeze({ text, lfSha, lines, byteLen });
    if (sourceTextCache.size >= 16) sourceTextCache.delete(sourceTextCache.keys().next().value);
    sourceTextCache.set(rawText, info);
    return info;
}
// Verifies whether `root` is a mathematically immutable, deeply-frozen plain-data structure within P2 limits.
// Once verified, its node count, aggregate text bytes, and reviewedDigest can never change.
export function verifiedFrozenP2Meta(root) {
    if (root === null || typeof root !== 'object' || types.isProxy(root) || !Object.isFrozen(root)) return null;
    const cached = frozenPlainMeta.get(root);
    if (cached !== undefined) return cached;
    let nodes = 0, textBytes = 0;
    const active = new Set();
    const walk = (v, level) => {
        if (++nodes > P2_SNAP_LIMITS.nodes || level > P2_SNAP_LIMITS.depth) return false;
        if (v === null) return true;
        const t = typeof v;
        if (t === 'boolean' || (t === 'number' && Number.isFinite(v))) return true;
        if (t === 'string') {
            if (v.length > P2_SNAP_LIMITS.string) return false;
            textBytes += Buffer.byteLength(v, 'utf8');
            return textBytes <= (4 << 20);
        }
        if (t !== 'object' || types.isProxy(v) || !Object.isFrozen(v) || active.has(v)) return false;
        const isArr = Array.isArray(v);
        const proto = Object.getPrototypeOf(v);
        if (isArr ? proto !== Array.prototype : proto !== Object.prototype && proto !== null) return false;
        if (isArr && v.length > P2_SNAP_LIMITS.keys) return false;
        const own = Reflect.ownKeys(v);
        const n = own.length;
        if (n > P2_SNAP_LIMITS.keys + 1) return false;
        for (let i = 0; i < n; i++) if (typeof own[i] !== 'string') return false;
        active.add(v);
        if (isArr) {
            const len = v.length;
            if (n !== len + 1 || own[len] !== 'length') { active.delete(v); return false; }
            for (let i = 0; i < len; i++) {
                const k = own[i];
                const d = Object.getOwnPropertyDescriptor(v, k);
                if (!d || !d.enumerable || d.writable || d.configurable || !Object.hasOwn(d, 'value')) { active.delete(v); return false; }
                textBytes += Buffer.byteLength(k, 'utf8');
                if (textBytes > (4 << 20) || !walk(d.value, level + 1)) { active.delete(v); return false; }
            }
        } else {
            for (let i = 0; i < n; i++) {
                const k = own[i];
                const d = Object.getOwnPropertyDescriptor(v, k);
                if (!d || !d.enumerable || d.writable || d.configurable || !Object.hasOwn(d, 'value') || FORBIDDEN_SNAP_KEYS.has(k)) { active.delete(v); return false; }
                textBytes += Buffer.byteLength(k, 'utf8');
                if (textBytes > (4 << 20) || !walk(d.value, level + 1)) { active.delete(v); return false; }
            }
        }
        active.delete(v);
        return true;
    };
    if (!walk(root, 0)) return null;
    const meta = { nodes, textBytes, digest: null };
    frozenPlainMeta.set(root, meta);
    return meta;
}
export function cachedFrozenReviewedDigest(v) {
    const meta = verifiedFrozenP2Meta(v);
    if (!meta) return reviewedDigest(v);
    if (meta.digest === null) meta.digest = reviewedDigest(v);
    return meta.digest;
}
function snapshotP2ReadOnly(x) {
    const rootMeta = verifiedFrozenP2Meta(x);
    if (rootMeta) return x;
    if (x && typeof x === 'object' && !Array.isArray(x) && !types.isProxy(x)) {
        const proto = Object.getPrototypeOf(x);
        if (proto === Object.prototype || proto === null) {
            const own = Reflect.ownKeys(x);
            if (own.length <= P2_SNAP_LIMITS.keys && own.every(k => typeof k === 'string' && !FORBIDDEN_SNAP_KEYS.has(k))) {
                let totalNodes = 1, totalBytes = 0, fastOk = true;
                const out = {};
                for (let i = 0; i < own.length; i++) {
                    const k = own[i];
                    const d = Object.getOwnPropertyDescriptor(x, k);
                    if (!d || !d.enumerable || !Object.hasOwn(d, 'value')) { fastOk = false; break; }
                    totalBytes += Buffer.byteLength(k, 'utf8');
                    const val = d.value;
                    if (typeof val === 'string') {
                        if (val.length > P2_SNAP_LIMITS.string) { fastOk = false; break; }
                        totalNodes += 1;
                        totalBytes += sourceTextCache.has(val) ? sourceTextCache.get(val).byteLen : Buffer.byteLength(val, 'utf8');
                        out[k] = val;
                    } else if (val === null || typeof val === 'boolean' || (typeof val === 'number' && Number.isFinite(val))) {
                        totalNodes += 1;
                        out[k] = val;
                    } else {
                        const cm = verifiedFrozenP2Meta(val);
                        if (cm) {
                            totalNodes += cm.nodes;
                            totalBytes += cm.textBytes;
                            out[k] = val;
                        } else {
                            const s = snapshotData(val, { nodes: P2_SNAP_LIMITS.nodes - totalNodes, depth: P2_SNAP_LIMITS.depth - 1, keys: P2_SNAP_LIMITS.keys, string: P2_SNAP_LIMITS.string });
                            if (!s.ok) { fastOk = false; break; }
                            let subBytes = 0, subNodes = 0;
                            const visit = v => {
                                subNodes += 1;
                                if (typeof v === 'string') { subBytes += Buffer.byteLength(v, 'utf8'); if (totalBytes + subBytes > (4 << 20)) throw Error('AGGREGATE_TEXT_LIMIT'); }
                                else if (v && typeof v === 'object') for (const [ck, child] of Object.entries(v)) { subBytes += Buffer.byteLength(ck, 'utf8'); if (totalBytes + subBytes > (4 << 20)) throw Error('AGGREGATE_TEXT_LIMIT'); visit(child); }
                            };
                            visit(s.value);
                            totalNodes += subNodes;
                            totalBytes += subBytes;
                            out[k] = s.value;
                        }
                    }
                    if (totalNodes > P2_SNAP_LIMITS.nodes) { fastOk = false; break; }
                    if (totalBytes > (4 << 20)) throw Error('AGGREGATE_TEXT_LIMIT');
                }
                if (fastOk) return out;
            }
        }
    }
    return snapshotP2Data(x);
}
export const snapshotP2Data = x => {
    const s = snapshotData(x, P2_SNAP_LIMITS);
    if (!s.ok) throw Error('INVALID_DATA');
    // Bound aggregate text before canonical digest serialization or Ajv; repeated strings count at every occurrence.
    let textBytes = 0;
    const add = text => { textBytes += Buffer.byteLength(text, 'utf8'); if (textBytes > (4 << 20)) throw Error('AGGREGATE_TEXT_LIMIT'); };
    const visit = value => {
        if (typeof value === 'string') add(value);
        else if (value && typeof value === 'object') for (const [key, child] of Object.entries(value)) { add(key); visit(child); }
    };
    visit(s.value);
    return s.value;
};
const snap = snapshotP2Data;
const hash = text => createHash('sha256').update(text).digest('hex');
const fail = code => { throw Error(code); };
function checkedContext(input) {
    const c = snapshotP2ReadOnly(input), { raw, source } = c;
    const rawDigest = raw ? cachedFrozenReviewedDigest(raw) : null;
    const family1=raw&&(wave1Family(raw.unitId)??wave1R2Family(raw.unitId)), family2=raw&&!family1?wave2Family(raw.unitId):null, family=family1||family2||null;
    // A Quan Lộc r2 successor carries a batch-1 id under its own pinned digest (quan-loc-r2-registry-pins.v1.json): matched by id AND digest,
    // so the batch-1 bytes still resolve to the batch-1 registration.
    const familyR2=raw&&!family?quanLocR2Family(raw.unitId,rawDigest):null;
    // A palace-family (wave 5) successor resolves the same way (palace-successor-pins.v1.json, palaceSuccessors.js): id AND digest.
    const family3=raw&&!family?(familyR2??quanLocFamily(raw.unitId)):null, family4=raw&&!family?taiBachFamily(raw.unitId):null, family5=raw&&!family&&!family3&&!family4?(palaceSuccessorFamily(raw.unitId,rawDigest)??palaceFamily(raw.unitId)):null;
    const supportingFamily=raw&&!family&&!family3&&!family4&&!family5?(supportingP12cRem3Family(raw.unitId,rawDigest)??supportingExp4Family(raw.unitId,rawDigest)??supportingSuccessorFamily(raw.unitId,rawDigest)??supportingContextFamily(raw.unitId)):null;
    const majorCompFamily=raw&&!family&&!family3&&!family4&&!family5&&!supportingFamily?majorCompletionFamily(raw.unitId,rawDigest):null;
    const registration=family??family3??family4??family5??supportingFamily??majorCompFamily??{...pins,packetRef};
    const expectedUnitDigest=c.isolatedThatSat19===true&&raw?.unitId==='M3:menh:that_sat:09a'?ISOLATED_THAT_SAT_09A_UNIT_DIGEST:registration.units[raw?.unitId];
    if (!raw || rawDigest !== expectedUnitDigest || cachedFrozenReviewedDigest(source) !== registration.source
        || cachedFrozenReviewedDigest(c.p1Conventions) !== registration.p1Conventions || cachedFrozenReviewedDigest(c.p2Conventions) !== registration.p2Conventions) fail('P2_REGISTRY_MISMATCH');
    const textInfo = typeof c.sourceText === 'string' ? getSourceTextInfo(c.sourceText) : null;
    if (textInfo === null || textInfo.lfSha !== source.fileLfSha256) fail('SOURCE_INTEGRITY_FAILURE');
    if(supportingFamily){
        const {line,endLine,lfSpanSha256}=raw.locator,lines=textInfo.lines;
        if(!Number.isInteger(line)||!Number.isInteger(endLine)||line<1||endLine<line||endLine>lines.length||endLine-line>=16)fail('SOURCE_INTEGRITY_FAILURE');
        const span=lines.slice(line-1,endLine).join('\n');
        if(supportingFamily.sourceKind===undefined){
            if(source.path!==raw.locator.path||raw.locator.source!=='T1'||source.sourceId!=='thai-thu-lang-tan-bien'||hash(span)!==lfSpanSha256||span!==raw.clause)fail('SOURCE_INTEGRITY_FAILURE');
        }else if(supportingFamily.sourceKind==='TOAN_THU_J2'){
            // At least SUPPORTING_T1 strictness, plus: the fixed J2 witness (id, edition, path, full LF hash), a J2 locator only (never T1/J3),
            // a bounded whole-line or multiline span (< 16 lines, enforced above), and the exact registered star:palace cell.
            const w=TOAN_THU_J2_SOURCE;
            if(source.path!==w.path||raw.locator.path!==w.path||source.sourceId!==w.sourceId||source.editionId!==w.editionId||source.fileLfSha256!==w.fileLfSha256||textInfo.lfSha!==w.fileLfSha256
                ||raw.locator.source!=='J2'||hash(span)!==lfSpanSha256||span!==raw.clause||!raw.clause)fail('SOURCE_INTEGRITY_FAILURE');
            if(!Array.isArray(supportingFamily.cells)||!supportingFamily.cells.includes(`${raw.starId}:${raw.palace}`))fail('SUPPORTING_CONTEXT_INVALID_ANCHOR');
        }else if(supportingFamily.sourceKind==='TOAN_THU_J1_SUP'){
            const w=Object.hasOwn(TOAN_THU_J1_SUP_SOURCES,source.path)?TOAN_THU_J1_SUP_SOURCES[source.path]:null;
            const starMeta=typeof raw.starId==='string'?getStarById(raw.starId):null;
            if(!w||!starMeta||starMeta.category==='chinh_tinh'||source.path!==w.path||raw.locator.path!==w.path||source.sourceId!==w.sourceId||source.editionId!==w.editionId||source.fileLfSha256!==w.fileLfSha256||textInfo.lfSha!==w.fileLfSha256
                ||raw.locator.source!=='J1'||hash(span)!==lfSpanSha256||span!==raw.clause||!raw.clause
                ||raw.encodeStatus!=='READY_PENDING_DECISION'||!Array.isArray(raw.blockers)||!raw.blockers.includes(DK.OD_J1_IZTRO_SUP_EXCERPTS_01))fail('SOURCE_INTEGRITY_FAILURE');
            if(!Array.isArray(supportingFamily.cells)||!supportingFamily.cells.includes(`${raw.starId}:${raw.palace}`))fail('SUPPORTING_CONTEXT_INVALID_ANCHOR');
        }else if(supportingFamily.sourceKind==='SUPPORTING_LEVEL_C_DERIVED'){
            const w=SUPPORTING_LEVELC_BASIS_SOURCE;
            if(source.path!==w.path||raw.locator.path!==w.path||source.sourceId!==w.sourceId||source.editionId!==w.editionId||source.fileLfSha256!==w.fileLfSha256||textInfo.lfSha!==w.fileLfSha256
                ||raw.locator.source!=='LEVELC_BASIS'||endLine!==line||hash(span)!==lfSpanSha256||span!==raw.clause||!raw.clause
                ||raw.encodeStatus!=='READY_PENDING_DECISION'||!Array.isArray(raw.blockers)||!raw.blockers.includes('MDC-LEVELC/1#OD-SUP-DERIVED-01'))fail('SOURCE_INTEGRITY_FAILURE');
            let basisRow=null;try{basisRow=JSON.parse(span);}catch{basisRow=null;}
            if(!basisRow||typeof basisRow!=='object'||Array.isArray(basisRow)||basisRow.starId!==raw.starId)fail('SOURCE_INTEGRITY_FAILURE');
            if(!Array.isArray(supportingFamily.cells)||!supportingFamily.cells.includes(`${raw.starId}:${raw.palace}`))fail('SUPPORTING_CONTEXT_INVALID_ANCHOR');
        }else fail('SOURCE_INTEGRITY_FAILURE');
        if(!supportingFamily.stars.includes(raw.starId)||!supportingFamily.palaces.includes(raw.palace)||raw.supporting!==true)fail('SUPPORTING_CONTEXT_INVALID_ANCHOR');
    }else if(majorCompFamily){
        if(majorCompFamily.sourceKind==='MAJOR_CT13_EXPLICIT'){
            const w=TOAN_THU_J2_SOURCE,line=textInfo.lines[raw.locator.line-1];
            if(!line||source.path!==w.path||raw.locator.path!==w.path||source.sourceId!==w.sourceId||source.editionId!==w.editionId||source.fileLfSha256!==w.fileLfSha256||textInfo.lfSha!==w.fileLfSha256
                ||raw.locator.source!=='J2'||hash(line)!==raw.locator.lfLineSha256||!line.includes(raw.clause)||!raw.clause)fail('SOURCE_INTEGRITY_FAILURE');
        }else if(majorCompFamily.sourceKind==='MAJOR_LEVEL_C_DERIVED'){
            const w=MAJOR_LEVELC_BASIS_SOURCE,{line,endLine,lfSpanSha256}=raw.locator,lines=textInfo.lines;
            if(!Number.isInteger(line)||!Number.isInteger(endLine)||line<1||endLine!==line||endLine>lines.length)fail('SOURCE_INTEGRITY_FAILURE');
            const span=lines[line-1];
            if(source.path!==w.path||raw.locator.path!==w.path||source.sourceId!==w.sourceId||source.editionId!==w.editionId||source.fileLfSha256!==w.fileLfSha256||textInfo.lfSha!==w.fileLfSha256
                ||raw.locator.source!=='LEVELC_BASIS'||hash(span)!==lfSpanSha256||span!==raw.clause||!raw.clause
                ||raw.encodeStatus!=='READY_PENDING_DECISION'||!Array.isArray(raw.blockers)||!raw.blockers.includes('MDC-LEVELC-MAJOR/1#OD-MAJ-DERIVED-01'))fail('SOURCE_INTEGRITY_FAILURE');
            let basisRow=null;try{basisRow=JSON.parse(span);}catch{basisRow=null;}
            if(!basisRow||typeof basisRow!=='object'||Array.isArray(basisRow)||basisRow.starId!==raw.starId)fail('SOURCE_INTEGRITY_FAILURE');
        }else fail('SOURCE_INTEGRITY_FAILURE');
        if(!Array.isArray(majorCompFamily.cells)||!majorCompFamily.cells.includes(`${raw.starId}:${raw.palace}`)
            ||!majorCompFamily.stars.includes(raw.starId)||!majorCompFamily.palaces.includes(raw.palace)||raw.supporting!==false)fail('MAJOR_COMPLETION_INVALID_ANCHOR');
    }else{
        const line = textInfo.lines[raw.locator.line - 1];
        if (!line || source.path !== raw.locator.path || raw.locator.source !== 'J2' || hash(line) !== raw.locator.lfLineSha256 || !line.includes(raw.clause)) fail('SOURCE_INTEGRITY_FAILURE');
    }
    if(family1 && (raw.palace!=='menh' || !['pha_quan','vu_khuc','cu_mon','thien_tuong'].includes(raw.starId)))fail('WAVE1_INVALID_ANCHOR');
    if(family2 && (raw.palace!=='menh' || !family2.stars.includes(raw.starId)))fail('WAVE2_INVALID_ANCHOR');
    if(family3 && (raw.palace!=='quan_loc' || !family3.stars.includes(raw.starId)))fail('QUAN_LOC_INVALID_ANCHOR');
    if(family4 && (raw.palace!==(family4.palace??'tai_bach') || !family4.stars.includes(raw.starId)))fail('TAI_BACH_INVALID_ANCHOR');
    if(family5 && (raw.palace!==family5.palace || !family5.stars.includes(raw.starId)))fail('PALACE_INVALID_ANCHOR');
    // `wave1` marks the shared M3 packet layout; `wave` distinguishes the registration family (3 = Quan Loc, 4 = Tai Bach, 5 = palace families).
    return {...c,textInfo,registration,expectedUnitDigest,wave1:!!family,wave:family1?1:family2?2:family3?3:family4?4:family5?5:0,supportingContext:!!supportingFamily,
        majorCompletion:!!majorCompFamily,
        majorCompletionSourceFamily:majorCompFamily?majorCompFamily.sourceKind:null,
        supportingSourceFamily:supportingFamily?(supportingFamily.sourceKind==='TOAN_THU_J2'?'SUPPORTING_TOAN_THU':supportingFamily.sourceKind==='TOAN_THU_J1_SUP'?'SUPPORTING_TOAN_THU_J1_SUP':supportingFamily.sourceKind==='SUPPORTING_LEVEL_C_DERIVED'?'SUPPORTING_LEVEL_C_DERIVED':'SUPPORTING_T1'):null,quanLocR2:!!familyR2};
}
/**
 * Decision keys a palace-family (wave 5) source unit waits on. READY with no blockers -> []. READY_PENDING_DECISION -> its blockers, which
 * must be a non-empty, duplicate-free list of P2_REACHABLE_DECISION_KEYS (sorted copy). Any other wave-5 unit with blockers, or a pending unit
 * with an unknown key, is not executable (fail closed). The keys never activate anything: domainContractBatch.js lifts the pending
 * downgrade only when every key is active in an authority capability resolved from the trusted base.
 */
export function palacePendingDecisions(raw){
    const b=raw?.blockers;
    if(!Array.isArray(b))fail('PALACE_BLOCKERS_INVALID');
    if(raw.encodeStatus!=='READY_PENDING_DECISION'){if(b.length)fail('PALACE_BLOCKERS_NOT_EXECUTABLE');return [];}
    const allow=raw?.unitId==='P2:liem_trinh:quan_loc:1'
        ?QUAN_LOC_R2_REACHABLE_DECISION_KEYS
        :(raw?.starId==='thai_duong'&&P2BR_DN_EXT_PALACES.includes(raw?.palace))
            ?P2BR_DN_EXT_REACHABLE_DECISION_KEYS
            :P2_REACHABLE_DECISION_KEYS;
    if(!b.length||new Set(b).size!==b.length||b.some(k=>typeof k!=='string'||!allow.includes(k)))fail('PALACE_DECISION_BLOCKER_INVALID');
    return [...b].sort();
}
export function supportingPendingDecisions(raw,{j1Sup=false}={}){
    const b=raw?.blockers??[];
    if(!Array.isArray(b))fail('SUPPORTING_BLOCKERS_INVALID');
    if(raw.encodeStatus!=='READY_PENDING_DECISION')return [];
    const allow=j1Sup===true?J1_SUP_REACHABLE_DECISION_KEYS:SUPPORTING_REACHABLE_DECISION_KEYS;
    if(!b.length||new Set(b).size!==b.length||b.some(k=>typeof k!=='string'||!allow.includes(k)))fail('SUPPORTING_DECISION_BLOCKER_INVALID');
    return [...b].sort();
}
export function majorCompletionPendingDecisions(raw){
    const b=raw?.blockers??[];
    if(!Array.isArray(b))fail('MAJOR_COMPLETION_BLOCKERS_INVALID');
    if(raw.encodeStatus!=='READY_PENDING_DECISION')return [];
    // The 101 clean-slate CO1 non-netting rows have separately pinned raw
    // identities in precisely these five reviewed-source families. Only
    // an exact digest in one of them reaches the already-existing CO1
    // allowlist; other major-completion units retain their frozen keys.
    // This does not activate any key or make a WITHHELD record public.
    const co1Family=b.includes(DK.CO1_OPPOSING_NONNET)
        ? majorCompletionFamily(raw?.unitId,reviewedDigest(raw)) : null;
    const exactCo1=co1Family?.sourceKind==='MAJOR_CT13_EXPLICIT'
        && ['major-p13c1-co1-nonnet','major-p13c2-co1-nonnet','major-p13c3-co1-nonnet','major-p14b1-co1-nonnet','major-p14b2-co1-nonnet'].includes(co1Family.id);
    const allow=exactCo1 ? MAJOR_COMPLETION_CO1_NONNET_REACHABLE_DECISION_KEYS
        : (raw?.starId==='thai_duong'&&P2BR_DN_EXT_PALACES.includes(raw?.palace))
            ? [...MAJOR_COMPLETION_REACHABLE_DECISION_KEYS,DK.OD_P2BR_DN_TY_NGO_3PAL_01]
            : MAJOR_COMPLETION_REACHABLE_DECISION_KEYS;
    if(!b.length||new Set(b).size!==b.length||b.some(k=>typeof k!=='string'||!allow.includes(k)))fail('MAJOR_COMPLETION_DECISION_BLOCKER_INVALID');
    return [...b].sort();
}
export function validateP2SourceRecord(input){
    try{const c=checkedContext(input);return freeze({valid:true,raw:c.raw,wave1:c.wave1,errors:[]});}
    catch(e){return freeze({valid:false,raw:null,wave1:false,errors:[{path:'/',code:e.message}]});}
}
/**
 * F-B2-01 (MDC-CO1-NONNET/1#CO1-OPPOSING-NONNET): top-level exclusionSourceLines SHA-256 verification against pinned
 * TOAN_THU_J2_SOURCE and non-netting metadata enforcement whenever a unit declares MDC-CO1-NONNET/1#CO1-OPPOSING-NONNET,
 * running even when raw.exclusion === null (which annotate() short-circuits before line-level hash checks).
 */
export function verifyCo1NonnetEncoding({ raw, source, sourceText }) {
    const blockers = Array.isArray(raw?.blockers) ? raw.blockers : [];
    if (!blockers.includes(DK.CO1_OPPOSING_NONNET)) return { checked: false, linesVerified: 0 };
    const starMeta = typeof raw?.starId === 'string' ? getStarById(raw.starId) : null;
    if (!starMeta || starMeta.category !== 'chinh_tinh' || typeof raw?.palace !== 'string' || raw.palace === 'menh') {
        fail('CO1_NONNET_SCOPE_INVALID');
    }
    const w = TOAN_THU_J2_SOURCE;
    const textInfo = typeof sourceText === 'string' ? getSourceTextInfo(sourceText) : null;
    if (!source || source.path !== w.path || source.sourceId !== w.sourceId || source.editionId !== w.editionId
        || source.fileLfSha256 !== w.fileLfSha256 || !textInfo || textInfo.lfSha !== w.fileLfSha256) {
        fail('CO1_NONNET_SOURCE_INTEGRITY_FAILURE');
    }
    const exLines = raw?.exclusionSourceLines;
    if (!Array.isArray(exLines) || exLines.length === 0) {
        fail('CO1_NONNET_EXCLUSION_SOURCE_LINES_REQUIRED');
    }
    for (const ref of exLines) {
        if (!ref || typeof ref !== 'object' || !Number.isInteger(ref.line) || ref.line < 1 || ref.line > textInfo.lines.length
            || typeof ref.lfLineSha256 !== 'string' || !/^[a-f0-9]{64}$/.test(ref.lfLineSha256)) {
            fail('CO1_NONNET_EXCLUSION_SOURCE_LINES_INVALID');
        }
        const line = textInfo.lines[ref.line - 1];
        if (hash(line) !== ref.lfLineSha256) {
            fail('CO1_NONNET_EXCLUSION_SOURCE_LINES_DIGEST_MISMATCH');
        }
    }
    if (raw?.nonNetting !== undefined && raw?.co1NonNetting !== undefined) {
        fail('CO1_NONNET_METADATA_INVALID');
    }
    const nonNet = raw?.nonNetting ?? raw?.co1NonNetting ?? null;
    if (!nonNet || typeof nonNet !== 'object' || Array.isArray(nonNet)
        || nonNet.netting !== false || nonNet.scoring !== 'NONE' || nonNet.winner !== null) {
        fail('CO1_NONNET_METADATA_INVALID');
    }
    return { checked: true, linesVerified: exLines.length };
}
function compile(c) {
    const { raw: r, source, registration, expectedUnitDigest } = c;
    if(c.wave1 && wave1Blocked(r))fail(r.encodeStatus);
    if (!r.starId || r.encodeStatus === 'BLOCKED_RESEARCH') fail(!r.starId ? 'SECTION_ANCHOR_NOT_DEFINED' : 'RB607_RESEARCH_BLOCKED');
    if (!getStarById(r.starId)) fail('INVALID_STAR_IDENTITY');
    verifyCo1NonnetEncoding({ raw: r, source, sourceText: c.sourceText });
    const spanLocator = c.supportingContext || c.majorCompletionSourceFamily === 'MAJOR_LEVEL_C_DERIVED';
    const locator = { file: source.path, startLine: r.locator.line, endLine: spanLocator?r.locator.endLine:r.locator.line, hash: spanLocator?r.locator.lfSpanSha256:r.locator.lfLineSha256, hashMethod: 'LF_SPAN_SHA256' };
    const known = new Set([...c.p1Conventions.conventions, ...c.p2Conventions.conventions].map(v => v.id));
    const visited = new Set();
    function annotate(node, side, path = '$', depth = 1, state = { count: 0 }) {
        if (node === null) return null;
        if (++state.count > REVIEWED_TREE_LIMITS.nodes || depth > REVIEWED_TREE_LIMITS.depth) fail('TREE_RESOURCE_LIMIT');
        const matches = r.nodes.filter(n => n.side === side && n.path === path);
        if (matches.length !== 1 || matches[0].op !== node.op) fail('INVALID_NODE_MAPPING');
        const record = matches[0]; visited.add(`${side}:${path}`);
        if ([...record.conventions, ...(record.withinConventions ?? [])].some(id => !known.has(id))) fail('UNKNOWN_CONVENTION');
        // A Quan Lộc r2 successor cites the supporting-star entries its CO-1 exclusion arms come from (one locator per line).
        let exclusionLines=(c.wave1||c.quanLocR2)&&side==='exclusion'?(r.exclusionSourceLines??r.exclusionRule?.included??[]):[];
        // Wave2 catalogs list several arms per source line; evidence is one locator per distinct line.
        if(c.wave===2)exclusionLines=exclusionLines.filter((ref,i,all)=>all.findIndex(x=>x.line===ref.line)===i);
        const evidence=exclusionLines.length?exclusionLines.map(ref=>{
            const line=c.textInfo.lines[ref.line-1];
            const digest=hash(line);if(ref.lfLineSha256&&digest!==ref.lfLineSha256)fail('SOURCE_INTEGRITY_FAILURE');
            return {...locator,startLine:ref.line,endLine:ref.line,hash:digest};
        }):[locator];
        const out = { ...node, origin: record.origin, originRef: { unit: r.unitId, side, path }, ruleCode: `P2-ENCODING:${side}:${path}`,
            evidence, conventions: record.conventions, withinConventions: record.withinConventions ?? [] };
        if (node.items) out.items = node.items.map((child, i) => annotate(child, side, `${path}.items[${i}]`, depth + 1, state));
        if (node.item) out.item = annotate(node.item, side, `${path}.item`, depth + 1, state);
        if (node.op === 'unresolved') out.operand = { operand: node.operand,
            // Gap packet's UNDEFINED_SET is the schema's FORMATION_UNDEFINED (RU.UNDEFINED_SET stays attached; archive keeps the original).
            reasonCode: c.wave===2&&record.unresolvedReason==='UNDEFINED_SET' ? 'FORMATION_UNDEFINED' : c.wave1&&record.unresolvedReason ? record.unresolvedReason : record.origin === 'PROJECT_CONVENTION' ? 'CONVENTION_OPEN' : record.conventions.includes('RU.READING_OPEN') ? 'READING_OPEN' : 'FORMATION_UNDEFINED',
            blocker: c.wave1&&(record.predicateNeed||record.placeholderFor)?`WAVE${c.wave}_${record.predicateNeed??record.placeholderFor}`.replace(/[^A-Za-z0-9._:-]/g,'_').slice(0,128):'P2_RESEARCH_GAP', additionalReasons: [] };
        return out;
    }
    const condition = annotate(r.condition, 'condition'), exclusion = annotate(r.exclusion, 'exclusion');
    if (visited.size !== r.nodes.length) fail('INVALID_NODE_MAPPING');
    const dependencies = calculationDependencies(r);
    function inspect(node, side, path = '$', alternativeOrdinal = null) {
        if (!node) return;
        const ids = [node.starId, node.star, ...(node.starIds ?? []), ...(node.stars ?? [])].filter(Boolean);
        if (ids.some(id => !getStarById(id))) fail('INVALID_STAR_IDENTITY');
        const transformed = ids.filter(id => getStarById(id).category === 'tu_hoa');
        // D-3 records no adoption: a Wave2 Hóa carrier leaf is a guarded dependency too (Wave1/Ref001 unchanged).
        const carrier = c.wave === 2 && node.op === 'tu_hoa';
        if (carrier) transformed.push(node.hoa);
        if (transformed.length) dependencies.push({ unitId: r.unitId, side, path, alternativeOrdinal,
            originalOperand: { op: node.op, starId: node.starId ?? null, star: node.star ?? null, starIds: node.starIds ?? [], stars: node.stars ?? [], ...(carrier ? { hoa: node.hoa, target: node.target } : {}) },
            catalogCategory: 'tu_hoa', identities: transformed, schoolBindingStatus: 'UNSPECIFIED_IN_PACKET', carrier: null,
            reasonCode: 'TU_HOA_SCHOOL_VARIANT', blocker: 'TU_HOA_BINDING_UNRESOLVED' });
        node.items?.forEach((n, i) => inspect(n, side, `${path}.items[${i}]`, alternativeOrdinal));
        if (node.item) inspect(node.item, side, `${path}.item`, alternativeOrdinal);
    }
    inspect(r.condition, 'condition'); inspect(r.exclusion, 'exclusion');
    r.alternatives.forEach((alternative, i) => { if (Object.hasOwn(alternative, 'condition')) inspect(alternative.condition, 'condition', '$', i); if (Object.hasOwn(alternative, 'exclusion')) inspect(alternative.exclusion, 'exclusion', '$', i); });
    const pendingDecisions = (c.wave===5 || c.quanLocR2) ? palacePendingDecisions(r) : c.supportingContext ? supportingPendingDecisions(r,{j1Sup:c.supportingSourceFamily==='SUPPORTING_TOAN_THU_J1_SUP'}) : c.majorCompletion ? majorCompletionPendingDecisions(r) : [];
    const unit = { schemaVersion: 'b3.interpretation-v3/3', unitId: r.unitId, scope: 'STAR_PLACEMENT', executionStatus: 'STAGED_NOT_EXECUTABLE', calculationLayer: 'NATAL',
        anchors: { stars: [{ starId: r.starId, role: 'host' }], palace: { functionPalaceId: r.palace } },
        binding: { school: null, schoolBindingStatus: 'UNSPECIFIED_IN_PACKET', sources: [{ sourceId: source.sourceId, editionId: source.editionId, locator, role: 'primary', witnessFamily: source.sourceId }], witnessIndependence: 'UNKNOWN' },
        statement: { clause: r.clause, gloss: c.wave1?(r.glossVi??r.gloss):r.gloss, valence: r.valence, domains: r.domains, kinRole: r.kinRole ?? null,
            sourceStrength: { wording: null, gloss: null }, timing: r.timing === 'NATAL' ? 'UNSPECIFIED' : r.timing,
            nature: 'TRADITIONAL_SYMBOLIC', editorialRefs: [c.wave1||c.wave===3||c.wave===4||c.wave===5||c.supportingContext||c.majorCompletion?registration.packetRef.split('/').at(-2):'v3-p2-ref001-star-specs'], notes: r.notes }, condition, exclusion,
        status: { sourceFidelity: 'NOT_REVIEWED', editorialRelease: { state: 'WITHHELD' }, traditionalValidation: 'NONE', sourceAuthentication: 'UNRESOLVED', rights: 'UNRESOLVED' },
        provenance: { packetRef:registration.packetRef, unitDigest: expectedUnitDigest, packetDigest: registration.packet, sourceArchiveId: `archive:${r.unitId}`,
            encodeStatus: r.encodeStatus, blockers: r.blockers, unresolvedFields: ['binding.school', 'statement.sourceStrength', 'alternativePlan'],
            alternativePlanStatus: 'NOT_IMPLEMENTED', dependencyDigest: reviewedDigest(dependencies) } };
    return { unit, dependencies, ...(pendingDecisions.length ? { pendingDecisions } : {}) };
}
export function validateP2EncodedUnit(input, context) {
    try {
        const unit = snapshotP2ReadOnly(input), c = checkedContext(context), expected = compile(c);
        if (!schema(unit)) fail('SCHEMA_VIOLATION');
        if (!isDeepStrictEqual(unit, expected.unit)) fail('P2_ENCODING_MISMATCH');
        return freeze({ valid: true, errors: [] });
    } catch (e) { return freeze({ valid: false, errors: [{ path: '/', code: e.message }] }); }
}
export function validateAndCompileP2Placement(input, context) {
    try {
        const unit = snapshotP2ReadOnly(input), c = checkedContext(context), output = compile(c);
        if (!schema(unit)) fail('SCHEMA_VIOLATION');
        if (!isDeepStrictEqual(unit, output.unit)) fail('P2_ENCODING_MISMATCH');
        return {
            valid: true, errors: [], contextSnapshot: c,
            compiled: freeze({ valid: true, errors: [], ...output, sourceArchive: c.raw,
                ...(c.wave1?{wave1:true,interpretationAllowed:c.registration.positiveUnitIds.includes(c.raw.unitId)}:{}),...(c.wave===2?{wave:2}:{}),...(c.wave===3?{wave:3}:{}),...(c.wave===4?{wave:4}:{}),...(c.wave===5?{wave:5}:{}),...(c.supportingContext?{sourceFamily:c.supportingSourceFamily}:{}),...(c.majorCompletion?{sourceFamily:c.majorCompletionSourceFamily}:{}) })
        };
    } catch (e) { return { valid: false, errors: [{ path: '/', code: e.message }], contextSnapshot: null, compiled: null }; }
}
export function compileP2Placement(context) {
    try {
        const c = checkedContext(context), output = compile(c);
        if (!schema(output.unit)) fail(`SCHEMA_VIOLATION:${JSON.stringify(schema.errors)}`);
        return freeze({ valid: true, errors: [], ...output, sourceArchive: c.raw,
            ...(c.wave1?{wave1:true,interpretationAllowed:c.registration.positiveUnitIds.includes(c.raw.unitId)}:{}),...(c.wave===2?{wave:2}:{}),...(c.wave===3?{wave:3}:{}),...(c.wave===4?{wave:4}:{}),...(c.wave===5?{wave:5}:{}),...(c.supportingContext?{sourceFamily:c.supportingSourceFamily}:{}),...(c.majorCompletion?{sourceFamily:c.majorCompletionSourceFamily}:{}) });
    } catch (e) { return freeze({ valid: false, errors: [{ path: '/', code: e.message }], unit: null, dependencies: [], sourceArchive: null }); }
}
export function loadP2EncodingInputs(root) {
    const read = file => JSON.parse(readFileSync(resolve(root, file), 'utf8'));
    const packet = read(packetRef);
    if (reviewedDigest(packet) !== pins.packet) fail('P2_PACKET_MISMATCH');
    const source = freeze(read('docs/knowledge/research/contextual-stars-v2/SPECS.json').sources.J2);
    if (cachedFrozenReviewedDigest(source) !== pins.source) fail('P2_SOURCE_DESCRIPTOR_MISMATCH');
    return { packet, source, sourceText: readFileSync(resolve(root, source.path), 'utf8'),
        p1Conventions: freeze(read('docs/knowledge/research/v3-domain-rulings-p1/conventions.json')),
        p2Conventions: freeze(read('docs/knowledge/research/v3-p2-ref001-star-specs/p2-conventions.json')) };
}

export function buildP2Staging(root) {
    const { packet, ...context } = loadP2EncodingInputs(root);
    const records = packet.units.filter(raw => raw.source !== 'SPECS').map(raw => {
        const result = compileP2Placement({ ...context, raw });
        return { unitId: raw.unitId, ...result, sourceArchive: raw };
    });
    return freeze({ schema: 'b3.p2-staging/1', executionStatus: 'STAGED_NOT_EXECUTABLE',
        records, specsLinks: packet.units.filter(raw => raw.source === 'SPECS').map(raw => raw.unitId),
        witnesses: { total: packet.counts.witnesses, byKind: packet.counts.witnessesByKind, status: 'NOT_EXECUTED_BY_STAGING' } });
}
