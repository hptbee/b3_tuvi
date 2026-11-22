#!/usr/bin/env node
/**
 * Deterministic generator and verifier for the Wave 9 MDC-SUPCTX/1 (S1-S3)
 * supporting-star release-evidence and canonical witness handoff package.
 *
 * Strictly INERT: creates/verifies additive release-preparation evidence only;
 * never registers records, never triggers editorial review, never mutates
 * frozen Wave 3/5/6/7/8 manifests or Anti 1 release artifacts.
 */

import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { calculateTuVi } from '../../../../backend/src/engine/tuviRules.mjs';
import { validateChartInput } from '../../../../backend/src/engine/chartInput.js';
import { activeDecisions } from '../../../../backend/src/knowledge/semantics/domainContracts/authority.js';
import { evaluateSupportingPendingUnit } from '../../../../backend/src/knowledge/semantics/domainContracts/supportingPendingEval.js';
import { canonicalJson, sha256Hex } from '../../../../backend/src/knowledge/stars/starContent.js';
import { unitIdOf } from '../../../../backend/src/knowledge/v3Release/v3Content.js';
import {
  V3_DOMAIN_AUTHORITY_BASE,
  loadPublishedDomainAuthority,
} from '../../../../backend/src/knowledge/v3Release/v3Runtime.js';
import { normalizedChartCastOf } from '../../../../backend/src/routes/contextualRoutes.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const REPO_ROOT = path.resolve(__dirname, '../../../..');
export const OUT_PATH = path.join(__dirname, 'wave9-supctx-evidence.v1.json');
export const PRE_859_V2_AUTHORITY_BASE = 'd539bf6e1f1c0464b448273265ad5457e93b8864';
export const SUPCTX_ADOPTED_V2_COMMIT = '048371b397227c5c585fb26be3c106e1a71eddd7';
export const SUPCTX_ACTIVE_DECISION_KEYS = Object.freeze([
  'MDC-SUPCTX/1#SUP-EX1',
  'MDC-SUPCTX/1#SUP-SOLO',
  'MDC-SUPCTX/1#SUP-ZONE',
]);
export const SUPCTX_INACTIVE_DECISION_KEY = 'MDC-SUPCTX/1#SUP-XIANGSHENG';
export const EXPECTED_DERIVED_JUAN2_SHA256 = 'b824c61e1bdec55ecdc7123ff1e79bce9648f07d67d054c43a59ce731572d4a7';

const PATHS = Object.freeze({
  batchA: 'docs/engineering/release-preparation/supporting-wave5-batches/batch-a-supctx-ready-1/batch.v1.json',
  batchB: 'docs/engineering/release-preparation/supporting-wave5-batches/batch-b-supctx-ready-2/batch.v1.json',
  batchM: 'docs/engineering/release-preparation/supporting-wave5-batches/batch-m-v3-sibling-successors/batch.v1.json',
  batchO: 'docs/engineering/release-preparation/supporting-wave6-expansion/sa09-remaining-12-source-ready/batch-o-remaining-12-source-ready.v1.json',
  supctxPrepared: 'docs/engineering/release-preparation/supporting-toan-thu-wave3-supctx-prepared/supctx-prepared-cohorts.json',
  supctxNext6: 'docs/engineering/release-preparation/supporting-toan-thu-wave3-supctx-next-prepared/supctx-next-6-cohorts.json',
  wave13Prepared: 'docs/engineering/release-preparation/supporting-wave13-prepared-cohorts/wave13-prepared-cohorts.json',
  wave15Prepared: 'docs/engineering/release-preparation/supporting-wave15-prepared-cohorts/wave15-prepared-cohorts.json',
  derivedJuan2: 'docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt',
  v3Release: 'backend/src/knowledge/v3Release/v3-release.v1.json',
  supportingStarRelease: 'backend/src/knowledge/stars/supporting-star-release.v1.json',
  wave8Handoff: 'docs/engineering/release-preparation/supporting-wave8-handoff/anti1-wave8-supporting-handoff.v1.json',
});

