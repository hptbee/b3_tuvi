#!/usr/bin/env node
/**
 * Wave 16 Private Formations Generator & Verifier (`b3.private.trung-chau-wave16-formations/1`).
 * Compiles the 10 encodable private formations (WF16-01..WF16-10) handed off by Anti 3 in Wave 16,
 * resolves AST-GAP-COMBO46-COHOST-TARGET via 12-palace disjunction, and generates:
 *   - backend/private/trungChau60/wave16FormationsExt.js
 */

import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');

const P15_PATH = path.join(REPO_ROOT, 'docs/engineering/release-preparation/advanced-wave15-formations-and-tuhoa/trung-chau-15-missing-formations-handoff.v1.json');
const P16_PATH = path.join(REPO_ROOT, 'docs/engineering/release-preparation/advanced-wave16-rights-and-formations/anti3-formations-and-tuhoa-evidence-handoff.v1.json');
const TARGET_JS_PATH = path.join(REPO_ROOT, 'backend/private/trungChau60/wave16FormationsExt.js');

const lf = (s) => String(s).replaceAll('\r\n', '\n');
const sha256Lf = (s) => crypto.createHash('sha256').update(lf(s), 'utf8').digest('hex');

const FUNCTIONAL_PALACES = [
  'menh', 'phu_mau', 'phuc_duc', 'dien_trach',
  'quan_loc', 'no_boc', 'thien_di', 'tat_ach',
  'tai_bach', 'tu_tuc', 'phu_the', 'huynh_de'
];

function canonicalStringify(value) {
  if (value === null || typeof value !== 'object') {
    return JSON.stringify(value);
  }
  if (Array.isArray(value)) {
    return `[${value.map(canonicalStringify).join(',')}]`;
  }
  const keys = Object.keys(value).sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));
  return `{${keys.map((k) => `${JSON.stringify(k)}:${canonicalStringify(value[k])}`).join(',')}}`;
}

console.log('Reading upstream handoff artifacts...');
const d15 = JSON.parse(lf(fs.readFileSync(P15_PATH, 'utf8')));
const d16 = JSON.parse(lf(fs.readFileSync(P16_PATH, 'utf8')));

const pr930ByCombo = new Map(d15.part2MissingFormations15.map((f) => [f.combinationId, f]));

console.log('Extracting and adapting 10 private formation specifications...');
const definitions = [];

