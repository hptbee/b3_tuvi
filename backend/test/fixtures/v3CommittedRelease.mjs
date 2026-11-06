// The V3 records the COMMITTED artifact is expected to release (governed by the AI ledger, never by this file).
// Tests compare the committed state against it so any new release, or a lost one, is a visible test change.
// Order is the committed artifact order: Vu Khuc / Thien Di first, then the six Pha Quan x Menh wave units, then the two Vu Khuc x Menh units (03a, 04a), then Cu Mon x Menh 04/05/06 and Thien Tuong x Menh 04c, then Liem Trinh x Menh 08a/09 and Thai Am x Menh 05a/05b, then Tu Vi x Menh 09/19b and Thien Phu x Menh 05/06a/06b (wave 2f), then the seven D-8a served-under Menh records (Pha Quan 02/03/24a, Vu Khuc 02, Cu Mon 08d, Thien Tuong 02, Thai Am 02), then the Ref001 co-host records.
export const V3_COMMITTED_RELEASED_DIGESTS = Object.freeze({
    'v3u-UDI6dGhhbV9sYW5nOnBodWNfZHVjOjI': '28f191a4c451444b41f6f22027e770fffc9e07e6e29c868fee2fabdae403ae21',
    'v3u-UDI6dnVfa2h1Yzp0aGllbl9kaToy': 'c9dfb285195147b912da1d669f11686c2c9a08da826f5c34b405da4554308b95',
    'v3u-UDI6dGhpZW5fbHVvbmc6bm9fYm9jOjI': '898a8e2111d2b4475d9a792e2ca6c4d47b55c9f2870d3a9e8c094fea870d2682',
    'v3u-UDI6dGhpZW5fdHVvbmc6cXVhbl9sb2M6NQ': '75d23744956f8d97735d914ff5da2a4cbc3f7038d643d66eb7889b5d52107db0',
    'v3u-UDJNMzpwaGFfcXVhbjptZW5oOjA0YQ': '8ec29412cff1c290aee7189d229b2008d151a41bfb5d050f3c7d2a6c8ffdba0e',
    'v3u-UDJNMzpwaGFfcXVhbjptZW5oOjA1': 'c478a9b4c5ad13cbb856b121dcd23e7036a0c1a7986109558e5e35b083fb4fdb',
    'v3u-UDJNMzpwaGFfcXVhbjptZW5oOjA3': '7ad7ffc4f2be81e64c8715d53b5c4bdeab4d28f7d025f28b45708a8749f2f227',
    'v3u-UDJNMzpwaGFfcXVhbjptZW5oOjEwYQ': 'daa6bed9071b54ad5dd4efb9c96fa1993ded00ecfcbb2c8a9ce152315828d578',
    'v3u-UDJNMzpwaGFfcXVhbjptZW5oOjEy': '5511c317d1a7c90bbaa029d0f0ced750d3f080a71a80d56b2aec7789c61f1cb5',
    'v3u-UDJNMzpwaGFfcXVhbjptZW5oOjE0': 'f71de84a6bcd708e56e9f8b3db2094d82a4eaa5219e20c1ae0534d95e1a56ff0',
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
    'v3u-TTM6bWVuaDp0aGllbl9kb25nOjA0YQ': 'ffd4ac612b206402bc3e7bc686dc950b637ff85bb57c2bbb1e966e51549bb22b',
    'v3u-TTM6bWVuaDp0aGFtX2xhbmc6MDVh': '8f16ae437727f79ad2342ce5db8937bfb391181b495ee3c8636a35d74999a030',
    'v3u-TTM6bWVuaDp0aGllbl9sdW9uZzowMg': '811549910f93542c873f7069871ff1f92aee97803851a08fe79879d1a6c6f3dd',
    'v3u-TTM6bWVuaDp0aGllbl9sdW9uZzowN2E': 'd56d8984011bb24f8cf729c273d9230f3dc36363451c0ec7b80d403be95505d0',
    'v3u-TTM6bWVuaDp0aGF0X3NhdDoxOQ': 'cc85b0998da8b498b01246377c51e2530836478a7da28531ef550eb53dd7453e',
    'v3u-UDJNMzpwaGFfcXVhbjptZW5oOjAy': '26c74a6664f4a7ff0f93f8cfb413b9053f06e89c5e7a2f4be3fa34fad1204fd7',
    'v3u-UDJNMzpwaGFfcXVhbjptZW5oOjAz': '602d475c90c62b943831fc1e052dafc672e2886c25ad8ecfac05765ed8e8723b',
    'v3u-UDJNMzpwaGFfcXVhbjptZW5oOjI0YQ': '60594cc024a3af12daea9dd2bb68b96c43756ef9646a32d309d3fa59113f5627',
    'v3u-UDJNMzp2dV9raHVjOm1lbmg6MDI': 'c73a79fae162478f406b650fb70ca8a513a004048300f49a04ce73a2a6116318',
    'v3u-TTM6bWVuaDpjdV9tb246MDhk': 'e299e23e7ccfbd02fa8169a2c6f40cdc734a77ef539ad6bf0ef5478d4c3cae29',
    'v3u-TTM6bWVuaDp0aGllbl90dW9uZzowMg': 'ecf6e26cde079e07d3c35c28182a5fd371a34d3bab3f8b301d37bdaa34d0c96c',
    'v3u-TTM6bWVuaDp0aGFpX2FtOjAy': '6ddc3f77d4a3cdb58fe6270446aa34354eded60b09d84fd69686b80ac1226113',
    'v3u-UDI6cGhhX3F1YW46cGh1X3RoZToy': 'cfe6a8809ca3634eb0a594791cbb28180d69568eccedebcfc88b77db15c035ab',
    'v3u-UDI6dGhhbV9sYW5nOnBodWNfZHVjOjM': '18b697ac5f44d98229e4cbbaf332696e2a9e02e833065d6443953c4e51e4c49b',
    'v3u-UDI6bGllbV90cmluaDpwaHVjX2R1Yzo1': 'cc7f68a9fa88c70f24ef762074f0f3c012adf6bd5e7e970794c3f783dbfec7c2',
    'v3u-UDI6dGhhdF9zYXQ6dGhpZW5fZGk6NQ': 'd708352c83f481145c62b9ee1a6b403e2852ebc3d5333da2f48699f1ef76707e',
    'v3u-UDI6dHVfdmk6dGFpX2JhY2g6MQ': '56b3b4bd4effbb717caa7b915bcc18e966b61f275a04d65eb5dfeb2cd1a8164b'
});
export const V3_COMMITTED_RELEASED = Object.freeze(Object.keys(V3_COMMITTED_RELEASED_DIGESTS));
// Vu Khuc / Thien Di (the M2 pilot record) keeps its own pinned digest.
export const V3_COMMITTED_RELEASED_DIGEST = V3_COMMITTED_RELEASED_DIGESTS['v3u-UDI6dnVfa2h1Yzp0aGllbl9kaToy'];
export const releasedIdsOf = artifact => artifact.candidates.filter(c => c.publication === 'released').map(c => c.candidateId);
