import playerAction from '@civ-clone/base-player/lib/rules/playerAction';

export const getRules: ReturnType<typeof playerAction> =
  playerAction('civ1-player');

export default getRules;
