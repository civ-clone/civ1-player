import {
  Engine,
  instance as engineInstance,
} from '@civ-clone/core-engine/Engine';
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
import { START_HANDICAP_RULE } from '../../RuleIds';
import Seated from '../Seated';
import World from '@civ-clone/core-world/World';
import giveStartHandicap, { StartHelp } from '../../lib/startHandicap';
import { instance as rngInstance } from '@civ-clone/core-random';

export { START_HANDICAP_RULE };

export const getRules = (
  playerResearchRegistry: PlayerResearchRegistry = playerResearchRegistryInstance,
  ruleRegistry: RuleRegistry = ruleRegistryInstance,
  unitRegistry: UnitRegistry = unitRegistryInstance,
  randomNumberGenerator: () => number = rngInstance,
  engine: Engine = engineInstance
): Seated[] => [
  new Seated(
    START_HANDICAP_RULE,
    new Effect((world: World, players: Player[]): void => {
      giveStartHandicap(world, players, {
        playerResearchRegistry,
        randomNumberGenerator,
        ruleRegistry,
        unitRegistry,
      })
        // Tells each civilization that was helped what it was given, as v474.05's opening "Skills:" line does
        //  (civ-clone/web-renderer#1781). One whose start needed no help isn't told.
        .filter(
          ({ settlers, advances }: StartHelp): boolean =>
            settlers || advances.length > 0
        )
        .forEach(({ player, settlers, advances }: StartHelp): void => {
          engine.emit('player:start-helped', player, settlers, advances);
        });
    })
  ),
];

export default getRules;
