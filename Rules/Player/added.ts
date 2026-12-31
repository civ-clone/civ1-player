import playerAdded from '@civ-clone/base-player/lib/rules/playerAdded';

export const getRules: ReturnType<typeof playerAdded> =
  playerAdded('civ1-player');

export default getRules;
