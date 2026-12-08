// The ids of this package's rules that another package is expected to name: a set that supersedes one, or a host that
//  switches or describes it. Imported, a rename breaks the other package's build. Kept apart from the rules, so that
//  naming one loads nothing else.

/**
 * v474.05's help for the civilizations on poorer starts (civ-clone/web-renderer#1646). A rule set that starts everyone
 *  another way supersedes it.
 */
export const START_HANDICAP_RULE = 'civ1-player:players/seated/start-handicap';
