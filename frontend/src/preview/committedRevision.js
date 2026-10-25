/** Memory-only opaque revision IDs; never derive an ID from birth information.
 * Full committed payload comparison includes inputs, conventions and calculation metadata.
 * New response object or changed committed payload gets a new revision. Draft edits never enter here.
 */
export function createRevisionRegistry(makeId = () => `v3-${crypto.randomUUID()}`) {
  const revisions = new WeakMap();
  return (chart, input) => {
    if (!chart || typeof chart !== 'object') return null;
    const signature = JSON.stringify({ chart, input });
    const previous = revisions.get(chart);
    if (previous?.signature === signature) return previous.id;
    const id = makeId();
    revisions.set(chart, { signature, id });
    return id;
  };
}
export const committedRevision = createRevisionRegistry();