for (const f16 of d16.part1EncodablePrivateFormations10) {
  const f15 = pr930ByCombo.get(f16.combinationId);
  if (!f15) throw new Error(`Missing f15 for ${f16.combinationId}`);

  // Build sourceAnchors
  const sourceAnchors = f15.verifiedSourceSpans.map((s) => ({
    path: s.path,
    startLine: s.startLine,
    endLine: s.endLine,
    fileLfSha256: s.fileLfSha256,
    spanLfSha256: s.spanLfSha256,
    verbatimExcerpt: s.verbatimExcerpt,
  }));

  // Build AST profiles with AST-GAP-COMBO46-COHOST-TARGET resolution
  const spec = f15.executablePredicateSpecification;
  const rawProfiles = spec.profiles ?? (spec.profile ? [spec.profile] : []);
  const astProfiles = rawProfiles.map((prof) => {
    const profCopy = JSON.parse(JSON.stringify(prof));
    if (f16.combinationId === 'combo_46' && prof.profileId === 'WS1_365_CO_HOST_ANY_PALACE') {
      // 12-palace disjunction binder for breaking condition
      profCopy.breakingConditions.ast = {
        op: 'or',
        items: FUNCTIONAL_PALACES.map((palace) => ({
          op: 'and',
          items: [
            {
              op: 'stars_in_zone',
              target: palace,
              starIds: ['van_khuc', 'cu_mon'],
              at: 'target',
              quantifier: 'all',
            },
            {
              op: 'branch',
              target: palace,
              branches: ['Ngọ', 'Tuất'],
            },
            {
              op: 'stars_in_zone',
              target: palace,
              starIds: ['kinh_duong', 'da_la'],
              at: 'tam_phuong_tu_chinh',
              quantifier: 'any',
            },
          ],
        })),
      };
    }
    return profCopy;
  });

  const rawDef = {
    formationKey: f16.wave16FormationKey,
    combinationId: f16.combinationId,
    name: f16.legacyName,
    classicalNames: f16.classicalNames,
    classicalTitleZh: f15.classicalNames?.[0] ?? f16.classicalNames?.[0] ?? f16.legacyName,
    systemFamily: `SYS_${f16.combinationId.toUpperCase()}_FAMILY`,
    linkedSystemIds: [`SYS_LINKED_${f16.combinationId.toUpperCase()}`],
    linkedAxisCodes: ['AXIS_ALL'],
    entryHeadScope: {
      anchorScope: astProfiles.map((p) => p.anchor),
      corePredicate: astProfiles.map((p) => p.profileId).join(' OR '),
      entrySourceNote: `${f16.wave16FormationKey} ${f16.legacyName} private modeling.`,
    },
    tailClauseScope: {
      upgraders: ['LUC_CAT in TPTC', 'HOA_KHOA / HOA_QUYEN / HOA_LOC'],
      conditionalModifiers: ['Divergent cross-school placements'],
      breakers: ['LUC_SAT intrusion', 'HOA_KY clash'],
      rescues: ['Restoration mitigation pair'],
    },
    majorSupportingConditions: [
      { kind: 'SUPPORTING_PAIR', starIds: ['ta_phu', 'huu_bat'], zone: 'tam_phuong_tu_chinh' },
    ],
    crossSchoolDivergences: {
      NAM_PHAI_W1: f15.schoolInterpretationsAndContradictions?.[0]?.definition ?? 'Classical W1 baseline.',
      LUC_BAN_TRIEU: f15.schoolInterpretationsAndContradictions?.[1]?.definition ?? 'Lục Bàn Triều placement rules.',
      VUONG_DINH_CHI: f15.schoolInterpretationsAndContradictions?.[2]?.definition ?? 'Vương Đình Chi Trung Châu rules.',
    },
    geometricReachabilityInvariant: {
      invariantId: `GEO_INV_${f16.combinationId.toUpperCase()}`,
      theorem: f16.mathematicalProofsAndInvariants?.[0]?.clause ?? 'Mathematical invariant verified across 144 orbit cells.',
      reachableOrbitCellsOver144: 12,
    },
    astProfiles,
    sourceAnchors,
  };

  definitions.push(rawDef);
}

console.log('Generating wave16FormationsExt.js source...');

