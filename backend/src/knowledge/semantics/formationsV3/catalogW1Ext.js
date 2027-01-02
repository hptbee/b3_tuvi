// Shared Extended Formation Definitions (33 newly promoted: 9 safe-gated + 24 disputed dual-profile)
// expanding total unique reachable natal formations from 43 (36 V1/V2 + 7 W1 pure) to 76.
// Explicitly catalogs 9 D-7 temporal formations as isolated behind MDC-D7/1 and 7 deprecated/unreachable
// formations as excluded.
// Pure ESM structural evaluation only: zero node:fs I/O, zero private-layer imports, zero scoring/netting,
// interpretationAllowed strictly false, conflictHold.decided strictly false on all 24 disputed specs.

import { types } from 'node:util';
import { DIA_CHI, THIEN_CAN } from '../../../engine/constants.js';
import { convertB3, isB3LunarYearUncertain } from '../../../calendar/b3Calendar.js';
import { hourBranchIndex } from '../../../engine/hourBranch.js';
import { PALACE_FUNCTION_ORDER } from '../../../engine/palaceCatalog.js';
import { listCatalogStars } from '../../../engine/starCatalog.js';
import { normalizeChi, wrapIndex } from '../../../engine/starNames.js';
import { nhiHop } from '../../../engine/palaceRelation.js';
import { D3_PROFILE_ORDER } from '../domainContracts/contracts.js';
import { D3_CONTRACT, profilePinsProblem, carriersByProfile } from '../domainContracts/d3TuHoa.js';
import { TU_HOA_SLOTS } from '../../tuHoa/tuHoaProfiles.js';
import { isPlainRecord, ownData, snapshotData } from '../plainSnapshot.js';
import { prepareFormationChart, formationChartRecord } from './chartFacts.js';
import { M, N, U, kleeneAnd, kleeneOr, kleeneNot } from './status.js';

const deepFreeze = (value, seen = new WeakSet()) => {
    if (value !== null && typeof value === 'object' && !seen.has(value)) {
        seen.add(value);
        if (!Object.isFrozen(value)) {
            for (const key of Object.getOwnPropertyNames(value)) {
                deepFreeze(value[key], seen);
            }
            Object.freeze(value);
        }
    }
    return value;
};

export const FORMATION_CATALOG_W1_EXT_SCHEMA = 'b3.formationsV3.catalog-w1-ext/1';
export const TREE_LIMITS = Object.freeze({ maxDepth: 8, maxNodes: 64 });
export const QUARANTINED_SCHOOL_PROFILES_W1_EXT = Object.freeze(['MODERN_HEURISTIC_DO_NOT_ADOPT']);
export const CLASSICAL_SCHOOL_PROFILES_W1_EXT = Object.freeze(['W1_QUANSHU', 'T1_TAN_BIEN', 'TRUNG_CHAU']);

const TARGET_IDS_EXT = Object.freeze([...PALACE_FUNCTION_ORDER, 'than']);
const TARGET_ID_SET = new Set(TARGET_IDS_EXT);
const TU_HOA_SLOT_SET = new Set(TU_HOA_SLOTS);
const ALL_CATALOG_STARS = listCatalogStars();
const MAIN_STAR_IDS = Object.freeze(ALL_CATALOG_STARS.filter((s) => s.category === 'chinh_tinh').map((s) => s.starId));
const MAIN_STAR_SET = new Set(MAIN_STAR_IDS);

const CHI_BRANCH_BY_NORM = new Map();
for (let b = 1; b <= 12; b += 1) {
    CHI_BRANCH_BY_NORM.set(normalizeChi(DIA_CHI[b].normalize('NFC')), b);
}
const CAN_INDEX_BY_NFC = new Map(THIEN_CAN.map((stem, idx) => [stem.normalize('NFC'), idx]));

export const FORMATION_DEFINITIONS_SAFE_GATED_9 = deepFreeze([
  {
    "definitionId": "W3-GATED-01-COMBO_15",
    "formationId": "combo_15",
    "candidateId": "RF-P1-combo_15",
    "researchSpecId": "RESEARCH-SPEC-combo_15",
    "name": "Thạch Trung Ẩn Ngọc",
    "classicalTitleZh": "石中隱玉",
    "cohort": "SAFE_GATED_9",
    "anchors": [
      "menh",
      "than"
    ],
    "requiredNewExtensions": [
      "EXT-01-than_anchor",
      "EXT-04-birth_stem"
    ],
    "contractPrerequisites": [
      "MDC-SCOPE006-FORM/2#S6-D2P8-OPS (EXT-01 than_anchor, EXT-04 birth_stem)",
      "MDC-SCOPE006-FORM/2#S6-D3-NATAL (5-profile D3 unanimity for Khoa/Quyền/Lộc)",
      "MDC-SCOPE006-FORM/2#S6-D2P3-EXT (Mệnh vs Thân tie-break; base vs Khoa/Quyền/Lộc; unsourced [Kình,Đà,Hỏa,Linh]+Kỵ exclusion removed)"
    ],
    "condition": {
      "op": "and",
      "items": [
        {
          "op": "or",
          "items": [
            {
              "op": "and",
              "items": [
                {
                  "op": "branch",
                  "target": "menh",
                  "branches": [
                    "Tý",
                    "Ngọ"
                  ]
                },
                {
                  "op": "stars_in_zone",
                  "target": "menh",
                  "starIds": [
                    "cu_mon"
                  ],
                  "at": "target",
                  "quantifier": "all"
                },
                {
                  "op": "or",
                  "items": [
                    {
                      "op": "tu_hoa",
                      "starIds": [
                        "hoa_khoa"
                      ],
                      "target": "menh",
                      "at": "tam_hop"
                    },
                    {
                      "op": "tu_hoa",
                      "starIds": [
                        "hoa_quyen"
                      ],
                      "target": "menh",
                      "at": "tam_hop"
                    },
                    {
                      "op": "tu_hoa",
                      "starIds": [
                        "hoa_loc"
                      ],
                      "target": "menh",
                      "at": "tam_hop"
                    }
                  ]
                }
              ]
            },
            {
              "op": "and",
              "items": [
                {
                  "op": "branch",
                  "target": "than",
                  "branches": [
                    "Tý",
                    "Ngọ"
                  ]
                },
                {
                  "op": "stars_in_zone",
                  "target": "than",
                  "starIds": [
                    "cu_mon"
                  ],
                  "at": "target",
                  "quantifier": "all"
                },
                {
                  "op": "or",
                  "items": [
                    {
                      "op": "tu_hoa",
                      "starIds": [
                        "hoa_khoa"
                      ],
                      "target": "than",
                      "at": "tam_hop"
                    },
                    {
                      "op": "tu_hoa",
                      "starIds": [
                        "hoa_quyen"
                      ],
                      "target": "than",
                      "at": "tam_hop"
                    },
                    {
                      "op": "tu_hoa",
                      "starIds": [
                        "hoa_loc"
                      ],
                      "target": "than",
                      "at": "tam_hop"
                    }
                  ]
                }
              ]
            }
          ]
        },
        {
          "op": "birth_stem",
          "stems": [
            "Bính",
            "Mậu"
          ],
          "mode": "exclude"
        }
      ]
    },
    "exclusion": null,
    "conflictHold": {
      "decided": false,
      "disputed": false,
      "reason": null
    },
    "governance": {
      "sourceAuthentication": "UNRESOLVED",
      "rights": "UNRESOLVED",
      "editorialRelease": "WITHHELD",
      "promotedToCatalog": false,
      "expertVerified": false,
      "interpretationAllowed": false
    }
  },
  {
    "definitionId": "W3-GATED-02-COMBO_44",
    "formationId": "combo_44",
    "candidateId": "RF-P1-combo_44",
    "researchSpecId": "RESEARCH-SPEC-combo_44",
    "name": "Đế Ngộ Hung Đồ",
    "classicalTitleZh": "帝遇凶徒",
    "cohort": "SAFE_GATED_9",
    "anchors": [
      "menh"
    ],
    "requiredNewExtensions": [
      "EXT-08-tu_hoa_on_star"
    ],
    "contractPrerequisites": [
      "MDC-D3/1#L-10 (Tứ Hóa carrier resolution on Tử Vi)",
      "MDC-D2/1#D2-STRUCT (W1 Kình+Đà vs V1 +Khoa/Kỵ/Kiếp profile)"
    ],
    "condition": {
      "op": "and",
      "items": [
        {
          "op": "stars_in_zone",
          "target": "menh",
          "starIds": [
            "tu_vi"
          ],
          "at": "target",
          "quantifier": "all"
        },
        {
          "op": "or",
          "items": [
            {
              "op": "tu_hoa_on_star",
              "huaId": "hoa_quyen",
              "sourceStarId": "tu_vi",
              "target": "menh"
            },
            {
              "op": "tu_hoa_on_star",
              "huaId": "hoa_loc",
              "sourceStarId": "tu_vi",
              "target": "menh"
            }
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
          "quantifier": "all"
        }
      ]
    },
    "exclusion": null,
    "conflictHold": {
      "decided": false,
      "disputed": false,
      "reason": null
    },
    "governance": {
      "sourceAuthentication": "UNRESOLVED",
      "rights": "UNRESOLVED",
      "editorialRelease": "WITHHELD",
      "promotedToCatalog": false,
      "expertVerified": false,
      "interpretationAllowed": false
    }
  },
  {
    "definitionId": "W3-GATED-03-COMBO_45",
    "formationId": "combo_45",
    "candidateId": "RF-P1-combo_45",
    "researchSpecId": "RESEARCH-SPEC-combo_45",
    "name": "Nhật Nguyệt Tật Ách",
    "classicalTitleZh": "日月疾厄",
    "cohort": "SAFE_GATED_9",
    "anchors": [
      "tat_ach",
      "menh"
    ],
    "requiredNewExtensions": [],
    "contractPrerequisites": [
      "MDC-SCOPE006-FORM/2#S6-SP01-KONG (Tuần/Triệt/Địa Không when markersKnown === true)",
      "MDC-D2/1#D2-STRUCT (W1 either-luminary at Tật Ách or Mệnh: w1_tongyuan_D:152 命宮亦然)"
    ],
    "condition": {
      "op": "or",
      "items": [
        {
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
        },
        {
          "op": "and",
          "items": [
            {
              "op": "stars_in_zone",
              "target": "menh",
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
                  "target": "menh"
                },
                {
                  "op": "stars_in_zone",
                  "target": "menh",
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
      ]
    },
    "exclusion": null,
    "conflictHold": {
      "decided": false,
      "disputed": false,
      "reason": null
    },
    "governance": {
      "sourceAuthentication": "UNRESOLVED",
      "rights": "UNRESOLVED",
      "editorialRelease": "WITHHELD",
      "promotedToCatalog": false,
      "expertVerified": false,
      "interpretationAllowed": false
    }
  },
  {
    "definitionId": "W3-GATED-04-DINGGUI-01",
    "formationId": "dinggui-01",
    "candidateId": "RF-P1-W1-dinggui-01",
    "researchSpecId": "RESEARCH-SPEC-dinggui-01",
    "name": "Nhật Nguyệt Giáp Mệnh",
    "classicalTitleZh": "日月夾命",
    "cohort": "SAFE_GATED_9",
    "anchors": [
      "menh",
      "than"
    ],
    "requiredNewExtensions": [
      "EXT-01-than_anchor"
    ],
    "contractPrerequisites": [
      "MDC-SCOPE006-FORM/2#S6-SP01-KONG (不坐空亡 marker contract)",
      "MDC-SCOPE006-FORM/2#S6-D2P8-OPS (EXT-01 Thân anchor split)",
      "MDC-SCOPE006-FORM/2#S6-D2P7-PREFACE (undefined_set 吉星; hardcoded 7-star substitution forbidden)"
    ],
    "condition": {
      "op": "or",
      "items": [
        {
          "op": "and",
          "items": [
            {
              "op": "flank_split",
              "target": "menh",
              "starIds": [
                "thai_duong",
                "thai_am"
              ]
            },
            {
              "op": "undefined_set",
              "label": "cát tinh (吉星)",
              "evidenceRef": "w1_dingju_C:35 / w1_gusui_F:33-36 / w1_tongyuan_D:137 (hardcoded 7-star substitution removed under S6-D2P7-PREFACE)"
            },
            {
              "op": "not",
              "item": {
                "op": "marker",
                "markers": [
                  "tuan",
                  "triet"
                ],
                "scope": "target",
                "target": "menh"
              }
            },
            {
              "op": "not",
              "item": {
                "op": "stars_in_zone",
                "target": "menh",
                "starIds": [
                  "dia_khong"
                ],
                "at": "target",
                "quantifier": "any"
              }
            }
          ]
        },
        {
          "op": "and",
          "items": [
            {
              "op": "flank_split",
              "target": "than",
              "starIds": [
                "thai_duong",
                "thai_am"
              ]
            },
            {
              "op": "undefined_set",
              "label": "cát tinh (吉星)",
              "evidenceRef": "w1_dingju_C:35 / w1_gusui_F:33-36 / w1_tongyuan_D:137 (hardcoded 7-star substitution removed under S6-D2P7-PREFACE)"
            },
            {
              "op": "not",
              "item": {
                "op": "marker",
                "markers": [
                  "tuan",
                  "triet"
                ],
                "scope": "target",
                "target": "than"
              }
            },
            {
              "op": "not",
              "item": {
                "op": "stars_in_zone",
                "target": "than",
                "starIds": [
                  "dia_khong"
                ],
                "at": "target",
                "quantifier": "any"
              }
            }
          ]
        }
      ]
    },
    "exclusion": null,
    "conflictHold": {
      "decided": false,
      "disputed": false,
      "reason": null
    },
    "governance": {
      "sourceAuthentication": "UNRESOLVED",
      "rights": "UNRESOLVED",
      "editorialRelease": "WITHHELD",
      "promotedToCatalog": false,
      "expertVerified": false,
      "interpretationAllowed": false
    }
  },
  {
    "definitionId": "W3-GATED-05-DINGGUI-22",
    "formationId": "dinggui-22",
    "candidateId": "RF-P1-W1-dinggui-22",
    "researchSpecId": "RESEARCH-SPEC-dinggui-22",
    "name": "Quyền Lộc Sinh Phùng",
    "classicalTitleZh": "權祿生逢",
    "cohort": "SAFE_GATED_9",
    "anchors": [
      "menh"
    ],
    "requiredNewExtensions": [
      "EXT-08-tu_hoa_on_star (with brightnessGrades on underlying carrier star)"
    ],
    "contractPrerequisites": [
      "MDC-D3/1#L-10 (Tứ Hóa carrier resolution)",
      "MDC-D1-D6/1#D1 (Mệnh brightness profile — note MDC-P2BR/1 excludes menh)",
      "MDC-D2/1#D2-STRUCT"
    ],
    "condition": {
      "op": "and",
      "items": [
        {
          "op": "tu_hoa_on_star",
          "huaId": "hoa_quyen",
          "sourceStarId": null,
          "target": "menh",
          "brightnessGrades": [
            "M",
            "V"
          ]
        },
        {
          "op": "tu_hoa_on_star",
          "huaId": "hoa_loc",
          "sourceStarId": null,
          "target": "menh",
          "brightnessGrades": [
            "M",
            "V"
          ]
        }
      ]
    },
    "exclusion": null,
    "conflictHold": {
      "decided": false,
      "disputed": false,
      "reason": null
    },
    "governance": {
      "sourceAuthentication": "UNRESOLVED",
      "rights": "UNRESOLVED",
      "editorialRelease": "WITHHELD",
      "promotedToCatalog": false,
      "expertVerified": false,
      "interpretationAllowed": false
    }
  },
  {
    "definitionId": "W3-GATED-06-DINGPIN-01",
    "formationId": "dingpin-01",
    "candidateId": "RF-P1-W1-dingpin-01",
    "researchSpecId": "RESEARCH-SPEC-dingpin-01",
    "name": "Sinh Bất Phùng Thời",
    "classicalTitleZh": "生不逢時",
    "cohort": "SAFE_GATED_9",
    "anchors": [
      "menh"
    ],
    "requiredNewExtensions": [],
    "contractPrerequisites": [
      "SP-01 (Không Vong / Tuần-Triệt marker contract)",
      "MDC-D2/1#D2-STRUCT"
    ],
    "condition": {
      "op": "and",
      "items": [
        {
          "op": "stars_in_zone",
          "target": "menh",
          "starIds": [
            "liem_trinh"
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
              "target": "menh"
            },
            {
              "op": "stars_in_zone",
              "target": "menh",
              "starIds": [
                "dia_khong"
              ],
              "at": "target",
              "quantifier": "any"
            }
          ]
        }
      ]
    },
    "exclusion": null,
    "conflictHold": {
      "decided": false,
      "disputed": false,
      "reason": null
    },
    "governance": {
      "sourceAuthentication": "UNRESOLVED",
      "rights": "UNRESOLVED",
      "editorialRelease": "WITHHELD",
      "promotedToCatalog": false,
      "expertVerified": false,
      "interpretationAllowed": false
    }
  },
  {
    "definitionId": "W3-GATED-07-DINGPIN-05",
    "formationId": "dingpin-05",
    "candidateId": "RF-P1-W1-dingpin-05",
    "researchSpecId": "RESEARCH-SPEC-dingpin-05",
    "name": "Tài Dữ Tù Cừu",
    "classicalTitleZh": "財與囚仇",
    "cohort": "SAFE_GATED_9",
    "anchors": [
      "menh",
      "than"
    ],
    "requiredNewExtensions": [
      "EXT-01-than_anchor"
    ],
    "contractPrerequisites": [
      "MDC-D2/1#D2-STRUCT",
      "D-2 / AM-BODY role ruling for Mệnh-vs-Thân split (Vũ Khúc and Liêm Trinh are always 4 branches apart so they never co-reside in one palace)"
    ],
    "condition": {
      "op": "or",
      "items": [
        {
          "op": "and",
          "items": [
            {
              "op": "stars_in_zone",
              "target": "menh",
              "starIds": [
                "vu_khuc"
              ],
              "at": "target",
              "quantifier": "all"
            },
            {
              "op": "stars_in_zone",
              "target": "than",
              "starIds": [
                "liem_trinh"
              ],
              "at": "target",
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
                "liem_trinh"
              ],
              "at": "target",
              "quantifier": "all"
            },
            {
              "op": "stars_in_zone",
              "target": "than",
              "starIds": [
                "vu_khuc"
              ],
              "at": "target",
              "quantifier": "all"
            }
          ]
        }
      ]
    },
    "exclusion": null,
    "conflictHold": {
      "decided": false,
      "disputed": false,
      "reason": null
    },
    "governance": {
      "sourceAuthentication": "UNRESOLVED",
      "rights": "UNRESOLVED",
      "editorialRelease": "WITHHELD",
      "promotedToCatalog": false,
      "expertVerified": false,
      "interpretationAllowed": false
    }
  },
  {
    "definitionId": "W3-GATED-08-DINGPIN-06",
    "formationId": "dingpin-06",
    "candidateId": "RF-P1-W1-dingpin-06",
    "researchSpecId": "RESEARCH-SPEC-dingpin-06",
    "name": "Nhất Sinh Cô Bần",
    "classicalTitleZh": "一生孤貧",
    "cohort": "SAFE_GATED_9",
    "anchors": [
      "menh"
    ],
    "requiredNewExtensions": [],
    "contractPrerequisites": [
      "MDC-D1-D6/1#D1 (Mệnh brightness profile; note MDC-P2BR/1 excludes menh)",
      "MDC-D2/1#D2-STRUCT (co-host isolation vs released Phá Quân x Mệnh units)"
    ],
    "condition": {
      "op": "and",
      "items": [
        {
          "op": "stars_in_zone",
          "target": "menh",
          "starIds": [
            "pha_quan"
          ],
          "at": "target",
          "quantifier": "all"
        },
        {
          "op": "brightness",
          "target": "menh",
          "starId": "pha_quan",
          "grade": "H"
        }
      ]
    },
    "exclusion": null,
    "conflictHold": {
      "decided": false,
      "disputed": false,
      "reason": null
    },
    "governance": {
      "sourceAuthentication": "UNRESOLVED",
      "rights": "UNRESOLVED",
      "editorialRelease": "WITHHELD",
      "promotedToCatalog": false,
      "expertVerified": false,
      "interpretationAllowed": false
    }
  },
  {
    "definitionId": "W3-GATED-09-DINGPIN-08",
    "formationId": "dingpin-08",
    "candidateId": "RF-P1-W1-dingpin-08",
    "researchSpecId": "RESEARCH-SPEC-dingpin-08",
    "name": "Lưỡng Trùng Hoa Cái",
    "classicalTitleZh": "兩重華蓋",
    "cohort": "SAFE_GATED_9",
    "anchors": [
      "menh"
    ],
    "requiredNewExtensions": [],
    "contractPrerequisites": [
      "MDC-D3/1#L-10 (Hóa Lộc carrier across all 5 profiles; note hoa_loc agrees across all 5 profiles on all 10 stems)",
      "MDC-D2/1#D2-STRUCT"
    ],
    "condition": {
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
        },
        {
          "op": "stars_in_zone",
          "target": "menh",
          "starIds": [
            "dia_khong",
            "dia_kiep"
          ],
          "at": "target",
          "quantifier": "any"
        }
      ]
    },
    "exclusion": null,
    "conflictHold": {
      "decided": false,
      "disputed": false,
      "reason": null
    },
    "definitionDigestV1": "a7f2f96340842f05ad33f42e3271d88dcbb68f2f64a501377c28361c5294fad6",
    "source": {
      "researchId": "RF-P1-W1-dingpin-08",
      "sourceId": "quanshu-ming-w1",
      "editionId": "quanshu-ming-w1-transcriptions",
      "locator": "w1_dingju_C.txt:L55",
      "spanFile": "docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_dingju_C.txt",
      "startLine": 55,
      "endLine": 55,
      "fileLfSha256": "c619abb9e4c9473ec2fcdee1e015cfa8953c6b08548eda30388d21fe63b9da6a",
      "decisionFile": "docs/engineering/classical-source-research/formations-ast-ext-and-executable-specs-v1/ast-v3-ext-executable-specs.json",
      "passageDigest": "b7c9c537f662160e565ce5a8adc202d674190b181663385d86f4087e21e76a69",
      "literal": [
        "10 君子在野〔謂四殺守身命而吉臨陷地是也〕两重華蓋〔謂祿存化祿坐命遇空刼是也〕"
      ],
      "companionAnchors": []
    },
    "governance": {
      "sourceAuthentication": "UNRESOLVED",
      "rights": "UNRESOLVED",
      "editorialRelease": "WITHHELD",
      "promotedToCatalog": false,
      "expertVerified": false,
      "interpretationAllowed": false
    }
  }
]);

