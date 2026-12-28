// Table-driven registry of Phase B1-B2 Major-Star Completion cohorts (MDC-CT13/1 explicit + MDC-LEVELC-MAJOR/1 clean-room derived).
// Pure frozen metadata only (no fs/env/semantics imports).
const freeze = (x) => { if (x && typeof x === 'object' && !Object.isFrozen(x)) { Object.values(x).forEach(freeze); Object.freeze(x); } return x; };
export const MAJOR_COMPLETION_COHORTS = freeze([
  {
    "cohortId": "major-b1-explicit-5",
    "cohort": "docs/engineering/release-preparation/major-b1-explicit-5/candidates.authored.json",
    "units": "docs/knowledge/research/v3-p2-major-ct13-explicit/units.json",
    "sourceFamily": "MAJOR_CT13_EXPLICIT",
    "unitIds": [
      "P2:thai_duong:huynh_de:1",
      "P2:thai_duong:tu_tuc:1",
      "P2:thai_duong:tat_ach:2",
      "P2:thai_am:phu_the:1",
      "P2:liem_trinh:thien_di:1"
    ],
    "cohortSha256": "33795de839e9ec241ee8ff4a9199b7c7ba9d3f7ef70d3f8bd2e094f066339d7d",
    "unitsSha256": "b3ccf1b6e4ee13ca63d1823308f502079e9213432f81f93bdfe87ade6a82644a",
    "publicIdentities": {
      "P2:thai_duong:huynh_de:1": [
        "thai_duong",
        "huynh_de",
        [],
        "neutral"
      ],
      "P2:thai_duong:tu_tuc:1": [
        "thai_duong",
        "tu_tuc",
        [
          "thai_am"
        ],
        "neutral"
      ],
      "P2:thai_duong:tat_ach:2": [
        "thai_duong",
        "tat_ach",
        [],
        "unfavourable"
      ],
      "P2:thai_am:phu_the:1": [
        "thai_am",
        "phu_the",
        [
          "thien_co"
        ],
        "favourable"
      ],
      "P2:liem_trinh:thien_di:1": [
        "liem_trinh",
        "thien_di",
        [],
        "favourable"
      ]
    },
    "definitions": {
      "P2:thai_duong:huynh_de:1": "582e363706e13d1f89882f7838639737b61d0684566600cba3f32b8fcba2e704",
      "P2:thai_duong:tu_tuc:1": "cd72c52e378c490d128b398adb8168ec36dfa0163a34efdea682a7016901448b",
      "P2:thai_duong:tat_ach:2": "68820d59a6286bfc1e55056899dc054480300f26f2dccbefca6c7f09cc6e94b1",
      "P2:thai_am:phu_the:1": "19580766d2e5a364bcd7cbb13c7b38b31d067fc66b20df8048a06ce0a6d94b84",
      "P2:liem_trinh:thien_di:1": "2de8eab8ae053fae1595f381b25341ac8366ed041846e9b8ae781d7405d74afe"
    },
    "contentDigests": {
      "P2:thai_duong:huynh_de:1": "d26e84e84f04a0dca7dbedafd59c2d418d1c418e7380d68a3e0c67dd165ce4a6",
      "P2:thai_duong:tu_tuc:1": "a03042dff09bcb8bf392a0fedd4cd7430a0867a44db57dea24cc6979c12e795a",
      "P2:thai_duong:tat_ach:2": "6efce112217ffda409836dccf615068db2113d39a120426b4ab3e5d4c8ad30d3",
      "P2:thai_am:phu_the:1": "ceab4b39de49cf207d758ef978bab26d0b55447d70f9a0d76d651fa960868060",
      "P2:liem_trinh:thien_di:1": "ea91735d113fdfbdc27ef3500ac619d57d34850ebc3077f15e16a4b66abd29a5"
    }
  },
  {
    "cohortId": "major-b2-derived-ct13-5",
    "cohort": "docs/engineering/release-preparation/major-b2-derived-ct13-5/candidates.authored.json",
    "units": "docs/knowledge/research/v3-p2-major-levelc-ct13-5/units.json",
    "sourceFamily": "MAJOR_LEVEL_C_DERIVED",
    "unitIds": [
      "P2:that_sat:tai_bach:1",
      "P2:thien_luong:phuc_duc:1",
      "P2:that_sat:dien_trach:1",
      "P2:tham_lang:tat_ach:1",
      "P2:thien_luong:tat_ach:1"
    ],
    "cohortSha256": "1cb15ceb10b46346badaaed05389249b00eb1bb737a609a69192d6a87b2239ae",
    "unitsSha256": "a366223ca8b7c786cf066e2943933504bca4c1aeb6f2201c9aba5d8e02971f84",
    "publicIdentities": {
      "P2:that_sat:tai_bach:1": [
        "that_sat",
        "tai_bach",
        [],
        "unfavourable"
      ],
      "P2:thien_luong:phuc_duc:1": [
        "thien_luong",
        "phuc_duc",
        [],
        "favourable"
      ],
      "P2:that_sat:dien_trach:1": [
        "that_sat",
        "dien_trach",
        [],
        "unfavourable"
      ],
      "P2:tham_lang:tat_ach:1": [
        "tham_lang",
        "tat_ach",
        [],
        "unfavourable"
      ],
      "P2:thien_luong:tat_ach:1": [
        "thien_luong",
        "tat_ach",
        [],
        "favourable"
      ]
    },
    "definitions": {
      "P2:that_sat:tai_bach:1": "9d566509731c4422ea1fd6a54785160931e594961092193c8ab723884d1f4458",
      "P2:thien_luong:phuc_duc:1": "46170f786f1c38bd0e2b8385d58af123594516746ef7ab1767858b73f8207c17",
      "P2:that_sat:dien_trach:1": "e76ce83402df26dea3a235d89507962aecc8a60990137474f77559b33103d132",
      "P2:tham_lang:tat_ach:1": "ea52da0a0da5c41f3b9a6fcf27d7f2c205db6c03c1a5cc0e44efb3f8416c6803",
      "P2:thien_luong:tat_ach:1": "99328aae68ae1bb6bd5208098a2bb88d2fdeb609980945223273527db23119c3"
    },
    "contentDigests": {
      "P2:that_sat:tai_bach:1": "c845d00c8c9b8fc503486aa06d10019ac58e177741091394f86cc77545f18065",
      "P2:thien_luong:phuc_duc:1": "9b00d39b1701bce7105dcd5d85fe4d6d0e78fcd74f720eb7de8412329b908d8e",
      "P2:that_sat:dien_trach:1": "9c68dab6fd361d43db2b7649224708215494e9f4bcefa4bce3e62753ee4f1709",
      "P2:tham_lang:tat_ach:1": "2e087e086a5f650799474d1540a4c90ddeaffffdbd2f6c9a8c0e7269b698d47f",
      "P2:thien_luong:tat_ach:1": "52f9ee37190414ae4014347ae44775e12aefd1a3fc04e2cbb29eb280d26a41e9"
    }
  },
  {
    "cohortId": "major-b2-derived-naj-3",
    "cohort": "docs/engineering/release-preparation/major-b2-derived-naj-3/candidates.authored.json",
    "units": "docs/knowledge/research/v3-p2-major-levelc-naj-3/units.json",
    "sourceFamily": "MAJOR_LEVEL_C_DERIVED",
    "unitIds": [
      "P2:thien_dong:quan_loc:1",
      "P2:thien_phu:thien_di:1",
      "P2:thien_phu:phu_the:1"
    ],
    "cohortSha256": "503539cfeaccc4e20cdfbdb95b73f92ae7af8245993268a6102bf4bb97a26101",
    "unitsSha256": "c0a3ffd2e5b1c80e21191ddb02ef0f5a33a83a7f47dac71ee4673aa7fffb223b",
    "publicIdentities": {
      "P2:thien_dong:quan_loc:1": [
        "thien_dong",
        "quan_loc",
        [],
        "favourable"
      ],
      "P2:thien_phu:thien_di:1": [
        "thien_phu",
        "thien_di",
        [],
        "favourable"
      ],
      "P2:thien_phu:phu_the:1": [
        "thien_phu",
        "phu_the",
        [],
        "favourable"
      ]
    },
    "definitions": {
      "P2:thien_dong:quan_loc:1": "42a79cc7328411d5b1805358c05f38624452eda0223402aa0d220cd4fa84db73",
      "P2:thien_phu:thien_di:1": "4ba205a5a5204f9db2b36c34511a6e3ab86d0cd99e8d75066f78cb6fc309a819",
      "P2:thien_phu:phu_the:1": "7300ba82424bebe471a448eaaa32d0562463d71c5513117110ab58d0020df1ef"
    },
    "contentDigests": {
      "P2:thien_dong:quan_loc:1": "dc777f4910186638eba8ae44155627bcc02cd42176a2bb983d9c76b58bdb0e2d",
      "P2:thien_phu:thien_di:1": "dd8032a870d36e8708b7ff417eec86b1bdd03fa87eb414b063aaa08728a935e1",
      "P2:thien_phu:phu_the:1": "1fec34162f8dcd736843e34b35e3e046aa1557c20bfe68e4c1141f676d0eab4b"
    }
  },
  {
    "cohortId": "major-w12-taibach-quanloc-4",
    "cohort": "docs/engineering/release-preparation/major-w12-taibach-quanloc-4/candidates.authored.json",
    "units": "docs/knowledge/research/v3-p2-major-w12-taibach-quanloc/units.json",
    "sourceFamily": "MAJOR_CT13_EXPLICIT",
    "unitIds": [
      "P2:vu_khuc:tai_bach:3",
      "P2:thai_am:tai_bach:4",
      "P2:thai_duong:tai_bach:2",
      "P2:thai_am:quan_loc:3"
    ],
    "cohortSha256": "e2958aeddf689770ea7ff246573c77e65b331ea694db0312669871258d79c007",
    "unitsSha256": "959e272f27d517d200808e85b91dc999e3eac3d70dd34f85c761750f14d13a93",
    "publicIdentities": {
      "P2:vu_khuc:tai_bach:3": [
        "vu_khuc",
        "tai_bach",
        [
          "thien_tuong"
        ],
        "favourable"
      ],
      "P2:thai_am:tai_bach:4": [
        "thai_am",
        "tai_bach",
        [
          "thien_co"
        ],
        "favourable"
      ],
      "P2:thai_duong:tai_bach:2": [
        "thai_duong",
        "tai_bach",
        [
          "thai_am"
        ],
        "favourable"
      ],
      "P2:thai_am:quan_loc:3": [
        "thai_am",
        "quan_loc",
        [
          "thien_co"
        ],
        "neutral"
      ]
    },
    "definitions": {
      "P2:vu_khuc:tai_bach:3": "5ad1f97177608cef0add64d0de9208890fa6893c3d439330e1172508223a8c4a",
      "P2:thai_am:tai_bach:4": "688163647185e38dc942ddce4e07aa7a59a8f3cc8f05dd1a132b0fda82b2bb3a",
      "P2:thai_duong:tai_bach:2": "8c536350ab090f013a65c6a4e8595567240ebb27de18dcab013d35237963aefd",
      "P2:thai_am:quan_loc:3": "b25dd0ed450794c4dba698a87812aa42c46e9ba908ca524c4da47ce941d2495e"
    },
    "contentDigests": {
      "P2:vu_khuc:tai_bach:3": "c2d9f45f0adc85c9e6701356d2510e6ceba924271735030b354f21ff8d34acf9",
      "P2:thai_am:tai_bach:4": "0d79c534b42424b03ac4c246a1fde0dfcb2ef04a9310c90267b3abb1ba71ff00",
      "P2:thai_duong:tai_bach:2": "8092a931c1bcadc688bbee97ddd5ec94bf8869140122564bba2386d27ed4356b",
      "P2:thai_am:quan_loc:3": "3bd779597b9d774480a0fc1b8f6e999aad49c43242dd5d126b9380a49264a2e6"
    }
  },
  {
    "cohortId": "major-w13-phuthe-3",
    "cohort": "docs/engineering/release-preparation/major-w13-phuthe-3/candidates.authored.json",
    "units": "docs/knowledge/research/v3-p2-major-w13-phuthe/units.json",
    "sourceFamily": "MAJOR_CT13_EXPLICIT",
    "unitIds": [
      "P2:tu_vi:phu_the:2",
      "P2:pha_quan:phu_the:3",
      "P2:that_sat:phu_the:2"
    ],
    "cohortSha256": "3d31a4affc3ce2620f64080604c476128f384bcd8dc7f86b190b057dfd7daa36",
    "unitsSha256": "6ffb0bcba636fde66019570dd21fc313a9eb041ab0714eac8f7736acad53985f",
    "publicIdentities": {
      "P2:tu_vi:phu_the:2": [
        "tu_vi",
        "phu_the",
        [
          "thien_phu"
        ],
        "favourable"
      ],
      "P2:pha_quan:phu_the:3": [
        "pha_quan",
        "phu_the",
        [
          "liem_trinh"
        ],
        "unfavourable"
      ],
      "P2:that_sat:phu_the:2": [
        "that_sat",
        "phu_the",
        [
          "vu_khuc"
        ],
        "unfavourable"
      ]
    },
    "definitions": {
      "P2:tu_vi:phu_the:2": "f9b890b297c4e15805c65b45760eb184143934bd02a5d5af9eb69f4e73ac98eb",
      "P2:pha_quan:phu_the:3": "c797aa0602a5e329d4df43b57545abcfdd3e46d8380c4e397b1cde8ba314fafd",
      "P2:that_sat:phu_the:2": "b276ec51da4bcf7a3c70ba3a867c7a214d067e6f93b671f7b7eb0f36cf29a05b"
    },
    "contentDigests": {
      "P2:tu_vi:phu_the:2": "31b97fee725ee14c287e82b03c2a393c355f1d516b1a01236b862c7285e7af62",
      "P2:pha_quan:phu_the:3": "b6dfa568ed65c8e75ecd7d769adc7397f0fe2266181bc629eb0f4e3269092b61",
      "P2:that_sat:phu_the:2": "9d1b526a056aa41ff39502b91c784cf6ef7e0b637cbf48241c3fc3b9180ad800"
    }
  },
  {
    "cohortId": "major-p8b-depth-14",
    "cohort": "docs/engineering/release-preparation/major-p8b-depth-14/candidates.authored.json",
    "units": "docs/knowledge/research/v3-p2-major-p8b-depth/units.json",
    "sourceFamily": "MAJOR_CT13_EXPLICIT",
    "unitIds": [
      "P2:tu_vi:quan_loc:3",
      "P2:thien_tuong:quan_loc:6",
      "P2:thien_tuong:quan_loc:7",
      "P2:cu_mon:quan_loc:2",
      "P2:cu_mon:quan_loc:3",
      "P2:pha_quan:quan_loc:5",
      "P2:thai_am:phu_the:2",
      "P2:thien_luong:phu_the:2",
      "P2:thien_co:phu_the:2",
      "P2:liem_trinh:phu_the:2",
      "P2:vu_khuc:tai_bach:4",
      "P2:thien_phu:tu_tuc:2",
      "P2:tham_lang:dien_trach:2",
      "P2:thai_duong:phuc_duc:3"
    ],
    "cohortSha256": "5f7cc5c09e92ee85f4f09f1b178248119c170e8411b0c781a89655cad18be400",
    "unitsSha256": "901ef0d07b4bf95ba89aa3a5c5659c9250232a75a200d6b329f3dab489be8677",
    "publicIdentities": {
      "P2:tu_vi:quan_loc:3": [
        "tu_vi",
        "quan_loc",
        [
          "thien_tuong"
        ],
        "favourable"
      ],
      "P2:thien_tuong:quan_loc:6": [
        "thien_tuong",
        "quan_loc",
        [
          "tu_vi"
        ],
        "favourable"
      ],
      "P2:thien_tuong:quan_loc:7": [
        "thien_tuong",
        "quan_loc",
        [
          "liem_trinh"
        ],
        "favourable"
      ],
      "P2:cu_mon:quan_loc:2": [
        "cu_mon",
        "quan_loc",
        [
          "thien_co"
        ],
        "mixed"
      ],
      "P2:cu_mon:quan_loc:3": [
        "cu_mon",
        "quan_loc",
        [
          "thai_duong"
        ],
        "mixed"
      ],
      "P2:pha_quan:quan_loc:5": [
        "pha_quan",
        "quan_loc",
        [
          "liem_trinh"
        ],
        "mixed"
      ],
      "P2:thai_am:phu_the:2": [
        "thai_am",
        "phu_the",
        [
          "thai_duong"
        ],
        "favourable"
      ],
      "P2:thien_luong:phu_the:2": [
        "thien_luong",
        "phu_the",
        [
          "thien_dong"
        ],
        "favourable"
      ],
      "P2:thien_co:phu_the:2": [
        "thien_co",
        "phu_the",
        [
          "thai_am"
        ],
        "favourable"
      ],
      "P2:liem_trinh:phu_the:2": [
        "liem_trinh",
        "phu_the",
        [
          "tham_lang"
        ],
        "unfavourable"
      ],
      "P2:vu_khuc:tai_bach:4": [
        "vu_khuc",
        "tai_bach",
        [
          "pha_quan"
        ],
        "mixed"
      ],
      "P2:thien_phu:tu_tuc:2": [
        "thien_phu",
        "tu_tuc",
        [
          "liem_trinh"
        ],
        "neutral"
      ],
      "P2:tham_lang:dien_trach:2": [
        "tham_lang",
        "dien_trach",
        [
          "vu_khuc"
        ],
        "mixed"
      ],
      "P2:thai_duong:phuc_duc:3": [
        "thai_duong",
        "phuc_duc",
        [
          "thien_luong"
        ],
        "favourable"
      ]
    },
    "definitions": {
      "P2:tu_vi:quan_loc:3": "54d3fdbef2fdc0b34e6732ccd5453e22f7e8a31c04ac3963decfd74103bf46a9",
      "P2:thien_tuong:quan_loc:6": "ddde6899eaa8f7b2247acc534f1dfbc5b231225b698fad0dd6049cafc04762e2",
      "P2:thien_tuong:quan_loc:7": "51ab2418ed209e8d7a63f30cd38c62bff1cc58214a9f68f617f1d871a90a5a4e",
      "P2:cu_mon:quan_loc:2": "523c3413f97e5aa798923b39307f6e7b00b52f5b0da96959c4c38b697d2a0f4e",
      "P2:cu_mon:quan_loc:3": "f14bdcec85e887a12357478837002ca70dce1af14d224e4cefb82b75eac1fa55",
      "P2:pha_quan:quan_loc:5": "665e05d2dc69fe9b13fcfa3af12dd9543338edacb6875e5821288b924c16dc74",
      "P2:thai_am:phu_the:2": "839f8e18bc0446be95f02e150b34278c02e3c4cbb14c9faa1990a50abe03ed71",
      "P2:thien_luong:phu_the:2": "23e1f6255527668a4633627c24ff064e129c1311e7f49268ea5817f9db8f31c6",
      "P2:thien_co:phu_the:2": "12bcc8bed15241d2a6e25e98c8a82dc006582c23d0bdcc238ef8468ad9f434e0",
      "P2:liem_trinh:phu_the:2": "5329609b7c7f5f83ce6339a65e7b57742504e55e682a5b5bc2dd596506d0c035",
      "P2:vu_khuc:tai_bach:4": "81c65c48c1fb7f0b3b41d86555fd731ba4dfa5d6442c2d66c040a9f6534e0a56",
      "P2:thien_phu:tu_tuc:2": "cdb0af60e165af028561e526cf4dd208ee1c203fbdf1e8c0bc2c0a873d61c0c8",
      "P2:tham_lang:dien_trach:2": "5b30c6f539af6158f836f550f9b22c649c24f3826f7a250c709eaac40745e674",
      "P2:thai_duong:phuc_duc:3": "1b7bbece95315fb269d6401a89bd496ea86f4a3d66d247f2780ec2aa5f7227d8"
    },
    "contentDigests": {
      "P2:tu_vi:quan_loc:3": "cab0c2e2858ebc9610305c0fa04664210b8586913b709dd2790fd3f97d9ec7fd",
      "P2:thien_tuong:quan_loc:6": "8a4ef19c7292cc9619079a634c1c64ae6d16e55b1c0d09bd0c52342a5c8c2cc0",
      "P2:thien_tuong:quan_loc:7": "a9f686c203b13dfc9edddfd9e80579306581a0ec9fbe4c9db48d4dcdbddc67e2",
      "P2:cu_mon:quan_loc:2": "3912e9cffcf6dad4e810d93b2a6f0c5bc200ead9c978beced7eab76a36972a36",
      "P2:cu_mon:quan_loc:3": "639e00dc73e71630e555f4785b65ec36c7bc732b4554ec773e33cbd2234c6cf1",
      "P2:pha_quan:quan_loc:5": "bea4af1f397a23664c22829efd97f299cf65c4231905de44c88ece8b3d7a402d",
      "P2:thai_am:phu_the:2": "df4781d69db2961e16460e229a467175bffb416eec9219e4f3766055bc569bcd",
      "P2:thien_luong:phu_the:2": "83d10777027c52088d40477a4038b19f25b25834be63d1da2a4c522effcb8f3c",
      "P2:thien_co:phu_the:2": "96bff84894353f7a783f437d29bc25c733233e5b5f12176e609219b1c0d814d4",
      "P2:liem_trinh:phu_the:2": "c2e0154f33e71ab980049b2c66d9479a78d61dff0b1f462f8b46be773b1d90d1",
      "P2:vu_khuc:tai_bach:4": "cf4c6d267a9035c93e1330c7371e1912433fc40ff8199be712c360d03728b35f",
      "P2:thien_phu:tu_tuc:2": "d98d83ba9fceef59046a2b540cb050335b6a9911fcea90832d71f7190b81124d",
      "P2:tham_lang:dien_trach:2": "6d8fae53b17079c1a08595c1aafd5f8a13af0a80e49e722fe0f1373a0762e526",
      "P2:thai_duong:phuc_duc:3": "0829173e3396684ff62ae72afb1e0e5aa12b6919f30aab2c5388fde46baa34b4"
    }
  },
  {
    "cohortId": "major-p9c-k1-priority4-core",
    "cohort": "docs/engineering/release-preparation/major-p9c-k1-priority4-core/candidates.authored.json",
    "units": "docs/knowledge/research/v3-p2-major-p9c-k1/units.json",
    "sourceFamily": "MAJOR_CT13_EXPLICIT",
    "unitIds": [
      "P2:thien_luong:tai_bach:2",
      "P2:thien_luong:tai_bach:3",
      "P2:tham_lang:quan_loc:2",
      "P2:thien_luong:phu_mau:2",
      "P2:thai_duong:phu_mau:2",
      "P2:that_sat:quan_loc:3",
      "P2:pha_quan:quan_loc:6",
      "P2:liem_trinh:quan_loc:3",
      "P2:liem_trinh:quan_loc:4",
      "P2:liem_trinh:quan_loc:5",
      "P2:thien_phu:quan_loc:2",
      "P2:thien_phu:quan_loc:3",
      "P2:thien_phu:quan_loc:4",
      "P2:thien_co:quan_loc:3",
      "P2:thien_co:quan_loc:4",
      "P2:thien_tuong:quan_loc:8",
      "P2:thien_tuong:quan_loc:9",
      "P2:vu_khuc:quan_loc:2",
      "P2:liem_trinh:tai_bach:2",
      "P2:liem_trinh:tai_bach:3",
      "P2:liem_trinh:thien_di:2"
    ],
    "cohortSha256": "1c7d4c5e1b9a17e25367d15b1adb0f4c77366870d9188495f4f8be2d0fe3413d",
    "unitsSha256": "d444a3a4a3d4a959f19cc3762cb01f30305ce2d0c0068fff41bfb3d95c1e58f1",
    "publicIdentities": {
      "P2:thien_luong:tai_bach:2": [
        "thien_luong",
        "tai_bach",
        [
          "thien_dong"
        ],
        "favourable"
      ],
      "P2:thien_luong:tai_bach:3": [
        "thien_luong",
        "tai_bach",
        [
          "thien_co"
        ],
        "mixed"
      ],
      "P2:tham_lang:quan_loc:2": [
        "tham_lang",
        "quan_loc",
        [],
        "unfavourable"
      ],
      "P2:thien_luong:phu_mau:2": [
        "thien_luong",
        "phu_mau",
        [
          "thai_duong"
        ],
        "unfavourable"
      ],
      "P2:thai_duong:phu_mau:2": [
        "thai_duong",
        "phu_mau",
        [
          "thien_luong"
        ],
        "favourable"
      ],
      "P2:that_sat:quan_loc:3": [
        "that_sat",
        "quan_loc",
        [],
        "mixed"
      ],
      "P2:pha_quan:quan_loc:6": [
        "pha_quan",
        "quan_loc",
        [],
        "favourable"
      ],
      "P2:liem_trinh:quan_loc:3": [
        "liem_trinh",
        "quan_loc",
        [
          "thien_tuong"
        ],
        "favourable"
      ],
      "P2:liem_trinh:quan_loc:4": [
        "liem_trinh",
        "quan_loc",
        [
          "thien_phu"
        ],
        "favourable"
      ],
      "P2:liem_trinh:quan_loc:5": [
        "liem_trinh",
        "quan_loc",
        [],
        "mixed"
      ],
      "P2:thien_phu:quan_loc:2": [
        "thien_phu",
        "quan_loc",
        [
          "liem_trinh"
        ],
        "favourable"
      ],
      "P2:thien_phu:quan_loc:3": [
        "thien_phu",
        "quan_loc",
        [
          "vu_khuc"
        ],
        "favourable"
      ],
      "P2:thien_phu:quan_loc:4": [
        "thien_phu",
        "quan_loc",
        [],
        "favourable"
      ],
      "P2:thien_co:quan_loc:3": [
        "thien_co",
        "quan_loc",
        [
          "thien_luong"
        ],
        "favourable"
      ],
      "P2:thien_co:quan_loc:4": [
        "thien_co",
        "quan_loc",
        [
          "thai_am"
        ],
        "favourable"
      ],
      "P2:thien_tuong:quan_loc:8": [
        "thien_tuong",
        "quan_loc",
        [],
        "unfavourable"
      ],
      "P2:thien_tuong:quan_loc:9": [
        "thien_tuong",
        "quan_loc",
        [],
        "favourable"
      ],
      "P2:vu_khuc:quan_loc:2": [
        "vu_khuc",
        "quan_loc",
        [
          "tham_lang"
        ],
        "unfavourable"
      ],
      "P2:liem_trinh:tai_bach:2": [
        "liem_trinh",
        "tai_bach",
        [
          "thien_tuong"
        ],
        "favourable"
      ],
      "P2:liem_trinh:tai_bach:3": [
        "liem_trinh",
        "tai_bach",
        [
          "that_sat"
        ],
        "mixed"
      ],
      "P2:liem_trinh:thien_di:2": [
        "liem_trinh",
        "thien_di",
        [
          "thien_tuong"
        ],
        "favourable"
      ]
    },
    "definitions": {
      "P2:thien_luong:tai_bach:2": "24fbfaefbb8594b5312cae16c9aa5d09242af20b4519a9c370750c1927e96366",
      "P2:thien_luong:tai_bach:3": "de10c69089d740494e1274121ddd49720a74af48eddc5e0ed650f67a90d58299",
      "P2:tham_lang:quan_loc:2": "c392557d2574116c3d8ccbe12eb9261e8444b4adf8ce77521be30cf6c614f600",
      "P2:thien_luong:phu_mau:2": "09a11601740f8dc6000c1fd0ab03a75fb642ef8911164853721ac97a2a1c5578",
      "P2:thai_duong:phu_mau:2": "b5214e5657628abed6ff0187e933afacd9f00111d530edcfc38f72c606cde226",
      "P2:that_sat:quan_loc:3": "6bf258acc707cde239ea53553e6076d56ca6877479438af9c3804a3a36b96d81",
      "P2:pha_quan:quan_loc:6": "ee9edfeefd17b8de5d4822b2942de8e4d6bca384026a6d0a783173160eda5387",
      "P2:liem_trinh:quan_loc:3": "36a9c6d104f5eac93168e03760d295e454e0798a3cfb16774410b67785895cf6",
      "P2:liem_trinh:quan_loc:4": "aaa7fd6161824477215c0ca5f112e5bc68315a0b87396a5571c453be84fa708e",
      "P2:liem_trinh:quan_loc:5": "145f0c79eec2372fa76a8f24d2005a579a109af98c87e7b2b14464868facf4f7",
      "P2:thien_phu:quan_loc:2": "ea93104d6b1531d7b493e92a45b3d2bcc8770dcfbd0166474cd1d5b8c86ce0d4",
      "P2:thien_phu:quan_loc:3": "a2af9adc8362ca2f41699e5f41a4ba500fd3d1930326482e25b432be82ad6583",
      "P2:thien_phu:quan_loc:4": "059e32587c4123730309e714563089d3bbfa1dbff3427d73bf7cda8241ced1bd",
      "P2:thien_co:quan_loc:3": "2c1b24ac1e46d37ff2e79939e60017cd09035811148f26834ffd647a37c7a0bc",
      "P2:thien_co:quan_loc:4": "19b3139ccb6cd5e0ee4cb9e643896b5671289944e7db15d64bdb5626fc4f1f0d",
      "P2:thien_tuong:quan_loc:8": "82601b5b714ed19d8dff3be7a1542bef7d4e22a1792e9863404cb971e5bc4a90",
      "P2:thien_tuong:quan_loc:9": "42bbd793691593dac021aa1b57d1a095b7c9df7dba8a27fc4c26ed62baa2b610",
      "P2:vu_khuc:quan_loc:2": "cd8296954c6e83c99471e71581f70540027cd9ee64956d50c13bbe4fcc9e2e4c",
      "P2:liem_trinh:tai_bach:2": "5c3c3cca4e77e62902907ed76604d99f1731aa7c4ab6b385f99e9a8cd3ab85b6",
      "P2:liem_trinh:tai_bach:3": "f53498bed72d01a46639a6cf60c29282b19651dc9806f4fbc0df8f6996e44142",
      "P2:liem_trinh:thien_di:2": "7cbb773cc0ea64179338b4331789ec6140bf50c6654632b96f941759c2f13b06"
    },
    "contentDigests": {
      "P2:thien_luong:tai_bach:2": "3a6ddd883c8d491d85faf5942fd1d03cb428cb87c5a1b71049f6ccc76857e378",
      "P2:thien_luong:tai_bach:3": "3dc024c21c6fd1bc31ddf7254b005ae6b24c9137c5faa9eb735d9053bb2b7f92",
      "P2:tham_lang:quan_loc:2": "450229a27007b07de408cf03cc49a2e0e9003569ee257da47ae3c0ab6cd36904",
      "P2:thien_luong:phu_mau:2": "889f862a61946855c14b9681f903da9e5a07970b1f90ee7ea1d0070251adf061",
      "P2:thai_duong:phu_mau:2": "7e3eecf2e3e1bf5a81358eaf4d8a76b377770793dff1860c0140056e163e8c21",
      "P2:that_sat:quan_loc:3": "5d31c46771e83e999eca12cc0b432235384800ec87ee2d283c257274cabc83eb",
      "P2:pha_quan:quan_loc:6": "88dc48cfbf4aa0d0d739c6335e03d4f8f6a84c1ae541d3133834a6769c41f52f",
      "P2:liem_trinh:quan_loc:3": "69772a795e13df6b75e2e8e577d7e9144e4243e8f648902fb1cfca8351b04dee",
      "P2:liem_trinh:quan_loc:4": "3f5e35f747b7409a56904e14ec5e1e0377f61f13581159a1d72795acd362d9e3",
      "P2:liem_trinh:quan_loc:5": "1743dec531d2601a44e0f1b92c7d7a8313b6df56adc60f4cbd8c8e1298bc1618",
      "P2:thien_phu:quan_loc:2": "236b1bcb534a08049f34021d785aa9ca52b48dea9f58957ba7fe9b3c350d7303",
      "P2:thien_phu:quan_loc:3": "2bcc88f6d925d3a5cac5efb064bb6270a25695f99b1aa054967a192fcc176169",
      "P2:thien_phu:quan_loc:4": "72b8817f1146c328b08e5cb3d2f1062424b662096ef6380e69cebb763f0e07cc",
      "P2:thien_co:quan_loc:3": "8a04dd54629d5a0471bc9ab7f360a1964f5f488020812a4a8ee559ca1f19bd8c",
      "P2:thien_co:quan_loc:4": "baf2f845460aab476ad9278fc9c96d784aead5a545d2341d5eed9989b34fc00f",
      "P2:thien_tuong:quan_loc:8": "c6c2872c9ac22156625b614cc55f047b4e990949c296427d478039128b37575e",
      "P2:thien_tuong:quan_loc:9": "169299968e68ca9ea7a83993606fcbc91180341e1328d0a2db7cdcd0f532e059",
      "P2:vu_khuc:quan_loc:2": "c986dce499055621ad8bf91307956e5995ad2323dbaaa9fae9832bcd94507d44",
      "P2:liem_trinh:tai_bach:2": "128cc789b65b7c7043f6c55cde90e1fa3e87542be561a515f9083d22d4da4b64",
      "P2:liem_trinh:tai_bach:3": "d966e588b7cc00d5d1178ed1be1235c186bfc5da32ada5f529463ec90b3b98aa",
      "P2:liem_trinh:thien_di:2": "385bdc039ec995ad79693c3cd7fd79f8be6874bf379ec7d228bf8c61b2134e2a"
    }
  }
]);
export const MAJOR_CT13_EXPLICIT_UNIT_IDS = Object.freeze(MAJOR_COMPLETION_COHORTS.filter((c) => c.sourceFamily === 'MAJOR_CT13_EXPLICIT').flatMap((c) => c.unitIds));
export const MAJOR_LEVELC_DERIVED_UNIT_IDS = Object.freeze(MAJOR_COMPLETION_COHORTS.filter((c) => c.sourceFamily === 'MAJOR_LEVEL_C_DERIVED').flatMap((c) => c.unitIds));
export const MAJOR_COMPLETION_UNIT_IDS = Object.freeze(MAJOR_COMPLETION_COHORTS.flatMap((c) => c.unitIds));
export const MAJOR_COMPLETION_PUBLIC_IDENTITIES = Object.freeze(Object.assign({}, ...MAJOR_COMPLETION_COHORTS.map((c) => c.publicIdentities)));
export const MAJOR_COMPLETION_DEFINITIONS = Object.freeze(MAJOR_COMPLETION_COHORTS.flatMap((c) => c.unitIds.map((id) => c.definitions[id])));
export const MAJOR_COMPLETION_CONTENT_DIGESTS = Object.freeze(Object.assign({}, ...MAJOR_COMPLETION_COHORTS.map((c) => c.contentDigests)));
