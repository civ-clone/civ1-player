import { PlayerResearchRegistry } from '@civ-clone/core-science/PlayerResearchRegistry';
import { RuleRegistry } from '@civ-clone/core-rule/RuleRegistry';
import { UnitRegistry } from '@civ-clone/core-unit/UnitRegistry';
import Seated from '../Seated';
/** v474.05's help for the civilizations on poorer starts. A rule set that starts everyone another way supersedes it. */
export declare const START_HANDICAP_RULE =
  'civ1-player:players/seated/start-handicap';
export declare const getRules: (
  playerResearchRegistry?: PlayerResearchRegistry,
  ruleRegistry?: RuleRegistry,
  unitRegistry?: UnitRegistry,
  randomNumberGenerator?: () => number
) => Seated[];
export default getRules;
