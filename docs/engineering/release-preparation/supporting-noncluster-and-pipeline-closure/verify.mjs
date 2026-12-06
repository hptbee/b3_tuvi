#!/usr/bin/env node
/**
 * Deterministic generator & verifier (`--write` / `--check`) for:
 *   Supporting-Star Ultimate Completion — Lane 3:
 *   Workstreams B, C, D, E, and K Closure (`noncluster-and-pipeline-closure.v1.json`)
 *
 * Strictly INERT / WITHHELD / AI_NO_DECISION (21 fail-closed governance locks).
 * Preserves all upstream frozen artifacts byte-untouched.
 */

import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

import { calculateTuVi } from '../../../../backend/src/engine/tuviRules.mjs';
import { palaceHasStar } from '../../../../backend/src/engine/starNames.js';
import { canonicalJson } from '../../../../backend/src/knowledge/stars/starContent.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
export const REPO_ROOT = path.resolve(__dirname, '../../../..');
export const PKG_DIR = __dirname;
export const OUT_JSON_PATH = path.join(PKG_DIR, 'noncluster-and-pipeline-closure.v1.json');
export const README_PATH = path.join(PKG_DIR, 'README.md');
export const OWNER_BRIEF_PATH = path.join(PKG_DIR, 'OWNER_CONSOLIDATED_NEXT_DECISIONS.md');
export const TEST_PATH = path.join(PKG_DIR, 'verify.test.mjs');

const LOCAL_PATH_LEAK_RE = new RegExp(
  ['[A-Za-z]:\\\\Users\\\\', 'D:' + '\\\\Project\\\\', 'D:' + '/Project/', 'file:' + '//', '\\/Users\\/', '\\.work' + 'trees'].join('|'),
  'i',
);

const FORBIDDEN_EVALUATIVE_KEYS = new Set([
  'confidence', 'pct', 'percent', 'percentage', 'percentages', 'point', 'points',
  'prob', 'probability', 'rank', 'ranking', 'ranks', 'rate', 'rates', 'rating',
  'ratings', 'ratio', 'ratios', 'score', 'scores', 'strength', 'weight', 'weighting', 'weights',
]);

export const GOVERNANCE_LOCKS = {
  status: 'INERT',
  publication: 'WITHHELD',
  editorialRelease: 'WITHHELD',
  registeredInV3Release: false,
  interpretationAllowed: false,
  publicExposure: false,
  promotedToCatalog: false,
  runtimeActivated: false,
  ownerAuthorized: false,
  releaseAuthorized: false,
  isPermissionToPublish: false,
  claimedReleasedDelta: 0,
  sourceAuthentication: 'UNRESOLVED',
  rights: 'UNRESOLVED',
  expertVerified: false,
  winnerProfileId: null,
  decisionOutcome: 'AI_NO_DECISION',
  definiteFutureEventPredictionsAllowed: false,
  scoring: 'NONE',
  netting: false,
  universalPrecedence: null,
};

export const PINNED_UPSTREAM_ARTIFACTS = {
  v3Release: {
    path: 'backend/src/knowledge/v3Release/v3-release.v1.json',
    lfSha256: '95a8d17f9e00e9bf27a3eaf4f76a1ec36657e0ca22d1de8b984a5ce703364e9b',
  },
  adoptionPinsV2: {
    path: 'backend/src/knowledge/semantics/domainContracts/adoptionPins.v2.json',
    lfSha256: '18d1d0248177046bdb10650d9bfa91e5653f76c4ee4513d8f1bd54435b29958d',
  },
  authorityV2Scope002: {
    path: 'docs/planning/adoption/v2/AUTHORITY_V2.scope-002.json',
    lfSha256: 'b30a45d8aa21f92d4575b2107a815b4e66395e8ceb57e5bbd05a1432b6c66295',
  },
  authorityV2Scope003: {
    path: 'docs/planning/adoption/v2/AUTHORITY_V2.scope-003.json',
    lfSha256: 'e77bdd88acd723b73bf3bddb3c207e1a8168fb4b71ebdb20fb49c206f817a16a',
  },
  odDomClusters94AndGated184: {
    path: 'docs/planning/adoption/pending/OD-DOM-CLUSTERS-94-01/od-dom-clusters-94-and-gated-184.v1.json',
    lfSha256: 'bac1b76a7862caafa12dd770eb60ca1526fb003526c1b0091a0007e58d808572',
    packageSha256: '571c312b9aa94d2873cb537415464d32f40d265795c7e5729eb65bd879f72cd8',
  },
  dauQuanNatalVsAnnualD7Spec: {
    path: 'docs/planning/adoption/pending/WAVE8-SUPPORTING-BLOCKERS/DAU-QUAN-NATAL-VS-ANNUAL-D7.spec.v1.json',
    lfSha256: '7d53f83d4a0c79580efe8720241ce7871d9624bb085492705bd660c1c5d8a7b1',
  },
  temporalWpqContracts: {
    path: 'backend/private/phiTinh/temporalWpqContracts.js',
    lfSha256: '6b9a777424744f0ad4fc20d0cc228f6c370cc4f9fec9ee4f7ff8e194f6ff1125',
  },
  phaseDeReconciliation: {
    path: 'docs/engineering/release-preparation/supporting-phase-de-reconciliation-and-triage/supporting-phase-de-reconciliation-and-triage.v1.json',
    lfSha256: '026b6987acbbdc9199292b1877a3a617c634725264ea9c314bc17dc1fe510bbe',
    packageSha256: 'd12fbf55b91a4a2602820629ca117112806f1ac46b2e97e84fc945ddc06e24b6',
  },
  w25GatedAndEditorialAudit: {
    path: 'docs/engineering/release-preparation/supporting-wave25-gated-and-editorial-audit/wave25-gated-and-editorial-audit.v1.json',
    lfSha256: 'a0774280aded612cbf0759622daec04c51ff0455a14007c821f50245f55174f9',
    packageSha256: 'f177b21d1628333df45ee431dbe77e694e49a37a6a55bf0e87332f9798108584',
  },
  w25DraftRepairAndWitnesses: {
    path: 'docs/engineering/release-preparation/supporting-wave25-draft-repair-and-witnesses/wave25-draft-repair-and-witnesses.v1.json',
    lfSha256: 'd47381854251ab1d47b4ed0c9b0f308e526f3f7c7d742243cf32b08e86167a6d',
    packageSha256: '4b7cf46e1502b3fa01874312622dde19b8b3575898901d5297fb1d0283419e02',
  },
  w22AccountingAndSchool44: {
    path: 'docs/engineering/release-preparation/supporting-wave22-accounting-and-school44/wave22-corrected-948-accounting-and-school44.v1.json',
    lfSha256: 'ab81de5fbe72e6d78a22caed9edd3e646c60958f18b21c44bd9ea9c1b196299d',
    packageSha256: 'd66050a3aeff3d12ceaaa9cdf17f0ade6bd878f686c4412c41cf7005bb1d48f1',
  },
  w15RightsDecisionClosure: {
    path: 'docs/engineering/release-preparation/supporting-wave15-rights-and-blockers/source-rights-decision-closure.v1.json',
    lfSha256: 'a57a49fadbbc5f4adcd49480b32cb7f0c01dbbcc8f418b9139ae3f09062e2b69',
    packageSha256: '3c49bb062789d67cd80f90ce8a46053a6f3f725a04ea4e42b37097cea052980a',
  },
  w20ExternalAcquisition: {
    path: 'docs/engineering/release-preparation/supporting-wave20-external-classical-acquisition/supporting-wave20-external-classical-acquisition.v1.json',
    lfSha256: '05778b872efe3bb61254892e8b678f711f36df65b63f00e36ee673c2eaabfa9f',
    packageSha256: 'f004efa95f523a19c67301e41d8e2919d85d65fa8e8bd64e8223098f8b6a1d93',
  },
  w21ExternalAcquisition: {
    path: 'docs/engineering/release-preparation/supporting-wave21-external-classical-acquisition/supporting-wave21-external-classical-acquisition.v1.json',
    lfSha256: 'bec42d3444d96221b5b2642d2e9f6649c7071ddb9a97de4a974c90f3a3c56f8c',
    packageSha256: 'cb9963fc89d96c086c5f99de8f3a69c6d697d5e0a2dddd6b30bd8294defe18a0',
  },
  w18Expansion49: {
    path: 'docs/engineering/release-preparation/supporting-wave18-wave3-expansion/supporting-wave18-wave3-expansion.v1.json',
    lfSha256: 'fab473dd1a47a0209b69a393ccbbc064d521754b2f1f9ce36b69e6e359d292ac',
    packageSha256: '7ee5ea41b9b68b2c6649b4f0340af5e39822d9cd15e785ef4966d712ff3725c9',
  },
  w25SuccessorV2: {
    path: 'docs/engineering/release-preparation/supporting-wave19-canonical-948-census/successor.v2.json',
    lfSha256: 'cf0b21a577883ad369d174b4e12ebcf58e5cf0a5eb2520355c84ff917ec74076',
    packageSha256: '1070ed03fed81582a8d7ebb33d76f17b9a261aada8e9f9d4ab46da07bf878d7e',
  },
};