export const FORMATION_DEFINITIONS_DISPUTED_24 = deepFreeze([
  {
    "definitionId": "W3-DISP-01-COMBO_02",
    "formationId": "combo_02",
    "candidateId": "RF-P1-combo_02",
    "researchSpecId": "RESEARCH-SPEC-combo_02",
    "name": "Tử Phủ Vũ Tướng",
    "classicalTitleZh": null,
    "cohort": "DISPUTED_DUAL_PROFILE_24",
    "anchors": [
      "menh"
    ],
    "disputeClassification": "AUSPICIOUS_CONDITIONAL_ON_SANCTIONED_STARS_AND_EXCLUSIONS",
    "hedgingRequired": false,
    "disputeAxes": [
      "menh_4star_modern_vs_tai_dien_3star_classical",
      "tu_hoa_quyen_loc_gating",
      "brightness_MVD"
    ],
    "requiredNewOps": [],
    "d2DecisionQuestions": [
      "Does combo_02 enforce W1 Tài/Điền + Quyền/Lộc (D-3), reject 4-star Mệnh structural grouping, or split?"
    ],
    "schoolProfiles": {
      "W1_QUANSHU": {
        "profileId": "W1_QUANSHU",
        "profileStatus": "PROVISIONAL_SOURCE_BOUND_V3_EXT",
        "evidenceRef": "W1 D:29; WS3:307, 661",
        "conditionDescription": "Tử Vi, Thiên Phủ, Vũ Khúc in Tài Bạch (or Điền Trạch) tam_phuong_tu_chinh with Hóa Quyền + Hóa Lộc (WS3:307 note substitutes Tả/Hữu/Lộc Tồn).",
        "condition": {
          "op": "and",
          "items": [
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
                        "tu_vi",
                        "thien_phu",
                        "vu_khuc"
                      ],
                      "at": "tam_phuong_tu_chinh",
                      "quantifier": "all"
                    },
                    {
                      "op": "tu_hoa",
                      "starIds": [
                        "hoa_quyen",
                        "hoa_loc"
                      ],
                      "target": "tai_bach",
                      "at": "tam_phuong_tu_chinh"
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
                        "tu_vi",
                        "thien_phu",
                        "vu_khuc"
                      ],
                      "at": "tam_phuong_tu_chinh",
                      "quantifier": "all"
                    },
                    {
                      "op": "tu_hoa",
                      "starIds": [
                        "hoa_quyen",
                        "hoa_loc"
                      ],
                      "target": "dien_trach",
                      "at": "tam_phuong_tu_chinh"
                    }
                  ]
                }
              ]
            },
            {
              "op": "stars_in_zone",
              "target": "tai_bach",
              "starIds": [
                "ta_phu",
                "huu_bat",
                "loc_ton"
              ],
              "at": "tam_phuong_tu_chinh",
              "quantifier": "any"
            }
          ]
        },
        "exclusion": null
      },
      "T1_TAN_BIEN": {
        "profileId": "T1_TAN_BIEN",
        "profileStatus": "PROVISIONAL_REQUIRES_D1_BRIGHTNESS",
        "evidenceRef": "T1 §17.4",
        "conditionDescription": "Tử-Phủ-Vũ-Tướng family requires Miếu/Vượng/Đắc brightness across stars.",
        "condition": {
          "op": "and",
          "items": [
            {
              "op": "stars_in_zone",
              "target": "menh",
              "starIds": [
                "tu_vi",
                "thien_phu",
                "vu_khuc",
                "thien_tuong"
              ],
              "at": "tam_phuong_tu_chinh",
              "quantifier": "all"
            },
            {
              "op": "brightness",
              "target": "menh",
              "starId": "tu_vi",
              "grade": "M|V|Đ"
            }
          ]
        },
        "exclusion": null
      },
      "TRUNG_CHAU": {
        "profileId": "TRUNG_CHAU",
        "profileStatus": "ATTRIBUTION_SUMMARY_SYSTEM_QUALIFIED",
        "evidenceRef": "thanh-pha-bien-conditions.json#TU_PHU_QUAN_THAN_PHU_TUONG",
        "conditionDescription": "Evaluates Tử Phủ Vũ Tướng system via pair support (Tả/Hữu for Tử Vi, Lộc without Không/Kiếp/Tuần/Triệt for Phủ, Tài Ấm for Tướng) rather than a bare co-occurrence cách.",
        "condition": {
          "op": "and",
          "items": [
            {
              "op": "stars_in_zone",
              "target": "menh",
              "starIds": [
                "tu_vi",
                "thien_phu",
                "vu_khuc",
                "thien_tuong"
              ],
              "at": "tam_phuong_tu_chinh",
              "quantifier": "all"
            },
            {
              "op": "stars_in_zone",
              "target": "menh",
              "starIds": [
                "ta_phu",
                "huu_bat"
              ],
              "at": "tam_phuong_tu_chinh",
              "quantifier": "all"
            }
          ]
        },
        "exclusion": null
      }
    },
    "quarantinedProfiles": [
      "MODERN_HEURISTIC_DO_NOT_ADOPT"
    ],
    "conflictHold": {
      "decided": false,
      "disputed": true,
      "reason": "SCHOOL_DISAGREEMENT_UNRESOLVED"
    },
    "governance": {
      "sourceAuthentication": "UNRESOLVED",
      "rights": "UNRESOLVED",
      "editorialRelease": "WITHHELD",
      "promotedToCatalog": false,
      "expertVerified": false,
      "interpretationAllowed": false
    }
  },
  {
    "definitionId": "W3-DISP-02-COMBO_04",
    "formationId": "combo_04",
    "candidateId": "RF-P1-combo_04",
    "researchSpecId": "RESEARCH-SPEC-combo_04",
    "name": "Sát Phá Tham",
    "classicalTitleZh": null,
    "cohort": "DISPUTED_DUAL_PROFILE_24",
    "anchors": [
      "menh"
    ],
    "disputeClassification": "MIXED_SCHOOL_OR_CONDITION_DEPENDENT",
    "hedgingRequired": false,
    "disputeAxes": [
      "not_a_classical_quy_cach",
      "w2_376_miao_gender_vs_w2_145_tuvi_limit",
      "t1_4star_liem_inclusion"
    ],
    "requiredNewOps": [
      "gender",
      "temporal_limit (for W2:145 adverse Tử Vi limit)"
    ],
    "d2DecisionQuestions": [
      "Should combo_04 stay a non-quý-cách structural triad note or split into W2:376 male Mệnh brightness and W2:145 D-7 Tử Vi limit adverse rule?"
    ],
    "schoolProfiles": {
      "W1_QUANSHU": {
        "profileId": "W1_QUANSHU",
        "profileStatus": "NOT_A_QUY_CACH_CONDITIONAL_V3_EXT",
        "evidenceRef": "W2:376 (男命 入廟), W2:145 (紫微入限 三方殺破狼)",
        "conditionDescription": "No classical source defines 殺破狼格 as a quý cách; W2:376 requires 入廟 for male Mệnh, while W2:145 treats 三方殺破狼 as adverse inside a Tử Vi limit.",
        "condition": {
          "op": "or",
          "items": [
            {
              "op": "and",
              "items": [
                {
                  "op": "stars_in_zone",
                  "target": "menh",
                  "starIds": [
                    "that_sat",
                    "pha_quan",
                    "tham_lang"
                  ],
                  "at": "tam_hop",
                  "quantifier": "all"
                },
                {
                  "op": "brightness",
                  "target": "menh",
                  "starId": "pha_quan",
                  "grade": "M"
                },
                {
                  "op": "gender",
                  "allow": "male"
                }
              ]
            },
            {
              "op": "temporal_limit",
              "scope": "da_han",
              "starCondition": {
                "op": "stars_in_zone",
                "target": "menh",
                "starIds": [
                  "that_sat",
                  "pha_quan",
                  "tham_lang"
                ],
                "at": "tam_hop",
                "quantifier": "all"
              }
            }
          ]
        },
        "exclusion": null
      },
      "T1_TAN_BIEN": {
        "profileId": "T1_TAN_BIEN",
        "profileStatus": "PROVISIONAL_4STAR_FAMILY",
        "evidenceRef": "T1 p.227 Sát Phá Liêm Tham",
        "conditionDescription": "Extends triad to 4-star martial family Sát Phá Liêm Tham.",
        "condition": {
          "op": "stars_in_zone",
          "target": "menh",
          "starIds": [
            "that_sat",
            "pha_quan",
            "tham_lang",
            "liem_trinh"
          ],
          "at": "tam_hop",
          "quantifier": "any"
        },
        "exclusion": null
      },
      "TRUNG_CHAU": {
        "profileId": "TRUNG_CHAU",
        "profileStatus": "ATTRIBUTION_SUMMARY_PALACE_INVERSION",
        "evidenceRef": "thanh-pha-bien-conditions.json#Phá Quân palace-role inversion",
        "conditionDescription": "Distinguishes Mệnh/Quan career dynamic from Phu Thê/Tử Tức/Nô Bộc turbulence; rejects generic auspicious label.",
        "condition": {
          "op": "and",
          "items": [
            {
              "op": "stars_in_zone",
              "target": "menh",
              "starIds": [
                "that_sat",
                "pha_quan",
                "tham_lang"
              ],
              "at": "tam_hop",
              "quantifier": "all"
            },
            {
              "op": "stars_in_zone",
              "target": "menh",
              "starIds": [
                "hoa_loc",
                "hoa_quyen",
                "hoa_khoa",
                "ta_phu",
                "huu_bat"
              ],
              "at": "tam_phuong_tu_chinh",
              "quantifier": "any"
            }
          ]
        },
        "exclusion": null
      }
    },
    "quarantinedProfiles": [
      "MODERN_HEURISTIC_DO_NOT_ADOPT"
    ],
    "conflictHold": {
      "decided": false,
      "disputed": true,
      "reason": "SCHOOL_DISAGREEMENT_UNRESOLVED"
    },
    "governance": {
      "sourceAuthentication": "UNRESOLVED",
      "rights": "UNRESOLVED",
      "editorialRelease": "WITHHELD",
      "promotedToCatalog": false,
      "expertVerified": false,
      "interpretationAllowed": false
    }
  },
  {
    "definitionId": "W3-DISP-03-COMBO_10",
    "formationId": "combo_10",
    "candidateId": "RF-P1-combo_10",
    "researchSpecId": "RESEARCH-SPEC-combo_10",
    "name": "Nhật Chiếu Lôi Môn",
    "classicalTitleZh": null,
    "cohort": "DISPUTED_DUAL_PROFILE_24",
    "anchors": [
      "menh",
      "quan_loc"
    ],
    "disputeClassification": "AUSPICIOUS_CONDITIONAL_ON_SANCTIONED_STARS_AND_EXCLUSIONS",
    "hedgingRequired": false,
    "disputeAxes": [
      "menh_only_vs_menh_or_quan_loc",
      "day_birth_gate",
      "ws3_377_ty_thin_mao_conflict"
    ],
    "requiredNewOps": [
      "birth_time (DAY)",
      "birth_stem (grade Giáp/Ất/Canh/Tân)"
    ],
    "d2DecisionQuestions": [
      "Adopt PS-A-08 DAY-birth gate + Mệnh/Quan Mão scope, and how to handle WS3:377 Tý/Thìn vs WS3:375 Sun 陷 at Tý?"
    ],
    "schoolProfiles": {
      "W1_QUANSHU": {
        "profileId": "W1_QUANSHU",
        "profileStatus": "PROVISIONAL_REQUIRES_BIRTH_TIME",
        "evidenceRef": "PS-A-08 (W1 F f44L, frame 62R, WS3:377)",
        "conditionDescription": "Thái Dương in Mệnh at Mão + DAY birth (晝生人合局); graded by Giáp/Ất/Canh/Tân stems and Tả Hữu Xương Khúc Khôi Việt.",
        "condition": {
          "op": "and",
          "items": [
            {
              "op": "branch",
              "target": "menh",
              "branches": [
                "Mão"
              ]
            },
            {
              "op": "stars_in_zone",
              "target": "menh",
              "starIds": [
                "thai_duong"
              ],
              "at": "target",
              "quantifier": "all"
            },
            {
              "op": "birth_time",
              "bucket": "DAY"
            }
          ]
        },
        "exclusion": null
      },
      "T1_TAN_BIEN": {
        "profileId": "T1_TAN_BIEN",
        "profileStatus": "PROVISIONAL_DUAL_ANCHOR",
        "evidenceRef": "WS1:822 / T1 §19.2.10",
        "conditionDescription": "Allows either Mệnh or Quan Lộc at Mão with Thái Dương seated.",
        "condition": {
          "op": "or",
          "items": [
            {
              "op": "and",
              "items": [
                {
                  "op": "branch",
                  "target": "menh",
                  "branches": [
                    "Mão"
                  ]
                },
                {
                  "op": "stars_in_zone",
                  "target": "menh",
                  "starIds": [
                    "thai_duong"
                  ],
                  "at": "target",
                  "quantifier": "all"
                }
              ]
            },
            {
              "op": "and",
              "items": [
                {
                  "op": "branch",
                  "target": "quan_loc",
                  "branches": [
                    "Mão"
                  ]
                },
                {
                  "op": "stars_in_zone",
                  "target": "quan_loc",
                  "starIds": [
                    "thai_duong"
                  ],
                  "at": "target",
                  "quantifier": "all"
                }
              ]
            }
          ]
        },
        "exclusion": null
      }
    },
    "quarantinedProfiles": [
      "MODERN_HEURISTIC_DO_NOT_ADOPT"
    ],
    "conflictHold": {
      "decided": false,
      "disputed": true,
      "reason": "SCHOOL_DISAGREEMENT_UNRESOLVED"
    },
    "governance": {
      "sourceAuthentication": "UNRESOLVED",
      "rights": "UNRESOLVED",
      "editorialRelease": "WITHHELD",
      "promotedToCatalog": false,
      "expertVerified": false,
      "interpretationAllowed": false
    }
  },
  {
    "definitionId": "W3-DISP-04-COMBO_13",
    "formationId": "combo_13",
    "candidateId": "RF-P1-combo_13",
    "researchSpecId": "RESEARCH-SPEC-combo_13",
    "name": "Hỏa Tham",
    "classicalTitleZh": null,
    "cohort": "DISPUTED_DUAL_PROFILE_24",
    "anchors": [
      "menh",
      "than"
    ],
    "disputeClassification": "AUSPICIOUS_CONDITIONAL_ON_SANCTIONED_STARS_AND_EXCLUSIONS",
    "hedgingRequired": false,
    "disputeAxes": [
      "same_palace_vs_tam_hop_huo_gui",
      "than_anchor",
      "both_miao_vuong_vs_starStatus_missing_sat",
      "sole_major_legacy_divergence"
    ],
    "requiredNewOps": [
      "than_anchor (Alt B)",
      "birth_stem (Mậu/Kỷ)",
      "sole_major (legacy parity only)"
    ],
    "d2DecisionQuestions": [
      "Keep PS-A-11 two-route split (Alt A 貪火相逢 vs Alt B 火貴格)? Reject formulaV1 soleMajor Tham restriction that breaks W2:274/278?"
    ],
    "schoolProfiles": {
      "W1_QUANSHU": {
        "profileId": "W1_QUANSHU",
        "profileStatus": "DUAL_CLASSICAL_ROUTES_V3_EXT",
        "evidenceRef": "PS-A-11 (WS1:837, WS1:665-667, W1 F f43R, W2:274,278)",
        "conditionDescription": "Alt A 貪火相逢: Tham+Hỏa same palace in Mệnh, both 廟旺, no 羊陀劫空 (`2664` clean geom). Alt B 火貴格: Tham+Hỏa in Mệnh or Thân tam_hop (`2880` clean), no 凶殺. Allows Tham+Tử (W2:274) and Tham+Vũ (W2:278).",
        "condition": {
          "op": "or",
          "items": [
            {
              "op": "and",
              "items": [
                {
                  "op": "stars_in_zone",
                  "target": "menh",
                  "starIds": [
                    "tham_lang",
                    "hoa_tinh"
                  ],
                  "at": "target",
                  "quantifier": "all"
                },
                {
                  "op": "brightness",
                  "target": "menh",
                  "starId": "tham_lang",
                  "grade": "M|V"
                }
              ]
            },
            {
              "op": "and",
              "items": [
                {
                  "op": "stars_in_zone",
                  "target": "than",
                  "starIds": [
                    "tham_lang",
                    "hoa_tinh"
                  ],
                  "at": "tam_hop",
                  "quantifier": "all"
                }
              ]
            }
          ]
        },
        "exclusion": null
      },
      "T1_TAN_BIEN": {
        "profileId": "T1_TAN_BIEN",
        "profileStatus": "PROVISIONAL_FOUR_TOMB_PREFERENCE",
        "evidenceRef": "WS3:455 / T1 Tứ Mộ preference",
        "conditionDescription": "Prioritizes Thìn/Tuất/Sửu/Mùi (four tombs, Thìn/Tuất best) with Tham miếu/vượng.",
        "condition": {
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
                "tham_lang",
                "hoa_tinh"
              ],
              "at": "target",
              "quantifier": "all"
            },
            {
              "op": "brightness",
              "target": "menh",
              "starId": "tham_lang",
              "grade": "M|V"
            }
          ]
        },
        "exclusion": null
      },
      "TRUNG_CHAU": {
        "profileId": "TRUNG_CHAU",
        "profileStatus": "ATTRIBUTION_SUMMARY_PHA_CACH_STRICT",
        "evidenceRef": "thanh-pha-bien-conditions.json#hoaLinhThamDegradation",
        "conditionDescription": "Separates 暴發 (clean Tham+Hỏa) from 暴發暴敗 when Không/Kiếp/Kình/Đà/Hóa Kỵ/Thiên Hình strike.",
        "condition": {
          "op": "stars_in_zone",
          "target": "menh",
          "starIds": [
            "tham_lang",
            "hoa_tinh"
          ],
          "at": "target",
          "quantifier": "all"
        },
        "exclusion": null
      }
    },
    "quarantinedProfiles": [
      "MODERN_HEURISTIC_DO_NOT_ADOPT"
    ],
    "conflictHold": {
      "decided": false,
      "disputed": true,
      "reason": "SCHOOL_DISAGREEMENT_UNRESOLVED"
    },
    "governance": {
      "sourceAuthentication": "UNRESOLVED",
      "rights": "UNRESOLVED",
      "editorialRelease": "WITHHELD",
      "promotedToCatalog": false,
      "expertVerified": false,
      "interpretationAllowed": false
    }
  },
  {
    "definitionId": "W3-DISP-05-COMBO_14",
    "formationId": "combo_14",
    "candidateId": "RF-P1-combo_14",
    "researchSpecId": "RESEARCH-SPEC-combo_14",
    "name": "Linh Tham",
    "classicalTitleZh": null,
    "cohort": "DISPUTED_DUAL_PROFILE_24",
    "anchors": [
      "menh"
    ],
    "disputeClassification": "AUSPICIOUS_CONDITIONAL_ON_SANCTIONED_STARS_AND_EXCLUSIONS",
    "hedgingRequired": false,
    "disputeAxes": [
      "linh_miao_starStatus_gap",
      "sole_major_vs_w2_485_vu_tham",
      "same_palace_vs_aspect"
    ],
    "requiredNewOps": [
      "sole_major (only if retaining legacy formulaV1)"
    ],
    "d2DecisionQuestions": [
      "Drop legacy sole_major restriction against Vũ+Tham (W2:485)? How to bind Linh 入廟 where starStatus.json omits Linh?"
    ],
    "schoolProfiles": {
      "W1_QUANSHU": {
        "profileId": "W1_QUANSHU",
        "profileStatus": "PROVISIONAL_BRIGHTNESS_BLOCKED_SAT",
        "evidenceRef": "W1 F:94-95, E:29, W2:485 (Vũ+Tham + Linh 入廟)",
        "conditionDescription": "Tham+Linh co-resident in Mệnh (`3600`, clean `2862`), explicitly including Vũ+Tham (`600`), with W2:485 requiring Linh 入廟 (unencoded in starStatus.json).",
        "condition": {
          "op": "and",
          "items": [
            {
              "op": "stars_in_zone",
              "target": "menh",
              "starIds": [
                "tham_lang",
                "linh_tinh"
              ],
              "at": "target",
              "quantifier": "all"
            },
            {
              "op": "brightness",
              "target": "menh",
              "starId": "linh_tinh",
              "grade": "M"
            }
          ]
        },
        "exclusion": null
      },
      "T1_TAN_BIEN": {
        "profileId": "T1_TAN_BIEN",
        "profileStatus": "PROVISIONAL_TOMB_PREFERENCE",
        "evidenceRef": "T1 p.84; WS3:455 note",
        "conditionDescription": "Allows 守照 aspect, prefers four tombs (Thìn/Tuất best) with Tham M/V.",
        "condition": {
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
                "tham_lang",
                "linh_tinh"
              ],
              "at": "aspect",
              "quantifier": "all"
            }
          ]
        },
        "exclusion": null
      },
      "TRUNG_CHAU": {
        "profileId": "TRUNG_CHAU",
        "profileStatus": "ATTRIBUTION_SUMMARY_PHA_CACH_STRICT",
        "evidenceRef": "thanh-pha-bien-conditions.json#hoaLinhThamDegradation",
        "conditionDescription": "Malefic clash turns Linh Tham into sudden collapse (暴發暴敗).",
        "condition": {
          "op": "stars_in_zone",
          "target": "menh",
          "starIds": [
            "tham_lang",
            "linh_tinh"
          ],
          "at": "target",
          "quantifier": "all"
        },
        "exclusion": null
      }
    },
    "quarantinedProfiles": [
      "MODERN_HEURISTIC_DO_NOT_ADOPT"
    ],
    "conflictHold": {
      "decided": false,
      "disputed": true,
      "reason": "SCHOOL_DISAGREEMENT_UNRESOLVED"
    },
    "governance": {
      "sourceAuthentication": "UNRESOLVED",
      "rights": "UNRESOLVED",
      "editorialRelease": "WITHHELD",
      "promotedToCatalog": false,
      "expertVerified": false,
      "interpretationAllowed": false
    }
  },
  {
    "definitionId": "W3-DISP-06-COMBO_16",
    "formationId": "combo_16",
    "candidateId": "RF-P1-combo_16",
    "researchSpecId": "RESEARCH-SPEC-combo_16",
    "name": "Tam Kỳ Gia Hội",
    "classicalTitleZh": null,
    "cohort": "DISPUTED_DUAL_PROFILE_24",
    "anchors": [
      "menh"
    ],
    "disputeClassification": "AUSPICIOUS_CONDITIONAL_ON_SANCTIONED_STARS_AND_EXCLUSIONS",
    "hedgingRequired": false,
    "disputeAxes": [
      "strict_1_1_1_menh_trine_vs_tptc",
      "loc_ton_substitution_ws3_607",
      "ky_kinh_exclusions"
    ],
    "requiredNewOps": [
      "than_anchor (if Thân allowed)"
    ],
    "d2DecisionQuestions": [
      "Require strict 1-in-Mệnh + 2-in-Tài/Quan (PS-A-13, `3084` clean) vs TPTC stacked (`25488`)? Permit WS3:607 Lộc Tồn substitution (`35232`)?"
    ],
    "schoolProfiles": {
      "W1_QUANSHU": {
        "profileId": "W1_QUANSHU",
        "profileStatus": "PROVISIONAL_REQUIRES_D3_TU_HOA",
        "evidenceRef": "PS-A-13 (W1 F f42R, WS3:607, F f41L)",
        "conditionDescription": "Strictly 1 Hóa in Mệnh and the other 2 in Tài Bạch + Quan Lộc (`3084` clean without Kình/Kỵ). WS3:607 allows Lộc Tồn instead of Hóa Lộc (`35232` across TPTC including Mậu Hữu Bật + Nhâm Tả Phù Hóa Khoa).",
        "condition": {
          "op": "and",
          "items": [
            {
              "op": "tu_hoa",
              "starIds": [
                "hoa_loc",
                "hoa_quyen",
                "hoa_khoa"
              ],
              "target": "menh",
              "at": "tam_hop"
            },
            {
              "op": "one_per_palace",
              "palaces": [
                "menh",
                "tai_bach",
                "quan_loc"
              ],
              "starIds": [
                "hoa_loc",
                "hoa_quyen",
                "hoa_khoa"
              ]
            }
          ]
        },
        "exclusion": null
      },
      "T1_TAN_BIEN": {
        "profileId": "T1_TAN_BIEN",
        "profileStatus": "PROVISIONAL_EXCLUSION_STRICT",
        "evidenceRef": "T1 p.120",
        "conditionDescription": "Adds explicit Kình Dương and Hóa Kỵ exclusion.",
        "condition": {
          "op": "stars_in_zone",
          "target": "menh",
          "starIds": [
            "hoa_loc",
            "hoa_quyen",
            "hoa_khoa"
          ],
          "at": "tam_phuong_tu_chinh",
          "quantifier": "all"
        },
        "exclusion": null
      }
    },
    "quarantinedProfiles": [
      "MODERN_HEURISTIC_DO_NOT_ADOPT"
    ],
    "conflictHold": {
      "decided": false,
      "disputed": true,
      "reason": "SCHOOL_DISAGREEMENT_UNRESOLVED"
    },
    "governance": {
      "sourceAuthentication": "UNRESOLVED",
      "rights": "UNRESOLVED",
      "editorialRelease": "WITHHELD",
      "promotedToCatalog": false,
      "expertVerified": false,
      "interpretationAllowed": false
    }
  },
  {
    "definitionId": "W3-DISP-07-COMBO_17",
    "formationId": "combo_17",
    "candidateId": "RF-P1-combo_17",
    "researchSpecId": "RESEARCH-SPEC-combo_17",
    "name": "Song Lộc Triều Viên",
    "classicalTitleZh": null,
    "cohort": "DISPUTED_DUAL_PROFILE_24",
    "anchors": [
      "menh"
    ],
    "disputeClassification": "AUSPICIOUS_CONDITIONAL_ON_SANCTIONED_STARS_AND_EXCLUSIONS",
    "hedgingRequired": false,
    "disputeAxes": [
      "ps14_both_in_menh_vs_ps15_hop_loc_cung_loc",
      "inversion_in_formulaV1_modern_108s"
    ],
    "requiredNewOps": [],
    "d2DecisionQuestions": [
      "Split combo_17 into two canonical formations: PS-A-14 雙祿守命 (both in Mệnh, `2544` clean) and PS-A-15 合祿拱祿 (Clause A Tài+Quan / Clause B Mệnh+Opposite)?"
    ],
    "schoolProfiles": {
      "W1_QUANSHU": {
        "profileId": "W1_QUANSHU",
        "profileStatus": "DUAL_PREDICATE_SPLIT_REQUIRED",
        "evidenceRef": "PS-A-14 (WS3:596, W1 E:186) + PS-A-15 (W1 G:94)",
        "conditionDescription": "Two distinct rules: PS-A-14 both Lộc in Mệnh (`3024`, clean without Không/Kiếp/Kỵ `2544`; +Không/Kiếp becomes dingpin-08); PS-A-15 Clause A in Tài+Quan OR Clause B 1 Mệnh + 1 opposite (`7920`).",
        "condition": {
          "op": "or",
          "items": [
            {
              "op": "stars_in_zone",
              "target": "menh",
              "starIds": [
                "loc_ton",
                "hoa_loc"
              ],
              "at": "target",
              "quantifier": "all"
            },
            {
              "op": "stars_in_zone",
              "target": "menh",
              "starIds": [
                "loc_ton",
                "hoa_loc"
              ],
              "at": "opposite",
              "quantifier": "all"
            }
          ]
        },
        "exclusion": null
      },
      "T1_TAN_BIEN": {
        "profileId": "T1_TAN_BIEN",
        "profileStatus": "ALIGNED_WITH_PS14",
        "evidenceRef": "T1 p.107",
        "conditionDescription": "Explicitly requires both Lộc Tồn and Hóa Lộc sitting inside Mệnh (contrary to formulaV1).",
        "condition": {
          "op": "stars_in_zone",
          "target": "menh",
          "starIds": [
            "loc_ton",
            "hoa_loc"
          ],
          "at": "target",
          "quantifier": "all"
        },
        "exclusion": null
      },
      "TRUNG_CHAU": {
        "profileId": "TRUNG_CHAU",
        "profileStatus": "ATTRIBUTION_SUMMARY_DUONG_DA_GIAP_LOC",
        "evidenceRef": "thanh-pha-bien-conditions.json#duongDaGiapLocFragility",
        "conditionDescription": "Notes Lộc Tồn in Mệnh always induces Kình/Đà flank; opposite Hóa Kỵ converts to Lộc Phùng Xung Phá.",
        "condition": {
          "op": "stars_in_zone",
          "target": "menh",
          "starIds": [
            "loc_ton",
            "hoa_loc"
          ],
          "at": "target",
          "quantifier": "all"
        },
        "exclusion": null
      }
    },
    "quarantinedProfiles": [
      "MODERN_HEURISTIC_DO_NOT_ADOPT"
    ],
    "conflictHold": {
      "decided": false,
      "disputed": true,
      "reason": "SCHOOL_DISAGREEMENT_UNRESOLVED"
    },
    "governance": {
      "sourceAuthentication": "UNRESOLVED",
      "rights": "UNRESOLVED",
      "editorialRelease": "WITHHELD",
      "promotedToCatalog": false,
      "expertVerified": false,
      "interpretationAllowed": false
    }
  },
  {
    "definitionId": "W3-DISP-08-COMBO_21",
    "formationId": "combo_21",
    "candidateId": "RF-P1-combo_21",
    "researchSpecId": "RESEARCH-SPEC-combo_21",
    "name": "Linh Xương Đà Vũ",
    "classicalTitleZh": null,
    "cohort": "DISPUTED_DUAL_PROFILE_24",
    "anchors": [
      "menh"
    ],
    "disputeClassification": "ADVERSE_WITH_CONDITIONAL_MITIGATIONS",
    "hedgingRequired": true,
    "disputeAxes": [
      "d7_temporal_limit_vs_natal_transfer",
      "thin_tuat_sole_vu_modern_invention"
    ],
    "requiredNewOps": [
      "temporal_limit (D-7)",
      "sole_major"
    ],
    "d2DecisionQuestions": [
      "Gate combo_21 on D-7 temporal_limit (W1 G:72 限至) and deprecate formulaV1 natal Thìn/Tuất sole-major-Vũ proxy?"
    ],
    "schoolProfiles": {
      "W1_QUANSHU": {
        "profileId": "W1_QUANSHU",
        "profileStatus": "TEMPORAL_LIMIT_GATED_ON_D7",
        "evidenceRef": "W1 G:72; WS1:583 (限至)",
        "conditionDescription": "Temporal limit reaching Linh Tinh + Văn Xương + Đà La + Vũ Khúc (`EXT-10-temporal_limit`); natal Thìn/Tuất same-palace is only 42/518400 (`C21_w1_same_thin_tuat`).",
        "condition": {
          "op": "temporal_limit",
          "scope": "da_han|luu_nien",
          "starIds": [
            "linh_tinh",
            "van_xuong",
            "da_la",
            "vu_khuc"
          ],
          "at": "tam_phuong_tu_chinh"
        },
        "exclusion": null
      }
    },
    "quarantinedProfiles": [
      "MODERN_HEURISTIC_DO_NOT_ADOPT"
    ],
    "conflictHold": {
      "decided": false,
      "disputed": true,
      "reason": "SCHOOL_DISAGREEMENT_UNRESOLVED"
    },
    "governance": {
      "sourceAuthentication": "UNRESOLVED",
      "rights": "UNRESOLVED",
      "editorialRelease": "WITHHELD",
      "promotedToCatalog": false,
      "expertVerified": false,
      "interpretationAllowed": false
    }
  },
  {
    "definitionId": "W3-DISP-09-COMBO_22",
    "formationId": "combo_22",
    "candidateId": "RF-P1-combo_22",
    "researchSpecId": "RESEARCH-SPEC-combo_22",
    "name": "Hình Kỵ Giáp Ấn",
    "classicalTitleZh": null,
    "cohort": "DISPUTED_DUAL_PROFILE_24",
    "anchors": [
      "menh"
    ],
    "disputeClassification": "ADVERSE_WITH_CONDITIONAL_MITIGATIONS",
    "hedgingRequired": false,
    "disputeAxes": [
      "no_classical_passage_for_title",
      "t1_kinh_da_vs_trung_chau_hinh_cu_ky",
      "impossible_tuong_hoa_ky"
    ],
    "requiredNewOps": [],
    "d2DecisionQuestions": [
      "Reject unsupported modern school-tuong-hoa-ky? Keep T1 Kình+Đà flank (3888) and Trung Châu Thiên Hình/Kình + Cự Hóa Kỵ flank (912) strictly separated?"
    ],
    "schoolProfiles": {
      "T1_TAN_BIEN": {
        "profileId": "T1_TAN_BIEN",
        "profileStatus": "SCHOOL_GATED_GLOSS_VARIANT",
        "evidenceRef": "T1 p.56; T1 §19.2.18",
        "conditionDescription": "Glosses 刑=Kình Dương and 忌=Đà La flanking Thiên Tướng (structurally identical to Lộc Tồn co-resident with Thiên Tướng, `3888`).",
        "condition": {
          "op": "and",
          "items": [
            {
              "op": "stars_in_zone",
              "target": "menh",
              "starIds": [
                "thien_tuong"
              ],
              "at": "target",
              "quantifier": "all"
            },
            {
              "op": "flank_split",
              "target": "menh",
              "starIds": [
                "kinh_duong",
                "da_la"
              ]
            }
          ]
        },
        "exclusion": null
      },
      "TRUNG_CHAU": {
        "profileId": "TRUNG_CHAU",
        "profileStatus": "ATTRIBUTION_SUMMARY_FLANK_WITH_CU_KY",
        "evidenceRef": "thanh-pha-bien-conditions.json#hinhKyGiapAn",
        "conditionDescription": "Thiên Tướng (any palace) flanked by (Thiên Hình|Kình Dương) + Cự Môn Hóa Kỵ (or adjacent-star Hóa Kỵ) (`912` Cự Kỵ exact; `1776` any Kỵ).",
        "condition": {
          "op": "and",
          "items": [
            {
              "op": "stars_in_zone",
              "target": "menh",
              "starIds": [
                "thien_tuong"
              ],
              "at": "target",
              "quantifier": "all"
            },
            {
              "op": "or",
              "items": [
                {
                  "op": "flank_split",
                  "target": "menh",
                  "starIds": [
                    "thien_hinh",
                    "hoa_ky"
                  ]
                },
                {
                  "op": "flank_split",
                  "target": "menh",
                  "starIds": [
                    "kinh_duong",
                    "hoa_ky"
                  ]
                }
              ]
            }
          ]
        },
        "exclusion": null
      }
    },
    "quarantinedProfiles": [
      "MODERN_HEURISTIC_DO_NOT_ADOPT"
    ],
    "conflictHold": {
      "decided": false,
      "disputed": true,
      "reason": "SCHOOL_DISAGREEMENT_UNRESOLVED"
    },
    "governance": {
      "sourceAuthentication": "UNRESOLVED",
      "rights": "UNRESOLVED",
      "editorialRelease": "WITHHELD",
      "promotedToCatalog": false,
      "expertVerified": false,
      "interpretationAllowed": false
    }
  },
  {
    "definitionId": "W3-DISP-10-COMBO_23",
    "formationId": "combo_23",
    "candidateId": "RF-P1-combo_23",
    "researchSpecId": "RESEARCH-SPEC-combo_23",
    "name": "Mệnh Lý Phùng Không",
    "classicalTitleZh": null,
    "cohort": "DISPUTED_DUAL_PROFILE_24",
    "anchors": [
      "menh"
    ],
    "disputeClassification": "ADVERSE_WITH_CONDITIONAL_MITIGATIONS",
    "hedgingRequired": true,
    "disputeAxes": [
      "tiankong_hour_vs_sp01_tuan_triet",
      "vcd_required_vs_both_khong_kiep",
      "unattested_menh_than_split"
    ],
    "requiredNewOps": [],
    "d2DecisionQuestions": [
      "Keep PS-A-18 VCD + hour Địa Không (`7152`), extend to SP-01 Tuần/Triệt under Trung Châu Tứ Đại Không Vong, and reject catalog Mệnh/Thân split?"
    ],
    "schoolProfiles": {
      "W1_QUANSHU": {
        "profileId": "W1_QUANSHU",
        "profileStatus": "PROVISIONAL_PENDING_HW3_TIANKONG",
        "evidenceRef": "PS-A-18 (W1 G:77-78; WS1:584)",
        "conditionDescription": "Vô Chính Diệu Mệnh (`no_major`) meeting 天空 (mapped to hour-star Địa Không pending HW3-B-02, `7152`); 三合加殺化忌 worsens, 吉星 mitigates.",
        "condition": {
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
            }
          ]
        },
        "exclusion": null
      },
      "TRUNG_CHAU": {
        "profileId": "TRUNG_CHAU",
        "profileStatus": "ATTRIBUTION_SUMMARY_TU_DAI_KHONG_VONG",
        "evidenceRef": "thanh-pha-bien-conditions.json#tuDaiKhongVongAndSp01",
        "conditionDescription": "Treats Tuần, Triệt, Địa Không, Thiên Không jointly as Tứ Đại Không Vong over VCD Mệnh without age-30 Triệt decay.",
        "condition": {
          "op": "and",
          "items": [
            {
              "op": "no_major",
              "target": "menh"
            },
            {
              "op": "or",
              "items": [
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
                  "op": "marker",
                  "markers": [
                    "tuan",
                    "triet"
                  ],
                  "scope": "target",
                  "target": "menh"
                }
              ]
            }
          ]
        },
        "exclusion": null
      }
    },
    "quarantinedProfiles": [
      "MODERN_HEURISTIC_DO_NOT_ADOPT"
    ],
    "conflictHold": {
      "decided": false,
      "disputed": true,
      "reason": "SCHOOL_DISAGREEMENT_UNRESOLVED"
    },
    "governance": {
      "sourceAuthentication": "UNRESOLVED",
      "rights": "UNRESOLVED",
      "editorialRelease": "WITHHELD",
      "promotedToCatalog": false,
      "expertVerified": false,
      "interpretationAllowed": false
    }
  },
  {
    "definitionId": "W3-DISP-11-COMBO_30",
    "formationId": "combo_30",
    "candidateId": "RF-P1-combo_30",
    "researchSpecId": "RESEARCH-SPEC-combo_30",
    "name": "Nhật Nguyệt Tàng Huy",
    "classicalTitleZh": null,
    "cohort": "DISPUTED_DUAL_PROFILE_24",
    "anchors": [
      "menh"
    ],
    "disputeClassification": "ADVERSE_WITH_CONDITIONAL_MITIGATIONS",
    "hedgingRequired": false,
    "disputeAxes": [
      "b3_default_impossible_0_of_518400",
      "cu_mon_inclusion_vs_t1_tang_hung",
      "brightness_fan_bei_lists"
    ],
    "requiredNewOps": [],
    "d2DecisionQuestions": [
      "Eliminate mathematically impossible 0/518400 Sprint 9C modern span? Decide between WS1:855/PS-A-24 (with Cự Môn) vs T1 Tàng Hung (no Cự Môn)?"
    ],
    "schoolProfiles": {
      "W1_QUANSHU": {
        "profileId": "W1_QUANSHU",
        "profileStatus": "PROVISIONAL_BRANCH_LIST_CONFLICT",
        "evidenceRef": "PS-A-24 (WS1:855; W1 G f51R; WS3:402)",
        "conditionDescription": "Both Sun (Dậu-Sửu) and Moon (Mão-Mùi) fallen + Cự Môn in Mệnh TPTC (`39168`), mitigated by 出外離宗 or 三合吉化不加殺.",
        "condition": {
          "op": "and",
          "items": [
            {
              "op": "star_on_branch",
              "starIds": [
                "thai_duong"
              ],
              "branches": [
                "Dậu",
                "Tuất",
                "Hợi",
                "Tý",
                "Sửu"
              ]
            },
            {
              "op": "star_on_branch",
              "starIds": [
                "thai_am"
              ],
              "branches": [
                "Mão",
                "Thìn",
                "Tỵ",
                "Ngọ",
                "Mùi"
              ]
            },
            {
              "op": "stars_in_zone",
              "target": "menh",
              "starIds": [
                "cu_mon"
              ],
              "at": "tam_phuong_tu_chinh",
              "quantifier": "all"
            }
          ]
        },
        "exclusion": null
      },
      "T1_TAN_BIEN": {
        "profileId": "T1_TAN_BIEN",
        "profileStatus": "TITLE_AND_STAR_SPLIT_TANG_HUNG",
        "evidenceRef": "T1 §19.3.4 Nhật Nguyệt Tàng Hung",
        "conditionDescription": "Omits Cự Môn and frames as thủ/chiếu/giáp under fallen luminaries.",
        "condition": {
          "op": "and",
          "items": [
            {
              "op": "star_on_branch",
              "starIds": [
                "thai_duong"
              ],
              "branches": [
                "Dậu",
                "Tuất",
                "Hợi",
                "Tý",
                "Sửu"
              ]
            },
            {
              "op": "star_on_branch",
              "starIds": [
                "thai_am"
              ],
              "branches": [
                "Mão",
                "Thìn",
                "Tỵ",
                "Ngọ",
                "Mùi"
              ]
            }
          ]
        },
        "exclusion": null
      },
      "TRUNG_CHAU": {
        "profileId": "TRUNG_CHAU",
        "profileStatus": "ATTRIBUTION_SUMMARY_KY_SAT_REVERSAL",
        "evidenceRef": "thanh-pha-bien-conditions.json#brightnessInversionsAndPalaceContext",
        "conditionDescription": "Reverses phản bối favorably with Tứ Hóa/Lục Cát; turns severe when combined with Cự Môn Hóa Kỵ or Tứ Sát.",
        "condition": {
          "op": "and",
          "items": [
            {
              "op": "star_on_branch",
              "starIds": [
                "thai_duong"
              ],
              "branches": [
                "Dậu",
                "Tuất",
                "Hợi",
                "Tý",
                "Sửu"
              ]
            },
            {
              "op": "star_on_branch",
              "starIds": [
                "thai_am"
              ],
              "branches": [
                "Mão",
                "Thìn",
                "Tỵ",
                "Ngọ",
                "Mùi"
              ]
            },
            {
              "op": "or",
              "items": [
                {
                  "op": "stars_in_zone",
                  "target": "menh",
                  "starIds": [
                    "cu_mon"
                  ],
                  "at": "tam_phuong_tu_chinh",
                  "quantifier": "all"
                },
                {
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
              ]
            }
          ]
        },
        "exclusion": null
      }
    },
    "quarantinedProfiles": [
      "MODERN_HEURISTIC_DO_NOT_ADOPT"
    ],
    "conflictHold": {
      "decided": false,
      "disputed": true,
      "reason": "SCHOOL_DISAGREEMENT_UNRESOLVED"
    },
    "governance": {
      "sourceAuthentication": "UNRESOLVED",
      "rights": "UNRESOLVED",
      "editorialRelease": "WITHHELD",
      "promotedToCatalog": false,
      "expertVerified": false,
      "interpretationAllowed": false
    }
  },
  {
    "definitionId": "W3-DISP-12-COMBO_35",
    "formationId": "combo_35",
    "candidateId": "RF-P1-combo_35",
    "researchSpecId": "RESEARCH-SPEC-combo_35",
    "name": "Thiên Ất Củng Mệnh",
    "classicalTitleZh": null,
    "cohort": "DISPUTED_DUAL_PROFILE_24",
    "anchors": [
      "menh",
      "than"
    ],
    "disputeClassification": "AUSPICIOUS_CONDITIONAL_ON_SANCTIONED_STARS_AND_EXCLUSIONS",
    "hedgingRequired": false,
    "disputeAxes": [
      "opp_menh_than_ps27_vs_tptc_widened",
      "khoi_viet_stem_selectivity_giap_mau_canh"
    ],
    "requiredNewOps": [
      "than_anchor",
      "birth_stem (D-6 Khôi/Việt table awareness)"
    ],
    "d2DecisionQuestions": [
      "Enforce PS-A-27 opposite seat (Giáp/Mậu/Canh only under standard table, `25920` Mệnh) vs modern TPTC widening (`99360`), and extend to Thân?"
    ],
    "schoolProfiles": {
      "W1_QUANSHU": {
        "profileId": "W1_QUANSHU",
        "profileStatus": "PROVISIONAL_REQUIRES_THAN_AND_D6",
        "evidenceRef": "PS-A-27 (W1 F f43R col 1; WS1:829; WS3 L571)",
        "conditionDescription": "Sitting/facing Tọa Quý Hướng Quý (1 in Mệnh/Thân, 1 opposite: `25920` Mệnh); standard Khôi/Việt table hits ONLY Giáp/Mậu/Canh stems (Sửu-Mùi). WS3 grades Mệnh/Thân best, 三方 next.",
        "condition": {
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
            },
            {
              "op": "and",
              "items": [
                {
                  "op": "stars_in_zone",
                  "target": "than",
                  "starIds": [
                    "thien_khoi"
                  ],
                  "at": "target",
                  "quantifier": "all"
                },
                {
                  "op": "stars_in_zone",
                  "target": "than",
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
                  "target": "than",
                  "starIds": [
                    "thien_viet"
                  ],
                  "at": "target",
                  "quantifier": "all"
                },
                {
                  "op": "stars_in_zone",
                  "target": "than",
                  "starIds": [
                    "thien_khoi"
                  ],
                  "at": "opposite",
                  "quantifier": "all"
                }
              ]
            }
          ]
        },
        "exclusion": null
      },
      "TRUNG_CHAU": {
        "profileId": "TRUNG_CHAU",
        "profileStatus": "ATTRIBUTION_SUMMARY_PAIR_COMPLETENESS",
        "evidenceRef": "thanh-pha-bien-conditions.json#lucCatPairCompleteness",
        "conditionDescription": "Requires mutual Khôi/Việt 雙見 rather than singleton patronage; warns Bính/Đinh/Nhâm/Quý never achieve pair trine/opposition.",
        "condition": {
          "op": "stars_in_zone",
          "target": "menh",
          "starIds": [
            "thien_khoi",
            "thien_viet"
          ],
          "at": "aspect",
          "quantifier": "all"
        },
        "exclusion": null
      }
    },
    "quarantinedProfiles": [
      "MODERN_HEURISTIC_DO_NOT_ADOPT"
    ],
    "conflictHold": {
      "decided": false,
      "disputed": true,
      "reason": "SCHOOL_DISAGREEMENT_UNRESOLVED"
    },
    "governance": {
      "sourceAuthentication": "UNRESOLVED",
      "rights": "UNRESOLVED",
      "editorialRelease": "WITHHELD",
      "promotedToCatalog": false,
      "expertVerified": false,
      "interpretationAllowed": false
    }
  },
  {
    "definitionId": "W3-DISP-13-COMBO_37",
    "formationId": "combo_37",
    "candidateId": "RF-P1-combo_37",
    "researchSpecId": "RESEARCH-SPEC-combo_37",
    "name": "Văn Tinh Củng Mệnh",
    "classicalTitleZh": null,
    "cohort": "DISPUTED_DUAL_PROFILE_24",
    "anchors": [
      "menh"
    ],
    "disputeClassification": "AUSPICIOUS_CONDITIONAL_ON_SANCTIONED_STARS_AND_EXCLUSIONS",
    "hedgingRequired": false,
    "disputeAxes": [
      "xuong_khuc_only_ps44_vs_ws3_khoa_vs_t1_khoi_viet",
      "catalog_tai_menh_error"
    ],
    "requiredNewOps": [],
    "d2DecisionQuestions": [
      "Adopt PS-A-44 (Xương+Khúc TPTC, `115200`) with WS3:412 Khoa as grade (`51816`), separating T1 Xương+Khúc+Khôi+Việt?"
    ],
    "schoolProfiles": {
      "W1_QUANSHU": {
        "profileId": "W1_QUANSHU",
        "profileStatus": "PROVISIONAL_DUAL_EDITION_LAYER",
        "evidenceRef": "PS-A-44 (W1 F f45R; WS1:566 文星暗拱; WS3:412 文科拱照)",
        "conditionDescription": "WS1 文星暗拱 requires Xương+Khúc in Mệnh TPTC (`115200`); WS3:412 文科拱照 adds Hóa Khoa (`51816` with Xương+Khúc+Khoa in TPTC including Mậu Hữu Bật + Nhâm Tả Phù Hóa Khoa).",
        "condition": {
          "op": "stars_in_zone",
          "target": "menh",
          "starIds": [
            "van_xuong",
            "van_khuc"
          ],
          "at": "tam_phuong_tu_chinh",
          "quantifier": "all"
        },
        "exclusion": null
      },
      "T1_TAN_BIEN": {
        "profileId": "T1_TAN_BIEN",
        "profileStatus": "DISTINCT_SUPPORT_SET",
        "evidenceRef": "T1 (Xương Khúc Khôi Việt vs V1 Xương+Khoa)",
        "conditionDescription": "Pairs Văn Xương, Văn Khúc with Thiên Khôi, Thiên Việt rather than Hóa Khoa.",
        "condition": {
          "op": "stars_in_zone",
          "target": "menh",
          "starIds": [
            "van_xuong",
            "van_khuc",
            "thien_khoi",
            "thien_viet"
          ],
          "at": "tam_phuong_tu_chinh",
          "quantifier": "all"
        },
        "exclusion": null
      },
      "TRUNG_CHAU": {
        "profileId": "TRUNG_CHAU",
        "profileStatus": "ATTRIBUTION_SUMMARY_PAIR_AND_KY",
        "evidenceRef": "thanh-pha-bien-conditions.json#lucCatPairCompleteness",
        "conditionDescription": "Emphasizes Xương+Khúc 雙見 symmetry and warns Xương/Khúc Hóa Kỵ vulnerability in Bính/Tân/Kỷ stems.",
        "condition": {
          "op": "stars_in_zone",
          "target": "menh",
          "starIds": [
            "van_xuong",
            "van_khuc"
          ],
          "at": "tam_phuong_tu_chinh",
          "quantifier": "all"
        },
        "exclusion": null
      }
    },
    "quarantinedProfiles": [
      "MODERN_HEURISTIC_DO_NOT_ADOPT"
    ],
    "conflictHold": {
      "decided": false,
      "disputed": true,
      "reason": "SCHOOL_DISAGREEMENT_UNRESOLVED"
    },
    "governance": {
      "sourceAuthentication": "UNRESOLVED",
      "rights": "UNRESOLVED",
      "editorialRelease": "WITHHELD",
      "promotedToCatalog": false,
      "expertVerified": false,
      "interpretationAllowed": false
    }
  },
  {
    "definitionId": "W3-DISP-14-COMBO_46",
    "formationId": "combo_46",
    "candidateId": "RF-P1-combo_46",
    "researchSpecId": "RESEARCH-SPEC-combo_46",
    "name": "Khúc Ám Đồng Cung",
    "classicalTitleZh": null,
    "cohort": "DISPUTED_DUAL_PROFILE_24",
    "anchors": [
      "menh"
    ],
    "disputeClassification": "ADVERSE_WITH_CONDITIONAL_MITIGATIONS",
    "hedgingRequired": false,
    "disputeAxes": [
      "co_host_any_palace_ws1_vs_menh_only",
      "catalog_hoi_chieu_error",
      "ws1_367_ngo_tuat_kinh_da"
    ],
    "requiredNewOps": [
      "co_host_any_palace"
    ],
    "d2DecisionQuestions": [
      "Adopt EXT-03 co_host_any_palace (`43200`) for WS1:365 共其度 or retain Mệnh-scoped internal formula (`3600`), rejecting catalog hội chiếu?"
    ],
    "schoolProfiles": {
      "W1_QUANSHU": {
        "profileId": "W1_QUANSHU",
        "profileStatus": "PROVISIONAL_REQUIRES_COHOST_ANY_PALACE",
        "evidenceRef": "WS1:365; WS1:367; IZ2:403",
        "conditionDescription": "Văn Khúc + Cự Môn in same palace (`共其度`) anywhere (`43200`), with WS1:367 Ngọ/Tuất hãm + Kình/Đà xung phá aggravation.",
        "condition": {
          "op": "co_host_any_palace",
          "starIds": [
            "van_khuc",
            "cu_mon"
          ],
          "quantifier": "all"
        },
        "exclusion": null
      }
    },
    "quarantinedProfiles": [
      "MODERN_HEURISTIC_DO_NOT_ADOPT"
    ],
    "conflictHold": {
      "decided": false,
      "disputed": true,
      "reason": "SCHOOL_DISAGREEMENT_UNRESOLVED"
    },
    "governance": {
      "sourceAuthentication": "UNRESOLVED",
      "rights": "UNRESOLVED",
      "editorialRelease": "WITHHELD",
      "promotedToCatalog": false,
      "expertVerified": false,
      "interpretationAllowed": false
    }
  },
  {
    "definitionId": "W3-DISP-15-COMBO_47",
    "formationId": "combo_47",
    "candidateId": "RF-P1-combo_47",
    "researchSpecId": "RESEARCH-SPEC-combo_47",
    "name": "Thiên Cơ Tỵ Hợi",
    "classicalTitleZh": null,
    "cohort": "DISPUTED_DUAL_PROFILE_24",
    "anchors": [
      "menh"
    ],
    "disputeClassification": "MIXED_SCHOOL_OR_CONDITION_DEPENDENT",
    "hedgingRequired": false,
    "disputeAxes": [
      "no_named_formation_title",
      "polarity_reversal_ws1_auspicious_vs_w2_147_sat_adverse",
      "ty_dau_suu_hoi_branches"
    ],
    "requiredNewOps": [
      "sole_major"
    ],
    "d2DecisionQuestions": [
      "Mark no-named-cách or split WS1 Đắc Địa auspicious vs W2:147 Tỵ/Dậu/Sửu/Hợi + Cự/Sát/Kỵ adverse? Resolve Tỵ/Hợi brightness (T1 vs WS3:363)?"
    ],
    "schoolProfiles": {
      "W1_QUANSHU": {
        "profileId": "W1_QUANSHU",
        "profileStatus": "UNRESOLVED_INTERNAL_BRANCH_AND_POLARITY_SPLIT",
        "evidenceRef": "WS1 得地訣 (auspicious) vs W1 D:104 / WS3:372 (巳酉) vs W2:147 (巳酉丑亥+Cự/Sát/Kỵ)",
        "conditionDescription": "No named cách 天機巳亥; WS1 treats Tỵ/Hợi favorably while W1 D:104 (`7200` at Tỵ/Dậu) and W2:147 (+Cự/Kình/Đà/Hỏa/Linh/Kỵ) treat it adversely.",
        "condition": {
          "op": "or",
          "items": [
            {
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
            },
            {
              "op": "and",
              "items": [
                {
                  "op": "branch",
                  "target": "menh",
                  "branches": [
                    "Tỵ",
                    "Dậu",
                    "Sửu",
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
                    "cu_mon",
                    "kinh_duong",
                    "da_la",
                    "hoa_tinh",
                    "linh_tinh",
                    "hoa_ky"
                  ],
                  "at": "aspect",
                  "quantifier": "any"
                }
              ]
            }
          ]
        },
        "exclusion": null
      },
      "T1_TAN_BIEN": {
        "profileId": "T1_TAN_BIEN",
        "profileStatus": "BRIGHTNESS_CONFLICT_WITH_WS3",
        "evidenceRef": "T1 (Tỵ vượng, Hợi hãm) vs V1 p.146 (auspicious)",
        "conditionDescription": "T1 assigns Tỵ vượng / Hợi hãm while WS3:363 omits Tỵ/Hợi from 陷; V1 p.146 remains auspicious.",
        "condition": {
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
              "op": "brightness",
              "target": "menh",
              "starId": "thien_co",
              "grade": "V|H"
            }
          ]
        },
        "exclusion": null
      },
      "TRUNG_CHAU": {
        "profileId": "TRUNG_CHAU",
        "profileStatus": "ATTRIBUTION_SUMMARY_MOBILITY_AND_TU_HOA",
        "evidenceRef": "thanh-pha-bien-conditions.json#brightnessInversionsAndPalaceContext",
        "conditionDescription": "Reinterprets solo Cơ at Tỵ/Hợi opposite Âm as mobility/restlessness modulated by Tứ Hóa rather than fixed moral stigma.",
        "condition": {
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
              "op": "sole_major",
              "target": "menh",
              "starId": "thien_co"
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
        },
        "exclusion": null
      }
    },
    "quarantinedProfiles": [
      "MODERN_HEURISTIC_DO_NOT_ADOPT"
    ],
    "conflictHold": {
      "decided": false,
      "disputed": true,
      "reason": "SCHOOL_DISAGREEMENT_UNRESOLVED"
    },
    "governance": {
      "sourceAuthentication": "UNRESOLVED",
      "rights": "UNRESOLVED",
      "editorialRelease": "WITHHELD",
      "promotedToCatalog": false,
      "expertVerified": false,
      "interpretationAllowed": false
    }
  },
  {
    "definitionId": "W3-DISP-16-COMBO_50",
    "formationId": "combo_50",
    "candidateId": "RF-P1-combo_50",
    "researchSpecId": "RESEARCH-SPEC-combo_50",
    "name": "Lộ Bàng Mai Thi",
    "classicalTitleZh": null,
    "cohort": "DISPUTED_DUAL_PROFILE_24",
    "anchors": [
      "menh",
      "thien_di"
    ],
    "disputeClassification": "ADVERSE_WITH_CONDITIONAL_MITIGATIONS",
    "hedgingRequired": true,
    "disputeAxes": [
      "combo20_mui_polarity_collision",
      "ws3_515_thien_di_second_route",
      "unattested_kinh_da_and_gating_ky"
    ],
    "requiredNewOps": [
      "than_anchor",
      "co_host_any_palace"
    ],
    "d2DecisionQuestions": [
      "Preserve hedging + polarity warning against combo_20 at Mùi? Include WS3:515 Thiên Di Liêm+Hao (`7632`) as sibling route and demote Hóa Kỵ from gate to aggravation?"
    ],
    "schoolProfiles": {
      "W1_QUANSHU": {
        "profileId": "W1_QUANSHU",
        "profileStatus": "DUAL_ROUTE_CONFLICTS_WITH_COMBO20",
        "evidenceRef": "PS-A-45 (WS1:44; WS3:515; W1 F f40L)",
        "conditionDescription": "Route 1: Liêm+Sát same palace (Mệnh/Thân/any palace, Sửu/Mùi: `7200` Mệnh; conflicts at Mùi with combo_20). Route 2 (WS3:515): Liêm + Đại/Tiểu Hao in Thiên Di (`7632`). Hóa Kỵ worsens only. Mandatory OD-INTERP-01 mortality hedging.",
        "condition": {
          "op": "or",
          "items": [
            {
              "op": "co_host_any_palace",
              "starIds": [
                "liem_trinh",
                "that_sat"
              ],
              "quantifier": "all"
            },
            {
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
          ]
        },
        "exclusion": null
      }
    },
    "quarantinedProfiles": [
      "MODERN_HEURISTIC_DO_NOT_ADOPT"
    ],
    "conflictHold": {
      "decided": false,
      "disputed": true,
      "reason": "SCHOOL_DISAGREEMENT_UNRESOLVED"
    },
    "governance": {
      "sourceAuthentication": "UNRESOLVED",
      "rights": "UNRESOLVED",
      "editorialRelease": "WITHHELD",
      "promotedToCatalog": false,
      "expertVerified": false,
      "interpretationAllowed": false
    }
  },
  {
    "definitionId": "W3-DISP-17-COMBO_53",
    "formationId": "combo_53",
    "candidateId": "RF-P1-combo_53",
    "researchSpecId": "RESEARCH-SPEC-combo_53",
    "name": "Cát Xứ Tàng Hung",
    "classicalTitleZh": null,
    "cohort": "DISPUTED_DUAL_PROFILE_24",
    "anchors": [
      "menh"
    ],
    "disputeClassification": "ADVERSE_WITH_CONDITIONAL_MITIGATIONS",
    "hedgingRequired": false,
    "disputeAxes": [
      "w1_loc_xung_pha_vs_b3_bright_triet_kiep",
      "t1_pha_quan_literal_vs_v1_generic",
      "d7_temporal_han_phung"
    ],
    "requiredNewOps": [
      "temporal_limit (for W1 C:75 限逢)",
      "co_host_any_palace"
    ],
    "d2DecisionQuestions": [
      "Deprecate B3 bright-major+Triệt/Kiếp disabled heuristic (`101784`)? Adopt W1 Lộc+Hóa Kỵ/Sát xung phá (`9504` natal) and separate T1 Phá Quân vs D-7 限逢?"
    ],
    "schoolProfiles": {
      "W1_QUANSHU": {
        "profileId": "W1_QUANSHU",
        "profileStatus": "PROVISIONAL_NATAL_PROXY_PLUS_D7",
        "evidenceRef": "W1 C:75 (限逢); 太微賦; WS3:595",
        "conditionDescription": "Lộc Tồn/Hóa Lộc in Mệnh or TPTC clashed opposite by Hóa Kỵ (`9504` natal) or Phá Quân; also applies to temporal limits (W1 C:75).",
        "condition": {
          "op": "or",
          "items": [
            {
              "op": "and",
              "items": [
                {
                  "op": "stars_in_zone",
                  "target": "menh",
                  "starIds": [
                    "loc_ton",
                    "hoa_loc"
                  ],
                  "at": "tam_hop",
                  "quantifier": "any"
                },
                {
                  "op": "or",
                  "items": [
                    {
                      "op": "stars_in_zone",
                      "target": "menh",
                      "starIds": [
                        "hoa_ky"
                      ],
                      "at": "opposite",
                      "quantifier": "all"
                    },
                    {
                      "op": "stars_in_zone",
                      "target": "menh",
                      "starIds": [
                        "pha_quan"
                      ],
                      "at": "opposite",
                      "quantifier": "all"
                    }
                  ]
                }
              ]
            },
            {
              "op": "temporal_limit",
              "scope": "da_han|luu_nien",
              "condition": "Lộc clashed by Kỵ/Sát"
            }
          ]
        },
        "exclusion": null
      },
      "T1_TAN_BIEN": {
        "profileId": "T1_TAN_BIEN",
        "profileStatus": "DISTINCT_PHA_QUAN_READING",
        "evidenceRef": "T1 reading 破 as star Phá Quân (vs T1 §19.3.4 Nhật Nguyệt Tàng Hung)",
        "conditionDescription": "T1 reads 破 specifically as Phá Quân clashing Lộc rather than generic 沖破.",
        "condition": {
          "op": "and",
          "items": [
            {
              "op": "stars_in_zone",
              "target": "menh",
              "starIds": [
                "loc_ton",
                "hoa_loc"
              ],
              "at": "target",
              "quantifier": "any"
            },
            {
              "op": "stars_in_zone",
              "target": "menh",
              "starIds": [
                "pha_quan"
              ],
              "at": "opposite",
              "quantifier": "all"
            }
          ]
        },
        "exclusion": null
      },
      "TRUNG_CHAU": {
        "profileId": "TRUNG_CHAU",
        "profileStatus": "ATTRIBUTION_SUMMARY_BROAD_SYSTEM_EROSION",
        "evidenceRef": "thanh-pha-bien-conditions.json#catXuTangHungB3Contrast",
        "conditionDescription": "Generalizes Cát Xứ Tàng Hung to noble patterns eroded by singleton Lục Cát, hidden Hóa Kỵ, Không Khố, or weak Thân/Phúc Đức.",
        "condition": {
          "op": "and",
          "items": [
            {
              "op": "stars_in_zone",
              "target": "menh",
              "starIds": [
                "loc_ton",
                "hoa_loc"
              ],
              "at": "tam_phuong_tu_chinh",
              "quantifier": "any"
            },
            {
              "op": "or",
              "items": [
                {
                  "op": "stars_in_zone",
                  "target": "menh",
                  "starIds": [
                    "hoa_ky"
                  ],
                  "at": "tam_phuong_tu_chinh",
                  "quantifier": "all"
                },
                {
                  "op": "stars_in_zone",
                  "target": "menh",
                  "starIds": [
                    "dia_khong",
                    "dia_kiep"
                  ],
                  "at": "tam_phuong_tu_chinh",
                  "quantifier": "any"
                }
              ]
            }
          ]
        },
        "exclusion": null
      }
    },
    "quarantinedProfiles": [
      "MODERN_HEURISTIC_DO_NOT_ADOPT"
    ],
    "conflictHold": {
      "decided": false,
      "disputed": true,
      "reason": "SCHOOL_DISAGREEMENT_UNRESOLVED"
    },
    "governance": {
      "sourceAuthentication": "UNRESOLVED",
      "rights": "UNRESOLVED",
      "editorialRelease": "WITHHELD",
      "promotedToCatalog": false,
      "expertVerified": false,
      "interpretationAllowed": false
    }
  },
  {
    "definitionId": "W3-DISP-18-COMBO_56",
    "formationId": "combo_56",
    "candidateId": "RF-P1-combo_56",
    "researchSpecId": "RESEARCH-SPEC-combo_56",
    "name": "Chúng Thủy Triều Đông",
    "classicalTitleZh": null,
    "cohort": "DISPUTED_DUAL_PROFILE_24",
    "anchors": [
      "menh"
    ],
    "disputeClassification": "AUSPICIOUS_CONDITIONAL_ON_SANCTIONED_STARS_AND_EXCLUSIONS",
    "hedgingRequired": false,
    "disputeAxes": [
      "ws1_wen_hao_dan_mao_vs_t1_song_hao_mao_dau",
      "b3_same_palace_impossible_0_of_518400"
    ],
    "requiredNewOps": [],
    "d2DecisionQuestions": [
      "Reject impossible B3 same-palace Song Hao (`0/518400`)? Choose between T1/V1 Song Hao opposite at Mão/Dậu (`25920`) vs W1 太微賦 文耗居寅卯 (`4320`, pending 文耗 identity)?"
    ],
    "schoolProfiles": {
      "W1_QUANSHU": {
        "profileId": "W1_QUANSHU",
        "profileStatus": "STAR_IDENTITY_UNRESOLVED_WEN_HAO",
        "evidenceRef": "W1 太微賦 文耗居寅卯",
        "conditionDescription": "W1 太微賦 states 文耗居寅卯 (`4320` for Văn Xương/Khúc + Đại/Tiểu Hao at Dần/Mão), whose 文耗 compound star identity remains UNRESOLVED.",
        "condition": {
          "op": "and",
          "items": [
            {
              "op": "branch",
              "target": "menh",
              "branches": [
                "Dần",
                "Mão"
              ]
            },
            {
              "op": "stars_in_zone",
              "target": "menh",
              "starIds": [
                "van_xuong",
                "van_khuc"
              ],
              "at": "target",
              "quantifier": "any"
            },
            {
              "op": "stars_in_zone",
              "target": "menh",
              "starIds": [
                "dai_hao",
                "tieu_hao"
              ],
              "at": "target",
              "quantifier": "any"
            }
          ]
        },
        "exclusion": null
      },
      "T1_TAN_BIEN": {
        "profileId": "T1_TAN_BIEN",
        "profileStatus": "GEOMETRIC_OPPOSITION_MAO_DAU",
        "evidenceRef": "T1 / V1 Mão/Dậu Song Hao",
        "conditionDescription": "Mệnh at Mão/Dậu with Đại Hao and Tiểu Hao facing across Mão-Dậu (`25920`); T1 notes Hóa Lộc/Cự/Cơ qualifiers.",
        "condition": {
          "op": "and",
          "items": [
            {
              "op": "branch",
              "target": "menh",
              "branches": [
                "Mão",
                "Dậu"
              ]
            },
            {
              "op": "stars_in_zone",
              "target": "menh",
              "starIds": [
                "dai_hao",
                "tieu_hao"
              ],
              "at": "tam_phuong_tu_chinh",
              "quantifier": "all"
            }
          ]
        },
        "exclusion": null
      }
    },
    "quarantinedProfiles": [
      "MODERN_HEURISTIC_DO_NOT_ADOPT"
    ],
    "conflictHold": {
      "decided": false,
      "disputed": true,
      "reason": "SCHOOL_DISAGREEMENT_UNRESOLVED"
    },
    "governance": {
      "sourceAuthentication": "UNRESOLVED",
      "rights": "UNRESOLVED",
      "editorialRelease": "WITHHELD",
      "promotedToCatalog": false,
      "expertVerified": false,
      "interpretationAllowed": false
    }
  },
  {
    "definitionId": "W3-DISP-19-COMBO_62",
    "formationId": "combo_62",
    "candidateId": "RF-P1-combo_62",
    "researchSpecId": "RESEARCH-SPEC-combo_62",
    "name": "Đồng Lương Tỵ Hợi",
    "classicalTitleZh": null,
    "cohort": "DISPUTED_DUAL_PROFILE_24",
    "anchors": [
      "menh"
    ],
    "disputeClassification": "AUSPICIOUS_CONDITIONAL_ON_SANCTIONED_STARS_AND_EXCLUSIONS",
    "hedgingRequired": false,
    "disputeAxes": [
      "t1_either_dong_or_luong_vs_formulaV1_dong_only",
      "v1_luong_nguyet_reading",
      "impossible_dong_cung_ty_hoi"
    ],
    "requiredNewOps": [
      "sole_major (legacy comparison only)",
      "gender (if female prose scoped)"
    ],
    "d2DecisionQuestions": [
      "Adopt PS-A-43 allowing either Đồng or Lương in Mệnh at Tỵ/Hợi (`14976`) vs formulaV1 Đồng-only (`7488`)? Reject catalog đồng cung at Tỵ/Hợi and note V1 梁月 divergence?"
    ],
    "schoolProfiles": {
      "W1_QUANSHU": {
        "profileId": "W1_QUANSHU",
        "profileStatus": "PALEOGRAPHIC_ANOMALY_AND_SAT_GRADE",
        "evidenceRef": "WS3:345 (己亥 anomaly -> 巳亥, 刑忌殺 → 下賤)",
        "conditionDescription": "WS3:345 records 梁同 with 己亥->巳亥 orthography and notes 刑/忌/殺 degrades to lower grade.",
        "condition": {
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
        },
        "exclusion": null
      },
      "T1_TAN_BIEN": {
        "profileId": "T1_TAN_BIEN",
        "profileStatus": "PS_A_43_SYMMETRIC_AXIS",
        "evidenceRef": "T1 p.94 vs V1 p.38 (梁月)",
        "conditionDescription": "T1 p.94 validates EITHER Thiên Đồng or Thiên Lương seated in Mệnh at Tỵ/Hợi with the other opposite (`14976`). Contrasts with V1 p.38 reading 梁月 (Thái Âm).",
        "condition": {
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
        },
        "exclusion": null
      },
      "TRUNG_CHAU": {
        "profileId": "TRUNG_CHAU",
        "profileStatus": "ATTRIBUTION_SUMMARY_MOBILITY_AND_TU_HOA",
        "evidenceRef": "thanh-pha-bien-conditions.json#brightnessInversionsAndPalaceContext",
        "conditionDescription": "Reads Đồng at Tỵ/Hợi opposite Lương via mobility and Tứ Hóa (Canh Đồng Kỵ vs Đinh/Bính Lộc/Quyền) rather than fixed moral stigma.",
        "condition": {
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
              "op": "sole_major",
              "target": "menh",
              "starId": "thien_dong"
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
        "exclusion": null
      }
    },
    "quarantinedProfiles": [
      "MODERN_HEURISTIC_DO_NOT_ADOPT"
    ],
    "conflictHold": {
      "decided": false,
      "disputed": true,
      "reason": "SCHOOL_DISAGREEMENT_UNRESOLVED"
    },
    "governance": {
      "sourceAuthentication": "UNRESOLVED",
      "rights": "UNRESOLVED",
      "editorialRelease": "WITHHELD",
      "promotedToCatalog": false,
      "expertVerified": false,
      "interpretationAllowed": false
    }
  },
  {
    "definitionId": "W3-DISP-20-PATTERNS_21",
    "formationId": "patterns-21",
    "candidateId": "RF-P1-W1-patterns-21",
    "researchSpecId": "RESEARCH-SPEC-patterns-21",
    "name": "Khôi Việt Giáp Mệnh",
    "classicalTitleZh": "魁鉞夾命",
    "cohort": "DISPUTED_DUAL_PROFILE_24",
    "anchors": [
      "menh"
    ],
    "disputeClassification": "AUSPICIOUS_NOBILITY",
    "hedgingRequired": false,
    "disputeAxes": [
      "d6_khoi_viet_binh_dinh_table_dependency",
      "separate_from_combo35"
    ],
    "requiredNewOps": [],
    "d2DecisionQuestions": [
      "Keep separate from combo_35 坐貴向貴? Pin D-6 Khôi/Việt table (`Bính/Đinh` `Hợi/Dậu` vs `WS2 Hợi/Tuất`) before release?"
    ],
    "schoolProfiles": {
      "W1_QUANSHU": {
        "profileId": "W1_QUANSHU",
        "profileStatus": "PURE_GEOMETRY_GATED_ON_D6",
        "evidenceRef": "W1 卷五; W1 E:159; W1 F:30; W1 一十四等訣",
        "conditionDescription": "Thiên Khôi and Thiên Việt flank Mệnh (`17280`; under standard table hits ONLY Thìn/Tuất at `Mão+Tỵ` or `Dậu+Hợi` stems `Ất/Bính/Đinh/Kỷ/Tân/Nhâm/Quý`). Bính/Đinh branches depend on D-6 table.",
        "condition": {
          "op": "flank_split",
          "target": "menh",
          "starIds": [
            "thien_khoi",
            "thien_viet"
          ]
        },
        "exclusion": null
      },
      "TRUNG_CHAU": {
        "profileId": "TRUNG_CHAU",
        "profileStatus": "ATTRIBUTION_SUMMARY_PAIR_COMPLETENESS",
        "evidenceRef": "thanh-pha-bien-conditions.json#lucCatPairCompleteness",
        "conditionDescription": "Counts symmetric flanking as Lục Cát pair completeness (雙見), distinct from combo_35 sitting/facing.",
        "condition": {
          "op": "flank_split",
          "target": "menh",
          "starIds": [
            "thien_khoi",
            "thien_viet"
          ]
        },
        "exclusion": null
      }
    },
    "quarantinedProfiles": [],
    "conflictHold": {
      "decided": false,
      "disputed": true,
      "reason": "SCHOOL_DISAGREEMENT_UNRESOLVED"
    },
    "governance": {
      "sourceAuthentication": "UNRESOLVED",
      "rights": "UNRESOLVED",
      "editorialRelease": "WITHHELD",
      "promotedToCatalog": false,
      "expertVerified": false,
      "interpretationAllowed": false
    }
  },
  {
    "definitionId": "W3-DISP-21-PATTERNS_27",
    "formationId": "patterns-27",
    "candidateId": "RF-P1-W1-patterns-27",
    "researchSpecId": "RESEARCH-SPEC-patterns-27",
    "name": "Hỏa Linh Giáp Mệnh",
    "classicalTitleZh": "火鈴夾命",
    "cohort": "DISPUTED_DUAL_PROFILE_24",
    "anchors": [
      "menh"
    ],
    "disputeClassification": "ADVERSE_WITH_CONDITIONAL_MITIGATIONS",
    "hedgingRequired": false,
    "disputeAxes": [
      "hoa_linh_directional_school_split_bidirectional_vs_forward_only",
      "hoa_ky_aggravation"
    ],
    "requiredNewOps": [],
    "d2DecisionQuestions": [
      "Confirm B3 bidirectional Yin/Yang Hỏa/Linh placement table (`7200`) vs modern forward-only software school?"
    ],
    "schoolProfiles": {
      "W1_QUANSHU": {
        "profileId": "W1_QUANSHU",
        "profileStatus": "DIRECTIONAL_TABLE_SENSITIVE",
        "evidenceRef": "W1 卷五; W1 卷二 一十四等訣 (夾忌尤凶)",
        "conditionDescription": "Hỏa Tinh and Linh Tinh flank Mệnh (`7200` under bidirectional placement), worsened if Hóa Kỵ sits inside/flanking (`夾忌尤凶`), mitigated by benefics.",
        "condition": {
          "op": "flank_split",
          "target": "menh",
          "starIds": [
            "hoa_tinh",
            "linh_tinh"
          ]
        },
        "exclusion": null
      },
      "T1_TAN_BIEN": {
        "profileId": "T1_TAN_BIEN",
        "profileStatus": "BIDIRECTIONAL_HOA_LINH_MATCHES_B3",
        "evidenceRef": "cross-school-disputes.json Hỏa/Linh directional table",
        "conditionDescription": "Bidirectional Yin/Yang stem-polarity placement aligns with B3 engine default (`7200`).",
        "condition": {
          "op": "flank_split",
          "target": "menh",
          "starIds": [
            "hoa_tinh",
            "linh_tinh"
          ]
        },
        "exclusion": null
      }
    },
    "quarantinedProfiles": [
      "MODERN_HEURISTIC_DO_NOT_ADOPT"
    ],
    "conflictHold": {
      "decided": false,
      "disputed": true,
      "reason": "SCHOOL_DISAGREEMENT_UNRESOLVED"
    },
    "governance": {
      "sourceAuthentication": "UNRESOLVED",
      "rights": "UNRESOLVED",
      "editorialRelease": "WITHHELD",
      "promotedToCatalog": false,
      "expertVerified": false,
      "interpretationAllowed": false
    }
  },
  {
    "definitionId": "W3-DISP-22-DINGGUI_08",
    "formationId": "dinggui-08",
    "candidateId": "RF-P1-W1-dinggui-08",
    "researchSpecId": "RESEARCH-SPEC-dinggui-08",
    "name": "Lộc Mã Bội Ấn",
    "classicalTitleZh": "祿馬佩印",
    "cohort": "DISPUTED_DUAL_PROFILE_24",
    "anchors": [
      "menh"
    ],
    "disputeClassification": "AUSPICIOUS_PENDING_DIRECTIONAL_RULING",
    "hedgingRequired": false,
    "disputeAxes": [
      "clockwise_next_vs_ccw_prev_meaning_of_ma_qian",
      "upstream_false_impossibility_claim",
      "d3_hoa_loc_vs_loc_ton"
    ],
    "requiredNewOps": [
      "relative_offset_branch"
    ],
    "requiredNewExtensions": [
      "EXT-07-relative_offset_branch"
    ],
    "d2DecisionQuestions": [
      "Adjudicate CW-62 syntactic seating ([Ma+An]@Menh + Loc@±1 vs Ma@Menh + [Loc+An]@+1), D-2 directional meaning of 馬前 (clockwise +1 `1512` vs CCW -1 `864`), and bare Loc vs D-3 Hóa Lộc allowance; reject upstream false substitution 马后一宫."
    ],
    "schoolProfiles": {
      "W1_QUANSHU_MA_AN_MENH_PLUS1": {
        "profileId": "W1_QUANSHU_MA_AN_MENH_PLUS1",
        "profileStatus": "HELD_PENDING_CW62_OWNER_ADJUDICATION",
        "evidenceRef": "W1 卷二 定貴局 馬前有祿印星同宮是也 (+1 CW)",
        "conditionDescription": "Reading A1 (+1 CW): Thiên Mã + Thiên Tướng in Mệnh, Lộc Tồn/Hóa Lộc at Mệnh +1.",
        "condition": {
          "op": "and",
          "items": [
            {
              "op": "stars_in_zone",
              "target": "menh",
              "starIds": [
                "thien_ma",
                "thien_tuong"
              ],
              "at": "target",
              "quantifier": "all"
            },
            {
              "op": "relative_offset_branch",
              "target": "menh",
              "starIds": [
                "loc_ton",
                "hoa_loc"
              ],
              "offset": 1,
              "quantifier": "any"
            }
          ]
        },
        "exclusion": null
      },
      "W1_QUANSHU_MA_AN_MENH_MINUS1": {
        "profileId": "W1_QUANSHU_MA_AN_MENH_MINUS1",
        "profileStatus": "HELD_PENDING_CW62_OWNER_ADJUDICATION",
        "evidenceRef": "W1 卷二 定貴局 馬前有祿印星同宮是也 (-1 CCW)",
        "conditionDescription": "Reading A2 (-1 CCW): Thiên Mã + Thiên Tướng in Mệnh, Lộc Tồn/Hóa Lộc at Mệnh -1.",
        "condition": {
          "op": "and",
          "items": [
            {
              "op": "stars_in_zone",
              "target": "menh",
              "starIds": [
                "thien_ma",
                "thien_tuong"
              ],
              "at": "target",
              "quantifier": "all"
            },
            {
              "op": "relative_offset_branch",
              "target": "menh",
              "starIds": [
                "loc_ton",
                "hoa_loc"
              ],
              "offset": -1,
              "quantifier": "any"
            }
          ]
        },
        "exclusion": null
      },
      "W1_CANDIDATE_MA_MENH_AN_LOC_PLUS1": {
        "profileId": "W1_CANDIDATE_MA_MENH_AN_LOC_PLUS1",
        "profileStatus": "HELD_PENDING_CW62_OWNER_ADJUDICATION",
        "evidenceRef": "W1 卷二 定貴局 (candidate/POS-1 syntactic branch: Ma@Menh, [Loc+An]@+1)",
        "conditionDescription": "Reading B1 (+1 CW): Thiên Mã in Mệnh, Thiên Tướng + Lộc Tồn/Hóa Lộc co-resident at Mệnh +1.",
        "condition": {
          "op": "and",
          "items": [
            {
              "op": "stars_in_zone",
              "target": "menh",
              "starIds": [
                "thien_ma"
              ],
              "at": "target",
              "quantifier": "all"
            },
            {
              "op": "relative_offset_branch",
              "target": "menh",
              "starIds": [
                "thien_tuong"
              ],
              "offset": 1,
              "quantifier": "all"
            },
            {
              "op": "relative_offset_branch",
              "target": "menh",
              "starIds": [
                "loc_ton",
                "hoa_loc"
              ],
              "offset": 1,
              "quantifier": "any"
            }
          ]
        },
        "exclusion": null
      },
      "W1_CANDIDATE_MA_MENH_AN_LOC_MINUS1": {
        "profileId": "W1_CANDIDATE_MA_MENH_AN_LOC_MINUS1",
        "profileStatus": "HELD_PENDING_CW62_OWNER_ADJUDICATION",
        "evidenceRef": "W1 卷二 定貴局 (candidate CCW branch: Ma@Menh, [Loc+An]@-1)",
        "conditionDescription": "Reading B2 (-1 CCW): Thiên Mã in Mệnh, Thiên Tướng + Lộc Tồn/Hóa Lộc co-resident at Mệnh -1.",
        "condition": {
          "op": "and",
          "items": [
            {
              "op": "stars_in_zone",
              "target": "menh",
              "starIds": [
                "thien_ma"
              ],
              "at": "target",
              "quantifier": "all"
            },
            {
              "op": "relative_offset_branch",
              "target": "menh",
              "starIds": [
                "thien_tuong"
              ],
              "offset": -1,
              "quantifier": "all"
            },
            {
              "op": "relative_offset_branch",
              "target": "menh",
              "starIds": [
                "loc_ton",
                "hoa_loc"
              ],
              "offset": -1,
              "quantifier": "any"
            }
          ]
        },
        "exclusion": null
      }
    },
    "quarantinedProfiles": [
      "MODERN_HEURISTIC_DO_NOT_ADOPT"
    ],
    "conflictHold": {
      "decided": false,
      "disputed": true,
      "reason": "CW62_SEATING_AND_DIRECTION_DISPUTE_UNRESOLVED"
    },
    "governance": {
      "sourceAuthentication": "UNRESOLVED",
      "rights": "UNRESOLVED",
      "editorialRelease": "WITHHELD",
      "promotedToCatalog": false,
      "expertVerified": false,
      "interpretationAllowed": false
    }
  },
  {
    "definitionId": "W3-DISP-23-DINGGUI_25",
    "formationId": "dinggui-25",
    "candidateId": "RF-P1-W1-dinggui-25",
    "researchSpecId": "RESEARCH-SPEC-dinggui-25",
    "name": "Minh Lộc Ám Lộc",
    "classicalTitleZh": "明祿暗祿",
    "cohort": "DISPUTED_DUAL_PROFILE_24",
    "anchors": [
      "menh"
    ],
    "disputeClassification": "AUSPICIOUS_WITH_WITNESS_BRANCH_VARIANTS",
    "hedgingRequired": false,
    "disputeAxes": [
      "w1_gusui_nhi_hop_vs_w1_shisi_same_palace",
      "reject_external_opposite_palace",
      "combo33_relation"
    ],
    "requiredNewOps": [],
    "d2DecisionQuestions": [
      "Preserve W1 dual-route (nhị_hop `6768` vs same-palace `3024`), link to combo_33 Ám Lộc, and reject external 对宫 substitution (`7920`)?"
    ],
    "schoolProfiles": {
      "W1_QUANSHU": {
        "profileId": "W1_QUANSHU",
        "profileStatus": "INTERNAL_W1_DUALITY_PRESERVED",
        "evidenceRef": "W1 gusui_G:119 (nhị_hop) vs W1 shisi_A:13 / v1_f0060L-61R (co-residence)",
        "conditionDescription": "Preserves both W1 readings: nhị_hop (`6768`, Hợi-Dần example) and same-palace co-residence (`3024`, Thiên Cơ Hóa Lộc example requiring EXT-08).",
        "condition": {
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
                  "at": "nhi_hop"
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
                  "at": "nhi_hop",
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
                    "loc_ton"
                  ],
                  "at": "target",
                  "quantifier": "all"
                },
                {
                  "op": "tu_hoa_on_star",
                  "huaId": "hoa_loc",
                  "sourceStarId": "thien_co",
                  "target": "menh"
                }
              ]
            }
          ]
        },
        "exclusion": null
      }
    },
    "quarantinedProfiles": [
      "MODERN_HEURISTIC_DO_NOT_ADOPT"
    ],
    "conflictHold": {
      "decided": false,
      "disputed": true,
      "reason": "SCHOOL_DISAGREEMENT_UNRESOLVED"
    },
    "governance": {
      "sourceAuthentication": "UNRESOLVED",
      "rights": "UNRESOLVED",
      "editorialRelease": "WITHHELD",
      "promotedToCatalog": false,
      "expertVerified": false,
      "interpretationAllowed": false
    }
  },
  {
    "definitionId": "W3-DISP-24-DINGFU_02",
    "formationId": "dingfu-02",
    "candidateId": "RF-P1-W1-dingfu-02",
    "researchSpecId": "RESEARCH-SPEC-dingfu-02",
    "name": "Nhật Nguyệt Giáp Tài",
    "classicalTitleZh": "日月夾財",
    "cohort": "DISPUTED_DUAL_PROFILE_24",
    "anchors": [
      "menh",
      "tai_bach"
    ],
    "disputeClassification": "AUSPICIOUS_WEALTH_OR_POWER",
    "hedgingRequired": false,
    "disputeAxes": [
      "dingjuC_vu_khuc_flank_vs_tongyuanH_thien_phu_mui_tai"
    ],
    "requiredNewOps": [
      "relative_offset_branch"
    ],
    "d2DecisionQuestions": [
      "Preserve both W1 witnesses separately (dingju_C Vũ Khúc flank `14400` vs tongyuan_H Thiên Phủ Tài Mùi `2880`)?"
    ],
    "schoolProfiles": {
      "W1_QUANSHU": {
        "profileId": "W1_QUANSHU",
        "profileStatus": "DUAL_W1_HOST_ROUTES",
        "evidenceRef": "W1 dingju_C:29; W1 tongyuan_H:53; Thái Vi Phú w1_gusui_G:210",
        "conditionDescription": "Route A (dingju_C:29): Vũ Khúc in Mệnh/Tài Bạch flanked by Nhật+Âm (`14400`). Route B (tongyuan_H:53): Tài Bạch at Mùi holding Thiên Phủ flanked by Sun(Ngọ)+Moon(Thân) (`2880`, invariant 100% whenever Phủ sits at Mùi).",
        "condition": {
          "op": "or",
          "items": [
            {
              "op": "and",
              "items": [
                {
                  "op": "stars_in_zone",
                  "target": "menh",
                  "starIds": [
                    "vu_khuc"
                  ],
                  "at": "target",
                  "quantifier": "all"
                },
                {
                  "op": "flank_split",
                  "target": "menh",
                  "starIds": [
                    "thai_duong",
                    "thai_am"
                  ]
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
                    "vu_khuc"
                  ],
                  "at": "target",
                  "quantifier": "all"
                },
                {
                  "op": "flank_split",
                  "target": "tai_bach",
                  "starIds": [
                    "thai_duong",
                    "thai_am"
                  ]
                }
              ]
            },
            {
              "op": "and",
              "items": [
                {
                  "op": "branch",
                  "target": "tai_bach",
                  "branches": [
                    "Mùi"
                  ]
                },
                {
                  "op": "stars_in_zone",
                  "target": "tai_bach",
                  "starIds": [
                    "thien_phu"
                  ],
                  "at": "target",
                  "quantifier": "all"
                },
                {
                  "op": "relative_offset_branch",
                  "target": "tai_bach",
                  "starIds": [
                    "thai_duong"
                  ],
                  "offset": -1
                },
                {
                  "op": "relative_offset_branch",
                  "target": "tai_bach",
                  "starIds": [
                    "thai_am"
                  ],
                  "offset": 1
                }
              ]
            }
          ]
        },
        "exclusion": null
      },
      "TRUNG_CHAU": {
        "profileId": "TRUNG_CHAU",
        "profileStatus": "ATTRIBUTION_SUMMARY_FLANK_INVARIANT",
        "evidenceRef": "thanh-pha-bien-conditions.json#otherSignificantFlanks",
        "conditionDescription": "Confirms geometric flanking invariance along Thiên Phủ Mùi (`Sun Ngọ / Moon Thân`) vs Vũ Khúc host axis without collapsing routes.",
        "condition": {
          "op": "and",
          "items": [
            {
              "op": "branch",
              "target": "tai_bach",
              "branches": [
                "Mùi"
              ]
            },
            {
              "op": "stars_in_zone",
              "target": "tai_bach",
              "starIds": [
                "thien_phu"
              ],
              "at": "target",
              "quantifier": "all"
            },
            {
              "op": "flank_split",
              "target": "tai_bach",
              "starIds": [
                "thai_duong",
                "thai_am"
              ]
            }
          ]
        },
        "exclusion": null
      }
    },
    "quarantinedProfiles": [],
    "conflictHold": {
      "decided": false,
      "disputed": true,
      "reason": "SCHOOL_DISAGREEMENT_UNRESOLVED"
    },
    "governance": {
      "sourceAuthentication": "UNRESOLVED",
      "rights": "UNRESOLVED",
      "editorialRelease": "WITHHELD",
      "promotedToCatalog": false,
      "expertVerified": false,
      "interpretationAllowed": false
    }
  }
]);

