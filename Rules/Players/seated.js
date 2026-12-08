"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = exports.START_HANDICAP_RULE = void 0;
const PlayerResearchRegistry_1 = require("@civ-clone/core-science/PlayerResearchRegistry");
const RuleRegistry_1 = require("@civ-clone/core-rule/RuleRegistry");
const UnitRegistry_1 = require("@civ-clone/core-unit/UnitRegistry");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const Seated_1 = require("../Seated");
const startHandicap_1 = require("../../lib/startHandicap");
const core_random_1 = require("@civ-clone/core-random");
/** v474.05's help for the civilizations on poorer starts. A rule set that starts everyone another way supersedes it. */
exports.START_HANDICAP_RULE = 'civ1-player:players/seated/start-handicap';
const getRules = (playerResearchRegistry = PlayerResearchRegistry_1.instance, ruleRegistry = RuleRegistry_1.instance, unitRegistry = UnitRegistry_1.instance, randomNumberGenerator = core_random_1.instance) => [
    new Seated_1.default(exports.START_HANDICAP_RULE, new Effect_1.default((world, players) => {
        (0, startHandicap_1.default)(world, players, {
            playerResearchRegistry,
            randomNumberGenerator,
            ruleRegistry,
            unitRegistry,
        });
    })),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=seated.js.map