import { API_BASE } from '../apiBase';
import { useEffect, useState } from 'react';
import { createStarKnowledgeClient, mapStarKnowledgeIdentity } from './starKnowledge';

// Configured public endpoints. Main stars and supporting stars are separate
// routes; neither ever falls back to the legacy /api/meanings routes.
export const STAR_KNOWLEDGE_ENDPOINTS = Object.freeze({
  endpointForStar: id => `${API_BASE}/api/stars/${id}`,
  endpointForSupportingStar: id => `${API_BASE}/api/supporting-stars/${id}`
});

// A client belongs to this detail view. No birth input or chart object crosses
// the knowledge boundary. Publication remains exclusively server-controlled.
export default function useStarKnowledge(star, enabled, suppliedClient) {
  const [localClient] = useState(() => createStarKnowledgeClient(STAR_KNOWLEDGE_ENDPOINTS));
  const client = suppliedClient || localClient;
  const identity = mapStarKnowledgeIdentity(star);
  const starId = identity?.starId;
  const [attempt, setAttempt] = useState(0);
  const [context, setContext] = useState(() => ({ client, starId, enabled, attempt }));
  const [result, setResult] = useState(null);
  // A new selection/opening/client is a new request even when a previous visit
  // used the same star ID. Reset during render so old text cannot flash before
  // effect cleanup. Only the client may reuse a validated released cache entry.
  if (context.client !== client || context.starId !== starId
    || context.enabled !== enabled || context.attempt !== attempt) {
    setContext({ client, starId, enabled, attempt });
  }
  useEffect(() => {
    if (!context.enabled || !context.starId) return undefined;
    const controller = new AbortController();
    Promise.resolve().then(() => {
      if (!controller.signal.aborted) return context.client.load(context.starId, { signal: controller.signal });
      return null;
    })
      .then(knowledge => {
        if (!controller.signal.aborted) setResult({ context, knowledge });
      }).catch(() => {
        if (!controller.signal.aborted) setResult({ context, knowledge: { status: 'network_failure' } });
      });
    return () => controller.abort();
  }, [context]);
  const knowledge = !starId ? { status: 'unsupported' }
    : enabled && result?.context === context && context.client === client
      && context.starId === starId && context.enabled === enabled && context.attempt === attempt ? result.knowledge : { status: 'loading' };
  return { knowledge, retry: () => setAttempt(value => value + 1) };
}
