import tileImprovementPillaged from '@civ-clone/base-player/lib/rules/tileImprovementPillaged';

export const getRules: ReturnType<typeof tileImprovementPillaged> =
  tileImprovementPillaged('civ1-player');

export default getRules;