export const CANONICAL_WITNESSES_BY_UNIT = {
  "P2:da_la:quan_loc:1": {
    "positive_MATCH": {"input":{"name":"W9","day":22,"month":1,"year":1985,"hour":8,"gender":-1},"hostBranch":3,"hostPresent":true,"expectedActiveStatus":"MATCH","expectedActiveReasons":[],"expectedLiveStatus":"UNRESOLVED","expectedLiveReasons":["P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-SOLO"]},
    "negative_HOST_ABSENT": {"input":{"name":"W9","day":2,"month":2,"year":1984,"hour":0,"gender":1},"hostBranch":7,"hostPresent":false,"expectedActiveStatus":"NO_MATCH","expectedActiveReasons":["HOST_ABSENT:da_la@quan_loc"],"expectedLiveStatus":"UNRESOLVED","expectedLiveReasons":["P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-SOLO"]},
    "live_fail_closed_UNRESOLVED": {"input":{"name":"W9","day":2,"month":2,"year":1984,"hour":10,"gender":1},"hostBranch":2,"hostPresent":true,"expectedActiveStatus":"UNRESOLVED","expectedActiveReasons":["OTHER_MINOR_PRESENT:thien_khoi"],"expectedLiveStatus":"UNRESOLVED","expectedLiveReasons":["P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-SOLO"]},
    "notSoloMajor_NO_MATCH": {"input":{"name":"W9","day":3,"month":2,"year":1984,"hour":10,"gender":1},"hostBranch":2,"hostPresent":true,"expectedActiveStatus":"NO_MATCH","expectedActiveReasons":["NOT_SOLO"],"expectedLiveStatus":"UNRESOLVED","expectedLiveReasons":["P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-SOLO"]},
    "minorCohostUnresolved_UNRESOLVED": {"input":{"name":"W9","day":2,"month":2,"year":1984,"hour":10,"gender":1},"hostBranch":2,"hostPresent":true,"expectedActiveStatus":"UNRESOLVED","expectedActiveReasons":["OTHER_MINOR_PRESENT:thien_khoi"],"expectedLiveStatus":"UNRESOLVED","expectedLiveReasons":["P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-SOLO"]},
  },
  "P2:huu_bat:huynh_de:1": {
    "positive_MATCH": {"input":{"name":"W9","day":2,"month":2,"year":1984,"hour":6,"gender":1},"hostBranch":11,"hostPresent":true,"expectedActiveStatus":"MATCH","expectedActiveReasons":[],"expectedLiveStatus":"UNRESOLVED","expectedLiveReasons":["P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-EX1","P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-ZONE"]},
    "negative_HOST_ABSENT": {"input":{"name":"W9","day":2,"month":2,"year":1984,"hour":0,"gender":1},"hostBranch":2,"hostPresent":false,"expectedActiveStatus":"NO_MATCH","expectedActiveReasons":["HOST_ABSENT:huu_bat@huynh_de"],"expectedLiveStatus":"UNRESOLVED","expectedLiveReasons":["P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-EX1","P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-ZONE"]},
    "live_fail_closed_UNRESOLVED": {"input":{"name":"W9","day":2,"month":2,"year":1984,"hour":6,"gender":1},"hostBranch":11,"hostPresent":true,"expectedActiveStatus":"MATCH","expectedActiveReasons":[],"expectedLiveStatus":"UNRESOLVED","expectedLiveReasons":["P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-EX1","P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-ZONE"]},
    "exclusion_EXCLUDED": {"input":{"name":"W9","day":3,"month":3,"year":1984,"hour":10,"gender":-1},"hostBranch":10,"hostPresent":true,"expectedActiveStatus":"EXCLUDED","expectedActiveReasons":["SUP_EX1_ADVERSE_TAIL_IN_HOST"],"expectedLiveStatus":"UNRESOLVED","expectedLiveReasons":["P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-EX1","P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-ZONE"]},
    "cleanHost_MATCH": {"input":{"name":"W9","day":2,"month":2,"year":1984,"hour":6,"gender":1},"hostBranch":11,"hostPresent":true,"expectedActiveStatus":"MATCH","expectedActiveReasons":[],"expectedLiveStatus":"UNRESOLVED","expectedLiveReasons":["P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-EX1","P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-ZONE"]},
    "oppositeOnly_UNRESOLVED": {"input":{"name":"W9","day":3,"month":3,"year":1984,"hour":10,"gender":1},"hostBranch":10,"hostPresent":true,"expectedActiveStatus":"UNRESOLVED","expectedActiveReasons":["OPPOSITE_ONLY"],"expectedLiveStatus":"UNRESOLVED","expectedLiveReasons":["P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-EX1","P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-ZONE"]},
    "sanFangDisclosed_MATCH": {"input":{"name":"W9","day":29,"month":6,"year":1984,"hour":2,"gender":1},"hostBranch":6,"hostPresent":true,"expectedActiveStatus":"MATCH","expectedActiveReasons":[],"expectedLiveStatus":"UNRESOLVED","expectedLiveReasons":["P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-EX1","P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-ZONE"]},
  },
  "P2:huu_bat:phu_mau:1": {
    "positive_MATCH": {"input":{"name":"W9","day":7,"month":2,"year":1984,"hour":10,"gender":1},"hostBranch":11,"hostPresent":true,"expectedActiveStatus":"MATCH","expectedActiveReasons":[],"expectedLiveStatus":"UNRESOLVED","expectedLiveReasons":["P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-EX1","P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-ZONE","P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-SOLO"]},
    "negative_HOST_ABSENT": {"input":{"name":"W9","day":2,"month":2,"year":1984,"hour":0,"gender":1},"hostBranch":4,"hostPresent":false,"expectedActiveStatus":"NO_MATCH","expectedActiveReasons":["HOST_ABSENT:huu_bat@phu_mau"],"expectedLiveStatus":"UNRESOLVED","expectedLiveReasons":["P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-EX1","P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-ZONE","P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-SOLO"]},
    "live_fail_closed_UNRESOLVED": {"input":{"name":"W9","day":2,"month":2,"year":1984,"hour":10,"gender":1},"hostBranch":11,"hostPresent":true,"expectedActiveStatus":"NO_MATCH","expectedActiveReasons":["NOT_SOLO"],"expectedLiveStatus":"UNRESOLVED","expectedLiveReasons":["P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-EX1","P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-ZONE","P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-SOLO"]},
    "exclusion_EXCLUDED": {"input":{"name":"W9","day":3,"month":3,"year":1984,"hour":14,"gender":1},"hostBranch":10,"hostPresent":true,"expectedActiveStatus":"EXCLUDED","expectedActiveReasons":["SUP_EX1_ADVERSE_TAIL_IN_HOST"],"expectedLiveStatus":"UNRESOLVED","expectedLiveReasons":["P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-EX1","P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-ZONE","P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-SOLO"]},
    "cleanHost_MATCH": {"input":{"name":"W9","day":7,"month":2,"year":1984,"hour":10,"gender":1},"hostBranch":11,"hostPresent":true,"expectedActiveStatus":"MATCH","expectedActiveReasons":[],"expectedLiveStatus":"UNRESOLVED","expectedLiveReasons":["P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-EX1","P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-ZONE","P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-SOLO"]},
    "oppositeOnly_UNRESOLVED": {"input":{"name":"W9","day":3,"month":3,"year":1984,"hour":14,"gender":-1},"hostBranch":10,"hostPresent":true,"expectedActiveStatus":"UNRESOLVED","expectedActiveReasons":["OPPOSITE_ONLY"],"expectedLiveStatus":"UNRESOLVED","expectedLiveReasons":["P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-EX1","P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-ZONE","P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-SOLO"]},
    "sanFangDisclosed_MATCH": {"input":{"name":"W9","day":13,"month":1,"year":1986,"hour":6,"gender":-1},"hostBranch":12,"hostPresent":true,"expectedActiveStatus":"MATCH","expectedActiveReasons":[],"expectedLiveStatus":"UNRESOLVED","expectedLiveReasons":["P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-EX1","P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-ZONE","P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-SOLO"]},
    "notSoloMajor_NO_MATCH": {"input":{"name":"W9","day":2,"month":2,"year":1984,"hour":10,"gender":1},"hostBranch":11,"hostPresent":true,"expectedActiveStatus":"NO_MATCH","expectedActiveReasons":["NOT_SOLO"],"expectedLiveStatus":"UNRESOLVED","expectedLiveReasons":["P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-EX1","P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-ZONE","P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-SOLO"]},
    "minorCohostUnresolved_UNRESOLVED": {"input":{"name":"W9","day":6,"month":4,"year":1984,"hour":18,"gender":1},"hostBranch":9,"hostPresent":true,"expectedActiveStatus":"UNRESOLVED","expectedActiveReasons":["OTHER_MINOR_PRESENT:dia_kiep"],"expectedLiveStatus":"UNRESOLVED","expectedLiveReasons":["P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-EX1","P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-ZONE","P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-SOLO"]},
  },
  "P2:huu_bat:phuc_duc:1": {
    "positive_MATCH": {"input":{"name":"W9","day":1,"month":4,"year":1984,"hour":20,"gender":1},"hostBranch":9,"hostPresent":true,"expectedActiveStatus":"MATCH","expectedActiveReasons":[],"expectedLiveStatus":"UNRESOLVED","expectedLiveReasons":["P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-EX1","P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-ZONE"]},
    "negative_HOST_ABSENT": {"input":{"name":"W9","day":2,"month":2,"year":1984,"hour":0,"gender":1},"hostBranch":5,"hostPresent":false,"expectedActiveStatus":"NO_MATCH","expectedActiveReasons":["HOST_ABSENT:huu_bat@phuc_duc"],"expectedLiveStatus":"UNRESOLVED","expectedLiveReasons":["P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-EX1","P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-ZONE"]},
    "live_fail_closed_UNRESOLVED": {"input":{"name":"W9","day":2,"month":2,"year":1984,"hour":12,"gender":1},"hostBranch":11,"hostPresent":true,"expectedActiveStatus":"UNRESOLVED","expectedActiveReasons":["OPPOSITE_ONLY"],"expectedLiveStatus":"UNRESOLVED","expectedLiveReasons":["P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-EX1","P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-ZONE"]},
    "exclusion_EXCLUDED": {"input":{"name":"W9","day":1,"month":4,"year":1984,"hour":20,"gender":-1},"hostBranch":9,"hostPresent":true,"expectedActiveStatus":"EXCLUDED","expectedActiveReasons":["SUP_EX1_ADVERSE_TAIL_IN_HOST"],"expectedLiveStatus":"UNRESOLVED","expectedLiveReasons":["P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-EX1","P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-ZONE"]},
    "cleanHost_MATCH": {"input":{"name":"W9","day":30,"month":5,"year":1984,"hour":4,"gender":1},"hostBranch":7,"hostPresent":true,"expectedActiveStatus":"MATCH","expectedActiveReasons":[],"expectedLiveStatus":"UNRESOLVED","expectedLiveReasons":["P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-EX1","P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-ZONE"]},
    "oppositeOnly_UNRESOLVED": {"input":{"name":"W9","day":2,"month":2,"year":1984,"hour":12,"gender":1},"hostBranch":11,"hostPresent":true,"expectedActiveStatus":"UNRESOLVED","expectedActiveReasons":["OPPOSITE_ONLY"],"expectedLiveStatus":"UNRESOLVED","expectedLiveReasons":["P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-EX1","P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-ZONE"]},
    "sanFangDisclosed_MATCH": {"input":{"name":"W9","day":1,"month":4,"year":1984,"hour":20,"gender":1},"hostBranch":9,"hostPresent":true,"expectedActiveStatus":"MATCH","expectedActiveReasons":[],"expectedLiveStatus":"UNRESOLVED","expectedLiveReasons":["P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-EX1","P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-ZONE"]},
  },
  "P2:huu_bat:tat_ach:1": {
    "positive_MATCH": {"input":{"name":"W9","day":26,"month":7,"year":1974,"hour":18,"gender":1},"hostBranch":6,"hostPresent":true,"expectedActiveStatus":"MATCH","expectedActiveReasons":[],"expectedLiveStatus":"UNRESOLVED","expectedLiveReasons":["P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-EX1","P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-SOLO","P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-ZONE"]},
    "negative_HOST_ABSENT": {"input":{"name":"W9","day":2,"month":2,"year":1984,"hour":0,"gender":1},"hostBranch":10,"hostPresent":false,"expectedActiveStatus":"NO_MATCH","expectedActiveReasons":["HOST_ABSENT:huu_bat@tat_ach"],"expectedLiveStatus":"UNRESOLVED","expectedLiveReasons":["P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-EX1","P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-SOLO","P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-ZONE"]},
    "live_fail_closed_UNRESOLVED": {"input":{"name":"W9","day":2,"month":2,"year":1984,"hour":22,"gender":1},"hostBranch":11,"hostPresent":true,"expectedActiveStatus":"EXCLUDED","expectedActiveReasons":["SUP_EX1_ADVERSE_TAIL_IN_HOST"],"expectedLiveStatus":"UNRESOLVED","expectedLiveReasons":["P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-EX1","P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-SOLO","P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-ZONE"]},
    "exclusion_EXCLUDED": {"input":{"name":"W9","day":2,"month":2,"year":1984,"hour":22,"gender":1},"hostBranch":11,"hostPresent":true,"expectedActiveStatus":"EXCLUDED","expectedActiveReasons":["SUP_EX1_ADVERSE_TAIL_IN_HOST"],"expectedLiveStatus":"UNRESOLVED","expectedLiveReasons":["P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-EX1","P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-SOLO","P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-ZONE"]},
    "cleanHost_MATCH": {"input":{"name":"W9","day":23,"month":7,"year":1985,"hour":18,"gender":1},"hostBranch":6,"hostPresent":true,"expectedActiveStatus":"MATCH","expectedActiveReasons":[],"expectedLiveStatus":"UNRESOLVED","expectedLiveReasons":["P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-EX1","P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-SOLO","P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-ZONE"]},
    "oppositeOnly_UNRESOLVED": {"input":{"name":"W9","day":3,"month":3,"year":1984,"hour":2,"gender":-1},"hostBranch":10,"hostPresent":true,"expectedActiveStatus":"UNRESOLVED","expectedActiveReasons":["OPPOSITE_ONLY"],"expectedLiveStatus":"UNRESOLVED","expectedLiveReasons":["P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-EX1","P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-SOLO","P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-ZONE"]},
    "sanFangDisclosed_MATCH": {"input":{"name":"W9","day":26,"month":7,"year":1974,"hour":18,"gender":1},"hostBranch":6,"hostPresent":true,"expectedActiveStatus":"MATCH","expectedActiveReasons":[],"expectedLiveStatus":"UNRESOLVED","expectedLiveReasons":["P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-EX1","P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-SOLO","P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-ZONE"]},
    "notSoloMajor_NO_MATCH": {"input":{"name":"W9","day":19,"month":7,"year":1974,"hour":18,"gender":1},"hostBranch":6,"hostPresent":true,"expectedActiveStatus":"NO_MATCH","expectedActiveReasons":["NOT_SOLO"],"expectedLiveStatus":"UNRESOLVED","expectedLiveReasons":["P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-EX1","P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-SOLO","P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-ZONE"]},
    "minorCohostUnresolved_UNRESOLVED": {"input":{"name":"W9","day":20,"month":2,"year":1985,"hour":2,"gender":1},"hostBranch":10,"hostPresent":true,"expectedActiveStatus":"UNRESOLVED","expectedActiveReasons":["OTHER_MINOR_PRESENT:van_xuong"],"expectedLiveStatus":"UNRESOLVED","expectedLiveReasons":["P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-EX1","P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-SOLO","P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-ZONE"]},
  },
  "P2:huu_bat:thien_di:1": {
    "positive_MATCH": {"input":{"name":"W9","day":2,"month":2,"year":1984,"hour":20,"gender":1},"hostBranch":11,"hostPresent":true,"expectedActiveStatus":"MATCH","expectedActiveReasons":[],"expectedLiveStatus":"UNRESOLVED","expectedLiveReasons":["P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-EX1","P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-ZONE"]},
    "negative_HOST_ABSENT": {"input":{"name":"W9","day":2,"month":2,"year":1984,"hour":0,"gender":1},"hostBranch":9,"hostPresent":false,"expectedActiveStatus":"NO_MATCH","expectedActiveReasons":["HOST_ABSENT:huu_bat@thien_di"],"expectedLiveStatus":"UNRESOLVED","expectedLiveReasons":["P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-EX1","P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-ZONE"]},
    "live_fail_closed_UNRESOLVED": {"input":{"name":"W9","day":2,"month":2,"year":1984,"hour":20,"gender":1},"hostBranch":11,"hostPresent":true,"expectedActiveStatus":"MATCH","expectedActiveReasons":[],"expectedLiveStatus":"UNRESOLVED","expectedLiveReasons":["P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-EX1","P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-ZONE"]},
    "exclusion_EXCLUDED": {"input":{"name":"W9","day":1,"month":4,"year":1984,"hour":4,"gender":1},"hostBranch":9,"hostPresent":true,"expectedActiveStatus":"EXCLUDED","expectedActiveReasons":["SUP_EX1_ADVERSE_TAIL_IN_HOST"],"expectedLiveStatus":"UNRESOLVED","expectedLiveReasons":["P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-EX1","P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-ZONE"]},
    "cleanHost_MATCH": {"input":{"name":"W9","day":2,"month":2,"year":1984,"hour":20,"gender":1},"hostBranch":11,"hostPresent":true,"expectedActiveStatus":"MATCH","expectedActiveReasons":[],"expectedLiveStatus":"UNRESOLVED","expectedLiveReasons":["P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-EX1","P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-ZONE"]},
    "oppositeOnly_UNRESOLVED": {"input":{"name":"W9","day":2,"month":2,"year":1984,"hour":20,"gender":-1},"hostBranch":11,"hostPresent":true,"expectedActiveStatus":"UNRESOLVED","expectedActiveReasons":["OPPOSITE_ONLY"],"expectedLiveStatus":"UNRESOLVED","expectedLiveReasons":["P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-EX1","P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-ZONE"]},
    "sanFangDisclosed_MATCH": {"input":{"name":"W9","day":1,"month":4,"year":1984,"hour":4,"gender":-1},"hostBranch":9,"hostPresent":true,"expectedActiveStatus":"MATCH","expectedActiveReasons":[],"expectedLiveStatus":"UNRESOLVED","expectedLiveReasons":["P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-EX1","P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-ZONE"]},
  },
  "P2:huu_bat:tu_tuc:1": {
    "positive_MATCH": {"input":{"name":"W9","day":1,"month":4,"year":1984,"hour":10,"gender":1},"hostBranch":9,"hostPresent":true,"expectedActiveStatus":"MATCH","expectedActiveReasons":[],"expectedLiveStatus":"UNRESOLVED","expectedLiveReasons":["P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-EX1","P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-ZONE"]},
    "negative_HOST_ABSENT": {"input":{"name":"W9","day":2,"month":2,"year":1984,"hour":0,"gender":1},"hostBranch":12,"hostPresent":false,"expectedActiveStatus":"NO_MATCH","expectedActiveReasons":["HOST_ABSENT:huu_bat@tu_tuc"],"expectedLiveStatus":"UNRESOLVED","expectedLiveReasons":["P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-EX1","P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-ZONE"]},
    "live_fail_closed_UNRESOLVED": {"input":{"name":"W9","day":2,"month":2,"year":1984,"hour":2,"gender":1},"hostBranch":11,"hostPresent":true,"expectedActiveStatus":"EXCLUDED","expectedActiveReasons":["SUP_EX1_ADVERSE_TAIL_IN_HOST"],"expectedLiveStatus":"UNRESOLVED","expectedLiveReasons":["P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-EX1","P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-ZONE"]},
    "exclusion_EXCLUDED": {"input":{"name":"W9","day":2,"month":2,"year":1984,"hour":2,"gender":1},"hostBranch":11,"hostPresent":true,"expectedActiveStatus":"EXCLUDED","expectedActiveReasons":["SUP_EX1_ADVERSE_TAIL_IN_HOST"],"expectedLiveStatus":"UNRESOLVED","expectedLiveReasons":["P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-EX1","P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-ZONE"]},
    "cleanHost_MATCH": {"input":{"name":"W9","day":20,"month":2,"year":1985,"hour":6,"gender":-1},"hostBranch":10,"hostPresent":true,"expectedActiveStatus":"MATCH","expectedActiveReasons":[],"expectedLiveStatus":"UNRESOLVED","expectedLiveReasons":["P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-EX1","P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-ZONE"]},
    "oppositeOnly_UNRESOLVED": {"input":{"name":"W9","day":3,"month":3,"year":1984,"hour":6,"gender":1},"hostBranch":10,"hostPresent":true,"expectedActiveStatus":"UNRESOLVED","expectedActiveReasons":["OPPOSITE_ONLY"],"expectedLiveStatus":"UNRESOLVED","expectedLiveReasons":["P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-EX1","P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-ZONE"]},
    "sanFangDisclosed_MATCH": {"input":{"name":"W9","day":1,"month":4,"year":1984,"hour":10,"gender":1},"hostBranch":9,"hostPresent":true,"expectedActiveStatus":"MATCH","expectedActiveReasons":[],"expectedLiveStatus":"UNRESOLVED","expectedLiveReasons":["P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-EX1","P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-ZONE"]},
  },
  "P2:loc_ton:phu_mau:1": {
    "positive_MATCH": {"input":{"name":"W9","day":2,"month":2,"year":1984,"hour":2,"gender":1},"hostBranch":3,"hostPresent":true,"expectedActiveStatus":"MATCH","expectedActiveReasons":[],"expectedLiveStatus":"UNRESOLVED","expectedLiveReasons":["P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-EX1","P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-ZONE"]},
    "negative_HOST_ABSENT": {"input":{"name":"W9","day":2,"month":2,"year":1984,"hour":0,"gender":1},"hostBranch":4,"hostPresent":false,"expectedActiveStatus":"NO_MATCH","expectedActiveReasons":["HOST_ABSENT:loc_ton@phu_mau"],"expectedLiveStatus":"UNRESOLVED","expectedLiveReasons":["P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-EX1","P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-ZONE"]},
    "live_fail_closed_UNRESOLVED": {"input":{"name":"W9","day":2,"month":2,"year":1984,"hour":2,"gender":1},"hostBranch":3,"hostPresent":true,"expectedActiveStatus":"MATCH","expectedActiveReasons":[],"expectedLiveStatus":"UNRESOLVED","expectedLiveReasons":["P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-EX1","P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-ZONE"]},
    "exclusion_EXCLUDED": {"input":{"name":"W9","day":1,"month":4,"year":1984,"hour":6,"gender":1},"hostBranch":3,"hostPresent":true,"expectedActiveStatus":"EXCLUDED","expectedActiveReasons":["SUP_EX1_ADVERSE_TAIL_IN_HOST"],"expectedLiveStatus":"UNRESOLVED","expectedLiveReasons":["P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-EX1","P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-ZONE"]},
    "cleanHost_MATCH": {"input":{"name":"W9","day":3,"month":3,"year":1984,"hour":4,"gender":-1},"hostBranch":3,"hostPresent":true,"expectedActiveStatus":"MATCH","expectedActiveReasons":[],"expectedLiveStatus":"UNRESOLVED","expectedLiveReasons":["P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-EX1","P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-ZONE"]},
    "oppositeOnly_UNRESOLVED": {"input":{"name":"W9","day":3,"month":3,"year":1984,"hour":4,"gender":1},"hostBranch":3,"hostPresent":true,"expectedActiveStatus":"UNRESOLVED","expectedActiveReasons":["OPPOSITE_ONLY"],"expectedLiveStatus":"UNRESOLVED","expectedLiveReasons":["P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-EX1","P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-ZONE"]},
    "sanFangDisclosed_MATCH": {"input":{"name":"W9","day":2,"month":2,"year":1984,"hour":2,"gender":1},"hostBranch":3,"hostPresent":true,"expectedActiveStatus":"MATCH","expectedActiveReasons":[],"expectedLiveStatus":"UNRESOLVED","expectedLiveReasons":["P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-EX1","P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-ZONE"]},
  },
  "P2:loc_ton:phuc_duc:1": {
    "positive_MATCH": {"input":{"name":"W9","day":2,"month":2,"year":1984,"hour":4,"gender":-1},"hostBranch":3,"hostPresent":true,"expectedActiveStatus":"MATCH","expectedActiveReasons":[],"expectedLiveStatus":"UNRESOLVED","expectedLiveReasons":["P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-EX1","P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-ZONE"]},
    "negative_HOST_ABSENT": {"input":{"name":"W9","day":2,"month":2,"year":1984,"hour":0,"gender":1},"hostBranch":5,"hostPresent":false,"expectedActiveStatus":"NO_MATCH","expectedActiveReasons":["HOST_ABSENT:loc_ton@phuc_duc"],"expectedLiveStatus":"UNRESOLVED","expectedLiveReasons":["P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-EX1","P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-ZONE"]},
    "live_fail_closed_UNRESOLVED": {"input":{"name":"W9","day":2,"month":2,"year":1984,"hour":4,"gender":1},"hostBranch":3,"hostPresent":true,"expectedActiveStatus":"UNRESOLVED","expectedActiveReasons":["OPPOSITE_ONLY"],"expectedLiveStatus":"UNRESOLVED","expectedLiveReasons":["P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-EX1","P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-ZONE"]},
    "exclusion_EXCLUDED": {"input":{"name":"W9","day":3,"month":3,"year":1984,"hour":6,"gender":1},"hostBranch":3,"hostPresent":true,"expectedActiveStatus":"EXCLUDED","expectedActiveReasons":["SUP_EX1_ADVERSE_TAIL_IN_HOST"],"expectedLiveStatus":"UNRESOLVED","expectedLiveReasons":["P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-EX1","P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-ZONE"]},
    "cleanHost_MATCH": {"input":{"name":"W9","day":2,"month":2,"year":1984,"hour":4,"gender":-1},"hostBranch":3,"hostPresent":true,"expectedActiveStatus":"MATCH","expectedActiveReasons":[],"expectedLiveStatus":"UNRESOLVED","expectedLiveReasons":["P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-EX1","P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-ZONE"]},
    "oppositeOnly_UNRESOLVED": {"input":{"name":"W9","day":2,"month":2,"year":1984,"hour":4,"gender":1},"hostBranch":3,"hostPresent":true,"expectedActiveStatus":"UNRESOLVED","expectedActiveReasons":["OPPOSITE_ONLY"],"expectedLiveStatus":"UNRESOLVED","expectedLiveReasons":["P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-EX1","P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-ZONE"]},
    "sanFangDisclosed_MATCH": {"input":{"name":"W9","day":1,"month":4,"year":1984,"hour":8,"gender":1},"hostBranch":3,"hostPresent":true,"expectedActiveStatus":"MATCH","expectedActiveReasons":[],"expectedLiveStatus":"UNRESOLVED","expectedLiveReasons":["P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-EX1","P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-ZONE"]},
  },
  "P2:loc_ton:thien_di:1": {
    "positive_MATCH": {"input":{"name":"W9","day":30,"month":5,"year":1984,"hour":20,"gender":1},"hostBranch":3,"hostPresent":true,"expectedActiveStatus":"MATCH","expectedActiveReasons":[],"expectedLiveStatus":"UNRESOLVED","expectedLiveReasons":["P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-EX1","P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-ZONE"]},
    "negative_HOST_ABSENT": {"input":{"name":"W9","day":2,"month":2,"year":1984,"hour":0,"gender":1},"hostBranch":9,"hostPresent":false,"expectedActiveStatus":"NO_MATCH","expectedActiveReasons":["HOST_ABSENT:loc_ton@thien_di"],"expectedLiveStatus":"UNRESOLVED","expectedLiveReasons":["P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-EX1","P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-ZONE"]},
    "live_fail_closed_UNRESOLVED": {"input":{"name":"W9","day":2,"month":2,"year":1984,"hour":12,"gender":1},"hostBranch":3,"hostPresent":true,"expectedActiveStatus":"UNRESOLVED","expectedActiveReasons":["HOI_OUTSIDE_HOST"],"expectedLiveStatus":"UNRESOLVED","expectedLiveReasons":["P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-EX1","P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-ZONE"]},
    "exclusion_EXCLUDED": {"input":{"name":"W9","day":1,"month":4,"year":1984,"hour":16,"gender":1},"hostBranch":3,"hostPresent":true,"expectedActiveStatus":"EXCLUDED","expectedActiveReasons":["SUP_EX1_ADVERSE_TAIL_IN_HOST"],"expectedLiveStatus":"UNRESOLVED","expectedLiveReasons":["P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-EX1","P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-ZONE"]},
    "cleanHost_MATCH": {"input":{"name":"W9","day":30,"month":5,"year":1984,"hour":20,"gender":1},"hostBranch":3,"hostPresent":true,"expectedActiveStatus":"MATCH","expectedActiveReasons":[],"expectedLiveStatus":"UNRESOLVED","expectedLiveReasons":["P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-EX1","P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-ZONE"]},
    "hoiOppositeOnly_UNRESOLVED": {"input":{"name":"W9","day":2,"month":2,"year":1984,"hour":12,"gender":1},"hostBranch":3,"hostPresent":true,"expectedActiveStatus":"UNRESOLVED","expectedActiveReasons":["HOI_OUTSIDE_HOST"],"expectedLiveStatus":"UNRESOLVED","expectedLiveReasons":["P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-EX1","P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-ZONE"]},
    "hoiTrineOnly_UNRESOLVED": {"input":{"name":"W9","day":3,"month":3,"year":1984,"hour":14,"gender":1},"hostBranch":3,"hostPresent":true,"expectedActiveStatus":"UNRESOLVED","expectedActiveReasons":["HOI_OUTSIDE_HOST"],"expectedLiveStatus":"UNRESOLVED","expectedLiveReasons":["P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-EX1","P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-ZONE"]},
  },
  "P2:ta_phu:dien_trach:1": {
    "positive_MATCH": {"input":{"name":"W9","day":3,"month":3,"year":1984,"hour":2,"gender":1},"hostBranch":6,"hostPresent":true,"expectedActiveStatus":"MATCH","expectedActiveReasons":[],"expectedLiveStatus":"UNRESOLVED","expectedLiveReasons":["P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-EX1","P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-ZONE"]},
    "negative_HOST_ABSENT": {"input":{"name":"W9","day":2,"month":2,"year":1984,"hour":0,"gender":1},"hostBranch":6,"hostPresent":false,"expectedActiveStatus":"NO_MATCH","expectedActiveReasons":["HOST_ABSENT:ta_phu@dien_trach"],"expectedLiveStatus":"UNRESOLVED","expectedLiveReasons":["P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-EX1","P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-ZONE"]},
    "live_fail_closed_UNRESOLVED": {"input":{"name":"W9","day":2,"month":2,"year":1984,"hour":2,"gender":1},"hostBranch":5,"hostPresent":true,"expectedActiveStatus":"UNRESOLVED","expectedActiveReasons":["OPPOSITE_ONLY"],"expectedLiveStatus":"UNRESOLVED","expectedLiveReasons":["P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-EX1","P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-ZONE"]},
    "exclusion_EXCLUDED": {"input":{"name":"W9","day":29,"month":6,"year":1984,"hour":2,"gender":1},"hostBranch":10,"hostPresent":true,"expectedActiveStatus":"EXCLUDED","expectedActiveReasons":["SUP_EX1_ADVERSE_TAIL_IN_HOST"],"expectedLiveStatus":"UNRESOLVED","expectedLiveReasons":["P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-EX1","P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-ZONE"]},
    "cleanHost_MATCH": {"input":{"name":"W9","day":20,"month":5,"year":1985,"hour":2,"gender":-1},"hostBranch":8,"hostPresent":true,"expectedActiveStatus":"MATCH","expectedActiveReasons":[],"expectedLiveStatus":"UNRESOLVED","expectedLiveReasons":["P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-EX1","P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-ZONE"]},
    "oppositeOnly_UNRESOLVED": {"input":{"name":"W9","day":2,"month":2,"year":1984,"hour":2,"gender":1},"hostBranch":5,"hostPresent":true,"expectedActiveStatus":"UNRESOLVED","expectedActiveReasons":["OPPOSITE_ONLY"],"expectedLiveStatus":"UNRESOLVED","expectedLiveReasons":["P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-EX1","P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-ZONE"]},
    "sanFangDisclosed_MATCH": {"input":{"name":"W9","day":3,"month":3,"year":1984,"hour":2,"gender":1},"hostBranch":6,"hostPresent":true,"expectedActiveStatus":"MATCH","expectedActiveReasons":[],"expectedLiveStatus":"UNRESOLVED","expectedLiveReasons":["P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-EX1","P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-ZONE"]},
  },
  "P2:ta_phu:huynh_de:1": {
    "positive_MATCH": {"input":{"name":"W9","day":2,"month":2,"year":1984,"hour":18,"gender":1},"hostBranch":5,"hostPresent":true,"expectedActiveStatus":"MATCH","expectedActiveReasons":[],"expectedLiveStatus":"UNRESOLVED","expectedLiveReasons":["P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-EX1","P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-ZONE"]},
    "negative_HOST_ABSENT": {"input":{"name":"W9","day":2,"month":2,"year":1984,"hour":0,"gender":1},"hostBranch":2,"hostPresent":false,"expectedActiveStatus":"NO_MATCH","expectedActiveReasons":["HOST_ABSENT:ta_phu@huynh_de"],"expectedLiveStatus":"UNRESOLVED","expectedLiveReasons":["P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-EX1","P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-ZONE"]},
    "live_fail_closed_UNRESOLVED": {"input":{"name":"W9","day":2,"month":2,"year":1984,"hour":18,"gender":1},"hostBranch":5,"hostPresent":true,"expectedActiveStatus":"MATCH","expectedActiveReasons":[],"expectedLiveStatus":"UNRESOLVED","expectedLiveReasons":["P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-EX1","P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-ZONE"]},
    "exclusion_EXCLUDED": {"input":{"name":"W9","day":3,"month":3,"year":1984,"hour":18,"gender":-1},"hostBranch":6,"hostPresent":true,"expectedActiveStatus":"EXCLUDED","expectedActiveReasons":["SUP_EX1_ADVERSE_TAIL_IN_HOST"],"expectedLiveStatus":"UNRESOLVED","expectedLiveReasons":["P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-EX1","P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-ZONE"]},
    "cleanHost_MATCH": {"input":{"name":"W9","day":2,"month":2,"year":1984,"hour":18,"gender":1},"hostBranch":5,"hostPresent":true,"expectedActiveStatus":"MATCH","expectedActiveReasons":[],"expectedLiveStatus":"UNRESOLVED","expectedLiveReasons":["P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-EX1","P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-ZONE"]},
    "oppositeOnly_UNRESOLVED": {"input":{"name":"W9","day":3,"month":3,"year":1984,"hour":18,"gender":1},"hostBranch":6,"hostPresent":true,"expectedActiveStatus":"UNRESOLVED","expectedActiveReasons":["OPPOSITE_ONLY"],"expectedLiveStatus":"UNRESOLVED","expectedLiveReasons":["P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-EX1","P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-ZONE"]},
    "sanFangDisclosed_MATCH": {"input":{"name":"W9","day":22,"month":2,"year":1974,"hour":18,"gender":1},"hostBranch":6,"hostPresent":true,"expectedActiveStatus":"MATCH","expectedActiveReasons":[],"expectedLiveStatus":"UNRESOLVED","expectedLiveReasons":["P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-EX1","P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-ZONE"]},
  },
  "P2:ta_phu:phu_mau:1": {
    "positive_MATCH": {"input":{"name":"W9","day":4,"month":2,"year":1984,"hour":22,"gender":1},"hostBranch":5,"hostPresent":true,"expectedActiveStatus":"MATCH","expectedActiveReasons":[],"expectedLiveStatus":"UNRESOLVED","expectedLiveReasons":["P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-EX1","P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-ZONE","P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-SOLO"]},
    "negative_HOST_ABSENT": {"input":{"name":"W9","day":2,"month":2,"year":1984,"hour":0,"gender":1},"hostBranch":4,"hostPresent":false,"expectedActiveStatus":"NO_MATCH","expectedActiveReasons":["HOST_ABSENT:ta_phu@phu_mau"],"expectedLiveStatus":"UNRESOLVED","expectedLiveReasons":["P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-EX1","P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-ZONE","P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-SOLO"]},
    "live_fail_closed_UNRESOLVED": {"input":{"name":"W9","day":2,"month":2,"year":1984,"hour":22,"gender":1},"hostBranch":5,"hostPresent":true,"expectedActiveStatus":"NO_MATCH","expectedActiveReasons":["NOT_SOLO"],"expectedLiveStatus":"UNRESOLVED","expectedLiveReasons":["P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-EX1","P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-ZONE","P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-SOLO"]},
    "exclusion_EXCLUDED": {"input":{"name":"W9","day":29,"month":6,"year":1984,"hour":22,"gender":-1},"hostBranch":10,"hostPresent":true,"expectedActiveStatus":"EXCLUDED","expectedActiveReasons":["SUP_EX1_ADVERSE_TAIL_IN_HOST"],"expectedLiveStatus":"UNRESOLVED","expectedLiveReasons":["P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-EX1","P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-ZONE","P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-SOLO"]},
    "cleanHost_MATCH": {"input":{"name":"W9","day":4,"month":2,"year":1984,"hour":22,"gender":1},"hostBranch":5,"hostPresent":true,"expectedActiveStatus":"MATCH","expectedActiveReasons":[],"expectedLiveStatus":"UNRESOLVED","expectedLiveReasons":["P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-EX1","P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-ZONE","P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-SOLO"]},
    "oppositeOnly_UNRESOLVED": {"input":{"name":"W9","day":3,"month":3,"year":1984,"hour":22,"gender":1},"hostBranch":6,"hostPresent":true,"expectedActiveStatus":"UNRESOLVED","expectedActiveReasons":["OPPOSITE_ONLY"],"expectedLiveStatus":"UNRESOLVED","expectedLiveReasons":["P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-EX1","P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-ZONE","P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-SOLO"]},
    "sanFangDisclosed_MATCH": {"input":{"name":"W9","day":12,"month":3,"year":1984,"hour":22,"gender":-1},"hostBranch":6,"hostPresent":true,"expectedActiveStatus":"MATCH","expectedActiveReasons":[],"expectedLiveStatus":"UNRESOLVED","expectedLiveReasons":["P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-EX1","P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-ZONE","P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-SOLO"]},
    "notSoloMajor_NO_MATCH": {"input":{"name":"W9","day":2,"month":2,"year":1984,"hour":22,"gender":1},"hostBranch":5,"hostPresent":true,"expectedActiveStatus":"NO_MATCH","expectedActiveReasons":["NOT_SOLO"],"expectedLiveStatus":"UNRESOLVED","expectedLiveReasons":["P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-EX1","P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-ZONE","P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-SOLO"]},
    "minorCohostUnresolved_UNRESOLVED": {"input":{"name":"W9","day":2,"month":8,"year":1984,"hour":22,"gender":1},"hostBranch":11,"hostPresent":true,"expectedActiveStatus":"UNRESOLVED","expectedActiveReasons":["OTHER_MINOR_PRESENT:dia_kiep"],"expectedLiveStatus":"UNRESOLVED","expectedLiveReasons":["P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-EX1","P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-ZONE","P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-SOLO"]},
  },
  "P2:ta_phu:tat_ach:1": {
    "positive_MATCH": {"input":{"name":"W9","day":2,"month":6,"year":1984,"hour":10,"gender":1},"hostBranch":9,"hostPresent":true,"expectedActiveStatus":"MATCH","expectedActiveReasons":[],"expectedLiveStatus":"UNRESOLVED","expectedLiveReasons":["P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-EX1","P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-SOLO","P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-ZONE"]},
    "negative_HOST_ABSENT": {"input":{"name":"W9","day":2,"month":2,"year":1984,"hour":0,"gender":1},"hostBranch":10,"hostPresent":false,"expectedActiveStatus":"NO_MATCH","expectedActiveReasons":["HOST_ABSENT:ta_phu@tat_ach"],"expectedLiveStatus":"UNRESOLVED","expectedLiveReasons":["P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-EX1","P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-SOLO","P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-ZONE"]},
    "live_fail_closed_UNRESOLVED": {"input":{"name":"W9","day":2,"month":2,"year":1984,"hour":10,"gender":1},"hostBranch":5,"hostPresent":true,"expectedActiveStatus":"EXCLUDED","expectedActiveReasons":["SUP_EX1_ADVERSE_TAIL_IN_HOST"],"expectedLiveStatus":"UNRESOLVED","expectedLiveReasons":["P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-EX1","P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-SOLO","P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-ZONE"]},
    "exclusion_EXCLUDED": {"input":{"name":"W9","day":2,"month":2,"year":1984,"hour":10,"gender":1},"hostBranch":5,"hostPresent":true,"expectedActiveStatus":"EXCLUDED","expectedActiveReasons":["SUP_EX1_ADVERSE_TAIL_IN_HOST"],"expectedLiveStatus":"UNRESOLVED","expectedLiveReasons":["P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-EX1","P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-SOLO","P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-ZONE"]},
    "cleanHost_MATCH": {"input":{"name":"W9","day":31,"month":12,"year":1986,"hour":10,"gender":1},"hostBranch":4,"hostPresent":true,"expectedActiveStatus":"MATCH","expectedActiveReasons":[],"expectedLiveStatus":"UNRESOLVED","expectedLiveReasons":["P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-EX1","P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-SOLO","P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-ZONE"]},
    "oppositeOnly_UNRESOLVED": {"input":{"name":"W9","day":1,"month":5,"year":1984,"hour":10,"gender":-1},"hostBranch":8,"hostPresent":true,"expectedActiveStatus":"UNRESOLVED","expectedActiveReasons":["OPPOSITE_ONLY"],"expectedLiveStatus":"UNRESOLVED","expectedLiveReasons":["P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-EX1","P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-SOLO","P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-ZONE"]},
    "sanFangDisclosed_MATCH": {"input":{"name":"W9","day":2,"month":6,"year":1984,"hour":10,"gender":1},"hostBranch":9,"hostPresent":true,"expectedActiveStatus":"MATCH","expectedActiveReasons":[],"expectedLiveStatus":"UNRESOLVED","expectedLiveReasons":["P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-EX1","P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-SOLO","P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-ZONE"]},
    "notSoloMajor_NO_MATCH": {"input":{"name":"W9","day":3,"month":3,"year":1984,"hour":10,"gender":-1},"hostBranch":6,"hostPresent":true,"expectedActiveStatus":"NO_MATCH","expectedActiveReasons":["NOT_SOLO"],"expectedLiveStatus":"UNRESOLVED","expectedLiveReasons":["P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-EX1","P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-SOLO","P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-ZONE"]},
    "minorCohostUnresolved_UNRESOLVED": {"input":{"name":"W9","day":10,"month":3,"year":1984,"hour":10,"gender":-1},"hostBranch":6,"hostPresent":true,"expectedActiveStatus":"UNRESOLVED","expectedActiveReasons":["OTHER_MINOR_PRESENT:van_xuong"],"expectedLiveStatus":"UNRESOLVED","expectedLiveReasons":["P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-EX1","P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-SOLO","P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-ZONE"]},
  },
  "P2:ta_phu:thien_di:1": {
    "positive_MATCH": {"input":{"name":"W9","day":2,"month":2,"year":1984,"hour":8,"gender":1},"hostBranch":5,"hostPresent":true,"expectedActiveStatus":"MATCH","expectedActiveReasons":[],"expectedLiveStatus":"UNRESOLVED","expectedLiveReasons":["P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-EX1","P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-ZONE"]},
    "negative_HOST_ABSENT": {"input":{"name":"W9","day":2,"month":2,"year":1984,"hour":0,"gender":1},"hostBranch":9,"hostPresent":false,"expectedActiveStatus":"NO_MATCH","expectedActiveReasons":["HOST_ABSENT:ta_phu@thien_di"],"expectedLiveStatus":"UNRESOLVED","expectedLiveReasons":["P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-EX1","P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-ZONE"]},
    "live_fail_closed_UNRESOLVED": {"input":{"name":"W9","day":2,"month":2,"year":1984,"hour":8,"gender":1},"hostBranch":5,"hostPresent":true,"expectedActiveStatus":"MATCH","expectedActiveReasons":[],"expectedLiveStatus":"UNRESOLVED","expectedLiveReasons":["P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-EX1","P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-ZONE"]},
    "exclusion_EXCLUDED": {"input":{"name":"W9","day":1,"month":4,"year":1984,"hour":8,"gender":1},"hostBranch":7,"hostPresent":true,"expectedActiveStatus":"EXCLUDED","expectedActiveReasons":["SUP_EX1_ADVERSE_TAIL_IN_HOST"],"expectedLiveStatus":"UNRESOLVED","expectedLiveReasons":["P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-EX1","P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-ZONE"]},
    "cleanHost_MATCH": {"input":{"name":"W9","day":2,"month":2,"year":1984,"hour":8,"gender":1},"hostBranch":5,"hostPresent":true,"expectedActiveStatus":"MATCH","expectedActiveReasons":[],"expectedLiveStatus":"UNRESOLVED","expectedLiveReasons":["P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-EX1","P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-ZONE"]},
    "oppositeOnly_UNRESOLVED": {"input":{"name":"W9","day":2,"month":2,"year":1984,"hour":8,"gender":-1},"hostBranch":5,"hostPresent":true,"expectedActiveStatus":"UNRESOLVED","expectedActiveReasons":["OPPOSITE_ONLY"],"expectedLiveStatus":"UNRESOLVED","expectedLiveReasons":["P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-EX1","P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-ZONE"]},
    "sanFangDisclosed_MATCH": {"input":{"name":"W9","day":3,"month":3,"year":1984,"hour":8,"gender":1},"hostBranch":6,"hostPresent":true,"expectedActiveStatus":"MATCH","expectedActiveReasons":[],"expectedLiveStatus":"UNRESOLVED","expectedLiveReasons":["P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-EX1","P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-ZONE"]},
  },
  "P2:van_khuc:thien_di:1": {
    "positive_MATCH": {"input":{"name":"W9","day":2,"month":2,"year":1984,"hour":4,"gender":1},"hostBranch":7,"hostPresent":true,"expectedActiveStatus":"MATCH","expectedActiveReasons":[],"expectedLiveStatus":"UNRESOLVED","expectedLiveReasons":["P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-EX1","P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-ZONE"]},
    "negative_HOST_ABSENT": {"input":{"name":"W9","day":2,"month":2,"year":1984,"hour":0,"gender":1},"hostBranch":9,"hostPresent":false,"expectedActiveStatus":"NO_MATCH","expectedActiveReasons":["HOST_ABSENT:van_khuc@thien_di"],"expectedLiveStatus":"UNRESOLVED","expectedLiveReasons":["P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-EX1","P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-ZONE"]},
    "live_fail_closed_UNRESOLVED": {"input":{"name":"W9","day":2,"month":2,"year":1984,"hour":4,"gender":1},"hostBranch":7,"hostPresent":true,"expectedActiveStatus":"MATCH","expectedActiveReasons":[],"expectedLiveStatus":"UNRESOLVED","expectedLiveReasons":["P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-EX1","P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-ZONE"]},
    "exclusion_EXCLUDED": {"input":{"name":"W9","day":1,"month":4,"year":1984,"hour":6,"gender":1},"hostBranch":8,"hostPresent":true,"expectedActiveStatus":"EXCLUDED","expectedActiveReasons":["SUP_EX1_ADVERSE_TAIL_IN_HOST"],"expectedLiveStatus":"UNRESOLVED","expectedLiveReasons":["P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-EX1","P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-ZONE"]},
    "cleanHost_MATCH": {"input":{"name":"W9","day":2,"month":2,"year":1984,"hour":4,"gender":1},"hostBranch":7,"hostPresent":true,"expectedActiveStatus":"MATCH","expectedActiveReasons":[],"expectedLiveStatus":"UNRESOLVED","expectedLiveReasons":["P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-EX1","P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-ZONE"]},
    "oppositeOnly_UNRESOLVED": {"input":{"name":"W9","day":2,"month":2,"year":1984,"hour":4,"gender":-1},"hostBranch":7,"hostPresent":true,"expectedActiveStatus":"UNRESOLVED","expectedActiveReasons":["OPPOSITE_ONLY"],"expectedLiveStatus":"UNRESOLVED","expectedLiveReasons":["P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-EX1","P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-ZONE"]},
    "sanFangDisclosed_MATCH": {"input":{"name":"W9","day":23,"month":11,"year":1984,"hour":2,"gender":1},"hostBranch":6,"hostPresent":true,"expectedActiveStatus":"MATCH","expectedActiveReasons":[],"expectedLiveStatus":"UNRESOLVED","expectedLiveReasons":["P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-EX1","P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-ZONE"]},
  },
  "P2:van_xuong:tat_ach:1": {
    "positive_MATCH": {"input":{"name":"W9","day":6,"month":3,"year":1984,"hour":4,"gender":-1},"hostBranch":9,"hostPresent":true,"expectedActiveStatus":"MATCH","expectedActiveReasons":[],"expectedLiveStatus":"UNRESOLVED","expectedLiveReasons":["P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-EX1","P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-ZONE","P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-SOLO"]},
    "negative_HOST_ABSENT": {"input":{"name":"W9","day":2,"month":2,"year":1984,"hour":0,"gender":1},"hostBranch":10,"hostPresent":false,"expectedActiveStatus":"NO_MATCH","expectedActiveReasons":["HOST_ABSENT:van_xuong@tat_ach"],"expectedLiveStatus":"UNRESOLVED","expectedLiveReasons":["P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-EX1","P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-ZONE","P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-SOLO"]},
    "live_fail_closed_UNRESOLVED": {"input":{"name":"W9","day":3,"month":3,"year":1984,"hour":0,"gender":1},"hostBranch":11,"hostPresent":true,"expectedActiveStatus":"EXCLUDED","expectedActiveReasons":["SUP_EX1_ADVERSE_TAIL_IN_HOST"],"expectedLiveStatus":"UNRESOLVED","expectedLiveReasons":["P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-EX1","P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-ZONE","P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-SOLO"]},
    "exclusion_EXCLUDED": {"input":{"name":"W9","day":3,"month":3,"year":1984,"hour":0,"gender":1},"hostBranch":11,"hostPresent":true,"expectedActiveStatus":"EXCLUDED","expectedActiveReasons":["SUP_EX1_ADVERSE_TAIL_IN_HOST"],"expectedLiveStatus":"UNRESOLVED","expectedLiveReasons":["P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-EX1","P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-ZONE","P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-SOLO"]},
    "cleanHost_MATCH": {"input":{"name":"W9","day":3,"month":3,"year":1974,"hour":0,"gender":1},"hostBranch":11,"hostPresent":true,"expectedActiveStatus":"MATCH","expectedActiveReasons":[],"expectedLiveStatus":"UNRESOLVED","expectedLiveReasons":["P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-EX1","P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-ZONE","P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-SOLO"]},
    "oppositeOnly_UNRESOLVED": {"input":{"name":"W9","day":3,"month":3,"year":1984,"hour":2,"gender":-1},"hostBranch":10,"hostPresent":true,"expectedActiveStatus":"UNRESOLVED","expectedActiveReasons":["OPPOSITE_ONLY"],"expectedLiveStatus":"UNRESOLVED","expectedLiveReasons":["P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-EX1","P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-ZONE","P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-SOLO"]},
    "sanFangDisclosed_MATCH": {"input":{"name":"W9","day":6,"month":3,"year":1984,"hour":4,"gender":-1},"hostBranch":9,"hostPresent":true,"expectedActiveStatus":"MATCH","expectedActiveReasons":[],"expectedLiveStatus":"UNRESOLVED","expectedLiveReasons":["P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-EX1","P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-ZONE","P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-SOLO"]},
    "notSoloMajor_NO_MATCH": {"input":{"name":"W9","day":3,"month":3,"year":1984,"hour":4,"gender":-1},"hostBranch":9,"hostPresent":true,"expectedActiveStatus":"NO_MATCH","expectedActiveReasons":["NOT_SOLO"],"expectedLiveStatus":"UNRESOLVED","expectedLiveReasons":["P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-EX1","P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-ZONE","P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-SOLO"]},
    "minorCohostUnresolved_UNRESOLVED": {"input":{"name":"W9","day":10,"month":3,"year":1984,"hour":10,"gender":-1},"hostBranch":6,"hostPresent":true,"expectedActiveStatus":"UNRESOLVED","expectedActiveReasons":["OTHER_MINOR_PRESENT:ta_phu"],"expectedLiveStatus":"UNRESOLVED","expectedLiveReasons":["P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-EX1","P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-ZONE","P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-SOLO"]},
  },
  "P2:van_xuong:thien_di:1": {
    "positive_MATCH": {"input":{"name":"W9","day":1,"month":4,"year":1984,"hour":4,"gender":-1},"hostBranch":9,"hostPresent":true,"expectedActiveStatus":"MATCH","expectedActiveReasons":[],"expectedLiveStatus":"UNRESOLVED","expectedLiveReasons":["P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-EX1","P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-ZONE"]},
    "negative_HOST_ABSENT": {"input":{"name":"W9","day":2,"month":2,"year":1984,"hour":0,"gender":1},"hostBranch":9,"hostPresent":false,"expectedActiveStatus":"NO_MATCH","expectedActiveReasons":["HOST_ABSENT:van_xuong@thien_di"],"expectedLiveStatus":"UNRESOLVED","expectedLiveReasons":["P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-EX1","P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-ZONE"]},
    "live_fail_closed_UNRESOLVED": {"input":{"name":"W9","day":1,"month":4,"year":1984,"hour":0,"gender":1},"hostBranch":11,"hostPresent":true,"expectedActiveStatus":"EXCLUDED","expectedActiveReasons":["SUP_EX1_ADVERSE_TAIL_IN_HOST"],"expectedLiveStatus":"UNRESOLVED","expectedLiveReasons":["P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-EX1","P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-ZONE"]},
    "exclusion_EXCLUDED": {"input":{"name":"W9","day":1,"month":4,"year":1984,"hour":0,"gender":1},"hostBranch":11,"hostPresent":true,"expectedActiveStatus":"EXCLUDED","expectedActiveReasons":["SUP_EX1_ADVERSE_TAIL_IN_HOST"],"expectedLiveStatus":"UNRESOLVED","expectedLiveReasons":["P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-EX1","P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-ZONE"]},
    "cleanHost_MATCH": {"input":{"name":"W9","day":24,"month":3,"year":1974,"hour":0,"gender":1},"hostBranch":11,"hostPresent":true,"expectedActiveStatus":"MATCH","expectedActiveReasons":[],"expectedLiveStatus":"UNRESOLVED","expectedLiveReasons":["P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-EX1","P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-ZONE"]},
    "oppositeOnly_UNRESOLVED": {"input":{"name":"W9","day":1,"month":4,"year":1984,"hour":2,"gender":-1},"hostBranch":10,"hostPresent":true,"expectedActiveStatus":"UNRESOLVED","expectedActiveReasons":["OPPOSITE_ONLY"],"expectedLiveStatus":"UNRESOLVED","expectedLiveReasons":["P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-EX1","P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-ZONE"]},
    "sanFangDisclosed_MATCH": {"input":{"name":"W9","day":1,"month":4,"year":1984,"hour":4,"gender":-1},"hostBranch":9,"hostPresent":true,"expectedActiveStatus":"MATCH","expectedActiveReasons":[],"expectedLiveStatus":"UNRESOLVED","expectedLiveReasons":["P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-EX1","P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-ZONE"]},
  },
  "P2:loc_ton:dien_trach:2": {
    "positive_MATCH": {"input":{"name":"W9","day":3,"month":3,"year":1984,"hour":8,"gender":1},"hostBranch":3,"hostPresent":true,"expectedActiveStatus":"MATCH","expectedActiveReasons":[],"expectedLiveStatus":"UNRESOLVED","expectedLiveReasons":["P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-EX1","P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-ZONE"]},
    "negative_HOST_ABSENT": {"input":{"name":"W9","day":2,"month":2,"year":1984,"hour":0,"gender":1},"hostBranch":6,"hostPresent":false,"expectedActiveStatus":"NO_MATCH","expectedActiveReasons":["HOST_ABSENT:loc_ton@dien_trach"],"expectedLiveStatus":"UNRESOLVED","expectedLiveReasons":["P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-EX1","P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-ZONE"]},
    "live_fail_closed_UNRESOLVED": {"input":{"name":"W9","day":2,"month":2,"year":1984,"hour":6,"gender":1},"hostBranch":3,"hostPresent":true,"expectedActiveStatus":"EXCLUDED","expectedActiveReasons":["SUP_EX1_ADVERSE_TAIL_IN_HOST"],"expectedLiveStatus":"UNRESOLVED","expectedLiveReasons":["P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-EX1","P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-ZONE"]},
    "exclusion_EXCLUDED": {"input":{"name":"W9","day":2,"month":2,"year":1984,"hour":6,"gender":1},"hostBranch":3,"hostPresent":true,"expectedActiveStatus":"EXCLUDED","expectedActiveReasons":["SUP_EX1_ADVERSE_TAIL_IN_HOST"],"expectedLiveStatus":"UNRESOLVED","expectedLiveReasons":["P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-EX1","P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-ZONE"]},
    "cleanHost_MATCH": {"input":{"name":"W9","day":27,"month":8,"year":1984,"hour":20,"gender":1},"hostBranch":3,"hostPresent":true,"expectedActiveStatus":"MATCH","expectedActiveReasons":[],"expectedLiveStatus":"UNRESOLVED","expectedLiveReasons":["P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-EX1","P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-ZONE"]},
    "oppositeOnly_UNRESOLVED": {"input":{"name":"W9","day":1,"month":5,"year":1984,"hour":12,"gender":1},"hostBranch":3,"hostPresent":true,"expectedActiveStatus":"UNRESOLVED","expectedActiveReasons":["OPPOSITE_ONLY"],"expectedLiveStatus":"UNRESOLVED","expectedLiveReasons":["P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-EX1","P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-ZONE"]},
    "sanFangDisclosed_MATCH": {"input":{"name":"W9","day":3,"month":3,"year":1984,"hour":8,"gender":1},"hostBranch":3,"hostPresent":true,"expectedActiveStatus":"MATCH","expectedActiveReasons":[],"expectedLiveStatus":"UNRESOLVED","expectedLiveReasons":["P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-EX1","P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-ZONE"]},
  },
  "P2:loc_ton:dien_trach:3": {
    "positive_MATCH": {"input":{"name":"W9","day":2,"month":2,"year":1984,"hour":6,"gender":1},"hostBranch":3,"hostPresent":true,"expectedActiveStatus":"MATCH","expectedActiveReasons":[],"expectedLiveStatus":"UNRESOLVED","expectedLiveReasons":["P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-EX1","P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-ZONE"]},
    "negative_HOST_ABSENT": {"input":{"name":"W9","day":2,"month":2,"year":1984,"hour":0,"gender":1},"hostBranch":6,"hostPresent":false,"expectedActiveStatus":"NO_MATCH","expectedActiveReasons":["HOST_ABSENT:loc_ton@dien_trach"],"expectedLiveStatus":"UNRESOLVED","expectedLiveReasons":["P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-EX1","P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-ZONE"]},
    "oppositeOnly_UNRESOLVED": {"input":{"name":"W9","day":1,"month":5,"year":1984,"hour":12,"gender":1},"hostBranch":3,"hostPresent":true,"expectedActiveStatus":"UNRESOLVED","expectedActiveReasons":["OPPOSITE_ONLY"],"expectedLiveStatus":"UNRESOLVED","expectedLiveReasons":["P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-EX1","P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-ZONE"]},
    "sanFangDisclosed_NO_MATCH": {"input":{"name":"W9","day":3,"month":3,"year":1984,"hour":8,"gender":1},"hostBranch":3,"hostPresent":true,"expectedActiveStatus":"NO_MATCH","expectedActiveReasons":["SAN_FANG_DISCLOSED"],"expectedLiveStatus":"UNRESOLVED","expectedLiveReasons":["P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-EX1","P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-ZONE"]},
    "cleanHost_NO_MATCH": {"input":{"name":"W9","day":27,"month":8,"year":1984,"hour":20,"gender":1},"hostBranch":3,"hostPresent":true,"expectedActiveStatus":"NO_MATCH","expectedActiveReasons":["ADVERSE_TAIL_ABSENT"],"expectedLiveStatus":"UNRESOLVED","expectedLiveReasons":["P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-EX1","P2_DECISION_NOT_ACTIVE:MDC-SUPCTX/1#SUP-ZONE"]},
  },
};

