import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createApp } from '../src/app.js';
import { convertB3 } from '../src/calendar/b3Calendar.js';
import { normalizedChartCastOf } from '../src/routes/contextualRoutes.js';
import { createPublishedP2Executor } from '../src/knowledge/v3Release/v3Execution.js';
import { createV3Interpreter, defaultV3Release, loadPublishedDomainAuthority, V3_DOMAIN_AUTHORITY_BASE } from '../src/knowledge/v3Release/v3Runtime.js';
import { activeDecisions } from '../src/knowledge/semantics/domainContracts/authority.js';
import {
  V3_RECORD_IDS,
  SUPPORTING_TOAN_THU_EXPLICIT_EXP23_UNIT_IDS,
  PRIVATE_PUBLIC_TEXT,
  PUBLIC_MARKUP_CONTROL,
  rightsWordingIn,
  tokenOf,
  validPublicEditorial
} from '../src/knowledge/v3Release/v3Content.js';
import { SUPPORTING_LEVELC_UNIT_IDS } from '../src/knowledge/v3Release/supportingLevelCCohorts.js';
import {
  SUPPORTING_TOAN_THU_EXPLICIT_EXP23_CONTENT_DIGESTS,
  V3_SUPPORTING_TOAN_THU_EXPLICIT_EXP23_REGISTRATIONS,
  V3_TOAN_THU_EXPLICIT_EXP23_CELLS,
  deriveSupportingToanThuExplicitExp23Records
} from '../src/knowledge/v3Release/v3Inputs.js';
import { V3_COMMITTED_RUNTIME_RELEASED_COUNT } from './fixtures/v3CommittedRelease.mjs';
import { personalPredictionHits } from '../src/knowledge/semantics/personalPrediction.js';
import { sectionNoticeProblem, j2_604NoticeProblem } from '../src/knowledge/v3Release/sectionScopeNotices.js';

const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const readRepo = (rel) => fs.readFileSync(path.join(REPO_ROOT, rel), 'utf8');

// Exact Wave EXP-1 cell keys — strict zero-overlap guard.
const EXP1_CELLS = Object.freeze([
  'ta_phu:phu_the',
  'huu_bat:phu_the',
  'van_khuc:dien_trach',
  'van_khuc:tai_bach',
  'van_khuc:tat_ach',
  'kiep_sat:tu_tuc',
  'thien_khoi:quan_loc',
  'thien_viet:quan_loc'
]);

const HAN_RE = /\p{Script=Han}/u;
const INTERNAL_ID_RE = /\b(?:MDC-[A-Z0-9-]+|SUP-[A-Z0-9-]+|P2-[A-Z0-9-]+|OD-[A-Z0-9-]+|PRE553|J2:|L-10|HAO-B|JI-B|SZ-[AB])\b/;

