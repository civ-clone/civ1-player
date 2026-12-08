# civ1-player

A repository for the `Rule`s associated with `Player` functions

This defines the core `Player`-related elements of the gameplay (including triggering `Player.takeTurn`!), with `Rule`s
that aim to recreate a close approximation of the original Civilization gameplay rules.

## Adding a player mid-game

`lib/addPlayer(game, world, { civilization, leader })` brings a new player into a running game: its `Added` rules run,
it claims a civilization and leader (drawn from those left when not given), gets a `PlayerWorld` and joins
`game.players`, so it moves from the next turn. It has no units until a `Spawn` rule gives it some. It emits
`player:spawned` for the host to give the player a client. A host that brings players in must answer it: a player
without a client stops the game at its first turn.

## The start handicap

Once every player is seated in a new game, and before it starts, the `Seated` rules (`Rules/Seated`) are processed with
the world and the players in the order they were seated. `civ1-player:players/seated/start-handicap` is v474.05's help
for the civilizations on poorer starts (`lib/startHandicap`, civd `NEWGAME.C` `rate_starts`): each start is scored by
how far the nearest civilization on its continent is, the land around it and the continent's size, and each
civilization, the person's included, is made up to the best score: a second Settlers when more than 3 behind, then one
advance for each point still behind, drawn by the leader's research grades. A rule set that starts everyone another way
supersedes the rule, as civ1-enhanced's random starting advances do.
