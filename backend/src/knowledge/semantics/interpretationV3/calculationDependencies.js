// Technical prerequisites for source-bound operands; never an interpretation convention.
export const LUU_HA_REQUIRED_TABLE = 't1-tan-bien-8-31';
const referenceKeys = new Set(['starId', 'star', 'starIds', 'stars']);
export function referencesLuuHa(value) {
    if (!value || typeof value !== 'object') return false;
    return Object.entries(value).some(([key, child]) => referenceKeys.has(key)
        && (child === 'luu_ha' || Array.isArray(child) && child.includes('luu_ha')) || referencesLuuHa(child));
}
// Called only after registry/source validation and bounded plain-data snapshotting.
export function calculationDependencies(raw) {
    const uses = raw.starId === 'luu_ha' || referencesLuuHa(raw.condition) || referencesLuuHa(raw.exclusion) || referencesLuuHa(raw.alternatives);
    const requirement = raw.requiredCalculationIdentity;
    if (!uses && requirement === undefined) return [];
    if (!requirement || typeof requirement !== 'object' || Array.isArray(requirement)
        || Object.keys(requirement).join() !== 'luuHaTable' || requirement.luuHaTable !== LUU_HA_REQUIRED_TABLE)
        throw Error('CALCULATION_IDENTITY_REQUIREMENT_INVALID');
    if (!uses) throw Error('CALCULATION_IDENTITY_OPERAND_MISMATCH');
    return [{unitId: raw.unitId, kind: 'CALCULATION_IDENTITY', key: 'luuHaTable', required: requirement.luuHaTable}];
}
export function missingCalculationDependencies(dependencies, chartRef) {
    return (dependencies ?? []).filter(d => d.kind === 'CALCULATION_IDENTITY'
        && (d.key !== 'luuHaTable' || d.required !== LUU_HA_REQUIRED_TABLE || chartRef?.luuHaTable !== d.required));
}
// Absent encodings cannot prove absence from an operand calculated under unidentified conventions.
export function absenceCalculationBlocked(guard, chartRef) {
    try { return missingCalculationDependencies(calculationDependencies({unitId: 'ABSENT_PEER', condition: guard.condition,
        requiredCalculationIdentity: guard.requiredCalculationIdentity}), chartRef).length > 0; }
    catch { return true; }
}
export function calculationBlockedResult(row) {
    return row?.result === 'NOT_EVALUABLE' && row.errors?.some(e => e.code === 'CALCULATION_IDENTITY_UNAVAILABLE');
}