// Real ENGINE_CAST positive birth witnesses for all 52 EXP-2/3 explicit supporting units.
const POSITIVE_WITNESSES = Object.freeze({
  "P2:hoa_tinh:no_boc:2": {
    "day": 27,
    "month": 4,
    "year": 1970,
    "hour": 8,
    "gender": 1
  },
  "P2:hoa_tinh:tai_bach:2": {
    "day": 8,
    "month": 5,
    "year": 1970,
    "hour": 4,
    "gender": -1
  },
  "P2:hoa_tinh:tai_bach:3": {
    "day": 8,
    "month": 1,
    "year": 1970,
    "hour": 18,
    "gender": -1
  },
  "P2:hoa_tinh:tu_tuc:2": {
    "day": 2,
    "month": 1,
    "year": 1970,
    "hour": 18,
    "gender": -1
  },
  "P2:hoa_tinh:huynh_de:2": {
    "day": 2,
    "month": 1,
    "year": 1970,
    "hour": 20,
    "gender": -1
  },
  "P2:hoa_tinh:quan_loc:2": {
    "day": 22,
    "month": 9,
    "year": 1970,
    "hour": 8,
    "gender": -1
  },
  "P2:linh_tinh:dien_trach:2": {
    "day": 2,
    "month": 5,
    "year": 1970,
    "hour": 4,
    "gender": -1
  },
  "P2:linh_tinh:dien_trach:3": {
    "day": 2,
    "month": 8,
    "year": 1970,
    "hour": 8,
    "gender": -1
  },
  "P2:linh_tinh:no_boc:2": {
    "day": 8,
    "month": 1,
    "year": 1970,
    "hour": 8,
    "gender": 1
  },
  "P2:linh_tinh:no_boc:3": {
    "day": 2,
    "month": 3,
    "year": 1970,
    "hour": 4,
    "gender": -1
  },
  "P2:linh_tinh:quan_loc:2": {
    "day": 8,
    "month": 3,
    "year": 1970,
    "hour": 4,
    "gender": -1
  },
  "P2:linh_tinh:tu_tuc:2": {
    "day": 2,
    "month": 7,
    "year": 1970,
    "hour": 0,
    "gender": 1
  },
  "P2:linh_tinh:huynh_de:2": {
    "day": 8,
    "month": 1,
    "year": 1970,
    "hour": 14,
    "gender": 1
  },
  "P2:ta_phu:quan_loc:2": {
    "day": 2,
    "month": 5,
    "year": 1970,
    "hour": 4,
    "gender": 1
  },
  "P2:ta_phu:quan_loc:3": {
    "day": 8,
    "month": 3,
    "year": 1970,
    "hour": 4,
    "gender": -1
  },
  "P2:ta_phu:phuc_duc:2": {
    "day": 8,
    "month": 1,
    "year": 1970,
    "hour": 0,
    "gender": 1
  },
  "P2:ta_phu:tu_tuc:3": {
    "day": 22,
    "month": 12,
    "year": 1976,
    "hour": 14,
    "gender": 1
  },
  "P2:van_xuong:no_boc:2": {
    "day": 8,
    "month": 5,
    "year": 1970,
    "hour": 2,
    "gender": 1
  },
  "P2:van_xuong:phu_mau:2": {
    "day": 2,
    "month": 9,
    "year": 1970,
    "hour": 2,
    "gender": 1
  },
  "P2:van_xuong:phu_the:2": {
    "day": 15,
    "month": 12,
    "year": 1970,
    "hour": 16,
    "gender": 1
  },
  "P2:van_xuong:phu_the:3": {
    "day": 2,
    "month": 1,
    "year": 1970,
    "hour": 0,
    "gender": 1
  },
  "P2:van_xuong:quan_loc:2": {
    "day": 2,
    "month": 7,
    "year": 1970,
    "hour": 18,
    "gender": 1
  },
  "P2:van_xuong:tai_bach:2": {
    "day": 2,
    "month": 3,
    "year": 1970,
    "hour": 0,
    "gender": 1
  },
  "P2:van_xuong:tai_bach:3": {
    "day": 8,
    "month": 2,
    "year": 1970,
    "hour": 4,
    "gender": 1
  },
  "P2:van_xuong:tu_tuc:2": {
    "day": 8,
    "month": 1,
    "year": 1970,
    "hour": 2,
    "gender": 1
  },
  "P2:van_xuong:tu_tuc:3": {
    "day": 8,
    "month": 1,
    "year": 1970,
    "hour": 0,
    "gender": 1
  },
  "P2:van_khuc:tu_tuc:2": {
    "day": 2,
    "month": 9,
    "year": 1970,
    "hour": 2,
    "gender": 1
  },
  "P2:van_khuc:tu_tuc:3": {
    "day": 8,
    "month": 7,
    "year": 1970,
    "hour": 12,
    "gender": 1
  },
  "P2:van_khuc:phu_the:2": {
    "day": 2,
    "month": 12,
    "year": 1978,
    "hour": 6,
    "gender": 1
  },
  "P2:van_khuc:phu_the:3": {
    "day": 2,
    "month": 1,
    "year": 1970,
    "hour": 6,
    "gender": 1
  },
  "P2:loc_ton:huynh_de:2": {
    "day": 2,
    "month": 3,
    "year": 1970,
    "hour": 10,
    "gender": -1
  },
  "P2:kinh_duong:tu_tuc:2": {
    "day": 2,
    "month": 3,
    "year": 1970,
    "hour": 4,
    "gender": 1
  },
  "P2:kinh_duong:tu_tuc:3": {
    "day": 8,
    "month": 11,
    "year": 1973,
    "hour": 14,
    "gender": -1
  },
  "P2:kinh_duong:tu_tuc:4": {
    "day": 8,
    "month": 1,
    "year": 1970,
    "hour": 6,
    "gender": -1
  },
  "P2:da_la:tu_tuc:2": {
    "day": 2,
    "month": 1,
    "year": 1970,
    "hour": 8,
    "gender": 1
  },
  "P2:da_la:tu_tuc:3": {
    "day": 8,
    "month": 3,
    "year": 1970,
    "hour": 10,
    "gender": 1
  },
  "P2:da_la:tu_tuc:4": {
    "day": 8,
    "month": 1,
    "year": 1970,
    "hour": 10,
    "gender": -1
  },
  "P2:kinh_duong:phu_mau:2": {
    "day": 8,
    "month": 9,
    "year": 1973,
    "hour": 18,
    "gender": 1
  },
  "P2:van_khuc:menh:2": {
    "day": 2,
    "month": 5,
    "year": 1970,
    "hour": 0,
    "gender": 1
  },
  "P2:van_khuc:menh:3": {
    "day": 2,
    "month": 1,
    "year": 1970,
    "hour": 8,
    "gender": -1
  },
  "P2:van_khuc:menh:4": {
    "day": 2,
    "month": 3,
    "year": 1970,
    "hour": 10,
    "gender": -1
  },
  "P2:ta_phu:menh:2": {
    "day": 2,
    "month": 3,
    "year": 1970,
    "hour": 20,
    "gender": 1
  },
  "P2:ta_phu:menh:3": {
    "day": 2,
    "month": 1,
    "year": 1970,
    "hour": 20,
    "gender": -1
  },
  "P2:ta_phu:menh:4": {
    "day": 15,
    "month": 12,
    "year": 1970,
    "hour": 20,
    "gender": -1
  },
  "P2:loc_ton:menh:3": {
    "day": 22,
    "month": 3,
    "year": 1970,
    "hour": 14,
    "gender": -1
  },
  "P2:kinh_duong:menh:2": {
    "day": 2,
    "month": 3,
    "year": 1970,
    "hour": 10,
    "gender": 1
  },
  "P2:kinh_duong:menh:4": {
    "day": 2,
    "month": 3,
    "year": 1970,
    "hour": 10,
    "gender": -1
  },
  "P2:hoa_tinh:menh:2": {
    "day": 8,
    "month": 5,
    "year": 1970,
    "hour": 16,
    "gender": 1
  },
  "P2:hoa_tinh:menh:3": {
    "day": 8,
    "month": 1,
    "year": 1970,
    "hour": 10,
    "gender": -1
  },
  "P2:linh_tinh:menh:2": {
    "day": 8,
    "month": 5,
    "year": 1970,
    "hour": 2,
    "gender": -1
  },
  "P2:linh_tinh:menh:3": {
    "day": 8,
    "month": 3,
    "year": 1970,
    "hour": 12,
    "gender": -1
  },
  "P2:dia_khong:menh:2": {
    "day": 2,
    "month": 11,
    "year": 1970,
    "hour": 10,
    "gender": -1
  }
});