export const FORMATION_DEFINITIONS_W1_EXT_33 = Object.freeze([
    ...FORMATION_DEFINITIONS_SAFE_GATED_9,
    ...FORMATION_DEFINITIONS_DISPUTED_24,
]);

export const TEMPORAL_D7_ISOLATED_FORMATIONS_9 = deepFreeze([
  {
    "formationId": "dingza-01",
    "candidateId": "RF-P1-W1-dingza-01",
    "name": "Phong Vân Tế Hội",
    "classicalTitleZh": "風雲際會",
    "contractId": "MDC-D7/1",
    "status": "ISOLATED_D7_TEMPORAL",
    "evaluableInNatal": false
  },
  {
    "formationId": "dingza-02",
    "candidateId": "RF-P1-W1-dingza-02",
    "name": "Cẩm Thượng Thiêm Hoa",
    "classicalTitleZh": "錦上添花",
    "contractId": "MDC-D7/1",
    "status": "ISOLATED_D7_TEMPORAL",
    "evaluableInNatal": false
  },
  {
    "formationId": "dingza-03",
    "candidateId": "RF-P1-W1-dingza-03",
    "name": "Lộc Suy Mã Khốn",
    "classicalTitleZh": "祿衰馬困",
    "contractId": "MDC-D7/1",
    "status": "ISOLATED_D7_TEMPORAL",
    "evaluableInNatal": false
  },
  {
    "formationId": "dingza-04",
    "candidateId": "RF-P1-W1-dingza-04",
    "name": "Y Cẩm Hoàn Hương",
    "classicalTitleZh": "衣錦還鄉",
    "contractId": "MDC-D7/1",
    "status": "ISOLATED_D7_TEMPORAL",
    "evaluableInNatal": false
  },
  {
    "formationId": "dingza-05",
    "candidateId": "RF-P1-W1-dingza-05",
    "name": "Bộ Sổ Vô Y",
    "classicalTitleZh": "步數無依",
    "contractId": "MDC-D7/1",
    "status": "ISOLATED_D7_TEMPORAL",
    "evaluableInNatal": false
  },
  {
    "formationId": "dingza-06",
    "candidateId": "RF-P1-W1-dingza-06",
    "name": "Thủy Thượng Giá Ốc",
    "classicalTitleZh": "水上駕屋",
    "contractId": "MDC-D7/1",
    "status": "ISOLATED_D7_TEMPORAL",
    "evaluableInNatal": false
  },
  {
    "formationId": "dingza-07",
    "candidateId": "RF-P1-W1-dingza-07",
    "name": "Cát Hung Tương Bán",
    "classicalTitleZh": "吉凶相半",
    "contractId": "MDC-D7/1",
    "status": "ISOLATED_D7_TEMPORAL",
    "evaluableInNatal": false
  },
  {
    "formationId": "dingza-08",
    "candidateId": "RF-P1-W1-dingza-08",
    "name": "Khô Mộc Phùng Xuân",
    "classicalTitleZh": "枯木逢春",
    "contractId": "MDC-D7/1",
    "status": "ISOLATED_D7_TEMPORAL",
    "evaluableInNatal": false
  },
  {
    "formationId": "combo_21",
    "candidateId": "RF-P1-combo_21",
    "name": "Linh Xương Đà Vũ (D-7 Temporal Trigger)",
    "classicalTitleZh": "鈴昌陀武",
    "contractId": "MDC-D7/1",
    "status": "ISOLATED_D7_TEMPORAL",
    "evaluableInNatal": false
  }
]);

