import Player from '@civ-clone/core-player/Player';
import Rule from '@civ-clone/core-rule/Rule';
import World from '@civ-clone/core-world/World';
/**
 * Processed once, as a new game begins: every player has chosen its civilization and been given its start square and
 *  units, and the game has not started. `players` are those seated, in the order they were. A loaded game, a
 *  civilization coming back and a civil war's rebels don't pass through it.
 */
export declare class Seated extends Rule<[World, Player[]], void> {}
export default Seated;
