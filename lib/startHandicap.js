"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.giveStartHandicap = exports.pickFreeAdvance = exports.rateStarts = exports.continentScore = exports.landScore = exports.neighbourScore = exports.SETTLERS_WORTH = exports.SETTLERS_BEHIND = void 0;
const AdvanceGrade_1 = require("@civ-clone/base-leader-personality/Rules/Player/AdvanceGrade");
const Grassland_1 = require("@civ-clone/base-terrain-grassland/Grassland");
const River_1 = require("@civ-clone/base-terrain-river/River");
const Settlers_1 = require("@civ-clone/base-unit-settlers/Settlers");
const civ1Distance_1 = require("@civ-clone/civ1-world/lib/civ1Distance");
const isBarbarian_1 = require("@civ-clone/base-civilization-barbarian/isBarbarian");
const spawnUnits_1 = require("@civ-clone/base-player/lib/spawnUnits");
// v474.05's help for a civilization on a poor start (civd `NEWGAME.C` 336, `rate_starts`, civ-clone/web-renderer#1646).
//  Once every civilization has its start square each is scored, and each is made up to the best score: a second
//  Settlers when more than 3 behind, then one advance for each point still behind. The person's is scored and helped
//  as any other. The thresholds are the original's, for its 80 by 50 map, and are not scaled to another size, as
//  civ1-world's `pickSite` doesn't scale its distance or its room.
/** How far behind the best start a civilization must be, strictly, to be given a second Settlers. */
exports.SETTLERS_BEHIND = 3;
/** The points a second Settlers counts for. */
exports.SETTLERS_WORTH = 3;
/**
 * Points for how far the nearest other civilization on the same continent starts, by Civ1's distance: `null` when
 *  there is none.
 */
const neighbourScore = (nearest) => {
    if (nearest === null) {
        return 4;
    }
    if (nearest < 10) {
        return 0;
    }
    return nearest < 20 ? 1 : 2;
};
exports.neighbourScore = neighbourScore;
/** Points for the start square and the 8 around it: a river valley, or else grasslands. */
const landScore = (rivers, grassland) => {
    if (rivers > 1) {
        return 2;
    }
    return grassland >= 3 ? 1 : 0;
};
exports.landScore = landScore;
/** Points for the continent's size in squares: nothing for an island (under 100), 2 for a large continent (200 up). */
const continentScore = (squares) => {
    const fifties = Math.floor(squares / 50);
    if (fifties < 2) {
        return 0;
    }
    return fifties < 4 ? 1 : 2;
};
exports.continentScore = continentScore;
/**
 * Each start's score, in the order given. v474.05 tells continents apart by a 4-bit id, so its smallest islands may
 *  share one; here a continent is a whole land mass. A start on no land mass counts as alone on an island.
 */
const rateStarts = (starts, landMasses) => {
    const continents = starts.map((start) => {
        var _a;
        return (_a = landMasses.find((landMass) => landMass.hasTile(start))) !== null && _a !== void 0 ? _a : null;
    });
    return starts.map((start, index) => {
        const continent = continents[index], distances = starts
            .filter((other, otherIndex) => otherIndex !== index &&
            continent !== null &&
            continents[otherIndex] === continent)
            .map((other) => (0, civ1Distance_1.default)(start, other)), around = [start, ...start.getNeighbours()], count = (TerrainType) => around.filter((tile) => tile.terrain() instanceof TerrainType).length;
        return ((0, exports.neighbourScore)(distances.length === 0 ? null : Math.min(...distances)) +
            (0, exports.landScore)(count(River_1.default), count(Grassland_1.default)) +
            (0, exports.continentScore)(continent === null ? 0 : continent.tiles().length));
    });
};
exports.rateStarts = rateStarts;
/**
 * The advance v474.05's free-advance function picks before the first turn (civd `ECONOMY.C` 543, which it names
 *  `reduce_attitude`): each advance the player could research draws a whole number below 4 × its grade, the
 *  `AdvanceGrade` rules that apply added together, and the first highest draw wins. One number is drawn for each. An
 *  advance graded below 0 never wins, as there, and is only given when every one is. `null` when there is nothing to
 *  research.
 */
const pickFreeAdvance = (player, available, ruleRegistry, randomNumberGenerator) => {
    var _a;
    let best = -1, chosen = null;
    available.forEach((AdvanceType) => {
        const grade = ruleRegistry
            .process(AdvanceGrade_1.default, player, AdvanceType)
            .reduce((total, grade) => total + grade, 0), draw = Math.floor(randomNumberGenerator() * Math.max(0, grade) * 4);
        // An advance the leader is set against never wins the original's draw, which comes out below nothing.
        if (grade >= 0 && draw > best) {
            best = draw;
            chosen = AdvanceType;
        }
    });
    // Every one of them unwanted: the first, as the point is still owed.
    return (_a = chosen !== null && chosen !== void 0 ? chosen : available[0]) !== null && _a !== void 0 ? _a : null;
};
exports.pickFreeAdvance = pickFreeAdvance;
/**
 * Scores each of `players`' starts and gives the help, in the order given. A start is where the player's first unit
 *  stands; a player with no unit, and the Barbarians, are neither scored nor helped. The advances are starting
 *  advances (`PlayerResearch#startingAdvances()`), as v474.05's don't count as gained in play (`give_advance` leaves
 *  `tech_count` alone before the first turn).
 */
const giveStartHandicap = (world, players, { playerResearchRegistry, randomNumberGenerator, ruleRegistry, unitRegistry, }) => {
    const seated = players
        .filter((player) => !(0, isBarbarian_1.default)(player))
        .map((player) => {
        const [unit] = unitRegistry.getByPlayer(player);
        return [player, unit ? unit.tile() : null];
    })
        .filter((entry) => entry[1] !== null), scores = (0, exports.rateStarts)(seated.map(([, start]) => start), world.landMasses()), best = Math.max(0, ...scores);
    return seated.map(([player, start], index) => {
        let score = scores[index];
        const settlers = best - score > exports.SETTLERS_BEHIND, advances = [];
        if (settlers) {
            score += exports.SETTLERS_WORTH;
            (0, spawnUnits_1.default)(player, start, [Settlers_1.default], ruleRegistry);
        }
        const [playerResearch] = playerResearchRegistry.getBy('player', player);
        for (let owed = best - score; owed > 0 && playerResearch; owed--) {
            const AdvanceType = (0, exports.pickFreeAdvance)(player, playerResearch.available(), ruleRegistry, randomNumberGenerator);
            if (AdvanceType === null) {
                break;
            }
            playerResearch.addAdvance(AdvanceType, { starting: true });
            advances.push(AdvanceType);
        }
        return { player, score: scores[index], settlers, advances };
    });
};
exports.giveStartHandicap = giveStartHandicap;
exports.default = exports.giveStartHandicap;
//# sourceMappingURL=startHandicap.js.map