function readTextLf(relPath) {
  const abs = path.join(REPO_ROOT, relPath);
  const raw = fs.readFileSync(abs, 'utf8');
  return raw.replace(/\r\n/g, '\n');
}

function readJson(relPath) {
  return JSON.parse(readTextLf(relPath));
}

function sha256Lf(text) {
  return crypto.createHash('sha256').update(text.replace(/\r\n/g, '\n'), 'utf8').digest('hex');
}

function assertCondition(cond, message) {
  if (!cond) {
    throw new Error(message);
  }
}

function arraysEqual(a, b) {
  return Array.isArray(a) && Array.isArray(b) && a.length === b.length && a.every((v, i) => v === b[i]);
}

function candidateTokenOf(unitId) {
  return `v3u-${Buffer.from(unitId, 'utf8').toString('base64url')}`;
}

export function decodeV3RecordCell(rec) {
  const unitId = unitIdOf(rec.candidateId);
  if (rec.publicContent?.starId && rec.publicContent?.palace) {
    return {
      unitId,
      starId: rec.publicContent.starId,
      palace: rec.publicContent.palace,
      cell: `${rec.publicContent.starId}:${rec.publicContent.palace}`,
    };
  }
  const parts = unitId.split(':');
  if (parts[0] === 'P2' || parts[0] === 'P2M3') {
    return { unitId, starId: parts[1], palace: parts[2], cell: `${parts[1]}:${parts[2]}` };
  }
  if (parts[0] === 'M3') {
    return { unitId, starId: parts[2], palace: parts[1], cell: `${parts[2]}:${parts[1]}` };
  }
  throw new Error(`Unsupported V3 unitId format: ${unitId}`);
}

