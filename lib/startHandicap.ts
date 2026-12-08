import Advance from '@civ-clone/core-science/Advance';
import AdvanceGrade from '@civ-clone/base-leader-personality/Rules/Player/AdvanceGrade';
import Grassland from '@civ-clone/base-terrain-grassland/Grassland';
import LandMass from '@civ-clone/core-world/LandMass';
import Player from '@civ-clone/core-player/Player';
import { PlayerResearchRegistry } from '@civ-clone/core-science/PlayerResearchRegistry';
import River from '@civ-clone/base-terrain-river/River';
import { RuleRegistry } from '@civ-clone/core-rule/RuleRegistry';
import Settlers from '@civ-clone/base-unit-settlers/Settlers';
import Tile from '@civ-clone/core-world/Tile';
import { UnitRegistry } from '@civ-clone/core-unit/UnitRegistry';
import World from '@civ-clone/core-world/World';
import civ1Distance from '@civ-clone/civ1-world/lib/civ1Distance';
import isBarbarian from '@civ-clone/base-civilization-barbarian/isBarbarian';
import spawnUnits from '@civ-clone/base-player/lib/spawnUnits';

// v474.05's help for a civilization on a poor start (civd `NEWGAME.C` 336, `rate_starts`, civ-clone/web-renderer#1646).
//  Once every civilization has its start square each is scored, and each is made up to the best score: a second
//  Settlers when more than 3 behind, then one advance for each point still behind. The person's is scored and helped
//  as any other. The thresholds are the original's, for its 80 by 50 map, and are not scaled to another size, as
//  civ1-world's `pickSite` doesn't scale its distance or its room.

/** How far behind the best start a civilization must be, strictly, to be given a second Settlers. */
export const SETTLERS_BEHIND = 3;

/** The points a second Settlers counts for. */
export const SETTLERS_WORTH = 3;

/**
 * Points for how far the nearest other civilization on the same continent starts, by Civ1's distance: `null` when
 *  there is none.
 */
export const neighbourScore = (nearest: number | null): number => {
  if (nearest === null) {
    return 4;
  }

  if (nearest < 10) {
    return 0;
  }

  return nearest < 20 ? 1 : 2;
};

/** Points for the start square and the 8 around it: a river valley, or else grasslands. */
export const landScore = (rivers: number, grassland: number): number => {
  if (rivers > 1) {
    return 2;
  }

  return grassland >= 3 ? 1 : 0;
};

/** Points for the continent's size in squares: nothing for an island (under 100), 2 for a large continent (200 up). */
export const continentScore = (squares: number): number => {
  const fifties = Math.floor(squares / 50);

  if (fifties < 2) {
    return 0;
  }

  return fifties < 4 ? 1 : 2;
};

/**
 * Each start's score, in the order given. v474.05 tells continents apart by a 4-bit id, so its smallest islands may
 *  share one; here a continent is a whole land mass. A start on no land mass counts as alone on an island.
 */
export const rateStarts = (
  starts: Tile[],
  landMasses: LandMass[]
): number[] => {
  const continents = starts.map(
    (start: Tile): LandMass | null =>
      landMasses.find((landMass: LandMass): boolean =>
        landMass.hasTile(start)
      ) ?? null
  );

  return starts.map((start: Tile, index: number): number => {
    const continent = continents[index],
      distances = starts
        .filter(
          (other: Tile, otherIndex: number): boolean =>
            otherIndex !== index &&
            continent !== null &&
            continents[otherIndex] === continent
        )
        .map((other: Tile): number => civ1Distance(start, other)),
      around = [start, ...start.getNeighbours()],
      count = (TerrainType: typeof Grassland | typeof River): number =>
        around.filter(
          (tile: Tile): boolean => tile.terrain() instanceof TerrainType
        ).length;

    return (
      neighbourScore(distances.length === 0 ? null : Math.min(...distances)) +
      landScore(count(River), count(Grassland)) +
      continentScore(continent === null ? 0 : continent.tiles().length)
    );
  });
};

/**
 * The advance v474.05's free-advance function picks before the first turn (civd `ECONOMY.C` 543, which it names
 *  `reduce_attitude`): each advance the player could research draws a whole number below 4 × its grade, the
 *  `AdvanceGrade` rules that apply added together, and the first highest draw wins. One number is drawn for each. An
 *  advance graded below 0 never wins, as there, and is only given when every one is. `null` when there is nothing to
 *  research.
 */
export const pickFreeAdvance = (
  player: Player,
  available: (typeof Advance)[],
  ruleRegistry: RuleRegistry,
  randomNumberGenerator: () => number
): typeof Advance | null => {
  let best = -1,
    chosen: typeof Advance | null = null;

  available.forEach((AdvanceType: typeof Advance): void => {
    const grade = ruleRegistry
        .process(AdvanceGrade, player, AdvanceType)
        .reduce((total: number, grade: number): number => total + grade, 0),
      draw = Math.floor(randomNumberGenerator() * Math.max(0, grade) * 4);

    // An advance the leader is set against never wins the original's draw, which comes out below nothing.
    if (grade >= 0 && draw > best) {
      best = draw;
      chosen = AdvanceType;
    }
  });

  // Every one of them unwanted: the first, as the point is still owed.
  return chosen ?? available[0] ?? null;
};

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
export const giveStartHandicap = (
  world: World,
  players: Player[],
  {
    playerResearchRegistry,
    randomNumberGenerator,
    ruleRegistry,
    unitRegistry,
  }: StartHandicapDependencies
): StartHelp[] => {
  const seated = players
      .filter((player: Player): boolean => !isBarbarian(player))
      .map((player: Player): [Player, Tile | null] => {
        const [unit] = unitRegistry.getByPlayer(player);

        return [player, unit ? unit.tile() : null];
      })
      .filter((entry): entry is [Player, Tile] => entry[1] !== null),
    scores = rateStarts(
      seated.map(([, start]): Tile => start),
      world.landMasses()
    ),
    best = Math.max(0, ...scores);

  return seated.map(([player, start], index: number): StartHelp => {
    let score = scores[index];

    const settlers = best - score > SETTLERS_BEHIND,
      advances: (typeof Advance)[] = [];

    if (settlers) {
      score += SETTLERS_WORTH;

      spawnUnits(player, start, [Settlers], ruleRegistry);
    }

    const [playerResearch] = playerResearchRegistry.getBy('player', player);

    for (let owed = best - score; owed > 0 && playerResearch; owed--) {
      const AdvanceType = pickFreeAdvance(
        player,
        playerResearch.available(),
        ruleRegistry,
        randomNumberGenerator
      );

      if (AdvanceType === null) {
        break;
      }

      playerResearch.addAdvance(AdvanceType, { starting: true });
      advances.push(AdvanceType);
    }

    return { player, score: scores[index], settlers, advances };
  });
};

export default giveStartHandicap;
