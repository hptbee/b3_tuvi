import { useEffect, useState } from 'react';
import { createStarKnowledgeClient, mapPublicStarIdentity } from './starKnowledge';

// A client belongs to this detail view. No birth input or chart object crosses
// the knowledge boundary, and production supplies no endpoint until approved.
export default function useStarKnowledge(star, enabled, suppliedClient) {
  const [localClient] = useState(() => createStarKnowledgeClient());
  const client = suppliedClient || localClient;
  const identity = mapPublicStarIdentity(star);
  const starId = identity?.starId;
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState(null);
  useEffect(() => {
    if (!enabled || !starId) return undefined;
    const controller = new AbortController();
    Promise.resolve().then(() => {
      if (!controller.signal.aborted) return client.load(starId, { signal: controller.signal });
      return null;
    })
      .then(knowledge => {
        if (!controller.signal.aborted) setResult({ starId, attempt, knowledge });
      }).catch(() => {
        if (!controller.signal.aborted) setResult({ starId, attempt, knowledge: { status: 'network_failure' } });
      });
    return () => controller.abort();
  }, [client, starId, enabled, attempt]);
  const knowledge = !starId ? { status: 'unsupported' }
    : result?.starId === starId && result.attempt === attempt ? result.knowledge : { status: 'loading' };
  return { knowledge, retry: () => setAttempt(value => value + 1) };
}