// Representative Level-C suppression witnesses (both positive explicit and host-present negative/unresolved charts).
const LEVELC_SUPPRESSION_CASES = Object.freeze([
  {
    "cell": "hoa_tinh:no_boc",
    "starId": "hoa_tinh",
    "palaceId": "no_boc",
    "levelCUnitId": "P2:hoa_tinh:no_boc:1",
    "explicitUnitIds": [
      "P2:hoa_tinh:no_boc:2"
    ],
    "positiveBirth": {
      "day": 27,
      "month": 4,
      "year": 1970,
      "hour": 8,
      "gender": 1
    },
    "hostPresentNonMatchBirth": {
      "day": 2,
      "month": 1,
      "year": 1970,
      "hour": 2,
      "gender": -1
    },
    "hostPresentUnresolvedBirth": {
      "day": 2,
      "month": 3,
      "year": 1970,
      "hour": 18,
      "gender": 1
    }
  },
  {
    "cell": "hoa_tinh:tu_tuc",
    "starId": "hoa_tinh",
    "palaceId": "tu_tuc",
    "levelCUnitId": "P2:hoa_tinh:tu_tuc:1",
    "explicitUnitIds": [
      "P2:hoa_tinh:tu_tuc:2"
    ],
    "positiveBirth": {
      "day": 2,
      "month": 1,
      "year": 1970,
      "hour": 18,
      "gender": -1
    },
    "hostPresentNonMatchBirth": {
      "day": 2,
      "month": 3,
      "year": 1970,
      "hour": 10,
      "gender": 1
    },
    "hostPresentUnresolvedBirth": {
      "day": 2,
      "month": 1,
      "year": 1970,
      "hour": 6,
      "gender": -1
    }
  },
  {
    "cell": "hoa_tinh:quan_loc",
    "starId": "hoa_tinh",
    "palaceId": "quan_loc",
    "levelCUnitId": "P2:hoa_tinh:quan_loc:1",
    "explicitUnitIds": [
      "P2:hoa_tinh:quan_loc:2"
    ],
    "positiveBirth": {
      "day": 22,
      "month": 9,
      "year": 1970,
      "hour": 8,
      "gender": -1
    },
    "hostPresentNonMatchBirth": {
      "day": 8,
      "month": 1,
      "year": 1970,
      "hour": 2,
      "gender": -1
    },
    "hostPresentUnresolvedBirth": {
      "day": 22,
      "month": 1,
      "year": 1970,
      "hour": 2,
      "gender": -1
    }
  },
  {
    "cell": "linh_tinh:quan_loc",
    "starId": "linh_tinh",
    "palaceId": "quan_loc",
    "levelCUnitId": "P2:linh_tinh:quan_loc:1",
    "explicitUnitIds": [
      "P2:linh_tinh:quan_loc:2"
    ],
    "positiveBirth": {
      "day": 8,
      "month": 3,
      "year": 1970,
      "hour": 4,
      "gender": -1
    },
    "hostPresentNonMatchBirth": {
      "day": 8,
      "month": 5,
      "year": 1970,
      "hour": 6,
      "gender": -1
    },
    "hostPresentUnresolvedBirth": {
      "day": 2,
      "month": 1,
      "year": 1970,
      "hour": 6,
      "gender": 1
    }
  },
  {
    "cell": "linh_tinh:tu_tuc",
    "starId": "linh_tinh",
    "palaceId": "tu_tuc",
    "levelCUnitId": "P2:linh_tinh:tu_tuc:1",
    "explicitUnitIds": [
      "P2:linh_tinh:tu_tuc:2"
    ],
    "positiveBirth": {
      "day": 2,
      "month": 7,
      "year": 1970,
      "hour": 0,
      "gender": 1
    },
    "hostPresentNonMatchBirth": {
      "day": 8,
      "month": 1,
      "year": 1970,
      "hour": 0,
      "gender": 1
    },
    "hostPresentUnresolvedBirth": {
      "day": 15,
      "month": 1,
      "year": 1970,
      "hour": 0,
      "gender": 1
    }
  },
  {
    "cell": "hoa_tinh:huynh_de",
    "starId": "hoa_tinh",
    "palaceId": "huynh_de",
    "levelCUnitId": "P2:hoa_tinh:huynh_de:1",
    "explicitUnitIds": [
      "P2:hoa_tinh:huynh_de:2"
    ],
    "positiveBirth": {
      "day": 2,
      "month": 1,
      "year": 1970,
      "hour": 20,
      "gender": -1
    },
    "hostPresentNonMatchBirth": {
      "day": 2,
      "month": 1,
      "year": 1970,
      "hour": 8,
      "gender": -1
    }
  },
  {
    "cell": "ta_phu:phuc_duc",
    "starId": "ta_phu",
    "palaceId": "phuc_duc",
    "levelCUnitId": "P2:ta_phu:phuc_duc:1",
    "explicitUnitIds": [
      "P2:ta_phu:phuc_duc:2"
    ],
    "positiveBirth": {
      "day": 8,
      "month": 1,
      "year": 1970,
      "hour": 0,
      "gender": 1
    },
    "hostPresentNonMatchBirth": {
      "day": 2,
      "month": 1,
      "year": 1970,
      "hour": 0,
      "gender": 1
    }
  },
  {
    "cell": "van_xuong:no_boc",
    "starId": "van_xuong",
    "palaceId": "no_boc",
    "levelCUnitId": "P2:van_xuong:no_boc:1",
    "explicitUnitIds": [
      "P2:van_xuong:no_boc:2"
    ],
    "positiveBirth": {
      "day": 8,
      "month": 5,
      "year": 1970,
      "hour": 2,
      "gender": 1
    },
    "hostPresentNonMatchBirth": {
      "day": 8,
      "month": 5,
      "year": 1970,
      "hour": 0,
      "gender": 1
    }
  },
  {
    "cell": "dia_khong:menh",
    "starId": "dia_khong",
    "palaceId": "menh",
    "levelCUnitId": "P2:dia_khong:menh:1",
    "explicitUnitIds": [
      "P2:dia_khong:menh:2"
    ],
    "positiveBirth": {
      "day": 2,
      "month": 11,
      "year": 1970,
      "hour": 10,
      "gender": -1
    },
    "hostPresentNonMatchBirth": {
      "day": 2,
      "month": 11,
      "year": 1970,
      "hour": 0,
      "gender": 1
    },
    "hostPresentUnresolvedBirth": {
      "day": 2,
      "month": 11,
      "year": 1970,
      "hour": 0,
      "gender": -1
    }
  }
]);

