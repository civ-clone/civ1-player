import { PlayerResearchRegistry } from '@civ-clone/core-science/PlayerResearchRegistry';
import { RuleRegistry } from '@civ-clone/core-rule/RuleRegistry';
import { UnitRegistry } from '@civ-clone/core-unit/UnitRegistry';
import { START_HANDICAP_RULE } from '../../RuleIds';
import Seated from '../Seated';
export { START_HANDICAP_RULE };
export declare const getRules: (
  playerResearchRegistry?: PlayerResearchRegistry,
  ruleRegistry?: RuleRegistry,
  unitRegistry?: UnitRegistry,
  randomNumberGenerator?: () => number
) => Seated[];
export default getRules;
