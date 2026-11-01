// The V3 records the COMMITTED artifact is expected to release (governed by the AI ledger, never by this file).
// Tests compare the committed state against it so any new release, or a lost one, is a visible test change.
// Order is the committed artifact order: Vu Khuc / Thien Di first, then the six Pha Quan x Menh wave units, then the two Vu Khuc x Menh units (03a, 04a).
export const V3_COMMITTED_RELEASED_DIGESTS = Object.freeze({
    'v3u-UDI6dnVfa2h1Yzp0aGllbl9kaToy': 'c9dfb285195147b912da1d669f11686c2c9a08da826f5c34b405da4554308b95',
    'v3u-UDJNMzpwaGFfcXVhbjptZW5oOjA0YQ': '8ec29412cff1c290aee7189d229b2008d151a41bfb5d050f3c7d2a6c8ffdba0e',
    'v3u-UDJNMzpwaGFfcXVhbjptZW5oOjA1': 'c478a9b4c5ad13cbb856b121dcd23e7036a0c1a7986109558e5e35b083fb4fdb',
    'v3u-UDJNMzpwaGFfcXVhbjptZW5oOjA3': '7ad7ffc4f2be81e64c8715d53b5c4bdeab4d28f7d025f28b45708a8749f2f227',
    'v3u-UDJNMzpwaGFfcXVhbjptZW5oOjEwYQ': 'daa6bed9071b54ad5dd4efb9c96fa1993ded00ecfcbb2c8a9ce152315828d578',
    'v3u-UDJNMzpwaGFfcXVhbjptZW5oOjEy': '5511c317d1a7c90bbaa029d0f0ced750d3f080a71a80d56b2aec7789c61f1cb5',
    'v3u-UDJNMzpwaGFfcXVhbjptZW5oOjE0': 'f71de84a6bcd708e56e9f8b3db2094d82a4eaa5219e20c1ae0534d95e1a56ff0',
    'v3u-UDJNMzp2dV9raHVjOm1lbmg6MDNh': '19755d2ad3872ac23509fe0d6717c61e19476e0f7820b7723b30ffba3f316785',
    'v3u-UDJNMzp2dV9raHVjOm1lbmg6MDRh': 'ac23de47c5db3028e19bd99c93ce999f9dce7e4de6b0e7d9702f5d68a1e181f5'
});
export const V3_COMMITTED_RELEASED = Object.freeze(Object.keys(V3_COMMITTED_RELEASED_DIGESTS));
// Vu Khuc / Thien Di (the M2 pilot record) keeps its own pinned digest.
export const V3_COMMITTED_RELEASED_DIGEST = V3_COMMITTED_RELEASED_DIGESTS[V3_COMMITTED_RELEASED[0]];
export const releasedIdsOf = artifact => artifact.candidates.filter(c => c.publication === 'released').map(c => c.candidateId);