export const EXCLUDED_DEPRECATED_UNREACHABLE_FORMATIONS_7 = deepFreeze([
  {
    "formationId": "combo_51",
    "candidateId": "RF-P1-combo_51",
    "name": "Hoa Cái Cư Phu Thê",
    "disposition": "UNSUPPORTED_OR_DEPRECATE",
    "reason": "DEPRECATED_OR_ASTRONOMICALLY_UNREACHABLE",
    "status": "EXCLUDED"
  },
  {
    "formationId": "combo_52",
    "candidateId": "RF-P1-combo_52",
    "name": "Lưỡng Trùng Thiên Mã",
    "disposition": "UNSUPPORTED_OR_DEPRECATE",
    "reason": "DEPRECATED_OR_ASTRONOMICALLY_UNREACHABLE",
    "status": "EXCLUDED"
  },
  {
    "formationId": "combo_31",
    "candidateId": "RF-P1-combo_31",
    "name": "Bán Không Chiết Xỉ",
    "disposition": "UNSUPPORTED_OR_DEPRECATE",
    "reason": "DEPRECATED_OR_ASTRONOMICALLY_UNREACHABLE",
    "status": "EXCLUDED"
  },
  {
    "formationId": "combo_42",
    "candidateId": "RF-P1-combo_42",
    "name": "Tài Ấn Giao Trì",
    "disposition": "UNSUPPORTED_OR_DEPRECATE",
    "reason": "DEPRECATED_OR_ASTRONOMICALLY_UNREACHABLE",
    "status": "EXCLUDED"
  },
  {
    "formationId": "dinggui-27",
    "candidateId": "RF-P1-W1-dinggui-27",
    "name": "Kim Dư Phù Giá",
    "disposition": "ASTRONOMICALLY_UNREACHABLE",
    "reason": "DEPRECATED_OR_ASTRONOMICALLY_UNREACHABLE",
    "status": "EXCLUDED"
  },
  {
    "formationId": "dingfu-04",
    "candidateId": "RF-P1-W1-dingfu-04",
    "name": "Ấm Ấn Củng Thân",
    "disposition": "ASTRONOMICALLY_UNREACHABLE",
    "reason": "DEPRECATED_OR_ASTRONOMICALLY_UNREACHABLE",
    "status": "EXCLUDED"
  },
  {
    "formationId": "dingpin-07",
    "candidateId": "RF-P1-W1-dingpin-07",
    "name": "Quân Tử Tại Dã",
    "disposition": "ASTRONOMICALLY_UNREACHABLE",
    "reason": "DEPRECATED_OR_ASTRONOMICALLY_UNREACHABLE",
    "status": "EXCLUDED"
  }
]);