function castBirth(birth) {
  const conv = convertB3({ year: birth.year, month: birth.month, day: birth.day });
  assert.equal(conv.ok, true, `convertB3 failed for ${JSON.stringify(birth)}`);
  assert.equal(conv.calendar.certainty, 'COMPUTED', `calendar certainty not COMPUTED for ${JSON.stringify(birth)}`);
  const { chart, calculationIdentity } = normalizedChartCastOf({ ...birth, name: '' });
  assert.equal(chart.ok, true, `normalizedChartCastOf failed for ${JSON.stringify(birth)}`);
  return { chart, certainty: conv.calendar.certainty, calculationIdentity };
}

test('EXP-2/3 inventory: 32 net-new cells, 52 atomic units (:2+), zero EXP-1/Level-C collision, all RELEASED with carbon-high-editorial approvals', () => {
  assert.equal(SUPPORTING_TOAN_THU_EXPLICIT_EXP23_UNIT_IDS.length, 52);
  const uniqueIds = new Set(SUPPORTING_TOAN_THU_EXPLICIT_EXP23_UNIT_IDS);
  assert.equal(uniqueIds.size, 52);

  const cells = new Set();
  for (const id of SUPPORTING_TOAN_THU_EXPLICIT_EXP23_UNIT_IDS) {
    const parts = id.split(':');
    assert.equal(parts.length, 4, `Unexpected unitId format: ${id}`);
    assert.equal(parts[0], 'P2');
    const suffix = Number(parts[3]);
    assert.ok(Number.isInteger(suffix) && suffix >= 2, `Explicit unitId must start at :2+: ${id}`);
    const cellKey = `${parts[1]}:${parts[2]}`;
    assert.ok(!EXP1_CELLS.includes(cellKey), `Overlap with Wave EXP-1 cell: ${cellKey}`);
    cells.add(cellKey);
  }
  assert.equal(cells.size, 32);

  const levelCSet = new Set(SUPPORTING_LEVELC_UNIT_IDS);
  for (const id of SUPPORTING_TOAN_THU_EXPLICIT_EXP23_UNIT_IDS) {
    assert.ok(!levelCSet.has(id), `Collision with Level-C unitId: ${id}`);
  }

  // Verify every EXP-2/3 unit is RELEASED in v3-release.v1.json and backed by a genuine carbon-high-editorial approval in ai-release-ledger.json
  const release = JSON.parse(readRepo('backend/src/knowledge/v3Release/v3-release.v1.json'));
  assert.equal(release.candidates.length, V3_RECORD_IDS.length);
  assert.equal(release.candidates.filter((c) => c.publication === 'released').length, V3_COMMITTED_RUNTIME_RELEASED_COUNT);
  assert.equal(release.candidates.filter((c) => c.publication === 'withheld').length, V3_RECORD_IDS.length - V3_COMMITTED_RUNTIME_RELEASED_COUNT);
  assert.equal(defaultV3Release.releasedCount(), V3_COMMITTED_RUNTIME_RELEASED_COUNT);

  const byCandId = new Map(release.candidates.map((c) => [c.candidateId, c]));
  const ledger = JSON.parse(readRepo('docs/knowledge/releases/v3-interpretation-units/ai-release-ledger.json'));
  const ledgerByStarId = new Map(ledger.entries.map((e) => [e.starId, e]));
  for (const id of SUPPORTING_TOAN_THU_EXPLICIT_EXP23_UNIT_IDS) {
    const token = tokenOf(id);
    const expectedDigest = SUPPORTING_TOAN_THU_EXPLICIT_EXP23_CONTENT_DIGESTS[id];
    const cand = byCandId.get(token);
    assert.ok(cand, `Missing candidate in v3-release.v1.json for ${id}`);
    assert.equal(cand.publication, 'released', `EXP-2/3 unit must be released: ${id}`);
    assert.equal(cand.contentDigest, expectedDigest, `Digest mismatch in v3-release.v1.json for ${id}`);
    assert.ok(cand.publicContent && Array.isArray(cand.publicContent.paragraphs) && cand.publicContent.paragraphs.length > 0, `Missing publicContent for ${id}`);
    const entry = ledgerByStarId.get(token);
    assert.ok(entry, `Missing ledger entry for ${id}`);
    assert.ok(
      entry.aiVerification.some((v) => v.decision === 'approved' && v.profileId === 'carbon-high-editorial' && v.reviewedDigest === expectedDigest),
      `Missing digest-bound carbon-high-editorial approval for ${id}`
    );
    assert.equal(entry.sourceAuthentication?.status, 'UNRESOLVED');
    assert.equal(entry.rights?.status, 'UNRESOLVED');
  }
});

