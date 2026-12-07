// Table-driven registry of controlled Level-C derived supporting-star contextual cohorts (MDC-LEVELC/1#OD-SUP-DERIVED-01).
// Pure frozen metadata only (no fs/env/semantics imports). Adding future Level-C cohorts (e.g. rem-1..5) only extends SUPPORTING_LEVELC_COHORTS.
const freeze = x => { if (x && typeof x === 'object' && !Object.isFrozen(x)) { Object.values(x).forEach(freeze); Object.freeze(x); } return x; };
export const SUPPORTING_LEVELC_COHORTS = freeze([
  {
    "cohortId": "supporting-levelc-pilot-18",
    "cohort": "docs/engineering/release-preparation/supporting-levelc-pilot-18/candidates.authored.json",
    "cohortSha256": "38fa2cdeddcfcfb8d32091fd0f3c8de72b1e896731c3c836d5e4400cca5c7a59",
    "units": "docs/knowledge/research/v3-p2-supporting-levelc-pilot-18/units.json",
    "unitsSha256": "02beb189773e2b3222e53e8df6c53fb7b88822dd5e109568ca8ad913fad176ee",
    "sourceFamily": "SUPPORTING_LEVEL_C_DERIVED",
    "unitIds": [
      "P2:tue_pha:tai_bach:1",
      "P2:thien_hy:tu_tuc:1",
      "P2:bac_si:quan_loc:1",
      "P2:luc_si:thien_di:1",
      "P2:thanh_long:quan_loc:1",
      "P2:tau_thu:tai_bach:1",
      "P2:phi_liem:phu_the:1",
      "P2:hi_than:phu_the:1",
      "P2:phuc_binh:phu_mau:1",
      "P2:giai_than:phuc_duc:1",
      "P2:phuong_cac:thien_di:1",
      "P2:long_tri:thien_di:1",
      "P2:an_quang:thien_di:1",
      "P2:phong_cao:quan_loc:1",
      "P2:thien_duc:phuc_duc:1",
      "P2:nguyet_duc:phuc_duc:1",
      "P2:truc_phu:quan_loc:1",
      "P2:long_duc:phuc_duc:1"
    ],
    "publicIdentities": {
      "P2:tue_pha:tai_bach:1": [
        "tue_pha",
        "tai_bach",
        [],
        "unfavourable"
      ],
      "P2:thien_hy:tu_tuc:1": [
        "thien_hy",
        "tu_tuc",
        [],
        "favourable"
      ],
      "P2:bac_si:quan_loc:1": [
        "bac_si",
        "quan_loc",
        [],
        "favourable"
      ],
      "P2:luc_si:thien_di:1": [
        "luc_si",
        "thien_di",
        [],
        "favourable"
      ],
      "P2:thanh_long:quan_loc:1": [
        "thanh_long",
        "quan_loc",
        [],
        "favourable"
      ],
      "P2:tau_thu:tai_bach:1": [
        "tau_thu",
        "tai_bach",
        [],
        "favourable"
      ],
      "P2:phi_liem:phu_the:1": [
        "phi_liem",
        "phu_the",
        [],
        "unfavourable"
      ],
      "P2:hi_than:phu_the:1": [
        "hi_than",
        "phu_the",
        [],
        "favourable"
      ],
      "P2:phuc_binh:phu_mau:1": [
        "phuc_binh",
        "phu_mau",
        [],
        "unfavourable"
      ],
      "P2:giai_than:phuc_duc:1": [
        "giai_than",
        "phuc_duc",
        [],
        "favourable"
      ],
      "P2:phuong_cac:thien_di:1": [
        "phuong_cac",
        "thien_di",
        [],
        "favourable"
      ],
      "P2:long_tri:thien_di:1": [
        "long_tri",
        "thien_di",
        [],
        "favourable"
      ],
      "P2:an_quang:thien_di:1": [
        "an_quang",
        "thien_di",
        [],
        "favourable"
      ],
      "P2:phong_cao:quan_loc:1": [
        "phong_cao",
        "quan_loc",
        [],
        "mixed"
      ],
      "P2:thien_duc:phuc_duc:1": [
        "thien_duc",
        "phuc_duc",
        [],
        "favourable"
      ],
      "P2:nguyet_duc:phuc_duc:1": [
        "nguyet_duc",
        "phuc_duc",
        [],
        "favourable"
      ],
      "P2:truc_phu:quan_loc:1": [
        "truc_phu",
        "quan_loc",
        [],
        "unfavourable"
      ],
      "P2:long_duc:phuc_duc:1": [
        "long_duc",
        "phuc_duc",
        [],
        "favourable"
      ]
    },
    "definitions": {
      "P2:tue_pha:tai_bach:1": "63f999bebcb3cfcbfc5ef3d10dce9cab2630584bae385161e371982ffff10b52",
      "P2:thien_hy:tu_tuc:1": "5f760c806e3fed282251f7c14b5076413879e7ffe1844397c6a9419e79f315d6",
      "P2:bac_si:quan_loc:1": "b75e5d0771a46c60100a7e2c64a6f237024b0e6f4d82825fc129f641fc281a23",
      "P2:luc_si:thien_di:1": "00b344eaa53a02c110229848575816a7221dc93ea9ad093ebb32fa94762bba85",
      "P2:thanh_long:quan_loc:1": "81ee84f17fbcdfdbe9c3d1f0d2adb6abde5b25da3ef2eec0e3886cb2b03764e0",
      "P2:tau_thu:tai_bach:1": "0c73db0f531ea1c6b05aeaa2ef630a9d56fc1a9cc7c957f75bdaf47de4680dc7",
      "P2:phi_liem:phu_the:1": "a4a29019f91ed1ecbccd705fe5ba0194d6520d402462f37173af7ab5d0408a56",
      "P2:hi_than:phu_the:1": "8a46fc436e2f78e00c7e74ca58078238fa0db2b9c4efeec54dd785b1049a8ec0",
      "P2:phuc_binh:phu_mau:1": "fc7dae0c231fff49d7ec33b1f1a940bafc542c20c78aeeacbe7a3fa7156f3fad",
      "P2:giai_than:phuc_duc:1": "222918697dbae43bc1e80004f5acec9b41295de3268e03221f6a3a93530a842b",
      "P2:phuong_cac:thien_di:1": "98bda8eb964d94c768a8ed477d74fe377b4e4e4a70ad465465099119a6ddb3d4",
      "P2:long_tri:thien_di:1": "7729cdeb4b7cab81551ad0a058f8e77e1d951d2885d7345291dd23afc2639125",
      "P2:an_quang:thien_di:1": "d5dd40f4bbbfdcfebcb383a927b7f181cf090fa22c203d517c9f234ebeafffdd",
      "P2:phong_cao:quan_loc:1": "f0d56e9bd1edea83703c6512973816f0ec4dcd0046d196e6533bbf4713e4bd0f",
      "P2:thien_duc:phuc_duc:1": "af7b0ccfca70c316bd288ae9d64b857bd922fede55a605fc8536003bbb82e997",
      "P2:nguyet_duc:phuc_duc:1": "c3dc770de2d8c16a20f60d9a7ee4d005c92603b6c9262f8778c0d716811fd104",
      "P2:truc_phu:quan_loc:1": "d1d566003670c2a744c4426df3fdd9a1e622f816447840cd452c2b2636af5ee7",
      "P2:long_duc:phuc_duc:1": "51c247390a71ff62e0da161da15586988024e0ca066cf4215df34b80acecb8b5"
    },
    "contentDigests": {
      "P2:tue_pha:tai_bach:1": "de4ec26e66c0985456edf0e0066a94fdd8df86652ce929c93d01b97b7cd28eea",
      "P2:thien_hy:tu_tuc:1": "aea6141a89d33bbb01bac08f4319dc0e1d2308fe04db1930ac4876e44d86b907",
      "P2:bac_si:quan_loc:1": "d566fb9f578783484995f7f3cbb216dc3bdfc3e078dd3ef1849f31cfc4707b44",
      "P2:luc_si:thien_di:1": "f1053d692512d4bb2dfc82fa9301c819c0492d1216c2ed5595bfc9047eeb6156",
      "P2:thanh_long:quan_loc:1": "9cfeff55fa91f666170c33bf69327cde59890d5728cfa478776308b223d12003",
      "P2:tau_thu:tai_bach:1": "c0dbbaf39313504f462918cfa785c089fb97b4c93de9b111b8d244811483941f",
      "P2:phi_liem:phu_the:1": "9dbf6f1988113f06d1af9b6a62c7b981a602c0bd8a743ff2f38eb4db4927a0cc",
      "P2:hi_than:phu_the:1": "a1a7fe137f2259492e9fff08fbefc3f328bc4c548a13a6a4229bfb14bff2879f",
      "P2:phuc_binh:phu_mau:1": "55e1d4b903d648d19ee40775eca9cdb79b708868900d91a6872a434149ace414",
      "P2:giai_than:phuc_duc:1": "6a3121a928f00d919f2dc1bf4f3d998e233e6be85e78ee661c589fd9f415ca0d",
      "P2:phuong_cac:thien_di:1": "bf36aec7bba16cbf59e57917486dbbb20c084eb69cc2a16db7614b2c184ad990",
      "P2:long_tri:thien_di:1": "99396fbd63d5ae90408d46d6049669f48bea4771e932db808d87ca5525934175",
      "P2:an_quang:thien_di:1": "a952fc333f681cf7e2cd6f7f7e1006ed19e00f1bd806692c2099b52c3dfc0730",
      "P2:phong_cao:quan_loc:1": "8505da985a615918cace06e8f1efa3b0c0c7335d858c830ae38ac88728645fc8",
      "P2:thien_duc:phuc_duc:1": "cac982966e4efad0ac1e5e2de4d6bc94f2b63ced436b6a949c8025a37e8a4858",
      "P2:nguyet_duc:phuc_duc:1": "9bca632395dd4c3607cd4d27abb785aaec9841cd5787d9b23d1887dc48087919",
      "P2:truc_phu:quan_loc:1": "32abafa2def58998a197c7181da96a129bb6397181c6385ee48bd2db78cb6135",
      "P2:long_duc:phuc_duc:1": "887a00d1b9ab6d4b7433e7bc4a1954f9d1b7b0e0722c66db982103a90043444f"
    }
  },
  {
    "cohortId": "supporting-levelc-gloss-121",
    "cohort": "docs/engineering/release-preparation/supporting-levelc-gloss-121/candidates.authored.json",
    "cohortSha256": "e81f740fa59e6e4ffaeca747c6c495759db4b0bd9baf0b4de951ba93a5378a25",
    "units": "docs/knowledge/research/v3-p2-supporting-levelc-gloss-121/units.json",
    "unitsSha256": "fca622dc7bf02882e6e091986f03bc32b322273ef0c24a5ef79aa20362e31971",
    "sourceFamily": "SUPPORTING_LEVEL_C_DERIVED",
    "unitIds": [
      "P2:tue_pha:phu_mau:1",
      "P2:tue_pha:phuc_duc:1",
      "P2:tue_pha:dien_trach:1",
      "P2:tue_pha:quan_loc:1",
      "P2:tue_pha:no_boc:1",
      "P2:tue_pha:thien_di:1",
      "P2:tue_pha:tu_tuc:1",
      "P2:tue_pha:phu_the:1",
      "P2:tue_pha:huynh_de:1",
      "P2:thien_hy:phu_mau:1",
      "P2:thien_hy:quan_loc:1",
      "P2:thien_hy:no_boc:1",
      "P2:thien_hy:tai_bach:1",
      "P2:bac_si:phu_mau:1",
      "P2:bac_si:phuc_duc:1",
      "P2:bac_si:dien_trach:1",
      "P2:bac_si:no_boc:1",
      "P2:bac_si:thien_di:1",
      "P2:bac_si:tai_bach:1",
      "P2:bac_si:tu_tuc:1",
      "P2:bac_si:phu_the:1",
      "P2:bac_si:huynh_de:1",
      "P2:luc_si:phu_mau:1",
      "P2:luc_si:phuc_duc:1",
      "P2:luc_si:dien_trach:1",
      "P2:luc_si:no_boc:1",
      "P2:luc_si:tat_ach:1",
      "P2:luc_si:tu_tuc:1",
      "P2:luc_si:phu_the:1",
      "P2:luc_si:huynh_de:1",
      "P2:thanh_long:phu_mau:1",
      "P2:thanh_long:no_boc:1",
      "P2:thanh_long:thien_di:1",
      "P2:thanh_long:tai_bach:1",
      "P2:thanh_long:tu_tuc:1",
      "P2:thanh_long:huynh_de:1",
      "P2:tau_thu:phu_mau:1",
      "P2:tau_thu:no_boc:1",
      "P2:tau_thu:thien_di:1",
      "P2:tau_thu:phu_the:1",
      "P2:tau_thu:huynh_de:1",
      "P2:phi_liem:phu_mau:1",
      "P2:phi_liem:dien_trach:1",
      "P2:phi_liem:quan_loc:1",
      "P2:phi_liem:no_boc:1",
      "P2:phi_liem:thien_di:1",
      "P2:phi_liem:tai_bach:1",
      "P2:hi_than:phu_mau:1",
      "P2:hi_than:dien_trach:1",
      "P2:hi_than:quan_loc:1",
      "P2:hi_than:no_boc:1",
      "P2:hi_than:thien_di:1",
      "P2:hi_than:tai_bach:1",
      "P2:hi_than:huynh_de:1",
      "P2:giai_than:phu_mau:1",
      "P2:giai_than:quan_loc:1",
      "P2:giai_than:no_boc:1",
      "P2:giai_than:thien_di:1",
      "P2:giai_than:tu_tuc:1",
      "P2:giai_than:phu_the:1",
      "P2:giai_than:huynh_de:1",
      "P2:phuong_cac:phu_mau:1",
      "P2:phuong_cac:no_boc:1",
      "P2:phuong_cac:huynh_de:1",
      "P2:long_tri:phu_mau:1",
      "P2:long_tri:no_boc:1",
      "P2:long_tri:huynh_de:1",
      "P2:an_quang:phu_mau:1",
      "P2:an_quang:no_boc:1",
      "P2:an_quang:tat_ach:1",
      "P2:phong_cao:phu_mau:1",
      "P2:phong_cao:dien_trach:1",
      "P2:phong_cao:no_boc:1",
      "P2:phong_cao:thien_di:1",
      "P2:phong_cao:tat_ach:1",
      "P2:phong_cao:tai_bach:1",
      "P2:phong_cao:tu_tuc:1",
      "P2:phong_cao:phu_the:1",
      "P2:phong_cao:huynh_de:1",
      "P2:thien_duc:menh:1",
      "P2:thien_duc:phu_mau:1",
      "P2:thien_duc:dien_trach:1",
      "P2:thien_duc:quan_loc:1",
      "P2:thien_duc:no_boc:1",
      "P2:thien_duc:thien_di:1",
      "P2:thien_duc:tai_bach:1",
      "P2:thien_duc:tu_tuc:1",
      "P2:thien_duc:phu_the:1",
      "P2:thien_duc:huynh_de:1",
      "P2:nguyet_duc:menh:1",
      "P2:nguyet_duc:phu_mau:1",
      "P2:nguyet_duc:dien_trach:1",
      "P2:nguyet_duc:quan_loc:1",
      "P2:nguyet_duc:no_boc:1",
      "P2:nguyet_duc:thien_di:1",
      "P2:nguyet_duc:tat_ach:1",
      "P2:nguyet_duc:tai_bach:1",
      "P2:nguyet_duc:tu_tuc:1",
      "P2:nguyet_duc:phu_the:1",
      "P2:nguyet_duc:huynh_de:1",
      "P2:truc_phu:menh:1",
      "P2:truc_phu:phu_mau:1",
      "P2:truc_phu:phuc_duc:1",
      "P2:truc_phu:dien_trach:1",
      "P2:truc_phu:no_boc:1",
      "P2:truc_phu:thien_di:1",
      "P2:truc_phu:tat_ach:1",
      "P2:truc_phu:tai_bach:1",
      "P2:truc_phu:tu_tuc:1",
      "P2:truc_phu:phu_the:1",
      "P2:long_duc:menh:1",
      "P2:long_duc:phu_mau:1",
      "P2:long_duc:dien_trach:1",
      "P2:long_duc:quan_loc:1",
      "P2:long_duc:no_boc:1",
      "P2:long_duc:thien_di:1",
      "P2:long_duc:tat_ach:1",
      "P2:long_duc:tai_bach:1",
      "P2:long_duc:tu_tuc:1",
      "P2:long_duc:phu_the:1",
      "P2:long_duc:huynh_de:1"
    ],
    "publicIdentities": {
      "P2:tue_pha:phu_mau:1": [
        "tue_pha",
        "phu_mau",
        [],
        "unfavourable"
      ],
      "P2:tue_pha:phuc_duc:1": [
        "tue_pha",
        "phuc_duc",
        [],
        "unfavourable"
      ],
      "P2:tue_pha:dien_trach:1": [
        "tue_pha",
        "dien_trach",
        [],
        "unfavourable"
      ],
      "P2:tue_pha:quan_loc:1": [
        "tue_pha",
        "quan_loc",
        [],
        "unfavourable"
      ],
      "P2:tue_pha:no_boc:1": [
        "tue_pha",
        "no_boc",
        [],
        "unfavourable"
      ],
      "P2:tue_pha:thien_di:1": [
        "tue_pha",
        "thien_di",
        [],
        "unfavourable"
      ],
      "P2:tue_pha:tu_tuc:1": [
        "tue_pha",
        "tu_tuc",
        [],
        "unfavourable"
      ],
      "P2:tue_pha:phu_the:1": [
        "tue_pha",
        "phu_the",
        [],
        "unfavourable"
      ],
      "P2:tue_pha:huynh_de:1": [
        "tue_pha",
        "huynh_de",
        [],
        "unfavourable"
      ],
      "P2:thien_hy:phu_mau:1": [
        "thien_hy",
        "phu_mau",
        [],
        "favourable"
      ],
      "P2:thien_hy:quan_loc:1": [
        "thien_hy",
        "quan_loc",
        [],
        "favourable"
      ],
      "P2:thien_hy:no_boc:1": [
        "thien_hy",
        "no_boc",
        [],
        "favourable"
      ],
      "P2:thien_hy:tai_bach:1": [
        "thien_hy",
        "tai_bach",
        [],
        "favourable"
      ],
      "P2:bac_si:phu_mau:1": [
        "bac_si",
        "phu_mau",
        [],
        "favourable"
      ],
      "P2:bac_si:phuc_duc:1": [
        "bac_si",
        "phuc_duc",
        [],
        "favourable"
      ],
      "P2:bac_si:dien_trach:1": [
        "bac_si",
        "dien_trach",
        [],
        "favourable"
      ],
      "P2:bac_si:no_boc:1": [
        "bac_si",
        "no_boc",
        [],
        "favourable"
      ],
      "P2:bac_si:thien_di:1": [
        "bac_si",
        "thien_di",
        [],
        "favourable"
      ],
      "P2:bac_si:tai_bach:1": [
        "bac_si",
        "tai_bach",
        [],
        "favourable"
      ],
      "P2:bac_si:tu_tuc:1": [
        "bac_si",
        "tu_tuc",
        [],
        "favourable"
      ],
      "P2:bac_si:phu_the:1": [
        "bac_si",
        "phu_the",
        [],
        "favourable"
      ],
      "P2:bac_si:huynh_de:1": [
        "bac_si",
        "huynh_de",
        [],
        "favourable"
      ],
      "P2:luc_si:phu_mau:1": [
        "luc_si",
        "phu_mau",
        [],
        "favourable"
      ],
      "P2:luc_si:phuc_duc:1": [
        "luc_si",
        "phuc_duc",
        [],
        "favourable"
      ],
      "P2:luc_si:dien_trach:1": [
        "luc_si",
        "dien_trach",
        [],
        "favourable"
      ],
      "P2:luc_si:no_boc:1": [
        "luc_si",
        "no_boc",
        [],
        "favourable"
      ],
      "P2:luc_si:tat_ach:1": [
        "luc_si",
        "tat_ach",
        [],
        "favourable"
      ],
      "P2:luc_si:tu_tuc:1": [
        "luc_si",
        "tu_tuc",
        [],
        "favourable"
      ],
      "P2:luc_si:phu_the:1": [
        "luc_si",
        "phu_the",
        [],
        "favourable"
      ],
      "P2:luc_si:huynh_de:1": [
        "luc_si",
        "huynh_de",
        [],
        "favourable"
      ],
      "P2:thanh_long:phu_mau:1": [
        "thanh_long",
        "phu_mau",
        [],
        "favourable"
      ],
      "P2:thanh_long:no_boc:1": [
        "thanh_long",
        "no_boc",
        [],
        "favourable"
      ],
      "P2:thanh_long:thien_di:1": [
        "thanh_long",
        "thien_di",
        [],
        "favourable"
      ],
      "P2:thanh_long:tai_bach:1": [
        "thanh_long",
        "tai_bach",
        [],
        "favourable"
      ],
      "P2:thanh_long:tu_tuc:1": [
        "thanh_long",
        "tu_tuc",
        [],
        "favourable"
      ],
      "P2:thanh_long:huynh_de:1": [
        "thanh_long",
        "huynh_de",
        [],
        "favourable"
      ],
      "P2:tau_thu:phu_mau:1": [
        "tau_thu",
        "phu_mau",
        [],
        "favourable"
      ],
      "P2:tau_thu:no_boc:1": [
        "tau_thu",
        "no_boc",
        [],
        "favourable"
      ],
      "P2:tau_thu:thien_di:1": [
        "tau_thu",
        "thien_di",
        [],
        "favourable"
      ],
      "P2:tau_thu:phu_the:1": [
        "tau_thu",
        "phu_the",
        [],
        "favourable"
      ],
      "P2:tau_thu:huynh_de:1": [
        "tau_thu",
        "huynh_de",
        [],
        "favourable"
      ],
      "P2:phi_liem:phu_mau:1": [
        "phi_liem",
        "phu_mau",
        [],
        "unfavourable"
      ],
      "P2:phi_liem:dien_trach:1": [
        "phi_liem",
        "dien_trach",
        [],
        "unfavourable"
      ],
      "P2:phi_liem:quan_loc:1": [
        "phi_liem",
        "quan_loc",
        [],
        "unfavourable"
      ],
      "P2:phi_liem:no_boc:1": [
        "phi_liem",
        "no_boc",
        [],
        "unfavourable"
      ],
      "P2:phi_liem:thien_di:1": [
        "phi_liem",
        "thien_di",
        [],
        "unfavourable"
      ],
      "P2:phi_liem:tai_bach:1": [
        "phi_liem",
        "tai_bach",
        [],
        "unfavourable"
      ],
      "P2:hi_than:phu_mau:1": [
        "hi_than",
        "phu_mau",
        [],
        "favourable"
      ],
      "P2:hi_than:dien_trach:1": [
        "hi_than",
        "dien_trach",
        [],
        "favourable"
      ],
      "P2:hi_than:quan_loc:1": [
        "hi_than",
        "quan_loc",
        [],
        "favourable"
      ],
      "P2:hi_than:no_boc:1": [
        "hi_than",
        "no_boc",
        [],
        "favourable"
      ],
      "P2:hi_than:thien_di:1": [
        "hi_than",
        "thien_di",
        [],
        "favourable"
      ],
      "P2:hi_than:tai_bach:1": [
        "hi_than",
        "tai_bach",
        [],
        "favourable"
      ],
      "P2:hi_than:huynh_de:1": [
        "hi_than",
        "huynh_de",
        [],
        "favourable"
      ],
      "P2:giai_than:phu_mau:1": [
        "giai_than",
        "phu_mau",
        [],
        "favourable"
      ],
      "P2:giai_than:quan_loc:1": [
        "giai_than",
        "quan_loc",
        [],
        "favourable"
      ],
      "P2:giai_than:no_boc:1": [
        "giai_than",
        "no_boc",
        [],
        "favourable"
      ],
      "P2:giai_than:thien_di:1": [
        "giai_than",
        "thien_di",
        [],
        "favourable"
      ],
      "P2:giai_than:tu_tuc:1": [
        "giai_than",
        "tu_tuc",
        [],
        "favourable"
      ],
      "P2:giai_than:phu_the:1": [
        "giai_than",
        "phu_the",
        [],
        "favourable"
      ],
      "P2:giai_than:huynh_de:1": [
        "giai_than",
        "huynh_de",
        [],
        "favourable"
      ],
      "P2:phuong_cac:phu_mau:1": [
        "phuong_cac",
        "phu_mau",
        [],
        "favourable"
      ],
      "P2:phuong_cac:no_boc:1": [
        "phuong_cac",
        "no_boc",
        [],
        "favourable"
      ],
      "P2:phuong_cac:huynh_de:1": [
        "phuong_cac",
        "huynh_de",
        [],
        "favourable"
      ],
      "P2:long_tri:phu_mau:1": [
        "long_tri",
        "phu_mau",
        [],
        "favourable"
      ],
      "P2:long_tri:no_boc:1": [
        "long_tri",
        "no_boc",
        [],
        "favourable"
      ],
      "P2:long_tri:huynh_de:1": [
        "long_tri",
        "huynh_de",
        [],
        "favourable"
      ],
      "P2:an_quang:phu_mau:1": [
        "an_quang",
        "phu_mau",
        [],
        "favourable"
      ],
      "P2:an_quang:no_boc:1": [
        "an_quang",
        "no_boc",
        [],
        "favourable"
      ],
      "P2:an_quang:tat_ach:1": [
        "an_quang",
        "tat_ach",
        [],
        "favourable"
      ],
      "P2:phong_cao:phu_mau:1": [
        "phong_cao",
        "phu_mau",
        [],
        "mixed"
      ],
      "P2:phong_cao:dien_trach:1": [
        "phong_cao",
        "dien_trach",
        [],
        "mixed"
      ],
      "P2:phong_cao:no_boc:1": [
        "phong_cao",
        "no_boc",
        [],
        "mixed"
      ],
      "P2:phong_cao:thien_di:1": [
        "phong_cao",
        "thien_di",
        [],
        "mixed"
      ],
      "P2:phong_cao:tat_ach:1": [
        "phong_cao",
        "tat_ach",
        [],
        "mixed"
      ],
      "P2:phong_cao:tai_bach:1": [
        "phong_cao",
        "tai_bach",
        [],
        "mixed"
      ],
      "P2:phong_cao:tu_tuc:1": [
        "phong_cao",
        "tu_tuc",
        [],
        "mixed"
      ],
      "P2:phong_cao:phu_the:1": [
        "phong_cao",
        "phu_the",
        [],
        "mixed"
      ],
      "P2:phong_cao:huynh_de:1": [
        "phong_cao",
        "huynh_de",
        [],
        "mixed"
      ],
      "P2:thien_duc:menh:1": [
        "thien_duc",
        "menh",
        [],
        "favourable"
      ],
      "P2:thien_duc:phu_mau:1": [
        "thien_duc",
        "phu_mau",
        [],
        "favourable"
      ],
      "P2:thien_duc:dien_trach:1": [
        "thien_duc",
        "dien_trach",
        [],
        "favourable"
      ],
      "P2:thien_duc:quan_loc:1": [
        "thien_duc",
        "quan_loc",
        [],
        "favourable"
      ],
      "P2:thien_duc:no_boc:1": [
        "thien_duc",
        "no_boc",
        [],
        "favourable"
      ],
      "P2:thien_duc:thien_di:1": [
        "thien_duc",
        "thien_di",
        [],
        "favourable"
      ],
      "P2:thien_duc:tai_bach:1": [
        "thien_duc",
        "tai_bach",
        [],
        "favourable"
      ],
      "P2:thien_duc:tu_tuc:1": [
        "thien_duc",
        "tu_tuc",
        [],
        "favourable"
      ],
      "P2:thien_duc:phu_the:1": [
        "thien_duc",
        "phu_the",
        [],
        "favourable"
      ],
      "P2:thien_duc:huynh_de:1": [
        "thien_duc",
        "huynh_de",
        [],
        "favourable"
      ],
      "P2:nguyet_duc:menh:1": [
        "nguyet_duc",
        "menh",
        [],
        "favourable"
      ],
      "P2:nguyet_duc:phu_mau:1": [
        "nguyet_duc",
        "phu_mau",
        [],
        "favourable"
      ],
      "P2:nguyet_duc:dien_trach:1": [
        "nguyet_duc",
        "dien_trach",
        [],
        "favourable"
      ],
      "P2:nguyet_duc:quan_loc:1": [
        "nguyet_duc",
        "quan_loc",
        [],
        "favourable"
      ],
      "P2:nguyet_duc:no_boc:1": [
        "nguyet_duc",
        "no_boc",
        [],
        "favourable"
      ],
      "P2:nguyet_duc:thien_di:1": [
        "nguyet_duc",
        "thien_di",
        [],
        "favourable"
      ],
      "P2:nguyet_duc:tat_ach:1": [
        "nguyet_duc",
        "tat_ach",
        [],
        "favourable"
      ],
      "P2:nguyet_duc:tai_bach:1": [
        "nguyet_duc",
        "tai_bach",
        [],
        "favourable"
      ],
      "P2:nguyet_duc:tu_tuc:1": [
        "nguyet_duc",
        "tu_tuc",
        [],
        "favourable"
      ],
      "P2:nguyet_duc:phu_the:1": [
        "nguyet_duc",
        "phu_the",
        [],
        "favourable"
      ],
      "P2:nguyet_duc:huynh_de:1": [
        "nguyet_duc",
        "huynh_de",
        [],
        "favourable"
      ],
      "P2:truc_phu:menh:1": [
        "truc_phu",
        "menh",
        [],
        "unfavourable"
      ],
      "P2:truc_phu:phu_mau:1": [
        "truc_phu",
        "phu_mau",
        [],
        "unfavourable"
      ],
      "P2:truc_phu:phuc_duc:1": [
        "truc_phu",
        "phuc_duc",
        [],
        "unfavourable"
      ],
      "P2:truc_phu:dien_trach:1": [
        "truc_phu",
        "dien_trach",
        [],
        "unfavourable"
      ],
      "P2:truc_phu:no_boc:1": [
        "truc_phu",
        "no_boc",
        [],
        "unfavourable"
      ],
      "P2:truc_phu:thien_di:1": [
        "truc_phu",
        "thien_di",
        [],
        "unfavourable"
      ],
      "P2:truc_phu:tat_ach:1": [
        "truc_phu",
        "tat_ach",
        [],
        "unfavourable"
      ],
      "P2:truc_phu:tai_bach:1": [
        "truc_phu",
        "tai_bach",
        [],
        "unfavourable"
      ],
      "P2:truc_phu:tu_tuc:1": [
        "truc_phu",
        "tu_tuc",
        [],
        "unfavourable"
      ],
      "P2:truc_phu:phu_the:1": [
        "truc_phu",
        "phu_the",
        [],
        "unfavourable"
      ],
      "P2:long_duc:menh:1": [
        "long_duc",
        "menh",
        [],
        "favourable"
      ],
      "P2:long_duc:phu_mau:1": [
        "long_duc",
        "phu_mau",
        [],
        "favourable"
      ],
      "P2:long_duc:dien_trach:1": [
        "long_duc",
        "dien_trach",
        [],
        "favourable"
      ],
      "P2:long_duc:quan_loc:1": [
        "long_duc",
        "quan_loc",
        [],
        "favourable"
      ],
      "P2:long_duc:no_boc:1": [
        "long_duc",
        "no_boc",
        [],
        "favourable"
      ],
      "P2:long_duc:thien_di:1": [
        "long_duc",
        "thien_di",
        [],
        "favourable"
      ],
      "P2:long_duc:tat_ach:1": [
        "long_duc",
        "tat_ach",
        [],
        "favourable"
      ],
      "P2:long_duc:tai_bach:1": [
        "long_duc",
        "tai_bach",
        [],
        "favourable"
      ],
      "P2:long_duc:tu_tuc:1": [
        "long_duc",
        "tu_tuc",
        [],
        "favourable"
      ],
      "P2:long_duc:phu_the:1": [
        "long_duc",
        "phu_the",
        [],
        "favourable"
      ],
      "P2:long_duc:huynh_de:1": [
        "long_duc",
        "huynh_de",
        [],
        "favourable"
      ]
    },
    "definitions": {
      "P2:tue_pha:phu_mau:1": "e448ef6635713a3e6967a78e9828a63e6c9419ee657584c2dabf7acf21ae8602",
      "P2:tue_pha:phuc_duc:1": "45abf1b8eb8716bba6730642afb57b25dcea59b8c3f2f213011a6023926107bd",
      "P2:tue_pha:dien_trach:1": "5bbf8f12082acca38397a41304f971d2077dac627e12b7b9e3be457f436d42ac",
      "P2:tue_pha:quan_loc:1": "45419f6913b0c75f10dbb7401df72234689bff3d35f3cab0c773f07d49f3037e",
      "P2:tue_pha:no_boc:1": "ad79bcced0970a4406b52b32d101f25686fa68ee6dc8a600ddcbad75ebe9b6be",
      "P2:tue_pha:thien_di:1": "8005fb51514ef0159d6bcdb4c3c9f87fb2422a20cd6cd1df608d1465bbcdfed6",
      "P2:tue_pha:tu_tuc:1": "e55ed719b74bab88289c7f1716645a2dd185b6204063c57c445dd5e92794bc5d",
      "P2:tue_pha:phu_the:1": "1f912a445b93e9a40bb29be309f3bb9926c5665480ae5b049052cf8e5d8d63c0",
      "P2:tue_pha:huynh_de:1": "234b0cd544a646874a862b63b7f5659179d80035fa4b4ac9c160c9d8d7e39c10",
      "P2:thien_hy:phu_mau:1": "787b57111d061122284f9286cff74f562460c6f7d0c2de6bad209b540eabb363",
      "P2:thien_hy:quan_loc:1": "5b855b487d38d5533c8a7746ea024486a2ab8869a3b9db3ec099f0c6eb0130f8",
      "P2:thien_hy:no_boc:1": "57b5c5d5580c8d95c0d85a3ac2ba6b83b79c99e8ac56cd113f4494bec16d0189",
      "P2:thien_hy:tai_bach:1": "74c62d6225e2e6743a290d7e60310a267651659fe9420a26e8748bc1a4f82644",
      "P2:bac_si:phu_mau:1": "acac3b8e456ab7a7c8dc065a9846797d2411199692b33378f7b2abdfa888d307",
      "P2:bac_si:phuc_duc:1": "9cb86d29a8bf73ee3772af439114928644a1f2c26cda9dbcf24df2b313f2c899",
      "P2:bac_si:dien_trach:1": "1945722d95335e798231d4fdea6b7d11aa1f4c80231ba899a21fbcab20a208de",
      "P2:bac_si:no_boc:1": "97fe79bd7601e40c71133b7c2e322c2d63685a7be8cab60e01caf72605a237af",
      "P2:bac_si:thien_di:1": "5ff23fd18afd7fb57441ccc0bc18f2fd996e6b7d745d38a82c29339c71c1a9b5",
      "P2:bac_si:tai_bach:1": "921f8d240cd9f6a9814ca81564394a2b71a608e779674267e74c185213c2706a",
      "P2:bac_si:tu_tuc:1": "1d71969a454be2afd13e0bf6e6dfb2df1adfada124117f125eacf51e03b58a1f",
      "P2:bac_si:phu_the:1": "3fc8fec5077b74f01384fcc710ed86f551bfa9579e484db6f650e1763ea70508",
      "P2:bac_si:huynh_de:1": "aa0139494561bd5d771df4b2d56a70e67707e460fda38683460ed2f14337e2a9",
      "P2:luc_si:phu_mau:1": "e44a5796de2ff9973ecbb1bde28140bb86ae05e2dad723e2634a4f77f0304d29",
      "P2:luc_si:phuc_duc:1": "158be7bf5e9112ac6c87fab04989128839442e2405f69662d866bbce60cc2faa",
      "P2:luc_si:dien_trach:1": "394df786b172a056091e2ab6f6b9c35d0462f675c302581538edf69faf1c7323",
      "P2:luc_si:no_boc:1": "92fa2f24ad6c4f49047396f78e621a3a5103bf0e838e2fc472f6e9175a73dfb4",
      "P2:luc_si:tat_ach:1": "caaeac69846855d18ed94f8385d7aa57885fa3f5da0d7d42293eb8dccb2b31d7",
      "P2:luc_si:tu_tuc:1": "9b217fafed8a87e8db1fc5f55fb83ef951929b440519cf41730024d7ed4b1e66",
      "P2:luc_si:phu_the:1": "5241752dbede14adde7244f8860839577f9c290f8b77cd4b9927a5a3100c27f6",
      "P2:luc_si:huynh_de:1": "ca5b17dcd2e7a8b8948fa284a3236c17fad3cd1bbe6329c478d8ac990ada310a",
      "P2:thanh_long:phu_mau:1": "0ff954f3f77956f453387bde7e088a69d2c9f72e84493697f0583417afadf4d8",
      "P2:thanh_long:no_boc:1": "4845dd5ff812e040c2d07520462991f01589dd421fbe94f62fce4790f307b689",
      "P2:thanh_long:thien_di:1": "80c359f1d4ca00267a16aad4976feb486dcf94123907620b4b5979586db51058",
      "P2:thanh_long:tai_bach:1": "379d32a59fc6a26dac2ab2b73495fce3f566750d674575367762d033e88dc7d1",
      "P2:thanh_long:tu_tuc:1": "8e8b205d32464c058585e5dddff45329cc31945b05091ddc9f586afcd2079a2a",
      "P2:thanh_long:huynh_de:1": "0f90197cf4cdc1368418a455734547177b7fa57e164fdf0d4261cdffde32e166",
      "P2:tau_thu:phu_mau:1": "fbaa89002a957c8ee9fd0b33ce2198ede8e3318dbb074cb3e6839f8bab405527",
      "P2:tau_thu:no_boc:1": "3a0f6809e798d424f85537429df2f89edbfd8d892ea97769de97c8b878e8b596",
      "P2:tau_thu:thien_di:1": "61611429866dbcab4df6e9234e6b4a129aff30b3e8265f969a82b0dd876ceb5d",
      "P2:tau_thu:phu_the:1": "e01d16b282b45675cc518f182901305f93c241897de9e98cade21c4f7f37bacd",
      "P2:tau_thu:huynh_de:1": "90a694693279ec7daa231e737fd3e807fef47bfb7ec0ae4849b0aede603abf88",
      "P2:phi_liem:phu_mau:1": "def832ed881a64bcf16d72982f80034931d7bb23c24c73235a27e7407f5c0459",
      "P2:phi_liem:dien_trach:1": "f05357e072b4c651eb09c845e5e5e9ec3084cdf2e943284b095ec60b2e10e58f",
      "P2:phi_liem:quan_loc:1": "7ba00df7e74e3406bdaa2583b073030522d58d166cf7a6ad3294c55678154953",
      "P2:phi_liem:no_boc:1": "9a303a8e67b6262e4033c1c7a4be76399359fc22140038a62a111dbba12eda4e",
      "P2:phi_liem:thien_di:1": "541cb2144a642dbf18730a8183093380852d583bed3a03ff2c353ca0047beeb9",
      "P2:phi_liem:tai_bach:1": "af485bcebf5a367e500df3a1154b81393502358e25c5c9fdfd4137826370e234",
      "P2:hi_than:phu_mau:1": "d7c31fdfb6774c40a9516681bcdffc264ca19bd2f7b53ba592bebe434f2621ec",
      "P2:hi_than:dien_trach:1": "1dcdfeac21fc4920d1a529d1803e245621c68cfe180ca06e41d1594ebcf7a82a",
      "P2:hi_than:quan_loc:1": "206f935f4b94cac6018d7cf97674f6cf25eef987095f763495543c4b2fd62902",
      "P2:hi_than:no_boc:1": "0902d85691aabbea863701f373ca69e58e8033bd7cebcf1d50f91cd6e732037c",
      "P2:hi_than:thien_di:1": "ede4bcfd4d8589684fd43fed44db5b6288a69f0011dadb223ba068274142281a",
      "P2:hi_than:tai_bach:1": "0ea4e74f6011e5d93ff8ff286f397b7fb36b2c749366b9bb3483ebf8aa69c815",
      "P2:hi_than:huynh_de:1": "facaff3893ceb511380e2f30a334374cb059e049c1e1e829f90655806d239117",
      "P2:giai_than:phu_mau:1": "1326af790baf6ec1c11bf8545310e149e26443db2b0a3b83564b6a617727202a",
      "P2:giai_than:quan_loc:1": "131bb351c9ab956e82f2eb106acf6c70598d4a2af97ebad0e3b75589aea1786b",
      "P2:giai_than:no_boc:1": "326a6748bf8749a863d45840d59e55df51ed7661c68f8fca4791729f38bb5836",
      "P2:giai_than:thien_di:1": "c57a1b3bee20dfc1663b4394d4578807dc5cc2442fa9712e1c87c80b0daa169b",
      "P2:giai_than:tu_tuc:1": "60f002e1ce864c8e4a703665ecaf81b1d440569fc429cee09878c7ad776bd19e",
      "P2:giai_than:phu_the:1": "cc1cf4d6ae348dacb1ea7e83ae880e23cfa60ad8d418505f8b7b2719bfb55674",
      "P2:giai_than:huynh_de:1": "c105f7505d80208796cc6a332046ce3526b491cb70a7e0575631e3833e3a817a",
      "P2:phuong_cac:phu_mau:1": "35ba60cf8954b19de4e4f56dca3dc064163f5f5821b186528bb5485d63a54844",
      "P2:phuong_cac:no_boc:1": "b07f6bb0f3b0a79fb73f8b6b61a8261954a4c23ddef348d44d80a1885d1bce39",
      "P2:phuong_cac:huynh_de:1": "05c7508005ef7616a01a9c6cf757f136741ac085b2fe47c2ddd9891b486b4a98",
      "P2:long_tri:phu_mau:1": "c90eaeae4bcde1763168b1a340a504a743d892a08193e217e8b71ed42024cfbf",
      "P2:long_tri:no_boc:1": "f3958ce30d023a4d11487724d07409b73f50884d0bad37e4279b847393c40ba7",
      "P2:long_tri:huynh_de:1": "5a12f0afaae9b07a0682a1acc428f269bd1d24f7a9b429eb1364e7438b488a46",
      "P2:an_quang:phu_mau:1": "e6929a1344fe084c36c34b4a56ec20ccf478ff44b6bea2f51e0a56763eba87e5",
      "P2:an_quang:no_boc:1": "3119a69279673a2a83c10cbad0abf4154bbbab64afa5eaaecfbfa2c822cd4a8b",
      "P2:an_quang:tat_ach:1": "caf3c8ff917b28a1ceadd55f15ffc422234eb67d23ee5c3ccb905e9d78ff742f",
      "P2:phong_cao:phu_mau:1": "b540a24fb3e2d28307568649f15621947b21c6c2205834d6a860f6e2efccf572",
      "P2:phong_cao:dien_trach:1": "11c1ee854e61b61c58665051b6d7e24a1547d05591fe8755de075295d5704078",
      "P2:phong_cao:no_boc:1": "c7c9a4d687699e361ca24bd90822d45a7ddd233f2b6b573fad40404052204bea",
      "P2:phong_cao:thien_di:1": "d00ed6b9b5bbeeafce6c8482eb64dd80a6e57e63c2fa34f33a8b905fe6ddfb18",
      "P2:phong_cao:tat_ach:1": "d68bf9f1e684f317cab606e6769ce3239c94adc85f00e7cc77b1d4fe16bfaf65",
      "P2:phong_cao:tai_bach:1": "6e47264e562af0ca80a9e9491977af3af1a22f3077892b7b6b009c6b58076075",
      "P2:phong_cao:tu_tuc:1": "b573442540914b4cc1c483332656433a87e25de2226f9a1d9d9bb0b3445d94cc",
      "P2:phong_cao:phu_the:1": "5c1cda93f208d02258ebc54d029ac6fc867b61295c95de139667ac3c60ad85fe",
      "P2:phong_cao:huynh_de:1": "f68d9225e42366fe257e9da625ef356aa9a6b8a172e0dbae130354c3dac452f8",
      "P2:thien_duc:menh:1": "7901409b94580fef4600f70e43f2633ef54c710bf0f6977dce29a701aeae88b3",
      "P2:thien_duc:phu_mau:1": "b4e9a8a2b9992636034ffaa54e5aa6c352330d4f9529004d2f77ff157977452a",
      "P2:thien_duc:dien_trach:1": "fcd9ef212c105745e15a64d579b51c89d5bb1d3a7253a68cc4a79e47f947f481",
      "P2:thien_duc:quan_loc:1": "f67b79c2e1184a7094871e060094083c2b5c53a167f263ca58fe73d1899f1bf5",
      "P2:thien_duc:no_boc:1": "1adf399890041e2e8b2bca0eb378581081c69dd24add77393a02873446a0313f",
      "P2:thien_duc:thien_di:1": "530cae9884abad68abc069f6918a1fe39a2c5575c097aeb84395ce73c1f5b4b2",
      "P2:thien_duc:tai_bach:1": "70a71e2dfbe31948a8b25bb2d93d25118b693c7da5c305a920d11f6570a7cae8",
      "P2:thien_duc:tu_tuc:1": "a9ac2146058fe9120f439a5f5ee903f64eddbcd2ce7ca578717a95e88f6e54ce",
      "P2:thien_duc:phu_the:1": "cbd03c9f2389c66186e0a3e9c0ae569a393e260cd828f624acf48d647fbd4836",
      "P2:thien_duc:huynh_de:1": "fa9d9b5e4aa709812f52eb801b00a290e50f2853b1a5ea261eb9031215926d9c",
      "P2:nguyet_duc:menh:1": "4ed4ecb3156e45302f106a5229c70429e6f80caac4f53d1c936191db385f4c97",
      "P2:nguyet_duc:phu_mau:1": "766ddc240c8b4a161175f400ab5ce17dcb46ad3b7b85348e2445b528013039c7",
      "P2:nguyet_duc:dien_trach:1": "a38d18eb25d2217ecf9d6d6f168ae58dca280321caf43a3f98f625a338bf471d",
      "P2:nguyet_duc:quan_loc:1": "6e2767dd5f886e2104e7a18b75ba548f9b76806fb6cd5e78dac8e1b85ff9ab2e",
      "P2:nguyet_duc:no_boc:1": "39d21f30d2f67c07a0e3a924164b11ca80300c08d99c21e4dda64159d6c2052a",
      "P2:nguyet_duc:thien_di:1": "70df3e18ee95e2d0141809e94aaf87c9f6320841966b30a0220baaa078087f67",
      "P2:nguyet_duc:tat_ach:1": "fd1a015a6e719d484cbf422f59ef40530bf4060122550ba821e45ff6e9420fda",
      "P2:nguyet_duc:tai_bach:1": "2e3a4370d75042295f34b286c0d525b2dbccff4576c7bbafb09858523a6ff01c",
      "P2:nguyet_duc:tu_tuc:1": "a46b287851ea13ece5aa8c1d67d7decf0c65ef16281e5b8fce3ae193627d784a",
      "P2:nguyet_duc:phu_the:1": "c283b33636a6860fd42e198a3cf4e0f7ff69d5b69296c618dda322b5ae12357d",
      "P2:nguyet_duc:huynh_de:1": "ed4e47edc553aeda6e2461fc19e5c5b68118f5af7d3660eb0ad96f098522096a",
      "P2:truc_phu:menh:1": "06c45b58cec298402e36c275e42033e0d3213da83e9ec7449dcb22888607c893",
      "P2:truc_phu:phu_mau:1": "82a83b5ad97f3212c8bed7b7ab006a26c97ee9f07dc2e904b257677973c26a3c",
      "P2:truc_phu:phuc_duc:1": "195f35205719df62c5d91260643e209e5972d039136aca9eb4dc07cecdb57dde",
      "P2:truc_phu:dien_trach:1": "43793c232ad8343a7d61eb7f135b4592d8a1684c6225c291af1119816133a5e4",
      "P2:truc_phu:no_boc:1": "d4643d3209670bd98d21eb2470b63dbf0225efbfb50796e71dd389c517b8f0cc",
      "P2:truc_phu:thien_di:1": "b85a7f1a9d1ab7a93e677822d76c22de12a1eb5cf71d1abe7dce017380aa6282",
      "P2:truc_phu:tat_ach:1": "7fa4c1d2fb4d024c3a3a1bc6bae30c3579557c80e04e9d7fc3e4ae40972fe7d4",
      "P2:truc_phu:tai_bach:1": "17b407727c5c7f48e08fdb2f26f6598eeb0fdf5fde07fd91e05a4d5659aa690a",
      "P2:truc_phu:tu_tuc:1": "8ddef7eb2683525d7c5b0c8ff2b28d2b2b4fe9943fe025793976b684b3c16fbe",
      "P2:truc_phu:phu_the:1": "0af3394acf82029092d8c8563fc5b308dbfc7d02f250b7a21795212736c82dd7",
      "P2:long_duc:menh:1": "6f72eb37ffe15328e1fc78f16355d4c1ab2c93873af4f4750ed16c388f60711b",
      "P2:long_duc:phu_mau:1": "f32d0b288a7f67623b098299e3a4b18ca234f9f4416de8f9c4617336cb624a46",
      "P2:long_duc:dien_trach:1": "82660be1947c1700826560f885d4f4bdb23efe271c85479323f1ca27b6860297",
      "P2:long_duc:quan_loc:1": "8a31b35f97458a2566c5eaf3dd685ae2a9ba24123b69cfef77f83f727ad25a64",
      "P2:long_duc:no_boc:1": "923780804fa3177bf2b64f8130d3b54399c1bf1c3bf80ce4c434370cbedc14d7",
      "P2:long_duc:thien_di:1": "d82de9ab861d52ba22d3ca1b91f0436828228d77275344893d96f292403076e1",
      "P2:long_duc:tat_ach:1": "1288093053fba6563a44fb270cde1e550833e58ce4bd05c52608f56097a3deec",
      "P2:long_duc:tai_bach:1": "364e3aa3ee49a62fe3d7691d90258a81470bae45838af5ec27ce772bf6359d33",
      "P2:long_duc:tu_tuc:1": "00d9abe42f7030286da0e42a8c9cd5a825d754f9ec8653f736b876258f1b70fb",
      "P2:long_duc:phu_the:1": "7f8a7110e1778f60b97db5edcb12e76f0b8944f29fc262cc0a4527f64f8ffd38",
      "P2:long_duc:huynh_de:1": "77e56479e125562c847c56c931a8655cf1071aae15ce43aeea109c30fcde9abe"
    },
    "contentDigests": {
      "P2:tue_pha:phu_mau:1": "e0a0a977d7f5e57314751db71d1741a1d887fe177f01e50496ba5fc1645f04cb",
      "P2:tue_pha:phuc_duc:1": "a723c86c7cf6c27cc155efb70bc0ce7cf40e63449b52822fd34b9ca1e81017b2",
      "P2:tue_pha:dien_trach:1": "5d1ade5c3f3a5aa07c2eda2ded8c92a11e3780f4bbc87696b54c6f399c36d6c1",
      "P2:tue_pha:quan_loc:1": "adb68a6b81ee1bad88fc3e4dc95ba0368dbd4c9146a02c9cbdd9649251a73917",
      "P2:tue_pha:no_boc:1": "2d6f57d0d59f61f67ce90bef884fedf82ef89cc5572f0b385e340c568c6b8536",
      "P2:tue_pha:thien_di:1": "3733607e06495f95fcafc29e14cf6112314aeef7322fe59b5f592a43d7e4bfb4",
      "P2:tue_pha:tu_tuc:1": "58703508362340d65b05c0af3ada4b677301e8ee4817fecac42a9f2d071e1aab",
      "P2:tue_pha:phu_the:1": "7dd74bd5afdbd3d6146efbdc321f2109709b5265a6df428508b1ef6a8f2ac0f7",
      "P2:tue_pha:huynh_de:1": "2d1b0d044d27c9b8a93c591c9593ad0be8335ff114d480efbb087913a4285f90",
      "P2:thien_hy:phu_mau:1": "9b9118b9b82db85b692813d73c8ac7f9e52659c81b8ac25ba2ebcbaec08d50bc",
      "P2:thien_hy:quan_loc:1": "e307ca731ce08133c0f9aa81701eabe26e78119ad0c18aff1dc7ea829458e1f3",
      "P2:thien_hy:no_boc:1": "75aca6f86ebeb95ca46665ada50d1cb04f77af9ef1cffe52d664543775256c69",
      "P2:thien_hy:tai_bach:1": "f89db7a18e898020183951748cd9ba3c0c88955125ff904de9627d850591b716",
      "P2:bac_si:phu_mau:1": "c9212afb69fda0ccaf34b9ac956e9edc5508efdc39cfe6737f0287725f599f86",
      "P2:bac_si:phuc_duc:1": "c1b05291f3e91115681cebe64f2146482a371f86add7185cfa6b2478a1437fc9",
      "P2:bac_si:dien_trach:1": "e24ba30cb17c30cea07b71ebff0e10e4db06d06e935dbca65c4a4cea5b7ede59",
      "P2:bac_si:no_boc:1": "fbaaeb38c0d77099b9f4846ad0e6b2ad3e0053900225b0edebf5e4e1feef5018",
      "P2:bac_si:thien_di:1": "4a810acd25a26268bbc8733d8d798d1a8d630cc8f38640ce434b847aae316338",
      "P2:bac_si:tai_bach:1": "3cf126403b70fb9e75e9257af797ce0a30ecbe7e9dfa1ed7b6fb1e6b0d06ebee",
      "P2:bac_si:tu_tuc:1": "6500277f4c931f7dd8990329699043d0244fee55641e88917922e1796533ea1a",
      "P2:bac_si:phu_the:1": "4f9c5f4011b586e75728eec39d26579ad502e33814e95f6d55a053ff75eee4c7",
      "P2:bac_si:huynh_de:1": "e3e2f1eec9a616e0ee4513bb2d01067744ae09cc98a7d4fc61ea289a50db3ea6",
      "P2:luc_si:phu_mau:1": "de6b7522540e2ae58567366bf014bcc06f45ac738f3c11b54cbdccd6d1bc865d",
      "P2:luc_si:phuc_duc:1": "0a4973f444b334e7923c9fd828eac45e037bab0706f859f06030bc60ff8d105c",
      "P2:luc_si:dien_trach:1": "a9d37af3c45f0cdd14f5cb3df0b0de1d372cb8b101599059b4d8afc7db4de471",
      "P2:luc_si:no_boc:1": "6a8b7e81c536bbd195f750f33e117b05934a86423cdf922572b767683b48f6e2",
      "P2:luc_si:tat_ach:1": "950c39c771fe00c57911d9780f1198ea49cef6b74477054c9aba65c02f729a6e",
      "P2:luc_si:tu_tuc:1": "8ecaae3cb8c50836c7c0ccb5e81e30a81058ef959b89f6e15fe609ed5003c105",
      "P2:luc_si:phu_the:1": "04478a6f21509aba92a25e58eeab0fd8041ae83a8c3a4ce7f481c92e2150ddc2",
      "P2:luc_si:huynh_de:1": "21fdb494267c50a4c3f13028d36fe9d9427f03b1b7bd922de2251dcda831facd",
      "P2:thanh_long:phu_mau:1": "81dbadc33715af51d7e946c9d030c9bd2954ff0b0476ffc773a8efd65ab8f7f3",
      "P2:thanh_long:no_boc:1": "4962f343edd664735c8c493cb10ada956ac626754e302b16a87151d40b642ca4",
      "P2:thanh_long:thien_di:1": "84524f58e15b9e2e92b9191f8392866e8a42dc587a877381c4e8a6c1dde12a70",
      "P2:thanh_long:tai_bach:1": "593a6a27cc875523a72520029629676f07533948823b484e5a0c001e720067f8",
      "P2:thanh_long:tu_tuc:1": "470bac109a37f324dd5e97d8d1a9e7b83f1e1a5231941534543b85923aba64bb",
      "P2:thanh_long:huynh_de:1": "388027d2b5c8a228403d5e14bd1d30777db4cbe4f401905650eefc03f53c63d8",
      "P2:tau_thu:phu_mau:1": "8df98d5bac34bf8310b1e2db6bf6bb76855ac2e612d2266a682f62b6bdeb9fe7",
      "P2:tau_thu:no_boc:1": "2b241362cdcff6f9cb0f8cf32f017526d83d3025a9a87b630e957799ac41b99e",
      "P2:tau_thu:thien_di:1": "a12a91b4ec3bf413d635c25b0ac51d937f7ce1aa6db040e156e8811c77791c94",
      "P2:tau_thu:phu_the:1": "14fbe1cb1034429c7048125aa2dbe702033b87381617f5cf5be743720ddd800f",
      "P2:tau_thu:huynh_de:1": "97d8aa7ff14cf38b9534c73767382ee9fe51c0c099c66455ab44235f66295146",
      "P2:phi_liem:phu_mau:1": "ac63f266d6f65f833cb7e50a481f1564300d22f06df71b363bcd1dcf2525a7ec",
      "P2:phi_liem:dien_trach:1": "154912df99f8f492c3035bbc573f5c3ccb8625e819762da2b4ade8f2feb5c271",
      "P2:phi_liem:quan_loc:1": "eee82ba6742ee0ebace06248937b309beb7073b3e8abd398a1a2cac088b016af",
      "P2:phi_liem:no_boc:1": "f2257ad5be9f73ef79cecf1facaddd82ec8abf581b781f51296c7676a4b4cb20",
      "P2:phi_liem:thien_di:1": "1975f8a7000681e6f02cb9846838b3b14f2da73b65b380c84f218a78fb4e5f78",
      "P2:phi_liem:tai_bach:1": "3d04bfc2c09670009eccde46180c11f2d182a798f452347e95c431ca7f1dbdad",
      "P2:hi_than:phu_mau:1": "108c5e74c8075cab7f142d4272c4920f1979e80707d25df1b0d2dd818e75caef",
      "P2:hi_than:dien_trach:1": "55ab057bcba6037e5bf723bdffb0aebbdb64c32b629e839b9d4925f16c4b321e",
      "P2:hi_than:quan_loc:1": "e89601baca2c31d2808b74e8297c82ba91ba5dea62e7d6d58c0ea2f24068b51d",
      "P2:hi_than:no_boc:1": "8e8258a4fc55b4144a5eb01c95b642b6ef341c92af6dab90035fc3cdf29471b8",
      "P2:hi_than:thien_di:1": "67c32bbce61284b12374aac879b35b94d6d9dce7dd4ecf12a514f19a0eae803b",
      "P2:hi_than:tai_bach:1": "dd1ee87e8501fa5db2a1070112677dc6c2f40dc6355c44d569cdaae9a363aba3",
      "P2:hi_than:huynh_de:1": "be3c45569c0aef14f4f9998ea9286138532b26fb1d52a0f964de6ce77d8a808c",
      "P2:giai_than:phu_mau:1": "7fb063a1fa5f6f21b259add2b246e8e2634b8280764cccfba8a871e5b523d15d",
      "P2:giai_than:quan_loc:1": "57ff9041a1c7684e967bc277c9d600a66dee95918540e6c49f95ec57a7133a6c",
      "P2:giai_than:no_boc:1": "19cc09c604716eba642c6695a85443413cc4f7e3389e35294593d668739ae7f6",
      "P2:giai_than:thien_di:1": "1103503eae95462862e3bba56664cec4788fc687c3b5d5efa260fe68cfc96512",
      "P2:giai_than:tu_tuc:1": "a87cd12034e6c809edd309ee66a5bccef448346a25049a00c357e7e6628c79c1",
      "P2:giai_than:phu_the:1": "b06178e44da13dddac2601ff7aec19c00ce4c123c57af700b4b35cd2b0258d96",
      "P2:giai_than:huynh_de:1": "ff084da7321fe1fb1fc609680de2834e34a2080c353c343ea50804f7a2b0eb16",
      "P2:phuong_cac:phu_mau:1": "c087ffeab15d8de010526a90d5791edc00c684059bc3e916c45603fce1042720",
      "P2:phuong_cac:no_boc:1": "f4a1dcf853d7f5e21d609ca7a0e2b335cf7bfa5ed0b7902c5d9d4345252faf75",
      "P2:phuong_cac:huynh_de:1": "ffa0a1d06a91039766b57de8721311cb793c1d0fa60695a39a26ab85a9ac5a40",
      "P2:long_tri:phu_mau:1": "aa7c0fa9a290d0788c84c6a294f9ad05d9e0045cb45342ff332f196afed1196c",
      "P2:long_tri:no_boc:1": "c70ba08b2afd4378afe38ccf81f57acc2c86f0b7c240af510e389afd161edd2d",
      "P2:long_tri:huynh_de:1": "cd68eac8ee8589165cfd8cebdbbce72fdfa027b8a66cba559b093220d7882f16",
      "P2:an_quang:phu_mau:1": "c920a7a175634217657fa89ba1607907ad0fc772ab9d9855ccee822277c0afd4",
      "P2:an_quang:no_boc:1": "cdae462b3791f399f14c632237a94601cbd1b47590369d3f589ebcff3de6c31a",
      "P2:an_quang:tat_ach:1": "720f6f6181697e28b648a60dba93e83810ce2fca9cec5ca28ab82c4f11d87ae3",
      "P2:phong_cao:phu_mau:1": "cf1ab382ac2770089751b4d5b005a1248a48284453797a64a062e6ba3623fbfa",
      "P2:phong_cao:dien_trach:1": "c3395907fd24acc0c03b5a7cbe218f13b369db8bdbed3fd56723b74e00a3714f",
      "P2:phong_cao:no_boc:1": "9bbdac02952e92d4fcceac321ea9ae44a3339d05a78956b064a1e3d6ec04389c",
      "P2:phong_cao:thien_di:1": "f1f98802ac0fdf1f5655ed807df4d85da69fe3a95fa45cba77fb2d4327e66534",
      "P2:phong_cao:tat_ach:1": "5385a5fb694fe19093822dabcab34885fddaf4609f7b49006d9fd35c5cbf8a5b",
      "P2:phong_cao:tai_bach:1": "d0333051aa556d43a37f1f2256de1dc030c1455ac1cde2d50478131bb1920e7e",
      "P2:phong_cao:tu_tuc:1": "b08c1deb121983401c210f180da5ec2928a0c16e20df1f87fb2998e5459b06eb",
      "P2:phong_cao:phu_the:1": "3aca1f63f43bc91f584b86f518df4010dbf709b04958b54c75679f20bb40cf2f",
      "P2:phong_cao:huynh_de:1": "64655ee8de3b142cdbdff4cdc196b8abf73162749419ad45de9c94fc9a05523f",
      "P2:thien_duc:menh:1": "3b0f5b374de61df625ee5f3267722592f2c843140f78ae6575ae32d1b5a387fe",
      "P2:thien_duc:phu_mau:1": "f53214d8d2dccdca944e0cfed102f8081da47006b7c96f4d40e920c14919694f",
      "P2:thien_duc:dien_trach:1": "c8dee09546faf0ecfd18a16157b1b2a3fd78315729a87c4abf47bc03efeb319d",
      "P2:thien_duc:quan_loc:1": "ac62e6cf5d6249ece26d4e31620c0cf025f6530c5ab122eb075491713d4f937f",
      "P2:thien_duc:no_boc:1": "f4886bac94e0664828714641ead4a3ffe13d8c1473cf8a3183b3075535112fdb",
      "P2:thien_duc:thien_di:1": "5769289b096a4cdf956f7ee0edba997ab872babadb718d6638d8538d23f0caa7",
      "P2:thien_duc:tai_bach:1": "d070699478408663bc903307178733b6ab9794b9d9f4293ec9ddfc7051658d25",
      "P2:thien_duc:tu_tuc:1": "588d08f6d7a6a0036d2a95e6298950900d6900e90b70c91a0cfc970ac3391725",
      "P2:thien_duc:phu_the:1": "ff739cb37d2aa287e91abfa7740af39ab3a7cc9684b6ebc6941de576670ab809",
      "P2:thien_duc:huynh_de:1": "8cec59eb662ab8b65b5fce508675d37ed0bad555f85882d22188b11ae66767e9",
      "P2:nguyet_duc:menh:1": "a1d0c90bc8e0d9753d869b83a6273fc4418c403644b4f390c57a6fa00e4ba275",
      "P2:nguyet_duc:phu_mau:1": "1c4d8554f745b48431c346ba4d6571d94e7d0a33ff9410b116a368ea50cc6dca",
      "P2:nguyet_duc:dien_trach:1": "da867d9e21aa28bddccafff118da50a8c78ced39e2c90df5445899f5e61da58a",
      "P2:nguyet_duc:quan_loc:1": "b157565e639da76e99df3c1371111ce39a5ad7d27d805fea9f39a9cd10946926",
      "P2:nguyet_duc:no_boc:1": "10dd613cfb6cb3a6bb13199e71dcf20db61f0168712a75bb05d1b403b5247db7",
      "P2:nguyet_duc:thien_di:1": "07590de32f965d5a79e606ccd1ec6e6b4bcc30fe409964a01a70a19194003398",
      "P2:nguyet_duc:tat_ach:1": "3eb6b2ad13e9fd38098816ffd14e30659a9a6034f4321372c688d6ad22506e47",
      "P2:nguyet_duc:tai_bach:1": "13d92c3d59468ef75c2d149319e47dbd487e4c1acbdbda837e8527eeca54e659",
      "P2:nguyet_duc:tu_tuc:1": "261b6eac2dce07a2b06ef9fc968eeb2c4d9f5e91150a0eaf60031e911f745d35",
      "P2:nguyet_duc:phu_the:1": "f075198e298d4ee52ca8d750f3e8cd626e34af67b36c60da95d434a53616bcf6",
      "P2:nguyet_duc:huynh_de:1": "9d5dd9dd26dca71756736f3c98023f291832d846e93208b327a2ff0f21d0fdfb",
      "P2:truc_phu:menh:1": "c013b98d4f2f46754497f321a493a593b729fe6098c18d1d843ddcac40800f6b",
      "P2:truc_phu:phu_mau:1": "e9fe0a7ae554f67a9e566525e1046e88adfe968758c58c8e277b22dac2fff4ce",
      "P2:truc_phu:phuc_duc:1": "7abd7ee2a623f31d3601d384df2ead614ede0c04e9a51118352dd1388bedb61c",
      "P2:truc_phu:dien_trach:1": "5d98b4d7b5eca6d035d69b9dd60a5c3468e7bc7670ffb82d1caf84431bb3531c",
      "P2:truc_phu:no_boc:1": "9235f49c790d925b2b65a9444d1ce93b37b4a9e1b2de69ca7eab56921c1f253d",
      "P2:truc_phu:thien_di:1": "8013b0dfcb2cf321bfc59c1c68d3b42b00e7a70cee80a03523956c46b6cea696",
      "P2:truc_phu:tat_ach:1": "bbc0c73688899a727bc8823d5a8d8530020be90a62a2e93ef32855d4a8508d77",
      "P2:truc_phu:tai_bach:1": "338204cef50bd7565dea8793bef2b555aeeb0987f454913adcfa64540940f161",
      "P2:truc_phu:tu_tuc:1": "3f5187b8c95afcb67de9d3f0cd7dfb7eabf6605968fe017771d37a29dbf5c6ee",
      "P2:truc_phu:phu_the:1": "1c8addea14561fa3d043c8e8f28b93cb25cadc376d41b512357545cc2c599309",
      "P2:long_duc:menh:1": "99d513cd5f9412a0d8e875dfdfc5275fb74a1b7ea5f30c2a512a44720db856d5",
      "P2:long_duc:phu_mau:1": "d1a25866225579415a04a2abe1213d7b7388555141e107de85261de9d480f13f",
      "P2:long_duc:dien_trach:1": "f27f66eb7ce9f0690e4f78385ea8fcd775be4abd6293ed1c41fa039b4dc16f56",
      "P2:long_duc:quan_loc:1": "1371fff34baa3559b2a3e79e9c24797c3d817b6a1ce7956444b68dd5cdd56fe2",
      "P2:long_duc:no_boc:1": "5fbde15d3aadd31671db7e72dd5ea18b54d11e0faea5f0c4b165e011e6b909d3",
      "P2:long_duc:thien_di:1": "b7a2fc8f618aa03b17b68071c50037f8157ff3a76964faccb1efde3b49fb8180",
      "P2:long_duc:tat_ach:1": "90844264274706057b24e9b0a05c43a2a4243e58cc9a2193d6534065524dcbc0",
      "P2:long_duc:tai_bach:1": "a9e59a52571a61b31c7c2f1e9306cad55bc82c6802b06e4f0f70bcf9e4e1670f",
      "P2:long_duc:tu_tuc:1": "356ea2e0a4f98f498116824c05cc9ce917e260002c8d0d5fe705b7ed82d3f8a0",
      "P2:long_duc:phu_the:1": "a36566b35a3056311627ab1beaeb15258c864fda139dba58664ab358a08e1ef1",
      "P2:long_duc:huynh_de:1": "d645d54f9765600c3c799b7c23437ecd781487223feff90766d1a7ce5740d66e"
    }
  },
  {
    "cohortId": "supporting-levelc-rem-1",
    "cohort": "docs/engineering/release-preparation/supporting-levelc-rem-1/candidates.authored.json",
    "cohortSha256": "0913d5f64375cdaaaef43b45df50a87942e225f46491dcd8767c3018750de567",
    "units": "docs/knowledge/research/v3-p2-supporting-levelc-rem-1/units.json",
    "unitsSha256": "cbfb6ce7112e2a24a632ab3d689449524a0514865ee609dabfe37afe929e6a65",
    "sourceFamily": "SUPPORTING_LEVEL_C_DERIVED",
    "unitIds": [
      "P2:loc_ton:menh:1",
      "P2:loc_ton:phu_the:1",
      "P2:loc_ton:huynh_de:1",
      "P2:kinh_duong:menh:1",
      "P2:kinh_duong:phu_mau:1",
      "P2:kinh_duong:tu_tuc:1",
      "P2:kinh_duong:huynh_de:1",
      "P2:da_la:tu_tuc:1",
      "P2:da_la:huynh_de:1",
      "P2:hoa_tinh:menh:1",
      "P2:hoa_tinh:quan_loc:1",
      "P2:hoa_tinh:no_boc:1",
      "P2:hoa_tinh:tat_ach:1",
      "P2:hoa_tinh:tai_bach:1",
      "P2:hoa_tinh:tu_tuc:1",
      "P2:hoa_tinh:phu_the:1",
      "P2:hoa_tinh:huynh_de:1",
      "P2:linh_tinh:menh:1",
      "P2:linh_tinh:dien_trach:1",
      "P2:linh_tinh:quan_loc:1",
      "P2:linh_tinh:no_boc:1",
      "P2:linh_tinh:tat_ach:1",
      "P2:linh_tinh:tai_bach:1",
      "P2:linh_tinh:tu_tuc:1",
      "P2:linh_tinh:phu_the:1",
      "P2:linh_tinh:huynh_de:1",
      "P2:dia_khong:menh:1",
      "P2:dia_khong:phu_mau:1",
      "P2:dia_khong:phuc_duc:1",
      "P2:dia_khong:tai_bach:1",
      "P2:dia_khong:tu_tuc:1",
      "P2:dia_khong:phu_the:1",
      "P2:dia_kiep:phu_mau:1",
      "P2:dia_kiep:phuc_duc:1",
      "P2:dia_kiep:tai_bach:1",
      "P2:dia_kiep:tu_tuc:1",
      "P2:dia_kiep:phu_the:1",
      "P2:van_xuong:menh:1",
      "P2:van_xuong:phu_mau:1",
      "P2:van_xuong:phuc_duc:1",
      "P2:van_xuong:quan_loc:1",
      "P2:van_xuong:no_boc:1",
      "P2:van_xuong:tai_bach:1",
      "P2:van_xuong:tu_tuc:1",
      "P2:van_xuong:phu_the:1",
      "P2:van_khuc:menh:1",
      "P2:van_khuc:phuc_duc:1",
      "P2:van_khuc:dien_trach:1",
      "P2:van_khuc:tat_ach:1",
      "P2:van_khuc:tai_bach:1",
      "P2:van_khuc:tu_tuc:1",
      "P2:van_khuc:phu_the:1",
      "P2:thien_ma:menh:1",
      "P2:thien_ma:phu_mau:1",
      "P2:thien_ma:phuc_duc:1",
      "P2:thien_ma:dien_trach:1",
      "P2:thien_ma:quan_loc:1",
      "P2:thien_ma:no_boc:1",
      "P2:thien_ma:thien_di:1",
      "P2:thien_ma:tat_ach:1",
      "P2:thien_ma:tai_bach:1",
      "P2:thien_ma:tu_tuc:1",
      "P2:thien_ma:phu_the:1",
      "P2:thien_ma:huynh_de:1",
      "P2:ta_phu:menh:1",
      "P2:ta_phu:phuc_duc:1",
      "P2:ta_phu:quan_loc:1",
      "P2:ta_phu:no_boc:1",
      "P2:ta_phu:tu_tuc:1",
      "P2:ta_phu:phu_the:1",
      "P2:huu_bat:menh:1",
      "P2:huu_bat:dien_trach:1",
      "P2:huu_bat:quan_loc:1",
      "P2:huu_bat:phu_the:1",
      "P2:quoc_an:menh:1",
      "P2:quoc_an:phu_mau:1",
      "P2:quoc_an:phuc_duc:1",
      "P2:quoc_an:dien_trach:1",
      "P2:quoc_an:quan_loc:1",
      "P2:quoc_an:no_boc:1",
      "P2:quoc_an:thien_di:1",
      "P2:quoc_an:tat_ach:1",
      "P2:quoc_an:tai_bach:1",
      "P2:quoc_an:tu_tuc:1",
      "P2:quoc_an:phu_the:1",
      "P2:quoc_an:huynh_de:1",
      "P2:thien_thuong:no_boc:1",
      "P2:thien_su:tat_ach:1",
      "P2:thien_tru:menh:1",
      "P2:thien_tru:phu_mau:1",
      "P2:thien_tru:phuc_duc:1",
      "P2:thien_tru:dien_trach:1",
      "P2:thien_tru:quan_loc:1",
      "P2:thien_tru:no_boc:1",
      "P2:thien_tru:thien_di:1",
      "P2:thien_tru:tat_ach:1",
      "P2:thien_tru:tai_bach:1",
      "P2:thien_tru:tu_tuc:1",
      "P2:thien_tru:phu_the:1",
      "P2:thien_tru:huynh_de:1",
      "P2:thien_tho:menh:1",
      "P2:thien_tho:phu_mau:1",
      "P2:thien_tho:phuc_duc:1",
      "P2:thien_tho:dien_trach:1",
      "P2:thien_tho:quan_loc:1",
      "P2:thien_tho:no_boc:1",
      "P2:thien_tho:thien_di:1",
      "P2:thien_tho:tat_ach:1",
      "P2:thien_tho:tai_bach:1",
      "P2:thien_tho:tu_tuc:1",
      "P2:thien_tho:phu_the:1",
      "P2:thien_tho:huynh_de:1",
      "P2:dai_hao:menh:1",
      "P2:dai_hao:phu_mau:1",
      "P2:dai_hao:quan_loc:1",
      "P2:dai_hao:no_boc:1",
      "P2:dai_hao:thien_di:1",
      "P2:dai_hao:tat_ach:1",
      "P2:dai_hao:tu_tuc:1",
      "P2:dai_hao:huynh_de:1",
      "P2:duong_phu:menh:1",
      "P2:duong_phu:phu_mau:1",
      "P2:duong_phu:phuc_duc:1",
      "P2:duong_phu:dien_trach:1",
      "P2:duong_phu:quan_loc:1",
      "P2:duong_phu:no_boc:1",
      "P2:duong_phu:thien_di:1",
      "P2:duong_phu:tat_ach:1",
      "P2:duong_phu:tai_bach:1",
      "P2:duong_phu:tu_tuc:1",
      "P2:duong_phu:phu_the:1",
      "P2:duong_phu:huynh_de:1",
      "P2:hoa_cai:menh:1",
      "P2:hoa_cai:phu_mau:1",
      "P2:hoa_cai:phuc_duc:1",
      "P2:hoa_cai:dien_trach:1",
      "P2:hoa_cai:quan_loc:1",
      "P2:hoa_cai:no_boc:1",
      "P2:hoa_cai:thien_di:1",
      "P2:hoa_cai:tat_ach:1"
    ],
    "publicIdentities": {
      "P2:loc_ton:menh:1": [
        "loc_ton",
        "menh",
        [],
        "mixed"
      ],
      "P2:loc_ton:phu_the:1": [
        "loc_ton",
        "phu_the",
        [],
        "mixed"
      ],
      "P2:loc_ton:huynh_de:1": [
        "loc_ton",
        "huynh_de",
        [],
        "mixed"
      ],
      "P2:kinh_duong:menh:1": [
        "kinh_duong",
        "menh",
        [],
        "mixed"
      ],
      "P2:kinh_duong:phu_mau:1": [
        "kinh_duong",
        "phu_mau",
        [],
        "mixed"
      ],
      "P2:kinh_duong:tu_tuc:1": [
        "kinh_duong",
        "tu_tuc",
        [],
        "mixed"
      ],
      "P2:kinh_duong:huynh_de:1": [
        "kinh_duong",
        "huynh_de",
        [],
        "mixed"
      ],
      "P2:da_la:tu_tuc:1": [
        "da_la",
        "tu_tuc",
        [],
        "mixed"
      ],
      "P2:da_la:huynh_de:1": [
        "da_la",
        "huynh_de",
        [],
        "mixed"
      ],
      "P2:hoa_tinh:menh:1": [
        "hoa_tinh",
        "menh",
        [],
        "mixed"
      ],
      "P2:hoa_tinh:quan_loc:1": [
        "hoa_tinh",
        "quan_loc",
        [],
        "mixed"
      ],
      "P2:hoa_tinh:no_boc:1": [
        "hoa_tinh",
        "no_boc",
        [],
        "mixed"
      ],
      "P2:hoa_tinh:tat_ach:1": [
        "hoa_tinh",
        "tat_ach",
        [],
        "mixed"
      ],
      "P2:hoa_tinh:tai_bach:1": [
        "hoa_tinh",
        "tai_bach",
        [],
        "mixed"
      ],
      "P2:hoa_tinh:tu_tuc:1": [
        "hoa_tinh",
        "tu_tuc",
        [],
        "mixed"
      ],
      "P2:hoa_tinh:phu_the:1": [
        "hoa_tinh",
        "phu_the",
        [],
        "mixed"
      ],
      "P2:hoa_tinh:huynh_de:1": [
        "hoa_tinh",
        "huynh_de",
        [],
        "mixed"
      ],
      "P2:linh_tinh:menh:1": [
        "linh_tinh",
        "menh",
        [],
        "mixed"
      ],
      "P2:linh_tinh:dien_trach:1": [
        "linh_tinh",
        "dien_trach",
        [],
        "mixed"
      ],
      "P2:linh_tinh:quan_loc:1": [
        "linh_tinh",
        "quan_loc",
        [],
        "mixed"
      ],
      "P2:linh_tinh:no_boc:1": [
        "linh_tinh",
        "no_boc",
        [],
        "mixed"
      ],
      "P2:linh_tinh:tat_ach:1": [
        "linh_tinh",
        "tat_ach",
        [],
        "mixed"
      ],
      "P2:linh_tinh:tai_bach:1": [
        "linh_tinh",
        "tai_bach",
        [],
        "mixed"
      ],
      "P2:linh_tinh:tu_tuc:1": [
        "linh_tinh",
        "tu_tuc",
        [],
        "mixed"
      ],
      "P2:linh_tinh:phu_the:1": [
        "linh_tinh",
        "phu_the",
        [],
        "mixed"
      ],
      "P2:linh_tinh:huynh_de:1": [
        "linh_tinh",
        "huynh_de",
        [],
        "mixed"
      ],
      "P2:dia_khong:menh:1": [
        "dia_khong",
        "menh",
        [],
        "unfavourable"
      ],
      "P2:dia_khong:phu_mau:1": [
        "dia_khong",
        "phu_mau",
        [],
        "unfavourable"
      ],
      "P2:dia_khong:phuc_duc:1": [
        "dia_khong",
        "phuc_duc",
        [],
        "unfavourable"
      ],
      "P2:dia_khong:tai_bach:1": [
        "dia_khong",
        "tai_bach",
        [],
        "unfavourable"
      ],
      "P2:dia_khong:tu_tuc:1": [
        "dia_khong",
        "tu_tuc",
        [],
        "unfavourable"
      ],
      "P2:dia_khong:phu_the:1": [
        "dia_khong",
        "phu_the",
        [],
        "unfavourable"
      ],
      "P2:dia_kiep:phu_mau:1": [
        "dia_kiep",
        "phu_mau",
        [],
        "unfavourable"
      ],
      "P2:dia_kiep:phuc_duc:1": [
        "dia_kiep",
        "phuc_duc",
        [],
        "unfavourable"
      ],
      "P2:dia_kiep:tai_bach:1": [
        "dia_kiep",
        "tai_bach",
        [],
        "unfavourable"
      ],
      "P2:dia_kiep:tu_tuc:1": [
        "dia_kiep",
        "tu_tuc",
        [],
        "unfavourable"
      ],
      "P2:dia_kiep:phu_the:1": [
        "dia_kiep",
        "phu_the",
        [],
        "unfavourable"
      ],
      "P2:van_xuong:menh:1": [
        "van_xuong",
        "menh",
        [],
        "mixed"
      ],
      "P2:van_xuong:phu_mau:1": [
        "van_xuong",
        "phu_mau",
        [],
        "mixed"
      ],
      "P2:van_xuong:phuc_duc:1": [
        "van_xuong",
        "phuc_duc",
        [],
        "mixed"
      ],
      "P2:van_xuong:quan_loc:1": [
        "van_xuong",
        "quan_loc",
        [],
        "mixed"
      ],
      "P2:van_xuong:no_boc:1": [
        "van_xuong",
        "no_boc",
        [],
        "mixed"
      ],
      "P2:van_xuong:tai_bach:1": [
        "van_xuong",
        "tai_bach",
        [],
        "mixed"
      ],
      "P2:van_xuong:tu_tuc:1": [
        "van_xuong",
        "tu_tuc",
        [],
        "mixed"
      ],
      "P2:van_xuong:phu_the:1": [
        "van_xuong",
        "phu_the",
        [],
        "mixed"
      ],
      "P2:van_khuc:menh:1": [
        "van_khuc",
        "menh",
        [],
        "mixed"
      ],
      "P2:van_khuc:phuc_duc:1": [
        "van_khuc",
        "phuc_duc",
        [],
        "mixed"
      ],
      "P2:van_khuc:dien_trach:1": [
        "van_khuc",
        "dien_trach",
        [],
        "mixed"
      ],
      "P2:van_khuc:tat_ach:1": [
        "van_khuc",
        "tat_ach",
        [],
        "mixed"
      ],
      "P2:van_khuc:tai_bach:1": [
        "van_khuc",
        "tai_bach",
        [],
        "mixed"
      ],
      "P2:van_khuc:tu_tuc:1": [
        "van_khuc",
        "tu_tuc",
        [],
        "mixed"
      ],
      "P2:van_khuc:phu_the:1": [
        "van_khuc",
        "phu_the",
        [],
        "mixed"
      ],
      "P2:thien_ma:menh:1": [
        "thien_ma",
        "menh",
        [],
        "mixed"
      ],
      "P2:thien_ma:phu_mau:1": [
        "thien_ma",
        "phu_mau",
        [],
        "mixed"
      ],
      "P2:thien_ma:phuc_duc:1": [
        "thien_ma",
        "phuc_duc",
        [],
        "mixed"
      ],
      "P2:thien_ma:dien_trach:1": [
        "thien_ma",
        "dien_trach",
        [],
        "mixed"
      ],
      "P2:thien_ma:quan_loc:1": [
        "thien_ma",
        "quan_loc",
        [],
        "mixed"
      ],
      "P2:thien_ma:no_boc:1": [
        "thien_ma",
        "no_boc",
        [],
        "mixed"
      ],
      "P2:thien_ma:thien_di:1": [
        "thien_ma",
        "thien_di",
        [],
        "mixed"
      ],
      "P2:thien_ma:tat_ach:1": [
        "thien_ma",
        "tat_ach",
        [],
        "mixed"
      ],
      "P2:thien_ma:tai_bach:1": [
        "thien_ma",
        "tai_bach",
        [],
        "mixed"
      ],
      "P2:thien_ma:tu_tuc:1": [
        "thien_ma",
        "tu_tuc",
        [],
        "mixed"
      ],
      "P2:thien_ma:phu_the:1": [
        "thien_ma",
        "phu_the",
        [],
        "mixed"
      ],
      "P2:thien_ma:huynh_de:1": [
        "thien_ma",
        "huynh_de",
        [],
        "mixed"
      ],
      "P2:ta_phu:menh:1": [
        "ta_phu",
        "menh",
        [],
        "mixed"
      ],
      "P2:ta_phu:phuc_duc:1": [
        "ta_phu",
        "phuc_duc",
        [],
        "mixed"
      ],
      "P2:ta_phu:quan_loc:1": [
        "ta_phu",
        "quan_loc",
        [],
        "mixed"
      ],
      "P2:ta_phu:no_boc:1": [
        "ta_phu",
        "no_boc",
        [],
        "mixed"
      ],
      "P2:ta_phu:tu_tuc:1": [
        "ta_phu",
        "tu_tuc",
        [],
        "mixed"
      ],
      "P2:ta_phu:phu_the:1": [
        "ta_phu",
        "phu_the",
        [],
        "mixed"
      ],
      "P2:huu_bat:menh:1": [
        "huu_bat",
        "menh",
        [],
        "mixed"
      ],
      "P2:huu_bat:dien_trach:1": [
        "huu_bat",
        "dien_trach",
        [],
        "mixed"
      ],
      "P2:huu_bat:quan_loc:1": [
        "huu_bat",
        "quan_loc",
        [],
        "mixed"
      ],
      "P2:huu_bat:phu_the:1": [
        "huu_bat",
        "phu_the",
        [],
        "mixed"
      ],
      "P2:quoc_an:menh:1": [
        "quoc_an",
        "menh",
        [],
        "mixed"
      ],
      "P2:quoc_an:phu_mau:1": [
        "quoc_an",
        "phu_mau",
        [],
        "mixed"
      ],
      "P2:quoc_an:phuc_duc:1": [
        "quoc_an",
        "phuc_duc",
        [],
        "mixed"
      ],
      "P2:quoc_an:dien_trach:1": [
        "quoc_an",
        "dien_trach",
        [],
        "mixed"
      ],
      "P2:quoc_an:quan_loc:1": [
        "quoc_an",
        "quan_loc",
        [],
        "mixed"
      ],
      "P2:quoc_an:no_boc:1": [
        "quoc_an",
        "no_boc",
        [],
        "mixed"
      ],
      "P2:quoc_an:thien_di:1": [
        "quoc_an",
        "thien_di",
        [],
        "mixed"
      ],
      "P2:quoc_an:tat_ach:1": [
        "quoc_an",
        "tat_ach",
        [],
        "mixed"
      ],
      "P2:quoc_an:tai_bach:1": [
        "quoc_an",
        "tai_bach",
        [],
        "mixed"
      ],
      "P2:quoc_an:tu_tuc:1": [
        "quoc_an",
        "tu_tuc",
        [],
        "mixed"
      ],
      "P2:quoc_an:phu_the:1": [
        "quoc_an",
        "phu_the",
        [],
        "mixed"
      ],
      "P2:quoc_an:huynh_de:1": [
        "quoc_an",
        "huynh_de",
        [],
        "mixed"
      ],
      "P2:thien_thuong:no_boc:1": [
        "thien_thuong",
        "no_boc",
        [],
        "unfavourable"
      ],
      "P2:thien_su:tat_ach:1": [
        "thien_su",
        "tat_ach",
        [],
        "neutral"
      ],
      "P2:thien_tru:menh:1": [
        "thien_tru",
        "menh",
        [],
        "favourable"
      ],
      "P2:thien_tru:phu_mau:1": [
        "thien_tru",
        "phu_mau",
        [],
        "favourable"
      ],
      "P2:thien_tru:phuc_duc:1": [
        "thien_tru",
        "phuc_duc",
        [],
        "favourable"
      ],
      "P2:thien_tru:dien_trach:1": [
        "thien_tru",
        "dien_trach",
        [],
        "favourable"
      ],
      "P2:thien_tru:quan_loc:1": [
        "thien_tru",
        "quan_loc",
        [],
        "favourable"
      ],
      "P2:thien_tru:no_boc:1": [
        "thien_tru",
        "no_boc",
        [],
        "favourable"
      ],
      "P2:thien_tru:thien_di:1": [
        "thien_tru",
        "thien_di",
        [],
        "favourable"
      ],
      "P2:thien_tru:tat_ach:1": [
        "thien_tru",
        "tat_ach",
        [],
        "favourable"
      ],
      "P2:thien_tru:tai_bach:1": [
        "thien_tru",
        "tai_bach",
        [],
        "favourable"
      ],
      "P2:thien_tru:tu_tuc:1": [
        "thien_tru",
        "tu_tuc",
        [],
        "favourable"
      ],
      "P2:thien_tru:phu_the:1": [
        "thien_tru",
        "phu_the",
        [],
        "favourable"
      ],
      "P2:thien_tru:huynh_de:1": [
        "thien_tru",
        "huynh_de",
        [],
        "favourable"
      ],
      "P2:thien_tho:menh:1": [
        "thien_tho",
        "menh",
        [],
        "favourable"
      ],
      "P2:thien_tho:phu_mau:1": [
        "thien_tho",
        "phu_mau",
        [],
        "favourable"
      ],
      "P2:thien_tho:phuc_duc:1": [
        "thien_tho",
        "phuc_duc",
        [],
        "favourable"
      ],
      "P2:thien_tho:dien_trach:1": [
        "thien_tho",
        "dien_trach",
        [],
        "favourable"
      ],
      "P2:thien_tho:quan_loc:1": [
        "thien_tho",
        "quan_loc",
        [],
        "favourable"
      ],
      "P2:thien_tho:no_boc:1": [
        "thien_tho",
        "no_boc",
        [],
        "favourable"
      ],
      "P2:thien_tho:thien_di:1": [
        "thien_tho",
        "thien_di",
        [],
        "favourable"
      ],
      "P2:thien_tho:tat_ach:1": [
        "thien_tho",
        "tat_ach",
        [],
        "favourable"
      ],
      "P2:thien_tho:tai_bach:1": [
        "thien_tho",
        "tai_bach",
        [],
        "favourable"
      ],
      "P2:thien_tho:tu_tuc:1": [
        "thien_tho",
        "tu_tuc",
        [],
        "favourable"
      ],
      "P2:thien_tho:phu_the:1": [
        "thien_tho",
        "phu_the",
        [],
        "favourable"
      ],
      "P2:thien_tho:huynh_de:1": [
        "thien_tho",
        "huynh_de",
        [],
        "favourable"
      ],
      "P2:dai_hao:menh:1": [
        "dai_hao",
        "menh",
        [],
        "unfavourable"
      ],
      "P2:dai_hao:phu_mau:1": [
        "dai_hao",
        "phu_mau",
        [],
        "unfavourable"
      ],
      "P2:dai_hao:quan_loc:1": [
        "dai_hao",
        "quan_loc",
        [],
        "unfavourable"
      ],
      "P2:dai_hao:no_boc:1": [
        "dai_hao",
        "no_boc",
        [],
        "unfavourable"
      ],
      "P2:dai_hao:thien_di:1": [
        "dai_hao",
        "thien_di",
        [],
        "unfavourable"
      ],
      "P2:dai_hao:tat_ach:1": [
        "dai_hao",
        "tat_ach",
        [],
        "unfavourable"
      ],
      "P2:dai_hao:tu_tuc:1": [
        "dai_hao",
        "tu_tuc",
        [],
        "unfavourable"
      ],
      "P2:dai_hao:huynh_de:1": [
        "dai_hao",
        "huynh_de",
        [],
        "unfavourable"
      ],
      "P2:duong_phu:menh:1": [
        "duong_phu",
        "menh",
        [],
        "mixed"
      ],
      "P2:duong_phu:phu_mau:1": [
        "duong_phu",
        "phu_mau",
        [],
        "mixed"
      ],
      "P2:duong_phu:phuc_duc:1": [
        "duong_phu",
        "phuc_duc",
        [],
        "mixed"
      ],
      "P2:duong_phu:dien_trach:1": [
        "duong_phu",
        "dien_trach",
        [],
        "mixed"
      ],
      "P2:duong_phu:quan_loc:1": [
        "duong_phu",
        "quan_loc",
        [],
        "mixed"
      ],
      "P2:duong_phu:no_boc:1": [
        "duong_phu",
        "no_boc",
        [],
        "mixed"
      ],
      "P2:duong_phu:thien_di:1": [
        "duong_phu",
        "thien_di",
        [],
        "mixed"
      ],
      "P2:duong_phu:tat_ach:1": [
        "duong_phu",
        "tat_ach",
        [],
        "mixed"
      ],
      "P2:duong_phu:tai_bach:1": [
        "duong_phu",
        "tai_bach",
        [],
        "mixed"
      ],
      "P2:duong_phu:tu_tuc:1": [
        "duong_phu",
        "tu_tuc",
        [],
        "mixed"
      ],
      "P2:duong_phu:phu_the:1": [
        "duong_phu",
        "phu_the",
        [],
        "mixed"
      ],
      "P2:duong_phu:huynh_de:1": [
        "duong_phu",
        "huynh_de",
        [],
        "mixed"
      ],
      "P2:hoa_cai:menh:1": [
        "hoa_cai",
        "menh",
        [],
        "mixed"
      ],
      "P2:hoa_cai:phu_mau:1": [
        "hoa_cai",
        "phu_mau",
        [],
        "mixed"
      ],
      "P2:hoa_cai:phuc_duc:1": [
        "hoa_cai",
        "phuc_duc",
        [],
        "mixed"
      ],
      "P2:hoa_cai:dien_trach:1": [
        "hoa_cai",
        "dien_trach",
        [],
        "mixed"
      ],
      "P2:hoa_cai:quan_loc:1": [
        "hoa_cai",
        "quan_loc",
        [],
        "mixed"
      ],
      "P2:hoa_cai:no_boc:1": [
        "hoa_cai",
        "no_boc",
        [],
        "mixed"
      ],
      "P2:hoa_cai:thien_di:1": [
        "hoa_cai",
        "thien_di",
        [],
        "mixed"
      ],
      "P2:hoa_cai:tat_ach:1": [
        "hoa_cai",
        "tat_ach",
        [],
        "mixed"
      ]
    },
    "definitions": {
      "P2:loc_ton:menh:1": "efc720492178d328190ccab15475ece2f6d18b076ac6f53cd820fdb0638227d9",
      "P2:loc_ton:phu_the:1": "da9cc2690a84c28a0a05f108950ae857f3af1999635ee2b66e33d49e9d071a3d",
      "P2:loc_ton:huynh_de:1": "b84d51254a99f046e6f9f7598bdfae8c0a2d58dd73be3288b1a335c11cb6924a",
      "P2:kinh_duong:menh:1": "47bcffee928fc0f53820e53a5b0d55fe68dc7b9275e6576c8dcafc56d6acf7fa",
      "P2:kinh_duong:phu_mau:1": "6075d3203e6501c5e079808f2f09312ae57697bb200bc34aafd730f60cb30e7d",
      "P2:kinh_duong:tu_tuc:1": "20c2ea1a6faa39e56de84ececade11093e5ddd2dc821d9b7af13a4042e3fb827",
      "P2:kinh_duong:huynh_de:1": "24f22862c495b966e33bb0616191d92ae79a6150f9518fe2f1be9179e14914c0",
      "P2:da_la:tu_tuc:1": "93f5f135dc81b721510e80eb2fb15c0c24a94f8940db5b7a690c2ffac9549bd4",
      "P2:da_la:huynh_de:1": "88079b12ac38c45f18029e0f8e0e3a4607f5c9693a7998deb69cc1bc6b2089cb",
      "P2:hoa_tinh:menh:1": "9998c6bb232f93f7963e4027cfc799327d5f4179b3bc943f4a86017b0b45451f",
      "P2:hoa_tinh:quan_loc:1": "a207b7356b5eb368302aff7f69594376ac5d56e75679e63e6b3bb3257693e14c",
      "P2:hoa_tinh:no_boc:1": "3754e1af4bb6a4ef5a2cdd8d6652acb6ca202e03f3828ade40efe8c5bc63c32f",
      "P2:hoa_tinh:tat_ach:1": "dd13b82eaf7c67e25331f78ccbb42eab18457a64241fb6823ea93732b8485671",
      "P2:hoa_tinh:tai_bach:1": "07e7a8f93876abf0fdfd138f230fa13e399567e430da59dbec1db0997e2923b8",
      "P2:hoa_tinh:tu_tuc:1": "03bb1d38f14760e8b9f431dc1ea8cf606306ed7d434ebd50090c0e4975b3282c",
      "P2:hoa_tinh:phu_the:1": "10f7edfc837919637b1e1676ea20d2eed69034d2905cc494cd088c574d8241c3",
      "P2:hoa_tinh:huynh_de:1": "57531324ba6d52ea7de6cb4f8219e1e23eceb96acf9aac7bf4564fecb3b04dc3",
      "P2:linh_tinh:menh:1": "d2b81877b7c5fa2289835a371abb126d15e8d8c43db1ba52f51c9d64df2b68ed",
      "P2:linh_tinh:dien_trach:1": "2f8063d49f3bba834f871b290390902a3d9775f73742d3bc21a46a0c1edf12ac",
      "P2:linh_tinh:quan_loc:1": "cd6854bfaace0bf532bf11867fea81d57610b204b899a68cd815b87bcb811815",
      "P2:linh_tinh:no_boc:1": "d0a6f443e9bf1dbd82f5a6c79f31571c669badb4d794e9622deb766c93fcb3e1",
      "P2:linh_tinh:tat_ach:1": "14317b18de5b587186172797c716d7c9aa45bd013d2ef1f994eee5b32abfadde",
      "P2:linh_tinh:tai_bach:1": "56f1c0c8080fb8a47807f4a84559653ebe3e03c093c637ee6a5e17bddceb8408",
      "P2:linh_tinh:tu_tuc:1": "b9923ae17f25fe0547a8b01022b07147634dd2c0208ecc40b0f106d280b75e40",
      "P2:linh_tinh:phu_the:1": "94a4bba6ebdc808b68c5d01febc529f7885180a762014702a068a4944ea2b2f6",
      "P2:linh_tinh:huynh_de:1": "44d77b8f49d7014d1e31198e4109216c3ee9e3b8445ab7507df6db4040cdb09b",
      "P2:dia_khong:menh:1": "65690e52f2020f6bf682dd9d08b8e795c05852a642935b08f9f2cad1caab57fa",
      "P2:dia_khong:phu_mau:1": "f4d7ced27740752bc4aca384e6c5d135818cc9d3eeb98d05f1cccc17ab6f8f76",
      "P2:dia_khong:phuc_duc:1": "01e42e8a0fbf1ea27f9ec593294470a4251834a6efda05984325ad813703a0b1",
      "P2:dia_khong:tai_bach:1": "6deddd000c10910878ba9b7b86c6639535afa1224ff1c24e4c6d023c18ce7b25",
      "P2:dia_khong:tu_tuc:1": "fbb0dec1009d0ea6f450ad18ebc8496a94345c1e03ab2600bd45a64d753f81a9",
      "P2:dia_khong:phu_the:1": "9b00ac5322b04e9ccb5018a7ad3196bc150fe4f6a730ad208aad22f592afd150",
      "P2:dia_kiep:phu_mau:1": "13614ab3efc5b3d2366c6dfc79c6b3269df71b294e0368c271d2be770bfb8913",
      "P2:dia_kiep:phuc_duc:1": "daf38637a49bbe156c3e792eeb9ac36d66a53add2d1a03215707d57aaa079162",
      "P2:dia_kiep:tai_bach:1": "fcf1c367bd3f81ad789f872eae297f2803ca82135387ea21d370e4c5c1fe39ab",
      "P2:dia_kiep:tu_tuc:1": "f479955870aea74187e70ac09e5be4e40bd3f754524a6014a52d90535fa95634",
      "P2:dia_kiep:phu_the:1": "8b7aa14118df889f7a72c46f4d70c211009dbb25b8f6f3c341fd9e309d3c20a5",
      "P2:van_xuong:menh:1": "7ef2696b0f2370a192a9c26b7e832e97fb079cf58314d8c809de6b71d065c9aa",
      "P2:van_xuong:phu_mau:1": "eca61b3dc7f9012fefa5d0b35572445d7b5fba0672a274629323e3a3693cf0eb",
      "P2:van_xuong:phuc_duc:1": "37d43ee6c850ad2cc2db7ecdc9908362888d2357cba061a9013b381922c7b8bb",
      "P2:van_xuong:quan_loc:1": "8b8dd53aa339b66e387b01331b048f5c4897eb193489f632019b7f93a17d0fbb",
      "P2:van_xuong:no_boc:1": "4925272858b9eeaef038178541bc45c0d908425f94fb59db75407e7294026afc",
      "P2:van_xuong:tai_bach:1": "02955c8c090b5a9d595693025b1f0327766c545fb602a83582f1fc70d6548a17",
      "P2:van_xuong:tu_tuc:1": "86989d95c5f844a94db895810f5ee5fa8a5d95bc0f31991d6a441df3dd45a1b2",
      "P2:van_xuong:phu_the:1": "8e5cc4af68aacd7fd15dd0114ea7c5726cdad956d5786077a4c8b370995bf0b9",
      "P2:van_khuc:menh:1": "2f980513d7b5344ff6a1f888f5791b6ffa5492d58de5f6a67f8ae79a3e9e0c5d",
      "P2:van_khuc:phuc_duc:1": "65b97329b6c313256d410515955e46ea0f31ff3841c18b9a1b7b437f81604d2c",
      "P2:van_khuc:dien_trach:1": "b4baeead7f7ae086a238f5f07e42d070c2c630413ad37c861a7bdaf1186058d9",
      "P2:van_khuc:tat_ach:1": "a1e06e7d40f2f6eed02a080c96900454c889c0926ccd939759324bc97b63fc9b",
      "P2:van_khuc:tai_bach:1": "a2cd6218154e95ddb931e16c4569e6858c8a45ff5b8b1ce9926d1da919b93f4e",
      "P2:van_khuc:tu_tuc:1": "abb1cf40fa7b422e035215af47f693c4c67a1be2db74d4cc5d80637d6eec89b2",
      "P2:van_khuc:phu_the:1": "248c41ce3b7f164042d4439e3c8db2552936f025db7ca94f3a901e164a7f9865",
      "P2:thien_ma:menh:1": "43bae30211a461a25a9d7a329083dd2ba274eaf987ce579a327e52ac4ffc1c37",
      "P2:thien_ma:phu_mau:1": "39e9cf08ffbba1908e2c9790a376336f0400be673dc91c7a6e72b00c73bf768a",
      "P2:thien_ma:phuc_duc:1": "a3b7aa7da65548cffeb0b9f7d7f88526203d50d279a637a695714c6b9e48c4fb",
      "P2:thien_ma:dien_trach:1": "5339aa7d2eba05746207e79637ffbefb024f581d92d2e0f8a069a65ed94cbdec",
      "P2:thien_ma:quan_loc:1": "1d0e90fbe66996bd4f5fedf6a763733671b45427a59adb4e5e76cca8ce822079",
      "P2:thien_ma:no_boc:1": "feb1aa6ce1f5fba804ad494bc2d8b5035a828449a2d52138652d07ba501a588c",
      "P2:thien_ma:thien_di:1": "cb3f2ce0ef55a3c851fb1634971f4d94b49345b09c10d48abf64f432310b5cc9",
      "P2:thien_ma:tat_ach:1": "bf7a254b9e95818b1d3aa144725a217497ea7e797aeb3a56548a387e4da551ad",
      "P2:thien_ma:tai_bach:1": "d1e08926be1a851a2300c6cf76a31b70065db438126564239d8dd4d7df6609d3",
      "P2:thien_ma:tu_tuc:1": "83e49f4ccf64f5ba91a2c9c4987517845f68fd92af1209524b5e16f4b1745733",
      "P2:thien_ma:phu_the:1": "7de4ddb6a31e331cf85740620e47660a868fa0b712ccd1d72d6d9994aa2c3027",
      "P2:thien_ma:huynh_de:1": "2e1de5b304de9a6c114b32395e86c2096bb67390682511335e507f3b1bedc63d",
      "P2:ta_phu:menh:1": "f2b841a6b3031f02ff07b641a14b40294e1c468b11fd3e52af2a2ce3c103f567",
      "P2:ta_phu:phuc_duc:1": "44294e3812b403a13cac61e7f7f5654c4d788d3bc34d57cffedaa0ce5054642f",
      "P2:ta_phu:quan_loc:1": "9d5cec4ca08a26fdf7cae607505b1a046c8e22fbfa1e32c73463b4ff5fe4b283",
      "P2:ta_phu:no_boc:1": "495fc250aa3b64a1a4e38de8127f4cf59de3c7ea3b8688cb12230d00b34c90df",
      "P2:ta_phu:tu_tuc:1": "a9a8eed2a9ee2c0916eeba9097485efac54747b707132d7eca9d3287b44292ea",
      "P2:ta_phu:phu_the:1": "197ee3f14d166b80ec0c219811e64cd6a44ab896e695fa92bc98ef5d992fdff6",
      "P2:huu_bat:menh:1": "b25f7547f547a12331d8e982a086b86537b0eb9f7a218553fbeb741e82f62796",
      "P2:huu_bat:dien_trach:1": "9ddced5742a777193652a02f7a7caa332bf1e5453a201ec740b2630fd569d635",
      "P2:huu_bat:quan_loc:1": "c0340b6f697c71e2274a6e37c8c657f06b363eeb77fcd1389db19444320ce394",
      "P2:huu_bat:phu_the:1": "c3a872644f2872e93139fdf1d2137acfc2de28b576e7fff7a3a25c76fa7aaf4e",
      "P2:quoc_an:menh:1": "e2409064289ff79085d7909c1a62100054be26f4f32350a7033b256ba9350190",
      "P2:quoc_an:phu_mau:1": "df9056e9c15ab8af55218b9864a00280ed5755831a1ea66f425fb2d5c151edac",
      "P2:quoc_an:phuc_duc:1": "e4d64aee261f4ff872ef94ae72913d19f6becd5d16df64379553197b0149eb49",
      "P2:quoc_an:dien_trach:1": "027e976f5cfceb08d44a73aef2fa4c1e3e1cd03c6a281a146cd7d1a2d88b8bd1",
      "P2:quoc_an:quan_loc:1": "85611fccd721c22ba208648c906495a230544ba9e9f2bf47a1c9d89b5cee4136",
      "P2:quoc_an:no_boc:1": "b35f87815c147d1237b2287de72395691305ef437201abccd686f0cfd0290059",
      "P2:quoc_an:thien_di:1": "a44bef62d8fbd5dd601135bb0ca0b8ef7b57daea5dcfd821e694c98fd42709ee",
      "P2:quoc_an:tat_ach:1": "673682c73fea097cf40d9481619b9309c70d2e464d39b4e5b28bfca277c4ae47",
      "P2:quoc_an:tai_bach:1": "f750ec58c45dd7bd89f6f0a0a3662563caedd3464ccc21c0af234d972a998d18",
      "P2:quoc_an:tu_tuc:1": "e33f017ae3c501a51eb78b7706237681e0f00926788e9b55dbe9a9c014513db5",
      "P2:quoc_an:phu_the:1": "ee0fcf70d6b1b6035e0b699eb85078848ae6939cd248137a879ab63381c0f3a4",
      "P2:quoc_an:huynh_de:1": "067fe3d81a89293de0ffc00c278ba7ebb68afd9ebceb3b67048f199ab08e672f",
      "P2:thien_thuong:no_boc:1": "110ee6ec56600d7cc09578c6429903cd41d50d28c6f6670cd7ad072d8f790a59",
      "P2:thien_su:tat_ach:1": "8cfdda66fdf785709d88c6c2ffd01fcfa2a2e530565dedfbf5d84c30f05fee70",
      "P2:thien_tru:menh:1": "53088c9941dc14361f25ede57908cf6dd201313828f0f92275a0480df120e595",
      "P2:thien_tru:phu_mau:1": "ddbd04efbb7d7d7469b9fc39882dfdedfb4da4a6aa57c03542215eecf1ef3fdb",
      "P2:thien_tru:phuc_duc:1": "1915b2db812925c99d91cc59b00e1e978673a4f2d568649754048d26f56f025f",
      "P2:thien_tru:dien_trach:1": "0d7172b6591a2ec5372c293c809abf7bacf798ce57951a6dfb612978e3c7f3d2",
      "P2:thien_tru:quan_loc:1": "e595abd37ba0d53777a92381cb4d145ff69e6efcd5650646085835b4af66b175",
      "P2:thien_tru:no_boc:1": "13c7a57c60197537716eb202788434d64447e28f844b47ebee3beccc8eac3d3c",
      "P2:thien_tru:thien_di:1": "1216a678a96dddfc86b164089b356f52c38866dfa0380b26a936a9644fe4e6b2",
      "P2:thien_tru:tat_ach:1": "394b4e1d4c2c0c5916ec34db6ed636f6ede1b288fe096c8e56c2c1b0b3f657fe",
      "P2:thien_tru:tai_bach:1": "57235b5b60dcd472cbe3aefb24dbef33812f18b58b49bab8c359657a9a5f2086",
      "P2:thien_tru:tu_tuc:1": "650c48342418215696a7ceb85111e62509794695f37d2c196e9ddcd1703d85d3",
      "P2:thien_tru:phu_the:1": "3b2a4e638117363a46e8ef4b64fbac89014094e1218d4c921cb2120ad127797d",
      "P2:thien_tru:huynh_de:1": "b2aec251905721ec2fc1fc6605782363abc1dfee80ccde3b1a14b826450156de",
      "P2:thien_tho:menh:1": "d9851a43fe597b00e59dc3fcf8f8d8ea64acb03bd31714897dda30f384b68629",
      "P2:thien_tho:phu_mau:1": "8952ad81bbffaa31c7286c1fbea5817eb78a657af19590b766dbc39a2d27ba79",
      "P2:thien_tho:phuc_duc:1": "781c0bacf345ce197d8bba428ef6b840a113655228f4c8a82b99c66eb9f32ae5",
      "P2:thien_tho:dien_trach:1": "783b7de551b374effdfca41fa961b2ed08b2336e822209874e7aae073476fd20",
      "P2:thien_tho:quan_loc:1": "bbc3fff7aeb3d7f39452600e4667f07c0d7a2d89e053dc08e451fa0e7e7f78a3",
      "P2:thien_tho:no_boc:1": "85f58a5af50b3d8cd73de342f49d6104d0d60e9430b543fde9d947d739eca385",
      "P2:thien_tho:thien_di:1": "b367365b087804bfc443d513ae2e0b88e8fd9e9f67c53baa21ae0f50479f8b13",
      "P2:thien_tho:tat_ach:1": "ed8a10cfc51ec517fdc9f2fe37ebfd8f28d9d482b573d256a3814e0b0aa40407",
      "P2:thien_tho:tai_bach:1": "1d107f8319533b6aa9ec51f4a116f85a22cad19b30901392f42633a85984346c",
      "P2:thien_tho:tu_tuc:1": "d10f78bd553839d4628f284113838a5b116818c1e7cccc6ec07b48f4364c2e56",
      "P2:thien_tho:phu_the:1": "af844b95172053c7a26dda2211a4f8aebbde93a5dc1eb3096b5f27263d98cedf",
      "P2:thien_tho:huynh_de:1": "f5e4a481abba77a160ac22e733b1d05da79f49b1a782b9c963b0ba0020f715fa",
      "P2:dai_hao:menh:1": "0f0f812ce5a775f5f3ffa212f4532fb284655c95989010be9a2c173cff10ca91",
      "P2:dai_hao:phu_mau:1": "e3515131a45961a0bfbc18681fb4bd77a58af3171985ac8ed71864f1a52aa5d6",
      "P2:dai_hao:quan_loc:1": "6734d43bc55250a52467595c72909587b538ace3b01fe010d6e24b55ab332a77",
      "P2:dai_hao:no_boc:1": "b628839660d9e4edc0d9afaa4c92f1f23f9187f1192dab764a8eabac16370757",
      "P2:dai_hao:thien_di:1": "5b5f31915906e09fc63eff1357a3f31c0118936bb737324d9af618e5c58f7a13",
      "P2:dai_hao:tat_ach:1": "06c363bb7ccb4fb797f1a0a423dc1135a62bf5d97b54f4037567760bf239e23c",
      "P2:dai_hao:tu_tuc:1": "993850b6366e8320908bfd75b3066ebf9d16b45ae1da6f474b5f7d871ff6d6f1",
      "P2:dai_hao:huynh_de:1": "e9fc304e5000f8c6a35f1c5b241bd59826294e5fd7615a40bf5582204b2084fb",
      "P2:duong_phu:menh:1": "514e1740fbaf943a2ce564e5ca5d1b81f223de33e9a2d616e85de88f9cdae232",
      "P2:duong_phu:phu_mau:1": "030c35e8c23cb54d3783d1de963e07bcd8308b47d7abf51c10ed077ea5db1dc2",
      "P2:duong_phu:phuc_duc:1": "c452e60814e35dfa0af32571a55b3e5bec0fe9ec125a6fbe4c357103b6d5af35",
      "P2:duong_phu:dien_trach:1": "1d6b43392fa84b9cd5880b0c8cb3a58158531cae33e0a4031671dc7a8138cc6d",
      "P2:duong_phu:quan_loc:1": "41a00e8b62a5fd204c3e5468ae8389161b5aec3778731562e5ab26fdd7209a0a",
      "P2:duong_phu:no_boc:1": "a0539974e61020948dee5ed0c577f510906b70707ed631d82e665ef824f90e02",
      "P2:duong_phu:thien_di:1": "d8abca9b25209da3a2fa511c3c73b4d24f507f1e8f22d2cf97924cbd3425e62b",
      "P2:duong_phu:tat_ach:1": "626ce2e5905ea8031cdd07361033c0c3a9c2804d4dfba6e93dd75358bb2099f5",
      "P2:duong_phu:tai_bach:1": "45ee4ca6e0a29e3320b0ba22456c79c7b826c5f33900c600cef451e4e727bb2f",
      "P2:duong_phu:tu_tuc:1": "f452dde73dcf07c79e621821ff8d530258e5d383cd90642d9035dc3ecc8f0a98",
      "P2:duong_phu:phu_the:1": "bc4a18ed30bab98388745f6e23c7fbc63452e52c34305d1a0e7b69cbe759712b",
      "P2:duong_phu:huynh_de:1": "47ec07542276b00fe02e4d5b1014ac8909ae2d756d0fe01195ea5de4e02bf856",
      "P2:hoa_cai:menh:1": "e2bdeac8719fe0c051491256045c8e20d7b05eeec8751bdf851bd5dff7923ab8",
      "P2:hoa_cai:phu_mau:1": "84354f2173e0dcf546d6efcdc2a914630736cb3cf1bd35ff704df3fb88eea343",
      "P2:hoa_cai:phuc_duc:1": "976146900b7ddb7757ae8a40e0ed791b9d14b2151f4cfc050ac350b48a8c485b",
      "P2:hoa_cai:dien_trach:1": "16c9cceb12ddc7ef78621162f93981ab201566a4d9694ed1d9ef9ece029cfd84",
      "P2:hoa_cai:quan_loc:1": "7f8632bd3e01c957681310ff15bac1469c56f0be619cc1f9db4e8e8104a945e3",
      "P2:hoa_cai:no_boc:1": "2c38f8d57de589d618eef517d96bc77d084dfbea4e8467bdd94d0e7b5d53ac01",
      "P2:hoa_cai:thien_di:1": "2ddf5f2fc052e7bc474c06714f256be3d579cd8388905d21162ab78243e695d6",
      "P2:hoa_cai:tat_ach:1": "781aa12c8aa72f95c6cecf0acb3ab35a20498d93c5280e1b43e810dd6c9f72df"
    },
    "contentDigests": {
      "P2:loc_ton:menh:1": "cb15ec9991b2a391104f40ecad0762fdae24720d7401f6a392c205847b261081",
      "P2:loc_ton:phu_the:1": "83e4e37e86c9f5b5d60ff756c178204757cd24c32282bbe5c0bccc085a7dd65e",
      "P2:loc_ton:huynh_de:1": "9ddf4ac331fed5f32655f46976ca4fca0744520debd897379ecbb273a180bbd1",
      "P2:kinh_duong:menh:1": "f4d57be7f004ba7e8e52a48e839c7336b14723252752479442d25cfb06ac1745",
      "P2:kinh_duong:phu_mau:1": "c3a6cb8f0cd01f5b2e433341f992b2300591fba0594ddbcb9c7194613cb55d7e",
      "P2:kinh_duong:tu_tuc:1": "bce2500d145ec322d9d2ef46c962c6a0b861ec858cad25e29c56915bf2004685",
      "P2:kinh_duong:huynh_de:1": "ec052b8c8715aa225f1b8d4e4eeaf07304d6e28858bf166e0dc1997872e6b95d",
      "P2:da_la:tu_tuc:1": "5c56ee1f857ba93ee12afd30d9c46f85bb4e20cabcd98f5d88034b9b757cbedb",
      "P2:da_la:huynh_de:1": "4b232a4affb8a6525c580190e80944bde95f20debb3ec74ab7d02aa8ecdc4898",
      "P2:hoa_tinh:menh:1": "f2b76f30e6ab5fc9b6e3af5ae0bb5f7c4627ab07f0b3c30955677e6658f0969b",
      "P2:hoa_tinh:quan_loc:1": "23b19ba4ae229ec4aff873b6edb550df240bc59f14d5891ff310b171527c11ac",
      "P2:hoa_tinh:no_boc:1": "7be9b49f1520f24d09174a87767819ababef3469df77903f8aaa2b871ed6a2e3",
      "P2:hoa_tinh:tat_ach:1": "75af2c64734e6c33f0656d88ca2a53bbc60943ae45dad7d9d8acf6070fcbf0ff",
      "P2:hoa_tinh:tai_bach:1": "3028caf51544dd79560d1be19dc987ec5b130cce751421b2fe25962dc5df7689",
      "P2:hoa_tinh:tu_tuc:1": "310be973966a34dcbd9f9355543ad41d2a5ae2c450140661dc86ffe013597539",
      "P2:hoa_tinh:phu_the:1": "0eb4b7829bfb01b26df7306b89d695e84c823c9176d7a1b5c80fa9d264a2319b",
      "P2:hoa_tinh:huynh_de:1": "a7ee7946527e7fea9a01ff58e7ea6592046d5ab7678844f7e8844f91a2b8b089",
      "P2:linh_tinh:menh:1": "0d67c5ca85ccd9211d78d6f78c865c70282352293b617ad3b6977f050b0f5933",
      "P2:linh_tinh:dien_trach:1": "792e2e86d01ad4e0de0d7b7b4bb014fa352c99dd0838dd56eedff75b1605c06d",
      "P2:linh_tinh:quan_loc:1": "a3ab53eb3fccca7d720f25b2f8591cee51db95789cd5019198353ebdbf812d33",
      "P2:linh_tinh:no_boc:1": "6e24d226a50665da364e1cc09de2f3bee4642f24006e4437fba935319e6716cd",
      "P2:linh_tinh:tat_ach:1": "db58ff1c7896e711ac692e9e31aebe6b43e461be3c92c70188f4c51170536667",
      "P2:linh_tinh:tai_bach:1": "f37760651425bdba7c3e3e36e0f8ef7f9310acce3083d81188b8b28c22af6f9b",
      "P2:linh_tinh:tu_tuc:1": "0f1bacff693ff4daffa063e5f49f3d43d619132331ee8c9ee7e2ca118472ef2f",
      "P2:linh_tinh:phu_the:1": "0329514283c088bab1fafc0eef26b3576c78023bb9a808ebb9c08151290e4b95",
      "P2:linh_tinh:huynh_de:1": "9ebdd8c76053d381e51f95a7e79f300d7bac4ca150f4d755c52f8f011c9e8dda",
      "P2:dia_khong:menh:1": "3d7c6e253469bdf68904e5d5df8c8968e2c6b295e7ada93e76531727e0115633",
      "P2:dia_khong:phu_mau:1": "4987a44a1191d916c0baae76fdd32676106ecae7d4d8a3766634201bdfff6048",
      "P2:dia_khong:phuc_duc:1": "26226f46965abbe73d86eadb0eb72bd0201e39b128fcbe0b4a2eb076ccf7afea",
      "P2:dia_khong:tai_bach:1": "0d326229b90db3e4566c75b9b8154d7bd14442becd2b939a57617e879c8c3129",
      "P2:dia_khong:tu_tuc:1": "6c2b86b5c65948cb445c64610d9094ea29bf510359669460e26f8226e185e313",
      "P2:dia_khong:phu_the:1": "b76d02937b949760993100f8399246ba7eff2701b698147a1d99f5b8744bbc05",
      "P2:dia_kiep:phu_mau:1": "8936d3609b2b81a6802ddd86cec13915016b35078d7132149693b60bed374bae",
      "P2:dia_kiep:phuc_duc:1": "f5ef6897fef7181a4e3561ac7bf86786c387b24ab7d535f51b6e0b38f0801c62",
      "P2:dia_kiep:tai_bach:1": "48982119aaaa886a3910f6b430b19e32adae5832c0581d3b6e514a5c27a3c40d",
      "P2:dia_kiep:tu_tuc:1": "2e60a91e258c69f7bf6046f4c49aea5b8315c6d05679f684450929a630cf7f54",
      "P2:dia_kiep:phu_the:1": "6a096dcb758b2452517c64887fe6184b48463435ee1a75011ffa58c777374415",
      "P2:van_xuong:menh:1": "1f451e3ed63944ae065111e28ede1bb90da990c130c0d3f1c6469a059c233791",
      "P2:van_xuong:phu_mau:1": "2b571b917b029fc15b685be3c1cbfe299d097b71822f1d149a6fc96944bb97f7",
      "P2:van_xuong:phuc_duc:1": "1db886808077e7ec1092f49d7486ed825dc9b5e20a06350a29507b4de9ed327a",
      "P2:van_xuong:quan_loc:1": "5e62ad11bdc8b97b43ca51961de671c1466d8df911ab1491687994ef91eee487",
      "P2:van_xuong:no_boc:1": "7dfda0585e311b40a3a673a84f4145a0004d7e8f661b61de3d8bb34e71ed9431",
      "P2:van_xuong:tai_bach:1": "bde4734a20fe55698c364c406d08b3c8ea2a983836f1d8db6b9736aa710b936c",
      "P2:van_xuong:tu_tuc:1": "e40fe313bc95df8d4984069b9d33e33c846ae86aa565d409e2fba12278f18ca9",
      "P2:van_xuong:phu_the:1": "a7d64c9c7b417d304acead78f27c0c2f75a4a2310aa76add0a1b0fa7e5131e36",
      "P2:van_khuc:menh:1": "7abe7a30ea000022ddda1a71bd3bc20a345ced7e6a3b0d8ab168a2e7db1bb7b3",
      "P2:van_khuc:phuc_duc:1": "a86be6a3bbf8c7400b70dfb5c85faff71143c58e00c929b6bfb7e0ea52e9e738",
      "P2:van_khuc:dien_trach:1": "b85a4a7a378268e0e7a6b24d5299a33ccd7202278e90481296cf1f03419e6630",
      "P2:van_khuc:tat_ach:1": "c1272afe334dbaeba3dfc365acd0047ec81de1bdc2eebe12533ed9cbc01aee8d",
      "P2:van_khuc:tai_bach:1": "2e0ad28d15fd2d31d2378f9c00f85a17b98c8f858e1bdb3cd68597cab4813a25",
      "P2:van_khuc:tu_tuc:1": "634270f21b443f79e45dcd4f0850dc3f22cc8ec50f84fb74bc43675982cc69c8",
      "P2:van_khuc:phu_the:1": "c8633ac763e16932f7545b892ecfe31e084efc7145978a3831c5b23b60ad44bd",
      "P2:thien_ma:menh:1": "b6572558c610221b220d77822450cba500f6ab79653170c406fde2e6fe435fae",
      "P2:thien_ma:phu_mau:1": "6cf80081641e106ca58d65dab1d03b0c7efea9b70258ecb5ec6236252a7256cc",
      "P2:thien_ma:phuc_duc:1": "d802e191f4b59e4f620ed99fe9cadf39d8c118a6d0dcdb21b7b414147815ed50",
      "P2:thien_ma:dien_trach:1": "2e102721ecec9139f182d595ecadd009416231647204afdab3a547cd453390db",
      "P2:thien_ma:quan_loc:1": "be47f387c0fda7aacf8b7108d3962250cc1b40cf2d0d030bc2ec0dc6c1850f94",
      "P2:thien_ma:no_boc:1": "aaf039cbeb9fcf2b99b8f389e24101b6a0a1bfe6f08af88118b25c43ba951181",
      "P2:thien_ma:thien_di:1": "525bd85d4f7887aa7a31baadb578feffd6eb2dd483b4e91b7d4fd4a8dd093589",
      "P2:thien_ma:tat_ach:1": "9f89476de413b8a92c4dad19fdb148e88594dd0361ad2d3fb2cc2c559a4a1e30",
      "P2:thien_ma:tai_bach:1": "24171bc9426314deeec91169b52e4ec83fa158c304bfc3ef4d6e860db76efc16",
      "P2:thien_ma:tu_tuc:1": "fccb6c02791d0badcccded1935667344b780962a346621933ab3a8ab4b818fc7",
      "P2:thien_ma:phu_the:1": "49db01d915e7a85e0e526535b5ac34e955a63a5d7af7ea5da0af18a313a71e78",
      "P2:thien_ma:huynh_de:1": "5395c40f3166c01b08069a49d6fa9f84e6a557372d34ee7659a7bed96af7a365",
      "P2:ta_phu:menh:1": "8d6d7696eaf8cee74ecdf3a93b8389a509f25e153fd9a8a6278fee7cf2a7acd2",
      "P2:ta_phu:phuc_duc:1": "302b5d9f1555f0660ef3448ab4abc2e05d3d4a73b275210c3c052352151b01ca",
      "P2:ta_phu:quan_loc:1": "09ee437f136048ca86af86a220d91d8f5666da334ff952d9ecee162c9b8a6ac1",
      "P2:ta_phu:no_boc:1": "b394b7a49aa0167233e4d8464688e3ec3fbc141f97c821b030d1efd297ee57b5",
      "P2:ta_phu:tu_tuc:1": "bc4ac067c39e64f06c81042e365e1283718afa2f1da5849d644cef3cb5234f7e",
      "P2:ta_phu:phu_the:1": "9d4370c501c7979ecad2cc79435968c70a1cd54e7e7ad7c3120a4f0a8311759f",
      "P2:huu_bat:menh:1": "c3e0e389fdf140117b8c87c8a4bfba0e8bb73d7f20bcf71d99737cfc6901e92e",
      "P2:huu_bat:dien_trach:1": "7c951d824895b4b2f3b478ddfcc4fd14371db76889d82e397044807a8ad26d7a",
      "P2:huu_bat:quan_loc:1": "a1cf8efdf8e722bdab45df906bfeb0c6b6c6e64eb6ac48c4b159787e4486740a",
      "P2:huu_bat:phu_the:1": "0682b0e13c00a2596cf4eeb0c6dfc777e4198da04c2420b46bb48633f0b56f83",
      "P2:quoc_an:menh:1": "555d3cf497d6925edac6bb728efca48893dc7eaf81256467cc91ae42e196af22",
      "P2:quoc_an:phu_mau:1": "a7b341c44571796bc4e2fc80276beb7bfad16322e97a55fccf542bf03183c872",
      "P2:quoc_an:phuc_duc:1": "2a515a80818b7a13ba5b4c525b33946176998e6fb93be68936209858b5426519",
      "P2:quoc_an:dien_trach:1": "fa03a9dbab95caf58b8ab02c9ff80eca9a613fcec07097395479b949f015297a",
      "P2:quoc_an:quan_loc:1": "e8680dc425bc9d84f85fb629aaf9897318aa89332ceb14042198ebfd6b4fd4ba",
      "P2:quoc_an:no_boc:1": "04dd80d17dc9a4524506885327f2fdbded83299138b4af40951ce8cfcd985681",
      "P2:quoc_an:thien_di:1": "acba28b2953d730a772795e6b9806b117bcaa3c6ad2233a1921953139e4fbbec",
      "P2:quoc_an:tat_ach:1": "9c1346d56eb5dc0626af3a31090eaa92e0c922cc49e54cdbc274538322cbd391",
      "P2:quoc_an:tai_bach:1": "cb516b8cae64422a5bc2a36f8212a181a1420110193093fd9e1f8dbe1e43e70b",
      "P2:quoc_an:tu_tuc:1": "32797d267c99715e9d174b93d8a5e926f61eeea009e9a8e789d463187b72e401",
      "P2:quoc_an:phu_the:1": "559cf080da1ff83ecc8a6626191b6fd5621afa952c5f503640d0c9a420790df2",
      "P2:quoc_an:huynh_de:1": "8a3153b051d8691f9510b1b2d7be81af97fefcd8a0caffc4b1af838480bbd7a4",
      "P2:thien_thuong:no_boc:1": "6ad0c0f6b5ab598a51a9b0fc3f4f1d2155f8a646a2dd94e88b0d9e67f3de486e",
      "P2:thien_su:tat_ach:1": "c37fbe2593dc696d6a35c0eab5cdbf2eca30a6c364ea5980e8c3f27b2f853d03",
      "P2:thien_tru:menh:1": "eaf2bd036e6377f03571ef0c483a773143bd9bc57c884d909a918ded85980cdd",
      "P2:thien_tru:phu_mau:1": "d9ffdae15a4a291867b0e0b49bbcc20c156a9384c5a377d26452a8a85f23baaf",
      "P2:thien_tru:phuc_duc:1": "237f1cf1b9fdedd406d4729e7ef3e8c0bfe2d98dd48b1cf3ba2336b598d3a4a1",
      "P2:thien_tru:dien_trach:1": "d02d8ccc027f10beef715620db4e573c86fb12a104f2e4afdb923368bad0c4e9",
      "P2:thien_tru:quan_loc:1": "90d476e01b0334182c355d9e55e5775166b22a83bc19f3047a4a8f29a38fa7f9",
      "P2:thien_tru:no_boc:1": "c7fdc851eac4e454861118d3367c347e555b7fbdb70cc4d06d279ba108df23ee",
      "P2:thien_tru:thien_di:1": "0994b16de2bb5a2ddb03ce7418b1072b7c16bc013be5c7114bde39998eed85f8",
      "P2:thien_tru:tat_ach:1": "f65461c46966a5339cf5e52323136f7ee7e611414170fd7d8c5ecff453dcb961",
      "P2:thien_tru:tai_bach:1": "09af41889ed30f321504456778b2a1b627635e9960c47bc1b2369a0077861b00",
      "P2:thien_tru:tu_tuc:1": "56c92626a6352acb673bbc9839f23433cbdf525d1ea98e75b2ae36951975d6af",
      "P2:thien_tru:phu_the:1": "d8871f63f837093629f38bad8711f6aa572fb058239220dafaff4e393d645e66",
      "P2:thien_tru:huynh_de:1": "e7bbca8802bcf2f1e4a6c77670e5bfaec9c46bdb200398bd4d65c8f1c3a9263b",
      "P2:thien_tho:menh:1": "c491377d753694cbe420ee75aa6bac47d9be1a29d60f588c5a482cb07b893e53",
      "P2:thien_tho:phu_mau:1": "42dd9c9df36d96926826c781d040b9f33cdfb46220aae56bb8eba76db9bb3d25",
      "P2:thien_tho:phuc_duc:1": "42136d0330878bbdb5ef36cfa6ed880e827c6bd83da2c95d3b6ebb2f721bdb35",
      "P2:thien_tho:dien_trach:1": "75ed82511139419c91e0113fd73124dfb138423f3f7dea0750c963dcad99ab1c",
      "P2:thien_tho:quan_loc:1": "0236bfacad158d3894d9cac1ab588900886cd8a4555c33de21c978ba03cff5d0",
      "P2:thien_tho:no_boc:1": "9e84b3971a014050191622d241c06d5d8c3c36987da88b7edb6aa4ef768ddb2d",
      "P2:thien_tho:thien_di:1": "5bc2ab1dfd758997112f0999ed1cb140d4196b1107b23ec9c4fa9519d7916cac",
      "P2:thien_tho:tat_ach:1": "743b6233d9a42b79b06c778167cdc8694cdecae627b736dad672ea3b53b19598",
      "P2:thien_tho:tai_bach:1": "61f348af880da5fb07649c7555cf1c5eab53c49a2ed6905e9229258b30e15982",
      "P2:thien_tho:tu_tuc:1": "bc92b3d4b231813b65cb6f157a79bf3d37a950c9136b9034469211e6093573de",
      "P2:thien_tho:phu_the:1": "5069e36bfb40abaeaf771d53048887bb9ebe46ffb3796c63feb3769e0cb7bbef",
      "P2:thien_tho:huynh_de:1": "cf0cd3e6f36e7f5a486a26c35c39bea2579c679be549fe6917c04ba6fd8b5315",
      "P2:dai_hao:menh:1": "740e11f420181f0a54db04901e27dc4be143d6d6e3acf522dda46f41ef026a87",
      "P2:dai_hao:phu_mau:1": "25ce88f2f4a47a5773a7a1d4f2a9d7b4f37521f6cad804f75d72a27dc143374a",
      "P2:dai_hao:quan_loc:1": "174b35ef20beac32e0e0d9f1311e78a3eaf31a7b07db66920059a7691294f63e",
      "P2:dai_hao:no_boc:1": "764a4ba7e2fe7e3846c9dcfe00ef12fead392ba6c81df2be86ba0929d6f10822",
      "P2:dai_hao:thien_di:1": "c711541ecffec56cb4a97e6d93912ec1ae00032f5387cfced5c1340b0100daed",
      "P2:dai_hao:tat_ach:1": "e5f2a9aa9fd18c08bce091d84232755dacee805299128c73a9e4866f08e4059e",
      "P2:dai_hao:tu_tuc:1": "503b08e7ec0a6e369773ef3501a3f0aced23c6418a0f6bb65878f18002e12934",
      "P2:dai_hao:huynh_de:1": "dc9f993c44d4dd2cf6377a4819d9388823ed71c57c1391675a574ec47c90cdbc",
      "P2:duong_phu:menh:1": "76a68cacaf007be33f356049accbef8c7591babd30e4bb2aeb42ee361ea18065",
      "P2:duong_phu:phu_mau:1": "e6c74b1646098af5568298476f953b0c4a6790eae566c9a1d0de6cc833b4c752",
      "P2:duong_phu:phuc_duc:1": "4d8aede5ca52621df14dcde57a9b39f2d0ac2891f20ab556465ac5a4b0e83053",
      "P2:duong_phu:dien_trach:1": "45d430472745447a31cc8b04b7a59c0473a2d165a796cafbc9c9e9987ffb0ca5",
      "P2:duong_phu:quan_loc:1": "56f282c0bef74e736b71857fe34a8902af62729d74a5616667c9cd2ed60bfdec",
      "P2:duong_phu:no_boc:1": "815992d432fa68d92c4519972b3d63d01a93d31d47fdebc82500ade2d73e0dbc",
      "P2:duong_phu:thien_di:1": "0008125668ae18925d08fa8360eaf55bed2d27bbb7a474f78bf316c2ab088a9b",
      "P2:duong_phu:tat_ach:1": "e65f45b5435d6a2b1fb39b696345ab7a2dbae53cc6987d560b05f7f020b4fe3e",
      "P2:duong_phu:tai_bach:1": "fde8cfa69d4a225d0770cce50738259c4e94eb2d85e6c184d83ffdc64f4d08ef",
      "P2:duong_phu:tu_tuc:1": "241c996fe0d655404745005982c99f485b9a60d89652e64d337b8c208f1d32be",
      "P2:duong_phu:phu_the:1": "28c82866c75067ffe4c31f14efa018a26f7c04e985c5e9a191f09ddabb2aed32",
      "P2:duong_phu:huynh_de:1": "9fd7bbd59cc19a744a7cc53d41ed76019b71df2c0090bf17d4608022f320919e",
      "P2:hoa_cai:menh:1": "9b29715056540f7be8c989b0daa5f46382ae0a2df100fc27a98634bc0a6fc563",
      "P2:hoa_cai:phu_mau:1": "948ebe57d00db167df98e11715fabb0c9091859cd4e9e1cdbd7cc950a7e665da",
      "P2:hoa_cai:phuc_duc:1": "7f8160b8af0d96ce6b80569923ad5222b2fbf553c86a7acf57ca6f1756e1c0ae",
      "P2:hoa_cai:dien_trach:1": "13186c2d81f67b1d710e6293db0f186f1b0c77a32d64142900ef7491a0703c50",
      "P2:hoa_cai:quan_loc:1": "ddd78b85baea56be90971719eeba2d97c62bcf08dcdf8fbebd690797c091f44a",
      "P2:hoa_cai:no_boc:1": "3a13b02c3377b8c6c4bab554af70d05f99d2749dce6f0b38f748d421f0cd4cd0",
      "P2:hoa_cai:thien_di:1": "7bcf5e9ccc3257f7ed4bf87e8157888748d711449547ed3a95f77780b261077c",
      "P2:hoa_cai:tat_ach:1": "bd85e1467fbf9a43d50804fd9add39c9697a868f1c15c03a3a4f2b9e3cf88331"
    }
  },
  {
    "cohortId": "supporting-levelc-rem-2",
    "cohort": "docs/engineering/release-preparation/supporting-levelc-rem-2/candidates.authored.json",
    "cohortSha256": "ad79fc4bfb3bf917cf464d29b138d8fb7b14208324352b9ae46f158712b5a257",
    "units": "docs/knowledge/research/v3-p2-supporting-levelc-rem-2/units.json",
    "unitsSha256": "89f1c3418a55ee7e055ce6caa30c0e3d8ec0de4aa02ed392733af9f917945047",
    "sourceFamily": "SUPPORTING_LEVEL_C_DERIVED",
    "unitIds": [
      "P2:hoa_cai:tai_bach:1",
      "P2:hoa_cai:tu_tuc:1",
      "P2:hoa_cai:phu_the:1",
      "P2:hoa_cai:huynh_de:1",
      "P2:thieu_duong:menh:1",
      "P2:thieu_duong:phu_mau:1",
      "P2:thieu_duong:phuc_duc:1",
      "P2:thieu_duong:dien_trach:1",
      "P2:thieu_duong:quan_loc:1",
      "P2:thieu_duong:no_boc:1",
      "P2:thieu_duong:thien_di:1",
      "P2:thieu_duong:tat_ach:1",
      "P2:thieu_duong:tai_bach:1",
      "P2:thieu_duong:tu_tuc:1",
      "P2:thieu_duong:phu_the:1",
      "P2:thieu_duong:huynh_de:1",
      "P2:tue_pha:menh:1",
      "P2:tue_pha:tat_ach:1",
      "P2:dieu_khach:menh:1",
      "P2:dieu_khach:phu_mau:1",
      "P2:dieu_khach:phuc_duc:1",
      "P2:dieu_khach:dien_trach:1",
      "P2:dieu_khach:quan_loc:1",
      "P2:dieu_khach:no_boc:1",
      "P2:dieu_khach:thien_di:1",
      "P2:dieu_khach:tat_ach:1",
      "P2:dieu_khach:tai_bach:1",
      "P2:dieu_khach:tu_tuc:1",
      "P2:dieu_khach:phu_the:1",
      "P2:dieu_khach:huynh_de:1",
      "P2:thien_hinh:menh:1",
      "P2:thien_hinh:phu_mau:1",
      "P2:thien_hinh:phuc_duc:1",
      "P2:thien_hinh:dien_trach:1",
      "P2:thien_hinh:quan_loc:1",
      "P2:thien_hinh:no_boc:1",
      "P2:thien_hinh:thien_di:1",
      "P2:thien_hinh:tat_ach:1",
      "P2:thien_hinh:tai_bach:1",
      "P2:thien_hinh:tu_tuc:1",
      "P2:thien_hinh:phu_the:1",
      "P2:thien_hinh:huynh_de:1",
      "P2:thien_dieu:menh:1",
      "P2:thien_dieu:phu_mau:1",
      "P2:thien_dieu:phuc_duc:1",
      "P2:thien_dieu:dien_trach:1",
      "P2:thien_dieu:quan_loc:1",
      "P2:thien_dieu:no_boc:1",
      "P2:thien_dieu:thien_di:1",
      "P2:thien_dieu:tat_ach:1",
      "P2:thien_dieu:tai_bach:1",
      "P2:thien_dieu:tu_tuc:1",
      "P2:thien_dieu:phu_the:1",
      "P2:thien_dieu:huynh_de:1",
      "P2:thien_hy:menh:1",
      "P2:thien_hy:phuc_duc:1",
      "P2:thien_hy:dien_trach:1",
      "P2:thien_hy:thien_di:1",
      "P2:thien_hy:tat_ach:1",
      "P2:thien_hy:phu_the:1",
      "P2:thien_hy:huynh_de:1",
      "P2:bac_si:menh:1",
      "P2:bac_si:tat_ach:1",
      "P2:luc_si:menh:1",
      "P2:luc_si:quan_loc:1",
      "P2:luc_si:tai_bach:1",
      "P2:thanh_long:menh:1",
      "P2:thanh_long:phuc_duc:1",
      "P2:thanh_long:dien_trach:1",
      "P2:thanh_long:tat_ach:1",
      "P2:thanh_long:phu_the:1",
      "P2:tau_thu:menh:1",
      "P2:tau_thu:phuc_duc:1",
      "P2:tau_thu:dien_trach:1",
      "P2:tau_thu:quan_loc:1",
      "P2:tau_thu:tat_ach:1",
      "P2:tau_thu:tu_tuc:1",
      "P2:phi_liem:menh:1",
      "P2:phi_liem:phuc_duc:1",
      "P2:phi_liem:tat_ach:1",
      "P2:phi_liem:tu_tuc:1",
      "P2:phi_liem:huynh_de:1",
      "P2:hi_than:menh:1",
      "P2:hi_than:phuc_duc:1",
      "P2:hi_than:tat_ach:1",
      "P2:hi_than:tu_tuc:1",
      "P2:phuc_binh:menh:1",
      "P2:phuc_binh:phuc_duc:1",
      "P2:phuc_binh:dien_trach:1",
      "P2:phuc_binh:quan_loc:1",
      "P2:phuc_binh:no_boc:1",
      "P2:phuc_binh:thien_di:1",
      "P2:phuc_binh:tat_ach:1",
      "P2:phuc_binh:tai_bach:1",
      "P2:phuc_binh:tu_tuc:1",
      "P2:phuc_binh:phu_the:1",
      "P2:phuc_binh:huynh_de:1",
      "P2:benh_phu:menh:1",
      "P2:benh_phu:phu_mau:1",
      "P2:benh_phu:phuc_duc:1",
      "P2:benh_phu:dien_trach:1",
      "P2:benh_phu:quan_loc:1",
      "P2:benh_phu:no_boc:1",
      "P2:benh_phu:thien_di:1",
      "P2:benh_phu:tat_ach:1",
      "P2:benh_phu:tai_bach:1",
      "P2:benh_phu:tu_tuc:1",
      "P2:benh_phu:phu_the:1",
      "P2:benh_phu:huynh_de:1",
      "P2:thien_y:menh:1",
      "P2:thien_y:phu_mau:1",
      "P2:thien_y:phuc_duc:1",
      "P2:thien_y:dien_trach:1",
      "P2:thien_y:quan_loc:1",
      "P2:thien_y:no_boc:1",
      "P2:thien_y:thien_di:1",
      "P2:thien_y:tat_ach:1",
      "P2:thien_y:tai_bach:1",
      "P2:thien_y:tu_tuc:1",
      "P2:thien_y:phu_the:1",
      "P2:thien_y:huynh_de:1",
      "P2:kiep_sat:phu_mau:1",
      "P2:kiep_sat:phuc_duc:1",
      "P2:kiep_sat:dien_trach:1",
      "P2:kiep_sat:quan_loc:1",
      "P2:kiep_sat:no_boc:1",
      "P2:kiep_sat:thien_di:1",
      "P2:kiep_sat:tai_bach:1",
      "P2:kiep_sat:tu_tuc:1",
      "P2:kiep_sat:phu_the:1",
      "P2:kiep_sat:huynh_de:1",
      "P2:van_tinh:menh:1",
      "P2:van_tinh:phu_mau:1",
      "P2:van_tinh:phuc_duc:1",
      "P2:van_tinh:dien_trach:1",
      "P2:van_tinh:quan_loc:1",
      "P2:van_tinh:no_boc:1",
      "P2:van_tinh:thien_di:1",
      "P2:van_tinh:tat_ach:1",
      "P2:van_tinh:tai_bach:1"
    ],
    "publicIdentities": {
      "P2:hoa_cai:tai_bach:1": [
        "hoa_cai",
        "tai_bach",
        [],
        "mixed"
      ],
      "P2:hoa_cai:tu_tuc:1": [
        "hoa_cai",
        "tu_tuc",
        [],
        "mixed"
      ],
      "P2:hoa_cai:phu_the:1": [
        "hoa_cai",
        "phu_the",
        [],
        "mixed"
      ],
      "P2:hoa_cai:huynh_de:1": [
        "hoa_cai",
        "huynh_de",
        [],
        "mixed"
      ],
      "P2:thieu_duong:menh:1": [
        "thieu_duong",
        "menh",
        [],
        "favourable"
      ],
      "P2:thieu_duong:phu_mau:1": [
        "thieu_duong",
        "phu_mau",
        [],
        "favourable"
      ],
      "P2:thieu_duong:phuc_duc:1": [
        "thieu_duong",
        "phuc_duc",
        [],
        "favourable"
      ],
      "P2:thieu_duong:dien_trach:1": [
        "thieu_duong",
        "dien_trach",
        [],
        "favourable"
      ],
      "P2:thieu_duong:quan_loc:1": [
        "thieu_duong",
        "quan_loc",
        [],
        "favourable"
      ],
      "P2:thieu_duong:no_boc:1": [
        "thieu_duong",
        "no_boc",
        [],
        "favourable"
      ],
      "P2:thieu_duong:thien_di:1": [
        "thieu_duong",
        "thien_di",
        [],
        "favourable"
      ],
      "P2:thieu_duong:tat_ach:1": [
        "thieu_duong",
        "tat_ach",
        [],
        "favourable"
      ],
      "P2:thieu_duong:tai_bach:1": [
        "thieu_duong",
        "tai_bach",
        [],
        "favourable"
      ],
      "P2:thieu_duong:tu_tuc:1": [
        "thieu_duong",
        "tu_tuc",
        [],
        "favourable"
      ],
      "P2:thieu_duong:phu_the:1": [
        "thieu_duong",
        "phu_the",
        [],
        "favourable"
      ],
      "P2:thieu_duong:huynh_de:1": [
        "thieu_duong",
        "huynh_de",
        [],
        "favourable"
      ],
      "P2:tue_pha:menh:1": [
        "tue_pha",
        "menh",
        [],
        "unfavourable"
      ],
      "P2:tue_pha:tat_ach:1": [
        "tue_pha",
        "tat_ach",
        [],
        "unfavourable"
      ],
      "P2:dieu_khach:menh:1": [
        "dieu_khach",
        "menh",
        [],
        "unfavourable"
      ],
      "P2:dieu_khach:phu_mau:1": [
        "dieu_khach",
        "phu_mau",
        [],
        "unfavourable"
      ],
      "P2:dieu_khach:phuc_duc:1": [
        "dieu_khach",
        "phuc_duc",
        [],
        "unfavourable"
      ],
      "P2:dieu_khach:dien_trach:1": [
        "dieu_khach",
        "dien_trach",
        [],
        "unfavourable"
      ],
      "P2:dieu_khach:quan_loc:1": [
        "dieu_khach",
        "quan_loc",
        [],
        "unfavourable"
      ],
      "P2:dieu_khach:no_boc:1": [
        "dieu_khach",
        "no_boc",
        [],
        "unfavourable"
      ],
      "P2:dieu_khach:thien_di:1": [
        "dieu_khach",
        "thien_di",
        [],
        "unfavourable"
      ],
      "P2:dieu_khach:tat_ach:1": [
        "dieu_khach",
        "tat_ach",
        [],
        "unfavourable"
      ],
      "P2:dieu_khach:tai_bach:1": [
        "dieu_khach",
        "tai_bach",
        [],
        "unfavourable"
      ],
      "P2:dieu_khach:tu_tuc:1": [
        "dieu_khach",
        "tu_tuc",
        [],
        "unfavourable"
      ],
      "P2:dieu_khach:phu_the:1": [
        "dieu_khach",
        "phu_the",
        [],
        "unfavourable"
      ],
      "P2:dieu_khach:huynh_de:1": [
        "dieu_khach",
        "huynh_de",
        [],
        "unfavourable"
      ],
      "P2:thien_hinh:menh:1": [
        "thien_hinh",
        "menh",
        [],
        "mixed"
      ],
      "P2:thien_hinh:phu_mau:1": [
        "thien_hinh",
        "phu_mau",
        [],
        "mixed"
      ],
      "P2:thien_hinh:phuc_duc:1": [
        "thien_hinh",
        "phuc_duc",
        [],
        "mixed"
      ],
      "P2:thien_hinh:dien_trach:1": [
        "thien_hinh",
        "dien_trach",
        [],
        "mixed"
      ],
      "P2:thien_hinh:quan_loc:1": [
        "thien_hinh",
        "quan_loc",
        [],
        "mixed"
      ],
      "P2:thien_hinh:no_boc:1": [
        "thien_hinh",
        "no_boc",
        [],
        "mixed"
      ],
      "P2:thien_hinh:thien_di:1": [
        "thien_hinh",
        "thien_di",
        [],
        "mixed"
      ],
      "P2:thien_hinh:tat_ach:1": [
        "thien_hinh",
        "tat_ach",
        [],
        "mixed"
      ],
      "P2:thien_hinh:tai_bach:1": [
        "thien_hinh",
        "tai_bach",
        [],
        "mixed"
      ],
      "P2:thien_hinh:tu_tuc:1": [
        "thien_hinh",
        "tu_tuc",
        [],
        "mixed"
      ],
      "P2:thien_hinh:phu_the:1": [
        "thien_hinh",
        "phu_the",
        [],
        "mixed"
      ],
      "P2:thien_hinh:huynh_de:1": [
        "thien_hinh",
        "huynh_de",
        [],
        "mixed"
      ],
      "P2:thien_dieu:menh:1": [
        "thien_dieu",
        "menh",
        [],
        "mixed"
      ],
      "P2:thien_dieu:phu_mau:1": [
        "thien_dieu",
        "phu_mau",
        [],
        "mixed"
      ],
      "P2:thien_dieu:phuc_duc:1": [
        "thien_dieu",
        "phuc_duc",
        [],
        "mixed"
      ],
      "P2:thien_dieu:dien_trach:1": [
        "thien_dieu",
        "dien_trach",
        [],
        "mixed"
      ],
      "P2:thien_dieu:quan_loc:1": [
        "thien_dieu",
        "quan_loc",
        [],
        "mixed"
      ],
      "P2:thien_dieu:no_boc:1": [
        "thien_dieu",
        "no_boc",
        [],
        "mixed"
      ],
      "P2:thien_dieu:thien_di:1": [
        "thien_dieu",
        "thien_di",
        [],
        "mixed"
      ],
      "P2:thien_dieu:tat_ach:1": [
        "thien_dieu",
        "tat_ach",
        [],
        "mixed"
      ],
      "P2:thien_dieu:tai_bach:1": [
        "thien_dieu",
        "tai_bach",
        [],
        "mixed"
      ],
      "P2:thien_dieu:tu_tuc:1": [
        "thien_dieu",
        "tu_tuc",
        [],
        "mixed"
      ],
      "P2:thien_dieu:phu_the:1": [
        "thien_dieu",
        "phu_the",
        [],
        "mixed"
      ],
      "P2:thien_dieu:huynh_de:1": [
        "thien_dieu",
        "huynh_de",
        [],
        "mixed"
      ],
      "P2:thien_hy:menh:1": [
        "thien_hy",
        "menh",
        [],
        "favourable"
      ],
      "P2:thien_hy:phuc_duc:1": [
        "thien_hy",
        "phuc_duc",
        [],
        "favourable"
      ],
      "P2:thien_hy:dien_trach:1": [
        "thien_hy",
        "dien_trach",
        [],
        "favourable"
      ],
      "P2:thien_hy:thien_di:1": [
        "thien_hy",
        "thien_di",
        [],
        "favourable"
      ],
      "P2:thien_hy:tat_ach:1": [
        "thien_hy",
        "tat_ach",
        [],
        "favourable"
      ],
      "P2:thien_hy:phu_the:1": [
        "thien_hy",
        "phu_the",
        [],
        "favourable"
      ],
      "P2:thien_hy:huynh_de:1": [
        "thien_hy",
        "huynh_de",
        [],
        "favourable"
      ],
      "P2:bac_si:menh:1": [
        "bac_si",
        "menh",
        [],
        "favourable"
      ],
      "P2:bac_si:tat_ach:1": [
        "bac_si",
        "tat_ach",
        [],
        "favourable"
      ],
      "P2:luc_si:menh:1": [
        "luc_si",
        "menh",
        [],
        "favourable"
      ],
      "P2:luc_si:quan_loc:1": [
        "luc_si",
        "quan_loc",
        [],
        "favourable"
      ],
      "P2:luc_si:tai_bach:1": [
        "luc_si",
        "tai_bach",
        [],
        "favourable"
      ],
      "P2:thanh_long:menh:1": [
        "thanh_long",
        "menh",
        [],
        "favourable"
      ],
      "P2:thanh_long:phuc_duc:1": [
        "thanh_long",
        "phuc_duc",
        [],
        "favourable"
      ],
      "P2:thanh_long:dien_trach:1": [
        "thanh_long",
        "dien_trach",
        [],
        "favourable"
      ],
      "P2:thanh_long:tat_ach:1": [
        "thanh_long",
        "tat_ach",
        [],
        "favourable"
      ],
      "P2:thanh_long:phu_the:1": [
        "thanh_long",
        "phu_the",
        [],
        "favourable"
      ],
      "P2:tau_thu:menh:1": [
        "tau_thu",
        "menh",
        [],
        "favourable"
      ],
      "P2:tau_thu:phuc_duc:1": [
        "tau_thu",
        "phuc_duc",
        [],
        "favourable"
      ],
      "P2:tau_thu:dien_trach:1": [
        "tau_thu",
        "dien_trach",
        [],
        "favourable"
      ],
      "P2:tau_thu:quan_loc:1": [
        "tau_thu",
        "quan_loc",
        [],
        "favourable"
      ],
      "P2:tau_thu:tat_ach:1": [
        "tau_thu",
        "tat_ach",
        [],
        "favourable"
      ],
      "P2:tau_thu:tu_tuc:1": [
        "tau_thu",
        "tu_tuc",
        [],
        "favourable"
      ],
      "P2:phi_liem:menh:1": [
        "phi_liem",
        "menh",
        [],
        "unfavourable"
      ],
      "P2:phi_liem:phuc_duc:1": [
        "phi_liem",
        "phuc_duc",
        [],
        "unfavourable"
      ],
      "P2:phi_liem:tat_ach:1": [
        "phi_liem",
        "tat_ach",
        [],
        "unfavourable"
      ],
      "P2:phi_liem:tu_tuc:1": [
        "phi_liem",
        "tu_tuc",
        [],
        "unfavourable"
      ],
      "P2:phi_liem:huynh_de:1": [
        "phi_liem",
        "huynh_de",
        [],
        "unfavourable"
      ],
      "P2:hi_than:menh:1": [
        "hi_than",
        "menh",
        [],
        "favourable"
      ],
      "P2:hi_than:phuc_duc:1": [
        "hi_than",
        "phuc_duc",
        [],
        "favourable"
      ],
      "P2:hi_than:tat_ach:1": [
        "hi_than",
        "tat_ach",
        [],
        "favourable"
      ],
      "P2:hi_than:tu_tuc:1": [
        "hi_than",
        "tu_tuc",
        [],
        "favourable"
      ],
      "P2:phuc_binh:menh:1": [
        "phuc_binh",
        "menh",
        [],
        "unfavourable"
      ],
      "P2:phuc_binh:phuc_duc:1": [
        "phuc_binh",
        "phuc_duc",
        [],
        "unfavourable"
      ],
      "P2:phuc_binh:dien_trach:1": [
        "phuc_binh",
        "dien_trach",
        [],
        "unfavourable"
      ],
      "P2:phuc_binh:quan_loc:1": [
        "phuc_binh",
        "quan_loc",
        [],
        "unfavourable"
      ],
      "P2:phuc_binh:no_boc:1": [
        "phuc_binh",
        "no_boc",
        [],
        "unfavourable"
      ],
      "P2:phuc_binh:thien_di:1": [
        "phuc_binh",
        "thien_di",
        [],
        "unfavourable"
      ],
      "P2:phuc_binh:tat_ach:1": [
        "phuc_binh",
        "tat_ach",
        [],
        "unfavourable"
      ],
      "P2:phuc_binh:tai_bach:1": [
        "phuc_binh",
        "tai_bach",
        [],
        "unfavourable"
      ],
      "P2:phuc_binh:tu_tuc:1": [
        "phuc_binh",
        "tu_tuc",
        [],
        "unfavourable"
      ],
      "P2:phuc_binh:phu_the:1": [
        "phuc_binh",
        "phu_the",
        [],
        "unfavourable"
      ],
      "P2:phuc_binh:huynh_de:1": [
        "phuc_binh",
        "huynh_de",
        [],
        "unfavourable"
      ],
      "P2:benh_phu:menh:1": [
        "benh_phu",
        "menh",
        [],
        "unfavourable"
      ],
      "P2:benh_phu:phu_mau:1": [
        "benh_phu",
        "phu_mau",
        [],
        "unfavourable"
      ],
      "P2:benh_phu:phuc_duc:1": [
        "benh_phu",
        "phuc_duc",
        [],
        "unfavourable"
      ],
      "P2:benh_phu:dien_trach:1": [
        "benh_phu",
        "dien_trach",
        [],
        "unfavourable"
      ],
      "P2:benh_phu:quan_loc:1": [
        "benh_phu",
        "quan_loc",
        [],
        "unfavourable"
      ],
      "P2:benh_phu:no_boc:1": [
        "benh_phu",
        "no_boc",
        [],
        "unfavourable"
      ],
      "P2:benh_phu:thien_di:1": [
        "benh_phu",
        "thien_di",
        [],
        "unfavourable"
      ],
      "P2:benh_phu:tat_ach:1": [
        "benh_phu",
        "tat_ach",
        [],
        "unfavourable"
      ],
      "P2:benh_phu:tai_bach:1": [
        "benh_phu",
        "tai_bach",
        [],
        "unfavourable"
      ],
      "P2:benh_phu:tu_tuc:1": [
        "benh_phu",
        "tu_tuc",
        [],
        "unfavourable"
      ],
      "P2:benh_phu:phu_the:1": [
        "benh_phu",
        "phu_the",
        [],
        "unfavourable"
      ],
      "P2:benh_phu:huynh_de:1": [
        "benh_phu",
        "huynh_de",
        [],
        "unfavourable"
      ],
      "P2:thien_y:menh:1": [
        "thien_y",
        "menh",
        [],
        "favourable"
      ],
      "P2:thien_y:phu_mau:1": [
        "thien_y",
        "phu_mau",
        [],
        "favourable"
      ],
      "P2:thien_y:phuc_duc:1": [
        "thien_y",
        "phuc_duc",
        [],
        "favourable"
      ],
      "P2:thien_y:dien_trach:1": [
        "thien_y",
        "dien_trach",
        [],
        "favourable"
      ],
      "P2:thien_y:quan_loc:1": [
        "thien_y",
        "quan_loc",
        [],
        "favourable"
      ],
      "P2:thien_y:no_boc:1": [
        "thien_y",
        "no_boc",
        [],
        "favourable"
      ],
      "P2:thien_y:thien_di:1": [
        "thien_y",
        "thien_di",
        [],
        "favourable"
      ],
      "P2:thien_y:tat_ach:1": [
        "thien_y",
        "tat_ach",
        [],
        "favourable"
      ],
      "P2:thien_y:tai_bach:1": [
        "thien_y",
        "tai_bach",
        [],
        "favourable"
      ],
      "P2:thien_y:tu_tuc:1": [
        "thien_y",
        "tu_tuc",
        [],
        "favourable"
      ],
      "P2:thien_y:phu_the:1": [
        "thien_y",
        "phu_the",
        [],
        "favourable"
      ],
      "P2:thien_y:huynh_de:1": [
        "thien_y",
        "huynh_de",
        [],
        "favourable"
      ],
      "P2:kiep_sat:phu_mau:1": [
        "kiep_sat",
        "phu_mau",
        [],
        "unfavourable"
      ],
      "P2:kiep_sat:phuc_duc:1": [
        "kiep_sat",
        "phuc_duc",
        [],
        "unfavourable"
      ],
      "P2:kiep_sat:dien_trach:1": [
        "kiep_sat",
        "dien_trach",
        [],
        "unfavourable"
      ],
      "P2:kiep_sat:quan_loc:1": [
        "kiep_sat",
        "quan_loc",
        [],
        "unfavourable"
      ],
      "P2:kiep_sat:no_boc:1": [
        "kiep_sat",
        "no_boc",
        [],
        "unfavourable"
      ],
      "P2:kiep_sat:thien_di:1": [
        "kiep_sat",
        "thien_di",
        [],
        "unfavourable"
      ],
      "P2:kiep_sat:tai_bach:1": [
        "kiep_sat",
        "tai_bach",
        [],
        "unfavourable"
      ],
      "P2:kiep_sat:tu_tuc:1": [
        "kiep_sat",
        "tu_tuc",
        [],
        "unfavourable"
      ],
      "P2:kiep_sat:phu_the:1": [
        "kiep_sat",
        "phu_the",
        [],
        "unfavourable"
      ],
      "P2:kiep_sat:huynh_de:1": [
        "kiep_sat",
        "huynh_de",
        [],
        "unfavourable"
      ],
      "P2:van_tinh:menh:1": [
        "van_tinh",
        "menh",
        [],
        "favourable"
      ],
      "P2:van_tinh:phu_mau:1": [
        "van_tinh",
        "phu_mau",
        [],
        "favourable"
      ],
      "P2:van_tinh:phuc_duc:1": [
        "van_tinh",
        "phuc_duc",
        [],
        "favourable"
      ],
      "P2:van_tinh:dien_trach:1": [
        "van_tinh",
        "dien_trach",
        [],
        "favourable"
      ],
      "P2:van_tinh:quan_loc:1": [
        "van_tinh",
        "quan_loc",
        [],
        "favourable"
      ],
      "P2:van_tinh:no_boc:1": [
        "van_tinh",
        "no_boc",
        [],
        "favourable"
      ],
      "P2:van_tinh:thien_di:1": [
        "van_tinh",
        "thien_di",
        [],
        "favourable"
      ],
      "P2:van_tinh:tat_ach:1": [
        "van_tinh",
        "tat_ach",
        [],
        "favourable"
      ],
      "P2:van_tinh:tai_bach:1": [
        "van_tinh",
        "tai_bach",
        [],
        "favourable"
      ]
    },
    "definitions": {
      "P2:hoa_cai:tai_bach:1": "62894d8c4e241632cf3b5184ff6094879929be1bd3b9c82ec97cb79cfb0e91fe",
      "P2:hoa_cai:tu_tuc:1": "92d3be661dda90ee76fd00b0aa5bf05c23dfd65865480395de26e81f776165b7",
      "P2:hoa_cai:phu_the:1": "89731da43ed09f91e1c51db44edffe867d3c1d42d005db5982ed83fc0333737c",
      "P2:hoa_cai:huynh_de:1": "9b824464246d71464997d4a2efc918981e4e54cd6365a62bf7667b4b004e75e9",
      "P2:thieu_duong:menh:1": "3451e4a82647afa7ddfa82788b2d90d70548457966514d282fe42504692b6da9",
      "P2:thieu_duong:phu_mau:1": "a0350e1b124dc9c445a19215bbb407a35db2f80e3acd52b394e3568b3f3dfb34",
      "P2:thieu_duong:phuc_duc:1": "b0d8fe1e578dd4f7ac735e9518da753c08900efe4bb8c519e57d89e26ca26e2a",
      "P2:thieu_duong:dien_trach:1": "f2187182100d4f0e8962e351fe3a0c3d42f019d369224d825d7bafbc4fa4d723",
      "P2:thieu_duong:quan_loc:1": "df72714dce6b3aadfe184bb52f808bfd33d5686703ec5e9e0dcef2ef5be22edd",
      "P2:thieu_duong:no_boc:1": "0cf5d9d12e59e4052dc796150ea93cd9d86e69f5a850c953bd5965787a89403f",
      "P2:thieu_duong:thien_di:1": "7899ed6a47d3aa78fd465c557f68313eb41ae23a1c024b3eb53470ea1db329b3",
      "P2:thieu_duong:tat_ach:1": "98e8df118ae04c1d5bf614060944753b6d692089e52ee215daa49a0c11327438",
      "P2:thieu_duong:tai_bach:1": "89441b9ef603c674a2c3bdf2dbdd71ee8573e7a37ea0d0ad6f19f0a7369316a0",
      "P2:thieu_duong:tu_tuc:1": "50224649aec4c48864b2db6358ec46eb012aeedb7d985549c4fa0b8017b00862",
      "P2:thieu_duong:phu_the:1": "4f88381f8fefd6a927f531dcfbd3029c372fabf4fc61ef0d402f1c85446b27eb",
      "P2:thieu_duong:huynh_de:1": "774c6884b44ef9f05e67f0625e91f567039cd18121f6ddaf75cd77718888d579",
      "P2:tue_pha:menh:1": "22c1f0217d381a34432d270c1e47d182acaae88bcfbfb3c1c778b14bfcbc8ab1",
      "P2:tue_pha:tat_ach:1": "73376ad7690359056ff1b49018536826d7ea96044de300a805aff6b82e7a74b0",
      "P2:dieu_khach:menh:1": "78881a478feadbaf714666c61748f47e525ec8c5a5c0a9c51b14dfabacef3c73",
      "P2:dieu_khach:phu_mau:1": "1f6204600efefc39b26202e5b361fa949446a312ddff01ab3de5036b2a3b2339",
      "P2:dieu_khach:phuc_duc:1": "d02b18886c8db074e3d38b50861911f9e495c76b4a2d7f14f5c46d0b2621c10f",
      "P2:dieu_khach:dien_trach:1": "c20aff42c3651150d200b70a23b33f4f93cc48c766f6af8a2d0203859748ec69",
      "P2:dieu_khach:quan_loc:1": "aed97f4df78e0721e76364ffcca4172776eaccc821c80fa42a27294a2ece4376",
      "P2:dieu_khach:no_boc:1": "094eaac43eb3f1ce28dda1a676c8835e2ffd8687aeaa1a36ffb7caefb774c66b",
      "P2:dieu_khach:thien_di:1": "838c2bae059dc209ca90f2f776c7a7c274a0b278407975e001ffc34b20882f65",
      "P2:dieu_khach:tat_ach:1": "2a46cd7f43251ac3e4d6b2bc7f1b75470272ada3e818a1e1d054d7ffed20f667",
      "P2:dieu_khach:tai_bach:1": "9410ad8a073cf5f7d1be96323d5539f2f8a697dd9e4e14d5bb826cc385135ecc",
      "P2:dieu_khach:tu_tuc:1": "fc83b7dbdda705b1a2acce6e39761361af89ea699f78f04a1915d799fc9506ca",
      "P2:dieu_khach:phu_the:1": "737693a017f78c734d44a0a7b3a5e472180876d7f2833223a78ddb7169c477fb",
      "P2:dieu_khach:huynh_de:1": "db5c3f341938914d13f71ef7425b23666de8eb834e69bbc83ac336af4ca15179",
      "P2:thien_hinh:menh:1": "8744b6a744783e4cdf2210574463ef6a04cbc14013df9fbd041478cbddffcc0e",
      "P2:thien_hinh:phu_mau:1": "2d0ec2a542e2975c77c20e0c82a6c646d3ea6898c05d51667b199aa52049b562",
      "P2:thien_hinh:phuc_duc:1": "31a42feff03964a56f35f32839ad1448c056f488b557aeabd13d9ad64d029589",
      "P2:thien_hinh:dien_trach:1": "de6e003ed5b6226a9544b889e30f39f31b682424a21ce10be12492bbe7502ed0",
      "P2:thien_hinh:quan_loc:1": "52fbc9809e98c424b3952d9fc2f3d4fda925672e2e8de6ab4baaef62bb88dc59",
      "P2:thien_hinh:no_boc:1": "eaf4eb80a97220b95e56fe81b896bd9589ee937a58bc712c333022a5d6c715f1",
      "P2:thien_hinh:thien_di:1": "7aca478c98ee0c93a892a8810a62addba5f49e0fc566acc4dfe1e45fc79b1838",
      "P2:thien_hinh:tat_ach:1": "804dfe150a0ea7153033f25b1d6555ba6b69b6b058a93fab6ed7628ec65ecb69",
      "P2:thien_hinh:tai_bach:1": "9d0b2fff16f760ecb3de7c3af10cf0715e2eeeda74025623bb279bf5b69ede63",
      "P2:thien_hinh:tu_tuc:1": "d9d734a36d3272cae193711c7ea8477005d6855c365f0e73be9ecd01a4ee38ee",
      "P2:thien_hinh:phu_the:1": "6aa971cfe2c1b54df518d25d9c06aaae28808291c82b6a48827afb7dc28acf11",
      "P2:thien_hinh:huynh_de:1": "e467416b5119b1ed337e3b9976fed73a2773af5588d2a8055105135009497ead",
      "P2:thien_dieu:menh:1": "289cacdd990cb1f231f133ed6b1b1bf37433df36e54cdf1fffc3f33b3b42cc1d",
      "P2:thien_dieu:phu_mau:1": "72300911eb73454dec14f15a6e0c496cd10ac683bc7833efbe35cc4218f3bce4",
      "P2:thien_dieu:phuc_duc:1": "6099e2f68c2a8f5a8d8e2efb9ab8d554c9ee3ff221ac932be19cf85cca88266a",
      "P2:thien_dieu:dien_trach:1": "47b306679035a95d1b2313bf6b5156d93e4f0dd6155bf757d1d62d0ecdee6cde",
      "P2:thien_dieu:quan_loc:1": "50f81780efb323d475546aaf8f8cfe96b7ce9cda4c63c188a62958e4d975f645",
      "P2:thien_dieu:no_boc:1": "bf435a605081204986fb7c80e56feafb3ca94357ce1c029e50830310e643415c",
      "P2:thien_dieu:thien_di:1": "c633d9943adf82fee05426fc4a8b38d303dab53d75ff39c89c36f34419bed0e5",
      "P2:thien_dieu:tat_ach:1": "886cf336236fb782018cc0a49806ede44f79b009b0fc435a84aac7893fdabcdf",
      "P2:thien_dieu:tai_bach:1": "0791d19d251eab8c92253c1ef03feb0477eef4b8d1cd0d2a3901eca30b2020a2",
      "P2:thien_dieu:tu_tuc:1": "12b4d54ec81decc9d0c50c52459dc8f07d58f0ac032c5a73d3ff3f58ff08b0b5",
      "P2:thien_dieu:phu_the:1": "238f6de558ae0ba8121d0bbb4079d951fbe45307a3ac6ce29f55b45242c4e89a",
      "P2:thien_dieu:huynh_de:1": "8ff5a5a0461b42d2e3702256793e90b7584b9aefc9a56f13e494161ee631683b",
      "P2:thien_hy:menh:1": "0cfa4c6e22f246ea186f64219e23821214d0169e32370aa2f7de6a75a51f7193",
      "P2:thien_hy:phuc_duc:1": "42c823b10d056ce299ebc65328aef6b43a384b932fbe6740d96021ad56e5c165",
      "P2:thien_hy:dien_trach:1": "921c61c47e4ce88f7f99b972e4da682490eaa9bba816cf666b84e6432ebdbeb6",
      "P2:thien_hy:thien_di:1": "f7a142d1bc709015c69aa7f3587cf882686e25ab7b553df33e54d0879bb249dc",
      "P2:thien_hy:tat_ach:1": "c66340b1d9e94eaee3b324c22aa8d1c5fd09e15d99496987683a0e69458661fa",
      "P2:thien_hy:phu_the:1": "124401cc43ebfac133f19f32110619f42161add330751fe80674fafca612613c",
      "P2:thien_hy:huynh_de:1": "accbd2b676a289ec960ffd363a4eb6d42eef9755e862bdca5d192cfeff3207bf",
      "P2:bac_si:menh:1": "d03c14ed544fbbfdddadfdaa91d739a3bb6bfa031df408a7ca11cde72752da7e",
      "P2:bac_si:tat_ach:1": "17326b26256b235a3e378651b9a6682b7dcb41e46875f789ae69394a6088360a",
      "P2:luc_si:menh:1": "538bc2c80f170000467eb3726e2ab8a393084bf07f381d25c2c4c7b2f04b36ba",
      "P2:luc_si:quan_loc:1": "b9539ac362b2104e9946915bf4f28448eb2a3a935db9b24af569bbe8e7d8b0a1",
      "P2:luc_si:tai_bach:1": "bafe8886ee09f84b44126995b145b945d17e6265366f009da67e15300ff0c0f6",
      "P2:thanh_long:menh:1": "4a50c90b83a7a80c1a7f37e511cec39e1e72245459164711c6e5dc49d59019b4",
      "P2:thanh_long:phuc_duc:1": "49d56f1481f30f490b23e67859a09c9f9a9870f68b28bab71b50dc8d1a368134",
      "P2:thanh_long:dien_trach:1": "e49d70850909d263845703e529409e55d26bf303b7d4718b4f37fc91b41342ef",
      "P2:thanh_long:tat_ach:1": "b004d9012f9b2e5966aeb12133b6fa5f007e7821a25c9f6c8ea5a54889c1ec3a",
      "P2:thanh_long:phu_the:1": "7455fd5ae511448de08dc2f759b030af475f568f2b9fd47789dcaaca7fdec536",
      "P2:tau_thu:menh:1": "d2221bf99cb87a0d8deab57e7a34e9cf4a7f445081b6eda8e7114df7a83b93cf",
      "P2:tau_thu:phuc_duc:1": "381464d0bca8e500fcbdce223ad2f97f0732eadbef59294875bdea2d00e01e51",
      "P2:tau_thu:dien_trach:1": "9f60802823ccb95432b1bf573bf086610e39ef9829a39ac30b43f83509ad39d2",
      "P2:tau_thu:quan_loc:1": "c0efc5cc83c5bd22150bd17dc61311ac6627ac439ee7db31ed6deb715d800a5d",
      "P2:tau_thu:tat_ach:1": "3a36892310ae93b957e2db2e8e9f9f9902fc84a872fbb846f878d9a63f64aec0",
      "P2:tau_thu:tu_tuc:1": "fbdf6e467cb750e054029b2c81ab90ea2f0094ecb3725122e37b555b98deafe9",
      "P2:phi_liem:menh:1": "0e5eb7308f53e14eb9ae9ea84fb92a49920e76d97b98d2c426596300594609bb",
      "P2:phi_liem:phuc_duc:1": "bae4f76a511cbe44045449f484bdde162668993c483de9a8ba9111d2961e56ba",
      "P2:phi_liem:tat_ach:1": "4ed01cde7263b6f279c041ea621c12d915809cbbd28db6fc436c0b0e40b235e8",
      "P2:phi_liem:tu_tuc:1": "8b36f58f9aa2fc42d9d21889503072904643f49c45da5ca637ad4cf733a0bfe9",
      "P2:phi_liem:huynh_de:1": "530873b9d2f7ec523714851ea1941224ee0a101f419a1d84bfa34f30dfc70621",
      "P2:hi_than:menh:1": "9d857b2cec467a22ff48576a5dc2350b58bb56e4aeb9efa018d614118c9d937c",
      "P2:hi_than:phuc_duc:1": "f8c933e1b241c9d780e4ab57891fdb179be34cdfddb1cbce65f5087567d8f1f7",
      "P2:hi_than:tat_ach:1": "a5b758935d3d3775094dded04c6bbaedeed7bd65cdbd425c1f63b7e759e4b321",
      "P2:hi_than:tu_tuc:1": "5010936ca94b20aca28d3b5bd6aa6514695231b9f09eb870af0c09baed5e07f5",
      "P2:phuc_binh:menh:1": "9673954dc36ae67410f1e0c725c93c713ddd9e1abc17d1ac8563c5961c5d0d5c",
      "P2:phuc_binh:phuc_duc:1": "fa68db494aead02ef8c8a5c20d4a477b8f87c2f0174ce099e1a6163365f8c3b8",
      "P2:phuc_binh:dien_trach:1": "640e87dba07a9022f2b3e6d43a70b0b01c1a53087852607d56d9b4cf5ebb9ba7",
      "P2:phuc_binh:quan_loc:1": "802844a14b3e60e37f60dceaf7afb00be98fae96d64fd174980d83e019a08db2",
      "P2:phuc_binh:no_boc:1": "79f8b1f174a0788cbc40ad2422edf8a1bb908152b307bc75ec17824c3f364d09",
      "P2:phuc_binh:thien_di:1": "573352e722ca627ed4dfa541f4d5ff36baf36b99b7f1bb09b4747445944c38c2",
      "P2:phuc_binh:tat_ach:1": "cf16df8851c87e3b4cb035a0cccc005944abaebe7171ec60c0fb9e7cf740da3c",
      "P2:phuc_binh:tai_bach:1": "6cde0624308c86880a6c1362122ab8719dadb786714fcb47cc6d534be61b2cf2",
      "P2:phuc_binh:tu_tuc:1": "001f3d0d981ee9412621ca42cd549961f1b058d8ad7d19ba4ef39182105f10e7",
      "P2:phuc_binh:phu_the:1": "d188a05e10ba24415f9ced6a125255456471df6d9fcc4683c49ea20cec11f5ab",
      "P2:phuc_binh:huynh_de:1": "007342c3e8888aabc584019ca4df174ee264a3a18cfb8bce21d86ca1c5c81480",
      "P2:benh_phu:menh:1": "ba0a8f3ff509067783d15b7b1e059bc5dec7d2ea8444dc80e9e97cdcef51c9c7",
      "P2:benh_phu:phu_mau:1": "dfd44a24ae3f1c50e54d4d6c9ad39a7909e5cd2cab99297bea1a063a23bc38c6",
      "P2:benh_phu:phuc_duc:1": "07a4077dd3de2da5646f5b6d2d285ff8de4b889ce515d43d354522aa44f05e4b",
      "P2:benh_phu:dien_trach:1": "dac136d7b13e860ac42d23ba59d32b3a0812169ef133ef37bcc8a380dfe2e952",
      "P2:benh_phu:quan_loc:1": "10c088365d47f6d073ebf1f60035080736010c6b667043e8ffe68348cdd96dd9",
      "P2:benh_phu:no_boc:1": "0276ec9245aa93572301f6d86f8248f5e53861432dcfd0a3f62f597d2993c1fe",
      "P2:benh_phu:thien_di:1": "397a2120c5c4bd766ce9c5cb0ffdf53213bc79856ed92e0af67c4449808d8be7",
      "P2:benh_phu:tat_ach:1": "d002af71915bce3385b2a1468039d19651e162a9c5d51ce039f685362c6e7cc3",
      "P2:benh_phu:tai_bach:1": "e107f250da57499cdf7cca4f4534c67a5b1b3f4318a60e57e6c0cca7cac3af80",
      "P2:benh_phu:tu_tuc:1": "111e17b21387bd1ead3fcd9a2acaa30424d39632738a765b0e220b5b53213001",
      "P2:benh_phu:phu_the:1": "c993aaf2f9ab4682e6acd59bb4e0d1c684e6790a1e50854ec8605a463a9b02e9",
      "P2:benh_phu:huynh_de:1": "c29bff8b00a5d5f3c8d1a029d890b9a93e6cc8abd71dff1bb6421641896ac466",
      "P2:thien_y:menh:1": "0709449e9f44d92df5d3caddd0c60a5cc1ad1f1676c163c833bc588d36c5727d",
      "P2:thien_y:phu_mau:1": "436756a0548c2f9a07da64a33d71230d1da5f8c2e185397dc13a2b517b10252e",
      "P2:thien_y:phuc_duc:1": "96a90bf0844bfab8106790b88ecca3a306cd32f260dc61f56f296b1d51793007",
      "P2:thien_y:dien_trach:1": "bbac3c7b509a1a67c86f34e1e6102e82a0a16a880692daa9abb41fb92fee8086",
      "P2:thien_y:quan_loc:1": "373c6f30ed6e7117278fbbd0c1a6b527772e99b8eb49e1ac1499ee5d3dc056db",
      "P2:thien_y:no_boc:1": "c35d2380b15edb0e76c0fa9fdae3d93efc80159995cedabff5aa937c7ff2c017",
      "P2:thien_y:thien_di:1": "332c997866623074ae2b474ba02c4cdc6a4fa3dee18593d27da401d6e53ec7a2",
      "P2:thien_y:tat_ach:1": "cd9866a08ed9843b3e94a381751ddb9a06d08dbce88a3172d7e6f2c0ecc230be",
      "P2:thien_y:tai_bach:1": "4984cb3f71943bf284372b4f25c9b5321ea9147fccb43b1d5a8c6be6e47537cf",
      "P2:thien_y:tu_tuc:1": "34ec8f0451452701109bf264a3af3b86c23acaf9d98060e0e19dfe0752476168",
      "P2:thien_y:phu_the:1": "fc005c7f1470e513887f334a77af542018c020c4aab52673858172d4b07708b9",
      "P2:thien_y:huynh_de:1": "5d67540a8ab6bb7bd61ba557e6b6979bd59baf379083490af5b10b1101a41bff",
      "P2:kiep_sat:phu_mau:1": "1b2efb4b17facd7e28cc6e9f878446ede544dc14f93dd2a6fbe832ed8fe77645",
      "P2:kiep_sat:phuc_duc:1": "084da12ca1adae4beb544342999089554174e12414767c33bd233d8a01386a73",
      "P2:kiep_sat:dien_trach:1": "99fd33a5aa29c91fcc2589bffea684d37299072e9c59db5bd5636487f3f44965",
      "P2:kiep_sat:quan_loc:1": "4c39859e0fcea2ff665928ff7c1b97e6226ce89dd3dd013c5cf09ac1a6261d1b",
      "P2:kiep_sat:no_boc:1": "0134a27f45a18a54980fd7ad63519cc23efd12ba23d9128bd71a708e4a167a92",
      "P2:kiep_sat:thien_di:1": "998057502a75a11080a7477a6ce8faf4949862849dcdea78ea8d1206a7a35e38",
      "P2:kiep_sat:tai_bach:1": "6e2ca759bcff0ca31ba721f31997a98bd4d56e02c772029c899a354e2912333a",
      "P2:kiep_sat:tu_tuc:1": "1743d76514b8cb62b1fae30caff71901bbc19d93c7d7dae98b51ee55bd5fd77d",
      "P2:kiep_sat:phu_the:1": "95e3590562c441d4c688140dafe844b4803f2834e01faef0e96be8515e3e67bd",
      "P2:kiep_sat:huynh_de:1": "8a2013d8f4731b05cd69e8e48c56493a5a22786db0e83eccef0af772b038d45d",
      "P2:van_tinh:menh:1": "9e7352cf4c71868a0be4ab6695b5bade979c42aa44ccaf9cca23f0657c2ac96f",
      "P2:van_tinh:phu_mau:1": "04f5a3599e66f93778c63947117132a5f6a94e897c73724256f3ef4e4fff5398",
      "P2:van_tinh:phuc_duc:1": "9c412f1eb59625fbb35a2c9885e252af81fe4410e0479f7ae0aff8f9141c1422",
      "P2:van_tinh:dien_trach:1": "02015750022d5db8d9882bfbcb4795d2c81b0c6115e40ef288da03d4b0ee3b94",
      "P2:van_tinh:quan_loc:1": "826c2cf672faad2efe9ee8e8c8dc097f6bfd7cd3ae4d257dc8bc4157a9af5510",
      "P2:van_tinh:no_boc:1": "cc5a9e1e7ea69c8bd7b51f769cbe237602863c0f1029773267db2b78c3e42f56",
      "P2:van_tinh:thien_di:1": "5bcb9511c394084a6de0d10dfbfe9555da7efd8c3740f075e1a595075b632bea",
      "P2:van_tinh:tat_ach:1": "07cbe81b46583ef53a6e463c74f0ab7b4acc4daca9b454fc92d8b58c7afb6b42",
      "P2:van_tinh:tai_bach:1": "65dbf5049c4b0ddcd4dc840cd938867ff0f09eaec4127cca08a034e928141d44"
    },
    "contentDigests": {
      "P2:hoa_cai:tai_bach:1": "f069b8fa8987c3e1858216161bc4974a45237e87b9c667f3a8815cfca53e2d99",
      "P2:hoa_cai:tu_tuc:1": "09f61d244d005bf8409c3a261421bf0b43a4d52124db507c8eb018a181dd6afd",
      "P2:hoa_cai:phu_the:1": "4842a73ab3195dfefd1c3dec9911791b5790118e4d02ffe002f1c4b2a62995ad",
      "P2:hoa_cai:huynh_de:1": "346cfd09f3ab89a807a67328049da8c02a81378c5306d6dfa177395d09d2682c",
      "P2:thieu_duong:menh:1": "5f4bac9584eca19e1d783a486ca36142c8c22801c3da6f68b67339e3a4f4cc63",
      "P2:thieu_duong:phu_mau:1": "390c8b339c4c959fe1855dc02762410f3c872de7f37e70f65557f94b3572f863",
      "P2:thieu_duong:phuc_duc:1": "e65498ade5b83d87e3e77fe385c04846880f5982fcdb5012c85e0b0bd43f07a7",
      "P2:thieu_duong:dien_trach:1": "ad46797a582c7687d2466dd210ea32c0fc2446833828ad6d9914f8167c91aaec",
      "P2:thieu_duong:quan_loc:1": "df277556b65f8536e8018b6691d989aa98069169cc86cde087cd09b5655ce758",
      "P2:thieu_duong:no_boc:1": "e1162320d84e3717f59d45c232c1deac3f2b74d835da034ba42a6d4f1ef9a3ff",
      "P2:thieu_duong:thien_di:1": "e3cd0e8440ef0586374f16565539eceb7739a8a681fa6847a2f09f5c218a54d9",
      "P2:thieu_duong:tat_ach:1": "634d4c7a49eb1d143659863f5cb837a502ee232e33a075dd8ad66c94da773ac7",
      "P2:thieu_duong:tai_bach:1": "ac692c09770e9e47d877e48ffa6fb3d11334f50766546a503b00793617c8cf23",
      "P2:thieu_duong:tu_tuc:1": "a0fcdf08a2731b3b82933dc2dd461d97f008adad5877f6e295d476068642e964",
      "P2:thieu_duong:phu_the:1": "00f0d100337416b6c07c2bddc7264d94e16cc8976463d5224b9662308631e7da",
      "P2:thieu_duong:huynh_de:1": "296fd930be989066f96852aeabd0c2505292e7596ffe116ff91360eb2a1e2e3b",
      "P2:tue_pha:menh:1": "d9cc764660cfa66361e585c22d73a9ccc3096e3506256c33f67f34a296a35294",
      "P2:tue_pha:tat_ach:1": "7a9fbc14babf077ea65f7d4babb6bae1429d660c2cc74d88d71ad563c113b98e",
      "P2:dieu_khach:menh:1": "50c184182fc5ffcc9bbaba22bc8bca95e5f6e289e857ab38d1e57b5c24d7d243",
      "P2:dieu_khach:phu_mau:1": "dbae4d0458baee4f50978a4f887d3428f991ec1369099d95b761d2a2d67b3958",
      "P2:dieu_khach:phuc_duc:1": "6d01ecf5701991dac5ee074368aa0d423f99685a7504f21f095c535882db9433",
      "P2:dieu_khach:dien_trach:1": "c9a1e3466b2b086bfb6bdf0c5c935d06df9a91c31a1a2d6454845730f90539fb",
      "P2:dieu_khach:quan_loc:1": "09939ffb363a95401fc05d3f275bac6d281d7ebb4c1b4afa70e91b1b7a95469a",
      "P2:dieu_khach:no_boc:1": "81d14dee68c539fb4d3e3cba9a455e15e41a3bbd5c7213a67e59f63d781d1d34",
      "P2:dieu_khach:thien_di:1": "aa139b62179abf07ff88672a4ae0a1644a313bb09d4b3017987f4f815209c49d",
      "P2:dieu_khach:tat_ach:1": "ec7873aa721ba2fc17fee602513006e7cabdf3efb2120a8ddc4aaa8a0d788d94",
      "P2:dieu_khach:tai_bach:1": "dddfa772cbc5e0833e1b036788e2cf0d59e1f36afbb47536ddd4ab12a0aa617f",
      "P2:dieu_khach:tu_tuc:1": "9176b135b8ff9775d7e9f98ebac0c29f29a5432d9ba19c52ddb3f56f3d681c1f",
      "P2:dieu_khach:phu_the:1": "12fab3eae245269523ca507be40b220e02ccb444832add8710fd4ea8a28b2fc3",
      "P2:dieu_khach:huynh_de:1": "03d59f53dac0c779351a0cd2ffbb7f195f7ed85689014f95c7634e538efa36a0",
      "P2:thien_hinh:menh:1": "54cd421d0237c2b3aa9a3c20c143c3b08491d9d7291bf40d60e303dbeb364fad",
      "P2:thien_hinh:phu_mau:1": "767dfb86b37947aec5f4967d46a06f0a926fd218da270c8b88606956664666db",
      "P2:thien_hinh:phuc_duc:1": "309ddff8da65fc1e150bd309622261762c0f31689a501dcc49c40e302599e5c4",
      "P2:thien_hinh:dien_trach:1": "eb29614672d07901c6495566d53e1a85d007af2d7af52816a503be66bc74c89c",
      "P2:thien_hinh:quan_loc:1": "9bd78d0b73ec2c31527284d76477d603368369836362bb6a1a527ac47056f693",
      "P2:thien_hinh:no_boc:1": "b79dbab9b1add3ed0ed49f1bb322f54cbf95e0e28ec2f48702b3a50088d6f684",
      "P2:thien_hinh:thien_di:1": "7fe9be4a0e5043ced449be20851557db38ee6efa17f01c9d5d441b237991702c",
      "P2:thien_hinh:tat_ach:1": "36ef17cbb8d7b31a613da1b576eee308486208749db3e1161eeedf88a6659a26",
      "P2:thien_hinh:tai_bach:1": "6f69734b7f4bc4dd58dd7f5e6f30aed8ee1e5ca3a65652d28713afd6fe1424e8",
      "P2:thien_hinh:tu_tuc:1": "7c1e3300e26d4243ee2bac2d7c5a8f5cb1f54cea67bbb822c92f131ee1a0b21d",
      "P2:thien_hinh:phu_the:1": "5e9b55dfa7b74df60f96551568624f49e2a39dbad76d569a4d1788f0b3563b38",
      "P2:thien_hinh:huynh_de:1": "aad5f39ca71596c2193c92359f79a8991f5615996666cc25af84644c6e2829a0",
      "P2:thien_dieu:menh:1": "59e736cc3f9174374120000feebcb0995ae06a6789d644fe9e7bdd57727811cc",
      "P2:thien_dieu:phu_mau:1": "8d5e55d41067e00587b636c49b2b275f12b28e849f760ae3a553f16a0de1674d",
      "P2:thien_dieu:phuc_duc:1": "ab87f755b02644cc95c6918fab04fe95ad4ecc9a9bdbcfd5650447f726e675e7",
      "P2:thien_dieu:dien_trach:1": "c8b74bfd038519b5a8dd5e972a9ed3534e89826c72a713abb36c55064fcabc50",
      "P2:thien_dieu:quan_loc:1": "5411f35b06213441bef2717ffcddfd444e9fa6854b682b8ee0b1503deb10322a",
      "P2:thien_dieu:no_boc:1": "de825c5bc2948c180137aa0a2802a6358e0075865e6213be713df3a2a662398e",
      "P2:thien_dieu:thien_di:1": "542b3a8dd23515c242895a2d2514a66615556859436d7ed715051718e330d82d",
      "P2:thien_dieu:tat_ach:1": "79052af366bd519ce8a79a2b3f0ad6a187dc0b3693df6fa0622bffbf6b269ff1",
      "P2:thien_dieu:tai_bach:1": "5f4977a0ddbc055a38e344f527f9388c1018ff5a77b95cfccda6255e52035b03",
      "P2:thien_dieu:tu_tuc:1": "ddc0de67229e67f7fe67e72010751d0cc77a07bffe7b5b5d74e0981a3006c2a5",
      "P2:thien_dieu:phu_the:1": "6a31fd463718d12a51203b994727a7e99ca7f0b6bc8dd7b0cc47e0140b73c4e3",
      "P2:thien_dieu:huynh_de:1": "30fc2d5a48b9a322c696c3cf8028c5cb40a64ee5a709dc2dbc3372fb60943fc2",
      "P2:thien_hy:menh:1": "e2cf5d3ed82d33b039664f888f4726120bc4c7c778f851313554fa4d3cf078b3",
      "P2:thien_hy:phuc_duc:1": "f9f15b1ea2f720ab8936f7f207de0f77af71118d72586eeecc4e37f30b160890",
      "P2:thien_hy:dien_trach:1": "85fa967212834f76e4f50be54d8cbb07408a9b98d4eef544c7bcef10e26031bd",
      "P2:thien_hy:thien_di:1": "dfb2e154b9f150fb02ade0462ddf4fde197dc63b79d7e3e0cc1ebb4393a80d5d",
      "P2:thien_hy:tat_ach:1": "b81a03b336ea29838757d400d2637eeeb1283868a2cc66bd68f00f07a1f471ad",
      "P2:thien_hy:phu_the:1": "cc9ba5e14b29031d8e88b98d0b84f85f54bdefae41f276d96c5551ef01ef6ac1",
      "P2:thien_hy:huynh_de:1": "9682cd053d0b8d8eaf7ab512b10a24ca0c31d73c7b3ef1cf121f6a1ee6dd6752",
      "P2:bac_si:menh:1": "6e524343d569c374171db513628c02d6c340d0aa614dc8d50dc971a85be45276",
      "P2:bac_si:tat_ach:1": "f28809e60b083ea80e2c3bba21bfeb15e9f5933526bbdca71a137f8dacc5df14",
      "P2:luc_si:menh:1": "b64f34fcf161a62e4407f55b55000ae072d5a25ba132e6fd4e3048d4bed758ea",
      "P2:luc_si:quan_loc:1": "7ddba2a30229868aa2e8f1d73e3c4b650b287e8d66f78ba5b8f2b905b01160be",
      "P2:luc_si:tai_bach:1": "b10281c3765838ddf7b205ea9b21a0ff81f4c38670632b5e5ad0aa1734901dbd",
      "P2:thanh_long:menh:1": "42bdbaeb6e4989444ab26b8429d61828934f190d6d95cba89cf175f302ccb498",
      "P2:thanh_long:phuc_duc:1": "b1a5bd60b05ac4d43c703262631771eacb8f7957591ca46168c5787cd271f248",
      "P2:thanh_long:dien_trach:1": "9e2f7482a3849c7b01724a93655a8df649049aec2167888d1ae56461c2858814",
      "P2:thanh_long:tat_ach:1": "9f5f0f45a0d2a6ad8db7ba75d5fce2af0be4f10f56ae59da57d14407ea8be5ff",
      "P2:thanh_long:phu_the:1": "28dde267c22aa62b62cc925364919fe0cce58c5a8c15e7883c2294043e9ac1c0",
      "P2:tau_thu:menh:1": "71234a8d777f1c2dac5396b52f349429d9033b61268aab5bbc734af1a6f0dbae",
      "P2:tau_thu:phuc_duc:1": "d356345955d804e6a83c3ae6888d53702a5c9b5b5f6d88e513c5b645cbd72118",
      "P2:tau_thu:dien_trach:1": "c5f1120d07a48ca1e9c79d403a507911889cf19f3929794fb62d29e4fdaaab20",
      "P2:tau_thu:quan_loc:1": "fed27906569bfb70da0ef9ab115062663bd044e79d812552ddafbb95dc68e2c8",
      "P2:tau_thu:tat_ach:1": "ef3e5008da6872744b42042970066421443b020e9377ca0122a42de695de4600",
      "P2:tau_thu:tu_tuc:1": "494526759f23ac213eb17dc26092a6b360aca50393ff7806edc58ada626b84b2",
      "P2:phi_liem:menh:1": "71571174efe9e029a09a9b0220203c2e37d91d698c9903f8eae52ba3cc75912c",
      "P2:phi_liem:phuc_duc:1": "afd01f7e97d0aac8c381f7995796298adf7701342b6b86a3bbfd3444a651b548",
      "P2:phi_liem:tat_ach:1": "7bf954964e0ee52136aa85c80e791c1de46702d50a1065cb91f04692f786b3a0",
      "P2:phi_liem:tu_tuc:1": "7c7f3728c0e6498076d64d870e482a2c11e8e31fca5810ee2691a7fa5efeb7b2",
      "P2:phi_liem:huynh_de:1": "3671bf7e9fabfcd5811ecf60ffc169d050ce78e8937814d9ee7015f2b3ee523c",
      "P2:hi_than:menh:1": "7c7355eb554d16a10ac727ee8c695ba1a94a27450501350fa53027327519fe97",
      "P2:hi_than:phuc_duc:1": "17516ab91be645dd0b2396b0b635d76ad57fc0fd7e5199cf30a44b75376f5316",
      "P2:hi_than:tat_ach:1": "b499591641ddd055cd86bf2df9d2ce5160fc7e06c73153895f690620691d59cf",
      "P2:hi_than:tu_tuc:1": "03c5f4b8f79e37afa56677acd4e16c453fe86c7eeeeb063562c52702a455433e",
      "P2:phuc_binh:menh:1": "9e1dde4448e9f3615c7b8336466131d8315503d9651be2ded02ad12bf1ffaf2f",
      "P2:phuc_binh:phuc_duc:1": "07fa85bfd31701f8d99c95af78a77e8d6b963da46b34a4d096c39154eb1fb2bb",
      "P2:phuc_binh:dien_trach:1": "505e819f99b9c02a31d0a4f11d79208348d07e461fdad68c2fbc6223c810cfdf",
      "P2:phuc_binh:quan_loc:1": "f98f9b641f6beb1850a4cb3cb36cf16843c42abfd61e75bc1a4739b65a20136c",
      "P2:phuc_binh:no_boc:1": "778b10426359358995e75fdcdb18f08ae1bfb7e5190953304913a99a4465511d",
      "P2:phuc_binh:thien_di:1": "b60bda97f4cdc7bfb94632ffc0055ae3d2ffc1e704b46ca6f7ff93dd9e2d5733",
      "P2:phuc_binh:tat_ach:1": "9dfd2d18fae39ed059a67b4a266ca2937ad872c2bfa4d1502a5de0147e547774",
      "P2:phuc_binh:tai_bach:1": "63605954517a911340ec365cdfcf3010499317554116dcf3e48c0008ea58f96b",
      "P2:phuc_binh:tu_tuc:1": "cb6dd5d43b33c3079a67887b97e594e1bc9c4b49691644e299691bdcc487ed0d",
      "P2:phuc_binh:phu_the:1": "a85e4b5725fd9d621ccbfc40e9ba25d41fd824665da1592028c871c3c13f5075",
      "P2:phuc_binh:huynh_de:1": "d0cac8c002e01c3f2a012590fa11606a074902a4e8951c5e82722a6e019e0cb4",
      "P2:benh_phu:menh:1": "b8ee538f79007fc500c3ecd28440f5676a68e2ab0c0f71117c96c91d0bf74090",
      "P2:benh_phu:phu_mau:1": "ce88782c714ef70299953ed01d45e3713a7ae1d906d2b3d2e1772984bf95335b",
      "P2:benh_phu:phuc_duc:1": "2ee253a5b6d10444a8c60e01b9ec412bf2df8eeabbead5af4eae5172612e90f6",
      "P2:benh_phu:dien_trach:1": "0c256f6ffcf0fd9dfb601e5943f2d712c4387271f49ef12454c8692fd0928226",
      "P2:benh_phu:quan_loc:1": "2a49ec7d4e7b8ed50b5b78876d7530fe498f707a6394af1ba80f46875ccea6ce",
      "P2:benh_phu:no_boc:1": "e1811be42d752c3900153b7d2b9b653a35861c15379d2007d56b4f4b04b6e8c5",
      "P2:benh_phu:thien_di:1": "09d4d515432fd0361eb9472f47e5968b10e25d97570e9543eaafebfe0f87ab0d",
      "P2:benh_phu:tat_ach:1": "d4f0a8d10649e55a3019269e75d8720d6c0ed469973a031f4e1979674d54d6ef",
      "P2:benh_phu:tai_bach:1": "d342fa7c0e6b802f268cfcfbf5f177766095711d81ec8e62e883b0ced5bdd327",
      "P2:benh_phu:tu_tuc:1": "43cd9930e1732f6403b9e3754a55b8099a49cb1450c8616c7b2078442e9552bb",
      "P2:benh_phu:phu_the:1": "187fef6b118cc71f4dddc0573850b4a63f79145ad721cbfac6c1fe18ff7ba972",
      "P2:benh_phu:huynh_de:1": "92c31b0dc4f2dd4ad20b330e21c746ba6fe1777bbe639b652ad2357ea6863716",
      "P2:thien_y:menh:1": "aa274332bbcdcb694a80fec997a0b18cf4524ecae7abc40be7c1f49e1a22e948",
      "P2:thien_y:phu_mau:1": "baec5dacb975354d0ef27a2a8f246f4691ca51351749fcf4b0fbb05a23a19a29",
      "P2:thien_y:phuc_duc:1": "5ae27ea428be24bc5026910d1f5b2c2527085d29c9b745fe2ab58458e6f9c875",
      "P2:thien_y:dien_trach:1": "14b24e1e207c0114495a0bf6c396ea0223f2e7f151e9ada4d43cc2b4fc7ea632",
      "P2:thien_y:quan_loc:1": "4b0597a5b9d3aba1cc0a8e1c0d95ce3a97fd6c2a7d7307515a141c5ce8f4e76b",
      "P2:thien_y:no_boc:1": "3a05bdb5a6b5c90011c0829e03bcb27f50abcd3a26c41acc9d1e15cc4d9ae0e1",
      "P2:thien_y:thien_di:1": "9c8e91b0ef0d79b885fa78773900962ad690de7f070fbf520972f8d6d3ce764a",
      "P2:thien_y:tat_ach:1": "a5255f2d4f32dce2d3f4c1f4ce637fd584a1781e99ae8a26080a46ce01da35ac",
      "P2:thien_y:tai_bach:1": "5b92eff4a45eb726001aa918c1cbfafd31413d4122535f99de6d44f9d4f3b34a",
      "P2:thien_y:tu_tuc:1": "3937024dd8a6731ae6d08a1fd5cdb092ff3401f70dd1069666906295f533bac4",
      "P2:thien_y:phu_the:1": "746963fedc4b60b484e47eaad0f3d73d44df19e854f5df5e5a1342a9ad9c5d06",
      "P2:thien_y:huynh_de:1": "698b3eae7f26e0632f83dc2365ed6cc97afd98630a853b8c8456ea852abf2992",
      "P2:kiep_sat:phu_mau:1": "352b80abbce256813642f67223f25741153004aa1045621914ea225b346267c6",
      "P2:kiep_sat:phuc_duc:1": "fcb5b2f94236f8c3a22417629f426d6d82acbcc396b3c1b3718d0f95ef7b2144",
      "P2:kiep_sat:dien_trach:1": "d2842e2cdf5829851ea10a6fb04d5e3370c72f5943e2e9a6c59bc69cf9cbce6d",
      "P2:kiep_sat:quan_loc:1": "c2bfbf7d1b27554912945bcee0a752297703723c0c286d839266111c609083d8",
      "P2:kiep_sat:no_boc:1": "cee3491f68789fee7cd826aba9f49a47b9fa1b5dd1833088824de8de5d1e4cc8",
      "P2:kiep_sat:thien_di:1": "e51118be14b8fd4c994ee86e01403159364b91f56538f6c10ec13c24b2c9dd1c",
      "P2:kiep_sat:tai_bach:1": "847b4382a83d0151e1d5d9072a96112a347ca0a84a256e303da189e14fc8ab13",
      "P2:kiep_sat:tu_tuc:1": "67d83d1049461af27a42ee32162cfb732bec4cea5787ac4208e3195be410721a",
      "P2:kiep_sat:phu_the:1": "d4b0574677d39ae772ea02b99629a08e50325816f0aec81aa848488db73734ba",
      "P2:kiep_sat:huynh_de:1": "4b1d18654994c7f8928fe6d9043fe17c21832223a471365db3e5c308759c1091",
      "P2:van_tinh:menh:1": "c934f59d24d2464868752d7d2238486e1c69702ff8d889667818b211691bf850",
      "P2:van_tinh:phu_mau:1": "db01a943bbbfa59b1b2184b8bc92744f1aa4b0be7bee0577b827ba432a012e3a",
      "P2:van_tinh:phuc_duc:1": "089473ae7e9a8873f2562948e9176f0d23607a5ee57e83d69c89ab3b429ed9a8",
      "P2:van_tinh:dien_trach:1": "a439cf69ee2e961e9423fdc60d0e120912bfdec0fa1e4589352f84b470f2d7fb",
      "P2:van_tinh:quan_loc:1": "73481841afc60b8fbcdb1a7616da106c7ebbe19cc54c2ed7ba2ae3b96d4903c3",
      "P2:van_tinh:no_boc:1": "e575da9239ebcefbb3efab57398fb50ba5898092a6781899e577cf42224d3153",
      "P2:van_tinh:thien_di:1": "ce18177097f19796c4a7d0db53a0a8d9d45d927fff5aff323535f1c68deb05ef",
      "P2:van_tinh:tat_ach:1": "4d0ca7504f738a0d0b2bcf7d95f7cde11abd7578d2fad3c4c429f6f43a5f6ce8",
      "P2:van_tinh:tai_bach:1": "fe8b5d50aeeeaa248b929398da0b7a798b54dd09dcc488d865e66129d68b2202"
    }
  },
  {
    "cohortId": "supporting-levelc-rem-3",
    "cohort": "docs/engineering/release-preparation/supporting-levelc-rem-3/candidates.authored.json",
    "cohortSha256": "507b50dde5b6c56987ace6d6d6822c8a37c5e2eedd0d5e9bb6545e1f35f60fb5",
    "units": "docs/knowledge/research/v3-p2-supporting-levelc-rem-3/units.json",
    "unitsSha256": "45f3027293294e3dff20b57738e860d1692d5db4f7c2f97d0782cc06e72a527f",
    "sourceFamily": "SUPPORTING_LEVEL_C_DERIVED",
    "unitIds": [
      "P2:van_tinh:tu_tuc:1",
      "P2:van_tinh:phu_the:1",
      "P2:van_tinh:huynh_de:1",
      "P2:thien_tai:menh:1",
      "P2:thien_tai:phu_mau:1",
      "P2:thien_tai:phuc_duc:1",
      "P2:thien_tai:dien_trach:1",
      "P2:thien_tai:quan_loc:1",
      "P2:thien_tai:no_boc:1",
      "P2:thien_tai:thien_di:1",
      "P2:thien_tai:tat_ach:1",
      "P2:thien_tai:tai_bach:1",
      "P2:thien_tai:tu_tuc:1",
      "P2:thien_tai:phu_the:1",
      "P2:thien_tai:huynh_de:1",
      "P2:giai_than:menh:1",
      "P2:giai_than:tat_ach:1",
      "P2:thai_tue:phu_mau:1",
      "P2:thai_tue:phuc_duc:1",
      "P2:thai_tue:dien_trach:1",
      "P2:thai_tue:quan_loc:1",
      "P2:thai_tue:no_boc:1",
      "P2:thai_tue:thien_di:1",
      "P2:thai_tue:tat_ach:1",
      "P2:thai_tue:tai_bach:1",
      "P2:thai_tue:tu_tuc:1",
      "P2:thai_tue:phu_the:1",
      "P2:thai_tue:huynh_de:1",
      "P2:quan_phu_f9:menh:1",
      "P2:quan_phu_f9:phu_mau:1",
      "P2:quan_phu_f9:phuc_duc:1",
      "P2:quan_phu_f9:dien_trach:1",
      "P2:quan_phu_f9:quan_loc:1",
      "P2:quan_phu_f9:no_boc:1",
      "P2:quan_phu_f9:thien_di:1",
      "P2:quan_phu_f9:tat_ach:1",
      "P2:quan_phu_f9:tai_bach:1",
      "P2:quan_phu_f9:tu_tuc:1",
      "P2:quan_phu_f9:phu_the:1",
      "P2:quan_phu_f9:huynh_de:1",
      "P2:thieu_am:menh:1",
      "P2:thieu_am:phu_mau:1",
      "P2:thieu_am:phuc_duc:1",
      "P2:thieu_am:dien_trach:1",
      "P2:thieu_am:quan_loc:1",
      "P2:thieu_am:no_boc:1",
      "P2:thieu_am:thien_di:1",
      "P2:thieu_am:tat_ach:1",
      "P2:thieu_am:tai_bach:1",
      "P2:thieu_am:tu_tuc:1",
      "P2:thieu_am:phu_the:1",
      "P2:thieu_am:huynh_de:1",
      "P2:tuong_quan:phu_mau:1",
      "P2:tuong_quan:phuc_duc:1",
      "P2:tuong_quan:dien_trach:1",
      "P2:tuong_quan:quan_loc:1",
      "P2:tuong_quan:no_boc:1",
      "P2:tuong_quan:thien_di:1",
      "P2:tuong_quan:tat_ach:1",
      "P2:tuong_quan:tai_bach:1",
      "P2:tuong_quan:tu_tuc:1",
      "P2:tuong_quan:phu_the:1",
      "P2:tuong_quan:huynh_de:1",
      "P2:dau_quan:menh:1",
      "P2:dau_quan:phu_mau:1",
      "P2:dau_quan:phuc_duc:1",
      "P2:dau_quan:dien_trach:1",
      "P2:dau_quan:quan_loc:1",
      "P2:dau_quan:no_boc:1",
      "P2:dau_quan:thien_di:1",
      "P2:dau_quan:tat_ach:1",
      "P2:dau_quan:tai_bach:1",
      "P2:dau_quan:tu_tuc:1",
      "P2:dau_quan:phu_the:1",
      "P2:dau_quan:huynh_de:1",
      "P2:pha_toai:phu_mau:1",
      "P2:pha_toai:phuc_duc:1",
      "P2:pha_toai:dien_trach:1",
      "P2:pha_toai:quan_loc:1",
      "P2:pha_toai:no_boc:1",
      "P2:pha_toai:thien_di:1",
      "P2:pha_toai:tat_ach:1",
      "P2:pha_toai:tai_bach:1",
      "P2:pha_toai:tu_tuc:1",
      "P2:pha_toai:phu_the:1",
      "P2:pha_toai:huynh_de:1",
      "P2:thien_quan:menh:1",
      "P2:thien_quan:phu_mau:1",
      "P2:thien_quan:phuc_duc:1",
      "P2:thien_quan:dien_trach:1",
      "P2:thien_quan:quan_loc:1",
      "P2:thien_quan:no_boc:1",
      "P2:thien_quan:thien_di:1",
      "P2:thien_quan:tat_ach:1",
      "P2:thien_quan:tai_bach:1",
      "P2:thien_quan:tu_tuc:1",
      "P2:thien_quan:phu_the:1",
      "P2:thien_quan:huynh_de:1",
      "P2:phuong_cac:menh:1",
      "P2:phuong_cac:phuc_duc:1",
      "P2:phuong_cac:dien_trach:1",
      "P2:phuong_cac:quan_loc:1",
      "P2:phuong_cac:tat_ach:1",
      "P2:phuong_cac:tai_bach:1",
      "P2:phuong_cac:tu_tuc:1",
      "P2:phuong_cac:phu_the:1",
      "P2:long_tri:menh:1",
      "P2:long_tri:phuc_duc:1",
      "P2:long_tri:dien_trach:1",
      "P2:long_tri:quan_loc:1",
      "P2:long_tri:tat_ach:1",
      "P2:long_tri:tai_bach:1",
      "P2:long_tri:tu_tuc:1",
      "P2:long_tri:phu_the:1",
      "P2:thien_phuc:menh:1",
      "P2:thien_phuc:phu_mau:1",
      "P2:thien_phuc:phuc_duc:1",
      "P2:thien_phuc:dien_trach:1",
      "P2:thien_phuc:quan_loc:1",
      "P2:thien_phuc:no_boc:1",
      "P2:thien_phuc:thien_di:1",
      "P2:thien_phuc:tat_ach:1",
      "P2:thien_phuc:tai_bach:1",
      "P2:thien_phuc:tu_tuc:1",
      "P2:thien_phuc:phu_the:1",
      "P2:thien_phuc:huynh_de:1",
      "P2:thien_khong:phu_mau:1",
      "P2:thien_khong:phuc_duc:1",
      "P2:thien_khong:dien_trach:1",
      "P2:thien_khong:quan_loc:1",
      "P2:thien_khong:no_boc:1",
      "P2:thien_khong:thien_di:1",
      "P2:thien_khong:tat_ach:1",
      "P2:thien_khong:tai_bach:1",
      "P2:thien_khong:tu_tuc:1",
      "P2:thien_khong:phu_the:1",
      "P2:thien_khong:huynh_de:1",
      "P2:dao_hoa:menh:1",
      "P2:dao_hoa:phu_mau:1",
      "P2:dao_hoa:phuc_duc:1"
    ],
    "publicIdentities": {
      "P2:van_tinh:tu_tuc:1": [
        "van_tinh",
        "tu_tuc",
        [],
        "favourable"
      ],
      "P2:van_tinh:phu_the:1": [
        "van_tinh",
        "phu_the",
        [],
        "favourable"
      ],
      "P2:van_tinh:huynh_de:1": [
        "van_tinh",
        "huynh_de",
        [],
        "favourable"
      ],
      "P2:thien_tai:menh:1": [
        "thien_tai",
        "menh",
        [],
        "mixed"
      ],
      "P2:thien_tai:phu_mau:1": [
        "thien_tai",
        "phu_mau",
        [],
        "mixed"
      ],
      "P2:thien_tai:phuc_duc:1": [
        "thien_tai",
        "phuc_duc",
        [],
        "mixed"
      ],
      "P2:thien_tai:dien_trach:1": [
        "thien_tai",
        "dien_trach",
        [],
        "mixed"
      ],
      "P2:thien_tai:quan_loc:1": [
        "thien_tai",
        "quan_loc",
        [],
        "mixed"
      ],
      "P2:thien_tai:no_boc:1": [
        "thien_tai",
        "no_boc",
        [],
        "mixed"
      ],
      "P2:thien_tai:thien_di:1": [
        "thien_tai",
        "thien_di",
        [],
        "mixed"
      ],
      "P2:thien_tai:tat_ach:1": [
        "thien_tai",
        "tat_ach",
        [],
        "mixed"
      ],
      "P2:thien_tai:tai_bach:1": [
        "thien_tai",
        "tai_bach",
        [],
        "mixed"
      ],
      "P2:thien_tai:tu_tuc:1": [
        "thien_tai",
        "tu_tuc",
        [],
        "mixed"
      ],
      "P2:thien_tai:phu_the:1": [
        "thien_tai",
        "phu_the",
        [],
        "mixed"
      ],
      "P2:thien_tai:huynh_de:1": [
        "thien_tai",
        "huynh_de",
        [],
        "mixed"
      ],
      "P2:giai_than:menh:1": [
        "giai_than",
        "menh",
        [],
        "favourable"
      ],
      "P2:giai_than:tat_ach:1": [
        "giai_than",
        "tat_ach",
        [],
        "favourable"
      ],
      "P2:thai_tue:phu_mau:1": [
        "thai_tue",
        "phu_mau",
        [],
        "mixed"
      ],
      "P2:thai_tue:phuc_duc:1": [
        "thai_tue",
        "phuc_duc",
        [],
        "mixed"
      ],
      "P2:thai_tue:dien_trach:1": [
        "thai_tue",
        "dien_trach",
        [],
        "mixed"
      ],
      "P2:thai_tue:quan_loc:1": [
        "thai_tue",
        "quan_loc",
        [],
        "mixed"
      ],
      "P2:thai_tue:no_boc:1": [
        "thai_tue",
        "no_boc",
        [],
        "mixed"
      ],
      "P2:thai_tue:thien_di:1": [
        "thai_tue",
        "thien_di",
        [],
        "mixed"
      ],
      "P2:thai_tue:tat_ach:1": [
        "thai_tue",
        "tat_ach",
        [],
        "mixed"
      ],
      "P2:thai_tue:tai_bach:1": [
        "thai_tue",
        "tai_bach",
        [],
        "mixed"
      ],
      "P2:thai_tue:tu_tuc:1": [
        "thai_tue",
        "tu_tuc",
        [],
        "mixed"
      ],
      "P2:thai_tue:phu_the:1": [
        "thai_tue",
        "phu_the",
        [],
        "mixed"
      ],
      "P2:thai_tue:huynh_de:1": [
        "thai_tue",
        "huynh_de",
        [],
        "mixed"
      ],
      "P2:quan_phu_f9:menh:1": [
        "quan_phu_f9",
        "menh",
        [],
        "mixed"
      ],
      "P2:quan_phu_f9:phu_mau:1": [
        "quan_phu_f9",
        "phu_mau",
        [],
        "mixed"
      ],
      "P2:quan_phu_f9:phuc_duc:1": [
        "quan_phu_f9",
        "phuc_duc",
        [],
        "mixed"
      ],
      "P2:quan_phu_f9:dien_trach:1": [
        "quan_phu_f9",
        "dien_trach",
        [],
        "mixed"
      ],
      "P2:quan_phu_f9:quan_loc:1": [
        "quan_phu_f9",
        "quan_loc",
        [],
        "mixed"
      ],
      "P2:quan_phu_f9:no_boc:1": [
        "quan_phu_f9",
        "no_boc",
        [],
        "mixed"
      ],
      "P2:quan_phu_f9:thien_di:1": [
        "quan_phu_f9",
        "thien_di",
        [],
        "mixed"
      ],
      "P2:quan_phu_f9:tat_ach:1": [
        "quan_phu_f9",
        "tat_ach",
        [],
        "mixed"
      ],
      "P2:quan_phu_f9:tai_bach:1": [
        "quan_phu_f9",
        "tai_bach",
        [],
        "mixed"
      ],
      "P2:quan_phu_f9:tu_tuc:1": [
        "quan_phu_f9",
        "tu_tuc",
        [],
        "mixed"
      ],
      "P2:quan_phu_f9:phu_the:1": [
        "quan_phu_f9",
        "phu_the",
        [],
        "mixed"
      ],
      "P2:quan_phu_f9:huynh_de:1": [
        "quan_phu_f9",
        "huynh_de",
        [],
        "mixed"
      ],
      "P2:thieu_am:menh:1": [
        "thieu_am",
        "menh",
        [],
        "favourable"
      ],
      "P2:thieu_am:phu_mau:1": [
        "thieu_am",
        "phu_mau",
        [],
        "favourable"
      ],
      "P2:thieu_am:phuc_duc:1": [
        "thieu_am",
        "phuc_duc",
        [],
        "favourable"
      ],
      "P2:thieu_am:dien_trach:1": [
        "thieu_am",
        "dien_trach",
        [],
        "favourable"
      ],
      "P2:thieu_am:quan_loc:1": [
        "thieu_am",
        "quan_loc",
        [],
        "favourable"
      ],
      "P2:thieu_am:no_boc:1": [
        "thieu_am",
        "no_boc",
        [],
        "favourable"
      ],
      "P2:thieu_am:thien_di:1": [
        "thieu_am",
        "thien_di",
        [],
        "favourable"
      ],
      "P2:thieu_am:tat_ach:1": [
        "thieu_am",
        "tat_ach",
        [],
        "favourable"
      ],
      "P2:thieu_am:tai_bach:1": [
        "thieu_am",
        "tai_bach",
        [],
        "favourable"
      ],
      "P2:thieu_am:tu_tuc:1": [
        "thieu_am",
        "tu_tuc",
        [],
        "favourable"
      ],
      "P2:thieu_am:phu_the:1": [
        "thieu_am",
        "phu_the",
        [],
        "favourable"
      ],
      "P2:thieu_am:huynh_de:1": [
        "thieu_am",
        "huynh_de",
        [],
        "favourable"
      ],
      "P2:tuong_quan:phu_mau:1": [
        "tuong_quan",
        "phu_mau",
        [],
        "unfavourable"
      ],
      "P2:tuong_quan:phuc_duc:1": [
        "tuong_quan",
        "phuc_duc",
        [],
        "unfavourable"
      ],
      "P2:tuong_quan:dien_trach:1": [
        "tuong_quan",
        "dien_trach",
        [],
        "unfavourable"
      ],
      "P2:tuong_quan:quan_loc:1": [
        "tuong_quan",
        "quan_loc",
        [],
        "unfavourable"
      ],
      "P2:tuong_quan:no_boc:1": [
        "tuong_quan",
        "no_boc",
        [],
        "unfavourable"
      ],
      "P2:tuong_quan:thien_di:1": [
        "tuong_quan",
        "thien_di",
        [],
        "unfavourable"
      ],
      "P2:tuong_quan:tat_ach:1": [
        "tuong_quan",
        "tat_ach",
        [],
        "unfavourable"
      ],
      "P2:tuong_quan:tai_bach:1": [
        "tuong_quan",
        "tai_bach",
        [],
        "unfavourable"
      ],
      "P2:tuong_quan:tu_tuc:1": [
        "tuong_quan",
        "tu_tuc",
        [],
        "unfavourable"
      ],
      "P2:tuong_quan:phu_the:1": [
        "tuong_quan",
        "phu_the",
        [],
        "unfavourable"
      ],
      "P2:tuong_quan:huynh_de:1": [
        "tuong_quan",
        "huynh_de",
        [],
        "unfavourable"
      ],
      "P2:dau_quan:menh:1": [
        "dau_quan",
        "menh",
        [],
        "mixed"
      ],
      "P2:dau_quan:phu_mau:1": [
        "dau_quan",
        "phu_mau",
        [],
        "mixed"
      ],
      "P2:dau_quan:phuc_duc:1": [
        "dau_quan",
        "phuc_duc",
        [],
        "mixed"
      ],
      "P2:dau_quan:dien_trach:1": [
        "dau_quan",
        "dien_trach",
        [],
        "mixed"
      ],
      "P2:dau_quan:quan_loc:1": [
        "dau_quan",
        "quan_loc",
        [],
        "mixed"
      ],
      "P2:dau_quan:no_boc:1": [
        "dau_quan",
        "no_boc",
        [],
        "mixed"
      ],
      "P2:dau_quan:thien_di:1": [
        "dau_quan",
        "thien_di",
        [],
        "mixed"
      ],
      "P2:dau_quan:tat_ach:1": [
        "dau_quan",
        "tat_ach",
        [],
        "mixed"
      ],
      "P2:dau_quan:tai_bach:1": [
        "dau_quan",
        "tai_bach",
        [],
        "mixed"
      ],
      "P2:dau_quan:tu_tuc:1": [
        "dau_quan",
        "tu_tuc",
        [],
        "mixed"
      ],
      "P2:dau_quan:phu_the:1": [
        "dau_quan",
        "phu_the",
        [],
        "mixed"
      ],
      "P2:dau_quan:huynh_de:1": [
        "dau_quan",
        "huynh_de",
        [],
        "mixed"
      ],
      "P2:pha_toai:phu_mau:1": [
        "pha_toai",
        "phu_mau",
        [],
        "unfavourable"
      ],
      "P2:pha_toai:phuc_duc:1": [
        "pha_toai",
        "phuc_duc",
        [],
        "unfavourable"
      ],
      "P2:pha_toai:dien_trach:1": [
        "pha_toai",
        "dien_trach",
        [],
        "unfavourable"
      ],
      "P2:pha_toai:quan_loc:1": [
        "pha_toai",
        "quan_loc",
        [],
        "unfavourable"
      ],
      "P2:pha_toai:no_boc:1": [
        "pha_toai",
        "no_boc",
        [],
        "unfavourable"
      ],
      "P2:pha_toai:thien_di:1": [
        "pha_toai",
        "thien_di",
        [],
        "unfavourable"
      ],
      "P2:pha_toai:tat_ach:1": [
        "pha_toai",
        "tat_ach",
        [],
        "unfavourable"
      ],
      "P2:pha_toai:tai_bach:1": [
        "pha_toai",
        "tai_bach",
        [],
        "unfavourable"
      ],
      "P2:pha_toai:tu_tuc:1": [
        "pha_toai",
        "tu_tuc",
        [],
        "unfavourable"
      ],
      "P2:pha_toai:phu_the:1": [
        "pha_toai",
        "phu_the",
        [],
        "unfavourable"
      ],
      "P2:pha_toai:huynh_de:1": [
        "pha_toai",
        "huynh_de",
        [],
        "unfavourable"
      ],
      "P2:thien_quan:menh:1": [
        "thien_quan",
        "menh",
        [],
        "favourable"
      ],
      "P2:thien_quan:phu_mau:1": [
        "thien_quan",
        "phu_mau",
        [],
        "favourable"
      ],
      "P2:thien_quan:phuc_duc:1": [
        "thien_quan",
        "phuc_duc",
        [],
        "favourable"
      ],
      "P2:thien_quan:dien_trach:1": [
        "thien_quan",
        "dien_trach",
        [],
        "favourable"
      ],
      "P2:thien_quan:quan_loc:1": [
        "thien_quan",
        "quan_loc",
        [],
        "favourable"
      ],
      "P2:thien_quan:no_boc:1": [
        "thien_quan",
        "no_boc",
        [],
        "favourable"
      ],
      "P2:thien_quan:thien_di:1": [
        "thien_quan",
        "thien_di",
        [],
        "favourable"
      ],
      "P2:thien_quan:tat_ach:1": [
        "thien_quan",
        "tat_ach",
        [],
        "favourable"
      ],
      "P2:thien_quan:tai_bach:1": [
        "thien_quan",
        "tai_bach",
        [],
        "favourable"
      ],
      "P2:thien_quan:tu_tuc:1": [
        "thien_quan",
        "tu_tuc",
        [],
        "favourable"
      ],
      "P2:thien_quan:phu_the:1": [
        "thien_quan",
        "phu_the",
        [],
        "favourable"
      ],
      "P2:thien_quan:huynh_de:1": [
        "thien_quan",
        "huynh_de",
        [],
        "favourable"
      ],
      "P2:phuong_cac:menh:1": [
        "phuong_cac",
        "menh",
        [],
        "favourable"
      ],
      "P2:phuong_cac:phuc_duc:1": [
        "phuong_cac",
        "phuc_duc",
        [],
        "favourable"
      ],
      "P2:phuong_cac:dien_trach:1": [
        "phuong_cac",
        "dien_trach",
        [],
        "favourable"
      ],
      "P2:phuong_cac:quan_loc:1": [
        "phuong_cac",
        "quan_loc",
        [],
        "favourable"
      ],
      "P2:phuong_cac:tat_ach:1": [
        "phuong_cac",
        "tat_ach",
        [],
        "favourable"
      ],
      "P2:phuong_cac:tai_bach:1": [
        "phuong_cac",
        "tai_bach",
        [],
        "favourable"
      ],
      "P2:phuong_cac:tu_tuc:1": [
        "phuong_cac",
        "tu_tuc",
        [],
        "favourable"
      ],
      "P2:phuong_cac:phu_the:1": [
        "phuong_cac",
        "phu_the",
        [],
        "favourable"
      ],
      "P2:long_tri:menh:1": [
        "long_tri",
        "menh",
        [],
        "favourable"
      ],
      "P2:long_tri:phuc_duc:1": [
        "long_tri",
        "phuc_duc",
        [],
        "favourable"
      ],
      "P2:long_tri:dien_trach:1": [
        "long_tri",
        "dien_trach",
        [],
        "favourable"
      ],
      "P2:long_tri:quan_loc:1": [
        "long_tri",
        "quan_loc",
        [],
        "favourable"
      ],
      "P2:long_tri:tat_ach:1": [
        "long_tri",
        "tat_ach",
        [],
        "favourable"
      ],
      "P2:long_tri:tai_bach:1": [
        "long_tri",
        "tai_bach",
        [],
        "favourable"
      ],
      "P2:long_tri:tu_tuc:1": [
        "long_tri",
        "tu_tuc",
        [],
        "favourable"
      ],
      "P2:long_tri:phu_the:1": [
        "long_tri",
        "phu_the",
        [],
        "favourable"
      ],
      "P2:thien_phuc:menh:1": [
        "thien_phuc",
        "menh",
        [],
        "favourable"
      ],
      "P2:thien_phuc:phu_mau:1": [
        "thien_phuc",
        "phu_mau",
        [],
        "favourable"
      ],
      "P2:thien_phuc:phuc_duc:1": [
        "thien_phuc",
        "phuc_duc",
        [],
        "favourable"
      ],
      "P2:thien_phuc:dien_trach:1": [
        "thien_phuc",
        "dien_trach",
        [],
        "favourable"
      ],
      "P2:thien_phuc:quan_loc:1": [
        "thien_phuc",
        "quan_loc",
        [],
        "favourable"
      ],
      "P2:thien_phuc:no_boc:1": [
        "thien_phuc",
        "no_boc",
        [],
        "favourable"
      ],
      "P2:thien_phuc:thien_di:1": [
        "thien_phuc",
        "thien_di",
        [],
        "favourable"
      ],
      "P2:thien_phuc:tat_ach:1": [
        "thien_phuc",
        "tat_ach",
        [],
        "favourable"
      ],
      "P2:thien_phuc:tai_bach:1": [
        "thien_phuc",
        "tai_bach",
        [],
        "favourable"
      ],
      "P2:thien_phuc:tu_tuc:1": [
        "thien_phuc",
        "tu_tuc",
        [],
        "favourable"
      ],
      "P2:thien_phuc:phu_the:1": [
        "thien_phuc",
        "phu_the",
        [],
        "favourable"
      ],
      "P2:thien_phuc:huynh_de:1": [
        "thien_phuc",
        "huynh_de",
        [],
        "favourable"
      ],
      "P2:thien_khong:phu_mau:1": [
        "thien_khong",
        "phu_mau",
        [],
        "unfavourable"
      ],
      "P2:thien_khong:phuc_duc:1": [
        "thien_khong",
        "phuc_duc",
        [],
        "unfavourable"
      ],
      "P2:thien_khong:dien_trach:1": [
        "thien_khong",
        "dien_trach",
        [],
        "unfavourable"
      ],
      "P2:thien_khong:quan_loc:1": [
        "thien_khong",
        "quan_loc",
        [],
        "unfavourable"
      ],
      "P2:thien_khong:no_boc:1": [
        "thien_khong",
        "no_boc",
        [],
        "unfavourable"
      ],
      "P2:thien_khong:thien_di:1": [
        "thien_khong",
        "thien_di",
        [],
        "unfavourable"
      ],
      "P2:thien_khong:tat_ach:1": [
        "thien_khong",
        "tat_ach",
        [],
        "unfavourable"
      ],
      "P2:thien_khong:tai_bach:1": [
        "thien_khong",
        "tai_bach",
        [],
        "unfavourable"
      ],
      "P2:thien_khong:tu_tuc:1": [
        "thien_khong",
        "tu_tuc",
        [],
        "unfavourable"
      ],
      "P2:thien_khong:phu_the:1": [
        "thien_khong",
        "phu_the",
        [],
        "unfavourable"
      ],
      "P2:thien_khong:huynh_de:1": [
        "thien_khong",
        "huynh_de",
        [],
        "unfavourable"
      ],
      "P2:dao_hoa:menh:1": [
        "dao_hoa",
        "menh",
        [],
        "unfavourable"
      ],
      "P2:dao_hoa:phu_mau:1": [
        "dao_hoa",
        "phu_mau",
        [],
        "unfavourable"
      ],
      "P2:dao_hoa:phuc_duc:1": [
        "dao_hoa",
        "phuc_duc",
        [],
        "unfavourable"
      ]
    },
    "definitions": {
      "P2:van_tinh:tu_tuc:1": "23bf603e6a478bd00625e4d32359dddcfe09914306ae395648d83a53e7a11d3b",
      "P2:van_tinh:phu_the:1": "c6138531904ad13f0ed05a4f1924715d995d16e986584d2060e6351113aaadd6",
      "P2:van_tinh:huynh_de:1": "ed0046ae31403d41deaeceec63f0a709928cd4248c92e5f12a2b6e5608d97c78",
      "P2:thien_tai:menh:1": "f153adeb750e75832ab4830c2b00fbc15fcc669077969d2ad2037b3059914227",
      "P2:thien_tai:phu_mau:1": "ba34ce4ee8940211d0120c2c1d0a6f502573e85ca3e42daeed5ebcb92d8e1358",
      "P2:thien_tai:phuc_duc:1": "50afbbac84d104ddbb3cf2db35e3963cdb2a3f6076d5b7d10aca5347deb03ab8",
      "P2:thien_tai:dien_trach:1": "3ca022133f8edbb0d6f484591253f72e9552a40506dfde098229c5b326ed6196",
      "P2:thien_tai:quan_loc:1": "9969b75cc3c374ed3fd5976ad1b8a103e84be457c2db3346d0c64e6e7a4d27de",
      "P2:thien_tai:no_boc:1": "3bc6dfa5e94ff971b46af2de18a9bfb840500bb8c083851b9a4f1759890adcb8",
      "P2:thien_tai:thien_di:1": "edfacc121edd202fd24cd3ecabc9e5604d30d3dda6103fdf7de49121fde46c51",
      "P2:thien_tai:tat_ach:1": "a7a7b1b9d6db93b6f2236351216c030f76af5e46b00bba6aa133f480d65fb5a1",
      "P2:thien_tai:tai_bach:1": "f91ffa1c6a97b89f18aa613fcc5de0074c0607959a41ee15babd0022ef938bc2",
      "P2:thien_tai:tu_tuc:1": "a0ce8abbcbb48a4b1efd44650eb3bbba560f91f8092896ca48b49d0df2e880dc",
      "P2:thien_tai:phu_the:1": "bb16556d0e08d0d3349fac487d1fb26f596adfa169ee311b851332270da31c7e",
      "P2:thien_tai:huynh_de:1": "519a9c57208d631972120dcdacab5d8e07a7ce7255b69133318a79a14405a671",
      "P2:giai_than:menh:1": "79096a47dc852d35012679355988a6f26dd26a7a4cb73b7a94a316196b8250f7",
      "P2:giai_than:tat_ach:1": "5ba45ca327ce6ce4e57356d58a29ad542c54749cf35dcdf510fd44dcc8b55c34",
      "P2:thai_tue:phu_mau:1": "8b797644bd8be4f7435b906baf9d67e1f5826d5f942df1c81b14f429fbcb242f",
      "P2:thai_tue:phuc_duc:1": "a3e0e00d42bc3f8d14e98f40c7b6fea5992ad6e1404034152b6e3a2e5c62d0ba",
      "P2:thai_tue:dien_trach:1": "e2ef77b435376b26d0f4bdeecd9ca9dc80a811378489476a227f6869b70f23d2",
      "P2:thai_tue:quan_loc:1": "f03fd789ba90aad0fbd4705e827b9e2e42e1f7da41df0cff65c85fbefa6c4f29",
      "P2:thai_tue:no_boc:1": "32790b9b6abe72bec202f7eea932056278c9ab419634b2af9ea309e3015f02a2",
      "P2:thai_tue:thien_di:1": "d80bb4259324cb4d6e1d4884108ae694760415e5a608b601b47c87ba7750ca1a",
      "P2:thai_tue:tat_ach:1": "6e6247afbe6d51b9d70960ad43be76a9804af743f8e088ba1709312f4bcc3da5",
      "P2:thai_tue:tai_bach:1": "bae900bbb0f0a47e55babd665d4873dffeaf3429f5db5cf2ccab6a55849f5056",
      "P2:thai_tue:tu_tuc:1": "013f99b6541428c3a1fce4eb87c2a44707b0c0485081eae1045b3b36cd6f7f4f",
      "P2:thai_tue:phu_the:1": "a818b0b855710c43b97b83595e42b05a6c60fad42235e4887dc074776b4b0961",
      "P2:thai_tue:huynh_de:1": "b9b3a78c57146d03b63e300cd3e5f5291229129df723e323ef871fffe98bdccb",
      "P2:quan_phu_f9:menh:1": "02e394ef88ef15acd42590e5ba5bbd4e008e0957a56730a7c4e17c3f730d41e0",
      "P2:quan_phu_f9:phu_mau:1": "8d247944f62b22710d5a6460ac9fcce897e67b3c1188b3ee1f0058b991ba9296",
      "P2:quan_phu_f9:phuc_duc:1": "f53b08964c966713ee05e4665fcf708a43ce10e6df05d67792ad1e0642c828d9",
      "P2:quan_phu_f9:dien_trach:1": "59d9732e9de322997ec0b5a242515766be24c03154cba58321546271a1b31266",
      "P2:quan_phu_f9:quan_loc:1": "a75d9cd6df4b0ddd1f0bcf5437d1b26fa044bf10657656d6032d4b459a65abd3",
      "P2:quan_phu_f9:no_boc:1": "a79081d083844288caa34a030f440fbd6a3276d42a3c31ee1c8742ffd88afc7f",
      "P2:quan_phu_f9:thien_di:1": "a3daffa7616a895db936bc845d9836e240ff0d4d01f451394b2d974bb0f5723a",
      "P2:quan_phu_f9:tat_ach:1": "10b91a18c69f1ede27c476747bf02afbdd3c97e19398dca121ee24efe110f140",
      "P2:quan_phu_f9:tai_bach:1": "bd29184c091d267f08cef8e2350bf5348a2506d924140eac6b204635c80c8a67",
      "P2:quan_phu_f9:tu_tuc:1": "ca581bb62a4d613df701df8e65a78416c614cade31cbc806e2c2c8671e823663",
      "P2:quan_phu_f9:phu_the:1": "f4ffd1be38a67593457744363b47c6e3d3569df03c853b1af62f98ce4827c512",
      "P2:quan_phu_f9:huynh_de:1": "82102dfa843674a33258f6765bdda52dcedbd0e8c34f49f1def55ab4e05e7740",
      "P2:thieu_am:menh:1": "c9a708803b1b15681b31835986fb6c72bcfdd8be66f72919834a0169ee2e905c",
      "P2:thieu_am:phu_mau:1": "5847c9b7ea08087de0ec6f611e3fbb8858fde102df333a9a462183fe36e0cec0",
      "P2:thieu_am:phuc_duc:1": "922a95c6be55dff5300806f87420299a10131d22a8fb375ba9c6242b75e9b738",
      "P2:thieu_am:dien_trach:1": "af744fd40b5fadd45fdb2fbba6607524b0253f5ba7ae757c764f8f868ce59f92",
      "P2:thieu_am:quan_loc:1": "350a4d0fcdd910db07faedc49d2bed1d12ba7781e828208ea8098737624f5968",
      "P2:thieu_am:no_boc:1": "d0c3b5c76871b65c69451796edb2656500ff327d97b306604f07f37e280ba561",
      "P2:thieu_am:thien_di:1": "9011c6d73c4502dae97db18e9a8209b45dd91fdb069fe52963c0d05b6b7f0254",
      "P2:thieu_am:tat_ach:1": "e976792a5fd7eb7b5e22cdc47191a59e3b8b0a9bba340801579a6b36974ec3b2",
      "P2:thieu_am:tai_bach:1": "12c470ff7265aa2aa3e530786a254a43a1f418ab793356b5bab11b641056adf1",
      "P2:thieu_am:tu_tuc:1": "ebd04e00c9324451ff741b37f569da235060ec997483b1e6c59dbee991760189",
      "P2:thieu_am:phu_the:1": "e522e04a8ddab8a1ec0052cd7b105e40a81f88060568d474ea1e4d472191625b",
      "P2:thieu_am:huynh_de:1": "b1e2bae2ad3def0f235f721cbbfbea6fa69d4faf47b5e56bd47e4af4980408da",
      "P2:tuong_quan:phu_mau:1": "a27c32f5b0ed12db6e82025b00356e3d877005ecd40229775e3db0158a4dd61b",
      "P2:tuong_quan:phuc_duc:1": "e8585e2c160b36529d01dfb1708245df81d9380639b461c27ad2ef6ed69d3b94",
      "P2:tuong_quan:dien_trach:1": "1e4ee80edd74622116038cd0c79e6b72c6c85b563c200c6fb23007238bab5475",
      "P2:tuong_quan:quan_loc:1": "624cb79c7a5a0703aef92d04343ecd461e637d93b0cdf1bf779b0cb1b87a2ec3",
      "P2:tuong_quan:no_boc:1": "e933b185c1aa84313afa6f5254c45d3a84ca6c727909b3b9adf383cbb0ce8bfb",
      "P2:tuong_quan:thien_di:1": "ba131d7fcc14df59ac357902bc4c51e18dc5af24f656d8f76594998e1dcb4f39",
      "P2:tuong_quan:tat_ach:1": "7e74c16e8e463fd3701bb48ea2b80d950a1b7b0bc3b7f9dc6d70f92058d69400",
      "P2:tuong_quan:tai_bach:1": "e9d0b397dc4a2601b80b10c8afce72e8609ca2200b255639aaa6b26b1b8e9462",
      "P2:tuong_quan:tu_tuc:1": "c3a2c14c5b80c7529f87b651d7b88f4c16069f689083a3e9f78efdcb2e53196b",
      "P2:tuong_quan:phu_the:1": "d2194290d6e87cbeff5eb85efd21cb99ba5ea2278739715c4c3bb4622ba5cb5d",
      "P2:tuong_quan:huynh_de:1": "37d9932a4aa5cef71362fb433409e7a66341705c7cd63c9c802570e500d8ed58",
      "P2:dau_quan:menh:1": "13d3e42697f27d7a6016a5740d5a954344a80aa747b90cf92034a83735e6c32b",
      "P2:dau_quan:phu_mau:1": "5ecf9fa63b1cc3d9db307ff8f1831a76e75cda4d5ef446aff678e5ecbfd02fdb",
      "P2:dau_quan:phuc_duc:1": "72c6f63a4ae91c5c778803595b032844085452d2afc427018b41bb5cedac21bd",
      "P2:dau_quan:dien_trach:1": "bf9e36ea67c4685c921341a36a7dc36c8696504f8ccd208a05283679fe6d22de",
      "P2:dau_quan:quan_loc:1": "71c490a692c06679287752741c66cffe4fe825816728c900fb0024cb2e094687",
      "P2:dau_quan:no_boc:1": "96a7b780eb68eecfbfbfec4cc6ecdccb50e6e525c71a4e93318a0e004aec1435",
      "P2:dau_quan:thien_di:1": "d9086148b0313517e056c754e38eedf8729e9e37127af09f2785000823bb592e",
      "P2:dau_quan:tat_ach:1": "e8992068a3b4ceecadb3676a5db4627f9835d1a8f31ea8d0dc0c082c3ce11b3d",
      "P2:dau_quan:tai_bach:1": "58c3ed12be5ecfb9eef0e9f8ea0eed3edf711ba86d8fe15f4e4187bd6dedb46c",
      "P2:dau_quan:tu_tuc:1": "7e2212d4b287831e4c56ff36acc223fae6e445faa61d68255f504e160ffeaeff",
      "P2:dau_quan:phu_the:1": "7569afa3ca32cd59c7aaf5bec7767fbf3759408b2c3cfdddcc70766cc5ae8d65",
      "P2:dau_quan:huynh_de:1": "eb107b66d5414ddb25cb8b710cb62e2015b9ecc7be3e3e7db811c230fa166d0c",
      "P2:pha_toai:phu_mau:1": "718ac8f4a7d59de1d35302c8e034ca7abfbd82ca8dfcafbc213e6fd90fb58bfc",
      "P2:pha_toai:phuc_duc:1": "eeb0d3affd38651acc28ff11f898008c58ca9a70684c6f520c8ab5f82e818b14",
      "P2:pha_toai:dien_trach:1": "75daf92dbff1f2f3820b0fc87c8d3ce71408132d473ad3ebb8ba5b5583336cb4",
      "P2:pha_toai:quan_loc:1": "ddbb0a2c0c2443b93e1bfecf11105828cbb7f4005245a0980b4f3032808b2f7f",
      "P2:pha_toai:no_boc:1": "9dddf8ff2e97a496a94607296d5aa9f5e795c77e6bb51b7d7fedd56c4d5a6439",
      "P2:pha_toai:thien_di:1": "86257119290e93e577a4a19ba0ba2e8b58fc670cefc2cd9b4f9b537640a5af0c",
      "P2:pha_toai:tat_ach:1": "e0c7710c0a42f8d9dd3c9e46eb825f139ac43b98fe0d16d9a4dc768d804c4c7e",
      "P2:pha_toai:tai_bach:1": "bef12d12978a83f27525ab4c1b6e0fdab3c851b32f1086736687ba93df5e4d98",
      "P2:pha_toai:tu_tuc:1": "f6ab5fabd10e48f17c90e6d1923a91e4addd8b593a1f48653319db46e6e7b800",
      "P2:pha_toai:phu_the:1": "67c7dbca48d3417f528a10c97ca74c897745a5037151a817454e06f4d8892ad4",
      "P2:pha_toai:huynh_de:1": "45dbe322951847f4e49d30e9db08cc8e6a0e2ea391133f1b8e2a7f9e64bd87f6",
      "P2:thien_quan:menh:1": "1a887942bdce33ba7171b9381983aff3751dce534d20a18514ee3b48a45ddf42",
      "P2:thien_quan:phu_mau:1": "8426c3bbf2b5d8680e0bb045efc118b85eff007bcfe1734671ff3607f62e2a32",
      "P2:thien_quan:phuc_duc:1": "740af22e0c330034f4c3674c77d54f89c8ebeb81744f76154d267d7b65b7c0b4",
      "P2:thien_quan:dien_trach:1": "9b603308fc8097fed4507c66355a8d9da05a4e4fa5b6fc2196b7bc5fb8fa6b98",
      "P2:thien_quan:quan_loc:1": "b3625601dd58cf3eb63e2ecd0996b0e0887f92b2f722030c3e22a60cbb7b8b23",
      "P2:thien_quan:no_boc:1": "ebc7d78ebc22f3c054c5f25f865a60748e468b8d8ea69558667a074e0646469d",
      "P2:thien_quan:thien_di:1": "07c4adb1bfd814bc992d86cd5859af54deaf37674c24711768c932308953eae9",
      "P2:thien_quan:tat_ach:1": "f359124851e9f228f6d8bedd08beb15753219acf250a25da0427eb6d8b652e6e",
      "P2:thien_quan:tai_bach:1": "c4a79acb1935988d66238746825338b396e22229bc49dd7d91889a5f78cc7b85",
      "P2:thien_quan:tu_tuc:1": "98589d3045c617a74d2a45ad701ba5380c9d37c122f1abfe17b0f59c30bab3ba",
      "P2:thien_quan:phu_the:1": "d2a5ec0c313fa5feb819bc26e341dda18e619123e4ad92ac89a12fee9b6f794c",
      "P2:thien_quan:huynh_de:1": "2f4cee39d36a41311c71fc497d69535243fc8fe13612146ba9a0c29887313e10",
      "P2:phuong_cac:menh:1": "a0e7752841a9afd535d7c12945ba03982d3d73d84b466b4ff72733064da60230",
      "P2:phuong_cac:phuc_duc:1": "493f62a8ce97f193fdff0109f90ba8287aa788e0b212420bdb0191b9bbb20a3f",
      "P2:phuong_cac:dien_trach:1": "5770ca60fca00006306aa0be5a3cf1efe5fc862bd3ff24cfe21b1c4342b2a208",
      "P2:phuong_cac:quan_loc:1": "06e3cd83379c5c1baaa0de0812c37814312774639d1edbd0072c56d15496e59b",
      "P2:phuong_cac:tat_ach:1": "27cd779a08c517c324a1cc8567bdb3d533a765665a79c58f110d235cadb63175",
      "P2:phuong_cac:tai_bach:1": "4824417b8e70179267ccd289d23a0cdad3a511c35c9ccf40d3bdc4cbd70d55a1",
      "P2:phuong_cac:tu_tuc:1": "273353f74ec891cffdbc6a41bde909e2e7edd769b8c24fe41831754b2336bc0f",
      "P2:phuong_cac:phu_the:1": "a41c83f887c8cfbf48453e47634b537ba9529abbd32e049bff107c8934c045b0",
      "P2:long_tri:menh:1": "a7fab6d7360c2d18b954994a13a179cbc6ec4f9bea727f8d668cc3301c6dd053",
      "P2:long_tri:phuc_duc:1": "0fc66fcb3dbe5c45dcbc7f350c5f947de5535b20dc100b1b4f06e1a2667dabab",
      "P2:long_tri:dien_trach:1": "3c02f37d96aa2af9f53bf4182547ee89d0b485d52fa73250e296aebf8e3fb22b",
      "P2:long_tri:quan_loc:1": "e2976885e54ad769abe008322fc170491f313cbe5b03a0366fb6b8f13a978750",
      "P2:long_tri:tat_ach:1": "0df10875c7c160cd04144784f2d9caac6f1ba2bf0068e1bc3f5d14267ec2fb21",
      "P2:long_tri:tai_bach:1": "17d122d4583393134b473ee32128af625ba10105464679573179811cfe651a66",
      "P2:long_tri:tu_tuc:1": "027e06571b94561886e4b097606bfe19817915aee92acee060c3a6cc9119e9da",
      "P2:long_tri:phu_the:1": "2e36a9ed39ce24106ff990793596e23c62361df2744358d5142594bf7b5a646b",
      "P2:thien_phuc:menh:1": "b1f2a4aed6039761f587db1faee90fe5ed8dd1e53a4f28b9afbb6225baaf0d4e",
      "P2:thien_phuc:phu_mau:1": "0acaf7e810b2f6c2ef5d19c48bdc291892d4ee63dbc1860982249c3fa78eb98e",
      "P2:thien_phuc:phuc_duc:1": "24bc5c4c6392e94423fa0ceb58705bd180cdaec63201afc4f391c5847cc54ef9",
      "P2:thien_phuc:dien_trach:1": "9f5890a19683fe1f12629ce8d9f50399473728da8b033c6fa3267d8701221b91",
      "P2:thien_phuc:quan_loc:1": "893d52d767e483435013b8b40834b7fa58c7e9cf4eeee803d28cfa86fa6d9374",
      "P2:thien_phuc:no_boc:1": "d916bba29c666feb8ab7ac2e43c2a096210d5a1d3e18a77cc6b831aa3b00ad51",
      "P2:thien_phuc:thien_di:1": "9c73c1ee65a04220f7255bc9c9e078a9091ffb18a2dfca0b0afc994bba80f790",
      "P2:thien_phuc:tat_ach:1": "bc00fa8bd1b3d839d2cccd1e94a1e3c967a0860dfc653eb175e0e6cc448bfc85",
      "P2:thien_phuc:tai_bach:1": "924c93dcd177f43a098fe5739a85f51b06ea39daf45e90e2772d03bcada02857",
      "P2:thien_phuc:tu_tuc:1": "ce9783a87afa0599409859aa1a621cc4865ec0c1e7e2f7eb93317c54442bb72a",
      "P2:thien_phuc:phu_the:1": "e75e6106c521b49a60183941130d01f8a899f085e61005b37eceb3f2f2da2c67",
      "P2:thien_phuc:huynh_de:1": "46d50f9319b516e126ee823852e71d3944b917946a2061cc044bd3a3d381cb85",
      "P2:thien_khong:phu_mau:1": "8b6093b80f0b28e4e9e45022633876b8617aec9fc2c83114b0a8b1358d39ee47",
      "P2:thien_khong:phuc_duc:1": "56f7668301269d836f0467ff20423b336df50814c8feab14ddcce6856a2d9675",
      "P2:thien_khong:dien_trach:1": "64cb88c13967062040241b1b86b1ada63cfe34e1f830f2b2c5a7ad81c371b95d",
      "P2:thien_khong:quan_loc:1": "a9c511f0a77d59b6012de5a78ec6e5a76d7a6eb1e73315782977d1934ad37c5f",
      "P2:thien_khong:no_boc:1": "8321d05bc0468e6cdf6c542db30251ae8ae28220e94cae1cdb2722d0f36222c8",
      "P2:thien_khong:thien_di:1": "a8455d8716ee488da52fcebef5bac1349ee0397d1165f53c4c7179425f20d6ae",
      "P2:thien_khong:tat_ach:1": "c20c9f7397d24ee995805c897c5708afeacba2ddc955affc245ce0e18c0e72a2",
      "P2:thien_khong:tai_bach:1": "bba661d4415ed5b4dc8c1edbdc39d7c763c3dc5456c6f3bf26f2f4fbd39e1171",
      "P2:thien_khong:tu_tuc:1": "67f83f96ab2772095e9e7f4b391ca3a291ca501c360402eeb534bdf00c706f76",
      "P2:thien_khong:phu_the:1": "560f302c50d88b46b267ebf04bbd16296670810284aecaf43148e4969b577e55",
      "P2:thien_khong:huynh_de:1": "93312f1fa608e3ed76945fbe9875486f94842305aa5041588c1089313390a995",
      "P2:dao_hoa:menh:1": "afcc0b9233bd8fb14744cad90d5ea51c77c5f7876ccc4ef02be398b757a9f0d8",
      "P2:dao_hoa:phu_mau:1": "f138b0cbff02ef0019f07eb2a054b7d533806f8f7aaf4e270ec0bae5ff468f68",
      "P2:dao_hoa:phuc_duc:1": "0dbd2b60edb50056e704c343be361647a33e2206feb5b005d117c9bd4f5738fd"
    },
    "contentDigests": {
      "P2:van_tinh:tu_tuc:1": "aa39f273c9a0b2a77757ebac0dc1b797318b7722fd5856acb1fc8420cda560a0",
      "P2:van_tinh:phu_the:1": "088f101289b7ae158aec11383afe179036de0b9dbb62eec3e646f217a9f4bbc3",
      "P2:van_tinh:huynh_de:1": "39ea0e9f72cf7790b98117d79a5b33579c96b91fa074bd38bcc4375a07b3c02f",
      "P2:thien_tai:menh:1": "0df1bfbbe24bc2467ceead1ee9206ea412b29dadfc3b2f45edfd48005092f11b",
      "P2:thien_tai:phu_mau:1": "a23de4dead79776a6b251dbdb87d9304c185089b48f1f66e99c9b91f44b02a57",
      "P2:thien_tai:phuc_duc:1": "171cd6b56acaff9cc1294f19534e9b938f35be6c20727e2a43efd25104e7e2c1",
      "P2:thien_tai:dien_trach:1": "21109a79292bcbf8e75513bd4c243d74bf63b5c19d782105c653d3a110792567",
      "P2:thien_tai:quan_loc:1": "ef991642e933631e429364e5050124da0066d1de5b59a7cf2c122bfde9e55669",
      "P2:thien_tai:no_boc:1": "6cd3c458d26a00e1bad957792a959c0b07d2888dbc0e213d59918003f6f9a9bc",
      "P2:thien_tai:thien_di:1": "d54cde96ed74a17849e48500c62c83735f9d47623f91932969d21e5ad0857cf3",
      "P2:thien_tai:tat_ach:1": "102c6178b52ed9feb80e73d433b0d86979e0ba51e198912f9178ec4c1238bcc0",
      "P2:thien_tai:tai_bach:1": "dc4bacaa60432a78b133bb0d43e17a46d13dc6b33da416d581c211da41c6f7a4",
      "P2:thien_tai:tu_tuc:1": "578eef0dfa7e56ba6352996392e1e71a301dcebecc46c75b79eea1d898bb8952",
      "P2:thien_tai:phu_the:1": "c51adf272eb806c2655d8e03a9fe7e1229d56b5bb435c0a3db3d9b83f104b659",
      "P2:thien_tai:huynh_de:1": "3776052f2243460a94a1c1a011f2a8990e9727030386e9680be16b50d720e0f8",
      "P2:giai_than:menh:1": "71bd3afd45146375a6ffd7100341f46310fb0a2fc67cc047d4616489a6dffb05",
      "P2:giai_than:tat_ach:1": "36d02ea8b7ca474f395aab47bf2f012fb4f9afa23749c4b95229bd3a462080a2",
      "P2:thai_tue:phu_mau:1": "a2e941de33e6904bf22214c60465bbef78643cc99d3cfcc605a82db97eca5b83",
      "P2:thai_tue:phuc_duc:1": "50b5411a62493679da04a30aa2f8f063287f9e2041da70f7c02e1cfa3d864287",
      "P2:thai_tue:dien_trach:1": "d9958c6bd18b7a2f4cc5629703f0095597bdf00863db52df76aafbff9ca3baa7",
      "P2:thai_tue:quan_loc:1": "3176c07a04aa6a1cdad84c1014ad28bccc9cc9049cc53c2d45300e506dae3fd5",
      "P2:thai_tue:no_boc:1": "f5c7ac7a824966955a9db7030eed0b93f6ef8cdce9c428c78bc64e6249ae22d9",
      "P2:thai_tue:thien_di:1": "6cb9be1d7b36e580558258451e3876655f1139d079b7b56e324edd6555ef98e5",
      "P2:thai_tue:tat_ach:1": "d648f3184c0ecfcd7e8f865650d5ac3c21dc290b0364c5f050554a2304b99d79",
      "P2:thai_tue:tai_bach:1": "40ef848b0d37ee54ca10de4474cc1bcd91085a25381876a9329ce5b55104e1c3",
      "P2:thai_tue:tu_tuc:1": "e73b08cbd6bfb74a520848ac92f73ff4b26d80faec9bff8b61fea5e759467e1c",
      "P2:thai_tue:phu_the:1": "4bd402b32c15661b456da8bf7467799c181d7ddef3719c04984013b47f0ea1da",
      "P2:thai_tue:huynh_de:1": "05742b9afa1e263154117756f9d74256a69eadb002285aa4031a27e815232c3f",
      "P2:quan_phu_f9:menh:1": "a9a1a1ad56416d982877ff88c3c0e3d04da1f2609228d48f7835ddc3074760a9",
      "P2:quan_phu_f9:phu_mau:1": "fcf295379dc82425df19ed6ee0e7888ed56db9a3c46d9b166db6b7f0365505da",
      "P2:quan_phu_f9:phuc_duc:1": "7263b82bdef4ee8448562d3cc3bb31816089f1aa633d3d7f97263dd734c323f8",
      "P2:quan_phu_f9:dien_trach:1": "5b93b2b50f6ee6605ff7d773f8bfeccdd9c58faafb6a37874dd370b201469d23",
      "P2:quan_phu_f9:quan_loc:1": "8ac0477a8cf49140723c490afc390f7b2c571878879f7eba0791d12f46aa2206",
      "P2:quan_phu_f9:no_boc:1": "d39e9fa98b69f82aaa2c1be2795aa00ca40ed2a331229de8a25af9c23f71ac4a",
      "P2:quan_phu_f9:thien_di:1": "eda3671e5064817cde6f6fc882eef1946b8b7fbdc0e57b9659d2893584c50251",
      "P2:quan_phu_f9:tat_ach:1": "4ebb32722aa78375a3fc2c12e727a096f2aaf1ea1804a9fae1034d841b64e3a1",
      "P2:quan_phu_f9:tai_bach:1": "108a6e5b768b4c0a7847a0bfda3a58ba9afe042ff93ac121005dc724efe2ef68",
      "P2:quan_phu_f9:tu_tuc:1": "700085190cc05addb20c81a196f26b9c7a6f865185d5032f0c813232c94876f2",
      "P2:quan_phu_f9:phu_the:1": "177b77259054d676952f210c891ba9e355aa92b6f9952a4a371c087ee4d922fa",
      "P2:quan_phu_f9:huynh_de:1": "38442f3eae2d090808f494086c61dd22ebb830726c9bcb8f3469f6af32c9fad2",
      "P2:thieu_am:menh:1": "6b64eed46b8263cef15abd711e733872a31f836a2142ed2ca1842ebe32aab209",
      "P2:thieu_am:phu_mau:1": "5ebe9cf6761b52629ceba7884d16945f26d9418cd26cad0dd2c2b5ad47dbe1f4",
      "P2:thieu_am:phuc_duc:1": "42e468394bf795eb8698b2a30552365fd6d684fc6ac83640b9a96e5bf3e97869",
      "P2:thieu_am:dien_trach:1": "54eea99f727afc141e49d5578210ef5af19efbcd5b381ed0103aa21ab836b28e",
      "P2:thieu_am:quan_loc:1": "0a6628aa02948e32b58b90530fd4e26efe7eb46dbba24bbe1d13b4dd199038f2",
      "P2:thieu_am:no_boc:1": "2cf5fe955e1db964f615a047c9b20d9cc0080d5d69ebf69dfbaa0d0d3de85845",
      "P2:thieu_am:thien_di:1": "367eb80e2a06c7451632438c0e6556d4548f6b10618f0f76d8732dab3e04a63f",
      "P2:thieu_am:tat_ach:1": "8bbc16c508c0e05ea31c791682d5b164d6830a1a0a17e46a6bf6af1d8135da85",
      "P2:thieu_am:tai_bach:1": "52c684bfa01abf1306a564ed9214106f59bf6589b4331ffb11b9394d5b823980",
      "P2:thieu_am:tu_tuc:1": "ed0918c8eb77f3629edb147551d8b0815a7371025d482815d9485d9ef2e38ff6",
      "P2:thieu_am:phu_the:1": "387e4a515080535cfe0d763e26ad83f1f5cb6dc819c5ed3ed2fb7fb678a5d314",
      "P2:thieu_am:huynh_de:1": "727fb8ab2536a390c63b25bdf8d4f156d6742ed77eb7247df21643a92c13af27",
      "P2:tuong_quan:phu_mau:1": "70d1be2a92a0a19ab172fb4e6529b501442e59f4f46cd7199364ca0c5a642c1d",
      "P2:tuong_quan:phuc_duc:1": "dc950f4c81e781f1719519535f6a2f4e08f049e5bc15dd35a1d83df87a650733",
      "P2:tuong_quan:dien_trach:1": "4d15be630faa5256d056c8a2ed71648dcaad4c018c3d8637319209b1023c8788",
      "P2:tuong_quan:quan_loc:1": "213f61b5e0b417f33dc6ec4f1f65b3c7448261831126577da87e01d8aabeb806",
      "P2:tuong_quan:no_boc:1": "4825880bc66f214879a074e131840be4bc8beb4fb67fbaba8ea879feec9d6da6",
      "P2:tuong_quan:thien_di:1": "93caf30314d28f767ca4ddf67112d9d9cd78350b2bd5050a66557db6daf8ae69",
      "P2:tuong_quan:tat_ach:1": "0173fd27b1b67b07c83ce222e0c4cfe737bc58c057e4b2699a3a662072cd5409",
      "P2:tuong_quan:tai_bach:1": "54cb85cb7fc1eb8d688927a0a4e4b651cacbc33e723127e7d368a75114857ebd",
      "P2:tuong_quan:tu_tuc:1": "cf6dd16b3942b96dbe1fb6fe2077620abd5f5aa4c68933c2129dc4ddd48c6f97",
      "P2:tuong_quan:phu_the:1": "8b23c1137731b6e768a38393e51ec28e86795a5f20eaa2e83ce520a12a6a3e0d",
      "P2:tuong_quan:huynh_de:1": "ef6cfb40b4fc0dcb9b81103db200a44088cbaf95737a3deb2faef0888caf9a72",
      "P2:dau_quan:menh:1": "4fc9f5b50ee0aab6499d1b711fb184d85c544ffdc6789c2c1d634e1b14a7de9c",
      "P2:dau_quan:phu_mau:1": "8b3cd5c961a7f2bb7b39086c44807477c3a6bff02d289a35a62ee5569d287499",
      "P2:dau_quan:phuc_duc:1": "25941814888cd16f046490690827d7b8fa5e15da7e5c7ccefac99441699e1046",
      "P2:dau_quan:dien_trach:1": "1372d8e8be619afefcd4b92efada8cdaff4135a66782f78a7f6f61f4e2d63272",
      "P2:dau_quan:quan_loc:1": "fbb896842bf6c7b2fc483a4653c01798e7e14e9637a91a62a0620e4bbc61bec2",
      "P2:dau_quan:no_boc:1": "5c2022b9df88a11888470564a191dead38da1a5ccfb5cf296cd64ee06f512080",
      "P2:dau_quan:thien_di:1": "738c3095ff52d6442cf83cca4cbcfbec17f3061da56952e1fa2e4d7757dc084d",
      "P2:dau_quan:tat_ach:1": "4c10a97aa35f0ee7c4507e43cc1f8b1610c53d2ef2fc8f9e66b25475a949f491",
      "P2:dau_quan:tai_bach:1": "b5b6af4e30d0301fc7238535ca27b782497abebe24688373ac4f3f354ed51aca",
      "P2:dau_quan:tu_tuc:1": "152beb7170a64d526b3cb68e6b68dcb1632d4c46800ddbbdc983fbe46d6b3e57",
      "P2:dau_quan:phu_the:1": "017150731d015b775d82de72390e41f973ab8299cc1f489eeb2d0368cdf3c1d1",
      "P2:dau_quan:huynh_de:1": "c8b4b5d27dd2a964f64566a37e002bcd19eb231a351ffc0c17b6412db04d5e14",
      "P2:pha_toai:phu_mau:1": "5961855207612cc3753aea38477c6ebdc44fdc8277727f1e82b35f5b7b15d795",
      "P2:pha_toai:phuc_duc:1": "ea8417ed5c6aed72bd13822431c36d82795d027e51a74dbd58e46d832222aea3",
      "P2:pha_toai:dien_trach:1": "591f2c2c3361cedf301d335a6ec1c9cb0663582e406e39b3eda218937075a318",
      "P2:pha_toai:quan_loc:1": "feffd869448fe054422c257983eeac3ee83c1bc44aa63e165ae2f40d75450a54",
      "P2:pha_toai:no_boc:1": "2cdbb0df012ac95a70b92a897135be07ed1491d30608a3bf6b8483c14b4ddb3a",
      "P2:pha_toai:thien_di:1": "13939e86835862e1ed133a945ed756036d38615c3469a104c471c4f4c318086f",
      "P2:pha_toai:tat_ach:1": "fc51307e508f9a6be23f0a246615f8276db8958bb8b57355fbb544038cabd083",
      "P2:pha_toai:tai_bach:1": "0da16581dfd2fa5a3625978e5c0294cf8bb50fb6d9e71960fb3ef86f027eb77a",
      "P2:pha_toai:tu_tuc:1": "ab27f944a83fdefeb0023a3121d04900c0ff236cebe14e8b5d6415a8b4ecd0c2",
      "P2:pha_toai:phu_the:1": "75d895f4418e717d8473bb0e4045fef4d2448b6c966104ed3f6baf093bef05d4",
      "P2:pha_toai:huynh_de:1": "fa7349f5534f2d526b35464ebc73177ed7268dece128c613cbb15e1b146df943",
      "P2:thien_quan:menh:1": "bef8afdf2f1487f4b5b2ddf2cb3c739322a10e074efc346227f8e815a8b9c47f",
      "P2:thien_quan:phu_mau:1": "27c692faaf18eb2ebe275521eb75a7cd6791a5970eb0f3dd25ce49a6665857cf",
      "P2:thien_quan:phuc_duc:1": "44e041d354f64aad1ea98ac383d59bcf5e23d3714f676f5fc915c845e0f15a38",
      "P2:thien_quan:dien_trach:1": "6832ee77cddfd3188100178491c1bb73ff887d13d202c3a0449de5a0da4ddfb9",
      "P2:thien_quan:quan_loc:1": "727cc1c8907e31733884a08c10d7e8cd8fc9e38d2356d23bf80d5fcdb9b45848",
      "P2:thien_quan:no_boc:1": "1f6285b7560677694e0a659cab5c7b7b1874d19572faf2c127cc3def72162f94",
      "P2:thien_quan:thien_di:1": "e4c958e5f6d3bcdaf4d21af7ef8ba13e25cda3d002a34fdf1cc25295dfb38e3e",
      "P2:thien_quan:tat_ach:1": "8099605b98d9729a21efb7222d4144b7318211bc81daf2a4642e9570c88bc19b",
      "P2:thien_quan:tai_bach:1": "ec8462876907485dd81ae2a8c63e06f9e3cd93e72fd83e116e56dbd5a06952d5",
      "P2:thien_quan:tu_tuc:1": "ac39828cec444fc27ab352d7a7f3df9ecf4221ddef351674142df54893359a0a",
      "P2:thien_quan:phu_the:1": "81d37d4e0dc406ec5044855619005331a62ad25195399943626631643233b8f0",
      "P2:thien_quan:huynh_de:1": "c3a412d9eae5d4f1ab3c252a5bd24013395c9bfb8eff2a11d278fef270da8989",
      "P2:phuong_cac:menh:1": "aaa7ac0d49a7f478099920cb66304f74b0771e20a120aed98dcbf3e5d0f9811f",
      "P2:phuong_cac:phuc_duc:1": "a24f66a91fad7b2a25f99c3bf57b101930e962753baf711f978ba421cab960e5",
      "P2:phuong_cac:dien_trach:1": "a2a8f189ebbd591eb4d36fd47fb34db80443f29eae7b62dd730f002780021512",
      "P2:phuong_cac:quan_loc:1": "52d5c07b23d73419ef71ccf76acd3c6861979555ea7b96fb8b2a7985a61176bd",
      "P2:phuong_cac:tat_ach:1": "6ab4daed92e23dccc47b51565ede9fe65d108c589ff971f359e73ebefe82c903",
      "P2:phuong_cac:tai_bach:1": "567ae947f8f96cf2eae24479fc1fb7c8ed557fc0109f5157174f83e4c089764c",
      "P2:phuong_cac:tu_tuc:1": "795057f7fafc472ac7acd0fd2764b95cc822dd6f8adb707b4bd0872f93c7ddd9",
      "P2:phuong_cac:phu_the:1": "f86460efb7ac80c1b403fa54f6c5b8184ab66bd7e8e13ddc6e3c9272dbcfa778",
      "P2:long_tri:menh:1": "b4a4c19b35876e7c97cca8b83da5a884b4723060320bf1ea73fbedeef2304715",
      "P2:long_tri:phuc_duc:1": "bdaf31be1d72f62765679ba5cf917830a9844d8efc10544607ccbfa4d9955c99",
      "P2:long_tri:dien_trach:1": "c5b4a32c9beba1dae8d23f92f922c982c3e10212658e25ccd5616bf6119fbfac",
      "P2:long_tri:quan_loc:1": "5fe215fc24f9d4dbaa0483a31af59b969123f938338de7edb3e9364500ea013e",
      "P2:long_tri:tat_ach:1": "19821c92b0e65494be909d032b0279896fec02da4eace779a0a19fe41bf8eadc",
      "P2:long_tri:tai_bach:1": "20530d7d7b26fa7e62010a4bf4324eba5eaeaf8dc7769c0529e8608a150cb7e2",
      "P2:long_tri:tu_tuc:1": "5ac4f7a6fbfc5375b9ca3139ef246b6ecbdb6cdc1e7d0e11daeaa1a8d474c89e",
      "P2:long_tri:phu_the:1": "7df928a186011441b2fd99d82414288ea1b9b07e323fc0cdff94b627f9da35bc",
      "P2:thien_phuc:menh:1": "1c146357598f24153d6016f98725fe09ed5fd038876f5f09daed25aacf2629eb",
      "P2:thien_phuc:phu_mau:1": "635a7c58a4784331dd1a16156b153dc76d0abb0c9b26c9cc5b5d9870996ac1b3",
      "P2:thien_phuc:phuc_duc:1": "e8ce13b121b3bdf034445c6c7e6d1af6b541a986b995bb09c31d8d92717a3ad8",
      "P2:thien_phuc:dien_trach:1": "5dc8af8b36c9765ba447212cc9b89bd04e18a8a58334d3a431d8fca786575e86",
      "P2:thien_phuc:quan_loc:1": "abd7224747e7b722f732bc97a207c35f6e485451922e947c4e6016fe46aa8b4f",
      "P2:thien_phuc:no_boc:1": "68448a8fb531adcbe7e77d68275e9f36743da2c79167a01f281997668e23b33a",
      "P2:thien_phuc:thien_di:1": "811bab882b523a546d4dacd8d488073a13bfbb4e990036f6a3ec99f5c327091c",
      "P2:thien_phuc:tat_ach:1": "77c1853282a331a9106334124c26003d0999161f706f3b2bdca2aa8d216367a8",
      "P2:thien_phuc:tai_bach:1": "9cc129a300f0c459bd6c4add67c1ba73bca2119275d4a4414779c55846188267",
      "P2:thien_phuc:tu_tuc:1": "966f85b5948386d0d64b59b475aaf1cb9888ebaa5853b6c6208f9f3b30c1e8a3",
      "P2:thien_phuc:phu_the:1": "de42194066e2abf0229c66efe568a77889ce6a203c4fba9ecedcb96a67ce0811",
      "P2:thien_phuc:huynh_de:1": "cd505340123d1b2ca22e019f4e8fba349d8fd42ae8a5276040d7b25c5ed118f0",
      "P2:thien_khong:phu_mau:1": "e6f79ef4e49b562f03dae0e655f5f2891ca20f04ea8c5b05be6e4927c23ed193",
      "P2:thien_khong:phuc_duc:1": "46e1c885f7ef1d544cc3f30690be04c1a85707138e25095862816ce1cb613b8e",
      "P2:thien_khong:dien_trach:1": "8716edf9c5f14edefd7417bbdb674af59995f7912d91fccc2f63bce29ab831b4",
      "P2:thien_khong:quan_loc:1": "5b31531f63a276709f0b76e2f4a387233dfd449b26dacfbb84eb435bb25ce376",
      "P2:thien_khong:no_boc:1": "c5bf50779e05bd09afed77db1c73c379677d7567aed6ad938f4ccec111b9b7ae",
      "P2:thien_khong:thien_di:1": "d4a52e21b32493b66f10bc6ed9e4e2c7d3ea6c5218d01699ab9255af971faf87",
      "P2:thien_khong:tat_ach:1": "0917a1c1b966c70602de4f9827ea570db485156ca1581ecb2aa53e738835dd45",
      "P2:thien_khong:tai_bach:1": "53fac7d31051fe62d55d6d3c8c42a36f801501471ddc279293e675e924354ec7",
      "P2:thien_khong:tu_tuc:1": "df51505318462b8bfd045702fcd317f02bda7fafe4ab1ec67de494060e4f9f8f",
      "P2:thien_khong:phu_the:1": "3e5b4922b35995f690a2ae28a21003a1f0836c64c45572c1ebc8c94b5808a279",
      "P2:thien_khong:huynh_de:1": "092a7781f8c8ca03a338da7e7ca384c2a0f759d7c30a6bf805d8f9bc5feafebf",
      "P2:dao_hoa:menh:1": "8c5e5619e7af6f2b5e03eaee7fbfa86246865f2604ffb6aa551954400e3cea25",
      "P2:dao_hoa:phu_mau:1": "ee2957022090a7efbe83e1f4c574bb7909ea63c65c4e0c60c0cdf9cb7e6a1d80",
      "P2:dao_hoa:phuc_duc:1": "8d0f59672de8bc8d15b3ebd202c5629475c08aff80cfbf5caa0889b8c17c9557"
    }
  },
  {
    "cohortId": "supporting-levelc-rem-4",
    "cohort": "docs/engineering/release-preparation/supporting-levelc-rem-4/candidates.authored.json",
    "cohortSha256": "81bddc0e960fd130e8ea268f008b959b13a64f1de344db4b5d950edcd79228ef",
    "units": "docs/knowledge/research/v3-p2-supporting-levelc-rem-4/units.json",
    "unitsSha256": "59cfc344ae9d6de45e0a0d76c6f6b4b637bb814d628ea5bebdad78c3a6d1a8d0",
    "sourceFamily": "SUPPORTING_LEVEL_C_DERIVED",
    "unitIds": [
      "P2:dao_hoa:dien_trach:1",
      "P2:dao_hoa:quan_loc:1",
      "P2:dao_hoa:no_boc:1",
      "P2:dao_hoa:thien_di:1",
      "P2:dao_hoa:tat_ach:1",
      "P2:dao_hoa:tai_bach:1",
      "P2:dao_hoa:tu_tuc:1",
      "P2:dao_hoa:phu_the:1",
      "P2:dao_hoa:huynh_de:1",
      "P2:luu_ha:phu_mau:1",
      "P2:luu_ha:phuc_duc:1",
      "P2:luu_ha:dien_trach:1",
      "P2:luu_ha:quan_loc:1",
      "P2:luu_ha:no_boc:1",
      "P2:luu_ha:thien_di:1",
      "P2:luu_ha:tat_ach:1",
      "P2:luu_ha:tai_bach:1",
      "P2:luu_ha:tu_tuc:1",
      "P2:luu_ha:phu_the:1",
      "P2:luu_ha:huynh_de:1",
      "P2:thien_khoi:menh:1",
      "P2:thien_khoi:phu_mau:1",
      "P2:thien_khoi:phuc_duc:1",
      "P2:thien_khoi:dien_trach:1",
      "P2:thien_khoi:quan_loc:1",
      "P2:thien_khoi:no_boc:1",
      "P2:thien_khoi:thien_di:1",
      "P2:thien_khoi:tat_ach:1",
      "P2:thien_khoi:tai_bach:1",
      "P2:thien_khoi:tu_tuc:1",
      "P2:thien_khoi:phu_the:1",
      "P2:thien_khoi:huynh_de:1",
      "P2:thien_viet:menh:1",
      "P2:thien_viet:phu_mau:1",
      "P2:thien_viet:phuc_duc:1",
      "P2:thien_viet:dien_trach:1",
      "P2:thien_viet:quan_loc:1",
      "P2:thien_viet:no_boc:1",
      "P2:thien_viet:thien_di:1",
      "P2:thien_viet:tat_ach:1",
      "P2:thien_viet:tai_bach:1",
      "P2:thien_viet:tu_tuc:1",
      "P2:thien_viet:phu_the:1",
      "P2:thien_viet:huynh_de:1",
      "P2:tieu_hao:menh:1",
      "P2:tieu_hao:phu_mau:1",
      "P2:tieu_hao:quan_loc:1",
      "P2:tieu_hao:no_boc:1",
      "P2:tieu_hao:thien_di:1",
      "P2:tieu_hao:tat_ach:1",
      "P2:tieu_hao:tu_tuc:1",
      "P2:tieu_hao:huynh_de:1",
      "P2:tang_mon:menh:1",
      "P2:tang_mon:phu_mau:1",
      "P2:tang_mon:phuc_duc:1",
      "P2:tang_mon:dien_trach:1",
      "P2:tang_mon:quan_loc:1",
      "P2:tang_mon:no_boc:1",
      "P2:tang_mon:thien_di:1",
      "P2:tang_mon:tat_ach:1",
      "P2:tang_mon:tai_bach:1",
      "P2:tang_mon:tu_tuc:1",
      "P2:tang_mon:phu_the:1",
      "P2:tang_mon:huynh_de:1",
      "P2:bach_ho:menh:1",
      "P2:bach_ho:phu_mau:1",
      "P2:bach_ho:phuc_duc:1",
      "P2:bach_ho:dien_trach:1",
      "P2:bach_ho:quan_loc:1",
      "P2:bach_ho:no_boc:1",
      "P2:bach_ho:thien_di:1",
      "P2:bach_ho:tat_ach:1",
      "P2:bach_ho:tai_bach:1",
      "P2:bach_ho:tu_tuc:1",
      "P2:bach_ho:phu_the:1",
      "P2:bach_ho:huynh_de:1",
      "P2:thien_khoc:menh:1",
      "P2:thien_khoc:phu_mau:1",
      "P2:thien_khoc:phuc_duc:1",
      "P2:thien_khoc:dien_trach:1",
      "P2:thien_khoc:quan_loc:1",
      "P2:thien_khoc:no_boc:1",
      "P2:thien_khoc:thien_di:1",
      "P2:thien_khoc:tat_ach:1",
      "P2:thien_khoc:tai_bach:1",
      "P2:thien_khoc:tu_tuc:1",
      "P2:thien_khoc:phu_the:1",
      "P2:thien_khoc:huynh_de:1",
      "P2:thien_hu:menh:1",
      "P2:thien_hu:phu_mau:1",
      "P2:thien_hu:phuc_duc:1",
      "P2:thien_hu:dien_trach:1",
      "P2:thien_hu:quan_loc:1",
      "P2:thien_hu:no_boc:1",
      "P2:thien_hu:thien_di:1",
      "P2:thien_hu:tat_ach:1",
      "P2:thien_hu:tai_bach:1",
      "P2:thien_hu:tu_tuc:1",
      "P2:thien_hu:phu_the:1",
      "P2:thien_hu:huynh_de:1",
      "P2:tam_thai:menh:1",
      "P2:tam_thai:phu_mau:1",
      "P2:tam_thai:phuc_duc:1",
      "P2:tam_thai:dien_trach:1",
      "P2:tam_thai:quan_loc:1",
      "P2:tam_thai:no_boc:1",
      "P2:tam_thai:thien_di:1",
      "P2:tam_thai:tat_ach:1",
      "P2:tam_thai:tai_bach:1",
      "P2:tam_thai:tu_tuc:1",
      "P2:tam_thai:phu_the:1",
      "P2:tam_thai:huynh_de:1",
      "P2:bat_toa:menh:1",
      "P2:bat_toa:phu_mau:1",
      "P2:bat_toa:phuc_duc:1",
      "P2:bat_toa:dien_trach:1",
      "P2:bat_toa:quan_loc:1",
      "P2:bat_toa:no_boc:1",
      "P2:bat_toa:thien_di:1",
      "P2:bat_toa:tat_ach:1",
      "P2:bat_toa:tai_bach:1",
      "P2:bat_toa:tu_tuc:1",
      "P2:bat_toa:phu_the:1",
      "P2:bat_toa:huynh_de:1",
      "P2:an_quang:menh:1",
      "P2:an_quang:phuc_duc:1",
      "P2:an_quang:dien_trach:1",
      "P2:an_quang:quan_loc:1",
      "P2:an_quang:tai_bach:1",
      "P2:an_quang:tu_tuc:1",
      "P2:an_quang:phu_the:1",
      "P2:an_quang:huynh_de:1",
      "P2:thien_quy:menh:1",
      "P2:thien_quy:phu_mau:1",
      "P2:thien_quy:phuc_duc:1",
      "P2:thien_quy:dien_trach:1",
      "P2:thien_quy:quan_loc:1",
      "P2:thien_quy:no_boc:1",
      "P2:thien_quy:thien_di:1",
      "P2:thien_quy:tat_ach:1"
    ],
    "publicIdentities": {
      "P2:dao_hoa:dien_trach:1": [
        "dao_hoa",
        "dien_trach",
        [],
        "unfavourable"
      ],
      "P2:dao_hoa:quan_loc:1": [
        "dao_hoa",
        "quan_loc",
        [],
        "unfavourable"
      ],
      "P2:dao_hoa:no_boc:1": [
        "dao_hoa",
        "no_boc",
        [],
        "unfavourable"
      ],
      "P2:dao_hoa:thien_di:1": [
        "dao_hoa",
        "thien_di",
        [],
        "unfavourable"
      ],
      "P2:dao_hoa:tat_ach:1": [
        "dao_hoa",
        "tat_ach",
        [],
        "unfavourable"
      ],
      "P2:dao_hoa:tai_bach:1": [
        "dao_hoa",
        "tai_bach",
        [],
        "unfavourable"
      ],
      "P2:dao_hoa:tu_tuc:1": [
        "dao_hoa",
        "tu_tuc",
        [],
        "unfavourable"
      ],
      "P2:dao_hoa:phu_the:1": [
        "dao_hoa",
        "phu_the",
        [],
        "unfavourable"
      ],
      "P2:dao_hoa:huynh_de:1": [
        "dao_hoa",
        "huynh_de",
        [],
        "unfavourable"
      ],
      "P2:luu_ha:phu_mau:1": [
        "luu_ha",
        "phu_mau",
        [],
        "unfavourable"
      ],
      "P2:luu_ha:phuc_duc:1": [
        "luu_ha",
        "phuc_duc",
        [],
        "unfavourable"
      ],
      "P2:luu_ha:dien_trach:1": [
        "luu_ha",
        "dien_trach",
        [],
        "unfavourable"
      ],
      "P2:luu_ha:quan_loc:1": [
        "luu_ha",
        "quan_loc",
        [],
        "unfavourable"
      ],
      "P2:luu_ha:no_boc:1": [
        "luu_ha",
        "no_boc",
        [],
        "unfavourable"
      ],
      "P2:luu_ha:thien_di:1": [
        "luu_ha",
        "thien_di",
        [],
        "unfavourable"
      ],
      "P2:luu_ha:tat_ach:1": [
        "luu_ha",
        "tat_ach",
        [],
        "unfavourable"
      ],
      "P2:luu_ha:tai_bach:1": [
        "luu_ha",
        "tai_bach",
        [],
        "unfavourable"
      ],
      "P2:luu_ha:tu_tuc:1": [
        "luu_ha",
        "tu_tuc",
        [],
        "unfavourable"
      ],
      "P2:luu_ha:phu_the:1": [
        "luu_ha",
        "phu_the",
        [],
        "unfavourable"
      ],
      "P2:luu_ha:huynh_de:1": [
        "luu_ha",
        "huynh_de",
        [],
        "unfavourable"
      ],
      "P2:thien_khoi:menh:1": [
        "thien_khoi",
        "menh",
        [],
        "mixed"
      ],
      "P2:thien_khoi:phu_mau:1": [
        "thien_khoi",
        "phu_mau",
        [],
        "mixed"
      ],
      "P2:thien_khoi:phuc_duc:1": [
        "thien_khoi",
        "phuc_duc",
        [],
        "mixed"
      ],
      "P2:thien_khoi:dien_trach:1": [
        "thien_khoi",
        "dien_trach",
        [],
        "mixed"
      ],
      "P2:thien_khoi:quan_loc:1": [
        "thien_khoi",
        "quan_loc",
        [],
        "mixed"
      ],
      "P2:thien_khoi:no_boc:1": [
        "thien_khoi",
        "no_boc",
        [],
        "mixed"
      ],
      "P2:thien_khoi:thien_di:1": [
        "thien_khoi",
        "thien_di",
        [],
        "mixed"
      ],
      "P2:thien_khoi:tat_ach:1": [
        "thien_khoi",
        "tat_ach",
        [],
        "mixed"
      ],
      "P2:thien_khoi:tai_bach:1": [
        "thien_khoi",
        "tai_bach",
        [],
        "mixed"
      ],
      "P2:thien_khoi:tu_tuc:1": [
        "thien_khoi",
        "tu_tuc",
        [],
        "mixed"
      ],
      "P2:thien_khoi:phu_the:1": [
        "thien_khoi",
        "phu_the",
        [],
        "mixed"
      ],
      "P2:thien_khoi:huynh_de:1": [
        "thien_khoi",
        "huynh_de",
        [],
        "mixed"
      ],
      "P2:thien_viet:menh:1": [
        "thien_viet",
        "menh",
        [],
        "mixed"
      ],
      "P2:thien_viet:phu_mau:1": [
        "thien_viet",
        "phu_mau",
        [],
        "mixed"
      ],
      "P2:thien_viet:phuc_duc:1": [
        "thien_viet",
        "phuc_duc",
        [],
        "mixed"
      ],
      "P2:thien_viet:dien_trach:1": [
        "thien_viet",
        "dien_trach",
        [],
        "mixed"
      ],
      "P2:thien_viet:quan_loc:1": [
        "thien_viet",
        "quan_loc",
        [],
        "mixed"
      ],
      "P2:thien_viet:no_boc:1": [
        "thien_viet",
        "no_boc",
        [],
        "mixed"
      ],
      "P2:thien_viet:thien_di:1": [
        "thien_viet",
        "thien_di",
        [],
        "mixed"
      ],
      "P2:thien_viet:tat_ach:1": [
        "thien_viet",
        "tat_ach",
        [],
        "mixed"
      ],
      "P2:thien_viet:tai_bach:1": [
        "thien_viet",
        "tai_bach",
        [],
        "mixed"
      ],
      "P2:thien_viet:tu_tuc:1": [
        "thien_viet",
        "tu_tuc",
        [],
        "mixed"
      ],
      "P2:thien_viet:phu_the:1": [
        "thien_viet",
        "phu_the",
        [],
        "mixed"
      ],
      "P2:thien_viet:huynh_de:1": [
        "thien_viet",
        "huynh_de",
        [],
        "mixed"
      ],
      "P2:tieu_hao:menh:1": [
        "tieu_hao",
        "menh",
        [],
        "unfavourable"
      ],
      "P2:tieu_hao:phu_mau:1": [
        "tieu_hao",
        "phu_mau",
        [],
        "unfavourable"
      ],
      "P2:tieu_hao:quan_loc:1": [
        "tieu_hao",
        "quan_loc",
        [],
        "unfavourable"
      ],
      "P2:tieu_hao:no_boc:1": [
        "tieu_hao",
        "no_boc",
        [],
        "unfavourable"
      ],
      "P2:tieu_hao:thien_di:1": [
        "tieu_hao",
        "thien_di",
        [],
        "unfavourable"
      ],
      "P2:tieu_hao:tat_ach:1": [
        "tieu_hao",
        "tat_ach",
        [],
        "unfavourable"
      ],
      "P2:tieu_hao:tu_tuc:1": [
        "tieu_hao",
        "tu_tuc",
        [],
        "unfavourable"
      ],
      "P2:tieu_hao:huynh_de:1": [
        "tieu_hao",
        "huynh_de",
        [],
        "unfavourable"
      ],
      "P2:tang_mon:menh:1": [
        "tang_mon",
        "menh",
        [],
        "mixed"
      ],
      "P2:tang_mon:phu_mau:1": [
        "tang_mon",
        "phu_mau",
        [],
        "mixed"
      ],
      "P2:tang_mon:phuc_duc:1": [
        "tang_mon",
        "phuc_duc",
        [],
        "mixed"
      ],
      "P2:tang_mon:dien_trach:1": [
        "tang_mon",
        "dien_trach",
        [],
        "mixed"
      ],
      "P2:tang_mon:quan_loc:1": [
        "tang_mon",
        "quan_loc",
        [],
        "mixed"
      ],
      "P2:tang_mon:no_boc:1": [
        "tang_mon",
        "no_boc",
        [],
        "mixed"
      ],
      "P2:tang_mon:thien_di:1": [
        "tang_mon",
        "thien_di",
        [],
        "mixed"
      ],
      "P2:tang_mon:tat_ach:1": [
        "tang_mon",
        "tat_ach",
        [],
        "mixed"
      ],
      "P2:tang_mon:tai_bach:1": [
        "tang_mon",
        "tai_bach",
        [],
        "mixed"
      ],
      "P2:tang_mon:tu_tuc:1": [
        "tang_mon",
        "tu_tuc",
        [],
        "mixed"
      ],
      "P2:tang_mon:phu_the:1": [
        "tang_mon",
        "phu_the",
        [],
        "mixed"
      ],
      "P2:tang_mon:huynh_de:1": [
        "tang_mon",
        "huynh_de",
        [],
        "mixed"
      ],
      "P2:bach_ho:menh:1": [
        "bach_ho",
        "menh",
        [],
        "mixed"
      ],
      "P2:bach_ho:phu_mau:1": [
        "bach_ho",
        "phu_mau",
        [],
        "mixed"
      ],
      "P2:bach_ho:phuc_duc:1": [
        "bach_ho",
        "phuc_duc",
        [],
        "mixed"
      ],
      "P2:bach_ho:dien_trach:1": [
        "bach_ho",
        "dien_trach",
        [],
        "mixed"
      ],
      "P2:bach_ho:quan_loc:1": [
        "bach_ho",
        "quan_loc",
        [],
        "mixed"
      ],
      "P2:bach_ho:no_boc:1": [
        "bach_ho",
        "no_boc",
        [],
        "mixed"
      ],
      "P2:bach_ho:thien_di:1": [
        "bach_ho",
        "thien_di",
        [],
        "mixed"
      ],
      "P2:bach_ho:tat_ach:1": [
        "bach_ho",
        "tat_ach",
        [],
        "mixed"
      ],
      "P2:bach_ho:tai_bach:1": [
        "bach_ho",
        "tai_bach",
        [],
        "mixed"
      ],
      "P2:bach_ho:tu_tuc:1": [
        "bach_ho",
        "tu_tuc",
        [],
        "mixed"
      ],
      "P2:bach_ho:phu_the:1": [
        "bach_ho",
        "phu_the",
        [],
        "mixed"
      ],
      "P2:bach_ho:huynh_de:1": [
        "bach_ho",
        "huynh_de",
        [],
        "mixed"
      ],
      "P2:thien_khoc:menh:1": [
        "thien_khoc",
        "menh",
        [],
        "mixed"
      ],
      "P2:thien_khoc:phu_mau:1": [
        "thien_khoc",
        "phu_mau",
        [],
        "mixed"
      ],
      "P2:thien_khoc:phuc_duc:1": [
        "thien_khoc",
        "phuc_duc",
        [],
        "mixed"
      ],
      "P2:thien_khoc:dien_trach:1": [
        "thien_khoc",
        "dien_trach",
        [],
        "mixed"
      ],
      "P2:thien_khoc:quan_loc:1": [
        "thien_khoc",
        "quan_loc",
        [],
        "mixed"
      ],
      "P2:thien_khoc:no_boc:1": [
        "thien_khoc",
        "no_boc",
        [],
        "mixed"
      ],
      "P2:thien_khoc:thien_di:1": [
        "thien_khoc",
        "thien_di",
        [],
        "mixed"
      ],
      "P2:thien_khoc:tat_ach:1": [
        "thien_khoc",
        "tat_ach",
        [],
        "mixed"
      ],
      "P2:thien_khoc:tai_bach:1": [
        "thien_khoc",
        "tai_bach",
        [],
        "mixed"
      ],
      "P2:thien_khoc:tu_tuc:1": [
        "thien_khoc",
        "tu_tuc",
        [],
        "mixed"
      ],
      "P2:thien_khoc:phu_the:1": [
        "thien_khoc",
        "phu_the",
        [],
        "mixed"
      ],
      "P2:thien_khoc:huynh_de:1": [
        "thien_khoc",
        "huynh_de",
        [],
        "mixed"
      ],
      "P2:thien_hu:menh:1": [
        "thien_hu",
        "menh",
        [],
        "mixed"
      ],
      "P2:thien_hu:phu_mau:1": [
        "thien_hu",
        "phu_mau",
        [],
        "mixed"
      ],
      "P2:thien_hu:phuc_duc:1": [
        "thien_hu",
        "phuc_duc",
        [],
        "mixed"
      ],
      "P2:thien_hu:dien_trach:1": [
        "thien_hu",
        "dien_trach",
        [],
        "mixed"
      ],
      "P2:thien_hu:quan_loc:1": [
        "thien_hu",
        "quan_loc",
        [],
        "mixed"
      ],
      "P2:thien_hu:no_boc:1": [
        "thien_hu",
        "no_boc",
        [],
        "mixed"
      ],
      "P2:thien_hu:thien_di:1": [
        "thien_hu",
        "thien_di",
        [],
        "mixed"
      ],
      "P2:thien_hu:tat_ach:1": [
        "thien_hu",
        "tat_ach",
        [],
        "mixed"
      ],
      "P2:thien_hu:tai_bach:1": [
        "thien_hu",
        "tai_bach",
        [],
        "mixed"
      ],
      "P2:thien_hu:tu_tuc:1": [
        "thien_hu",
        "tu_tuc",
        [],
        "mixed"
      ],
      "P2:thien_hu:phu_the:1": [
        "thien_hu",
        "phu_the",
        [],
        "mixed"
      ],
      "P2:thien_hu:huynh_de:1": [
        "thien_hu",
        "huynh_de",
        [],
        "mixed"
      ],
      "P2:tam_thai:menh:1": [
        "tam_thai",
        "menh",
        [],
        "favourable"
      ],
      "P2:tam_thai:phu_mau:1": [
        "tam_thai",
        "phu_mau",
        [],
        "favourable"
      ],
      "P2:tam_thai:phuc_duc:1": [
        "tam_thai",
        "phuc_duc",
        [],
        "favourable"
      ],
      "P2:tam_thai:dien_trach:1": [
        "tam_thai",
        "dien_trach",
        [],
        "favourable"
      ],
      "P2:tam_thai:quan_loc:1": [
        "tam_thai",
        "quan_loc",
        [],
        "favourable"
      ],
      "P2:tam_thai:no_boc:1": [
        "tam_thai",
        "no_boc",
        [],
        "favourable"
      ],
      "P2:tam_thai:thien_di:1": [
        "tam_thai",
        "thien_di",
        [],
        "favourable"
      ],
      "P2:tam_thai:tat_ach:1": [
        "tam_thai",
        "tat_ach",
        [],
        "favourable"
      ],
      "P2:tam_thai:tai_bach:1": [
        "tam_thai",
        "tai_bach",
        [],
        "favourable"
      ],
      "P2:tam_thai:tu_tuc:1": [
        "tam_thai",
        "tu_tuc",
        [],
        "favourable"
      ],
      "P2:tam_thai:phu_the:1": [
        "tam_thai",
        "phu_the",
        [],
        "favourable"
      ],
      "P2:tam_thai:huynh_de:1": [
        "tam_thai",
        "huynh_de",
        [],
        "favourable"
      ],
      "P2:bat_toa:menh:1": [
        "bat_toa",
        "menh",
        [],
        "favourable"
      ],
      "P2:bat_toa:phu_mau:1": [
        "bat_toa",
        "phu_mau",
        [],
        "favourable"
      ],
      "P2:bat_toa:phuc_duc:1": [
        "bat_toa",
        "phuc_duc",
        [],
        "favourable"
      ],
      "P2:bat_toa:dien_trach:1": [
        "bat_toa",
        "dien_trach",
        [],
        "favourable"
      ],
      "P2:bat_toa:quan_loc:1": [
        "bat_toa",
        "quan_loc",
        [],
        "favourable"
      ],
      "P2:bat_toa:no_boc:1": [
        "bat_toa",
        "no_boc",
        [],
        "favourable"
      ],
      "P2:bat_toa:thien_di:1": [
        "bat_toa",
        "thien_di",
        [],
        "favourable"
      ],
      "P2:bat_toa:tat_ach:1": [
        "bat_toa",
        "tat_ach",
        [],
        "favourable"
      ],
      "P2:bat_toa:tai_bach:1": [
        "bat_toa",
        "tai_bach",
        [],
        "favourable"
      ],
      "P2:bat_toa:tu_tuc:1": [
        "bat_toa",
        "tu_tuc",
        [],
        "favourable"
      ],
      "P2:bat_toa:phu_the:1": [
        "bat_toa",
        "phu_the",
        [],
        "favourable"
      ],
      "P2:bat_toa:huynh_de:1": [
        "bat_toa",
        "huynh_de",
        [],
        "favourable"
      ],
      "P2:an_quang:menh:1": [
        "an_quang",
        "menh",
        [],
        "favourable"
      ],
      "P2:an_quang:phuc_duc:1": [
        "an_quang",
        "phuc_duc",
        [],
        "favourable"
      ],
      "P2:an_quang:dien_trach:1": [
        "an_quang",
        "dien_trach",
        [],
        "favourable"
      ],
      "P2:an_quang:quan_loc:1": [
        "an_quang",
        "quan_loc",
        [],
        "favourable"
      ],
      "P2:an_quang:tai_bach:1": [
        "an_quang",
        "tai_bach",
        [],
        "favourable"
      ],
      "P2:an_quang:tu_tuc:1": [
        "an_quang",
        "tu_tuc",
        [],
        "favourable"
      ],
      "P2:an_quang:phu_the:1": [
        "an_quang",
        "phu_the",
        [],
        "favourable"
      ],
      "P2:an_quang:huynh_de:1": [
        "an_quang",
        "huynh_de",
        [],
        "favourable"
      ],
      "P2:thien_quy:menh:1": [
        "thien_quy",
        "menh",
        [],
        "favourable"
      ],
      "P2:thien_quy:phu_mau:1": [
        "thien_quy",
        "phu_mau",
        [],
        "favourable"
      ],
      "P2:thien_quy:phuc_duc:1": [
        "thien_quy",
        "phuc_duc",
        [],
        "favourable"
      ],
      "P2:thien_quy:dien_trach:1": [
        "thien_quy",
        "dien_trach",
        [],
        "favourable"
      ],
      "P2:thien_quy:quan_loc:1": [
        "thien_quy",
        "quan_loc",
        [],
        "favourable"
      ],
      "P2:thien_quy:no_boc:1": [
        "thien_quy",
        "no_boc",
        [],
        "favourable"
      ],
      "P2:thien_quy:thien_di:1": [
        "thien_quy",
        "thien_di",
        [],
        "favourable"
      ],
      "P2:thien_quy:tat_ach:1": [
        "thien_quy",
        "tat_ach",
        [],
        "favourable"
      ]
    },
    "definitions": {
      "P2:dao_hoa:dien_trach:1": "256402e0df67b4aa19a318898d312906a64f675d3e2a9684e0ebdb57c69138b6",
      "P2:dao_hoa:quan_loc:1": "8cc7fb460d96e082087e415bbcc3a4d2dfa2b526de09d9e9ba1c86e05a689903",
      "P2:dao_hoa:no_boc:1": "fa70b93beff0651b9fd65a02ea0948eee767291fc7ca65a0da1a3db1ee34e8d0",
      "P2:dao_hoa:thien_di:1": "983525bf012ca3eee42578a9c61be89b87a68d480ea9fec74c5ab111b039afa4",
      "P2:dao_hoa:tat_ach:1": "70bce51c092342e2b42db8dce9a000f8d88d887cc3dd37b87f933033b2cdd533",
      "P2:dao_hoa:tai_bach:1": "d957b115ae30396de6ed66ef65010b8795df9fa97f6fdfd0be377c1803249568",
      "P2:dao_hoa:tu_tuc:1": "262ef0e982b160ce8f6ea38807905bad610993b8f5ca50982384f58bcf4ebe5b",
      "P2:dao_hoa:phu_the:1": "d91e82301fd3cf59a2d21ee096b8ca52c8d633d6a57cbba3dbd59a009a490834",
      "P2:dao_hoa:huynh_de:1": "a629ac53dacc8f72d519f17d55d9053b1ad6fb26a0b0f42cf0ed40c90b9413d0",
      "P2:luu_ha:phu_mau:1": "41c18fff486a552afa11a75884ff9d0390abdbb37bd6414d115e1fd67c37e1af",
      "P2:luu_ha:phuc_duc:1": "bfc1bf4eb4eeaf8d9c0ff33a55db61eb182a963172567e6e216853bee691f75a",
      "P2:luu_ha:dien_trach:1": "4093453cd3d6aebb87b279104fe4137836f0553276ee1d66afd6762a971dc6ee",
      "P2:luu_ha:quan_loc:1": "aca4c3503be2898d62d0d5378bb4052e3d84d7fa555ea204d64d1c591ae0661d",
      "P2:luu_ha:no_boc:1": "ef92d8935f185e9567251c3dc73b1aa06a5ef4ce3444aab9c5ca9906b3ac2de9",
      "P2:luu_ha:thien_di:1": "e8eac683ed93091e826abf4cad8b5e69574d67704455bc333f466411c36f241d",
      "P2:luu_ha:tat_ach:1": "7a8961bea2dab3c9922c215b42d4ddacbdbd5e1840720ef2d8d23d7422a849ca",
      "P2:luu_ha:tai_bach:1": "d5aaefdc5a98fb3a8ff83e4f9e13728ee80a3599fae63ffa0afc7ee9998ace76",
      "P2:luu_ha:tu_tuc:1": "91a21f5e408d6297d6d00cad80c7274ea26e7eb5fc14ea2096fc377c5fe91562",
      "P2:luu_ha:phu_the:1": "eccfa1a5255e68abcabaa0d6e6f650eb398409638463ffe36ad80e3352296d00",
      "P2:luu_ha:huynh_de:1": "e6fae4b14501df268566146fc893bbbc0c56b803a40555ac7d083c5020cf70b4",
      "P2:thien_khoi:menh:1": "e60a8fcd02247219ca854c65083b0bc51609924331550f15ac75aa4ce57465d5",
      "P2:thien_khoi:phu_mau:1": "63a6186d9762c9dd831e0233e3f8ea49d1a3e2f1f467278108191be77f9563ae",
      "P2:thien_khoi:phuc_duc:1": "68efdabd27e186412994e19f48df9f925b5828ab8ee1b8b44c0b16a1ff47c33c",
      "P2:thien_khoi:dien_trach:1": "8ed3ebc938a63b0afe80ffda460d647a97e66b9ecc2cf66fbd19696f42ebb9fe",
      "P2:thien_khoi:quan_loc:1": "52495abf5957cd6f45abe9f16d91adbcfe15a98cd27069910b91348fb2815ce2",
      "P2:thien_khoi:no_boc:1": "faef6e87bd1f5234e110b6c9b266eb774ac353009c2786954dd19e72770e8b01",
      "P2:thien_khoi:thien_di:1": "a7216fe3a0b075525c776601fcfa06a178455096f0c7e68abaf6e23c26610e55",
      "P2:thien_khoi:tat_ach:1": "5afcd96284c07fc08e3c5aaa5a5358c7eedc7fd226f601316de30aabf21251f1",
      "P2:thien_khoi:tai_bach:1": "62258eb4584cdbc7a5633235686ca758018f95c90c9a0a00233e8d4eeaf5d1b5",
      "P2:thien_khoi:tu_tuc:1": "de7e7e418241ab0f2182f3771f9a1e5fd7800d216a7e9e51aa05806b5924c163",
      "P2:thien_khoi:phu_the:1": "16b7ed87b93bcdfdc9f1a5b1d9b4cdd6e22c16a625ac5be38de4754633de457d",
      "P2:thien_khoi:huynh_de:1": "35bcb29fa8b0a39ff1e3ea09f103088a1651b35d74b345b26b4a31e2526cd97c",
      "P2:thien_viet:menh:1": "a4a05607c69a6f76847ec4e5d09913ecfe01bf6a2ec9b22c3bc5e951be0d58bf",
      "P2:thien_viet:phu_mau:1": "26c30ad47c4e2cb13a764dd1410c17d78d255b466058c45742d844206d2a726e",
      "P2:thien_viet:phuc_duc:1": "d2da6af1504674124da86bfee586ed0f72f15383c030b023db84b444f8e20599",
      "P2:thien_viet:dien_trach:1": "f8443fcdf11d1ba683168de7588f8617cbe3af5e17dc3bbd6ef237a7e6f5cb11",
      "P2:thien_viet:quan_loc:1": "aec8c8d5716582403da965c21d095c19a4fe08390083a1382342cc1876330b03",
      "P2:thien_viet:no_boc:1": "9196263274355df6c8606c7f51fa1542c4ea732cdda04f28ae1886464e1c0450",
      "P2:thien_viet:thien_di:1": "355c384494d7aa6eeddf91e44cb9dcd7e16aae1961da668fad0b78298d7d09a6",
      "P2:thien_viet:tat_ach:1": "b094179fd65d7da376d2f5be74fe624aa113cd9d673f98ce593dec8a7beb9622",
      "P2:thien_viet:tai_bach:1": "740d0e13342ba19f5036607134f2ee60ca4b3924ec148bc0c8cb8dfded063462",
      "P2:thien_viet:tu_tuc:1": "9b13765b6075b35724190627c273cadfe6fb53c779050e74e45bdd17ea6cf9b0",
      "P2:thien_viet:phu_the:1": "659a8087a5827da4be35f27f7a17b019f1dada608ff0ac5828158cda483cf09d",
      "P2:thien_viet:huynh_de:1": "fab45fcf70bbb11dec906d598a7aa2de35d0b9adb5d897ece2ee7e8f46edfd52",
      "P2:tieu_hao:menh:1": "67613f3369499f1af1307ec5f8b8ba538c46bc29ef85ef043f62d1d0dda7262b",
      "P2:tieu_hao:phu_mau:1": "b77abac46cd6b74ef4fe1b569e0509f63d8937ae6afaeef8738cfc073f7cfc86",
      "P2:tieu_hao:quan_loc:1": "9ccecd54430c374d8ad019773685e69a830ae8289f7ef2adfad9d52f2c4b32e5",
      "P2:tieu_hao:no_boc:1": "a6a9f59df70df08532062ce3df8c38d8ffbc7602abbe4870f9800566f819501f",
      "P2:tieu_hao:thien_di:1": "8b5c5c57aacf2857306276c93a436e75815da1f1c5ecca293fd797616ee35ec6",
      "P2:tieu_hao:tat_ach:1": "8be6b0ba7ab1896b3fabdcb7684a6de7b2056be2a1ba4e87ee1981618754ebd0",
      "P2:tieu_hao:tu_tuc:1": "9c368c2b47fd2d5a3dd9c6e63eecce0374e5273ce0387708011bfb87695c3373",
      "P2:tieu_hao:huynh_de:1": "e64c44950fae8b363c2abf6ae10dfa3d00a9ac6456396f8717e7e756f9740d65",
      "P2:tang_mon:menh:1": "958830a57d755f10baacea207eb27219e9a129b1c2c91ba1da21cd98fb7771e6",
      "P2:tang_mon:phu_mau:1": "96d35b32581a3cdeb35eff897670832f596924f0ba460d885ac0364dc554fa88",
      "P2:tang_mon:phuc_duc:1": "18171ed5dd28eaaa81f0cbf1d4bfc0b26b0744a3215dfbadce5e95008a7db2c1",
      "P2:tang_mon:dien_trach:1": "c6ba2470752c68043c71eb423cdc3d1d6c4a72f2c92dfd2df1fe441b00b02460",
      "P2:tang_mon:quan_loc:1": "3c1a8157cd3410c756fc20660f815cbbbea8a82c3ba77d83b5ceb1596b2e7450",
      "P2:tang_mon:no_boc:1": "5f24b097ee0c090bcf7964a37dbf504f6f013d47bc466bb79882f073112c0770",
      "P2:tang_mon:thien_di:1": "752241459fa31dcd1f30cf4bf0b621aec47c99133da87cb8ab6bd6492fd0240d",
      "P2:tang_mon:tat_ach:1": "614909414c511e25203754c0458d4d0c8c03af33af3c0e2c8a26cefabd4c902e",
      "P2:tang_mon:tai_bach:1": "032ae52410302461214334dd484ff726e6a48dca0b1703b396dc2918c3ef465c",
      "P2:tang_mon:tu_tuc:1": "7aa333d883d2dbe7dffda6a27023cd994a1e6aacc2c1655698287b4ef030a716",
      "P2:tang_mon:phu_the:1": "75c0f8df55ac30eacf81ea5addf482ad2ff47b22b293634a40bd1c1fefdd3b40",
      "P2:tang_mon:huynh_de:1": "d2510d3c77460ede16625215fb4401ad2ec6b7043bf874ce56fdaa8f2aac93ce",
      "P2:bach_ho:menh:1": "3ddd977ec3e91d3c7614f33766d16d1049505fe7ab8a9438c1f3c49158f65917",
      "P2:bach_ho:phu_mau:1": "a27ccee86b3a2de08e4965d6a599c473ad5639a1fa936d527800aa7788446a5b",
      "P2:bach_ho:phuc_duc:1": "f790fe3c956870189da70e24d3a7a1dbd5f0af2384a025170b95dc04f36cb314",
      "P2:bach_ho:dien_trach:1": "74bbcdbb936ea49201e556bbc5a819b65a3542e3473d7624a0c55667a9c33772",
      "P2:bach_ho:quan_loc:1": "493892a4fcf228adf00d3566ed7fe8c1d21ed5774e40af1328e0c67949e7d7f2",
      "P2:bach_ho:no_boc:1": "6c1c182e525cb4f66412c9d7578ad930a1337addbef609e7b1bf2146d393f5f3",
      "P2:bach_ho:thien_di:1": "3f078f82cf87b964018b0b0cc04585640a6e605a1fab07364a9de6ff983e1a37",
      "P2:bach_ho:tat_ach:1": "03e4d84b91c7d8e7cd5b3303ce76fccfae334a3d0a7ccbbafd379869cec2c820",
      "P2:bach_ho:tai_bach:1": "637a69063fe94f1982954950dfd55fb645ce7cfd2586ab8704ed6360cabd4f8e",
      "P2:bach_ho:tu_tuc:1": "568967b45b03464021b73664884a7acca0c3872f00ad22ff3ad22e3348f560b9",
      "P2:bach_ho:phu_the:1": "df73fe8e9e357c8fab6e416252ec0382984b13e12c253b5520edf46a7b34ea9f",
      "P2:bach_ho:huynh_de:1": "4bc1507a49976439423088a219738e6073510404f216deac0202ab4d9fce0e54",
      "P2:thien_khoc:menh:1": "ae0ec9bd92d1ba100d3decce39991eab7c03ae3cb63d23e189f1a3556ff79577",
      "P2:thien_khoc:phu_mau:1": "3e970698b05200983014a0a4fceb8483d6d5f3d2cc788710048722b759562a02",
      "P2:thien_khoc:phuc_duc:1": "9415146bc7980dbb845fcd0529ab148757ff7283b752311e34ed4fcdaca62f13",
      "P2:thien_khoc:dien_trach:1": "a93401a44783f8d6889516c79a5130cd7042ea4ffe3951e5a96cef3119129384",
      "P2:thien_khoc:quan_loc:1": "acfb1d5ab8c653ad6a331e061d067cbff46c8254fa685685ec3dc1fd5d2c0448",
      "P2:thien_khoc:no_boc:1": "5b7a17318c21fd3f38986a71aa944a18e5e0c9e889235786d71c1c1e985d6192",
      "P2:thien_khoc:thien_di:1": "bef6cea26f69fd27a9af8fa25e64d75575112fae14f9d2bbe90d5e14ba323e0e",
      "P2:thien_khoc:tat_ach:1": "8f253efa4fee27ebb65cc6d634bfdee04e95eed57e58a53c1dd9274eb25a5372",
      "P2:thien_khoc:tai_bach:1": "84ec0de69af9d235cd99ad2197cb4a1483a787ac3c9890fb898fe68ea6162937",
      "P2:thien_khoc:tu_tuc:1": "e9fcfe6f4387516b1f009b7642896b55fb97190f4c318ac9532c7d808c9ec524",
      "P2:thien_khoc:phu_the:1": "4bd619c968d30430d2b821c1d2f9789e3c00e6a8f4d8c480230025fd6bcaa851",
      "P2:thien_khoc:huynh_de:1": "00ac69bb5e6731dc9e991764384b9e29974b6f76c28d01f23d1b55779fc75c5b",
      "P2:thien_hu:menh:1": "9c5cea9e5738e666c32a133366f3c0e7d972d6425a01ec2bf94d3350c5eec5d4",
      "P2:thien_hu:phu_mau:1": "42582751ea49c014fa3644f9e567a32648eecde205573c792d2c5260473e1dec",
      "P2:thien_hu:phuc_duc:1": "dd58123b194741efa0886a54e4c0501401cc198480cedf9e3b33f80d665fac96",
      "P2:thien_hu:dien_trach:1": "0d9589724a89560191a0355885b63096d42569e6e208023097bc51b3fa9faf8d",
      "P2:thien_hu:quan_loc:1": "7e1083a704bd7f805abb073d0ed3857369043043f47c4835f7f11b0b336ed839",
      "P2:thien_hu:no_boc:1": "924c408a2e6f1d7a73487f4aee63b523dd474f33f52ff38a3cc0a107a30f0f09",
      "P2:thien_hu:thien_di:1": "d45cb4cacd533bbfaa81cecbc8b69e138d0a352e86fad8157cd64ef0c2367810",
      "P2:thien_hu:tat_ach:1": "076058c39540e3aa7de6a5db934f1efe1ed29a8f78791fe3cd7cdf7fdf352398",
      "P2:thien_hu:tai_bach:1": "7e3bcb5995e4e0e19c67d3276593bf086587c06fbf3947447f05b8e47d902bc0",
      "P2:thien_hu:tu_tuc:1": "97db8ad3130b364959c4990c072c96cd300a91ceba3b8c47e6f9c3159c613611",
      "P2:thien_hu:phu_the:1": "69ac0b901a8a90cb4f631e627c211e5dedd2112c41e439314328d503d07732c2",
      "P2:thien_hu:huynh_de:1": "da8170da1103f9840db71bf6b574db9c51e62cfaa360290a47c12aadce0c5359",
      "P2:tam_thai:menh:1": "af192ee47208bc086dec72b9bed014b789bd41d39629769dea685ca198c15e69",
      "P2:tam_thai:phu_mau:1": "8dc94f8cebc9e8fba457c3dc995d487ab913f3e6f0266f1ac45a113ec8fb58b9",
      "P2:tam_thai:phuc_duc:1": "65bdf0b850e42c63e1fabfe6ff2e064d3805eb5fa1685f2a4840f9d17bc813d8",
      "P2:tam_thai:dien_trach:1": "3079e47c9e7595dd84bd6320c68a81d11ec24bfa07cc7a2f3ebd133039c943e9",
      "P2:tam_thai:quan_loc:1": "b3466043fd4af286778ac2cdf0b89be3f344ee2d876446d1922bdb3e16e20271",
      "P2:tam_thai:no_boc:1": "c61bf65a41d66fa96163f1ccedac74e0e9769431fea55ee2203565a73af9e29a",
      "P2:tam_thai:thien_di:1": "9f063d7f9745fb19afff841ab4189c000776c7064f780024ac66a9d56a1346dd",
      "P2:tam_thai:tat_ach:1": "e51db2b8e73f11f56337847a9e5f9ce9f54204a3ec84c09d3fd4a76caa79ab00",
      "P2:tam_thai:tai_bach:1": "eac2b9c7f81a4020bffc036a177b1fcdec15b606774f05fa610047b1cdd3752d",
      "P2:tam_thai:tu_tuc:1": "bc0ce9c236378503d6c1a623f62552ec4c2708592493360662e644134c36b7f7",
      "P2:tam_thai:phu_the:1": "5f2fac3ca5406fc78786d97db9e33dcc2e20710dc79693e81e4342a133c7a5ee",
      "P2:tam_thai:huynh_de:1": "b1973e8654aa4fcb36c0547f908220f9276def539782f354d71a8b237393d448",
      "P2:bat_toa:menh:1": "84572b88e80c2f579bba718a8474345cebfb6e4e023b43a1245bef8648ce1c17",
      "P2:bat_toa:phu_mau:1": "c65303f8a179b47ce9c922343d28a74ad8ffd62bafcb96090083a4682a06404a",
      "P2:bat_toa:phuc_duc:1": "d6ae0a55e8c52f98cbff007f1717964497c3cb63e8174e60f19009ace5e137c9",
      "P2:bat_toa:dien_trach:1": "1a10d0c00402af8af3702cc1214a0ea1e448d4423242c772725069830e5b4757",
      "P2:bat_toa:quan_loc:1": "3ed9a3799d7403b3a12809799944018552104f8cce76cfcbaf23fa4961035341",
      "P2:bat_toa:no_boc:1": "978f2df768e7c29e4da248431579db77e716db118c9a450d606b98cde79be583",
      "P2:bat_toa:thien_di:1": "bac1b33d5d2b15ae12673ac897ec0edd2e6a4a243f96a286a066d5897197056d",
      "P2:bat_toa:tat_ach:1": "bc7ec5bbe2e8d9d54f6d8bacb3173ab172c1dcbaf86ff6b878bcb2b5a8242f90",
      "P2:bat_toa:tai_bach:1": "e168ff1503ae706bf4026a5c61c44d3f4f5cc92bcfc9112325eacaca72bdfb4a",
      "P2:bat_toa:tu_tuc:1": "2995d0a240109ab4429146fe322a2bbc7d685249e557f8b6f8315769278d15fd",
      "P2:bat_toa:phu_the:1": "c19143c1c600a9d0b63a6e701fb6bb9e46d36b6d5d12f323857a718658d1d009",
      "P2:bat_toa:huynh_de:1": "e844c1fb5cce18d8baadab5a6dc8554867782e3b71402b4faf06ccc5ac31940a",
      "P2:an_quang:menh:1": "a2f1a791d07487119213eeda398a1ef82a115a3d6f721d1549210b4a45f72fde",
      "P2:an_quang:phuc_duc:1": "a5aa036b6a3320e1ad97a68d346c01583c23d93c9f50a04d7d1e2de0fd9342d4",
      "P2:an_quang:dien_trach:1": "44e61c906b41416e9e8542d4198dff8b40a98abae3a5eff1b8d8be510eef2b3a",
      "P2:an_quang:quan_loc:1": "8e345eec35746d3e98a1e42ec5aff90cf448fa1b2790e1b36b96f3397d510867",
      "P2:an_quang:tai_bach:1": "2a2caad9f5117e2f14bd672643552cd97d52e6ee70cd2a0a662c9ef3a7fada09",
      "P2:an_quang:tu_tuc:1": "d2cf8fc885cacc50f1aba928653d046c72f8e5d5a0569387714474cee78fbd8e",
      "P2:an_quang:phu_the:1": "67d5c29018af55dc3ce020a03962143a5fbe930a78271e7555d0805b0ce7a42a",
      "P2:an_quang:huynh_de:1": "cf841ca37e2be44980b5ae4f2aa24dd40eee5422bf684d8f61c8c2188e5aaba3",
      "P2:thien_quy:menh:1": "a1607771916ee1fc0510df9541436beace5bde0b6aea464aa01f6bb39d837cdd",
      "P2:thien_quy:phu_mau:1": "4d53eec4e9d95eca0d2a3c5cd8eceadd6f57b64f5144e20447a0a8e70743877f",
      "P2:thien_quy:phuc_duc:1": "54ac30bbdd2af2216a9c25de60f27adff3ecd2bc4b097c9bac7a7b809a2c001b",
      "P2:thien_quy:dien_trach:1": "2d0d53f119e63a8c1c03f708d3e4121187b1ab1bf6489b5954f68593b97f4569",
      "P2:thien_quy:quan_loc:1": "f21990f5489921a39a6348202f5b677926884642a7808b00d975d2055ddafd18",
      "P2:thien_quy:no_boc:1": "f5e165b46fc7dd891f82113b134f6a5df98b99c8a7d0b4589d8d21592f3fcbe8",
      "P2:thien_quy:thien_di:1": "13b1bd500f4cb9e1584ebbcff0d23652767e83d1440214d67e1bb3bf87c5e241",
      "P2:thien_quy:tat_ach:1": "555542e3fe2dbb026b2f9552d84b341bf7bf433eeab9583cea65fae0baef582d"
    },
    "contentDigests": {
      "P2:dao_hoa:dien_trach:1": "3db7a2bd9469cde17d2f0c7b27bdf1e03e4f84a854710617162f59fb9ce169da",
      "P2:dao_hoa:quan_loc:1": "ee34428906e9051839235b793d93a4863a9043e0be589bf6139eb3938f695b41",
      "P2:dao_hoa:no_boc:1": "35b8f5541604acb3e87680ff3178fd6551dfbde2f0bbe0c173bf3caac368ea28",
      "P2:dao_hoa:thien_di:1": "f5b5bad3551b5db3e83a9e6dea90567b1fd9a6154e12b0c09e9feccb76010e43",
      "P2:dao_hoa:tat_ach:1": "82664e84da44bfb82ea48f1572e0a88671dc30caa2a788ee6ce92e6d45d9e7af",
      "P2:dao_hoa:tai_bach:1": "2eaeba22910b230f0133669614a4cf2a40a6c1a8ebc083b9fa1da37c022cdbf0",
      "P2:dao_hoa:tu_tuc:1": "784b61facf4643c0ef338a60ca646dfa8eda8c70067a1356dd034bdfc40f0fdb",
      "P2:dao_hoa:phu_the:1": "1cbae81b1ce53d8aadc5d3a189732e8ed786f718df61668ff0b6a31f8ea67326",
      "P2:dao_hoa:huynh_de:1": "045151bbf20a84465a096103b829d7c5a499540f2a329c1f10ec0854a34e5c18",
      "P2:luu_ha:phu_mau:1": "65e2b2350d3ca24d5e857315319de34385f56aa7eb1bf356bb627c3b7899a669",
      "P2:luu_ha:phuc_duc:1": "cd699b6dece7fac2198e3f5a1824bfed89484eba076dad8f11c4174f5143cff8",
      "P2:luu_ha:dien_trach:1": "530aca4fa70aa6649f283bf0863b873a59249f2ee0ccbb84c3fd549a84a1ed70",
      "P2:luu_ha:quan_loc:1": "e17f7e91b503a6e983db85539825d3778e7f212f2ba07f7ca3fb4c1780fe0308",
      "P2:luu_ha:no_boc:1": "50b825500fd85fad18bd64be9c66e8467ec68969cf8c0ed39c32c40b6170f096",
      "P2:luu_ha:thien_di:1": "eff9cae9138f0b838a8ce6f06d8c6b400edca4b24c1818dce3cf3dca70fcb632",
      "P2:luu_ha:tat_ach:1": "7fd2ce4aa42c0b78a6c6c6651958a017a172d9df8e85bdd2ae5ea6f47052a816",
      "P2:luu_ha:tai_bach:1": "872b98813d3e52a2d3c4aab805684a67baa348286fe37753afd81013665f550a",
      "P2:luu_ha:tu_tuc:1": "5976d5885a98a4633c8e2e27f40406e84d994155e5e7998a1c0529633e99b857",
      "P2:luu_ha:phu_the:1": "a85fca8b521c8fb0fc818d496bc27446ea7e172e2c9e3ad02f4cae865901b319",
      "P2:luu_ha:huynh_de:1": "ad58ec11ba2077a1ee41021d525f9bd771e908372c2e783f1f169d9925c8115f",
      "P2:thien_khoi:menh:1": "9c631cb01ea60af4354411168ba2710e6390081f88195dd9ce3989b20c734be7",
      "P2:thien_khoi:phu_mau:1": "708bfd2d521cd925ad94f82616ea4bd422c380d686c5d7d91f6edc6b9eb2713c",
      "P2:thien_khoi:phuc_duc:1": "1a4e53adf1ba4e7976f2b8c96a19358a21ad42bea574090960c99b3e0e1a5fb9",
      "P2:thien_khoi:dien_trach:1": "64f671655ac565881fd2bb3c6edda8c2e32bcc2e1f1d9c90101787d2c8b6c6b7",
      "P2:thien_khoi:quan_loc:1": "72ba3b6b0e7519d27e343f4dbc6f1f630b8ab3638978019141059f1d799d39ee",
      "P2:thien_khoi:no_boc:1": "9759d3a41eeb0815d73ae48443026dbf9935d2fb36ef4a12b2a025e48ae512b3",
      "P2:thien_khoi:thien_di:1": "1c479223cd81befb3198933bd06aaf9cddd5c8cccc6e21e4721cf2eb00ff769d",
      "P2:thien_khoi:tat_ach:1": "afba3133fb30af5a22c97a73ed7f9c1fae87bbfed8ef32c08c2a23306fa941bd",
      "P2:thien_khoi:tai_bach:1": "af1b29aa6b234cae88a3f5945838a514c59e2c55706d6e859f921bb8346fcd30",
      "P2:thien_khoi:tu_tuc:1": "7199e6a35379b471438421b9835361f9b8891dfe9671203a1d7be7bfa3c4e0e2",
      "P2:thien_khoi:phu_the:1": "b91467926201278d90d0d5d06d0ae5c6b588b0b0ccf24172fe0f1c1ced862a19",
      "P2:thien_khoi:huynh_de:1": "af713346f5e955cf8cfea94a9d13746363d97d65e1e85fcf712a068aba80d7ff",
      "P2:thien_viet:menh:1": "c0e47103e6d52b7db4cb5f117a58d3ac27788a2d27dbe506c136e9b99714afbe",
      "P2:thien_viet:phu_mau:1": "06f8849275e60b05af3411cad7335cbcfe04bd861925d3e356c315ccc66d1372",
      "P2:thien_viet:phuc_duc:1": "2dac197f01567a6d6e9a25e0eb22b36b5f9073daa2b480b42ad259f92e885149",
      "P2:thien_viet:dien_trach:1": "52aa6282ac2c472641d0380d959528b52af4db08a44abbb0c1720d4ef2250d1f",
      "P2:thien_viet:quan_loc:1": "a059b4cd290f57b46cb71c6a635879850dcc31945105c817856a6ef85be44632",
      "P2:thien_viet:no_boc:1": "59cd48272d7b28c8ebdaee0d87fc361a0174f8eb59740bb06fb9b4f6de68e4e6",
      "P2:thien_viet:thien_di:1": "27712436e0f2c536d88e58fbc86070ad24d0d7474c993ceba98f085da66c22e0",
      "P2:thien_viet:tat_ach:1": "404484969a209466cb2947cca01d2c1914f2fe6d5a05ebc6183cde779c68092a",
      "P2:thien_viet:tai_bach:1": "1601d80a04e8f80e2321f505484ca71c41fec50fc1ea4bb5ba13f20ba8b1d00c",
      "P2:thien_viet:tu_tuc:1": "1f3101866e92c77827cfa11b07faf6787b375ee6518b97b1345e106498b0237d",
      "P2:thien_viet:phu_the:1": "2006c681cc4059f6957e6d5a2c3889998c75661a1dc88eaac92a669ebfaaca2a",
      "P2:thien_viet:huynh_de:1": "ee9563e7e6ed4c03bfb326095d5244efff60a5c9d495cde6c5f1f34ed2134c42",
      "P2:tieu_hao:menh:1": "7e9763818810e856144b9607966589e13f79dd170991ac317c64a7e3d97c0561",
      "P2:tieu_hao:phu_mau:1": "530397ce0b93db6e51742ae647de20b58ca59d6531b62b9f7768370d567cf767",
      "P2:tieu_hao:quan_loc:1": "32e7b3c20bd71e5a89dd9b388136f477e51fe2f5c7b25e1f97d8e68c436d09c6",
      "P2:tieu_hao:no_boc:1": "e75664caa3f85293d406013643c16dce85350d47a4898de8f9b658c0bb2e27f8",
      "P2:tieu_hao:thien_di:1": "64521fe4655eb90b91b039e503f7ed389c59657f620526497210db758a89cded",
      "P2:tieu_hao:tat_ach:1": "27f1022bc296e014b1d46bb3faee6d65ac3c7e7e38b81b0b2866bc95b2a2406d",
      "P2:tieu_hao:tu_tuc:1": "08739cf85c0534d529bd8c83569e8adc300ecb9642e830d459c7e16052f56757",
      "P2:tieu_hao:huynh_de:1": "38543f37e4fa17cc0a44ad2fe2fe640aa8ef36f51832e8c020f4386df274a348",
      "P2:tang_mon:menh:1": "b9056d58e8513dc6cd1c9b6c1ab79f67eb22f1e37a771cf629cde4ee5a9955cc",
      "P2:tang_mon:phu_mau:1": "56182c4552c56f2a39ca2c3fcb3bafcb2da60d4301653e93685a7e15801decb9",
      "P2:tang_mon:phuc_duc:1": "6f497fcef48410ba068a9658e59d189518355d068108a2c4212f3e8bfcdd9f93",
      "P2:tang_mon:dien_trach:1": "01f6e9929a46adbbb1b2c11dd90c79dfebcf96be6ae3b34f886b70012c81c844",
      "P2:tang_mon:quan_loc:1": "017f36523e34dfc3e7df1efbb65e79e78ee76219ec03ca62da2f5b7b8d5c98de",
      "P2:tang_mon:no_boc:1": "f34671f87f6c245494fcffdfd20786e9d43b528ba7cd0d27b0ac9b6ef182aafa",
      "P2:tang_mon:thien_di:1": "25b7dfe978c84098b29a1181016fd4b8716b93158c5c375891296a1257037dc9",
      "P2:tang_mon:tat_ach:1": "3a01ab04511ce4dc20faf90c7c2290996c26e735bdbe3543d52dd08fa74c7552",
      "P2:tang_mon:tai_bach:1": "8252a086d2466f023b3207edfab9d1fa5f0d1db02952075c902e5dbe35886e2f",
      "P2:tang_mon:tu_tuc:1": "46b22fe05eefb502cddaf81cbad58f2722e6aefe433cd4d69140fb86d520617d",
      "P2:tang_mon:phu_the:1": "bf1d3b63aa9c571dc0d2cdfed2c7fd824ef478ad7c860b524941eaae7bf22ca8",
      "P2:tang_mon:huynh_de:1": "ea12d0f4a76849565c1d673f7acff9bfc27943cef73cbae5d415e7993069b81c",
      "P2:bach_ho:menh:1": "06ba3ce0233bde7651a84dfb5811849265e1597a4bd2f53fdf592118920b0ebf",
      "P2:bach_ho:phu_mau:1": "c94c82e35da8096c13749d0c8d2445760e9e7ac1f8bb3b00feb01e3a9d259930",
      "P2:bach_ho:phuc_duc:1": "a2a170f7191206edd84d69cf9e5da22db386781a6267a6fae0dc3825ebca4e35",
      "P2:bach_ho:dien_trach:1": "ce2ad280f3b7434df3e2a51a5fab3f775ac11e456473e003b2ca4162d4d639eb",
      "P2:bach_ho:quan_loc:1": "abfd5d0edf309cbdad65fe25e409ed966045ccc300bd167341f33b87bc623c25",
      "P2:bach_ho:no_boc:1": "f76aaf4eb1e0d08bebfe71f98f1a181fbf985146600b4ff06d1394901c6cdebc",
      "P2:bach_ho:thien_di:1": "7ee4953b21609302f36e511e05eac55a31148e132ce89c459d54fbadf97eb7db",
      "P2:bach_ho:tat_ach:1": "377a979833e4a5bacdf6294b9e495ac04ba55968d1600d9c3cf207af23103a0e",
      "P2:bach_ho:tai_bach:1": "1a8eb063b09f076621796f1a4b4f430ea177284064da836e7118de71f377e07e",
      "P2:bach_ho:tu_tuc:1": "a5c93bc846db9c696788a4539e79ef051ba8f46977364dcca05d336c46dcd6f9",
      "P2:bach_ho:phu_the:1": "9af1f589f2c6c2eef15479590e53296ca189d53e1c39d89c761cb5c567b445a8",
      "P2:bach_ho:huynh_de:1": "2c5a5db74742ef267aceec113f92e6609311fb17d8c66366772420fd22c3f1cb",
      "P2:thien_khoc:menh:1": "b10344c6866d5f8b2a6c7a544330bbb6037de38a3b18c770f4cf7456003fe04b",
      "P2:thien_khoc:phu_mau:1": "a0541a8c9896a97e52cba1a64d49fc59a0ca13085552492709aa39aca9c9350c",
      "P2:thien_khoc:phuc_duc:1": "862093f59d4b7efe94d08ad703ee3c397569b0ce240cdffda2f2bf1a5f93c827",
      "P2:thien_khoc:dien_trach:1": "36acda2417fd37c3e0a5dc2e96fcbc5dcbfcebb571bd1d778243441b215d326e",
      "P2:thien_khoc:quan_loc:1": "a6026585e9bbf49373bcca17744f7c94e0a66292908af5986796113d6a9e517d",
      "P2:thien_khoc:no_boc:1": "15d85a8a24627a3e7212d1db3b4ae8b3119d82b048fad6154a2302b0c9b9a83e",
      "P2:thien_khoc:thien_di:1": "4c5fae76d9e173be3042d850479ae2e89666d0aa4041ca388abbfaac469b7a5e",
      "P2:thien_khoc:tat_ach:1": "2c6f85c37a6f8625aa737e0ede7bd70af46a81abb68fbb296bf819cc516b24a1",
      "P2:thien_khoc:tai_bach:1": "0cd6370e5a4594c5887c4820c793d14dd4e52bad1e36eb51fbeb4994f4d2a5aa",
      "P2:thien_khoc:tu_tuc:1": "54a45cc5de9571d34df5ffa4bf31c5be673307c1a591f4901533f2e01e3bb927",
      "P2:thien_khoc:phu_the:1": "c9b64c8da3f6a2a900a28c3dbdd82be816978299b338fd89a2b6103e6919e997",
      "P2:thien_khoc:huynh_de:1": "02120a2b9aa1149096d68e3dcba459b14f52e54769889a2ddd305a421a72318e",
      "P2:thien_hu:menh:1": "64d6f2c50db2830abdf1a2d6bb5b998997e1169ff9952e5c604b7658c9405c8c",
      "P2:thien_hu:phu_mau:1": "fda9875b485af8bd1af6b8ac037f5c285c68066f7f77603c2c3f6df1a962ab62",
      "P2:thien_hu:phuc_duc:1": "bddb74ba0d4af8a4cd61d55a48ad4cdec61cdfe0eca50698c259f7e7c4c804f1",
      "P2:thien_hu:dien_trach:1": "e406502eb1157240901aee0bd5eeef73f24d4dc1314f10723f92ca85034af57b",
      "P2:thien_hu:quan_loc:1": "fd414fa00d251ebb5bd86d58db131e67b2683d3ee2105c4477ed61eb2f88b8ea",
      "P2:thien_hu:no_boc:1": "83cf4e360f0fa7e2e5161d4c565c1b764806f93ce00ecc95a66fe6cc2b1c653c",
      "P2:thien_hu:thien_di:1": "52aa9b07199f74f87bf0165801b54fa596823bf94442236f643f3c6fcb0c51ac",
      "P2:thien_hu:tat_ach:1": "1be87d386dc96586aa5ea43d4bdc85e82e718416609f39a43f5611d6973f6bf2",
      "P2:thien_hu:tai_bach:1": "07577894bbf42343e010dba79fb16009d023c69a7247c060a59361e00cabf637",
      "P2:thien_hu:tu_tuc:1": "6e83f314d74372b7d63d58fcc3d2cb726ec51340bb0cd700904e874c9e10aa35",
      "P2:thien_hu:phu_the:1": "b587641f5638099eb1a1ec3647a7f69e1b6def1e6a758900fbcc2d287db41b60",
      "P2:thien_hu:huynh_de:1": "af4ef36d63f8c757fb8eb6d3d9bc94a80ce587f247021c84de4ae674ef3e65f2",
      "P2:tam_thai:menh:1": "dae543e68afbe19d2010ad4a13a4ea3608944b85a9897fa0d02e6915b3492dc2",
      "P2:tam_thai:phu_mau:1": "09bafb146cf0234af1f9e16635a6b7ed383ccc05335a63f771820738116fe6b0",
      "P2:tam_thai:phuc_duc:1": "7a9eb52934077ce7828aaa9478ca8dcb48a48387526f81c1d4c48f72655baa33",
      "P2:tam_thai:dien_trach:1": "5dc400bec06dc78538e8d5639f3f17ce61bc6dc12e863ff53859d8a82cfa4d33",
      "P2:tam_thai:quan_loc:1": "1e94c2eed831bb0b28fe4bad86ba406d75038aa3f654bb96d58a975dc5f07689",
      "P2:tam_thai:no_boc:1": "4efc30949f07b77aef20d89b6576627c195f232581cfa4859e059d1560e3e1ab",
      "P2:tam_thai:thien_di:1": "0e911c8b235c250e83d26a46e70199ab37d54a30e016b2c163171fc0fa6d34ff",
      "P2:tam_thai:tat_ach:1": "17003ba107962f25cd12b3da5baf14a54feb2cf59604533106691a5b991c1abe",
      "P2:tam_thai:tai_bach:1": "f06ae31b24a7303e89e0c6f069db67d749b29d315bdececba10900db8f8db07a",
      "P2:tam_thai:tu_tuc:1": "02e89c2244c7c8744f7bed96ea0588fa5670f101ad7271d8651adc5493fd9507",
      "P2:tam_thai:phu_the:1": "c5aef73867c8045855d88aed5202c59fbb8e2ffb78829edeeff5d8624ea14840",
      "P2:tam_thai:huynh_de:1": "578d0dc15875db644cc58446f607bf17d7ad5da6a5243db1a8a11055c247ca56",
      "P2:bat_toa:menh:1": "7ab1595b9f8640948dc5b5845dd528f10540b1549076c177be958f247d16e9e5",
      "P2:bat_toa:phu_mau:1": "a7b85d8b49379f79610854ee2ab44a52a128eb52dd067c4763b1e07b194b005f",
      "P2:bat_toa:phuc_duc:1": "90bf67a5c6b7d7a98a6b0dc50b81ccc6b1ad9c47ae63f2ecfaf1fa6ef37960ce",
      "P2:bat_toa:dien_trach:1": "f80ac2d5fd26ec2bf503741a8f2ac9d688e5f2ac03055da7f18c6375854d661b",
      "P2:bat_toa:quan_loc:1": "02c7f82cc9011750b767a1aa717230883705f65634a9af83094c971e49513b1c",
      "P2:bat_toa:no_boc:1": "4f71a5a328bd7223b302ddf084211c116f2c15c9352cf8b6d392b30857cc5dc7",
      "P2:bat_toa:thien_di:1": "8827fd73e794808440980d366851324a1fe595a75dbf1945008fccb249a64d91",
      "P2:bat_toa:tat_ach:1": "5f726fa4e20aa90a23a439d3b0ebfba21f8fe0cfd711bf034c0213302d815fd5",
      "P2:bat_toa:tai_bach:1": "ba93fd7718ce3d709c464b8481a52bb21cff3849468c0e0f0382675b5933dd82",
      "P2:bat_toa:tu_tuc:1": "f3b272fc89384ef3256a3fac5adbed5814ea99f518d1e08cb1a1c19bb1a3f714",
      "P2:bat_toa:phu_the:1": "279685aca77b0d9c89e143f8244609bac4d8e377a4e76b2c86747a60ef6879d6",
      "P2:bat_toa:huynh_de:1": "9d844a504855c3d636ec5474bead11e3f040e116ddd30ac36a604ec494cac346",
      "P2:an_quang:menh:1": "b06948c04eb346ac99700c6d631267db82d848aae0d902fe7d0fcf70ecea5479",
      "P2:an_quang:phuc_duc:1": "6e61683f6154bc6221f3e370ab8469b8612904e2e857278eba34d14987afd6fb",
      "P2:an_quang:dien_trach:1": "728148d9b164127bc9a300343be706b6e21b11407bfdf8d199944d5491f77a14",
      "P2:an_quang:quan_loc:1": "24d559a28f6aaf6cc637e2ca2cde456eb543a2aaf775f167c8d6e3545441465b",
      "P2:an_quang:tai_bach:1": "01e580b361e5c63fd89ed8df7ae4a433b176304197706e6c9a7d0de5a52ac220",
      "P2:an_quang:tu_tuc:1": "896d6ba6cffbacc0d7b81a3a75dc6bca71f184b948ce9a0730699833b69fba4f",
      "P2:an_quang:phu_the:1": "4865d6da50b81997d3f5b7444c7850547a9c88b9135106562c7d84e37d47ac54",
      "P2:an_quang:huynh_de:1": "71058aa9c01a9746ed28faf6e104a287b792733a562f23ac7cb4de1db71f70b5",
      "P2:thien_quy:menh:1": "ba23676d9ea2ab95063573f3be4663c6fbbe692aed3f2b2a0660583fe62af080",
      "P2:thien_quy:phu_mau:1": "8d4391ec58b50796c92a3ca20264244790240c0e8f491939f731d10ad7f095ea",
      "P2:thien_quy:phuc_duc:1": "d249814b615f1be004817aec6edb2ea423b73653d6a82e92eebd3bad5a6401ed",
      "P2:thien_quy:dien_trach:1": "f7851a5b6062c25b0e42d1b2b2cdc12d573d98342336316904e3f0390fc524f1",
      "P2:thien_quy:quan_loc:1": "db858d3a76c4915ab6cdf8ef0c2924b969a254a13560a1e504630173e8d46a28",
      "P2:thien_quy:no_boc:1": "7b66e2958b2a6e3bfb8c4b6fa7e7d2f0149b3694ec5e911b7e5902cf93a2327a",
      "P2:thien_quy:thien_di:1": "24282430ffb437de2d48db1f2398b389fa6b9f015bf635761488228c580a9685",
      "P2:thien_quy:tat_ach:1": "3b1788f3bbc110e279b25a7eed9219b446b6e4ddc6d26759b9cf4d6b9880c760"
    }
  },
  {
    "cohortId": "supporting-levelc-rem-5",
    "cohort": "docs/engineering/release-preparation/supporting-levelc-rem-5/candidates.authored.json",
    "cohortSha256": "2b2e0850f838fc0f1d308725332cf289cce60afbdaf6da5e13b8925533a652c2",
    "units": "docs/knowledge/research/v3-p2-supporting-levelc-rem-5/units.json",
    "unitsSha256": "11ebab5f7c05bf90609bf8d80d390a4291dcace7d62a00a1f416a67361cdd813",
    "sourceFamily": "SUPPORTING_LEVEL_C_DERIVED",
    "unitIds": [
      "P2:thien_quy:tai_bach:1",
      "P2:thien_quy:tu_tuc:1",
      "P2:thien_quy:phu_the:1",
      "P2:thien_quy:huynh_de:1",
      "P2:hong_loan:menh:1",
      "P2:hong_loan:phu_mau:1",
      "P2:hong_loan:phuc_duc:1",
      "P2:hong_loan:dien_trach:1",
      "P2:hong_loan:quan_loc:1",
      "P2:hong_loan:no_boc:1",
      "P2:hong_loan:thien_di:1",
      "P2:hong_loan:tat_ach:1",
      "P2:hong_loan:tai_bach:1",
      "P2:hong_loan:tu_tuc:1",
      "P2:hong_loan:phu_the:1",
      "P2:hong_loan:huynh_de:1",
      "P2:thai_phu:menh:1",
      "P2:thai_phu:phu_mau:1",
      "P2:thai_phu:phuc_duc:1",
      "P2:thai_phu:dien_trach:1",
      "P2:thai_phu:quan_loc:1",
      "P2:thai_phu:no_boc:1",
      "P2:thai_phu:thien_di:1",
      "P2:thai_phu:tat_ach:1",
      "P2:thai_phu:tai_bach:1",
      "P2:thai_phu:tu_tuc:1",
      "P2:thai_phu:phu_the:1",
      "P2:thai_phu:huynh_de:1",
      "P2:phong_cao:menh:1",
      "P2:phong_cao:phuc_duc:1",
      "P2:thien_giai:menh:1",
      "P2:thien_giai:phu_mau:1",
      "P2:thien_giai:phuc_duc:1",
      "P2:thien_giai:dien_trach:1",
      "P2:thien_giai:quan_loc:1",
      "P2:thien_giai:no_boc:1",
      "P2:thien_giai:thien_di:1",
      "P2:thien_giai:tat_ach:1",
      "P2:thien_giai:tai_bach:1",
      "P2:thien_giai:tu_tuc:1",
      "P2:thien_giai:phu_the:1",
      "P2:thien_giai:huynh_de:1",
      "P2:dia_giai:menh:1",
      "P2:dia_giai:phu_mau:1",
      "P2:dia_giai:phuc_duc:1",
      "P2:dia_giai:dien_trach:1",
      "P2:dia_giai:quan_loc:1",
      "P2:dia_giai:no_boc:1",
      "P2:dia_giai:thien_di:1",
      "P2:dia_giai:tat_ach:1",
      "P2:dia_giai:tai_bach:1",
      "P2:dia_giai:tu_tuc:1",
      "P2:dia_giai:phu_the:1",
      "P2:dia_giai:huynh_de:1",
      "P2:thien_duc:tat_ach:1",
      "P2:co_than:menh:1",
      "P2:co_than:phu_mau:1",
      "P2:co_than:phuc_duc:1",
      "P2:co_than:dien_trach:1",
      "P2:co_than:quan_loc:1",
      "P2:co_than:no_boc:1",
      "P2:co_than:thien_di:1",
      "P2:co_than:tat_ach:1",
      "P2:co_than:tai_bach:1",
      "P2:co_than:tu_tuc:1",
      "P2:co_than:phu_the:1",
      "P2:co_than:huynh_de:1",
      "P2:qua_tu:menh:1",
      "P2:qua_tu:phu_mau:1",
      "P2:qua_tu:phuc_duc:1",
      "P2:qua_tu:dien_trach:1",
      "P2:qua_tu:quan_loc:1",
      "P2:qua_tu:no_boc:1",
      "P2:qua_tu:thien_di:1",
      "P2:qua_tu:tat_ach:1",
      "P2:qua_tu:tai_bach:1",
      "P2:qua_tu:tu_tuc:1",
      "P2:qua_tu:phu_the:1",
      "P2:qua_tu:huynh_de:1",
      "P2:thien_la:menh:1",
      "P2:thien_la:phu_mau:1",
      "P2:thien_la:phuc_duc:1",
      "P2:thien_la:dien_trach:1",
      "P2:thien_la:quan_loc:1",
      "P2:thien_la:no_boc:1",
      "P2:thien_la:thien_di:1",
      "P2:thien_la:tat_ach:1",
      "P2:thien_la:tai_bach:1",
      "P2:thien_la:tu_tuc:1",
      "P2:thien_la:phu_the:1",
      "P2:thien_la:huynh_de:1",
      "P2:dia_vong:menh:1",
      "P2:dia_vong:phu_mau:1",
      "P2:dia_vong:phuc_duc:1",
      "P2:dia_vong:dien_trach:1",
      "P2:dia_vong:quan_loc:1",
      "P2:dia_vong:no_boc:1",
      "P2:dia_vong:thien_di:1",
      "P2:dia_vong:tat_ach:1",
      "P2:dia_vong:tai_bach:1",
      "P2:dia_vong:tu_tuc:1",
      "P2:dia_vong:phu_the:1",
      "P2:dia_vong:huynh_de:1",
      "P2:tu_phu:menh:1",
      "P2:tu_phu:phu_mau:1",
      "P2:tu_phu:phuc_duc:1",
      "P2:tu_phu:dien_trach:1",
      "P2:tu_phu:quan_loc:1",
      "P2:tu_phu:no_boc:1",
      "P2:tu_phu:thien_di:1",
      "P2:tu_phu:tat_ach:1",
      "P2:tu_phu:tai_bach:1",
      "P2:tu_phu:tu_tuc:1",
      "P2:tu_phu:phu_the:1",
      "P2:tu_phu:huynh_de:1",
      "P2:truc_phu:huynh_de:1",
      "P2:phuc_duc:menh:1",
      "P2:phuc_duc:phu_mau:1",
      "P2:phuc_duc:phuc_duc:1",
      "P2:phuc_duc:dien_trach:1",
      "P2:phuc_duc:quan_loc:1",
      "P2:phuc_duc:no_boc:1",
      "P2:phuc_duc:thien_di:1",
      "P2:phuc_duc:tat_ach:1",
      "P2:phuc_duc:tai_bach:1",
      "P2:phuc_duc:tu_tuc:1",
      "P2:phuc_duc:phu_the:1",
      "P2:phuc_duc:huynh_de:1",
      "P2:quan_phu_1ee7:menh:1",
      "P2:quan_phu_1ee7:phu_mau:1",
      "P2:quan_phu_1ee7:phuc_duc:1",
      "P2:quan_phu_1ee7:dien_trach:1",
      "P2:quan_phu_1ee7:quan_loc:1",
      "P2:quan_phu_1ee7:no_boc:1",
      "P2:quan_phu_1ee7:thien_di:1",
      "P2:quan_phu_1ee7:tat_ach:1",
      "P2:quan_phu_1ee7:tai_bach:1",
      "P2:quan_phu_1ee7:tu_tuc:1",
      "P2:quan_phu_1ee7:phu_the:1",
      "P2:quan_phu_1ee7:huynh_de:1"
    ],
    "publicIdentities": {
      "P2:thien_quy:tai_bach:1": [
        "thien_quy",
        "tai_bach",
        [],
        "favourable"
      ],
      "P2:thien_quy:tu_tuc:1": [
        "thien_quy",
        "tu_tuc",
        [],
        "favourable"
      ],
      "P2:thien_quy:phu_the:1": [
        "thien_quy",
        "phu_the",
        [],
        "favourable"
      ],
      "P2:thien_quy:huynh_de:1": [
        "thien_quy",
        "huynh_de",
        [],
        "favourable"
      ],
      "P2:hong_loan:menh:1": [
        "hong_loan",
        "menh",
        [],
        "mixed"
      ],
      "P2:hong_loan:phu_mau:1": [
        "hong_loan",
        "phu_mau",
        [],
        "mixed"
      ],
      "P2:hong_loan:phuc_duc:1": [
        "hong_loan",
        "phuc_duc",
        [],
        "mixed"
      ],
      "P2:hong_loan:dien_trach:1": [
        "hong_loan",
        "dien_trach",
        [],
        "mixed"
      ],
      "P2:hong_loan:quan_loc:1": [
        "hong_loan",
        "quan_loc",
        [],
        "mixed"
      ],
      "P2:hong_loan:no_boc:1": [
        "hong_loan",
        "no_boc",
        [],
        "mixed"
      ],
      "P2:hong_loan:thien_di:1": [
        "hong_loan",
        "thien_di",
        [],
        "mixed"
      ],
      "P2:hong_loan:tat_ach:1": [
        "hong_loan",
        "tat_ach",
        [],
        "mixed"
      ],
      "P2:hong_loan:tai_bach:1": [
        "hong_loan",
        "tai_bach",
        [],
        "mixed"
      ],
      "P2:hong_loan:tu_tuc:1": [
        "hong_loan",
        "tu_tuc",
        [],
        "mixed"
      ],
      "P2:hong_loan:phu_the:1": [
        "hong_loan",
        "phu_the",
        [],
        "mixed"
      ],
      "P2:hong_loan:huynh_de:1": [
        "hong_loan",
        "huynh_de",
        [],
        "mixed"
      ],
      "P2:thai_phu:menh:1": [
        "thai_phu",
        "menh",
        [],
        "mixed"
      ],
      "P2:thai_phu:phu_mau:1": [
        "thai_phu",
        "phu_mau",
        [],
        "mixed"
      ],
      "P2:thai_phu:phuc_duc:1": [
        "thai_phu",
        "phuc_duc",
        [],
        "mixed"
      ],
      "P2:thai_phu:dien_trach:1": [
        "thai_phu",
        "dien_trach",
        [],
        "mixed"
      ],
      "P2:thai_phu:quan_loc:1": [
        "thai_phu",
        "quan_loc",
        [],
        "mixed"
      ],
      "P2:thai_phu:no_boc:1": [
        "thai_phu",
        "no_boc",
        [],
        "mixed"
      ],
      "P2:thai_phu:thien_di:1": [
        "thai_phu",
        "thien_di",
        [],
        "mixed"
      ],
      "P2:thai_phu:tat_ach:1": [
        "thai_phu",
        "tat_ach",
        [],
        "mixed"
      ],
      "P2:thai_phu:tai_bach:1": [
        "thai_phu",
        "tai_bach",
        [],
        "mixed"
      ],
      "P2:thai_phu:tu_tuc:1": [
        "thai_phu",
        "tu_tuc",
        [],
        "mixed"
      ],
      "P2:thai_phu:phu_the:1": [
        "thai_phu",
        "phu_the",
        [],
        "mixed"
      ],
      "P2:thai_phu:huynh_de:1": [
        "thai_phu",
        "huynh_de",
        [],
        "mixed"
      ],
      "P2:phong_cao:menh:1": [
        "phong_cao",
        "menh",
        [],
        "mixed"
      ],
      "P2:phong_cao:phuc_duc:1": [
        "phong_cao",
        "phuc_duc",
        [],
        "mixed"
      ],
      "P2:thien_giai:menh:1": [
        "thien_giai",
        "menh",
        [],
        "favourable"
      ],
      "P2:thien_giai:phu_mau:1": [
        "thien_giai",
        "phu_mau",
        [],
        "favourable"
      ],
      "P2:thien_giai:phuc_duc:1": [
        "thien_giai",
        "phuc_duc",
        [],
        "favourable"
      ],
      "P2:thien_giai:dien_trach:1": [
        "thien_giai",
        "dien_trach",
        [],
        "favourable"
      ],
      "P2:thien_giai:quan_loc:1": [
        "thien_giai",
        "quan_loc",
        [],
        "favourable"
      ],
      "P2:thien_giai:no_boc:1": [
        "thien_giai",
        "no_boc",
        [],
        "favourable"
      ],
      "P2:thien_giai:thien_di:1": [
        "thien_giai",
        "thien_di",
        [],
        "favourable"
      ],
      "P2:thien_giai:tat_ach:1": [
        "thien_giai",
        "tat_ach",
        [],
        "favourable"
      ],
      "P2:thien_giai:tai_bach:1": [
        "thien_giai",
        "tai_bach",
        [],
        "favourable"
      ],
      "P2:thien_giai:tu_tuc:1": [
        "thien_giai",
        "tu_tuc",
        [],
        "favourable"
      ],
      "P2:thien_giai:phu_the:1": [
        "thien_giai",
        "phu_the",
        [],
        "favourable"
      ],
      "P2:thien_giai:huynh_de:1": [
        "thien_giai",
        "huynh_de",
        [],
        "favourable"
      ],
      "P2:dia_giai:menh:1": [
        "dia_giai",
        "menh",
        [],
        "favourable"
      ],
      "P2:dia_giai:phu_mau:1": [
        "dia_giai",
        "phu_mau",
        [],
        "favourable"
      ],
      "P2:dia_giai:phuc_duc:1": [
        "dia_giai",
        "phuc_duc",
        [],
        "favourable"
      ],
      "P2:dia_giai:dien_trach:1": [
        "dia_giai",
        "dien_trach",
        [],
        "favourable"
      ],
      "P2:dia_giai:quan_loc:1": [
        "dia_giai",
        "quan_loc",
        [],
        "favourable"
      ],
      "P2:dia_giai:no_boc:1": [
        "dia_giai",
        "no_boc",
        [],
        "favourable"
      ],
      "P2:dia_giai:thien_di:1": [
        "dia_giai",
        "thien_di",
        [],
        "favourable"
      ],
      "P2:dia_giai:tat_ach:1": [
        "dia_giai",
        "tat_ach",
        [],
        "favourable"
      ],
      "P2:dia_giai:tai_bach:1": [
        "dia_giai",
        "tai_bach",
        [],
        "favourable"
      ],
      "P2:dia_giai:tu_tuc:1": [
        "dia_giai",
        "tu_tuc",
        [],
        "favourable"
      ],
      "P2:dia_giai:phu_the:1": [
        "dia_giai",
        "phu_the",
        [],
        "favourable"
      ],
      "P2:dia_giai:huynh_de:1": [
        "dia_giai",
        "huynh_de",
        [],
        "favourable"
      ],
      "P2:thien_duc:tat_ach:1": [
        "thien_duc",
        "tat_ach",
        [],
        "favourable"
      ],
      "P2:co_than:menh:1": [
        "co_than",
        "menh",
        [],
        "mixed"
      ],
      "P2:co_than:phu_mau:1": [
        "co_than",
        "phu_mau",
        [],
        "mixed"
      ],
      "P2:co_than:phuc_duc:1": [
        "co_than",
        "phuc_duc",
        [],
        "mixed"
      ],
      "P2:co_than:dien_trach:1": [
        "co_than",
        "dien_trach",
        [],
        "mixed"
      ],
      "P2:co_than:quan_loc:1": [
        "co_than",
        "quan_loc",
        [],
        "mixed"
      ],
      "P2:co_than:no_boc:1": [
        "co_than",
        "no_boc",
        [],
        "mixed"
      ],
      "P2:co_than:thien_di:1": [
        "co_than",
        "thien_di",
        [],
        "mixed"
      ],
      "P2:co_than:tat_ach:1": [
        "co_than",
        "tat_ach",
        [],
        "mixed"
      ],
      "P2:co_than:tai_bach:1": [
        "co_than",
        "tai_bach",
        [],
        "mixed"
      ],
      "P2:co_than:tu_tuc:1": [
        "co_than",
        "tu_tuc",
        [],
        "mixed"
      ],
      "P2:co_than:phu_the:1": [
        "co_than",
        "phu_the",
        [],
        "mixed"
      ],
      "P2:co_than:huynh_de:1": [
        "co_than",
        "huynh_de",
        [],
        "mixed"
      ],
      "P2:qua_tu:menh:1": [
        "qua_tu",
        "menh",
        [],
        "mixed"
      ],
      "P2:qua_tu:phu_mau:1": [
        "qua_tu",
        "phu_mau",
        [],
        "mixed"
      ],
      "P2:qua_tu:phuc_duc:1": [
        "qua_tu",
        "phuc_duc",
        [],
        "mixed"
      ],
      "P2:qua_tu:dien_trach:1": [
        "qua_tu",
        "dien_trach",
        [],
        "mixed"
      ],
      "P2:qua_tu:quan_loc:1": [
        "qua_tu",
        "quan_loc",
        [],
        "mixed"
      ],
      "P2:qua_tu:no_boc:1": [
        "qua_tu",
        "no_boc",
        [],
        "mixed"
      ],
      "P2:qua_tu:thien_di:1": [
        "qua_tu",
        "thien_di",
        [],
        "mixed"
      ],
      "P2:qua_tu:tat_ach:1": [
        "qua_tu",
        "tat_ach",
        [],
        "mixed"
      ],
      "P2:qua_tu:tai_bach:1": [
        "qua_tu",
        "tai_bach",
        [],
        "mixed"
      ],
      "P2:qua_tu:tu_tuc:1": [
        "qua_tu",
        "tu_tuc",
        [],
        "mixed"
      ],
      "P2:qua_tu:phu_the:1": [
        "qua_tu",
        "phu_the",
        [],
        "mixed"
      ],
      "P2:qua_tu:huynh_de:1": [
        "qua_tu",
        "huynh_de",
        [],
        "mixed"
      ],
      "P2:thien_la:menh:1": [
        "thien_la",
        "menh",
        [],
        "unfavourable"
      ],
      "P2:thien_la:phu_mau:1": [
        "thien_la",
        "phu_mau",
        [],
        "unfavourable"
      ],
      "P2:thien_la:phuc_duc:1": [
        "thien_la",
        "phuc_duc",
        [],
        "unfavourable"
      ],
      "P2:thien_la:dien_trach:1": [
        "thien_la",
        "dien_trach",
        [],
        "unfavourable"
      ],
      "P2:thien_la:quan_loc:1": [
        "thien_la",
        "quan_loc",
        [],
        "unfavourable"
      ],
      "P2:thien_la:no_boc:1": [
        "thien_la",
        "no_boc",
        [],
        "unfavourable"
      ],
      "P2:thien_la:thien_di:1": [
        "thien_la",
        "thien_di",
        [],
        "unfavourable"
      ],
      "P2:thien_la:tat_ach:1": [
        "thien_la",
        "tat_ach",
        [],
        "unfavourable"
      ],
      "P2:thien_la:tai_bach:1": [
        "thien_la",
        "tai_bach",
        [],
        "unfavourable"
      ],
      "P2:thien_la:tu_tuc:1": [
        "thien_la",
        "tu_tuc",
        [],
        "unfavourable"
      ],
      "P2:thien_la:phu_the:1": [
        "thien_la",
        "phu_the",
        [],
        "unfavourable"
      ],
      "P2:thien_la:huynh_de:1": [
        "thien_la",
        "huynh_de",
        [],
        "unfavourable"
      ],
      "P2:dia_vong:menh:1": [
        "dia_vong",
        "menh",
        [],
        "unfavourable"
      ],
      "P2:dia_vong:phu_mau:1": [
        "dia_vong",
        "phu_mau",
        [],
        "unfavourable"
      ],
      "P2:dia_vong:phuc_duc:1": [
        "dia_vong",
        "phuc_duc",
        [],
        "unfavourable"
      ],
      "P2:dia_vong:dien_trach:1": [
        "dia_vong",
        "dien_trach",
        [],
        "unfavourable"
      ],
      "P2:dia_vong:quan_loc:1": [
        "dia_vong",
        "quan_loc",
        [],
        "unfavourable"
      ],
      "P2:dia_vong:no_boc:1": [
        "dia_vong",
        "no_boc",
        [],
        "unfavourable"
      ],
      "P2:dia_vong:thien_di:1": [
        "dia_vong",
        "thien_di",
        [],
        "unfavourable"
      ],
      "P2:dia_vong:tat_ach:1": [
        "dia_vong",
        "tat_ach",
        [],
        "unfavourable"
      ],
      "P2:dia_vong:tai_bach:1": [
        "dia_vong",
        "tai_bach",
        [],
        "unfavourable"
      ],
      "P2:dia_vong:tu_tuc:1": [
        "dia_vong",
        "tu_tuc",
        [],
        "unfavourable"
      ],
      "P2:dia_vong:phu_the:1": [
        "dia_vong",
        "phu_the",
        [],
        "unfavourable"
      ],
      "P2:dia_vong:huynh_de:1": [
        "dia_vong",
        "huynh_de",
        [],
        "unfavourable"
      ],
      "P2:tu_phu:menh:1": [
        "tu_phu",
        "menh",
        [],
        "unfavourable"
      ],
      "P2:tu_phu:phu_mau:1": [
        "tu_phu",
        "phu_mau",
        [],
        "unfavourable"
      ],
      "P2:tu_phu:phuc_duc:1": [
        "tu_phu",
        "phuc_duc",
        [],
        "unfavourable"
      ],
      "P2:tu_phu:dien_trach:1": [
        "tu_phu",
        "dien_trach",
        [],
        "unfavourable"
      ],
      "P2:tu_phu:quan_loc:1": [
        "tu_phu",
        "quan_loc",
        [],
        "unfavourable"
      ],
      "P2:tu_phu:no_boc:1": [
        "tu_phu",
        "no_boc",
        [],
        "unfavourable"
      ],
      "P2:tu_phu:thien_di:1": [
        "tu_phu",
        "thien_di",
        [],
        "unfavourable"
      ],
      "P2:tu_phu:tat_ach:1": [
        "tu_phu",
        "tat_ach",
        [],
        "unfavourable"
      ],
      "P2:tu_phu:tai_bach:1": [
        "tu_phu",
        "tai_bach",
        [],
        "unfavourable"
      ],
      "P2:tu_phu:tu_tuc:1": [
        "tu_phu",
        "tu_tuc",
        [],
        "unfavourable"
      ],
      "P2:tu_phu:phu_the:1": [
        "tu_phu",
        "phu_the",
        [],
        "unfavourable"
      ],
      "P2:tu_phu:huynh_de:1": [
        "tu_phu",
        "huynh_de",
        [],
        "unfavourable"
      ],
      "P2:truc_phu:huynh_de:1": [
        "truc_phu",
        "huynh_de",
        [],
        "unfavourable"
      ],
      "P2:phuc_duc:menh:1": [
        "phuc_duc",
        "menh",
        [],
        "favourable"
      ],
      "P2:phuc_duc:phu_mau:1": [
        "phuc_duc",
        "phu_mau",
        [],
        "favourable"
      ],
      "P2:phuc_duc:phuc_duc:1": [
        "phuc_duc",
        "phuc_duc",
        [],
        "favourable"
      ],
      "P2:phuc_duc:dien_trach:1": [
        "phuc_duc",
        "dien_trach",
        [],
        "favourable"
      ],
      "P2:phuc_duc:quan_loc:1": [
        "phuc_duc",
        "quan_loc",
        [],
        "favourable"
      ],
      "P2:phuc_duc:no_boc:1": [
        "phuc_duc",
        "no_boc",
        [],
        "favourable"
      ],
      "P2:phuc_duc:thien_di:1": [
        "phuc_duc",
        "thien_di",
        [],
        "favourable"
      ],
      "P2:phuc_duc:tat_ach:1": [
        "phuc_duc",
        "tat_ach",
        [],
        "favourable"
      ],
      "P2:phuc_duc:tai_bach:1": [
        "phuc_duc",
        "tai_bach",
        [],
        "favourable"
      ],
      "P2:phuc_duc:tu_tuc:1": [
        "phuc_duc",
        "tu_tuc",
        [],
        "favourable"
      ],
      "P2:phuc_duc:phu_the:1": [
        "phuc_duc",
        "phu_the",
        [],
        "favourable"
      ],
      "P2:phuc_duc:huynh_de:1": [
        "phuc_duc",
        "huynh_de",
        [],
        "favourable"
      ],
      "P2:quan_phu_1ee7:menh:1": [
        "quan_phu_1ee7",
        "menh",
        [],
        "unfavourable"
      ],
      "P2:quan_phu_1ee7:phu_mau:1": [
        "quan_phu_1ee7",
        "phu_mau",
        [],
        "unfavourable"
      ],
      "P2:quan_phu_1ee7:phuc_duc:1": [
        "quan_phu_1ee7",
        "phuc_duc",
        [],
        "unfavourable"
      ],
      "P2:quan_phu_1ee7:dien_trach:1": [
        "quan_phu_1ee7",
        "dien_trach",
        [],
        "unfavourable"
      ],
      "P2:quan_phu_1ee7:quan_loc:1": [
        "quan_phu_1ee7",
        "quan_loc",
        [],
        "unfavourable"
      ],
      "P2:quan_phu_1ee7:no_boc:1": [
        "quan_phu_1ee7",
        "no_boc",
        [],
        "unfavourable"
      ],
      "P2:quan_phu_1ee7:thien_di:1": [
        "quan_phu_1ee7",
        "thien_di",
        [],
        "unfavourable"
      ],
      "P2:quan_phu_1ee7:tat_ach:1": [
        "quan_phu_1ee7",
        "tat_ach",
        [],
        "unfavourable"
      ],
      "P2:quan_phu_1ee7:tai_bach:1": [
        "quan_phu_1ee7",
        "tai_bach",
        [],
        "unfavourable"
      ],
      "P2:quan_phu_1ee7:tu_tuc:1": [
        "quan_phu_1ee7",
        "tu_tuc",
        [],
        "unfavourable"
      ],
      "P2:quan_phu_1ee7:phu_the:1": [
        "quan_phu_1ee7",
        "phu_the",
        [],
        "unfavourable"
      ],
      "P2:quan_phu_1ee7:huynh_de:1": [
        "quan_phu_1ee7",
        "huynh_de",
        [],
        "unfavourable"
      ]
    },
    "definitions": {
      "P2:thien_quy:tai_bach:1": "2b263da714c368b63d5bc76cd237779f8d93d36f2ee9af8a6b4d5843c9d2fed7",
      "P2:thien_quy:tu_tuc:1": "209bc0ac286f0e88036ef91ca095f3b84f14dd0768f48a5e467d785d25debf18",
      "P2:thien_quy:phu_the:1": "086557c3b72f5ba947381ec90d69b8f47207cfd4705f6e71de32b79f186282a4",
      "P2:thien_quy:huynh_de:1": "69817f99958640b948f69c88a67b5aebe4a1b7768e1bbed99f83d3040fc1059a",
      "P2:hong_loan:menh:1": "ed40f510c9330727944d5424e33ab337c3ad8a42af0bee166b8872b3840d7efa",
      "P2:hong_loan:phu_mau:1": "a47a56e756b741b0f27f20fe66c7f6b52d900b08fc367f28dba16d060d1192da",
      "P2:hong_loan:phuc_duc:1": "5391e7894f7cc2ca8507a7eafacf8958b419eaf9adb36e05c96cd62766a13ef7",
      "P2:hong_loan:dien_trach:1": "90eaa93b557c3388819470cfbca868dd61e86c74c7583403d185a2ed3167448f",
      "P2:hong_loan:quan_loc:1": "0ad38d5661574adc7129beed16b8d2f23c2b17eb70cf254b2082a277eda3ca4d",
      "P2:hong_loan:no_boc:1": "9b35bcda67b7d3bcad371b61c32fcdae933aff0ab6c3857a73638087bf87a9f0",
      "P2:hong_loan:thien_di:1": "7a045d521c4385ee3e1555713f4707c0039ac855d48b77a88387d5f96a86d069",
      "P2:hong_loan:tat_ach:1": "9fd95f250879968e62ba9270883c5738917645283357dbd04eb5fed28d28ee1f",
      "P2:hong_loan:tai_bach:1": "4d899c7c5705d2b369de64e36d11617063e576216539008eb04b7055e71115f0",
      "P2:hong_loan:tu_tuc:1": "3fd0b107e69286bef4fe2d965f0ea6d10f26d5af43ea5b57de5ded5161a4b0a3",
      "P2:hong_loan:phu_the:1": "0f4dcd376832f801a1324cc54d4e7b5c56d426e7f13343c2c694589ee7940bb8",
      "P2:hong_loan:huynh_de:1": "7a80bafb9aa3f035eac6a14bfed28e006283cf310ecaf7e7706d6ef498a45971",
      "P2:thai_phu:menh:1": "3c569497541925694de074ae7ab9d7ac9d945018911f927bee395e99fd288715",
      "P2:thai_phu:phu_mau:1": "b5b8aa9697ca1b7d7b6f143305f17b70485aeabe108148b712d4eb50325a9e0d",
      "P2:thai_phu:phuc_duc:1": "49ddbf18e62b18fe54e37c6bc9aefa7df8fcfa2d293ac050075551ba90badd14",
      "P2:thai_phu:dien_trach:1": "5b539c979024cbde4c9c55ff05f6487606cabcefbb378d93422602046d8e0614",
      "P2:thai_phu:quan_loc:1": "ceea418cbe19892c2ded8f12630894a0fa79bc0713d551afc22f4bb7566be30c",
      "P2:thai_phu:no_boc:1": "31d9fddeb76d2139ae4441ff76f63ae15f61150aa57d7201a0ba792a37a177d0",
      "P2:thai_phu:thien_di:1": "2ee19f4432c6582a28bd2f319e2cfd4592ce1cd76eb72749227b7f19f68bc447",
      "P2:thai_phu:tat_ach:1": "abaa733ada4923d78ef34ce3318b029719c48c67df6dd6db10a74e28cb8afc47",
      "P2:thai_phu:tai_bach:1": "d77f015b090b72570930e0a827d550cf3f316f4b27bfc0ace1db0e52cc857cbf",
      "P2:thai_phu:tu_tuc:1": "419715c59bfc4d1693b8d605212074e4d6fb4174ca88a3fac4894e1d3056972d",
      "P2:thai_phu:phu_the:1": "be3a9c477fca9b8119048996dd0b33d80c98f4720ce806b20d56a1fe935ff202",
      "P2:thai_phu:huynh_de:1": "4d1eeda5b57511e2f1ebf4f5acf40e20dbba9cf6fb219c0fe952c6d059f8aee3",
      "P2:phong_cao:menh:1": "8c4a8201dad92fb1253a45ccdf8c026f2b9b2077ffd6827a1d20e4515deef898",
      "P2:phong_cao:phuc_duc:1": "04a8ae54ec768c6199f873d4aef25c75ae932851273c2ed3cccf0b891fbb3d64",
      "P2:thien_giai:menh:1": "34b8107e4fccedc2af2626d6240bd92bb517ae6b07255f405841bdbca92089e0",
      "P2:thien_giai:phu_mau:1": "08c0b6a0fe98d635eec1b6aee65d78cf493aaf17118b5b8f48324808f20a8e67",
      "P2:thien_giai:phuc_duc:1": "7779cf8c86f8417161d23ab84258a2a977dc50c5c76806f2ff20cfaea8f80836",
      "P2:thien_giai:dien_trach:1": "ef4e8938c024455bb74aed6422295aa902b31e89bdf90d6fa86a2dc9d979bd2b",
      "P2:thien_giai:quan_loc:1": "21898a20e882e32be66ae604905fb43f87f890d9b7a7d130bc428b7211dab895",
      "P2:thien_giai:no_boc:1": "343d46135942458a49ae59f3f40d991f60759c2fa6de46eaa51e046d1d708f51",
      "P2:thien_giai:thien_di:1": "fa41030d52065732735b1e4101ad4666e26d02cdc42794e421db0ae6d98c2093",
      "P2:thien_giai:tat_ach:1": "de613313e93f46cc8390ed022d106ef0243e5ee9e0ee19dbabbd85ec4b19c718",
      "P2:thien_giai:tai_bach:1": "d0a8c732544fd000bc8f84dbd9bd9849e08977e141f6da0e1bff1142b134a3db",
      "P2:thien_giai:tu_tuc:1": "cdcb2b2a0079fcc502d8df22aad67636ea7b109f66a1f0869f49d6f74c971188",
      "P2:thien_giai:phu_the:1": "0649b378ad9a0cb0a6f2348c45c1b39fc7d24a9367b2aa5797221c3848504933",
      "P2:thien_giai:huynh_de:1": "944c9b155246436508cc145e66313a36b4c4eff8b5e43dea53bbaa921ca8e5aa",
      "P2:dia_giai:menh:1": "cc6ca35889c6bcd2936dc3918d6646c9066cbbd975b5118dd111a207bfb55650",
      "P2:dia_giai:phu_mau:1": "294844943b352bb5c59d7d0be931e6179a262c54cad668e552a187e04a824574",
      "P2:dia_giai:phuc_duc:1": "9aae6c45e9f674c5cee876ed3a286c32a845b3368976f4d5e0dfdba5e722b307",
      "P2:dia_giai:dien_trach:1": "09dfe072b317a8cd2bec82eb73763de05c092cf9b37fd434b67f5ea79cf7a4fd",
      "P2:dia_giai:quan_loc:1": "378f8de305c003480e262197986fa99f57781d94071c5369951342712addab46",
      "P2:dia_giai:no_boc:1": "667ae54fc94a9020d199ffe032aaba88382a38116907bd95c5b1c8b82439b936",
      "P2:dia_giai:thien_di:1": "825a2477257cbf69a3667e2032f33844dfdbd551b18da9d15f5a6e85ccd0d057",
      "P2:dia_giai:tat_ach:1": "31864b25292f1b59c673d29fbe3cc0a66ac91248512cb5f91d8a7d759afab0cb",
      "P2:dia_giai:tai_bach:1": "efb497aca00fe88a470144866ba41c3485d04d9343c592b0e29979aedd47f289",
      "P2:dia_giai:tu_tuc:1": "a9c7955c2478d365813cf1be79a11c1741f2fc5500486df14b5084411214b151",
      "P2:dia_giai:phu_the:1": "df551d74706a1132e2daa9e089fe9799e0428d5ec57d36a04651a6cc07b2bf36",
      "P2:dia_giai:huynh_de:1": "3f41137e341c48b2492eb7724401fbc7eb5e75d44f407d1b4ba27bf88226bb2f",
      "P2:thien_duc:tat_ach:1": "74c2927e262df369e7b912a5b6a86361a32f473670cac5b72f3f8040ada922b4",
      "P2:co_than:menh:1": "63bfe2e0a5fd7a200efab53dfeb374629300585839e5bba38314378665e16503",
      "P2:co_than:phu_mau:1": "847d019dd16934ce667a03e7b0e0fe758bf9354d3dbebbbd06b065b8078b8e23",
      "P2:co_than:phuc_duc:1": "eb0a576d3b7ec6b4225f57e55a03ad8c2ed2dc12770acd5fca3ef3a9cb8178f9",
      "P2:co_than:dien_trach:1": "41ab45ec88323e7803481954611408470b58d3f000b96e85e7f4287fb68deb26",
      "P2:co_than:quan_loc:1": "483495d4d0ffcfdac0c0f5cb2943d6d33b98599cba176fc7a944f480e4eb3aae",
      "P2:co_than:no_boc:1": "198468623562029ff97218bfb493b385966eda062357b251776155eecf0c34af",
      "P2:co_than:thien_di:1": "d06816ab86e01484d8cd8ec50447a22099496efe5a458120f787d5b844d03d7b",
      "P2:co_than:tat_ach:1": "18ca3e098f497a8a79034670aa12b39bd83d366b61ab5039de1dd9616c19573b",
      "P2:co_than:tai_bach:1": "56552eff81dda3be0c78dbb5ffed9478afb2613be5999605b0ed9d909658c894",
      "P2:co_than:tu_tuc:1": "d8874ddfb7c427905fec74baa59d74b83dff133e984a2efa75a792e5fbd2875a",
      "P2:co_than:phu_the:1": "0dd3ddf7fddc1cdeba0568bf63be0d6c76e7ee89b7b57f7dfa768c08deb99f2d",
      "P2:co_than:huynh_de:1": "035ad5b725e2967b9716173cd5a24ec34f521dd541b310cf6395b93f11d1e296",
      "P2:qua_tu:menh:1": "57f5c0174aa8c92f2072d72869d68327fc3e1dad4f1d6c340257a800f91f2476",
      "P2:qua_tu:phu_mau:1": "1b51140c999a9b577be8bbb5ab73fa27596c5348f200890d46f0f297119346ee",
      "P2:qua_tu:phuc_duc:1": "a835fd3de028c99e91cb562e5f14f7400ff44ee88e839506a0fad845f32db0fc",
      "P2:qua_tu:dien_trach:1": "f28b302796c0b7b42c4c22d61d0c52b277cf854efe6caa4e9b5003b23af9e99d",
      "P2:qua_tu:quan_loc:1": "293ad010af9183f018ad5700b07f1f38cc9f53f477eee36b9b3f192d97f04737",
      "P2:qua_tu:no_boc:1": "a37a044909e978e5c92c5b9662eafea9531d9b9d96ec2eb029de46e5841ff1c2",
      "P2:qua_tu:thien_di:1": "d10236f9e72828c7681dd5c9a81d170a5bf48d78d0a4cdf13fae5e0c4773ef7d",
      "P2:qua_tu:tat_ach:1": "7ec87a024a6f7e5bf98fca6bce1f3025d4eeed59f2b8c8c5ec462b5c5891dad5",
      "P2:qua_tu:tai_bach:1": "32087c1ddccc2acd058d9b2ced7d7245ab5facf213add7e5f464bc629f692cb1",
      "P2:qua_tu:tu_tuc:1": "07cb7d98ee6e2d76d3b8df96bbce4937946e7d7cb2395d22589cfa98086d8490",
      "P2:qua_tu:phu_the:1": "83374fc43df791522a5cc8b7c0472d99ef7e9ac6c522a8e1586a4a57b7a4d4b6",
      "P2:qua_tu:huynh_de:1": "f12db63c25547908ada6d94563f4c62ad885ac9e79819968cadec1f8c57a0f5e",
      "P2:thien_la:menh:1": "48ac5376df389a949bc6b24a09c8e60b524751bb62ed14241d4ec8430b56e646",
      "P2:thien_la:phu_mau:1": "45ed800b5f7eb74eb501020d45583740c064def36759779bc12a79e28e4fbe90",
      "P2:thien_la:phuc_duc:1": "4b7ee4e55384f6886cec4a1f593fce6c00c2679ad777acc3fb2298cfb1f14f29",
      "P2:thien_la:dien_trach:1": "9e5149a2a49034130df1051341758d0bb4bdf1a8af3bd6c64fa9fe43c8e76131",
      "P2:thien_la:quan_loc:1": "5ce44da3507a7e5865c86ab3b30f77d9e01ee7c5f87b1d600d413de1301995e6",
      "P2:thien_la:no_boc:1": "d925749497eb9b9f480e4faf24ec1eff5e7f90f1bd120773d6a1f9e00e9e3fc5",
      "P2:thien_la:thien_di:1": "edbb076578d22cee0865b084fd7ff2ef85633e13515338c6f440c6de5541a19f",
      "P2:thien_la:tat_ach:1": "d9ad932df5dc676b559b599f1707fb54b89b98c4949c24eeb8e966ceed09fed3",
      "P2:thien_la:tai_bach:1": "96d0d44c55ec9b89746fd0196970e8a4e4bb6dd6b262771645a2d0e4619a3d33",
      "P2:thien_la:tu_tuc:1": "e175c1b99dc9cea0c14f02316cff016624ff7984ca171c40989b75392c0c89ca",
      "P2:thien_la:phu_the:1": "d62304755261974ab5dc8e6f3a407e00e332b8042a0f356b10ad3289e610feae",
      "P2:thien_la:huynh_de:1": "1fa8bda62a1e142c3f20202db10776b87edfa2cde19737fa0a989042d74aeef8",
      "P2:dia_vong:menh:1": "7b5276dac3e52fce9dce120da9597997a436c373ceed9d095cd1abfc7b42bcce",
      "P2:dia_vong:phu_mau:1": "71b9c6aa329a32e340157d6972befc5fbfb6612a101caaa66b2fd52471c6ecea",
      "P2:dia_vong:phuc_duc:1": "fa5b2c47ba5b0f22a3bdbc75937d28bc4378c86da2cddbdbc483ee9e4416dc75",
      "P2:dia_vong:dien_trach:1": "2a5f345dcab8d47228578b0d324688ad534bf434f9f2c04420fbf349a12d3735",
      "P2:dia_vong:quan_loc:1": "e8b7070841a0f76664f6167846008d8d7b0f86db5541098ef6652aa9cec6f777",
      "P2:dia_vong:no_boc:1": "cc3be55b08cf3609e2420230cf130fe4b98af2f8985b379c0cf302587a3204c9",
      "P2:dia_vong:thien_di:1": "3eafb0e0033f1c2c6a208666df203add99f97ecbbc01f6e48a6ab46337206dea",
      "P2:dia_vong:tat_ach:1": "316a8f3fb42206b6bc7098d18b6fdfc9ebc8d9da2894b7b637aae844c2e5f8bd",
      "P2:dia_vong:tai_bach:1": "e1e3bc3d7f5714021fa07ce2dec6444d54d1cc9ce9b508646a3dc6ab0c5cd6c1",
      "P2:dia_vong:tu_tuc:1": "414c76e9c133a9bed7fb62366dbdc6b652596d29c4e1877ad11621891b41833a",
      "P2:dia_vong:phu_the:1": "95f65d5ee5058f5d846ae182272e0fba61897b6975a55d4e73806d1b31d8f492",
      "P2:dia_vong:huynh_de:1": "b53fef71d08032be927cef3aa52ecec1c1c1ee36442547d94e8889fd05937bfe",
      "P2:tu_phu:menh:1": "01bf0a651a0f17b73b622ad68c680905741b30b257f8d7ad96e2c8aa559b4a03",
      "P2:tu_phu:phu_mau:1": "e46b3bb416015ca12ccfad593700dc40cef9251372b617e18e3d6e38a2e23a8e",
      "P2:tu_phu:phuc_duc:1": "ef818ace349e8d17dee784d217cb52128205a524c3353d9865e38ac615748908",
      "P2:tu_phu:dien_trach:1": "af051923220084119daedaf990d9c94cce640f09654328ad452504f9a0b32fbc",
      "P2:tu_phu:quan_loc:1": "1ce5fa81200073d65a38a2407eed4784c9feaf5c25c8c0c0b58f8535a966b5d7",
      "P2:tu_phu:no_boc:1": "1aec442c579cab5b274aa752e12d1eb77fbafdcdacad7f8d377789e05a0a9300",
      "P2:tu_phu:thien_di:1": "f21cb9c8fd60ea9197f7cfb873fb6df76a78474862d44faee036f90b5bab08d7",
      "P2:tu_phu:tat_ach:1": "074fef17d626ef416deff3f6a0a8ccb130f9530e085920d7230fb89489f2aaeb",
      "P2:tu_phu:tai_bach:1": "7b81dfd4b509e25d4d7149f0069ee751402d6dc979abb187c136405c64134b56",
      "P2:tu_phu:tu_tuc:1": "3db7ff2ac9a4ac43a1059d95ce90404f254e03591e8c6609a3c5cac3bad0bd25",
      "P2:tu_phu:phu_the:1": "b76d4d303efa3ff8e41277e3d9693daa91017b0009dddcf6f87f866321161984",
      "P2:tu_phu:huynh_de:1": "4da0a3a5cd7e46882e8d01a09c331b6ad035cb68db81f4797bdff68005f7da40",
      "P2:truc_phu:huynh_de:1": "b9e20dee87ed670bd9f4ba9e15a3272448865bd0091320a12d7a299329760a0e",
      "P2:phuc_duc:menh:1": "0cf7ab43159c3a9d470ea794a5b60b168272bfadb4c90d4615ee9b4314978f4e",
      "P2:phuc_duc:phu_mau:1": "e6b395afec204c0215416c2b12b425648f01ef58746fd601455b547bad4aedaf",
      "P2:phuc_duc:phuc_duc:1": "06d13af83951994ea8389230a096713b3dcc00b67d17d2dab00a4f2231a6c0d3",
      "P2:phuc_duc:dien_trach:1": "a1409d783ccb24188c8d883c8d9b5c754289063cabcb15bde0406ca6bf0c01a0",
      "P2:phuc_duc:quan_loc:1": "344e23ad5f62a8b11f89e67b0e8cd8646ce28a9721ad5a8a66c6e66a67356f45",
      "P2:phuc_duc:no_boc:1": "833bd9f01eb8ab33c95e387d5c479863667f8684f9b2593689c1f3de8a89e0b7",
      "P2:phuc_duc:thien_di:1": "38f30a16b16ba952da5f76cc47c3125473cb326d252cb86795c767e012c9506f",
      "P2:phuc_duc:tat_ach:1": "50b85ebf90033e04020e81967b3bc187c5e634569eac3bdb9dedd4923a8b6cb0",
      "P2:phuc_duc:tai_bach:1": "2129cd1e2c813872eaad5574b6adba178a5e4f81a42c45ae35affa2ef1ac5326",
      "P2:phuc_duc:tu_tuc:1": "d76a8d7896e484a2164bf351c5c198240abae12ae57e97ed1ac3377eefa5b281",
      "P2:phuc_duc:phu_the:1": "e607a789bdbea19172260fc64af8cfc9966f22703a21ed62441d8ce7807ae4d0",
      "P2:phuc_duc:huynh_de:1": "a2e37e7cda2fab00d11367efdd6168f8fce6d5e948c92f43e2520d35daa92520",
      "P2:quan_phu_1ee7:menh:1": "5fea18c764765b9a2297d8d9dbd74ab278c8e87ef3c4b9cca3e69411de0b2fcf",
      "P2:quan_phu_1ee7:phu_mau:1": "123c334ef43265dd717a9f365ec4226b2e3ed5ea7f27206b0a1ddcf6c42d24a8",
      "P2:quan_phu_1ee7:phuc_duc:1": "d9739dc972f70e323188b5f81a97a65afd271234f1ad27d2b4fffd22b5f311a7",
      "P2:quan_phu_1ee7:dien_trach:1": "39d416faf3c6a914ee6632a4f61a8bb91642661bf62a0c8a9762bf021bdd0c25",
      "P2:quan_phu_1ee7:quan_loc:1": "6ec883e64ae56a5dff47ba9f70875ce1d84dffffff134b9acaa36bd969115c16",
      "P2:quan_phu_1ee7:no_boc:1": "e95a2d3a6d9f64e3efdaec15046be462833457373fc82bdb801e295c2abfdf1f",
      "P2:quan_phu_1ee7:thien_di:1": "43b745370ee316ca641453f00c7b486f2dabed243e064751814a6b54efcb9152",
      "P2:quan_phu_1ee7:tat_ach:1": "dc70df293896cc9d870a614eb2603edbfed754bbc8834fac534b5d703fa48d29",
      "P2:quan_phu_1ee7:tai_bach:1": "1a05332e61b0e008e0e75b07517e9857a9180e21927e9ae1cba82fdbd03b4319",
      "P2:quan_phu_1ee7:tu_tuc:1": "ccae3ec157b3beb9a96b1788414726c5b14456fed85db20445ac57e9b7b2b3c3",
      "P2:quan_phu_1ee7:phu_the:1": "74a930ada96352564c1d8dadd8ae3ed250c8254283065ae3a6405c0bb66c2076",
      "P2:quan_phu_1ee7:huynh_de:1": "f57850209b3dd276eaa9216f23283bace36bb4ae67cbef6e7e4512523f9b66ca"
    },
    "contentDigests": {
      "P2:thien_quy:tai_bach:1": "f8df6cf676497f9f4c006edb5a459adfdd8a1819b89493f3a800c31147ee5c6a",
      "P2:thien_quy:tu_tuc:1": "c238d7734aa28d681832886b14957f736b5920631e446e51cc0a53070cf4b05e",
      "P2:thien_quy:phu_the:1": "a1e48b2ce93b04bdaa5c0c8922b853ff0311e667f9700941ea44e6e560cf40d1",
      "P2:thien_quy:huynh_de:1": "5fbc21a28b5189da2907fddf7dd40c735cb316ed14ad3d1f7f364e421af4d596",
      "P2:hong_loan:menh:1": "8be20ee6d9d8964b696b19020e59ed714b1f6152215c93ffc7d82d2e6342952e",
      "P2:hong_loan:phu_mau:1": "453904a3a1b8774f39cfe14350d52e112307078d9214b214b54ea04a94129169",
      "P2:hong_loan:phuc_duc:1": "7e2527ce634f52ddf92b1d1d66bdfd391cf8d5312320dce9e42da2e8c69dd798",
      "P2:hong_loan:dien_trach:1": "547b34db310d6de62e1fb9467125ab4fb5cd10d35e38b8ce839df5245d292be2",
      "P2:hong_loan:quan_loc:1": "fefd0991f5a4601cd695b0fb1d1f2fe86db697557285372b63465f25bc8acabd",
      "P2:hong_loan:no_boc:1": "5d3d7f93a1cdb07ea933b1be42db4e08b6a43fcb4524660f35f740a6cb793f77",
      "P2:hong_loan:thien_di:1": "acc014d6c10a4375b70ad9ffd6777f144f2c5649f0298f5a17220a48cc5cef0f",
      "P2:hong_loan:tat_ach:1": "3c67dbaa5df7c66e80515fd0e27a98defde3a5fcb9fd857be0b2c1b3e04654a4",
      "P2:hong_loan:tai_bach:1": "379f58b663bd5244071cb23b7e63ad11c2190f3c9ca3a0218daf76d0564a9e5e",
      "P2:hong_loan:tu_tuc:1": "522bd8ad31b57eafd288bb215779707cd75836d6f69e4049c57e729c2720f18c",
      "P2:hong_loan:phu_the:1": "37c8025e397e64c41b9eb3354c42d8b04e6a4d9a0f2142e794ee7f3465bdb50e",
      "P2:hong_loan:huynh_de:1": "ff6faff491ed348dbdfa95250af5dbc96ab73bb795fec18f48711ebf410bf6bd",
      "P2:thai_phu:menh:1": "5ccaf252af0e7b215e03c88f084a945ed3c0f66b8024afe65222cee183a2d96f",
      "P2:thai_phu:phu_mau:1": "2e80473d9d09b42180aac24b0202b01505b57bac97be0e6f1fa0d001c3c204c3",
      "P2:thai_phu:phuc_duc:1": "323f73813647636dc497ae97410718507004d881010824a90a78f292d8e46af9",
      "P2:thai_phu:dien_trach:1": "08cc25dda9b062833e3976be3bc6a324e2d6e9e400fa9674827eeecc20c43a9f",
      "P2:thai_phu:quan_loc:1": "b50b5879dcf3a6cb849252fc865e0be0c3ae489a5129fb1684a2e4ad8577dd6a",
      "P2:thai_phu:no_boc:1": "a14c854fa238148166ae60ad9d728a5ef67cd1af4d0c32ea52773817284a025d",
      "P2:thai_phu:thien_di:1": "75337c4790dc95802d7104d35b3121f85aa66679276a9019bae7309b393859ab",
      "P2:thai_phu:tat_ach:1": "61de4b5ce85d51a5308c97d70f623b1f31adead59263843f96d9e46f81acaf8c",
      "P2:thai_phu:tai_bach:1": "a5d88a0872f58e0d1ae57808e594c2fce642d4d0eaabc792b540a3f9b65c4cb1",
      "P2:thai_phu:tu_tuc:1": "e7a36ad42f302da6237be63dcb41df0d2a4561e9fc38566883c5b174b2dc03cf",
      "P2:thai_phu:phu_the:1": "de855b51a06202b75374744693da0af037bb9b8e8e974d51771403a961d27677",
      "P2:thai_phu:huynh_de:1": "a9e70ad0c262eb6ff73ab9693a52eb0174981c08c258a3aa3717de592b180418",
      "P2:phong_cao:menh:1": "f06b4464ff29812f8208a283e39ff2dcdc80d3021df01e8429ea5b3a33bbf33d",
      "P2:phong_cao:phuc_duc:1": "573170c5608be55789c566fa0f0abeee80a4171197b034e81f7d75d86fdecd95",
      "P2:thien_giai:menh:1": "a7fd3d2af13f9c9ba90ae759952bd777b1a1f92c4874103cbc4ca073b8cf28df",
      "P2:thien_giai:phu_mau:1": "6b124e23423e7370ebf668f41a501b37241c324d693ad2825c8e2d805eeeb9fa",
      "P2:thien_giai:phuc_duc:1": "23f39d46c72d39ca74e8d63f199714c93a0f48abc1ffceabb20b7a198fbcc9f9",
      "P2:thien_giai:dien_trach:1": "5354f48475fee36a293319ada1e7862287b1531460eaf1a25e9c666d772194f9",
      "P2:thien_giai:quan_loc:1": "2dff24e551579958ba3b57ce75ae586d2ce8a0ae02080ab821f4296d31a035fa",
      "P2:thien_giai:no_boc:1": "c08aea7d0af01b6ffe54db366ec320b5be84b7985f0e4aac270f7af36c0b4517",
      "P2:thien_giai:thien_di:1": "a79c65995c554413b82d28058344c32aaef51550fd9df797da1dba3ba45d83a9",
      "P2:thien_giai:tat_ach:1": "94cdbed45e8e59db976737942d19a44d27f5d6869af29d826d9acd58cbbeb4e7",
      "P2:thien_giai:tai_bach:1": "474c647ad9c5c80ff2f0b3c942ecd18e1d278fa33d74f4cf78c2349468a54e62",
      "P2:thien_giai:tu_tuc:1": "af026a8f61cb51e51aa6428cdfc45d694f4c58855621474e933562edfe852692",
      "P2:thien_giai:phu_the:1": "8caaa2f5a17a55a589858f491c87788d0e8134374cc1c0abe1f3b5b9dfcf7544",
      "P2:thien_giai:huynh_de:1": "31a1679b5eb3d967cb50f030a02239900c92b48dc8ff2780fddcd88a7ca3d0cd",
      "P2:dia_giai:menh:1": "5699eb619c036ad184fb068570de43c82cab101a6a6fb0fe87ab33c41c409a20",
      "P2:dia_giai:phu_mau:1": "165b7c4f8491da4f70086c54b4554fbc694a0647a4bd68189f6da073ab352eb9",
      "P2:dia_giai:phuc_duc:1": "4ae84a6b2515946feaf3f2ae2a1b1f8f3431b9888515da149526eaf90cf671ff",
      "P2:dia_giai:dien_trach:1": "6ae6bae9ce9fe08d7159f0f6a79d4ab37cee24615a12addd5c6a152830a5f905",
      "P2:dia_giai:quan_loc:1": "469d57ee2ca8d1cd3cacf0fef3369efcf8b25e08a7cd3b4d1a4f82d13e2f649a",
      "P2:dia_giai:no_boc:1": "772439b3439e1ea5151f949a6d9cdf210a309eb6259f9b28555e63299c74de7a",
      "P2:dia_giai:thien_di:1": "baead5b8f9ef22bed58d5ae844732735d7f6644c5215c22eefb548ed58fefbf7",
      "P2:dia_giai:tat_ach:1": "1d37a91f3d845f58aeb685f9c733d6a0068d37a2d1889bfbfe237d12f869fb0d",
      "P2:dia_giai:tai_bach:1": "21bdb6bf2fa8db28f2e8d4d489fde0bb8919f4f2495b3104bba79a65689a08c8",
      "P2:dia_giai:tu_tuc:1": "5903314a9c058127c5d2992d9c802a24d104917b74229fad1512e8afe1e4b0d0",
      "P2:dia_giai:phu_the:1": "7de7671d976caf92b56d4bea1f7017353d59ef8d2a124945ababfa284ae544a1",
      "P2:dia_giai:huynh_de:1": "f2fdf04eae05355fa746c269a27d0247405773213ecc4de01d0b8feff3148ca6",
      "P2:thien_duc:tat_ach:1": "c68a39f7d0bb90b2e199a9dc856e87b1ffceb9d01cdef67ac834f666d5f50a8b",
      "P2:co_than:menh:1": "ea638ba92106118e203bf8f9fbc4b88e1720526c1f32e72f827d6ba47218cf29",
      "P2:co_than:phu_mau:1": "df8d6a16780c1b0d20f02ebe6e518403d32ab70f1c3520701ffc9803f1d1480b",
      "P2:co_than:phuc_duc:1": "ead270a6373aa9694fa437706b030f5889ac8e78cddee6c39bfe60d0032e7ab5",
      "P2:co_than:dien_trach:1": "e5069a84fee9e242fa3c9a2b4991c108cc2004771ffc0a3f1f6ea8d88519b449",
      "P2:co_than:quan_loc:1": "5cc1f1a31cfd148357eafc46e1153726a372363b499b1b6a01585cf250529df2",
      "P2:co_than:no_boc:1": "2865791cc79189bccbd651d94698ecb1cb5b1c4ebbb6cd848199e77f8efc2270",
      "P2:co_than:thien_di:1": "7f0ee4bccc1b970e6a8a8695a010895ee6fafa16dcde8ba39424d589f81dfe9b",
      "P2:co_than:tat_ach:1": "5a92724d25b90a6c64726e374e38780a2e99ea4cd0d2e864582ce2399cafec9c",
      "P2:co_than:tai_bach:1": "37e5a871ca08b0750b226e3a72bf6b454fa8d59af4d20bfc9d1410ab71c85bd8",
      "P2:co_than:tu_tuc:1": "c3108a3c4c8686d460702f7d679e072e849043f6ff4f04aa4a6d4d329be4a7f4",
      "P2:co_than:phu_the:1": "53958066420b1fe9d908cdc1a24d72ef15c52ba372b0d8e3d1df84a7bdf09d52",
      "P2:co_than:huynh_de:1": "a96903be19cc82df2d298276aa4f2f9bd72c92b4eea123a8279d0a5c4ffc74df",
      "P2:qua_tu:menh:1": "fd855c3207b56f0463f2aeeb64a97ab06aeb6afdd7707615820646e1de950220",
      "P2:qua_tu:phu_mau:1": "3e5a01a49fc525a5ff9e00afc387358d0376f50710dd89f40429f187be5499b5",
      "P2:qua_tu:phuc_duc:1": "d5d09ad9b6c74fd217d80ba3056e0f4cf7bb0de1ce14fca1460579cc865cbc2f",
      "P2:qua_tu:dien_trach:1": "3efad3ca8f64a7aa1ab81c87a500e87f33b6300c370250561a25d463ddbd38fe",
      "P2:qua_tu:quan_loc:1": "17d3f2e6fb1b93b932057ce8f818fcb5db2dd26b375f549304af00cc4d7ce4f5",
      "P2:qua_tu:no_boc:1": "f94a831d1e11e07ac356cfd1ba7898173dffc5ee5ae8cf3df23b432ae8adfcec",
      "P2:qua_tu:thien_di:1": "88f1ee6749f08a1b4a523ee8975d271094a7bf3959bc626e2b38e287982ad166",
      "P2:qua_tu:tat_ach:1": "d2ceb42babd93572f8710ce55a90dd39d736b259cc165fecc47141e255e0d870",
      "P2:qua_tu:tai_bach:1": "4fd117640aa8601e9abdc10d315c56c13b77e22c5f074b25a760769354afd3f9",
      "P2:qua_tu:tu_tuc:1": "edae0d3f6578ce3d5d1ad77619e68cd0cbe3aeea7b50a343da260793b68ae455",
      "P2:qua_tu:phu_the:1": "b37705adf53f7977883704aabe42351311b9ad4d3e2c265e0abd51aaf242611e",
      "P2:qua_tu:huynh_de:1": "ce76206533390eb314e07d67e714c7382cd7b92204fb5fe71029acfa8ef104a1",
      "P2:thien_la:menh:1": "3cf0b6b0c481d8ef729778f9af0792ced31e75cd8fc5833ce8eb0464cb49d469",
      "P2:thien_la:phu_mau:1": "e95955e55884b5415cca01a4bd269064dc7f9998e363a65d872e8910d5d4bb4e",
      "P2:thien_la:phuc_duc:1": "f38b2bd59573366b2b0b650c45c056bd6f1da801e62580e2ddff04e36ea41366",
      "P2:thien_la:dien_trach:1": "a6279af53e795cf1a2515028b1061558e423ade00079835e147f76bb3bc69c8a",
      "P2:thien_la:quan_loc:1": "717af947b4b58080630d6686d4ccaafd8cfe12ab795bbee18833c1ffe62a65bf",
      "P2:thien_la:no_boc:1": "80db1619a0988161c5e255c568ce950cf273eaa1241894f9ce0318ce7e016a38",
      "P2:thien_la:thien_di:1": "f6163eb46fbf67cfb5af77eb708588d642336702b2dc6785b41ae37ffc21f741",
      "P2:thien_la:tat_ach:1": "598d5bebbe3c3d24b3165f99b3e6cdb30850f3c5806ceb8bd530ed13c25ccfd5",
      "P2:thien_la:tai_bach:1": "adadacea68fbf816020d141c4444b3aa79cc08c9a686093393e74b97be78451f",
      "P2:thien_la:tu_tuc:1": "4aacd0f8735a5b2d23bd82ab7e7f5e563bcbbd3b57c0bab1848e53a08d1be511",
      "P2:thien_la:phu_the:1": "d53e640a541b27c1233c6b7bff1fdeca5ba73f777f27159eb07b7d4b85ee3e5d",
      "P2:thien_la:huynh_de:1": "df3926d9f0b46ea6c589acc9c421627934ced67bcdac3bab18ccd91aef8e41d6",
      "P2:dia_vong:menh:1": "460e8532ccc3610b29d9ee9525800dcd6cdfa3684ab45246a61cca0965cbdf99",
      "P2:dia_vong:phu_mau:1": "9832e6e4bc6033bb3573fa509fe56140d73e06eaf600b693ea3ff4f6b15374f6",
      "P2:dia_vong:phuc_duc:1": "f19ca4d55285428aa79c31d094d77a99e0dd0f2fc75430d3b4a5f631cc6a961d",
      "P2:dia_vong:dien_trach:1": "ac66319f78af7b0728779c28b67959a90037ea9f8cb918ca97b5e549fcdea425",
      "P2:dia_vong:quan_loc:1": "c237acc12b655caf709d297989dd5e95dec6ac9ae2f6a4dc7b957d0d09f77b83",
      "P2:dia_vong:no_boc:1": "f63c08d2eef2e1eb2b660102dea5e40f65d51d3fd5e1b222e160993675e482c2",
      "P2:dia_vong:thien_di:1": "29774136185cf43de1a1b590ef4203915c311b440a26d8f1328cc2445da4696a",
      "P2:dia_vong:tat_ach:1": "7ed6451b8eedd2f1b350ba4b2bf21337b2b740ebce50f4bbd3f2cbd93e3f4068",
      "P2:dia_vong:tai_bach:1": "81b309cacd6f4ab5e3e60b1ef96b60061bd7086e48767dddbdbab51d81c840ca",
      "P2:dia_vong:tu_tuc:1": "f800d8136e73393f05fa4a64af59f89d1f0f2aa2447738988deb9c5d53d08995",
      "P2:dia_vong:phu_the:1": "086305b04d31ff09343da2b57ed95f3e56e58ad244638ef9d2814581d3d30e9e",
      "P2:dia_vong:huynh_de:1": "ecf584f82a237d6e6d60b4350b6547f75cb7766d881bf194bd4f3fafe1df899e",
      "P2:tu_phu:menh:1": "f275fbedfcf12b36d0d5470eb10b0c14bb57535a5a3437cb3f4ea8a9eb163bd7",
      "P2:tu_phu:phu_mau:1": "1ca32c5d9af9c9f2ba9be3a65774e1be7c7cd768046885d1e3625aee7afb4256",
      "P2:tu_phu:phuc_duc:1": "71a00ff67755e1e7155239949cf0445c952f5f73ceb326ffc78e707219e5b34b",
      "P2:tu_phu:dien_trach:1": "da49ed615b79063be8038b9a136214a2b1a886a38db9d16e634f24856f74279e",
      "P2:tu_phu:quan_loc:1": "6da6def2d3c1411071552422f6261a046c72ad79c98372f9681d6691552a3b2c",
      "P2:tu_phu:no_boc:1": "fc1aac779e10bfac4a65a555351c4222e156a7ae2fbe2fc75c183770c40d3a5b",
      "P2:tu_phu:thien_di:1": "f72340ff170ff81fd2e8edf20e505c3e3355b417bd3349d5a49fe85ab44eae80",
      "P2:tu_phu:tat_ach:1": "55b0b66cc4a4bf114e81a9398b27809f47b07d84b3732dc12a4aa237a7dd4bc6",
      "P2:tu_phu:tai_bach:1": "8814040c367aaf96d21d9450ce5a12665eabf9f0d31eac9596d0922eaa2aac97",
      "P2:tu_phu:tu_tuc:1": "564944c8081a86468dbb34037c9cee8726fa0352e3b7dfb4681485d5174ec074",
      "P2:tu_phu:phu_the:1": "b3070e0c080183943d51b1c204d455232b7b3552fead83da3851c6a6f57bc33c",
      "P2:tu_phu:huynh_de:1": "89269244936e701213dca724c5d44efbaf11fc2973125600cb0ef7c4a8587013",
      "P2:truc_phu:huynh_de:1": "6b20e125cf5a29a8bbac27de29971387fdf6799b06a60b302329b89d9539fe19",
      "P2:phuc_duc:menh:1": "b3d8f267568e15e79cf098bd4a08cd2a9789b1d180c2843ce4e8efdb9d261fad",
      "P2:phuc_duc:phu_mau:1": "886da8c03ccd00b33617a424d335a17a7e0742278eef612a8faf70cfe8235054",
      "P2:phuc_duc:phuc_duc:1": "003492c36e19847b859845c6fb11fd2ce5c64257b5ff078294af2ce761100f80",
      "P2:phuc_duc:dien_trach:1": "a9943353864b1604cd8dbd69e32b479bbfa826ad589da28472a3dfbe331be929",
      "P2:phuc_duc:quan_loc:1": "705d422fd28a5471c794f46364348592ca4c8ed75520808d2117ee2e8d03a3da",
      "P2:phuc_duc:no_boc:1": "e18e8dd7ce6640d6c4e12a29e94972c61d23bb4eafc8cbb208853c17b5a8ff73",
      "P2:phuc_duc:thien_di:1": "e93012d16f8a2a8e185dda153b858ad6c206a553f10f142012a8b0772fc6c64b",
      "P2:phuc_duc:tat_ach:1": "b9eaa1f8d00cc1c58b529ebc1fcdd1ab6fd99e09f5345a2587bec760ce4608a6",
      "P2:phuc_duc:tai_bach:1": "290949ee4dffecb992a10911fc109829f563f73944ae212a06405760b2b4abd5",
      "P2:phuc_duc:tu_tuc:1": "9ea194b4f49be70a9e767e66040921a00e0c8951adb7027e759751d2b3717cc9",
      "P2:phuc_duc:phu_the:1": "60fd2a3017eab21150afb6acf5c573197331790a93568f83a3a3b618655fa3c1",
      "P2:phuc_duc:huynh_de:1": "655337c85e0a4c1cc9484d190379818ec24e910b67b902899a85500827ec961c",
      "P2:quan_phu_1ee7:menh:1": "d9d6e3cc6e82b33682c0feda48dc76b3d4cc08f4dda32e5674ae9aecfe7272c4",
      "P2:quan_phu_1ee7:phu_mau:1": "72859006069fb9d37ca32dc48d3de44c84fe40ba3540053cb8d6e609e53277ec",
      "P2:quan_phu_1ee7:phuc_duc:1": "71db1b76ae8f4f80d1be38cd45367f78e862ea4e41a7f8bdd783f15ad075ee99",
      "P2:quan_phu_1ee7:dien_trach:1": "fe64f99de8d19eea447e3ae42e63a65e40408e396599b1c7e506abd7b04b1bcf",
      "P2:quan_phu_1ee7:quan_loc:1": "d002a50077560c8c68aff89b412f8a7a59bb890cd478b5cd2a2b8f26513258f2",
      "P2:quan_phu_1ee7:no_boc:1": "8104568e01e839d8bb07946adfe36e5bd082069957265e1869c21b2b30f93bc5",
      "P2:quan_phu_1ee7:thien_di:1": "3db62af9447b7797a018d20d63a05df190dea87733daa7ce72a072b89d2da69a",
      "P2:quan_phu_1ee7:tat_ach:1": "8f2984063f2a29cb4a03e0fa762c55abc50f62068ed966d97f5786d7435d49d9",
      "P2:quan_phu_1ee7:tai_bach:1": "59d0db8f174974ee754b1f414d93490ed550b71d9f8f45e11329b48e7782c60f",
      "P2:quan_phu_1ee7:tu_tuc:1": "60021a235ccd4a912d5a8e1a261d026b90ba0d0f14c1ab536dbfe93e237b8c7f",
      "P2:quan_phu_1ee7:phu_the:1": "3ddd7d14ae913d2986d77bed5eaa7e7b597556c8dece1aab6e3dd9576c834c35",
      "P2:quan_phu_1ee7:huynh_de:1": "028a0d9c88f880e21402f8100c803724c0c7c904fbfda4fb451c2943862adb01"
    }
  }
]);
export const SUPPORTING_LEVELC_UNIT_IDS = Object.freeze(SUPPORTING_LEVELC_COHORTS.flatMap(c => c.unitIds));
export const SUPPORTING_LEVELC_PUBLIC_IDENTITIES = Object.freeze(Object.assign({}, ...SUPPORTING_LEVELC_COHORTS.map(c => c.publicIdentities)));
export const SUPPORTING_LEVELC_DEFINITIONS = Object.freeze(SUPPORTING_LEVELC_COHORTS.flatMap(c => c.unitIds.map(id => c.definitions[id])));
export const SUPPORTING_LEVELC_CONTENT_DIGESTS = Object.freeze(Object.assign({}, ...SUPPORTING_LEVELC_COHORTS.map(c => c.contentDigests)));