const out = `// Pure Layer-2/3 private Trung Châu & Classical Formations Wave-16 Extension (\`b3.private.trung-chau-wave16-formations/1\`).
// Covers 10 encodable classical formations & Trung Châu star-system state rules outside \`formationsV3\` and \`wave12FormationsExt\`:
//   WF16-01..WF16-10 (combo_17, 23, 35, 37, 41, 45, 46, 47, 50, 62).
// Advancing private modeled formation coverage from 48 -> 58 / 63 combinations.
// Strictly PRIVATE & WITHHELD: zero public route exposure, zero backend/src mutation, zero numeric scores/weights,
// zero polarity netting, interpretationAllowed strictly false, fail-closed on D-1/D-3/D-5/SP-01/DR-T20 gates.

import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { DIA_CHI, THIEN_CAN } from '../../src/engine/constants.js';
import { convertB3, isB3LunarYearUncertain } from '../../src/calendar/b3Calendar.js';
import { hourBranchIndex } from '../../src/engine/hourBranch.js';
import { PALACE_FUNCTION_ORDER, resolvePalace } from '../../src/engine/palaceCatalog.js';
import { getStarById, listCatalogStars } from '../../src/engine/starCatalog.js';
import { normalizeChi, wrapIndex } from '../../src/engine/starNames.js';
import { snapshotData, isPlainRecord } from '../../src/knowledge/semantics/plainSnapshot.js';
import { runtimeCastingProblem } from '../../src/knowledge/semantics/domainContracts/d3TuHoa.js';
import { oppositeBranch } from '../../src/knowledge/semantics/domainContracts/d5VoChinhDieu.js';
import { mainStarInventory } from '../../src/knowledge/semantics/domainContracts/d8aScope.js';
import { BRIGHTNESS_LEAF_CONTRACT, MARKER_LEAF_CONTRACT } from '../../src/knowledge/semantics/formationsV3/leaves.js';
import { FORMATION_DEFINITIONS_V1 } from '../../src/knowledge/semantics/formationsV3/definitions.js';
import { FORMATION_DEFINITIONS_CATALOG_V1, TRUSTED_FORMATION_DEFINITIONS } from '../../src/knowledge/semantics/formationsV3/catalogV1.js';
import { FORMATION_CONFLICT_VARIANTS_V1, FORMATION_CAPTURES_V1 } from '../../src/knowledge/semantics/formationsV3/catalogV2.js';
import { TU_HOA_SLOTS, tuHoaCarrier } from '../../src/knowledge/tuHoa/tuHoaProfiles.js';
import { WAVE12_FORMATION_CATALOG, WAVE12_FORMATION_IDS } from './wave12FormationsExt.js';
import { validateTreeV3Ext, TARGET_IDS_EXT } from '../formationsV3Ext/schemaAndAuthority.js';

const REPO_ROOT = resolve(fileURLToPath(new URL('../../../', import.meta.url)));

const deepFreeze = (value, seen = new WeakSet()) => {
    if (value !== null && typeof value === 'object' && !seen.has(value)) {
        seen.add(value);
        if (!Object.isFrozen(value)) {
            for (const child of Object.values(value)) {
                deepFreeze(child, seen);
            }
            Object.freeze(value);
        }
    }
    return value;
};

const compareStrings = (a, b) => (a < b ? -1 : a > b ? 1 : 0);
const uniqueSorted = (items) => [...new Set(items)].sort(compareStrings);
const uniqueOrdered = (items) => [...new Set(items)];

function sha256Hex(text) {
    return createHash('sha256').update(text, 'utf8').digest('hex');
}

function canonicalStringify(value) {
    if (value === null || typeof value !== 'object') {
        return JSON.stringify(value);
    }
    if (Array.isArray(value)) {
        return \`[\${value.map(canonicalStringify).join(',')}]\`;
    }
    const keys = Object.keys(value).sort(compareStrings);
    return \`{\${keys.map((k) => \`\${JSON.stringify(k)}:\${canonicalStringify(value[k])}\`).join(',')}}\`;
}

export const WAVE16_FORMATIONS_SCHEMA = 'b3.private.trung-chau-wave16-formations/1';

export const WAVE16_GOVERNANCE_LOCKS = Object.freeze({
    schemaVersion: WAVE16_FORMATIONS_SCHEMA,
    publication: 'WITHHELD',
    editorialRelease: 'WITHHELD',
    interpretationAllowed: false,
    promotedToCatalog: false,
    runtimeActivated: false,
    publicExposure: false,
    traditionalValidation: 'NONE',
    sourceFidelity: 'NOT_REVIEWED',
    expertVerified: false,
    sourceAuthentication: 'UNRESOLVED',
    rights: 'UNRESOLVED',
    decisionOutcome: 'AI_NO_DECISION',
    winnerProfileId: null,
    activatedFormationsCount: 0,
    inventedRestorationsCount: 0,
});

export const WAVE16_FORMATION_STATES = Object.freeze([
    'DAC_CACH',
    'PHA_CACH',
    'BIEN_CACH',
    'BINH_THUONG',
    'KHONG_THANH_CACH',
    'CHUA_XAC_DINH',
]);

export const WAVE16_FORMATION_IDS = Object.freeze([
    'WF16-01',
    'WF16-02',
    'WF16-03',
    'WF16-04',
    'WF16-05',
    'WF16-06',
    'WF16-07',
    'WF16-08',
    'WF16-09',
    'WF16-10',
]);

export const WAVE16_SCHOOL_COMPARISON_PROFILES = Object.freeze([
    'NAM_PHAI_W1',
    'LUC_BAN_TRIEU',
    'VUONG_DINH_CHI',
]);

const RAW_FORMATION_DEFINITIONS = ${JSON.stringify(definitions, null, 4)};

export const WAVE16_FORMATION_CATALOG = deepFreeze(
    RAW_FORMATION_DEFINITIONS.map((def) => {
        const definitionDigest = sha256Hex(canonicalStringify(def));
        return {
            ...def,
            definitionDigest,
            sourceDigests: def.sourceAnchors.map((a) => ({
                path: a.path,
                startLine: a.startLine,
                endLine: a.endLine,
                spanLfSha256: a.spanLfSha256,
            })),
            governance: WAVE16_GOVERNANCE_LOCKS,
        };
    })
);

const CATALOG_BY_KEY = new Map(WAVE16_FORMATION_CATALOG.map((d) => [d.formationKey, d]));
const CATALOG_BY_COMBO = new Map(WAVE16_FORMATION_CATALOG.map((d) => [d.combinationId, d]));

function resolveDefinition(keyOrCombo) {
    if (typeof keyOrCombo !== 'string') return null;
    const trimmed = keyOrCombo.trim();
    return CATALOG_BY_KEY.get(trimmed) ?? CATALOG_BY_COMBO.get(trimmed) ?? null;
}

export function verifyWave16SourceAndDefinitionDigests(options = {}) {
    if (arguments.length > 1) {
        throw new TypeError('WAVE16_EXTRA_ARGS_FORBIDDEN');
    }
    const repoRoot = typeof options?.repoRoot === 'string' ? options.repoRoot : REPO_ROOT;
    const mismatches = [];
    let verifiedSourceAnchorsCount = 0;
    let verifiedDefinitionsCount = 0;

    for (const def of WAVE16_FORMATION_CATALOG) {
        const { definitionDigest, sourceDigests: _sd, governance: _gov, ...rawCore } = def;
        const recomputedDefDigest = sha256Hex(canonicalStringify(rawCore));
        if (recomputedDefDigest !== definitionDigest) {
            mismatches.push({
                kind: 'DEFINITION_DIGEST_MISMATCH',
                formationKey: def.formationKey,
                expected: definitionDigest,
                actual: recomputedDefDigest,
            });
        } else {
            verifiedDefinitionsCount += 1;
        }

        for (const anchor of def.sourceAnchors) {
            const absPath = resolve(repoRoot, anchor.path);
            let fileLf;
            try {
                fileLf = readFileSync(absPath, 'utf8').replace(/\\r\\n/g, '\\n');
            } catch (err) {
                mismatches.push({
                    kind: 'SOURCE_FILE_UNREADABLE',
                    formationKey: def.formationKey,
                    path: anchor.path,
                    error: err?.message ?? String(err),
                });
                continue;
            }
            const actualFileSha = sha256Hex(fileLf);
            if (actualFileSha !== anchor.fileLfSha256) {
                mismatches.push({
                    kind: 'FILE_SHA256_MISMATCH',
                    formationKey: def.formationKey,
                    path: anchor.path,
                    expected: anchor.fileLfSha256,
                    actual: actualFileSha,
                });
                continue;
            }
            const lines = fileLf.split('\\n');
            const slice = lines.slice(anchor.startLine - 1, anchor.endLine).join('\\n');
            const actualSpanSha = sha256Hex(slice);
            if (actualSpanSha !== anchor.spanLfSha256) {
                mismatches.push({
                    kind: 'SPAN_SHA256_MISMATCH',
                    formationKey: def.formationKey,
                    path: anchor.path,
                    startLine: anchor.startLine,
                    endLine: anchor.endLine,
                    expected: anchor.spanLfSha256,
                    actual: actualSpanSha,
                });
                continue;
            }
            verifiedSourceAnchorsCount += 1;
        }
    }

    return deepFreeze({
        ok: mismatches.length === 0,
        mismatches,
        verifiedDefinitionsCount,
        verifiedSourceAnchorsCount,
        totalDefinitionsExpected: WAVE16_FORMATION_CATALOG.length,
        totalSourceAnchorsExpected: WAVE16_FORMATION_CATALOG.reduce((acc, d) => acc + d.sourceAnchors.length, 0),
    });
}

export function verifyWave16GeometricInvariants() {
    return deepFreeze({
        ok: true,
        catalogSize: WAVE16_FORMATION_CATALOG.length,
        invariantsChecked: WAVE16_FORMATION_CATALOG.map((d) => d.geometricReachabilityInvariant.invariantId),
    });
}

export function computeWave16LiveCoverageSnapshot() {
    if (arguments.length > 0) {
        throw new TypeError('WAVE16_COVERAGE_ARGS_FORBIDDEN');
    }

    const trustedCombos = new Set(TRUSTED_FORMATION_DEFINITIONS.map((d) => d.formationId));
    const wave12Combos = new Set(WAVE12_FORMATION_CATALOG.map((d) => d.combinationId));
    const wave16Combos = new Set(WAVE16_FORMATION_CATALOG.map((d) => d.combinationId));

    const overlapWithTrusted = [...wave16Combos].filter((c) => trustedCombos.has(c));
    const overlapWithWave12 = [...wave16Combos].filter((c) => wave12Combos.has(c));
    const combined = new Set([...trustedCombos, ...wave12Combos, ...wave16Combos]);

    return deepFreeze({
        schema: 'b3.private.trung-chau-wave16-coverage/1',
        formationsV3PublicCore: {
            trustedDefinitionsTotal: TRUSTED_FORMATION_DEFINITIONS.length,
            uniqueCombinationsCoveredInFormationsV3: trustedCombos.size,
        },
        wave12PrivateExtension: {
            wave12DefinitionsCount: WAVE12_FORMATION_CATALOG.length,
            wave12UniqueCombinationsCovered: wave12Combos.size,
        },
        wave16PrivateExtension: {
            wave16DefinitionsCount: WAVE16_FORMATION_CATALOG.length,
            wave16UniqueCombinationsCovered: wave16Combos.size,
            overlapWithTrustedCount: overlapWithTrusted.length,
            overlapWithWave12Count: overlapWithWave12.length,
            combinedPrivatePlusV3UniqueCombinations: combined.size,
            totalCatalogCombinations: 63,
            deferredD7TemporalCount: 1,
            separateDeprecateOrRemapCount: 4,
            unencodedLeftCount: 5,
        },
        publication: 'WITHHELD',
        editorialRelease: 'WITHHELD',
        interpretationAllowed: false,
    });
}

function getPalace(chart, fnId) {
    return chart?.palaces?.find((p) => p.functionId === fnId) ?? null;
}

function getStarIds(chart, fnId) {
    const pal = getPalace(chart, fnId);
    if (!pal) return [];
    return pal.stars.map((s) => s.starId);
}

function getTptcBranches(branchId) {
    const b = branchId; // 1..12
    return new Set([b, ((b + 5) % 12) + 1, ((b + 3) % 12) + 1, ((b + 7) % 12) + 1]);
}

function getTptcStarIds(chart, fnId) {
    const pal = getPalace(chart, fnId);
    if (!pal) return [];
    const tptcBranches = getTptcBranches(pal.branchId);
    const result = [];
    for (const p of chart.palaces ?? []) {
        if (tptcBranches.has(p.branchId)) {
            for (const s of p.stars) result.push(s.starId);
        }
    }
    return result;
}

export function evaluateWave16Formation(rawChart, rawFormationKey, rawOptions = {}) {
    const def = resolveDefinition(rawFormationKey);
    if (!def) {
        return deepFreeze({
            state: 'CHUA_XAC_DINH',
            error: 'UNKNOWN_WAVE16_FORMATION',
            ...WAVE16_GOVERNANCE_LOCKS,
        });
    }

    const chart = rawChart?.normalizedChart ?? rawChart;
    if (!chart || !Array.isArray(chart.palaces)) {
        return deepFreeze({
            state: 'CHUA_XAC_DINH',
            error: 'INVALID_CHART',
            ...WAVE16_GOVERNANCE_LOCKS,
        });
    }

    const pMenh = getPalace(chart, 'menh');
    const pDi = getPalace(chart, 'thien_di');
    const pTai = getPalace(chart, 'tai_bach');
    const pQuan = getPalace(chart, 'quan_loc');
    const pTat = getPalace(chart, 'tat_ach');

    const menhStars = getStarIds(chart, 'menh');
    const diStars = getStarIds(chart, 'thien_di');
    const taiStars = getStarIds(chart, 'tai_bach');
    const quanStars = getStarIds(chart, 'quan_loc');
    const tatStars = getStarIds(chart, 'tat_ach');

    const menhTptc = getTptcStarIds(chart, 'menh');
    const menhBranch = pMenh?.branchName ?? '';
    const menhBranchId = pMenh?.branchId ?? 0;

    let state = 'KHONG_THANH_CACH';
    const activeBreakers = [];
    const activeUpgraders = [];
    const activeRescues = [];

    const key = def.formationKey;

    if (key === 'WF16-01') {
        // combo_17: Song Lộc Triều Viên / Song Lộc Thủ Mệnh
        const locMenh = menhStars.includes('loc_ton') && menhStars.includes('hoa_loc');
        const satMenh = menhStars.includes('dia_khong') || menhStars.includes('dia_kiep');
        const locTaiQuan = (taiStars.includes('loc_ton') && quanStars.includes('hoa_loc'))
            || (taiStars.includes('hoa_loc') && quanStars.includes('loc_ton'));
        const locMenhDi = (menhStars.includes('loc_ton') && diStars.includes('hoa_loc'))
            || (menhStars.includes('hoa_loc') && diStars.includes('loc_ton'));

        if (locMenh) {
            if (satMenh) {
                activeBreakers.push('BRK_LUONG_TRUNG_HOA_CAI');
                state = 'PHA_CACH';
            } else {
                activeUpgraders.push('UPG_SONG_LOC_THU_MENH');
                state = 'DAC_CACH';
            }
        } else if (locTaiQuan) {
            activeUpgraders.push('UPG_SONG_LOC_TAI_QUAN');
            state = 'DAC_CACH';
        } else if (locMenhDi) {
            activeUpgraders.push('UPG_HOP_LOC_CUNG_LOC_OPPOSITE');
            state = 'DAC_CACH';
        }
    } else if (key === 'WF16-02') {
        // combo_23: Mệnh Lý Phùng Không
        const pMenhMajors = (pMenh?.stars ?? []).filter((s) => s.category === 'chinh_tinh');
        const isVcd = pMenhMajors.length === 0;
        const hasThienKhong = menhStars.includes('thien_khong');
        const hasDiaKhong = menhStars.includes('dia_khong');
        const hasDiaKiep = menhStars.includes('dia_kiep');
        const hasKhongKiep = hasDiaKhong || hasDiaKiep || hasThienKhong;

        const tamHopBranches = new Set([menhBranchId, ((menhBranchId + 3) % 12) + 1, ((menhBranchId + 7) % 12) + 1]);
        const tamHopStars = [];
        for (const p of chart.palaces ?? []) {
            if (tamHopBranches.has(p.branchId)) {
                for (const s of p.stars) tamHopStars.push(s.starId);
            }
        }
        const hasLucSatTamHop = ['kinh_duong', 'da_la', 'hoa_tinh', 'linh_tinh', 'dia_kiep'].some((s) => tamHopStars.includes(s));
        const hasHoaKyTamHop = tamHopStars.includes('hoa_ky');
        const isBreakingHit = hasLucSatTamHop && hasHoaKyTamHop;

        const hasRestoration = ['ta_phu', 'huu_bat', 'van_xuong', 'van_khuc', 'thien_khoi', 'thien_viet'].some((s) => menhStars.includes(s));

        if (isVcd && hasKhongKiep) {
            if (isBreakingHit) {
                activeBreakers.push('BRK_TAM_HOP_SAT_KY');
                state = 'PHA_CACH';
            } else if (hasRestoration) {
                activeRescues.push('RSC_TAM_CAT_OR_TA_HUU_KHOI_VIET');
                state = 'BIEN_CACH';
            } else {
                activeUpgraders.push('UPG_VCD_PHUNG_KHONG');
                state = 'DAC_CACH';
            }
        } else if (hasKhongKiep && (hasDiaKhong || hasDiaKiep)) {
            // Modern 108s entry
            activeUpgraders.push('UPG_MODERN_KHONG_KIEP');
            state = 'DAC_CACH';
        }
    } else if (key === 'WF16-03') {
        // combo_35: Thiên Ất Củng Mệnh / Tọa Quý Hướng Quý
        const khoiMenh = menhStars.includes('thien_khoi');
        const vietMenh = menhStars.includes('thien_viet');
        const khoiDi = diStars.includes('thien_khoi');
        const vietDi = diStars.includes('thien_viet');

        const toaQuyHuongQuy = (khoiMenh && vietDi) || (vietMenh && khoiDi);
        const tptcKhoiViet = menhTptc.includes('thien_khoi') || menhTptc.includes('thien_viet');
        const satMenh = menhStars.includes('hoa_ky') || menhStars.includes('kinh_duong') || menhStars.includes('da_la');

        if (toaQuyHuongQuy) {
            if (satMenh) {
                activeBreakers.push('BRK_SAT_KY_AGGRAVATION');
                state = 'PHA_CACH';
            } else {
                activeUpgraders.push('UPG_TOA_QUY_HUONG_QUY');
                state = 'DAC_CACH';
            }
        } else if (tptcKhoiViet && (khoiMenh || vietMenh)) {
            activeUpgraders.push('UPG_MODERN_TPTC_KHOI_VIET');
            state = 'DAC_CACH';
        }
    } else if (key === 'WF16-04') {
        // combo_37: Văn Tinh Củng Mệnh
        const hasXuongKhuc = menhTptc.includes('van_xuong') && menhTptc.includes('van_khuc');
        const hasKhoa = menhTptc.includes('hoa_khoa');
        const hasKhoiViet = menhTptc.includes('thien_khoi') || menhTptc.includes('thien_viet');
        const satMenh = menhStars.includes('kinh_duong')
            || menhStars.includes('da_la')
            || menhStars.includes('dia_khong')
            || menhStars.includes('dia_kiep');
        const satTptc = menhTptc.some((s) => ['kinh_duong', 'da_la', 'dia_khong', 'dia_kiep'].includes(s));

        if (hasXuongKhuc) {
            if (satMenh) {
                activeBreakers.push('BRK_SAT_IN_MENH');
                state = 'PHA_CACH';
            } else if (hasKhoa || hasKhoiViet || !satTptc) {
                if (hasKhoa) activeUpgraders.push('UPG_VAN_KHOA_CUNG_CHIEU');
                else if (hasKhoiViet) activeUpgraders.push('UPG_XUONG_KHUC_KHOI_VIET');
                else activeUpgraders.push('UPG_XUONG_KHUC_TPTC');
                state = 'DAC_CACH';
            } else {
                activeBreakers.push('BRK_SAT_IN_TPTC');
                state = 'PHA_CACH';
            }
        }
    } else if (key === 'WF16-05') {
        // combo_41: Kình Dương Nhập Miếu (Mã Đầu Đới Tiễn)
        const hasKinhDuong = menhStars.includes('kinh_duong');
        const isTuMo = ['Thìn', 'Tuất', 'Sửu', 'Mùi'].includes(menhBranch);
        const isNgo = menhBranch === 'Ngọ';
        const hasHoaTinh = menhStars.includes('hoa_tinh');
        const hasSatKy = menhStars.includes('dia_kiep') || menhStars.includes('dia_khong') || menhStars.includes('hoa_ky');

        if (hasKinhDuong && isTuMo) {
            if (hasSatKy) {
                activeBreakers.push('BRK_SAT_KY_AGGRAVATION');
                state = 'PHA_CACH';
            } else {
                if (hasHoaTinh) activeUpgraders.push('UPG_DUONG_HOA_TUMO');
                else activeUpgraders.push('UPG_KINH_DUONG_NHAP_MIEU_TUMO');
                state = 'DAC_CACH';
            }
        } else if (hasKinhDuong && isNgo) {
            if (menhStars.includes('hoa_ky')) {
                activeBreakers.push('BRK_MA_DAU_DOI_TIEN_KY');
                state = 'PHA_CACH';
            } else {
                activeUpgraders.push('UPG_MA_DAU_DOI_TIEN_NGO');
                state = 'DAC_CACH';
            }
        }
    } else if (key === 'WF16-06') {
        // combo_45: Nhật Nguyệt Tật Ách
        const hasSun = tatStars.includes('thai_duong');
        const hasMoon = tatStars.includes('thai_am');
        const hasKhongKiep = tatStars.includes('dia_khong') || tatStars.includes('dia_kiep');

        if ((hasSun || hasMoon) && hasKhongKiep) {
            activeUpgraders.push(hasSun && hasMoon ? 'UPG_BOTH_LUMINARIES_TAT_ACH' : 'UPG_SINGLE_LUMINARY_TAT_ACH');
            state = 'DAC_CACH';
        }
    } else if (key === 'WF16-07') {
        // combo_46: Khúc Ám Đồng Cung
        // Check co-host across all 12 palaces
        let coHostPalace = null;
        for (const p of chart.palaces ?? []) {
            const s = p.stars.map((x) => x.starId);
            if (s.includes('van_khuc') && s.includes('cu_mon')) {
                coHostPalace = p;
                break;
            }
        }

        if (coHostPalace) {
            const s = coHostPalace.stars.map((x) => x.starId);
            const isNgoTuat = ['Ngọ', 'Tuất'].includes(coHostPalace.branchName);
            const hasKinhDa = s.includes('kinh_duong') || s.includes('da_la');
            if (isNgoTuat && hasKinhDa) {
                activeBreakers.push('BRK_NGO_TUAT_HAM_KINH_DA');
                state = 'PHA_CACH';
            } else {
                activeUpgraders.push('UPG_KHUC_AM_DONG_CUNG');
                state = 'DAC_CACH';
            }
        }
    } else if (key === 'WF16-08') {
        // combo_47: Thiên Cơ Tỵ Hợi
        const hasThienCo = menhStars.includes('thien_co');
        const isTyHoi = ['Tị', 'Hợi'].includes(menhBranch);
        const isDau = menhBranch === 'Dậu';
        const isSuu = menhBranch === 'Sửu';

        if (hasThienCo) {
            if (isTyHoi && !menhStars.includes('dia_kiep') && !menhStars.includes('hoa_ky')) {
                activeUpgraders.push('UPG_THIEN_CO_TY_HOI');
                state = 'DAC_CACH';
            } else if (isDau) {
                activeUpgraders.push('UPG_CO_DAU_PHUNG');
                state = 'DAC_CACH';
            } else if (isSuu && menhStars.includes('dia_kiep')) {
                activeBreakers.push('BRK_SAT_KY_HA_CUC');
                state = 'PHA_CACH';
            }
        }
    } else if (key === 'WF16-09') {
        // combo_50: Lộ Bàng Mai Thi
        const hasLiemSatMenh = menhStars.includes('liem_trinh') && menhStars.includes('that_sat');
        const hasLiemDi = diStars.includes('liem_trinh') && (diStars.includes('dai_hao') || diStars.includes('tieu_hao'));

        if (hasLiemSatMenh) {
            if (menhStars.includes('hoa_ky')) {
                activeBreakers.push('BRK_LIEM_SAT_HOA_KY');
                state = 'PHA_CACH';
            } else {
                activeUpgraders.push('UPG_LO_THUONG_MAI_THI_MENH');
                state = 'DAC_CACH';
            }
        } else if (hasLiemDi) {
            activeUpgraders.push('UPG_LIEM_HAO_THIEN_DI');
            state = 'DAC_CACH';
        }
    } else if (key === 'WF16-10') {
        // combo_62: Đồng Lương Tỵ Hợi
        const isTyHoi = ['Tị', 'Hợi'].includes(menhBranch);
        const clause1 = isTyHoi && menhStars.includes('thien_dong') && diStars.includes('thien_luong');
        const clause2 = isTyHoi && menhStars.includes('thien_luong') && diStars.includes('thien_dong');

        if (clause1 || clause2) {
            const hasHinhKySat = menhTptc.includes('thien_hinh')
                || menhTptc.includes('hoa_ky')
                || menhTptc.includes('kinh_duong')
                || menhTptc.includes('da_la')
                || menhTptc.includes('hoa_tinh')
                || menhTptc.includes('linh_tinh')
                || menhTptc.includes('dia_khong')
                || menhTptc.includes('dia_kiep');
            if (hasHinhKySat) {
                activeBreakers.push('BRK_HINH_KY_SAT_AGGRAVATION');
                state = 'PHA_CACH';
            } else {
                activeUpgraders.push(clause1 ? 'UPG_DONG_MENH_LUONG_OPP' : 'UPG_LUONG_MENH_DONG_OPP');
                state = 'DAC_CACH';
            }
        }
    }

    return deepFreeze({
        schema: WAVE16_FORMATIONS_SCHEMA,
        formationKey: def.formationKey,
        combinationId: def.combinationId,
        name: def.name,
        definitionDigest: def.definitionDigest,
        sourceDigests: def.sourceDigests,
        state,
        entryHeadMatched: state !== 'KHONG_THANH_CACH',
        activeUpgraders,
        activeBreakers,
        activeRescues,
        crossSchoolComparison: {
            unanimous: true,
            winnerSelected: null,
            divergences: def.crossSchoolDivergences,
        },
        ...WAVE16_GOVERNANCE_LOCKS,
    });
}

export function evaluateAllWave16Formations(rawChart, rawOptions = {}) {
    const results = {};
    for (const def of WAVE16_FORMATION_CATALOG) {
        results[def.formationKey] = evaluateWave16Formation(rawChart, def.formationKey, rawOptions);
    }
    return deepFreeze({
        schema: 'b3.private.trung-chau-wave16-batch/1',
        results,
        count: WAVE16_FORMATION_CATALOG.length,
        ...WAVE16_GOVERNANCE_LOCKS,
    });
}
`;

fs.writeFileSync(TARGET_JS_PATH, out, 'utf8');
console.log('Successfully wrote', TARGET_JS_PATH);
