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
  },
  {
    "cohortId": "major-p9c-k2-phuthe-secondary8-depth",
    "cohort": "docs/engineering/release-preparation/major-p9c-k2-phuthe-secondary8-depth/candidates.authored.json",
    "units": "docs/knowledge/research/v3-p2-major-p9c-k2/units.json",
    "sourceFamily": "MAJOR_CT13_EXPLICIT",
    "unitIds": [
      "P2:tu_vi:tai_bach:3",
      "P2:thai_duong:phu_the:2",
      "P2:vu_khuc:phu_the:2",
      "P2:thien_dong:phu_the:2",
      "P2:thien_dong:phu_the:3",
      "P2:tham_lang:phu_the:3",
      "P2:cu_mon:phu_the:2",
      "P2:cu_mon:phu_the:3",
      "P2:thien_tuong:phu_the:2",
      "P2:thien_tuong:phu_the:3",
      "P2:thien_luong:phu_the:3",
      "P2:that_sat:phu_the:3",
      "P2:pha_quan:phu_the:4",
      "P2:pha_quan:phu_the:5",
      "P2:thien_phu:tu_tuc:3",
      "P2:thien_phu:tu_tuc:4",
      "P2:liem_trinh:tu_tuc:2",
      "P2:liem_trinh:tu_tuc:3",
      "P2:vu_khuc:tu_tuc:2",
      "P2:vu_khuc:tu_tuc:3",
      "P2:tu_vi:huynh_de:2",
      "P2:tu_vi:huynh_de:3",
      "P2:thien_dong:huynh_de:2",
      "P2:pha_quan:huynh_de:2",
      "P2:pha_quan:huynh_de:3",
      "P2:vu_khuc:phu_mau:2",
      "P2:vu_khuc:phu_mau:3",
      "P2:thien_phu:phu_mau:2",
      "P2:liem_trinh:phu_mau:2",
      "P2:thai_duong:no_boc:3",
      "P2:thai_duong:no_boc:4",
      "P2:thien_dong:no_boc:4",
      "P2:tham_lang:no_boc:2",
      "P2:thien_luong:no_boc:3",
      "P2:tu_vi:phuc_duc:2",
      "P2:thien_dong:phuc_duc:3",
      "P2:thien_co:phuc_duc:2",
      "P2:cu_mon:phuc_duc:2",
      "P2:thien_tuong:phuc_duc:2",
      "P2:thien_luong:dien_trach:2",
      "P2:tham_lang:dien_trach:3",
      "P2:liem_trinh:dien_trach:3",
      "P2:thai_duong:thien_di:2",
      "P2:tham_lang:thien_di:2",
      "P2:that_sat:thien_di:6",
      "P2:tu_vi:tat_ach:2"
    ],
    "cohortSha256": "fcd973a16d6fdb26503df787cc0119e6c1d41d5bb3baaca627ba29486bcddb38",
    "unitsSha256": "4db1027b0ea64215ad078c22d271cbc7d4f6c48a7bc63680951a891ad8920fcd",
    "publicIdentities": {
      "P2:tu_vi:tai_bach:3": [
        "tu_vi",
        "tai_bach",
        [
          "that_sat"
        ],
        "favourable"
      ],
      "P2:thai_duong:phu_the:2": [
        "thai_duong",
        "phu_the",
        [
          "thai_am"
        ],
        "favourable"
      ],
      "P2:vu_khuc:phu_the:2": [
        "vu_khuc",
        "phu_the",
        [
          "tham_lang"
        ],
        "favourable"
      ],
      "P2:thien_dong:phu_the:2": [
        "thien_dong",
        "phu_the",
        [
          "thai_am"
        ],
        "favourable"
      ],
      "P2:thien_dong:phu_the:3": [
        "thien_dong",
        "phu_the",
        [
          "thien_luong"
        ],
        "favourable"
      ],
      "P2:tham_lang:phu_the:3": [
        "tham_lang",
        "phu_the",
        [
          "tu_vi"
        ],
        "mixed"
      ],
      "P2:cu_mon:phu_the:2": [
        "cu_mon",
        "phu_the",
        [
          "thien_co"
        ],
        "favourable"
      ],
      "P2:cu_mon:phu_the:3": [
        "cu_mon",
        "phu_the",
        [
          "thien_dong"
        ],
        "favourable"
      ],
      "P2:thien_tuong:phu_the:2": [
        "thien_tuong",
        "phu_the",
        [
          "tu_vi"
        ],
        "favourable"
      ],
      "P2:thien_tuong:phu_the:3": [
        "thien_tuong",
        "phu_the",
        [
          "vu_khuc"
        ],
        "unfavourable"
      ],
      "P2:thien_luong:phu_the:3": [
        "thien_luong",
        "phu_the",
        [],
        "favourable"
      ],
      "P2:that_sat:phu_the:3": [
        "that_sat",
        "phu_the",
        [],
        "unfavourable"
      ],
      "P2:pha_quan:phu_the:4": [
        "pha_quan",
        "phu_the",
        [],
        "unfavourable"
      ],
      "P2:pha_quan:phu_the:5": [
        "pha_quan",
        "phu_the",
        [
          "tu_vi"
        ],
        "mixed"
      ],
      "P2:thien_phu:tu_tuc:3": [
        "thien_phu",
        "tu_tuc",
        [],
        "favourable"
      ],
      "P2:thien_phu:tu_tuc:4": [
        "thien_phu",
        "tu_tuc",
        [
          "tu_vi"
        ],
        "favourable"
      ],
      "P2:liem_trinh:tu_tuc:2": [
        "liem_trinh",
        "tu_tuc",
        [],
        "neutral"
      ],
      "P2:liem_trinh:tu_tuc:3": [
        "liem_trinh",
        "tu_tuc",
        [
          "thien_tuong"
        ],
        "neutral"
      ],
      "P2:vu_khuc:tu_tuc:2": [
        "vu_khuc",
        "tu_tuc",
        [
          "pha_quan"
        ],
        "unfavourable"
      ],
      "P2:vu_khuc:tu_tuc:3": [
        "vu_khuc",
        "tu_tuc",
        [
          "that_sat"
        ],
        "unfavourable"
      ],
      "P2:tu_vi:huynh_de:2": [
        "tu_vi",
        "huynh_de",
        [
          "thien_phu"
        ],
        "neutral"
      ],
      "P2:tu_vi:huynh_de:3": [
        "tu_vi",
        "huynh_de",
        [
          "thien_tuong"
        ],
        "favourable"
      ],
      "P2:thien_dong:huynh_de:2": [
        "thien_dong",
        "huynh_de",
        [
          "thai_am"
        ],
        "favourable"
      ],
      "P2:pha_quan:huynh_de:2": [
        "pha_quan",
        "huynh_de",
        [
          "vu_khuc"
        ],
        "neutral"
      ],
      "P2:pha_quan:huynh_de:3": [
        "pha_quan",
        "huynh_de",
        [
          "liem_trinh"
        ],
        "neutral"
      ],
      "P2:vu_khuc:phu_mau:2": [
        "vu_khuc",
        "phu_mau",
        [
          "tham_lang"
        ],
        "unfavourable"
      ],
      "P2:vu_khuc:phu_mau:3": [
        "vu_khuc",
        "phu_mau",
        [
          "that_sat"
        ],
        "unfavourable"
      ],
      "P2:thien_phu:phu_mau:2": [
        "thien_phu",
        "phu_mau",
        [],
        "favourable"
      ],
      "P2:liem_trinh:phu_mau:2": [
        "liem_trinh",
        "phu_mau",
        [
          "tham_lang"
        ],
        "unfavourable"
      ],
      "P2:thai_duong:no_boc:3": [
        "thai_duong",
        "no_boc",
        [
          "thai_am"
        ],
        "favourable"
      ],
      "P2:thai_duong:no_boc:4": [
        "thai_duong",
        "no_boc",
        [
          "cu_mon"
        ],
        "mixed"
      ],
      "P2:thien_dong:no_boc:4": [
        "thien_dong",
        "no_boc",
        [],
        "favourable"
      ],
      "P2:tham_lang:no_boc:2": [
        "tham_lang",
        "no_boc",
        [],
        "unfavourable"
      ],
      "P2:thien_luong:no_boc:3": [
        "thien_luong",
        "no_boc",
        [],
        "favourable"
      ],
      "P2:tu_vi:phuc_duc:2": [
        "tu_vi",
        "phuc_duc",
        [],
        "favourable"
      ],
      "P2:thien_dong:phuc_duc:3": [
        "thien_dong",
        "phuc_duc",
        [],
        "favourable"
      ],
      "P2:thien_co:phuc_duc:2": [
        "thien_co",
        "phuc_duc",
        [],
        "mixed"
      ],
      "P2:cu_mon:phuc_duc:2": [
        "cu_mon",
        "phuc_duc",
        [],
        "unfavourable"
      ],
      "P2:thien_tuong:phuc_duc:2": [
        "thien_tuong",
        "phuc_duc",
        [],
        "favourable"
      ],
      "P2:thien_luong:dien_trach:2": [
        "thien_luong",
        "dien_trach",
        [
          "thien_dong"
        ],
        "mixed"
      ],
      "P2:tham_lang:dien_trach:3": [
        "tham_lang",
        "dien_trach",
        [
          "tu_vi"
        ],
        "favourable"
      ],
      "P2:liem_trinh:dien_trach:3": [
        "liem_trinh",
        "dien_trach",
        [
          "thien_phu"
        ],
        "favourable"
      ],
      "P2:thai_duong:thien_di:2": [
        "thai_duong",
        "thien_di",
        [
          "thai_am"
        ],
        "favourable"
      ],
      "P2:tham_lang:thien_di:2": [
        "tham_lang",
        "thien_di",
        [
          "vu_khuc"
        ],
        "favourable"
      ],
      "P2:that_sat:thien_di:6": [
        "that_sat",
        "thien_di",
        [],
        "neutral"
      ],
      "P2:tu_vi:tat_ach:2": [
        "tu_vi",
        "tat_ach",
        [
          "thien_phu"
        ],
        "favourable"
      ]
    },
    "definitions": {
      "P2:tu_vi:tai_bach:3": "2db81c1f16214895e526dc5535ed629934e8e6f5c28dbb752bcb4ceb968c2999",
      "P2:thai_duong:phu_the:2": "eb3465be6fa60565083c8e72449c01ed46fdcf04d2280faffaed1923f81788e1",
      "P2:vu_khuc:phu_the:2": "e44e3808565a5773612808eac8ce2f16f24df25afd529126c11ff2dd75001b78",
      "P2:thien_dong:phu_the:2": "3c311ac740d0649daebe07a029dfd79414b61114dc4b6f725c65f86a6752b7d7",
      "P2:thien_dong:phu_the:3": "1bfa18c56faecb1d4d072b9f237f1c77ba90b4240fd033fd0519de1fec5b4759",
      "P2:tham_lang:phu_the:3": "1eb13e3046b740e16f4ce07b0d5818a2e583baab12a9a1308050d4c1479f068d",
      "P2:cu_mon:phu_the:2": "84ca7cdf65dd80a13bdbab81cd296de7d3f58d1be905ae2cb524e86445eeab5a",
      "P2:cu_mon:phu_the:3": "be90f98920cc6512564e8153bf60bc0aa4f87d4fe47086cff76801cc2fabf46d",
      "P2:thien_tuong:phu_the:2": "5b959a88c253330554389bc5e7d1819ed39c9778f3de6babcf67aa41373b7d93",
      "P2:thien_tuong:phu_the:3": "9d13637b99e862b51243514ba55df88d4e7e6691a79247bde37604b73690bacd",
      "P2:thien_luong:phu_the:3": "b4d2c5d89eb0b5a754c5b0f2c39c7baadea81828d93b49d197c5e19f5f95b5a0",
      "P2:that_sat:phu_the:3": "922d6860fb2ab8d753859c9f277a32014a2213e8fdb773c2e30e91de122c93d0",
      "P2:pha_quan:phu_the:4": "131b060342f81bae4d26d535a7a1ec27817f02c110fd7b10e41e3cfd6d5eef17",
      "P2:pha_quan:phu_the:5": "126bca008d61010338d87e19f1824d30664fb0820bbe06ef521d70ab4bcb4a2e",
      "P2:thien_phu:tu_tuc:3": "0f87c24b7b6846366645b7f6443f02c8a1828f5660beac9ba27fe91924056bd0",
      "P2:thien_phu:tu_tuc:4": "76d3bf7a05d966430d9b959647a23da82088f41a81fb85d032658b03e18b0a99",
      "P2:liem_trinh:tu_tuc:2": "611005b0f3ee96a45bb19ebe337e3a1c4629bebc6bc42ee2ef0cf2c42e827a11",
      "P2:liem_trinh:tu_tuc:3": "f129ae87785e8faab2c0b99f11159c57a886ad83cc9c4286c12553d3804d8f0a",
      "P2:vu_khuc:tu_tuc:2": "94a192424f6f1c16cb361a224d29fb087748c1de36711e290379eabb3185f332",
      "P2:vu_khuc:tu_tuc:3": "a8eddfedb057df4766affab0cd380a3b31b5b0c954e85d52cd5f281555129ffb",
      "P2:tu_vi:huynh_de:2": "d7cf664c95ad8a7607a13b5df15b168af08cb5052ee4b41bd0182e9f005879aa",
      "P2:tu_vi:huynh_de:3": "af3304bc27aeec0e36a9a2a41eb8615ffbb47252b3caa39de34dafab96f48ab1",
      "P2:thien_dong:huynh_de:2": "4780b95fe06459b19d45fde0e41f275de146d95641891faf05884985daae10b7",
      "P2:pha_quan:huynh_de:2": "3fbfe901d667716020871e2b2f41ef4002d709a8a6301d36c692ce6d8b50dfb3",
      "P2:pha_quan:huynh_de:3": "c96bd04ae719864cc7007e94f9eb432a27b59b74c0804426ca6465007931c4cd",
      "P2:vu_khuc:phu_mau:2": "e88d0e4c07a43ba65313ee64972f85a5352f8d7ede7a90be470b90ab42dd2497",
      "P2:vu_khuc:phu_mau:3": "f2fbc479de2298f35f31b9965aecfdfbe1a902593c4ebd1b9a9dc4d8016d21df",
      "P2:thien_phu:phu_mau:2": "662d7aa713162b3d7ef74abcffdc42a9ee361bac225112823bac8663706542ee",
      "P2:liem_trinh:phu_mau:2": "f18f57efdac513d18357fbc6b1b663a2cfd37d767d3957b96fcd63f61951ecf9",
      "P2:thai_duong:no_boc:3": "7dad9370c79bf91bdb15106d5c18929a72cad6d6cd11d9aeaa29da0c076a3233",
      "P2:thai_duong:no_boc:4": "4b72ba70a688bf8d160fa221d27f796257bff4eb1152d1c69acd2e1995b338cf",
      "P2:thien_dong:no_boc:4": "102f1a3edee6a2a8e042bfa525a3e079c6c9a6077b69775e88d075d5b1329610",
      "P2:tham_lang:no_boc:2": "b4aba276e15261b21505ed4787c88f7acd9aa0211ab11e1e3c361ee78686f80d",
      "P2:thien_luong:no_boc:3": "5f27edeb0b0f27340736cb4d35506b2948717981e8b2c69f4b3adf29bace4e31",
      "P2:tu_vi:phuc_duc:2": "7a6e0f96a54ab24fa4899b210c189457456da869d448261d318f116900eff66f",
      "P2:thien_dong:phuc_duc:3": "5505528cae28ad59fa1c21a52d0cbd8f59838d8c01c0b7d391ff3a0aac3f477d",
      "P2:thien_co:phuc_duc:2": "ccbdd44b13be4ca02d444e96c00bb123647e1362172f367d455b1b4e4ab21ca2",
      "P2:cu_mon:phuc_duc:2": "04f3cf95c71b6c5f564defa264b55d00c953d3ab05fa07109e8d55842228e2bf",
      "P2:thien_tuong:phuc_duc:2": "f0118c193517db215ef160a5fe4e6f416fc3637456d71a1d2c1b44e8fa3a0c49",
      "P2:thien_luong:dien_trach:2": "95c47779256c967c0463d69732fc90981b32375e7c9efdc0201f7974baa43062",
      "P2:tham_lang:dien_trach:3": "05892ec94dd81e17c27dd5be8bf7bd8c855ebf723f5b5e1687f3c5f12c3d667e",
      "P2:liem_trinh:dien_trach:3": "3e3e5d8f440314897846ebae3db29c29b73e43cbea0a0548810588f67be7f59a",
      "P2:thai_duong:thien_di:2": "089369525452272570d1bee921c4400aa793444e66263e16e6f56767ddf1ce14",
      "P2:tham_lang:thien_di:2": "83a2b473e28edf97f5d0d854ce1a49e8b58901f9d6afe49b4d53b1fe1a3698df",
      "P2:that_sat:thien_di:6": "78f51618ebda9184824b17dd74dc129ea455e994cc01b11a1b81f44e90cbf54e",
      "P2:tu_vi:tat_ach:2": "b8a9126a14ca915a34a8240ab0da84fb59cefb0ac3697299a4f3ff1ea3a11985"
    },
    "contentDigests": {
      "P2:tu_vi:tai_bach:3": "1b390e084a6d1f021f6b99a916f44a84e61e961c3a04fb6a410d9a85880c1129",
      "P2:thai_duong:phu_the:2": "f7cc17f9ace99cf71ded237dbf51e89563a4590260dc63c687f9a6c408ee865c",
      "P2:vu_khuc:phu_the:2": "b076b0fc02eae81c7dad938e7a421d955a7b37bd89ebe233122aedf08bab0fb8",
      "P2:thien_dong:phu_the:2": "b5cdb20d824f563c23e4b035b0144fcdf69e265e37db47f9e07b3e2816654b2c",
      "P2:thien_dong:phu_the:3": "0e1735d51e0f547249a471405afa62006e277d9e96b5eb8deafb2d3c5ee0ad22",
      "P2:tham_lang:phu_the:3": "571eb26f391cc833a88045f4c253d9e3ee9d6ab219c0d201f5caf1606ac02851",
      "P2:cu_mon:phu_the:2": "da3128427422fb0cd79698565753f4e6af63f0d1d848841a6421bda488135fc5",
      "P2:cu_mon:phu_the:3": "79e30525defdc21a7e9a15d25a6dc2fd18b317416d311b4e84180c0ca8b83081",
      "P2:thien_tuong:phu_the:2": "b39f13cafdf91bcc540514e01bbdf16cb70f8ebe5ed7586b5e7d70b0313da92c",
      "P2:thien_tuong:phu_the:3": "c7c4b1b89e846cd57e3c22719c8be22d1ed006cd99ea05ed3be1262c82f01f29",
      "P2:thien_luong:phu_the:3": "fc49908ecd3d3eaf0a1868c5d80058a8d0ef768c0738cf73a89f71ee7842130c",
      "P2:that_sat:phu_the:3": "08e128412df4339caa8dc9a4e7320ecfdb0b5f613318df4e9124d68e66886112",
      "P2:pha_quan:phu_the:4": "4ad2f794f509f919f23b9a7db33c00d9f95478b890baa1f9867297e0783f315f",
      "P2:pha_quan:phu_the:5": "3763aec4782950a32a636f2e8c7407459b873b7dda62af0140d18ab5b87e9cb3",
      "P2:thien_phu:tu_tuc:3": "9303dd6fe9217461d979233d4f9fd32299d64eb07b3c82d6e53508cf163ff4de",
      "P2:thien_phu:tu_tuc:4": "5fbe91922c44ae2cae1bc80ff4f30a4788b0273bfe4ab82e1e666a7e72272e42",
      "P2:liem_trinh:tu_tuc:2": "1a1caefc42fb92ba1b5645e43ba92b888a4acaf2cff6a8b34cbb46395b42f9b1",
      "P2:liem_trinh:tu_tuc:3": "167f0b88100ff8096eaadf1611f94683c258b5d938bffb2b19e3a34373790f20",
      "P2:vu_khuc:tu_tuc:2": "c82e40cfe050ae21f78941a80097553fc2dd3db0dde11ad4b54d73994d7356c5",
      "P2:vu_khuc:tu_tuc:3": "9694e1bbfd884595ba2838a06a1b311a0a13ffe2e595b08b13fbec6ee9bd6e07",
      "P2:tu_vi:huynh_de:2": "c2f95e45e85394ac671489ea5a844d53b6ea30cead354f3bcbc1da599752fde0",
      "P2:tu_vi:huynh_de:3": "0073b5784a3655748bd7f80a997a68050e4b23c1eabc0e2d8b87f8ba404ebacc",
      "P2:thien_dong:huynh_de:2": "d5172716f9d210031c74fc4169c842ddbee8968f27f995fef5a06e1a59466e5b",
      "P2:pha_quan:huynh_de:2": "79ca5fdeddd66aa3c4affb6d6f63e90f08e7c97731d5e0ea40918d35e9144f39",
      "P2:pha_quan:huynh_de:3": "561928aa85c4c982ff2a55e1b9e3be5017e740078331978b7da1c5d7687fdedd",
      "P2:vu_khuc:phu_mau:2": "1957b560c9cda20ef57e84c6bf53616469c15588fd9aaeb6882279c3dd40c16f",
      "P2:vu_khuc:phu_mau:3": "5c85366c3f063000edbf6c47e8f862277fa37960ecea81a9265312d784283324",
      "P2:thien_phu:phu_mau:2": "a51f37e1da30e05c8223b64a66d13d957728299f876d6dd7aadb56f2c4a1b4cf",
      "P2:liem_trinh:phu_mau:2": "8369ab6cf6f4a173a9115286258ef1d72159d572d972d59f375db9a4957ea156",
      "P2:thai_duong:no_boc:3": "9068d9e5dc3fdfb60fa980d42921444148fb624ae99e5c7fe23d9b17d133f917",
      "P2:thai_duong:no_boc:4": "715e209eedfbb5725d7e9000f2a35508eaf2f19b98467866e526baf6fa585264",
      "P2:thien_dong:no_boc:4": "68b0fa24135a12a60c3384da86eb10a3a0861656b3e10823d6f50d42b5febe5a",
      "P2:tham_lang:no_boc:2": "1b182dd0b3028be2186ea5da1b4ba630ba386e39d79755ae805d8597bd5b3e5c",
      "P2:thien_luong:no_boc:3": "4bbda0c44663de13643b8efc68385b05765fd5168084aca307922ef498f2bcc0",
      "P2:tu_vi:phuc_duc:2": "a20d50f706128422dbc65bcba6c3eb110c2a370034615c296a6fb8e4e8a15931",
      "P2:thien_dong:phuc_duc:3": "afe62a3038a490ed0f897acea2cd782b196bb98aa14c5783e1fbc532b9b86c99",
      "P2:thien_co:phuc_duc:2": "e58c9a5f88a182ca26ca683d3020803b392de32d5882cf3dea386e42da1e7677",
      "P2:cu_mon:phuc_duc:2": "fdf54939aa6a88cd4c1f78afe6ba13cf7aa43f17f100c21840cc101521f36380",
      "P2:thien_tuong:phuc_duc:2": "7c3313b0b9974d4184e34ffca2fb9bc01c2b7eb9e0dc3cabbb0f9c32c90b8a8c",
      "P2:thien_luong:dien_trach:2": "9788d3b5f116c6830876c6001ba084a139992387b08839092396ac2390d51372",
      "P2:tham_lang:dien_trach:3": "1f735d635fbd52be1a5d91a6b3c2ff4582da1e24a88588068db08ceb7bb65b20",
      "P2:liem_trinh:dien_trach:3": "168bbd449032c4d26f2bef96ab043c9b83727232225ad8fe044e84c219446d38",
      "P2:thai_duong:thien_di:2": "20738b7d66d8a1b6895e6bb2f77d20ca7cacc61b796baf319ff3ac6199842fa5",
      "P2:tham_lang:thien_di:2": "16c16b5d67642ab4b29020ca0313db6255fa39a03ca5dd540035ee4062635d1c",
      "P2:that_sat:thien_di:6": "74e9db0f5659c151e2ec5e7414193620a4a89269aa45e2be090c2e578a336cc2",
      "P2:tu_vi:tat_ach:2": "0c2d985c0b2ea4d3b62cc978e818771dbb5d2ae0735429416b5c9c77b8cbc47a"
    }
  },
  {
    "cohortId": "major-p10e-m1-empty-priority4-tet2027",
    "cohort": "docs/engineering/release-preparation/major-p10e-m1-empty-priority4-tet2027/candidates.authored.json",
    "units": "docs/knowledge/research/v3-p2-major-p10e-m1/units.json",
    "sourceFamily": "MAJOR_CT13_EXPLICIT",
    "unitIds": [
      "P2:thai_am:phu_mau:7",
      "P2:liem_trinh:tu_tuc:4",
      "P2:liem_trinh:tu_tuc:5",
      "P2:liem_trinh:tu_tuc:6",
      "P2:tham_lang:tu_tuc:2",
      "P2:pha_quan:tu_tuc:3",
      "P2:thai_am:tu_tuc:2",
      "P2:thien_co:phuc_duc:3",
      "P2:thien_luong:quan_loc:3",
      "P2:tham_lang:thien_di:3",
      "P2:pha_quan:phuc_duc:2",
      "P2:thai_am:no_boc:2",
      "P2:thien_dong:huynh_de:3",
      "P2:thien_dong:tat_ach:2",
      "P2:thai_am:phuc_duc:2",
      "P2:thai_duong:phuc_duc:4",
      "P2:cu_mon:quan_loc:4",
      "P2:tu_vi:tai_bach:4",
      "P2:pha_quan:tai_bach:3",
      "P2:tu_vi:tai_bach:5",
      "P2:thien_co:tai_bach:3",
      "P2:thien_dong:tai_bach:3",
      "P2:tham_lang:tai_bach:3",
      "P2:tham_lang:tai_bach:4",
      "P2:pha_quan:tai_bach:4",
      "P2:pha_quan:tai_bach:5",
      "P2:tu_vi:phu_the:3",
      "P2:tu_vi:phu_the:4",
      "P2:tu_vi:phu_the:5",
      "P2:cu_mon:phu_the:4",
      "P2:thien_tuong:phu_the:4",
      "P2:tham_lang:huynh_de:2",
      "P2:tham_lang:huynh_de:3",
      "P2:tham_lang:huynh_de:4",
      "P2:tu_vi:huynh_de:4",
      "P2:vu_khuc:tat_ach:2",
      "P2:vu_khuc:tat_ach:3",
      "P2:vu_khuc:tat_ach:4",
      "P2:vu_khuc:tat_ach:5",
      "P2:thien_dong:thien_di:2",
      "P2:thien_dong:thien_di:3",
      "P2:thien_dong:thien_di:4",
      "P2:thien_luong:thien_di:2",
      "P2:thien_tuong:tai_bach:4",
      "P2:thai_duong:tai_bach:3",
      "P2:that_sat:tu_tuc:3"
    ],
    "cohortSha256": "3f865865398887fc72974695fabf8e3da5f2211cc849c8a8fdcbb05a9c9df070",
    "unitsSha256": "136b23bdc9d74b10a1fa57d28f69f9c445590341d582aee6b7868c0d10a355d9",
    "publicIdentities": {
      "P2:thai_am:phu_mau:7": [
        "thai_am",
        "phu_mau",
        [
          "thai_duong"
        ],
        "favourable"
      ],
      "P2:liem_trinh:tu_tuc:4": [
        "liem_trinh",
        "tu_tuc",
        [
          "pha_quan"
        ],
        "unfavourable"
      ],
      "P2:liem_trinh:tu_tuc:5": [
        "liem_trinh",
        "tu_tuc",
        [
          "that_sat"
        ],
        "unfavourable"
      ],
      "P2:liem_trinh:tu_tuc:6": [
        "liem_trinh",
        "tu_tuc",
        [
          "tham_lang"
        ],
        "unfavourable"
      ],
      "P2:tham_lang:tu_tuc:2": [
        "tham_lang",
        "tu_tuc",
        [
          "liem_trinh"
        ],
        "unfavourable"
      ],
      "P2:pha_quan:tu_tuc:3": [
        "pha_quan",
        "tu_tuc",
        [
          "vu_khuc"
        ],
        "neutral"
      ],
      "P2:thai_am:tu_tuc:2": [
        "thai_am",
        "tu_tuc",
        [
          "thai_duong"
        ],
        "neutral"
      ],
      "P2:thien_co:phuc_duc:3": [
        "thien_co",
        "phuc_duc",
        [
          "cu_mon"
        ],
        "unfavourable"
      ],
      "P2:thien_luong:quan_loc:3": [
        "thien_luong",
        "quan_loc",
        [],
        "favourable"
      ],
      "P2:tham_lang:thien_di:3": [
        "tham_lang",
        "thien_di",
        [],
        "mixed"
      ],
      "P2:pha_quan:phuc_duc:2": [
        "pha_quan",
        "phuc_duc",
        [],
        "unfavourable"
      ],
      "P2:thai_am:no_boc:2": [
        "thai_am",
        "no_boc",
        [],
        "unfavourable"
      ],
      "P2:thien_dong:huynh_de:3": [
        "thien_dong",
        "huynh_de",
        [],
        "favourable"
      ],
      "P2:thien_dong:tat_ach:2": [
        "thien_dong",
        "tat_ach",
        [],
        "favourable"
      ],
      "P2:thai_am:phuc_duc:2": [
        "thai_am",
        "phuc_duc",
        [
          "thai_duong"
        ],
        "favourable"
      ],
      "P2:thai_duong:phuc_duc:4": [
        "thai_duong",
        "phuc_duc",
        [
          "thai_am"
        ],
        "favourable"
      ],
      "P2:cu_mon:quan_loc:4": [
        "cu_mon",
        "quan_loc",
        [
          "thai_duong"
        ],
        "favourable"
      ],
      "P2:tu_vi:tai_bach:4": [
        "tu_vi",
        "tai_bach",
        [
          "pha_quan"
        ],
        "mixed"
      ],
      "P2:pha_quan:tai_bach:3": [
        "pha_quan",
        "tai_bach",
        [
          "tu_vi"
        ],
        "mixed"
      ],
      "P2:tu_vi:tai_bach:5": [
        "tu_vi",
        "tai_bach",
        [
          "thien_tuong"
        ],
        "favourable"
      ],
      "P2:thien_co:tai_bach:3": [
        "thien_co",
        "tai_bach",
        [
          "thien_luong"
        ],
        "mixed"
      ],
      "P2:thien_dong:tai_bach:3": [
        "thien_dong",
        "tai_bach",
        [
          "thien_luong"
        ],
        "favourable"
      ],
      "P2:tham_lang:tai_bach:3": [
        "tham_lang",
        "tai_bach",
        [
          "tu_vi"
        ],
        "favourable"
      ],
      "P2:tham_lang:tai_bach:4": [
        "tham_lang",
        "tai_bach",
        [],
        "unfavourable"
      ],
      "P2:pha_quan:tai_bach:4": [
        "pha_quan",
        "tai_bach",
        [
          "vu_khuc"
        ],
        "mixed"
      ],
      "P2:pha_quan:tai_bach:5": [
        "pha_quan",
        "tai_bach",
        [
          "liem_trinh"
        ],
        "mixed"
      ],
      "P2:tu_vi:phu_the:3": [
        "tu_vi",
        "phu_the",
        [
          "thien_tuong"
        ],
        "favourable"
      ],
      "P2:tu_vi:phu_the:4": [
        "tu_vi",
        "phu_the",
        [
          "pha_quan"
        ],
        "unfavourable"
      ],
      "P2:tu_vi:phu_the:5": [
        "tu_vi",
        "phu_the",
        [
          "tham_lang"
        ],
        "favourable"
      ],
      "P2:cu_mon:phu_the:4": [
        "cu_mon",
        "phu_the",
        [
          "thai_duong"
        ],
        "favourable"
      ],
      "P2:thien_tuong:phu_the:4": [
        "thien_tuong",
        "phu_the",
        [
          "liem_trinh"
        ],
        "favourable"
      ],
      "P2:tham_lang:huynh_de:2": [
        "tham_lang",
        "huynh_de",
        [
          "tu_vi"
        ],
        "neutral"
      ],
      "P2:tham_lang:huynh_de:3": [
        "tham_lang",
        "huynh_de",
        [
          "liem_trinh"
        ],
        "unfavourable"
      ],
      "P2:tham_lang:huynh_de:4": [
        "tham_lang",
        "huynh_de",
        [],
        "mixed"
      ],
      "P2:tu_vi:huynh_de:4": [
        "tu_vi",
        "huynh_de",
        [
          "pha_quan"
        ],
        "neutral"
      ],
      "P2:vu_khuc:tat_ach:2": [
        "vu_khuc",
        "tat_ach",
        [
          "thien_tuong"
        ],
        "unfavourable"
      ],
      "P2:vu_khuc:tat_ach:3": [
        "vu_khuc",
        "tat_ach",
        [
          "that_sat"
        ],
        "unfavourable"
      ],
      "P2:vu_khuc:tat_ach:4": [
        "vu_khuc",
        "tat_ach",
        [
          "tham_lang"
        ],
        "favourable"
      ],
      "P2:vu_khuc:tat_ach:5": [
        "vu_khuc",
        "tat_ach",
        [],
        "unfavourable"
      ],
      "P2:thien_dong:thien_di:2": [
        "thien_dong",
        "thien_di",
        [
          "cu_mon"
        ],
        "unfavourable"
      ],
      "P2:thien_dong:thien_di:3": [
        "thien_dong",
        "thien_di",
        [
          "thai_am"
        ],
        "unfavourable"
      ],
      "P2:thien_dong:thien_di:4": [
        "thien_dong",
        "thien_di",
        [
          "thien_luong"
        ],
        "favourable"
      ],
      "P2:thien_luong:thien_di:2": [
        "thien_luong",
        "thien_di",
        [
          "thien_dong"
        ],
        "favourable"
      ],
      "P2:thien_tuong:tai_bach:4": [
        "thien_tuong",
        "tai_bach",
        [
          "liem_trinh"
        ],
        "favourable"
      ],
      "P2:thai_duong:tai_bach:3": [
        "thai_duong",
        "tai_bach",
        [
          "cu_mon"
        ],
        "unfavourable"
      ],
      "P2:that_sat:tu_tuc:3": [
        "that_sat",
        "tu_tuc",
        [],
        "unfavourable"
      ]
    },
    "definitions": {
      "P2:thai_am:phu_mau:7": "dc9ba815ed22e1ab7c68d86f9f634dcdf4899f7a3efb92396499deecf88eb829",
      "P2:liem_trinh:tu_tuc:4": "aa4a4c15f8c4301a003917e2689ae1a9efc51ea23b3f0119e3950baef3639c71",
      "P2:liem_trinh:tu_tuc:5": "47ab48865de0a84fdc88c529e93444f219e1f92215e433c70c98926d96bc5365",
      "P2:liem_trinh:tu_tuc:6": "c4d9a180035d06408505523e1e6baa6ad15bc509e30424e04819d5d1e33a008f",
      "P2:tham_lang:tu_tuc:2": "ed2f2c212a08d0d476a7f4a5967bdcdfb853657fb04d850e6cb652b1e3806804",
      "P2:pha_quan:tu_tuc:3": "2d302992e681ef1167901e9e15578ca0ab2bf4a1cbb14cfa6ca6e91a30654a90",
      "P2:thai_am:tu_tuc:2": "6cc2da17853d79b66a7c3060d326047fb046dafb9dbaa2ebeffe1f9a760b76dd",
      "P2:thien_co:phuc_duc:3": "ee6aca02f21a0ad20522da525ed45552291a9b7cbe667f893647f15c0aa584c7",
      "P2:thien_luong:quan_loc:3": "c45ed03d2d8c2b25bbfeaf65c208a8b6639798ce5895d96669b9905862111623",
      "P2:tham_lang:thien_di:3": "cec27705337c4656412e08e8a9eca8c9589c97d22f2340a077bacc873d8aa147",
      "P2:pha_quan:phuc_duc:2": "4498f9ab37dcf68a84dbddfc2389650b9ae5fdcd803cb3f99c3110588ab9eb67",
      "P2:thai_am:no_boc:2": "c0c2e0710221b2538f98999d20cefee723f2dec702eacc4b5604967410098c91",
      "P2:thien_dong:huynh_de:3": "a53c18036f96158db55863a98f1276cf61d199b57b629ceccd6ae7358e92b6b4",
      "P2:thien_dong:tat_ach:2": "fac7b867a0f1c8cce86bda0a5cad54994db5d89bae0236c6be0e4bbdfa8a90e0",
      "P2:thai_am:phuc_duc:2": "2c64c0816f431997d4e78ac0e21e9865406b2c17adf4140d4fcf7dba3691b6a4",
      "P2:thai_duong:phuc_duc:4": "d9da1d5ee3adc9c5ab25e4a95d61849bd5576c53c99aa7143cddbcc8447d15eb",
      "P2:cu_mon:quan_loc:4": "40859609732ab5683d2105daa0e2c7ec8f8660da64d1281bf97e9f910d8fd473",
      "P2:tu_vi:tai_bach:4": "8a3c097b8ef16a34424a0c4433c186f1ad9c196d0eba79f1e5732f4ba384d6d4",
      "P2:pha_quan:tai_bach:3": "75a3539a5534642dfb7df93ab155d9587bbdb7a3b1df6adf271ebbb2b273876f",
      "P2:tu_vi:tai_bach:5": "911b4f2dd6553335f268f25bfa80d713d8bed4a9b96ec2bf49a1cb4062ad5785",
      "P2:thien_co:tai_bach:3": "89c92924ae5756490f0640a4304f0d382c1807cfc69d75a9221f2574979639c8",
      "P2:thien_dong:tai_bach:3": "fbe43aae587855adebd834cd5788c09f68f4e3f3ca169b57c8c9eaf22cc01ef0",
      "P2:tham_lang:tai_bach:3": "3cbd85d4083ce428506fb3078f31efd9ede402b6717e345551760b8216b8de9f",
      "P2:tham_lang:tai_bach:4": "d2615f4c48d4f32d99c66bc39494f3cafe2fc15fdd0082a98f2b0c847df80a6b",
      "P2:pha_quan:tai_bach:4": "204be403cfad32866d9563b4f48d6e03c2a403eeeb39ee0f407ff1bbcb21aacd",
      "P2:pha_quan:tai_bach:5": "faca2cd6c3c19e4c4571ea0ada467287b151ce2a40bc43f55fc4316c68364b43",
      "P2:tu_vi:phu_the:3": "0efd12902c3f6dbdb75c9b2770bc3838a0b8d2ecf17c4db79e0245e683b19aa8",
      "P2:tu_vi:phu_the:4": "3e1aa9776bb2282cd20675c44abed7cf3412e1c3fd50abcec0c3d1e680c84287",
      "P2:tu_vi:phu_the:5": "62a83a796becde32214f4dd11415c4677f4a9775181e5d50b6d06a5e6b982946",
      "P2:cu_mon:phu_the:4": "a791c5ec1c22a9703c6c673924ef0e4f4c67d05535e3e87caef0d753d5275690",
      "P2:thien_tuong:phu_the:4": "0334dfc111b8b1d0c6b81ec086d43df21cf441929eb5acf839c0def2c1cd81c2",
      "P2:tham_lang:huynh_de:2": "a8863f5ee0898521a57b26f218cb22c7255cdcf066d2e1e751a9dd38f5b8dd72",
      "P2:tham_lang:huynh_de:3": "39eb420f58474f23dfff10913b0d2c650e15579c9e34ddad86cebb8493c6013f",
      "P2:tham_lang:huynh_de:4": "bc3aaead4efd8d9f94ac7df68cc7cb760f9b0a7f45a532db766a8d90a5e7ff08",
      "P2:tu_vi:huynh_de:4": "98e99394316185fd3636d078a0cc8cb54b327953222c8e6422fd8687d9d1572c",
      "P2:vu_khuc:tat_ach:2": "a13668f23ea929b89ab707ad59d5264ca4778fb489c243a07dcec159bd6b3f63",
      "P2:vu_khuc:tat_ach:3": "82cdc1807a33867783d15639ac757a3b073e274078c051441df7b469ec524fe3",
      "P2:vu_khuc:tat_ach:4": "bc1ed5aac8f9895f79e1a4ab55542e46c1817f56bb4e8fddb49f312bd2c29327",
      "P2:vu_khuc:tat_ach:5": "8a6fbb0c35beca09a2674eefec748ac95849164888723f1722e95ceb8514fb42",
      "P2:thien_dong:thien_di:2": "d8c369702ec780f95a72b64b72544dccedac6a3650dc9a541f43470b850d8f6a",
      "P2:thien_dong:thien_di:3": "9f5982bbd0dfa0031d811198c89bceab1aff9b06b6366d575074b40c3ef58888",
      "P2:thien_dong:thien_di:4": "09fb2ee5a39c69ca68637e80fd8c487d2307bdd1bae9fdf7212bc85baf8007e0",
      "P2:thien_luong:thien_di:2": "97741fff6ad41e2c37f0f6debbed56cb7fdf5e2a5de6f13d45eade95c0d86572",
      "P2:thien_tuong:tai_bach:4": "362ef0d539a4cdc878a9a1edd1b996101ca189b0030a3507a2ce88ca91468292",
      "P2:thai_duong:tai_bach:3": "2648dd6e4e81b92b9992a7621baf282efc8c16fccbe66f7f409638a197913961",
      "P2:that_sat:tu_tuc:3": "0b1bf3695e9da08e20cdef09388dedd0a0d1bdace756de3237251968e8532708"
    },
    "contentDigests": {
      "P2:thai_am:phu_mau:7": "255059089def06794c617fa91a6523a003bb246ddd8c3904f7073979868756f7",
      "P2:liem_trinh:tu_tuc:4": "4720ee6d19788c6e80f2f88659077f36f7dd1b52e590c4c2ddfa950920179a09",
      "P2:liem_trinh:tu_tuc:5": "bcdd7fc081e71087a0ccff344a5f21c2f288263679d041370c2098d381da7478",
      "P2:liem_trinh:tu_tuc:6": "eebe77a35198dc2e3dd52852fdba1fa03d393e3f0df88d225944a8a1ca60926f",
      "P2:tham_lang:tu_tuc:2": "44d1aede8b17c1864f57f68adc06b05ff0d5710e3aae56a921696303a68ad9d7",
      "P2:pha_quan:tu_tuc:3": "692c69db5820a10d8256fe067fe54fe2dc710ecd24e6a39d89ad361e08698e4a",
      "P2:thai_am:tu_tuc:2": "a8c45308ad7638d65a6849506e9baff09031cbf698ef60c3986d654e08f85304",
      "P2:thien_co:phuc_duc:3": "a55112a060ca1ce534151c6dedea0213686995ad2cee1fdc14af4a7dd74ee921",
      "P2:thien_luong:quan_loc:3": "5c111ec7b56d1dcf711230bfc0f637a0611f6524df012fa2fe98b609be4211da",
      "P2:tham_lang:thien_di:3": "f667b114dec50d4b904d53ce27ca698b7a053eb394ac9cbee81a142a8f50f174",
      "P2:pha_quan:phuc_duc:2": "2cdf75220f5444eaabde91948e59cca690c4327829c970745aa77bf15b43a72b",
      "P2:thai_am:no_boc:2": "85df1997c2021568cabcb727b832180911955de21ed2af9a5f4c1c9b2fd182fe",
      "P2:thien_dong:huynh_de:3": "8c6269c97aa1a0609d03b6efa0d1310f086bd550bca36a718a735239651776c6",
      "P2:thien_dong:tat_ach:2": "433a1cf2a835b23d9a20ce2b8ed663956dfc499cf150d99eaa932fdc2df3419e",
      "P2:thai_am:phuc_duc:2": "5a8f694e9fb8aef0e30fc3049cbb472cc3700e2a9a9425441282ca0d5da70ccd",
      "P2:thai_duong:phuc_duc:4": "767a0e8fa7571e3070e417c647e8ab7a23c1e98994acc6489ecda3adb881d27d",
      "P2:cu_mon:quan_loc:4": "a6fd03632efada205150b18162e8c9010f850c88fb45fef4219de99792c69a04",
      "P2:tu_vi:tai_bach:4": "6db26ecc0845d8db9f7ac7bca34b4cfec4f72edd0d7ca100b6353e1b5ac7c164",
      "P2:pha_quan:tai_bach:3": "4fa3589223f7515944676c6d191a73732792df2919b6079cf675382096edc6b1",
      "P2:tu_vi:tai_bach:5": "f13a084cf8bce3bddfba2c02030aa260ace22c93501c70f64673354853cd480f",
      "P2:thien_co:tai_bach:3": "18ff376b66dcaebc56a04458a13c046eee324318e6dc5cf382a6dfdb84b616da",
      "P2:thien_dong:tai_bach:3": "1336c01c9c91b144207849adfd2fcb6cf278435c22f5b3c622724126381e7f82",
      "P2:tham_lang:tai_bach:3": "3405e9fa702a1cc28c6e0cbf5c05fc8ba487ca7835a0ecced2b0391073581c94",
      "P2:tham_lang:tai_bach:4": "36fb0b23d45f7e118fc2e3f892ba6bc2c210100b5a5723bcfa639b8231424ec2",
      "P2:pha_quan:tai_bach:4": "bb463fdc29fe3b174f868872188ad49ced4024b8263acd243af7b459c8cfa967",
      "P2:pha_quan:tai_bach:5": "418c53efd44c600624a6c5ca387f7e68ab672ca9195331382d2801f60fd231a9",
      "P2:tu_vi:phu_the:3": "15cfd9c879364db8650868e47b56e971db59a0b5e5212122c8398b6501dd43dd",
      "P2:tu_vi:phu_the:4": "576c6d28ce5514e3d8d1e6b0ff7891cd5ae70596dfee35aef55e0f13c3e5a3e4",
      "P2:tu_vi:phu_the:5": "59f441b6371a48f89722d9ca4a3c128e4fe844cc6164f90ba2a7addbf9d669be",
      "P2:cu_mon:phu_the:4": "244ae51f0c5ca1cc9306591cd1d974805362f35b5369396e31416534000a1cc0",
      "P2:thien_tuong:phu_the:4": "186bd2fd1d5f7d7ce0deb3212e2ea00389240f52943409d212c195678f1a03a8",
      "P2:tham_lang:huynh_de:2": "aabccf95f4266d97f2b4b34da4a81424e45c7754b1c1602cc14909ae96b838fc",
      "P2:tham_lang:huynh_de:3": "aa44a86772c7a9306496004c492c64d4d2b7ad06352c214aa8b3296a1d4b531e",
      "P2:tham_lang:huynh_de:4": "fa8591ffddfac89db783173590f4720c92abeecb4b7695f7019b87d81e78a0f0",
      "P2:tu_vi:huynh_de:4": "e97cc60c1fd3ef8f225237828cd9d10c2e48201d433508a156eb189701d35996",
      "P2:vu_khuc:tat_ach:2": "6db2511e373d1fb8e0221462adceea83caba98a48c39e2e099747b655ff9313d",
      "P2:vu_khuc:tat_ach:3": "044cc81aaaa239d0f9fdfd3b2e9173fd9eba6e7a7eec591e90eefcf1cd645697",
      "P2:vu_khuc:tat_ach:4": "2434d09098f86de859c9f1037c731b9fc44e910f7be7ae2df5156a7e095c021a",
      "P2:vu_khuc:tat_ach:5": "d52a0cebbf6ab12ec41eceaa6e907f2625c38ac8c7a55731229d38cdd128975b",
      "P2:thien_dong:thien_di:2": "6280b227ab1ad610ff53425d4c44767801a8d099555c467ebff0fb5b02c607f0",
      "P2:thien_dong:thien_di:3": "15dc6d85f3452f2e199e09a8ce30909a2f40f7c391021e41f54412a62db38c8f",
      "P2:thien_dong:thien_di:4": "aac4ab176a6ddb0f3a4a37b5701fede3c6096593fdeeff992b620668ed2117e8",
      "P2:thien_luong:thien_di:2": "2c92721550cae7e639aaecd1b2061c84efd038cbc2dfc71e267b692726aa6659",
      "P2:thien_tuong:tai_bach:4": "ce6f352b57cf9b4324fe73fc436fc71c0e12bf58f6626d991662e895567a0585",
      "P2:thai_duong:tai_bach:3": "d9b5e1a9a21936b0308bb2832cd8d3dcc3a33bfed2bf20e93c62e2a4f120fcc2",
      "P2:that_sat:tu_tuc:3": "f600563711c2181cac5cd113cfb4c199674b4f2bdb058e41c725153d0c543d1f"
    }
  },
  {
    "cohortId": "major-p10e-m2-60-units",
    "cohort": "docs/engineering/release-preparation/major-p10e-m2-60-units/candidates.authored.json",
    "units": "docs/knowledge/research/v3-p2-major-p10e-m2/units.json",
    "sourceFamily": "MAJOR_CT13_EXPLICIT",
    "unitIds": [
      "P2:thien_phu:huynh_de:2",
      "P2:tham_lang:phuc_duc:4",
      "P2:cu_mon:phuc_duc:3",
      "P2:thai_duong:phuc_duc:5",
      "P2:thien_luong:quan_loc:4",
      "P2:that_sat:phu_the:4",
      "P2:vu_khuc:tai_bach:5",
      "P2:thien_tuong:no_boc:2",
      "P2:thien_tuong:no_boc:3",
      "P2:thien_phu:dien_trach:2",
      "P2:thien_phu:dien_trach:3",
      "P2:tu_vi:dien_trach:2",
      "P2:thai_am:no_boc:3",
      "P2:thien_co:huynh_de:2",
      "P2:cu_mon:huynh_de:2",
      "P2:cu_mon:huynh_de:3",
      "P2:thien_tuong:huynh_de:2",
      "P2:pha_quan:huynh_de:4",
      "P2:thien_co:tat_ach:2",
      "P2:thien_co:thien_di:2",
      "P2:thien_luong:thien_di:3",
      "P2:cu_mon:dien_trach:6",
      "P2:thien_dong:tu_tuc:2",
      "P2:thien_co:dien_trach:2",
      "P2:thien_co:dien_trach:3",
      "P2:pha_quan:phu_mau:2",
      "P2:thien_phu:quan_loc:5",
      "P2:thien_tuong:quan_loc:10",
      "P2:thien_phu:tai_bach:4",
      "P2:thien_phu:tai_bach:5",
      "P2:tu_vi:tai_bach:6",
      "P2:thai_am:tai_bach:5",
      "P2:thai_am:tai_bach:6",
      "P2:thien_tuong:tai_bach:5",
      "P2:thien_phu:phu_the:2",
      "P2:thien_dong:phu_the:4",
      "P2:thien_dong:phu_the:5",
      "P2:liem_trinh:phu_the:3",
      "P2:thien_co:phu_the:3",
      "P2:vu_khuc:phu_the:3",
      "P2:vu_khuc:phu_the:4",
      "P2:vu_khuc:phu_the:5",
      "P2:thien_phu:tat_ach:2",
      "P2:thien_phu:tat_ach:3",
      "P2:thien_luong:tu_tuc:2",
      "P2:thai_am:phu_mau:8",
      "P2:thien_tuong:thien_di:2",
      "P2:tu_vi:no_boc:2",
      "P2:tu_vi:no_boc:3",
      "P2:pha_quan:no_boc:2",
      "P2:thien_co:no_boc:2",
      "P2:thien_co:tat_ach:3",
      "P2:cu_mon:tat_ach:2",
      "P2:thien_luong:dien_trach:3",
      "P2:thien_co:thien_di:3"
    ],
    "cohortSha256": "0bd302785696a8a26b0f0175204171f94e283ce570c1771a9993697b8884911e",
    "unitsSha256": "d84f35e2809bc4396fe6f3876bdb9fd239d5a62d38ae0bc13eec308da5ab76ab",
    "publicIdentities": {
      "P2:thien_phu:huynh_de:2": [
        "thien_phu",
        "huynh_de",
        [],
        "unfavourable"
      ],
      "P2:tham_lang:phuc_duc:4": [
        "tham_lang",
        "phuc_duc",
        [],
        "unfavourable"
      ],
      "P2:cu_mon:phuc_duc:3": [
        "cu_mon",
        "phuc_duc",
        [
          "thai_duong"
        ],
        "mixed"
      ],
      "P2:thai_duong:phuc_duc:5": [
        "thai_duong",
        "phuc_duc",
        [
          "cu_mon"
        ],
        "unfavourable"
      ],
      "P2:thien_luong:quan_loc:4": [
        "thien_luong",
        "quan_loc",
        [],
        "neutral"
      ],
      "P2:that_sat:phu_the:4": [
        "that_sat",
        "phu_the",
        [],
        "unfavourable"
      ],
      "P2:vu_khuc:tai_bach:5": [
        "vu_khuc",
        "tai_bach",
        [],
        "favourable"
      ],
      "P2:thien_tuong:no_boc:2": [
        "thien_tuong",
        "no_boc",
        [],
        "mixed"
      ],
      "P2:thien_tuong:no_boc:3": [
        "thien_tuong",
        "no_boc",
        [
          "liem_trinh"
        ],
        "mixed"
      ],
      "P2:thien_phu:dien_trach:2": [
        "thien_phu",
        "dien_trach",
        [
          "tu_vi"
        ],
        "favourable"
      ],
      "P2:thien_phu:dien_trach:3": [
        "thien_phu",
        "dien_trach",
        [],
        "unfavourable"
      ],
      "P2:tu_vi:dien_trach:2": [
        "tu_vi",
        "dien_trach",
        [],
        "mixed"
      ],
      "P2:thai_am:no_boc:3": [
        "thai_am",
        "no_boc",
        [
          "thai_duong"
        ],
        "favourable"
      ],
      "P2:thien_co:huynh_de:2": [
        "thien_co",
        "huynh_de",
        [
          "cu_mon"
        ],
        "neutral"
      ],
      "P2:cu_mon:huynh_de:2": [
        "cu_mon",
        "huynh_de",
        [
          "thien_co"
        ],
        "unfavourable"
      ],
      "P2:cu_mon:huynh_de:3": [
        "cu_mon",
        "huynh_de",
        [],
        "unfavourable"
      ],
      "P2:thien_tuong:huynh_de:2": [
        "thien_tuong",
        "huynh_de",
        [],
        "unfavourable"
      ],
      "P2:pha_quan:huynh_de:4": [
        "pha_quan",
        "huynh_de",
        [],
        "neutral"
      ],
      "P2:thien_co:tat_ach:2": [
        "thien_co",
        "tat_ach",
        [
          "cu_mon"
        ],
        "unfavourable"
      ],
      "P2:thien_co:thien_di:2": [
        "thien_co",
        "thien_di",
        [
          "thien_luong"
        ],
        "favourable"
      ],
      "P2:thien_luong:thien_di:3": [
        "thien_luong",
        "thien_di",
        [
          "thien_co"
        ],
        "mixed"
      ],
      "P2:cu_mon:dien_trach:6": [
        "cu_mon",
        "dien_trach",
        [],
        "unfavourable"
      ],
      "P2:thien_dong:tu_tuc:2": [
        "thien_dong",
        "tu_tuc",
        [
          "thien_luong"
        ],
        "favourable"
      ],
      "P2:thien_co:dien_trach:2": [
        "thien_co",
        "dien_trach",
        [
          "cu_mon"
        ],
        "favourable"
      ],
      "P2:thien_co:dien_trach:3": [
        "thien_co",
        "dien_trach",
        [
          "cu_mon"
        ],
        "unfavourable"
      ],
      "P2:pha_quan:phu_mau:2": [
        "pha_quan",
        "phu_mau",
        [
          "vu_khuc"
        ],
        "unfavourable"
      ],
      "P2:thien_phu:quan_loc:5": [
        "thien_phu",
        "quan_loc",
        [],
        "neutral"
      ],
      "P2:thien_tuong:quan_loc:10": [
        "thien_tuong",
        "quan_loc",
        [],
        "unfavourable"
      ],
      "P2:thien_phu:tai_bach:4": [
        "thien_phu",
        "tai_bach",
        [
          "vu_khuc"
        ],
        "favourable"
      ],
      "P2:thien_phu:tai_bach:5": [
        "thien_phu",
        "tai_bach",
        [],
        "mixed"
      ],
      "P2:tu_vi:tai_bach:6": [
        "tu_vi",
        "tai_bach",
        [],
        "unfavourable"
      ],
      "P2:thai_am:tai_bach:5": [
        "thai_am",
        "tai_bach",
        [
          "thai_duong"
        ],
        "mixed"
      ],
      "P2:thai_am:tai_bach:6": [
        "thai_am",
        "tai_bach",
        [
          "thien_dong"
        ],
        "favourable"
      ],
      "P2:thien_tuong:tai_bach:5": [
        "thien_tuong",
        "tai_bach",
        [
          "vu_khuc"
        ],
        "mixed"
      ],
      "P2:thien_phu:phu_the:2": [
        "thien_phu",
        "phu_the",
        [],
        "mixed"
      ],
      "P2:thien_dong:phu_the:4": [
        "thien_dong",
        "phu_the",
        [
          "cu_mon"
        ],
        "unfavourable"
      ],
      "P2:thien_dong:phu_the:5": [
        "thien_dong",
        "phu_the",
        [],
        "unfavourable"
      ],
      "P2:liem_trinh:phu_the:3": [
        "liem_trinh",
        "phu_the",
        [],
        "unfavourable"
      ],
      "P2:thien_co:phu_the:3": [
        "thien_co",
        "phu_the",
        [],
        "mixed"
      ],
      "P2:vu_khuc:phu_the:3": [
        "vu_khuc",
        "phu_the",
        [],
        "mixed"
      ],
      "P2:vu_khuc:phu_the:4": [
        "vu_khuc",
        "phu_the",
        [],
        "favourable"
      ],
      "P2:vu_khuc:phu_the:5": [
        "vu_khuc",
        "phu_the",
        [],
        "unfavourable"
      ],
      "P2:thien_phu:tat_ach:2": [
        "thien_phu",
        "tat_ach",
        [
          "tu_vi"
        ],
        "favourable"
      ],
      "P2:thien_phu:tat_ach:3": [
        "thien_phu",
        "tat_ach",
        [],
        "unfavourable"
      ],
      "P2:thien_luong:tu_tuc:2": [
        "thien_luong",
        "tu_tuc",
        [],
        "neutral"
      ],
      "P2:thai_am:phu_mau:8": [
        "thai_am",
        "phu_mau",
        [],
        "unfavourable"
      ],
      "P2:thien_tuong:thien_di:2": [
        "thien_tuong",
        "thien_di",
        [
          "vu_khuc"
        ],
        "favourable"
      ],
      "P2:tu_vi:no_boc:2": [
        "tu_vi",
        "no_boc",
        [
          "pha_quan"
        ],
        "mixed"
      ],
      "P2:tu_vi:no_boc:3": [
        "tu_vi",
        "no_boc",
        [],
        "unfavourable"
      ],
      "P2:pha_quan:no_boc:2": [
        "pha_quan",
        "no_boc",
        [
          "tu_vi"
        ],
        "favourable"
      ],
      "P2:thien_co:no_boc:2": [
        "thien_co",
        "no_boc",
        [
          "thai_am"
        ],
        "unfavourable"
      ],
      "P2:thien_co:tat_ach:3": [
        "thien_co",
        "tat_ach",
        [
          "thai_am"
        ],
        "unfavourable"
      ],
      "P2:cu_mon:tat_ach:2": [
        "cu_mon",
        "tat_ach",
        [
          "thai_duong"
        ],
        "unfavourable"
      ],
      "P2:thien_luong:dien_trach:3": [
        "thien_luong",
        "dien_trach",
        [],
        "favourable"
      ],
      "P2:thien_co:thien_di:3": [
        "thien_co",
        "thien_di",
        [
          "thai_am"
        ],
        "favourable"
      ]
    },
    "definitions": {
      "P2:thien_phu:huynh_de:2": "2c0e921f035aeef59e1afae8b1065586d90d481661b0679e3427e62f58c24636",
      "P2:tham_lang:phuc_duc:4": "042d787b44434fd628b69a8bb86d76f231e2ed308e234633303b8805600d9563",
      "P2:cu_mon:phuc_duc:3": "334138e760e7cec8bc04a3ad166949fe65765261b9a7810c6b191b972cbade55",
      "P2:thai_duong:phuc_duc:5": "a89d642f66f5a4d1d8a268960e497f0b2e1d4a723671e5936aa1385d92fb77cb",
      "P2:thien_luong:quan_loc:4": "4671237c3602e15af385f67cc57f612bfffe72f97a5a8ff62ff1b92166cd3c51",
      "P2:that_sat:phu_the:4": "407e77c4baaebe4861f6036316a86e6b07db91e5654d7940a120efd9da4b2ca2",
      "P2:vu_khuc:tai_bach:5": "6963d36c0ea1d92d6960cbf082de108a5c14f0adfecc366012c58a1f6be742b3",
      "P2:thien_tuong:no_boc:2": "6cc777dc833088838dec3928b615f5d1259bf714ba3ac36aab01aacc7591ed61",
      "P2:thien_tuong:no_boc:3": "5ad1e466298cabfb9a43612885b24c965a9b74ff0b23fe0a9647abc2b3a6b2b4",
      "P2:thien_phu:dien_trach:2": "9591583eac2510820b9f26a8d909d5eb40a8cfcd94a3d4aef614bfee889d35db",
      "P2:thien_phu:dien_trach:3": "ab90cf4fcb2e8e0c7881bbaa5cc84a50c39db506c4392147be84fcd13b9fd59b",
      "P2:tu_vi:dien_trach:2": "8df736147f1c1678eeae6c1e8798650e99e30f81c1481467cc20d5b64be7bec0",
      "P2:thai_am:no_boc:3": "33856c8a5deacbb4bd78b052235389bcb87ec4350cbc184a6778b9e2127eed3b",
      "P2:thien_co:huynh_de:2": "b58bc6e8179c77d8a0e18d87de7c353379a54615a8133a6214a27217bed68321",
      "P2:cu_mon:huynh_de:2": "e5be1f0387eff057a78e6b2d67dbc52b38a3d87911ce68a80226fac72843e5c0",
      "P2:cu_mon:huynh_de:3": "47a3730ebf7c58639b5290861462d0c190f794bda5eb12e07b5bb418a5fac340",
      "P2:thien_tuong:huynh_de:2": "b5be8fb230ca255dfaccf1ad979f1a5b734a4abff3862c3ebeb87808d680c37a",
      "P2:pha_quan:huynh_de:4": "6abc5faca238f221d791f283476422f4cac2efe1e992a6555b31b5fa17765e9a",
      "P2:thien_co:tat_ach:2": "472291558c2b7975a17db1cd4f7afe7eb6706d00e44cceeb761ff8601b22c219",
      "P2:thien_co:thien_di:2": "05b97c319438fb254a07b1d39c60686591f4f12dab94aaf89cabb578fb4e1f63",
      "P2:thien_luong:thien_di:3": "2184b76cf92f951e66397aabc459a9afc56d64857789e642b622132d644084b4",
      "P2:cu_mon:dien_trach:6": "e684e8c60c7626abd7ef9fa60e4377cca664c6f502c1c93c3e99d0a9ef028649",
      "P2:thien_dong:tu_tuc:2": "172b918bdd6d16196ceaf10cd45633ed4fae4b3571412d3e9be130af2e529ef2",
      "P2:thien_co:dien_trach:2": "fe63d0becf0de230a5d9eedceaeb661594270600e8f7be9d5075e2760026ecab",
      "P2:thien_co:dien_trach:3": "0c0b6b6e4e9f48c0b03fc94066826d1cda13e991b4d601b04d1669c2808d4fd5",
      "P2:pha_quan:phu_mau:2": "ab43051001e6418358123cd625f598f4317ea71cf9343835b5c485f30f3ba341",
      "P2:thien_phu:quan_loc:5": "4858d2d80390d6af7b9f61bd42bcdf43aa4e5f49e14b0ded6d843846112d2b9a",
      "P2:thien_tuong:quan_loc:10": "c2823cd43c3169cf8de81ec5396ad6d69370e7896a11d166bfbbf7ff2bdc8440",
      "P2:thien_phu:tai_bach:4": "448eb524bcddee15b5e64289026b6c32ff5fc31ceec1fc0cb4e1dd05447003b1",
      "P2:thien_phu:tai_bach:5": "c2b6d9b0b02e8e41d974222fc1562a2f9f16ace967fc6aa9a8ce6bc1c3a6022b",
      "P2:tu_vi:tai_bach:6": "11e6164afc904f28400edfcc29c7fa70b72b50f7b75cb8eff95598355e5bfd03",
      "P2:thai_am:tai_bach:5": "734410ae79fe623f548396c9181f2d5b92e0e52f76a42fce11fcb94f058c0192",
      "P2:thai_am:tai_bach:6": "bb2bc129432ba737cf9e4f19d38e7e4b017d6c6ac5745325e15500474286179a",
      "P2:thien_tuong:tai_bach:5": "3115ce41cf70118f3856322ef826b5225f776eb3d57ea0ae2453e74cf76ee094",
      "P2:thien_phu:phu_the:2": "bc90645805cdab454ada32ffb594bafd4a95a05694b24ecce33b7371aea6bffe",
      "P2:thien_dong:phu_the:4": "d0aa7d866254c4fb0a74ef96344a79ffa1c1e020b88dceaa5e269a2b88a31552",
      "P2:thien_dong:phu_the:5": "6c262829d05272f29ff51f4df29ebbbe67b9a5713072b7c205d486fe937ed04b",
      "P2:liem_trinh:phu_the:3": "7a87bc0ce92cfbb8f44d552c223f008786decd8bc8790bdb55aef6d0c722984b",
      "P2:thien_co:phu_the:3": "dbbe7c7c6200181b451ebcf03c0c97aa448e16f8cc3792fbc018cf13cc314d73",
      "P2:vu_khuc:phu_the:3": "07fe77c54a99093a3c7b4d4addb0094dfd2e61d56e288e1d45f8c4644ddc7e04",
      "P2:vu_khuc:phu_the:4": "dd30a2f3724fbdc510c7099540cce87cb8cf2198c5fe877380e4540a5028a7ec",
      "P2:vu_khuc:phu_the:5": "0ee8914069e9638cd98233461064f25cde92e07266778ff8e29decd0ac7d9a67",
      "P2:thien_phu:tat_ach:2": "5c9d03a4a252554a2974e76199750e3429dfdb53682bd129bf94e940d716405f",
      "P2:thien_phu:tat_ach:3": "1ec5bb25262d945390d9314ecf7d74f155518e8311db69cd2f93db15cfd27b1a",
      "P2:thien_luong:tu_tuc:2": "d8eb22dc8c9afe41a7de4540d6fb6cd1bd29516a9de8a0c33a2a7464de2b646b",
      "P2:thai_am:phu_mau:8": "a100aafac26f1cd8a78cffa2b47e508044b9706404c40db0496378b371f71c6b",
      "P2:thien_tuong:thien_di:2": "2931990679302325d4e2a9347bc4063c8cda6e63e88b25c2a6f2acaab9c6b680",
      "P2:tu_vi:no_boc:2": "4120e491fcacc383aa1324ef40a4b124c59a729d3ee168079a6204779ee0ed7a",
      "P2:tu_vi:no_boc:3": "bc6be4235803cf1a1b56dd75ca8363d653d898310362c9aa03bf01aa394bc382",
      "P2:pha_quan:no_boc:2": "398f6653e7f60c4113463e53fcdab05170d51d3735e1adf824509606e21bcd93",
      "P2:thien_co:no_boc:2": "b52f252a0e06455c33544750da887fd5dbf87844056cf1574b250378b3db8d2d",
      "P2:thien_co:tat_ach:3": "6d9032572e90b8c3583c63e1ed72700fa96568eabdf11b65a633176832099569",
      "P2:cu_mon:tat_ach:2": "2730a33060bd041a9970066538423825373ad9444ea740b106d940e318640b30",
      "P2:thien_luong:dien_trach:3": "9cd9d1f0df315247023a742f1e9cead78b0d40234a1d7e26d883e9c79f5b63ca",
      "P2:thien_co:thien_di:3": "3ac3275d459be209760e00ecc22499026271838079f2da90b67c5fac8ed19c04"
    },
    "contentDigests": {
      "P2:thien_phu:huynh_de:2": "afbafc1d4a9dee4c362284a7403bd537b02f7f3d69f8807d9559ef3aae1e9790",
      "P2:tham_lang:phuc_duc:4": "a0e3c27789ad1801caf89791017001e990276bd0027f227ee07889dda9868ffc",
      "P2:cu_mon:phuc_duc:3": "a593c05545266c9a757dee02772a2fceb54f17c7bf6689e7b4f6dfc983b50bc5",
      "P2:thai_duong:phuc_duc:5": "33414d35c906924d65f2b99aad7c7009e7c922cce8c7e55846743e72cf7a83d4",
      "P2:thien_luong:quan_loc:4": "0c5d1a92ff42af38a7097171970d47f4b82c333768f51bfaae90de6fe6bfea3e",
      "P2:that_sat:phu_the:4": "78522cb077d6c41f932a57d95e7be32edfcc3d4ab28e77c4d5631b91785bb1cb",
      "P2:vu_khuc:tai_bach:5": "f0aafafc12dcb95da80abe0b2f0880598dcef5f06ba8e2953aea75131d7445dd",
      "P2:thien_tuong:no_boc:2": "ee99ffb72d2701ea35b550c0fbe22273fe8a1cf34425cd358ea15f5830471da4",
      "P2:thien_tuong:no_boc:3": "40e80e0f848c59318fe9d4650b92b8a7f2f9b8629194112de4e894135029b05c",
      "P2:thien_phu:dien_trach:2": "de0a345e9192e3e882eaf65f9ab93fbbbad08917cb95ed2c10501ea40483fcb2",
      "P2:thien_phu:dien_trach:3": "3e01cd63546a81af5668333e93e8c0b42a1da30dbfaa0b6fc544529e17794291",
      "P2:tu_vi:dien_trach:2": "2efc844efcb42ddd048764af8964d835e829b52e2d978f9fa5f7be482ea48411",
      "P2:thai_am:no_boc:3": "9b6b8b58a49b55d75dafcdd8f0c9e844b94c845a455e303f170e483da0c760a2",
      "P2:thien_co:huynh_de:2": "e8a1a0d0cb9200c30dee96381ee40c99892f20f34665bb54264588475d051659",
      "P2:cu_mon:huynh_de:2": "d3122ac15d65577803c679cc492c699824a99c5859994dc6d99db2c49b36615d",
      "P2:cu_mon:huynh_de:3": "fbd32c6868862c15e72f5bb42002604006702da2c844e0d3b44f2bc5c9dcd562",
      "P2:thien_tuong:huynh_de:2": "63e6aa3e54084e40c505df7e5609fdd3f9c3aace069c31288397d915c2aab04d",
      "P2:pha_quan:huynh_de:4": "d83728aa690dccfaf4032fcd01c3d76abe0e4a24e77dd297be7c882d390301e7",
      "P2:thien_co:tat_ach:2": "20a8bcfade2c076521476b607a5157e7acfe94327c8c474c16335b140b3ee503",
      "P2:thien_co:thien_di:2": "37e25f042bf87e746d47e47025937734ebf2e30e1ecfdadb331a6f0c9e468aa3",
      "P2:thien_luong:thien_di:3": "4704a828a612a1c1a1a003f60bfa2d6ae66815c8d7619fda0ef2ba4bab9d7da2",
      "P2:cu_mon:dien_trach:6": "f09351b696a74efb4571133e345e8be6eab0f0ed067493dbf5330fe7285321d0",
      "P2:thien_dong:tu_tuc:2": "2f70e6b1b82291026521c17c18dac49eaad0af23fbb2dff33aad52d3977594d9",
      "P2:thien_co:dien_trach:2": "3b0762f876025968057a5f7b372d65dd64af2ef0be43593e089e3377253435f0",
      "P2:thien_co:dien_trach:3": "e1af205c7bf35fd418639a0fd6858c66373ebe80eed0cbc4b70a6c5947853e8a",
      "P2:pha_quan:phu_mau:2": "85b9d7221524e18554ee80dc1cdc3982e19ae4b852f9eeb974a519253196a55a",
      "P2:thien_phu:quan_loc:5": "8a505b0ec5ae763f3a09350a25c8423370a1f1e8eb82ef3b0f5dae45bfb724bd",
      "P2:thien_tuong:quan_loc:10": "5654de9bf56fc58abb05cebe26a91221ddbd747f4d663ab28305afa8c83cded1",
      "P2:thien_phu:tai_bach:4": "c8d3a5744565aacdbc9215a385ca7f0f854e147787058a4fa809c796fded0847",
      "P2:thien_phu:tai_bach:5": "dd56fbfe887432909a291c4addca712e182e9a9bb0989f4e107492e1fdbbd10e",
      "P2:tu_vi:tai_bach:6": "4e401605efebe544edc09e66e4c72767dcd9b5052491772d0e04e2e71288b8d1",
      "P2:thai_am:tai_bach:5": "4cf6c4563af2f96c45edb2aa2b07ed698e5313fcbbf6c5e92178305679913b21",
      "P2:thai_am:tai_bach:6": "6cc372591af443f83d304799c15869f6b889d10d82fa2f8b59bf230643b9da71",
      "P2:thien_tuong:tai_bach:5": "4e1d28f70c46b652dcd910839f8c0869461b34af55fc4283f27b528639e3428a",
      "P2:thien_phu:phu_the:2": "5f4754dbb974d57c56584c39cc784027669a16349ca7ba63abb94f6abe94b545",
      "P2:thien_dong:phu_the:4": "fc5c1a9c19cc074d74bf3342a8582532a96613e40f033d2f18f442fdfca0b068",
      "P2:thien_dong:phu_the:5": "a22045ba1a5bf1a530215e7c47f8474a5adc486d2df7e24045fbfa79dac65411",
      "P2:liem_trinh:phu_the:3": "8a8237bcfe0f0de881d1885fc837ebf7736f5f1cfb5a426fbc918bfaa9dc970f",
      "P2:thien_co:phu_the:3": "d9c06503a3fcf6d020d9c781349d144a4a70b4983e204587b0f62bbfc2030b4f",
      "P2:vu_khuc:phu_the:3": "c2ce6608a7256825ab0242c6a11c802782cd60c3e17cb15c8913523cb16a8896",
      "P2:vu_khuc:phu_the:4": "d296992ee45390499b139895b74e288831dcb9e5f1bb1dff64ff4be94dd75dfa",
      "P2:vu_khuc:phu_the:5": "ab52ae0ba7b0516552757cc0c2d7b7d4eb65fa3f6d767aedce28608dcad5688c",
      "P2:thien_phu:tat_ach:2": "d596e856afc8253d6d26330173e22c79448d775a22d88d72f5cb1a08722b51a8",
      "P2:thien_phu:tat_ach:3": "8c839c5a4fac6573e9b4f626efbc14854d9105209f0f57d394419608fe182c3f",
      "P2:thien_luong:tu_tuc:2": "79ff18c6e0a6484f69a5dfb4c72f0f68e8d7ef96ff6263ed8bb6b47bf4db5cbb",
      "P2:thai_am:phu_mau:8": "7c9baae979165a017a0131c033160341b0aef69b276f7e9dab0065c93a79399a",
      "P2:thien_tuong:thien_di:2": "17debdc6ba81615864d22d61a8626073b4f63521dbff155a99c7c9aeb0d82e5c",
      "P2:tu_vi:no_boc:2": "5a455bbc0bc1b22517c6207548dbdcfe5733a6a886f1441fe7d6db657585a80c",
      "P2:tu_vi:no_boc:3": "2a8a6dcd5a9632af61718557a5c1953b1ba5a0d17e30bb844d7d478fd5ef8d07",
      "P2:pha_quan:no_boc:2": "b27d38e2d4ec785297d1b0cd8e0948bba9dca6519370896e91886db4e85d075b",
      "P2:thien_co:no_boc:2": "c44327daee2026152b253a644bba062a74928c0b47084dce2959d60bb7cf1453",
      "P2:thien_co:tat_ach:3": "21a836978d60888ad4c8484eeea0cf9b92b25d2aec6c5eabfc5c93a53fe3c29b",
      "P2:cu_mon:tat_ach:2": "4710e8e54568354cfe90598a85827b08332c5b549630c27d51f7cfcc775de298",
      "P2:thien_luong:dien_trach:3": "642547b7643119bfdd6dc49934ff37da9c8a162ac09e325b9cd6d65e6a89b446",
      "P2:thien_co:thien_di:3": "2286a501af15ffd2a1a32d2e300a5ddef657687ab1016fe4696b95dac21adddd"
    }
  },
  {
    "cohortId": "major-p11b-p4",
    "cohort": "docs/engineering/release-preparation/major-p11b-p4/candidates.authored.json",
    "units": "docs/knowledge/research/v3-p2-major-p11b-p4/units.json",
    "sourceFamily": "MAJOR_CT13_EXPLICIT",
    "unitIds": [
      "P2:cu_mon:tat_ach:3",
      "P2:tu_vi:tai_bach:7",
      "P2:thien_co:tai_bach:4",
      "P2:vu_khuc:tai_bach:6",
      "P2:thien_dong:tai_bach:4",
      "P2:liem_trinh:tai_bach:4",
      "P2:liem_trinh:tai_bach:5",
      "P2:liem_trinh:tai_bach:6",
      "P2:tham_lang:tai_bach:5",
      "P2:cu_mon:tai_bach:4",
      "P2:cu_mon:tai_bach:5",
      "P2:thien_tuong:tai_bach:6",
      "P2:thien_luong:tai_bach:4",
      "P2:pha_quan:tai_bach:6",
      "P2:pha_quan:tai_bach:7",
      "P2:tu_vi:quan_loc:4",
      "P2:thien_co:quan_loc:5",
      "P2:vu_khuc:quan_loc:3",
      "P2:vu_khuc:quan_loc:4",
      "P2:tham_lang:quan_loc:3",
      "P2:cu_mon:quan_loc:5",
      "P2:thien_tuong:quan_loc:11",
      "P2:pha_quan:quan_loc:7",
      "P2:tu_vi:phu_the:6",
      "P2:thien_co:phu_the:4",
      "P2:thai_duong:phu_the:3",
      "P2:liem_trinh:phu_the:4",
      "P2:liem_trinh:phu_the:5",
      "P2:thai_am:phu_the:3",
      "P2:tham_lang:phu_the:4",
      "P2:cu_mon:phu_the:5",
      "P2:thien_tuong:phu_the:5",
      "P2:thien_luong:phu_the:4",
      "P2:liem_trinh:thien_di:3",
      "P2:liem_trinh:thien_di:4",
      "P2:pha_quan:thien_di:2",
      "P2:cu_mon:no_boc:2",
      "P2:thien_phu:phuc_duc:2",
      "P2:thien_phu:phuc_duc:3",
      "P2:thai_duong:phuc_duc:6",
      "P2:cu_mon:phuc_duc:4",
      "P2:thien_co:phuc_duc:4"
    ],
    "cohortSha256": "e107c9134a58720520b7c21f771ccc4351ff1b8a2f3aa2b5fe9b4986a8350fa7",
    "unitsSha256": "6957feb9ba1208e6c0794e267d96169b1b9ad49b4f57bf6f264e8779de2ac9d9",
    "publicIdentities": {
      "P2:cu_mon:tat_ach:3": [
        "cu_mon",
        "tat_ach",
        [
          "thai_duong"
        ],
        "unfavourable"
      ],
      "P2:tu_vi:tai_bach:7": [
        "tu_vi",
        "tai_bach",
        [
          "thien_phu"
        ],
        "favourable"
      ],
      "P2:thien_co:tai_bach:4": [
        "thien_co",
        "tai_bach",
        [],
        "mixed"
      ],
      "P2:vu_khuc:tai_bach:6": [
        "vu_khuc",
        "tai_bach",
        [],
        "unfavourable"
      ],
      "P2:thien_dong:tai_bach:4": [
        "thien_dong",
        "tai_bach",
        [],
        "mixed"
      ],
      "P2:liem_trinh:tai_bach:4": [
        "liem_trinh",
        "tai_bach",
        [
          "tham_lang"
        ],
        "mixed"
      ],
      "P2:liem_trinh:tai_bach:5": [
        "liem_trinh",
        "tai_bach",
        [],
        "mixed"
      ],
      "P2:liem_trinh:tai_bach:6": [
        "liem_trinh",
        "tai_bach",
        [],
        "favourable"
      ],
      "P2:tham_lang:tai_bach:5": [
        "tham_lang",
        "tai_bach",
        [],
        "mixed"
      ],
      "P2:cu_mon:tai_bach:4": [
        "cu_mon",
        "tai_bach",
        [
          "thai_duong"
        ],
        "favourable"
      ],
      "P2:cu_mon:tai_bach:5": [
        "cu_mon",
        "tai_bach",
        [],
        "unfavourable"
      ],
      "P2:thien_tuong:tai_bach:6": [
        "thien_tuong",
        "tai_bach",
        [],
        "unfavourable"
      ],
      "P2:thien_luong:tai_bach:4": [
        "thien_luong",
        "tai_bach",
        [],
        "mixed"
      ],
      "P2:pha_quan:tai_bach:6": [
        "pha_quan",
        "tai_bach",
        [],
        "unfavourable"
      ],
      "P2:pha_quan:tai_bach:7": [
        "pha_quan",
        "tai_bach",
        [],
        "unfavourable"
      ],
      "P2:tu_vi:quan_loc:4": [
        "tu_vi",
        "quan_loc",
        [],
        "neutral"
      ],
      "P2:thien_co:quan_loc:5": [
        "thien_co",
        "quan_loc",
        [],
        "mixed"
      ],
      "P2:vu_khuc:quan_loc:3": [
        "vu_khuc",
        "quan_loc",
        [
          "that_sat"
        ],
        "favourable"
      ],
      "P2:vu_khuc:quan_loc:4": [
        "vu_khuc",
        "quan_loc",
        [],
        "favourable"
      ],
      "P2:tham_lang:quan_loc:3": [
        "tham_lang",
        "quan_loc",
        [],
        "neutral"
      ],
      "P2:cu_mon:quan_loc:5": [
        "cu_mon",
        "quan_loc",
        [],
        "unfavourable"
      ],
      "P2:thien_tuong:quan_loc:11": [
        "thien_tuong",
        "quan_loc",
        [],
        "favourable"
      ],
      "P2:pha_quan:quan_loc:7": [
        "pha_quan",
        "quan_loc",
        [],
        "neutral"
      ],
      "P2:tu_vi:phu_the:6": [
        "tu_vi",
        "phu_the",
        [],
        "unfavourable"
      ],
      "P2:thien_co:phu_the:4": [
        "thien_co",
        "phu_the",
        [],
        "neutral"
      ],
      "P2:thai_duong:phu_the:3": [
        "thai_duong",
        "phu_the",
        [
          "cu_mon"
        ],
        "unfavourable"
      ],
      "P2:liem_trinh:phu_the:4": [
        "liem_trinh",
        "phu_the",
        [
          "thien_phu"
        ],
        "favourable"
      ],
      "P2:liem_trinh:phu_the:5": [
        "liem_trinh",
        "phu_the",
        [],
        "unfavourable"
      ],
      "P2:thai_am:phu_the:3": [
        "thai_am",
        "phu_the",
        [],
        "unfavourable"
      ],
      "P2:tham_lang:phu_the:4": [
        "tham_lang",
        "phu_the",
        [],
        "unfavourable"
      ],
      "P2:cu_mon:phu_the:5": [
        "cu_mon",
        "phu_the",
        [],
        "unfavourable"
      ],
      "P2:thien_tuong:phu_the:5": [
        "thien_tuong",
        "phu_the",
        [],
        "unfavourable"
      ],
      "P2:thien_luong:phu_the:4": [
        "thien_luong",
        "phu_the",
        [],
        "unfavourable"
      ],
      "P2:liem_trinh:thien_di:3": [
        "liem_trinh",
        "thien_di",
        [
          "tham_lang"
        ],
        "mixed"
      ],
      "P2:liem_trinh:thien_di:4": [
        "liem_trinh",
        "thien_di",
        [
          "that_sat"
        ],
        "favourable"
      ],
      "P2:pha_quan:thien_di:2": [
        "pha_quan",
        "thien_di",
        [],
        "unfavourable"
      ],
      "P2:cu_mon:no_boc:2": [
        "cu_mon",
        "no_boc",
        [
          "thai_duong"
        ],
        "favourable"
      ],
      "P2:thien_phu:phuc_duc:2": [
        "thien_phu",
        "phuc_duc",
        [
          "vu_khuc"
        ],
        "mixed"
      ],
      "P2:thien_phu:phuc_duc:3": [
        "thien_phu",
        "phuc_duc",
        [],
        "unfavourable"
      ],
      "P2:thai_duong:phuc_duc:6": [
        "thai_duong",
        "phuc_duc",
        [],
        "unfavourable"
      ],
      "P2:cu_mon:phuc_duc:4": [
        "cu_mon",
        "phuc_duc",
        [],
        "unfavourable"
      ],
      "P2:thien_co:phuc_duc:4": [
        "thien_co",
        "phuc_duc",
        [],
        "unfavourable"
      ]
    },
    "definitions": {
      "P2:cu_mon:tat_ach:3": "6a8ffa38f24065be8a8aa68c5332dbe3a25d02afd5fddca3ca75269391b51a22",
      "P2:tu_vi:tai_bach:7": "96835d27720bab8122dc4f28f83b7b7d077102ad7e55b59759b15d50142b4004",
      "P2:thien_co:tai_bach:4": "2dbfd75730198f09d87537e26356d178d45b7f7d55c5e1687bc140def8def69f",
      "P2:vu_khuc:tai_bach:6": "6f51af1f40f45c774e0c85df893d797ee0cde347982e2ee7c76b32217b630214",
      "P2:thien_dong:tai_bach:4": "47a0202528d527f828471c0205fc6fc3b735c849a258fc521fb7e155421d7c10",
      "P2:liem_trinh:tai_bach:4": "83af8fde432c1d521badea8dcd3adbc42f05a6a5de0dc8ca8b4518efa33536f7",
      "P2:liem_trinh:tai_bach:5": "0f5da568b4c0fa44dec31367b093035716fd4b4197d56d17d857835fb138fe7a",
      "P2:liem_trinh:tai_bach:6": "9c7523c2a4a8bfb30ee5fe902eb1f23cc3307d794a3a29b2c75156b9ea30fc49",
      "P2:tham_lang:tai_bach:5": "ad1b6a17b49648cafa4ac25e671725ddbbfc0646c42375a89a3b08c12b0eed0a",
      "P2:cu_mon:tai_bach:4": "1670de54346644160fa9c2e593f26bcb4f0ab76c81a4dbcce44f7505732b813e",
      "P2:cu_mon:tai_bach:5": "721688d0cd3cdb3429dc49d57043eaa15993bc18cb3ef64e4e6515f6075cc317",
      "P2:thien_tuong:tai_bach:6": "8fe45663d2b0a18758c488dc61bc72350b88a3fd34936087cea8b8e38b0e851c",
      "P2:thien_luong:tai_bach:4": "c3864ea035df836cde5bfd8d06a01801a3e85b147d3c40f87c8949c22be61e80",
      "P2:pha_quan:tai_bach:6": "fb347df145de237ac1fa7391ef98207f0e814491ce14b823a62b066347e0f287",
      "P2:pha_quan:tai_bach:7": "9b2a82cf2ac2997e1a4a4197d179164ef68a7dc16622c5db63117c570ca22172",
      "P2:tu_vi:quan_loc:4": "7f25ab4ebafda394201269b6698f65576497dc4324f89166b198495019d8fb07",
      "P2:thien_co:quan_loc:5": "1b6eb0ee886188f8a7c15f7c1d3fa3a6dda93baa409fa1375f8ba77694b0fe0a",
      "P2:vu_khuc:quan_loc:3": "961a8f8bb2e63aa159dc180522897833ac191b5092b072b0619bfd9c1086b639",
      "P2:vu_khuc:quan_loc:4": "d7ce82366535371dd7eb291316b723e41fe49c811fca45b0fee850b1aeee86a5",
      "P2:tham_lang:quan_loc:3": "b3b838a57e91b74cb79b607f5a44c9b3551b67b6572a851080321457dafebb9b",
      "P2:cu_mon:quan_loc:5": "c204562d2299348f674047f2e7e5b4962f04cb9fcf92491f4e33341e2c2ee9bf",
      "P2:thien_tuong:quan_loc:11": "e49402f7a633eb5f978a565af66ac5356122999c5099e0de110ff56fdcb0c2c0",
      "P2:pha_quan:quan_loc:7": "ae65738d16bb82d88a3cc61b2d46b1542329a5ede1deb14f78b4b89beb772878",
      "P2:tu_vi:phu_the:6": "3d3744025b81c5c5e6fe92f68baa919ea168c74c5dc03b8b5747b9eaddbfd0a6",
      "P2:thien_co:phu_the:4": "b7c6b5f8f109043d7978e67f19e129438d1715e7906d8dd4e5c07e8072bfd33f",
      "P2:thai_duong:phu_the:3": "0bc3179646f5a15e86fd6d96750f72481063fe571cdff25951521277418d3066",
      "P2:liem_trinh:phu_the:4": "8437b51b6cb56a6d5868881f0f0edcf3ff8a2e10cd08f36a421b9a55709bf2de",
      "P2:liem_trinh:phu_the:5": "118864fb94c35a00be7a3cb22a4a41d89f13c3d62eae2531ca5d09c833e29923",
      "P2:thai_am:phu_the:3": "a6e70cb31a008314e61bcbbff0480b4adaf0c702d4b655d054d364fc47c80ef5",
      "P2:tham_lang:phu_the:4": "b6239cf32dc23f68d63b8c8edb57cd7288947b2fdb1f43c9e5aa9903630b2902",
      "P2:cu_mon:phu_the:5": "e49cc503951d3b7973e0b3d5b522a563a34bb00024a566aab053b3cb8d8b81da",
      "P2:thien_tuong:phu_the:5": "1dacfe4a5adce52af03844ac5b153982c272777e8a3863519f15e44069dfd23f",
      "P2:thien_luong:phu_the:4": "61da51489cdf11e90719c4ab75a28dc21686b377e5a6c469e227d10cd7844192",
      "P2:liem_trinh:thien_di:3": "fcaa1339ce02f85cd0fe07f5d671191f089289c6d82ef7924bf116b60917d426",
      "P2:liem_trinh:thien_di:4": "609f20d04be96629bd6180e534f01238a259d9ceb281c352a014952b180ebe56",
      "P2:pha_quan:thien_di:2": "22eafcb1093f950a81d716fbb09d65c267496746a5155cbb68d3c50fdd75a05c",
      "P2:cu_mon:no_boc:2": "5e7bd68af12e5135fa6a0e6f67a0658b0278559486814fe0de3bcec77eae9795",
      "P2:thien_phu:phuc_duc:2": "b70de9fc57385bca11d2546a4cdd4cddb5e271231920b7f09dee7066c1784cc3",
      "P2:thien_phu:phuc_duc:3": "cc4029838c3f783daef9f6f350c570b7a4ee8b9821001d4e98493da04e2b3454",
      "P2:thai_duong:phuc_duc:6": "87eedca63e7e5f08ab20c9f3fe4dbaafa334673eb946fd746a2942eb60923e7d",
      "P2:cu_mon:phuc_duc:4": "f822eae5a46438e6fda8c066302e91c282c2ee91cc78b344d8eacbbcaa749bb2",
      "P2:thien_co:phuc_duc:4": "cb88d5f85df7953764575b2bb4ace505e370a11ced5e9589bcc4a7b936525a0f"
    },
    "contentDigests": {
      "P2:cu_mon:tat_ach:3": "6e181694fab3661faa29f9504b7353c1fde0fc6f009ec566be98efdf7bf65224",
      "P2:tu_vi:tai_bach:7": "cebabb02832669eaf805fae379758b37443542b26520c97ed07b5f5dddafc6a5",
      "P2:thien_co:tai_bach:4": "5f5924d9a80ce174e14b19137047fe4573c8da87f8929f7fdea6a21865e94843",
      "P2:vu_khuc:tai_bach:6": "f1f54f468588bdb9d9b3b69a17bb68c46d607f6fc4afe60282b1a787aed59a63",
      "P2:thien_dong:tai_bach:4": "dd09b552c360f324e0de6f68ad2e2b2e2ba7979955f47b33edf8ca86f741c289",
      "P2:liem_trinh:tai_bach:4": "d6c39d89642a10df852b7cd8c06d2fafc931544cff6c7da4a483d0ae2c115395",
      "P2:liem_trinh:tai_bach:5": "7648e4239e49ad6e466f9891dd94e579731634a1eaef8d22298db0caa9ffbbb8",
      "P2:liem_trinh:tai_bach:6": "f900e17c91b797526a77bdf0080a3eed042576cbe477c5bc648ae4ce72f03f00",
      "P2:tham_lang:tai_bach:5": "3fc12026c7f1a3d167cb8e649f8a4f36ecdf5ce69adf0f58ffc957b108706077",
      "P2:cu_mon:tai_bach:4": "51793cf0cca6058bfad5096009593e64f0fb2078ce5fa15088142895ccc9d664",
      "P2:cu_mon:tai_bach:5": "c4e68c979807e0b14bb3f5e6ea39e2b485d632c6112aebcfa5e361fd02e5679a",
      "P2:thien_tuong:tai_bach:6": "935543fde092ecdcb1473d34fd1e6bf1f67a46c9e9fd7a5925e2f77581b2f1c4",
      "P2:thien_luong:tai_bach:4": "d9cf7f0336d19f001f28dc18e562b8524cc5700d0eda86b21656bc6555403700",
      "P2:pha_quan:tai_bach:6": "47d05b293891fddbb3ef00e03ffb5cb2c1363a8c7de00052765355ecbbf93b2f",
      "P2:pha_quan:tai_bach:7": "dc80f3fa24a8d5c5967297102397b8d547d54472e325fd981fb2babb313bbed8",
      "P2:tu_vi:quan_loc:4": "37f131f6db5ba41e2e0299acc992542e9b587fee4a9905f854b47651f7ea4de4",
      "P2:thien_co:quan_loc:5": "87416c1faa24f84e5a4986aa09f0e8fea58cfb3fe681f67d34ea9c005a5c896d",
      "P2:vu_khuc:quan_loc:3": "23afb697dd463e1bc5af38ab828fe10d191979b35e9199e6ca6a666f82480c45",
      "P2:vu_khuc:quan_loc:4": "4934f4c531f409e80fd44b16399be1a05aed75070b62f94681025e511920cafa",
      "P2:tham_lang:quan_loc:3": "4cf41ae719fb1a4df4d4dc8ebd03cde3d1f2b017197cc73bc448d52d79a47576",
      "P2:cu_mon:quan_loc:5": "434d69ebb85b47aa8a7a79ee250aeae2dc4cf425dccc2b90ee58680c13729b50",
      "P2:thien_tuong:quan_loc:11": "c233fdddf0cca70d3633814b211c353b747e0e350fd636770f10963955e3e462",
      "P2:pha_quan:quan_loc:7": "737c6109b80bd6c177a91d194091230964f8b673a6d1c978970ac976b3ca2170",
      "P2:tu_vi:phu_the:6": "4c251ff1a236eaad26c410bd5a1931055edbaf14ea8f52b22611b74d7c722d6a",
      "P2:thien_co:phu_the:4": "d6e0c79901cbed5cc41da79ade178e325d4ff8a5a5090db44543a02c7a8d88f3",
      "P2:thai_duong:phu_the:3": "28265ccac147ab1e2a6db24895826093ff4e77e4aae524fd757886a3d1faef6c",
      "P2:liem_trinh:phu_the:4": "15b1c4c360ca4d93cf51c44e9f52ee80f431b0c3cd5343045fe754a5b858fbad",
      "P2:liem_trinh:phu_the:5": "9d72800d65b59f5e055215c73883aaec739cfa356613f500395bd6f5bbec41ff",
      "P2:thai_am:phu_the:3": "923c0ee9cad116ac84a742237f717f150df988f0084c68a8d2c65427247306bb",
      "P2:tham_lang:phu_the:4": "ef5da8bc153f0c274bf8398ea90cd24a87388536f8098b0a5e76dbb06c6817e5",
      "P2:cu_mon:phu_the:5": "326dcd680bac8451c58e17034a6e34d0657a873eb442250c09a6fe1efd0879fb",
      "P2:thien_tuong:phu_the:5": "f75f8564d3ff7574641af95654aee922932e436cd56d747dbae57faaa5e1c4e3",
      "P2:thien_luong:phu_the:4": "883b2972521203017dae1ce6063b02ba44ef970bf837b6af93aea43fc09e9365",
      "P2:liem_trinh:thien_di:3": "20a3a3d54082c419e1ff4afbebf9d6c2c4808b02033a9ced23fef28cff7eb8d3",
      "P2:liem_trinh:thien_di:4": "0e18379a67c2d970af910cb9cff6fe4151a33023e47025eb33c9bca80ca196b5",
      "P2:pha_quan:thien_di:2": "c06a60ae5521d6600da6267070044f7758b162ac9c673267d13f477ec601eba4",
      "P2:cu_mon:no_boc:2": "56d6a4be20acf85fecddea6b2d6a9bbcf198ffc4aec73370efcd254c8bd274ba",
      "P2:thien_phu:phuc_duc:2": "06b485c9e9f9642ed40e72fb5c72a6209cf35e8cfa795757c3d036001857b06a",
      "P2:thien_phu:phuc_duc:3": "bb3caeeb48171f14217d05394c99e34ba9719be6c294814bd90dc5dc1b790521",
      "P2:thai_duong:phuc_duc:6": "29cf37e0cf90f0a5b0a92e182d31d37be387c8806ad5b5d473af4a41aa5bcf67",
      "P2:cu_mon:phuc_duc:4": "5013222107161b9121df4dbbc86c6ee10536ebec78557da391ebe866f99096bd",
      "P2:thien_co:phuc_duc:4": "51a9bb8248bb2b6fe136779db45efa9dee71985edfcdc2c9ceb87b9320b8df2f"
    }
  },
  {
    "cohortId": "major-p12b-j2-expansion",
    "cohort": "docs/engineering/release-preparation/major-p12b-j2-expansion/candidates.authored.json",
    "units": "docs/knowledge/research/v3-p2-major-p12b-j2-expansion/units.json",
    "sourceFamily": "MAJOR_CT13_EXPLICIT",
    "unitIds": [
      "P2:cu_mon:quan_loc:6",
      "P2:thien_phu:phuc_duc:4",
      "P2:thai_duong:phuc_duc:7",
      "P2:cu_mon:phuc_duc:5",
      "P2:thien_co:phuc_duc:5",
      "P2:tu_vi:phuc_duc:3",
      "P2:tu_vi:phuc_duc:4",
      "P2:tu_vi:phuc_duc:5",
      "P2:thien_co:phuc_duc:6",
      "P2:vu_khuc:phuc_duc:3",
      "P2:vu_khuc:phuc_duc:4",
      "P2:thien_dong:phuc_duc:4",
      "P2:liem_trinh:phuc_duc:6",
      "P2:liem_trinh:phuc_duc:7",
      "P2:thien_phu:phuc_duc:5",
      "P2:that_sat:phuc_duc:2",
      "P2:thai_am:tai_bach:7",
      "P2:thai_duong:tai_bach:4",
      "P2:thien_phu:tai_bach:6",
      "P2:tu_vi:quan_loc:5",
      "P2:pha_quan:quan_loc:8",
      "P2:tu_vi:thien_di:3",
      "P2:thai_duong:thien_di:3",
      "P2:vu_khuc:thien_di:3",
      "P2:thai_am:thien_di:2",
      "P2:thien_tuong:thien_di:3",
      "P2:that_sat:thien_di:7",
      "P2:tu_vi:dien_trach:3",
      "P2:thien_co:dien_trach:4",
      "P2:thien_co:dien_trach:5",
      "P2:thai_duong:dien_trach:2",
      "P2:pha_quan:dien_trach:2",
      "P2:thien_co:huynh_de:3",
      "P2:thai_duong:huynh_de:2",
      "P2:thien_phu:huynh_de:3",
      "P2:thai_am:huynh_de:2",
      "P2:thien_tuong:huynh_de:3",
      "P2:thien_co:tu_tuc:8",
      "P2:tham_lang:tu_tuc:3",
      "P2:thai_duong:tu_tuc:2",
      "P2:thien_dong:tu_tuc:3",
      "P2:thai_am:no_boc:4",
      "P2:liem_trinh:no_boc:2",
      "P2:that_sat:no_boc:2",
      "P2:thien_tuong:tat_ach:2",
      "P2:tu_vi:phu_mau:2",
      "P2:pha_quan:phu_mau:3",
      "P2:liem_trinh:phu_mau:3"
    ],
    "cohortSha256": "9acb8e447017ed16483863fccf48c1bd874a0c189e5d1c9c0fcb63048c53a5fb",
    "unitsSha256": "6cdbf2dc75d8de0f211b09ca9659de91410917d803ec213ee228e2e231cb4c41",
    "publicIdentities": {
      "P2:cu_mon:quan_loc:6": [
        "cu_mon",
        "quan_loc",
        [],
        "unfavourable"
      ],
      "P2:thien_phu:phuc_duc:4": [
        "thien_phu",
        "phuc_duc",
        [],
        "unfavourable"
      ],
      "P2:thai_duong:phuc_duc:7": [
        "thai_duong",
        "phuc_duc",
        [],
        "unfavourable"
      ],
      "P2:cu_mon:phuc_duc:5": [
        "cu_mon",
        "phuc_duc",
        [],
        "unfavourable"
      ],
      "P2:thien_co:phuc_duc:5": [
        "thien_co",
        "phuc_duc",
        [],
        "unfavourable"
      ],
      "P2:tu_vi:phuc_duc:3": [
        "tu_vi",
        "phuc_duc",
        [
          "thien_phu"
        ],
        "favourable"
      ],
      "P2:tu_vi:phuc_duc:4": [
        "tu_vi",
        "phuc_duc",
        [
          "thien_tuong"
        ],
        "favourable"
      ],
      "P2:tu_vi:phuc_duc:5": [
        "tu_vi",
        "phuc_duc",
        [],
        "unfavourable"
      ],
      "P2:thien_co:phuc_duc:6": [
        "thien_co",
        "phuc_duc",
        [
          "thai_am"
        ],
        "favourable"
      ],
      "P2:vu_khuc:phuc_duc:3": [
        "vu_khuc",
        "phuc_duc",
        [
          "that_sat"
        ],
        "unfavourable"
      ],
      "P2:vu_khuc:phuc_duc:4": [
        "vu_khuc",
        "phuc_duc",
        [
          "tham_lang"
        ],
        "favourable"
      ],
      "P2:thien_dong:phuc_duc:4": [
        "thien_dong",
        "phuc_duc",
        [
          "cu_mon"
        ],
        "unfavourable"
      ],
      "P2:liem_trinh:phuc_duc:6": [
        "liem_trinh",
        "phuc_duc",
        [
          "thien_tuong"
        ],
        "favourable"
      ],
      "P2:liem_trinh:phuc_duc:7": [
        "liem_trinh",
        "phuc_duc",
        [
          "thien_phu"
        ],
        "favourable"
      ],
      "P2:thien_phu:phuc_duc:5": [
        "thien_phu",
        "phuc_duc",
        [
          "tu_vi"
        ],
        "favourable"
      ],
      "P2:that_sat:phuc_duc:2": [
        "that_sat",
        "phuc_duc",
        [
          "tu_vi"
        ],
        "mixed"
      ],
      "P2:thai_am:tai_bach:7": [
        "thai_am",
        "tai_bach",
        [],
        "favourable"
      ],
      "P2:thai_duong:tai_bach:4": [
        "thai_duong",
        "tai_bach",
        [],
        "favourable"
      ],
      "P2:thien_phu:tai_bach:6": [
        "thien_phu",
        "tai_bach",
        [
          "liem_trinh"
        ],
        "favourable"
      ],
      "P2:tu_vi:quan_loc:5": [
        "tu_vi",
        "quan_loc",
        [],
        "favourable"
      ],
      "P2:pha_quan:quan_loc:8": [
        "pha_quan",
        "quan_loc",
        [
          "vu_khuc"
        ],
        "favourable"
      ],
      "P2:tu_vi:thien_di:3": [
        "tu_vi",
        "thien_di",
        [
          "pha_quan"
        ],
        "mixed"
      ],
      "P2:thai_duong:thien_di:3": [
        "thai_duong",
        "thien_di",
        [
          "cu_mon"
        ],
        "unfavourable"
      ],
      "P2:vu_khuc:thien_di:3": [
        "vu_khuc",
        "thien_di",
        [
          "tham_lang"
        ],
        "favourable"
      ],
      "P2:thai_am:thien_di:2": [
        "thai_am",
        "thien_di",
        [
          "thai_duong"
        ],
        "favourable"
      ],
      "P2:thien_tuong:thien_di:3": [
        "thien_tuong",
        "thien_di",
        [
          "tu_vi"
        ],
        "favourable"
      ],
      "P2:that_sat:thien_di:7": [
        "that_sat",
        "thien_di",
        [
          "vu_khuc"
        ],
        "favourable"
      ],
      "P2:tu_vi:dien_trach:3": [
        "tu_vi",
        "dien_trach",
        [
          "pha_quan"
        ],
        "unfavourable"
      ],
      "P2:thien_co:dien_trach:4": [
        "thien_co",
        "dien_trach",
        [
          "thien_luong"
        ],
        "favourable"
      ],
      "P2:thien_co:dien_trach:5": [
        "thien_co",
        "dien_trach",
        [
          "thai_am"
        ],
        "favourable"
      ],
      "P2:thai_duong:dien_trach:2": [
        "thai_duong",
        "dien_trach",
        [
          "cu_mon"
        ],
        "mixed"
      ],
      "P2:pha_quan:dien_trach:2": [
        "pha_quan",
        "dien_trach",
        [
          "liem_trinh"
        ],
        "mixed"
      ],
      "P2:thien_co:huynh_de:3": [
        "thien_co",
        "huynh_de",
        [
          "thien_luong"
        ],
        "neutral"
      ],
      "P2:thai_duong:huynh_de:2": [
        "thai_duong",
        "huynh_de",
        [
          "thai_am"
        ],
        "neutral"
      ],
      "P2:thien_phu:huynh_de:3": [
        "thien_phu",
        "huynh_de",
        [
          "liem_trinh"
        ],
        "neutral"
      ],
      "P2:thai_am:huynh_de:2": [
        "thai_am",
        "huynh_de",
        [
          "thai_duong"
        ],
        "neutral"
      ],
      "P2:thien_tuong:huynh_de:3": [
        "thien_tuong",
        "huynh_de",
        [
          "tu_vi"
        ],
        "neutral"
      ],
      "P2:thien_co:tu_tuc:8": [
        "thien_co",
        "tu_tuc",
        [
          "cu_mon"
        ],
        "neutral"
      ],
      "P2:tham_lang:tu_tuc:3": [
        "tham_lang",
        "tu_tuc",
        [
          "vu_khuc"
        ],
        "mixed"
      ],
      "P2:thai_duong:tu_tuc:2": [
        "thai_duong",
        "tu_tuc",
        [
          "cu_mon"
        ],
        "neutral"
      ],
      "P2:thien_dong:tu_tuc:3": [
        "thien_dong",
        "tu_tuc",
        [
          "cu_mon"
        ],
        "neutral"
      ],
      "P2:thai_am:no_boc:4": [
        "thai_am",
        "no_boc",
        [
          "thien_dong"
        ],
        "favourable"
      ],
      "P2:liem_trinh:no_boc:2": [
        "liem_trinh",
        "no_boc",
        [
          "that_sat"
        ],
        "unfavourable"
      ],
      "P2:that_sat:no_boc:2": [
        "that_sat",
        "no_boc",
        [
          "vu_khuc"
        ],
        "unfavourable"
      ],
      "P2:thien_tuong:tat_ach:2": [
        "thien_tuong",
        "tat_ach",
        [
          "tu_vi"
        ],
        "favourable"
      ],
      "P2:tu_vi:phu_mau:2": [
        "tu_vi",
        "phu_mau",
        [
          "thien_phu"
        ],
        "favourable"
      ],
      "P2:pha_quan:phu_mau:3": [
        "pha_quan",
        "phu_mau",
        [
          "tu_vi"
        ],
        "favourable"
      ],
      "P2:liem_trinh:phu_mau:3": [
        "liem_trinh",
        "phu_mau",
        [
          "pha_quan"
        ],
        "unfavourable"
      ]
    },
    "definitions": {
      "P2:cu_mon:quan_loc:6": "f6d9f939a110cb342a012703dcefb629f7e77138fa98a888da9e58ac5d680b42",
      "P2:thien_phu:phuc_duc:4": "e62b89594d3cdb2c48c12138eb67ba53aa9cd681e35cdd6ebbcaa1ee1b1710ee",
      "P2:thai_duong:phuc_duc:7": "0d838d79fe919b93f70c4c80f55a6808031f080e9c6fb6c0148250028cf9516e",
      "P2:cu_mon:phuc_duc:5": "6227a38cf1ca6d11f90de72ce1c3810638865e8ffd9633ebee3ef49741903835",
      "P2:thien_co:phuc_duc:5": "5af2cfdb92a480030793f0c20af1f224dd60fa3d7859f52afacd9350303e4710",
      "P2:tu_vi:phuc_duc:3": "684a74ea5b80fc170c62d0d42c690f5a68e3ef4c2ebbc2a222801e32ecaf5f0e",
      "P2:tu_vi:phuc_duc:4": "b3cf6aa20dd303c51b209b2971d5e875e2aea6af8ba7ee6ccc78f15e613f8b91",
      "P2:tu_vi:phuc_duc:5": "d79e100c71fdb8a20191be522d92a4d76f6df3b271fbbe1603cf7dc0039a3a8f",
      "P2:thien_co:phuc_duc:6": "7919e56f07ccc161a4c989c074fc7a9c6bcaed3d7093776b7204ddd9bdc51656",
      "P2:vu_khuc:phuc_duc:3": "ed352cd9a3dcbea4a4f7f20a84b4f8ce4f93e7e3e23d584117de5740a1df9da5",
      "P2:vu_khuc:phuc_duc:4": "91bc0ee1a559264fff9680d2552cbb8ee44ca060bdc56cd99d507e2a3fe9cc26",
      "P2:thien_dong:phuc_duc:4": "cf41f113eb3e265702eb1be9076f3dccacab9a802a25e815fed1d8b073b69384",
      "P2:liem_trinh:phuc_duc:6": "a1ac67bcfaf50667fd19ea6b6d49958de0ee61e9b20bd9fd6d8594b5f11a29d4",
      "P2:liem_trinh:phuc_duc:7": "ca91602c4620cab62aa77d0f24aa001367b6e4c3b87862bda02a75f3bc1f5838",
      "P2:thien_phu:phuc_duc:5": "bc51667bad5f8ee2e1ed039b9f01be8176eba7b01c676d9ea144b8a355edc2cf",
      "P2:that_sat:phuc_duc:2": "ce9af4b2f0cc571ca5a3d3e48930d6714def6597cf6ec1320b2937c430f88510",
      "P2:thai_am:tai_bach:7": "27521e1218667c49aabd7233ba8e4a6e79e2f30f5ebb354a90b79c93c6db6d41",
      "P2:thai_duong:tai_bach:4": "a568c63c1c7cbf8b3b4379f973a0d97c677cda2c7931e4eb0906c103a4dd8639",
      "P2:thien_phu:tai_bach:6": "ab1563be276448cd6d3b4bd14c712878668b80d81c24b19e8e953db34c9af84c",
      "P2:tu_vi:quan_loc:5": "bdbc083c0c063ac3f02bc1cfa0e1e1cc5aea3cd762ece0f70850765591cdb367",
      "P2:pha_quan:quan_loc:8": "126043f3ab6d64069f2e60f530640006c27d3c92743f8d0202fa144e7e054ad7",
      "P2:tu_vi:thien_di:3": "6afef26c52b2e179030dea2525ab9e18ebe13d7603e6bba5e3371cc1ebb126b3",
      "P2:thai_duong:thien_di:3": "8e850e7724a5e025d8af63190461e709f403e038fe49813baecbed9bbcf425f8",
      "P2:vu_khuc:thien_di:3": "ba1526bb3191d9f8f7865047a21e59b07c3aeccb06b2a29699de73219139835c",
      "P2:thai_am:thien_di:2": "03f2a617561e59db59ef4c0e32f1c51c7a64192587ed4eaadd127f26c1ae2f2c",
      "P2:thien_tuong:thien_di:3": "e3b834693f8045dec940df49ef9a7648e0ee17a77a9670191c5bb63cdd1051bb",
      "P2:that_sat:thien_di:7": "d3d4f42342dbd00b856318470eb70988012d87c3b1c983eb39115e550a3592b5",
      "P2:tu_vi:dien_trach:3": "d92887da70f1621eb9f691dcda0659f6a99cae0e584972bf527ac458552644fd",
      "P2:thien_co:dien_trach:4": "876ddf0167e4ac1e6489edeb44893ba98ae7cb77cdae4d8f73c0d09682339203",
      "P2:thien_co:dien_trach:5": "7947420990a1c151dca003a566a0477da28f690fec3facfe716a1c6707215843",
      "P2:thai_duong:dien_trach:2": "bdcee83ed78afb98bd3d4fea80c947c56eb73fa24b3c5bb7d8fe434347a54055",
      "P2:pha_quan:dien_trach:2": "d5d472015bd424559d615b3ce49c3e88360e9c76ae6c64445af1179e8ff94984",
      "P2:thien_co:huynh_de:3": "e349e2a3e84b6e43d304d8babc7ee9a44a8f252aad72e1b1967f70c7849a7a44",
      "P2:thai_duong:huynh_de:2": "4fc3c75a2643407c43c6ee46dc78c2a51260f10762e03ef797538016b8e44ed5",
      "P2:thien_phu:huynh_de:3": "f4847b8da58f0e09d532b65f70f0ed050d7c8ede580f1b58fac47b2aa3ff2325",
      "P2:thai_am:huynh_de:2": "2e4d8f6faaa9cb0f38a9e95ef2ea28ec1c0a2dca62bac585d99332c4f7c80a4c",
      "P2:thien_tuong:huynh_de:3": "58154745940c767d6343c62a4b0a229bf95a313af2b6b539d369c22796f5e850",
      "P2:thien_co:tu_tuc:8": "fa2cef0773ad25d5794c258d423212317808db08249c4ca6333a654f4d0f4490",
      "P2:tham_lang:tu_tuc:3": "f459c38923f1e13aec5f7f532a9688fb832be0f64f76909e95bc501a7087325c",
      "P2:thai_duong:tu_tuc:2": "d43bab13a97d3b5bc1bc01fcbc434588199f7a312a9fc04b620355d7047201c8",
      "P2:thien_dong:tu_tuc:3": "1c18bc984af2f5f8a3c161b71055516f4ea85cc6b65f95c2373f18d7530018fb",
      "P2:thai_am:no_boc:4": "c5c254b3a1be09eaca0048d9472676fe8d211c4f684c0a75ed82c163d85ff6c4",
      "P2:liem_trinh:no_boc:2": "4ca94ac7cf6d4cd7b3eb51f7e4d7e1e1251e185ee99b7285ca9b5b4e524b4638",
      "P2:that_sat:no_boc:2": "d379797cad20b4647ec291abed47414ab3d4fc1c048cdfa460e3c580add248e9",
      "P2:thien_tuong:tat_ach:2": "dc27fb9c217df3c7b68cda70cd39c013b65109a0672364413bd99866d983ecaa",
      "P2:tu_vi:phu_mau:2": "18958969e49f4eed41c183d809c0f1a688b5dee8c127b4493317894470613a53",
      "P2:pha_quan:phu_mau:3": "44e506faea796f1615e3b867a21ab5e6fbef5f4663d9492c0028d54326107302",
      "P2:liem_trinh:phu_mau:3": "e191b01dc4b45b183e953607ddd3a7c85058d229d3b5460ee34f5b03fdd1fed3"
    },
    "contentDigests": {
      "P2:cu_mon:quan_loc:6": "a16a7732b45bea2e26a85170825a447f46a964443fb193c253ca449625d790f3",
      "P2:thien_phu:phuc_duc:4": "1838f33e742019627d03f12a1985733cd6c962c3a446841637abaacbbac64ddf",
      "P2:thai_duong:phuc_duc:7": "4d55a4b21f998be6210122432e2c17cbdcf826ddc128f423641e582318c7d3a7",
      "P2:cu_mon:phuc_duc:5": "ea6b1b1d3cd71ee8793f300e9da1f7c61ba2e548d14f8f5ae33d41bee293cd88",
      "P2:thien_co:phuc_duc:5": "3b189f2d0cbe7a605cf512bcbe5f7f8e923e76646dfd463fed1361894608f4e9",
      "P2:tu_vi:phuc_duc:3": "eda14b65690cabfcd28b0c254221ef023733fcc23a89b380bcbdeed34ecc69fd",
      "P2:tu_vi:phuc_duc:4": "c3676da49cc3ae050a2347c0c9c3bbeab329f013f12220e8cb9873fab1261e9c",
      "P2:tu_vi:phuc_duc:5": "0ae7a87de129f238aa299a3f5175849c8a2350b469408e0656273978caca13c4",
      "P2:thien_co:phuc_duc:6": "297045d13594a27c7cbc0bd5b241457f9367bb428536db38b0030a2aeaf4b9f8",
      "P2:vu_khuc:phuc_duc:3": "9a7a6dccb462754aac23c06af48104c473ff4044b1861f260f6af205e1813b9f",
      "P2:vu_khuc:phuc_duc:4": "5f7c3e5caab9c2a15c82d9dbaa353e035aba2115268a0259b9ce53ff04182a77",
      "P2:thien_dong:phuc_duc:4": "176fe5d8c534039c22eaa42d2c085adfad930c8b4de02e79babc2e1d9496f25c",
      "P2:liem_trinh:phuc_duc:6": "39747499e3d3961691e9c182ac3a33b0d0fc9a654be6a6db867cc784aa0b3e50",
      "P2:liem_trinh:phuc_duc:7": "2e4b519477592046a794e3bfaf77e73457ec2025e1ce77208a5a9357a8021803",
      "P2:thien_phu:phuc_duc:5": "bd611489ceac84e20c577a66f9bfc833ceb240a06904785e3abc08b5419dd993",
      "P2:that_sat:phuc_duc:2": "5179e1051049cc367ef1481f7dde0e9973f8d3aa554d72071e274766c05d5dc2",
      "P2:thai_am:tai_bach:7": "4e3063a5fa1b7744b67cedbc4e753890ce7fc5362c0b8cda86708d55c2f31b8b",
      "P2:thai_duong:tai_bach:4": "33b40583a304cdb9f77e2d2a9c2151c84863c886714b1189be10431f44616c9d",
      "P2:thien_phu:tai_bach:6": "c132730039e46ecaa43988d2383146b26cac39c9aca073e1f0a4ea6b3f2790ef",
      "P2:tu_vi:quan_loc:5": "eb169c586abee7f29b360c8abe4860d0e7852332dfb6259e5df83f2187206f87",
      "P2:pha_quan:quan_loc:8": "a51931aa6c22c446492efb5e6fddd8fc7322ee40a660e16543f63a5f96c614e3",
      "P2:tu_vi:thien_di:3": "d91f745a0d2e7456804cf8c8d12b92ceefdd949ef31ac9d339934fddb6efc594",
      "P2:thai_duong:thien_di:3": "2e934fea9b4a1be8a038a270e94933001cbec782818abf670ad33d6cff900290",
      "P2:vu_khuc:thien_di:3": "f5d2589121728c794097433eb3f40ab2a48e9f6d6ae0b3246b0c1056a40c5e2d",
      "P2:thai_am:thien_di:2": "784b9fd963366d7a5119d3dbaa6d107021c15063bfaed72f508f4f990322e37d",
      "P2:thien_tuong:thien_di:3": "2781e2daba25f4892bf3c408217d797061e1a1ac0359b809721e7f8785cb3a50",
      "P2:that_sat:thien_di:7": "d0cad0bbf8508b84db528789faa6c2ae87e38bc1b2b609d6ee4f443dd9dc7b1e",
      "P2:tu_vi:dien_trach:3": "33097e5f4486304ed3a2ada8f74631ea89f10ff19e18f60867685df221461056",
      "P2:thien_co:dien_trach:4": "d17be0814b2709c80ba211854130fa67816b51cbce11de5f4e83eae5b1238923",
      "P2:thien_co:dien_trach:5": "764f0f973e26808cf5a2235bfdfb14729217add7f3c3db679c323c56177014e6",
      "P2:thai_duong:dien_trach:2": "3dcbaa647ea43c3796a909be85a40f0cc3ea81833f7b7faa3816ee83ef63a92b",
      "P2:pha_quan:dien_trach:2": "a8123426e4256b27a169f060fad2867d03f2c9b6c4a159834650e65fda0812a3",
      "P2:thien_co:huynh_de:3": "264401c2d10e6a07db09364b1f086d04b974f3e63ba0b7fab7b6cd09804ee860",
      "P2:thai_duong:huynh_de:2": "5775f0bbbe27c5326db23e3e70ea0112ae8be19958041c417e57e375764d30f4",
      "P2:thien_phu:huynh_de:3": "78bc896fddfb57771d1b248c256aa71a2ffe9d0f530fb5082c5381bc792b2a2a",
      "P2:thai_am:huynh_de:2": "65d72054518d8cc8c815e1e0cb705bfe9fa9ddcf480629e41496de4722c2503f",
      "P2:thien_tuong:huynh_de:3": "5372883e06b72c73e02bb3027f8cc6179c63d6eb7f6c8de6bbdbd123f8734e39",
      "P2:thien_co:tu_tuc:8": "b9dedb4341d0bd361ab442028fc292819a587e022663d6db1f8c7b0b47f2583f",
      "P2:tham_lang:tu_tuc:3": "8fed5190b7ff2b100bbc7cd4a284f2c3d57c58f3ac5b63e828488ab17bfa1682",
      "P2:thai_duong:tu_tuc:2": "6382ccbb4e126f052aabbf90ef0a30952c6495783991088c51934c606d3cd78e",
      "P2:thien_dong:tu_tuc:3": "7c7317f1a993f7494790747e056494b74e9aeee2c8f0746f8e1249d05346a386",
      "P2:thai_am:no_boc:4": "3ecf49eb0f2ec6506a50c9925900fa870f6758e524b1c543d39cad5f4942e03c",
      "P2:liem_trinh:no_boc:2": "31497074402452a282444cd34ad6479a2dacc0b0093fa840922d56ae574f795b",
      "P2:that_sat:no_boc:2": "2852177f7f42c1bda9177508b8c61783b5afd653fc9f873ef215d4a66c7fd787",
      "P2:thien_tuong:tat_ach:2": "995437753ceac0319edf81637c3c5e1d8904c9cc24682097eb5bd1b5c1dd74c1",
      "P2:tu_vi:phu_mau:2": "08a4517d3bb4baf4969cde7975ff8c0d4951bac8b3725957db5faf513fe93385",
      "P2:pha_quan:phu_mau:3": "18c31aacfcb8241c0c0d11ddda189d1364ab3f274207154b0839a7eb480f52a9",
      "P2:liem_trinh:phu_mau:3": "4cbe5e1cfb645bb77b354d6269c0d687c63806077bf1b19a36ed2320e211a71c"
    }
  },
  {
    "cohortId": "major-p13e2-4pal",
    "cohort": "docs/engineering/release-preparation/major-p13e2-4pal/candidates.authored.json",
    "units": "docs/knowledge/research/v3-p2-major-p13e2-4pal/units.json",
    "sourceFamily": "MAJOR_CT13_EXPLICIT",
    "unitIds": [
      "P2:tu_vi:tu_tuc:2",
      "P2:tu_vi:tu_tuc:3",
      "P2:tu_vi:tu_tuc:4",
      "P2:vu_khuc:tu_tuc:4",
      "P2:thien_dong:tu_tuc:4",
      "P2:thien_dong:tu_tuc:5",
      "P2:thien_dong:tu_tuc:6",
      "P2:thien_dong:tu_tuc:7",
      "P2:thai_am:tu_tuc:3",
      "P2:thai_am:tu_tuc:4",
      "P2:tham_lang:tu_tuc:4",
      "P2:cu_mon:tu_tuc:3",
      "P2:thien_tuong:tu_tuc:2",
      "P2:thien_tuong:tu_tuc:3",
      "P2:thien_luong:tu_tuc:3",
      "P2:thien_phu:tu_tuc:5",
      "P2:thai_duong:phuc_duc:8",
      "P2:vu_khuc:phuc_duc:5",
      "P2:vu_khuc:phuc_duc:6",
      "P2:vu_khuc:phuc_duc:7",
      "P2:liem_trinh:phuc_duc:8",
      "P2:thien_phu:phuc_duc:6",
      "P2:thai_am:phuc_duc:3",
      "P2:cu_mon:phuc_duc:6",
      "P2:that_sat:phuc_duc:3",
      "P2:that_sat:phuc_duc:4",
      "P2:that_sat:phuc_duc:5",
      "P2:pha_quan:phuc_duc:3",
      "P2:tu_vi:dien_trach:4",
      "P2:thai_duong:dien_trach:3",
      "P2:vu_khuc:dien_trach:4",
      "P2:vu_khuc:dien_trach:5",
      "P2:vu_khuc:dien_trach:6",
      "P2:thien_dong:dien_trach:2",
      "P2:thien_dong:dien_trach:3",
      "P2:liem_trinh:dien_trach:4",
      "P2:liem_trinh:dien_trach:5",
      "P2:thien_phu:dien_trach:4",
      "P2:thien_phu:dien_trach:5",
      "P2:thai_am:dien_trach:2",
      "P2:tham_lang:dien_trach:4",
      "P2:cu_mon:dien_trach:7",
      "P2:thien_tuong:dien_trach:2",
      "P2:pha_quan:dien_trach:3",
      "P2:tu_vi:thien_di:4",
      "P2:thien_co:thien_di:4",
      "P2:vu_khuc:thien_di:4",
      "P2:that_sat:thien_di:8"
    ],
    "cohortSha256": "0c0ef6ff0535e5b9feebe804151fdaa88f04aaec4efcb313fa156f9ed7743e45",
    "unitsSha256": "4491ffe1d89b739af9d8fa7fe96082de95f71ff1f778c7a76c097d7ac72a8083",
    "publicIdentities": {
      "P2:tu_vi:tu_tuc:2": [
        "tu_vi",
        "tu_tuc",
        [],
        "favourable"
      ],
      "P2:tu_vi:tu_tuc:3": [
        "tu_vi",
        "tu_tuc",
        [
          "thien_phu"
        ],
        "favourable"
      ],
      "P2:tu_vi:tu_tuc:4": [
        "tu_vi",
        "tu_tuc",
        [],
        "unfavourable"
      ],
      "P2:vu_khuc:tu_tuc:4": [
        "vu_khuc",
        "tu_tuc",
        [
          "thien_tuong"
        ],
        "mixed"
      ],
      "P2:thien_dong:tu_tuc:4": [
        "thien_dong",
        "tu_tuc",
        [
          "thai_am"
        ],
        "favourable"
      ],
      "P2:thien_dong:tu_tuc:5": [
        "thien_dong",
        "tu_tuc",
        [
          "thai_am"
        ],
        "unfavourable"
      ],
      "P2:thien_dong:tu_tuc:6": [
        "thien_dong",
        "tu_tuc",
        [
          "thien_luong"
        ],
        "unfavourable"
      ],
      "P2:thien_dong:tu_tuc:7": [
        "thien_dong",
        "tu_tuc",
        [
          "thien_luong"
        ],
        "favourable"
      ],
      "P2:thai_am:tu_tuc:3": [
        "thai_am",
        "tu_tuc",
        [],
        "neutral"
      ],
      "P2:thai_am:tu_tuc:4": [
        "thai_am",
        "tu_tuc",
        [
          "thien_dong"
        ],
        "favourable"
      ],
      "P2:tham_lang:tu_tuc:4": [
        "tham_lang",
        "tu_tuc",
        [
          "tu_vi"
        ],
        "neutral"
      ],
      "P2:cu_mon:tu_tuc:3": [
        "cu_mon",
        "tu_tuc",
        [
          "thai_duong"
        ],
        "favourable"
      ],
      "P2:thien_tuong:tu_tuc:2": [
        "thien_tuong",
        "tu_tuc",
        [
          "vu_khuc"
        ],
        "favourable"
      ],
      "P2:thien_tuong:tu_tuc:3": [
        "thien_tuong",
        "tu_tuc",
        [
          "tu_vi"
        ],
        "favourable"
      ],
      "P2:thien_luong:tu_tuc:3": [
        "thien_luong",
        "tu_tuc",
        [
          "thien_dong"
        ],
        "favourable"
      ],
      "P2:thien_phu:tu_tuc:5": [
        "thien_phu",
        "tu_tuc",
        [],
        "mixed"
      ],
      "P2:thai_duong:phuc_duc:8": [
        "thai_duong",
        "phuc_duc",
        [],
        "favourable"
      ],
      "P2:vu_khuc:phuc_duc:5": [
        "vu_khuc",
        "phuc_duc",
        [],
        "unfavourable"
      ],
      "P2:vu_khuc:phuc_duc:6": [
        "vu_khuc",
        "phuc_duc",
        [],
        "favourable"
      ],
      "P2:vu_khuc:phuc_duc:7": [
        "vu_khuc",
        "phuc_duc",
        [],
        "mixed"
      ],
      "P2:liem_trinh:phuc_duc:8": [
        "liem_trinh",
        "phuc_duc",
        [],
        "mixed"
      ],
      "P2:thien_phu:phuc_duc:6": [
        "thien_phu",
        "phuc_duc",
        [
          "liem_trinh"
        ],
        "mixed"
      ],
      "P2:thai_am:phuc_duc:3": [
        "thai_am",
        "phuc_duc",
        [
          "thien_co"
        ],
        "mixed"
      ],
      "P2:cu_mon:phuc_duc:6": [
        "cu_mon",
        "phuc_duc",
        [
          "thien_dong"
        ],
        "favourable"
      ],
      "P2:that_sat:phuc_duc:3": [
        "that_sat",
        "phuc_duc",
        [
          "vu_khuc"
        ],
        "unfavourable"
      ],
      "P2:that_sat:phuc_duc:4": [
        "that_sat",
        "phuc_duc",
        [
          "liem_trinh"
        ],
        "unfavourable"
      ],
      "P2:that_sat:phuc_duc:5": [
        "that_sat",
        "phuc_duc",
        [],
        "unfavourable"
      ],
      "P2:pha_quan:phuc_duc:3": [
        "pha_quan",
        "phuc_duc",
        [
          "tu_vi"
        ],
        "favourable"
      ],
      "P2:tu_vi:dien_trach:4": [
        "tu_vi",
        "dien_trach",
        [
          "thien_tuong"
        ],
        "favourable"
      ],
      "P2:thai_duong:dien_trach:3": [
        "thai_duong",
        "dien_trach",
        [
          "thai_am"
        ],
        "favourable"
      ],
      "P2:vu_khuc:dien_trach:4": [
        "vu_khuc",
        "dien_trach",
        [
          "thien_tuong"
        ],
        "mixed"
      ],
      "P2:vu_khuc:dien_trach:5": [
        "vu_khuc",
        "dien_trach",
        [],
        "favourable"
      ],
      "P2:vu_khuc:dien_trach:6": [
        "vu_khuc",
        "dien_trach",
        [],
        "mixed"
      ],
      "P2:thien_dong:dien_trach:2": [
        "thien_dong",
        "dien_trach",
        [
          "cu_mon"
        ],
        "unfavourable"
      ],
      "P2:thien_dong:dien_trach:3": [
        "thien_dong",
        "dien_trach",
        [
          "thien_luong"
        ],
        "mixed"
      ],
      "P2:liem_trinh:dien_trach:4": [
        "liem_trinh",
        "dien_trach",
        [],
        "unfavourable"
      ],
      "P2:liem_trinh:dien_trach:5": [
        "liem_trinh",
        "dien_trach",
        [
          "tham_lang"
        ],
        "mixed"
      ],
      "P2:thien_phu:dien_trach:4": [
        "thien_phu",
        "dien_trach",
        [
          "liem_trinh"
        ],
        "favourable"
      ],
      "P2:thien_phu:dien_trach:5": [
        "thien_phu",
        "dien_trach",
        [
          "vu_khuc"
        ],
        "favourable"
      ],
      "P2:thai_am:dien_trach:2": [
        "thai_am",
        "dien_trach",
        [
          "thien_dong"
        ],
        "favourable"
      ],
      "P2:tham_lang:dien_trach:4": [
        "tham_lang",
        "dien_trach",
        [
          "liem_trinh"
        ],
        "unfavourable"
      ],
      "P2:cu_mon:dien_trach:7": [
        "cu_mon",
        "dien_trach",
        [
          "thai_duong"
        ],
        "mixed"
      ],
      "P2:thien_tuong:dien_trach:2": [
        "thien_tuong",
        "dien_trach",
        [
          "vu_khuc"
        ],
        "unfavourable"
      ],
      "P2:pha_quan:dien_trach:3": [
        "pha_quan",
        "dien_trach",
        [
          "tu_vi"
        ],
        "favourable"
      ],
      "P2:tu_vi:thien_di:4": [
        "tu_vi",
        "thien_di",
        [],
        "favourable"
      ],
      "P2:thien_co:thien_di:4": [
        "thien_co",
        "thien_di",
        [
          "cu_mon"
        ],
        "favourable"
      ],
      "P2:vu_khuc:thien_di:4": [
        "vu_khuc",
        "thien_di",
        [],
        "mixed"
      ],
      "P2:that_sat:thien_di:8": [
        "that_sat",
        "thien_di",
        [
          "liem_trinh"
        ],
        "favourable"
      ]
    },
    "definitions": {
      "P2:tu_vi:tu_tuc:2": "f7b70c3f331104aeb67f1969eaef4de703779ccc0a053c3cb3f0940191209231",
      "P2:tu_vi:tu_tuc:3": "dbd9b6c355cd12032e0d0fe053c988956abb1e1654afb60cb5f64aaa30ae4f65",
      "P2:tu_vi:tu_tuc:4": "53fefda8a6ed2e75d90a7af3c05cf198ab1869f3212d660b5853492cbfab3f16",
      "P2:vu_khuc:tu_tuc:4": "8c19be16aca7fcbf42e637683d43f8b1007b6bd57ee091f9fb91a4194606ee5a",
      "P2:thien_dong:tu_tuc:4": "7ebddc851705d607aefa8bf12c3ae826b8af6563162a3f539ed80d65dcbbbf85",
      "P2:thien_dong:tu_tuc:5": "cc3cd69390c4de872ceace88707f3767edfda7d8b3c718c7ca848d83a1e669c9",
      "P2:thien_dong:tu_tuc:6": "a0cd789b8959f9b383de57697d40eed3f8089230cc6bffb577c6543f6270d33d",
      "P2:thien_dong:tu_tuc:7": "60b0fcd737b137a201e708860c3739fe2104d99d6d2d95eae4d4b506e71672a8",
      "P2:thai_am:tu_tuc:3": "f4c4a10296a2657bbf3646e5b6e19b2c74a4dc0f2e84254d6a8a3a21bb2237d7",
      "P2:thai_am:tu_tuc:4": "fcc67a5d4d0107fb8cb8ca4a8f841702e75d3322b0ac0dabfe68e13aa6f6b437",
      "P2:tham_lang:tu_tuc:4": "3edafcb5025bf9aece30de087188e7aff88274d618247f200d03d0b933d272a7",
      "P2:cu_mon:tu_tuc:3": "00a6c1a8fe2af5d1ca08b36403e25a12ca3bf7f453c031a7715a0f6d736f938d",
      "P2:thien_tuong:tu_tuc:2": "9706e93ea4af38a83884f59211e7bb61c8a2a85a37c25ce9911861710b62caf2",
      "P2:thien_tuong:tu_tuc:3": "0d1ee6b6895c77c9ad7b1338646193d9ba8eba2b87e89453b62003571b65d34b",
      "P2:thien_luong:tu_tuc:3": "293156ae50413d8ca49a1c9b978af63c181118831294a2556caeaad1458d6df6",
      "P2:thien_phu:tu_tuc:5": "2e745f9d3758892938d79e7798a985aa3e0a7765fc9d9d3b1020c7fe27502281",
      "P2:thai_duong:phuc_duc:8": "e3a0d033ef352446004f10b5c09fbb7e9bb2705ef449eb5853e574661f44e241",
      "P2:vu_khuc:phuc_duc:5": "ad0ecd50f74137ca0a1b58fc2989c3376effcf721c6edfbe509ffa5f063a24f8",
      "P2:vu_khuc:phuc_duc:6": "ab6e94ed4bdbb580059bcea091cfdea7c0d6d3d0e6d533bdb547824772f17444",
      "P2:vu_khuc:phuc_duc:7": "51c89ad569cdb91d80cdd07ee6314a27d48c5841ab6fe9f644b572f7a0f235cb",
      "P2:liem_trinh:phuc_duc:8": "a211b33de811e98456ade009c9bb33a037ec2da5af1fcdfbeb1f14d4536ffb95",
      "P2:thien_phu:phuc_duc:6": "12e1033c5ca0702c67feba2b10466c718be6761e8fb6c3d59a3ac9177dfa31d7",
      "P2:thai_am:phuc_duc:3": "213d6064368f197dc5fc8802be49d1711759c8d5116387fdb0c2c8dad0bb2630",
      "P2:cu_mon:phuc_duc:6": "3738b0941b994d19bf8b53bca9637502cd7e0fa88a2cc27a0cb735b8efa5a969",
      "P2:that_sat:phuc_duc:3": "3f271591ee29e65cbe8a14a0aa537d112cd54bc56710286356db086b06fadfeb",
      "P2:that_sat:phuc_duc:4": "72c7937f705329b5ace5016620899cfe835b6589ee0e8c744878f90e2ea408c3",
      "P2:that_sat:phuc_duc:5": "909b3607c3cb0bf6713c8d5d01a3592ce012ca5961e5692a1eb53451f95a57b1",
      "P2:pha_quan:phuc_duc:3": "ca5dcf73dcc795a28ff2f0bb67915fde927b1bdcd41acb69b2d134662f5eb0b5",
      "P2:tu_vi:dien_trach:4": "16cbd59858e50ebde3651770bf2b8af1a7aa0b323584840aa62f95165c1f2c45",
      "P2:thai_duong:dien_trach:3": "eb1e4965fe3855bd188f34dd34ad295e5f3e436681587a206ab70dcd60b11cfc",
      "P2:vu_khuc:dien_trach:4": "fa9dd6e1d4d5fccba5e0b414fd0a5db6ec38760969276b0f5f2a141bdb22a7ab",
      "P2:vu_khuc:dien_trach:5": "0dac98bf4211a160433bb7ddf26361ca519faed312c2669e526cecb4f3d12549",
      "P2:vu_khuc:dien_trach:6": "68889b1552c03825361b5421844ec828080b90489754fdfd9f49915b2f65838e",
      "P2:thien_dong:dien_trach:2": "64e30cbc77d5fca1a3d7066cb01bf4e94a9fa33f8a5ded3edefbebe1099f5ea2",
      "P2:thien_dong:dien_trach:3": "b8a19a6ef855a993f58d7f7a00761fd14fc4d53b39ed770c2fd189cda30ab8b8",
      "P2:liem_trinh:dien_trach:4": "9a10e77397a4a3312f9804d5015a1a9e7d5878435c858659b1008f132e4d364a",
      "P2:liem_trinh:dien_trach:5": "2d4bbe2d71244a9a0c5caaf197856ff54010ee9b33761e51bcb6b2ea2f044b85",
      "P2:thien_phu:dien_trach:4": "f4234a9e142c9fb60a36d29fc89c0050484e1f778c6443932b3caaabb09877c6",
      "P2:thien_phu:dien_trach:5": "7587f96fd01493a805450bb8e16d5fd6dc6acf958877a7d428dbf1b6c750fc8e",
      "P2:thai_am:dien_trach:2": "14e39e705a0327a693c8b752c54b6f6a5af8352f17ad5b816298c6f7be7d84a3",
      "P2:tham_lang:dien_trach:4": "ab5137adb0d5ecbdd50b09cc2c8bc00d0e9e6d02bbc9553b099d95715db66a72",
      "P2:cu_mon:dien_trach:7": "b2a7659c4a5aa3f5154ac50ebabca251e3851e6d48a2fc9cb9f6c0e9375cc03d",
      "P2:thien_tuong:dien_trach:2": "3672939ebe3d8cc0e26ad76c583e30ca69a12ff39b267853d8518bd21bcf85b5",
      "P2:pha_quan:dien_trach:3": "fd1e11dbdfc87d045d4911029f06deca1b12c4d5f8a2bcbea48b3d1c88c917b8",
      "P2:tu_vi:thien_di:4": "f8c85ed13e7af5d449ce4c5f28d0f76bbab1ce59623b54b5a29746d770b22089",
      "P2:thien_co:thien_di:4": "ab7103d9cb4f387fd776c01cc24ecacd05f72f3a06b9933df9271688d8566cca",
      "P2:vu_khuc:thien_di:4": "0f98b2f14b2bf6030172382dcc37131c91b7bb324bc563877ca355e61856b70b",
      "P2:that_sat:thien_di:8": "fbe2cb8749979df09628ea72650d324e546ab508e89e1e404528e6eec880d08c"
    },
    "contentDigests": {
      "P2:tu_vi:tu_tuc:2": "69f72cfbe75aa2929e59bbe3e2a5747eaae15c14e5004ab03e01e95cefcc0986",
      "P2:tu_vi:tu_tuc:3": "d959221966d377b11460587014ce1f49f7650635b228bfab334582c89333d1ed",
      "P2:tu_vi:tu_tuc:4": "dd3f82878cdfbe2a39da45030e7096b686d4c83d91458d0062aeccc2a483f709",
      "P2:vu_khuc:tu_tuc:4": "54aec6cbf562053c02bab9e8d4a521eae55d6c3b399107679e7f536f2849a242",
      "P2:thien_dong:tu_tuc:4": "42b27eefd66f693ff0d1654f3b424484c120844455fcf5c2e840e93f0c6d04ed",
      "P2:thien_dong:tu_tuc:5": "49a8db0ab1eaa4a3aa7f31eab8bed12ccc6f40eb9fa128be99a78c1f55e3e6d1",
      "P2:thien_dong:tu_tuc:6": "1ea6d8fc4997307886b3cdce4fef65c8fd6737c252874bd82d3020c669998fdf",
      "P2:thien_dong:tu_tuc:7": "39973d195936219c24620704abdd1b1c4e47793d3f105b4fd1b863bf8105920b",
      "P2:thai_am:tu_tuc:3": "1bf68623b4b3dc60beea0e26d6b02d45472079efed701a0eef2409485d3a11c4",
      "P2:thai_am:tu_tuc:4": "c0e955c63d6861cfdaf516525d3c1392ce23129c8613b56b8b6b29dcf9b56bf2",
      "P2:tham_lang:tu_tuc:4": "1d8f56ec154d930526ef534d2a64236e27f87a823ba1cdf0537680ff0b402a6c",
      "P2:cu_mon:tu_tuc:3": "1cc05d32967d06ec939384f002768560d04c698c8b05105febdca163aef4f3db",
      "P2:thien_tuong:tu_tuc:2": "460094753f083df7f267e276dabdcef20a31a446004886b42ed9854d193b12bb",
      "P2:thien_tuong:tu_tuc:3": "dfca4f8a25a7ff896d2b1e246467423c387db0e220c897b0a42b611440d54278",
      "P2:thien_luong:tu_tuc:3": "dfc35055dc22d5d8861059df3ac49533110ffa1ebce62d6c145abbcedf420368",
      "P2:thien_phu:tu_tuc:5": "718e97767d5ece6a888e62375fe49badf072dabbef3115e5ecc0f5c6be3ed489",
      "P2:thai_duong:phuc_duc:8": "8ebf11b51b521b0c88c851d0a4d9e32ce6d7b45674538aa54dafd3070bac7dba",
      "P2:vu_khuc:phuc_duc:5": "e5c2fa47c8181755cb5711648d0c17ed8d1cb58d0b2b74d613997bb9c5b50d4e",
      "P2:vu_khuc:phuc_duc:6": "59e74e1e7de1d6dad19fee0f8eec91d197c2f80f74f0c001b62249627bfc1e48",
      "P2:vu_khuc:phuc_duc:7": "477ab9acd72124dfa86442a8b689c72e2c697d7fce4cd0179ce9c43ec0c1992f",
      "P2:liem_trinh:phuc_duc:8": "36be95d8e4379ff164c1100076a26a69e3ccf57de5294b13c21b5b427f07a4b8",
      "P2:thien_phu:phuc_duc:6": "5d8966aa1a72df985d949d7aafe85222919f319af1e639dcdc99c2997126742d",
      "P2:thai_am:phuc_duc:3": "d3171fab2cebe355fd62aa193be4a3e2c84e7870ec4d7027cb8a4bf9da71b467",
      "P2:cu_mon:phuc_duc:6": "94e80b021037e7d0fafe9722ab9f5d8b19146767a58858430c24ee8d4dbfb301",
      "P2:that_sat:phuc_duc:3": "d0679da8b9742a180e67a3c2c23376c7304527d2da949bbed5a674d3dca35f34",
      "P2:that_sat:phuc_duc:4": "e5cdd29015fa95143cb7467174f44a7aa7d0a2858b86181dd8acff3b1bbc0871",
      "P2:that_sat:phuc_duc:5": "15df8915b7c07c797e0e4d918c1f3e213353f6919664d51ccc58b616bc4e7a30",
      "P2:pha_quan:phuc_duc:3": "8444cb27def1f439d4cf00821123990eeeae9723f8ad9cfaf6cfcc3b0dcb561a",
      "P2:tu_vi:dien_trach:4": "f5a428a11cdc1b474623726df24deda15f0d662ddf284963f4a315b7a6e99e50",
      "P2:thai_duong:dien_trach:3": "08261b2a5fefd11214fa33e4c39a7e3cfb4c946fd273bd0543a3814795fe6bd2",
      "P2:vu_khuc:dien_trach:4": "faccb075004829dd555d5cdee29a8a8458096060076f9305642e78b0fbdabf9e",
      "P2:vu_khuc:dien_trach:5": "96ed0aeb13ace7a97185ebfd96f890b48acfe9d553c2221b16da50048d1e680c",
      "P2:vu_khuc:dien_trach:6": "b839a268a6aed22ea73b6f0f814492780372ff23efa8a6e6037f95567a389f46",
      "P2:thien_dong:dien_trach:2": "8d0f30ff82483747909f854cb48d5deada68b12349c851c7ce431f7b10e53860",
      "P2:thien_dong:dien_trach:3": "386ea6fd284f634aded6d181cd03bb6b7819c266c1bb05b2003776fbdc0744d5",
      "P2:liem_trinh:dien_trach:4": "a36deee44905a0a0132e6f113b0abd2b1d911d71db15976e260fbf51182f6e6e",
      "P2:liem_trinh:dien_trach:5": "619b7ed7d7c06d2a2c2eec272c74373432ecc0808ccc684143f2984e4e5d717c",
      "P2:thien_phu:dien_trach:4": "0c28236d6541339aab42f4a7e49cba45b5308cc2a23e8041fd49002be2fe4fb5",
      "P2:thien_phu:dien_trach:5": "9fe75255f22eeeeb6cab34e69a9a937fc0c34be5cb4a5f8279b61b752dd74d52",
      "P2:thai_am:dien_trach:2": "becb97a8072c1694a74d115bc8c00dbcd14d29efa23ea9e2662c7ce760406482",
      "P2:tham_lang:dien_trach:4": "1aacbf7e05ddf4563a7b25ab6c66053a7bfcdab64e4a9f1ddee0a333c559814e",
      "P2:cu_mon:dien_trach:7": "3bb3541e05d166875d16d95b1ba8c3063dac8cc97a78a8c1ec5c13a2ee53622c",
      "P2:thien_tuong:dien_trach:2": "f0cfae129e6f8675517a7d66bcd48bc1e1ae827b4e9f229a1d9feb65cf5e81db",
      "P2:pha_quan:dien_trach:3": "2d8f0a596c65b452e9ea402fd1541882b94c4bf91a45ba3a06a66794fb84a165",
      "P2:tu_vi:thien_di:4": "d8f15807defbe4aec8ec52a6086c0d8c1ef998c06614879cb6c953852ef7fd86",
      "P2:thien_co:thien_di:4": "acf0901fdcd923df346f8db075263b6095bb0dec982f543c11a8f06f2416e313",
      "P2:vu_khuc:thien_di:4": "ddf456ddf48dfbe9870d6481512de789add0acc51a55db2702e7170d9bb8e574",
      "P2:that_sat:thien_di:8": "f75be07c474e437408dc1c723ff204b0e64686a5d9f9aff07bbdff47935f743e"
    }
  }
]);
export const MAJOR_CT13_EXPLICIT_UNIT_IDS = Object.freeze(MAJOR_COMPLETION_COHORTS.filter((c) => c.sourceFamily === 'MAJOR_CT13_EXPLICIT').flatMap((c) => c.unitIds));
export const MAJOR_LEVELC_DERIVED_UNIT_IDS = Object.freeze(MAJOR_COMPLETION_COHORTS.filter((c) => c.sourceFamily === 'MAJOR_LEVEL_C_DERIVED').flatMap((c) => c.unitIds));
export const MAJOR_COMPLETION_UNIT_IDS = Object.freeze(MAJOR_COMPLETION_COHORTS.flatMap((c) => c.unitIds));
export const MAJOR_COMPLETION_PUBLIC_IDENTITIES = Object.freeze(Object.assign({}, ...MAJOR_COMPLETION_COHORTS.map((c) => c.publicIdentities)));
export const MAJOR_COMPLETION_DEFINITIONS = Object.freeze(MAJOR_COMPLETION_COHORTS.flatMap((c) => c.unitIds.map((id) => c.definitions[id])));
export const MAJOR_COMPLETION_CONTENT_DIGESTS = Object.freeze(Object.assign({}, ...MAJOR_COMPLETION_COHORTS.map((c) => c.contentDigests)));
