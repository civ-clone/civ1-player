import unitVisibility from '@civ-clone/base-player/lib/rules/unitVisibility';

export const getRules: ReturnType<typeof unitVisibility> =
  unitVisibility('civ1-player');

export default getRules;
