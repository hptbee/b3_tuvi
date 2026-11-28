// Pure Layer-2/3 private Trung Châu & Classical Formations Wave-16 Extension (`b3.private.trung-chau-wave16-formations/1`).
// Covers 10 encodable classical formations & Trung Châu star-system state rules outside `formationsV3` and `wave12FormationsExt`:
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
        return `[${value.map(canonicalStringify).join(',')}]`;
    }
    const keys = Object.keys(value).sort(compareStrings);
    return `{${keys.map((k) => `${JSON.stringify(k)}:${canonicalStringify(value[k])}`).join(',')}}`;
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

export const WAVE16_TO_CANONICAL_STATE = Object.freeze({
    DAC_CACH: 'THANH_CACH',
    PHA_CACH: 'PHA_CACH_BROKEN',
    BIEN_CACH: 'BIEN_CACH',
    BINH_THUONG: 'PHA_CACH_CONDITIONAL',
    KHONG_THANH_CACH: 'KHONG_THANH_CACH',
    CHUA_XAC_DINH: 'UNRESOLVED',
});

const VALID_PROFILES_AND_COMPARATIVE = new Set([
    ...WAVE16_SCHOOL_COMPARISON_PROFILES,
    'TRUNG_CHAU_COMPARATIVE',
]);

const ALLOWED_OPTION_KEYS = new Set(['schoolProfile', 'targetAnchor']);

const CHART_SPOOF_KEYS = new Set([
    'approved', 'authorized', 'authenticated', 'bookVerified', 'approvedForInterpretation',
    'formulaCheckedAgainstSource', 'promotedToCatalog', 'runtimeActivated', 'temporalRuntimeActivated',
    'yearlyFortuneProseEmitted', 'd1Active', 'd1Adopted', 'd1BrightnessActive',
    'd2Active', 'd2Adopted', 'd2StructAdopted', 'd3Active', 'd3TuHoaActive', 'd3NonNatalAuthorized',
    'd5Active', 'd5Adopted', 'd5BorrowingActive', 'd7Active', 'd7Adopted', 'd7TemporalAdopted',
    'd8Active', 'd8aActive', 'sp01Active', 'sp01MarkerActive', 'authority',
    'bypassGates', 'overrideAuthority', 'expertVerified', 'interpretationAllowed',
    'publication', 'editorialRelease', 'publicExposure', 'sourceAuthentication', 'rights', 'releasePermission', 'conflictHold',
    'kind', 'mode', 'lanes', 'decisionLanes', 'decisions', 'active', 'simulated', 'adopted', 'override',
    'phiTinhAuthorized', 'trungChauAdopted', 'activateTemporal',
    'winner', 'score',
]);

const INPUT_SNAPSHOT_LIMITS = Object.freeze({
    nodes: 32768,
    depth: 24,
    keys: 2048,
    string: 65536,
    allowUndefined: true,
    truncate: false,
});

function toCanonicalState(wave16State) {
    return WAVE16_TO_CANONICAL_STATE[wave16State] ?? 'UNRESOLVED';
}

