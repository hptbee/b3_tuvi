import { CONTEXT_STAR_NAMES } from '../tuvi/publicStarIdentities';
import { SUPPORTING_STARS, mapPublicStarIdentity } from '../tuvi/starKnowledge';

export const foldVi = (value) => String(value ?? '')
  .normalize('NFD')
  .replace(/[\u0300-\u036f]/g, '')
  .replace(/đ/g, 'd')
  .replace(/Đ/g, 'D')
  .toLowerCase()
  .trim();

export const GLOSSARY_MAJOR_STARS = Object.freeze(
  Object.entries(CONTEXT_STAR_NAMES)
    .filter(([starId, name]) => Boolean(mapPublicStarIdentity({ starId, name })))
    .map(([starId, name]) => Object.freeze({
      starId,
      name,
      group: 'major',
      groupLabel: 'Chính tinh',
      searchKey: foldVi(name),
    }))
);

export const GLOSSARY_SUPPORTING_STARS = Object.freeze(
  Object.entries(SUPPORTING_STARS).map(([starId, name]) => Object.freeze({
    starId,
    name,
    group: 'supporting',
    groupLabel: 'Phụ tinh',
    searchKey: foldVi(name),
  }))
);

export const GLOSSARY_STARS = Object.freeze([...GLOSSARY_MAJOR_STARS, ...GLOSSARY_SUPPORTING_STARS]);
