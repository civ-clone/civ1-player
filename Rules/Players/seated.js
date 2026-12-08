"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = exports.START_HANDICAP_RULE = void 0;
const PlayerResearchRegistry_1 = require("@civ-clone/core-science/PlayerResearchRegistry");
const RuleRegistry_1 = require("@civ-clone/core-rule/RuleRegistry");
const UnitRegistry_1 = require("@civ-clone/core-unit/UnitRegistry");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const RuleIds_1 = require("../../RuleIds");
Object.defineProperty(exports, "START_HANDICAP_RULE", { enumerable: true, get: function () { return RuleIds_1.START_HANDICAP_RULE; } });
const Seated_1 = require("../Seated");
const startHandicap_1 = require("../../lib/startHandicap");
const core_random_1 = require("@civ-clone/core-random");
const getRules = (playerResearchRegistry = PlayerResearchRegistry_1.instance, ruleRegistry = RuleRegistry_1.instance, unitRegistry = UnitRegistry_1.instance, randomNumberGenerator = core_random_1.instance) => [
    new Seated_1.default(RuleIds_1.START_HANDICAP_RULE, new Effect_1.default((world, players) => {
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