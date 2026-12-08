import {
  PlayerResearchRegistry,
  instance as playerResearchRegistryInstance,
} from '@civ-clone/core-science/PlayerResearchRegistry';
import {
  RuleRegistry,
  instance as ruleRegistryInstance,
} from '@civ-clone/core-rule/RuleRegistry';
import {
  UnitRegistry,
  instance as unitRegistryInstance,
} from '@civ-clone/core-unit/UnitRegistry';
import Effect from '@civ-clone/core-rule/Effect';
import Player from '@civ-clone/core-player/Player';
import Seated from '../Seated';
import World from '@civ-clone/core-world/World';
import giveStartHandicap from '../../lib/startHandicap';
import { instance as rngInstance } from '@civ-clone/core-random';

/** v474.05's help for the civilizations on poorer starts. A rule set that starts everyone another way supersedes it. */
export const START_HANDICAP_RULE = 'civ1-player:players/seated/start-handicap';

export const getRules = (
  playerResearchRegistry: PlayerResearchRegistry = playerResearchRegistryInstance,
  ruleRegistry: RuleRegistry = ruleRegistryInstance,
  unitRegistry: UnitRegistry = unitRegistryInstance,
  randomNumberGenerator: () => number = rngInstance
): Seated[] => [
  new Seated(
    START_HANDICAP_RULE,
    new Effect((world: World, players: Player[]): void => {
      giveStartHandicap(world, players, {
        playerResearchRegistry,
        randomNumberGenerator,
        ruleRegistry,
        unitRegistry,
      });
    })
  ),
];

export default getRules;