function indexDerivedJuan2(derivedText) {
  const lines = derivedText.split('\n');
  if (lines.at(-1) === '') lines.pop();
  const entries = [];
  let charCursor = 0;
  let byteCursor = 0;
  for (let i = 0; i < lines.length; i += 1) {
    const lineText = lines[i];
    const lineBytes = Buffer.byteLength(lineText, 'utf8');
    entries.push({
      lineNumber: i + 1,
      text: lineText,
      charStart: charCursor,
      charEnd: charCursor + lineText.length,
      utf8ByteOffset: byteCursor,
      utf8ByteLength: lineBytes,
      lfSha256: sha256Lf(lineText),
    });
    charCursor += lineText.length + 1;
    byteCursor += lineBytes + 1;
  }
  return { entries, lineCount: lines.length };
}

function resolveBatchMetadata(cand) {
  const sp = cand.sourceProvenance ?? {};
  const line = sp.line ?? sp.lineNumber;
  const endLine = sp.endLine ?? sp.lineNumber ?? line;
  const clause = sp.clause;
  const filePath = sp.path ?? sp.sourceFile;
  const lineSha = sp.lfSpanSha256 ?? sp.lineSha256 ?? sp.clauseSha256;
  const fileSha = sp.fileLfSha256 ?? sp.sourceFileSha256;
  return { line, endLine, clause, filePath, lineSha, fileSha };
}