let cachedCapability;
let cachedExecutor;
let cachedDerivedExp23;
function getSharedCapability() {
  if (cachedCapability === undefined) cachedCapability = loadPublishedDomainAuthority(REPO_ROOT);
  return cachedCapability;
}
function getSharedExecutor() {
  if (!cachedExecutor) cachedExecutor = createPublishedP2Executor(REPO_ROOT, { capability: getSharedCapability() });
  return cachedExecutor;
}
function getDerivedExp23() {
  if (!cachedDerivedExp23) cachedDerivedExp23 = deriveSupportingToanThuExplicitExp23Records(readRepo);
  return cachedDerivedExp23;
}

test('EXP-2/3 real ENGINE_CAST positive witnesses: all 52 units lift under live Scope-005 authority', () => {
  const capability = getSharedCapability();
  assert.ok(capability, 'Live published domain authority (Scope-005) must load');
  const exec = getSharedExecutor();

  const castCache = new Map();
  const getCast = (birth) => {
    const key = `${birth.year}-${birth.month}-${birth.day}-${birth.hour}-${birth.gender}`;
    if (!castCache.has(key)) castCache.set(key, castBirth(birth));
    return castCache.get(key);
  };

  for (const unitId of SUPPORTING_TOAN_THU_EXPLICIT_EXP23_UNIT_IDS) {
    const birth = POSITIVE_WITNESSES[unitId];
    assert.ok(birth, `Missing witness for ${unitId}`);
    const { chart, certainty, calculationIdentity } = getCast(birth);
    const cell = V3_TOAN_THU_EXPLICIT_EXP23_CELLS[unitId];
    const palace = chart.palaces.find((p) => p.functionId === cell.palace);
    assert.ok(palace?.stars.some((s) => s.starId === cell.starId), `Host ${cell.starId} missing from ${cell.palace} on witness for ${unitId}`);

    const out = exec(chart, unitId, certainty, { underDecision: true, calculationIdentity });
    assert.equal(out?.unitId, unitId);
    assert.equal(out?.result, 'APPLIES_UNDER_CONVENTION', `Expected APPLIES_UNDER_CONVENTION for ${unitId}, got ${out?.result}`);
    assert.equal(out?.domainContracts?.lifted, true, `Expected lifted=true for ${unitId}`);
    assert.equal(out?.domainContracts?.adopted, true, `Expected adopted=true for ${unitId}`);
    assert.equal(out?.domainContracts?.simulated, false, `Expected simulated=false for ${unitId}`);
    assert.deepEqual(out?.conventions, [], `Expected zero remaining conventions for ${unitId}`);
  }
});

