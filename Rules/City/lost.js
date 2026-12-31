"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const cityLost_1 = require("@civ-clone/base-player/lib/rules/cityLost");
// Losing a city, a computer player is out once it has no cities (v474.05 `StartGameMenu.cs` L644-716, checked after every
//  capture), and a person once they have no cities and no Settlers to found one with (`GameEngine.cs` L111-120).
exports.getRules = (0, cityLost_1.default)('civ1-player');
exports.default = exports.getRules;
//# sourceMappingURL=lost.js.map