function resolveOriginCohort(unitId, cand, supctxPrepared, supctxNext6, wave13Prepared) {
  const spMap = new Map((supctxPrepared.cohorts ?? []).map((c) => [c.unitId, c]));
  const s6Map = new Map((supctxNext6.cohorts ?? []).map((c) => [c.unitId, c]));
  const w13Map = new Map((wave13Prepared.cohorts ?? []).map((c) => [c.unitId, c]));

  let originCohort = null;
  if (cand.originCohortFile === PATHS.supctxPrepared) originCohort = spMap.get(unitId) ?? null;
  else if (cand.originCohortFile === PATHS.supctxNext6) originCohort = s6Map.get(unitId) ?? null;
  else if (spMap.has(unitId)) originCohort = spMap.get(unitId);
  else if (s6Map.has(unitId)) originCohort = s6Map.get(unitId);

  const w13 = w13Map.get(unitId) ?? null;
  return { originCohort, wave13Cohort: w13 };
}

function verifyEditorialHashes(cand) {
  const ed = cand.editorial ?? {};
  const fMap = cand.fieldSha256Map ?? {};
  const mismatches = [];
  let paragraphsHashEncoding = null;
  for (const [k, expected] of Object.entries(fMap)) {
    if (k === 'paragraphs' && Array.isArray(ed[k])) {
      if (sha256Hex(canonicalJson(ed[k])) === expected) {
        paragraphsHashEncoding = 'canonicalJson';
      } else if (sha256Hex(ed[k].join('\n')) === expected) {
        paragraphsHashEncoding = 'joinLf';
      } else {
        mismatches.push(k);
      }
    } else {
      const val = String(ed[k] ?? '');
      if (sha256Hex(val) !== expected) mismatches.push(k);
    }
  }
  return {
    checkedFieldCount: Object.keys(fMap).length,
    paragraphsHashEncoding,
    mismatches,
    allMatch: mismatches.length === 0,
  };
}

