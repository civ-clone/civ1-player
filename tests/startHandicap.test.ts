import {
  continentScore,
  giveStartHandicap,
  landScore,
  neighbourScore,
  pickFreeAdvance,
  rateStarts,
} from '../lib/startHandicap';
import Advance from '@civ-clone/core-science/Advance';
import AdvanceGrade from '@civ-clone/base-leader-personality/Rules/Player/AdvanceGrade';
import AdvanceRegistry from '@civ-clone/core-science/AdvanceRegistry';
import Barbarian from '@civ-clone/base-civilization-barbarian/Barbarian';
import Created from '@civ-clone/core-unit/Rules/Created';
import Engine from '@civ-clone/core-engine/Engine';
import Effect from '@civ-clone/core-rule/Effect';
import Generator from './lib/Generator';
import Grassland from '@civ-clone/base-terrain-grassland/Grassland';
import LandMassRegistry from '@civ-clone/core-world/LandMassRegistry';
import Ocean from '@civ-clone/base-terrain-ocean/Ocean';
import Plains from '@civ-clone/base-terrain-plains/Plains';
import Player from '@civ-clone/core-player/Player';
import PlayerResearch from '@civ-clone/core-science/PlayerResearch';
import PlayerResearchRegistry from '@civ-clone/core-science/PlayerResearchRegistry';
import River from '@civ-clone/base-terrain-river/River';
import RuleRegistry from '@civ-clone/core-rule/RuleRegistry';
import Seated from '../Rules/Seated';
import Settlers from '@civ-clone/base-unit-settlers/Settlers';
import Terrain from '@civ-clone/core-terrain/Terrain';
import Unit from '@civ-clone/core-unit/Unit';
import UnitRegistry from '@civ-clone/core-unit/UnitRegistry';
import World from '@civ-clone/core-world/World';
import { expect } from 'chai';
import { START_HANDICAP_RULE } from '../RuleIds';
import seated from '../Rules/Players/seated';

class Bronze extends Advance {}
class Letters extends Advance {}
class Pots extends Advance {}
class Spears extends Advance {}
class Wheels extends Advance {}

const WIDTH = 40,
  HEIGHT = 12;

// A 40 by 12 world of Ocean with three lands, each all Plains but for the squares given:
//  - a continent of 200 squares, x 1-20, y 1-10;
//  - an island of 16, x 24-27, y 2-5;
//  - an island of 48, x 31-36, y 2-9.
const setUp = async (
  special: { [key: string]: typeof Terrain } = {}
): Promise<{
  ruleRegistry: RuleRegistry;
  unitRegistry: UnitRegistry;
  playerResearchRegistry: PlayerResearchRegistry;
  world: World;
  seat: (x: number, y: number, barbarian?: boolean) => Player;
  player: () => Player;
}> => {
  const ruleRegistry = new RuleRegistry(),
    unitRegistry = new UnitRegistry(),
    advanceRegistry = new AdvanceRegistry(),
    playerResearchRegistry = new PlayerResearchRegistry(),
    isLand = (x: number, y: number): boolean =>
      (x >= 1 && x <= 20 && y >= 1 && y <= 10) ||
      (x >= 24 && x <= 27 && y >= 2 && y <= 5) ||
      (x >= 31 && x <= 36 && y >= 2 && y <= 9),
    world = new World(
      new Generator(
        HEIGHT,
        WIDTH,
        (i: number): Terrain => {
          const x = i % WIDTH,
            y = Math.floor(i / WIDTH),
            TerrainType = isLand(x, y) ? special[`${x},${y}`] ?? Plains : Ocean;

          return new TerrainType(ruleRegistry);
        },
        {},
        ruleRegistry
      ),
      ruleRegistry,
      new LandMassRegistry()
    ),
    player = (): Player => {
      const player = new Player(ruleRegistry);

      playerResearchRegistry.register(
        new PlayerResearch(player, advanceRegistry, ruleRegistry)
      );

      return player;
    };

  advanceRegistry.register(Bronze, Letters, Pots, Wheels);
  ruleRegistry.register(
    new Created(new Effect((unit: Unit): void => unitRegistry.register(unit))),
    // Nobody wants Bronze, Letters and Pots are wanted alike, Wheels a little, and Spears is unwanted outright.
    new AdvanceGrade(
      new Effect(
        (player: Player, AdvanceType: typeof Advance): number =>
          new Map<typeof Advance, number>([
            [Bronze, 0],
            [Letters, 5],
            [Pots, 5],
            [Wheels, 1],
            [Spears, -1],
          ]).get(AdvanceType) ?? 0
      )
    )
  );

  await world.build();

  return {
    ruleRegistry,
    unitRegistry,
    playerResearchRegistry,
    world,
    player,
    seat: (x: number, y: number, barbarian: boolean = false): Player => {
      const seated = player();

      if (barbarian) {
        seated.setCivilization(new Barbarian());
      }

      new Settlers(null, seated, world.get(x, y), ruleRegistry);

      return seated;
    },
  };
};

