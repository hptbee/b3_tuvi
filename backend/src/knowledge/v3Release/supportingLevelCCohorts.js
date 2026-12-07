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
  }
]);
export const SUPPORTING_LEVELC_UNIT_IDS = Object.freeze(SUPPORTING_LEVELC_COHORTS.flatMap(c => c.unitIds));
export const SUPPORTING_LEVELC_PUBLIC_IDENTITIES = Object.freeze(Object.assign({}, ...SUPPORTING_LEVELC_COHORTS.map(c => c.publicIdentities)));
export const SUPPORTING_LEVELC_DEFINITIONS = Object.freeze(SUPPORTING_LEVELC_COHORTS.flatMap(c => c.unitIds.map(id => c.definitions[id])));
export const SUPPORTING_LEVELC_CONTENT_DIGESTS = Object.freeze(Object.assign({}, ...SUPPORTING_LEVELC_COHORTS.map(c => c.contentDigests)));
