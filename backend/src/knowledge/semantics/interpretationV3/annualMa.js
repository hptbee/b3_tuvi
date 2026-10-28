// T1 p269 source arithmetic only. Tý-zero input; no calendar or natal dependency.
const BY_VIEWING_YEAR_BRANCH = Object.freeze([2, 11, 8, 5, 2, 11, 8, 5, 2, 11, 8, 5]);
export function annualMaBranch(index) {
    return Number.isInteger(index) && index >= 0 && index < 12 ? BY_VIEWING_YEAR_BRANCH[index] : null;
}