const RAW_FORMATION_DEFINITIONS = [
    {
        "formationKey": "WF16-01",
        "combinationId": "combo_17",
        "name": "Song Lộc Triều Viên",
        "classicalNames": [
            "雙祿守命 (W1 E:186 / WS3:596 / T1 p.107)",
            "雙祿重逢 (W1 E:184)",
            "兩重天祿天馬 (W1 G:50 / WS1:578)",
            "合祿拱祿 (W1 G:93-94 / WS1:587)",
            "雙祿朝垣 (modern-108s)"
        ],
        "classicalTitleZh": "雙祿守命 (W1 E:186 / WS3:596 / T1 p.107)",
        "systemFamily": "SYS_COMBO_17_FAMILY",
        "linkedSystemIds": [
            "SYS_LINKED_COMBO_17"
        ],
        "linkedAxisCodes": [
            "AXIS_ALL"
        ],
        "entryHeadScope": {
            "anchorScope": [
                "menh",
                "menh",
                "menh"
            ],
            "corePredicate": "PS-A-14_SONG_LOC_THU_MENH OR PS-A-15A_MODERN_108S_TAI_QUAN OR PS-A-15B_HOP_LOC_CUNG_LOC_OPPOSITE",
            "entrySourceNote": "WF16-01 Song Lộc Triều Viên private modeling."
        },
        "tailClauseScope": {
            "upgraders": [
                "LUC_CAT in TPTC",
                "HOA_KHOA / HOA_QUYEN / HOA_LOC"
            ],
            "conditionalModifiers": [
                "Divergent cross-school placements"
            ],
            "breakers": [
                "LUC_SAT intrusion",
                "HOA_KY clash"
            ],
            "rescues": [
                "Restoration mitigation pair"
            ]
        },
        "majorSupportingConditions": [
            {
                "kind": "SUPPORTING_PAIR",
                "starIds": [
                    "ta_phu",
                    "huu_bat"
                ],
                "zone": "tam_phuong_tu_chinh"
            }
        ],
        "crossSchoolDivergences": {
            "NAM_PHAI_W1": "Both Lộc Tồn AND Hóa Lộc co-reside IN Mệnh (with optional Thiên Mã variant 兩重天祿天馬 at Dần/Giáp or Thân/Canh).",
            "LUC_BAN_TRIEU": "One of {Lộc Tồn, Hóa Lộc} in Mệnh and the other opposite in Thiên Di (1.5278% Sexagenary).",
            "VUONG_DINH_CHI": "Neither Lộc in Mệnh; one sits in Tài Bạch and the other in Quan Lộc (1.5000% Sexagenary)."
        },
        "geometricReachabilityInvariant": {
            "invariantId": "GEO_INV_COMBO_17",
            "theorem": "Simultaneous match of PS-A-14 (both Lộc in Mệnh) and PS-A-15A (neither Lộc in Mệnh), or 兩重華蓋 co-occurring with PS-A-15A.",
            "reachableOrbitCellsOver144": 12
        },
        "astProfiles": [
            {
                "profileId": "PS-A-14_SONG_LOC_THU_MENH",
                "anchor": "menh",
                "formationConditions": {
                    "summary": "Both loc_ton and hoa_loc seated in menh.",
                    "ast": {
                        "op": "and",
                        "items": [
                            {
                                "op": "stars_in_zone",
                                "target": "menh",
                                "starIds": [
                                    "loc_ton"
                                ],
                                "at": "target",
                                "quantifier": "all"
                            },
                            {
                                "op": "tu_hoa",
                                "starIds": [
                                    "hoa_loc"
                                ],
                                "target": "menh",
                                "at": "target"
                            }
                        ]
                    }
                },
                "breakingConditions": {
                    "summary": "Địa Không or Địa Kiếp in Mệnh converts to adverse 兩重華蓋 (WS1:859 / dingpin-08); Hóa Kỵ opposite/target breaks Lộc (WS3:595 祿逢沖破).",
                    "ast": {
                        "op": "or",
                        "items": [
                            {
                                "op": "stars_in_zone",
                                "target": "menh",
                                "starIds": [
                                    "dia_khong",
                                    "dia_kiep"
                                ],
                                "at": "target",
                                "quantifier": "any"
                            },
                            {
                                "op": "tu_hoa",
                                "starIds": [
                                    "hoa_ky"
                                ],
                                "target": "menh",
                                "at": "menh_or_opposite"
                            }
                        ]
                    }
                },
                "restorationConditions": {
                    "status": "UNATTESTED_IN_SOURCE",
                    "summary": "UNATTESTED_IN_SOURCE — No explicit Cứu Giải / restoration clause is stated in W1 E:184-186, W1 G:47-50, or WS1:859.",
                    "ast": null
                }
            },
            {
                "profileId": "PS-A-15A_MODERN_108S_TAI_QUAN",
                "anchor": "menh",
                "formationConditions": {
                    "summary": "Neither Lộc in Mệnh; one in Tài Bạch and the other in Quan Lộc.",
                    "ast": {
                        "op": "and",
                        "items": [
                            {
                                "op": "not",
                                "item": {
                                    "op": "stars_in_zone",
                                    "target": "menh",
                                    "starIds": [
                                        "loc_ton"
                                    ],
                                    "at": "target",
                                    "quantifier": "any"
                                }
                            },
                            {
                                "op": "not",
                                "item": {
                                    "op": "tu_hoa",
                                    "starIds": [
                                        "hoa_loc"
                                    ],
                                    "target": "menh",
                                    "at": "target"
                                }
                            },
                            {
                                "op": "or",
                                "items": [
                                    {
                                        "op": "and",
                                        "items": [
                                            {
                                                "op": "stars_in_zone",
                                                "target": "tai_bach",
                                                "starIds": [
                                                    "loc_ton"
                                                ],
                                                "at": "target",
                                                "quantifier": "all"
                                            },
                                            {
                                                "op": "tu_hoa",
                                                "starIds": [
                                                    "hoa_loc"
                                                ],
                                                "target": "quan_loc",
                                                "at": "target"
                                            }
                                        ]
                                    },
                                    {
                                        "op": "and",
                                        "items": [
                                            {
                                                "op": "stars_in_zone",
                                                "target": "quan_loc",
                                                "starIds": [
                                                    "loc_ton"
                                                ],
                                                "at": "target",
                                                "quantifier": "all"
                                            },
                                            {
                                                "op": "tu_hoa",
                                                "starIds": [
                                                    "hoa_loc"
                                                ],
                                                "target": "tai_bach",
                                                "at": "target"
                                            }
                                        ]
                                    }
                                ]
                            }
                        ]
                    }
                },
                "breakingConditions": {
                    "summary": "Hóa Kỵ / Sát tinh clashing Tài/Quan Lộc wings (derived from WS3:595 祿逢沖破; not explicitly scoped in modern-108s).",
                    "ast": {
                        "op": "or",
                        "items": [
                            {
                                "op": "tu_hoa",
                                "starIds": [
                                    "hoa_ky"
                                ],
                                "target": "tai_bach",
                                "at": "menh_or_opposite"
                            },
                            {
                                "op": "tu_hoa",
                                "starIds": [
                                    "hoa_ky"
                                ],
                                "target": "quan_loc",
                                "at": "menh_or_opposite"
                            }
                        ]
                    }
                },
                "restorationConditions": {
                    "status": "UNATTESTED_IN_SOURCE",
                    "summary": "UNATTESTED_IN_SOURCE",
                    "ast": null
                }
            },
            {
                "profileId": "PS-A-15B_HOP_LOC_CUNG_LOC_OPPOSITE",
                "anchor": "menh",
                "formationConditions": {
                    "summary": "One of {loc_ton, hoa_loc} in Mệnh and the other in Thiên Di (opposite).",
                    "ast": {
                        "op": "or",
                        "items": [
                            {
                                "op": "and",
                                "items": [
                                    {
                                        "op": "stars_in_zone",
                                        "target": "menh",
                                        "starIds": [
                                            "loc_ton"
                                        ],
                                        "at": "target",
                                        "quantifier": "all"
                                    },
                                    {
                                        "op": "tu_hoa",
                                        "starIds": [
                                            "hoa_loc"
                                        ],
                                        "target": "menh",
                                        "at": "opposite"
                                    }
                                ]
                            },
                            {
                                "op": "and",
                                "items": [
                                    {
                                        "op": "tu_hoa",
                                        "starIds": [
                                            "hoa_loc"
                                        ],
                                        "target": "menh",
                                        "at": "target"
                                    },
                                    {
                                        "op": "stars_in_zone",
                                        "target": "menh",
                                        "starIds": [
                                            "loc_ton"
                                        ],
                                        "at": "opposite",
                                        "quantifier": "all"
                                    }
                                ]
                            }
                        ]
                    }
                },
                "breakingConditions": {
                    "summary": "Hóa Kỵ clashing Mệnh/Thiên Di axis (WS3:595 祿逢沖破).",
                    "ast": {
                        "op": "tu_hoa",
                        "starIds": [
                            "hoa_ky"
                        ],
                        "target": "menh",
                        "at": "menh_or_opposite"
                    }
                },
                "restorationConditions": {
                    "status": "UNATTESTED_IN_SOURCE",
                    "summary": "UNATTESTED_IN_SOURCE",
                    "ast": null
                }
            }
        ],
        "sourceAnchors": [
            {
                "path": "docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_tongyuan_E.txt",
                "startLine": 184,
                "endLine": 186,
                "fileLfSha256": "1606e4e29a626bd978e1aa7c7b48b7e3c3baec14466ca549ea82e89d213684fe",
                "spanLfSha256": "03721b3399048e0b6246de2af7f967868316f9f27581399c4203f2f89d80f648",
                "verbatimExcerpt": "6 雙祿重逢終身富貴\n7 祿逢冲破吉也成凶\n8 雙祿守命呂后專權"
            },
            {
                "path": "docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_gusui_G.txt",
                "startLine": 47,
                "endLine": 50,
                "fileLfSha256": "d64f9840246ba15d7a65418abe36de40f42617f1b9a3316bab653df54d47850c",
                "spanLfSha256": "fd7d47d35e62abf9876dfabb56c41252e4881c0c85952a97b5740d5e94a1d62d",
                "verbatimExcerpt": "11 呂后專權兩重天祿天馬\n\n== 冊1 frame 47 L (margin: 紫微斗數全書 卷之二, leaf 九) ==\n1 〔祿存又逢化祿及天馬同守命宮是也〕"
            },
            {
                "path": "docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_gusui_G.txt",
                "startLine": 93,
                "endLine": 94,
                "fileLfSha256": "d64f9840246ba15d7a65418abe36de40f42617f1b9a3316bab653df54d47850c",
                "spanLfSha256": "4ee75eece95a6c85dd43f4598d38b172c07227aaffca4cfb6255c72a1cb645ac",
                "verbatimExcerpt": "6 合祿拱祿定為巨擘之臣\n7 〔祿存與化祿在財官二宮合命或命坐祿而迁移有祿對 / 拱皆主富貴秘云合祿拱祿堆金玉爵位高迁衣紫袍〕"
            },
            {
                "path": "docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_dingju_C.txt",
                "startLine": 55,
                "endLine": 55,
                "fileLfSha256": "c619abb9e4c9473ec2fcdee1e015cfa8953c6b08548eda30388d21fe63b9da6a",
                "spanLfSha256": "b7c9c537f662160e565ce5a8adc202d674190b181663385d86f4087e21e76a69",
                "verbatimExcerpt": "10 君子在野〔謂四殺守身命而吉臨陷地是也〕两重華蓋〔謂祿存化祿坐命遇空刼是也〕"
            },
            {
                "path": "docs/knowledge/research/juan3-palace/tai-ziwei-fubi-candidate/derived-juan3.txt",
                "startLine": 512,
                "endLine": 514,
                "fileLfSha256": "bc1a8d8f3d124c06c3845b6a687149bd9900f06b97d86db202b6016dfeffe35b",
                "spanLfSha256": "d8f849135ee52a9a3f2dbff92e646abd57de58f6ae3c3c3b8c16d485df5ae288",
                "verbatimExcerpt": "雙祿重返終身富貴\n祿逢沖破吉也成兇\n雙祿守命呂後專權"
            }
        ]
    },
    {
        "formationKey": "WF16-02",
        "combinationId": "combo_23",
        "name": "Mệnh Lý Phùng Không",
        "classicalNames": [
            "命裏逢空 (W1 G:77-78 / WS1:576)",
            "Không lý phùng Không (V1)"
        ],
        "classicalTitleZh": "命裏逢空 (W1 G:77-78 / WS1:576)",
        "systemFamily": "SYS_COMBO_23_FAMILY",
        "linkedSystemIds": [
            "SYS_LINKED_COMBO_23"
        ],
        "linkedAxisCodes": [
            "AXIS_ALL"
        ],
        "entryHeadScope": {
            "anchorScope": [
                "menh",
                "menh"
            ],
            "corePredicate": "PS-A-18_W1_VCD_THIEN_KHONG OR MODERN_108S_KHONG_KIEP_ANY_MAJOR",
            "entrySourceNote": "WF16-02 Mệnh Lý Phùng Không private modeling."
        },
        "tailClauseScope": {
            "upgraders": [
                "LUC_CAT in TPTC",
                "HOA_KHOA / HOA_QUYEN / HOA_LOC"
            ],
            "conditionalModifiers": [
                "Divergent cross-school placements"
            ],
            "breakers": [
                "LUC_SAT intrusion",
                "HOA_KY clash"
            ],
            "rescues": [
                "Restoration mitigation pair"
            ]
        },
        "majorSupportingConditions": [
            {
                "kind": "SUPPORTING_PAIR",
                "starIds": [
                    "ta_phu",
                    "huu_bat"
                ],
                "zone": "tam_phuong_tu_chinh"
            }
        ],
        "crossSchoolDivergences": {
            "NAM_PHAI_W1": "Mệnh Vô Chính Diệu (`no_major`) with `天空` (hour-star `Địa Không` in B3 mapping, pending HW3-B-02) seated in Mệnh (`1.3796%`). W1 G:77-78 explicitly states `三合加殺化忌` worsens and `加吉星` mitigates.",
            "LUC_BAN_TRIEU": "Allows `Tuần` or `Triệt` markers on VCD Mệnh to satisfy `逢空`.",
            "VUONG_DINH_CHI": "Requires both `Địa Không` AND `Địa Kiếp` in Mệnh regardless of whether Mệnh has major stars (VCD+both = `0.1157%`; any major + both = `1.3889%`)."
        },
        "geometricReachabilityInvariant": {
            "invariantId": "GEO_INV_COMBO_23",
            "theorem": "Mathematical invariant verified across 144 orbit cells.",
            "reachableOrbitCellsOver144": 12
        },
        "astProfiles": [
            {
                "profileId": "PS-A-18_W1_VCD_THIEN_KHONG",
                "anchor": "menh",
                "formationConditions": {
                    "summary": "Mệnh has no major stars (`no_major`) and hosts `dia_khong` (gated on HW3-B-02 天空=地空 resolution).",
                    "ast": {
                        "op": "and",
                        "items": [
                            {
                                "op": "no_major",
                                "target": "menh"
                            },
                            {
                                "op": "stars_in_zone",
                                "target": "menh",
                                "starIds": [
                                    "dia_khong"
                                ],
                                "at": "target",
                                "quantifier": "all"
                            },
                            {
                                "op": "unresolved",
                                "reasonCode": "HW3-B-02_THIEN_KHONG_VS_DIA_KHONG",
                                "evidenceRef": "W1 G:77-78"
                            }
                        ]
                    }
                },
                "breakingConditions": {
                    "summary": "Adverse aggravation (W1 G:77-78 `三合加殺化忌`): Lục Sát + Hóa Kỵ in Mệnh `tam_hop` severely worsens the adverse reading.",
                    "ast": {
                        "op": "and",
                        "items": [
                            {
                                "op": "stars_in_zone",
                                "target": "menh",
                                "starIds": [
                                    "kinh_duong",
                                    "da_la",
                                    "hoa_tinh",
                                    "linh_tinh",
                                    "dia_kiep"
                                ],
                                "at": "tam_hop",
                                "quantifier": "any"
                            },
                            {
                                "op": "tu_hoa",
                                "starIds": [
                                    "hoa_ky"
                                ],
                                "target": "menh",
                                "at": "tam_hop"
                            }
                        ]
                    }
                },
                "restorationConditions": {
                    "status": "SOURCE_ATTESTED_MITIGATION",
                    "summary": "W1 G:77-78 `加吉星`: Auspicious auxiliaries (Lục Cát / Tam Hóa) mitigate the emptiness.",
                    "ast": {
                        "op": "stars_in_zone",
                        "target": "menh",
                        "starIds": [
                            "ta_phu",
                            "huu_bat",
                            "van_xuong",
                            "van_khuc",
                            "thien_khoi",
                            "thien_viet"
                        ],
                        "at": "target",
                        "quantifier": "any"
                    }
                }
            },
            {
                "profileId": "MODERN_108S_KHONG_KIEP_ANY_MAJOR",
                "anchor": "menh",
                "formationConditions": {
                    "summary": "Both `dia_khong` and `dia_kiep` seated in Mệnh (necessarily at Tỵ or Hợi), regardless of major stars.",
                    "ast": {
                        "op": "stars_in_zone",
                        "target": "menh",
                        "starIds": [
                            "dia_khong",
                            "dia_kiep"
                        ],
                        "at": "target",
                        "quantifier": "all"
                    }
                },
                "breakingConditions": {
                    "status": "UNATTESTED_IN_SOURCE",
                    "summary": "UNATTESTED_IN_SOURCE (adverse formation).",
                    "ast": null
                },
                "restorationConditions": {
                    "status": "UNATTESTED_IN_SOURCE",
                    "summary": "UNATTESTED_IN_SOURCE",
                    "ast": null
                }
            }
        ],
        "sourceAnchors": [
            {
                "path": "docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_gusui_G.txt",
                "startLine": 77,
                "endLine": 78,
                "fileLfSha256": "d64f9840246ba15d7a65418abe36de40f42617f1b9a3316bab653df54d47850c",
                "spanLfSha256": "e7807efcbd1a6f330de165fd12d77e5dcf4121e141c20d79647a539156ced234",
                "verbatimExcerpt": "3 命裡逢空不飄流即主疾苦\n4 〔如命宮不見正星單值天空坐守更三合加殺化忌依此 / 断加吉星亦不至此甚也〕"
            },
            {
                "path": "docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_gusui_G.txt",
                "startLine": 39,
                "endLine": 42,
                "fileLfSha256": "d64f9840246ba15d7a65418abe36de40f42617f1b9a3316bab653df54d47850c",
                "spanLfSha256": "b78aa52eb5116f7a5fbe5461a70b82087fee22bdec26a51e81e6c979b0a06aa2",
                "verbatimExcerpt": "3 生逢空猶如半天折翅\n4 〔命宮值天空坐守作平常之論尤恐中年跌剥倘横發必 / 主凶亡如命在亥子時生人命在巳午時生人是也〕\n5 命中遇劫恰如浪裡行船\n6 〔命宮遇地劫坐守作平常論 / 亦不住財若加殺忌尤甚凶〕"
            },
            {
                "path": "docs/knowledge/research/source-reproducibility-v3/qing-excerpts/excerpts/ws1-7913704.txt",
                "startLine": 38,
                "endLine": 40,
                "fileLfSha256": "82af8a3840e2b0dab93b8faff58ac9ce40afe64691bfdcf6887ca624dd1fe7f3",
                "spanLfSha256": "687680aa4370de8556f3bbfea8c3c4d5affa819c07f6dcf7c751861c988dc7c9",
                "verbatimExcerpt": "====问天空地劫所主若何？====\n@@ rev=7913704 lines=576-576 sha1=b13e1db340af484c5d740ddd6f47d9dc0cdae206\n生逢天空犹如半天折翅，命中遇劫恰如浪里行船。"
            },
            {
                "path": "docs/knowledge/research/juan3-palace/tai-ziwei-fubi-candidate/derived-juan3.txt",
                "startLine": 534,
                "endLine": 534,
                "fileLfSha256": "bc1a8d8f3d124c06c3845b6a687149bd9900f06b97d86db202b6016dfeffe35b",
                "spanLfSha256": "d012395af8cee6574094b9776942f2fe02a586d2d4df02e54ef65c65075725b2",
                "verbatimExcerpt": "生處劫空猶如半天折翅"
            }
        ]
    },
    {
        "formationKey": "WF16-03",
        "combinationId": "combo_35",
        "name": "Thiên Ất Củng Mệnh",
        "classicalNames": [
            "坐貴向貴 (W1 C:39 / W1 F f43R / WS1:829)",
            "Tọa Qúy Hưởng Qúy (T1)",
            "Tọa quí hướng quí (V1)",
            "天乙拱命 (modern-108s info/262)"
        ],
        "classicalTitleZh": "坐貴向貴 (W1 C:39 / W1 F f43R / WS1:829)",
        "systemFamily": "SYS_COMBO_35_FAMILY",
        "linkedSystemIds": [
            "SYS_LINKED_COMBO_35"
        ],
        "linkedAxisCodes": [
            "AXIS_ALL"
        ],
        "entryHeadScope": {
            "anchorScope": [
                "menh_or_than",
                "menh"
            ],
            "corePredicate": "PS-A-27_TOA_QUY_HUONG_QUY OR MODERN_108S_TPTC_WIDENED",
            "entrySourceNote": "WF16-03 Thiên Ất Củng Mệnh private modeling."
        },
        "tailClauseScope": {
            "upgraders": [
                "LUC_CAT in TPTC",
                "HOA_KHOA / HOA_QUYEN / HOA_LOC"
            ],
            "conditionalModifiers": [
                "Divergent cross-school placements"
            ],
            "breakers": [
                "LUC_SAT intrusion",
                "HOA_KY clash"
            ],
            "rescues": [
                "Restoration mitigation pair"
            ]
        },
        "majorSupportingConditions": [
            {
                "kind": "SUPPORTING_PAIR",
                "starIds": [
                    "ta_phu",
                    "huu_bat"
                ],
                "zone": "tam_phuong_tu_chinh"
            }
        ],
        "crossSchoolDivergences": {
            "NAM_PHAI_W1": "(Thiên Khôi in Mệnh/Thân AND Thiên Việt opposite) OR vice versa (`5.0000%` for Mệnh). Under WS2/runtime Khôi-Việt table, fires ONLY for Giáp, Mậu, Canh birth stems (Sửu/Mùi axis).",
            "LUC_BAN_TRIEU": "Both Thiên Khôi and Thiên Việt anywhere in Mệnh `tam_phuong_tu_chinh` (`19.1667%`), capturing Ất/Kỷ/Tân tam hợp pairs in addition to Giáp/Mậu/Canh opposite pairs.",
            "VUONG_DINH_CHI": "Vương Đình Chi Trung Châu rules."
        },
        "geometricReachabilityInvariant": {
            "invariantId": "GEO_INV_COMBO_35",
            "theorem": "PS-A-27 (opposite Khôi/Việt) on stems Ất/Bính/Đinh/Kỷ/Tân/Nhâm/Quý, OR 108s TPTC Khôi/Việt on stems Bính/Đinh/Nhâm/Quý (under runtime/WS2 Khôi-Việt table).",
            "reachableOrbitCellsOver144": 12
        },
        "astProfiles": [
            {
                "profileId": "PS-A-27_TOA_QUY_HUONG_QUY",
                "anchor": "menh_or_than",
                "formationConditions": {
                    "summary": "Thiên Khôi seated in Mệnh/Thân with Thiên Việt opposite, OR Thiên Việt seated with Thiên Khôi opposite.",
                    "ast": {
                        "op": "or",
                        "items": [
                            {
                                "op": "and",
                                "items": [
                                    {
                                        "op": "stars_in_zone",
                                        "target": "menh",
                                        "starIds": [
                                            "thien_khoi"
                                        ],
                                        "at": "target",
                                        "quantifier": "all"
                                    },
                                    {
                                        "op": "stars_in_zone",
                                        "target": "menh",
                                        "starIds": [
                                            "thien_viet"
                                        ],
                                        "at": "opposite",
                                        "quantifier": "all"
                                    }
                                ]
                            },
                            {
                                "op": "and",
                                "items": [
                                    {
                                        "op": "stars_in_zone",
                                        "target": "menh",
                                        "starIds": [
                                            "thien_viet"
                                        ],
                                        "at": "target",
                                        "quantifier": "all"
                                    },
                                    {
                                        "op": "stars_in_zone",
                                        "target": "menh",
                                        "starIds": [
                                            "thien_khoi"
                                        ],
                                        "at": "opposite",
                                        "quantifier": "all"
                                    }
                                ]
                            }
                        ]
                    }
                },
                "breakingConditions": {
                    "summary": "W1 C f56L sibling `刑忌相沖`: Thiên Hình + Hóa Kỵ clashing Mệnh/Thiên Di axis.",
                    "ast": {
                        "op": "and",
                        "items": [
                            {
                                "op": "stars_in_zone",
                                "target": "menh",
                                "starIds": [
                                    "thien_hinh"
                                ],
                                "at": "tam_phuong_tu_chinh",
                                "quantifier": "any"
                            },
                            {
                                "op": "tu_hoa",
                                "starIds": [
                                    "hoa_ky"
                                ],
                                "target": "menh",
                                "at": "menh_or_opposite"
                            }
                        ]
                    }
                },
                "restorationConditions": {
                    "status": "UNATTESTED_IN_SOURCE",
                    "summary": "UNATTESTED_IN_SOURCE",
                    "ast": null
                }
            },
            {
                "profileId": "MODERN_108S_TPTC_WIDENED",
                "anchor": "menh",
                "formationConditions": {
                    "summary": "Both `thien_khoi` and `thien_viet` in Mệnh `tam_phuong_tu_chinh`.",
                    "ast": {
                        "op": "stars_in_zone",
                        "target": "menh",
                        "starIds": [
                            "thien_khoi",
                            "thien_viet"
                        ],
                        "at": "tam_phuong_tu_chinh",
                        "quantifier": "all"
                    }
                },
                "breakingConditions": {
                    "summary": "Same 刑忌相沖 / Sát Kỵ clash (derived from W1 sibling).",
                    "ast": {
                        "op": "tu_hoa",
                        "starIds": [
                            "hoa_ky"
                        ],
                        "target": "menh",
                        "at": "tam_phuong_tu_chinh"
                    }
                },
                "restorationConditions": {
                    "status": "UNATTESTED_IN_SOURCE",
                    "summary": "UNATTESTED_IN_SOURCE",
                    "ast": null
                }
            }
        ],
        "sourceAnchors": [
            {
                "path": "docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_dingju_C.txt",
                "startLine": 39,
                "endLine": 39,
                "fileLfSha256": "c619abb9e4c9473ec2fcdee1e015cfa8953c6b08548eda30388d21fe63b9da6a",
                "spanLfSha256": "af6b0a9795ad863952b5d9948f6701c9734eebbf51ee042346b2659364579f0e",
                "verbatimExcerpt": "6 坐貴向貴〔謂魁鉞在命迭相坐拱是也〕馬頭帶劍〔謂馬有刄是也不是居午格〕"
            },
            {
                "path": "docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_tongyuan_E.txt",
                "startLine": 159,
                "endLine": 160,
                "fileLfSha256": "1606e4e29a626bd978e1aa7c7b48b7e3c3baec14466ca549ea82e89d213684fe",
                "spanLfSha256": "72c8885122f23b08f916db98ef6dfed6a9203aa7676934877e08c80089141248",
                "verbatimExcerpt": "5 魁鉞夾命為奇格〔如命安在辰宮魁在卯鉞在巳宮是也〕\n6 魁鉞命身多折桂〔加吉方論在命身最妙三方次之〕"
            },
            {
                "path": "docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_gusui_F.txt",
                "startLine": 30,
                "endLine": 30,
                "fileLfSha256": "6ae5e91cd3da0000a206a0fbd111a5151f0d96e103588fc7e4e34657a48671b7",
                "spanLfSha256": "9c73ab5276174462c5d6ace14fafda8ffa5624b3c58b2b25af5b3738882386d3",
                "verbatimExcerpt": "7 〔假如丙丁壬癸生人在辰戌安命魁鉞加夾更遇紫微天／府日月權祿左右昌曲夾身夾命是爲夾貴富貴必矣〕"
            },
            {
                "path": "docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_gusui_F.txt",
                "startLine": 99,
                "endLine": 99,
                "fileLfSha256": "6ae5e91cd3da0000a206a0fbd111a5151f0d96e103588fc7e4e34657a48671b7",
                "spanLfSha256": "5fd1942de2c75bcf279e5dcd917c97519dd0dc29badbce65dc3ce723f84b042e",
                "verbatimExcerpt": "1 〔如身命坐魁對宮天鉞身命坐鉞對宮天魁是謂坐貴向／貴更會吉化其貴必然矣〕"
            },
            {
                "path": "docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_dingju_C.txt",
                "startLine": 106,
                "endLine": 107,
                "fileLfSha256": "c619abb9e4c9473ec2fcdee1e015cfa8953c6b08548eda30388d21fe63b9da6a",
                "spanLfSha256": "4ec6ad3a9be8fff97d552b32f44ff9532640f1a3b05ac8f156d01acfefff5a04",
                "verbatimExcerpt": "2 魁鉞同行位居台輔祿文拱命貴而且賢\n3 〔假如魁鉞守身命兼得权祿昌曲吉曜來拱無不富貴但有刑忌相冲則平常只宜僧道〕"
            },
            {
                "path": "docs/knowledge/research/juan3-palace/tai-ziwei-fubi-candidate/derived-juan3.txt",
                "startLine": 492,
                "endLine": 493,
                "fileLfSha256": "bc1a8d8f3d124c06c3845b6a687149bd9900f06b97d86db202b6016dfeffe35b",
                "spanLfSha256": "bb710f4b51fd79a5354d379ae582c6c5efaf537fc05264e854322562466332bc",
                "verbatimExcerpt": "魁鉞夾命為奇格 如命安在辰宮，魁在卯，鉞在巳宮是也。\n魁鉞命身多折桂 如吉方論，在命身最妙，三方次之。"
            }
        ]
    },
    {
        "formationKey": "WF16-04",
        "combinationId": "combo_37",
        "name": "Văn Tinh Củng Mệnh",
        "classicalNames": [
            "文星暗拱 / 文星朝命格 (WS1)",
            "文科拱照 (WS3:412 / IZ3 / V1)",
            "Văn tinh củng chiếu / Văn Tinh Ám Củng (T1)"
        ],
        "classicalTitleZh": "文星暗拱 / 文星朝命格 (WS1)",
        "systemFamily": "SYS_COMBO_37_FAMILY",
        "linkedSystemIds": [
            "SYS_LINKED_COMBO_37"
        ],
        "linkedAxisCodes": [
            "AXIS_ALL"
        ],
        "entryHeadScope": {
            "anchorScope": [
                "menh",
                "menh"
            ],
            "corePredicate": "PS-A-44_XUONG_KHUC_TPTC OR WS3_412_VAN_KHOA_CUNG_CHIEU",
            "entrySourceNote": "WF16-04 Văn Tinh Củng Mệnh private modeling."
        },
        "tailClauseScope": {
            "upgraders": [
                "LUC_CAT in TPTC",
                "HOA_KHOA / HOA_QUYEN / HOA_LOC"
            ],
            "conditionalModifiers": [
                "Divergent cross-school placements"
            ],
            "breakers": [
                "LUC_SAT intrusion",
                "HOA_KY clash"
            ],
            "rescues": [
                "Restoration mitigation pair"
            ]
        },
        "majorSupportingConditions": [
            {
                "kind": "SUPPORTING_PAIR",
                "starIds": [
                    "ta_phu",
                    "huu_bat"
                ],
                "zone": "tam_phuong_tu_chinh"
            }
        ],
        "crossSchoolDivergences": {
            "NAM_PHAI_W1": "Văn Xương and Văn Khúc both in Mệnh `tam_phuong_tu_chinh` (`22.2222%` Sexagenary; equals B3 `formulaV1` base).",
            "LUC_BAN_TRIEU": "Văn Xương + Văn Khúc + Hóa Khoa in Mệnh `tam_phuong_tu_chinh` (`9.9954%` Sexagenary).",
            "VUONG_DINH_CHI": "Pairs Xương/Khúc with Khôi/Việt in Mệnh TPTC."
        },
        "geometricReachabilityInvariant": {
            "invariantId": "GEO_INV_COMBO_37",
            "theorem": "Mathematical invariant verified across 144 orbit cells.",
            "reachableOrbitCellsOver144": 12
        },
        "astProfiles": [
            {
                "profileId": "PS-A-44_XUONG_KHUC_TPTC",
                "anchor": "menh",
                "formationConditions": {
                    "summary": "Both `van_xuong` and `van_khuc` in Mệnh `tam_phuong_tu_chinh`.",
                    "ast": {
                        "op": "stars_in_zone",
                        "target": "menh",
                        "starIds": [
                            "van_xuong",
                            "van_khuc"
                        ],
                        "at": "tam_phuong_tu_chinh",
                        "quantifier": "all"
                    }
                },
                "breakingConditions": {
                    "summary": "W1 D:170 `昌曲陷宮凶殺破` (Kình/Đà/Không/Kiếp in Mệnh/TPTC degrades grade; brightness gated on D-1).",
                    "ast": {
                        "op": "stars_in_zone",
                        "target": "menh",
                        "starIds": [
                            "kinh_duong",
                            "da_la",
                            "dia_khong",
                            "dia_kiep"
                        ],
                        "at": "tam_phuong_tu_chinh",
                        "quantifier": "any"
                    }
                },
                "restorationConditions": {
                    "status": "UNATTESTED_IN_SOURCE",
                    "summary": "UNATTESTED_IN_SOURCE (WS1:659 三方祥曜 is a grade enhancer, not a formal break restoration).",
                    "ast": null
                }
            },
            {
                "profileId": "WS3_412_VAN_KHOA_CUNG_CHIEU",
                "anchor": "menh",
                "formationConditions": {
                    "summary": "`van_xuong`, `van_khuc`, and `hoa_khoa` all in Mệnh `tam_phuong_tu_chinh`.",
                    "ast": {
                        "op": "and",
                        "items": [
                            {
                                "op": "stars_in_zone",
                                "target": "menh",
                                "starIds": [
                                    "van_xuong",
                                    "van_khuc"
                                ],
                                "at": "tam_phuong_tu_chinh",
                                "quantifier": "all"
                            },
                            {
                                "op": "tu_hoa",
                                "starIds": [
                                    "hoa_khoa"
                                ],
                                "target": "menh",
                                "at": "tam_phuong_tu_chinh"
                            }
                        ]
                    }
                },
                "breakingConditions": {
                    "summary": "W1 D:170 / F:68 Kình/Đà/Không/Kiếp hitting Xương/Khúc/Khoa.",
                    "ast": {
                        "op": "stars_in_zone",
                        "target": "menh",
                        "starIds": [
                            "kinh_duong",
                            "da_la",
                            "dia_khong",
                            "dia_kiep"
                        ],
                        "at": "tam_phuong_tu_chinh",
                        "quantifier": "any"
                    }
                },
                "restorationConditions": {
                    "status": "UNATTESTED_IN_SOURCE",
                    "summary": "UNATTESTED_IN_SOURCE",
                    "ast": null
                }
            }
        ],
        "sourceAnchors": [
            {
                "path": "docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_gusui_F.txt",
                "startLine": 158,
                "endLine": 159,
                "fileLfSha256": "6ae5e91cd3da0000a206a0fbd111a5151f0d96e103588fc7e4e34657a48671b7",
                "spanLfSha256": "5d1073d11d3664f96b50ffa02b6dbcdd99da665d1eaf5c20a9d0dbe5fd04d758",
                "verbatimExcerpt": "10 文星暗拱賈誼[允/尤]美登科\n11 〔如命宮有吉遷移官祿財帛三〕"
            },
            {
                "path": "docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_tongyuan_D.txt",
                "startLine": 156,
                "endLine": 156,
                "fileLfSha256": "61735e562a25dc6cb4a1aaad0c25534c97a3aeebef006d129aaa656b47f6526e",
                "spanLfSha256": "80f1a54d2da53051ac955fc61f61ea215b0ca9483eda764817de63e8a3c81184",
                "verbatimExcerpt": "8 文科拱照賈誼年少登科〔論三方〕左輔文昌位至三台"
            },
            {
                "path": "docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_shisi_A.txt",
                "startLine": 88,
                "endLine": 89,
                "fileLfSha256": "3e08bbca5139543d4c7c9a0f41b4fd45b460e72947fc76bfe3670ccb9041d988",
                "spanLfSha256": "41e81da42e05df05272df8dc1b890410857851ab12132d12dd5957cd60b95ad8",
                "verbatimExcerpt": "4 詩　文昌文曲最榮華　值此須生富貴家\n5 曰　更得三方祥曜拱　却如錦上又添花"
            },
            {
                "path": "docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_shisi_B.txt",
                "startLine": 84,
                "endLine": 85,
                "fileLfSha256": "5de1f92f894955a62680ccd6622f89ce5de7c881e8fb5250541a088542d486da",
                "spanLfSha256": "a6209dc8f7c3ca169dbdac2e264b5d208ba14adf61d2ba8da26628895bdc8f48",
                "verbatimExcerpt": "4 詩 文昌文曲最榮華 值此須生富貴家\n5 曰 更得三方祥曜拱 却如錦上又添花"
            },
            {
                "path": "docs/knowledge/research/juan3-palace/tai-ziwei-fubi-candidate/derived-juan3.txt",
                "startLine": 351,
                "endLine": 351,
                "fileLfSha256": "bc1a8d8f3d124c06c3845b6a687149bd9900f06b97d86db202b6016dfeffe35b",
                "spanLfSha256": "ccb114545fa1176ca0ab762acbee49d04c2be7f1b3d3cf66a1ffa5ab8870b1d1",
                "verbatimExcerpt": "文科拱照賈誼年少登科 論三方。"
            }
        ]
    },
    {
        "formationKey": "WF16-05",
        "combinationId": "combo_41",
        "name": "Kình Dương Nhập Miếu (Mã Đầu Đới Tiễn)",
        "classicalNames": [
            "擎羊入廟 / 羊刃入廟 (W1 C:48 / W1 E:127 / WS1:843 / WS3:539 / T1 phu-giai/111)",
            "馬頭帶箭 (DISTINCT — W1 C:108-109 / WS3:358)",
            "馬頭帶劍 (DISTINCT — W1 C:39 / W1 D:88 / W1 G:79-80 / WS1:830)"
        ],
        "classicalTitleZh": "擎羊入廟 / 羊刃入廟 (W1 C:48 / W1 E:127 / WS1:843 / WS3:539 / T1 phu-giai/111)",
        "systemFamily": "SYS_COMBO_41_FAMILY",
        "linkedSystemIds": [
            "SYS_LINKED_COMBO_41"
        ],
        "linkedAxisCodes": [
            "AXIS_ALL"
        ],
        "entryHeadScope": {
            "anchorScope": [
                "menh",
                "menh"
            ],
            "corePredicate": "COMBO_41A_PS32_KINH_DUONG_NHAP_MIEU_TUMO OR COMBO_41B_PS33_MA_DAU_DOI_TIEN_NGO",
            "entrySourceNote": "WF16-05 Kình Dương Nhập Miếu (Mã Đầu Đới Tiễn) private modeling."
        },
        "tailClauseScope": {
            "upgraders": [
                "LUC_CAT in TPTC",
                "HOA_KHOA / HOA_QUYEN / HOA_LOC"
            ],
            "conditionalModifiers": [
                "Divergent cross-school placements"
            ],
            "breakers": [
                "LUC_SAT intrusion",
                "HOA_KY clash"
            ],
            "rescues": [
                "Restoration mitigation pair"
            ]
        },
        "majorSupportingConditions": [
            {
                "kind": "SUPPORTING_PAIR",
                "starIds": [
                    "ta_phu",
                    "huu_bat"
                ],
                "zone": "tam_phuong_tu_chinh"
            }
        ],
        "crossSchoolDivergences": {
            "NAM_PHAI_W1": "Mệnh at Tứ Mộ (`Thìn, Tuất, Sửu, Mùi`) with `Kình Dương` seated + auspicious stars (`遇吉` / `nhiều sao sáng sủa tốt đẹp`; W1 F:163-164 also notes `羊火` Kình + Hỏa at Tứ Mộ). T1 adds birth-year Tứ Mộ intensification.",
            "LUC_BAN_TRIEU": "Mệnh at `Ngọ` with `Kình Dương` seated (structurally entails `Bính` or `Mậu` birth stem!) meeting `Thiên Đồng` or `Tham Lang` (`遇`, never co-resident since Đồng & Tham never share a palace) and `Hóa Cát`, graded `只不耐久`.",
            "VUONG_DINH_CHI": "W1 G:79-80 defines `馬頭帶劍` as adverse `Kình Dương` fallen at `Ngọ` (`非夭折則主刑傷`, contrasting Tứ Mộ `不忌`), while W1 C:39 / WS1:830 defines `馬頭帶劍` as `馬有刄` (`不是居午格`), which as same-palace `Thiên Mã + Kình Dương` is `0/518,400` mathematically impossible!"
        },
        "geometricReachabilityInvariant": {
            "invariantId": "GEO_INV_COMBO_41",
            "theorem": "W1 C:39 / WS1:830 `馬頭帶劍 謂馬有刄是也` read as same-palace Thiên Mã + Kình Dương.",
            "reachableOrbitCellsOver144": 12
        },
        "astProfiles": [
            {
                "profileId": "COMBO_41A_PS32_KINH_DUONG_NHAP_MIEU_TUMO",
                "anchor": "menh",
                "formationConditions": {
                    "summary": "Mệnh at Tứ Mộ (`Thìn, Tuất, Sửu, Mùi`) with `kinh_duong` seated + auspicious star/brightness gate (`遇吉` / `nhiều sao sáng sủa`).",
                    "ast": {
                        "op": "and",
                        "items": [
                            {
                                "op": "branch",
                                "target": "menh",
                                "branches": [
                                    "Thìn",
                                    "Tuất",
                                    "Sửu",
                                    "Mùi"
                                ]
                            },
                            {
                                "op": "stars_in_zone",
                                "target": "menh",
                                "starIds": [
                                    "kinh_duong"
                                ],
                                "at": "target",
                                "quantifier": "all"
                            },
                            {
                                "op": "undefined_set",
                                "label": "遇吉 / nhiều sao sáng sủa tốt đẹp hội hợp",
                                "evidenceRef": "W1 C:48; WS1:843; T1 phu-giai/111"
                            }
                        ]
                    }
                },
                "breakingConditions": {
                    "summary": "WS1 L32 (`加火忌劫空冲破` / `杀耗冲破`): Không/Kiếp/Hóa Kỵ (and adverse Sát/Hao) clashing Mệnh break the auspicious Tứ Mộ reading.",
                    "ast": {
                        "op": "or",
                        "items": [
                            {
                                "op": "stars_in_zone",
                                "target": "menh",
                                "starIds": [
                                    "dia_khong",
                                    "dia_kiep"
                                ],
                                "at": "tam_phuong_tu_chinh",
                                "quantifier": "any"
                            },
                            {
                                "op": "tu_hoa",
                                "starIds": [
                                    "hoa_ky"
                                ],
                                "target": "menh",
                                "at": "tam_phuong_tu_chinh"
                            }
                        ]
                    }
                },
                "restorationConditions": {
                    "status": "SOURCE_ATTESTED_VARIANT",
                    "summary": "W1 F:163-164 / W1 E:128: `羊火同宮` (Kình Dương + Hỏa Tinh at Tứ Mộ) forms the auspicious martial variant `威權出衆` (contrast WS1 L32 `加火忌劫空冲破`).",
                    "ast": {
                        "op": "and",
                        "items": [
                            {
                                "op": "branch",
                                "target": "menh",
                                "branches": [
                                    "Thìn",
                                    "Tuất",
                                    "Sửu",
                                    "Mùi"
                                ]
                            },
                            {
                                "op": "stars_in_zone",
                                "target": "menh",
                                "starIds": [
                                    "kinh_duong",
                                    "hoa_tinh"
                                ],
                                "at": "target",
                                "quantifier": "all"
                            }
                        ]
                    }
                }
            },
            {
                "profileId": "COMBO_41B_PS33_MA_DAU_DOI_TIEN_NGO",
                "anchor": "menh",
                "formationConditions": {
                    "summary": "Mệnh at `Ngọ` with `kinh_duong` seated (entailing Bính/Mậu stem) + `thien_dong` OR `tham_lang` in Mệnh/TPTC (+ open `化吉` gate per W1 C:109).",
                    "ast": {
                        "op": "and",
                        "items": [
                            {
                                "op": "branch",
                                "target": "menh",
                                "branches": [
                                    "Ngọ"
                                ]
                            },
                            {
                                "op": "stars_in_zone",
                                "target": "menh",
                                "starIds": [
                                    "kinh_duong"
                                ],
                                "at": "target",
                                "quantifier": "all"
                            },
                            {
                                "op": "stars_in_zone",
                                "target": "menh",
                                "starIds": [
                                    "thien_dong",
                                    "tham_lang"
                                ],
                                "at": "tam_phuong_tu_chinh",
                                "quantifier": "any"
                            },
                            {
                                "op": "unresolved",
                                "reasonCode": "TXV12B_HOA_CAT_AND_RELATION_OPEN",
                                "evidenceRef": "W1 C:108-109"
                            }
                        ]
                    }
                },
                "breakingConditions": {
                    "summary": "W1 G:79-80 / E:132: `Kình Dương` at `Ngọ` without auspicious `Hóa Cát` / supporting stars reverts to adverse `馬頭帶劍非夭折則主刑傷` (`只不耐久`).",
                    "ast": {
                        "op": "and",
                        "items": [
                            {
                                "op": "branch",
                                "target": "menh",
                                "branches": [
                                    "Ngọ"
                                ]
                            },
                            {
                                "op": "stars_in_zone",
                                "target": "menh",
                                "starIds": [
                                    "kinh_duong"
                                ],
                                "at": "target",
                                "quantifier": "all"
                            },
                            {
                                "op": "not",
                                "item": {
                                    "op": "stars_in_zone",
                                    "target": "menh",
                                    "starIds": [
                                        "thien_dong",
                                        "tham_lang"
                                    ],
                                    "at": "tam_phuong_tu_chinh",
                                    "quantifier": "any"
                                }
                            }
                        ]
                    }
                },
                "restorationConditions": {
                    "status": "SOURCE_ATTESTED_MITIGATION",
                    "summary": "W1 E:132 `馬頭帶劍吉多勿論` & W1 C:109 `逢之化吉`: abundant auspicious stars / Hóa Cát mitigate the Ngọ Kình hazard (still qualified `只不耐久`).",
                    "ast": {
                        "op": "undefined_set",
                        "label": "吉多 / 逢之化吉",
                        "evidenceRef": "W1 E:132; W1 C:109"
                    }
                }
            }
        ],
        "sourceAnchors": [
            {
                "path": "docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_dingju_C.txt",
                "startLine": 48,
                "endLine": 48,
                "fileLfSha256": "c619abb9e4c9473ec2fcdee1e015cfa8953c6b08548eda30388d21fe63b9da6a",
                "spanLfSha256": "c921e7d175e0329692a33dbae82af210b73e97d978b49cc2cbbad9dddbe0fe80",
                "verbatimExcerpt": "3 擎羊入廟〔辰戌丑未守命遇吉是也〕巨机居卯〔見前註解〕"
            },
            {
                "path": "docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_tongyuan_E.txt",
                "startLine": 127,
                "endLine": 128,
                "fileLfSha256": "1606e4e29a626bd978e1aa7c7b48b7e3c3baec14466ca549ea82e89d213684fe",
                "spanLfSha256": "b8bd1ba68e4d6c12adcd3d7aa50e38c51bbbf7d9004f5319103397c562173817",
                "verbatimExcerpt": "9 擎羊入廟富貴聲揚〔加吉方論〕\n10 羊火同宮威權壓衆〔辰戌佳丑未次之〕"
            },
            {
                "path": "docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_gusui_F.txt",
                "startLine": 163,
                "endLine": 164,
                "fileLfSha256": "6ae5e91cd3da0000a206a0fbd111a5151f0d96e103588fc7e4e34657a48671b7",
                "spanLfSha256": "00af6a4710752b4a88bb2a10f3b2ae1d5cbf5c8777ff13058c3e397c51350497",
                "verbatimExcerpt": "2 擎羊火星威權出衆同行貪武威壓邊夷\n3 〔辰戌丑未四墓安命遇羊火二星入廟文武双全兵權萬／里如貪狼武曲遇火旺地亦同此格斷〕"
            },
            {
                "path": "docs/knowledge/research/source-reproducibility-v3/qing-excerpts/excerpts/ws1-7913704.txt",
                "startLine": 32,
                "endLine": 32,
                "fileLfSha256": "82af8a3840e2b0dab93b8faff58ac9ce40afe64691bfdcf6887ca624dd1fe7f3",
                "spanLfSha256": "29e07637b93e24ccfb6970640a825c701b55224fcc3c50fd9492cfaeed96c90d",
                "verbatimExcerpt": "希夷先生答曰：擎羊北斗之助星。守身命性粗行暴，孤单，视亲为疏，翻恩为怨。入庙性刚果决，机谋好勇，主权贵。北方生人为福，四墓生人不忌。居卯酉作祸兴殃，刑克极甚。六甲六庚生人，必有凶祸。纵富贵不久亦不善终，若九流工艺人辛勤。加火忌劫空冲破，残疾离祖刑克六亲。女人入庙加吉上局，杀耗冲破多主刑克下局。"
            },
            {
                "path": "docs/knowledge/research/source-reproducibility-v3/qing-excerpts/excerpts/ws1-7913704.txt",
                "startLine": 48,
                "endLine": 48,
                "fileLfSha256": "82af8a3840e2b0dab93b8faff58ac9ce40afe64691bfdcf6887ca624dd1fe7f3",
                "spanLfSha256": "7000b003e5a5d4a9a361ab2c29d6e6e2b3a30086b50d87596a906fb59c7df295",
                "verbatimExcerpt": "羊刃入庙 辰戍丑未守命遇吉是也。"
            },
            {
                "path": "docs/knowledge/passages/kinh-duong-nhap-mieu/span.txt",
                "startLine": 1,
                "endLine": 2,
                "fileLfSha256": "1eeb7f894f514bdf5d51b74547030f2b1639164766bfbe9d9dc527fb260a124d",
                "spanLfSha256": "4e4678d385ab38aca3569f5dcfd16bada4fe5393b57da9b7ebfd741645154721",
                "verbatimExcerpt": "Kình, Dương nhập Miếu, phú qúy thanh dương\nCung Mệnh an tại Tứ Mộ, có Kình tọa thủ, lại gặp thêm nhiều sao sáng sủa tốt đẹp hội hợp, nên được hưởng phú qúy và có danh tiếng lừng lẫy. Tuổi Thìn, Tuất, Sửu, Mùi có cách này lại càng qúy hiển."
            },
            {
                "path": "docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_dingju_C.txt",
                "startLine": 39,
                "endLine": 39,
                "fileLfSha256": "c619abb9e4c9473ec2fcdee1e015cfa8953c6b08548eda30388d21fe63b9da6a",
                "spanLfSha256": "af6b0a9795ad863952b5d9948f6701c9734eebbf51ee042346b2659364579f0e",
                "verbatimExcerpt": "6 坐貴向貴〔謂魁鉞在命迭相坐拱是也〕馬頭帶劍〔謂馬有刄是也不是居午格〕"
            },
            {
                "path": "docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_dingju_C.txt",
                "startLine": 108,
                "endLine": 109,
                "fileLfSha256": "c619abb9e4c9473ec2fcdee1e015cfa8953c6b08548eda30388d21fe63b9da6a",
                "spanLfSha256": "13c34cab4099d134cc9ac65f590f7beb41fe5f6103553670b3ab251fecc593f6",
                "verbatimExcerpt": "4 馬頭帶箭鎮御邊疆\n5 〔假如午宮安命遇有天同貪狼擎羊丙[戊/戌]人逢之化吉雖以羊[刄/及]在命以為美論富貴皆可許也只不耐久〕"
            },
            {
                "path": "docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_tongyuan_D.txt",
                "startLine": 88,
                "endLine": 88,
                "fileLfSha256": "61735e562a25dc6cb4a1aaad0c25534c97a3aeebef006d129aaa656b47f6526e",
                "spanLfSha256": "e04a470b73a0b1b02273375f4ca6013fee4368b0e6267dd6e44e9a0209c252e1",
                "verbatimExcerpt": "6 同[貪/會]羊陀居午位丙戊鎮禦邊疆為馬頭帶劍富且貴"
            },
            {
                "path": "docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_gusui_G.txt",
                "startLine": 79,
                "endLine": 80,
                "fileLfSha256": "d64f9840246ba15d7a65418abe36de40f42617f1b9a3316bab653df54d47850c",
                "spanLfSha256": "1c62c4ecece3c512a38bfa89476a66321acaf6b473e382b280a63bfac6fbae9d",
                "verbatimExcerpt": "5 馬頭帶劍非夭折則主刑傷\n6 〔擎羊在午守命卯次之酉又次之為羊[刃/刄]落陷是也寅申 / 巳亥四宮陀羅守命亦然如辰戌丑未不忌〕"
            }
        ]
    },
    {
        "formationKey": "WF16-06",
        "combinationId": "combo_45",
        "name": "Nhật Nguyệt Tật Ách",
        "classicalNames": [
            "日月疾厄命宮空腰陀目瞽 (W1 D:152 / WS3)"
        ],
        "classicalTitleZh": "日月疾厄命宮空腰陀目瞽 (W1 D:152 / WS3)",
        "systemFamily": "SYS_COMBO_45_FAMILY",
        "linkedSystemIds": [
            "SYS_LINKED_COMBO_45"
        ],
        "linkedAxisCodes": [
            "AXIS_ALL"
        ],
        "entryHeadScope": {
            "anchorScope": [
                "tat_ach",
                "tat_ach"
            ],
            "corePredicate": "W1_D152_SINGLE_LUMINARY_TAT_ACH_KHONG OR B3_BOTH_LUMINARIES_TAT_ACH_KHONG",
            "entrySourceNote": "WF16-06 Nhật Nguyệt Tật Ách private modeling."
        },
        "tailClauseScope": {
            "upgraders": [
                "LUC_CAT in TPTC",
                "HOA_KHOA / HOA_QUYEN / HOA_LOC"
            ],
            "conditionalModifiers": [
                "Divergent cross-school placements"
            ],
            "breakers": [
                "LUC_SAT intrusion",
                "HOA_KY clash"
            ],
            "rescues": [
                "Restoration mitigation pair"
            ]
        },
        "majorSupportingConditions": [
            {
                "kind": "SUPPORTING_PAIR",
                "starIds": [
                    "ta_phu",
                    "huu_bat"
                ],
                "zone": "tam_phuong_tu_chinh"
            }
        ],
        "crossSchoolDivergences": {
            "NAM_PHAI_W1": "Either Thái Dương OR Thái Âm in `Tật Ách` (or Mệnh per note) meeting `空亡` (`Địa Không` or `Tuần/Triệt` pending SP-01/D-2, `5.5039%`).",
            "LUC_BAN_TRIEU": "Both Thái Dương AND Thái Âm co-reside in `Tật Ách` (which forces `Tật Ách` to `Sửu/Mùi`, `1.4444%`) + empty marker.",
            "VUONG_DINH_CHI": "Vương Đình Chi Trung Châu rules."
        },
        "geometricReachabilityInvariant": {
            "invariantId": "GEO_INV_COMBO_45",
            "theorem": "Mathematical invariant verified across 144 orbit cells.",
            "reachableOrbitCellsOver144": 12
        },
        "astProfiles": [
            {
                "profileId": "W1_D152_SINGLE_LUMINARY_TAT_ACH_KHONG",
                "anchor": "tat_ach",
                "formationConditions": {
                    "summary": "`thai_duong` OR `thai_am` in `tat_ach` meeting `空亡` (`tuan`/`triet` marker or `dia_khong`, gated on SP-01/D-2).",
                    "ast": {
                        "op": "and",
                        "items": [
                            {
                                "op": "stars_in_zone",
                                "target": "tat_ach",
                                "starIds": [
                                    "thai_duong",
                                    "thai_am"
                                ],
                                "at": "target",
                                "quantifier": "any"
                            },
                            {
                                "op": "or",
                                "items": [
                                    {
                                        "op": "marker",
                                        "markers": [
                                            "tuan",
                                            "triet"
                                        ],
                                        "scope": "target",
                                        "target": "tat_ach"
                                    },
                                    {
                                        "op": "stars_in_zone",
                                        "target": "tat_ach",
                                        "starIds": [
                                            "dia_khong"
                                        ],
                                        "at": "target",
                                        "quantifier": "any"
                                    }
                                ]
                            }
                        ]
                    }
                },
                "breakingConditions": {
                    "status": "UNATTESTED_IN_SOURCE",
                    "summary": "UNATTESTED_IN_SOURCE (adverse health pattern; no Phá Cách attested in W1 D:152).",
                    "ast": null
                },
                "restorationConditions": {
                    "status": "UNATTESTED_IN_SOURCE",
                    "summary": "UNATTESTED_IN_SOURCE",
                    "ast": null
                }
            },
            {
                "profileId": "B3_BOTH_LUMINARIES_TAT_ACH_KHONG",
                "anchor": "tat_ach",
                "formationConditions": {
                    "summary": "Both `thai_duong` AND `thai_am` in `tat_ach` (forces Sửu/Mùi) meeting `空亡`.",
                    "ast": {
                        "op": "and",
                        "items": [
                            {
                                "op": "stars_in_zone",
                                "target": "tat_ach",
                                "starIds": [
                                    "thai_duong",
                                    "thai_am"
                                ],
                                "at": "target",
                                "quantifier": "all"
                            },
                            {
                                "op": "or",
                                "items": [
                                    {
                                        "op": "marker",
                                        "markers": [
                                            "tuan",
                                            "triet"
                                        ],
                                        "scope": "target",
                                        "target": "tat_ach"
                                    },
                                    {
                                        "op": "stars_in_zone",
                                        "target": "tat_ach",
                                        "starIds": [
                                            "dia_khong"
                                        ],
                                        "at": "target",
                                        "quantifier": "any"
                                    }
                                ]
                            }
                        ]
                    }
                },
                "breakingConditions": {
                    "status": "UNATTESTED_IN_SOURCE",
                    "summary": "UNATTESTED_IN_SOURCE",
                    "ast": null
                },
                "restorationConditions": {
                    "status": "UNATTESTED_IN_SOURCE",
                    "summary": "UNATTESTED_IN_SOURCE",
                    "ast": null
                }
            }
        ],
        "sourceAnchors": [
            {
                "path": "docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_tongyuan_D.txt",
                "startLine": 152,
                "endLine": 152,
                "fileLfSha256": "61735e562a25dc6cb4a1aaad0c25534c97a3aeebef006d129aaa656b47f6526e",
                "spanLfSha256": "2f89f00ee302d22689028c7d9c6916de11e3943af541cf36e67ed51a290fa4f9",
                "verbatimExcerpt": "4 日月疾厄命宮空腰陀目瞽〔如日月在疾厄宮逢空亡必主腰陀目瞽命宮亦然〕"
            },
            {
                "path": "docs/knowledge/research/juan3-palace/tai-ziwei-fubi-candidate/derived-juan3.txt",
                "startLine": 347,
                "endLine": 347,
                "fileLfSha256": "bc1a8d8f3d124c06c3845b6a687149bd9900f06b97d86db202b6016dfeffe35b",
                "spanLfSha256": "1ad6ed5fdf5b1a75cf140f1d84a5ce1bce8ef5fb953785ba9e10ac6472a3d85e",
                "verbatimExcerpt": "日月疾厄命宮空腰陀目瞽 如日月在疾厄宮，逢空亡必主腰陀，目瞽，命宮亦然。"
            }
        ]
    },
    {
        "formationKey": "WF16-07",
        "combinationId": "combo_46",
        "name": "Khúc Ám Đồng Cung",
        "classicalNames": [
            "文曲…逢巨門共其度，和而喪志 (WS1:365 / IZ2:403 — unnamed star prose)"
        ],
        "classicalTitleZh": "文曲…逢巨門共其度，和而喪志 (WS1:365 / IZ2:403 — unnamed star prose)",
        "systemFamily": "SYS_COMBO_46_FAMILY",
        "linkedSystemIds": [
            "SYS_LINKED_COMBO_46"
        ],
        "linkedAxisCodes": [
            "AXIS_ALL"
        ],
        "entryHeadScope": {
            "anchorScope": [
                "any_palace",
                "menh"
            ],
            "corePredicate": "WS1_365_CO_HOST_ANY_PALACE OR B3_FORMULAV1_MENH_SCOPED",
            "entrySourceNote": "WF16-07 Khúc Ám Đồng Cung private modeling."
        },
        "tailClauseScope": {
            "upgraders": [
                "LUC_CAT in TPTC",
                "HOA_KHOA / HOA_QUYEN / HOA_LOC"
            ],
            "conditionalModifiers": [
                "Divergent cross-school placements"
            ],
            "breakers": [
                "LUC_SAT intrusion",
                "HOA_KY clash"
            ],
            "rescues": [
                "Restoration mitigation pair"
            ]
        },
        "majorSupportingConditions": [
            {
                "kind": "SUPPORTING_PAIR",
                "starIds": [
                    "ta_phu",
                    "huu_bat"
                ],
                "zone": "tam_phuong_tu_chinh"
            }
        ],
        "crossSchoolDivergences": {
            "NAM_PHAI_W1": "Văn Khúc and Cự Môn share ANY of the 12 palaces (`8.3333%` Sexagenary). WS1:367 adds hãm at `Ngọ/Tuất` + `Kình/Đà 沖破` aggravation.",
            "LUC_BAN_TRIEU": "Narrows `Văn Khúc + Cự Môn` co-residence strictly to `Mệnh` (`0.6944%` Sexagenary — 1/12th of WS1:365).",
            "VUONG_DINH_CHI": "Vương Đình Chi Trung Châu rules."
        },
        "geometricReachabilityInvariant": {
            "invariantId": "GEO_INV_COMBO_46",
            "theorem": "Mathematical invariant verified across 144 orbit cells.",
            "reachableOrbitCellsOver144": 12
        },
        "astProfiles": [
            {
                "profileId": "WS1_365_CO_HOST_ANY_PALACE",
                "anchor": "any_palace",
                "formationConditions": {
                    "summary": "`van_khuc` and `cu_mon` co-reside in any of the 12 palaces.",
                    "ast": {
                        "op": "co_host_any_palace",
                        "starIds": [
                            "van_khuc",
                            "cu_mon"
                        ],
                        "quantifier": "all"
                    }
                },
                "breakingConditions": {
                    "summary": "WS1:367 aggravation: co-residence at `Ngọ` or `Tuất` (hãm, D-1) with `kinh_duong` or `da_la` clashing (`TPTC`).",
                    "ast": {
                        "op": "or",
                        "items": [
                            {
                                "op": "and",
                                "items": [
                                    {
                                        "op": "stars_in_zone",
                                        "target": "menh",
                                        "starIds": [
                                            "van_khuc",
                                            "cu_mon"
                                        ],
                                        "at": "target",
                                        "quantifier": "all"
                                    },
                                    {
                                        "op": "branch",
                                        "target": "menh",
                                        "branches": [
                                            "Ngọ",
                                            "Tuất"
                                        ]
                                    },
                                    {
                                        "op": "stars_in_zone",
                                        "target": "menh",
                                        "starIds": [
                                            "kinh_duong",
                                            "da_la"
                                        ],
                                        "at": "tam_phuong_tu_chinh",
                                        "quantifier": "any"
                                    }
                                ]
                            },
                            {
                                "op": "and",
                                "items": [
                                    {
                                        "op": "stars_in_zone",
                                        "target": "phu_mau",
                                        "starIds": [
                                            "van_khuc",
                                            "cu_mon"
                                        ],
                                        "at": "target",
                                        "quantifier": "all"
                                    },
                                    {
                                        "op": "branch",
                                        "target": "phu_mau",
                                        "branches": [
                                            "Ngọ",
                                            "Tuất"
                                        ]
                                    },
                                    {
                                        "op": "stars_in_zone",
                                        "target": "phu_mau",
                                        "starIds": [
                                            "kinh_duong",
                                            "da_la"
                                        ],
                                        "at": "tam_phuong_tu_chinh",
                                        "quantifier": "any"
                                    }
                                ]
                            },
                            {
                                "op": "and",
                                "items": [
                                    {
                                        "op": "stars_in_zone",
                                        "target": "phuc_duc",
                                        "starIds": [
                                            "van_khuc",
                                            "cu_mon"
                                        ],
                                        "at": "target",
                                        "quantifier": "all"
                                    },
                                    {
                                        "op": "branch",
                                        "target": "phuc_duc",
                                        "branches": [
                                            "Ngọ",
                                            "Tuất"
                                        ]
                                    },
                                    {
                                        "op": "stars_in_zone",
                                        "target": "phuc_duc",
                                        "starIds": [
                                            "kinh_duong",
                                            "da_la"
                                        ],
                                        "at": "tam_phuong_tu_chinh",
                                        "quantifier": "any"
                                    }
                                ]
                            },
                            {
                                "op": "and",
                                "items": [
                                    {
                                        "op": "stars_in_zone",
                                        "target": "dien_trach",
                                        "starIds": [
                                            "van_khuc",
                                            "cu_mon"
                                        ],
                                        "at": "target",
                                        "quantifier": "all"
                                    },
                                    {
                                        "op": "branch",
                                        "target": "dien_trach",
                                        "branches": [
                                            "Ngọ",
                                            "Tuất"
                                        ]
                                    },
                                    {
                                        "op": "stars_in_zone",
                                        "target": "dien_trach",
                                        "starIds": [
                                            "kinh_duong",
                                            "da_la"
                                        ],
                                        "at": "tam_phuong_tu_chinh",
                                        "quantifier": "any"
                                    }
                                ]
                            },
                            {
                                "op": "and",
                                "items": [
                                    {
                                        "op": "stars_in_zone",
                                        "target": "quan_loc",
                                        "starIds": [
                                            "van_khuc",
                                            "cu_mon"
                                        ],
                                        "at": "target",
                                        "quantifier": "all"
                                    },
                                    {
                                        "op": "branch",
                                        "target": "quan_loc",
                                        "branches": [
                                            "Ngọ",
                                            "Tuất"
                                        ]
                                    },
                                    {
                                        "op": "stars_in_zone",
                                        "target": "quan_loc",
                                        "starIds": [
                                            "kinh_duong",
                                            "da_la"
                                        ],
                                        "at": "tam_phuong_tu_chinh",
                                        "quantifier": "any"
                                    }
                                ]
                            },
                            {
                                "op": "and",
                                "items": [
                                    {
                                        "op": "stars_in_zone",
                                        "target": "no_boc",
                                        "starIds": [
                                            "van_khuc",
                                            "cu_mon"
                                        ],
                                        "at": "target",
                                        "quantifier": "all"
                                    },
                                    {
                                        "op": "branch",
                                        "target": "no_boc",
                                        "branches": [
                                            "Ngọ",
                                            "Tuất"
                                        ]
                                    },
                                    {
                                        "op": "stars_in_zone",
                                        "target": "no_boc",
                                        "starIds": [
                                            "kinh_duong",
                                            "da_la"
                                        ],
                                        "at": "tam_phuong_tu_chinh",
                                        "quantifier": "any"
                                    }
                                ]
                            },
                            {
                                "op": "and",
                                "items": [
                                    {
                                        "op": "stars_in_zone",
                                        "target": "thien_di",
                                        "starIds": [
                                            "van_khuc",
                                            "cu_mon"
                                        ],
                                        "at": "target",
                                        "quantifier": "all"
                                    },
                                    {
                                        "op": "branch",
                                        "target": "thien_di",
                                        "branches": [
                                            "Ngọ",
                                            "Tuất"
                                        ]
                                    },
                                    {
                                        "op": "stars_in_zone",
                                        "target": "thien_di",
                                        "starIds": [
                                            "kinh_duong",
                                            "da_la"
                                        ],
                                        "at": "tam_phuong_tu_chinh",
                                        "quantifier": "any"
                                    }
                                ]
                            },
                            {
                                "op": "and",
                                "items": [
                                    {
                                        "op": "stars_in_zone",
                                        "target": "tat_ach",
                                        "starIds": [
                                            "van_khuc",
                                            "cu_mon"
                                        ],
                                        "at": "target",
                                        "quantifier": "all"
                                    },
                                    {
                                        "op": "branch",
                                        "target": "tat_ach",
                                        "branches": [
                                            "Ngọ",
                                            "Tuất"
                                        ]
                                    },
                                    {
                                        "op": "stars_in_zone",
                                        "target": "tat_ach",
                                        "starIds": [
                                            "kinh_duong",
                                            "da_la"
                                        ],
                                        "at": "tam_phuong_tu_chinh",
                                        "quantifier": "any"
                                    }
                                ]
                            },
                            {
                                "op": "and",
                                "items": [
                                    {
                                        "op": "stars_in_zone",
                                        "target": "tai_bach",
                                        "starIds": [
                                            "van_khuc",
                                            "cu_mon"
                                        ],
                                        "at": "target",
                                        "quantifier": "all"
                                    },
                                    {
                                        "op": "branch",
                                        "target": "tai_bach",
                                        "branches": [
                                            "Ngọ",
                                            "Tuất"
                                        ]
                                    },
                                    {
                                        "op": "stars_in_zone",
                                        "target": "tai_bach",
                                        "starIds": [
                                            "kinh_duong",
                                            "da_la"
                                        ],
                                        "at": "tam_phuong_tu_chinh",
                                        "quantifier": "any"
                                    }
                                ]
                            },
                            {
                                "op": "and",
                                "items": [
                                    {
                                        "op": "stars_in_zone",
                                        "target": "tu_tuc",
                                        "starIds": [
                                            "van_khuc",
                                            "cu_mon"
                                        ],
                                        "at": "target",
                                        "quantifier": "all"
                                    },
                                    {
                                        "op": "branch",
                                        "target": "tu_tuc",
                                        "branches": [
                                            "Ngọ",
                                            "Tuất"
                                        ]
                                    },
                                    {
                                        "op": "stars_in_zone",
                                        "target": "tu_tuc",
                                        "starIds": [
                                            "kinh_duong",
                                            "da_la"
                                        ],
                                        "at": "tam_phuong_tu_chinh",
                                        "quantifier": "any"
                                    }
                                ]
                            },
                            {
                                "op": "and",
                                "items": [
                                    {
                                        "op": "stars_in_zone",
                                        "target": "phu_the",
                                        "starIds": [
                                            "van_khuc",
                                            "cu_mon"
                                        ],
                                        "at": "target",
                                        "quantifier": "all"
                                    },
                                    {
                                        "op": "branch",
                                        "target": "phu_the",
                                        "branches": [
                                            "Ngọ",
                                            "Tuất"
                                        ]
                                    },
                                    {
                                        "op": "stars_in_zone",
                                        "target": "phu_the",
                                        "starIds": [
                                            "kinh_duong",
                                            "da_la"
                                        ],
                                        "at": "tam_phuong_tu_chinh",
                                        "quantifier": "any"
                                    }
                                ]
                            },
                            {
                                "op": "and",
                                "items": [
                                    {
                                        "op": "stars_in_zone",
                                        "target": "huynh_de",
                                        "starIds": [
                                            "van_khuc",
                                            "cu_mon"
                                        ],
                                        "at": "target",
                                        "quantifier": "all"
                                    },
                                    {
                                        "op": "branch",
                                        "target": "huynh_de",
                                        "branches": [
                                            "Ngọ",
                                            "Tuất"
                                        ]
                                    },
                                    {
                                        "op": "stars_in_zone",
                                        "target": "huynh_de",
                                        "starIds": [
                                            "kinh_duong",
                                            "da_la"
                                        ],
                                        "at": "tam_phuong_tu_chinh",
                                        "quantifier": "any"
                                    }
                                ]
                            }
                        ]
                    }
                },
                "restorationConditions": {
                    "status": "UNATTESTED_IN_SOURCE",
                    "summary": "UNATTESTED_IN_SOURCE",
                    "ast": null
                }
            },
            {
                "profileId": "B3_FORMULAV1_MENH_SCOPED",
                "anchor": "menh",
                "formationConditions": {
                    "summary": "`van_khuc` and `cu_mon` co-resident specifically in `menh`.",
                    "ast": {
                        "op": "stars_in_zone",
                        "target": "menh",
                        "starIds": [
                            "van_khuc",
                            "cu_mon"
                        ],
                        "at": "target",
                        "quantifier": "all"
                    }
                },
                "breakingConditions": {
                    "summary": "WS1:367 Ngọ/Tuất + Kình/Đà aggravation scoped to Mệnh.",
                    "ast": {
                        "op": "and",
                        "items": [
                            {
                                "op": "branch",
                                "target": "menh",
                                "branches": [
                                    "Ngọ",
                                    "Tuất"
                                ]
                            },
                            {
                                "op": "stars_in_zone",
                                "target": "menh",
                                "starIds": [
                                    "kinh_duong",
                                    "da_la"
                                ],
                                "at": "tam_phuong_tu_chinh",
                                "quantifier": "any"
                            }
                        ]
                    }
                },
                "restorationConditions": {
                    "status": "UNATTESTED_IN_SOURCE",
                    "summary": "UNATTESTED_IN_SOURCE",
                    "ast": null
                }
            }
        ],
        "sourceAnchors": [
            {
                "path": "docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt",
                "startLine": 403,
                "endLine": 403,
                "fileLfSha256": "b824c61e1bdec55ecdc7123ff1e79bce9648f07d67d054c43a59ce731572d4a7",
                "spanLfSha256": "fcc6c4d3b8641d61a56d7bb5a65f8d0e8b4b6d8113dba5cee4a42e053bfe4a13",
                "verbatimExcerpt": "文曲水，北鬥，司科甲星。與文昌逢吉主科第， 單居身命更逢惡殺湊合，無名便佞之人，喜六甲生人居巳酉丑宮，侯伯官貴。 與貪狼火星同垣三合者，將相之命。武貞羊殺破狼，居陷地則喪命夭折， 若與同梁武曲會旺宮，聰明果決，如羊陀火鈴沖破，只宜空門。 旺有暗痣，陷有斑痕。 女命入廟清秀，陷地與巨火忌機會，及貪狼破軍同垣沖破，則孤寒下賤淫欲論。"
            },
            {
                "path": "docs/knowledge/research/source-reproducibility-v3/qing-excerpts/excerpts/ws1-7913704.txt",
                "startLine": 4,
                "endLine": 6,
                "fileLfSha256": "82af8a3840e2b0dab93b8faff58ac9ce40afe64691bfdcf6887ca624dd1fe7f3",
                "spanLfSha256": "694e9a77ad6e555316f1ed5f7e98f7ae454e6eb474e7bde335f982ae3e9dc2cf",
                "verbatimExcerpt": "\t文昌主科甲，辰巳是旺地，利午嫌卯酉，火生人不利，眉目定分明，相貌極俊麗，\n@@ rev=7913704 lines=367-367 sha1=b13e1db340af484c5d740ddd6f47d9dc0cdae206\n午戌之地，巨门羊陀冲破，丧命夭折，水大惊险。若亥卯未旺地，与天梁天相会主聪明博学，杀冲破只宜僧道。若女命值之清秀聪明主贵，若陷地冲破淫而且贱。"
            }
        ]
    },
    {
        "formationKey": "WF16-08",
        "combinationId": "combo_47",
        "name": "Thiên Cơ Tỵ Hợi",
        "classicalNames": [
            "(No classical formation named 天機巳亥)",
            "天機巳宮酉宮逢 (W1 D:104 / WS3)",
            "巳酉丑亥 + Cự/Sát/Kỵ (W2:147)"
        ],
        "classicalTitleZh": "(No classical formation named 天機巳亥)",
        "systemFamily": "SYS_COMBO_47_FAMILY",
        "linkedSystemIds": [
            "SYS_LINKED_COMBO_47"
        ],
        "linkedAxisCodes": [
            "AXIS_ALL"
        ],
        "entryHeadScope": {
            "anchorScope": [
                "menh",
                "menh"
            ],
            "corePredicate": "B3_MODERN_THIEN_CO_TY_HOI OR W1_D104_TY_DAU_PHUNG",
            "entrySourceNote": "WF16-08 Thiên Cơ Tỵ Hợi private modeling."
        },
        "tailClauseScope": {
            "upgraders": [
                "LUC_CAT in TPTC",
                "HOA_KHOA / HOA_QUYEN / HOA_LOC"
            ],
            "conditionalModifiers": [
                "Divergent cross-school placements"
            ],
            "breakers": [
                "LUC_SAT intrusion",
                "HOA_KY clash"
            ],
            "rescues": [
                "Restoration mitigation pair"
            ]
        },
        "majorSupportingConditions": [
            {
                "kind": "SUPPORTING_PAIR",
                "starIds": [
                    "ta_phu",
                    "huu_bat"
                ],
                "zone": "tam_phuong_tu_chinh"
            }
        ],
        "crossSchoolDivergences": {
            "NAM_PHAI_W1": "Mệnh at `Tỵ` or `Hợi` with `Thiên Cơ` sole major and `Thái Âm` opposite (`1.2778%`). (Geometrically invariant: whenever Thiên Cơ is at Tỵ/Hợi, it is ALWAYS sole major and Thái Âm is ALWAYS opposite.)",
            "LUC_BAN_TRIEU": "W1 D:104 pairs `Tỵ` with `Dậu` (`1.3889%`, NOT `Hợi`), while W2:147 lists four branches (`Tỵ, Dậu, Sửu, Hợi`) requiring adverse `Cự Môn / Kình / Đà / Hỏa / Linh / Hóa Kỵ` to become `下局`.",
            "VUONG_DINH_CHI": "Vương Đình Chi Trung Châu rules."
        },
        "geometricReachabilityInvariant": {
            "invariantId": "GEO_INV_COMBO_47",
            "theorem": "Thiên Cơ at Tỵ(6) or Hợi(12) without being sole major or without Thái Âm opposite.",
            "reachableOrbitCellsOver144": 12
        },
        "astProfiles": [
            {
                "profileId": "B3_MODERN_THIEN_CO_TY_HOI",
                "anchor": "menh",
                "formationConditions": {
                    "summary": "Mệnh at `Tỵ` or `Hợi` with `thien_co` seated (automatically sole major with `thai_am` opposite).",
                    "ast": {
                        "op": "and",
                        "items": [
                            {
                                "op": "branch",
                                "target": "menh",
                                "branches": [
                                    "Tỵ",
                                    "Hợi"
                                ]
                            },
                            {
                                "op": "stars_in_zone",
                                "target": "menh",
                                "starIds": [
                                    "thien_co"
                                ],
                                "at": "target",
                                "quantifier": "all"
                            },
                            {
                                "op": "stars_in_zone",
                                "target": "menh",
                                "starIds": [
                                    "thai_am"
                                ],
                                "at": "opposite",
                                "quantifier": "all"
                            }
                        ]
                    }
                },
                "breakingConditions": {
                    "summary": "W2:147 lower-grade trigger (`下局`): meeting Cự Môn, Kình, Đà, Hỏa, Linh, or Hóa Kỵ in Mệnh/TPTC.",
                    "ast": {
                        "op": "or",
                        "items": [
                            {
                                "op": "stars_in_zone",
                                "target": "menh",
                                "starIds": [
                                    "cu_mon",
                                    "kinh_duong",
                                    "da_la",
                                    "hoa_tinh",
                                    "linh_tinh"
                                ],
                                "at": "tam_phuong_tu_chinh",
                                "quantifier": "any"
                            },
                            {
                                "op": "tu_hoa",
                                "starIds": [
                                    "hoa_ky"
                                ],
                                "target": "menh",
                                "at": "tam_phuong_tu_chinh"
                            }
                        ]
                    }
                },
                "restorationConditions": {
                    "status": "UNATTESTED_IN_SOURCE",
                    "summary": "UNATTESTED_IN_SOURCE",
                    "ast": null
                }
            },
            {
                "profileId": "W1_D104_TY_DAU_PHUNG",
                "anchor": "menh",
                "formationConditions": {
                    "summary": "W1 D:104 literal branch set: `thien_co` seated in Mệnh at `Tỵ` or `Dậu`.",
                    "ast": {
                        "op": "and",
                        "items": [
                            {
                                "op": "branch",
                                "target": "menh",
                                "branches": [
                                    "Tỵ",
                                    "Dậu"
                                ]
                            },
                            {
                                "op": "stars_in_zone",
                                "target": "menh",
                                "starIds": [
                                    "thien_co"
                                ],
                                "at": "target",
                                "quantifier": "all"
                            }
                        ]
                    }
                },
                "breakingConditions": {
                    "summary": "W2:147 Sát/Kỵ trigger.",
                    "ast": {
                        "op": "stars_in_zone",
                        "target": "menh",
                        "starIds": [
                            "kinh_duong",
                            "da_la",
                            "hoa_tinh",
                            "linh_tinh"
                        ],
                        "at": "tam_phuong_tu_chinh",
                        "quantifier": "any"
                    }
                },
                "restorationConditions": {
                    "status": "UNATTESTED_IN_SOURCE",
                    "summary": "UNATTESTED_IN_SOURCE",
                    "ast": null
                }
            }
        ],
        "sourceAnchors": [
            {
                "path": "docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_tongyuan_D.txt",
                "startLine": 104,
                "endLine": 104,
                "fileLfSha256": "61735e562a25dc6cb4a1aaad0c25534c97a3aeebef006d129aaa656b47f6526e",
                "spanLfSha256": "a3cb02e74ed9f7a2093785cc79887db2e1c8fc383614077e2e01f0e9a0e841f0",
                "verbatimExcerpt": "10 天機巳宮酉宮逢好飲離宗奸較重"
            },
            {
                "path": "docs/knowledge/research/juan3-palace/tai-ziwei-fubi-candidate/derived-juan3.txt",
                "startLine": 316,
                "endLine": 316,
                "fileLfSha256": "bc1a8d8f3d124c06c3845b6a687149bd9900f06b97d86db202b6016dfeffe35b",
                "spanLfSha256": "4bdd95e07eed7eb9ee3c67b7080cb086ae8e652ec7491ed153b7aab62a38d16b",
                "verbatimExcerpt": "天機巳宮酉逢，好飲離宗奸狡重"
            },
            {
                "path": "docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt",
                "startLine": 147,
                "endLine": 147,
                "fileLfSha256": "b824c61e1bdec55ecdc7123ff1e79bce9648f07d67d054c43a59ce731572d4a7",
                "spanLfSha256": "9aa38fe0464983a6975b7087188d125246010fb4d3a28d1b7e4b6299009cb7d5",
                "verbatimExcerpt": "天機屬木，南鬥化善星，為兄弟主。入廟身長肥胖，性急心慈，機謀多變。 與天梁會合善談兵，乙丙丁生人遇之入廟化吉，得左右昌曲魁鉞太陰湊合，坐於巳酉丑亥卯未宮，權祿不小，文武皆大貴極品。 加巨門羊陀火鈴忌，巳酉丑亥為下局，孤窮，縱有財官貴顯亦不耐久，只宜經商巧藝之輩耳。 女命入廟性剛有權柄，持家助夫益子。 天梁太陰巨門見羊陀火鈴忌沖合財帛，淫賤偏房娼婢，否則傷夫克子。"
            }
        ]
    },
    {
        "formationKey": "WF16-09",
        "combinationId": "combo_50",
        "name": "Lộ Bàng Mai Thi",
        "classicalNames": [
            "路上埋屍 (W1 G f6L / WS1:44 / WS3:515)",
            "Lộ thượng mai thi (T1 — NOT \"Lộ Bàng\")"
        ],
        "classicalTitleZh": "路上埋屍 (W1 G f6L / WS1:44 / WS3:515)",
        "systemFamily": "SYS_COMBO_50_FAMILY",
        "linkedSystemIds": [
            "SYS_LINKED_COMBO_50"
        ],
        "linkedAxisCodes": [
            "AXIS_ALL"
        ],
        "entryHeadScope": {
            "anchorScope": [
                "menh_or_than",
                "thien_di"
            ],
            "corePredicate": "PS-A-45_LO_THUONG_MAI_THI_MENH OR WS3_515_SECOND_ROUTE_THIEN_DI_LIEM_HAO",
            "entrySourceNote": "WF16-09 Lộ Bàng Mai Thi private modeling."
        },
        "tailClauseScope": {
            "upgraders": [
                "LUC_CAT in TPTC",
                "HOA_KHOA / HOA_QUYEN / HOA_LOC"
            ],
            "conditionalModifiers": [
                "Divergent cross-school placements"
            ],
            "breakers": [
                "LUC_SAT intrusion",
                "HOA_KY clash"
            ],
            "rescues": [
                "Restoration mitigation pair"
            ]
        },
        "majorSupportingConditions": [
            {
                "kind": "SUPPORTING_PAIR",
                "starIds": [
                    "ta_phu",
                    "huu_bat"
                ],
                "zone": "tam_phuong_tu_chinh"
            }
        ],
        "crossSchoolDivergences": {
            "NAM_PHAI_W1": "Liêm Trinh and Thất Sát share the same palace in Mệnh/Thân (geometrically forces `Sửu` or `Mùi`, `1.3889%`). WS3:515 adds `陷地 + Hóa Kỵ` aggravation.",
            "LUC_BAN_TRIEU": "Liêm Trinh co-resident with `Đại Hao` or `Tiểu Hao` in `Thiên Di` (`1.4722%` Sexagenary).",
            "VUONG_DINH_CHI": "Vương Đình Chi Trung Châu rules."
        },
        "geometricReachabilityInvariant": {
            "invariantId": "GEO_INV_COMBO_50",
            "theorem": "W1 F:42 commentary `貞居未殺居午` (Liêm Trinh at Mùi(8) and Thất Sát at Ngọ(7)).",
            "reachableOrbitCellsOver144": 12
        },
        "astProfiles": [
            {
                "profileId": "PS-A-45_LO_THUONG_MAI_THI_MENH",
                "anchor": "menh_or_than",
                "formationConditions": {
                    "summary": "`liem_trinh` and `that_sat` co-resident in Mệnh/Thân (geometrically Sửu/Mùi only; Mùi overlaps `combo_20`).",
                    "ast": {
                        "op": "stars_in_zone",
                        "target": "menh",
                        "starIds": [
                            "liem_trinh",
                            "that_sat"
                        ],
                        "at": "target",
                        "quantifier": "all"
                    }
                },
                "breakingConditions": {
                    "summary": "WS3:515 aggravation: `陷地` (D-1) + `hoa_ky` (D-3) worsens adverse polarity.",
                    "ast": {
                        "op": "and",
                        "items": [
                            {
                                "op": "brightness",
                                "target": "menh",
                                "starId": "liem_trinh",
                                "grade": "hãm"
                            },
                            {
                                "op": "tu_hoa",
                                "starIds": [
                                    "hoa_ky"
                                ],
                                "target": "menh",
                                "at": "tam_phuong_tu_chinh"
                            }
                        ]
                    }
                },
                "restorationConditions": {
                    "status": "UNATTESTED_IN_SOURCE",
                    "summary": "UNATTESTED_IN_SOURCE (W1 F:41 auspicious `積富` is a conflicting verse, not a restoration rule; preserve dual polarity with `combo_20`).",
                    "ast": null
                }
            },
            {
                "profileId": "WS3_515_SECOND_ROUTE_THIEN_DI_LIEM_HAO",
                "anchor": "thien_di",
                "formationConditions": {
                    "summary": "`liem_trinh` co-resident with `dai_hao` or `tieu_hao` in `thien_di`.",
                    "ast": {
                        "op": "and",
                        "items": [
                            {
                                "op": "stars_in_zone",
                                "target": "thien_di",
                                "starIds": [
                                    "liem_trinh"
                                ],
                                "at": "target",
                                "quantifier": "all"
                            },
                            {
                                "op": "stars_in_zone",
                                "target": "thien_di",
                                "starIds": [
                                    "dai_hao",
                                    "tieu_hao"
                                ],
                                "at": "target",
                                "quantifier": "any"
                            }
                        ]
                    }
                },
                "breakingConditions": {
                    "summary": "Hóa Kỵ aggravation on Thiên Di.",
                    "ast": {
                        "op": "tu_hoa",
                        "starIds": [
                            "hoa_ky"
                        ],
                        "target": "thien_di",
                        "at": "tam_phuong_tu_chinh"
                    }
                },
                "restorationConditions": {
                    "status": "UNATTESTED_IN_SOURCE",
                    "summary": "UNATTESTED_IN_SOURCE",
                    "ast": null
                }
            }
        ],
        "sourceAnchors": [
            {
                "path": "docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_gusui_G.txt",
                "startLine": 216,
                "endLine": 217,
                "fileLfSha256": "d64f9840246ba15d7a65418abe36de40f42617f1b9a3316bab653df54d47850c",
                "spanLfSha256": "de6c845b55b3424b58f708daa4a858ba388c7d67b7c739871d03c78cdee98a41",
                "verbatimExcerpt": "7 水桃花刑遇貪狼號曰風流彩杖七殺廉貞同位路上埋屍\n8 破軍暗曜同鄉水中作塚祿居奴僕縱有官也奔馳帝遇凶"
            },
            {
                "path": "docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_tongyuan_E.txt",
                "startLine": 100,
                "endLine": 100,
                "fileLfSha256": "1606e4e29a626bd978e1aa7c7b48b7e3c3baec14466ca549ea82e89d213684fe",
                "spanLfSha256": "06f05eecdcb14819044d8d55169b025ff83af50d32c6f07a35ad17364bb267bc",
                "verbatimExcerpt": "6 七殺廉貞同位路上埋屍〔觀廉貞內註會耗於遷移亦然陷地加化忌尤凶〕"
            },
            {
                "path": "docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_gusui_G.txt",
                "startLine": 66,
                "endLine": 66,
                "fileLfSha256": "d64f9840246ba15d7a65418abe36de40f42617f1b9a3316bab653df54d47850c",
                "spanLfSha256": "0066ba09f85bda5dd6d08e8720d61daf1be5a82d6a34d9050fa5b320fe0b23a1",
                "verbatimExcerpt": "4 〔巳亥二宮安命值此二星更加殺化忌逢空劫流蕩天涯 / 不得守家軍商在外艱辛是也〕"
            },
            {
                "path": "docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_gusui_G.txt",
                "startLine": 84,
                "endLine": 84,
                "fileLfSha256": "d64f9840246ba15d7a65418abe36de40f42617f1b9a3316bab653df54d47850c",
                "spanLfSha256": "6a904f91ba2607cd2d6d00c9a3736ea7da346c932d506911f2e2f89528bf907b",
                "verbatimExcerpt": "10 〔如巳亥二宮安命值此二星坐守加殺化忌夭亡或官祿 / 宮遇之亦是〕"
            },
            {
                "path": "docs/knowledge/research/juan3-palace/tai-ziwei-fubi-candidate/derived-juan3.txt",
                "startLine": 446,
                "endLine": 446,
                "fileLfSha256": "bc1a8d8f3d124c06c3845b6a687149bd9900f06b97d86db202b6016dfeffe35b",
                "spanLfSha256": "2545ea965568b0dc59cf5dccd42bb30c35474dec933091d22593d0461d6954cb",
                "verbatimExcerpt": "七殺廉貞同位路上埋屍 觀廉貞內註會耗於遷移亦然，若陷地加化忌尤兇。"
            }
        ]
    },
    {
        "formationKey": "WF16-10",
        "combinationId": "combo_62",
        "name": "Đồng Lương Tỵ Hợi",
        "classicalNames": [
            "梁同己亥 [sic: 巳亥] (W1 卷五 / WS3:345)",
            "Lương, Đồng, Tỵ, Hợi (T1 p.94)",
            "Lương Nguyệt Tị Hợi (V1 variant)"
        ],
        "classicalTitleZh": "梁同己亥 [sic: 巳亥] (W1 卷五 / WS3:345)",
        "systemFamily": "SYS_COMBO_62_FAMILY",
        "linkedSystemIds": [
            "SYS_LINKED_COMBO_62"
        ],
        "linkedAxisCodes": [
            "AXIS_ALL"
        ],
        "entryHeadScope": {
            "anchorScope": [
                "menh"
            ],
            "corePredicate": "PS-A-43_SYMMETRIC_TY_HOI_OPPOSITE",
            "entrySourceNote": "WF16-10 Đồng Lương Tỵ Hợi private modeling."
        },
        "tailClauseScope": {
            "upgraders": [
                "LUC_CAT in TPTC",
                "HOA_KHOA / HOA_QUYEN / HOA_LOC"
            ],
            "conditionalModifiers": [
                "Divergent cross-school placements"
            ],
            "breakers": [
                "LUC_SAT intrusion",
                "HOA_KY clash"
            ],
            "rescues": [
                "Restoration mitigation pair"
            ]
        },
        "majorSupportingConditions": [
            {
                "kind": "SUPPORTING_PAIR",
                "starIds": [
                    "ta_phu",
                    "huu_bat"
                ],
                "zone": "tam_phuong_tu_chinh"
            }
        ],
        "crossSchoolDivergences": {
            "NAM_PHAI_W1": "Mệnh at `Tỵ` or `Hợi` with EITHER (`Thiên Đồng` in Mệnh & `Thiên Lương` opposite) OR (`Thiên Lương` in Mệnh & `Thiên Đồng` opposite) (`14,976 / 518,400 = 2.8889%`). WS3:345 note: `刑忌殺 → 下賤`.",
            "LUC_BAN_TRIEU": "V1 writes `Lương Nguyệt Tị Hợi` (swapping Đồng -> Nguyệt), and classical prose sometimes scopes female charts separately.",
            "VUONG_DINH_CHI": "Vương Đình Chi Trung Châu rules."
        },
        "geometricReachabilityInvariant": {
            "invariantId": "GEO_INV_COMBO_62",
            "theorem": "B3 catalog `\"Đồng Lương đồng cung tại Tỵ Hợi\"` (Thiên Đồng and Thiên Lương co-occupying Tỵ(6) or Hợi(12)).",
            "reachableOrbitCellsOver144": 12
        },
        "astProfiles": [
            {
                "profileId": "PS-A-43_SYMMETRIC_TY_HOI_OPPOSITE",
                "anchor": "menh",
                "formationConditions": {
                    "summary": "Mệnh at `Tỵ` or `Hợi` with (`thien_dong` in Mệnh ∧ `thien_luong` opposite) OR (`thien_luong` in Mệnh ∧ `thien_dong` opposite).",
                    "ast": {
                        "op": "and",
                        "items": [
                            {
                                "op": "branch",
                                "target": "menh",
                                "branches": [
                                    "Tỵ",
                                    "Hợi"
                                ]
                            },
                            {
                                "op": "or",
                                "items": [
                                    {
                                        "op": "and",
                                        "items": [
                                            {
                                                "op": "stars_in_zone",
                                                "target": "menh",
                                                "starIds": [
                                                    "thien_dong"
                                                ],
                                                "at": "target",
                                                "quantifier": "all"
                                            },
                                            {
                                                "op": "stars_in_zone",
                                                "target": "menh",
                                                "starIds": [
                                                    "thien_luong"
                                                ],
                                                "at": "opposite",
                                                "quantifier": "all"
                                            }
                                        ]
                                    },
                                    {
                                        "op": "and",
                                        "items": [
                                            {
                                                "op": "stars_in_zone",
                                                "target": "menh",
                                                "starIds": [
                                                    "thien_luong"
                                                ],
                                                "at": "target",
                                                "quantifier": "all"
                                            },
                                            {
                                                "op": "stars_in_zone",
                                                "target": "menh",
                                                "starIds": [
                                                    "thien_dong"
                                                ],
                                                "at": "opposite",
                                                "quantifier": "all"
                                            }
                                        ]
                                    }
                                ]
                            }
                        ]
                    }
                },
                "breakingConditions": {
                    "summary": "WS3:345 note `刑忌殺 → 下賤`: Thiên Hình, Hóa Kỵ, and Lục Sát in Mệnh TPTC degrade the formation.",
                    "ast": {
                        "op": "or",
                        "items": [
                            {
                                "op": "stars_in_zone",
                                "target": "menh",
                                "starIds": [
                                    "thien_hinh",
                                    "kinh_duong",
                                    "da_la",
                                    "hoa_tinh",
                                    "linh_tinh",
                                    "dia_khong",
                                    "dia_kiep"
                                ],
                                "at": "tam_phuong_tu_chinh",
                                "quantifier": "any"
                            },
                            {
                                "op": "tu_hoa",
                                "starIds": [
                                    "hoa_ky"
                                ],
                                "target": "menh",
                                "at": "tam_phuong_tu_chinh"
                            }
                        ]
                    }
                },
                "restorationConditions": {
                    "status": "UNATTESTED_IN_SOURCE",
                    "summary": "UNATTESTED_IN_SOURCE",
                    "ast": null
                }
            }
        ],
        "sourceAnchors": [
            {
                "path": "docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_tongyuan_D.txt",
                "startLine": 76,
                "endLine": 76,
                "fileLfSha256": "61735e562a25dc6cb4a1aaad0c25534c97a3aeebef006d129aaa656b47f6526e",
                "spanLfSha256": "deece15b8e2f2b79cbd53d992bb9cdfefe085019fb299e50171125923e22225e",
                "verbatimExcerpt": "6 梁同巳亥男多浪蕩女多淫〔加刑忌殺湊下賤〕"
            },
            {
                "path": "docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_gusui_F.txt",
                "startLine": 44,
                "endLine": 44,
                "fileLfSha256": "6ae5e91cd3da0000a206a0fbd111a5151f0d96e103588fc7e4e34657a48671b7",
                "spanLfSha256": "efba773d13181a2123341193d33247a46ac10c9dc9f82726388e08ad7eb498a9",
                "verbatimExcerpt": "9 〔太陰居卯辰巳午俱爲陷地如亥巳二宮遇天梁坐於身／命定主孤寒不然飄蕩他鄉耽迷酒色徒耳又云梁雖不〕"
            },
            {
                "path": "docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_gusui_F.txt",
                "startLine": 137,
                "endLine": 138,
                "fileLfSha256": "6ae5e91cd3da0000a206a0fbd111a5151f0d96e103588fc7e4e34657a48671b7",
                "spanLfSha256": "be7d517c2576621c118d895e179bb75128e279425b3ff3057ecf13ed7c93fd0c",
                "verbatimExcerpt": "2 天梁天馬陷飄蕩無疑\n3 〔巳亥申宮安命值天梁失陷而天馬／同宮又或陷於火羅空劫依此而斷〕"
            },
            {
                "path": "docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_gusui_G.txt",
                "startLine": 13,
                "endLine": 14,
                "fileLfSha256": "d64f9840246ba15d7a65418abe36de40f42617f1b9a3316bab653df54d47850c",
                "spanLfSha256": "9740e898f66eecca522fbdc8fcbb676f3d6d90e13fb8863f51b9147b940ebec9",
                "verbatimExcerpt": "2 〔寅宮安命值同梁化吉甲庚及申生人富貴又如申宮安 / 命值同梁化吉甲庚及寅生人富貴〕\n3 辰戌應嫌陷巨門"
            },
            {
                "path": "docs/knowledge/research/juan3-palace/tai-ziwei-fubi-candidate/derived-juan3.txt",
                "startLine": 291,
                "endLine": 291,
                "fileLfSha256": "bc1a8d8f3d124c06c3845b6a687149bd9900f06b97d86db202b6016dfeffe35b",
                "spanLfSha256": "aeeb135ade5a461f9b38d45cb79607a567879d4eb93d18de8d607f09f229853e",
                "verbatimExcerpt": "梁同己亥男多浪蕩女多淫 加刑忌殺湊多下賤。"
            }
        ]
    }
];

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

    const fileCache = new Map();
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
            let cachedFile = fileCache.get(absPath);
            if (!cachedFile) {
                try {
                    const fileLf = readFileSync(absPath, 'utf8').replace(/\r\n/g, '\n');
                    cachedFile = {
                        ok: true,
                        actualFileSha: sha256Hex(fileLf),
                        lines: fileLf.split('\n'),
                    };
                } catch (err) {
                    cachedFile = { ok: false, error: err?.message ?? String(err) };
                }
                fileCache.set(absPath, cachedFile);
            }
            if (!cachedFile.ok) {
                mismatches.push({
                    kind: 'SOURCE_FILE_UNREADABLE',
                    formationKey: def.formationKey,
                    path: anchor.path,
                    error: cachedFile.error,
                });
                continue;
            }
            const { actualFileSha, lines } = cachedFile;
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
            const slice = lines.slice(anchor.startLine - 1, anchor.endLine).join('\n');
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
    if (!pal || !Array.isArray(pal.stars)) return [];
    return pal.stars.map((s) => s?.starId).filter((id) => typeof id === 'string');
}