export const SHARED_REACHABLE_NATAL_FORMATION_SUMMARY = deepFreeze({
    schema: FORMATION_CATALOG_W1_EXT_SCHEMA,
    existingV1V2Unique: 36,
    existingW1Pure7: 7,
    existingTotal: 43,
    newlyPromotedSafeGated9: FORMATION_DEFINITIONS_SAFE_GATED_9.length,
    newlyPromotedDisputed24: FORMATION_DEFINITIONS_DISPUTED_24.length,
    newlyPromotedTotal: FORMATION_DEFINITIONS_W1_EXT_33.length,
    totalUniqueReachableNatal: 43 + FORMATION_DEFINITIONS_W1_EXT_33.length,
    temporalD7Isolated: TEMPORAL_D7_ISOLATED_FORMATIONS_9.length,
    excludedDeprecatedUnreachable: EXCLUDED_DEPRECATED_UNREACHABLE_FORMATIONS_7.length,
    interpretationAllowed: false,
    scoring: 'NONE',
    netting: false,
});

export const FORMATION_DEFINITIONS_PHASE5B_MING_W1 = deepFreeze([
  {
    "definitionId": "W3-W1-COMBO_57",
    "formationId": "combo_57",
    "candidateId": "W4-W1-combo_57",
    "researchSpecId": "RESEARCH-SPEC-combo_57",
    "name": "Không Kiếp Giáp Mệnh (Minh W1)",
    "classicalTitleZh": "劫空夾命（夾敗格）",
    "usage": "source_bound",
    "cohort": "PHASE5B_MING_W1",
    "anchors": [
      "menh"
    ],
    "source": {
      "researchId": "combo_57",
      "sourceId": "W1-MING-W1",
      "editionId": "w1_shisi_A",
      "locator": "w1_shisi_A.txt:L30-34",
      "spanFile": "docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_shisi_A.txt",
      "passageDigest": "5b60ded0d2f869654cec537b6b12257e69a851c425efa407a01ceec878cbdee3",
      "decisionFile": "docs/planning/adoption/contracts-2026-12-16/DECISION_CONTRACT_SCOPE006_FORM_V2.md",
      "literal": [
        "論夾敗格者有三有劫空夾命有火鈴夾命有羊陀夾命如命嫌化忌又兼此三夾者為之夾敗"
      ]
    },
    "requiredNewExtensions": [
      "EXT-08-tu_hoa_on_star"
    ],
    "contractPrerequisites": [
      "MDC-SCOPE006-FORM/2#S6-D3-NATAL (5-profile unanimous natal Hoa Ky @ Menh)",
      "MDC-SCOPE006-FORM/2#S6-D2P8-OPS",
      "Ming W1 cross-school source-bound definition separate from Tan Bien (FD-P57)"
    ],
    "condition": {
      "op": "and",
      "items": [
        {
          "op": "flank_split",
          "target": "menh",
          "starIds": [
            "dia_khong",
            "dia_kiep"
          ]
        },
        {
          "op": "tu_hoa",
          "starIds": [
            "hoa_ky"
          ],
          "target": "menh",
          "at": "target"
        }
      ]
    },
    "exclusion": null,
    "conflictHold": {
      "decided": false,
      "disputed": false,
      "reason": null
    },
    "governance": {
      "sourceAuthentication": "UNRESOLVED",
      "rights": "UNRESOLVED",
      "editorialRelease": "WITHHELD",
      "promotedToCatalog": false,
      "expertVerified": false,
      "interpretationAllowed": false
    }
  },
  {
    "definitionId": "W3-W1-COMBO_58",
    "formationId": "combo_58",
    "candidateId": "W4-W1-combo_58",
    "researchSpecId": "RESEARCH-SPEC-combo_58",
    "name": "Kình Đà Giáp Mệnh (Minh W1)",
    "classicalTitleZh": "羊陀夾命（夾敗格）",
    "usage": "source_bound",
    "cohort": "PHASE5B_MING_W1",
    "anchors": [
      "menh"
    ],
    "source": {
      "researchId": "combo_58",
      "sourceId": "W1-MING-W1",
      "editionId": "w1_shisi_B",
      "locator": "w1_shisi_B.txt:L26-30",
      "spanFile": "docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_shisi_B.txt",
      "passageDigest": "f89951e7c107142f30daa6778836b2c64da6bdfeb3ba5e977234c8c380f94bad",
      "decisionFile": "docs/planning/adoption/contracts-2026-12-16/DECISION_CONTRACT_SCOPE006_FORM_V2.md",
      "literal": [
        "論夾敗格者有三有劫空夾命有火鈴夾命有羊陀夾命如命嫌化忌又兼此三夾者為之夾敗惟祿存在命廟旺兼有吉星而羊陀夾者亦吉"
      ]
    },
    "requiredNewExtensions": [
      "EXT-08-tu_hoa_on_star"
    ],
    "contractPrerequisites": [
      "MDC-SCOPE006-FORM/2#S6-D3-NATAL (5-profile unanimous natal Hoa Ky @ Menh)",
      "MDC-SCOPE006-FORM/2#S6-D1-MENH (Loc Ton M/V brightness exception)",
      "MDC-SCOPE006-FORM/2#S6-D2P7-PREFACE (undefined_set 吉星)",
      "Ming W1 source-bound definition separate from FD-P58"
    ],
    "condition": {
      "op": "and",
      "items": [
        {
          "op": "flank_split",
          "target": "menh",
          "starIds": [
            "kinh_duong",
            "da_la"
          ]
        },
        {
          "op": "tu_hoa",
          "starIds": [
            "hoa_ky"
          ],
          "target": "menh",
          "at": "target"
        }
      ]
    },
    "exclusion": {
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
          "op": "brightness",
          "target": "menh",
          "starId": "loc_ton",
          "grade": "M|V"
        },
        {
          "op": "undefined_set",
          "label": "cát tinh (吉星)",
          "evidenceRef": "w1_shisi_B.txt:L27-28 (auspicious stars alongside Loc Ton M/V)"
        }
      ]
    },
    "conflictHold": {
      "decided": false,
      "disputed": false,
      "reason": null
    },
    "governance": {
      "sourceAuthentication": "UNRESOLVED",
      "rights": "UNRESOLVED",
      "editorialRelease": "WITHHELD",
      "promotedToCatalog": false,
      "expertVerified": false,
      "interpretationAllowed": false
    }
  }
]);
export const FORMATION_DEFINITIONS_MING_W1_ADDITIVE = FORMATION_DEFINITIONS_PHASE5B_MING_W1;

