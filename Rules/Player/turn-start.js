"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const playerTurnStart_1 = require("@civ-clone/base-player/lib/rules/playerTurnStart");
// Once a city is gone, none of the rest of its yields are processed (civ-clone/web-renderer#975).
//
// v474.05 `city_process` (`CITYMGT.C`) leaves a city it destroys at once, `goto label_exit;` skipping
//  everything after, as when its Settlers empty it (598-604):
//
//  ```c
//  if (--townbuf[city].size == 0) {
//      vanish(city, townbuf[city].x, townbuf[city].y);
//      ...
//      goto label_exit;
//  ```
//
//  It starves a city one pass later than this does, though: the turn's food is added to the box with the
//  shields (573-582: `townbuf[city].food_box += town_res_sums[0] - townbuf[city].size * 2 - ...;`,
//  then `townbuf[city].shield_box += scratch_i;` and the build is checked), and only a box left below
//  zero is resolved, at the start of the city's next pass, before anything else is worked out (287-313:
//  `if (townbuf[city].food_box < 0) { ... if (--townbuf[city].size == 0) { vanish(...); ...
//  goto label_exit; }`). So the original completes the dying turn's build and then loses the city; here
//  the city is lost on the turn its food runs out, and that turn's build isn't completed.
exports.getRules = (0, playerTurnStart_1.default)('civ1-player');
exports.default = exports.getRules;
//# sourceMappingURL=turn-start.js.map