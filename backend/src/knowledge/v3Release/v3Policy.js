// Additive family base; policy/3 remains the sole publication evaluator.
import {createAiReleaseEvaluator,REASONS} from '../stars/aiReleasePolicy.js';
import {parseStrictJson,splitStrictJsonTopLevelArray} from '../stars/starReleaseGates.js';
import {V3_LIBRARY_ID,V3_PACKET_SCHEMA,V3_RECORD_IDS,V3_UNIT_IDS,P3_FORMATION_UNIT_IDS,V3_LEVELC_POLARITY_CORRECTIONS,recordOf,equal,exact,validPublicContent,servedTexts,requiredRelationProblem,requiredPairPeerOf,splitCellSiblingsOf,tokenOf,unitIdOf,rightsWordingIn} from './v3Content.js';
import {SUPPORTING_LEVELC_DEFINITIONS} from './supportingLevelCCohorts.js';
import {MAJOR_COMPLETION_DEFINITIONS} from './majorCompletionCohorts.js';
import {qaFindingsFor} from './v3Revisions.js';
import {sectionNoticeProblem,j2_604NoticeProblem} from './sectionScopeNotices.js';
// Versioned registry binding of the sole source definition. Editorial revisions cannot change it.
export const V3_DEFINITION_SHA256='1e9cacedb12d34c63a2699390c4ac4ff977f9b0e451db06a628f432302b64ca7';
const DEFINITIONS=Object.freeze(["1e9cacedb12d34c63a2699390c4ac4ff977f9b0e451db06a628f432302b64ca7","a7b064d6f1bb33b1e121fdc4429a7803a004ba8229f372233cef63d5b3dcf64d","b1bfcc2d2c9ac7cd962f9d83df2be7abe167095f06da0003d147d29d2f20f1c9","57e0a72171a958cbe2dc2fcd2ffc5b53a610068e04b2cead9836281429e0d03e",
 // M3 Mệnh wave units in WAVE_UNIT_IDS order. Wave 1a, Phá Quân (menh-pha-quan-1): 04a, 05, 07, 10a, 12, 14.
 "f06046b3f735316c40f6eb44d1c0b9a1751290c0330789c8d19ef0d06a471904","ee503fb6d6bbdab299c1d1409db50e177fb95a9f36800a46745b3e98d06ffdf8",
 "8540095e97b092b63145e54ec9ad4aedcb3829c931a9f3a6b35b0780d72d6fe2","a0d41e1621afa7db3258cf67477256b290cbb78fdbd9991114a69d9a235f973d",
 "0aaaba6531476d46cbde241c8c69b096ff0f5a93fe5515baeb208c0df109600b","055ff78425b447d7898bdfa4a14b7ed45863a71b2c5e4b33f957c82b400c07fb",
 // M3 Mệnh Wave 1a, Vũ Khúc (menh-vu-khuc-1): 03a, 04a.
 "be5b5d0402f9b7da265c6803fbcad62a62e7e7484352f1d0a6123b63ee5ec5d0","820d5d0526b1837f752465ceb22e661da9398baf06b84c92497a3845cad83bd6",
 // M3 Mệnh Wave 1b, Cự Môn (menh-cu-mon-1): 04, 05, 06; Thiên Tướng (menh-thien-tuong-1): 04c.
 "d670f6f58e8b1d4c3376e59e124023a795d4cd0868c9efee8978b096b3084f33","179c4e10dafcef26dd7dc2758e373c96539cb9f783a86db79eeb5d31e53c4c5f",
 "2ac8aa0a6e374d987cba741d24df56b5ddcbffbd630abcf4f813099daf871d6e","56621b1c6ae48fae0e95bb1380162860ffd9d90fa699970496dd2e2a1c874a9e",
 // M3 Mệnh Wave 2b, Liêm Trinh (menh-liem-trinh-1): 08a, 09; Wave 2c, Thái Âm (menh-thai-am-1): 05a, 05b.
 "9e39e086cd3e4ea1409e036bb5185b566dd341db35f1bf94e23fa0348302a56d","49555b1ba6e7b902980d71fbf8d55d874ba05f2205602c51b933f976f92e073d",
 "81366997d539f0f6896744d9c6abfcce3ba9bbdbd92fb92231b06e7fd2f51cc7","d07cf18aedba43255da068ef4f183bafabd4b1b37da8515db89814a4e845cd74",
 // M3 Mệnh Wave 2f, Tử Vi (menh-tu-vi-1): 09, 19b; Thiên Phủ (menh-thien-phu-1): 05, 06a, 06b.
 "1f742aa16b0c98bc78e1e0e8586779ff8470f9e3b0c5b220eae24995a835d6a8","309295bce7e98e53197a40c40bf76db2a4c605744e3de72ab78f2303abc3255d","3fabce91ceaf450cf37ac2f57b0718215ae3a5c82689bb48b4db9bdaaf3c3989","b59769dec4de41cfed5a32608bf45305f8438c8419ecf092ab19246c18e85440","a83351021220bc4b3239aea0473390e9f5a8f1b50b425d3ffd5655c65f07abc0",
 "4b4d46fc6711112231cd50fc8289b1de0005a1193e8f08e0248c891db96e6f08",
 // Served only under the owner-adopted D-8a decision (cohort schema /2): Tham Lang 05a; Thiên Lương 02, 07a; Thất Sát 19.
 "81a269e4e876467086990e6e8660b754058c9fd0a29229143bf34e176c1b1451","048b3b1d012a8a89f3b880f25593f4a9630f3ff9a65c482cb44f1e43a811ba61",
 "95e641b6d7175894b9aebdf1cae051c1d664982c53b8df42851dc75c11ffbe2e","dd384929780d9761aa7e3ee76f5eff61fe52271467927a9b316b481aacb88f71",
 // D-8a cohort 2 (cohort schema /2): Phá Quân 02, 03, 24a; Vũ Khúc 02; Cự Môn 08d; Thiên Tướng 02; Thái Âm 02.
 "7d7320e427bdeaffb57ef080e833420ab774802fa7d2be77827bdf3fcb469fbb","8ee91fe5c8cce9b751fe9d73052bc6023a046f65313f651ac9bfcde6b83632d0",
 "5d6a912130cf1f51f403fe44bcdde2d4a9093a4b90802464b31d5288ef286d0b","b7e7689c87fc9b57d83daa2568c54608ac34ab8fb64403d96e45163792134aba",
 "a7267162a32301cae7798f13d2824248f233196831575e89bc14116df65e37bd","71f1f66cf979df97481e7f070f1b0273866b9d9613efcd67442584d397607ae9",
 "5d2cb67c826811ebac4c6a0e76d07683d91651b52a23017f1c4948286e7b800e",
 // Served only under the owner-adopted D-8 decision (MDC-D8/1#D8-REG, cohort schema /2): Thiên Cơ 03a.
 "1870451185979d35c6d036b336c8f4906d4fa5081c671a593f589b922cc4648e",
 // Served only under the owner-adopted D-8a decision (cohort schema /2): Thất Sát 02.
 "fe7b0d3cbb068024c1087a70cfa913a9617c29f98d523c125e4fc92ab2efc837",
 // Served under dual adoption records (MDC-D1-D6/1#D1 + MDC-D8A/1#D8A-SOLO): Thái Dương 02a.
 "813b34d69a7130e4ed6bb88331657c4b774575bca9c3fea36737b4b9d1f063a3",
 // Ref001 co-host cohort (ref001-cohost-1): pha_quan phu_the 2, tham_lang phuc_duc 3, liem_trinh phuc_duc 5.
 "9c93d4e8e4ce8cbf1004525a68d8f528f8cbb1c0f3cdbcea48c518b13932f790","88e59b8a18dfb790fe404fd8f19dbf4a20118a4fd3a83b9c6db6dc94f51fc392","1d6c63e7a76487e499ae083eaf0316fdc1dd8326bbf35d5a1b2f2f4c48da0c35",
 // One bounded prepared palace registration: Thất Sát / Thiên Di :5. No editorial approval is supplied.
 "747dc7fb497bc3e639efe81e75b57383314281a3ed1edf94a09f9bf6f08ee460",
 // Tài Bạch batch 1 (tai-bach-batch1-cohort), registered WITHHELD in TAI_BACH_BATCH1_UNIT_IDS order. No editorial approval is supplied.
 "1981d2ce5d3917195cc15b86878fc1c47fe5bbf02efbbc50ebfb149ed186178d","4118ef88b315a78be866edc0d9231d88e13569ea68455cb97e0cc7998b8007e8",
 // Quan Lộc batch 1 (quan-loc-batch1-cohort), registered WITHHELD in QUAN_LOC_BATCH1_UNIT_IDS order. No editorial approval is supplied.
 // P2:that_sat:quan_loc:2 is bound to its r2 successor definition (quan-loc-batch2-cohort, CO-1 supporting-star exclusion); the batch-1
 // definition fa5680db4cfec9762419d11849a9788e2c53bd240a33f7cf17ff12167e02a193 it supersedes is no longer a current definition.
 // P2:thai_duong:quan_loc:1 is bound to its r2 successor definition (quan-loc-thai-duong-r2-cohort, CO-1 supporting-star exclusion); the batch-1
 // definition a036ca785e90c034b99209eb3baa28aeebef531e5d4f36e85135d5806362b18e it supersedes is no longer a current definition.
 // P2:tu_vi:quan_loc:1 is bound to its r2 successor definition (quan-loc-tu-vi-r2-cohort, J2:745 reciprocal + MDC-P2SETS/1#P2-HAO/P2-KIAN/P2-KONG + CO-1);
 // the batch-1 definition b52a133ee98833f4b17bdc42c358fc6762fef103b63173d983d0dafbadc6ecd6 it supersedes is no longer a current definition.
 "07f73e5e1f05d5f3e115ce51583c4fa932f01e2a34713510e73c0bfc7d10c482","94d55005486c7a31db8b9f08b1299690ea8a880843fdf0aed2126cea6613ac5d","7c186fc3d91a606e0dad2cdea1281bd6af4972dae2269262266381bbf79986c8","c4d4a232020218e3f04f6a199c11225304c37adf13766e16d402a50a7b46b5ef","8452b6fb59d8988d1bd8a1cbda7047b71453d792f8d68529220a78f534919604","34f3412d4ed8acb94ebf58ada0b9a03fcba06d3595136340d23ceefbfb4d579f","54a69f52768bcbe4cdedb90cbd8175f4d2ac5d24927e11275dcf02b29a37ed73",
 // Tài Bạch batch 2 (tai-bach-batch2-cohort), registered in TAI_BACH_BATCH2_UNIT_IDS order (appended after Quan Lộc batch 1).
 "e1ef02dd1fe4cbde04ef37a05d4735765f8d81fb6a3e8a0140087da22705a592","fbfec9f62d06c481d8d28419419944caa167113f5d7cf731a09b51f2f2c08995",
 "a36f7aa581b6eac6ddab96ac4d997ca4055059b57553cc331a28524959a70b5c","e7d2033771df84854369cd06ecf5f8d5781de97813df7d47c76456a2377cf0ec",
 // Tài Bạch batch 4 (tai-bach-batch4-cohort), in TAI_BACH_BATCH4_UNIT_IDS order.
 "036fa85f45b6ab681bb890d23f60835c7f8d9636c900bf259b4f0093cb2e0344","a415eeb37d68dcb1ebe05a1ad06a38c4d0fe0c5cd04eb3fb9d10f3540cdcc2c5","0f7eda15a9d3eef468d69c3c8bdbbbcc62d80355660915b31843877baafdd45c","145873cff17dfeed974a4a3b6bc2ca007afa75bd1ca5bad226825705903bc662",
 // Tài Bạch batch 5 (tai-bach-batch5-cohort), in TAI_BACH_BATCH5_UNIT_IDS order.
 "83bfee95baa59d12ae506bf7fba1d21a505e4073ef81e29b0230df80d0d70fb7",

 // Thiên Di batch 1 (thien-di-batch1-cohort), in THIEN_DI_BATCH1_UNIT_IDS order.
 "9abb5c50a9598d0662c2b5ea3c48c152ebb702d911145b89f9420f6c65d47081","2e5475e8ba0d52a3713887ce4fd5f8d9fbbd170af78120f4f8b2a4be54f8d6d7","de73e88430b09a8833ffd48347528e1499ee3357d38ba722ba1a9ed2b043bb20","e2f991f65a5d0c0b96b436aaa8b2d35dfddd2d276d905d6a05d6a0f510545c27",
 // Nô Bộc batch 1 (no-boc-batch1-cohort), in NO_BOC_BATCH1_UNIT_IDS order.
 "7a8d73cf2453d3fc10792bad62fe9ab469163154827cc78832a5a73b2bd69023","b6d5b3ecbdd22663aeb46889232c6ba1856daea5484183847b3b54235cb5b076","cd4627653fe73a6e3ad8b3ceb72752eacefdb2fb12afb0f3db418b46512cf8f5","fef93c94b36faa1da949baea964468adc1d520c832957731bdb6492c65b7d684",
 // Phúc Đức batch 1 (phuc-duc-batch1-cohort, palace family), in PHUC_DUC_BATCH1_UNIT_IDS order.
 "93cdd92862cba2a4dabfeb758f3961a5e4c95f484227c5e9a2c838a6206e946e","a297d9272a841b1c42437fdc1ce2346dcf0f7d2d392ce9e227eb42d0a8e26d6f","6e73e81c695fabcfe53e3647083cf4c76f9682fcf7d34382039e29199f37ca94","f2d1e2bf5077d98919035e8a0261a92ff8ffcdd34763586edbd1551a2a3ed21a",
 // Phu Thê batch 1 (phu-the-batch1-cohort, palace family), in PHU_THE_BATCH1_UNIT_IDS order.
 "a8f6f0001785884ac7d978923485a2c7636477c22bec88bf85feff3517a75199","4c3753011264cb8fb24d9f10b508f78a0044e682c68d55ad4685bd1c535f6561","f5c284cd35620a133c00d4f69308271266ad283fb75653b4a77f3c096c168c57","e091221e4d88cc710a79e932e1b5ac53391466b541b1a4b1d342156c34a4ed90",
 // Phúc Đức batch 2 (phuc-duc-batch2-cohort, palace family), in PHUC_DUC_BATCH2_UNIT_IDS order.
 "d8c39e216a6bd3b9f2edc939501b857af1ffb555100a6f572804f3e511e60e56","1507e26ee751cfcf3c873fda0dafdd24159e10f7249eb82c95707e7291c25b90","c987ab208b13f03ea416af70acb9b8740800b6cd813984323146228c38702365","b1bfb878fd260278d19854bd3b78b807640eb65478e97dd999a3a502f0708d78",
 // Điền Trạch batch 1 (dien-trach-batch1-cohort, palace family), in DIEN_TRACH_BATCH1_UNIT_IDS order.
 "f6f3338e7c77ac93c8ab62e8077d8583aff6fd1f0c7f73c31b2403374c315454","9239f9233f21b888af48c0185c9c0330a069ba6aabad704921db72f400d557f8",
 // Tử Tức batch 1 then Phụ Mẫu batch 1 (palace family, OD-H5-SCOPE-01 notice), in TU_TUC_BATCH1_UNIT_IDS / PHU_MAU_BATCH1_UNIT_IDS order.
 "7f657657b32fce2724c1930ad34e49de9ca27b9d4ea5f01c5c3f8ffe655dc0ce","fa662826594ac289a6f4127b293ec5a83ab0dd0f69c57914bbf7748a846ef044","1b88c7be58c182bfcc74ac933307873dcfdc5f4761e6b516c243ab65532b50ed","9f39c99f40f56e4348846a058530f5e1f5c3a9bdcb17e1f5dbf7e6bf557d10de","59781037de2f1962fa0a32465f53a7b299a36cafcc57377d6e6fea904aa155e6","2a2b6e69f3ef782d55274f4172e3c1dfb606c3c85b31a6f939d60444e0f6084e","ef4b50b4e08d00ee333463bd705fd90b8afe67f6117b81250322199b271795be","edd8a134d4c8aab5446e36e5cacdfa890dd941c2865ec40d405054c7d7de51c7","7c494f16a617a3a9370feb71909d167dfebcc45bfb30f2533694de060c111ddd",
 // Điền Trạch batch 3 (dien-trach-batch3-cohort, palace family), in DIEN_TRACH_BATCH3_UNIT_IDS order.
 "e02fcb712678037415e7cbdca4473aa8a85cdc8059be7ddfbe62cca4590ef2cd",
 // Huynh Đệ batch 1 (huynh-de-batch1-cohort, palace family), in HUYNH_DE_BATCH1_UNIT_IDS order.
 "fe9437c8ac7410f0e21b1828f6137c0e62fda99b12030f2ec869e8efa3e23a30","82033a3df50f759c23ed964ddf5121876c18a214356b2ae7e66a1a03e44c2470",
 // Thiên Di batch 2 (thien-di-batch2-cohort), in THIEN_DI_BATCH2_UNIT_IDS order.
 "8803694276fcd5ba8fddb3e7f76441615c6c6685b46d97a85f60cc32e3db0355","bbb24ce0018392e5ebbce014b27e020fa2fe8daf678182bdc6662cae4cfe4145","55ad79d53514caed6352a6f66e83abee81b8d21f30f89d4d500b90e84d326554","bb9c93f3655ace03b223912f8da63f923118342a80d23f329a7f28e4dab183ea",
 // Quan Lộc batch 3 (quan-loc-batch3-cohort, palace family), in QUAN_LOC_BATCH3_UNIT_IDS order.
 "7ee3589b54c8be4344ba8fd39bc972af32b3ede0d39087cb7c79c0900816ab5f","4564f10ace755d1860e6068c06248fffad30dae354486c792046341c51449a0d",
 // Nô Bộc batch 2 (no-boc-batch2-cohort), in NO_BOC_BATCH2_UNIT_IDS order.
 "acf356564bfc60857c46583fb5bafe99511ee7b2183566f49ad031102585eb53",
 // Tật Ách batch 1 (tat-ach-batch1-cohort, palace family), in TAT_ACH_BATCH1_UNIT_IDS order.
 "316863dce598f363fea1dc226c12df5d3efd13a2bb6b49454db7ee3856f56c16","1c12367d94aea79709bfdfb44150e1d54ad0e97c6283b22946ebf1c67076d1b2","80c7f072744bf0c32fdbc725677b651ba784ec02ebe876edfd2d539576e025d2","6d4025c27d867b77dde73748b218134d8c96a697ca59bbf1485fbb2c19ffbacc","f483e221c0533757125b567e08df6843bca648e3915cc5b00b99b33ad983c1df",
 // Phu Thê batch 2 (phu-the-batch2-cohort, palace family), in PHU_THE_BATCH2_UNIT_IDS order.
 "3daa3be3bb25d9b4967459d333612558390a0b9cb482a131bb2e2de48aff3ef7","ad459435443c6996730e95cce3c0e570f94f12a1830ac0881a7d67d01f2889d9","250df4eadf5f42658dee79dfe3a5fbc697dd4beb615fc28610ca526109fb40db",
 // Phụ Mẫu batch 2 (phu-mau-batch2-cohort, palace family, OD-H5-SCOPE-01 notice), in PHU_MAU_BATCH2_UNIT_IDS order.
 "94dc5ad972c0bd527981739c0883c0b9afd9ed4fb04cb370b7362d22df0e25f1","6c900d9516ca961096e03d40479062da40a1d50ce3e6b5b96c39875fbbad066a","4c319869c8036c0942dfc4496b8f2e61d69ae1272d00b3537d3dc6fd2165e2bb",
 // Điền Trạch batch 4 (dien-trach-batch4-cohort, palace family), in DIEN_TRACH_BATCH4_UNIT_IDS order.
 "7cdc3a05958590688738e8de66ce3ea857f1fe60fc35a5258a5d9ec193460b49","f2211d64329ff3ecf3c6cd5d411e282ef1d06d63bb6a04523b4d9338a464f222","522eb2c80260cbf799b6c703ea20a8ccf5207ac8414b252f8fc93433bc6350f4","4ee044c1b01c93ca2becb1265af065625825880ac58cc70eacf0c2258e1c8a5f",
 // Huynh Đệ batch 2 (huynh-de-batch2-cohort, palace family), in HUYNH_DE_BATCH2_UNIT_IDS order.
 "1ec3ea58367b602f7661059efd84e4bac6c093969041897c22e50aab2c400859",
 // Decisions-2 palace cohorts (*-d2-cohort), in DECISIONS2_UNIT_IDS order.
 // P2:thien_dong:phu_the:1 is bound to its same-ID source successor definition (phu-the-d2-r2-cohort, V3_PALACE_SOURCE_SUCCESSORS); the
 // phu-the-d2-cohort definition 800f8c071f14e95c5fd6f88da3ce63e1f547902ac355faa8213862612f98ba1c it supersedes is no longer a current definition.
 "b85e4ac6c26bccd70064c5688f581febcbcb1ec6297b375c5f631f4dd23e3dc6","12c402a242565829ca0d6cbeda51c4db955eb81fb7c0adfce162207d312acbff","7fdf6064be5474d677c7d48d018450e1276911dbc9125987da989895f2cb5a53","36fe8ad6a0af1edb0b9083a933f1c47f9b0523828ee5dc7e2c19cec867a58fb0","5332faec21833be92b31afd742e7664ddaad3769304a30c3aaf7f846a11b98dc","3e7cad926623442e2ddfddcb0834fef6f742f7d2f76f233e023677d197ff21b3","b5438b5dd473f960ca15fef03efff253cb43fbad7ac9515e9fa279e8b5e1b7ae","1205c68cba536fe9fa72d06052f5edcf4ca7a15b45e4f19a2658e1f6831947a6","44348ac46bd3791f2b8eb27c0d1b3c83e449d62ba4999e1c4c489244c1e74280","9fb9c56c58df0ccfcbbd8de1a36a71e9579afa4f6e5b37055356218a30d58e18",
 // Batch E palace cohorts (*-e-cohort), in BATCH_E_UNIT_IDS order.
 "2dcb35ac155bf679af03fa5f75a1936f79c3d8e718e00a80e2f7cb3ae2e33be1","1af8b88aa3892e5143e4898b52a4a270551a3df77190be24565509fc2044c894","00bce34ce3b9a1c2109a68faccc3eee77ea6416b0481b9f0bbdc25612de8aeee","2ea78969994c9b963ad7eefd4e13142aabc477eb06965aa905f608464f260a65","dcca4b4a4a9dc494a184c29620236fb10f33fc2ed04071f45b1228feec7bdd3e","6a8428a20e7e13ddfafe4970f5a2264d06771139d1f8c929ac0c08dd635604bc","42e50dc5f5eead18529245a03a2fce79bfcab918d9961288ed9cfa2c741c75ca","65cbd85d42cdc28f39fe7b875f9f6636f547a0f1190e2356475ac273436db82c","0b55294a2b1319471e2b43e918d63ac7a8e305b218c42746426e4b51354b403b","a618c9880bb5323c6fb206f622015736fac3d85a993e7c140e2036dee17d3cba","1ba83aa08990e3f9030ec8dc2e692d30e6a76aa1e40d14bcd37653f005179fed","b2bce175a0116c8b57c793781f05e40c7d64ecdfd42c984c408f4f5498ca23a8","10f603a803965a1370d1d9f07f7e614916cd945a8122dd345b50011c63f6ffbd","a8fa9c213aae0825f9785d7d8a60141c5b071755c88362f1114b498313e24bca","f835a4df76277d8f0537f3abd08076fc489bcb49e595cdc3223688f1d2174546","ec227bb6bbb27471b512641c4ee9f4a32bdd7edbb2a27ba20937b1f78111aa06",
 // Batch F palace cohorts (*-f-cohort), in BATCH_F_UNIT_IDS order.
 "9574e0d4ac8327ca1e222221d0a2683ba3521e9e7fb92bfd14a79d27813df393","09497b2585e21b87ac834b14f6da3fadcddc2fd9d482e68b8afc213349f1e499","49ea19e23b88df5215c0b8128f18b5b787718992c8294aeb2c17b87165d5048c","bdd66efce2112902ec6703a0fcf1cfbb19c2e3c81e855f70e7fac290dfef8ded","4d85fc53435d75d32fb2e49a90617fafac5bbe66b3286ab4ec9804b9cf7e1b09","2b5a964f3edad59b93dbb6aa63a5e890a66f5a1b15e0ae485b9d177dcb572f37","147070cc7245ba093c648c3b3061cca9e659b2075f8785f33c3ce85fe3d1901b","7ed4f89ec06d7496a662d6d48a4a58ec748c9a7c27bb6fb13a6894b7f05e86c4","7516bc0bc0f6f54ab6ff36b0ba55004930900e9c33d73c72ae400803ce152903","f5147fc6ad62fd5ba1b12054d70bfa4c9fd61f62369bce38cd24fe4f3bc4cfec",
 // Batch G palace cohorts (*-g-cohort), in BATCH_G_UNIT_IDS order.
 "00093b06a5efa9065e74667c39bc9440c07d3911cf495b8e3fb2ac43c7f2303d","f699f07b9076b928f118033bea0385fae65a1698c76da8ef71ed496c4a6ffc5a","7af6293f8df06b0bf96e42d25b15170d7450e032094b2d303fdf40b2dec07b34","be90438c2178c303b1802c39b78da3a7dc9cac1a8a2ca595c674c066e79e1a8e",
 // Batch H palace cohorts (*-h-cohort), in BATCH_H_UNIT_IDS order.
 "af7e7ce3f0bd8605953f12e5cdbcdf2717a237bc009e717d48b028bd59f4840b","1aee644202c554aaacdc71bf16928cea40f63844e48d9e5648ab6803c25cfb33",
 // Tật Ách g1 palace cohort (tat-ach-g1-cohort), in TAT_ACH_G1_UNIT_IDS order.
 "401f6ddb8152033bc10d4da1de35f461e95ca2fa361eb7ddf67d27f7ba91eaed",
 // P2-BR wave-G2 cohorts (wave-g2-br-<palace>, successor packets), in P2BR_G2_UNIT_IDS order.
 "a4426ece27a1ee6c0acd1a91bfee7c07a54c98a5c2ac6c4e6f6bece23f23e1f1","d1831bc88cf51231a03e28fcbf055fc90aa29d81526cdfb24470c9b1151692d3","c9716e3747cb8db909502098e5b7ad31bfbe13251b71af89e2e355f6c50afca9","8f383dc71a56d068e2c7f7e2c6f18102cf17405d63fb609dac9abf849647221b","0ac2435a05b28f1c2a80e43cce560624d25cb0c7d3a42abf20cefdf34544777e","396bf71e7326682b82396b2eb804c28555638d58fd5a4e9d781f0a1242ca724f","029100750dff8e3d0817ba8d1231ecef82ea197a95ec143335e1ec6cb9943c10",
 // P2-BR G3 cohorts (*-g3-cohort, r2 packets), in P2BR_G3_UNIT_IDS order.
 "ef4ff4def78257cc1a991ddd63b4d35e594eefbbb54297ba4b76f157aa7377ab","2bd4c4765ad4754bbcde301c59b08234600956a006f3029db42008ec341f16d9","e90d46ce8d8b0f32344f6bf334fd319f7a4a11775c2dadcb37898c726fa9c19c","9f4bd8f39995196df054e83cd27d2c9e99c8c2dfba07400f8ea95eec530d8a2f","0007680975651a4f0689a09198a012a7dd77d8ed5d961cda0d78d4311c3bfddd","2a7cd550a09a529d41cf330662214e541b6161565ef1a8add7a1462bbce1ae8f",
 // P2-BR BR1 cohorts (*-br1r2-cohort, r2 packets), in P2BR_BR1_UNIT_IDS order. P2:thien_co:huynh_de:1 is bound to its same-ID source successor
 // definition (huynh-de-br1r3-cohort, V3_PALACE_SOURCE_SUCCESSORS); the r2 definition 1ee273c2... it supersedes is no longer current.
 "2b84e609b73dacbdbf07c1e27118434f3342421e3e352d81b628f733f5186786","cdf142eab32461b9d3e73a8cdd0a2501ad2dfc38ec69c12081d0def2ed5bba07","97510572fb2899379ce6f3f8748ae990d4c29eac6730da5839d4cbe7b8bda466",
 // Wave H palace cohorts (wave-h-br-<palace>), in P2BR_WHB_UNIT_IDS order.
 "621018fff2457bce7e3e2af9b3624461f48c1c9fffa7631acfc58d334ab0afc5","48280c8865381315063787c695481826a74ccbf12120d644a7216dd83a47c96f","4b809df9ff042ed39c167939736f81109263e3537e3b3e425b6ca580711d6155",
 // Supporting T1 definitions retain their reviewed source identities.
 // P2:pha_toai:menh:1 is bound to its r2 successor definition (supporting-pha-toai-context-2: both readings of "Phá", applies only with
 // Phá Quân too); the withheld base definition f71ecee54e22e591e298125546f6823c24391c1ca1cc9da63d1ba07de2e1a10d it supersedes is no longer current.
 "ee516a62dbbe41a03562d16b7939044d58f0f6bb63e0cedccc8eabe1289b0adf","9ba9b47370f1cd2876f850fbc1067ae277a029530a28c8c994c142bf10023c96","7bba42d9a1d76ea8c6b6a706f8a5d83de9afa7cbcb11870be0f9aac0ab1fd746","39c32bf32d6758d1732025f955f56a59f12bcc9eb5eca0253a7e778a42a23cf6","98c8095a035e07d9f8a5cda85268102bb0fbea704da3ae16e3c6cfc873d8777d","e6ee59ec2c1d713e148d3535d45fb81c8b443e0a102f352a8395955a065710d4","52f996606d81c563222740f28d8bbbd949ac02cc1ff5bf0eb0bbfb040ff55c9c","9204e2b5efc1b0fbae3e2db511858413266937d9600e0cbe8748caee85b7e0bf",
 // Kiếp Sát contextual Mệnh & Tật Ách (supporting-kiep-sat-context-1, registration only; unreviewed WITHHELD).
 "8d0e52b57baa568072169dd7bfa882bebb7dfbe487f95dfaaba50838edb84f7e","e6c47eedff33fbe4c0e72a08fdf6f2e0cb133da14ecc2d673c6ffaa336c0aeed",
 // Toàn Thư wave 3 supporting contextual (supporting-toan-thu-wave3-context-1, registration only; unreviewed WITHHELD), in SUPPORTING_TOAN_THU_WAVE3_UNIT_IDS order.
 "d1553e47278fbce77100caea539d132e8146516203d82d5813ea4f22a7e02922","d2b6306653ebab6aef3eb10e4154958a4b695089b4935a027efda24f34c0bf95","bfa8ce15dec0ec7141bdddf93847b5c932aa8c6a158fc626e2d88e572da657c9",
 // Pre-authored P2-BR disputed cohorts (in P2BR_DISPUTED_COHORTS_UNIT_IDS order).
 "b0d5fa11e53a3b5342bbb94165fbe8ae0ba447d6c49e5cef119b01aa62174b9c","eb0efa533c750c067a57bf7ad7162086b9b9df03c26297985284af9cb469b393","451dc41fb6f7e5d8a501af5b92b346e165cf0acebcca10ddab7adf49cb140b26","e39ffd0cbeb44df6098128545a317b3adaa71db50a1e104517ae5e2531d2249d","01a507c9c4656f6ef9342b423e4de4a79baae07dfc9cbd7c088242ecbf92a5c1","44562f41ff892244c9ab9f1051086ce921e9f4932e2cdddb849f8144f9d51f14","99fc01b59823347e7d47727e253fd522c5f2006aae70ea647e5ff991f634e176","f263ba2aaec0b32b50e014b1f3dae1ca1733af715ca9810865efc70bc2eac9f8",
 // NOD wave P2 cohorts (6 #740 released units retain origin/main definitions; 2 unapproved units P2:liem_trinh:no_boc:1 and P2:thien_luong:tai_bach:1 bound to r2 source-successor definitions, plus P2:tham_lang:no_boc:1 and P2:cu_mon:no_boc:1, plus 6 Wave 6 NOD units, plus 5 Wave 7 NOD units, plus 3 Wave 7.2 NOD units, in NOD_WAVE_UNIT_IDS order).
 "225eecb91cb61f70d30d40ae8237e109a2fd3cef5e5c6d91e755d38d0be01fa7","3446ce795421debbced57fdf7531ce776a969b9cb642d88b8c856bb464900467","80c57ad821317f1195407b2ff0f3915cb4532a5ac615a491e42a16ef90451efc","04b5b020fb5caf6393df12d798a22977816d058f2abdedb05ed302d0d34530ea","02a018f7c4d97b27e3e2f6b016a71ef8a302544f3e3487d63f4abf0686d6655c","2c0f559ebb4d8c6950e7a3b4206570a90b8b1fd55a32163f0319de71242fa430","cf48ea640ce0a6115c335146d42c8390e585edb3a577648a78e22b928f6aa53d","76c284de171833e163b9cfc4ead3b92d478b56dbfdfb0e543bb3de8b0c2e777c","f603248655b95e20e3aece3f5c61b106348138bb806860f472f01e74ec43c0a6","b1d5ac11c672558b79a79a1a8f908bd28f1e31e4df1ae7e39834a4d33abce8ec","45240e9a695d29571ec6bbc89fc92461c2dc704b34ac649d267f3ae2ab3dd0b9","3ec9d82fd6d2ffa904550022851cbafae85d2a4785119ab7a4445703ad322176","75a8f15ee8deff87a311b8b85352d47831adced7b7e1d38ff2a74dfdd6f7b5db","35d2e677d5545be9586e15b75a33259dc5119f2e53672e41a0d51bdeb49793a7","5707b7f3a1b3cc157e18dfd30d46611d92fa403ae927dc47e2049e501e9f5325","91efcb5a81c78b6e197b3fce426f09f4a13143e8cae7bab2bdcf81f8251ae549","feb075c312b564638f3628fbd9e56049c6eec40e3ff81f8d54ca4f42b75b7e29","75423531f97179af283c3aa8245be1cae8cebe9a7a1d4fee7cf6b42fd9557921","57e8c7f2778d374292786091512ecbac6366b749281f6fddda60c2b53a3e1862","006f1920b226809447671cf93b0f99b6d1e04120cdb640f8aff3398bca1cb68e","6480b8fb7817601468ce98311c7e48db5ae57c8f6d22d083a544055fd7977e26","1d8c2f087967bb65694af202b507e25d116139a7a9f44010deeb752023532739","a4b6eba440f8a26d80cba6434fd00b6fa9d64a09c966879b347b3a241fe5bb06","98f54ca5d2ccf88d3b8fb04a781a19f22b1e93d46f09314066a70a6c37ef6c7e",
 // Toàn Thư wave 3 batch B supporting contextual (hoa_tinh:phuc_duc, dia_kiep:menh female; registration only, unreviewed WITHHELD).
 "88b7f061b9e497be2a71afc0d78d9cfd2e937ab1873901c38932698814cb60aa","d41b3f2e65b9d866529f67b10b2a8b0aae83338f0ca9749f4bc87e2fe78545c8",
 // Toàn Thư wave 3 batch C supporting contextual (loc_ton:dien_trach, W3-J2-L783; registration only, unreviewed WITHHELD).
 "44406b2c44fc36e4a134c46d88d1604c585315919b2be313b4038d2077cf77c8",
 // Wave 7.1 SUPCTX supporting contextual units (19 conflict-free J2 cells under MDC-SUPCTX/1 SUP-EX1, SUP-ZONE, SUP-SOLO).
 "a136a5a2ca8f897063bed7da91d673a94fbd6f2c9b098b0fed683c0a9e391987","1eb1236256a31c05a51920cf2b81268e3078524f13c2ec0775e26c12726dc264","8e7f00f165888441a4f6c6d27b9cfa181dff0feb72769de9f81f01bfeb6db3fe","8850a036d9a910cb06df7a6a720e13d3894cecd654dfee36244866cd4c9db007","a9e9a9e53cfa7739696c1e010a89b28c3b83d2df684f9e35fe8478006b38851f","e8ae8c2ba82a0dad79c41cbffc0168746560ce560a1627a9e0c5d6eaacc7c542","6f0954970886b44f54394d5ec0ec6a21c61d0307e76f3facf5f13d4c0a29deca","6ae6801e81859c348643ae4ca5533d5b07be7a1f562dd1b006b7f7426d251bf2","da28dbd68e508f858f01f6cb13a1b0f10035e275b8009ce8f883343ec1686756","050ceb810ad64c2c365410c258aff597b249a4f72dda23b63d184c7c10b6d218","e28a2c537d52dd5fb1477b6dee99f98cedbe39c04ca817c10e91854d8f48eca7","7409157f9785ffd86d40c3c6e6cf6961f0872d2b94127de7cc064a1791073e88","aa2503c5be7ffcccf5931d384de0a6c186e0bfbcfd45d1a7a195031cc386bc0c","8ad05767f6191483019a6d834f1e170d8dee572d8a9e073fabf3371c8ea33165","7016b42b3fe697e1f6b7f2e0ae533b0b4afefd415b2ed5b0389a69a9c359d2e9","5d4ce474f2d5fb0a0826137ac7ecb2940324040f73f2087aea14b859a67760d1","ce827852f79699cfe4e4f50fea4a62f1ce0302ea062e5f9af57958725b9ff768","0973bedb6f9683a07f7ea3a36c31e95f75f0ad55f722f791b4a12dac49a82c34","189bd65a283a790e69e3bec5f45ccb6218485a6a6338565bcfb446ce2ba6158f",
 // Wave 26 Tier-1 supporting contextual units (33 atomic units / 24 pure-J2 cells under MDC-SUPBR/1, MDC-SUPCTX/1, MDC-SUPGRP/1, MDC-SUPSET/1).
 "22e4d8c7a6060ede27369a85cb0e1305f5d289a02b6559ca6bdf7eccd12e9602","def3d23aaa03256b522852deede81ff3a1890cab98a04b478af75af2ff1b6255","fc7ac9ef7c0a8896e33de59a137e63a55db1c644bfb4ef30af8d4d416795d15e","7e65c0b83a0321d831b8915bee28597d2b9f70cf3eeab75116dedfb2bfd0afb6","4721491b469f2afc6903cdabc3cc1e0a094f2b1d680b9b46833ce4f5345c45fc","33c6d001fb0a9f125054b221482e805e3139bab6b6388e1d086145f73ba233d5","694db824d1a78708e72a04fe0bc963eda407097f0e06c494a0d2e1d935f29ac3","3af74ead6d99001b27d6d587b224a0f2d41f3772890f6e3e8c9e7c6d1cab8bb9","7b8e662beead0b0fa01c90985b57e138121bb14027eddf13b3346f079825df6c","132459e40c69cc3dacf6a6e528238c34cb8b0de1f204865f04b73ea31b2a422f","275c50b81a63494405ceda4bca17c914e96b793e4d4732931e415c61ee13a12b","46ade86929cf4390d231f47e0d36bee7ccd371735dbf8e8f20bcfb14636e1308","5b82cd9a050568b30eb482e76d78f9983a4f0bc456e0fb6ea4b86c91ee42ac7b","a5544acfd97b2ea7e22fa26ac42d6f4cff69b0916362975060800dd71157863f","066e36d953c9d3aea705a3b365e58f08c7fcd96ac49b36acb6150227f6a82b13","77d2ac995656d8b40b56dfffbe003920a3f72f7885d8ac16adc3380ff1b55708","89a6be78f4397609af41488b969dbecacad3363f3fe210f648d68c3fa8ffc80f","975d08f0ba2c404b07723b949590892bb0bbb3b8c6dad929136cb623f5567a04","7d34b0ffed6844101373f60bee19bfc145c247904656d878f2462432010d5ee7","0f10d9fce7a2d55b32010016f804565e085a091565ac52f0441f9232c466f548","5e2867014f9f92578a5cf8b4ccb13c73a5014d6a77439a0ddc76fda394d05569","7c98b8b5c760153131d3b9689ae6d60e1041a5018fd9aff8e6f9143c6195d591","055d7f921bc31b02c4bc7e84c6f6a0ce2497d2999fbaaecc510270912e1942ee","d76fbd05204062ce37a14905dfa88101a56e98782d3bb9ac8b357da069ed6f1e","293a45d395c4fdb20d92ae20a1f5269534a57f8dad55468d66ff9be081eb5a2b","fdb6f73a7bb81a6ca577dde15f35ee39430f428b6d6982e09680a1a73a27d732","aa2ff3e0709d16aab645a8de9ac5100da1c3070b8a14c6db91bcafb70ebe13ef","74f44be0f0c745b9c7ddffca9929e688928501e82de872e71dbbf07512d4ca63","c59575a130e37e39e7a2b4314a21abd4c2ed0582f4a0919d7e760b79cb99a57f","8f68e761338aed0a54859124d24b88cea707ebfdc64af5becb692bd57cc454ea","1cc95e7093ce1195568d48f135ace88a0b90c46a150c14d1ff6722344a7516c3","860934b16e01912483028019c8eead00deccbc7455a16aaa7cf4e29790953915","ab7873f70c363b12ce0637e1ebcd48c3e3c93d428f504da1d3550be021cf3a4d",
 // Explicit pure-J2 supporting contextual units unlocked under Scope-004 (41 atomic units / 30 pure-J2 cells).
 "56346dede76c621d46bced4c044d7c722606c25b2650b710bc9ace7860f4cac0","3f5ba6dcea9e510a2307ea5124c88837026ea2c5f1712c70e0197f6b0554880a","ec568b72ce258c9bd70b5d1b84349cf3abbfce2ea26404221dbe0ec5136a1880","d89a40919853fd443cf6ef8646f4212db3330f952685f3ce3fdee897d9a003c9","92c578ebb3413530fc2a3adc736ac6be9704cf9a710933760271177683f325e7","4021961232b86c5b2ec44bfa0e20bec63a029a5c556ee4da8389978cc5c42a54","ba42f1467d97af9fd3373fb0bae34aab5e0dbcc1ff0bfc2f5657907210a46fc0","ee849ac42c3bbd499f581f532a5cc62fd063b5da61964df1b7a706b8eb137858","6f5aaa09084fa7841d0f1b4ad8fc1b02bb073d5316daacdd190ca611553be7ff","9ce9e835aff442c0fa41a4de7475234b110677ddf04b2a48c4693d0d80623e7a","ede8f8b12618d6530bebb244e6c74c0da3a35b9088487c0836215123c1716306","093b53669ebfd094ad783fe366a5bc93553b18070383a33676c58981b49a74c3","f6fa1d8c8daecbad898bf883bdb79d92cae5ca56f4a399406dcbf6393a52fb5f","11b5992021c383fed704f1e2a4de524693ac264b84cd8c1cb0a3745708ff804f","eecaa2403a6f9af1a17d7960ae67f2ae1a2d050ef397e14508d97354efbc5def","1ad771894ce9618fe470a5f60b501dfb96cded1ae5ae02b7bb671db58fb4049f","41ec6babe41b0091b88afc8076b7a8609c93ac34486e2d140f80490ba7b886dc","24c046be63590ea75ead0657b24269cf4ab7cd5e0272fcf15132fd02b2aa9546","94086127c01110f2034f95318479e4c80e120058748078ebddf29335754879c2","4c6b6446a28d7dcfde716c3ef035c1f63138e9ee23dbd2c7a81b39ee74275281","0ad720dba739a4957beb86d33a4497d1b532d2384468a3fa2ae43bb687da06fc","091f8c27140ab8081e067a9fb76c4e40a4502c599fdd5ccf4013384600a7739c","0630b3e1ba39e858872acbd5bda2d3448db0f609bb83ae590672cdfbe52b03c4","cee189cb88fba9a3cb253921080efa198f2381aee56ea8c3e153cad203fe2cbd","246896b22ec738bc911b9a5d845dcf93beb9b9cf692c80e36f6848e9334798fd","261e5a6532f6d711e3a7d025f7314d55f604e032df5749ddd2c1b583e1156316","81aea409d2f9d6dc32f8ca363592dc38c6ac5980eebbaa2d84e54e9a69e3fb68","67f384e7ef8228763a9e0ec8cb135a616a73725a4a78d327bc5911a55a80f3fb","ec375ff0f68b80810bc1c5469c1023b6aeeaa50f78deb3979b254eb4b1138b0c","6b7d38ba6be3c6b63bd564cecef20d99921c0d2c2492c64fa3dc7cf99dddd0e7","41306dcc3392de0261ee7b4740268caaabba80bed3b64ba0808aac3c166978f7","e8579f411270a94bd292fc9df9b93c5d1625daf3bb09ac2964fafc16e607fdc6","f77148101cbe0d85ec7334a13986ad67e455252e3c288ce345e7014382556f39","ceedb485137e8a085ffb593b9fc50ff0fee76dfeddd566e4edcbe0a122a80432","2901542304f5dff3849ed3f512964c9753f71233e2aef77995554bc3d3994213","ab60754a61e734c126c1a6a45b044ca8ebcab5851079a2d069173a2ea53e4b0a","9f2d5ca323bd54a3f392305712633fa5b1e8457c2edd557ca3172ae9dfc3d6c5","51b59795b5e63a5ac0fe9c45d9837e0332747ea12583bf32d68af0224fb01f05","85998c6935138d11194188e9d5ffc01847a2d757ec80a5394beabf2c6c91f1ce","925fc675149b6c85bb04c14f01977d965191682bc2dc92778ed467993f35fb87","a4614c28bda941c306c1934ff21b456c52731af5ab8cdcffbc44aeea044270df",
 // Tử Tức Cự Môn successor (tu-tuc-cm2-cohort, P2:cu_mon:tu_tuc:2; OD-CU-MON-TU-TUC-RETIRE-01).
 "6605173b1a100a4110c0298e69b9bbc65871bfcd4ae6919fbf46460656b012a8",
 // Controlled Level-C derived supporting contextual cohorts (MDC-LEVELC/1#OD-SUP-DERIVED-01), table-driven via supportingLevelCCohorts.js.
 ...SUPPORTING_LEVELC_DEFINITIONS,
 // P3 formation pilot unit FD-P3-28 (P3:formation:phiem_thuy_dao_hoa:1, P3C-28-02), governed under MDC-D2/1 (D2-STRUCT, D2-DIGEST, D2-UNIT) + MDC-D8A/1#D8A-SOLO; RELEASED.
 "e1b1e11c41e99b7aed769b95e43167a16a1ba112a00e77a3408a3e7597c1129b",
 // Phase A2 Tier-1 formations (FD-V07A, FD-V12A, FD-V55A under MDC-D2/1 + MDC-D2P3/1#D2P-3).
 "2b029656cb362e57e6b1531cbb0970d754b3c4d1245b267e109b77091d87080f",
 "6a22a513cac16b826baa3684c7821fdb50728139862a921a123be16bf1090407",
 "ac8e8af6a6e34a2f767ad3b42ae731d65b4de0d425fc9079d85bc813b2b12979",
 // Phase A2 Tier-2 Ming W1 pure-geometry formations (pureGeometrySpecs7 under MDC-D2/1; tai_loc_giap_ma:1 honestly WITHHELD).
 "551077c355dd1cfd0199fccbbe8997bda4c737f8fcc4f08cedfe58dc283894d6",
 "1a2cf370e12f500f6d13ec9e5f917cd7aebdaf4a9f4ce2afc8b5edcb424fe386",
 "c27e09adabd2ebb050dad7d085578deca97d8e2dae651127346d1b9caa17d768",
 "1b065b2a788868ffaf66b6df32dae957c3eb28f0a5a15be415aa771c2d669878",
 "20d480d41969de13f22752ffcc0588c826a9b3fe793d1fad6979eaf21a853e6d",
 "5ab7416607733e2fadb745e887da335c2b1311b0fff45faf0c8a80f1a0d19307",
 "4b639613b874af09d98c96cb3b69eb42f7a675a27ba38d304b1f534fed78b569",
 // Phase C2 Wave EXP-1 explicit pure-J2 supporting contextual upgrade units unlocked under Scope-004 (9 registered atomic units / 5 cells).
 "5d31b0ccd2bf4f8a4860f1b90c2991558ad5ca0a6141d37c52cecce599384404","5d0ec88007e103c905816ed0bc7e5cb457d486cfef15cf874a8066d13df50f6d","2a2338e0502c59c2674700e6f3ca7fd5b370aaea27c89762f6a0eadbf68a9302","f7cdff33364ac4f760da873ae00a6474e0633ad702d084c21e2c517c0290e8be","228f727630d0f0466c447f4e790e60e9265a0206494287f9d71f1298e0a5d10b","bd434dab4be02810fcaa5c994823c8c89424cb8deb55155158b7304b74ef9751","cf6ab3e2a393b3fbb5247e9833a9a0317daac1af7970c135734982fbbe2cfbb2","3ee36bd1a41bc3c99d7d8c9a0be3102439ad63245c314350361221137f7046bd","6b5689b005a00b465f2ca0569509d624ab5ff37ae243cc4d1a5badf85d080c79",
 // Phase B1-B2 Major-Star Completion cohorts (MDC-CT13/1 explicit + MDC-LEVELC-MAJOR/1 clean-room derived), table-driven via majorCompletionCohorts.js.
 ...MAJOR_COMPLETION_DEFINITIONS,
 // Explicit pure-J2 supporting contextual units (Phase C2 Wave EXP-2 & EXP-3: 52 atomic units / 32 net-new cells); registered WITHHELD.
 "382bda4718a6d850ee51305efb976a1742c9dc7651de129cbf8cbcae74bec59e","39eace6528afed68ba661774f55902596b77225ae667bc735fabe47b05ea0231","e382a2b39e8f8dbb46c71f28843351ca1db0a03f7c8eca7db8017b47c9211b8c","a481fd751076e0bf019f906a6927623c46be19db46599cbdf6b67b39b00ad2f7","b7fc50b04ff2eccf055cd7bbdcd9b4af0faa9583ec1ed929c159e0da0bba7d68","14a68e940fc532bb680318d71eb8dd032316573800a4d2850e70ea3bb6cbe265","e50298a1e7974f6685ea85b909ec177ef3f7324969302bc57754c1d753697bfc","ab009263ca074623e775cbb5f908cf78babbcac689521203f4e7d47d9fa93eb3","0428b596d614bdf31830c7afccf12923769cb0457fb8d8347408c9dba58bd09d","8b10ffa8e3c10e3ab6d990e9ebe91aaba1f2694909656ae6a24c6a200907b4d2","5e78299d536543767111d82184739ce6d1a7a4c17952b954525f5db95379ec02","7adee51eefc48b439af3b086c3354f7e699efde419bdaaca2ea9292a80267f28","924e005eac668a3f54e98096bad05aa309277b9d7a7d7d674ec80fffd6b406ee","dab1a66c9770e3454d39a86e0a1f61d18f1c6ae16075eddf228353ae939e836a","fd918afca5eed9ddfd828a324582a26b90bd2bbd92b509bcbe44f9d8c4208506","661d61a8d773cac73d6017279b27eb51673b8f01cf5d1a8237da3605ed1cd1ed","416b4b459251b21778c9e201df4a2db226385d2da12618ddd1f58c57ab761c3f","287bef12b6707aaeb0b0308859653872234909b92a8d03de9040a13216745fb5","00d03413dd7213fe7fa9cbba7f786c4749769d34eb0177ca0b9f5e8d4b6f8582","18030c27050fcbda2848d33063a13dd35f2642dee9db76f2d86dd07ad011bb3d","1cd06ef9bb5885f25dce10fd2c7e92405bdef71336d5169ec0bdfa0b61528751","ff73645a62874e0f48b51f1123fddf0b5041aeff72472366a88c0358b1529bee","12b2a16395f757ce7885eddaf8b50872db753a87ebe30ecf78317b17d3cd91b7","36372efb34ae3bdbb35c27480cdb302c05ad1df3419dc54fb149e0ce17f87799","9c476110569679077765a1b546d804edd1d9db3fc7e285e5242d90214821e581","3c071aa02dfce77ce45452f7f005fb520df29995f56dfa5f294c8635278455e0","96ef71a548fa4c4560e4ee290fd534731993f1044290073835d391c4da20bf77","f0a75f69ee1fa89fb6bff2b9bc85319bf08414149b9f721ffc5d8786d0d51939","9fe9afe612f1790e9690a27143403e853fd36dc5d97d7c4745bf29bbc94c4011","1dda20a66ece4f8cdf1614d121d0e09a637d888d448d8f8c31093f3af70b29ce","59652951102154c52ac242901f9430eb4ef311c18b2f1c93faade35f39172b56","173048ebc040069ec0e4a623f3a7d01831741dbe7eef10c2abda2d96d67b7205","aa25ba9edbefe45d05b0bb240c7819375b55b925133f07e6dc4907028c16a425","09edb31f81407085dcf6d77b821ebc6650f1d33369f46d2190ed5b1d9a519952","c8dec6f5d9323f5ac5b8f67da9a30bc214e9e4d2c71ef28ece0d5c613de1605f","825711c60817b78c8d2afd4e7a01d2b11cb2924bfb43d8b358d39fb233712896","5c6172b0b3132a9e7d8a7a8c362cefa761d317fe5eea889019f4d55ae0fe4310","398f51f8f22f43108479ee5df430890ef318752ba9a5469177ca80b61950c764","5cf01e9df87924dabec40a17a1901cba62182b5eab1e1ae299d779f140d285f6","6ce32b4241b799e97773d253536b172d91677dfa9925f5de62c3f86435354b08","45d7630a6cb96f3e9819dc5d68227e36894c49674d67559f21343a0a4f30cc27","b21bf0b92b7cb471fc87ff274631c9687ef676ecb9937b370dc687342a5401da","8047efea3b9b8bafc4c61411f00a9b6259c64256c93ba23493d565def2d088fb","a6dbbec85d53b6a3a719514aad000385b1755272f8e70d3a30036b78dfb6e60a","1ac8320d78353520454c6a368d7c32d05b1ed638e9a14536ae5ef84437555493","aacbda5a69c068d1c2740ade341f5b7f7258e94250401b40dad8e9635374f1f3","1dcae25cbbfdc57c0a869448c282977d6a8e2b1764774f494915f16a837d0f34","f08b606536dada6a5f6d7c073b755add10cee7f6a6f1ee354348bebc3badcedd","43c908bd7885b0cd95ca4ee65274c780c14363d82d5a282f2baea68decbe66cf","f3991d0df164d2a16b0ce23457176fb4e92daf7fdf4bb9ed7307a149913997cf", "2482421d729da866063cdef691b8b2b067cda0f2d66bc5abf28c8f62d48be053","d9ae4638444b5854de3dd866330fdbc84245b55f9b7e8ed1da5ca9bbb5e884dd",
 // Additive pure-J2 supporting contextual units (EXP-4: 3 atomic units / 2 cells; registered WITHHELD).
 "98e40398220b9675e59cd2b355aed6f2e49145481d7613fdceb5321ff0717b10","8246420bbc20da6dda8087555ccb2c08ba3f8ec12edc5bb37abe747f5f2c696d","a63a17b24af0b131ca6e601d9d838725fae7506cef684a1f828018e710ab1491",
 // Clean-slate additive r2 Phá Quân × Mệnh successor units (P2M3:pha_quan:menh:25..29; registered WITHHELD).
 "52971ae331e05479c04a5b726c00bb346bce9573f056f2ea0b06e37015612cf2","2e058072e28254d57f21392a3a43e55ed309d3dbab1742dfb36467952bf4a441","966b0203c8b933bda9aac3fa469e6d9e124c1011944b0e8c263df16519e3ea1a","1dd463a15dbbc15fac1bec1483adf6642d72ff8add2ab5f3befb164b1e46851f","d4b1d8684f8f50e1cefd151faefb80ec65b7a139b67d3f138c3f9201435edd72"]);
