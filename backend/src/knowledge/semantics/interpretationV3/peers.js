// Pure internal decision-table primitive. Production callers use prepared batch handles.
// UNRESOLVED/lint relationship status is disclosed separately; peerEffect is normative.
const positive = new Set(['APPLIES', 'APPLIES_UNDER_CONVENTION']);
const live = new Set(['APPLIES', 'APPLIES_UNDER_CONVENTION', 'UNRESOLVED']);
export function resolveRuleE(intrinsicResult, peers) {
    return positive.has(intrinsicResult) && peers.some(peer => peer.peerEffect === 'LIVE_PEER' && live.has(peer.result))
        ? 'CONTESTED' : intrinsicResult;
}