function collectEditorialNotes(unitId, cand) {
  const ed = cand.editorial ?? {};
  const relNotice = String(ed.relationNoticeVi ?? '');
  const caution = String(ed.cautionVi ?? '');
  const isPhuMau = cand.palace === 'phu_mau';
  const odH5PhuMauPresent = relNotice.includes('Lưu ý chung của cung Phụ Mẫu');
  if (isPhuMau) {
    assertCondition(odH5PhuMauPresent, `${unitId} is missing mandatory OD-H5 Phụ Mẫu opening notice`);
  }
  const flags = [];
  if (caution.includes('quy ước đề xuất')) {
    flags.push('LEGACY_PROPOSED_CONVENTION_PHRASING_QUY_UOC_DE_XUAT');
  }
  if (unitId === 'P2:ta_phu:thien_di:1') {
    flags.push('HAN_XIA_REN_RENDERED_AS_NGUOI_DUOI');
  }
  if (unitId === 'P2:huu_bat:huynh_de:1' || unitId === 'P2:ta_phu:huynh_de:1') {
    flags.push('SIBLING_COUNT_AND_ADDITIONAL_COHOST_BRANCHES_DISCLOSED_UNRESOLVED_IN_CAUTION');
  }
  if (unitId === 'P2:huu_bat:phu_mau:1') {
    flags.push('ZOU_LI_ZU_ER_XING_AND_OD_H5_NOTICE_VERIFIED');
  }
  if (unitId === 'P2:loc_ton:dien_trach:2' || unitId === 'P2:loc_ton:dien_trach:3') {
    flags.push('MUTUALLY_EXCLUSIVE_REGIME_FOR_SAME_CELL_LOC_TON_DIEN_TRACH');
  }
  return {
    odH5PhuMauPresent,
    hasSelfExclusionDisclosure: Boolean(cand.conditionsAndExceptions?.selfExclusionDisclosure?.disclosedVi)
      || cand.conditionsAndExceptions?.selfExclusionApplied === true,
    noteCodes: flags,
  };
}

function buildCanonicalBatchControls(unitId) {
  const entries = CANONICAL_WITNESSES_BY_UNIT[unitId];
  assertCondition(Boolean(entries), `Missing canonical witnesses for ${unitId}`);
  const engineCastControls = {};
  const expectedStatuses = {};
  for (const [branchKey, spec] of Object.entries(entries)) {
    engineCastControls[branchKey] = {
      ...spec.input,
      branchId: spec.hostBranch,
      hostPresent: spec.hostPresent,
      expectedStatus: spec.expectedActiveStatus,
      expectedReasons: [...spec.expectedActiveReasons],
    };
    expectedStatuses[branchKey] = spec.expectedActiveStatus;
  }
  return { engineCastControls, expectedStatuses };
}

function cloneWithCanonicalWitnesses(cand) {
  const clone = structuredClone(cand);
  const { engineCastControls, expectedStatuses } = buildCanonicalBatchControls(cand.unitId);
  clone.witnesses = {
    controlCount: Object.keys(engineCastControls).length,
    engineCastControls,
    expectedStatuses,
    liveAuthorityStatus: 'UNRESOLVED',
  };
  return clone;
}

/**
 * Exhaustively verifies geometric star-offset impossibilities directly from tuviRules.mjs
 * over all 10 year stems and all 144 (anSaoMonth, hour) pairs.
 */
function verifyGeometricImpossibilityInvariants() {
  const hasStar = (box, vnName) =>
    [...(box.goodStars ?? []), ...(box.badStars ?? [])].some((s) => s === vnName || s.startsWith(`${vnName} (`));
  const fix = (x) => ((x - 1) % 12 + 12) % 12 + 1;
  const relOffset = (a, b) => ((a - b) % 12 + 12) % 12;

  // 1) Lộc Tồn vs Kình Dương / Đà La over all 10 stems
  const locKinOffsets = new Set();
  const locDaOffsets = new Set();
  for (let can = 0; can < 10; can += 1) {
    const chi = (can % 2) + 1;
    const chart = calculateTuVi(can, chi, 1, 1, 1, 1, false);
    let loc = null; let kin = null; let da = null;
    for (let b = 1; b <= 12; b += 1) {
      if (hasStar(chart.boxes[b], 'Lộc Tồn')) loc = b;
      if (hasStar(chart.boxes[b], 'Kình Dương')) kin = b;
      if (hasStar(chart.boxes[b], 'Đà La')) da = b;
    }
    assertCondition(loc && kin && da, `Missing Loc Ton ring star on stem ${can}`);
    locKinOffsets.add(relOffset(kin, loc));
    locDaOffsets.add(relOffset(da, loc));
  }
  assertCondition(locKinOffsets.size === 1 && locKinOffsets.has(1), 'Kinh Duong is always +1 from Loc Ton');
  assertCondition(locDaOffsets.size === 1 && locDaOffsets.has(11), 'Da La is always -1 from Loc Ton');

  // 2) Văn Xương vs Địa Không / Địa Kiếp & Hữu Bật vs Địa Kiếp over all 12x12 (month, hour) pairs
  const xuongKhongOffsets = new Set();
  const xuongKiepOffsets = new Set();
  const huuKiepOffsetsByPalace = { 2: new Set(), 6: new Set(), 7: new Set(), 9: new Set() };
  for (let m = 1; m <= 12; m += 1) {
    for (let h = 1; h <= 12; h += 1) {
      const chart = calculateTuVi(0, 1, 1, m, h, 1, false);
      let xuong = null; let khong = null; let kiep = null; let huu = null;
      for (let b = 1; b <= 12; b += 1) {
        if (hasStar(chart.boxes[b], 'Văn Xương')) xuong = b;
        if (hasStar(chart.boxes[b], 'Địa Không')) khong = b;
        if (hasStar(chart.boxes[b], 'Địa Kiếp')) kiep = b;
        if (hasStar(chart.boxes[b], 'Hữu Bật')) huu = b;
      }
      assertCondition(xuong && khong && kiep && huu, `Missing hour/month minor star at m=${m},h=${h}`);
      xuongKhongOffsets.add(relOffset(khong, xuong));
      xuongKiepOffsets.add(relOffset(kiep, xuong));
      for (const k of [2, 6, 7, 9]) {
        if (fix(chart.menh + k) === huu) {
          huuKiepOffsetsByPalace[k].add(relOffset(kiep, huu));
        }
      }
    }
  }
  assertCondition(xuongKhongOffsets.size === 1 && xuongKhongOffsets.has(1), 'Dia Khong is always +1 from Van Xuong');
  assertCondition([...xuongKiepOffsets].every((d) => d % 2 === 1), 'Dia Kiep vs Van Xuong is always odd mod 12');
  for (const k of [2, 6, 9]) {
    assertCondition(
      ![0, 6].some((zone) => huuKiepOffsetsByPalace[k].has(zone)),
      `Huu Bat at offset ${k} never coincides with or opposes Dia Kiep`,
    );
  }
  assertCondition(
    ![4, 8].some((trine) => huuKiepOffsetsByPalace[7].has(trine)),
    'Huu Bat at tat_ach (offset 7) never trines Dia Kiep',
  );

  return [
    {
      ruleId: 'LOC_TON_ADJACENT_YANG_TUO_LOCK',
      appliesToUnitIds: [
        'P2:loc_ton:phu_mau:1',
        'P2:loc_ton:phuc_duc:1',
        'P2:loc_ton:thien_di:1',
        'P2:loc_ton:dien_trach:2',
        'P2:loc_ton:dien_trach:3',
      ],
      tailStars: ['kinh_duong', 'da_la'],
      zonesBlocked: ['HOST', 'OPPOSITE', 'TRINE'],
      proofSummary:
        'tuviRules.mjs places kinh_duong at fixChi(locPos + 1) and da_la at fixChi(locPos - 1); verified over all 10 stems (offsets strictly {1} and {11} mod 12, never 0, 4, 6, or 8).',
    },
    {
      ruleId: 'VAN_XUONG_HOUR_PARITY_AND_ADJACENCY_LOCK',
      appliesToUnitIds: ['P2:van_xuong:tat_ach:1', 'P2:van_xuong:thien_di:1'],
      tailStars: ['dia_khong', 'dia_kiep'],
      zonesBlocked: ['HOST', 'OPPOSITE', 'TRINE'],
      proofSummary:
        'tuviRules.mjs places van_xuong=fixChi(12-h), dia_khong=fixChi(13-h) (+1 mod 12 always), dia_kiep=fixChi(11+h) (offset 2h-1 mod 12 always odd); verified over all 144 (anSaoMonth, hour) pairs.',
    },
    {
      ruleId: 'HUU_BAT_MOD3_PALACE_LOCK_PHUC_THIEN_DI_TU_TUC',
      appliesToUnitIds: ['P2:huu_bat:phuc_duc:1', 'P2:huu_bat:thien_di:1', 'P2:huu_bat:tu_tuc:1'],
      tailStars: ['dia_kiep'],
      zonesBlocked: ['HOST', 'OPPOSITE'],
      proofSummary:
        'When huu_bat occupies palace offset k in {2 (phuc_duc), 6 (thien_di), 9 (tu_tuc)}, dia_kiep - huu_bat ≡ 3m + k + 2 ≡ {1, 2} (mod 3), never 0 mod 3 (host/opposite offsets 0, 6); verified over all 144 (m, h) pairs.',
    },
    {
      ruleId: 'HUU_BAT_MOD3_PALACE_LOCK_TAT_ACH_TRINE',
      appliesToUnitIds: ['P2:huu_bat:tat_ach:1'],
      tailStars: ['dia_kiep'],
      zonesBlocked: ['TRINE'],
      proofSummary:
        'When huu_bat occupies tat_ach (offset k=7), dia_kiep - huu_bat ≡ 3m + 9 ≡ 0 (mod 3), never {1, 2} mod 3 (trine offsets 4, 8); verified over all 144 (m, h) pairs.',
    },
  ];
}