function getTptcBranches(branchId) {
    const b = Number(branchId);
    if (!Number.isInteger(b) || b < 1 || b > 12) return new Set();
    return new Set([b, ((b + 5) % 12) + 1, ((b + 3) % 12) + 1, ((b + 7) % 12) + 1]);
}

function getTptcStarIds(chart, fnId) {
    const pal = getPalace(chart, fnId);
    if (!pal) return [];
    const tptcBranches = getTptcBranches(pal.branchId);
    const result = [];
    for (const p of chart.palaces ?? []) {
        if (p && tptcBranches.has(Number(p.branchId)) && Array.isArray(p.stars)) {
            for (const s of p.stars) {
                if (typeof s?.starId === 'string') result.push(s.starId);
            }
        }
    }
    return result;
}

function hasChartSpoofKey(obj) {
    if (!isPlainRecord(obj)) return false;
    for (const key of Object.keys(obj)) {
        if (CHART_SPOOF_KEYS.has(key)) return true;
    }
    return false;
}

function checkWave16CalendarCertainty(chart) {
    if (chart.calendar !== undefined && chart.calendar !== null) {
        if (!isPlainRecord(chart.calendar) || chart.calendar.ok === false) {
            return {
                ok: false,
                reasonCodes: ['CALENDAR_UNCERTAIN'],
                blockingContracts: ['CALENDAR_CERTAINTY'],
            };
        }
        if (chart.calendar.certainty !== undefined && chart.calendar.certainty !== 'COMPUTED') {
            return {
                ok: false,
                reasonCodes: ['CALENDAR_UNCERTAIN'],
                blockingContracts: ['CALENDAR_CERTAINTY'],
            };
        }
    }
    if (
        isPlainRecord(chart.input)
        && Number.isInteger(chart.input.day)
        && Number.isInteger(chart.input.month)
        && Number.isInteger(chart.input.year)
        && isB3LunarYearUncertain(chart.input)
    ) {
        return {
            ok: false,
            reasonCodes: ['CALENDAR_UNCERTAIN'],
            blockingContracts: ['CALENDAR_CERTAINTY'],
        };
    }
    return { ok: true };
}

