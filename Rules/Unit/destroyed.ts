import unitDestroyed from '@civ-clone/base-player/lib/rules/unitDestroyed';

// Losing a unit, a player with no cities is out only once it has no Settlers either, so a computer player that hasn't
//  founded its first city yet isn't destroyed with the first unit it loses. Other units don't keep anyone in the game.
export const getRules: ReturnType<typeof unitDestroyed> =
  unitDestroyed('civ1-player');

export default getRules;