function computeRemaining110Accounting(wave8Handoff, batchO) {
  const excluded20 = new Set();
  for (const manifest of wave8Handoff.inputs.batchManifests) {
    const data = readJson(manifest.path);
    const id = data.batchId;
    if (id === 'batch-a-supctx-ready-1' || id === 'batch-b-supctx-ready-2') {
      for (const c of data.candidates) excluded20.add(c.unitId);
    }
  }
  excluded20.add('P2:loc_ton:dien_trach:2');
  excluded20.add('P2:loc_ton:dien_trach:3');
  assertCondition(excluded20.size === 20, `Expected 20 excluded units, got ${excluded20.size}`);

  const s1s3ActiveSet = new Set(SUPCTX_ACTIVE_DECISION_KEYS);
  const batchesSummary = [];
  const remainingUnits = [];
  const blockerCounts = {};

  for (const manifest of wave8Handoff.inputs.batchManifests) {
    const data = readJson(manifest.path);
    const rem = (data.candidates ?? []).filter((c) => !excluded20.has(c.unitId));
    if (rem.length === 0) continue;
    for (const c of rem) {
      const p2Unit = c.conditionsAndExceptions?.p2Unit ?? c.p2Unit ?? null;
      const req = p2Unit?.requiredDecisions ?? c.requiredDecisionKeys ?? [];
      const extraBlockers = [...new Set([
        ...(c.extraBlockers ?? []),
        ...(c.conditionsAndExceptions?.extraBlockedOperands ?? []),
        ...(c.conditionsAndExceptions?.extraRegistrationBlockers ?? []),
        ...(c.releaseEligibility?.extraRegistrationBlockers ?? []),
      ])];
      const missingDecisions = req.filter((k) => !s1s3ActiveSet.has(k));
      const allBlockerTags = [...new Set([...missingDecisions, ...extraBlockers])];
      if (allBlockerTags.length === 0 && p2Unit) {
        // Double check runtime eval fails closed on all canonical keys active without external keys
        assertCondition(
          JSON.stringify(p2Unit.predicate).includes('"op":"unresolved"'),
          `Remaining unit ${c.unitId} has zero missing decisions and no unresolved leaf!`,
        );
        allBlockerTags.push('UNRESOLVED_LEAF_SCOPE_OR_V3_CONFLICT');
      }
      for (const b of allBlockerTags) {
        blockerCounts[b] = (blockerCounts[b] ?? 0) + 1;
      }
      remainingUnits.push({
        unitId: c.unitId,
        batchId: data.batchId,
        missingDecisionsUnderS1S3: missingDecisions,
        extraBlockers,
        unlockableUnderSupctxS1S3Alone: false,
      });
    }
    batchesSummary.push({
      batchId: data.batchId,
      remainingCount: rem.length,
    });
  }

  for (const c of batchO.group1AuthoredToanThuQaQ1bCandidates ?? []) {
    const req = c.requiredDecisions ?? [];
    const extraBlockers = c.extraBlockedOperands ?? [];
    const missingDecisions = req.filter((k) => !s1s3ActiveSet.has(k));
    const allTags = [...new Set([...missingDecisions, ...extraBlockers])];
    assertCondition(allTags.length > 0, `Batch-O Q1b unit ${c.unitId} unexpectedly unblocked`);
    for (const b of allTags) blockerCounts[b] = (blockerCounts[b] ?? 0) + 1;
    remainingUnits.push({
      unitId: c.unitId,
      batchId: 'batch-o-q1b',
      missingDecisionsUnderS1S3: missingDecisions,
      extraBlockers,
      unlockableUnderSupctxS1S3Alone: false,
    });
  }
  batchesSummary.push({ batchId: 'batch-o-q1b', remainingCount: 2 });

  const batchCtoNRemaining = remainingUnits.filter(
    (u) => !u.batchId.startsWith('batch-p') && u.batchId !== 'batch-o-q1b',
  ).length;
  const batchOQ1bAuthored = remainingUnits.filter((u) => u.batchId === 'batch-o-q1b').length;
  const batchP1ToP4 = remainingUnits.filter((u) => u.batchId.startsWith('batch-p')).length;
  assertCondition(batchCtoNRemaining === 85, `Expected 85 remaining in batch-c..n, got ${batchCtoNRemaining}`);
  assertCondition(batchOQ1bAuthored === 2, `Expected 2 in batch-o-q1b, got ${batchOQ1bAuthored}`);
  assertCondition(batchP1ToP4 === 23, `Expected 23 in batch-p1..p4, got ${batchP1ToP4}`);
  assertCondition(remainingUnits.length === 110, `Expected 110 total remaining units, got ${remainingUnits.length}`);

  return {
    totalPreparedAndAuthoredPool: 130,
    wave9TargetUnits: 20,
    totalRemainingUnits: remainingUnits.length,
    breakdownByPool: {
      batchCtoNRemaining,
      batchOQ1bAuthored,
      batchP1ToP4,
    },
    unlockableUnderSupctxS1S3Alone: 0,
    batchesSummary,
    blockerFrequency: Object.fromEntries(
      Object.entries(blockerCounts).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])),
    ),
    unauthoredMetadataAndTemporalCellsNote: {
      remainingSourceReady12InBatchO: batchO.sourceReadyAccounting.remainingSourceReadyCellsCount,
      group1AuthoredQ1bIn110Pool: 2,
      group2TemporalDauQuanQuanLocUnauthored: 1,
      group3TanBienMetadataOnlyUnauthored: 9,
      wave15PreparedCohortsCount: (readJson(PATHS.wave15Prepared).cohorts ?? []).length,
      wave15AlreadyAccountedInsideBatchCtoL: true,
    },
    units: remainingUnits,
  };
}