/**
 * Scope-007 additive Ming W1 formation definitions (MDC-SCOPE007-FORM/1#S7-DINGGUI08-CW62).
 * Kept in a separate export so FORMATION_DEFINITIONS_W1_EXT_33 (33) and FORMATION_DEFINITIONS_PHASE5B_MING_W1 (2) stay unchanged.
 */
export const FORMATION_DEFINITIONS_SCOPE007_MING_W1 = deepFreeze([
  {
    "definitionId": "W3-DISP-22-DINGGUI_08_V2",
    "formationId": "dinggui-08",
    "candidateId": "W11-S7-dinggui-08-v2",
    "researchSpecId": "RESEARCH-SPEC-dinggui-08",
    "name": "Lộc Mã Bội Ấn (CW-62 Parse S1)",
    "classicalTitleZh": "祿馬佩印",
    "usage": "source_bound",
    "cohort": "PHASE5B_MING_W1",
    "anchors": [
      "menh"
    ],
    "source": {
      "researchId": "dinggui-08",
      "sourceId": "W1-QUANSHU-DINGJU",
      "editionId": "w1_dingju_C",
      "locator": "w1_dingju_C.txt:L38",
      "spanFile": "docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_dingju_C.txt",
      "passageDigest": "f54b2f35f4e9b150ef8d5941fd01c557e51fe22026d2cd227269d87dca975e20",
      "decisionFile": "docs/planning/adoption/contracts-2026-12-27/DECISION_CONTRACT_SCOPE007_FORM_V1.md",
      "literal": [
        "祿馬佩印〔馬前有祿印星同宮是也〕"
      ]
    },
    "requiredNewOps": [
      "relative_offset_branch"
    ],
    "requiredNewExtensions": [
      "EXT-07-relative_offset_branch"
    ],
    "contractPrerequisites": [
      "MDC-SCOPE007-FORM/1#S7-DINGGUI08-CW62 (OD-S6-DINGGUI08-01 Option A / CW-62 Parse S1)",
      "MDC-SCOPE006-FORM/2#S6-D2P3-EXT",
      "MDC-SCOPE006-FORM/2#S6-D2P8-OPS",
      "MDC-SCOPE006-FORM/2#S6-EXT07-OFFSET",
      "MDC-D2/1#D2-STRUCT + D2-DIGEST + D2-UNIT"
    ],
    "condition": {
      "op": "and",
      "items": [
        {
          "op": "stars_in_zone",
          "target": "menh",
          "starIds": [
            "thien_ma",
            "thien_tuong"
          ],
          "at": "target",
          "quantifier": "all"
        },
        {
          "op": "relative_offset_branch",
          "target": "menh",
          "starIds": [
            "loc_ton"
          ],
          "offset": 1,
          "quantifier": "all"
        }
      ]
    },
    "exclusion": null,
    "disclosedNonActivatingReadings": [
      "Parse S2 (thien_ma@menh + [loc_ton, thien_tuong]@(menh+1))",
      "offset:-1 (馬後一宮 / MODERN_HEURISTIC_DO_NOT_ADOPT)",
      "hoa_loc (excluded under W1 bare 祿 -> loc_ton lexical discipline)"
    ],
    "conflictHold": {
      "decided": false,
      "disputed": false,
      "reason": null
    },
    "governance": {
      "sourceAuthentication": "UNRESOLVED",
      "rights": "UNRESOLVED",
      "editorialRelease": "WITHHELD",
      "promotedToCatalog": false,
      "expertVerified": false,
      "interpretationAllowed": false
    }
  }
]);

const DEF_BY_KEY = new Map();
for (const def of FORMATION_DEFINITIONS_W1_EXT_33) {
    DEF_BY_KEY.set(def.definitionId, def);
    DEF_BY_KEY.set(def.formationId, def);
}
for (const def of FORMATION_DEFINITIONS_PHASE5B_MING_W1) {
    DEF_BY_KEY.set(def.definitionId, def);
}
// Index Scope-007 additive definitions by definitionId ONLY so DEF_BY_KEY.get('dinggui-08') stays W3-DISP-22-DINGGUI_08.
for (const def of FORMATION_DEFINITIONS_SCOPE007_MING_W1) {
    DEF_BY_KEY.set(def.definitionId, def);
}
const TEMPORAL_BY_ID = new Map(TEMPORAL_D7_ISOLATED_FORMATIONS_9.map((t) => [t.formationId, t]));
const EXCLUDED_BY_ID = new Map(EXCLUDED_DEPRECATED_UNREACHABLE_FORMATIONS_7.map((e) => [e.formationId, e]));

const EXT_CHART_SNAPSHOT_LIMITS = Object.freeze({ nodes: 16384, depth: 24, allowUndefined: true, preserveAliases: true });
const EXT_OPTIONS_SNAPSHOT_LIMITS = Object.freeze({ nodes: 4096, depth: 16, allowUndefined: true, preserveAliases: true });

function resolveChartContext(chartOrHandle) {
    if (!isPlainRecord(chartOrHandle)) return { ok: false, reasonCode: 'UNPREPARED_CHART' };
    const fromHandle = (handle, rec) => ({
        ok: true, handle, chart: rec.chart, known: rec.known, markersKnown: rec.markersKnown === true, provenance: rec.provenance,
    });
    const v1Rec = formationChartRecord(chartOrHandle);
    if (v1Rec) {
        return v1Rec.valid
            ? fromHandle(chartOrHandle, v1Rec)
            : { ok: false, reasonCode: v1Rec.errors?.[0]?.code ?? 'UNPREPARED_CHART' };
    }
    if (ownData(chartOrHandle, 'valid').value === true) {
        const handle = ownData(chartOrHandle, 'handle').value;
        const inner = formationChartRecord(handle);
        if (inner?.valid) return fromHandle(handle, inner);
    }
    const copy = snapshotData(chartOrHandle, EXT_CHART_SNAPSHOT_LIMITS);
    if (!copy.ok) return { ok: false, reasonCode: 'FACT_CONFLICT' };
    const chart = copy.value;
    if (!Array.isArray(chart.palaces) || !chart.byStarId) return { ok: false, reasonCode: 'UNPREPARED_CHART' };
    const prep = prepareFormationChart({ chart, provenance: { kind: 'ENGINE_CAST' } });
    if (!prep.valid) return { ok: false, reasonCode: prep.errors?.[0]?.code ?? 'FACT_CONFLICT' };
    return fromHandle(prep.handle, formationChartRecord(prep.handle));
}

function ownField(obj, key) {
    return obj && typeof obj === 'object' && Object.hasOwn(obj, key) ? obj[key] : undefined;
}

function checkCalendarCertainty(chart, options) {
    if (
        ownField(options, 'calendarBoundaryUncertain') === true ||
        ownField(options, 'lunarYearUncertain') === true ||
        ownField(chart, 'calendarBoundaryUncertain') === true ||
        ownField(chart, 'lunarYearUncertain') === true ||
        ownField(chart?.lunar, 'yearBoundaryUncertain') === true ||
        ownField(chart?.lunar, 'lunarYearUncertain') === true ||
        ownField(chart?.lunar, 'calendarBoundaryUncertain') === true ||
        ownField(chart?.calendar, 'certainty') === 'BOUNDARY_UNCERTAIN'
    ) {
        return { evaluable: false, reasonCode: 'LUNAR_YEAR_BOUNDARY_UNCERTAIN' };
    }
    const directCertainty = ownField(chart, 'calendarCertainty');
    if (directCertainty !== undefined && directCertainty !== 'COMPUTED') {
        return { evaluable: false, reasonCode: 'CALENDAR_CERTAINTY_NOT_COMPUTED' };
    }
    const calCertainty = ownField(chart?.calendar, 'certainty');
    if (calCertainty !== undefined && calCertainty !== 'COMPUTED') {
        return { evaluable: false, reasonCode: 'CALENDAR_CERTAINTY_NOT_COMPUTED' };
    }
    if (chart?.input && typeof chart.input === 'object') {
        const year = ownField(chart.input, 'year');
        const month = ownField(chart.input, 'month');
        const day = ownField(chart.input, 'day');
        const hasAnyDate = (year !== undefined && year !== null) || (month !== undefined && month !== null) || (day !== undefined && day !== null);
        if (hasAnyDate) {
            if (!Number.isSafeInteger(year) || !Number.isSafeInteger(month) || !Number.isSafeInteger(day)) {
                return { evaluable: false, reasonCode: 'CALENDAR_CERTAINTY_NOT_COMPUTED' };
            }
            if (isB3LunarYearUncertain({ year, month, day })) {
                return { evaluable: false, reasonCode: 'LUNAR_YEAR_BOUNDARY_UNCERTAIN' };
            }
            const b3 = convertB3({ year, month, day });
            if (!b3.ok || b3.calendar?.certainty !== 'COMPUTED') {
                return { evaluable: false, reasonCode: 'CALENDAR_CERTAINTY_NOT_COMPUTED' };
            }
        }
    }
    return { evaluable: true, reasonCode: null };
}

function resolveTargetPalace(chart, target) {
    if (typeof target !== 'string' || !TARGET_ID_SET.has(target)) return null;
    const palaces = chart?.palaces;
    if (!Array.isArray(palaces)) return null;
    if (target === 'than') {
        const thans = palaces.filter((p) => p && p.isThan === true);
        if (thans.length !== 1) return null;
        if (chart.thanPalaceId != null && String(thans[0].id) !== String(chart.thanPalaceId)) return null;
        return thans[0];
    }
    const matches = palaces.filter((p) => p && p.functionId === target);
    return matches.length === 1 ? matches[0] : null;
}

function extractBirthStem(chart, options) {
    const birthCtx = ownField(options, 'birthContext');
    const rawValues = [
        ownField(chart?.lunar, 'canIndex'),
        ownField(chart?.lunar, 'canName'),
        ownField(chart, 'canYear'),
        ownField(birthCtx, 'yearStem'),
        ownField(options, 'yearStem'),
    ].filter((v) => v !== undefined && v !== null && v !== '');
    const parsed = [];
    for (const raw of rawValues) {
        if (typeof raw === 'number' && Number.isInteger(raw) && raw >= 0 && raw < THIEN_CAN.length) {
            parsed.push(raw);
        } else if (typeof raw === 'string') {
            const idx = CAN_INDEX_BY_NFC.get(raw.trim().normalize('NFC'));
            if (idx === undefined) return { status: 'CONFLICT', reasonCode: 'BIRTH_STEM_FACT_CONFLICT' };
            parsed.push(idx);
        } else {
            return { status: 'CONFLICT', reasonCode: 'BIRTH_STEM_FACT_CONFLICT' };
        }
    }
    if (parsed.length === 0) return { status: 'MISSING', reasonCode: 'BIRTH_STEM_MISSING' };
    // SEC-F02: cross-check convertB3(chart.input).lunar.canIndex whenever date input exists
    if (chart?.input && typeof chart.input === 'object') {
        const year = ownField(chart.input, 'year');
        const month = ownField(chart.input, 'month');
        const day = ownField(chart.input, 'day');
        if (Number.isSafeInteger(year) && Number.isSafeInteger(month) && Number.isSafeInteger(day) && !isB3LunarYearUncertain({ year, month, day })) {
            const b3 = convertB3({ year, month, day });
            if (b3.ok && b3.calendar?.certainty === 'COMPUTED' && Number.isInteger(b3.lunar?.canIndex)) {
                parsed.push(b3.lunar.canIndex);
            }
        }
    }
    const uniq = new Set(parsed);
    if (uniq.size > 1) return { status: 'CONFLICT', reasonCode: 'BIRTH_STEM_FACT_CONFLICT' };
    const canIndex = parsed[0];
    return { status: 'VALID', canIndex, stem: THIEN_CAN[canIndex] };
}

function extractBirthTime(chart, options) {
    const rawHours = [chart?.input?.hour, options?.birthContext?.hour, options?.hour].filter((v) => v !== undefined && v !== null);
    const rawBranches = [
        chart?.hourBranch,
        chart?.chiHour,
        chart?.input?.hourBranch,
        options?.birthContext?.hourBranch,
        options?.hourBranch,
    ].filter((v) => v !== undefined && v !== null && v !== '');
    const indices = [];
    for (const h of rawHours) {
        if (!Number.isInteger(h) || h < 0 || h > 23) return { status: 'CONFLICT', reasonCode: 'BIRTH_TIME_FACT_CONFLICT' };
        indices.push(hourBranchIndex(h));
    }
    for (const b of rawBranches) {
        if (Number.isInteger(b) && b >= 1 && b <= 12) {
            indices.push(b);
        } else if (typeof b === 'string') {
            const idx = CHI_BRANCH_BY_NORM.get(normalizeChi(b.trim().normalize('NFC')));
            if (idx === undefined) return { status: 'CONFLICT', reasonCode: 'BIRTH_TIME_FACT_CONFLICT' };
            indices.push(idx);
        } else {
            return { status: 'CONFLICT', reasonCode: 'BIRTH_TIME_FACT_CONFLICT' };
        }
    }
    if (indices.length === 0) return { status: 'MISSING', reasonCode: 'HOUR_UNKNOWN' };
    const uniq = new Set(indices);
    if (uniq.size > 1) return { status: 'CONFLICT', reasonCode: 'BIRTH_TIME_FACT_CONFLICT' };
    const hb = indices[0];
    return { status: 'VALID', hourBranchIndex: hb, hourBranch: DIA_CHI[hb] };
}

function extractGender(chart, options) {
    const raws = [chart?.input?.gender, chart?.gender, options?.birthContext?.gender, options?.gender]
        .filter((v) => v !== undefined && v !== null && v !== '');
    const codes = [];
    for (const r of raws) {
        if (r === 1 || r === 'male') codes.push(1);
        else if (r === -1 || r === 'female') codes.push(-1);
        else return { status: 'CONFLICT', reasonCode: 'GENDER_FACT_CONFLICT' };
    }
    if (codes.length === 0) return { status: 'MISSING', reasonCode: 'GENDER_INPUT_MISSING' };
    const uniq = new Set(codes);
    if (uniq.size > 1) return { status: 'CONFLICT', reasonCode: 'GENDER_FACT_CONFLICT' };
    return { status: 'VALID', code: codes[0] };
}

function isD3UnanimousNatalHoaLocActive(options) {
    return options?.d3TuHoaActive === true;
}

function isD3AllTuHoaUnanimousActive(options) {
    return options?.d3AllTuHoaUnanimousActive === true;
}

const AUDITED_EXT_PREFIXES = ['EXT-01', 'EXT-04', 'EXT-07', 'EXT-08'];
function isAuditedExtensionKey(extKey) {
    if (typeof extKey !== 'string' || extKey.length === 0) return false;
    return AUDITED_EXT_PREFIXES.some((prefix) => extKey === prefix || extKey.startsWith(`${prefix}-`));
}

/**
 * Resolves a tu_hoa star slot strictly fail-closed across all 5 registered D3_PROFILE_ORDER profiles:
 * - Requires options.d3AllTuHoaUnanimousActive === true (for all 4 slots under S6-D3-NATAL) OR options.d3TuHoaActive === true (hoa_loc only).
 * - Disputed cells (e.g. Canh Khoa/Ky, Tan Quyen, Nham Khoa) fail closed UNRESOLVED (D3_PROFILE_DISAGREEMENT / TU_HOA_PROFILE_DEPENDENT).
 */
export function resolveD3FiveProfileUnanimousCarrier(huaSlot, chart, options, pathStr = '$') {
    const allActive = isD3AllTuHoaUnanimousActive(options);
    const locOnlyActive = isD3UnanimousNatalHoaLocActive(options);
    if (!allActive && !locOnlyActive) {
        return {
            ok: false,
            blocked: { leafPath: pathStr, operand: huaSlot, reasonCode: 'BLOCKED_OPERAND:tu_hoa', contractId: D3_CONTRACT },
            reasonCode: 'BLOCKED_OPERAND:tu_hoa',
        };
    }
    if (!allActive && huaSlot !== 'hoa_loc') {
        return {
            ok: false,
            blocked: { leafPath: pathStr, operand: huaSlot, reasonCode: 'D3_NON_LOC_NOT_AUTHORIZED', contractId: D3_CONTRACT },
            reasonCode: 'D3_NON_LOC_NOT_AUTHORIZED',
        };
    }
    const pinProblem = profilePinsProblem();
    if (pinProblem !== null) {
        return {
            ok: false,
            blocked: { leafPath: pathStr, operand: huaSlot, reasonCode: pinProblem, contractId: D3_CONTRACT },
            reasonCode: pinProblem,
        };
    }
    const stem = extractBirthStem(chart, options);
    if (stem.status !== 'VALID') {
        return {
            ok: false,
            blocked: { leafPath: pathStr, operand: huaSlot, reasonCode: stem.reasonCode, contractId: D3_CONTRACT },
            reasonCode: stem.reasonCode,
        };
    }
    let byProfile;
    try {
        byProfile = carriersByProfile(stem.canIndex, huaSlot);
    } catch {
        return {
            ok: false,
            blocked: { leafPath: pathStr, operand: huaSlot, reasonCode: 'TU_HOA_UNASSIGNED_CELL', contractId: D3_CONTRACT },
            reasonCode: 'TU_HOA_UNASSIGNED_CELL',
        };
    }
    const carriers = D3_PROFILE_ORDER.map((pid) => byProfile[pid]);
    if (carriers.some((c) => typeof c !== 'string' || c.length === 0)) {
        return {
            ok: false,
            blocked: { leafPath: pathStr, operand: huaSlot, reasonCode: 'TU_HOA_UNASSIGNED_CELL', contractId: D3_CONTRACT },
            reasonCode: 'TU_HOA_UNASSIGNED_CELL',
        };
    }
    const distinct = [...new Set(carriers)];
    if (distinct.length !== 1) {
        const code = allActive ? 'D3_PROFILE_DISAGREEMENT' : 'TU_HOA_PROFILE_DEPENDENT';
        return {
            ok: false,
            blocked: { leafPath: pathStr, operand: huaSlot, reasonCode: code, contractId: D3_CONTRACT },
            reasonCode: code,
        };
    }
    return { ok: true, carrierId: distinct[0], byProfile };
}

function resolveUnanimousNatalTuHoa(huaSlot, chart, options, pathStr) {
    return resolveD3FiveProfileUnanimousCarrier(huaSlot, chart, options, pathStr);
}

function placedAtBranches(chart, starId) {
    return (chart.byStarId?.[starId] ?? []).map((h) => Number(h.palaceId));
}

function evalStarsInBranches(branches, starIds, quantifier, ctx, options, pathStr) {
    const rows = starIds.map((starId) => {
        if (TU_HOA_SLOT_SET.has(starId)) {
            const res = resolveUnanimousNatalTuHoa(starId, ctx.chart, options, pathStr);
            if (!res.ok) {
                return { starId, hit: false, isKnown: false, blocked: res.blocked, missing: null, reasonCode: res.reasonCode };
            }
            const hits = placedAtBranches(ctx.chart, res.carrierId).filter((b) => branches.includes(b));
            const k = ctx.known(res.carrierId);
            return {
                starId,
                carrierId: res.carrierId,
                hit: hits.length > 0,
                hitBranch: hits[0] ?? null,
                isKnown: k,
                blocked: null,
                missing: !hits.length && !k ? { leafPath: pathStr, operand: res.carrierId, reasonCode: 'STAR_PLACEMENT_MISSING' } : null,
                reasonCode: !hits.length && !k ? 'STAR_PLACEMENT_MISSING' : null,
            };
        }
        const hits = placedAtBranches(ctx.chart, starId).filter((b) => branches.includes(b));
        const k = ctx.known(starId);
        return {
            starId,
            carrierId: null,
            hit: hits.length > 0,
            hitBranch: hits[0] ?? null,
            isKnown: k,
            blocked: null,
            missing: !hits.length && !k ? { leafPath: pathStr, operand: starId, reasonCode: 'STAR_PLACEMENT_MISSING' } : null,
            reasonCode: !hits.length && !k ? 'STAR_PLACEMENT_MISSING' : null,
        };
    });
    const matched = rows.filter((r) => r.hit).map((r) => ({
        leafPath: pathStr,
        starId: r.carrierId ?? r.starId,
        ...(r.carrierId ? { huaId: r.starId, carrierId: r.carrierId } : {}),
        branchId: r.hitBranch,
    }));
    const unresolvedRows = rows.filter((r) => !r.hit && !r.isKnown);
    const blocked = unresolvedRows.map((r) => r.blocked).filter(Boolean);
    const missing = unresolvedRows.map((r) => r.missing).filter(Boolean);
    let status;
    if (quantifier === 'any') {
        status = rows.some((r) => r.hit) ? M : unresolvedRows.length > 0 ? U : N;
    } else {
        status = rows.some((r) => !r.hit && r.isKnown) ? N : unresolvedRows.length > 0 ? U : M;
    }
    return {
        status,
        matched: status === M ? matched : [],
        missing: status === U ? missing : [],
        blocked: status === U ? blocked : [],
        reasonCode: status === U ? (blocked[0]?.reasonCode ?? missing[0]?.reasonCode ?? 'UNRESOLVED') : null,
    };
}