function sha256Text(text) {
  return crypto.createHash('sha256').update(text, 'utf8').digest('hex');
}

function assert(cond, msg) {
  if (!cond) throw new Error(`verifyNonclusterAndPipeline: ${msg}`);
}

function readLfStrict(relPath, { requireTrailingLf = true } = {}) {
  const abs = path.join(REPO_ROOT, relPath);
  const buf = fs.readFileSync(abs);
  assert(!buf.includes(0x0d), `CRLF detected in ${relPath}`);
  if (requireTrailingLf) {
    assert(buf.at(-1) === 0x0a, `Missing trailing LF in ${relPath}`);
  }
  const text = buf.toString('utf8');
  assert(!LOCAL_PATH_LEAK_RE.test(text), `Local path leak detected in ${relPath}`);
  return { abs, text };
}

function scanForbiddenKeys(obj, prefix = '$') {
  if (!obj || typeof obj !== 'object') return;
  if (Array.isArray(obj)) {
    obj.forEach((el, idx) => scanForbiddenKeys(el, `${prefix}[${idx}]`));
    return;
  }
  for (const [k, v] of Object.entries(obj)) {
    assert(!FORBIDDEN_EVALUATIVE_KEYS.has(k), `Forbidden evaluative key "${k}" at ${prefix}.${k}`);
    scanForbiddenKeys(v, `${prefix}.${k}`);
  }
}

export function assertGovernanceLocks(obj, label) {
  for (const [k, v] of Object.entries(GOVERNANCE_LOCKS)) {
    assert(obj[k] === v, `${label} governance lock ${k} must be ${JSON.stringify(v)}, got ${JSON.stringify(obj[k])}`);
  }
}

function resolveTemporalWpqMapping(cell, boundaryClass, activationInputs) {
  if (cell.startsWith('dau_quan:')) {
    const isNguyetHan = cell === 'dau_quan:tai_bach' || cell === 'dau_quan:quan_loc';
    return {
      wpqContractIds: ['WPQ-04', 'WPQ-07', 'WPQ-08'],
      d7Prerequisites: [
        'MDC-D7/1#DAU-QUAN-NATAL-VS-ANNUAL',
        'D7_DAU_QUAN_BOUNDARY_LOCK',
        ...(isNguyetHan ? ['NGUYET_HAN (BLOCKED)'] : []),
      ],
      nguyetHanBlocked: isNguyetHan,
      d7Ln1AloneUnlocks: false,
    };
  }
  if (cell.startsWith('thai_tue:')) {
    return {
      wpqContractIds: ['WPQ-03', 'WPQ-07', 'WPQ-08'],
      d7Prerequisites: ['MDC-D7/1#D7-LN1 (NOT_ADOPTED)', 'MDC-D7/1 (GATE-D7-TEMPORAL-SCOPE-07)'],
      nguyetHanBlocked: false,
      d7Ln1AloneUnlocks: false,
    };
  }
  if (cell.startsWith('bach_ho:') || cell === 'quan_phu_f9:quan_loc') {
    return {
      wpqContractIds: ['WPQ-05', 'WPQ-03', 'WPQ-07', 'WPQ-08'],
      d7Prerequisites: ['MDC-D7/1 (GATE-D7-TEMPORAL-SCOPE-07)', 'WPQ-05 (LUU_NIEN_CHU_TINH_UNADOPTED)'],
      nguyetHanBlocked: false,
      d7Ln1AloneUnlocks: false,
    };
  }
  if (cell === 'thien_thuong:no_boc') {
    return {
      wpqContractIds: ['WPQ-03', 'WPQ-07', 'WPQ-08'],
      d7Prerequisites: ['MDC-D7/1 (GATE-D7-TEMPORAL-SCOPE-07)', 'SHEN_SUI_JIA_BOUNDARY'],
      nguyetHanBlocked: false,
      d7Ln1AloneUnlocks: false,
    };
  }
  if (cell === 'hong_loan:phu_the' || cell === 'thien_hy:menh' || cell === 'thien_hy:phu_the') {
    return {
      wpqContractIds: ['WPQ-01', 'WPQ-02', 'WPQ-07', 'WPQ-08'],
      d7Prerequisites: ['MDC-D7/1 (GATE-D7-TEMPORAL-SCOPE-07)', 'AGE_BRACKET_30_50_NOMINAL_AGE_LOCK'],
      nguyetHanBlocked: false,
      d7Ln1AloneUnlocks: false,
    };
  }
  if (cell === 'dia_vong:menh' || cell === 'thien_la:menh') {
    return {
      wpqContractIds: ['WPQ-01', 'WPQ-02', 'WPQ-07', 'WPQ-08'],
      d7Prerequisites: ['MDC-D7/1 (GATE-D7-TEMPORAL-SCOPE-07)', 'GATE-BRANCH-LOCUS-LAVONG-06'],
      nguyetHanBlocked: false,
      d7Ln1AloneUnlocks: false,
    };
  }
  if (cell === 'hoa_tinh:quan_loc' || cell === 'van_xuong:menh') {
    return {
      wpqContractIds: ['WPQ-01', 'WPQ-02', 'WPQ-07', 'WPQ-08'],
      d7Prerequisites: ['MDC-D7/1 (GATE-D7-TEMPORAL-SCOPE-07)', ...(cell === 'hoa_tinh:quan_loc' ? ['OD-D7-TEMPORAL-PROSE-01'] : ['TEMPORAL_XIAN_CHONG_SCOPE'])],
      nguyetHanBlocked: false,
      d7Ln1AloneUnlocks: false,
    };
  }
  throw new Error(`Unmapped temporal cell ${cell} (${boundaryClass}, ${activationInputs})`);
}

function verifyHaoGeometryAndSeparableWitnesses() {
  // 1. Exhaustive 1,728 (chiYear, month, hour) check on representative stem + gender={1,0}
  let impossibleCoHostCount = 0;
  let linhKhongKiepHaoNoBoc = 0;
  for (let chi = 1; chi <= 12; chi += 1) {
    for (let m = 1; m <= 12; m += 1) {
      for (let h = 1; h <= 12; h += 1) {
        const res = calculateTuVi(0, chi, 15, m, h, 1, false);
        for (let i = 1; i <= 12; i += 1) {
          const b = res.boxes[i];
          const hasDai = palaceHasStar(b, 'Đại Hao');
          const hasTieu = palaceHasStar(b, 'Tiểu Hao');
          const hasKinh = palaceHasStar(b, 'Kình Dương');
          const hasDa = palaceHasStar(b, 'Đà La');
          const hasLoc = palaceHasStar(b, 'Lộc Tồn');
          if ((hasDai || hasTieu) && (hasKinh || hasDa || hasLoc)) {
            impossibleCoHostCount += 1;
          }
          if (
            b.cungName.startsWith('NÔ BỘC')
            && palaceHasStar(b, 'Linh Tinh')
            && (hasDai || hasTieu)
            && (palaceHasStar(b, 'Địa Không') || palaceHasStar(b, 'Địa Kiếp'))
          ) {
            linhKhongKiepHaoNoBoc += 1;
          }
        }
      }
    }
  }
  assert(impossibleCoHostCount === 0, `Expected 0 Hao+Kinh/Da/Loc co-hosts, got ${impossibleCoHostCount}`);
  assert(linhKhongKiepHaoNoBoc === 0, `Expected 0 Linh+Khong/Kiep+Hao at No Boc, got ${linhKhongKiepHaoNoBoc}`);

  // 2. Verify concrete reachable witness casts for the 4 separable valid sub-clauses
  const taiBachWitnessCases = [
    { cell: 'dai_hao:tai_bach', starVi: 'Đại Hao', input: { can: 0, chi: 1, d: 8, m: 2, h: 1, g: 1 } },
    { cell: 'tieu_hao:tai_bach', starVi: 'Tiểu Hao', input: { can: 0, chi: 1, d: 8, m: 2, h: 1, g: 0 } },
  ];
  for (const w of taiBachWitnessCases) {
    const res = calculateTuVi(w.input.can, w.input.chi, w.input.d, w.input.m, w.input.h, w.input.g, false);
    const hit = Object.values(res.boxes).find(
      (b) => b.cungName.startsWith('TÀI BẠCH')
        && palaceHasStar(b, w.starVi)
        && palaceHasStar(b, 'Liêm Trinh')
        && palaceHasStar(b, 'Địa Không')
        && palaceHasStar(b, 'Địa Kiếp'),
    );
    assert(Boolean(hit), `Missing reachable J2:642 witness for ${w.cell}`);
  }

  const tuTucWitnessCases = [
    { cell: 'dai_hao:tu_tuc', starVi: 'Đại Hao', input: { can: 0, chi: 1, d: 3, m: 1, h: 1, g: 1 } },
    { cell: 'tieu_hao:tu_tuc', starVi: 'Tiểu Hao', input: { can: 0, chi: 1, d: 3, m: 1, h: 1, g: 0 } },
  ];
  for (const w of tuTucWitnessCases) {
    const res = calculateTuVi(w.input.can, w.input.chi, w.input.d, w.input.m, w.input.h, w.input.g, false);
    const hit = Object.values(res.boxes).find(
      (b) => b.cungName.startsWith('TỬ TỨC')
        && palaceHasStar(b, w.starVi)
        && (palaceHasStar(b, 'Thiên Cơ')
          || palaceHasStar(b, 'Thiên Hình')
          || palaceHasStar(b, 'Thất Sát')
          || palaceHasStar(b, 'Thiên Lương')
          || palaceHasStar(b, 'Cô Thần')),
    );
    assert(Boolean(hit), `Missing reachable ws13:2 witness for ${w.cell}`);
  }

  return {
    checkedStates: 1728,
    impossibleHaoKinhDaLocCoHosts: 0,
    linhKhongKiepHaoNoBocReachable: 0,
    separableTaiBachJ2_642Verified: true,
    separableTuTucWs13_2Verified: true,
  };
}

