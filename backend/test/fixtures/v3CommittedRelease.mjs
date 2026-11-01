// The V3 records the COMMITTED artifact is expected to release (governed by the AI ledger, never by this file).
// Tests compare the committed state against it so any new release, or a lost one, is a visible test change.
export const V3_COMMITTED_RELEASED = Object.freeze(['v3u-UDI6dnVfa2h1Yzp0aGllbl9kaToy']);
export const V3_COMMITTED_RELEASED_DIGEST = 'c9dfb285195147b912da1d669f11686c2c9a08da826f5c34b405da4554308b95';
export const releasedIdsOf = artifact => artifact.candidates.filter(c => c.publication === 'released').map(c => c.candidateId);
