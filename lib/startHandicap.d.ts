import Advance from '@civ-clone/core-science/Advance';
import LandMass from '@civ-clone/core-world/LandMass';
import Player from '@civ-clone/core-player/Player';
import { PlayerResearchRegistry } from '@civ-clone/core-science/PlayerResearchRegistry';
import { RuleRegistry } from '@civ-clone/core-rule/RuleRegistry';
import Tile from '@civ-clone/core-world/Tile';
import { UnitRegistry } from '@civ-clone/core-unit/UnitRegistry';
import World from '@civ-clone/core-world/World';
/** How far behind the best start a civilization must be, strictly, to be given a second Settlers. */
export declare const SETTLERS_BEHIND = 3;
/** The points a second Settlers counts for. */
export declare const SETTLERS_WORTH = 3;
/**
 * Points for how far the nearest other civilization on the same continent starts, by Civ1's distance: `null` when
 *  there is none.
 */
export declare const neighbourScore: (nearest: number | null) => number;
/** Points for the start square and the 8 around it: a river valley, or else grasslands. */
export declare const landScore: (rivers: number, grassland: number) => number;
/** Points for the continent's size in squares: nothing for an island (under 100), 2 for a large continent (200 up). */
export declare const continentScore: (squares: number) => number;
/**
 * Each start's score, in the order given. v474.05 tells continents apart by a 4-bit id, so its smallest islands may
 *  share one; here a continent is a whole land mass. A start on no land mass counts as alone on an island.
 */
export declare const rateStarts: (
  starts: Tile[],
  landMasses: LandMass[]
) => number[];
/**
 * The advance v474.05's free-advance function picks before the first turn (civd `ECONOMY.C` 543, which it names
 *  `reduce_attitude`): each advance the player could research draws a whole number below 4 × its grade, the
 *  `AdvanceGrade` rules that apply added together, and the first highest draw wins. One number is drawn for each. An
 *  advance graded below 0 never wins, as there. `null` when there is nothing to research, or nothing graded 0 or
 *  more, and the point then goes ungiven, as there.
 */
export declare const pickFreeAdvance: (
  player: Player,
  available: (typeof Advance)[],
  ruleRegistry: RuleRegistry,
  randomNumberGenerator: () => number
) => typeof Advance | null;
export type StartHandicapDependencies = {
  playerResearchRegistry: PlayerResearchRegistry;
  randomNumberGenerator: () => number;
  ruleRegistry: RuleRegistry;
  unitRegistry: UnitRegistry;
};
/** What a civilization was given, for whoever wants to say so. */
export type StartHelp = {
  player: Player;
  score: number;
  settlers: boolean;
  advances: (typeof Advance)[];
};
/**
 * Scores each of `players`' starts and gives the help, in the order given. A start is where the player's first unit
 *  stands; a player with no unit, and the Barbarians, are neither scored nor helped. The advances are starting
 *  advances (`PlayerResearch#startingAdvances()`), as v474.05's don't count as gained in play (`give_advance` leaves
 *  `tech_count` alone before the first turn).
 */
export declare const giveStartHandicap: (
  world: World,
  players: Player[],
  {
    playerResearchRegistry,
    randomNumberGenerator,
    ruleRegistry,
    unitRegistry,
  }: StartHandicapDependencies
) => StartHelp[];
export default giveStartHandicap;