test('EXP-2/3 fail-closed without authority or underDecision=false across Batch A2 and Batch B2 (PRE553-MENH)', () => {
  const execNoAuth = createPublishedP2Executor(REPO_ROOT, { capability: null });
  const execWithAuth = getSharedExecutor();

  const samples = [
    'P2:hoa_tinh:no_boc:2',
    'P2:linh_tinh:dien_trach:2',
    'P2:ta_phu:quan_loc:3',
    'P2:van_xuong:phu_the:2',
    'P2:van_khuc:phu_the:2',
    'P2:kinh_duong:tu_tuc:4',
    'P2:van_khuc:menh:2',
    'P2:ta_phu:menh:4',
    'P2:kinh_duong:menh:2',
    'P2:dia_khong:menh:2'
  ];

  for (const unitId of samples) {
    const { chart, certainty, calculationIdentity } = castBirth(POSITIVE_WITNESSES[unitId]);
    const noAuth = execNoAuth(chart, unitId, certainty, { underDecision: true, calculationIdentity });
    assert.notEqual(noAuth?.result, 'APPLIES', `Must fail closed without capability: ${unitId}`);
    assert.notEqual(noAuth?.result, 'APPLIES_UNDER_CONVENTION', `Must fail closed without capability: ${unitId}`);

    const noFlag = execWithAuth(chart, unitId, certainty, { underDecision: false, calculationIdentity });
    assert.notEqual(noFlag?.result, 'APPLIES', `Must fail closed with underDecision=false: ${unitId}`);
    assert.notEqual(noFlag?.result, 'APPLIES_UNDER_CONVENTION', `Must fail closed with underDecision=false: ${unitId}`);
  }
});

test('EXP-2/3 Level-C canonical suppression on both positive AND host-present negative/unresolved charts', () => {
  assert.ok(LEVELC_SUPPRESSION_CASES.length >= 6, 'Expected at least 6 suppression test cases');
  const capability = getSharedCapability();
  const sharedExec = getSharedExecutor();
  const executorFactory = () => sharedExec;
  const derivedExp23 = getDerivedExp23();
  const exp23ByUnitId = new Map(derivedExp23.map((r) => [r.definition.unitId, r]));

  const release = JSON.parse(readRepo('backend/src/knowledge/v3Release/v3-release.v1.json'));
  const releaseByCandId = new Map(release.candidates.map((c) => [c.candidateId, c]));

  const toSyntheticAuthorized = (unitId) => {
    const exp = exp23ByUnitId.get(unitId);
    if (exp) {
      return {
        candidateId: exp.starId,
        publication: 'released',
        contentDigest: exp.contentDigest,
        publicContent: exp.publicContent,
        provenance: { sourceAuthentication: 'UNRESOLVED', noteVi: 'Synthetic test provenance' },
        servedUnder: exp.editorialDefinition.servedUnder
      };
    }
    const lc = releaseByCandId.get(tokenOf(unitId));
    assert.ok(lc && lc.publication === 'released', `Expected released Level-C record for ${unitId}`);
    return {
      ...lc,
      servedUnder: { decisions: ['MDC-LEVELC/1#OD-SUP-DERIVED-01'] }
    };
  };

  // One shared combined interpreter, a v1-only (MDC-LEVELC/1 no-fallback) control, and a Level-C-only control across all 9 cells.
  const allLcRecords = LEVELC_SUPPRESSION_CASES.map((sc) => toSyntheticAuthorized(sc.levelCUnitId));
  const allExpRecords = LEVELC_SUPPRESSION_CASES.flatMap((sc) => sc.explicitUnitIds.map(toSyntheticAuthorized));
  // Genuine pre-Scope-006 v2 base (fd6c5e1a) carries MDC-LEVELC/1#OD-SUP-DERIVED-01 without MDC-LEVELC/2#OD-SUP-FALLBACK-01.
  const v1OnlyCapability = loadPublishedDomainAuthority(REPO_ROOT, Date.now(), V3_DOMAIN_AUTHORITY_BASE, 'fd6c5e1ad851531c5b3273fdcfc70be535bb4759');
  assert.equal(activeDecisions(v1OnlyCapability).has('MDC-LEVELC/1#OD-SUP-DERIVED-01'), true);
  assert.equal(activeDecisions(v1OnlyCapability).has('MDC-LEVELC/2#OD-SUP-FALLBACK-01'), false);
  const combined = createV3Interpreter([...allLcRecords, ...allExpRecords], { root: REPO_ROOT, capability, executorFactory });
  const combinedV1Only = createV3Interpreter([...allLcRecords, ...allExpRecords], { root: REPO_ROOT, capability: v1OnlyCapability, executorFactory });
  const levelCOnly = createV3Interpreter(allLcRecords, { root: REPO_ROOT, capability, executorFactory });

  for (const sc of LEVELC_SUPPRESSION_CASES) {
    const selection = { starId: sc.starId, palaceId: sc.palaceId };

    // 1. Positive explicit chart -> explicit served, zero derived_rule and zero derived_fallback
    const posRes = combined.interpret(sc.positiveBirth, selection);
    assert.equal(posRes.availability, 'released', `Expected released on positive chart for ${sc.cell}`);
    assert.ok(posRes.interpretations.length >= 1);
    for (const item of posRes.interpretations) {
      assert.notEqual(item.regime, 'derived_rule', `Level-C leaked on positive chart for ${sc.cell}`);
      assert.notEqual(item.regime, 'derived_fallback', `Level-C fallback leaked on positive chart for ${sc.cell}`);
    }

    // 2a. Historical MDC-LEVELC/1 negative control: without MDC-LEVELC/2, Level-C stays suppressed (no fallback!).
    const negControl = levelCOnly.interpret(sc.hostPresentNonMatchBirth, selection);
    assert.equal(negControl.availability, 'released', `Control Level-C should apply on host-present negative chart for ${sc.cell}`);
    assert.equal(negControl.interpretations[0]?.regime, 'derived_rule');

    const negV1 = combinedV1Only.interpret(sc.hostPresentNonMatchBirth, selection);
    assert.ok(
      negV1.availability === 'no_applicable' || negV1.availability === 'not_evaluable',
      `MDC-LEVELC/1 control must stay suppressed on host-present negative chart for ${sc.cell}, got ${negV1.availability}`
    );
    assert.equal(negV1.interpretations.length, 0, `Level-C leaked under MDC-LEVELC/1 control for ${sc.cell}`);

    // 2b. Live MDC-LEVELC/2 behavior: fallback ONLY when every explicit sibling is conventionFree DOES_NOT_APPLY; otherwise not_evaluable.
    const negCombined = combined.interpret(sc.hostPresentNonMatchBirth, selection);
    if (negCombined.availability === 'released') {
      const expectedLc = releaseByCandId.get(tokenOf(sc.levelCUnitId));
      assert.equal(negCombined.interpretations.length, 1, `Expected single derived_fallback card for ${sc.cell}`);
      assert.equal(negCombined.interpretations[0].regime, 'derived_fallback', `Expected derived_fallback regime on negative chart for ${sc.cell}`);
      assert.equal(negCombined.interpretations[0].paragraphs[0], expectedLc.publicContent.paragraphs[0], `Fallback content must match ${sc.levelCUnitId}`);
    } else {
      assert.ok(
        negCombined.availability === 'no_applicable' || negCombined.availability === 'not_evaluable',
        `Expected no_applicable/not_evaluable/derived_fallback on host-present negative chart for ${sc.cell}, got ${negCombined.availability}`
      );
      assert.equal(negCombined.interpretations.length, 0, `Unexpected interpretations when held for ${sc.cell}`);
    }

    // 3. Host-present unresolved chart (when present) -> Level-C ONLY serves derived_rule, combined stays not_evaluable (no fallback!)
    if (sc.hostPresentUnresolvedBirth) {
      const unresControl = levelCOnly.interpret(sc.hostPresentUnresolvedBirth, selection);
      assert.equal(unresControl.availability, 'released', `Control Level-C should apply on host-present unresolved chart for ${sc.cell}`);
      const unresCombined = combined.interpret(sc.hostPresentUnresolvedBirth, selection);
      assert.equal(unresCombined.availability, 'not_evaluable', `Expected not_evaluable on host-present unresolved chart for ${sc.cell}, got ${unresCombined.availability}`);
      assert.equal(unresCombined.interpretations.length, 0, `Level-C leaked on host-present unresolved chart for ${sc.cell}`);
    }
  }
});

