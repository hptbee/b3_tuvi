// The V3 records the COMMITTED artifact is expected to release (governed by the AI ledger, never by this file).
// Tests compare the committed state against it so any new release, or a lost one, is a visible test change.
// Order is the committed artifact order: Vu Khuc / Thien Di first, then the one released Pha Quan x Menh wave unit (10a; 04a, 05, 07, 12 and 14 are withheld by their OD-PP-1 commissioned rejections, as is That Sat x Menh 19), then the two Vu Khuc x Menh units (03a, 04a), then Cu Mon x Menh 04/05/06 and Thien Tuong x Menh 04c, then Liem Trinh x Menh 08a/09 and Thai Am x Menh 05a/05b, then Tu Vi x Menh 09/19b and Thien Phu x Menh 05/06a/06b (wave 2f), then the Ref001 co-host records, then the D-8a Menh cohort-2 records.
export const V3_COMMITTED_RELEASED_DIGESTS = Object.freeze({
    'v3u-UDI6dGhhbV9sYW5nOnBodWNfZHVjOjI': '28f191a4c451444b41f6f22027e770fffc9e07e6e29c868fee2fabdae403ae21',
    'v3u-UDI6dnVfa2h1Yzp0aGllbl9kaToy': 'c9dfb285195147b912da1d669f11686c2c9a08da826f5c34b405da4554308b95',
    'v3u-UDI6dGhpZW5fbHVvbmc6bm9fYm9jOjI': '898a8e2111d2b4475d9a792e2ca6c4d47b55c9f2870d3a9e8c094fea870d2682',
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
    'v3u-UDI6dGhhdF9zYXQ6dGhpZW5fZGk6NQ': 'd708352c83f481145c62b9ee1a6b403e2852ebc3d5333da2f48699f1ef76707e',
    'v3u-UDI6dHVfdmk6dGFpX2JhY2g6MQ': '56b3b4bd4effbb717caa7b915bcc18e966b61f275a04d65eb5dfeb2cd1a8164b',
    // Thien Phu / Tai Bach 1: REVISIONS-9 successor of the rejected c96b5559 digest, approved by a fresh review.
    'v3u-UDI6dGhpZW5fcGh1OnRhaV9iYWNoOjE': '348e8c9a1dd7be37aac503b829ad731a4307731d72fc8c05a8c9d63e94080409',
    // Quan Lộc pair (SHOWN_TOGETHER, released atomically) on fresh reviews: Thất Sát:2 (r2 successor) and Liêm Trinh:2, plus Thái Dương:1 (r2 + REVISIONS-30 V3-QA-10 successor).
    'v3u-UDI6dGhhdF9zYXQ6cXVhbl9sb2M6Mg': '6349d6858c27bd2050a39c4e622fce75f751467ce029af604f8f1f719fcdc59d',
    'v3u-UDI6bGllbV90cmluaDpxdWFuX2xvYzoy': '6af9af257e97817b332861b15921d34a507eb8f08587e35b807245f7eac71d4d',
    'v3u-UDI6dGhhaV9kdW9uZzpxdWFuX2xvYzox': '7e4064d79e0020d534ed2fad081991aa2e5c08e17aae0b8b4b0b4fd737673223',
    // Tài Bạch batch 2 (solo openings): Tử Vi :2 (REVISIONS-10 successor), Thiên Cơ :1, Thiên Đồng :1, Cự Môn :1.
    'v3u-UDI6dHVfdmk6dGFpX2JhY2g6Mg': '19441fa07f56ab981e08db8d29d86e1a5d76c1b677fb2bab42d81d9e0b548510',
    'v3u-UDI6dGhpZW5fY286dGFpX2JhY2g6MQ': '487c4b3b13c6c22e4ad6200bb70696d3a424b46ee754c204fbba06f682a66b96',
    'v3u-UDI6dGhpZW5fZG9uZzp0YWlfYmFjaDox': 'c0d7c43edca7bf49afe6d1979a240fa081396ba958c87165e28e265cfc5f7713',
    'v3u-UDI6Y3VfbW9uOnRhaV9iYWNoOjE': '3bebc3dd7f31f00027f27a8eb6cff41011801caa2b6db060a8ab275a8cfe6ba3',
    // Tài Bạch batch 4 (B3) (Cự Môn pairs): Thiên Cơ :2, Cự Môn :2, Thiên Đồng :2, Cự Môn :3.
    'v3u-UDI6dGhpZW5fY286dGFpX2JhY2g6Mg': 'bd339bc44dcfc85506776b2b797cb5bf9afa38fb66d9d9ebcc259a31219229ab',
    'v3u-UDI6Y3VfbW9uOnRhaV9iYWNoOjI': '87e1e5eb10e2d83192b5b64a6ef950149ffe0a901deb4a1d919c315e784847ec',
    'v3u-UDI6dGhpZW5fZG9uZzp0YWlfYmFjaDoy': 'a698f0b3eabf82e376e205785a62e11b8bf19203ce91354024a8ba893ed1a69a',
    'v3u-UDI6Y3VfbW9uOnRhaV9iYWNoOjM': '05ad1db22bbb5f7e9ee8799ec67d0b148aa2f20fe93391f2bd64438c91ff2c60',
    'v3u-UDI6dGhpZW5fcGh1OnRhaV9iYWNoOjI': 'a6a9315c88dbeb8d3b666b6227d275f03248cc708f606fe99234959c2ac64be4',
    // Thiên Di batch 1: Tử Vi :1 (Thiên Phủ), Tử Vi :2 (Thiên Tướng), Thái Dương :1, Thiên Đồng :1.
    'v3u-UDI6dHVfdmk6dGhpZW5fZGk6MQ': '294803bfd13edb632ab4c8438fdd90152e5a280171a55d460a513c0542f0d97a',
    'v3u-UDI6dHVfdmk6dGhpZW5fZGk6Mg': '4d7817605715525cb32f751bedddbf653cdd3aef6bc7be085807276eee8becbd',
    'v3u-UDI6dGhhaV9kdW9uZzp0aGllbl9kaTox': '9ed1eecd59c6252080086f6be0b706d67a6322f51edc0cd4d9d89126a23d4daa',
    'v3u-UDI6dGhpZW5fZG9uZzp0aGllbl9kaTox': 'c6aaf61bec4ecfd763da8133d93265c5b85737ad5bd116140355b04346986ff9',
    // Nô Bộc batch 1: Tử Vi :1 (Thiên Tướng), Thiên Phủ :1 (solo), Thiên Phủ :2 (Tử Vi), Thiên Tướng :1 (Tử Vi).
    'v3u-UDI6dHVfdmk6bm9fYm9jOjE': '776f40edc610827891e1335cc8ae4f5b51977c413090990480756df14e9f7a67',
    'v3u-UDI6dGhpZW5fcGh1Om5vX2JvYzox': '4e5914344a999f2bee88dd4288e4196aaf8b1c352c1525968b03498b7d9a53db',
    'v3u-UDI6dGhpZW5fcGh1Om5vX2JvYzoy': '9a02aa1e1a9c03ec9afb61bd280e9a12c9721f4edc4b9c48aa3149c5f9eb98a2',
    'v3u-UDI6dGhpZW5fdHVvbmc6bm9fYm9jOjE': '0e45b323bad1cccbfdf9bc17f8ec2ff07f764dee570bcee5fe2fd06f3656fff3',
    // Phúc Đức batch 1 (palace family): Thiên Cơ :1, Thiên Đồng :1, Thiên Đồng :2, Thái Âm :1.
    'v3u-UDI6dGhpZW5fY286cGh1Y19kdWM6MQ': 'b88b75f42574f874999d0536a04274e9589076c9cc58c3bb5e80e2fb548f09c5',
    'v3u-UDI6dGhpZW5fZG9uZzpwaHVjX2R1Yzox': 'e3589366a7268e1f94dcffdab691ef130b1480c022e437a5e4fe7d5395587266',
    'v3u-UDI6dGhpZW5fZG9uZzpwaHVjX2R1Yzoy': 'cfe6f5c2ef9cc51b9e4370d7256beffaca1a58301cb0fedf0a670f131a0f6623',
    'v3u-UDI6dGhhaV9hbTpwaHVjX2R1Yzox': 'd1b1a6b6582efa9cd22f86422714e1803896026410401763b7553afc25ad1f62',
    // Phu Thê batch 1 (palace family): Liêm Trinh :1, Thất Sát :1, Thiên Cơ :1, Thiên Lương :1.
    'v3u-UDI6bGllbV90cmluaDpwaHVfdGhlOjE': '8a68aca129aa45798a57ec5f0d6392849d7beaa35bf64cdc015a7cf6cffee0a3',
    'v3u-UDI6dGhhdF9zYXQ6cGh1X3RoZTox': '8ead6b48d59d780a014c5d6a4be78287ca9f9818678f3c3299f1be1d50a12100',
    'v3u-UDI6dGhpZW5fY286cGh1X3RoZTox': 'c5b0fe3b2a71c464bf66e1b877c8b6c940b5d15b4a5c65cbae775e0ffd86d88b',
    'v3u-UDI6dGhpZW5fbHVvbmc6cGh1X3RoZTox': '74de262e354e3ae4a288b39039d6953888575fd91a46a807c0a14bae0e6e4a9b',
    // Phúc Đức batch 2 (palace family): Tử Vi :1, Cự Môn :1, Thiên Tướng :1, Phá Quân :1.
    'v3u-UDI6dHVfdmk6cGh1Y19kdWM6MQ': '847098e10b3a229f233088293d3bec76b16afa0300ffc89ca30b7798df8b76e4',
    'v3u-UDI6Y3VfbW9uOnBodWNfZHVjOjE': '70f5c007c2db305b31eeb2a4f1994cf7e7383a77a52835b53b9a1caceaef88ce',
    'v3u-UDI6dGhpZW5fdHVvbmc6cGh1Y19kdWM6MQ': '0b17e84c0d98e49917c8db1ce3833da52a0d7a32d1d2029cc3a062dc457ab3cd',
    'v3u-UDI6cGhhX3F1YW46cGh1Y19kdWM6MQ': 'c9a3a99f734a0f7ad944a2ebe37873911a567f0ec229cd1442fb3f399d417fb7',
    // Điền Trạch batch 1 (palace family): Liêm Trinh :1, :2.
    'v3u-UDI6bGllbV90cmluaDpkaWVuX3RyYWNoOjE': 'e0e5f749806e6e5b8760e412a1da7ef86c640f43acfce54a7c1a8082ea041f68',
    'v3u-UDI6bGllbV90cmluaDpkaWVuX3RyYWNoOjI': 'a914c2c057bcf43ee42e3570698efb5d9081badc4131b5bc8635d402c463af98',
    // Tử Tức batch 1 then Phụ Mẫu batch 1 (OD-H5-SCOPE-01 section notice). The five Tử Tức digests are their J2:604
    // post-release corrections (V3-QA-05..07, 09, REVISIONS-25, OD-REL-HD-01); cu_mon :1 stays at its released base (correction deferred).
    'v3u-UDI6dnVfa2h1Yzp0dV90dWM6MQ': 'd5e99f3195b03738d77c9d0d0deb7221a591a0f490ffc4ec1436cd454a3838c4',
    'v3u-UDI6bGllbV90cmluaDp0dV90dWM6MQ': 'c62cde61d9685ad5de9ac373c8da928f287bacac5711badaba91e82a084d2a6d',
    'v3u-UDI6dGhpZW5fcGh1OnR1X3R1Yzox': 'b369e5b12b822a3b76a5d02021b98c7bfab0e5a243d49b757f0342a0389f032e',
    'v3u-UDI6Y3VfbW9uOnR1X3R1Yzox': 'bca52482c77c64efa5049492094d33cf18a7b8af3d2e101f2b929022fe5dc289',
    'v3u-UDI6dGhpZW5fbHVvbmc6dHVfdHVjOjE': '189101be16e0352927056cdb9bf44b2cbcd2e030b422fd483c59f95696aa4684',
    'v3u-UDI6dHVfdmk6cGh1X21hdTox': 'e01e73893b4658fb5e2646942095d76bc26d453b2fb95bc81da3bc185056ddce',
    'v3u-UDI6bGllbV90cmluaDpwaHVfbWF1OjE': '93baf0811bb8760977d4ec708cc31732bad3933902562de47ce6ddd13f086a9e',
    'v3u-UDI6dGhpZW5fcGh1OnBodV9tYXU6MQ': '8612976d939be7a5578d5f4b88954f77c2ffae4c33ecd93f787e4db6650707e5',
    'v3u-UDI6dGhpZW5fdHVvbmc6cGh1X21hdTox': '2a7e38374f73c8d08532a4c5d47cd0fa86387cf924342694dc4b81663c9b625c',
    // Điền Trạch batch 3 (palace family): Thiên Tướng :1.
    'v3u-UDI6dGhpZW5fdHVvbmc6ZGllbl90cmFjaDox': 'b07c011a3316c790668b045baaf26aa8b0eec536eed003c469f2ace886aeee62',
    'v3u-UDI6dHVfdmk6aHV5bmhfZGU6MQ': '0f93f66fecf26f35a1db3e69045092100a3bf9cac7a4906a5cab8a083cf8fd39',
    // Huynh Đệ batch 1 (palace family): Thiên Phủ :1 (solo opening). Tử Vi :1 is released as its REVISIONS-14 (V3-CORR-04) successor.
    'v3u-UDI6dGhpZW5fcGh1Omh1eW5oX2RlOjE': 'deccd03e55e81ed67ff3e1f018535451630d3180fcacfdc94bd3f06929fec150',
    // Thiên Di batch 2 (solo openings): Thiên Cơ :1, Cự Môn :1, Thiên Tướng :1, Thiên Lương :1.
    'v3u-UDI6dGhpZW5fY286dGhpZW5fZGk6MQ': '4110461c304f2eab7f336ef1a5010f1748b7ffc0549f4ea36209c9f4bc069693',
    'v3u-UDI6Y3VfbW9uOnRoaWVuX2RpOjE': '111fd141f7af72788aebd4e1315244534cac009e47c4b6e27e30426aba6fbe7a',
    'v3u-UDI6dGhpZW5fdHVvbmc6dGhpZW5fZGk6MQ': 'fd7eccfa45ac14e429ed1fcdf8ff140e32412d7e7a40c0b9fd166d3487b21565',
    'v3u-UDI6dGhpZW5fbHVvbmc6dGhpZW5fZGk6MQ': 'afceaa4c2e5dcac5d644e22625f2e8265b4ff96008b3c6c5fb4a73686a93e5da',
    // Quan Lộc batch 3 (palace family): Tử Vi :2, Phá Quân :4.
    'v3u-UDI6dHVfdmk6cXVhbl9sb2M6Mg': '69ac921bf415725023e26a0335085cc6e8369464d2754b9e5899d761a8d15bd1',
    'v3u-UDI6cGhhX3F1YW46cXVhbl9sb2M6NA': '1f9f254a737b11772dfc9ca61ed9cbb68ccbf2a2c641ff6898b07c6beaa7e743',
    // Nô Bộc batch 2: Thất Sát :1 (solo opening).
    'v3u-UDI6dGhhdF9zYXQ6bm9fYm9jOjE': 'bfe98744736bd32014f92c94cf0ff1188029a916affa398b6e82ccf52865d104',
    // Tật Ách batch 1 (palace family): Tử Vi, Thiên Tướng, Thất Sát, Phá Quân :1 (Thiên Phủ :1 released as its REVISIONS-14 successor).
    'v3u-UDI6dHVfdmk6dGF0X2FjaDox': '1ebf5602c10670962a6a2c88b32952188bdc6fcd420f4f28104a540629a5e519',
    'v3u-UDI6dGhpZW5fcGh1OnRhdF9hY2g6MQ': 'b6e503e09edde6b8bad108d75d79f4332185639719f64bff0c04ddd532c35fa2',
    'v3u-UDI6dGhpZW5fdHVvbmc6dGF0X2FjaDox': '94da3b2f08882c0dfe6dba8764f790534c8490a37cd72bcbed41e73f22fe59f7',
    'v3u-UDI6dGhhdF9zYXQ6dGF0X2FjaDox': '0e6e8235dfe64b157e77025e9e9a4de16c5c9c301deb23525368ed5837db4f3e',
    'v3u-UDI6cGhhX3F1YW46dGF0X2FjaDox': 'f4100f067ab11dfe6ca8c3244bf14f1cdf4dd6ada4566e73eb21a549d015defe',
    // Phu Thê batch 2 (palace family): Tử Vi :1, Cự Môn :1, Thiên Tướng :1 (solo openings).
    'v3u-UDI6dHVfdmk6cGh1X3RoZTox': '6b92511d12200fe8502d651d2a4fc3976433402ccb8d9c61488b708c3d23e317',
    'v3u-UDI6Y3VfbW9uOnBodV90aGU6MQ': '31989b2d486bc9f4e685bfa042f375baebf55ffa50f85726e889968fe4447a66',
    'v3u-UDI6dGhpZW5fdHVvbmc6cGh1X3RoZTox': '189c6babd091c2af661cc415290be1a47752463c96e1c5cbcefe7c03c638366a',
    // Phụ Mẫu batch 2 solo openings (OD-H5-SCOPE-01 section notice).
    'v3u-UDI6dnVfa2h1YzpwaHVfbWF1OjE': 'a09b204fff4d1367fc9885021bc4d20995627e568ebcd31a2456ee473a4605b8',
    'v3u-UDI6dGhhdF9zYXQ6cGh1X21hdTox': 'e084f7eeaa82e8da94ca1e0677bcd3e2ea5ed3d9f097489482240175cc8d0fa2',
    'v3u-UDI6cGhhX3F1YW46cGh1X21hdTox': 'cc72efa68e5afa7b701ac4198aa11fc5d19b04b6d8c57329de67df2c8c281b4f',
    'v3u-UDI6dHVfdmk6ZGllbl90cmFjaDox': '48056e4125315f526d24eec377149d06536d8cd02b6206057038798aa18fa90e',
    // Điền Trạch batch 4 (solo openings): Thiên Cơ :1, Thiên Phủ :1 (Tử Vi :1 and Thiên Lương :1 released as REVISIONS-14 successors).
    'v3u-UDI6dGhpZW5fY286ZGllbl90cmFjaDox': 'f30b62de1bf329a2cab94f76ac27e7e877443bb97e7d6917a851d91329234d34',
    'v3u-UDI6dGhpZW5fcGh1OmRpZW5fdHJhY2g6MQ': 'b0fcd0e5591ff142b8a1985df08a14ee995c51a5ddc72d208f56af22a479494c',
    'v3u-UDI6dGhpZW5fbHVvbmc6ZGllbl90cmFjaDox': '6c6b0752c3066edd9e63fe73ec6299d177dba86d175c5225312cf893e534754f',
    // Huynh Đệ batch 2 (palace family): Thất Sát :1 (J2:566 branch clause, Tý/Ngọ/Dần/Thân).
    'v3u-UDI6dGhhdF9zYXQ6aHV5bmhfZGU6MQ': 'e6ba5eaea7f9dcf44fadd134e9f5a833f4cd39563c9eab61dec7a1b58eca8c75',
    // D-2 palace units under AUTHORITY_V2 citations (fresh reviews 2026-11-12): released in the artifact, not served until V3_DOMAIN_AUTHORITY_V2_BASE is set.
    'v3u-UDI6cGhhX3F1YW46ZGllbl90cmFjaDox': '07ba429df01917de02b058bb12a36254c08fffb1bf3115cbb60633b4f67451e1',
    // REVISIONS-16 successors, fresh reviews 2026-11-12 (Thien Tuong / Huynh De :1 rejected again, withheld); AUTHORITY_V2-cited, not served until V3_DOMAIN_AUTHORITY_V2_BASE is set.
    'v3u-UDI6dGhpZW5fZG9uZzpkaWVuX3RyYWNoOjE': '4eb4ea9231f8e34f4e40439f736b20fd6c61aab37afeccf11fa0f34bcf4db4e5',
    'v3u-UDI6dGhpZW5fdHVvbmc6aHV5bmhfZGU6MQ': 'b84ceef3545250fbb531e892df32ba7c73554085e20aa9d96a35ceac29f51523', // REVISIONS-18 successor (2026-11-13 review), AUTHORITY_V2-cited, unserved while the lane is off
    'v3u-UDI6dGhpZW5fZG9uZzpwaHVfdGhlOjE': '4005f715361b7a73d6a873e841cb90d8fbdfe09aa7deedb270294dde749faece', // REVISIONS-20 palace source successor (2026-11-13 review), AUTHORITY_V2-cited, unserved while the lane is off
    'v3u-UDI6dGhhaV9kdW9uZzpwaHVjX2R1Yzox': 'f9503ab09fde4552bcccf1564c85f3ad46a921b71f7bff304e85e1acbbb8bf26',
    'v3u-UDI6dGhpZW5fcGh1OnBodWNfZHVjOjE': '43b5956e19665b1ae574f467b4a1e07eb8986e903e0460f7e79fc2426b75e12a',
    'v3u-UDI6dGhpZW5fdHVvbmc6dGFpX2JhY2g6Mg': 'bcb78003d7e9e176dcf9c1b6ca089f3678d8736e71e2f716f6eebe269223d405',
    'v3u-UDI6dGhpZW5fdHVvbmc6dGFpX2JhY2g6Mw': '8ba57ec3f5f92bbb3441fbddde10d6d30729db12149f72890bf0435948177653',
    'v3u-UDI6Y3VfbW9uOnRhdF9hY2g6MQ': '5b5488145ea279dced32d9ebc2f74ecf7d2531cf238411df880021b8a17bb005',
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
    "v3u-UDI6ZGFfbGE6bWVuaDox", "v3u-UDI6a2luaF9kdW9uZzpkaWVuX3RyYWNoOjE", "v3u-UDI6a2luaF9kdW9uZzpub19ib2M6MQ", "v3u-UDI6a2luaF9kdW9uZzpxdWFuX2xvYzox", "v3u-UDI6a2luaF9kdW9uZzp0YWlfYmFjaDox", "v3u-UDI6dmFuX2todWM6cGh1X21hdTox", "v3u-UDI6ZGFfbGE6ZGllbl90cmFjaDox", "v3u-UDI6aG9hX3Rpbmg6ZGllbl90cmFjaDox", "v3u-UDI6aG9hX3Rpbmg6cGh1X21hdTox", "v3u-UDI6aG9hX3Rpbmg6dGhpZW5fZGk6MQ", "v3u-UDI6a2luaF9kdW9uZzp0YXRfYWNoOjE", "v3u-UDI6bGluaF90aW5oOnBodWNfZHVjOjE", "v3u-UDI6bG9jX3RvbjpxdWFuX2xvYzox", "v3u-UDI6bG9jX3Rvbjp0YXRfYWNoOjE", "v3u-UDI6ZGFfbGE6bm9fYm9jOjE", "v3u-UDI6ZGFfbGE6dGhpZW5fZGk6MQ", "v3u-UDI6bG9jX3Rvbjp0dV90dWM6MQ", "v3u-UDI6dmFuX3h1b25nOmRpZW5fdHJhY2g6MQ", "v3u-UDI6dmFuX2todWM6aHV5bmhfZGU6MQ", "v3u-UDI6dmFuX3h1b25nOmh1eW5oX2RlOjE", "v3u-UDI6ZGFfbGE6cGh1Y19kdWM6MQ", "v3u-UDI6ZGFfbGE6cGh1Y19kdWM6Mg", "v3u-UDI6ZGFfbGE6cGh1Y19kdWM6Mw", "v3u-UDI6ZGFfbGE6cGh1Y19kdWM6NA", "v3u-UDI6a2luaF9kdW9uZzp0aGllbl9kaTox", "v3u-UDI6a2luaF9kdW9uZzp0aGllbl9kaToy", "v3u-UDI6a2luaF9kdW9uZzp0aGllbl9kaToz", "v3u-UDI6dmFuX2todWM6bm9fYm9jOjE", "v3u-UDI6dmFuX2todWM6bm9fYm9jOjI", "v3u-UDI6dmFuX2todWM6bm9fYm9jOjM", "v3u-UDI6ZGFfbGE6dGFpX2JhY2g6MQ", "v3u-UDI6ZGFfbGE6dGFpX2JhY2g6Mg", "v3u-UDI6ZGFfbGE6dGFpX2JhY2g6Mw"]);
export const V3_COMMITTED_RUNTIME_RELEASED_COUNT = V3_COMMITTED_RELEASED.length - V3_COMMITTED_UNSERVED.length;
// Vu Khuc / Thien Di (the M2 pilot record) keeps its own pinned digest.
export const V3_COMMITTED_RELEASED_DIGEST = V3_COMMITTED_RELEASED_DIGESTS['v3u-UDI6dnVfa2h1Yzp0aGllbl9kaToy'];
export const releasedIdsOf = artifact => artifact.candidates.filter(c => c.publication === 'released').map(c => c.candidateId);
