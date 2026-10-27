// Fixed source-reviewed acceptance contract, deliberately outside builder regeneration.
// Changes require an explicit reviewed source/domain amendment, never an automatic refresh.
import assert from 'node:assert/strict';
const FIELDS=["proposedId", "scope", "lineage", "binding", "statement", "anchors", "condition", "exclusion", "readiness", "ownerDependencies", "splitProvenance"];
export const CONTRACT=[
  {
    "proposedId": "H-MC-01",
    "scope": "NATAL_RELATION_PROPOSAL",
    "lineage": [
      "P5:NO_UNIT_MENH_CUC"
    ],
    "binding": {
      "sourceProfile": "T1_TANBIEN",
      "primarySource": "T1-MENH-CUC",
      "sourceRefs": [
        "T1-MENH-CUC",
        "T1-DEFINITIONS",
        "T1-ELEMENT-CYCLES"
      ],
      "witnessIndependence": "ONE_SOURCE_FAMILY_NOT_CORROBORATION",
      "sourceRoles": {
        "T1-MENH-CUC": "primary",
        "T1-DEFINITIONS": "condition",
        "T1-ELEMENT-CYCLES": "condition"
      }
    },
    "statement": {
      "original": "Nếu ngược lại, Cục sinh Bản Mệnh, như Kim Mệnh, Thổ Cục, cũng được tốt đẹp, nhưng không bằng Bản Mệnh sinh Cục.",
      "vietnameseGloss": "Theo Tân Biên §1.4, Bản Mệnh sinh Cục được nêu là trường hợp tốt; nguồn đánh giá trường hợp Cục sinh Bản Mệnh cũng tốt nhưng không bằng. Đây là nhận định riêng của nguồn, không phải điểm số hay kết luận tổng thể của B3.",
      "nature": "TRADITIONAL_SYMBOLIC",
      "valence": "FAVOURABLE",
      "domains": [
        "FATE",
        "WELLBEING"
      ],
      "timing": "NATAL_SOURCE_SCOPED"
    },
    "anchors": {
      "facts": [
        "BIRTH_YEAR_NAP_AM_ELEMENT",
        "CUC_ELEMENT"
      ]
    },
    "condition": {
      "op": "element_relation",
      "origin": "SOURCE_STATED",
      "evidence": [
        "T1-MENH-CUC",
        "T1-ELEMENT-CYCLES"
      ],
      "left": "BIRTH_YEAR_NAP_AM_ELEMENT",
      "right": "CUC_ELEMENT",
      "relation": "GENERATES"
    },
    "exclusion": {
      "op": "none_stated",
      "origin": "SOURCE_STATED",
      "evidence": [
        "T1-MENH-CUC"
      ]
    },
    "readiness": {
      "source": "SOURCE_COMPLETE",
      "predicate": "PREDICATE_READY",
      "calculation": "CALCULATION_READY",
      "owner": "NOT_REQUIRED",
      "witness": "INDEPENDENT_WITNESS_READY",
      "execution": "EXECUTION_NOT_AUTHORIZED"
    },
    "ownerDependencies": [],
    "splitProvenance": {
      "origin": "EDITORIAL_SPLIT",
      "sourceRef": "T1-MENH-CUC",
      "meaning": "Separate source clauses/condition branches; not additional independent source discoveries"
    }
  },
  {
    "proposedId": "H-MC-02",
    "scope": "NATAL_RELATION_PROPOSAL",
    "lineage": [
      "P5:NO_UNIT_MENH_CUC"
    ],
    "binding": {
      "sourceProfile": "T1_TANBIEN",
      "primarySource": "T1-MENH-CUC",
      "sourceRefs": [
        "T1-MENH-CUC",
        "T1-DEFINITIONS",
        "T1-ELEMENT-CYCLES"
      ],
      "witnessIndependence": "ONE_SOURCE_FAMILY_NOT_CORROBORATION",
      "sourceRoles": {
        "T1-MENH-CUC": "primary",
        "T1-DEFINITIONS": "condition",
        "T1-ELEMENT-CYCLES": "condition"
      }
    },
    "statement": {
      "original": "Nếu ngược lại, Cục sinh Bản Mệnh, như Kim Mệnh, Thổ Cục, cũng được tốt đẹp, nhưng không bằng Bản Mệnh sinh Cục.",
      "vietnameseGloss": "Theo Tân Biên §1.4, Cục sinh Bản Mệnh cũng được tốt đẹp, nhưng nguồn nói không bằng Bản Mệnh sinh Cục. Giữ nguyên so sánh định tính, không quy thành trọng số.",
      "nature": "TRADITIONAL_SYMBOLIC",
      "valence": "FAVOURABLE",
      "domains": [
        "FATE",
        "WELLBEING"
      ],
      "timing": "NATAL_SOURCE_SCOPED"
    },
    "anchors": {
      "facts": [
        "BIRTH_YEAR_NAP_AM_ELEMENT",
        "CUC_ELEMENT"
      ]
    },
    "condition": {
      "op": "element_relation",
      "origin": "SOURCE_STATED",
      "evidence": [
        "T1-MENH-CUC",
        "T1-ELEMENT-CYCLES"
      ],
      "left": "BIRTH_YEAR_NAP_AM_ELEMENT",
      "right": "CUC_ELEMENT",
      "relation": "GENERATED_BY"
    },
    "exclusion": {
      "op": "none_stated",
      "origin": "SOURCE_STATED",
      "evidence": [
        "T1-MENH-CUC"
      ]
    },
    "readiness": {
      "source": "SOURCE_COMPLETE",
      "predicate": "PREDICATE_READY",
      "calculation": "CALCULATION_READY",
      "owner": "NOT_REQUIRED",
      "witness": "INDEPENDENT_WITNESS_READY",
      "execution": "EXECUTION_NOT_AUTHORIZED"
    },
    "ownerDependencies": [],
    "splitProvenance": {
      "origin": "EDITORIAL_SPLIT",
      "sourceRef": "T1-MENH-CUC",
      "meaning": "Separate source clauses/condition branches; not additional independent source discoveries"
    }
  },
  {
    "proposedId": "H-MC-03",
    "scope": "NATAL_RELATION_PROPOSAL",
    "lineage": [
      "P5:NO_UNIT_MENH_CUC"
    ],
    "binding": {
      "sourceProfile": "T1_TANBIEN",
      "primarySource": "T1-MENH-CUC",
      "sourceRefs": [
        "T1-MENH-CUC",
        "T1-DEFINITIONS",
        "T1-ELEMENT-CYCLES"
      ],
      "witnessIndependence": "ONE_SOURCE_FAMILY_NOT_CORROBORATION",
      "sourceRoles": {
        "T1-MENH-CUC": "primary",
        "T1-DEFINITIONS": "condition",
        "T1-ELEMENT-CYCLES": "condition"
      }
    },
    "statement": {
      "original": "Bản Mệnh khắc Cục: rất xấu dù toàn thể lá số có tốt chăng nữa, độ số cũng bị chiết giảm một phần.",
      "vietnameseGloss": "Tân Biên §1.4 chép Bản Mệnh khắc Cục rất xấu, dù toàn thể lá số có tốt thì độ số cũng bị chiết giảm một phần. Đây là lời luận truyền thống được quy thuộc nguồn; không tính phần giảm, không suy ra tuổi thọ hoặc phán quyết chung cho cá nhân.",
      "nature": "TRADITIONAL_SYMBOLIC",
      "valence": "UNFAVOURABLE",
      "domains": [
        "FATE",
        "WELLBEING"
      ],
      "timing": "NATAL_SOURCE_SCOPED"
    },
    "anchors": {
      "facts": [
        "BIRTH_YEAR_NAP_AM_ELEMENT",
        "CUC_ELEMENT"
      ]
    },
    "condition": {
      "op": "element_relation",
      "origin": "SOURCE_STATED",
      "evidence": [
        "T1-MENH-CUC",
        "T1-ELEMENT-CYCLES"
      ],
      "left": "BIRTH_YEAR_NAP_AM_ELEMENT",
      "right": "CUC_ELEMENT",
      "relation": "OVERCOMES"
    },
    "exclusion": {
      "op": "none_stated",
      "origin": "SOURCE_STATED",
      "evidence": [
        "T1-MENH-CUC"
      ]
    },
    "readiness": {
      "source": "SOURCE_COMPLETE",
      "predicate": "PREDICATE_READY",
      "calculation": "CALCULATION_READY",
      "owner": "NOT_REQUIRED",
      "witness": "INDEPENDENT_WITNESS_READY",
      "execution": "EXECUTION_NOT_AUTHORIZED"
    },
    "ownerDependencies": [],
    "splitProvenance": {
      "origin": "EDITORIAL_SPLIT",
      "sourceRef": "T1-MENH-CUC",
      "meaning": "Separate source clauses/condition branches; not additional independent source discoveries"
    }
  },
  {
    "proposedId": "H-HOUR-01",
    "scope": "NATAL_RELATION_PROPOSAL",
    "lineage": [
      "P5-C-HOUR-PARITY"
    ],
    "binding": {
      "sourceProfile": "QING_QUANSHU",
      "primarySource": "H-Q-HOUR",
      "sourceRefs": [
        "H-Q-HOUR",
        "P5-S-HOUR",
        "T1-HOUR-PARITY",
        "T1-DEFINITIONS"
      ],
      "witnessIndependence": "ONE_SOURCE_FAMILY_NOT_CORROBORATION",
      "sourceRoles": {
        "H-Q-HOUR": "primary",
        "P5-S-HOUR": "related",
        "T1-HOUR-PARITY": "restating",
        "T1-DEFINITIONS": "context"
      }
    },
    "statement": {
      "original": "凡男女生在寅午戌申子辰六陽時，安命在此六宮者吉。生在巳酉丑亥卯未六陰時，安命在此六宮者吉。",
      "vietnameseGloss": "Theo bản chép Toàn Thư, nam hay nữ sinh vào một trong sáu giờ dương và an Mệnh ở nhóm cung dương, hoặc sinh giờ âm và an Mệnh ở nhóm cung âm, thì sách gọi là cát.",
      "nature": "TRADITIONAL_SYMBOLIC",
      "valence": "FAVOURABLE",
      "domains": [
        "FATE",
        "WELLBEING"
      ],
      "timing": "NATAL_SOURCE_SCOPED"
    },
    "anchors": {
      "palace": "menh",
      "facts": [
        "NATIVE_HOUR_BRANCH",
        "MENH_BRANCH"
      ]
    },
    "condition": {
      "op": "source_branch_class_pair",
      "origin": "SOURCE_STATED",
      "evidence": [
        "H-Q-HOUR"
      ],
      "left": "NATIVE_HOUR_BRANCH",
      "right": "MENH_BRANCH",
      "relation": "SAME_CLASS",
      "tableRef": "QING_SIX_YANG_YIN_BRANCHES"
    },
    "exclusion": {
      "op": "none_stated",
      "origin": "SOURCE_STATED",
      "evidence": [
        "H-Q-HOUR"
      ]
    },
    "readiness": {
      "source": "SOURCE_COMPLETE",
      "predicate": "PREDICATE_READY",
      "calculation": "CALCULATION_READY",
      "owner": "NOT_REQUIRED",
      "witness": "INDEPENDENT_WITNESS_READY",
      "execution": "EXECUTION_NOT_AUTHORIZED"
    },
    "ownerDependencies": [],
    "splitProvenance": {
      "origin": "EDITORIAL_SPLIT",
      "sourceRef": "H-Q-HOUR",
      "meaning": "Separate source clauses/condition branches; not additional independent source discoveries"
    }
  },
  {
    "proposedId": "H-HOUR-02",
    "scope": "NATAL_RELATION_PROPOSAL",
    "lineage": [
      "P5-C-HOUR-PARITY"
    ],
    "binding": {
      "sourceProfile": "QING_QUANSHU",
      "primarySource": "H-Q-HOUR",
      "sourceRefs": [
        "H-Q-HOUR",
        "P5-S-HOUR",
        "T1-HOUR-PARITY",
        "T1-DEFINITIONS"
      ],
      "witnessIndependence": "ONE_SOURCE_FAMILY_NOT_CORROBORATION",
      "sourceRoles": {
        "H-Q-HOUR": "primary",
        "P5-S-HOUR": "related",
        "T1-HOUR-PARITY": "restating",
        "T1-DEFINITIONS": "context"
      }
    },
    "statement": {
      "original": "反此則少遂。",
      "vietnameseGloss": "Theo cùng đoạn Toàn Thư, trường hợp ngược lại thì ít được toại ý (少遂). Không đổi lời này thành một phán quyết hung chung hay dự báo biến cố.",
      "nature": "TRADITIONAL_SYMBOLIC",
      "valence": "UNFAVOURABLE",
      "domains": [
        "FATE",
        "WELLBEING"
      ],
      "timing": "NATAL_SOURCE_SCOPED"
    },
    "anchors": {
      "palace": "menh",
      "facts": [
        "NATIVE_HOUR_BRANCH",
        "MENH_BRANCH"
      ]
    },
    "condition": {
      "op": "source_branch_class_pair",
      "origin": "SOURCE_STATED",
      "evidence": [
        "H-Q-HOUR"
      ],
      "left": "NATIVE_HOUR_BRANCH",
      "right": "MENH_BRANCH",
      "relation": "OPPOSITE_CLASS",
      "tableRef": "QING_SIX_YANG_YIN_BRANCHES"
    },
    "exclusion": {
      "op": "none_stated",
      "origin": "SOURCE_STATED",
      "evidence": [
        "H-Q-HOUR"
      ]
    },
    "readiness": {
      "source": "SOURCE_COMPLETE",
      "predicate": "PREDICATE_READY",
      "calculation": "CALCULATION_READY",
      "owner": "NOT_REQUIRED",
      "witness": "INDEPENDENT_WITNESS_READY",
      "execution": "EXECUTION_NOT_AUTHORIZED"
    },
    "ownerDependencies": [],
    "splitProvenance": {
      "origin": "EDITORIAL_SPLIT",
      "sourceRef": "H-Q-HOUR",
      "meaning": "Separate source clauses/condition branches; not additional independent source discoveries"
    }
  },
  {
    "proposedId": "H-BODY-01",
    "scope": "NATAL_RELATION_PROPOSAL",
    "lineage": [
      "P5:NO_UNIT_THAN_FUNCTIONS"
    ],
    "binding": {
      "sourceProfile": "T1_TANBIEN",
      "primarySource": "T1-BODY-CONTEXT",
      "sourceRefs": [
        "T1-BODY-CONTEXT",
        "T1-DEFINITIONS"
      ],
      "witnessIndependence": "ONE_SOURCE_FAMILY_NOT_CORROBORATION",
      "sourceRoles": {
        "T1-BODY-CONTEXT": "primary",
        "T1-DEFINITIONS": "condition"
      }
    },
    "statement": {
      "original": "Thân cư Thê Thiếp (hay Phu Quân)\n+ Nguyệt tọa thủ: sợ vợ, thường phải nhờ vả nhà vợ.",
      "vietnameseGloss": "Theo Tân Biên, trong mục Thân cư Thê Thiếp (hay Phu Quân), Nguyệt tọa thủ được luận là sợ vợ và thường nhờ vả nhà vợ. Giữ nguyên cách nói của nguồn; chưa tự chọn phạm vi nam/nữ của câu này.",
      "nature": "TRADITIONAL_SYMBOLIC",
      "valence": "NEUTRAL",
      "domains": [
        "MARRIAGE",
        "KIN"
      ],
      "timing": "NATAL_SOURCE_SCOPED"
    },
    "anchors": {
      "palace": "phu_the",
      "relativeSelector": "BODY_PALACE_FROM_CHART",
      "stars": [
        "thai_am"
      ]
    },
    "condition": {
      "op": "all",
      "origin": "SOURCE_STATED",
      "evidence": [
        "T1-BODY-CONTEXT"
      ],
      "items": [
        {
          "op": "body_at_function",
          "origin": "SOURCE_STATED",
          "evidence": [
            "T1-BODY-CONTEXT"
          ],
          "functionId": "phu_the"
        },
        {
          "op": "star_present",
          "origin": "PROJECT_CONVENTION",
          "evidence": [
            "T1-BODY-CONTEXT"
          ],
          "starId": "thai_am",
          "target": "BODY_PALACE_FROM_CHART",
          "convention": "NGUYET_ALIAS_THAI_AM"
        },
        {
          "op": "unresolved",
          "origin": "RESEARCH_UNRESOLVED",
          "evidence": [
            "T1-BODY-CONTEXT"
          ],
          "operand": "SEX_SCOPE_OF_WIFE_WORDING_UNDER_BOTH_SEX_HEADING"
        }
      ]
    },
    "exclusion": {
      "op": "none_stated",
      "origin": "SOURCE_STATED",
      "evidence": [
        "T1-BODY-CONTEXT"
      ]
    },
    "readiness": {
      "source": "SOURCE_COMPLETE",
      "predicate": "PREDICATE_BLOCKED",
      "calculation": "CALCULATION_BLOCKED",
      "owner": "OWNER_DECISION_REQUIRED",
      "witness": "MISSING",
      "execution": "EXECUTION_NOT_AUTHORIZED"
    },
    "ownerDependencies": [
      "D-8_SCOPE_AND_ALIAS_REVIEW"
    ],
    "splitProvenance": {
      "origin": "EDITORIAL_SPLIT",
      "sourceRef": "T1-BODY-CONTEXT",
      "meaning": "Separate source clauses/condition branches; not additional independent source discoveries"
    }
  },
  {
    "proposedId": "H-BODY-02",
    "scope": "NATAL_RELATION_PROPOSAL",
    "lineage": [
      "P5:NO_UNIT_THAN_CU_MENH"
    ],
    "binding": {
      "sourceProfile": "T1_TANBIEN",
      "primarySource": "T1-BODY-CONTEXT",
      "sourceRefs": [
        "T1-BODY-CONTEXT",
        "T1-DEFINITIONS"
      ],
      "witnessIndependence": "ONE_SOURCE_FAMILY_NOT_CORROBORATION",
      "sourceRoles": {
        "T1-BODY-CONTEXT": "primary",
        "T1-DEFINITIONS": "condition"
      }
    },
    "statement": {
      "original": "Cung Mệnh và cung Thân đồng nhất gọi là Mệnh Thân đồng cung.\n+ Tại Tứ Mộ, vô Chính diệu: cùng khổ và giảm thọ.",
      "vietnameseGloss": "Tân Biên nêu riêng trường hợp Mệnh Thân đồng cung tại Tứ Mộ và vô Chính diệu là cùng khổ, giảm thọ; ngay sau đó yêu cầu Tuần/Triệt hoặc nhiều sao sáng sủa tốt đẹp cứu giải. Không bỏ nhánh cứu giải, không biến lời cổ thành dự báo tuổi thọ cá nhân.",
      "nature": "TRADITIONAL_SYMBOLIC",
      "valence": "UNFAVOURABLE",
      "domains": [
        "FATE",
        "LONGEVITY"
      ],
      "timing": "NATAL_SOURCE_SCOPED"
    },
    "anchors": {
      "palace": "menh",
      "relativeSelector": "BODY_PALACE_FROM_CHART"
    },
    "condition": {
      "op": "all",
      "origin": "SOURCE_STATED",
      "evidence": [
        "T1-BODY-CONTEXT"
      ],
      "items": [
        {
          "op": "body_equals_menh",
          "origin": "SOURCE_STATED",
          "evidence": [
            "T1-BODY-CONTEXT"
          ]
        },
        {
          "op": "branch_in_set",
          "origin": "SOURCE_STATED",
          "evidence": [
            "T1-BODY-CONTEXT"
          ],
          "target": "menh",
          "branches": [
            1,
            4,
            7,
            10
          ]
        },
        {
          "op": "vo_chinh_dieu",
          "origin": "SOURCE_STATED",
          "evidence": [
            "T1-BODY-CONTEXT"
          ],
          "target": "menh"
        }
      ]
    },
    "exclusion": {
      "op": "unresolved",
      "origin": "RESEARCH_UNRESOLVED",
      "evidence": [
        "T1-BODY-CONTEXT"
      ],
      "operand": "RESCUE_TUAN_TRIET_CONNECTIVE_OR_MANY_BRIGHT_GOOD_STARS"
    },
    "readiness": {
      "source": "SOURCE_COMPLETE",
      "predicate": "PREDICATE_BLOCKED",
      "calculation": "CALCULATION_BLOCKED",
      "owner": "OWNER_DECISION_REQUIRED",
      "witness": "MISSING",
      "execution": "EXECUTION_NOT_AUTHORIZED"
    },
    "ownerDependencies": [
      "D-1",
      "D-8_RESCUE_SCOPE"
    ],
    "splitProvenance": {
      "origin": "EDITORIAL_SPLIT",
      "sourceRef": "T1-BODY-CONTEXT",
      "meaning": "Separate source clauses/condition branches; not additional independent source discoveries"
    }
  }
];
export function checkSemantics(units){assert.deepEqual(units.map(u=>Object.fromEntries(FIELDS.map(k=>[k,u[k]]))),CONTRACT,'source semantics changed');}