test('EXP-2/3 prose hygiene: 0 Han, 0 raw internal IDs, 0 prediction hits, mandatory OD-H5-SCOPE-01 & J2:604 notices', () => {
  const reg = V3_SUPPORTING_TOAN_THU_EXPLICIT_EXP23_REGISTRATIONS[0];
  const cohort = JSON.parse(readRepo(reg.cohort));
  assert.equal(cohort.candidates.length, 52);

  const records = getDerivedExp23();
  assert.equal(records.length, 52);

  let phuMauCount = 0;
  let tuTucCount = 0;

  for (const rec of records) {
    const pc = rec.publicContent;
    const uid = rec.definition.unitId;
    const ed = rec.editorialDefinition.editorial;

    assert.equal(validPublicEditorial(ed), true, `validPublicEditorial failed for ${uid}`);
    assert.equal(rightsWordingIn(pc), false, `Rights wording leaked in ${uid}`);

    const allStrings = [
      ...pc.paragraphs,
      pc.conditionVi,
      pc.exclusionVi,
      pc.cautionVi,
      pc.sourceExplanationVi,
      pc.relationNoticeVi,
      pc.attributionVi,
      pc.sourceDisclosureVi
    ];

    for (const text of allStrings) {
      assert.equal(HAN_RE.test(text), false, `Han character found in ${uid}: ${text}`);
      assert.equal(INTERNAL_ID_RE.test(text), false, `Internal ID leaked in ${uid}: ${text}`);
      assert.equal(PRIVATE_PUBLIC_TEXT.test(text), false, `PRIVATE_PUBLIC_TEXT matched in ${uid}: ${text}`);
      assert.equal(PUBLIC_MARKUP_CONTROL.test(text), false, `Markup control char in ${uid}: ${text}`);
      assert.deepEqual(personalPredictionHits(text), [], `Rule G prediction hit in ${uid}: ${text}`);
    }

    assert.equal(sectionNoticeProblem(pc), null, `OD-H5-SCOPE-01 notice check failed on ${uid}`);
    assert.equal(j2_604NoticeProblem(rec), null, `J2:604 notice check failed on ${uid}`);
    if (pc.palace === 'phu_mau') {
      phuMauCount++;
      assert.ok(pc.relationNoticeVi.includes('Lưu ý chung của cung Phụ Mẫu'), `Missing OD-H5-SCOPE-01 notice on ${uid}`);
    }
    if (pc.palace === 'tu_tuc') {
      tuTucCount++;
      assert.ok(pc.relationNoticeVi.includes('Lưu ý chung của cung Tử Tức'), `Missing OD-H5-SCOPE-01 notice on ${uid}`);
    }
  }

  assert.equal(phuMauCount, 2);
  assert.equal(tuTucCount, 13);
});

