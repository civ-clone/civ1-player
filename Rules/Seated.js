"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Seated = void 0;
const Rule_1 = require("@civ-clone/core-rule/Rule");
/**
 * Processed once, as a new game begins: every player has chosen its civilization and been given its start square and
 *  units, and the game has not started. `players` are those seated, in the order they were. A loaded game, a
 *  civilization coming back and a civil war's rebels don't pass through it.
 */
class Seated extends Rule_1.default {
}
exports.Seated = Seated;
exports.default = Seated;
//# sourceMappingURL=Seated.js.map