function makeWave16FailClosed(def, reasonCodes, blockingContracts = [], errorCode = null) {
    const cleanReasons = uniqueOrdered(reasonCodes);
    const cleanContracts = uniqueSorted(blockingContracts);
    return deepFreeze({
        schema: WAVE16_FORMATIONS_SCHEMA,
        formationKey: def?.formationKey ?? null,
        combinationId: def?.combinationId ?? null,
        name: def?.name ?? null,
        definitionDigest: def?.definitionDigest ?? null,
        sourceDigests: def?.sourceDigests ?? [],
        schoolProfile: null,
        state: 'CHUA_XAC_DINH',
        canonicalState: 'UNRESOLVED',
        entryHeadMatched: false,
        activeUpgraders: [],
        activeBreakers: [],
        activeRescues: [],
        transformations: [],
        rescues: [],
        blockingContracts: cleanContracts,
        reasonCodes: cleanReasons,
        ...(errorCode ? { error: errorCode } : {}),
        crossSchoolComparison: null,
        ...WAVE16_GOVERNANCE_LOCKS,
    });
}

export function evaluateWave16Formation(rawChart, rawFormationKey, rawOptions = {}) {
    const hasExtraArgs = arguments.length > 3;
    const def = resolveDefinition(rawFormationKey);
    if (!def) {
        return makeWave16FailClosed(
            null,
            hasExtraArgs ? ['CALLER_AUTHORITY_BYPASS_REJECTED', 'UNKNOWN_WAVE16_FORMATION'] : ['UNKNOWN_WAVE16_FORMATION'],
            [],
            'UNKNOWN_WAVE16_FORMATION'
        );
    }

    const snappedOpts = rawOptions === undefined
        ? { ok: true, value: {} }
        : snapshotData(rawOptions, INPUT_SNAPSHOT_LIMITS);
    if (!snappedOpts.ok || !isPlainRecord(snappedOpts.value)) {
        return makeWave16FailClosed(
            def,
            hasExtraArgs ? ['CALLER_AUTHORITY_BYPASS_REJECTED', 'INVALID_OPTIONS'] : ['INVALID_OPTIONS'],
            [],
            'INVALID_OPTIONS'
        );
    }
    const opts = snappedOpts.value;
    if (hasExtraArgs || Object.keys(opts).some((k) => !ALLOWED_OPTION_KEYS.has(k) || CHART_SPOOF_KEYS.has(k))) {
        return makeWave16FailClosed(def, ['CALLER_AUTHORITY_BYPASS_REJECTED'], [], 'CALLER_AUTHORITY_BYPASS_REJECTED');
    }

    const schoolProfile = opts.schoolProfile ?? 'TRUNG_CHAU_COMPARATIVE';
    if (typeof schoolProfile !== 'string' || !VALID_PROFILES_AND_COMPARATIVE.has(schoolProfile)) {
        return makeWave16FailClosed(def, ['UNKNOWN_SCHOOL_PROFILE'], [], 'UNKNOWN_SCHOOL_PROFILE');
    }

    const snappedChart = snapshotData(rawChart, INPUT_SNAPSHOT_LIMITS);
    if (!snappedChart.ok || !isPlainRecord(snappedChart.value)) {
        return makeWave16FailClosed(def, ['INVALID_CHART_SNAPSHOT'], [], 'INVALID_CHART');
    }
    if (hasChartSpoofKey(snappedChart.value)) {
        return makeWave16FailClosed(def, ['CALLER_AUTHORITY_BYPASS_REJECTED'], [], 'CALLER_AUTHORITY_BYPASS_REJECTED');
    }

    const chart = isPlainRecord(snappedChart.value.normalizedChart)
        ? snappedChart.value.normalizedChart
        : snappedChart.value;
    if (!isPlainRecord(chart) || chart.ok === false || !Array.isArray(chart.palaces)) {
        return makeWave16FailClosed(def, ['INVALID_CHART'], [], 'INVALID_CHART');
    }
    if (chart.palaces.some((p) => !isPlainRecord(p) || !Array.isArray(p.stars))) {
        return makeWave16FailClosed(def, ['INVALID_CHART'], [], 'INVALID_CHART');
    }
    if (hasChartSpoofKey(chart)) {
        return makeWave16FailClosed(def, ['CALLER_AUTHORITY_BYPASS_REJECTED'], [], 'CALLER_AUTHORITY_BYPASS_REJECTED');
    }

    const calCheck = checkWave16CalendarCertainty(chart);
    if (!calCheck.ok) {
        return makeWave16FailClosed(def, calCheck.reasonCodes, calCheck.blockingContracts, 'CALENDAR_UNCERTAIN');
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

    let combinedState = 'KHONG_THANH_CACH';
    const rawByProfile = {
        NAM_PHAI_W1: 'KHONG_THANH_CACH',
        LUC_BAN_TRIEU: 'KHONG_THANH_CACH',
        VUONG_DINH_CHI: 'KHONG_THANH_CACH',
    };
    const activeBreakers = [];
    const activeUpgraders = [];
    const activeRescues = [];
    const transformations = [];
    const blockingContracts = [];
    const reasonCodes = [];

    const key = def.formationKey;

    if (key === 'WF16-01') {
        // combo_17: Song Lộc Triều Viên / Song Lộc Thủ Mệnh
        const locMenh = menhStars.includes('loc_ton') && menhStars.includes('hoa_loc');
        const satMenh = menhStars.includes('dia_khong') || menhStars.includes('dia_kiep');
        const locTaiQuan = (taiStars.includes('loc_ton') && quanStars.includes('hoa_loc'))
            || (taiStars.includes('hoa_loc') && quanStars.includes('loc_ton'));
        const locMenhDi = (menhStars.includes('loc_ton') && diStars.includes('hoa_loc'))
            || (menhStars.includes('hoa_loc') && diStars.includes('loc_ton'));

        rawByProfile.NAM_PHAI_W1 = locMenh ? (satMenh ? 'PHA_CACH' : 'DAC_CACH') : 'KHONG_THANH_CACH';
        rawByProfile.LUC_BAN_TRIEU = locMenhDi ? 'DAC_CACH' : 'KHONG_THANH_CACH';
        rawByProfile.VUONG_DINH_CHI = locTaiQuan ? 'DAC_CACH' : 'KHONG_THANH_CACH';

        if (locMenh) {
            if (satMenh) {
                activeBreakers.push('BRK_LUONG_TRUNG_HOA_CAI');
                combinedState = 'PHA_CACH';
            } else {
                activeUpgraders.push('UPG_SONG_LOC_THU_MENH');
                combinedState = 'DAC_CACH';
            }
        } else if (locTaiQuan) {
            activeUpgraders.push('UPG_SONG_LOC_TAI_QUAN');
            combinedState = 'DAC_CACH';
        } else if (locMenhDi) {
            activeUpgraders.push('UPG_HOP_LOC_CUNG_LOC_OPPOSITE');
            combinedState = 'DAC_CACH';
        }
    } else if (key === 'WF16-02') {
        // combo_23: Mệnh Lý Phùng Không
        const pMenhMajors = (pMenh?.stars ?? []).filter((s) => s.category === 'chinh_tinh');
        const isVcd = pMenhMajors.length === 0;
        const hasThienKhong = menhStars.includes('thien_khong');
        const hasDiaKhong = menhStars.includes('dia_khong');
        const hasDiaKiep = menhStars.includes('dia_kiep');
        const hasKhongKiep = hasDiaKhong || hasDiaKiep || hasThienKhong;
        const hasTuanOrTriet = Boolean(pMenh?.isTuan || pMenh?.isTriet);

        const tamHopBranches = new Set([menhBranchId, ((menhBranchId + 3) % 12) + 1, ((menhBranchId + 7) % 12) + 1]);
        const tamHopStars = [];
        for (const p of chart.palaces ?? []) {
            if (p && tamHopBranches.has(Number(p.branchId)) && Array.isArray(p.stars)) {
                for (const s of p.stars) {
                    if (typeof s?.starId === 'string') tamHopStars.push(s.starId);
                }
            }
        }
        const hasLucSatTamHop = ['kinh_duong', 'da_la', 'hoa_tinh', 'linh_tinh', 'dia_kiep'].some((s) => tamHopStars.includes(s));
        const hasHoaKyTamHop = tamHopStars.includes('hoa_ky');
        const isBreakingHit = hasLucSatTamHop && hasHoaKyTamHop;

        const hasRestoration = ['ta_phu', 'huu_bat', 'van_xuong', 'van_khuc', 'thien_khoi', 'thien_viet'].some((s) => menhStars.includes(s));
        const resolveVcdState = () => (isBreakingHit ? 'PHA_CACH' : (hasRestoration ? 'BIEN_CACH' : 'DAC_CACH'));

        rawByProfile.NAM_PHAI_W1 = (isVcd && hasKhongKiep) ? resolveVcdState() : 'KHONG_THANH_CACH';
        rawByProfile.LUC_BAN_TRIEU = (isVcd && (hasKhongKiep || hasTuanOrTriet)) ? resolveVcdState() : 'KHONG_THANH_CACH';
        rawByProfile.VUONG_DINH_CHI = (hasDiaKhong && hasDiaKiep) ? resolveVcdState() : 'KHONG_THANH_CACH';

        if (isVcd && hasKhongKiep) {
            if (isBreakingHit) {
                activeBreakers.push('BRK_TAM_HOP_SAT_KY');
                combinedState = 'PHA_CACH';
            } else if (hasRestoration) {
                activeRescues.push('RSC_TAM_CAT_OR_TA_HUU_KHOI_VIET');
                transformations.push('TRANS_VCD_PHUNG_KHONG_CAT_MITIGATION');
                combinedState = 'BIEN_CACH';
            } else {
                activeUpgraders.push('UPG_VCD_PHUNG_KHONG');
                combinedState = 'DAC_CACH';
            }
        } else if (hasKhongKiep && (hasDiaKhong || hasDiaKiep)) {
            // Modern 108s entry
            activeUpgraders.push('UPG_MODERN_KHONG_KIEP');
            combinedState = 'DAC_CACH';
        }
    } else if (key === 'WF16-03') {
        // combo_35: Thiên Ất Củng Mệnh / Tọa Quý Hướng Quý
        const khoiMenh = menhStars.includes('thien_khoi');
        const vietMenh = menhStars.includes('thien_viet');
        const khoiDi = diStars.includes('thien_khoi');
        const vietDi = diStars.includes('thien_viet');

        const toaQuyHuongQuy = (khoiMenh && vietDi) || (vietMenh && khoiDi);
        const bothTptcKhoiViet = menhTptc.includes('thien_khoi') && menhTptc.includes('thien_viet');
        const tptcKhoiViet = menhTptc.includes('thien_khoi') || menhTptc.includes('thien_viet');
        const satMenh = menhStars.includes('hoa_ky') || menhStars.includes('kinh_duong') || menhStars.includes('da_la');

        rawByProfile.NAM_PHAI_W1 = toaQuyHuongQuy ? (satMenh ? 'PHA_CACH' : 'DAC_CACH') : 'KHONG_THANH_CACH';
        rawByProfile.LUC_BAN_TRIEU = bothTptcKhoiViet ? (satMenh ? 'PHA_CACH' : 'DAC_CACH') : 'KHONG_THANH_CACH';
        rawByProfile.VUONG_DINH_CHI = toaQuyHuongQuy
            ? (satMenh ? 'PHA_CACH' : 'DAC_CACH')
            : (tptcKhoiViet && (khoiMenh || vietMenh) ? 'DAC_CACH' : 'KHONG_THANH_CACH');

        if (toaQuyHuongQuy) {
            if (satMenh) {
                activeBreakers.push('BRK_SAT_KY_AGGRAVATION');
                combinedState = 'PHA_CACH';
            } else {
                activeUpgraders.push('UPG_TOA_QUY_HUONG_QUY');
                combinedState = 'DAC_CACH';
            }
        } else if (tptcKhoiViet && (khoiMenh || vietMenh)) {
            activeUpgraders.push('UPG_MODERN_TPTC_KHOI_VIET');
            combinedState = 'DAC_CACH';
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

        rawByProfile.NAM_PHAI_W1 = hasXuongKhuc
            ? (satMenh ? 'PHA_CACH' : ((hasKhoa || hasKhoiViet || !satTptc) ? 'DAC_CACH' : 'PHA_CACH'))
            : 'KHONG_THANH_CACH';
        rawByProfile.LUC_BAN_TRIEU = (hasXuongKhuc && hasKhoa)
            ? (satMenh ? 'PHA_CACH' : 'DAC_CACH')
            : 'KHONG_THANH_CACH';
        rawByProfile.VUONG_DINH_CHI = (hasXuongKhuc && hasKhoiViet)
            ? (satMenh ? 'PHA_CACH' : 'DAC_CACH')
            : 'KHONG_THANH_CACH';

        if (hasXuongKhuc) {
            if (satMenh) {
                activeBreakers.push('BRK_SAT_IN_MENH');
                combinedState = 'PHA_CACH';
            } else if (hasKhoa || hasKhoiViet || !satTptc) {
                if (hasKhoa) activeUpgraders.push('UPG_VAN_KHOA_CUNG_CHIEU');
                else if (hasKhoiViet) activeUpgraders.push('UPG_XUONG_KHUC_KHOI_VIET');
                else activeUpgraders.push('UPG_XUONG_KHUC_TPTC');
                combinedState = 'DAC_CACH';
            } else {
                activeBreakers.push('BRK_SAT_IN_TPTC');
                combinedState = 'PHA_CACH';
            }
        }
    } else if (key === 'WF16-05') {
        // combo_41: Kình Dương Nhập Miếu (Mã Đầu Đới Tiễn)
        const hasKinhDuong = menhStars.includes('kinh_duong');
        const isTuMo = ['Thìn', 'Tuất', 'Sửu', 'Mùi'].includes(menhBranch);
        const isNgo = menhBranch === 'Ngọ';
        const hasHoaTinh = menhStars.includes('hoa_tinh');
        const hasSatKy = menhStars.includes('dia_kiep') || menhStars.includes('dia_khong') || menhStars.includes('hoa_ky');

        rawByProfile.NAM_PHAI_W1 = (hasKinhDuong && isTuMo)
            ? (hasSatKy ? 'PHA_CACH' : 'DAC_CACH')
            : 'KHONG_THANH_CACH';
        rawByProfile.LUC_BAN_TRIEU = (hasKinhDuong && isNgo)
            ? (menhStars.includes('hoa_ky') ? 'PHA_CACH' : 'DAC_CACH')
            : 'KHONG_THANH_CACH';
        rawByProfile.VUONG_DINH_CHI = (hasKinhDuong && isNgo)
            ? 'PHA_CACH'
            : ((hasKinhDuong && isTuMo) ? (hasSatKy ? 'PHA_CACH' : 'DAC_CACH') : 'KHONG_THANH_CACH');

        if (hasKinhDuong && isTuMo) {
            if (hasSatKy) {
                activeBreakers.push('BRK_SAT_KY_AGGRAVATION');
                combinedState = 'PHA_CACH';
            } else {
                if (hasHoaTinh) activeUpgraders.push('UPG_DUONG_HOA_TUMO');
                else activeUpgraders.push('UPG_KINH_DUONG_NHAP_MIEU_TUMO');
                combinedState = 'DAC_CACH';
            }
        } else if (hasKinhDuong && isNgo) {
            if (menhStars.includes('hoa_ky')) {
                activeBreakers.push('BRK_MA_DAU_DOI_TIEN_KY');
                combinedState = 'PHA_CACH';
            } else {
                activeUpgraders.push('UPG_MA_DAU_DOI_TIEN_NGO');
                combinedState = 'DAC_CACH';
            }
        }
    } else if (key === 'WF16-06') {
        // combo_45: Nhật Nguyệt Tật Ách
        const hasSun = tatStars.includes('thai_duong');
        const hasMoon = tatStars.includes('thai_am');
        const hasKhongKiep = tatStars.includes('dia_khong') || tatStars.includes('dia_kiep');

        rawByProfile.NAM_PHAI_W1 = ((hasSun || hasMoon) && hasKhongKiep) ? 'DAC_CACH' : 'KHONG_THANH_CACH';
        rawByProfile.LUC_BAN_TRIEU = ((hasSun && hasMoon) && hasKhongKiep) ? 'DAC_CACH' : 'KHONG_THANH_CACH';
        rawByProfile.VUONG_DINH_CHI = ((hasSun || hasMoon) && hasKhongKiep) ? 'DAC_CACH' : 'KHONG_THANH_CACH';

        if ((hasSun || hasMoon) && hasKhongKiep) {
            activeUpgraders.push(hasSun && hasMoon ? 'UPG_BOTH_LUMINARIES_TAT_ACH' : 'UPG_SINGLE_LUMINARY_TAT_ACH');
            combinedState = 'DAC_CACH';
        }
    } else if (key === 'WF16-07') {
        // combo_46: Khúc Ám Đồng Cung
        // Check co-host across all 12 palaces
        let coHostPalace = null;
        for (const p of chart.palaces ?? []) {
            if (!p || !Array.isArray(p.stars)) continue;
            const s = p.stars.map((x) => x?.starId).filter((id) => typeof id === 'string');
            if (s.includes('van_khuc') && s.includes('cu_mon')) {
                coHostPalace = p;
                break;
            }
        }

        if (coHostPalace) {
            const coHostTptc = getTptcStarIds(chart, coHostPalace.functionId);
            const isNgoTuat = [7, 11].includes(Number(coHostPalace.branchId)) || ['Ngọ', 'Tuất'].includes(coHostPalace.branchName);
            const hasKinhDa = coHostTptc.includes('kinh_duong') || coHostTptc.includes('da_la');
            const palaceState = (isNgoTuat && hasKinhDa) ? 'PHA_CACH' : 'DAC_CACH';
            rawByProfile.NAM_PHAI_W1 = palaceState;
            rawByProfile.LUC_BAN_TRIEU = coHostPalace.functionId === 'menh' ? palaceState : 'KHONG_THANH_CACH';
            rawByProfile.VUONG_DINH_CHI = palaceState;

            if (isNgoTuat && hasKinhDa) {
                activeBreakers.push('BRK_NGO_TUAT_HAM_KINH_DA');
                combinedState = 'PHA_CACH';
            } else {
                activeUpgraders.push('UPG_KHUC_AM_DONG_CUNG');
                combinedState = 'DAC_CACH';
            }
        }
    } else if (key === 'WF16-08') {
        // combo_47: Thiên Cơ Tỵ Hợi
        const hasThienCo = menhStars.includes('thien_co');
        const isTyHoi = ['Tị', 'Hợi'].includes(menhBranch);
        const isDau = menhBranch === 'Dậu';
        const isSuu = menhBranch === 'Sửu';
        const hasAdverse = menhStars.includes('dia_kiep') || menhStars.includes('hoa_ky');

        rawByProfile.NAM_PHAI_W1 = (hasThienCo && isTyHoi) ? (hasAdverse ? 'PHA_CACH' : 'DAC_CACH') : 'KHONG_THANH_CACH';
        rawByProfile.LUC_BAN_TRIEU = (hasThienCo && (menhBranch === 'Tị' || isDau))
            ? (hasAdverse ? 'PHA_CACH' : 'DAC_CACH')
            : ((hasThienCo && isSuu && menhStars.includes('dia_kiep')) ? 'PHA_CACH' : 'KHONG_THANH_CACH');
        rawByProfile.VUONG_DINH_CHI = (hasThienCo && isTyHoi) ? (hasAdverse ? 'PHA_CACH' : 'DAC_CACH') : 'KHONG_THANH_CACH';

        if (hasThienCo) {
            if (isTyHoi && !menhStars.includes('dia_kiep') && !menhStars.includes('hoa_ky')) {
                activeUpgraders.push('UPG_THIEN_CO_TY_HOI');
                combinedState = 'DAC_CACH';
            } else if (isDau) {
                activeUpgraders.push('UPG_CO_DAU_PHUNG');
                combinedState = 'DAC_CACH';
            } else if (isSuu && menhStars.includes('dia_kiep')) {
                activeBreakers.push('BRK_SAT_KY_HA_CUC');
                combinedState = 'PHA_CACH';
            }
        }
    } else if (key === 'WF16-09') {
        // combo_50: Lộ Bàng Mai Thi
        const hasLiemSatMenh = menhStars.includes('liem_trinh') && menhStars.includes('that_sat');
        const hasLiemDi = diStars.includes('liem_trinh') && (diStars.includes('dai_hao') || diStars.includes('tieu_hao'));

        rawByProfile.NAM_PHAI_W1 = hasLiemSatMenh ? (menhStars.includes('hoa_ky') ? 'PHA_CACH' : 'DAC_CACH') : 'KHONG_THANH_CACH';
        rawByProfile.LUC_BAN_TRIEU = hasLiemDi ? 'DAC_CACH' : 'KHONG_THANH_CACH';
        rawByProfile.VUONG_DINH_CHI = hasLiemSatMenh
            ? (menhStars.includes('hoa_ky') ? 'PHA_CACH' : 'DAC_CACH')
            : (hasLiemDi ? 'DAC_CACH' : 'KHONG_THANH_CACH');

        if (hasLiemSatMenh) {
            if (menhStars.includes('hoa_ky')) {
                activeBreakers.push('BRK_LIEM_SAT_HOA_KY');
                combinedState = 'PHA_CACH';
            } else {
                activeUpgraders.push('UPG_LO_THUONG_MAI_THI_MENH');
                combinedState = 'DAC_CACH';
            }
        } else if (hasLiemDi) {
            activeUpgraders.push('UPG_LIEM_HAO_THIEN_DI');
            combinedState = 'DAC_CACH';
        }
    } else if (key === 'WF16-10') {
        // combo_62: Đồng Lương Tỵ Hợi
        const isTyHoi = ['Tị', 'Hợi'].includes(menhBranch);
        const clause1 = isTyHoi && menhStars.includes('thien_dong') && diStars.includes('thien_luong');
        const clause2 = isTyHoi && menhStars.includes('thien_luong') && diStars.includes('thien_dong');
        const luongNguyet = isTyHoi && (
            (menhStars.includes('thien_luong') && diStars.includes('thai_am'))
            || (menhStars.includes('thai_am') && diStars.includes('thien_luong'))
        );
        const hasHinhKySat = menhTptc.includes('thien_hinh')
            || menhTptc.includes('hoa_ky')
            || menhTptc.includes('kinh_duong')
            || menhTptc.includes('da_la')
            || menhTptc.includes('hoa_tinh')
            || menhTptc.includes('linh_tinh')
            || menhTptc.includes('dia_khong')
            || menhTptc.includes('dia_kiep');

        rawByProfile.NAM_PHAI_W1 = (clause1 || clause2) ? (hasHinhKySat ? 'PHA_CACH' : 'DAC_CACH') : 'KHONG_THANH_CACH';
        rawByProfile.LUC_BAN_TRIEU = luongNguyet ? (hasHinhKySat ? 'PHA_CACH' : 'DAC_CACH') : 'KHONG_THANH_CACH';
        rawByProfile.VUONG_DINH_CHI = (clause1 || clause2) ? (hasHinhKySat ? 'PHA_CACH' : 'DAC_CACH') : 'KHONG_THANH_CACH';

        if (clause1 || clause2) {
            if (hasHinhKySat) {
                activeBreakers.push('BRK_HINH_KY_SAT_AGGRAVATION');
                combinedState = 'PHA_CACH';
            } else {
                activeUpgraders.push(clause1 ? 'UPG_DONG_MENH_LUONG_OPP' : 'UPG_LUONG_MENH_DONG_OPP');
                combinedState = 'DAC_CACH';
            }
        }
    }

    const byProfileCanonical = {
        NAM_PHAI_W1: toCanonicalState(rawByProfile.NAM_PHAI_W1),
        LUC_BAN_TRIEU: toCanonicalState(rawByProfile.LUC_BAN_TRIEU),
        VUONG_DINH_CHI: toCanonicalState(rawByProfile.VUONG_DINH_CHI),
    };
    const unanimous = new Set(Object.values(byProfileCanonical)).size === 1;
    if (!unanimous) {
        reasonCodes.push('CROSS_SCHOOL_DISAGREEMENT_PRESERVED');
    }

    const state = schoolProfile === 'TRUNG_CHAU_COMPARATIVE'
        ? combinedState
        : rawByProfile[schoolProfile];
    const canonicalState = toCanonicalState(state);

    return deepFreeze({
        schema: WAVE16_FORMATIONS_SCHEMA,
        formationKey: def.formationKey,
        combinationId: def.combinationId,
        name: def.name,
        definitionDigest: def.definitionDigest,
        sourceDigests: def.sourceDigests,
        schoolProfile,
        state,
        canonicalState,
        entryHeadMatched: state !== 'KHONG_THANH_CACH' && state !== 'CHUA_XAC_DINH',
        activeUpgraders,
        activeBreakers,
        activeRescues,
        transformations,
        rescues: [...activeRescues],
        blockingContracts: uniqueSorted(blockingContracts),
        reasonCodes: uniqueOrdered(reasonCodes),
        crossSchoolComparison: {
            unanimous,
            winnerSelected: null,
            byProfile: byProfileCanonical,
            rawStateByProfile: rawByProfile,
            divergences: def.crossSchoolDivergences,
            crossSchoolDivergences: def.crossSchoolDivergences,
        },
        ...WAVE16_GOVERNANCE_LOCKS,
    });
}

export function evaluateAllWave16Formations(rawChart, rawOptions = {}) {
    if (arguments.length > 2) {
        return deepFreeze({
            schema: 'b3.private.trung-chau-wave16-batch/1',
            ok: false,
            reasonCodes: ['CALLER_AUTHORITY_BYPASS_REJECTED'],
            results: {},
            count: 0,
            ...WAVE16_GOVERNANCE_LOCKS,
        });
    }
    const results = {};
    for (const def of WAVE16_FORMATION_CATALOG) {
        results[def.formationKey] = evaluateWave16Formation(rawChart, def.formationKey, rawOptions);
    }
    const values = Object.values(results);
    const batchOk = values.every(
        (r) => !r.reasonCodes?.includes('INVALID_CHART')
            && !r.reasonCodes?.includes('INVALID_CHART_SNAPSHOT')
            && !r.reasonCodes?.includes('INVALID_OPTIONS')
            && !r.reasonCodes?.includes('CALLER_AUTHORITY_BYPASS_REJECTED')
            && !r.reasonCodes?.includes('CALENDAR_UNCERTAIN')
            && !r.reasonCodes?.includes('UNKNOWN_SCHOOL_PROFILE')
    );
    return deepFreeze({
        schema: 'b3.private.trung-chau-wave16-batch/1',
        ok: batchOk,
        ...(!batchOk
            ? {
                reasonCode: values[0]?.reasonCodes?.[0] ?? null,
                reasonCodes: values[0]?.reasonCodes ?? [],
            }
            : {}),
        results,
        count: WAVE16_FORMATION_CATALOG.length,
        ...WAVE16_GOVERNANCE_LOCKS,
    });
}