export function buildWave9Evidence({ now = Date.now(), cachedAuthorities = null } = {}) {
  const batchA = readJson(PATHS.batchA);
  const batchB = readJson(PATHS.batchB);
  const batchM = readJson(PATHS.batchM);
  const supctxPrepared = readJson(PATHS.supctxPrepared);
  const supctxNext6 = readJson(PATHS.supctxNext6);
  const wave13Prepared = readJson(PATHS.wave13Prepared);
  const v3Release = readJson(PATHS.v3Release);
  const supportingStars = readJson(PATHS.supportingStarRelease);
  const wave8Handoff = readJson(PATHS.wave8Handoff);
  const batchO = readJson(PATHS.batchO);

  const rawDerivedBytes = fs.readFileSync(path.join(REPO_ROOT, PATHS.derivedJuan2));
  const derivedText = rawDerivedBytes.toString('utf8');
  assertCondition(!derivedText.includes('\r'), 'derived-juan2.txt must be LF-only');
  const derivedFileSha256 = sha256Lf(derivedText);
  assertCondition(derivedFileSha256 === EXPECTED_DERIVED_JUAN2_SHA256, 'derived-juan2.txt LF SHA-256 mismatch');
  const j2Index = indexDerivedJuan2(derivedText);

  const liveCap = cachedAuthorities?.pre859Cap
    ?? cachedAuthorities?.liveCap
    ?? loadPublishedDomainAuthority(REPO_ROOT, now, V3_DOMAIN_AUTHORITY_BASE, PRE_859_V2_AUTHORITY_BASE);
  assertCondition(liveCap !== null, 'Pre-#859 domain authority must load cleanly in full git worktree');
  const liveActive = activeDecisions(liveCap);
  for (const key of SUPCTX_ACTIVE_DECISION_KEYS) {
    assertCondition(!liveActive.has(key), `Pre-#859 authority unexpectedly already activates ${key}`);
  }

  const supctxCap = cachedAuthorities?.supctxCap
    ?? loadPublishedDomainAuthority(REPO_ROOT, now, V3_DOMAIN_AUTHORITY_BASE, SUPCTX_ADOPTED_V2_COMMIT);
  assertCondition(supctxCap !== null, 'PR #854 MDC-SUPCTX/1 authority commit must load cleanly');
  const supctxActive = activeDecisions(supctxCap);
  for (const key of SUPCTX_ACTIVE_DECISION_KEYS) {
    assertCondition(supctxActive.has(key), `Active PR #854 authority missing ${key}`);
  }
  assertCondition(!supctxActive.has(SUPCTX_INACTIVE_DECISION_KEY), `Active PR #854 authority unexpectedly opened ${SUPCTX_INACTIVE_DECISION_KEY}`);

  // V3 release index by cell (withheld entries omit publicContent, so decode via unitIdOf(candidateId))
  const v3ByCell = new Map();
  let v3ReleasedCount = 0;
  let v3WithheldCount = 0;
  for (const rec of v3Release.candidates ?? []) {
    if (rec.publication === 'released') v3ReleasedCount += 1;
    else if (rec.publication === 'withheld') v3WithheldCount += 1;
    const decoded = decodeV3RecordCell(rec);
    if (!v3ByCell.has(decoded.cell)) v3ByCell.set(decoded.cell, []);
    v3ByCell.get(decoded.cell).push({
      candidateId: rec.candidateId,
      unitId: decoded.unitId,
      publication: rec.publication,
      palace: decoded.palace,
      starId: decoded.starId,
    });
  }

  // Supporting star general release status check
  const starPrereqs = {};
  for (const s of supportingStars.stars ?? []) {
    if (['da_la', 'huu_bat', 'loc_ton', 'ta_phu', 'van_khuc', 'van_xuong'].includes(s.starId)) {
      assertCondition(s.publication === 'released', `Supporting star ${s.starId} must be released`);
      starPrereqs[s.starId] = {
        publication: s.publication,
        contentDigest: s.contentDigest,
      };
    }
  }
  assertCondition(Object.keys(starPrereqs).length === 6, 'All 6 target supporting stars must have released general knowledge');

  const cohortCandidates = [
    ...batchA.candidates.map((c) => ({ batchId: batchA.batchId, candidate: c })),
    ...batchB.candidates.map((c) => ({ batchId: batchB.batchId, candidate: c })),
    ...batchM.candidates
      .filter((c) => c.unitId === 'P2:loc_ton:dien_trach:2' || c.unitId === 'P2:loc_ton:dien_trach:3')
      .map((c) => ({ batchId: batchM.batchId, candidate: c })),
  ];
  assertCondition(cohortCandidates.length === 20, `Expected 20 Wave 9 target cohorts, got ${cohortCandidates.length}`);

  const candidatesVerification = [];
  const legacyControlRecords = [];
  const shiftedPositiveWitnesses = [];
  let totalCanonicalWitnesses = 0;
  let validateValidCount = 0;
  let normalizedValidCount = 0;
  let liveUnresolvedCount = 0;
  let activeMatchedCount = 0;

  for (const { batchId, candidate: cand } of cohortCandidates) {
    const unitId = cand.unitId;
    const p2Unit = cand.conditionsAndExceptions?.p2Unit;
    assertCondition(Boolean(p2Unit), `Missing p2Unit on ${unitId}`);

    const srcMeta = resolveBatchMetadata(cand);
    const { originCohort, wave13Cohort } = resolveOriginCohort(unitId, cand, supctxPrepared, supctxNext6, wave13Prepared);
    assertCondition(srcMeta.filePath === PATHS.derivedJuan2, `Unexpected source file on ${unitId}: ${srcMeta.filePath}`);
    assertCondition(srcMeta.fileSha === EXPECTED_DERIVED_JUAN2_SHA256, `Batch file SHA mismatch on ${unitId}`);

    const lineEntry = j2Index.entries[srcMeta.line - 1];
    assertCondition(Boolean(lineEntry), `Invalid line ${srcMeta.line} on ${unitId}`);
    assertCondition(lineEntry.text === srcMeta.clause, `Han clause mismatch vs derived-juan2.txt:${srcMeta.line} on ${unitId}`);
    assertCondition(lineEntry.lfSha256 === srcMeta.lineSha, `Span SHA-256 mismatch on ${unitId}`);

    let originSourceShaMatches = true;
    if (originCohort) {
      const origLine = originCohort.j2Line ?? originCohort.sourceProvenance?.line;
      const origSha = originCohort.j2LineSha256 ?? originCohort.sourceProvenance?.lfSpanSha256;
      const origClause = originCohort.clause ?? originCohort.sourceProvenance?.clause;
      originSourceShaMatches = origLine === srcMeta.line && origSha === lineEntry.lfSha256 && origClause === lineEntry.text;
      assertCondition(originSourceShaMatches, `Origin cohort mismatch on ${unitId}`);
    }

    const occurrenceCountInJuan2 = j2Index.entries.filter((e) => e.text.includes(srcMeta.clause)).length;
    const editorialHashes = verifyEditorialHashes(cand);
    assertCondition(editorialHashes.allMatch, `Editorial fieldSha256Map mismatch on ${unitId}: ${editorialHashes.mismatches.join(',')}`);
    const editorialNotes = collectEditorialNotes(unitId, cand);

    const cell = cand.cell ?? `${cand.starId}:${cand.palace}`;
    const existingV3 = v3ByCell.get(cell) ?? [];
    if (cell === 'loc_ton:dien_trach') {
      const withheld1 = existingV3.find((r) => r.unitId === 'P2:loc_ton:dien_trach:1' && r.publication === 'withheld');
      const released2 = existingV3.find((r) => r.unitId === 'P2:loc_ton:dien_trach:2' && r.publication === 'released');
      assertCondition(
        existingV3.length === 2 && Boolean(withheld1) && Boolean(released2),
        `Expected withheld P2:loc_ton:dien_trach:1 and Wave 7.6 released P2:loc_ton:dien_trach:2 on ${unitId}`,
      );
    } else {
      assertCondition(
        existingV3.length === 1 && existingV3[0].unitId === unitId && existingV3[0].publication === 'released',
        `Expected Wave 7.6 released unit ${unitId} in v3-release.v1.json for cell ${cell}`,
      );
    }

    // Audit legacy controls
    const rawControls = cand.witnesses?.engineCastControls ?? cand.witnesses?.controls ?? {};
    const legacyControlAudit = {};
    for (const [ctrlKey, ctrl] of Object.entries(rawControls)) {
      const rawInput = ctrl.input ?? ctrl;
      const rawGender = rawInput.gender;
      const rawCheck = validateChartInput(rawInput);
      const numericInput = { ...rawInput, gender: 1 };
      const numericCheck = validateChartInput(numericInput);
      assertCondition(rawCheck.ok === false, `Legacy control ${unitId}.${ctrlKey} unexpectedly passed validateChartInput`);
      assertCondition(numericCheck.ok === true, `Numeric control ${unitId}.${ctrlKey} failed validateChartInput`);

      const castRaw = normalizedChartCastOf(rawInput);
      const castNum = normalizedChartCastOf(numericCheck.value);
      const evalRaw = evaluateSupportingPendingUnit({ p2Unit, chart: castRaw.chart, active: supctxActive });
      const evalNum = evaluateSupportingPendingUnit({ p2Unit, chart: castNum.chart, active: supctxActive });
      const shiftedUnderNumericGender =
        evalRaw.status !== evalNum.status || !arraysEqual(evalRaw.reasons, evalNum.reasons);

      const entry = {
        unitId,
        batchId,
        controlKey: ctrlKey,
        rawGender,
        rawInput,
        validateChartInputRaw: rawCheck.ok,
        validateChartInputNumeric: numericCheck.ok,
        activeStatusRaw: evalRaw.status,
        activeReasonsRaw: [...evalRaw.reasons],
        activeStatusNumericGender1: evalNum.status,
        activeReasonsNumericGender1: [...evalNum.reasons],
        shiftedUnderNumericGender,
      };
      legacyControlAudit[ctrlKey] = entry;
      legacyControlRecords.push(entry);
      if (shiftedUnderNumericGender) {
        shiftedPositiveWitnesses.push(entry);
      }
    }

    // Dynamically verify canonical gender: 1 / -1 witnesses
    const canonicalSpecs = CANONICAL_WITNESSES_BY_UNIT[unitId];
    assertCondition(Boolean(canonicalSpecs), `Missing canonicalSpecs for ${unitId}`);
    const canonicalWitnesses = {};
    for (const [branchKey, spec] of Object.entries(canonicalSpecs)) {
      totalCanonicalWitnesses += 1;
      const val = validateChartInput(spec.input);
      assertCondition(val.ok === true, `Canonical witness ${unitId}.${branchKey} failed validateChartInput`);
      validateValidCount += 1;

      const cast = normalizedChartCastOf(val.value);
      assertCondition(Boolean(cast?.chart?.ok), `Canonical witness ${unitId}.${branchKey} failed normalizedChartCastOf`);
      normalizedValidCount += 1;

      const pal = cast.chart.palaces.find((p) => p.functionId === cand.palace);
      assertCondition(Boolean(pal), `Palace ${cand.palace} missing on ${unitId}.${branchKey}`);
      assertCondition(pal.branchId === spec.hostBranch, `hostBranch mismatch on ${unitId}.${branchKey}`);
      const hostPresent = (pal.stars ?? []).some((s) => s.starId === cand.starId);
      assertCondition(hostPresent === spec.hostPresent, `hostPresent mismatch on ${unitId}.${branchKey}`);

      const liveRes = evaluateSupportingPendingUnit({ p2Unit, chart: cast.chart, active: liveActive });
      assertCondition(liveRes.status === spec.expectedLiveStatus, `Live status mismatch on ${unitId}.${branchKey}`);
      assertCondition(arraysEqual(liveRes.reasons, spec.expectedLiveReasons), `Live reasons mismatch on ${unitId}.${branchKey}`);
      if (liveRes.status === 'UNRESOLVED') liveUnresolvedCount += 1;

      const activeRes = evaluateSupportingPendingUnit({ p2Unit, chart: cast.chart, active: supctxActive });
      assertCondition(activeRes.status === spec.expectedActiveStatus, `Active status mismatch on ${unitId}.${branchKey}: got ${activeRes.status}`);
      assertCondition(arraysEqual(activeRes.reasons, spec.expectedActiveReasons), `Active reasons mismatch on ${unitId}.${branchKey}`);
      activeMatchedCount += 1;

      canonicalWitnesses[branchKey] = {
        input: spec.input,
        validateChartInputOk: true,
        calculationIdentity: cast.calculationIdentity,
        hostBranch: pal.branchId,
        hostBranchName: pal.branchName,
        hostPresent,
        livePre859Authority: {
          status: liveRes.status,
          reasons: [...liveRes.reasons],
        },
        activeSupctxAuthority: {
          status: activeRes.status,
          reasons: [...activeRes.reasons],
        },
      };
    }

    candidatesVerification.push({
      unitId,
      candidateToken: candidateTokenOf(unitId),
      starId: cand.starId,
      palace: cand.palace,
      cell,
      batchId,
      originCohortFile: cand.originCohortFile ?? null,
      wave13CohortMatch: Boolean(wave13Cohort),
      requiredDecisionKeys: [...(p2Unit.requiredDecisions ?? [])],
      mutualExclusionGroup: cand.mutualExclusionGroup ?? null,
      supersedes: cand.supersedes ?? null,
      sourceSpan: {
        path: PATHS.derivedJuan2,
        line: srcMeta.line,
        endLine: srcMeta.endLine,
        charStart: lineEntry.charStart,
        charEnd: lineEntry.charEnd,
        utf8ByteOffset: lineEntry.utf8ByteOffset,
        utf8ByteLength: lineEntry.utf8ByteLength,
        clause: lineEntry.text,
        clauseIsExactFullLine: true,
        lfSpanSha256: lineEntry.lfSha256,
        fileLfSha256: derivedFileSha256,
        occurrenceCountInJuan2,
        batchSourceShaMatches: true,
        originSourceShaMatches,
      },
      v3Overlap: {
        cellInV3: existingV3.length > 0,
        existingRecords: existingV3,
      },
      editorialAudit: {
        ...editorialHashes,
        ...editorialNotes,
      },
      legacyControlAudit,
      canonicalWitnesses,
    });
  }

  assertCondition(legacyControlRecords.length === 42, `Expected 42 legacy controls, got ${legacyControlRecords.length}`);
  assertCondition(shiftedPositiveWitnesses.length === 4, `Expected 4 shifted positive witnesses, got ${shiftedPositiveWitnesses.length}`);

  const mathematicalImpossibilityInvariants = verifyGeometricImpossibilityInvariants();
  const remaining110Accounting = computeRemaining110Accounting(wave8Handoff, batchO);

  // Build Anti 1 turnkey canonical patch handoff slices (18 net-new + Option A / Option B)
  const batchACanonical = {
    ...batchA,
    candidates: batchA.candidates.map(cloneWithCanonicalWitnesses),
  };
  const batchBCanonical = {
    ...batchB,
    candidates: batchB.candidates.map(cloneWithCanonicalWitnesses),
  };
  const m2 = batchM.candidates.find((c) => c.unitId === 'P2:loc_ton:dien_trach:2');
  const m3 = batchM.candidates.find((c) => c.unitId === 'P2:loc_ton:dien_trach:3');
  assertCondition(Boolean(m2) && Boolean(m3), 'Missing batch-m P2:loc_ton:dien_trach:2 or :3');

  const makeSingleMSelection = (cand) => ({
    ...batchM,
    candidateCount: 1,
    distinctCellCount: 1,
    distinctCells: ['loc_ton:dien_trach'],
    candidates: [cloneWithCanonicalWitnesses(cand)],
  });

  const basePayload = {
    schema: 'b3.anti2-wave9-supctx-release-evidence/1',
    status: 'INERT_EVIDENCE_HANDOFF_NO_REGISTRATION_NO_REVIEW_NO_RELEASE',
    publication: 'WITHHELD',
    registeredInV3Release: false,
    interpretationAllowed: false,
    sourceAuthentication: 'UNRESOLVED',
    rights: 'UNRESOLVED',
    authorityContext: {
      v1AuthorityBase: V3_DOMAIN_AUTHORITY_BASE,
      pre859V2AuthorityBase: PRE_859_V2_AUTHORITY_BASE,
      supctxAdoptedV2Commit: SUPCTX_ADOPTED_V2_COMMIT,
      activeSupctxDecisionKeys: [...SUPCTX_ACTIVE_DECISION_KEYS],
      inactiveSupctxDecisionKey: SUPCTX_INACTIVE_DECISION_KEY,
    },
    corpusVerification: {
      derivedJuan2: {
        path: PATHS.derivedJuan2,
        rawBytes: rawDerivedBytes.length,
        lfBytes: Buffer.byteLength(derivedText, 'utf8'),
        hasCRLF: rawDerivedBytes.includes(0x0d),
        lineCount: j2Index.lineCount,
        fileLfSha256: derivedFileSha256,
        authenticated: false,
        originalEditionAuthenticated: false,
        rights: 'UNRESOLVED',
        publicRelease: false,
      },
      generalSupportingStars: starPrereqs,
      v3ReleaseSummary: {
        path: PATHS.v3Release,
        totalCandidates: (v3Release.candidates ?? []).length,
        releasedCount: v3ReleasedCount,
        withheldCount: v3WithheldCount,
        wave76ReleasedCohortMatches: 19,
        excludedMutuallyExclusiveAlternativeCount: 1,
        excludedMutuallyExclusiveAlternativeUnitId: 'P2:loc_ton:dien_trach:3',
        withheldCellOverlaps: 1,
        withheldOverlapUnitId: 'P2:loc_ton:dien_trach:1',
        releasedCellsCovered: 19,
        totalVerifiedCohorts: 20,
      },
    },
    candidatesVerification,
    legacyGenderAuditSummary: {
      totalLegacyControlsAudited: legacyControlRecords.length,
      validateChartInputRawAccepted: 0,
      validateChartInputRawRejected: legacyControlRecords.length,
      shiftedPositiveWitnessesCount: shiftedPositiveWitnesses.length,
      rootCause:
        'Legacy Wave 3/5 witnesses encoded gender="nam". validateChartInput rejects string gender; bypassing validateChartInput feeds calculateTuVi where (gender===1) is false so "nam" runs female (gender=-1) Yin/Yang polarity, inverting Dai Han and Hoa/Linh placement.',
      shiftedPositiveWitnesses,
      allLegacyControls: legacyControlRecords,
    },
    canonicalWitnessCoverageSummary: {
      totalCanonicalWitnesses,
      validateChartInputValidCount: validateValidCount,
      normalizedChartCastValidCount: normalizedValidCount,
      livePre859AllUnresolvedCount: liveUnresolvedCount,
      activeSupctxAllMatchedExpectedCount: activeMatchedCount,
      reachableBranchesCoveragePercent: 100,
    },
    mathematicalImpossibilityInvariants,
    anti1PatchHandoff: {
      selectionGuidance:
        'Anti 1 may register the 18 brand-new cells plus AT MOST ONE of the two mutually exclusive LOC_TON_DIEN_TRACH_J2_783_ALTERNATIVES (:2 exclusion regime OR :3 adverse_only regime) while superseding/replacing withheld P2:loc_ton:dien_trach:1 in v3-release.v1.json. Variant :4 requires unadopted MDC-SUPSET/1#SUP-JI.',
      conflictFree18NewCells: {
        candidateCount: 18,
        distinctCellCount: 18,
        batchSlices: [batchACanonical, batchBCanonical],
      },
      variantA_exclusion19Cells: {
        candidateCount: 19,
        distinctCellCount: 19,
        selectedSuccessorUnitId: 'P2:loc_ton:dien_trach:2',
        supersedesWithheldUnitId: 'P2:loc_ton:dien_trach:1',
        excludedAlternativeUnitId: 'P2:loc_ton:dien_trach:3',
        batchSlices: [batchACanonical, batchBCanonical, makeSingleMSelection(m2)],
      },
      variantB_adverseOnly19Cells: {
        candidateCount: 19,
        distinctCellCount: 19,
        selectedSuccessorUnitId: 'P2:loc_ton:dien_trach:3',
        supersedesWithheldUnitId: 'P2:loc_ton:dien_trach:1',
        excludedAlternativeUnitId: 'P2:loc_ton:dien_trach:2',
        batchSlices: [batchACanonical, batchBCanonical, makeSingleMSelection(m3)],
      },
    },
    remaining110Accounting,
  };

  const packageSha256 = sha256Lf(canonicalJson(basePayload));
  return {
    ...basePayload,
    packageSha256,
  };
}

function serializePackage(pkg) {
  return `${JSON.stringify(pkg, null, 2)}\n`;
}

function main() {
  const args = new Set(process.argv.slice(2));
  const doWrite = args.has('--write');
  const doCheck = args.has('--check');
  if (!doWrite && !doCheck) {
    console.error('Usage: node build-wave9-supctx-evidence.mjs [--write | --check]');
    process.exit(2);
  }

  const pkg = buildWave9Evidence();
  const expectedText = serializePackage(pkg);
  assertCondition(!expectedText.includes('\r'), 'Generated output must be pure LF');
  assertCondition(expectedText.endsWith('\n') && !expectedText.endsWith('\n\n'), 'Generated output must end with a single LF');

  if (doWrite) {
    fs.writeFileSync(OUT_PATH, expectedText, 'utf8');
    console.log(`WROTE ${path.relative(REPO_ROOT, OUT_PATH)} (packageSha256=${pkg.packageSha256})`);
  }

  if (doCheck) {
    const rawOnDisk = fs.readFileSync(OUT_PATH);
    if (rawOnDisk.includes(0x0d)) {
      console.error(`CHECK FAILED: ${OUT_PATH} contains CRLF`);
      process.exit(1);
    }
    const textOnDisk = rawOnDisk.toString('utf8');
    if (textOnDisk !== expectedText) {
      console.error(`CHECK FAILED: ${path.relative(REPO_ROOT, OUT_PATH)} differs from deterministic build output`);
      process.exit(1);
    }
    console.log(
      `PASS wave9-supctx-evidence check: 20 cohorts / 19 cells, ${pkg.canonicalWitnessCoverageSummary.totalCanonicalWitnesses} canonical witnesses, 42 legacy controls (${pkg.legacyGenderAuditSummary.shiftedPositiveWitnessesCount} shifted), 110 remaining units (0 unlocked), packageSha256=${pkg.packageSha256}`,
    );
  }
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === path.resolve(__filename);
if (isMain) {
  main();
}
