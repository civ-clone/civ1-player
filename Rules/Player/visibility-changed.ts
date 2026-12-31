import visibilityChanged from '@civ-clone/base-player/lib/rules/visibilityChanged';

export const getRules: ReturnType<typeof visibilityChanged> =
  visibilityChanged('civ1-player');

export default getRules;