function resolveZoneName(at, options) {
    if (typeof at === 'string') return { ok: true, zone: at };
    if (at && typeof at === 'object' && typeof at.convention === 'string') {
        const assigned = options?.conventionAssignment?.[at.convention];
        if (typeof assigned === 'string' && assigned.length > 0) return { ok: true, zone: assigned };
        return { ok: false, operand: at.convention, reasonCode: 'UNAPPROVED_CONVENTION' };
    }
    return { ok: false, operand: String(at), reasonCode: 'INVALID_ZONE' };
}

function zoneBranchIds(palace, at) {
    const b = Number(palace.branchId);
    if (at === 'target') return [b];
    if (at === 'opposite') return [wrapIndex(b + 6)];
    if (at === 'menh_or_opposite') return [b, wrapIndex(b + 6)];
    if (at === 'tam_hop') return [b, wrapIndex(b + 4), wrapIndex(b + 8)];
    if (at === 'tam_hop_partners') return [wrapIndex(b + 4), wrapIndex(b + 8)];
    if (at === 'tam_phuong_tu_chinh') return [b, wrapIndex(b + 4), wrapIndex(b + 8), wrapIndex(b + 6)];
    if (at === 'aspect') return [wrapIndex(b + 4), wrapIndex(b + 8), wrapIndex(b + 6)];
    if (at === 'flanking') return [wrapIndex(b - 1), wrapIndex(b + 1)];
    if (at === 'nhi_hop') {
        const partner = nhiHop(b);
        return partner ? [partner] : [];
    }
    return null;
}

const VERIFIED_EXT_CONTEXTS = new WeakMap();

function snapshotExtOptions(options) {
    if (options == null) return {};
    if (!isPlainRecord(options)) return null;
    const copy = snapshotData(options, EXT_OPTIONS_SNAPSHOT_LIMITS);
    return copy.ok ? copy.value : null;
}

function buildExtContext(chartOrHandle, options) {
    if (!options) return { ok: false, kind: 'options', reasonCode: 'INVALID_EVALUATION_OPTIONS' };
    const ctx = resolveChartContext(chartOrHandle);
    if (!ctx.ok) return { ok: false, kind: 'chart', reasonCode: ctx.reasonCode };
    const scope = {
        handle: ctx.handle,
        calendarBoundaryUncertain: options.calendarBoundaryUncertain === true,
        lunarYearUncertain: options.lunarYearUncertain === true,
    };
    const cal = checkCalendarCertainty(ctx.chart, options);
    return cal.evaluable
        ? { ok: true, ctx, ...scope }
        : { ok: false, kind: 'calendar', reasonCode: cal.reasonCode, ...scope };
}

/**
 * Resolves chart facts and calendar certainty once for an immutable prepared
 * chart handle and current calendar hints. A raw chart is prepared as a fresh
 * snapshot; a caller performing a batch can use that snapshot's opaque handle.
 */
export function resolveExtAstContext(chartOrHandle, options = {}) {
    const resolved = buildExtContext(chartOrHandle, snapshotExtOptions(options));
    const token = Object.freeze(resolved.ok
        ? { ok: true }
        : { ok: false, reasonCode: resolved.reasonCode, kind: resolved.kind });
    VERIFIED_EXT_CONTEXTS.set(token, resolved);
    return token;
}

export function extAstContextPreparedHandle(token) {
    return VERIFIED_EXT_CONTEXTS.get(token)?.handle ?? null;
}

function astLimitExceeded(pathStr) {
    return {
        status: U,
        matched: [],
        missing: [],
        blocked: [{ leafPath: pathStr, operand: 'ast', reasonCode: 'AST_LIMIT_EXCEEDED' }],
        reasonCode: 'AST_LIMIT_EXCEEDED',
    };
}

function invalidAstNode(pathStr) {
    return { status: U, matched: [], missing: [], blocked: [{ leafPath: pathStr, operand: 'node', reasonCode: 'INVALID_NODE' }], reasonCode: 'INVALID_NODE' };
}

const EXT_AST_OPERAND_LIMITS = Object.freeze({ nodes: 128, depth: 4, keys: 64, string: 4096, allowUndefined: true });
const FORBIDDEN_AST_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

function copyAstNode(rawNode) {
    if (!isPlainRecord(rawNode)) return null;
    const keys = Reflect.ownKeys(rawNode);
    if (keys.length > 64) return null;
    const node = Object.create(null);
    for (const key of keys) {
        if (typeof key !== 'string' || FORBIDDEN_AST_KEYS.has(key)) return null;
        const d = Object.getOwnPropertyDescriptor(rawNode, key);
        if (!d?.enumerable || !Object.hasOwn(d, 'value')) return null;
        const value = d.value;
        // Preserve logical child identities for lazy, path-scoped cycle/depth
        // checks, so a short-circuited branch is still never examined.
        if (key === 'item' || key === 'items' || value == null
            || typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean') {
            node[key] = value;
        } else {
            const copy = snapshotData(value, EXT_AST_OPERAND_LIMITS);
            if (!copy.ok) return null;
            node[key] = copy.value;
        }
    }
    return typeof node.op === 'string' ? node : null;
}

const isAstChildList = (value) => !types.isProxy(value)
    && Array.isArray(value) && Object.getPrototypeOf(value) === Array.prototype;
const isAstBoundaryFailure = (result) => result.reasonCode === 'AST_LIMIT_EXCEEDED' || result.reasonCode === 'INVALID_NODE';

function evalNode(rawNode, ctx, options, pathStr, state, depth) {
    if (depth > TREE_LIMITS.maxDepth || ++state.nodes > TREE_LIMITS.maxNodes || state.visiting.has(rawNode)) {
        return astLimitExceeded(pathStr);
    }
    const node = copyAstNode(rawNode);
    if (!node) return invalidAstNode(pathStr);
    try {
        return evalPlainAstNode(node, rawNode, ctx, options, pathStr, state, depth);
    } catch {
        // Safe data can still have a malformed operand shape (e.g. branches: 1).
        return invalidAstNode(pathStr);
    }
}

function evalPlainAstNode(node, rawNode, ctx, options, pathStr, state, depth) {
    const { op } = node;
    const usesThanTarget = node.target === 'than'
        || node.palaceA === 'than'
        || node.palaceB === 'than'
        || (Array.isArray(node.targets) && node.targets.includes('than'))
        || (Array.isArray(node.palaces) && node.palaces.includes('than'));
    if (usesThanTarget && options?.ext01ThanActive !== true) {
        return {
            status: U,
            matched: [],
            missing: [],
            blocked: [{ leafPath: pathStr, operand: 'than', reasonCode: 'BLOCKED_OPERAND:than', contractId: 'MDC-SCOPE006-FORM/2#S6-D2P8-OPS' }],
            reasonCode: 'BLOCKED_OPERAND:than',
        };
    }
    if (op === 'and') {
        if (node.items !== undefined && !isAstChildList(node.items)) return invalidAstNode(pathStr);
        const items = node.items ?? [];
        state.visiting.add(rawNode);
        try {
            const subs = [];
            let firstUnresolved = null;
            for (let i = 0; i < items.length; i += 1) {
                const childPath = pathStr + '.items[' + i + ']';
                const child = ownData(items, i);
                if (!child.data) return invalidAstNode(childPath);
                const sub = evalNode(child.value, ctx, options, childPath, state, depth + 1);
                if (isAstBoundaryFailure(sub)) return sub;
                if (sub.status === N) {
                    return { status: N, matched: [], missing: [], blocked: [], reasonCode: null };
                }
                if (sub.status === U && !firstUnresolved) firstUnresolved = sub;
                subs.push(sub);
            }
            if (firstUnresolved) {
                return {
                    status: U,
                    matched: [],
                    missing: subs.flatMap((s) => s.missing),
                    blocked: subs.flatMap((s) => s.blocked),
                    reasonCode: firstUnresolved.reasonCode ?? 'UNRESOLVED',
                };
            }
            return {
                status: M,
                matched: subs.flatMap((s) => s.matched),
                missing: [],
                blocked: [],
                reasonCode: null,
            };
        } finally {
            state.visiting.delete(rawNode);
        }
    }
    if (op === 'or') {
        if (node.items !== undefined && !isAstChildList(node.items)) return invalidAstNode(pathStr);
        const items = node.items ?? [];
        state.visiting.add(rawNode);
        try {
            const subs = [];
            let firstUnresolved = null;
            for (let i = 0; i < items.length; i += 1) {
                const childPath = pathStr + '.items[' + i + ']';
                const child = ownData(items, i);
                if (!child.data) return invalidAstNode(childPath);
                const sub = evalNode(child.value, ctx, options, childPath, state, depth + 1);
                if (isAstBoundaryFailure(sub)) return sub;
                if (sub.status === M) {
                    return { status: M, matched: sub.matched, missing: [], blocked: [], reasonCode: null };
                }
                if (sub.status === U && !firstUnresolved) firstUnresolved = sub;
                subs.push(sub);
            }
            if (firstUnresolved) {
                return {
                    status: U,
                    matched: [],
                    missing: subs.flatMap((s) => s.missing),
                    blocked: subs.flatMap((s) => s.blocked),
                    reasonCode: firstUnresolved.reasonCode ?? 'UNRESOLVED',
                };
            }
            return {
                status: N,
                matched: [],
                missing: [],
                blocked: [],
                reasonCode: null,
            };
        } finally {
            state.visiting.delete(rawNode);
        }
    }
    if (op === 'not') {
        state.visiting.add(rawNode);
        try {
            const sub = evalNode(node.item, ctx, options, pathStr + '.item', state, depth + 1);
            if (isAstBoundaryFailure(sub)) return sub;
            const status = kleeneNot(sub.status);
            return {
                status,
                matched: status === M ? [{ leafPath: pathStr, op: 'not' }] : [],
                missing: status === U ? sub.missing : [],
                blocked: status === U ? sub.blocked : [],
                reasonCode: status === U ? sub.reasonCode : null,
            };
        } finally {
            state.visiting.delete(rawNode);
        }
    }
    if (op === 'undefined_set') {
        const operand = typeof node.label === 'string' && node.label.length > 0 ? node.label : 'undefined_set';
        return {
            status: U,
            matched: [],
            missing: [],
            blocked: [{ leafPath: pathStr, operand, reasonCode: 'UNDEFINED_SOURCE_SET' }],
            reasonCode: 'UNDEFINED_SOURCE_SET',
        };
    }
    if (op === 'marker') {
        if (
            options?.sp01MarkerActive === true
            && typeof node.scope === 'string'
            && node.scope !== 'UNSPECIFIED'
            && typeof node.target === 'string'
            && Array.isArray(node.markers)
            && node.markers.length > 0
            && node.markers.every((m) => m === 'tuan' || m === 'triet')
        ) {
            const p = resolveTargetPalace(ctx.chart, node.target);
            if (!p) {
                return { status: U, matched: [], missing: [{ leafPath: pathStr, operand: String(node.target), reasonCode: 'FUNCTION_PALACE_UNKNOWN' }], blocked: [], reasonCode: 'FUNCTION_PALACE_UNKNOWN' };
            }
            if (ctx.markersKnown !== true) {
                return { status: U, matched: [], missing: [{ leafPath: pathStr, operand: node.markers.join('+'), reasonCode: 'MARKER_PLACEMENT_MISSING' }], blocked: [], reasonCode: 'MARKER_PLACEMENT_MISSING' };
            }
            const branches = zoneBranchIds(p, node.scope);
            if (!branches) {
                return { status: U, matched: [], missing: [], blocked: [{ leafPath: pathStr, operand: String(node.scope), reasonCode: 'INVALID_ZONE' }], reasonCode: 'INVALID_ZONE' };
            }
            const hits = (ctx.chart.palaces ?? [])
                .filter((pal) => branches.includes(Number(pal.branchId)))
                .flatMap((pal) => node.markers
                    .filter((m) => (m === 'tuan' ? pal.isTuan : pal.isTriet) === true)
                    .map((marker) => ({ leafPath: pathStr, marker, palaceId: pal.id, branchId: Number(pal.branchId), target: node.target })));
            return { status: hits.length > 0 ? M : N, matched: hits, missing: [], blocked: [], reasonCode: null };
        }
        return {
            status: U,
            matched: [],
            missing: [],
            blocked: [{ leafPath: pathStr, operand: (node.markers ?? []).join('+') || 'marker', reasonCode: 'BLOCKED_OPERAND:marker' }],
            reasonCode: 'BLOCKED_OPERAND:marker',
        };
    }
    if (op === 'brightness' || op === 'temporal_limit' || op === 'unresolved') {
        const rc = 'BLOCKED_OPERAND:' + op;
        return {
            status: U,
            matched: [],
            missing: [],
            blocked: [{ leafPath: pathStr, operand: op, reasonCode: rc, ...(op === 'temporal_limit' ? { contractId: 'MDC-D7/1' } : {}) }],
            reasonCode: rc,
        };
    }
    if (op === 'branch') {
        const p = resolveTargetPalace(ctx.chart, node.target);
        if (!p) return { status: U, matched: [], missing: [{ leafPath: pathStr, operand: String(node.target), reasonCode: 'FUNCTION_PALACE_UNKNOWN' }], blocked: [], reasonCode: 'FUNCTION_PALACE_UNKNOWN' };
        const norm = normalizeChi(p.branchName.normalize('NFC'));
        const allowed = (node.branches ?? []).map((b) => normalizeChi(String(b).trim().normalize('NFC')));
        const hit = allowed.includes(norm);
        return { status: hit ? M : N, matched: hit ? [{ leafPath: pathStr, target: node.target, branchName: p.branchName }] : [], missing: [], blocked: [], reasonCode: null };
    }
    if (op === 'stars_in_zone') {
        const p = resolveTargetPalace(ctx.chart, node.target);
        if (!p) return { status: U, matched: [], missing: [{ leafPath: pathStr, operand: String(node.target), reasonCode: 'FUNCTION_PALACE_UNKNOWN' }], blocked: [], reasonCode: 'FUNCTION_PALACE_UNKNOWN' };
        const zRes = resolveZoneName(node.at ?? 'target', options);
        if (!zRes.ok) return { status: U, matched: [], missing: [], blocked: [{ leafPath: pathStr, operand: zRes.operand, reasonCode: zRes.reasonCode }], reasonCode: zRes.reasonCode };
        const branches = zoneBranchIds(p, zRes.zone);
        if (!branches) return { status: U, matched: [], missing: [], blocked: [{ leafPath: pathStr, operand: zRes.zone, reasonCode: 'INVALID_ZONE' }], reasonCode: 'INVALID_ZONE' };
        return evalStarsInBranches(branches, node.starIds ?? [], node.quantifier ?? 'all', ctx, options, pathStr);
    }
    if (op === 'cluster') {
        const p = resolveTargetPalace(ctx.chart, node.target);
        if (!p) return { status: U, matched: [], missing: [{ leafPath: pathStr, operand: String(node.target), reasonCode: 'FUNCTION_PALACE_UNKNOWN' }], blocked: [], reasonCode: 'FUNCTION_PALACE_UNKNOWN' };
        const zRes = resolveZoneName(node.at ?? 'target', options);
        if (!zRes.ok) return { status: U, matched: [], missing: [], blocked: [{ leafPath: pathStr, operand: zRes.operand, reasonCode: zRes.reasonCode }], reasonCode: zRes.reasonCode };
        const branches = zoneBranchIds(p, zRes.zone);
        if (!branches) return { status: U, matched: [], missing: [], blocked: [{ leafPath: pathStr, operand: zRes.zone, reasonCode: 'INVALID_ZONE' }], reasonCode: 'INVALID_ZONE' };
        const rawSids = Array.isArray(node.starIds) ? node.starIds : [];
        const sids = [...new Set(rawSids.filter((id) => typeof id === 'string' && id.length > 0))];
        if (sids.length === 0 || !Number.isInteger(node.min) || node.min < 1 || node.min > sids.length) {
            return {
                status: U,
                matched: [],
                missing: [],
                blocked: [{ leafPath: pathStr, operand: 'cluster', reasonCode: 'INVALID_LEAF' }],
                reasonCode: 'INVALID_LEAF',
            };
        }
        const rows = sids.map((starId) => {
            if (TU_HOA_SLOT_SET.has(starId)) {
                const res = resolveUnanimousNatalTuHoa(starId, ctx.chart, options, pathStr);
                if (!res.ok) {
                    return { starId, carrierId: null, hit: false, hitBranch: null, isKnown: false, blocked: res.blocked, missing: null };
                }
                const hits = placedAtBranches(ctx.chart, res.carrierId).filter((b) => branches.includes(b));
                const k = ctx.known(res.carrierId);
                return {
                    starId,
                    carrierId: res.carrierId,
                    hit: hits.length > 0,
                    hitBranch: hits[0] ?? null,
                    isKnown: k,
                    blocked: null,
                    missing: !hits.length && !k ? { leafPath: pathStr, operand: res.carrierId, reasonCode: 'STAR_PLACEMENT_MISSING' } : null,
                };
            }
            const hits = placedAtBranches(ctx.chart, starId).filter((b) => branches.includes(b));
            const k = ctx.known(starId);
            return {
                starId,
                carrierId: null,
                hit: hits.length > 0,
                hitBranch: hits[0] ?? null,
                isKnown: k,
                blocked: null,
                missing: !hits.length && !k ? { leafPath: pathStr, operand: starId, reasonCode: 'STAR_PLACEMENT_MISSING' } : null,
            };
        });
        const hitRows = rows.filter((r) => r.hit);
        const unresolvedRows = rows.filter((r) => !r.hit && !r.isKnown);
        const status = hitRows.length >= node.min
            ? M
            : (hitRows.length + unresolvedRows.length < node.min ? N : U);
        const blocked = status === U ? unresolvedRows.map((r) => r.blocked).filter(Boolean) : [];
        const missing = status === U ? unresolvedRows.map((r) => r.missing).filter(Boolean) : [];
        return {
            status,
            matched: status === M
                ? hitRows.map((r) => ({
                    leafPath: pathStr,
                    starId: r.carrierId ?? r.starId,
                    ...(r.carrierId ? { huaId: r.starId, carrierId: r.carrierId } : {}),
                    branchId: r.hitBranch,
                }))
                : [],
            missing,
            blocked,
            count: hitRows.length,
            reasonCode: status === U ? (blocked[0]?.reasonCode ?? missing[0]?.reasonCode ?? 'STAR_PLACEMENT_MISSING') : null,
        };
    }
    if (op === 'no_major') {
        const p = resolveTargetPalace(ctx.chart, node.target);
        if (!p) return { status: U, matched: [], missing: [{ leafPath: pathStr, operand: String(node.target), reasonCode: 'FUNCTION_PALACE_UNKNOWN' }], blocked: [], reasonCode: 'FUNCTION_PALACE_UNKNOWN' };
        const majors = (p.stars ?? []).filter((s) => s.list === 'major' || s.category === 'chinh_tinh');
        if (majors.length > 0) return { status: N, matched: [], missing: [], blocked: [], reasonCode: null };
        if (MAIN_STAR_IDS.every(ctx.known)) return { status: M, matched: [{ leafPath: pathStr, target: node.target, noMajor: true }], missing: [], blocked: [], reasonCode: null };
        return { status: U, matched: [], missing: [{ leafPath: pathStr, operand: 'chinh_tinh', reasonCode: 'MAIN_STAR_INVENTORY_INCOMPLETE' }], blocked: [], reasonCode: 'MAIN_STAR_INVENTORY_INCOMPLETE' };
    }
    if (op === 'sole_major') {
        const p = resolveTargetPalace(ctx.chart, node.target);
        if (!p) return { status: U, matched: [], missing: [{ leafPath: pathStr, operand: String(node.target), reasonCode: 'FUNCTION_PALACE_UNKNOWN' }], blocked: [], reasonCode: 'FUNCTION_PALACE_UNKNOWN' };
        if (!MAIN_STAR_SET.has(node.starId)) return { status: U, matched: [], missing: [], blocked: [{ leafPath: pathStr, operand: String(node.starId), reasonCode: 'INVALID_MAJOR_STAR' }], reasonCode: 'INVALID_MAJOR_STAR' };
        const majors = (p.stars ?? []).filter((s) => s.list === 'major' || s.category === 'chinh_tinh');
        if (majors.some((s) => s.starId !== node.starId)) return { status: N, matched: [], missing: [], blocked: [], reasonCode: null };
        if (majors.length === 1 && majors[0].starId === node.starId) {
            if (MAIN_STAR_IDS.every(ctx.known)) return { status: M, matched: [{ leafPath: pathStr, target: node.target, starId: node.starId }], missing: [], blocked: [], reasonCode: null };
            return { status: U, matched: [], missing: [{ leafPath: pathStr, operand: 'chinh_tinh', reasonCode: 'MAIN_STAR_INVENTORY_INCOMPLETE' }], blocked: [], reasonCode: 'MAIN_STAR_INVENTORY_INCOMPLETE' };
        }
        if (ctx.known(node.starId)) return { status: N, matched: [], missing: [], blocked: [], reasonCode: null };
        return { status: U, matched: [], missing: [{ leafPath: pathStr, operand: node.starId, reasonCode: 'STAR_PLACEMENT_MISSING' }], blocked: [], reasonCode: 'STAR_PLACEMENT_MISSING' };
    }
    if (op === 'flank_split' || op === 'flank_any') {
        const p = resolveTargetPalace(ctx.chart, node.target);
        if (!p) return { status: U, matched: [], missing: [{ leafPath: pathStr, operand: String(node.target), reasonCode: 'FUNCTION_PALACE_UNKNOWN' }], blocked: [], reasonCode: 'FUNCTION_PALACE_UNKNOWN' };
        const b = Number(p.branchId);
        const prevB = wrapIndex(b - 1);
        const nextB = wrapIndex(b + 1);
        const sids = node.starIds ?? [];
        if (op === 'flank_any') {
            const leftSide = evalStarsInBranches([prevB], sids, 'any', ctx, options, pathStr + ':prev');
            const rightSide = evalStarsInBranches([nextB], sids, 'any', ctx, options, pathStr + ':next');
            const status = kleeneAnd([leftSide.status, rightSide.status]);
            const blocked = [...leftSide.blocked, ...rightSide.blocked];
            const missing = [...leftSide.missing, ...rightSide.missing];
            return {
                status,
                matched: status === M ? [...leftSide.matched, ...rightSide.matched] : [],
                missing: status === U ? missing : [],
                blocked: status === U ? blocked : [],
                reasonCode: status === U ? (blocked[0]?.reasonCode ?? missing[0]?.reasonCode ?? 'UNRESOLVED') : null,
            };
        }
        if (sids.length !== 2) return { status: U, matched: [], missing: [], blocked: [{ leafPath: pathStr, operand: 'flank_split', reasonCode: 'INVALID_STAR_LIST' }], reasonCode: 'INVALID_STAR_LIST' };
        const [a, c] = sids;
        const p1 = evalStarsInBranches([prevB], [a], 'all', ctx, options, pathStr + ':prevA');
        const n1 = evalStarsInBranches([nextB], [c], 'all', ctx, options, pathStr + ':nextB');
        const p2 = evalStarsInBranches([prevB], [c], 'all', ctx, options, pathStr + ':prevB');
        const n2 = evalStarsInBranches([nextB], [a], 'all', ctx, options, pathStr + ':nextA');
        const s1 = kleeneAnd([p1.status, n1.status]);
        const s2 = kleeneAnd([p2.status, n2.status]);
        const status = kleeneOr([s1, s2]);
        const blocked = [...p1.blocked, ...n1.blocked, ...p2.blocked, ...n2.blocked];
        const missing = [...p1.missing, ...n1.missing, ...p2.missing, ...n2.missing];
        return {
            status,
            matched: status === M ? (s1 === M ? [...p1.matched, ...n1.matched] : [...p2.matched, ...n2.matched]) : [],
            missing: status === U ? missing : [],
            blocked: status === U ? blocked : [],
            reasonCode: status === U ? (blocked[0]?.reasonCode ?? missing[0]?.reasonCode ?? 'UNRESOLVED') : null,
        };
    }
    if (op === 'star_on_branch') {
        const sids = Array.isArray(node.starIds) ? node.starIds : (node.starId ? [node.starId] : []);
        const branches = (node.branches ?? []).map((b) => CHI_BRANCH_BY_NORM.get(normalizeChi(String(b).trim().normalize('NFC')))).filter(Boolean);
        return evalStarsInBranches(branches, sids, node.quantifier ?? 'all', ctx, options, pathStr);
    }
    if (op === 'co_host_any_palace') {
        const rawB = node.branches ?? node.allowedBranches;
        const bFilter = Array.isArray(rawB) ? rawB.map((b) => normalizeChi(String(b).trim().normalize('NFC'))) : null;
        const candidates = (ctx.chart.palaces ?? []).filter((p) => !bFilter || bFilter.includes(normalizeChi(p.branchName.normalize('NFC'))));
        if (candidates.length === 0) return { status: N, matched: [], missing: [], blocked: [], reasonCode: null };
        const per = candidates.map((p) => evalStarsInBranches([Number(p.branchId)], node.starIds ?? [], node.quantifier ?? 'all', ctx, options, pathStr + '@' + p.id));
        const status = kleeneOr(per.map((r) => r.status));
        const blocked = status === U ? per.filter((r) => r.status === U).flatMap((r) => r.blocked).slice(0, 4) : [];
        const missing = status === U ? per.filter((r) => r.status === U).flatMap((r) => r.missing).slice(0, 4) : [];
        return {
            status,
            matched: status === M ? per.filter((r) => r.status === M).flatMap((r) => r.matched) : [],
            missing,
            blocked,
            reasonCode: status === U ? (blocked[0]?.reasonCode ?? missing[0]?.reasonCode ?? 'UNRESOLVED') : null,
        };
    }
    if (op === 'relative_offset_branch') {
        const p = resolveTargetPalace(ctx.chart, node.target);
        if (!p) return { status: U, matched: [], missing: [{ leafPath: pathStr, operand: String(node.target), reasonCode: 'FUNCTION_PALACE_UNKNOWN' }], blocked: [], reasonCode: 'FUNCTION_PALACE_UNKNOWN' };
        if (!Number.isInteger(node.offset) || node.offset < -11 || node.offset > 11 || node.offset === 0) {
            return { status: U, matched: [], missing: [], blocked: [{ leafPath: pathStr, operand: String(node.offset), reasonCode: 'INVALID_OFFSET' }], reasonCode: 'INVALID_OFFSET' };
        }
        const targetBranch = wrapIndex(Number(p.branchId) + node.offset);
        const sids = node.starIds ?? [];
        const quant = node.quantifier ?? (sids.length > 1 ? 'any' : 'all');
        return evalStarsInBranches([targetBranch], sids, quant, ctx, options, pathStr);
    }
    if (op === 'palace_co_residence') {
        const pA = resolveTargetPalace(ctx.chart, node.palaceA);
        const pB = resolveTargetPalace(ctx.chart, node.palaceB);
        if (!pA || !pB) {
            const miss = !pA ? node.palaceA : node.palaceB;
            return { status: U, matched: [], missing: [{ leafPath: pathStr, operand: String(miss), reasonCode: 'FUNCTION_PALACE_UNKNOWN' }], blocked: [], reasonCode: 'FUNCTION_PALACE_UNKNOWN' };
        }
        const same = Number(pA.branchId) === Number(pB.branchId);
        return { status: same ? M : N, matched: same ? [{ leafPath: pathStr, palaceA: node.palaceA, palaceB: node.palaceB, branchId: Number(pA.branchId) }] : [], missing: [], blocked: [], reasonCode: null };
    }
    if (op === 'birth_stem') {
        const bs = extractBirthStem(ctx.chart, options);
        if (bs.status !== 'VALID') {
            return {
                status: U,
                matched: [],
                missing: bs.status === 'MISSING' ? [{ leafPath: pathStr, operand: 'birth_stem', reasonCode: bs.reasonCode }] : [],
                blocked: bs.status === 'CONFLICT' ? [{ leafPath: pathStr, operand: 'birth_stem', reasonCode: bs.reasonCode }] : [],
                reasonCode: bs.reasonCode,
            };
        }
        const normStems = (node.stems ?? []).map((s) => THIEN_CAN[CAN_INDEX_BY_NFC.get(String(s).trim().normalize('NFC'))]);
        const inSet = normStems.includes(bs.stem);
        const pass = node.mode === 'exclude' ? !inSet : inSet;
        return { status: pass ? M : N, matched: pass ? [{ leafPath: pathStr, stem: bs.stem }] : [], missing: [], blocked: [], reasonCode: null };
    }
    if (op === 'birth_time') {
        const bt = extractBirthTime(ctx.chart, options);
        if (bt.status !== 'VALID') {
            return {
                status: U,
                matched: [],
                missing: bt.status === 'MISSING' ? [{ leafPath: pathStr, operand: 'birth_time', reasonCode: bt.reasonCode }] : [],
                blocked: bt.status === 'CONFLICT' ? [{ leafPath: pathStr, operand: 'birth_time', reasonCode: bt.reasonCode }] : [],
                reasonCode: bt.reasonCode,
            };
        }
        const hb = bt.hourBranchIndex;
        const hbName = bt.hourBranch;
        if (Array.isArray(node.branches)) {
            const normAllowed = node.branches.map((b) => normalizeChi(String(b).trim().normalize('NFC')));
            const hit = normAllowed.includes(normalizeChi(hbName));
            if (node.bucket === undefined) return { status: hit ? M : N, matched: hit ? [{ leafPath: pathStr, hourBranch: hbName }] : [], missing: [], blocked: [], reasonCode: null };
            if (!hit) return { status: N, matched: [], missing: [], blocked: [], reasonCode: null };
        }
        const policy = node.boundaryPolicy ?? 'MAO_THAN_CIVIL';
        if (policy === 'DN_AGREE_STRICT') {
            if (hb !== 1 && hb !== 7) {
                return { status: U, matched: [], missing: [], blocked: [{ leafPath: pathStr, operand: hbName, reasonCode: 'DN_BOUNDARY_OPEN' }], reasonCode: 'DN_BOUNDARY_OPEN' };
            }
            const actual = hb === 7 ? 'DAY' : 'NIGHT';
            const hit = actual === node.bucket;
            return { status: hit ? M : N, matched: hit ? [{ leafPath: pathStr, bucket: actual, hourBranch: hbName }] : [], missing: [], blocked: [], reasonCode: null };
        }
        const actual = hb >= 4 && hb <= 9 ? 'DAY' : 'NIGHT';
        const hit = actual === node.bucket;
        return { status: hit ? M : N, matched: hit ? [{ leafPath: pathStr, bucket: actual, hourBranch: hbName }] : [], missing: [], blocked: [], reasonCode: null };
    }
    if (op === 'gender') {
        const gf = extractGender(ctx.chart, options);
        if (gf.status !== 'VALID') {
            return {
                status: U,
                matched: [],
                missing: gf.status === 'MISSING' ? [{ leafPath: pathStr, operand: 'gender', reasonCode: gf.reasonCode }] : [],
                blocked: gf.status === 'CONFLICT' ? [{ leafPath: pathStr, operand: 'gender', reasonCode: gf.reasonCode }] : [],
                reasonCode: gf.reasonCode,
            };
        }
        const expected = node.allow === 'male' ? 1 : -1;
        const hit = gf.code === expected;
        return { status: hit ? M : N, matched: hit ? [{ leafPath: pathStr, gender: gf.code }] : [], missing: [], blocked: [], reasonCode: null };
    }
    if (op === 'one_per_palace') {
        const targets = node.palaces ?? node.targets ?? [];
        const sids = node.starIds ?? [];
        if (targets.length === 0 || sids.length === 0 || targets.length !== sids.length) {
            return { status: U, matched: [], missing: [], blocked: [{ leafPath: pathStr, operand: 'one_per_palace', reasonCode: 'INVALID_LEAF' }], reasonCode: 'INVALID_LEAF' };
        }
        const palaces = targets.map((t) => resolveTargetPalace(ctx.chart, t));
        if (palaces.some((p) => !p)) {
            return { status: U, matched: [], missing: [{ leafPath: pathStr, operand: 'one_per_palace', reasonCode: 'FUNCTION_PALACE_UNKNOWN' }], blocked: [], reasonCode: 'FUNCTION_PALACE_UNKNOWN' };
        }
        const resolvedStars = [];
        for (const sid of sids) {
            if (TU_HOA_SLOT_SET.has(sid)) {
                const res = resolveUnanimousNatalTuHoa(sid, ctx.chart, options, pathStr);
                if (!res.ok) return { status: U, matched: [], missing: [], blocked: [res.blocked], reasonCode: res.reasonCode };
                resolvedStars.push(res.carrierId);
            } else {
                resolvedStars.push(sid);
            }
        }
        const targetBranches = palaces.map((p) => Number(p.branchId));
        const starBranches = resolvedStars.map((sid) => ({ sid, known: ctx.known(sid), branches: placedAtBranches(ctx.chart, sid) }));
        if (starBranches.some((sb) => !sb.known && sb.branches.length === 0)) {
            const miss = starBranches.filter((sb) => !sb.known && sb.branches.length === 0).map((sb) => ({ leafPath: pathStr, operand: sb.sid, reasonCode: 'STAR_PLACEMENT_MISSING' }));
            return { status: U, matched: [], missing: miss, blocked: [], reasonCode: 'STAR_PLACEMENT_MISSING' };
        }
        // Thân is an overlay, not an extra physical palace. Match the existing
        // Scope006 readiness/private evaluator: a bijection needs distinct branches.
        if (new Set(targetBranches).size !== targetBranches.length) {
            return { status: N, matched: [], missing: [], blocked: [], reasonCode: null };
        }
        const used = new Set();
        const backtrack = (idx) => {
            if (idx === targetBranches.length) return true;
            const tb = targetBranches[idx];
            for (let j = 0; j < starBranches.length; j += 1) {
                if (!used.has(j) && starBranches[j].branches.includes(tb)) {
                    used.add(j);
                    if (backtrack(idx + 1)) return true;
                    used.delete(j);
                }
            }
            return false;
        };
        const hit = backtrack(0);
        return { status: hit ? M : N, matched: hit ? [{ leafPath: pathStr, palaces: targets, starIds: resolvedStars }] : [], missing: [], blocked: [], reasonCode: null };
    }
    if (op === 'tu_hoa' || op === 'tu_hoa_on_star') {
        if (Array.isArray(node.brightnessGrades) && node.brightnessGrades.length > 0) {
            return { status: U, matched: [], missing: [], blocked: [{ leafPath: pathStr, operand: 'brightness', reasonCode: 'BLOCKED_OPERAND:brightness' }], reasonCode: 'BLOCKED_OPERAND:brightness' };
        }
        const p = resolveTargetPalace(ctx.chart, node.target);
        if (!p) return { status: U, matched: [], missing: [{ leafPath: pathStr, operand: String(node.target), reasonCode: 'FUNCTION_PALACE_UNKNOWN' }], blocked: [], reasonCode: 'FUNCTION_PALACE_UNKNOWN' };
        const branches = zoneBranchIds(p, node.at ?? 'target');
        if (!branches) return { status: U, matched: [], missing: [], blocked: [{ leafPath: pathStr, operand: String(node.at), reasonCode: 'INVALID_ZONE' }], reasonCode: 'INVALID_ZONE' };
        if (op === 'tu_hoa') {
            const sids = Array.isArray(node.starIds) ? node.starIds : (node.hoa ? [node.hoa] : (node.huaId ? [node.huaId] : []));
            return evalStarsInBranches(branches, sids, node.quantifier ?? 'all', ctx, options, pathStr);
        }
        const res = resolveUnanimousNatalTuHoa(node.huaId, ctx.chart, options, pathStr);
        if (!res.ok) return { status: U, matched: [], missing: [], blocked: [res.blocked], reasonCode: res.reasonCode };
        if (typeof node.sourceStarId === 'string' && node.sourceStarId.length > 0 && res.carrierId !== node.sourceStarId) {
            return { status: N, matched: [], missing: [], blocked: [], reasonCode: null };
        }
        return evalStarsInBranches(branches, [res.carrierId], 'all', ctx, options, pathStr);
    }
    return { status: U, matched: [], missing: [], blocked: [{ leafPath: pathStr, operand: op, reasonCode: `BLOCKED_OPERAND:${op}` }], reasonCode: `BLOCKED_OPERAND:${op}` };
}

