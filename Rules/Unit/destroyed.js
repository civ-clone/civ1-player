"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const unitDestroyed_1 = require("@civ-clone/base-player/lib/rules/unitDestroyed");
// Losing a unit, a player with no cities is out only once it has no Settlers either, so a computer player that hasn't
//  founded its first city yet isn't destroyed with the first unit it loses. Other units don't keep anyone in the game.
exports.getRules = (0, unitDestroyed_1.default)('civ1-player');
exports.default = exports.getRules;
//# sourceMappingURL=destroyed.js.map