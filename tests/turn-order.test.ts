// As a host loads the two: this package first, by name.
import '../registerEvents';
import '@civ-clone/core-turn-based-game/registerEvents';
import Client from '@civ-clone/core-client/Client';
import Effect from '@civ-clone/core-rule/Effect';
import { Low } from '@civ-clone/core-rule/Priorities';
import Player from '@civ-clone/core-player/Player';
import Start from '@civ-clone/core-turn-based-game/Rules/Start';
import TurnStart from '@civ-clone/core-player/Rules/TurnStart';
import { defaultGame } from '@civ-clone/core-game';
import { expect } from 'chai';

describe('a turn', (): void => {
  // civ-clone/web-renderer#2374: the leader is ranked by a `Start` rule, and v474.05 ranks before anyone's turn.
  it('runs its `Start` rules, once, before the first player starts theirs', (): void => {
    const ran: string[] = [],
      { clients, currentPlayers, engine, players, rules } = defaultGame,
      player = new Player(rules),
      client = new Client(player),
      added = [
        new Start(
          new Low(),
          new Effect((): void => {
            ran.push('start');
          })
        ),
        new TurnStart(
          new Effect((): void => {
            ran.push('player');
          })
        ),
      ];

    // It never finishes its turn.
    client.takeTurn = (): Promise<void> => new Promise((): void => {});

    players.register(player);
    clients.register(client);
    rules.register(...added);

    try {
      engine.emit('turn:start', 1);

      expect(ran).to.eql(['start', 'player']);
    } finally {
      rules.unregister(...added);
      clients.unregister(client);
      currentPlayers.unregister(player);
      players.unregister(player);
    }
  });
});
