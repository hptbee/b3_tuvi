// Unforgeable AUTHORITY_V2 trusted-base capability. Pure: no fs, env or git. The WeakSet is module-private.
// The minter is handed out once (same claim-once precedent as the test-only minter in authority.js): scripts/trust/authority-v2-adapter.mjs
// claims it at import, so after that no other module can mint. authorityV2.js accepts only minted (frozen) bases.
const minted = new WeakSet();
let claimed = false;
function mintTrustedBaseV2(obj) {
    if (obj === null || typeof obj !== 'object') throw new Error('TRUSTED_BASE_V2_NOT_OBJECT');
    const base = Object.freeze({ ...obj });
    minted.add(base);
    return base;
}
export function __claimTrustedBaseV2Minter() {
    if (claimed) throw new Error('TRUSTED_BASE_V2_MINTER_ALREADY_CLAIMED');
    claimed = true;
    return mintTrustedBaseV2;
}
export const isMintedTrustedBaseV2 = (x) => x !== null && typeof x === 'object' && minted.has(x) && Object.isFrozen(x);
