// Only server-owned operation labels may enter logs. Error objects are deliberately not inspected.
const SCOPES = new Set([
    'Tuvi Calculation Error', 'Combination match error', 'Contextual Interpretation Error', 'Meaning V2 Lookup Error',
    'Meaning Fetch Error (Star)', 'Meaning Fetch Error (Palace)',
    'Interpretation analyze error', 'Interpretation ask error'
]);
export function safeErrorFields() {
    return { name: 'Error', message: 'Request failed' };
}

export function logSafeError(scope, error) {
    const fields = safeErrorFields(error);
    console.error(SCOPES.has(scope) ? scope : 'API request failed', fields.name, fields.message);
}
