"use strict";
// The ids of this package's rules that another package is expected to name: a set that supersedes one, or a host that
//  switches or describes it. Imported, a rename breaks the other package's build. Kept apart from the rules, so that
//  naming one loads nothing else.
Object.defineProperty(exports, "__esModule", { value: true });
exports.START_HANDICAP_RULE = void 0;
/**
 * v474.05's help for the civilizations on poorer starts (civ-clone/web-renderer#1646). A rule set that starts everyone
 *  another way supersedes it.
 */
exports.START_HANDICAP_RULE = 'civ1-player:players/seated/start-handicap';
//# sourceMappingURL=RuleIds.js.map