/** Selection shared by the compatibility API and the scope-aware API. No formatting or DB writes. */
export function selectStarMeaning(doc, palaceKey) {
    const meanings = doc?.palace_meanings || {};
    const specific = Object.hasOwn(meanings, palaceKey) ? meanings[palaceKey] : undefined;
    if (specific) return { text: specific, scope: 'star_in_palace' };
    const text = meanings.default || doc?.basic_meaning;
    return text ? { text, scope: 'star_general' } : null;
}