const P3_FORMATION_DEFINITION_DIGESTS=Object.freeze({
 'P3:formation:phiem_thuy_dao_hoa:1':'3bfde274f0571f11f7dacf17f8fa0729f87b1abdcbd990ecdde49b3067a4e8cd',
 'P3:formation:cu_nhat_dong_cung:1':'8efc1e4d77394a4b83a29221a76565129db1a43a11737274cb1cf4041cbf967f',
 'P3:formation:tham_vu_dong_hanh:1':'3f8bc2004c2dbfc3e42a16afdb3bbd9072e5c7c6269e8cfc54f717732b4c3f8d',
 'P3:formation:nhat_le_trung_thien:1':'3d6aa31077f2a0d57d98af6b4bf862d84609b1511d8b115840f54df2bdeef9f5',
 'P3:formation:phu_bat_giap_menh:1':'5a88aaae8fe593f6239f137f1ae9ea26de61240287b3652a0b352229d2a3999a',
 'P3:formation:xuong_khuc_giap_menh:1':'07fba04cf7bc6c5c5df13ecad2766265462d458c7f4467a9649c5bc9ae0adad5',
 'P3:formation:nguyet_sinh_thuong_hai:1':'590606862784939e1766d93a0fbe899d4345646b6a3aa122a442efbb2beb8a34',
 'P3:formation:phu_bat_cung_chu:1':'9df65f8d78a6d8ad8865b7962b3e34a96e92820cddc8b4a9fd1e25c2a29233d8',
 'P3:formation:vu_khuc_thu_vien:1':'361545b24bd45b4c44449da776d1a1663d89fcb1fdb02b1c44c72b48196b1352',
 'P3:formation:tai_loc_giap_ma:1':'838244b8092337f42eb37c62aaac8bea5e9112c13ff40155d7f67688a359d3f8',
 'P3:formation:nhat_nguyet_chieu_bich:1':'26efa3afeb29ed6149edafabd17dda7b37c6ca720e67bedc5a99f88f263a5389'
});
const P3_D2_BASE_DECISIONS=Object.freeze(['MDC-D2/1#D2-DIGEST','MDC-D2/1#D2-STRUCT','MDC-D2/1#D2-UNIT']);
const P3_D2P3_DECISIONS=Object.freeze([...P3_D2_BASE_DECISIONS,'MDC-D2P3/1#D2P-3']);
const P3_FORMATION_REQUIRED_DECISIONS_BY_UNIT=Object.freeze({
 'P3:formation:phiem_thuy_dao_hoa:1':Object.freeze([...P3_D2_BASE_DECISIONS,'MDC-D8A/1#D8A-SOLO']),
 'P3:formation:cu_nhat_dong_cung:1':P3_D2P3_DECISIONS,
 'P3:formation:tham_vu_dong_hanh:1':P3_D2P3_DECISIONS,
 'P3:formation:nhat_le_trung_thien:1':P3_D2P3_DECISIONS,
 'P3:formation:phu_bat_giap_menh:1':P3_D2_BASE_DECISIONS,
 'P3:formation:xuong_khuc_giap_menh:1':P3_D2_BASE_DECISIONS,
 'P3:formation:nguyet_sinh_thuong_hai:1':P3_D2_BASE_DECISIONS,
 'P3:formation:phu_bat_cung_chu:1':P3_D2_BASE_DECISIONS,
 'P3:formation:vu_khuc_thu_vien:1':P3_D2_BASE_DECISIONS,
 'P3:formation:tai_loc_giap_ma:1':P3_D2_BASE_DECISIONS,
 'P3:formation:nhat_nguyet_chieu_bich:1':P3_D2_BASE_DECISIONS
});
const P3_FORMATION_UNIT_SET=new Set(P3_FORMATION_UNIT_IDS);
const FROZEN_RECORD_PROBLEM=new WeakMap();
let LAST_VERIFIED_PACKET=null;
function deepFreezeRecord(v){
 if(v!==null&&typeof v==='object'&&!Object.isFrozen(v)){
  if(Array.isArray(v)){for(let i=0;i<v.length;i+=1)deepFreezeRecord(v[i]);}
  else{for(const k in v)if(Object.hasOwn(v,k))deepFreezeRecord(v[k]);}
  Object.freeze(v);
 }
 return v;
}
function matchSingleRecordDiff(prev,source){
 if(!prev||typeof source!=='string'||!prev.compactCommas)return null;
 const {prefix,suffix,slices,entries}=prev;
 const count=slices.length;
 if(count===0||source.length<prefix.length+suffix.length||!source.startsWith(prefix)||!source.endsWith(suffix))return null;
 let pos=prefix.length,rpos=source.length-suffix.length;
 let i=0;
 while(i<count){
  const sl=slices[i];
  if(pos+sl.length<=rpos&&source.startsWith(sl,pos)){
   if(i<count-1){
    if(pos+sl.length+1<=rpos&&source.charCodeAt(pos+sl.length)===44){pos+=sl.length+1;i+=1;}
    else break;
   }else if(pos+sl.length===rpos){
    return new Map(entries);
   }else break;
  }else break;
 }
 let j=count-1;
 while(j>i){
  const sl=slices[j];
  const s=rpos-sl.length;
  if(s-1>=pos&&source.charCodeAt(s-1)===44&&source.startsWith(sl,s)){rpos=s-1;j-=1;}
  else break;
 }
 if(i!==j)return null;
 let rec;
 try{rec=parseStrictJson(source.slice(pos,rpos));}catch{return null;}
 if(rec?.starId!==V3_RECORD_IDS[i])return null;
 deepFreezeRecord(rec);
 const nextEntries=entries.slice();
 nextEntries[i]=[rec.starId,rec];
 return new Map(nextEntries);
}
const V3_RECORD_INDEX=new Map(V3_RECORD_IDS.map((id,i)=>[id,i]));
export const v3Base=Object.freeze({libraryId:V3_LIBRARY_ID,starIds:V3_RECORD_IDS,
 readPacket(source){
  if(source==null)return {reason:REASONS.PACKET_MISSING};
  try{
   if(capturedPacket!==null){
    const prev=LAST_VERIFIED_PACKET;
    if(prev!==null&&source===prev.rawSource)return {value:new Map(prev.entries)};
    const diffMap=matchSingleRecordDiff(prev,source);
    if(diffMap!==null)return {value:diffMap};
    const split=splitStrictJsonTopLevelArray(source,'records');
    if(split){
     const p=parseStrictJson(split.wrapper);
     if(!exact(p,['schema','libraryId','records'])||p.schema!==V3_PACKET_SCHEMA||p.libraryId!==V3_LIBRARY_ID||!Array.isArray(p.records))throw Error();
     const count=split.spans.length/2;
     if(count!==V3_RECORD_IDS.length)throw Error();
     const map=new Map();
     const newSlices=new Array(count);
     const newEntries=new Array(count);
     let hits=0;
     for(let i=0;i<count;i+=1){
      const s=split.spans[i*2],e=split.spans[i*2+1];
      if(prev&&prev.slices[i].length===(e-s)&&source.startsWith(prev.slices[i],s)){
       const entry=prev.entries[i];
       newSlices[i]=prev.slices[i];
       newEntries[i]=entry;
       map.set(entry[0],entry[1]);
       hits+=1;
      }else{
       const elemStr=source.slice(s,e);
       const rec=parseStrictJson(elemStr);
       if(rec?.starId!==V3_RECORD_IDS[i])throw Error();
       deepFreezeRecord(rec);
       newSlices[i]=Buffer.from(elemStr,'utf8').toString('utf8');
       const entry=[rec.starId,rec];
       newEntries[i]=entry;
       map.set(entry[0],entry[1]);
      }
     }
     if(prev===null||hits<(count>>1)){
      let compactCommas=count>0;
      for(let k=0;k<count-1;k+=1){
       if(split.spans[k*2+1]+1!==split.spans[(k+1)*2]||source.charCodeAt(split.spans[k*2+1])!==44){compactCommas=false;break;}
      }
      const prefix=count>0?Buffer.from(source.slice(0,split.spans[0]),'utf8').toString('utf8'):'';
      const suffix=count>0?Buffer.from(source.slice(split.spans[split.spans.length-1]),'utf8').toString('utf8'):'';
      const rawSource=Buffer.from(source,'utf8').toString('utf8');
      LAST_VERIFIED_PACKET={rawSource,prefix,suffix,compactCommas,slices:newSlices,entries:newEntries};
     }
     return {value:map};
    }
   }
   const p=parseStrictJson(source);
   if(!exact(p,['schema','libraryId','records'])||p.schema!==V3_PACKET_SCHEMA||p.libraryId!==V3_LIBRARY_ID||!Array.isArray(p.records)
    ||p.records.length!==V3_RECORD_IDS.length||!p.records.every((r,i)=>r?.starId===V3_RECORD_IDS[i]))throw Error();
   return {value:new Map(p.records.map(r=>[r.starId,r]))};
  }catch{return {reason:REASONS.PACKET_MALFORMED};}
 },
 recordProblem(r){
  if(!r)return REASONS.RECORD_MISSING;
  if(capturedPacket!==null&&typeof r==='object'&&FROZEN_RECORD_PROBLEM.has(r))return FROZEN_RECORD_PROBLEM.get(r);
  const problem=(()=>{
   try{
    const idx=V3_RECORD_INDEX.get(r.starId);
    const isFormation=P3_FORMATION_UNIT_SET.has(r.definition?.unitId);
    const requiredFormationDecisions=isFormation?P3_FORMATION_REQUIRED_DECISIONS_BY_UNIT[r.definition.unitId]:null;
    if(idx===undefined||!exact(r,['recordId','starId','contentDigest','sourceRevision','editorialVersion','definition','editorialDefinition','publicContent'])
     ||r.definition.unitId!==V3_UNIT_IDS[idx]||r.definition.schema!=='b3.v3-publication-definition/1'
     ||r.sourceRevision!==DEFINITIONS[idx]
     ||r.definition.scope!==(isFormation?'FORMATION':'STAR_PLACEMENT')
     ||(isFormation&&(r.definition.definitionDigestV1!==P3_FORMATION_DEFINITION_DIGESTS[r.definition.unitId]
      ||!Array.isArray(r.editorialDefinition?.servedUnder?.decisions)
      ||!Array.isArray(requiredFormationDecisions)
      ||!requiredFormationDecisions.every(k=>r.editorialDefinition.servedUnder.decisions.includes(k))))
     ||!validPublicContent(r.publicContent,r.definition.unitId))return REASONS.RECORD_MALFORMED;
    // Quan Lộc pair gate: a unit read together with its other-entry partner may not be released without the reviewed relation.
    if(requiredRelationProblem(r.definition.unitId,r.definition.lineage?.relations))return REASONS.RECORD_MALFORMED;
    // OD-H5-SCOPE-01: a Tử Tức / Phụ Mẫu record must show its palace's attributed section notice.
    if(sectionNoticeProblem(r.publicContent))return REASONS.RECORD_MALFORMED;
    // MDC-P2SETS/1 S8 (P2-J2-604): a Tử Tức record must also show the attributed J2:604 notice (digest-bound transitional
    // exemption for the five pre-adoption batch-1 records, J2_604_PENDING_CORRECTION).
    if(j2_604NoticeProblem(r))return REASONS.RECORD_MALFORMED;
    // Bounded Level-C polarity reconciliation: polarityCorrection may appear only for declared SUPPORTING_LEVEL_C_DERIVED units.
    const polCorr=r.editorialDefinition?.revision?.polarityCorrection;
    if(polCorr!==undefined&&(r.definition.lineage?.unit?.source!=='SUPPORTING_LEVEL_C_DERIVED'||!Object.hasOwn(V3_LEVELC_POLARITY_CORRECTIONS,r.definition.unitId)||polCorr!==V3_LEVELC_POLARITY_CORRECTIONS[r.definition.unitId]||r.publicContent.polarity!==polCorr))return REASONS.RECORD_MALFORMED;
    if(polCorr===undefined&&r.publicContent.polarity!==r.definition.attributes.valence.toLowerCase())return REASONS.RECORD_MALFORMED;
    const computed=recordOf(r.definition,r.editorialDefinition);
    return computed.recordId===r.recordId&&computed.starId===r.starId&&computed.contentDigest===r.contentDigest
     &&computed.sourceRevision===r.sourceRevision&&computed.editorialVersion===r.editorialVersion
     &&equal(computed.publicContent,r.publicContent)?null:REASONS.CONTENT_DIGEST_INVALID;
   }catch{return REASONS.RECORD_MALFORMED;}
  })();
  if(capturedPacket!==null&&typeof r==='object'&&Object.isFrozen(r))FROZEN_RECORD_PROBLEM.set(r,problem);
  return problem;
 }
});
let capturedPacket=null;
const baseEvaluator=createAiReleaseEvaluator({base:{...v3Base,readPacket(source){const res=v3Base.readPacket(source);if(capturedPacket!==null)capturedPacket.value=res.value;return res;}},servedTexts});
export const PAIR_PEER_NOT_RELEASED='QUAN_LOC_PAIR_PEER_NOT_RELEASED';
export const SPLIT_SIBLING_NOT_RELEASED='TIER1_SPLIT_SIBLING_NOT_RELEASED';
export const RIGHTS_WORDING_SERVED='V3_PUBLIC_RIGHTS_WORDING';
export const QA_FINDING_OPEN='V3_QA_FINDING_OPEN';
export const CU_MON_TU_TUC_RETIRED='SUPERSEDED_BY_CU_MON_TU_TUC_2';
/**
 * Atomic pair release: a unit whose same-chart pair is read from two entries (Thất Sát + Liêm Trinh in Quan Lộc) is eligible only while
 * its peer is eligible at the peer's current digest too. Otherwise it is withheld with an additional reason; both-withheld records are unchanged.
 * Purely subtractive: it can only withhold, never release, and it adds no ledger or approval.
 */
