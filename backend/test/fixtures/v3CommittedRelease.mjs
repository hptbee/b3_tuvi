// The V3 records the COMMITTED artifact is expected to release (governed by the AI ledger, never by this file).
// Tests compare the committed state against it so any new release, or a lost one, is a visible test change.
// Order is the committed artifact order: Vu Khuc / Thien Di first, then the one released Pha Quan x Menh wave unit (10a; 04a, 05, 07, 12 and 14 are withheld by their OD-PP-1 commissioned rejections, as is That Sat x Menh 19), then the two Vu Khuc x Menh units (03a, 04a), then Cu Mon x Menh 04/05/06 and Thien Tuong x Menh 04c, then Liem Trinh x Menh 08a/09 and Thai Am x Menh 05a/05b, then Tu Vi x Menh 09/19b and Thien Phu x Menh 05/06a/06b (wave 2f), then the Ref001 co-host records, then the D-8a Menh cohort-2 records.
import {tokenOf} from '../../src/knowledge/v3Release/v3Content.js';
import {SUPPORTING_LEVELC_UNIT_IDS, SUPPORTING_LEVELC_CONTENT_DIGESTS} from '../../src/knowledge/v3Release/supportingLevelCCohorts.js';
import {MAJOR_COMPLETION_UNIT_IDS, MAJOR_COMPLETION_CONTENT_DIGESTS} from '../../src/knowledge/v3Release/majorCompletionCohorts.js';
export const V3_COMMITTED_RELEASED_DIGESTS = Object.freeze({
    'v3u-UDI6dGhhbV9sYW5nOnBodWNfZHVjOjI': '6fbd9be424704ea176ceb1ce7b16caa11bc18f9fddba860026ace95d9be89dcf',
    'v3u-UDI6dnVfa2h1Yzp0aGllbl9kaToy': 'c9dfb285195147b912da1d669f11686c2c9a08da826f5c34b405da4554308b95',
    'v3u-UDI6dGhpZW5fbHVvbmc6bm9fYm9jOjI': 'd7773d3e9c2f7a50d73b0419aa94fff79f67bd5cb0290d5936fced99cd55e066',
    'v3u-UDI6dGhpZW5fdHVvbmc6cXVhbl9sb2M6NQ': '75d23744956f8d97735d914ff5da2a4cbc3f7038d643d66eb7889b5d52107db0',
    'v3u-UDJNMzpwaGFfcXVhbjptZW5oOjEwYQ': 'daa6bed9071b54ad5dd4efb9c96fa1993ded00ecfcbb2c8a9ce152315828d578',
    'v3u-UDJNMzp2dV9raHVjOm1lbmg6MDNh': '19755d2ad3872ac23509fe0d6717c61e19476e0f7820b7723b30ffba3f316785',
    'v3u-UDJNMzp2dV9raHVjOm1lbmg6MDRh': 'ac23de47c5db3028e19bd99c93ce999f9dce7e4de6b0e7d9702f5d68a1e181f5',
    'v3u-TTM6bWVuaDpjdV9tb246MDQ': 'a7323a3fff85e1c48bac0f24064d35c481b4c248e6b25e99920491f7c24eeac4',
    'v3u-TTM6bWVuaDpjdV9tb246MDU': 'afbd6af1fc2863f8cd6be938cd04a3e97357592a739e9dd46738893e39d173e6',
    'v3u-TTM6bWVuaDpjdV9tb246MDY': '723710776b0994cc96a361b1b5e1bce24410202f671a350e9d296fa7d6427fa3',
    'v3u-TTM6bWVuaDp0aGllbl90dW9uZzowNGM': '95db07a828f5e4122c03866859be125500d7bcb44b1ac668d229fefe2f211b1d',
    'v3u-TTM6bWVuaDpsaWVtX3RyaW5oOjA4YQ': '384751e9ee74d712eb522406e1ba543977cca8128bd64b948b83c85f0e761a48',
    'v3u-TTM6bWVuaDpsaWVtX3RyaW5oOjA5': '18991308b0b8648931ee1171340e8495dee2d497ce0f0e6e62c167eccfcd4e9b',
    'v3u-TTM6bWVuaDp0aGFpX2FtOjA1YQ': '672855511358e0bc01f33021f5ada3b75e1888d3a7ace039030852e8704b411a',
    'v3u-TTM6bWVuaDp0aGFpX2FtOjA1Yg': '10078ba5e4c703cc97c2d8c43627fed924593f2ca8106f579ae7d2ab545eb922',
    'v3u-TTM6bWVuaDp0dV92aTowOQ': '3684c8027ee25dfed99412e8590e575a2db56f343ab90f1ebeb7c42bbf48b335',
    'v3u-TTM6bWVuaDp0dV92aToxOWI': 'c90316f4cf46fd98612999f89bd5a088b61bdc2beee7cb2a393d45e9a05fe212',
    'v3u-TTM6bWVuaDp0aGllbl9waHU6MDU': 'd6265b876749ea4e7d48d8f79167705a0e5b229f9c889a472734ecc44776efae',
    'v3u-TTM6bWVuaDp0aGllbl9waHU6MDZh': '7a21c6c90bb13cbc3c2883f4cbd67ec5f58d79aafd3f17c31b610297e59c85e2',
    'v3u-TTM6bWVuaDp0aGllbl9waHU6MDZi': '01c03f39999a87373fb820b8fef9e4aabe3da50de639c04ebb26bf2531399d15',
    // Thien Dong 04a: served again at its post-release-corrected digest (V3-QA-02, REVISIONS-15).
    'v3u-TTM6bWVuaDp0aGllbl9kb25nOjA0YQ': '77393c5e437343d76bad48318c108f40f87366f42192186310b06d46aac77142',
    'v3u-TTM6bWVuaDp0aGFtX2xhbmc6MDVh': '8f16ae437727f79ad2342ce5db8937bfb391181b495ee3c8636a35d74999a030',
    'v3u-TTM6bWVuaDp0aGllbl9sdW9uZzowMg': '811549910f93542c873f7069871ff1f92aee97803851a08fe79879d1a6c6f3dd',
    'v3u-TTM6bWVuaDp0aGllbl9sdW9uZzowN2E': 'd56d8984011bb24f8cf729c273d9230f3dc36363451c0ec7b80d403be95505d0',
    'v3u-TTM6bWVuaDp0aGF0X3NhdDoxOQ': 'fbcde21cba9928c4701e41e85889077dc4fe5297156273c81e62b885cba8445f', // M3:menh:that_sat:19 (isolated r2 successor, OD-THAT-SAT-19-ISOLATED-01)
    'v3u-UDJNMzpwaGFfcXVhbjptZW5oOjAy': '26c74a6664f4a7ff0f93f8cfb413b9053f06e89c5e7a2f4be3fa34fad1204fd7',
    'v3u-UDJNMzpwaGFfcXVhbjptZW5oOjAz': '602d475c90c62b943831fc1e052dafc672e2886c25ad8ecfac05765ed8e8723b',
    'v3u-UDJNMzpwaGFfcXVhbjptZW5oOjI0YQ': '60594cc024a3af12daea9dd2bb68b96c43756ef9646a32d309d3fa59113f5627',
    'v3u-UDJNMzp2dV9raHVjOm1lbmg6MDI': 'c73a79fae162478f406b650fb70ca8a513a004048300f49a04ce73a2a6116318',
    'v3u-TTM6bWVuaDpjdV9tb246MDhk': 'e299e23e7ccfbd02fa8169a2c6f40cdc734a77ef539ad6bf0ef5478d4c3cae29',
    'v3u-TTM6bWVuaDp0aGllbl90dW9uZzowMg': 'ecf6e26cde079e07d3c35c28182a5fd371a34d3bab3f8b301d37bdaa34d0c96c',
    'v3u-TTM6bWVuaDp0aGFpX2FtOjAy': '6ddc3f77d4a3cdb58fe6270446aa34354eded60b09d84fd69686b80ac1226113',
    'v3u-TTM6bWVuaDp0aGllbl9jbzowM2E': 'f4dc4e61b576a6dfdbb74775735f879d1b7abd42030f95564a794c1b345fe081',
    'v3u-TTM6bWVuaDp0aGF0X3NhdDowMg': '9484d251342a3d5f13a2f29afe1c9adcb9fc2e0ffffb1c137c30345d46777cb7',
    'v3u-TTM6bWVuaDp0aGFpX2R1b25nOjAyYQ': 'f8596560f1a0aa8d3ad596ecacb6fa7d5fc25a3795a3054aedb029e30866a0b5',
    'v3u-UDI6cGhhX3F1YW46cGh1X3RoZToy': 'cfe6a8809ca3634eb0a594791cbb28180d69568eccedebcfc88b77db15c035ab',
    'v3u-UDI6dGhhbV9sYW5nOnBodWNfZHVjOjM': '18b697ac5f44d98229e4cbbaf332696e2a9e02e833065d6443953c4e51e4c49b',
    'v3u-UDI6bGllbV90cmluaDpwaHVjX2R1Yzo1': 'cc7f68a9fa88c70f24ef762074f0f3c012adf6bd5e7e970794c3f783dbfec7c2',
    'v3u-UDI6dGhhdF9zYXQ6dGhpZW5fZGk6NQ': 'be95c8321b4fd686a8ce6d1d52351ed0acff122992ac0b96a60c28233d69881b',
    'v3u-UDI6dHVfdmk6dGFpX2JhY2g6MQ': '56b3b4bd4effbb717caa7b915bcc18e966b61f275a04d65eb5dfeb2cd1a8164b',
    // Thien Phu / Tai Bach 1: REVISIONS-9 successor of the rejected c96b5559 digest, approved by a fresh review.
    'v3u-UDI6dGhpZW5fcGh1OnRhaV9iYWNoOjE': '348e8c9a1dd7be37aac503b829ad731a4307731d72fc8c05a8c9d63e94080409',
    // Quan Lộc r2 same-ID successors (Gate 1 Stage 1A, P6C-T008): Thất Sát:1 and Thái Âm:1.
    'v3u-UDI6dGhhdF9zYXQ6cXVhbl9sb2M6MQ': 'd94afc5739bb4d6a2cd555a83687cbd0264af41e78c7aaf836d8898185028f88', // P2:that_sat:quan_loc:1 (r2 successor)
    // Quan Lộc pair (SHOWN_TOGETHER, released atomically) on fresh reviews: Thất Sát:2 (r2 successor) and Liêm Trinh:2, plus Thái Dương:1 (r2 + REVISIONS-30 V3-QA-10 successor) and Tử Vi:1 (r2 successor, carbon-high-editorial).
    'v3u-UDI6dGhhdF9zYXQ6cXVhbl9sb2M6Mg': 'd426f34311ecdaf13e5cb8ef521b1bbf65c5ddaa5430c8a3a9e71a219d8a6cdd',
    'v3u-UDI6bGllbV90cmluaDpxdWFuX2xvYzoy': '6af9af257e97817b332861b15921d34a507eb8f08587e35b807245f7eac71d4d',
    'v3u-UDI6dGhhaV9hbTpxdWFuX2xvYzox': 'e9f1c7cfc5cb28b9ac3628fbec42305abc52698410fbecd6cac055d43392a9e3', // P2:thai_am:quan_loc:1 (r2 successor)
    'v3u-UDI6dGhhaV9kdW9uZzpxdWFuX2xvYzox': '7e4064d79e0020d534ed2fad081991aa2e5c08e17aae0b8b4b0b4fd737673223',
    'v3u-UDI6dHVfdmk6cXVhbl9sb2M6MQ': 'd8d2e6e1dac3d40ad12296c87cdc089b4d225b54e3015b97c82da126a641b363',
    // Tài Bạch batch 2 (solo openings): Tử Vi :2 (REVISIONS-10 successor), Thiên Cơ :1, Thiên Đồng :1, Cự Môn :1.
    'v3u-UDI6dHVfdmk6dGFpX2JhY2g6Mg': 'cc8a0e82f982474642efb4175cb0b810f617b16f1c1eab977820bfbc3ac98236',
    'v3u-UDI6dGhpZW5fY286dGFpX2JhY2g6MQ': 'b1b873794b2d6d15fb0a0ade4c8be89b8c108503ebfcc3bb023d3f4aef10fe26',
    'v3u-UDI6dGhpZW5fZG9uZzp0YWlfYmFjaDox': '85934820077d886eeb79d56ed723df4b4a44f582e229babc070292f2090ea090',
    'v3u-UDI6Y3VfbW9uOnRhaV9iYWNoOjE': 'b69e93549e917da4d3da1e16fc9d8a800f34c05e2e9ef9157df193d8bbdf6292',
    // Tài Bạch batch 4 (B3) (Cự Môn pairs): Thiên Cơ :2, Cự Môn :2, Thiên Đồng :2, Cự Môn :3.
    'v3u-UDI6dGhpZW5fY286dGFpX2JhY2g6Mg': '5481721cb06ad5f8fa7bf252b42035042655109d552c7f1d543333b5b48f7aba',
    'v3u-UDI6Y3VfbW9uOnRhaV9iYWNoOjI': '28cf13b4cecb7bfdd69bcf1c09ccb9791702df6a3f1caa34cbaba30af337588e',
    'v3u-UDI6dGhpZW5fZG9uZzp0YWlfYmFjaDoy': '80a592c4f6124cc720aaff47a53aebb5a1a617dc302c4a9fc52abdf71d17a20b',
    'v3u-UDI6Y3VfbW9uOnRhaV9iYWNoOjM': 'd8beafcce7b7678496f5369062ae6dd6e69da7a073cdcc835711756a84248c38',
    'v3u-UDI6dGhpZW5fcGh1OnRhaV9iYWNoOjI': 'a8d25e4c989b4025b9630050f2068ef01e928469f253671bb129c693792a62cc',
    // Thiên Di batch 1: Tử Vi :1 (Thiên Phủ), Tử Vi :2 (Thiên Tướng), Thái Dương :1, Thiên Đồng :1.
    'v3u-UDI6dHVfdmk6dGhpZW5fZGk6MQ': '128f9d72f3d0a5713690477d7cdc954818c9875e0fa402d9921cae525c92f444',
    'v3u-UDI6dHVfdmk6dGhpZW5fZGk6Mg': '36c00dc4191791c2d2853a3d4fb6d3abe42cb6d0d3c0af5d28be7630f219d565',
    'v3u-UDI6dGhhaV9kdW9uZzp0aGllbl9kaTox': 'f02e200e553b181ff6b99ab098e10b57e50ba9d7a1d5d413f80baa7de08899a7',
    'v3u-UDI6dGhpZW5fZG9uZzp0aGllbl9kaTox': '82ec321ab519969c72767d2833cae5a7c20c0e4c5cf15a04aac0ad2486a3db82',
    // Nô Bộc batch 1: Tử Vi :1 (Thiên Tướng), Thiên Phủ :1 (solo), Thiên Phủ :2 (Tử Vi), Thiên Tướng :1 (Tử Vi).
    'v3u-UDI6dHVfdmk6bm9fYm9jOjE': '08c297e40523ffc201083beb1c08169ec34f20e0d3144b1cd78dad5f8d9d737b',
    'v3u-UDI6dGhpZW5fcGh1Om5vX2JvYzox': '368657ef1c32b921c773d8c4fc7b58e34976879d27f6c1789889c6f1965febda',
    'v3u-UDI6dGhpZW5fcGh1Om5vX2JvYzoy': '71e92d9f0f5ebf00fd511fc2a44cf0d1f860f28cb70490c6a2434b9c727216e4',
    'v3u-UDI6dGhpZW5fdHVvbmc6bm9fYm9jOjE': '77470ee7426edd08628ca5fbf230e4d0c296fc4a7fb738268cdeb7f3c74b8791',
    // Phúc Đức batch 1 (palace family): Thiên Cơ :1, Thiên Đồng :1, Thiên Đồng :2, Thái Âm :1.
    'v3u-UDI6dGhpZW5fY286cGh1Y19kdWM6MQ': '429466906c5e8b873023c41591a590e51610618e041e876f49a19173e3d8c8e5',
    'v3u-UDI6dGhpZW5fZG9uZzpwaHVjX2R1Yzox': '8625eb6a30070026258da564ae5c21a4874697f64bd551705237d05e1fc04ca9',
    'v3u-UDI6dGhpZW5fZG9uZzpwaHVjX2R1Yzoy': '7f7c259fa7788d1f9408c2fe6dad4664a08075c7e44bac37a15631434dbe8c61',
    'v3u-UDI6dGhhaV9hbTpwaHVjX2R1Yzox': 'f8ca38babfc5b743be4fa99cc16ab0e61161b96eb81f38a7439dc876f0aba19a',
    // Phu Thê batch 1 (palace family): Liêm Trinh :1, Thất Sát :1, Thiên Cơ :1, Thiên Lương :1.
    'v3u-UDI6bGllbV90cmluaDpwaHVfdGhlOjE': '623b3aae5133e091c96d3a8e7a8f70b7ee3991b3e40ca8141ac18f541bdeaaaa',
    'v3u-UDI6dGhhdF9zYXQ6cGh1X3RoZTox': '38a0a5c516b282a01191731d7eb638d51635ddd1e0691c40ac0627b54bde1f3a',
    'v3u-UDI6dGhpZW5fY286cGh1X3RoZTox': '9d0feaef5e6115f9fe6c0eaad35756e2729461aed24dbde6a08aa24057ddc44d',
    'v3u-UDI6dGhpZW5fbHVvbmc6cGh1X3RoZTox': '8e45d5498899fe300d3310ffe0b63f010c561b0512e160aa7ef179b28cf6a102',
    // Phúc Đức batch 2 (palace family): Tử Vi :1, Cự Môn :1, Thiên Tướng :1, Phá Quân :1.
    'v3u-UDI6dHVfdmk6cGh1Y19kdWM6MQ': 'a170e7798da0af85c58f2643edda1ed3f64ed305be76dcb2d970f0d2a30db1d6',
    'v3u-UDI6Y3VfbW9uOnBodWNfZHVjOjE': 'b94872b3a127c5c6627386fc5a87bba97548b8667706681b4e8abc1f13f5410c',
    'v3u-UDI6dGhpZW5fdHVvbmc6cGh1Y19kdWM6MQ': '49ce53d0771472b4d5ee527ab37cdf8a86b5d6a4bbd996390607705845e0801a',
    'v3u-UDI6cGhhX3F1YW46cGh1Y19kdWM6MQ': '201b5e8eadba54052850ebaa6506e8d294f0bc7b073b7dd19d7049474ff19557',
    // Điền Trạch batch 1 (palace family): Liêm Trinh :1, :2.
    'v3u-UDI6bGllbV90cmluaDpkaWVuX3RyYWNoOjE': '7870c5e4bb5f4333b78bac5c54e44c63d0c2f98c05853cbdf4dc069523d0ac8e',
    'v3u-UDI6bGllbV90cmluaDpkaWVuX3RyYWNoOjI': '11a665c27f248b8810b00e335139659d7b15e15265cc1f14faa3559f177aa5c4',
    // Tử Tức batch 1 then Phụ Mẫu batch 1 (OD-H5-SCOPE-01 section notice). The five Tử Tức digests are their J2:604
    // post-release corrections (V3-QA-05..07, 09, REVISIONS-25, OD-REL-HD-01); cu_mon :1 stays at its released base (correction deferred).
    'v3u-UDI6dnVfa2h1Yzp0dV90dWM6MQ': 'c7ead75cb5f0fbd821542508633d09e2122578e49924c8e8dfd85e50f23e98d2',
    'v3u-UDI6bGllbV90cmluaDp0dV90dWM6MQ': '6ebe732df2c8a741db91b31fb577140f6671e7cb0b084b1227c0e6a702cf9463',
    'v3u-UDI6dGhpZW5fcGh1OnR1X3R1Yzox': 'b262eab3cedc38f907ffb9b2e369c39716a1979dad7a462ffbf73b7a1056d7cb',
    'v3u-UDI6dGhpZW5fbHVvbmc6dHVfdHVjOjE': '6a9a4df0065c7cc0671bf42dd83a026d25e52112343dfbcadc362955ceb0d132',
    'v3u-UDI6dHVfdmk6cGh1X21hdTox': 'aa5bc598f3e7178191dc609a8538b3671e3d2222a640546db2d67e2a4e507b84',
    'v3u-UDI6bGllbV90cmluaDpwaHVfbWF1OjE': '77697325080d3837256ff1f10239b80848cdc58ae76d4a89c9c421e6e248f731',
    'v3u-UDI6dGhpZW5fcGh1OnBodV9tYXU6MQ': '689359762ecf6f31b0ce29426b18c9cee84032f7f52b0f9006461babc4a3a129',
    'v3u-UDI6dGhpZW5fdHVvbmc6cGh1X21hdTox': 'b54a43d364206a86dcdd3af2b4334b729b844ae709da26ac7aa118b33e3c4477',
    // Điền Trạch batch 3 (palace family): Thiên Tướng :1.
    'v3u-UDI6dGhpZW5fdHVvbmc6ZGllbl90cmFjaDox': '66344a268a6bb8de6676fffb45441df6fb0d3688ba593c3e0543a9fd3ecab2ee',
    'v3u-UDI6dHVfdmk6aHV5bmhfZGU6MQ': 'f162fd0ceed3be7a5bf62962684f253975d23ca41287db4e8a9fbdd68e687808',
    // Huynh Đệ batch 1 (palace family): Thiên Phủ :1 (solo opening). Tử Vi :1 is released as its REVISIONS-14 (V3-CORR-04) successor.
    'v3u-UDI6dGhpZW5fcGh1Omh1eW5oX2RlOjE': 'd518861a03b0294b112b8acb6cab1aaef7e160d686287feb8e655aa015b4eebc',
    // Thiên Di batch 2 (solo openings): Thiên Cơ :1, Cự Môn :1, Thiên Tướng :1, Thiên Lương :1.
    'v3u-UDI6dGhpZW5fY286dGhpZW5fZGk6MQ': '4d0feee0bb7d70e3a1d462a341f25b4ed88fce816798cf440c7ebae128ab47e7',
    'v3u-UDI6Y3VfbW9uOnRoaWVuX2RpOjE': '746209db4ab528a61e6359011a5988db57d541f0dea5a055ce097600ad110396',
    'v3u-UDI6dGhpZW5fdHVvbmc6dGhpZW5fZGk6MQ': 'd136618670af6268a8a10ad220e31d7169c5f712edbc4dc7f0b890d8e9d5df45',
    'v3u-UDI6dGhpZW5fbHVvbmc6dGhpZW5fZGk6MQ': '0d0e39616c274318b5e3de893714c3f8f98d225835c95371646177ad3898b314',
    // Quan Lộc batch 3 (palace family): Tử Vi :2, Phá Quân :4.
    'v3u-UDI6dHVfdmk6cXVhbl9sb2M6Mg': '9fb0b739559bac9a3ebfc75468b4731cb48b6649e136a1390a4cfeee71b3248c',
    'v3u-UDI6cGhhX3F1YW46cXVhbl9sb2M6NA': '8b6562ee27007467543bcbec4cacd55e0527e2ddcb9268ada843da2d1d480f6f',
    // Nô Bộc batch 2: Thất Sát :1 (solo opening).
    'v3u-UDI6dGhhdF9zYXQ6bm9fYm9jOjE': '8e8e37eb15040ae092a8eb2d907f33fec0f946385f04540dc721f8b70e701e51',
    // Tật Ách batch 1 (palace family): Tử Vi, Thiên Tướng, Thất Sát, Phá Quân :1 (Thiên Phủ :1 released as its REVISIONS-14 successor).
    'v3u-UDI6dHVfdmk6dGF0X2FjaDox': '628daa9f442baa6f3590dcf56f320e9038161190f228d64add6c5ef1609fcebd',
    'v3u-UDI6dGhpZW5fcGh1OnRhdF9hY2g6MQ': 'b6a7355e78046eaeac986f5de7f97737d728a2db4713df81e2ef423be39169e0',
    'v3u-UDI6dGhpZW5fdHVvbmc6dGF0X2FjaDox': '452cd5341bb55257185a4db35d4b23da7a11eec944e92942c0fc1dec051eebf9',
    'v3u-UDI6dGhhdF9zYXQ6dGF0X2FjaDox': '22d0363718a5851992fbcfa98e6ac094f52330cbec5eb39fa1c95e4fcfabf50e',
    'v3u-UDI6cGhhX3F1YW46dGF0X2FjaDox': 'd6b6d34a18e610c170a49de510f0d3f9f34c3eb1213a8a2bfd04ce90c554feda',
    // Phu Thê batch 2 (palace family): Tử Vi :1, Cự Môn :1, Thiên Tướng :1 (solo openings).
    'v3u-UDI6dHVfdmk6cGh1X3RoZTox': '961ac0c0979ddeaf6a780ba9bae2ffe007ca51ab70b7e89961922b88c91a9781',
    'v3u-UDI6Y3VfbW9uOnBodV90aGU6MQ': '0cfe0965499b961539be882aa5bd18f3b47babbfcb05c20c3c868b69d8363d79',
    'v3u-UDI6dGhpZW5fdHVvbmc6cGh1X3RoZTox': 'e63bdab2eb91203713e3ace897443a7bb20c846f6fb9813932bcf135bdc5b511',
    // Phụ Mẫu batch 2 solo openings (OD-H5-SCOPE-01 section notice).
    'v3u-UDI6dnVfa2h1YzpwaHVfbWF1OjE': 'c4f743ee425f8cc6e3aef9b1d9124ffe820b7b126ca3501478c5801dd37ed3ba',
    'v3u-UDI6dGhhdF9zYXQ6cGh1X21hdTox': 'f30c72fb4c60fe1c602136b72b6ffa662110b352d806613b294ec03193a330d9',
    'v3u-UDI6cGhhX3F1YW46cGh1X21hdTox': '90393705e5cd7a067af0ffc74b752556e466be76f5ec5768ad86cc2b218a161e',
    'v3u-UDI6dHVfdmk6ZGllbl90cmFjaDox': '1193dd32c04b57ab1db815224dd09655667d56a12b32f7a7c6fd30b853e89fe2',
    // Điền Trạch batch 4 (solo openings): Thiên Cơ :1, Thiên Phủ :1 (Tử Vi :1 and Thiên Lương :1 released as REVISIONS-14 successors).
    'v3u-UDI6dGhpZW5fY286ZGllbl90cmFjaDox': '45b75824812ec12a2f923f522846400edaf93e7e05e202e2b6d386ed8c53480c',
    'v3u-UDI6dGhpZW5fcGh1OmRpZW5fdHJhY2g6MQ': 'ec52346e9c870a481ca5998739cde8f26ead680dfb6aa33bf8eb99eac25b2f43',
    'v3u-UDI6dGhpZW5fbHVvbmc6ZGllbl90cmFjaDox': 'a3175dfe81d16e3effe855ea1d6646de9af4f2b0eb9baeefe3c4d5af63063627',
    // Huynh Đệ batch 2 (palace family): Thất Sát :1 (J2:566 branch clause, Tý/Ngọ/Dần/Thân).
    'v3u-UDI6dGhhdF9zYXQ6aHV5bmhfZGU6MQ': '36667d610fe96ba56df939df18085c9f6f96b1d1ffd2dd34b5c9ca7d77d26ffe',
    // D-2 palace units under AUTHORITY_V2 citations (fresh reviews 2026-11-12): released in the artifact, not served until V3_DOMAIN_AUTHORITY_V2_BASE is set.
    'v3u-UDI6cGhhX3F1YW46ZGllbl90cmFjaDox': '99dee899b855fdd62e78b04a80422c4938cbbf961809b00b6c934890e83cad64',
    // REVISIONS-16 successors, fresh reviews 2026-11-12 (Thien Tuong / Huynh De :1 rejected again, withheld); AUTHORITY_V2-cited, not served until V3_DOMAIN_AUTHORITY_V2_BASE is set.
    'v3u-UDI6dGhpZW5fZG9uZzpkaWVuX3RyYWNoOjE': '8b4df9e85db0738230b5a6fe4e33f3d9c5d78ba7e9bf140f64e8428fad62715c',
    'v3u-UDI6dGhpZW5fdHVvbmc6aHV5bmhfZGU6MQ': 'b84ceef3545250fbb531e892df32ba7c73554085e20aa9d96a35ceac29f51523', // REVISIONS-18 successor (2026-11-13 review), AUTHORITY_V2-cited, unserved while the lane is off
    'v3u-UDI6dGhpZW5fZG9uZzpwaHVfdGhlOjE': '4005f715361b7a73d6a873e841cb90d8fbdfe09aa7deedb270294dde749faece', // REVISIONS-20 palace source successor (2026-11-13 review), AUTHORITY_V2-cited, unserved while the lane is off
    'v3u-UDI6dGhhaV9kdW9uZzpwaHVjX2R1Yzox': '1eeb6c5d5e0b0583d9880e70d7f9117617542fd3d7f9a9643a24439fb525521c',
    'v3u-UDI6dGhpZW5fcGh1OnBodWNfZHVjOjE': '86bbb4ed08839343e2e6ab86253c6e6063b7e5d28d09906485f948cc91d7ed89',
    'v3u-UDI6dGhpZW5fdHVvbmc6dGFpX2JhY2g6Mg': 'ff0395bc83af66567eec51fd07bfd15cc19886451d2b9da2ff48b02762cd50ff',
    'v3u-UDI6dGhpZW5fdHVvbmc6dGFpX2JhY2g6Mw': '1480a22b06d5bb96d001407ea08388b80186da40594badd19cc30c701c535758',
    'v3u-UDI6Y3VfbW9uOnRhdF9hY2g6MQ': 'db978285f9bbba7f1a669f05e23b8b31f48bf39602f75ffe1faeb0e5cda95699',
    'v3u-UDI6dGhpZW5fdHVvbmc6dHVfdHVjOjE': 'a3c373280323d125721c1a797cb64801df0b1dad58f6e4f2609268bf2c194562', // REVISIONS-18 successor (2026-11-13 review), AUTHORITY_V2-cited, unserved while the lane is off
    // Batch E palace cohorts (*-e-cohort, independent AI reviews 2026-11-13): decision-gated units cite AUTHORITY_V2 and stay unserved while
    // V3_DOMAIN_AUTHORITY_V2_BASE is null; the presence-only Vu Khuc / No Boc pairs :2/:4/:5 (READY, no servedUnder) are served.
    'v3u-UDI6dGhhdF9zYXQ6dHVfdHVjOjE': 'e83bba9fd628e364bda95ee58438c0ce1094b7b7194e7600726f4a334d13fe56', // P2:that_sat:tu_tuc:1
    'v3u-UDI6dGhhdF9zYXQ6dHVfdHVjOjI': '7e9978271998a77b8ba08cfe48be139aebf3ef1ef0f0f0dea4f1ae0a891e134b', // P2:that_sat:tu_tuc:2
    'v3u-UDI6dnVfa2h1Yzpub19ib2M6MQ': 'f748eed60407e192be01eafcdd6ed5eac407373cba2692a3d5d4a2b2ff31b726', // P2:vu_khuc:no_boc:1 (batch-E r2 same-ID source successor, approved 2026-11-13)
    'v3u-UDI6dnVfa2h1Yzpub19ib2M6Mg': 'f91d00eb6acd058a8bb0f07beffada55d650ffd6452d27c8508f3972c18bcde6', // P2:vu_khuc:no_boc:2
    'v3u-UDI6dnVfa2h1Yzpub19ib2M6Mw': 'b94698fe52f091b559a6e82a11e4a546c9d97df43243dffa971221069e7d2183', // P2:vu_khuc:no_boc:3
    'v3u-UDI6dnVfa2h1Yzpub19ib2M6NA': '0099e8d4230c69c71d7abbe8e1ef7e46019f095783c620a5ea12fda817be30f8', // P2:vu_khuc:no_boc:4
    'v3u-UDI6dnVfa2h1Yzpub19ib2M6NQ': '6f68423eadf21a1c97c5d344910ab03967fe78f4494c4c1d1ce09d8f16b4bec3', // P2:vu_khuc:no_boc:5
    'v3u-UDI6dGhpZW5fZG9uZzpub19ib2M6MQ': '6b40f334f5e94422136136c71e85d9137f2d3dced9802fbf102456c36ee7e0bb', // P2:thien_dong:no_boc:1
    'v3u-UDI6dGhpZW5fZG9uZzpub19ib2M6Mg': '54fca1e14978acce8bcd616ab6c3f16a2a6ab4e84a921fe49353259325fd0c77', // P2:thien_dong:no_boc:2 (REVISIONS-27)
    'v3u-UDI6dGhpZW5fZG9uZzpub19ib2M6Mw': '3b91bcdc589054551f52341f5d3ca6211dedb22108d05cfc27ce061832f26f25', // P2:thien_dong:no_boc:3 (batch-E r2 same-ID source successor, approved 2026-11-13)
    'v3u-UDI6dnVfa2h1YzpkaWVuX3RyYWNoOjE': 'f3d3bdd03aacfbcbc2a40653c8709dd3086e764493c14648225653bc8d0da42b', // P2:vu_khuc:dien_trach:1
    'v3u-UDI6dnVfa2h1YzpkaWVuX3RyYWNoOjI': '33ecf90a6c673826d8b51a28368e42837fdd9e7fa7bcb37261ace8e2b8484350', // P2:vu_khuc:dien_trach:2
    'v3u-UDI6dnVfa2h1YzpkaWVuX3RyYWNoOjM': 'ee5d642997638d67be7f4b2fc8168c979a51f670d5a119f63c75178d4b7668a5', // P2:vu_khuc:dien_trach:3 (REVISIONS-21 text successor, approved 2026-11-13; cites P2-KIAN, unserved while the v2 lane is off)
    'v3u-UDI6bGllbV90cmluaDpodXluaF9kZTox': '424e09c5f581c56ba86ddccd37f91958c33d02684a99cf92594a68b5a4e7d91d', // P2:liem_trinh:huynh_de:1
    'v3u-UDI6bGllbV90cmluaDpodXluaF9kZToy': '4e2df7ad136affa97a433157002612e936c442a1eb16c4e5145e86e67eeef9a9', // P2:liem_trinh:huynh_de:2
    'v3u-UDI6bGllbV90cmluaDpodXluaF9kZToz': '5a6cfa2140ba38bd68ec91b9801be6a0d34db26af647f63f44f5456be3ac9a39', // P2:liem_trinh:huynh_de:3 (REVISIONS-21 text successor, approved 2026-11-13; cites P2-KIAN, unserved while the v2 lane is off)
    // Batch F palace cohorts (*-f-cohort, independent AI reviews 2026-11-13): six approved, all AUTHORITY_V2-cited (P2-SISHA / P2-KIAN /
    // P2-KONG), unserved while V3_DOMAIN_AUTHORITY_V2_BASE is null; the four rejected Phu The / Tu Tuc units are withheld (AI_REJECTED).
    'v3u-UDI6dGhpZW5fZG9uZzpwaHVfbWF1OjE': '922a0586da33e07dff2a15459bec552149e359798ce3cd97b471240a9d154905', // P2:thien_dong:phu_mau:1
    'v3u-UDI6dGhpZW5fZG9uZzpwaHVfbWF1OjI': '6cf01d586af6f9b879fa9b78bc80bce1c44e777a459f5655d8a3122a28175ea4', // P2:thien_dong:phu_mau:2
    'v3u-UDI6dnVfa2h1YzpwaHVjX2R1Yzox': '57df168c057d9a22f8f09f0f19c7b40526a8f1cc66d13e82c7fc13828c54ea21', // P2:vu_khuc:phuc_duc:1
    'v3u-UDI6dnVfa2h1YzpwaHVjX2R1Yzoy': 'd4ccafb1ec3c915a16dbd40bb0e3870f95948c08d3b7e906ef68cb691786e200', // P2:vu_khuc:phuc_duc:2
    'v3u-UDI6dnVfa2h1Yzp0YWlfYmFjaDox': '47a8c44195a0f072ff6f5c6b3ed4c21460e456b85e58773eeaeaae342989130b', // P2:vu_khuc:tai_bach:1
    'v3u-UDI6dnVfa2h1Yzp0YWlfYmFjaDoy': 'c776e3aaeb17ba2a5e814ae3a78d759c8ee950ae02a084e00d91616e37d779b4', // P2:vu_khuc:tai_bach:2
    // REVISIONS-22 text successors of the four rejected batch-F units (independent AI reviews 2026-11-13): the Tham Lang / Phu The pair
    // is presence-only (no servedUnder, served); the Pha Quan / Tu Tuc pair cites P2-J2-604 / P2-KIAN (AUTHORITY_V2, unserved while the v2 lane is off).
    'v3u-UDI6dGhhbV9sYW5nOnBodV90aGU6MQ': '9397aa059cf41ab8141cf8b5c2e25917582cb66cec3f20cccab645c9d1ae3123', // P2:tham_lang:phu_the:1
    'v3u-UDI6dGhhbV9sYW5nOnBodV90aGU6Mg': 'cd320f82b0ff78095c927ad3387b086f39f35764394a942e14c64a6a9e213813', // P2:tham_lang:phu_the:2
    'v3u-UDI6cGhhX3F1YW46dHVfdHVjOjE': '10bbba4bb9871bb594b82344b1b5112b6689f983a7c8a9d955f98f41a30c2225', // P2:pha_quan:tu_tuc:1
    'v3u-UDI6cGhhX3F1YW46dHVfdHVjOjI': '3942eaf712c035c4b50cae0a5219a0b7bcebfff9b902eec17424c5af33106a78', // P2:pha_quan:tu_tuc:2
    // Batch G palace cohorts (*-g-cohort, independent AI reviews): the two Thien Luong / Quan Loc units approved (READY, presence-only,
    // served); the Thien Phu / Quan Loc and Tu Vi / Tu Tuc units, rejected at their first digests, are released on their approved
    // REVISIONS-23 text successors (P2-KONG / P2-J2-604 / P2-KIAN cited, AUTHORITY_V2, unserved while the v2 lane is off).
    'v3u-UDI6dGhpZW5fbHVvbmc6cXVhbl9sb2M6MQ': '3bb2d2a4008a483457a6cb8fa5222e53db2d08dd13dae0f361a02afab72baf53', // P2:thien_luong:quan_loc:1
    'v3u-UDI6dGhpZW5fbHVvbmc6cXVhbl9sb2M6Mg': '6678d105ed5ab05923fbd55096094f9c480fe9c0a271a4ced5e4fdfc26415838', // P2:thien_luong:quan_loc:2
    'v3u-UDI6dGhpZW5fcGh1OnF1YW5fbG9jOjE': '8a97324a18652f42725541259fc25184f03101e3737cb0d1c4b078eee56aa330', // P2:thien_phu:quan_loc:1 (REVISIONS-23)
    'v3u-UDI6dHVfdmk6dHVfdHVjOjE': '17f128c9106b288acf018e292cdac8a1adcc208b4881c6a9196669c5667e925e', // P2:tu_vi:tu_tuc:1 (REVISIONS-23)
    // Batch H (P2-SISHA cited, AUTHORITY_V2, unserved while the v2 lane is off).
    'v3u-UDI6dGhhaV9hbTpwaHVfbWF1OjY': '877ae5bbaf529b31148857de9a0c5c7cef786aff81356bc46f65cf064cdb0607', // P2:thai_am:phu_mau:6
    'v3u-UDI6dGhpZW5fY286dHVfdHVjOjc': 'ff0480aaf86345d6788222fa04a54feaf9ab7a60e2cbe0ddd8023b408f765b8d', // P2:thien_co:tu_tuc:7 (REVISIONS-24; P2-J2-604 cited, AUTHORITY_V2)
    // Tat Ach g1 (tat-ach-g1-cohort; MDC-D3/1#L-10, AUTHORITY_V2) and the eleven P2-BR palace units (wave-g2-br-*, *-g3-cohort,
    // *-br1r2-cohort; MDC-P2BR/1#P2-BR, AUTHORITY_V2, #640). Digests copied from the committed v3-release.v1.json in artifact order.
    'v3u-UDI6dGhpZW5fZG9uZzp0YXRfYWNoOjE': '64c5a33a8b2165ca72838f3eab15d3644e515230b5dbaf0436860dad73049fad', // P2:thien_dong:tat_ach:1
    'v3u-UDI6Y3VfbW9uOmh1eW5oX2RlOjE': '386137f002658e65538192035e4ec3f3efcc5b18ddcdf4a7243ec96d49aede28', // P2:cu_mon:huynh_de:1
    'v3u-UDI6dGhhbV9sYW5nOmh1eW5oX2RlOjE': '368ae4a4db805f34ed305fe1397ff8ebb46b53223a13e2cdf31c701ba6963634', // P2
    'v3u-UDI6dGhhaV9hbTp0YWlfYmFjaDoz': '1a901b24d735ef569f5f055cb3e8a9daba4c098575c1a59c13d6ce60b498c977', // P2:thai_am:tai_bach:3
    'v3u-UDI6dGhhbV9sYW5nOnRhaV9iYWNoOjI': 'cb7d12bc1809cb44f414a124275a469284173ca0546a276074cbb529b3ed3d34', // P2:tham_lang:tai_bach:2
    'v3u-UDI6dGhhaV9hbTp0YXRfYWNoOjE': 'e2c24061e9bdfabbd48dbb02dac2b179b6b3750347b6faae513a9f652e53660a', // P2:thai_am:tat_ach:1
    'v3u-UDI6dGhhbV9sYW5nOnR1X3R1Yzox': 'f21b0d0d1913bbfb89d32f6372f51246d7817b24a73ce6361ae1d8f308b0c7fd', // P2
    'v3u-UDI6dGhhbV9sYW5nOmRpZW5fdHJhY2g6MQ': 'e512aa262e4da0db94bdd71e35ef4a41a81dc29cf62d39a06359cbac96e565c3', // P2:tham_lang:dien_trach:1
    'v3u-UDI6cGhhX3F1YW46bm9fYm9jOjE': '4003adf04d777b97195daae1e153bf6827835d7db12d087fd5c902b638b0d986', // P2:pha_quan:no_boc:1
    'v3u-UDI6cGhhX3F1YW46dGhpZW5fZGk6MQ': '60b47eb5a6efa933a5618a4ea0d397b664e6a1cd9e79c9e195f4e7e4cc01f476', // P2:pha_quan:thien_di:1
    'v3u-UDI6cGhhX3F1YW46dGFpX2JhY2g6MQ': '0a7ec4c8ac9f516a7f94bf4e073e9cb6375d13531a656aa697a54a7b3f55e830', // P2:pha_quan:tai_bach:1
    'v3u-UDI6cGhhX3F1YW46dGFpX2JhY2g6Mg': 'fff63841e08c10b397b40d6cb13d31adefaf5e6bfc6b71556ea30afe2917db25', // P2:pha_quan:tai_bach:2
    'v3u-UDI6dGhpZW5fbHVvbmc6aHV5bmhfZGU6MQ': 'ca451d8b0a1277cf751a14008a22659cf353c126a747b897fcbd19a9fbf57de3', // P2:thien_luong:huynh_de:1
    'v3u-UDI6dGhhdF9zYXQ6cGh1Y19kdWM6MQ': '4eb868205b7db89dcf1ba1ea8e5875024ea90e3c7fc9e36b97b29411d98211e8', // P2:that_sat:phuc_duc:1
    'v3u-UDI6dGhpZW5fY286aHV5bmhfZGU6MQ': 'a5607774293dfb7d43d1b62a3460dc49fab30909d31c77ad6249f952036df78b', // P2
    'v3u-UDI6dGhpZW5fY286bm9fYm9jOjE': 'd37e504e65a61fa0e81cf61019a143c3cfc29720210bbead85bd47b294def1d3', // P2:thien_co:no_boc:1
    'v3u-UDI6dGhpZW5fY286dGF0X2FjaDox': 'cf4ea40c2bde82ac5c93c3ee864bf27ab7ec3c4b9c9162d2d4a9f63863d22f30', // P2:thien_co:tat_ach:1
    'v3u-UDI6dGhpZW5fY286cGh1X21hdTox': 'a8f526fb6b33ceff6c4ad9bf51f6e519740390f12a5fe5289a76142febac2ffc', // P2
    'v3u-UDI6dGhpZW5fZG9uZzp0dV90dWM6MQ': '1db14552d87ccbdbae65b8b61b319d979260435d9ba195b21d677d72a2abdef8', // P2:thien_dong:tu_tuc:1
    'v3u-UDI6dnVfa2h1Yzp0YXRfYWNoOjE': 'cfef2a45e4c61caa208d18d4d4ec327e25b7ac75628f593925230e3256822e46', // P2
    // Supporting-star contextual (function-palace) units, approved by committed AI reviews: Giải Thần × Điền Trạch :1 and
    // × Tài Bạch :1, Thiên Không × Mệnh :1 (Đào Hoa), Thái Tuế × Mệnh :1 (Hoa Cái), Tướng Quân × Mệnh :1 (female),
    // Lưu Hà × Mệnh :1 (male) and :2 (female), Phá Toái × Mệnh :1 as its governed r2 successor (supporting-pha-toai-context-2),
    // Kiếp Sát ×2, Đà La × Phụ Mẫu :1, Đà La × Tật Ách :1, Linh Tinh × Phụ Mẫu :1, Hỏa Tinh × Phúc Đức :1, Địa Kiếp × Mệnh :2.
    'v3u-UDI6Z2lhaV90aGFuOmRpZW5fdHJhY2g6MQ': 'e3d4a74a804170e6cb9ec0e5af2bef6f529b8a31809d1c946e2b4ccb82ad9f32',
    'v3u-UDI6Z2lhaV90aGFuOnRhaV9iYWNoOjE': '037cfebc56cc5af196b8d2eda69742545231802318b1c4f03e63ef016c1bb51f',
    'v3u-UDI6dGhpZW5fa2hvbmc6bWVuaDox': 'b049547913e0aa91a8916c3f8761215122c8c2152b248a32f7bad06b0c607560',
    'v3u-UDI6dGhhaV90dWU6bWVuaDox': '1c2098be3c9773037a419a9a38a18deba83f779aa0b50935d8090acf8a54e47e',
    'v3u-UDI6dHVvbmdfcXVhbjptZW5oOjE': 'e28031baaf3fa229661407e06ba11c7ad28ada06c266ba72a73f26ea38849fa4',
    'v3u-UDI6bHV1X2hhOm1lbmg6MQ': 'd9dc48a3314a9a87cf3d543832b64f98db885721c9401f7cbd62f917246b7ea2',
    'v3u-UDI6bHV1X2hhOm1lbmg6Mg': 'a336f9406270f4f41657db066c96b2af6cbe0f590a0a4645731944614c784402',
    'v3u-UDI6cGhhX3RvYWk6bWVuaDox': '6480518a0c0d5bcf80a9d1b1f991927852ba5f15ae3749db63fdffd13c78d2b3',
    // Supporting Kiếp Sát contextual units (supporting-kiep-sat-context-1, #641): no servedUnder, served by the v1 lane.
    'v3u-UDI6a2llcF9zYXQ6bWVuaDox': '4ac4c79663c99e6f256a46781194f8e3bb5515e580e1fa2fccc2697ab35cf1a8', // P2:kiep_sat:menh:1
    'v3u-UDI6a2llcF9zYXQ6dGF0X2FjaDox': '11126fa2c397cd6b3cd6358fe6cb9c5d0e3e1254fe29997bd547d70d799001f8', // P2:kiep_sat:tat_ach:1
    // Host-only Toàn Thư quyển 2 supporting units (SUPPORTING_TOAN_THU J2, supporting-toan-thu-wave3-context-1 & -2): no servedUnder, served by the v1 lane.
    'v3u-UDI6ZGFfbGE6cGh1X21hdTox': 'b35090623eee80342491ccd2ee13a31a774f94b575e9693c28da57710796d104', // P2:da_la:phu_mau:1
    'v3u-UDI6ZGFfbGE6dGF0X2FjaDox': '12764c4a638fbda38fba1639a3c51b8730820208aa0e9ad122a85124094d13fa', // P2:da_la:tat_ach:1
    'v3u-UDI6bGluaF90aW5oOnBodV9tYXU6MQ': 'f0b64a36270bf3f0c0ed9a2b5a2f3575ef33c277ebebc4e61fe838edb5e2146f', // P2:linh_tinh:phu_mau:1
    // Newly approved P2-BR disputed cohorts and Toàn Thư wave 3 batch B (Editorial Wave A).
    'v3u-UDI6Y3VfbW9uOmRpZW5fdHJhY2g6NQ': '6d74e4a0ede8a5f6284bde248d20840dfd2622d3248e2c2536ec8eac3c7c4b00', // P2:cu_mon:dien_trach:5
    'v3u-UDI6dGhhaV9hbTpxdWFuX2xvYzoy': 'cd1b4b678bc7fda42363b1c430106fb622f44fa5fd20bc02e339bfe7ff901a85', // P2:thai_am:quan_loc:2
    'v3u-UDI6dGhhaV9hbTp0aGllbl9kaTox': '9d43ad2401443863ad61730b5303672b7a683477c33759539158d9f21941919c', // P2:thai_am:thien_di:1
    'v3u-UDI6dGhpZW5fY286cXVhbl9sb2M6MQ': '9a782e9cce5bdebf155e753511b4fdfbccffe24d12dbd27cdef1b13b4115394a', // P2:thien_co:quan_loc:1 (REVISIONS-27)
    'v3u-UDI6dGhpZW5fY286cXVhbl9sb2M6Mg': 'b404dc086c652edffe4faeec7bbf9c035c616131d8f8842bd3e700c1e2cbd47e', // P2:thien_co:quan_loc:2 (REVISIONS-27)
    'v3u-UDI6dGhhaV9kdW9uZzpub19ib2M6MQ': 'fe603f6906a266c92fe64984fb9d1e7c2e1eea32ff59f95e68882d51beee2da8', // P2:thai_duong:no_boc:1 (REVISIONS-27)
    'v3u-UDI6dGhhaV9kdW9uZzpub19ib2M6Mg': '0d4053b520efa9e019dca143cf33ebbe8dce8df91725c240c460401d1deb9190', // P2:thai_duong:no_boc:2 (REVISIONS-27)
    'v3u-UDI6dGhhaV9kdW9uZzp0YWlfYmFjaDox': '477bbfc60317d87a103b0f2a173ff9872f8e2241c26267c7df26c62db65094f7', // P2:thai_duong:tai_bach:1 (REVISIONS-27)
    // REVISIONS-28 (nod-wave) editorial approvals and Wave 5 nod-wave r2 + new NOD releases:
    'v3u-UDI6dGhhbV9sYW5nOnBodV9tYXU6MQ': '2f25a7ebc27e0a291d82b2c3040a5d9c230eced27693135dd139684c6b563df8', // P2:tham_lang:phu_mau:1
    'v3u-UDI6Y3VfbW9uOnBodV9tYXU6MQ': 'bf58ac41904da6a2464fcfbe258ec7141f79a866d7616a4f38db26fcacdd80c1', // P2:cu_mon:phu_mau:1
    'v3u-UDI6dGhhbV9sYW5nOnF1YW5fbG9jOjE': '7b4db6bf57bd8ecc3f7d9ef53e74cc756b46a7bf5e931fe669ade5d4d89ac93c', // P2:tham_lang:quan_loc:1
    'v3u-UDI6Y3VfbW9uOnF1YW5fbG9jOjE': '9d1e268f26aad9baa9c6e9eb881059f54d064d2fac2fb5d7a04af6b7329b1b10', // P2:cu_mon:quan_loc:1
    'v3u-UDI6bGllbV90cmluaDpub19ib2M6MQ': '4fd33c4c4c2cff68f9b227f581abe559c19682645a832444249a03fd142bf05d', // P2:liem_trinh:no_boc:1
    'v3u-UDI6bGllbV90cmluaDp0YWlfYmFjaDox': '0fb18f6bd010fdc5d527e7bc3e30a58a85fc1844760e4f073fcd7c03b4618b64', // P2:liem_trinh:tai_bach:1
    'v3u-UDI6dGhpZW5fbHVvbmc6dGFpX2JhY2g6MQ': '2a7f5ede5df2931c3c5606017178e5a403549cfbbc36d1701b886d147c3e05ed', // P2:thien_luong:tai_bach:1
    'v3u-UDI6dGhhaV9hbTpub19ib2M6MQ': 'e51a47f84b469cc7241eef3ba682eff80778e4d3e53f2130f872c074acef624f', // P2:thai_am:no_boc:1
    'v3u-UDI6dGhhbV9sYW5nOm5vX2JvYzox': '7924c777d221aa0e1f16ed582ee7e163d6f019aa94fb8c6ae814c34414128c7f', // P2:tham_lang:no_boc:1
    'v3u-UDI6Y3VfbW9uOm5vX2JvYzox': '13daed33942d46f1650e4643e906f5677e691669b503b4ab2caf070fb815bc6f', // P2:cu_mon:no_boc:1
    'v3u-UDI6cGhhX3F1YW46aHV5bmhfZGU6MQ': '805e4d3139b98eb47254b48b9b1732241f54ae7fb340ef0e0c1fbec8333961b5', // P2:pha_quan:huynh_de:1
    'v3u-UDI6dnVfa2h1YzpodXluaF9kZTox': 'dedd210d2098f42411261de9307b344c8efdb4af26aa74455037eef7d9b6113c', // P2:vu_khuc:huynh_de:1
    'v3u-UDI6dGhpZW5fZG9uZzpodXluaF9kZTox': '1b0c891ccc22604031caf22de7f3a8d73d62757e06879e3d44646801d4f8aa1a', // P2:thien_dong:huynh_de:1
    'v3u-UDI6dnVfa2h1YzpxdWFuX2xvYzox': 'b5c8fa6caa4f7cf0eb614cb7d1db654ca357b9c70963768c217d032cb9292142', // P2:vu_khuc:quan_loc:1
    'v3u-UDI6dGhhaV9hbTp0dV90dWM6MQ': '1b13037c0b8bab59c8258244431c43a04083ed8bbca870e197c4fe60265905c3', // P2:thai_am:tu_tuc:1
    'v3u-UDI6dGhhaV9hbTpkaWVuX3RyYWNoOjE': '0f0a9426c31b76a6d60d7fd28008192082234d9aa14c7e918050501d9a906e5f', // P2:thai_am:dien_trach:1
    'v3u-UDI6dGhhaV9hbTpodXluaF9kZTox': '781851996710b6188f2a356187aca7d397f6f2e2aa4ced861b63dd63b34ffa7c', // P2:thai_am:huynh_de:1
    'v3u-UDI6dnVfa2h1YzpwaHVfdGhlOjE': 'e1017f5c0306923bfc37367c557296e4f094fb2da1370f46e3367709f0d9f901', // P2:vu_khuc:phu_the:1
    'v3u-UDI6dGhpZW5fbHVvbmc6cGh1X21hdTox': '4d8288b9f399cba0514a7fb0b9c841700c5abe48c7d1bbe3ba9b55c14694cdfa', // P2:thien_luong:phu_mau:1
    'v3u-UDI6bGllbV90cmluaDp0YXRfYWNoOjE': 'a8cd310b9daa2002b6993b1606ee50ec36914c08af2eb471368d8db6eebb8ea9', // P2:liem_trinh:tat_ach:1
    'v3u-UDI6dGhhbV9sYW5nOnRoaWVuX2RpOjE': 'e9cde269845c7c0c9f3585036286ebef10d564357d58bd817c40e14fcd9aafcf', // P2:tham_lang:thien_di:1
    // Wave 7.2 Anti 1 Thái Dương co-host cells (phu-the-td-w72-nod-cohort, phu-mau-td-w72-nod-cohort, dien-trach-td-w72-nod-cohort).
    // All approved Round-2 by carbon-high-editorial (gemini-4-carbon-high) under AUTHORITY_V2 / MDC-P2SETS/1.
    'v3u-UDI6dGhhaV9kdW9uZzpwaHVfdGhlOjE': '2f8136e862e5e64876badf56125ebbb18a13214d11df02dd5b4e62584972feef', // P2:thai_duong:phu_the:1
    'v3u-UDI6dGhhaV9kdW9uZzpwaHVfbWF1OjE': 'cfdc19064cb55a09c894875ed0201c7652ad11f2b0fd8714d702268f564a1a77', // P2:thai_duong:phu_mau:1
    'v3u-UDI6dGhhaV9kdW9uZzpkaWVuX3RyYWNoOjE': 'e14de7f6132097ffdd1a31e9cad7de69c787f774fb21258753aafbbc3605a9ba', // P2:thai_duong:dien_trach:1
    // SUPPORTING_TOAN_THU_WAVE3_B_UNIT_IDS (follows NOD_WAVE_UNIT_IDS in V3_UNIT_IDS):
    'v3u-UDI6aG9hX3Rpbmg6cGh1Y19kdWM6MQ': '6fc5884d5f8c165d6e83037b9a4c0b51950bc59dcfec3d2d1fc7542da7412842', // P2:hoa_tinh:phuc_duc:1
    'v3u-UDI6ZGlhX2tpZXA6bWVuaDoy': '82d4a3f07891057ce6cc92929a03b445cc6fb85bbd37458d0f1e4a0e8192a166', // P2:dia_kiep:menh:2
    // Wave 7.6 WAVE_7_1_SUPCTX_CLEAN_J2 19 Supporting-Star contextual units (supporting-toan-thu-supctx-w7-context-1).
    // 5 approved Round-1 + 14 approved Round-2 (+r1 REVISIONS-31) by carbon-high-editorial under AUTHORITY_V2 / MDC-SUPCTX/1 (S1-S3).
    'v3u-UDI6ZGFfbGE6cXVhbl9sb2M6MQ': '37e406c2da6fa5f44441597aa878e0632aab740cc0b05029afbf91ae00d227ab', // P2:da_la:quan_loc:1 (REVISIONS-34 V3-QA-103)
    'v3u-UDI6aHV1X2JhdDpodXluaF9kZTox': '1220955f55dbdd00c15318ae97d6cafcac0e7e0b6ad1d2d4b274b6054058503c', // P2:huu_bat:huynh_de:1 (REVISIONS-31)
    'v3u-UDI6aHV1X2JhdDpwaHVfbWF1OjE': '698a8a04f9de9cb4784a832cd9130c74b414ff08e376ec246f02b14170ead74b', // P2:huu_bat:phu_mau:1 (REVISIONS-31)
    'v3u-UDI6aHV1X2JhdDpwaHVjX2R1Yzox': '9d11b4839047f13a0adf552a4cf9237d7bd37db1cf811f2312c5fba521c1d671', // P2:huu_bat:phuc_duc:1 (REVISIONS-31)
    'v3u-UDI6aHV1X2JhdDp0YXRfYWNoOjE': '3e6ff487b5e9e1cb42b28aaa9ef3e80e1f2f3bc5e3c7d0fa9200f312753010a7', // P2:huu_bat:tat_ach:1 (REVISIONS-31)
    'v3u-UDI6aHV1X2JhdDp0aGllbl9kaTox': 'b7a52613e559bd254133bd8844400ab7245309eac39559905b3a7afe78f769bc', // P2:huu_bat:thien_di:1 (REVISIONS-31)
    'v3u-UDI6aHV1X2JhdDp0dV90dWM6MQ': '6eb79227793eb6ebc9db1e954e96544b2e8dfdc4de15573505dbda2032ffa373', // P2:huu_bat:tu_tuc:1
    'v3u-UDI6bG9jX3RvbjpkaWVuX3RyYWNoOjI': '06dcdb3f7a14b18efc0a0d2715a6340c2aae7f46f1643e97435a255857ea54e0', // P2:loc_ton:dien_trach:2 (REVISIONS-31)
    'v3u-UDI6bG9jX3RvbjpwaHVfbWF1OjE': 'd314bf148efb4ea3acf9ef80b93ba4aa73c55fb8a353416ddefbef30f5a1c6d5', // P2:loc_ton:phu_mau:1 (REVISIONS-31)
    'v3u-UDI6bG9jX3RvbjpwaHVjX2R1Yzox': '4c337918fc144a05c680ab543197a1dac87094e5ed35eb1d8943b1a6b81e10cc', // P2:loc_ton:phuc_duc:1 (REVISIONS-31)
    'v3u-UDI6bG9jX3Rvbjp0aGllbl9kaTox': 'c64164dabbb90f54cbb7a7fb7a2c048ca817b1741b66a250040c8d35959363c8', // P2:loc_ton:thien_di:1 (REVISIONS-34 V3-QA-102)
    'v3u-UDI6dGFfcGh1OmRpZW5fdHJhY2g6MQ': '374c4f75152056e83e3ac5c507dea907ecdb74f453e16360c84f0b92aa62216d', // P2:ta_phu:dien_trach:1 (REVISIONS-31)
    'v3u-UDI6dGFfcGh1Omh1eW5oX2RlOjE': 'c73667214edbf271a2db6086a53912b14c4fed8eb53f640942911341c8604c84', // P2:ta_phu:huynh_de:1 (REVISIONS-31)
    'v3u-UDI6dGFfcGh1OnBodV9tYXU6MQ': '61a7fe4585e9ad01f41012c631f0cb198b65a0bad0f86f70426c65d6d92665d3', // P2:ta_phu:phu_mau:1 (REVISIONS-31)
    'v3u-UDI6dGFfcGh1OnRhdF9hY2g6MQ': 'd1b96fd9dd716ec2f4d34edde06f8b021f8f3bc275e96032d9c40cee19f06bd8', // P2:ta_phu:tat_ach:1 (REVISIONS-31)
    'v3u-UDI6dGFfcGh1OnRoaWVuX2RpOjE': '7143c7030bf11bddd8564ada4c9c1cf41141e0972d5b06c0db8354c524e9c21d', // P2:ta_phu:thien_di:1 (REVISIONS-31)
    'v3u-UDI6dmFuX2todWM6dGhpZW5fZGk6MQ': '265febc4c68202a0a9feed11b0f3ffd153fc55cc877a034e8cd4d9fd4051513b', // P2:van_khuc:thien_di:1
    'v3u-UDI6dmFuX3h1b25nOnRhdF9hY2g6MQ': '6bf017d66a23892189136c6c52a03700dd05f67ad1e4e1d4abf4c7d1e90f9b19', // P2:van_xuong:tat_ach:1 (REVISIONS-31)
    'v3u-UDI6dmFuX3h1b25nOnRoaWVuX2RpOjE': '1ee58ecc3153efea2873613f594af819a93bbfb85957c59a16ecdff065c7c7f5', // P2:van_xuong:thien_di:1 (REVISIONS-31)
    // Tier-1 W26 Supporting-Star AUTHORITY_V2-cited units (33 units / 24 cells): 7 Round-1 + 17 Round-2 (REVISIONS-34) + 9 Round-3 (REVISIONS-35) by carbon-high-editorial:
    'v3u-UDI6ZGFfbGE6bWVuaDox': '624c6d6fcb6240b5e6efe6c495ca183db215b11b15288405d3d09ca249d2b834', // P2:da_la:menh:1
    'v3u-UDI6a2luaF9kdW9uZzpkaWVuX3RyYWNoOjE': '1d90245b3b62133b8633ec51a8d1600d1a18b7733a023d5f9c2b39a49cedfffa', // P2:kinh_duong:dien_trach:1
    'v3u-UDI6a2luaF9kdW9uZzpub19ib2M6MQ': 'a2e9e3bf219f1111c938a7a62b7efd97da8f3c7c7762825426078c4873812bbc', // P2:kinh_duong:no_boc:1
    'v3u-UDI6a2luaF9kdW9uZzpxdWFuX2xvYzox': 'd4f771c4aafcd429fc12f58221ad438d6685688a1a1f25c1433ed27cf3c2a6b9', // P2:kinh_duong:quan_loc:1
    'v3u-UDI6a2luaF9kdW9uZzp0YWlfYmFjaDox': '0285853da2b786c979b44a6a318ad04aeb7ae172a114df93cde1d9b5f071c870', // P2:kinh_duong:tai_bach:1
    'v3u-UDI6dmFuX2todWM6cGh1X21hdTox': '84457cf69db99b32f193cf94745d98944f3d86b318b89ed212e1ed1b176122dc', // P2:van_khuc:phu_mau:1
    'v3u-UDI6ZGFfbGE6ZGllbl90cmFjaDox': '67d497dc23fd499588b2b53abc0d52f03b65af4da440ba31c63b0be5c235d2a8', // P2:da_la:dien_trach:1
    'v3u-UDI6aG9hX3Rpbmg6ZGllbl90cmFjaDox': '22413eb111d4f765b19bc8ee26faf7fc8efd3edfe6c7f763a0e372f7c0962199', // P2:hoa_tinh:dien_trach:1
    'v3u-UDI6aG9hX3Rpbmg6cGh1X21hdTox': '8d9384d124407ca6bdf1f60770b1fb638541fac1d84d64b14056f97cc8f5e691', // P2:hoa_tinh:phu_mau:1
    'v3u-UDI6aG9hX3Rpbmg6dGhpZW5fZGk6MQ': '66c7d11a2ece87aecb5a5ff43e318b3f0eff8ee20c68247feba8e0b87b008d6d', // P2:hoa_tinh:thien_di:1
    'v3u-UDI6a2luaF9kdW9uZzp0YXRfYWNoOjE': 'c36c271d70df0e6231c3326391f12169f6f77eacd2c0d9d6a482250ad8e9a6d0', // P2:kinh_duong:tat_ach:1
    'v3u-UDI6bGluaF90aW5oOnBodWNfZHVjOjE': 'e77a5f326b7dc70b69dffdc51ee0e99d0ba2de93aa3a6112ffd04bf3387a68f6', // P2:linh_tinh:phuc_duc:1
    'v3u-UDI6bG9jX3RvbjpxdWFuX2xvYzox': 'adf19026b639d4a05798584a387aa9e4b9fbb7a74a1f2bcedbf6445123a8fc7c', // P2:loc_ton:quan_loc:1
    'v3u-UDI6bG9jX3Rvbjp0YXRfYWNoOjE': 'b7b4377897e878d67af9fca6271697fb002d6c4d48fe9c92fbe082534bd43793', // P2:loc_ton:tat_ach:1
    'v3u-UDI6ZGFfbGE6bm9fYm9jOjE': 'd158decf329d26087e8c58b116e274918e7ab51d2bfbe61a2340e211f1ad08c4', // P2:da_la:no_boc:1
    'v3u-UDI6ZGFfbGE6dGhpZW5fZGk6MQ': 'f325a57166b8b9f747d3a4069b1c13197dbdc388b6944cf2a8ca3e8674eb2605', // P2:da_la:thien_di:1
    'v3u-UDI6bG9jX3Rvbjp0dV90dWM6MQ': '25f902776632da6ea735894e852754f09120f6119fe12ec4a9e999dc8d69e141', // P2:loc_ton:tu_tuc:1
    'v3u-UDI6dmFuX3h1b25nOmRpZW5fdHJhY2g6MQ': '6381494e0d9969f98e512dfc95c43b4396122d8d4b9febba7e345b92834109e0', // P2:van_xuong:dien_trach:1
    'v3u-UDI6dmFuX2todWM6aHV5bmhfZGU6MQ': '4960ab4301fa55d9dc63a968f34c745fadb7ade7325bd826f6c443e290f0f246', // P2:van_khuc:huynh_de:1
    'v3u-UDI6dmFuX3h1b25nOmh1eW5oX2RlOjE': 'ae3b59c71cd76a2a5faeee8506940b23d0b90b8b3fe6620511112334819992d5', // P2:van_xuong:huynh_de:1
    'v3u-UDI6ZGFfbGE6cGh1Y19kdWM6MQ': '8d70ecb013289b5227e38a980076ae8c5aab7d9895192e40f48755799e11a5fe', // P2:da_la:phuc_duc:1
    'v3u-UDI6ZGFfbGE6cGh1Y19kdWM6Mg': 'e11506ec324a979d83fb03909ef9ec8353df1763a508c4457170f2396087e352', // P2:da_la:phuc_duc:2
    'v3u-UDI6ZGFfbGE6cGh1Y19kdWM6Mw': '978daf93844e53b0442f87a243596db6f9975ff6ec4c75fa8208682e4e47e64e', // P2:da_la:phuc_duc:3
    'v3u-UDI6ZGFfbGE6cGh1Y19kdWM6NA': '830c649ebe169582b292e581eb717e52522799f9c090a9a2ce276afc3501bb67', // P2:da_la:phuc_duc:4
    'v3u-UDI6a2luaF9kdW9uZzp0aGllbl9kaTox': '9056ef307d4f1bddd0b163520da42e9cd929b6983b163e976b2f36109ba08406', // P2:kinh_duong:thien_di:1
    'v3u-UDI6a2luaF9kdW9uZzp0aGllbl9kaToy': 'c198b36f5cc1cf2bcb486c38cc6569c006e70da1ce3bb274b934a3761235f0c7', // P2:kinh_duong:thien_di:2
    'v3u-UDI6a2luaF9kdW9uZzp0aGllbl9kaToz': 'c6465c2607a51c6396f20ac1534287ac5a4eea57ef0f883db524ebdc54ad622a', // P2:kinh_duong:thien_di:3
    'v3u-UDI6dmFuX2todWM6bm9fYm9jOjE': '5cb3d4905d7f987daaf91fa5aecf8261c959d9bb6a925f8b080f1b35ece073f4', // P2:van_khuc:no_boc:1
    'v3u-UDI6dmFuX2todWM6bm9fYm9jOjI': '4ff7f39e855e019ffa11afb2d619e14c2847c92600088000658b4dfad9688ab3', // P2:van_khuc:no_boc:2
    'v3u-UDI6dmFuX2todWM6bm9fYm9jOjM': '714174e519e212cbfaad99e6a883a78ecd5f9bcdca6a116ffc0ff426e627f371', // P2:van_khuc:no_boc:3
    'v3u-UDI6ZGFfbGE6dGFpX2JhY2g6MQ': 'cf11b60c0805aa2c9dfde222a4633a447853743ad4f31e0e649de8b119b6370c', // P2:da_la:tai_bach:1
    'v3u-UDI6ZGFfbGE6dGFpX2JhY2g6Mg': '837d657a3c4a35ec54f98deea702a1ab7686bf0155b0916b7b1dea099fb053b1', // P2:da_la:tai_bach:2
    'v3u-UDI6ZGFfbGE6dGFpX2JhY2g6Mw': '50810c73d2a11fb1a213b7de6c346e254237116438a6275f455546904c6e4fc3', // P2:da_la:tai_bach:3
    // Explicit S004 pure-J2 Supporting-Star units (41 units / 30 cells) + P2:cu_mon:tu_tuc:2 successor (retiring :1):
    'v3u-UDI6ZGlhX2tob25nOnRhdF9hY2g6MQ': 'c86800d7ab84fe848b6de0cf1dde936845d207ac293eb3d674b55390d73cf6a9', // P2:dia_khong:tat_ach:1
    'v3u-UDI6ZGlhX2tpZXA6dGF0X2FjaDox': 'd40e73e52eefef4984339b8461b995f106dec4897339f04e7217e745ae2dba88', // P2:dia_kiep:tat_ach:1
    'v3u-UDI6ZGlhX2tob25nOm5vX2JvYzox': '937bc698b3eb1d9f03f6caf1491b36840079fb6ed6b235b20907b5dd9f6861d6', // P2:dia_khong:no_boc:1
    'v3u-UDI6ZGlhX2tpZXA6bm9fYm9jOjE': '5604882757d170d247b1bde845daf1b45c06cdf09951f5b0390294c80de35902', // P2:dia_kiep:no_boc:1
    'v3u-UDI6ZGlhX2tob25nOnF1YW5fbG9jOjE': 'd6f177f1616a0f554075cc58d64a0f1f7fad7b6604238398d5d628292044fc83', // P2:dia_khong:quan_loc:1
    'v3u-UDI6ZGlhX2tpZXA6cXVhbl9sb2M6MQ': '4114c99dc6ecc654f2ea20509996575c07f09664f1af622dfd21f0a48cd3a3f8', // P2:dia_kiep:quan_loc:1
    'v3u-UDI6ZGlhX2tob25nOmh1eW5oX2RlOjE': 'c6626c2136b266b9917d2b81e83842f00cc0c72d8751e1453169ee9ab71213e0', // P2:dia_khong:huynh_de:1
    'v3u-UDI6ZGlhX2tpZXA6aHV5bmhfZGU6MQ': '26c94d603f7ceab691744d3202d3e3de1b5a3ab377280db4d0571dd88eccc049', // P2:dia_kiep:huynh_de:1
    'v3u-UDI6ZGlhX2tob25nOnRoaWVuX2RpOjE': '4234bfce2d6cc87e26abfa461000a577ca3736eb8c5966160a1527925d985181', // P2:dia_khong:thien_di:1
    'v3u-UDI6ZGlhX2tpZXA6dGhpZW5fZGk6MQ': '5f32d620d40339946072d226a0ac6b7bffb053b00abed01e44d841d8f0caccd6', // P2:dia_kiep:thien_di:1
    'v3u-UDI6ZGlhX2tob25nOmRpZW5fdHJhY2g6MQ': '81b607ab0a1da05c3ce9550210d36774f1582a41fae4c3649a301f21b49a2d69', // P2:dia_khong:dien_trach:1
    'v3u-UDI6ZGlhX2tpZXA6ZGllbl90cmFjaDox': 'b10820a4f43c3356f02c71ab2dfab9e17af6354d6162d2c019463ae231b8344b', // P2:dia_kiep:dien_trach:1
    'v3u-UDI6ZGFpX2hhbzpkaWVuX3RyYWNoOjE': '5f115ffdc59bdb57882efe905a63a8b88035a7f644ddd2d0a895747a92fc7354', // P2:dai_hao:dien_trach:1
    'v3u-UDI6dGlldV9oYW86ZGllbl90cmFjaDox': 'f8ca631f5a8872c2ea44ab2a12642b9db4cef8fcc96381acbbe9f02d76dae891', // P2:tieu_hao:dien_trach:1
    'v3u-UDI6ZGFpX2hhbzpwaHVfdGhlOjE': '073a8ae78cd9ea6ea8e10338a00e526ace343cb947fc0ee9e79c27ce585da46f', // P2:dai_hao:phu_the:1
    'v3u-UDI6dGlldV9oYW86cGh1X3RoZTox': '9f0a751c51e7e2852a6bac6ca1991615eb5a4b7aac913dd98210315d72d7d303', // P2:tieu_hao:phu_the:1
    'v3u-UDI6ZGFpX2hhbzpwaHVjX2R1Yzox': '06fbffb3f2702e1b8aabc8cff5afb45afb6921266ff19d576a72229179364584', // P2:dai_hao:phuc_duc:1
    'v3u-UDI6dGlldV9oYW86cGh1Y19kdWM6MQ': 'b82cc7ae915213d2e96ff45e37d4c46091ff8ac00e4203e57227888693a8922e', // P2:tieu_hao:phuc_duc:1
    'v3u-UDI6ZGFpX2hhbzp0YWlfYmFjaDox': 'e98442594f06b8d4b3cf8e7f4957c0124421c724a07fc901100a6de3a8dbe4b3', // P2:dai_hao:tai_bach:1
    'v3u-UDI6dGlldV9oYW86dGFpX2JhY2g6MQ': '091b4cfc4658f6b4b059c25679c7227f9b948eea16aaa26d5fb53c1907124b74', // P2:tieu_hao:tai_bach:1
    'v3u-UDI6a2luaF9kdW9uZzpwaHVfdGhlOjE': 'e6f7812463cfdee3097006df7ad6ef614406d8ee3b3289efbf09a9cb35d73d59', // P2:kinh_duong:phu_the:1
    'v3u-UDI6a2luaF9kdW9uZzpwaHVfdGhlOjI': '12058b0929fb6f4c25cc584dc8a68fd90d914b4b78e21a07692ed85433f845b9', // P2:kinh_duong:phu_the:2
    'v3u-UDI6a2luaF9kdW9uZzpwaHVfdGhlOjM': '80c0521f227173c293912c88ab8839151359acc75f7acc1abea4793ae86e5e09', // P2:kinh_duong:phu_the:3
    'v3u-UDI6ZGFfbGE6cGh1X3RoZTox': '78523d53b0136c1a311fcbbb3401358e911fea8f7f3a257379d369886adc986d', // P2:da_la:phu_the:1
    'v3u-UDI6ZGFfbGE6cGh1X3RoZToy': '58af3059422bb35d6b1ec1d9c438f4ec06b0e22fd3774b70cbd7239c57bc24c4', // P2:da_la:phu_the:2
    'v3u-UDI6ZGFfbGE6cGh1X3RoZToz': '58657e0ed0faefbdaa281098fc5484cdd9b7146413f20d232fd2f89c7992daf5', // P2:da_la:phu_the:3
    'v3u-UDI6a2luaF9kdW9uZzpwaHVjX2R1Yzox': '16bd3c7aa1487c389d7ff40b28cfd5729a38a11abd5c1bd0079d9a16add85713', // P2:kinh_duong:phuc_duc:1
    'v3u-UDI6a2luaF9kdW9uZzpwaHVjX2R1Yzoy': '177690a7a3bdc5864c77d1da7610dbf2ac9a19298aeecc7e49d941416231e6a7', // P2:kinh_duong:phuc_duc:2
    'v3u-UDI6a2luaF9kdW9uZzpwaHVjX2R1Yzoz': 'bb8b12d9bb74f8e18cc84182bc01a8197f9e2ce9996cbd661eda96b4dc4f6f8c', // P2:kinh_duong:phuc_duc:3
    'v3u-UDI6a2luaF9kdW9uZzpwaHVjX2R1Yzo0': 'b7ac31a3844f46827f2221905cf6716cf9f89fbf99cfc94fe2c6340fd805089d', // P2:kinh_duong:phuc_duc:4
    'v3u-UDI6bGluaF90aW5oOnRoaWVuX2RpOjE': '0a35f894ca99512d2eeb98fb9a57db2ca67d6bd42d6d623b156398102b0e9f97', // P2:linh_tinh:thien_di:1
    'v3u-UDI6bGluaF90aW5oOnRoaWVuX2RpOjI': 'bf8daac063634198caf316e08c5a89509a5cb2b9fb82318edf92ebee5834abf5', // P2:linh_tinh:thien_di:2
    'v3u-UDI6aHV1X2JhdDpub19ib2M6MQ': '8ad0b46132db13cbc987856efcac9758264d5ae0fb2661ad520e1866ccb64854', // P2:huu_bat:no_boc:1
    'v3u-UDI6bG9jX3Rvbjpub19ib2M6MQ': 'f053567dc0a74c71d76d969f3842421bafe97de7e172ad1eb7e8a82aa2085b2b', // P2:loc_ton:no_boc:1
    'v3u-UDI6bG9jX3Rvbjp0YWlfYmFjaDox': 'a7567dd9ed0d223fa8be6cdcf57f837c620185da4ce5ecfe15589c1b8be594fb', // P2:loc_ton:tai_bach:1
    'v3u-UDI6dGFfcGh1OnRhaV9iYWNoOjE': 'b0a871a1e665a92f936ca6721535d4522a7835b50c2dcffef79819d53106b7cd', // P2:ta_phu:tai_bach:1
    'v3u-UDI6dGFfcGh1OnRhaV9iYWNoOjI': '6fcb4d8ef681e51ce49df586271cf887d40d8788fff09ac88ffd582e09687dee', // P2:ta_phu:tai_bach:2
    'v3u-UDI6aHV1X2JhdDp0YWlfYmFjaDox': '53b5ed2e2e9828d60035a915c7783634d03d0dd38dc7947a0ca8ab40b350eac6', // P2:huu_bat:tai_bach:1
    'v3u-UDI6aHV1X2JhdDp0YWlfYmFjaDoy': '4d3fb797bda95be3f095a71810758803932d192a4211c25e1afc664d71426c31', // P2:huu_bat:tai_bach:2
    'v3u-UDI6dmFuX2todWM6cXVhbl9sb2M6MQ': 'b7debc55bec7736ba48ce19ca3f8bdf2be5784f3acb7db02c4621e0c2b3fea3d', // P2:van_khuc:quan_loc:1
    'v3u-UDI6dmFuX2todWM6cXVhbl9sb2M6Mg': '82873811418f293574159c00bef0062dc8a20851be198f8995b16e26721ed059', // P2:van_khuc:quan_loc:2
    'v3u-UDI6Y3VfbW9uOnR1X3R1Yzoy': '16ef77bf19bcff4e1e88e966b0bbb96121934b2cd8578e674d261815c81e6947', // P2:cu_mon:tu_tuc:2
    // Controlled Level-C derived supporting-star contextual cohorts (table-driven via supportingLevelCCohorts.js):
    ...Object.fromEntries(SUPPORTING_LEVELC_UNIT_IDS.map(id => [tokenOf(id), SUPPORTING_LEVELC_CONTENT_DIGESTS[id]])),
    // Phase C1 governed post-release QA remediation overrides (REVISIONS-44/45, V3-QA-181..347; 167 Level-C units):
    'v3u-UDI6dGF1X3RodTp0YWlfYmFjaDox': '2ea49519e3df490ad8c8fb0b2e7e598280609efc080b4948474365aa748a8b54', // P2:tau_thu:tai_bach:1
    'v3u-UDI6Z2lhaV90aGFuOnBodWNfZHVjOjE': '358b0b529570957575ab484f9dfc11d2ea515f50736632a5303963f891b13b64', // P2:giai_than:phuc_duc:1
    'v3u-UDI6cGh1b25nX2NhYzp0aGllbl9kaTox': 'd9919d03dadc636c658f8ac55a85e34890586bc3282f5d98c4b54dd6a07a061a', // P2:phuong_cac:thien_di:1
    'v3u-UDI6bG9uZ190cmk6dGhpZW5fZGk6MQ': '57793b9eb73715312bf432a08bd7e8ba5969477a4c193a5ac9b18d2f503a22d1', // P2:long_tri:thien_di:1
    'v3u-UDI6dHJ1Y19waHU6cXVhbl9sb2M6MQ': '1a20a919103d0a1c71a3afd4bb9e7f06a74009dee9bb04f77672177b49609b3a', // P2:truc_phu:quan_loc:1
    'v3u-UDI6dGF1X3RodTpwaHVfbWF1OjE': '74fce366bda090f55ea3508d6691c94329908e1be670056c0b65fddeaaa6b66a', // P2:tau_thu:phu_mau:1
    'v3u-UDI6dGF1X3RodTpub19ib2M6MQ': '24b875c55e78d2cbc78babe5b0863ebbbdcea0174a610d26962d0f9cf3f2f366', // P2:tau_thu:no_boc:1
    'v3u-UDI6dGF1X3RodTp0aGllbl9kaTox': '897e439a66bd496c8934117308f064ac96961942e60bf098326251ddee67aceb', // P2:tau_thu:thien_di:1
    'v3u-UDI6dGF1X3RodTpwaHVfdGhlOjE': 'd13291b46f00752a183ab3390992b57bdade46c053f3e95b1c26de3585c88742', // P2:tau_thu:phu_the:1
    'v3u-UDI6dGF1X3RodTpodXluaF9kZTox': '2439059cfa65f9473efc3a033864eb8296ad9dc3e2f2070f5ff5078be1955a62', // P2:tau_thu:huynh_de:1
    'v3u-UDI6Z2lhaV90aGFuOnBodV9tYXU6MQ': '3c95fa80f7909ffc94a23d5cb791153313b2f6d996048cb5f09993218a0bbefc', // P2:giai_than:phu_mau:1
    'v3u-UDI6Z2lhaV90aGFuOnF1YW5fbG9jOjE': '64ab545237259b62b967f3530e8c4204d6aa6d326bafed0cc13adf5bab6ee9d3', // P2:giai_than:quan_loc:1
    'v3u-UDI6Z2lhaV90aGFuOm5vX2JvYzox': 'a629b14f2138a8353f784669568e8762ead8c1c4100a2fb2a09b7aa784448b39', // P2:giai_than:no_boc:1
    'v3u-UDI6Z2lhaV90aGFuOnRoaWVuX2RpOjE': '86a1755896f056557610e5bd480e8ce504017d8b392a69bb342b1c64d7432128', // P2:giai_than:thien_di:1
    'v3u-UDI6Z2lhaV90aGFuOnR1X3R1Yzox': 'b9a5d1a243eb14c27fb09f03e133a1cf21013aca1893f8e95d7933a51b2321ed', // P2:giai_than:tu_tuc:1
    'v3u-UDI6Z2lhaV90aGFuOnBodV90aGU6MQ': 'c6e41185fa20e09362b6dd4fd41b0f48d1a30fb63e0f78ba1df51115405c930d', // P2:giai_than:phu_the:1
    'v3u-UDI6Z2lhaV90aGFuOmh1eW5oX2RlOjE': '6b2d3d67f443c2568b32973deeb75f5b233c57c6c5e24b8dae2edc4fadb32cc0', // P2:giai_than:huynh_de:1
    'v3u-UDI6cGh1b25nX2NhYzpwaHVfbWF1OjE': '2b7b8d2cfd3a839dac11bee119da931197aedbeb7a97de9e4b5ca7d3211b3f7c', // P2:phuong_cac:phu_mau:1
    'v3u-UDI6cGh1b25nX2NhYzpub19ib2M6MQ': 'fe1da458b303321cbd66e03abf36d3acf8a28cbc1d06faf64052d18caf1d5a35', // P2:phuong_cac:no_boc:1
    'v3u-UDI6cGh1b25nX2NhYzpodXluaF9kZTox': '9db75aafd441cb3d72d89f0fed388d26724e1a4d7954568a4bc7a2f376fdfd09', // P2:phuong_cac:huynh_de:1
    'v3u-UDI6bG9uZ190cmk6cGh1X21hdTox': '84a313be636fbe148d86069a3d0eb4e1ed8e3bcd29986ab77014fdc0102b7c21', // P2:long_tri:phu_mau:1
    'v3u-UDI6bG9uZ190cmk6bm9fYm9jOjE': '50446fbd91ad35cf141d560b2252236dd0daf7362b95d79e949451634775fdb2', // P2:long_tri:no_boc:1
    'v3u-UDI6bG9uZ190cmk6aHV5bmhfZGU6MQ': 'aee5e9f5f9633680d0fac6bf68f41a828158cc707455bd44018db4b061a84d46', // P2:long_tri:huynh_de:1
    'v3u-UDI6dHJ1Y19waHU6bWVuaDox': '674eb0fc023bdda06d34e7bb1c42e0916517c4870eb9cd122714658f426e71f2', // P2:truc_phu:menh:1
    'v3u-UDI6dHJ1Y19waHU6cGh1X21hdTox': '4695cbf46ec38da889b6a0eb4dba98d84a82282e09216d9a1e18b77045d0c4eb', // P2:truc_phu:phu_mau:1
    'v3u-UDI6dHJ1Y19waHU6cGh1Y19kdWM6MQ': '2191c726ff27b13211ee4a22aeca1393ba80170bbf949f227b5f8265bfe641b5', // P2:truc_phu:phuc_duc:1
    'v3u-UDI6dHJ1Y19waHU6ZGllbl90cmFjaDox': '6ffa9d49b02af32a96eeba69157602c9b6f46b4fcf66ee72db31f3162cd1279d', // P2:truc_phu:dien_trach:1
    'v3u-UDI6dHJ1Y19waHU6bm9fYm9jOjE': 'd42f782f5dcac78fb28117b4e568b3387394435e0e87c188f440034eb34970e3', // P2:truc_phu:no_boc:1
    'v3u-UDI6dHJ1Y19waHU6dGhpZW5fZGk6MQ': 'feac667bd82a69769a3da2320c8c34cff4f2fd70414eaa571d0cc5796994cde6', // P2:truc_phu:thien_di:1
    'v3u-UDI6dHJ1Y19waHU6dGF0X2FjaDox': 'be7e33f94005380c6d431659d56269196160f2118d823c818860b2105ce9c583', // P2:truc_phu:tat_ach:1
    'v3u-UDI6dHJ1Y19waHU6dGFpX2JhY2g6MQ': 'be87ba42939db88e4fbc4d69c2be04a402db106cc14c64b92d8527a27eafae68', // P2:truc_phu:tai_bach:1
    'v3u-UDI6dHJ1Y19waHU6dHVfdHVjOjE': '30a51f07724c15570e11199a206077ed8b4ff296eebee2b91b377b446bcf1ddc', // P2:truc_phu:tu_tuc:1
    'v3u-UDI6dHJ1Y19waHU6cGh1X3RoZTox': '1d9ca36267bdc7b574f8a9029c27e7da28c2d5099737ee04ef06e93330073800', // P2:truc_phu:phu_the:1
    'v3u-UDI6ZGlhX2tpZXA6cGh1X21hdTox': '2a798bd6fb4553b78c31bec1cb979633a7268e1f42818222be5e9d503b1f20bb', // P2:dia_kiep:phu_mau:1
    'v3u-UDI6ZGlhX2tpZXA6cGh1Y19kdWM6MQ': 'cd9c2597f8c26fb2fb822e9c1e9974eff9e2762ea4d42299db46d0fa1a20f3df', // P2:dia_kiep:phuc_duc:1
    'v3u-UDI6ZGlhX2tpZXA6dGFpX2JhY2g6MQ': '0893494b9a039d9f24ed95e0fe0a6adbdb2641455ac3c9b5139cc7bc7d04ee51', // P2:dia_kiep:tai_bach:1
    'v3u-UDI6ZGlhX2tpZXA6dHVfdHVjOjE': 'd5b6d70ee14d9942b74fe38797ac375fa45a41473556d177e8ad6043cefc08e3', // P2:dia_kiep:tu_tuc:1
    'v3u-UDI6ZGlhX2tpZXA6cGh1X3RoZTox': '440edaf981539728090fac96512d29ad2d0d76601184d421cc7b3aa059890a60', // P2:dia_kiep:phu_the:1
    'v3u-UDI6ZHVvbmdfcGh1Om1lbmg6MQ': '95beefff0196e16e202a1bdda9e3143f48cfda530a6580089b276b742ae7984a', // P2:duong_phu:menh:1
    'v3u-UDI6ZHVvbmdfcGh1OnBodV9tYXU6MQ': 'ce64377540495b8bd42e855bc7da61feb8ad1660a746f415cc2b325bed34c043', // P2:duong_phu:phu_mau:1
    'v3u-UDI6ZHVvbmdfcGh1OnBodWNfZHVjOjE': '385a9e74759db3f24b4a5fd5a9e8edd7acb0d110337d44a7f3af84f427a398f9', // P2:duong_phu:phuc_duc:1
    'v3u-UDI6ZHVvbmdfcGh1OmRpZW5fdHJhY2g6MQ': 'ec1e40c0151d8adb22c16b643589d2239f02f895cb7af6606a251c2b5aa7960d', // P2:duong_phu:dien_trach:1
    'v3u-UDI6ZHVvbmdfcGh1OnF1YW5fbG9jOjE': '35be6aca2d3db78bf5527eb25090c166fbf15f7adab76fe076e873c99b255f2e', // P2:duong_phu:quan_loc:1
    'v3u-UDI6ZHVvbmdfcGh1Om5vX2JvYzox': 'c6acc83e6ba945ac7d632d9ffa4cb60d373c8ff912e757c935c18deadfef4bc6', // P2:duong_phu:no_boc:1
    'v3u-UDI6ZHVvbmdfcGh1OnRoaWVuX2RpOjE': '290b394da5c853420ce9ff5de68b0c3ad4dc88b19beee37ce2542a47f28f552a', // P2:duong_phu:thien_di:1
    'v3u-UDI6ZHVvbmdfcGh1OnRhdF9hY2g6MQ': '73110fafa8ab5712f6f981239081acac7525b45a84ed06b9e4bef2967b386e9e', // P2:duong_phu:tat_ach:1
    'v3u-UDI6ZHVvbmdfcGh1OnRhaV9iYWNoOjE': '04f13d1a9258b70653d19a2d395380382db25d2dea431ce1ed79aca73efa2528', // P2:duong_phu:tai_bach:1
    'v3u-UDI6ZHVvbmdfcGh1OnR1X3R1Yzox': 'b167a9f85498f0605cc3a96635aa545134779b117275be36c1f0ca4224605093', // P2:duong_phu:tu_tuc:1
    'v3u-UDI6ZHVvbmdfcGh1OnBodV90aGU6MQ': '30a03a596df54e5218ea9141c69aa25d3323d790fd23c6b12cd13ab2ec4986e4', // P2:duong_phu:phu_the:1
    'v3u-UDI6ZHVvbmdfcGh1Omh1eW5oX2RlOjE': '73c2202e48e497eec55353f8ac40c4d69da2291bd9481b954504fc9678f86da8', // P2:duong_phu:huynh_de:1
    'v3u-UDI6dGhpZXVfZHVvbmc6bWVuaDox': 'aaba55f7b56b3a832aad4247b23b852fa27ab73d2be6013086bbe27da106c604', // P2:thieu_duong:menh:1
    'v3u-UDI6dGhpZXVfZHVvbmc6cGh1X21hdTox': '4544273da61ef19900e3caf61532667f109f4eac313c2d6b59de1ae775c6e25e', // P2:thieu_duong:phu_mau:1
    'v3u-UDI6dGhpZXVfZHVvbmc6cGh1Y19kdWM6MQ': '0a78ce0982c4a8d2af65584b153f5a26d8d8a23062bc0aa4f8d1d603c769918c', // P2:thieu_duong:phuc_duc:1
    'v3u-UDI6dGhpZXVfZHVvbmc6ZGllbl90cmFjaDox': 'a024a016e06c1bfdfbfa4c2b38dc0f5d0f97edaf3e3e8e9c2b36e214b8c718a6', // P2:thieu_duong:dien_trach:1
    'v3u-UDI6dGhpZXVfZHVvbmc6cXVhbl9sb2M6MQ': '36a35eedff5933aaa4926af3f91f60421caa04249670790fd34e9430da289a28', // P2:thieu_duong:quan_loc:1
    'v3u-UDI6dGhpZXVfZHVvbmc6bm9fYm9jOjE': 'd7b1a863db00515f1ddd1c8c3ae743cfb9b775521d92c615de5434abd73e19c1', // P2:thieu_duong:no_boc:1
    'v3u-UDI6dGhpZXVfZHVvbmc6dGhpZW5fZGk6MQ': '2fd00f8c5f42510d6965e83bb303f2a13209e8a8d935ecfa9f6e1c508d28c094', // P2:thieu_duong:thien_di:1
    'v3u-UDI6dGhpZXVfZHVvbmc6dGF0X2FjaDox': '0c594a0512758bd7501a47d30b811cd33d7056c460dc19abd3ac6a408891d284', // P2:thieu_duong:tat_ach:1
    'v3u-UDI6dGhpZXVfZHVvbmc6dGFpX2JhY2g6MQ': '3dfdaf0c942236da73b582f8b4c9c22763a34d1b9bab86bbce7d83c7ae371a11', // P2:thieu_duong:tai_bach:1
    'v3u-UDI6dGhpZXVfZHVvbmc6dHVfdHVjOjE': 'f51a7f38cc94a08266cadba21099d17dcc7bf51abd792e1e848ecc1ec8fa148a', // P2:thieu_duong:tu_tuc:1
    'v3u-UDI6dGhpZXVfZHVvbmc6cGh1X3RoZTox': '35378f5bb8e55ad758147701db2794dd248458ffce90f33e95f8caa2924013da', // P2:thieu_duong:phu_the:1
    'v3u-UDI6dGhpZXVfZHVvbmc6aHV5bmhfZGU6MQ': '45d29b3fb8e522d8eaf86a4762c3da26ac90e02669e332e752ff546a0dc9048c', // P2:thieu_duong:huynh_de:1
    'v3u-UDI6dGF1X3RodTptZW5oOjE': '1e5cf2efd584f2c694bf40d9a0ed9c77d2734566fa7bf9595a46d5b958fb2b66', // P2:tau_thu:menh:1
    'v3u-UDI6dGF1X3RodTpwaHVjX2R1Yzox': '4222a320b40b6e991e0617e507b219a6d301a0dfd6aa861aaf16eecb5bc6ad8f', // P2:tau_thu:phuc_duc:1
    'v3u-UDI6dGF1X3RodTpkaWVuX3RyYWNoOjE': '1ad8c410e9457ae2cbc6b2a8a7922c898417704bb0d93397a7f5aa04463334e3', // P2:tau_thu:dien_trach:1
    'v3u-UDI6dGF1X3RodTpxdWFuX2xvYzox': 'fd0e952a4a774d72fe40d4b06a4067b8ab5db6247a9be207e74baa334e2a8fb2', // P2:tau_thu:quan_loc:1
    'v3u-UDI6dGF1X3RodTp0YXRfYWNoOjE': '2ea097cc27a171dec0dda9635460cc28dc10452d28201cc4dc0a2c36225b80e4', // P2:tau_thu:tat_ach:1
    'v3u-UDI6dGF1X3RodTp0dV90dWM6MQ': '66eca97b6243ee8bf576078c0d68d4e155b1c9f0a8debe658a8f306993ff3fde', // P2:tau_thu:tu_tuc:1
    'v3u-UDI6Z2lhaV90aGFuOm1lbmg6MQ': '107734deef2eaf6eb9feb650dbc663e7833fa91272283c18b9d2d3ef3f4ec66c', // P2:giai_than:menh:1
    'v3u-UDI6Z2lhaV90aGFuOnRhdF9hY2g6MQ': '8ddcdf37ff181a57099cdc6f87e378b3bd132346d77251f679384edbdbff861e', // P2:giai_than:tat_ach:1
    'v3u-UDI6ZGF1X3F1YW46bWVuaDox': '2e055148a6a26e13844356726abde6001c62b5b462a8eadba9cfb0172978a7de', // P2:dau_quan:menh:1
    'v3u-UDI6ZGF1X3F1YW46cGh1X21hdTox': 'f74293c0439bab18d51513d9f61727e57ac3aa6e68d55fcd3190f158348a1058', // P2:dau_quan:phu_mau:1
    'v3u-UDI6ZGF1X3F1YW46cGh1Y19kdWM6MQ': '0f0aeb44ec186a2edecbca50e15b37978cf4cf35c3022b6fe23f529a36e7989a', // P2:dau_quan:phuc_duc:1
    'v3u-UDI6ZGF1X3F1YW46ZGllbl90cmFjaDox': '03a4f405fb1a9aac52e02d3ea6deaaad10dcd0bc3c39d68e0ec3a6f272efac16', // P2:dau_quan:dien_trach:1
    'v3u-UDI6ZGF1X3F1YW46bm9fYm9jOjE': '03d919beaa32263274c16919730e96f632a8a8d32c9d24f708b5e9d01d2af8c7', // P2:dau_quan:no_boc:1
    'v3u-UDI6ZGF1X3F1YW46dGhpZW5fZGk6MQ': '737a1e644ad8a35924ddb12a1061a2ffaefdd69f89282e9bccf8b7066c1604cb', // P2:dau_quan:thien_di:1
    'v3u-UDI6ZGF1X3F1YW46dGF0X2FjaDox': '6b4c305aadbe83f8f7f7e69ecf427fde3d0d4fb38a51259015efb52e58854dcc', // P2:dau_quan:tat_ach:1
    'v3u-UDI6ZGF1X3F1YW46dGFpX2JhY2g6MQ': '09918a5327f44b838767ac7154bda2db3cca00b4c664301094eb031c9b5537fd', // P2:dau_quan:tai_bach:1
    'v3u-UDI6ZGF1X3F1YW46dHVfdHVjOjE': 'fb5c20de8dd865b5677d5c184674ab5d93742007922ef51a96ca49c5d7c02a5d', // P2:dau_quan:tu_tuc:1
    'v3u-UDI6ZGF1X3F1YW46cGh1X3RoZTox': 'd81fd53a5c517398fa2d0f68d8aeebe43ebd9d84789706f17bb68dfc3a7ac30d', // P2:dau_quan:phu_the:1
    'v3u-UDI6ZGF1X3F1YW46aHV5bmhfZGU6MQ': '732fc7582683fc3369c88e840699f72e6001c5ccc4a71cc6bff65b09f9345011', // P2:dau_quan:huynh_de:1
    'v3u-UDI6cGhhX3RvYWk6cGh1X21hdTox': '389f5f7d70b19b3f35467e356856cda59b340742043f6ce2e858d37e8d31900b', // P2:pha_toai:phu_mau:1
    'v3u-UDI6cGhhX3RvYWk6cGh1Y19kdWM6MQ': '162bcb6cae701535cf413186654947ed55f76b0e50bf0dce13e971311ca936f8', // P2:pha_toai:phuc_duc:1
    'v3u-UDI6cGhhX3RvYWk6ZGllbl90cmFjaDox': '8352c9ab98355acac78ce232d1c8861487e38a1d2944470b0f0270eb58078dd3', // P2:pha_toai:dien_trach:1
    'v3u-UDI6cGhhX3RvYWk6cXVhbl9sb2M6MQ': '779698943935c49a15c2d55e78a328dd320efc8a5bf0ef56c69fdcd232ca73ef', // P2:pha_toai:quan_loc:1
    'v3u-UDI6cGhhX3RvYWk6bm9fYm9jOjE': '38a792aed46264b98eb14f8b14a748f1eb11474e88eb7f27ef8c5fcd2e667ac0', // P2:pha_toai:no_boc:1
    'v3u-UDI6cGhhX3RvYWk6dGhpZW5fZGk6MQ': '74ca09e2f6f33502fd39668643220517d8b6928f841b2a3a04eeddf5949957f2', // P2:pha_toai:thien_di:1
    'v3u-UDI6cGhhX3RvYWk6dGF0X2FjaDox': 'e4a8b43fe6f1aab22ad2b4c812d834a18bb8da787a7f076ae2bb7427d6446353', // P2:pha_toai:tat_ach:1
    'v3u-UDI6cGhhX3RvYWk6dGFpX2JhY2g6MQ': '03472e4597e92906d4f9ffc499726ed38982f287bfe30cde2f94f65a14908efe', // P2:pha_toai:tai_bach:1
    'v3u-UDI6cGhhX3RvYWk6dHVfdHVjOjE': 'ecae5b64b45238544ca2019dd5d466c686752d79423f53447af7148112b13537', // P2:pha_toai:tu_tuc:1
    'v3u-UDI6cGhhX3RvYWk6cGh1X3RoZTox': '4f0f408745c37fbd21dad8a91f7f53f317a35bacb930f59a17c6dd12ae174b55', // P2:pha_toai:phu_the:1
    'v3u-UDI6cGhhX3RvYWk6aHV5bmhfZGU6MQ': '79ff8528065f9677460ea8b86f0b5cb9515960113a69c7c1f8cb2e269e21d20a', // P2:pha_toai:huynh_de:1
    'v3u-UDI6cGh1b25nX2NhYzptZW5oOjE': 'ab49326775bbdb118cb911c7337d1e737fc900c6db56dd1b33014c1274b3e7e6', // P2:phuong_cac:menh:1
    'v3u-UDI6cGh1b25nX2NhYzpwaHVjX2R1Yzox': 'a648906225aad4f67fb23ef6cc03480af494c52aa5583c384e5b27ea6020736b', // P2:phuong_cac:phuc_duc:1
    'v3u-UDI6cGh1b25nX2NhYzpkaWVuX3RyYWNoOjE': '0caeb22997aad7a260bdbbc6e580d3a3c314287c2f55aebca510431426a554f9', // P2:phuong_cac:dien_trach:1
    'v3u-UDI6cGh1b25nX2NhYzpxdWFuX2xvYzox': 'c74576a7c38af62b25064087f2acdfbffd10f496531264406400ba682df54ed6', // P2:phuong_cac:quan_loc:1
    'v3u-UDI6cGh1b25nX2NhYzp0YXRfYWNoOjE': '017eb8b068f421bffad0c28b5e3bc3ede48d6683c69a3089333805c259a4183e', // P2:phuong_cac:tat_ach:1
    'v3u-UDI6cGh1b25nX2NhYzp0YWlfYmFjaDox': '4d06e53f086244f0b0bb4c8eb1830e27830204acc673863dc99f181f6c4620e8', // P2:phuong_cac:tai_bach:1
    'v3u-UDI6cGh1b25nX2NhYzp0dV90dWM6MQ': 'db84ef37ba3fd478b10db19f36a417f1ff5e9d0a211b0e73e059f2cfa6b45171', // P2:phuong_cac:tu_tuc:1
    'v3u-UDI6cGh1b25nX2NhYzpwaHVfdGhlOjE': '1c24f8ce3ca89ffdc04601c10c1aa3c76207d50ca0fc910e81973118fdbf1f1e', // P2:phuong_cac:phu_the:1
    'v3u-UDI6bG9uZ190cmk6bWVuaDox': 'ee220d9dca4a6790d2e0b73fde6c400dfffedef08854ed30a9385dae910e9993', // P2:long_tri:menh:1
    'v3u-UDI6bG9uZ190cmk6cGh1Y19kdWM6MQ': '3de1698f8a609221103a0de51996381be3d91838d8ac207970a4dccba6c71148', // P2:long_tri:phuc_duc:1
    'v3u-UDI6bG9uZ190cmk6ZGllbl90cmFjaDox': '649e4c241974e79185caca8a25aa6024b67d68d6d40bc136d0067608976116f6', // P2:long_tri:dien_trach:1
    'v3u-UDI6bG9uZ190cmk6cXVhbl9sb2M6MQ': '2f8cc2f4a5594b1e17c5cb4331ff19e0fa52c62659b5ed9598ef45e9e327d89b', // P2:long_tri:quan_loc:1
    'v3u-UDI6bG9uZ190cmk6dGF0X2FjaDox': 'd5e05194c7b0eb1190570249feede4218c6b61820168f9171054995a8f7079f9', // P2:long_tri:tat_ach:1
    'v3u-UDI6bG9uZ190cmk6dGFpX2JhY2g6MQ': '714bb567cf0e749319ba2469f0d193040a083e059788fe55c64a837f8f8f29ba', // P2:long_tri:tai_bach:1
    'v3u-UDI6bG9uZ190cmk6dHVfdHVjOjE': '3b603633caec88a8abe6a2d6e1fa5284574bb83d9a3ba94d7ccf644fa4234b59', // P2:long_tri:tu_tuc:1
    'v3u-UDI6bG9uZ190cmk6cGh1X3RoZTox': '9f04e62a5fbaac2a550eb2aab07001518180307b459f18d968e0ad36d61a88c6', // P2:long_tri:phu_the:1
    'v3u-UDI6dGhpZW5fcGh1YzptZW5oOjE': '8b992474d3eb042e7388aa3b74ca18fb44d1b0dde9d7ad9ebd5e77b22bd07770', // P2:thien_phuc:menh:1
    'v3u-UDI6dGhpZW5fcGh1YzpwaHVfbWF1OjE': '91fbf79dbfac7984d756a2c7ad15d8bc28525ef0f200516975f1770b29ee916d', // P2:thien_phuc:phu_mau:1
    'v3u-UDI6dGhpZW5fcGh1YzpwaHVjX2R1Yzox': '4f02d759775ed66fb9b583eafeaf845908974e4c555978bbdac39039987477bc', // P2:thien_phuc:phuc_duc:1
    'v3u-UDI6dGhpZW5fcGh1YzpkaWVuX3RyYWNoOjE': 'ff33dba94ab07b9d3fedde49a4542232f9ab9299356ac2969a1479a823f37852', // P2:thien_phuc:dien_trach:1
    'v3u-UDI6dGhpZW5fcGh1YzpxdWFuX2xvYzox': '80acce543bf1e7d642771097e73cdb58331bc865b7cdd08f3de04a82888918a6', // P2:thien_phuc:quan_loc:1
    'v3u-UDI6dGhpZW5fcGh1Yzpub19ib2M6MQ': 'f32d17c25747a9a053a51895eab0f3739dbaa497535fb1b0340301c4976cb0ae', // P2:thien_phuc:no_boc:1
    'v3u-UDI6dGhpZW5fcGh1Yzp0aGllbl9kaTox': '4af58ddd78a86823be48bc6bb702b988277b5898ef6b6f25728a59787afe598b', // P2:thien_phuc:thien_di:1
    'v3u-UDI6dGhpZW5fcGh1Yzp0YXRfYWNoOjE': '1f30b517d0ad284824e10f486487795a9715a3c81fb5f153f1fa363203a3492c', // P2:thien_phuc:tat_ach:1
    'v3u-UDI6dGhpZW5fcGh1Yzp0YWlfYmFjaDox': 'c34c1001a69f9bfb165d9f8d092e67b84fe306c742ffef5d4f983bdd1869f742', // P2:thien_phuc:tai_bach:1
    'v3u-UDI6dGhpZW5fcGh1Yzp0dV90dWM6MQ': '16acf2b7f24a617ec16823f7048377d99177837cfa8829151e562610a62a19d1', // P2:thien_phuc:tu_tuc:1
    'v3u-UDI6dGhpZW5fcGh1YzpwaHVfdGhlOjE': '0f3f006e610a4c5e7b40419497cd7f981f6c78df2314e1782f85f9df6fd9f7a4', // P2:thien_phuc:phu_the:1
    'v3u-UDI6dGhpZW5fcGh1YzpodXluaF9kZTox': 'aa0f0c0109e6dc5bd5bf682a201c9cdd840d9def174bcbd85b8daacf24bbf519', // P2:thien_phuc:huynh_de:1
    'v3u-UDI6dGhpZW5fa2hvbmc6cGh1X21hdTox': '1fec94ebe7452487790f14686e618f43ae873c2e1f804fdb67c0b09496c1c3f8', // P2:thien_khong:phu_mau:1
    'v3u-UDI6dGhpZW5fa2hvbmc6cGh1Y19kdWM6MQ': 'a4268a5462e2fb0bc658de03c71457a4128a71704275babc8cfe076d28c3708f', // P2:thien_khong:phuc_duc:1
    'v3u-UDI6dGhpZW5fa2hvbmc6ZGllbl90cmFjaDox': '9d1bf4cdd7c29f481db7eccbb49b1df644206685eebc20c02bbc43b5860d40f2', // P2:thien_khong:dien_trach:1
    'v3u-UDI6dGhpZW5fa2hvbmc6cXVhbl9sb2M6MQ': '2227f499684a5703c556844121bc4705c5611d43092061d708204fb8c61e0c3c', // P2:thien_khong:quan_loc:1
    'v3u-UDI6dGhpZW5fa2hvbmc6bm9fYm9jOjE': '8e00762c7b62bd0b054f0776282f00ec037b8eef819cdc676400231782de8734', // P2:thien_khong:no_boc:1
    'v3u-UDI6dGhpZW5fa2hvbmc6dGhpZW5fZGk6MQ': '9594597a480341a54d5ad23344d5655343f0c38d88b09d58bf1e3a9a20350d3f', // P2:thien_khong:thien_di:1
    'v3u-UDI6dGhpZW5fa2hvbmc6dGF0X2FjaDox': '9e96060fd42e1d167fdbe4fd41866a9fbcafc082e3876939b33384a83a585426', // P2:thien_khong:tat_ach:1
    'v3u-UDI6dGhpZW5fa2hvbmc6dGFpX2JhY2g6MQ': '8f91be34ad9f2dc48a0e510ba243ca9e7923cc1a657a928f62b6174474142b18', // P2:thien_khong:tai_bach:1
    'v3u-UDI6dGhpZW5fa2hvbmc6dHVfdHVjOjE': '6e1749ef6ca20c8cc59b7758f4f2a77a909d0960d2911715c3b24874869786a6', // P2:thien_khong:tu_tuc:1
    'v3u-UDI6dGhpZW5fa2hvbmc6cGh1X3RoZTox': '413b1568c250f8ab70f04b8db3614c346abbbc77e94fdce718949250249efbd1', // P2:thien_khong:phu_the:1
    'v3u-UDI6dGhpZW5fa2hvbmc6aHV5bmhfZGU6MQ': 'e73a65e73cd8fab5dc4e8972af9593e86c3428d69eac1ff74c6bc736bb399bc6', // P2:thien_khong:huynh_de:1
    'v3u-UDI6ZGFvX2hvYTptZW5oOjE': 'dd246da882f9b58cb5da7d877606c6bc10760e2601a6cd47294b1284170948b7', // P2:dao_hoa:menh:1
    'v3u-UDI6ZGFvX2hvYTpwaHVfbWF1OjE': '5d9e497c5c8f3b5116a1a37f214e2271be2bd037e9269c8199289f677176a255', // P2:dao_hoa:phu_mau:1
    'v3u-UDI6ZGFvX2hvYTpwaHVjX2R1Yzox': '66c276d81442430dca41911d1dd5e8a1558403f7fe564681c87123237ba6d6de', // P2:dao_hoa:phuc_duc:1
    'v3u-UDI6ZGFvX2hvYTpkaWVuX3RyYWNoOjE': '8c6d8193b9c6a88ff68c90a1e708cfaaac5b68d8d15e441ac48d47e8996babb4', // P2:dao_hoa:dien_trach:1
    'v3u-UDI6ZGFvX2hvYTpxdWFuX2xvYzox': '25714e138879e7f841a9251a958fae87071ff75ac7e1ef611d368d594ca0c665', // P2:dao_hoa:quan_loc:1
    'v3u-UDI6ZGFvX2hvYTpub19ib2M6MQ': '6e090a86a881e8c7aa12588ffa6fee22b30e41491af3f10020594243714be1b1', // P2:dao_hoa:no_boc:1
    'v3u-UDI6ZGFvX2hvYTp0aGllbl9kaTox': 'ef39a9435132bf06c5cfad229615d476d5ad1dc2f79bc6cd1b3658093aded0d4', // P2:dao_hoa:thien_di:1
    'v3u-UDI6ZGFvX2hvYTp0YXRfYWNoOjE': '617c487ae75d8e99d0da25575e684ffef4d2b69a64165cb3c13b81c2ce73f374', // P2:dao_hoa:tat_ach:1
    'v3u-UDI6ZGFvX2hvYTp0YWlfYmFjaDox': '125341d446e5a3a0b859ce17543358d56669d04056a334dfb2fce541070440bb', // P2:dao_hoa:tai_bach:1
    'v3u-UDI6ZGFvX2hvYTp0dV90dWM6MQ': 'e5751b00b4382ab2d7d0c22e8bbd18e6b8dadcb26fb8ecaa5c419acaef3261fb', // P2:dao_hoa:tu_tuc:1
    'v3u-UDI6ZGFvX2hvYTpwaHVfdGhlOjE': '77b14cbfad98e87f44ab497aae83e44cc82b8f0e622c009ddfa3ec104f14360b', // P2:dao_hoa:phu_the:1
    'v3u-UDI6ZGFvX2hvYTpodXluaF9kZTox': 'cc4aa84e4af70a1e27415611ec97c685120b223a51849962270adff2d0a79cd8', // P2:dao_hoa:huynh_de:1
    'v3u-UDI6bHV1X2hhOnBodV9tYXU6MQ': 'c2d2de6330d2951b9eb69838390b29c9e0921c0d5e574d3dc3331901e19dcedb', // P2:luu_ha:phu_mau:1
    'v3u-UDI6bHV1X2hhOnBodWNfZHVjOjE': 'aa3d003964124427b4c971ff6c16db9305d2b79bfb6e22f550d49816fcd968dc', // P2:luu_ha:phuc_duc:1
    'v3u-UDI6bHV1X2hhOmRpZW5fdHJhY2g6MQ': '4718692c30d89ad4b267a750d1af82ea6924cb1be768f09571266c39868c63eb', // P2:luu_ha:dien_trach:1
    'v3u-UDI6bHV1X2hhOnF1YW5fbG9jOjE': '63af9095d9df4173f9988f2e0233a4f31c5bac849c57790f37015730ab096340', // P2:luu_ha:quan_loc:1
    'v3u-UDI6bHV1X2hhOm5vX2JvYzox': '155d942994bf9183e2833fcae83634e9923a5705045fced7c956d5149f99ea88', // P2:luu_ha:no_boc:1
    'v3u-UDI6bHV1X2hhOnRoaWVuX2RpOjE': '9151fab28b4e3e1d109286c3476134fe54975fd9c75cca237011082e6490356c', // P2:luu_ha:thien_di:1
    'v3u-UDI6bHV1X2hhOnRhdF9hY2g6MQ': '26eabe49d5f12d417a81956cca335cd89897d3807f2e3b4dbc6c56958da5bb7a', // P2:luu_ha:tat_ach:1
    'v3u-UDI6bHV1X2hhOnRhaV9iYWNoOjE': '7eb91f67bbe74bb7af790ae40ad91330ba25a5896b88ab29a0de5909904fb3ff', // P2:luu_ha:tai_bach:1
    'v3u-UDI6bHV1X2hhOnR1X3R1Yzox': '421defcb98163b525d4e1614344e2e5c216a261f7598ee5ab6c3a17dc941440f', // P2:luu_ha:tu_tuc:1
    'v3u-UDI6bHV1X2hhOnBodV90aGU6MQ': '321414787dc4543116baf01e87404e84f6df2eb10e550e5d055d10d02aa86fe3', // P2:luu_ha:phu_the:1
    'v3u-UDI6bHV1X2hhOmh1eW5oX2RlOjE': 'e5e1a38ceb7a4014cba5cdb819ed6f510338fc865855820d53a672b50e55c0a3', // P2:luu_ha:huynh_de:1
    'v3u-UDI6dGhpZW5fcXV5Om1lbmg6MQ': '431ec0e2c826e386c75e880dfcfd954b0c7876869ea062389ab793b223c0e0b5', // P2:thien_quy:menh:1
    'v3u-UDI6dGhpZW5fcXV5OnBodV9tYXU6MQ': '8bc514812e38707136d241a0fdd13909f82919b77d6caaa41758622072178e30', // P2:thien_quy:phu_mau:1
    'v3u-UDI6dGhpZW5fcXV5OnBodWNfZHVjOjE': '54eff199bca5d462f996f54a0109830fc0ff7970d75cf8b61e4593815904e2f1', // P2:thien_quy:phuc_duc:1
    'v3u-UDI6dGhpZW5fcXV5OmRpZW5fdHJhY2g6MQ': '26a9720f0d0458de08fb7dcb16f7c9d4c7aff8942287b1c57319205dd1ebf605', // P2:thien_quy:dien_trach:1
    'v3u-UDI6dGhpZW5fcXV5OnF1YW5fbG9jOjE': 'a009ebf4db72c09d63fa50586e1286caaea73a95ce917c4d6c802e60bfffedaf', // P2:thien_quy:quan_loc:1
    'v3u-UDI6dGhpZW5fcXV5Om5vX2JvYzox': '1bbbe6d4aee8402dd7e3f5f6cc6fcc19f9d34c39ab132804a426144a6332e99c', // P2:thien_quy:no_boc:1
    'v3u-UDI6dGhpZW5fcXV5OnRoaWVuX2RpOjE': '41fcbf5610cc6ea1619a12c0374443046d0ffb2f0929b7d148882b098f072f66', // P2:thien_quy:thien_di:1
    'v3u-UDI6dGhpZW5fcXV5OnRhdF9hY2g6MQ': '92b31aa65c39d1aa7419aa05cfc38534cd2be723090ae9ebbf597aa7c940eb6f', // P2:thien_quy:tat_ach:1
    'v3u-UDI6dGhpZW5fcXV5OnRhaV9iYWNoOjE': '27de2c577d455bee917af2d108d92d2a7254c0c4fe6c889e9e95f5115b2113e8', // P2:thien_quy:tai_bach:1
    'v3u-UDI6dGhpZW5fcXV5OnR1X3R1Yzox': '9f91c6f972412c97ad79575e7128a47c8f6bb5d59114b819434eb64f1a0496ba', // P2:thien_quy:tu_tuc:1
    'v3u-UDI6dGhpZW5fcXV5OnBodV90aGU6MQ': '87c38c1d258a65b74313a1f8fdb50318066297c615c14ff3c08247aa647d9780', // P2:thien_quy:phu_the:1
    'v3u-UDI6dGhpZW5fcXV5Omh1eW5oX2RlOjE': 'bb9c19f646aab64b00da2f27e090ecb80934b516e54dca3faf4af37caad80835', // P2:thien_quy:huynh_de:1
    'v3u-UDI6dHJ1Y19waHU6aHV5bmhfZGU6MQ': '9beb01cd93904bb5bbbb7b8d19bccdaf42491d4698d1bd0990c0ef985e8e3cff', // P2:truc_phu:huynh_de:1
    // Phase A1 first public P3 formation release (FD-P3-28 / Phiếm Thủy Đào Hoa, MDC-D2/1 + MDC-D8A/1):
    'v3u-UDM6Zm9ybWF0aW9uOnBoaWVtX3RodXlfZGFvX2hvYTox': '4dd2aee1128ab63692db2c5475f915a1a3b9adfafbe83e4ac44e06c55022aae2',
    // Phase A2 P3 formation releases (3 Tier-1 D2P-3 + 6 Tier-2 Ming W1; tai_loc_giap_ma:1 honestly WITHHELD):
    'v3u-UDM6Zm9ybWF0aW9uOmN1X25oYXRfZG9uZ19jdW5nOjE': '8da5a236a61d1a8842442fad1b77a96f54a3cbe31cb48472fbf78de99ae8441b',
    'v3u-UDM6Zm9ybWF0aW9uOnRoYW1fdnVfZG9uZ19oYW5oOjE': 'c77424f2e73028b4019bade55f25dc9d6d6436869462fca75a7fa2be32117ae1',
    'v3u-UDM6Zm9ybWF0aW9uOm5oYXRfbGVfdHJ1bmdfdGhpZW46MQ': 'f270e699c8ec104502a4fe2a9613bbeb9c566beefc9d7d5e49df16924546e1bc',
    'v3u-UDM6Zm9ybWF0aW9uOnBodV9iYXRfZ2lhcF9tZW5oOjE': 'ba2df78f16439ec94b16f7f2d1f8aed14017c50370d4864a9b9984d4a6e2517e',
    'v3u-UDM6Zm9ybWF0aW9uOnh1b25nX2todWNfZ2lhcF9tZW5oOjE': '0b6e9c97b0f2dac443054c87bbca36d567bd42d0fcc8d21920a998d4392c466b',
    'v3u-UDM6Zm9ybWF0aW9uOm5ndXlldF9zaW5oX3RodW9uZ19oYWk6MQ': 'f09bd85a1961c2ff045c1397d3033f433a637e4d66c95230df154ddbdfc95bd4',
    'v3u-UDM6Zm9ybWF0aW9uOnBodV9iYXRfY3VuZ19jaHU6MQ': '2caddb72698301daa9939d4c1cd83ab3e5de9e2105367d7654be4e6009ca6959',
    'v3u-UDM6Zm9ybWF0aW9uOnZ1X2todWNfdGh1X3ZpZW46MQ': '77636438f4894f8a752c8755dc325a017b4112ef905c7a82646adf72e5b7fc88',
    'v3u-UDM6Zm9ybWF0aW9uOm5oYXRfbmd1eWV0X2NoaWV1X2JpY2g6MQ': '41ed922e4d07ee05399cfcd1a8afd4c481a4ce915c10257e8122eb723e070610',
    // Phase C2 Wave EXP-1 Scope-004 pure-J2 explicit supporting-star upgrade (9 units / 5 cells):
    'v3u-UDI6dGFfcGh1OnBodV90aGU6Mg': '994bf697b1f6ed9b1a53f92fe046f43aad0790686a1b2f20d1907a9f1b9ce480',
    'v3u-UDI6aHV1X2JhdDpwaHVfdGhlOjI': 'b2d7d013542f470c2c7db8e3f735ef8e891677dbf428e41d01a1bc5de95917b3',
    'v3u-UDI6dmFuX2todWM6ZGllbl90cmFjaDoy': 'cadcdd3a939baf583f2c2b28c4b4293c243220660ecb27d09a9500c76cb70792',
    'v3u-UDI6dmFuX2todWM6ZGllbl90cmFjaDoz': '41f67bd96e39e35c69c58a645512ebb5985684d717d851f72350d424805b01bd',
    'v3u-UDI6dmFuX2todWM6ZGllbl90cmFjaDo0': 'd703de1fa0bdaf97bb85f268e8f76d81477e9b95c7f0cbcf1e21797a58f47bf9',
    'v3u-UDI6dmFuX2todWM6dGFpX2JhY2g6Mg': 'e338109cf90b637ef152f7c839f59197e433c07c235333d49eb02955c23afff4',
    'v3u-UDI6dmFuX2todWM6dGF0X2FjaDoy': 'da535b71c8de03f5cf5b40493160674a0ded71dc173d449d2287b90d217331b1',
    'v3u-UDI6dmFuX2todWM6dGF0X2FjaDoz': '65e460dfc58e3a14ba2e175139185d901d5dbaf3c6a6b82f443f9c6e9969302d',
    'v3u-UDI6dmFuX2todWM6dGF0X2FjaDo0': '75a4684ab3e22320d0eafbb927eb4e88a3d3f1a73dcd45a287e307e4bf5d49de',
    // Phase B1-B2 Major-Star Completion (155 -> 168/168 = 100% Major coverage; 5 explicit MDC-CT13/1 + 8 clean-room MDC-LEVELC-MAJOR/1):
    ...Object.fromEntries(MAJOR_COMPLETION_UNIT_IDS.map((id) => [tokenOf(id), MAJOR_COMPLETION_CONTENT_DIGESTS[id]])),
    // Phase 5A PR #1074 trine-disclosure post-release QA remediation overrides (V3-QA-348..351, REVISIONS-46..47):
    'v3u-UDI6dGhhaV9kdW9uZzpodXluaF9kZTox': '38770f700f95e3ecfb7c4c40abb7d29b5d5d1647bb5423cb62b6618ac0c5769b', // P2:thai_duong:huynh_de:1 (+r1)
    'v3u-UDI6dGhhaV9kdW9uZzp0dV90dWM6MQ': '331d3c23f9f22d43523135743fe3e55d40dd2880beb348ab9e41d3b2333829b8', // P2:thai_duong:tu_tuc:1 (+r1)
    'v3u-UDI6dGhhaV9kdW9uZzp0YXRfYWNoOjI': '8f582f29439524e5f56a394287403088bc3379646cb5d41f65f830215b4557c0', // P2:thai_duong:tat_ach:2 (+r1)
    'v3u-UDI6dGhhaV9hbTpwaHVfdGhlOjE': 'b7f8598ec69d4c267f0d1af7e748d5398c3d2d1658ef184543a29457548e6381', // P2:thai_am:phu_the:1 (+r2)
    // Phase C2 Wave EXP-2 & EXP-3 pure-J2 explicit supporting-star upgrade (52 units / 32 cells):
    'v3u-UDI6aG9hX3Rpbmg6bm9fYm9jOjI': 'f314bfada465a4a6507cd6e33ee9c100abc9ff276e0e86a8d64f054b7a7dd4f0', // P2:hoa_tinh:no_boc:2
    'v3u-UDI6aG9hX3Rpbmg6dGFpX2JhY2g6Mg': '044450af1c8077ea1f79c18c32173befa1d94a0a47c829481af39bc7444b289c', // P2:hoa_tinh:tai_bach:2
    'v3u-UDI6aG9hX3Rpbmg6dGFpX2JhY2g6Mw': 'be3cdc6c9d5c8cd137170738993ecc219834a700779df91b369feee49261c359', // P2:hoa_tinh:tai_bach:3
    'v3u-UDI6aG9hX3Rpbmg6dHVfdHVjOjI': 'e815acab585360f981c51695a2e2be7ccec07174dbb67af92586dea7380b4e2c', // P2:hoa_tinh:tu_tuc:2
    'v3u-UDI6aG9hX3Rpbmg6aHV5bmhfZGU6Mg': '831a91326bf43b84a4f28004fd71a64cf3447a6012431749822cc08f817b19c8', // P2:hoa_tinh:huynh_de:2
    'v3u-UDI6aG9hX3Rpbmg6cXVhbl9sb2M6Mg': 'adae6cf05f3728053122e2cecd911f825902d2b5807128ef681d289d79e47c40', // P2:hoa_tinh:quan_loc:2
    'v3u-UDI6bGluaF90aW5oOmRpZW5fdHJhY2g6Mg': '047dab3e40a4dc47b52d6e9aa5c58d286a75b978592b50634f04f5fc807e79b7', // P2:linh_tinh:dien_trach:2
    'v3u-UDI6bGluaF90aW5oOmRpZW5fdHJhY2g6Mw': '6a47332131364b2d292bd7e23da175dab4fc9bf3dc54219300cd4f97ce15928c', // P2:linh_tinh:dien_trach:3
    'v3u-UDI6bGluaF90aW5oOm5vX2JvYzoy': '8379ed60d1729b5622cc6524eda774d11c44a361715bf4273e9ba970a04402a4', // P2:linh_tinh:no_boc:2
    'v3u-UDI6bGluaF90aW5oOm5vX2JvYzoz': '09923b3ba33d864ae899df7cb6fa81039a348e179bdae47a6d7aeccc5411a697', // P2:linh_tinh:no_boc:3
    'v3u-UDI6bGluaF90aW5oOnF1YW5fbG9jOjI': '7a0700fa7946ed344984e3dfb4a73a8cb676ef3a93bae45f0c3c913b088f364a', // P2:linh_tinh:quan_loc:2
    'v3u-UDI6bGluaF90aW5oOnR1X3R1Yzoy': 'd85c6657010ce7bc6a8223629e35cb93d0caffb9059907b218c5f8fb71ee2a2f', // P2:linh_tinh:tu_tuc:2
    'v3u-UDI6bGluaF90aW5oOmh1eW5oX2RlOjI': 'eba4f17e7215f382b206d315c7a046f813a9575728bed6683236d5a08ece3914', // P2:linh_tinh:huynh_de:2
    'v3u-UDI6dGFfcGh1OnF1YW5fbG9jOjI': '4778b3a1378f85f430a2931fb2eaaad2b838460ecf862b735788899f5a20db10', // P2:ta_phu:quan_loc:2
    'v3u-UDI6dGFfcGh1OnF1YW5fbG9jOjM': '23ab0a88a35dcfa905f2cd4d1f9ce8f9bcbbd5d0bee5450416a8dd52977d925a', // P2:ta_phu:quan_loc:3
    'v3u-UDI6dGFfcGh1OnBodWNfZHVjOjI': 'aeb6dd2fab04af61507f0be11c70949a4144aeec805e9f4acd508e9b68505358', // P2:ta_phu:phuc_duc:2
    'v3u-UDI6dGFfcGh1OnR1X3R1Yzoz': '49c79e4afa3f9369d9dbcdaae863427b4795b78e7986ae9e9acd77968b3c1a54', // P2:ta_phu:tu_tuc:3
    'v3u-UDI6dmFuX3h1b25nOm5vX2JvYzoy': 'cc76e647372b49a735eecdfedca657d95e6dce780fe294db33a521299f1b0ed1', // P2:van_xuong:no_boc:2
    'v3u-UDI6dmFuX3h1b25nOnBodV9tYXU6Mg': 'ea0bd8ced3241c047669d0bbaf6189f008c1616c79bae35e981283e868af2511', // P2:van_xuong:phu_mau:2
    'v3u-UDI6dmFuX3h1b25nOnBodV90aGU6Mg': 'cae41a35b2010b3e297cef18269c4af208924b73156203ec4c043a73c79f541a', // P2:van_xuong:phu_the:2
    'v3u-UDI6dmFuX3h1b25nOnBodV90aGU6Mw': 'a59185e6fc3558c421e9ffb9824235e6f6132e69be138e0295c1c6c7a601810e', // P2:van_xuong:phu_the:3
    'v3u-UDI6dmFuX3h1b25nOnF1YW5fbG9jOjI': 'c5628a6aaedd5553d7fbc0a57aa8d8af56a6b4a80aad84187b9867e7910ac4c0', // P2:van_xuong:quan_loc:2
    'v3u-UDI6dmFuX3h1b25nOnRhaV9iYWNoOjI': '95888a57dbd31292a80e28a032ef770bfc0c86151c5b0abaf677020782a282fd', // P2:van_xuong:tai_bach:2
    'v3u-UDI6dmFuX3h1b25nOnRhaV9iYWNoOjM': '8ef6fc7a0eb02d17a110adc53aa68801b9eea399bf1f4216caaf01409bef5644', // P2:van_xuong:tai_bach:3
    'v3u-UDI6dmFuX3h1b25nOnR1X3R1Yzoy': '541517907e4d669ec1e78ee2c97a88ca4581ef384afc7a6a884919ef0a6df9fe', // P2:van_xuong:tu_tuc:2
    'v3u-UDI6dmFuX3h1b25nOnR1X3R1Yzoz': 'ef1a7e00d1b7e4a253e917710466a946e7d0e5ffd013cb1e6bef99a4095c5461', // P2:van_xuong:tu_tuc:3
    'v3u-UDI6dmFuX2todWM6dHVfdHVjOjI': '578cb4bb1ac5f3f48be9e57c4955dbfab7b32df4529adc95934d9fddcc71a6db', // P2:van_khuc:tu_tuc:2
    'v3u-UDI6dmFuX2todWM6dHVfdHVjOjM': 'b09010f1122ebbc4223edc03ffac4836b7a0bcf422f0e01073c7e8aff4923441', // P2:van_khuc:tu_tuc:3
    'v3u-UDI6dmFuX2todWM6cGh1X3RoZToy': 'adce13e9305b94835a91d89a5cc0aa732b02cb747727527e45abe00dcc011a4f', // P2:van_khuc:phu_the:2
    'v3u-UDI6dmFuX2todWM6cGh1X3RoZToz': '5ab72f71988c4c784a226af36715e1bb389a79d124694a3e1ff994e02896c6f1', // P2:van_khuc:phu_the:3
    'v3u-UDI6bG9jX3RvbjpodXluaF9kZToy': 'ba8d60ee353f64fc376d46e57e5d21a263417b550e344901ffa25c08dfc3d8cc', // P2:loc_ton:huynh_de:2
    'v3u-UDI6a2luaF9kdW9uZzp0dV90dWM6Mg': 'e444e190b8a8f789daa5887cee2ec0114e6325146800e295a15522b8d3298e07', // P2:kinh_duong:tu_tuc:2
    'v3u-UDI6a2luaF9kdW9uZzp0dV90dWM6Mw': '71be1316f8395de736f505e903c6b8c2aac32fa0e974282e3a4d8b97dd79f757', // P2:kinh_duong:tu_tuc:3
    'v3u-UDI6a2luaF9kdW9uZzp0dV90dWM6NA': '31a00b4eec9da1912cd89826f8158358bb23cc3eb3b2e89b24fe945554bc4f00', // P2:kinh_duong:tu_tuc:4
    'v3u-UDI6ZGFfbGE6dHVfdHVjOjI': '9854f026f6c7b99d3eedff4540e6a2e110edce175cb5d82022723d248e07a2bd', // P2:da_la:tu_tuc:2
    'v3u-UDI6ZGFfbGE6dHVfdHVjOjM': '98b66adc4607806b124f88dd7e9ef29e6eee1df635a45d49fe4a21ddc899c64d', // P2:da_la:tu_tuc:3
    'v3u-UDI6ZGFfbGE6dHVfdHVjOjQ': 'dc0173918f144c6d823f740a358307cb73fffb24bb4e0c12fe9b172eb81e4bf7', // P2:da_la:tu_tuc:4
    'v3u-UDI6a2luaF9kdW9uZzpwaHVfbWF1OjI': '22ed86bc78968b16f747563f8a37c383709ddb39f7cca21cd037b4913f6041cc', // P2:kinh_duong:phu_mau:2
    'v3u-UDI6dmFuX2todWM6bWVuaDoy': 'ed3562406c0e5e6cb48e31d17de30d433931692c6b83bafca9e3cbc63cafc5a5', // P2:van_khuc:menh:2
    'v3u-UDI6dmFuX2todWM6bWVuaDoz': '2a09373c333cea06042a6dbbb9d95cc55dd053b985b88b2ed02d1d090dcfa5cc', // P2:van_khuc:menh:3
    'v3u-UDI6dmFuX2todWM6bWVuaDo0': 'bd5d38aced4059569306baf9ffc3639632e36ca241c0edd99156683f8d008d76', // P2:van_khuc:menh:4
    'v3u-UDI6dGFfcGh1Om1lbmg6Mg': '37ebd6d3f3154dc3a05959a90f0c7440bc603a94c5516a194757f078005060ed', // P2:ta_phu:menh:2
    'v3u-UDI6dGFfcGh1Om1lbmg6Mw': '1db9b4229abdaf8350fb7f351fe3ad6a7bb0e9c62d1bc733b038644ff5a8dd67', // P2:ta_phu:menh:3
    'v3u-UDI6dGFfcGh1Om1lbmg6NA': '363d589ab2f448315bbddea6738c9f346ad5a620233b51bde276a8aef0b7af92', // P2:ta_phu:menh:4
    'v3u-UDI6bG9jX3RvbjptZW5oOjM': '147ba55fbd649b3bda702a201d32bc685fc3a1596d73c26161f28fe2356464ee', // P2:loc_ton:menh:3
    'v3u-UDI6a2luaF9kdW9uZzptZW5oOjI': '0c7e3fa7d77a17efc51433099bfab32c74496f446f3649ade20149ec3c67e4db', // P2:kinh_duong:menh:2
    'v3u-UDI6a2luaF9kdW9uZzptZW5oOjQ': '908bf436d63503d64a54e55528034d74a6a7db89573d93f05925078ec72ac896', // P2:kinh_duong:menh:4
    'v3u-UDI6aG9hX3Rpbmg6bWVuaDoy': 'c619299bbfcfbe1282fabfadb338fb7e68fa14579b2e460ffcd4978df2b84125', // P2:hoa_tinh:menh:2
    'v3u-UDI6aG9hX3Rpbmg6bWVuaDoz': '33e91b27812f31b88455b824fee5aafb3457b20b619039a1023f571b766b969d', // P2:hoa_tinh:menh:3
    'v3u-UDI6bGluaF90aW5oOm1lbmg6Mg': 'e0d63db478f6b4bbe7d17152ec6a7c9d53b912b6de67a77017b2684ebb5bd7e7', // P2:linh_tinh:menh:2
    'v3u-UDI6bGluaF90aW5oOm1lbmg6Mw': '10c0fc3483edaf987db3758d80f8a71f3c31da848e7646be385b3b3b1b370b21', // P2:linh_tinh:menh:3
    'v3u-UDI6ZGlhX2tob25nOm1lbmg6Mg': 'b1a2a5b3bcb7f332e841e90fc9dadf5924c8b4b32af6da53efdbc8f4431c4d96', // P2:dia_khong:menh:2
    // W11-3 (P6C-T008 Stage 1B) EXP-4 explicit supporting-star promotion (3 units):
    'v3u-UDI6aHV1X2JhdDptZW5oOjI': '83a1fe883c29d35fd1c1888712397ec390d63fc3c4b28f3c0529f42e2fd98a5e', // P2:huu_bat:menh:2
    'v3u-UDI6aHV1X2JhdDptZW5oOjM': '47683458db63ba3d1a903c619cb46dacd96768c486b17d2c0ced7d73734288e6', // P2:huu_bat:menh:3 (+r1)
    'v3u-UDI6dGFfcGh1Om5vX2JvYzoy': '645921e95a6c6ae5bced9b8352523b5bebeeef982224ccbd0096b36d2355e156', // P2:ta_phu:no_boc:2
    // W11-3 (P6C-T007B) 39 overlapping Level-C supporting-star revisions (REVISIONS-49..51):
    'v3u-UDI6ZGFfbGE6dHVfdHVjOjE': '18e725db5bd2d0518e63c7a3c3a73138dcab8ac6e80897ba4230e1c3e1ea07d3', // P2:da_la:tu_tuc:1 (W11-3 MDC-LEVELC/2 rev)
    'v3u-UDI6ZGlhX2tob25nOm1lbmg6MQ': 'd977d4bcd4ee72570eb4b5e77b4b521f0152f7b09f3ee99f2975662d3c9b2bb1', // P2:dia_khong:menh:1 (W11-3 MDC-LEVELC/2 rev)
    'v3u-UDI6aG9hX3Rpbmg6aHV5bmhfZGU6MQ': '6a9e35ee95a89610e629bf55259581c9c9c09bd2ec389e0789f33d6360ae499c', // P2:hoa_tinh:huynh_de:1 (W11-3 MDC-LEVELC/2 rev)
    'v3u-UDI6aG9hX3Rpbmg6bWVuaDox': 'ad8dc5facb8b0f7029cc10492cf2ec174fca42ad534f25ea1913f8b2c6db6f2a', // P2:hoa_tinh:menh:1 (W11-3 MDC-LEVELC/2 rev)
    'v3u-UDI6aG9hX3Rpbmg6bm9fYm9jOjE': 'febc2a75aaaaa23922c8be952f5db9805df65f1dcc723e5c6ef9c47344aca853', // P2:hoa_tinh:no_boc:1 (W11-3 MDC-LEVELC/2 rev)
    'v3u-UDI6aG9hX3Rpbmg6cXVhbl9sb2M6MQ': 'f015e354a147537fc162f8138728f47e10bbc410dee06e3591adea0a064cd6bd', // P2:hoa_tinh:quan_loc:1 (W11-3 MDC-LEVELC/2 rev)
    'v3u-UDI6aG9hX3Rpbmg6dGFpX2JhY2g6MQ': 'df3e2aca04846e8eb75f36df0e37aca80853d152a25b5bc495680312efa479c6', // P2:hoa_tinh:tai_bach:1 (W11-3 MDC-LEVELC/2 rev)
    'v3u-UDI6aG9hX3Rpbmg6dHVfdHVjOjE': '89f8271f4e82cb99ac77aa8bf32031da85238b30a6e237d14424f831161ae59a', // P2:hoa_tinh:tu_tuc:1 (W11-3 MDC-LEVELC/2 rev)
    'v3u-UDI6aHV1X2JhdDptZW5oOjE': '7e28150dc30de58288eef413f351006626971fafc676f1e9036fd66993e06838', // P2:huu_bat:menh:1 (W11-3 MDC-LEVELC/2 rev)
    'v3u-UDI6aHV1X2JhdDpwaHVfdGhlOjE': '4ee06aabe914a4eafadea0535c8cbbd0e2501b41def1106ac2da3f17e289e84a', // P2:huu_bat:phu_the:1 (W11-3 MDC-LEVELC/2 rev)
    'v3u-UDI6a2luaF9kdW9uZzptZW5oOjE': '682e1866a0819185248177d306ce1b154d90e10e48252deff8fb15a9bf65dc2f', // P2:kinh_duong:menh:1 (W11-3 MDC-LEVELC/2 rev)
    'v3u-UDI6a2luaF9kdW9uZzpwaHVfbWF1OjE': '0a8b934ae2a649629cb45a45ed03056bd89800e56222002bfb1aba5ee793e7be', // P2:kinh_duong:phu_mau:1 (W11-3 MDC-LEVELC/2 rev)
    'v3u-UDI6a2luaF9kdW9uZzp0dV90dWM6MQ': '81e72f495d721f561f3f3f5fe6a0f5118660ae1f8f8724ee9c4ab42b71c595e2', // P2:kinh_duong:tu_tuc:1 (W11-3 MDC-LEVELC/2 rev)
    'v3u-UDI6bGluaF90aW5oOmRpZW5fdHJhY2g6MQ': 'a0f76403e13ed0139d9ad4ffb3a1f4fe1cc71e0d20ba7ef6425d09a84e18a5df', // P2:linh_tinh:dien_trach:1 (W11-3 MDC-LEVELC/2 rev)
    'v3u-UDI6bGluaF90aW5oOmh1eW5oX2RlOjE': 'a8e045c6ac3451faece0ae6fc35631f7b011079b02148220cf35f50b15a74a79', // P2:linh_tinh:huynh_de:1 (W11-3 MDC-LEVELC/2 rev)
    'v3u-UDI6bGluaF90aW5oOm1lbmg6MQ': '81ee0371b60131d27bf6645395640b9e327f9bc187d100422022fd34bf895766', // P2:linh_tinh:menh:1 (W11-3 MDC-LEVELC/2 rev)
    'v3u-UDI6bGluaF90aW5oOm5vX2JvYzox': 'c9a1593bbbfaeff6cc8fee7c66b90b534c9d4992610b606b5490ee676dd7a78a', // P2:linh_tinh:no_boc:1 (W11-3 MDC-LEVELC/2 rev)
    'v3u-UDI6bGluaF90aW5oOnF1YW5fbG9jOjE': '7ec076aa5f0557d5666d077ed83947f9c98150572161cdcb5f0ec5750111b958', // P2:linh_tinh:quan_loc:1 (W11-3 MDC-LEVELC/2 rev)
    'v3u-UDI6bGluaF90aW5oOnR1X3R1Yzox': '19fb30be312bca9da2f0d5bd8b191a63d067dee8a04babcd563ded47707be662', // P2:linh_tinh:tu_tuc:1 (W11-3 MDC-LEVELC/2 rev)
    'v3u-UDI6bG9jX3RvbjpodXluaF9kZTox': '669fb16b12debc9ab2b03c15411dc1ecfe875726b5926166f75baa93906deb3e', // P2:loc_ton:huynh_de:1 (W11-3 MDC-LEVELC/2 rev)
    'v3u-UDI6bG9jX3RvbjptZW5oOjE': '8bef720396357fd4f0c73130953bfe146097098fd557cc159e77d89b9947083f', // P2:loc_ton:menh:1 (W11-3 MDC-LEVELC/2 rev)
    'v3u-UDI6dGFfcGh1Om1lbmg6MQ': '7193907e15c201feb83692fc646dbfa42497227c867749e7aadc389c70169d37', // P2:ta_phu:menh:1 (W11-3 MDC-LEVELC/2 rev)
    'v3u-UDI6dGFfcGh1Om5vX2JvYzox': '10c093ee0f0a8a185272067379081acc9ec0486b700048cf4db162be4ca0e288', // P2:ta_phu:no_boc:1 (W11-3 MDC-LEVELC/2 rev)
    'v3u-UDI6dGFfcGh1OnBodV90aGU6MQ': '8a9f0ecc29681bd3148e26fbe0ef04af2f8d6a1c2b5915e6abf92fd544d1ee6c', // P2:ta_phu:phu_the:1 (W11-3 MDC-LEVELC/2 rev)
    'v3u-UDI6dGFfcGh1OnBodWNfZHVjOjE': '0a0484e97a0232222596ca477f38f30e3fc608f257413235a882fe12f0823964', // P2:ta_phu:phuc_duc:1 (W11-3 MDC-LEVELC/2 rev)
    'v3u-UDI6dGFfcGh1OnF1YW5fbG9jOjE': '2201ee8eba357cdf57abfb41b42a397a29415a29094dbc85f6c7fdc40266d2cc', // P2:ta_phu:quan_loc:1 (W11-3 MDC-LEVELC/2 rev)
    'v3u-UDI6dGFfcGh1OnR1X3R1Yzox': '994924d3451792acfbd96fd265eedd6eb10b502915102700d8d39b2a38698853', // P2:ta_phu:tu_tuc:1 (W11-3 MDC-LEVELC/2 rev)
    'v3u-UDI6dmFuX2todWM6ZGllbl90cmFjaDox': '0c7c8d6bc7d358d75e814e1ef2f8f3e85c7aa10fea7d3f22316d509b53dec4e7', // P2:van_khuc:dien_trach:1 (W11-3 MDC-LEVELC/2 rev)
    'v3u-UDI6dmFuX2todWM6bWVuaDox': 'd8552a1b33f3d6740e8feeda42eb5d60d314f12c9d780a40bd72f7f5e265281b', // P2:van_khuc:menh:1 (W11-3 MDC-LEVELC/2 rev)
    'v3u-UDI6dmFuX2todWM6cGh1X3RoZTox': '9e564632f10ac0de4e0d3feef9315b34240b8f59537db054f5ad72433c80bc81', // P2:van_khuc:phu_the:1 (W11-3 MDC-LEVELC/2 rev)
    'v3u-UDI6dmFuX2todWM6dGFpX2JhY2g6MQ': '885d8acc9050ed12252e42c172f6c5aa40ac125c34573f1a54e5f6a8b8f1e4a4', // P2:van_khuc:tai_bach:1 (W11-3 MDC-LEVELC/2 rev)
    'v3u-UDI6dmFuX2todWM6dGF0X2FjaDox': '6991471ce1b448b6b2af5d058636dcc924e00ac1a26716654e302f41c50d2186', // P2:van_khuc:tat_ach:1 (W11-3 MDC-LEVELC/2 rev)
    'v3u-UDI6dmFuX2todWM6dHVfdHVjOjE': '87182cc46de94f3bf2b12b24c13be76a192c4094ae38f6e09cef1e3f5473b625', // P2:van_khuc:tu_tuc:1 (W11-3 MDC-LEVELC/2 rev)
    'v3u-UDI6dmFuX3h1b25nOm5vX2JvYzox': 'c2ff9c6a3f81590ba34de4d11d4f01d6d32cb1d079e50cbf92a4c6a30e7dab50', // P2:van_xuong:no_boc:1 (W11-3 MDC-LEVELC/2 rev)
    'v3u-UDI6dmFuX3h1b25nOnBodV9tYXU6MQ': 'a97e03289edc70a6d4d3727ad04a405ddf8028fc31cf759d369421fe9667c73b', // P2:van_xuong:phu_mau:1 (W11-3 MDC-LEVELC/2 rev)
    'v3u-UDI6dmFuX3h1b25nOnBodV90aGU6MQ': '4af87653b8acfe54508bbc93f0e1aa08d0549170b2e69eb71eaea2019f018000', // P2:van_xuong:phu_the:1 (W11-3 MDC-LEVELC/2 rev)
    'v3u-UDI6dmFuX3h1b25nOnF1YW5fbG9jOjE': '4051d63f29bd561d271b1f9f673361f980ca676e7093bde76856d85be7111984', // P2:van_xuong:quan_loc:1 (W11-3 MDC-LEVELC/2 rev)
    'v3u-UDI6dmFuX3h1b25nOnRhaV9iYWNoOjE': '615020ba448fa4af9c394deeedc2f381378c929e770430940af31605cb1097f9', // P2:van_xuong:tai_bach:1 (W11-3 MDC-LEVELC/2 rev)
    'v3u-UDI6dmFuX3h1b25nOnR1X3R1Yzox': '64472106bd98582455a8e3ea82ac093e89c4776475a6b61fff3069c33ce74ead', // P2:van_xuong:tu_tuc:1 (W11-3 MDC-LEVELC/2 rev)
    // Phase 5D.1 / Gate 1 Stage 1A (P6C-T008) clean-slate Phá Quân × Mệnh r2 successors (:28 promoted at +r1 via REVISIONS-48.json):
    'v3u-UDJNMzpwaGFfcXVhbjptZW5oOjI1': 'ccab0728e19103adc2dd7922cc406a225f23a305ca5838da403e3a6a4bb66ac9', // P2M3:pha_quan:menh:25
    'v3u-UDJNMzpwaGFfcXVhbjptZW5oOjI2': 'cc4ddb6d9d0a72ac4aa57c0cbba2ec1dd138f693e9905aa6726e2633b7de72e4', // P2M3:pha_quan:menh:26
    'v3u-UDJNMzpwaGFfcXVhbjptZW5oOjI3': '7d28d9565ce18e23e9c804c8c67b3898ef18b567c5d5ae49c38c2caa28974454', // P2M3:pha_quan:menh:27
    'v3u-UDJNMzpwaGFfcXVhbjptZW5oOjI4': 'd7f88a1f8df25892e4c655661c6cc8a5deb91f3e5bd34857d349ffc907e84435', // P2M3:pha_quan:menh:28 (+r1)
    'v3u-UDJNMzpwaGFfcXVhbjptZW5oOjI5': 'fa6f3d2a4a68530cfc5e03ff7544d328407cc5a64dfaa1e6bcb45d56715e01b0', // P2M3:pha_quan:menh:29
});
export const V3_COMMITTED_RELEASED = Object.freeze(Object.keys(V3_COMMITTED_RELEASED_DIGESTS));
// Released in the artifact but not authorized at runtime: declared under a decision the pinned accepted bases do not carry. The v1
// base (#430 merge, D-8a and D-8 S1/S2) serves every v1-declared release, Thien Co 03a included; the AUTHORITY_V2 base (#854 merge
// 048371b3; earlier d539bf6e #606, 8bb26890 #530) carries every decision the V3_COMMITTED_V2_CITED records cite, so none is unserved. The real runtime serves
// V3_COMMITTED_RUNTIME_RELEASED_COUNT records.
export const V3_COMMITTED_UNSERVED = Object.freeze([]);
// Released records whose servedUnder cites AUTHORITY_V2 decisions: served only through the v2 lane, so they are unserved when the lane
// is off (an explicit null V3_DOMAIN_AUTHORITY_V2_BASE, used by the lane-off controls) and served at the reviewed base.
export const V3_COMMITTED_V2_CITED = Object.freeze(["v3u-TTM6bWVuaDp0aGFpX2R1b25nOjAyYQ", "v3u-UDI6cGhhX3F1YW46ZGllbl90cmFjaDox", "v3u-UDI6dGhpZW5fdHVvbmc6dGFpX2JhY2g6Mg", "v3u-UDI6dGhpZW5fdHVvbmc6dGFpX2JhY2g6Mw", "v3u-UDI6Y3VfbW9uOnRhdF9hY2g6MQ", "v3u-UDI6dGhpZW5fZG9uZzpkaWVuX3RyYWNoOjE", "v3u-UDI6dGhhaV9kdW9uZzpwaHVjX2R1Yzox", "v3u-UDI6dGhpZW5fcGh1OnBodWNfZHVjOjE", "v3u-UDI6dGhpZW5fdHVvbmc6aHV5bmhfZGU6MQ", "v3u-UDI6dGhpZW5fdHVvbmc6dHVfdHVjOjE", "v3u-UDI6dGhhdF9zYXQ6dHVfdHVjOjE", "v3u-UDI6dGhhdF9zYXQ6dHVfdHVjOjI", "v3u-UDI6dnVfa2h1Yzpub19ib2M6Mw", "v3u-UDI6dGhpZW5fZG9uZzpub19ib2M6MQ", "v3u-UDI6dGhpZW5fZG9uZzpub19ib2M6Mg", "v3u-UDI6dnVfa2h1YzpkaWVuX3RyYWNoOjE", "v3u-UDI6dnVfa2h1YzpkaWVuX3RyYWNoOjI", "v3u-UDI6bGllbV90cmluaDpodXluaF9kZTox", "v3u-UDI6bGllbV90cmluaDpodXluaF9kZToy", "v3u-UDI6dGhpZW5fZG9uZzpwaHVfdGhlOjE", "v3u-UDI6dGhpZW5fZG9uZzpub19ib2M6Mw", "v3u-UDI6dnVfa2h1YzpkaWVuX3RyYWNoOjM", "v3u-UDI6bGllbV90cmluaDpodXluaF9kZToz", "v3u-UDI6dGhpZW5fZG9uZzpwaHVfbWF1OjE", "v3u-UDI6dGhpZW5fZG9uZzpwaHVfbWF1OjI", "v3u-UDI6dnVfa2h1YzpwaHVjX2R1Yzox", "v3u-UDI6dnVfa2h1YzpwaHVjX2R1Yzoy", "v3u-UDI6dnVfa2h1Yzp0YWlfYmFjaDox", "v3u-UDI6dnVfa2h1Yzp0YWlfYmFjaDoy", "v3u-UDI6cGhhX3F1YW46dHVfdHVjOjE", "v3u-UDI6cGhhX3F1YW46dHVfdHVjOjI", "v3u-UDI6dGhpZW5fcGh1OnF1YW5fbG9jOjE", "v3u-UDI6dHVfdmk6dHVfdHVjOjE", "v3u-UDI6dGhhaV9hbTpwaHVfbWF1OjY", "v3u-UDI6dGhpZW5fY286dHVfdHVjOjc",
    // Tat Ach g1 (MDC-D3/1#L-10) and the eleven P2-BR units (MDC-P2BR/1#P2-BR), artifact order.
    "v3u-UDI6dGhpZW5fZG9uZzp0YXRfYWNoOjE", "v3u-UDI6Y3VfbW9uOmh1eW5oX2RlOjE", "v3u-UDI6dGhhbV9sYW5nOmh1eW5oX2RlOjE", "v3u-UDI6dGhhaV9hbTp0YWlfYmFjaDoz", "v3u-UDI6dGhhbV9sYW5nOnRhaV9iYWNoOjI", "v3u-UDI6dGhhaV9hbTp0YXRfYWNoOjE", "v3u-UDI6dGhhbV9sYW5nOnR1X3R1Yzox",
    "v3u-UDI6dGhhbV9sYW5nOmRpZW5fdHJhY2g6MQ", "v3u-UDI6cGhhX3F1YW46bm9fYm9jOjE", "v3u-UDI6cGhhX3F1YW46dGhpZW5fZGk6MQ", "v3u-UDI6cGhhX3F1YW46dGFpX2JhY2g6MQ", "v3u-UDI6cGhhX3F1YW46dGFpX2JhY2g6Mg",
    "v3u-UDI6dGhpZW5fbHVvbmc6aHV5bmhfZGU6MQ", "v3u-UDI6dGhhdF9zYXQ6cGh1Y19kdWM6MQ", "v3u-UDI6dGhpZW5fY286aHV5bmhfZGU6MQ", "v3u-UDI6dGhpZW5fY286bm9fYm9jOjE", "v3u-UDI6dGhpZW5fY286dGF0X2FjaDox", "v3u-UDI6dGhpZW5fY286cGh1X21hdTox", "v3u-UDI6dGhpZW5fZG9uZzp0dV90dWM6MQ", "v3u-UDI6dnVfa2h1Yzp0YXRfYWNoOjE",
    "v3u-UDI6Y3VfbW9uOmRpZW5fdHJhY2g6NQ", "v3u-UDI6dGhhaV9hbTpxdWFuX2xvYzoy", "v3u-UDI6dGhhaV9hbTp0aGllbl9kaTox",
    "v3u-UDI6dGhpZW5fY286cXVhbl9sb2M6MQ", "v3u-UDI6dGhpZW5fY286cXVhbl9sb2M6Mg", "v3u-UDI6dGhhaV9kdW9uZzpub19ib2M6MQ", "v3u-UDI6dGhhaV9kdW9uZzpub19ib2M6Mg", "v3u-UDI6dGhhaV9kdW9uZzp0YWlfYmFjaDox",
    // REVISIONS-28 (nod-wave) and Wave 5/6 nod-wave r2 + new NOD AUTHORITY_V2-cited units:
    "v3u-UDI6dGhhbV9sYW5nOnBodV9tYXU6MQ", "v3u-UDI6Y3VfbW9uOnBodV9tYXU6MQ", "v3u-UDI6dGhhbV9sYW5nOnF1YW5fbG9jOjE", "v3u-UDI6Y3VfbW9uOnF1YW5fbG9jOjE", "v3u-UDI6bGllbV90cmluaDpub19ib2M6MQ", "v3u-UDI6bGllbV90cmluaDp0YWlfYmFjaDox", "v3u-UDI6dGhpZW5fbHVvbmc6dGFpX2JhY2g6MQ", "v3u-UDI6dGhhaV9hbTpub19ib2M6MQ", "v3u-UDI6dGhhbV9sYW5nOm5vX2JvYzox", "v3u-UDI6Y3VfbW9uOm5vX2JvYzox",
    "v3u-UDI6cGhhX3F1YW46aHV5bmhfZGU6MQ", "v3u-UDI6dnVfa2h1YzpodXluaF9kZTox", "v3u-UDI6dGhpZW5fZG9uZzpodXluaF9kZTox", "v3u-UDI6dnVfa2h1YzpxdWFuX2xvYzox", "v3u-UDI6dGhhaV9hbTp0dV90dWM6MQ", "v3u-UDI6dGhhaV9hbTpkaWVuX3RyYWNoOjE",
    "v3u-UDI6dGhhaV9hbTpodXluaF9kZTox", "v3u-UDI6dnVfa2h1YzpwaHVfdGhlOjE", "v3u-UDI6dGhpZW5fbHVvbmc6cGh1X21hdTox", "v3u-UDI6bGllbV90cmluaDp0YXRfYWNoOjE", "v3u-UDI6dGhhbV9sYW5nOnRoaWVuX2RpOjE",
    // Wave 7.2 Thái Dương co-host NOD AUTHORITY_V2-cited units:
    "v3u-UDI6dGhhaV9kdW9uZzpwaHVfdGhlOjE", "v3u-UDI6dGhhaV9kdW9uZzpwaHVfbWF1OjE", "v3u-UDI6dGhhaV9kdW9uZzpkaWVuX3RyYWNoOjE",
    // Wave 7.6 WAVE_7_1_SUPCTX_CLEAN_J2 Supporting-Star AUTHORITY_V2-cited units (MDC-SUPCTX/1 S1-S3):
    "v3u-UDI6ZGFfbGE6cXVhbl9sb2M6MQ", "v3u-UDI6aHV1X2JhdDpodXluaF9kZTox", "v3u-UDI6aHV1X2JhdDpwaHVfbWF1OjE", "v3u-UDI6aHV1X2JhdDpwaHVjX2R1Yzox", "v3u-UDI6aHV1X2JhdDp0YXRfYWNoOjE", "v3u-UDI6aHV1X2JhdDp0aGllbl9kaTox", "v3u-UDI6aHV1X2JhdDp0dV90dWM6MQ", "v3u-UDI6bG9jX3RvbjpkaWVuX3RyYWNoOjI", "v3u-UDI6bG9jX3RvbjpwaHVfbWF1OjE", "v3u-UDI6bG9jX3RvbjpwaHVjX2R1Yzox", "v3u-UDI6bG9jX3Rvbjp0aGllbl9kaTox", "v3u-UDI6dGFfcGh1OmRpZW5fdHJhY2g6MQ", "v3u-UDI6dGFfcGh1Omh1eW5oX2RlOjE", "v3u-UDI6dGFfcGh1OnBodV9tYXU6MQ", "v3u-UDI6dGFfcGh1OnRhdF9hY2g6MQ", "v3u-UDI6dGFfcGh1OnRoaWVuX2RpOjE", "v3u-UDI6dmFuX2todWM6dGhpZW5fZGk6MQ", "v3u-UDI6dmFuX3h1b25nOnRhdF9hY2g6MQ", "v3u-UDI6dmFuX3h1b25nOnRoaWVuX2RpOjE",
    // Tier-1 W26 Supporting-Star AUTHORITY_V2-cited units (MDC-SUPBR/1, MDC-SUPSET/1, MDC-SUPGRP/1, MDC-SUPCTX/1):
    "v3u-UDI6ZGFfbGE6bWVuaDox", "v3u-UDI6a2luaF9kdW9uZzpkaWVuX3RyYWNoOjE", "v3u-UDI6a2luaF9kdW9uZzpub19ib2M6MQ", "v3u-UDI6a2luaF9kdW9uZzpxdWFuX2xvYzox", "v3u-UDI6a2luaF9kdW9uZzp0YWlfYmFjaDox", "v3u-UDI6dmFuX2todWM6cGh1X21hdTox", "v3u-UDI6ZGFfbGE6ZGllbl90cmFjaDox", "v3u-UDI6aG9hX3Rpbmg6ZGllbl90cmFjaDox", "v3u-UDI6aG9hX3Rpbmg6cGh1X21hdTox", "v3u-UDI6aG9hX3Rpbmg6dGhpZW5fZGk6MQ", "v3u-UDI6a2luaF9kdW9uZzp0YXRfYWNoOjE", "v3u-UDI6bGluaF90aW5oOnBodWNfZHVjOjE", "v3u-UDI6bG9jX3RvbjpxdWFuX2xvYzox", "v3u-UDI6bG9jX3Rvbjp0YXRfYWNoOjE", "v3u-UDI6ZGFfbGE6bm9fYm9jOjE", "v3u-UDI6ZGFfbGE6dGhpZW5fZGk6MQ", "v3u-UDI6bG9jX3Rvbjp0dV90dWM6MQ", "v3u-UDI6dmFuX3h1b25nOmRpZW5fdHJhY2g6MQ", "v3u-UDI6dmFuX2todWM6aHV5bmhfZGU6MQ", "v3u-UDI6dmFuX3h1b25nOmh1eW5oX2RlOjE", "v3u-UDI6ZGFfbGE6cGh1Y19kdWM6MQ", "v3u-UDI6ZGFfbGE6cGh1Y19kdWM6Mg", "v3u-UDI6ZGFfbGE6cGh1Y19kdWM6Mw", "v3u-UDI6ZGFfbGE6cGh1Y19kdWM6NA", "v3u-UDI6a2luaF9kdW9uZzp0aGllbl9kaTox", "v3u-UDI6a2luaF9kdW9uZzp0aGllbl9kaToy", "v3u-UDI6a2luaF9kdW9uZzp0aGllbl9kaToz", "v3u-UDI6dmFuX2todWM6bm9fYm9jOjE", "v3u-UDI6dmFuX2todWM6bm9fYm9jOjI", "v3u-UDI6dmFuX2todWM6bm9fYm9jOjM", "v3u-UDI6ZGFfbGE6dGFpX2JhY2g6MQ", "v3u-UDI6ZGFfbGE6dGFpX2JhY2g6Mg", "v3u-UDI6ZGFfbGE6dGFpX2JhY2g6Mw",
    // Explicit S004 Supporting-Star units (41) + P2:cu_mon:tu_tuc:2 successor:
    "v3u-UDI6ZGlhX2tob25nOnRhdF9hY2g6MQ", "v3u-UDI6ZGlhX2tpZXA6dGF0X2FjaDox", "v3u-UDI6ZGlhX2tob25nOm5vX2JvYzox", "v3u-UDI6ZGlhX2tpZXA6bm9fYm9jOjE", "v3u-UDI6ZGlhX2tob25nOnF1YW5fbG9jOjE", "v3u-UDI6ZGlhX2tpZXA6cXVhbl9sb2M6MQ", "v3u-UDI6ZGlhX2tob25nOmh1eW5oX2RlOjE", "v3u-UDI6ZGlhX2tpZXA6aHV5bmhfZGU6MQ", "v3u-UDI6ZGlhX2tob25nOnRoaWVuX2RpOjE", "v3u-UDI6ZGlhX2tpZXA6dGhpZW5fZGk6MQ", "v3u-UDI6ZGlhX2tob25nOmRpZW5fdHJhY2g6MQ", "v3u-UDI6ZGlhX2tpZXA6ZGllbl90cmFjaDox", "v3u-UDI6ZGFpX2hhbzpkaWVuX3RyYWNoOjE", "v3u-UDI6dGlldV9oYW86ZGllbl90cmFjaDox", "v3u-UDI6ZGFpX2hhbzpwaHVfdGhlOjE", "v3u-UDI6dGlldV9oYW86cGh1X3RoZTox", "v3u-UDI6ZGFpX2hhbzpwaHVjX2R1Yzox", "v3u-UDI6dGlldV9oYW86cGh1Y19kdWM6MQ", "v3u-UDI6ZGFpX2hhbzp0YWlfYmFjaDox", "v3u-UDI6dGlldV9oYW86dGFpX2JhY2g6MQ", "v3u-UDI6a2luaF9kdW9uZzpwaHVfdGhlOjE", "v3u-UDI6a2luaF9kdW9uZzpwaHVfdGhlOjI", "v3u-UDI6a2luaF9kdW9uZzpwaHVfdGhlOjM", "v3u-UDI6ZGFfbGE6cGh1X3RoZTox", "v3u-UDI6ZGFfbGE6cGh1X3RoZToy", "v3u-UDI6ZGFfbGE6cGh1X3RoZToz", "v3u-UDI6a2luaF9kdW9uZzpwaHVjX2R1Yzox", "v3u-UDI6a2luaF9kdW9uZzpwaHVjX2R1Yzoy", "v3u-UDI6a2luaF9kdW9uZzpwaHVjX2R1Yzoz", "v3u-UDI6a2luaF9kdW9uZzpwaHVjX2R1Yzo0", "v3u-UDI6bGluaF90aW5oOnRoaWVuX2RpOjE", "v3u-UDI6bGluaF90aW5oOnRoaWVuX2RpOjI", "v3u-UDI6aHV1X2JhdDpub19ib2M6MQ", "v3u-UDI6bG9jX3Rvbjpub19ib2M6MQ", "v3u-UDI6bG9jX3Rvbjp0YWlfYmFjaDox", "v3u-UDI6dGFfcGh1OnRhaV9iYWNoOjE", "v3u-UDI6dGFfcGh1OnRhaV9iYWNoOjI", "v3u-UDI6aHV1X2JhdDp0YWlfYmFjaDox", "v3u-UDI6aHV1X2JhdDp0YWlfYmFjaDoy", "v3u-UDI6dmFuX2todWM6cXVhbl9sb2M6MQ", "v3u-UDI6dmFuX2todWM6cXVhbl9sb2M6Mg", "v3u-UDI6Y3VfbW9uOnR1X3R1Yzoy",
    // Controlled Level-C derived supporting-star contextual cohorts (MDC-LEVELC/1#OD-SUP-DERIVED-01):
    ...SUPPORTING_LEVELC_UNIT_IDS.map(tokenOf),
    // Phase A1 P3 formation release (MDC-D2/1 + MDC-D8A/1):
    'v3u-UDM6Zm9ybWF0aW9uOnBoaWVtX3RodXlfZGFvX2hvYTox',
    // Phase A2 P3 formation releases (3 Tier-1 D2P-3 + 6 Tier-2 Ming W1):
    'v3u-UDM6Zm9ybWF0aW9uOmN1X25oYXRfZG9uZ19jdW5nOjE', 'v3u-UDM6Zm9ybWF0aW9uOnRoYW1fdnVfZG9uZ19oYW5oOjE', 'v3u-UDM6Zm9ybWF0aW9uOm5oYXRfbGVfdHJ1bmdfdGhpZW46MQ', 'v3u-UDM6Zm9ybWF0aW9uOnBodV9iYXRfZ2lhcF9tZW5oOjE', 'v3u-UDM6Zm9ybWF0aW9uOnh1b25nX2todWNfZ2lhcF9tZW5oOjE', 'v3u-UDM6Zm9ybWF0aW9uOm5ndXlldF9zaW5oX3RodW9uZ19oYWk6MQ', 'v3u-UDM6Zm9ybWF0aW9uOnBodV9iYXRfY3VuZ19jaHU6MQ', 'v3u-UDM6Zm9ybWF0aW9uOnZ1X2todWNfdGh1X3ZpZW46MQ', 'v3u-UDM6Zm9ybWF0aW9uOm5oYXRfbmd1eWV0X2NoaWV1X2JpY2g6MQ',
    // Phase B3 Quan Lộc r2 successor (MDC-P2SETS/1#P2-HAO,P2-KIAN,P2-KONG):
    'v3u-UDI6dHVfdmk6cXVhbl9sb2M6MQ',
    // Phase C2 Wave EXP-1 explicit supporting-star upgrade (9 units / 5 cells):
    'v3u-UDI6dGFfcGh1OnBodV90aGU6Mg', 'v3u-UDI6aHV1X2JhdDpwaHVfdGhlOjI', 'v3u-UDI6dmFuX2todWM6ZGllbl90cmFjaDoy', 'v3u-UDI6dmFuX2todWM6ZGllbl90cmFjaDoz', 'v3u-UDI6dmFuX2todWM6ZGllbl90cmFjaDo0', 'v3u-UDI6dmFuX2todWM6dGFpX2JhY2g6Mg', 'v3u-UDI6dmFuX2todWM6dGF0X2FjaDoy', 'v3u-UDI6dmFuX2todWM6dGF0X2FjaDoz', 'v3u-UDI6dmFuX2todWM6dGF0X2FjaDo0',
    // Phase B1-B2 Major-Star Completion (13 units: 5 explicit MDC-CT13/1 + 8 clean-room MDC-LEVELC-MAJOR/1):
    ...MAJOR_COMPLETION_UNIT_IDS.map(tokenOf),
    // Phase C2 Wave EXP-2 & EXP-3 explicit supporting-star upgrade (52 units / 32 cells):
    'v3u-UDI6aG9hX3Rpbmg6bm9fYm9jOjI', 'v3u-UDI6aG9hX3Rpbmg6dGFpX2JhY2g6Mg', 'v3u-UDI6aG9hX3Rpbmg6dGFpX2JhY2g6Mw', 'v3u-UDI6aG9hX3Rpbmg6dHVfdHVjOjI', 'v3u-UDI6aG9hX3Rpbmg6aHV5bmhfZGU6Mg', 'v3u-UDI6aG9hX3Rpbmg6cXVhbl9sb2M6Mg', 'v3u-UDI6bGluaF90aW5oOmRpZW5fdHJhY2g6Mg', 'v3u-UDI6bGluaF90aW5oOmRpZW5fdHJhY2g6Mw', 'v3u-UDI6bGluaF90aW5oOm5vX2JvYzoy', 'v3u-UDI6bGluaF90aW5oOm5vX2JvYzoz', 'v3u-UDI6bGluaF90aW5oOnF1YW5fbG9jOjI', 'v3u-UDI6bGluaF90aW5oOnR1X3R1Yzoy', 'v3u-UDI6bGluaF90aW5oOmh1eW5oX2RlOjI', 'v3u-UDI6dGFfcGh1OnF1YW5fbG9jOjI', 'v3u-UDI6dGFfcGh1OnF1YW5fbG9jOjM', 'v3u-UDI6dGFfcGh1OnBodWNfZHVjOjI', 'v3u-UDI6dGFfcGh1OnR1X3R1Yzoz', 'v3u-UDI6dmFuX3h1b25nOm5vX2JvYzoy', 'v3u-UDI6dmFuX3h1b25nOnBodV9tYXU6Mg', 'v3u-UDI6dmFuX3h1b25nOnBodV90aGU6Mg', 'v3u-UDI6dmFuX3h1b25nOnBodV90aGU6Mw', 'v3u-UDI6dmFuX3h1b25nOnF1YW5fbG9jOjI', 'v3u-UDI6dmFuX3h1b25nOnRhaV9iYWNoOjI', 'v3u-UDI6dmFuX3h1b25nOnRhaV9iYWNoOjM', 'v3u-UDI6dmFuX3h1b25nOnR1X3R1Yzoy', 'v3u-UDI6dmFuX3h1b25nOnR1X3R1Yzoz', 'v3u-UDI6dmFuX2todWM6dHVfdHVjOjI', 'v3u-UDI6dmFuX2todWM6dHVfdHVjOjM', 'v3u-UDI6dmFuX2todWM6cGh1X3RoZToy', 'v3u-UDI6dmFuX2todWM6cGh1X3RoZToz', 'v3u-UDI6bG9jX3RvbjpodXluaF9kZToy', 'v3u-UDI6a2luaF9kdW9uZzp0dV90dWM6Mg', 'v3u-UDI6a2luaF9kdW9uZzp0dV90dWM6Mw', 'v3u-UDI6a2luaF9kdW9uZzp0dV90dWM6NA', 'v3u-UDI6ZGFfbGE6dHVfdHVjOjI', 'v3u-UDI6ZGFfbGE6dHVfdHVjOjM', 'v3u-UDI6ZGFfbGE6dHVfdHVjOjQ', 'v3u-UDI6a2luaF9kdW9uZzpwaHVfbWF1OjI', 'v3u-UDI6dmFuX2todWM6bWVuaDoy', 'v3u-UDI6dmFuX2todWM6bWVuaDoz', 'v3u-UDI6dmFuX2todWM6bWVuaDo0', 'v3u-UDI6dGFfcGh1Om1lbmg6Mg', 'v3u-UDI6dGFfcGh1Om1lbmg6Mw', 'v3u-UDI6dGFfcGh1Om1lbmg6NA', 'v3u-UDI6bG9jX3RvbjptZW5oOjM', 'v3u-UDI6a2luaF9kdW9uZzptZW5oOjI', 'v3u-UDI6a2luaF9kdW9uZzptZW5oOjQ', 'v3u-UDI6aG9hX3Rpbmg6bWVuaDoy', 'v3u-UDI6aG9hX3Rpbmg6bWVuaDoz', 'v3u-UDI6bGluaF90aW5oOm1lbmg6Mg', 'v3u-UDI6bGluaF90aW5oOm1lbmg6Mw', 'v3u-UDI6ZGlhX2tob25nOm1lbmg6Mg',
    // Gate 1 Stage 1A (P6C-T008) Quan Lộc r2 AUTHORITY_V2-cited units (MDC-D3/1#L-10, MDC-P2BR/1#P2-BR):
    'v3u-UDI6dGhhdF9zYXQ6cXVhbl9sb2M6MQ', 'v3u-UDI6dGhhaV9hbTpxdWFuX2xvYzox',
    // W11-3 (P6C-T008 Stage 1B) EXP-4 AUTHORITY_V2-cited units:
    'v3u-UDI6aHV1X2JhdDptZW5oOjI', 'v3u-UDI6aHV1X2JhdDptZW5oOjM', 'v3u-UDI6dGFfcGh1Om5vX2JvYzoy']);
export const V3_COMMITTED_RUNTIME_RELEASED_COUNT = V3_COMMITTED_RELEASED.length - V3_COMMITTED_UNSERVED.length;
// Vu Khuc / Thien Di (the M2 pilot record) keeps its own pinned digest.
export const V3_COMMITTED_RELEASED_DIGEST = V3_COMMITTED_RELEASED_DIGESTS['v3u-UDI6dnVfa2h1Yzp0aGllbl9kaToy'];
export const releasedIdsOf = artifact => artifact.candidates.filter(c => c.publication === 'released').map(c => c.candidateId);