/**
 * Evaluates a shared extended formation AST tree against a chart or prepared handle.
 * Pure, deterministic, fail-closed on calendar uncertainty, missing facts, or unauthorized D-3/D-7/D-1 operands.
 */
export function evaluateExtAstTree(node, chartOrHandle, options = {}, precomputedContext = null) {
    const safeOptions = snapshotExtOptions(options);
    const candidate = VERIFIED_EXT_CONTEXTS.get(precomputedContext);
    // Only the exact immutable prepared handle may reuse chart facts. Mutable
    // raw inputs and opaque lookalikes cannot borrow a cached snapshot.
    const resolved = candidate?.handle
        && candidate.handle === chartOrHandle
        && safeOptions
        && candidate.calendarBoundaryUncertain === (safeOptions.calendarBoundaryUncertain === true)
        && candidate.lunarYearUncertain === (safeOptions.lunarYearUncertain === true)
        ? candidate
        : buildExtContext(chartOrHandle, safeOptions);
    if (!resolved.ok) {
        return deepFreeze({
            status: U,
            matched: [],
            missing: [],
            blocked: [{ leafPath: '$', operand: resolved.kind, reasonCode: resolved.reasonCode }],
            reasonCode: resolved.reasonCode,
            interpretationAllowed: false,
        });
    }
    // Gate decisions are evaluated from this invocation's options, never cached.
    const res = evalNode(node, resolved.ctx, safeOptions, '$', { nodes: 0, visiting: new Set() }, 1);
    return deepFreeze({ ...res, interpretationAllowed: false });
}

function triToFormationStatus(condRes, exclRes) {
    if (condRes.status === N) return 'DOES_NOT_APPLY';
    if (condRes.status === U) return 'UNRESOLVED';
    if (!exclRes || exclRes.status === N) return 'APPLIES';
    if (exclRes.status === M) return 'EXCLUDED';
    return 'UNRESOLVED';
}

/**
 * Evaluates any of the 33 newly promoted shared formations (9 safe-gated + 24 disputed dual-profile),
 * or reports isolated status for the 9 D-7 temporal / 7 excluded formations.
 * Never silently resolves school disagreements: all 24 disputed formations preserve conflictHold.decided === false.
 */
export function evaluateW1ExtFormation(idOrFormationId, chartOrHandle, options = {}) {
    options = snapshotExtOptions(options);
    if (!options) {
        return deepFreeze({
            schema: FORMATION_CATALOG_W1_EXT_SCHEMA,
            definitionId: null,
            formationId: typeof idOrFormationId === 'string' ? idOrFormationId : '',
            status: 'UNRESOLVED',
            reasonCodes: ['INVALID_EVALUATION_OPTIONS'],
            conflictHold: { decided: false, disputed: false, reason: null },
            interpretationAllowed: false,
            scoring: 'NONE',
            netting: false,
        });
    }
    if (options.schoolProfileId && QUARANTINED_SCHOOL_PROFILES_W1_EXT.includes(options.schoolProfileId)) {
        return deepFreeze({
            schema: FORMATION_CATALOG_W1_EXT_SCHEMA,
            definitionId: null,
            formationId: String(idOrFormationId ?? ''),
            status: 'UNRESOLVED',
            reasonCodes: ['QUARANTINED_SCHOOL_PROFILE_REJECTED'],
            conflictHold: { decided: false, disputed: true, reason: 'QUARANTINED_SCHOOL_PROFILE_REJECTED' },
            interpretationAllowed: false,
            scoring: 'NONE',
            netting: false,
        });
    }
    const def = DEF_BY_KEY.get(idOrFormationId);
    if (!def) {
        const temp = TEMPORAL_BY_ID.get(idOrFormationId);
        if (temp) {
            return deepFreeze({
                schema: FORMATION_CATALOG_W1_EXT_SCHEMA,
                definitionId: null,
                formationId: temp.formationId,
                name: temp.name,
                cohort: 'TEMPORAL_D7_ISOLATED_9',
                status: 'UNRESOLVED',
                reasonCodes: ['BLOCKED_OPERAND:temporal_limit', 'MDC-D7/1'],
                blockedOperands: [{ leafPath: '$', operand: 'temporal_limit', reasonCode: 'BLOCKED_OPERAND:temporal_limit', contractId: 'MDC-D7/1' }],
                conflictHold: { decided: false, disputed: false, reason: 'D7_TEMPORAL_NOT_ADOPTED' },
                interpretationAllowed: false,
                scoring: 'NONE',
                netting: false,
            });
        }
        const excl = EXCLUDED_BY_ID.get(idOrFormationId);
        if (excl) {
            return deepFreeze({
                schema: FORMATION_CATALOG_W1_EXT_SCHEMA,
                definitionId: null,
                formationId: excl.formationId,
                name: excl.name,
                cohort: 'EXCLUDED_DEPRECATED_UNREACHABLE_7',
                status: 'NOT_EVALUABLE',
                reasonCodes: ['FORMATION_DEPRECATED_OR_UNREACHABLE'],
                conflictHold: { decided: false, disputed: false, reason: excl.reason },
                interpretationAllowed: false,
                scoring: 'NONE',
                netting: false,
            });
        }
        return deepFreeze({
            schema: FORMATION_CATALOG_W1_EXT_SCHEMA,
            definitionId: null,
            formationId: String(idOrFormationId ?? ''),
            status: 'NOT_EVALUABLE',
            reasonCodes: ['DEFINITION_NOT_FOUND'],
            conflictHold: { decided: false, disputed: false, reason: null },
            interpretationAllowed: false,
            scoring: 'NONE',
            netting: false,
        });
    }

    const extCtx = resolveExtAstContext(chartOrHandle, options);
    const evalChart = extAstContextPreparedHandle(extCtx) ?? chartOrHandle;

    const unlistedExtensions = [
        ...(Array.isArray(def.requiredNewExtensions) ? def.requiredNewExtensions : []),
        ...(typeof options?.extensionKey === 'string' ? [options.extensionKey] : []),
    ].filter((k) => !isAuditedExtensionKey(k));
    if (unlistedExtensions.length > 0) {
        const reasonCodes = unlistedExtensions.map((k) => `BLOCKED_OPERAND:${k}`);
        return deepFreeze({
            schema: FORMATION_CATALOG_W1_EXT_SCHEMA,
            definitionId: def.definitionId,
            formationId: def.formationId,
            name: def.name,
            cohort: def.cohort,
            anchors: def.anchors,
            status: 'UNRESOLVED',
            matchedFacts: [],
            missingFacts: [],
            blockedOperands: unlistedExtensions.map((k) => ({ leafPath: '$', operand: k, reasonCode: `BLOCKED_OPERAND:${k}` })),
            reasonCodes: [...new Set(reasonCodes)],
            conflictHold: def.conflictHold ?? { decided: false, disputed: false, reason: 'BLOCKED_UNLISTED_EXTENSION' },
            interpretationAllowed: false,
            scoring: 'NONE',
            netting: false,
        });
    }

    if (def.cohort === 'SAFE_GATED_9' || def.cohort === 'PHASE5B_MING_W1') {
        const condRes = evaluateExtAstTree(def.condition, evalChart, options, extCtx);
        const exclRes = def.exclusion ? evaluateExtAstTree(def.exclusion, evalChart, options, extCtx) : null;
        const status = triToFormationStatus(condRes, exclRes);
        const reasonCodes = [...new Set([
            ...(condRes.reasonCode ? [condRes.reasonCode] : []),
            ...(exclRes?.reasonCode ? [exclRes.reasonCode] : []),
        ])];
        return deepFreeze({
            schema: FORMATION_CATALOG_W1_EXT_SCHEMA,
            definitionId: def.definitionId,
            formationId: def.formationId,
            name: def.name,
            cohort: def.cohort,
            anchors: def.anchors,
            status,
            matchedFacts: condRes.matched,
            missingFacts: [...condRes.missing, ...(exclRes?.missing ?? [])],
            blockedOperands: [...condRes.blocked, ...(exclRes?.blocked ?? [])],
            reasonCodes,
            conflictHold: def.conflictHold,
            interpretationAllowed: false,
            scoring: 'NONE',
            netting: false,
        });
    }

    // DISPUTED_DUAL_PROFILE_24: evaluate every classical school profile without silently picking a winner
    const profileResults = {};
    const statuses = [];
    const allMatched = [];
    const allMissing = [];
    const allBlocked = [];
    const reasonCodes = [];

    for (const [profileId, prof] of Object.entries(def.schoolProfiles)) {
        const condRes = evaluateExtAstTree(prof.condition, evalChart, options, extCtx);
        const exclRes = prof.exclusion ? evaluateExtAstTree(prof.exclusion, evalChart, options, extCtx) : null;
        const pStatus = triToFormationStatus(condRes, exclRes);
        statuses.push(pStatus);
        profileResults[profileId] = {
            profileId,
            profileStatus: prof.profileStatus,
            evidenceRef: prof.evidenceRef,
            status: pStatus,
            matchedFacts: condRes.matched,
            missingFacts: [...condRes.missing, ...(exclRes?.missing ?? [])],
            blockedOperands: [...condRes.blocked, ...(exclRes?.blocked ?? [])],
            reasonCode: condRes.reasonCode ?? exclRes?.reasonCode ?? null,
        };
        allMatched.push(...condRes.matched);
        allMissing.push(...condRes.missing, ...(exclRes?.missing ?? []));
        allBlocked.push(...condRes.blocked, ...(exclRes?.blocked ?? []));
        if (condRes.reasonCode) reasonCodes.push(condRes.reasonCode);
        if (exclRes?.reasonCode) reasonCodes.push(exclRes.reasonCode);
    }

    const uniqStatuses = [...new Set(statuses)];
    let status;
    if (def.definitionId === 'W3-DISP-22-DINGGUI_08' && options?.cw62Adjudicated !== true) {
        status = uniqStatuses.length === 1 && uniqStatuses[0] === 'DOES_NOT_APPLY' ? 'DOES_NOT_APPLY' : 'UNRESOLVED';
        if (status === 'UNRESOLVED') reasonCodes.push('CW62_OWNER_ADJUDICATION_REQUIRED');
    } else if (uniqStatuses.length === 1 && uniqStatuses[0] === 'DOES_NOT_APPLY') {
        status = 'DOES_NOT_APPLY';
    } else if (statuses.includes('APPLIES') && (statuses.includes('DOES_NOT_APPLY') || statuses.includes('EXCLUDED'))) {
        status = 'CONTESTED';
        reasonCodes.push('SCHOOL_PROFILE_DISAGREEMENT');
    } else if (uniqStatuses.length === 1 && uniqStatuses[0] === 'APPLIES') {
        status = 'UNRESOLVED';
        reasonCodes.push('CONFLICT_HOLD_UNDECIDED');
    } else {
        status = 'UNRESOLVED';
        reasonCodes.push('SCHOOL_PROFILE_UNRESOLVED');
    }

    return deepFreeze({
        schema: FORMATION_CATALOG_W1_EXT_SCHEMA,
        definitionId: def.definitionId,
        formationId: def.formationId,
        name: def.name,
        cohort: def.cohort,
        anchors: def.anchors,
        status,
        profileResults,
        quarantinedProfiles: def.quarantinedProfiles,
        matchedFacts: allMatched,
        missingFacts: allMissing,
        blockedOperands: allBlocked,
        reasonCodes: [...new Set(reasonCodes)],
        conflictHold: {
            decided: false,
            disputed: true,
            reason: 'SCHOOL_DISAGREEMENT_UNRESOLVED',
        },
        interpretationAllowed: false,
        scoring: 'NONE',
        netting: false,
    });
}