function evaluate(args){
 const prev=capturedPacket,slot={value:undefined};capturedPacket=slot;
 let out;
 try{out=baseEvaluator.evaluate(args);}finally{capturedPacket=prev;}
 const packet=slot.value;
 // Rights status is internal and never served: a record whose served text names it is withheld, whatever its review says.
 const screened=out.records.map(r=>r.eligible&&rightsWordingIn(packet?.get(r.starId)?.publicContent)?{...r,eligible:false,reasons:[...r.reasons,RIGHTS_WORDING_SERVED]}:r);
 // Post-release QA hold (fail closed): a digest with a listed QA finding (RECORDED_V3_QA_FINDINGS) is withheld until a
 // corrected successor digest replaces it. Subtractive only.
 const held=screened.map(r=>r.eligible&&qaFindingsFor(r.starId,r.contentDigest).length?{...r,eligible:false,reasons:[...r.reasons,QA_FINDING_OPEN]}:r);
 const byId=new Map(held.map(r=>[r.starId,r]));
 const paired=held.map(r=>{
  if(!r.eligible)return r;
  const uId=unitIdOf(r.starId);
  const peerUnit=requiredPairPeerOf(uId);
  if(peerUnit&&!byId.get(tokenOf(peerUnit))?.eligible)return {...r,eligible:false,reasons:[...r.reasons,PAIR_PEER_NOT_RELEASED]};
  const siblings=splitCellSiblingsOf(uId);
  if(siblings&&siblings.some(s=>s!==uId&&!byId.get(tokenOf(s))?.eligible))return {...r,eligible:false,reasons:[...r.reasons,SPLIT_SIBLING_NOT_RELEASED]};
  return r;
 });
 // OD-CU-MON-TU-TUC-RETIRE-01: atomic subtractive retirement of P2:cu_mon:tu_tuc:1 once P2:cu_mon:tu_tuc:2 is eligible.
 const pairedById=new Map(paired.map(r=>[r.starId,r]));
 const cm1Token=tokenOf('P2:cu_mon:tu_tuc:1'),cm2Eligible=pairedById.get(tokenOf('P2:cu_mon:tu_tuc:2'))?.eligible===true;
 const records=cm2Eligible?paired.map(r=>r.starId===cm1Token&&r.eligible?{...r,eligible:false,reasons:[...r.reasons,CU_MON_TU_TUC_RETIRED]}:r):paired;
 return {...out,records,eligibleStarIds:records.filter(r=>r.eligible).map(r=>r.starId),eligibleRecordKeys:records.filter(r=>r.eligible).map(r=>r.recordKey)};
}
export const v3AiReleaseEvaluator=Object.freeze({...baseEvaluator,evaluate});