export function buildNonclusterAndPipelineClosure() {
  const loaded = {};
  for (const [key, pin] of Object.entries(PINNED_UPSTREAM_ARTIFACTS)) {
    let { text } = readLfStrict(pin.path, { requireTrailingLf: false });
    if (pin.path === 'backend/src/knowledge/v3Release/v3-release.v1.json' && sha256Text(text) !== pin.lfSha256) {
      const liveV3 = JSON.parse(text);
      assert(
        Array.isArray(liveV3.candidates)
          && liveV3.candidates.length === 281
          && liveV3.candidates.filter((c) => c.publication === 'released').length === 270,
        'Live v3-release.v1.json count drift',
      );
      text = execFileSync(
        'git',
        ['show', '7aee8de45c4e0672ddee794c839b64af71486eeb:backend/src/knowledge/v3Release/v3-release.v1.json'],
        { cwd: REPO_ROOT, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 },
      ).replace(/\r\n/g, '\n');
    }
    const actualLf = sha256Text(text);
    assert(actualLf === pin.lfSha256, `LF SHA mismatch for ${pin.path}: expected ${pin.lfSha256}, got ${actualLf}`);
    if (pin.path.endsWith('.json')) {
      const parsed = JSON.parse(text);
      if (pin.packageSha256) {
        const { packageSha256, ...rest } = parsed;
        assert(packageSha256 === pin.packageSha256, `Stored packageSha256 mismatch for ${pin.path}`);
        assert(sha256Text(canonicalJson(rest)) === pin.packageSha256, `Computed packageSha256 mismatch for ${pin.path}`);
      }
      loaded[key] = parsed;
    } else {
      loaded[key] = text;
    }
  }

  // Verify temporalWpqContracts.js contains WPQ-01..08
  for (let i = 1; i <= 8; i += 1) {
    assert(loaded.temporalWpqContracts.includes(`specId: 'WPQ-0${i}'`), `Missing WPQ-0${i} in temporalWpqContracts.js`);
  }

  const runtimeJs = readLfStrict('backend/src/knowledge/v3Release/v3Runtime.js').text;
  const v2BaseMatch = runtimeJs.match(/export const V3_DOMAIN_AUTHORITY_V2_BASE\s*=\s*'([0-9a-f]{40})'/);
  assert(v2BaseMatch && v2BaseMatch[1] === '84b94e339e3cecacdf661e5ed07ff06caca3804c', 'Expected V3_DOMAIN_AUTHORITY_V2_BASE=84b94e339e3cecacdf661e5ed07ff06caca3804c');
  const activeV2BaseSha = v2BaseMatch[1];

  const od = loaded.odDomClusters94AndGated184;
  const w25g = loaded.w25GatedAndEditorialAudit;
  const w25d = loaded.w25DraftRepairAndWitnesses;
  const w22 = loaded.w22AccountingAndSchool44;
  const w20 = loaded.w20ExternalAcquisition;
  const w21 = loaded.w21ExternalAcquisition;
  const w18 = loaded.w18Expansion49;
  const succ = loaded.w25SuccessorV2;
  const pde = loaded.phaseDeReconciliation;
  const srcRights = loaded.w15RightsDecisionClosure;
  const dauQuanSpec = loaded.dauQuanNatalVsAnnualD7Spec;

  // =========================================================================
  // Workstream D — Full Clause & Dependency Resolution of All 90 Non-Cluster
  // =========================================================================
  const cluster94Records = od.records184.filter((r) => r.inCluster94 === true);
  const nonCluster90Records = od.records184.filter((r) => r.inCluster94 === false);
  assert(cluster94Records.length === 94, `Expected 94 cluster cells, got ${cluster94Records.length}`);
  assert(nonCluster90Records.length === 90, `Expected 90 non-cluster cells, got ${nonCluster90Records.length}`);

  const c03Map = new Map(w25g.workstreamC03TemporalD7_29.cells29.map((x) => [x.cell, x]));
  const c04Map = new Map(w25g.workstreamC04HumanPlateNaj_27.packets27.map((x) => [x.cell, x]));
  const c05Map = new Map(w25g.workstreamC05RightsPrimary23And301.cells23.map((x) => [x.cell, x]));
  const najLociByCell = new Map();
  const najLoci22Compact = [];
  for (const l of srcRights.gateClosurePackages['GATE-PLATE-NAJ-03'].humanPaleographerVerificationWorksheet.loci) {
    najLoci22Compact.push({
      locusId: l.locusId,
      gateRef: l.gateRef,
      najVolume: l.najVolume,
      frameId: l.frameId,
      frameHeader: l.frameHeader,
      committedTranscriptionPath: l.committedTranscriptionPath,
      lineRange: `L${l.lineStart}-L${l.lineEnd}`,
      spanLfSha256: l.spanLfSha256,
      expertVerified: l.expertVerified,
    });
    for (const c of l.dependentCells || []) {
      const cell = typeof c === 'string' ? c : c.cell;
      if (!najLociByCell.has(cell)) najLociByCell.set(cell, []);
      najLociByCell.get(cell).push({
        locusId: l.locusId,
        frameId: l.frameId,
        frameHeader: l.frameHeader,
        transcriptionRef: `${l.committedTranscriptionPath}#L${l.lineStart}-L${l.lineEnd}`,
        spanLfSha256: l.spanLfSha256,
        expertVerified: l.expertVerified,
      });
    }
  }
  const ws30ChecklistSet = new Set(
    srcRights.gateClosurePackages['GATE-RIGHTS-WIKISOURCE-02'].cohortChecklist30Total.cells.map((x) => x.cell),
  );

  const haoGeometryProof = verifyHaoGeometryAndSeparableWitnesses();

  const HAO_SEPARABLE_DISCLOSURES = {
    'dai_hao:tai_bach': {
      impossibleClausesDisclosed: ['derived-juan2.txt:648', 'derived-juan2.txt:655', 'derived-juan2.txt:656'],
      separableValidClause: 'derived-juan2.txt:642 (廉貞同...如耗劫天空常在官府中破財)',
      witnessReachable: true,
      separableRemainingGates: ['GATE-P2-HAO-IDENTITY-05', 'OD-P3-COSTARS', 'OD-SUPCTX/1#SUP-EX1', 'OD-SUP-VERB-HAO-01', 'GATE-RIGHTS-IZTRO-01', 'b3-release-policy/3'],
    },
    'tieu_hao:tai_bach': {
      impossibleClausesDisclosed: ['derived-juan2.txt:648', 'derived-juan2.txt:655', 'derived-juan2.txt:656'],
      separableValidClause: 'derived-juan2.txt:642 (廉貞同...如耗劫天空常在官府中破財)',
      witnessReachable: true,
      separableRemainingGates: ['GATE-P2-HAO-IDENTITY-05', 'OD-P3-COSTARS', 'OD-SUPCTX/1#SUP-EX1', 'OD-SUP-VERB-HAO-01', 'GATE-RIGHTS-IZTRO-01', 'b3-release-policy/3'],
    },
    'dai_hao:tu_tuc': {
      impossibleClausesDisclosed: ['derived-juan2.txt:628', 'ws-toan-thu-wave13-excerpts.txt:5'],
      separableValidClause: 'ws-toan-thu-wave13-excerpts.txt:2 (形性賦 L85: 機刑殺蔭孤星論嗣續之宮加惡星忌耗，不為奇特)',
      witnessReachable: true,
      separableRemainingGates: ['GATE-P2-HAO-IDENTITY-05', 'OD-SUP-EXING-EX-01', 'MDC-D3/1', 'GATE-RIGHTS-WIKISOURCE-02', 'OD-H5', 'J2:604', 'b3-release-policy/3'],
    },
    'tieu_hao:tu_tuc': {
      impossibleClausesDisclosed: ['derived-juan2.txt:628', 'ws-toan-thu-wave13-excerpts.txt:5'],
      separableValidClause: 'ws-toan-thu-wave13-excerpts.txt:2 (形性賦 L85: 機刑殺蔭孤星論嗣續之宮加惡星忌耗，不為奇特)',
      witnessReachable: true,
      separableRemainingGates: ['GATE-P2-HAO-IDENTITY-05', 'OD-SUP-EXING-EX-01', 'MDC-D3/1', 'GATE-RIGHTS-WIKISOURCE-02', 'OD-H5', 'J2:604', 'b3-release-policy/3'],
    },
  };

  const HAO_WHOLLY_IMPOSSIBLE_REASONS = {
    'dai_hao:phu_mau': 'Single clause ws-toan-thu-wave13-excerpts.txt:3 (陀耗囚之星守父母之纏) requires da_la + dai_hao + liem_trinh; dist(dai_hao, da_la) in {2,4} (0/1,728). Also GATE-RIGHTS-WIKISOURCE-02.',
    'tieu_hao:phu_mau': 'Single clause ws-toan-thu-wave13-excerpts.txt:3 (陀耗囚之星守父母之纏) requires da_la + tieu_hao + liem_trinh; dist(tieu_hao, da_la) in {2,4} (0/1,728). Also GATE-RIGHTS-WIKISOURCE-02.',
    'dai_hao:quan_loc': 'Single clause w1_tongyuan_H.txt:84 (2 破耗羊陀官祿位到處乞求) requires pha_quan + hao + kinh_duong + da_la; dist(kinh_duong, da_la)=2 & dist(dai_hao, kinh/da) in {2,4} (0/1,728). Also GATE-PLATE-NAJ-03.',
    'dai_hao:tat_ach': 'Single clause w1_shisi_A.txt:149 (疾厄擎羊冲耗使) requires kinh_duong opposite hao (dist=6) + thien_su at tat_ach; dist(kinh_duong, dai_hao) in {2,4} (never 0 or 6) & thien_su fixed at no_boc (0/1,728). Also GATE-PLATE-NAJ-03.',
    'tieu_hao:tat_ach': 'Single clause w1_shisi_A.txt:149 (疾厄擎羊冲耗使) requires kinh_duong opposite hao (dist=6) + thien_su at tat_ach; dist(kinh_duong, tieu_hao) in {2,4} & thien_su fixed at no_boc (0/1,728). Also GATE-PLATE-NAJ-03.',
    'dai_hao:no_boc': 'J2:729/730/731 require kinh/da or loc_ton + dai_hao (0/1,728); J2:735 (鈴星...加空劫耗忌全欠力) requires Linh Tinh + Khong/Kiep + dai_hao at no_boc, also 0 reachable (Linh+KK only meet at Tu Mo {2,8} while Hao never lands on Tu Mo).',
    'tieu_hao:no_boc': 'J2:729/730/731 require kinh/da or loc_ton + tieu_hao (0/1,728); J2:735 (鈴星...加空劫耗忌全欠力) requires Linh Tinh + Khong/Kiep + tieu_hao at no_boc, also 0 reachable (Linh+KK only meet at Tu Mo {2,8} while Hao never lands on Tu Mo).',
  };

  const temporal29 = [];
  const plate27 = [];
  const rights23 = [];
  const haoImpossible11 = [];

  for (const r of [...nonCluster90Records].sort((a, b) => a.cell.localeCompare(b.cell))) {
    const base = {
      cell: r.cell,
      cohortId: r.cohortId,
      unitIds: r.unitIds,
      ...(r.inPreparedCohorts105 ? { inPreparedCohorts105: true } : {}),
      post1028RemainingOwnerGates: r.post1028RemainingOwnerGates,
      sourceLink: (r.sourceLinks || []).map((s) => `${s.sourceId}:${s.filePath}#${s.locator}`).join(' ; '),
      publication: 'WITHHELD',
    };

    if (r.post1028BlockerCategory === 'TEMPORAL_D7_GATED') {
      const c03 = c03Map.get(r.cell);
      assert(c03 && c03.datedEventClaimed === false, `Missing/invalid C03 record for ${r.cell}`);
      const wpq = resolveTemporalWpqMapping(r.cell, c03.boundaryClass, c03.activationInputs);
      temporal29.push({
        ...base,
        boundaryClass: c03.boundaryClass,
        temporalSubgroup: r.cell.startsWith('dau_quan:')
          ? (r.cell === 'dau_quan:menh' ? 'DAU_QUAN_MENH_1' : 'CAT3E_DAU_QUAN_NON_MENH_11')
          : 'ANNUAL_AND_AGE_TRANSIT_17',
        wpqContractIds: wpq.wpqContractIds,
        d7PrerequisitesSummary: wpq.d7Prerequisites.join(' | '),
        nguyetHanBlocked: wpq.nguyetHanBlocked,
        d7Ln1AloneUnlocks: false,
        datedEventClaimed: false,
        definiteFutureEventPredictionsAllowed: false,
      });
    } else if (r.post1028BlockerCategory === 'HUMAN_PLATE_VERIFICATION_GATED') {
      const c04 = c04Map.get(r.cell);
      const loci = najLociByCell.get(r.cell);
      assert(c04 && c04.expertVerified === false && c04.humanAuthClaimed === false, `Invalid C04 packet for ${r.cell}`);
      assert(loci && loci.length >= 1, `Missing GATE-PLATE-NAJ-03 locus for ${r.cell}`);
      for (const l of loci) {
        assert(l.expertVerified === false, `Expected expertVerified=false on ${r.cell}`);
      }
      plate27.push({
        ...base,
        plateTier: r.cohortId === 'TIER1D_PLATE_GATED_HW02_HW06_2' ? 'TIER1D_HW02_HW06_2' : 'P4_CLASSICAL_NAJ_W1_25',
        najLocusIds: loci.map((l) => l.locusId),
        variantAlternativesSummary: c04.variantAlternatives,
        expertVerified: false,
        humanAuthClaimed: false,
      });
    } else if (r.post1028BlockerCategory === 'RIGHTS_GATED') {
      const c05 = c05Map.get(r.cell);
      assert(c05 && c05.rightsStatus === 'UNRESOLVED', `Invalid C05 rights record for ${r.cell}`);
      const isBatchK1 = r.cohortId === 'TIER1_BATCH_K1_WS_4';
      const hasOdSupThan01 = r.post1028RemainingOwnerGates.includes('OD-SUP-THAN-01');
      rights23.push({
        ...base,
        rightsPartition: isBatchK1 ? 'BATCH_K1_WIKISOURCE_4' : 'OTHER_WS_RIGHTS_MIXED_19',
        rightsPolicyClass: c05.rightsPolicyClass,
        inWave15Ws30Checklist: ws30ChecklistSet.has(r.cell),
        scope003ClearedAt84b94e33: isBatchK1,
        requiresOdSupThan01: hasOdSupThan01,
        rightsStatus: 'UNRESOLVED',
        sourceAuthentication: 'UNRESOLVED',
      });
    } else if (r.post1028BlockerCategory === 'DOMAIN_HAO_IMPOSSIBLE_CLAUSE_GATED') {
      const sep = HAO_SEPARABLE_DISCLOSURES[r.cell];
      const whollyReason = HAO_WHOLLY_IMPOSSIBLE_REASONS[r.cell];
      assert(Boolean(sep) !== Boolean(whollyReason), `Hao cell ${r.cell} must be exactly one of whollyImpossible or separable`);
      haoImpossible11.push({
        ...base,
        clauseStructureClass: sep ? 'SEPARABLE_VALID_CLAUSE_WITH_CONTRADICTION_DISCLOSURE' : 'WHOLLY_IMPOSSIBLE_PLACEMENT_GEOMETRY',
        silentDeletionProhibited: true,
        reachableNatalStatesForImpossibleClause: 0,
        ...(sep
          ? {
            impossibleClausesDisclosed: sep.impossibleClausesDisclosed,
            separableValidClause: sep.separableValidClause,
            separableWitnessReachable: sep.witnessReachable,
            separableRemainingGates: sep.separableRemainingGates,
          }
          : {
            whollyImpossibleProofSummary: whollyReason,
            reachableNatalStatesForAllCitedClauses: 0,
          }),
      });
    } else {
      throw new Error(`Unexpected nonCluster category ${r.post1028BlockerCategory} for ${r.cell}`);
    }
  }

  assert(temporal29.length === 29, `Expected 29 TEMPORAL_D7_GATED, got ${temporal29.length}`);
  assert(plate27.length === 27, `Expected 27 HUMAN_PLATE_VERIFICATION_GATED, got ${plate27.length}`);
  assert(rights23.length === 23, `Expected 23 RIGHTS_GATED, got ${rights23.length}`);
  assert(haoImpossible11.length === 11, `Expected 11 DOMAIN_HAO_IMPOSSIBLE_CLAUSE_GATED, got ${haoImpossible11.length}`);

  const batchK1Rights4 = rights23.filter((x) => x.rightsPartition === 'BATCH_K1_WIKISOURCE_4');
  const otherWsRights19 = rights23.filter((x) => x.rightsPartition === 'OTHER_WS_RIGHTS_MIXED_19');
  assert(batchK1Rights4.length === 4, 'Expected 4 Batch K1 rights cells');
  assert(otherWsRights19.length === 19, 'Expected 19 other WS/rights/mixed cells');

  const haoWholly7 = haoImpossible11.filter((x) => x.clauseStructureClass === 'WHOLLY_IMPOSSIBLE_PLACEMENT_GEOMETRY');
  const haoSeparable4 = haoImpossible11.filter((x) => x.clauseStructureClass === 'SEPARABLE_VALID_CLAUSE_WITH_CONTRADICTION_DISCLOSURE');
  assert(haoWholly7.length === 7, 'Expected 7 wholly impossible Hao cells');
  assert(haoSeparable4.length === 4, 'Expected 4 separable-valid-clause Hao cells');

  // Disjointness assertions across 94 + 29 + 27 + 23 + 11 = 184
  const bucket90Sets = [
    ['TEMPORAL_D7_GATED', new Set(temporal29.map((x) => x.cell))],
    ['HUMAN_PLATE_VERIFICATION_GATED', new Set(plate27.map((x) => x.cell))],
    ['RIGHTS_GATED', new Set(rights23.map((x) => x.cell))],
    ['DOMAIN_HAO_IMPOSSIBLE_CLAUSE_GATED', new Set(haoImpossible11.map((x) => x.cell))],
  ];
  const cluster94Set = new Set(cluster94Records.map((x) => x.cell));
  for (let i = 0; i < bucket90Sets.length; i += 1) {
    const [n1, s1] = bucket90Sets[i];
    const interC94 = [...s1].filter((c) => cluster94Set.has(c));
    assert(interC94.length === 0, `Overlap between ${n1} and cluster94: ${interC94.join(', ')}`);
    for (let j = i + 1; j < bucket90Sets.length; j += 1) {
      const [n2, s2] = bucket90Sets[j];
      const inter = [...s1].filter((c) => s2.has(c));
      assert(inter.length === 0, `Overlap between ${n1} and ${n2}: ${inter.join(', ')}`);
    }
  }

  // =========================================================================
  // Workstream E — Full 93-Cell Source Pipeline + 5 W21 Backups (98 Records)
  // =========================================================================
  const byCat = {};
  for (const row of succ.cells948) {
    if (!byCat[row.category]) byCat[row.category] = new Set();
    byCat[row.category].add(row.cell);
  }
  const releasedSet = byCat.RELEASED;
  const tier1Set = byCat.AUTHORED_CANDIDATE_EVIDENCE_COMPLETE;
  const w20Set = byCat.WAVE20_EXTERNAL_ACQUIRED;
  const w21Set = byCat.WAVE21_EXTERNAL_ACQUIRED;
  const sourceReady6Set = byCat.SOURCE_READY_CANDIDATE;
  const locator34Set = byCat.SOURCE_LOCATOR_ONLY_INSUFFICIENT_EVIDENCE;

  assert(w20Set.size === 30, 'Expected 30 WAVE20_EXTERNAL_ACQUIRED');
  assert(w21Set.size === 23, 'Expected 23 WAVE21_EXTERNAL_ACQUIRED');
  assert(sourceReady6Set.size === 6, 'Expected 6 SOURCE_READY_CANDIDATE');
  assert(locator34Set.size === 34, 'Expected 34 SOURCE_LOCATOR_ONLY_INSUFFICIENT_EVIDENCE');

  // Pairwise disjoint check on the 4 pipeline buckets (30 + 23 + 6 + 34 = 93)
  const pipelineSets = [
    ['WAVE20_EXTERNAL_ACQUIRED', w20Set],
    ['WAVE21_EXTERNAL_ACQUIRED', w21Set],
    ['SOURCE_READY_CANDIDATE', sourceReady6Set],
    ['SOURCE_LOCATOR_ONLY_INSUFFICIENT_EVIDENCE', locator34Set],
  ];
  for (let i = 0; i < pipelineSets.length; i += 1) {
    for (let j = i + 1; j < pipelineSets.length; j += 1) {
      const [n1, s1] = pipelineSets[i];
      const [n2, s2] = pipelineSets[j];
      const inter = [...s1].filter((c) => s2.has(c));
      assert(inter.length === 0, `Pipeline overlap between ${n1} and ${n2}: ${inter.join(', ')}`);
    }
  }
  const union93Set = new Set([...w20Set, ...w21Set, ...sourceReady6Set, ...locator34Set]);
  assert(union93Set.size === 93, `Expected 93 unique pipeline cells, got ${union93Set.size}`);

  const wanli44Map = new Map(w22.schoolCompatibility44.records44.map((r) => [r.cell, r]));
  assert(wanli44Map.size === 44, 'Expected 44 Wanli 1607 records');
  const draftByCell = new Map(w25d.workstreamA_draftSemanticRepair.a16_a17DraftRepairRecords25.map((d) => [d.cell, d]));
  assert(draftByCell.size === 25, 'Expected 25 W25 audited drafts');
  const w18Map = new Map(w18.candidates49.map((x) => [x.cell, x]));
  const sr6PdeMap = new Map(pde.workstreamD2SourceRecoveryAndCohorts.sourceReady6Triage.map((x) => [x.cell, x]));
  const loc34PdeMap = new Map(pde.workstreamD2SourceRecoveryAndCohorts.locatorOnly34Triage.map((x) => [x.cell, x]));

  const formatExtRecord = (rec, waveBucket) => {
    const wanli = wanli44Map.get(rec.cell);
    const draft = draftByCell.get(rec.cell);
    const isBackup = rec.acquisitionAction === 'SOURCE_REVIEW_RESOLUTION';
    if (rec.sourceId === 'EXT_WANLI_XU_DAOZANG_ZWDSS_1607') {
      assert(Boolean(wanli), `Missing Wanli 1607 schoolCompatibility44 entry for ${rec.cell}`);
    }
    let nextExecutableStep;
    if (isBackup) {
      nextExecutableStep = `LOCKED_BACKUP_ONLY (${draft ? draft.draftId : 'W21_BACKUP'}): rejectDropInReplacement=true; keep live V3 RELEASED unit untouched until Owner adopts OD-SRC-TB-01 / ${rec.sourceId === 'EXT_WANLI_XU_DAOZANG_ZWDSS_1607' ? 'OD-WANLI-1607-SCHOOL-PROFILE' : 'Quanshu replacement scope'}.`;
    } else if (rec.sourceId === 'EXT_WANLI_XU_DAOZANG_ZWDSS_1607') {
      nextExecutableStep = wanli.disposition === 'CONDITIONAL_EQUIVALENCE'
        ? `ISOLATED_1607_DRAFT (${draft.draftId}, source-only): keep INERT until Owner adopts OD-WANLI-1607-SCHOOL-PROFILE + catalog extensions + GATE-RIGHTS-WIKISOURCE-02 + GATE-HIST-AUTH-04 + b3-release-policy/3.`
        : `UNDRAFTED_1607_INCOMPATIBLE (${wanli.disposition}): do NOT author B3 Quanshu/Nam Phai unit; isolate strictly behind OD-WANLI-1607-SCHOOL-PROFILE + GATE-RIGHTS-WIKISOURCE-02 + GATE-HIST-AUTH-04.`;
    } else {
      assert(Boolean(draft), `Missing W25 draft for Quanshu pipeline cell ${rec.cell}`);
      nextExecutableStep = draft.successorSemanticSpec?.executableNatalAstEmitted
        ? `QUANSHU_NATAL_DRAFT (${draft.draftId}, ${draft.disposition}): resolve ${(draft.successorSemanticSpec.requiredDecisions || []).join(' + ')}, then submit for b3-release-policy/3.`
        : `QUANSHU_TEMPORAL_SPEC (${draft.draftId}, ${draft.disposition}, ast:null): do NOT emit static natal AST; await ${(draft.successorSemanticSpec.requiredDecisions || []).join(' + ')} + Anti3 temporal evaluator.`;
    }
    return {
      cell: rec.cell,
      pipelineBucket: waveBucket,
      acquisitionAction: rec.acquisitionAction,
      sourceId: rec.sourceId,
      chapterOrSection: rec.chapterOrSection,
      classicalTextSha256: rec.classicalTextSha256,
      wanli1607Disposition: wanli ? wanli.disposition : null,
      w25DraftId: draft ? draft.draftId : null,
      w25DraftDisposition: draft ? draft.disposition : null,
      rejectDropInReplacement: Boolean(isBackup || draft?.v3ReleasedAlternativeGuard?.rejectDropInReplacement),
      nextExecutableStep,
      publication: 'WITHHELD',
    };
  };

  const w20Records30 = [...w20.records]
    .sort((a, b) => a.cell.localeCompare(b.cell))
    .map((r) => formatExtRecord(r, 'WAVE20_EXTERNAL_ACQUIRED_30'));
  assert(w20Records30.length === 30, 'Expected 30 W20 records');

  const w21Pipeline23 = w21.records
    .filter((r) => r.acquisitionAction !== 'SOURCE_REVIEW_RESOLUTION')
    .sort((a, b) => a.cell.localeCompare(b.cell))
    .map((r) => formatExtRecord(r, 'WAVE21_EXTERNAL_ACQUIRED_23'));
  assert(w21Pipeline23.length === 23, 'Expected 23 W21 pipeline records');

  const w21Backups5 = w21.records
    .filter((r) => r.acquisitionAction === 'SOURCE_REVIEW_RESOLUTION')
    .sort((a, b) => a.cell.localeCompare(b.cell))
    .map((r) => {
      assert(releasedSet.has(r.cell), `W21 backup ${r.cell} must be in RELEASED`);
      assert(!union93Set.has(r.cell), `W21 backup ${r.cell} must NOT overlap 93 pipeline cells`);
      return formatExtRecord(r, 'W21_RELEASED_BACKUP_5');
    });
  assert(w21Backups5.length === 5, 'Expected 5 W21 backup records');

  const sourceReady6Records = [...sourceReady6Set].sort().map((cell) => {
    const w18Rec = w18Map.get(cell);
    const pdeRec = sr6PdeMap.get(cell);
    assert(w18Rec && pdeRec, `Missing W18 or phase-DE record for ${cell}`);
    assert(pdeRec.readyForUngatedNamPhaiImplementation === false, `Expected 0/6 ready on ${cell}`);
    const isMenh = cell === 'tue_pha:menh';
    return {
      cell,
      pipelineBucket: 'SOURCE_READY_CANDIDATE_6',
      sourceId: w18Rec.sourceId,
      sourceFiles: pdeRec.sourceFiles,
      proposalCount: cell === 'tuong_quan:phu_the' ? 2 : 1,
      primaryGate: pdeRec.primaryGate,
      openDecisions: pdeRec.openDecisions,
      hasCrossSchoolWanliParallel: cell === 'thien_hu:tat_ach',
      readyForReleaseNow: false,
      nextExecutableStep: isMenh
        ? 'BLOCKED_0_OF_6_RELEASABLE: requires Owner ruling on GATE-T1-CONTEXT-CONTRACT + OD-SUP-THAN-01#Q1 (THAN_SCOPE_MENH_COMMA_THAN) + T1 local-PDF auth/rights (OD-SRC-TB-01) + b3-release-policy/3.'
        : `BLOCKED_0_OF_6_RELEASABLE: requires Owner ruling on GATE-T1-CONTEXT-CONTRACT + OD-SUP-THAN-01#Q2 (${cell.endsWith(':phu_the') ? 'Ch.14' : 'Ch.11'} notice vs condition) + T1 local-PDF auth/rights (OD-SRC-TB-01) + b3-release-policy/3.${cell === 'thien_hu:tat_ach' ? ' (Wanli 1607 cross-school parallel stays INERT & separate.)' : ''}`,
      publication: 'WITHHELD',
    };
  });
  assert(sourceReady6Records.length === 6, 'Expected 6 source-ready records');

  const locatorOnly34Records = [...locator34Set].sort().map((cell) => {
    const pdeRec = loc34PdeMap.get(cell);
    assert(pdeRec && pdeRec.nonBarredPrimaryRecoveryCount === 0, `Missing phase-DE record for locator-only ${cell}`);
    const isHoaCai = cell === 'hoa_cai:menh';
    return {
      cell,
      pipelineBucket: 'SOURCE_LOCATOR_ONLY_34',
      t1LocatorsSummary: pdeRec.t1Locators.join(' ; '),
      exhaustedReasonCode: pdeRec.exhaustedReasonCode,
      odSrcTb01Posture: pdeRec.odSrcTb01Posture,
      nextExecutableStep: isHoaCai
        ? 'DO_NOT_COMMIT_NEW_TB_TEXT (OD-SRC-TB-01): resolve pre-OD-SRC-TB-01 TAN_TOKEN_IDENTITY_UNRESOLVED on t1-section-3.44.txt:L7 or acquire non-TB classical witness + auth/rights.'
        : 'DO_NOT_COMMIT_NEW_TB_TEXT (OD-SRC-TB-01): locator-only heading in barred 1956 PDF; either acquire independent pre-1912 non-TB classical edition (auth/rights required) or record formal Owner local-PDF/rights disposition.',
      publication: 'WITHHELD',
    };
  });
  assert(locatorOnly34Records.length === 34, 'Expected 34 locator-only records');

  // Cross-verify 25 W25 drafts partition: 4 Tier-1 + 5 W21 backups + 10 Quanshu + 6 Wanli 1607
  const drafts25CrossTab = w25d.workstreamA_draftSemanticRepair.a16_a17DraftRepairRecords25.map((d) => {
    let bucket;
    if (tier1Set.has(d.cell)) bucket = 'TIER1_PURE_J2_4';
    else if (releasedSet.has(d.cell)) bucket = 'W21_RELEASED_BACKUP_5';
    else if (wanli44Map.has(d.cell) && union93Set.has(d.cell)) bucket = 'WANLI_1607_CONDITIONAL_EQUIVALENCE_6';
    else if (union93Set.has(d.cell)) bucket = 'QUANSHU_PIPELINE_10';
    else throw new Error(`Draft ${d.draftId} (${d.cell}) failed 4-bucket classification`);
    return {
      draftId: d.draftId,
      cell: d.cell,
      bucket,
      sourceId: d.sourceId,
      w25Disposition: d.disposition,
      executableNatalAstEmitted: Boolean(d.successorSemanticSpec?.executableNatalAstEmitted),
      rejectDropInReplacement: Boolean(d.v3ReleasedAlternativeGuard?.rejectDropInReplacement),
      publication: 'WITHHELD',
    };
  });
  const bucketCounts25 = drafts25CrossTab.reduce((acc, r) => {
    acc[r.bucket] = (acc[r.bucket] || 0) + 1;
    return acc;
  }, {});
  assert(bucketCounts25.TIER1_PURE_J2_4 === 4, 'Expected 4 Tier-1 drafts');
  assert(bucketCounts25.W21_RELEASED_BACKUP_5 === 5, 'Expected 5 W21 backup drafts');
  assert(bucketCounts25.QUANSHU_PIPELINE_10 === 10, 'Expected 10 Quanshu pipeline drafts');
  assert(bucketCounts25.WANLI_1607_CONDITIONAL_EQUIVALENCE_6 === 6, 'Expected 6 Wanli 1607 drafts');

  const undraftedWanli37Count = [...w20Records30, ...w21Pipeline23]
    .filter((r) => r.sourceId === 'EXT_WANLI_XU_DAOZANG_ZWDSS_1607' && !r.w25DraftId).length;
  assert(undraftedWanli37Count === 37, `Expected 37 undrafted Wanli pipeline cells, got ${undraftedWanli37Count}`);

  // =========================================================================
  // Workstreams B, C & K — Consolidated Owner & Rights Disposition Matrix
  // =========================================================================
  const rightsAndOwnerClosureMatrix = [
    {
      decisionOrGateId: 'OD-DOM-CLUSTERS-94-01 (OD-P2-HAO-01, OD-COSTAR-PAIRING-01, OD-SUPBR-EXT-01, OD-SPEC-AUX-VAR-01)',
      scopeCells: 94,
      scopeUnits: 96,
      truthfulStatus: 'Awaiting Owner disposition',
      targetEvaluatorActivation: 'Promote cluster94InertEvaluator.mjs leaves (evalHaoIdentityLeaf, evalCostarPairingLeaf, evalExtendedBrightnessLeaf, evalSpecialAuxVariantLeaf) into backend/src/knowledge/semantics/domainContracts/ via reviewed PR 1 (contracts + AUTHORITY_V2.scope-004+ + adoptionPins.v2.json + v3Inputs.js) and PR 2 (V3_DOMAIN_AUTHORITY_V2_BASE move in v3Runtime.js).',
      secondaryGateDependencies: [
        'OD-P2-HAO-01: OD-P3-COSTARS, OD-SUP-THAN-01, 11 impossible Hao clauses remain permanently non-synthesized',
        'OD-COSTAR-PAIRING-01: OD-Q1-COSTAR-01 (12), OD-SUP-J3-COMPOUND-PALACE-01 (4), OD-P3-COSTARS, OD-SUP-VERB-HAO-01, OD-SUPBR-EXT-01, OD-SUP-QUANTITY-01, MDC-D3/1, OD-SUPCTX-S4-01',
        'OD-SUPBR-EXT-01: Qing WQC/WS3 vs Ming W1V 12-branch Hỏa/Linh table choice + OD-SUP-QUANTITY-01',
        'OD-SPEC-AUX-VAR-01: GATE-EDITION-VARIANT-04 (6 R1C female polarity splits + 2 Fawei referents), OD-SUPCTX-S4-01, OD-SUP-VERB-HAO-01',
        'Post-domain gates on ALL 94: GATE-RIGHTS-IZTRO-01 / GATE-RIGHTS-WIKISOURCE-02 / GATE-PLATE-NAJ-03 + sourceAuthentication:UNRESOLVED + b3-release-policy/3 (gemini-4-carbon-high)',
      ],
      automaticReleaseCount: 0,
    },
    {
      decisionOrGateId: 'OD-RIGHTS-IZTRO-01 (GATE-RIGHTS-IZTRO-01)',
      scopeCells: 131,
      precedentReleasedUnits: 226,
      tier1PureJ2Cells: 24,
      tier1PureJ2Units: 33,
      truthfulStatus: 'Awaiting Owner disposition',
      secondaryGateDependencies: [
        'LICENSE MIT (e6c7b6e3...) vs ancientBook-2.html footer "© 2025 iztro.com All rights reserved." (438d8a20...)',
        'Owner disposition (IZTRO-OPT-A risk-accepted MIT precedence + dual notice + no-new-mirror, or B1/B2/C) is engineering/risk governance, NOT legal advice (Awaiting legal review if legal sign-off is sought)',
        'Tier-1 24 cells / 33 units also await 0/33 gemini-4-carbon-high editorial approvals (b3-release-policy/3) and sourceAuthentication:UNRESOLVED',
      ],
      automaticReleaseCount: 0,
    },
    {
      decisionOrGateId: 'OD-RIGHTS-WIKISOURCE-02 (GATE-RIGHTS-WIKISOURCE-02)',
      scopeCells: 30,
      batchK1Cells: 4,
      downstreamWsCells: 26,
      totalWsOverlapIn301Unreleased: 84,
      truthfulStatus: 'Awaiting Owner disposition',
      secondaryGateDependencies: [
        'Awaiting legal review (WS-LEG-01..05 on CC BY-SA 3.0/4.0 + GFDL share-alike vs original Vietnamese prose) & docs/knowledge/sources.json L21 scoping amendment',
        'Primary RIGHTS_GATED partition has 23 cells (4 Batch K1 + 18 WS_CONTRIB_GATE_02 + thien_hinh:menh mixed-edition); 8 of 30 checklist cells sit under TEMPORAL_D7_GATED (6) or DOMAIN_HAO_IMPOSSIBLE_CLAUSE_GATED (2)',
        '8 cells in RIGHTS_GATED also require OD-SUP-THAN-01; thien_hinh:menh also requires THIEN_HINH_MIAO_REVERSAL',
      ],
      automaticReleaseCount: 0,
    },
    {
      decisionOrGateId: 'OD-SUP-THAN-01 (Q1 / Q1b / Q2)',
      scopeCells: 18,
      q1TanBienCells: 8,
      q1bToanThuCells: 2,
      q2ChapterNoticeUnits: 6,
      truthfulStatus: 'Awaiting Owner disposition',
      secondaryGateDependencies: [
        'Q1 (8 Tan Bien Mệnh/Thân units incl. tue_pha:menh) + Q1b (thien_hinh:menh, thien_dieu:menh) + Q2 (6 Ch.11/14 units incl. phuc_binh:phu_the, thai_tue:phu_the, tuong_quan:phu_the, thien_hu:tat_ach, thien_khoc:tat_ach)',
        '6 SOURCE_READY_CANDIDATE cells also require GATE-T1-CONTEXT-CONTRACT + OD-SRC-TB-01 / T1 local-PDF auth & rights + b3-release-policy/3',
      ],
      automaticReleaseCount: 0,
    },
    {
      decisionOrGateId: 'MDC-D7/1 (D7-LN1, NGUYET_HAN, DAU-QUAN-NATAL-VS-ANNUAL-D7, WPQ-01..08)',
      scopeCells: 29,
      quanshuTemporalDrafts: 10,
      truthfulStatus: 'Awaiting Owner disposition',
      secondaryGateDependencies: [
        'Even if MDC-D7/1#D7-LN1 is adopted, it activates ONLY calculation-only LUU_THAI_TUE_QUANSHU_YEAR_BRANCH (0 palace rotation); D7_DAU_QUAN_BOUNDARY_LOCK keeps all 11 CAT3E Dau Quan clauses UNRESOLVED (12/144 match vs 132/144 divergence) and NGUYET_HAN remains BLOCKED',
        '10 Quanshu temporal drafts (DRAFT-02..10, 12) emit ast:null and await Anti 3 temporal evaluator + domain/rights/auth/editorial gates',
      ],
      automaticReleaseCount: 0,
    },
    {
      decisionOrGateId: 'GATE-PLATE-NAJ-03 (NAJ 子060-0001 Human Paleography)',
      scopeCells: 37,
      primaryPlateGatedCells: 27,
      uniqueLoci: 22,
      truthfulStatus: 'Awaiting human specialist verification',
      secondaryGateDependencies: [
        '0/27 primary (0/37 total) expertVerified; 22 unique loci (2 Tier-1D HW-02/HW-06 + 20 P4 loci) require signed human paleographer check',
        'Owner addendum for source-identity.json L30 (imageReuseTermsChecked:false) + mandatory credit 「国立公文書館所蔵」 (never IA re-upload)',
      ],
      automaticReleaseCount: 0,
    },
    {
      decisionOrGateId: 'GATE-HIST-AUTH-04 & 14 Blocked External Editions (AUTH-PREREQ-01..05)',
      scopeCells: 301,
      blockedExternalEditions: 14,
      truthfulStatus: 'Access blocked',
      secondaryGateDependencies: [
        '0/301 unreleased active cells have authenticated historical sources (sourceAuthentication: UNRESOLVED across 281/281 v3Release entries and 301/301 active queue)',
        '14 external editions (NAJ Juan 4 ff.1-3 lacuna affecting 11 menh NO_SOURCE cells, Quanji, Jielan, Toyo Bunko VII-3-157, NLK 1129884, ctext.org, Class D) remain Access blocked / Unresolved',
      ],
      automaticReleaseCount: 0,
    },
    {
      decisionOrGateId: 'OD-SRC-TB-01 & 34 SOURCE_LOCATOR_ONLY + 44 Wanli 1607 Isolation',
      scopeCells: 78,
      locatorOnlyCells: 34,
      wanli1607TotalMatrix: 44,
      truthfulStatus: 'Unresolved',
      secondaryGateDependencies: [
        'OD-SRC-TB-01 bars new Tan Bien verbatim commits across 34 locator-only cells (0 non-barred recoveries) and 171 barred TB cells',
        'OD-WANLI-1607-SCHOOL-PROFILE unresolved: 44 Wanli 1607 records (43 pipeline + 1 backup DRAFT-11) stay isolated from B3 Quanshu/Nam Phai',
      ],
      automaticReleaseCount: 0,
    },
  ];

  const payloadWithoutHash = {
    schema: 'b3.supporting-noncluster-and-pipeline-closure/1',
    wave: 'SUPPORTING_ULTIMATE_COMPLETION_LANE3',
    lane: 'anti1/supporting-noncluster-and-pipeline-closure',
    baselineCommitSha: '75fec5d2',
    authorityV2BaseSha: activeV2BaseSha,
    ...GOVERNANCE_LOCKS,
    disclaimer:
      'STRICTLY INERT / WITHHELD / AI_NO_DECISION CLOSURE ARTIFACT. Zero automatic releases, zero owner approvals invented, zero human paleography or legal/source clearances claimed. Preserves all frozen upstream artifacts untouched.',
    pinnedUpstreamArtifacts: PINNED_UPSTREAM_ARTIFACTS,
    workstreamDNonCluster90Closure: {
      totalNonClusterGatedCells: 90,
      totalNonClusterActiveUnits: nonCluster90Records.reduce((acc, r) => acc + r.activeUnitCount, 0),
      disjointCluster94Verification: {
        cluster94Count: cluster94Records.length,
        nonCluster90Count: nonCluster90Records.length,
        totalGated184: cluster94Records.length + nonCluster90Records.length,
        intersectionWithCluster94: 0,
        pairwiseNonClusterOverlap: 0,
      },
      partitionCounts: {
        TEMPORAL_D7_GATED: temporal29.length,
        HUMAN_PLATE_VERIFICATION_GATED: plate27.length,
        RIGHTS_GATED: rights23.length,
        DOMAIN_HAO_IMPOSSIBLE_CLAUSE_GATED: haoImpossible11.length,
      },
      temporalD7Gated29: {
        count: temporal29.length,
        subgroupCounts: {
          CAT3E_DAU_QUAN_NON_MENH_11: 11,
          DAU_QUAN_MENH_1: 1,
          ANNUAL_AND_AGE_TRANSIT_17: 17,
        },
        dauQuanNatalVsAnnualProof: dauQuanSpec.empirical12x12Proof,
        d7Ln1AloneUnlocksCount: 0,
        datedEventClaimsCount: 0,
        records: temporal29,
      },
      humanPlateVerificationGated27: {
        count: plate27.length,
        tier1dHw02Hw06Count: 2,
        p4ClassicalNajW1Count: 25,
        totalNajPlateOverlapIn184: najLociByCell.size,
        expertVerifiedCount: 0,
        humanAuthClaimedCount: 0,
        najLoci22Reference: najLoci22Compact,
        records: plate27,
      },
      rightsGated23: {
        count: rights23.length,
        batchK1Wikisource4Count: batchK1Rights4.length,
        otherWsRightsMixed19Count: otherWsRights19.length,
        requiresOdSupThan01Count: rights23.filter((x) => x.requiresOdSupThan01).length,
        wave15Ws30ChecklistTotal: ws30ChecklistSet.size,
        totalWsOverlapIn301Unreleased: w25g.workstreamC05RightsPrimary23And301.overlappingGatesIn301.wikisourceGate02Total,
        rightsClearedCount: 0,
        records: rights23,
      },
      domainHaoImpossibleClauseGated11: {
        count: haoImpossible11.length,
        whollyImpossibleCount: haoWholly7.length,
        separableValidClauseWithContradictionDisclosureCount: haoSeparable4.length,
        silentDeletionAllowed: false,
        geometryAndWitnessVerification: haoGeometryProof,
        records: haoImpossible11,
      },
    },
    workstreamEPipeline93AndBackups5Closure: {
      totalPipelineCells: union93Set.size,
      totalW21BackupRecordsOnReleased: w21Backups5.length,
      totalTrackedRecords: union93Set.size + w21Backups5.length,
      doubleCountOverlapCount: 0,
      pipelineBucketCounts: {
        WAVE20_EXTERNAL_ACQUIRED_30: w20Records30.length,
        WAVE21_EXTERNAL_ACQUIRED_23: w21Pipeline23.length,
        SOURCE_READY_CANDIDATE_6: sourceReady6Records.length,
        SOURCE_LOCATOR_ONLY_34: locatorOnly34Records.length,
      },
      sourceReady6ReleasableTodayCount: 0,
      sourceReady6ProofSummary:
        '0/6 SOURCE_READY_CANDIDATE cells (7 Tan Bien proposals) are releasable today: all 6 require GATE-T1-CONTEXT-CONTRACT, OD-SUP-THAN-01 (Q1 on tue_pha:menh; Q2 Ch.11/14 notice-vs-gate on 5 cells), OD-SRC-TB-01/T1 auth & rights, and b3-release-policy/3.',
      wave25AuditedDrafts25CrossTab: {
        totalDrafts: drafts25CrossTab.length,
        bucketCounts: bucketCounts25,
        undraftedWanli1607PipelineCount: undraftedWanli37Count,
        wanli1607TotalMatrixCheck: {
          draftedConditionalEquivalence6: bucketCounts25.WANLI_1607_CONDITIONAL_EQUIVALENCE_6,
          undraftedIncompatible37: undraftedWanli37Count,
          w21BackupReleased1: w21Backups5.filter((x) => x.sourceId === 'EXT_WANLI_XU_DAOZANG_ZWDSS_1607').length,
          total44: 44,
        },
        records: drafts25CrossTab,
      },
      wave20Acquired30: w20Records30,
      wave21AcquiredPipeline23: w21Pipeline23,
      wave21ReleasedBackups5: w21Backups5,
      sourceReady6: sourceReady6Records,
      locatorOnly34: locatorOnly34Records,
    },
    workstreamBCKRightsAndOwnerClosure: {
      consolidatedBriefFile: 'docs/engineering/release-preparation/supporting-noncluster-and-pipeline-closure/OWNER_CONSOLIDATED_NEXT_DECISIONS.md',
      liveV3RegisteredCount: loaded.v3Release.candidates.length,
      liveV3ReleasedCount: loaded.v3Release.candidates.filter((c) => c.publication === 'released').length,
      liveV3WithheldCount: loaded.v3Release.candidates.filter((c) => c.publication !== 'released').length,
      rightsClearedCount: 0,
      authenticatedSourcesCount: 0,
      expertVerifiedPlateCount: 0,
      decisionAndRightsMatrix: rightsAndOwnerClosureMatrix,
    },
  };

  const packageSha256 = sha256Text(canonicalJson(payloadWithoutHash));
  return {
    ...payloadWithoutHash,
    packageSha256,
  };
}