test('EXP-2/3 live HTTP POST /api/released-interpretations/v3 serves all 52 released units and suppresses Level-C on positive, negative & unresolved charts', async (t) => {
  assert.equal(defaultV3Release.warm(), true);
  const server = createApp({ v3Release: defaultV3Release, publicRateLimit: { maxRequests: 200 } }).listen(0, '127.0.0.1');
  await new Promise((resolve) => server.once('listening', resolve));
  t.after(() => new Promise((resolve) => server.close(resolve)));
  const endpoint = `http://127.0.0.1:${server.address().port}/api/released-interpretations/v3`;

  // 1. Live defaultV3Release + HTTP serving proof across ALL 52 released EXP-2/3 explicit units
  for (const unitId of SUPPORTING_TOAN_THU_EXPLICIT_EXP23_UNIT_IDS) {
    const birth = POSITIVE_WITNESSES[unitId];
    const cell = V3_TOAN_THU_EXPLICIT_EXP23_CELLS[unitId];
    const selection = { starId: cell.starId, palaceId: cell.palace };

    const trace = defaultV3Release.interpretIdentified(birth, selection);
    assert.equal(trace.response.availability, 'released', `Live defaultV3Release must serve ${unitId}`);
    assert.ok(trace.served.some((row) => row.unitId === unitId), `Expected live served unit ${unitId}`);
    assert.equal(
      trace.response.interpretations.some((item) => item.regime === 'derived_rule' || item.regime === 'derived_fallback'),
      false,
      `Live defaultV3Release must suppress Level-C derived_rule/derived_fallback for ${unitId}`
    );

    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ input: birth, selection })
    });
    assert.equal(res.status, 200, `HTTP 200 expected for ${unitId}`);
    const body = await res.json();
    assert.equal(body.availability, 'released', `HTTP availability released expected for ${unitId}`);
    assert.ok(body.interpretations.length >= 1, `Expected >= 1 HTTP interpretation for ${unitId}`);
    assert.equal(
      body.interpretations.some((item) => item.regime === 'derived_rule' || item.regime === 'derived_fallback'),
      false,
      `HTTP response must suppress Level-C derived_rule/derived_fallback for ${unitId}`
    );
  }

  // 2. Live HTTP MDC-LEVELC/2 fallback/suppression on host-present negative and unresolved charts across all 9 representative cells
  const releaseByCandId = new Map(
    JSON.parse(readRepo('backend/src/knowledge/v3Release/v3-release.v1.json')).candidates.map((c) => [c.candidateId, c])
  );
  for (const sc of LEVELC_SUPPRESSION_CASES) {
    const selection = { starId: sc.starId, palaceId: sc.palaceId };
    const negRes = await fetch(endpoint, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ input: sc.hostPresentNonMatchBirth, selection })
    });
    assert.equal(negRes.status, 200);
    const negBody = await negRes.json();
    if (negBody.availability === 'released') {
      const expectedLc = releaseByCandId.get(tokenOf(sc.levelCUnitId));
      assert.equal(negBody.interpretations.length, 1, `HTTP expected single derived_fallback card for ${sc.cell}`);
      assert.equal(negBody.interpretations[0].regime, 'derived_fallback', `HTTP expected derived_fallback on negative chart for ${sc.cell}`);
      assert.equal(negBody.interpretations[0].paragraphs[0], expectedLc.publicContent.paragraphs[0], `HTTP fallback content must match ${sc.levelCUnitId}`);
    } else {
      assert.ok(
        negBody.availability === 'no_applicable' || negBody.availability === 'not_evaluable',
        `HTTP negative chart must be no_applicable/not_evaluable or derived_fallback for ${sc.cell}, got ${negBody.availability}`
      );
      assert.deepEqual(negBody.interpretations, [], `HTTP negative chart must not leak when held for ${sc.cell}`);
    }

    if (sc.hostPresentUnresolvedBirth) {
      const unresRes = await fetch(endpoint, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ input: sc.hostPresentUnresolvedBirth, selection })
      });
      assert.equal(unresRes.status, 200);
      const unresBody = await unresRes.json();
      assert.equal(unresBody.availability, 'not_evaluable', `HTTP unresolved chart must stay not_evaluable for ${sc.cell}`);
      assert.deepEqual(unresBody.interpretations, [], `HTTP unresolved chart must not leak Level-C for ${sc.cell}`);
    }
  }
});