describe('start handicap', (): void => {
  it('scores the nearest civilization on the continent', (): void => {
    expect(neighbourScore(0)).equal(0);
    expect(neighbourScore(9)).equal(0);
    expect(neighbourScore(10)).equal(1);
    expect(neighbourScore(19)).equal(1);
    expect(neighbourScore(20)).equal(2);
    expect(neighbourScore(200)).equal(2);
    expect(neighbourScore(null)).equal(4);
  });

  it('scores a river valley over grasslands, and neither twice', (): void => {
    expect(landScore(0, 0)).equal(0);
    expect(landScore(1, 2)).equal(0);
    expect(landScore(1, 3)).equal(1);
    expect(landScore(0, 9)).equal(1);
    expect(landScore(2, 0)).equal(2);
    expect(landScore(2, 7)).equal(2);
  });

  it("scores the continent's size", (): void => {
    expect(continentScore(1)).equal(0);
    expect(continentScore(99)).equal(0);
    expect(continentScore(100)).equal(1);
    expect(continentScore(199)).equal(1);
    expect(continentScore(200)).equal(2);
    expect(continentScore(2000)).equal(2);
  });

  it('rates each start by its neighbours on the same continent, its land and its continent', async (): Promise<void> => {
    const { world } = await setUp({
        '3,3': River,
        '4,3': River,
        '32,3': Grassland,
        '33,3': Grassland,
        '33,4': Grassland,
      }),
      starts = [
        // A river valley on the continent, 12 from the next start there, which has plain land.
        world.get(3, 3),
        world.get(15, 3),
        // Alone on the small island, however near the continent.
        world.get(24, 3),
        // Two close together on the other island, one on grasslands.
        world.get(33, 4),
        world.get(35, 6),
      ];

    expect(rateStarts(starts, world.landMasses())).eql([
      1 + 2 + 2,
      1 + 0 + 2,
      4 + 0 + 0,
      0 + 1 + 0,
      0 + 0 + 0,
    ]);

    // 19 apart is still moderate; 20 is far away.
    expect(
      rateStarts([world.get(1, 1), world.get(20, 1)], world.landMasses())
    ).eql([1 + 0 + 2, 1 + 0 + 2]);
    expect(
      rateStarts([world.get(1, 1), world.get(20, 3)], world.landMasses())
    ).eql([2 + 0 + 2, 2 + 0 + 2]);
    expect(rateStarts([], world.landMasses())).eql([]);
  });

  it('draws a number below 4 × its grade for each advance, and the first highest wins', async (): Promise<void> => {
    const { ruleRegistry, player } = await setUp(),
      draws = [0.99, 0.5, 0.5, 0.99],
      drawn = (): number => draws.shift()!;

    // Bronze: 0, Letters: 10, Pots: 10, Wheels: 3.
    expect(
      pickFreeAdvance(
        player(),
        [Bronze, Letters, Pots, Wheels],
        ruleRegistry,
        drawn
      )
    ).equal(Letters);
    expect(draws).length(0);
    // Whatever is drawn, an advance nobody wants is still given when it is all there is.
    expect(pickFreeAdvance(player(), [Bronze], ruleRegistry, () => 0)).equal(
      Bronze
    );
    // An advance graded below 0 never wins, even listed first with every draw 0, or when it is all there is.
    expect(
      pickFreeAdvance(player(), [Spears, Bronze], ruleRegistry, () => 0)
    ).equal(Bronze);
    expect(pickFreeAdvance(player(), [Spears], ruleRegistry, () => 0)).null;
    expect(pickFreeAdvance(player(), [], ruleRegistry, () => 0)).null;
  });

  it('makes each civilization up to the best start: Settlers when more than 3 behind, then an advance a point', async (): Promise<void> => {
    const {
        ruleRegistry,
        unitRegistry,
        playerResearchRegistry,
        world,
        seat,
        player,
      } = await setUp({
        '5,5': River,
        '6,5': River,
        '24,3': Grassland,
        '25,3': Grassland,
        '26,3': Grassland,
      }),
      // Alone in a river valley on the continent: 4 + 2 + 2.
      best = seat(5, 5),
      // Alone on grasslands on an island: 4 + 1 + 0, so 3 behind.
      three = seat(25, 3),
      // Alone on a plain island: 4 + 0 + 0, so 4 behind.
      four = seat(33, 5),
      // Beside the best start, but not a civilization.
      barbarians = seat(6, 6, true),
      unseated = player(),
      advances = (player: Player): (typeof Advance)[] =>
        playerResearchRegistry
          .getByPlayer(player)
          .complete()
          .map((advance: Advance) => advance.sourceClass()),
      draws: number[] = [],
      engine = new Engine(),
      helped: [Player, boolean, (typeof Advance)[]][] = [];

    engine.on(
      'player:start-helped',
      (
        player: Player,
        settlers: boolean,
        advances: (typeof Advance)[]
      ): void => {
        helped.push([player, settlers, advances]);
      }
    );

    ruleRegistry.register(
      ...seated(
        playerResearchRegistry,
        ruleRegistry,
        unitRegistry,
        () => {
          draws.push(0.5);

          return 0.5;
        },
        engine
      )
    );

    expect(ruleRegistry.getById(START_HANDICAP_RULE)).not.null;

    ruleRegistry.process(Seated, world, [
      best,
      three,
      four,
      barbarians,
      unseated,
    ]);

    expect(advances(best)).eql([]);
    expect(unitRegistry.getByPlayer(best)).length(1);

    // Exactly 3 behind: no Settlers, and three advances.
    expect(advances(three)).eql([Letters, Pots, Wheels]);
    expect(unitRegistry.getByPlayer(three)).length(1);
    expect(playerResearchRegistry.getByPlayer(three).startingAdvances()).length(
      3
    );

    // 4 behind: Settlers, worth 3, and one advance.
    expect(advances(four)).eql([Letters]);
    expect(
      unitRegistry
        .getByPlayer(four)
        .map((unit: Unit): [typeof Unit, number, number] => [
          unit.sourceClass(),
          unit.tile().x(),
          unit.tile().y(),
        ])
    ).eql([
      [Settlers, 33, 5],
      [Settlers, 33, 5],
    ]);

    expect(advances(barbarians)).eql([]);
    expect(unitRegistry.getByPlayer(barbarians)).length(1);
    expect(advances(unseated)).eql([]);
    expect(unitRegistry.getByPlayer(unseated)).length(0);

    // One number for each advance on offer: 4 + 3 + 2 for the three, and 4 for the one.
    expect(draws).length(13);

    // Each civilization that was helped is told what it was given, and no one else is (civ-clone/web-renderer#1781).
    expect(helped).eql([
      [three, false, [Letters, Pots, Wheels]],
      [four, true, [Letters]],
    ]);
  });

  it('says what each civilization was given, and gives nothing when the starts are alike', async (): Promise<void> => {
    const { ruleRegistry, unitRegistry, playerResearchRegistry, world, seat } =
        await setUp(),
      dependencies = {
        playerResearchRegistry,
        ruleRegistry,
        unitRegistry,
        randomNumberGenerator: (): number => 0.5,
      },
      one = seat(25, 3),
      other = seat(33, 5);

    expect(giveStartHandicap(world, [one, other], dependencies)).eql([
      { player: one, score: 4, settlers: false, advances: [] },
      { player: other, score: 4, settlers: false, advances: [] },
    ]);
    expect(giveStartHandicap(world, [], dependencies)).eql([]);
    expect(unitRegistry.entries()).length(2);
  });
});