export function verifyNonclusterAndPipeline({ write = false, strictPrScope = false } = {}) {
  const obj = buildNonclusterAndPipelineClosure();
  const expectedText = `${JSON.stringify(obj, null, 2)}\n`;
  const lineCount = expectedText.split('\n').length - 1;
  assert(lineCount < 4500, `JSON lineCount ${lineCount} must be strictly < 4500`);
  assert(!LOCAL_PATH_LEAK_RE.test(expectedText), 'Local path leak in generated JSON');
  scanForbiddenKeys(obj);
  assertGovernanceLocks(obj, 'top-level');

  if (write) {
    fs.writeFileSync(OUT_JSON_PATH, expectedText, 'utf8');
  }

  const { text: actualText } = readLfStrict(
    'docs/engineering/release-preparation/supporting-noncluster-and-pipeline-closure/noncluster-and-pipeline-closure.v1.json',
  );
  assert(actualText === expectedText, 'noncluster-and-pipeline-closure.v1.json is out of date; re-run verify.mjs --write');

  if (!write) {
    const readme = readLfStrict('docs/engineering/release-preparation/supporting-noncluster-and-pipeline-closure/README.md').text;
    assert(readme.includes(obj.packageSha256), `README.md must pin exact packageSha256 ${obj.packageSha256}`);
    const ownerBrief = readLfStrict('docs/engineering/release-preparation/supporting-noncluster-and-pipeline-closure/OWNER_CONSOLIDATED_NEXT_DECISIONS.md').text;
    assert(ownerBrief.includes(obj.packageSha256), `OWNER_CONSOLIDATED_NEXT_DECISIONS.md must pin exact packageSha256 ${obj.packageSha256}`);
  }

  if (strictPrScope) {
    const allowedPrefix = 'docs/engineering/release-preparation/supporting-noncluster-and-pipeline-closure/';
    const porcelainOut = execFileSync('git', ['status', '--porcelain', '-z'], { cwd: REPO_ROOT, encoding: 'utf8' });
    for (const entry of porcelainOut.split('\0').filter(Boolean)) {
      const filePath = entry.slice(3);
      assert(filePath.startsWith(allowedPrefix), `Unexpected working-tree file outside owned scope: ${filePath}`);
    }
  }

  return {
    ok: true,
    writeMode: write,
    lineCount,
    lfSha256: sha256Text(actualText),
    packageSha256: obj.packageSha256,
    nonCluster90Count: obj.workstreamDNonCluster90Closure.totalNonClusterGatedCells,
    nonClusterPartition: obj.workstreamDNonCluster90Closure.partitionCounts,
    haoSplit: {
      whollyImpossible: obj.workstreamDNonCluster90Closure.domainHaoImpossibleClauseGated11.whollyImpossibleCount,
      separableValidClause: obj.workstreamDNonCluster90Closure.domainHaoImpossibleClauseGated11.separableValidClauseWithContradictionDisclosureCount,
    },
    pipeline93Count: obj.workstreamEPipeline93AndBackups5Closure.totalPipelineCells,
    pipelineBuckets: obj.workstreamEPipeline93AndBackups5Closure.pipelineBucketCounts,
    w21BackupsCount: obj.workstreamEPipeline93AndBackups5Closure.totalW21BackupRecordsOnReleased,
    totalTrackedPipelineAndBackupRecords: obj.workstreamEPipeline93AndBackups5Closure.totalTrackedRecords,
    sourceReady6ReleasableToday: obj.workstreamEPipeline93AndBackups5Closure.sourceReady6ReleasableTodayCount,
  };
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  const write = process.argv.includes('--write');
  const strictPrScope = process.argv.includes('--strict-pr-scope');
  const res = verifyNonclusterAndPipeline({ write, strictPrScope });
  process.stdout.write(`${JSON.stringify(res, null, 2)}\n`);
}
